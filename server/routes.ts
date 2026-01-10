import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import session from "express-session";
import multer from "multer";
import path from "path";
import fs from "fs";
import { storage } from "./storage";
import { loginSchema, insertStudentSchema, insertAttendanceSchema, insertFeeTransactionSchema, insertFeeTypeSchema, insertFeeMasterSchema, insertFeeDiscountSchema, insertFeeAllotmentSchema, insertClassSchema, insertSectionSchema, insertSubjectSchema, insertClassSubjectSchema, insertTimetableSchema, insertExamSchema, insertExamMarksSchema, insertLibraryBookSchema, insertLibraryIssueSchema, insertNoticeSchema, insertHomeworkSchema, insertTransportVehicleSchema, insertTransportRouteSchema, insertTransportStopSchema, insertHostelRoomSchema, insertHostelAllocationSchema, insertCertificateSchema, insertStudyMaterialSchema, insertStaffLeaveSchema } from "@shared/schema";
import { z } from "zod";
import OpenAI from "openai";

// Configure multer for file uploads
const uploadsDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const fileStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const subDir = req.path.includes('study-materials') ? 'materials' : 'receipts';
    const targetDir = path.join(uploadsDir, subDir);
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }
    cb(null, targetDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: fileStorage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB max
  fileFilter: (req, file, cb) => {
    const allowedTypes = /pdf|doc|docx|ppt|pptx|xls|xlsx|jpg|jpeg|png|gif|mp4|webm|mp3/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (extname || mimetype) {
      return cb(null, true);
    }
    cb(new Error('Invalid file type'));
  }
});


const zaiClient = new OpenAI({
  apiKey: process.env.ZAI_API_KEY,
  baseURL: "https://api.z.ai/api/paas/v4",
});

declare module "express-session" {
  interface SessionData {
    userId?: string;
  }
}

const requireAuth = (req: Request, res: Response, next: NextFunction) => {
  if (!req.session.userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  next();
};

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.use(
    session({
      secret: process.env.SESSION_SECRET || "smart-school-secret-key",
      resave: false,
      saveUninitialized: false,
      cookie: {
        secure: process.env.NODE_ENV === "production",
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000,
      },
    })
  );

  // ==================== AUTH ROUTES ====================
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = loginSchema.parse(req.body);

      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ message: "Invalid username or password" });
      }

      const isValid = await storage.validatePassword(password, user.password);
      if (!isValid) {
        return res.status(401).json({ message: "Invalid username or password" });
      }

      req.session.userId = user.id;

      const { password: _, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: "Failed to logout" });
      }
      res.json({ message: "Logged out successfully" });
    });
  });

  app.get("/api/auth/me", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const user = await storage.getUser(req.session.userId);
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    const { password: _, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  });

  // ==================== STUDENTS CRUD ====================
  app.get("/api/students", requireAuth, async (req, res) => {
    try {
      const students = await storage.getStudents();
      res.json(students);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch students" });
    }
  });

  app.get("/api/students/:id", requireAuth, async (req, res) => {
    try {
      const student = await storage.getStudent(req.params.id);
      if (!student) {
        return res.status(404).json({ message: "Student not found" });
      }
      res.json(student);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch student" });
    }
  });

  app.post("/api/students", requireAuth, async (req, res) => {
    try {
      const validatedData = insertStudentSchema.parse(req.body);
      const student = await storage.createStudent(validatedData);
      res.status(201).json(student);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create student" });
    }
  });

  app.put("/api/students/:id", requireAuth, async (req, res) => {
    try {
      const existingStudent = await storage.getStudent(req.params.id);
      if (!existingStudent) {
        return res.status(404).json({ message: "Student not found" });
      }

      const validatedData = insertStudentSchema.partial().parse(req.body);
      const student = await storage.updateStudent(req.params.id, validatedData);
      res.json(student);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update student" });
    }
  });

  app.delete("/api/students/:id", requireAuth, async (req, res) => {
    try {
      const existingStudent = await storage.getStudent(req.params.id);
      if (!existingStudent) {
        return res.status(404).json({ message: "Student not found" });
      }

      const deleted = await storage.deleteStudent(req.params.id);
      if (deleted) {
        res.json({ message: "Student deleted successfully" });
      } else {
        res.status(500).json({ message: "Failed to delete student" });
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to delete student" });
    }
  });

  // ==================== CLASSES & SECTIONS ====================
  app.get("/api/classes", requireAuth, async (req, res) => {
    try {
      const classes = await storage.getClasses();
      res.json(classes);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch classes" });
    }
  });

  app.get("/api/classes/:id", requireAuth, async (req, res) => {
    try {
      const classData = await storage.getClass(req.params.id);
      if (!classData) {
        return res.status(404).json({ message: "Class not found" });
      }
      res.json(classData);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch class" });
    }
  });

  app.post("/api/classes", requireAuth, async (req, res) => {
    try {
      const validatedData = insertClassSchema.parse(req.body);
      const newClass = await storage.createClass(validatedData);
      res.status(201).json(newClass);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create class" });
    }
  });

  app.put("/api/classes/:id", requireAuth, async (req, res) => {
    try {
      const existingClass = await storage.getClass(req.params.id);
      if (!existingClass) {
        return res.status(404).json({ message: "Class not found" });
      }

      const validatedData = insertClassSchema.partial().parse(req.body);
      const updatedClass = await storage.updateClass(req.params.id, validatedData);
      res.json(updatedClass);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update class" });
    }
  });

  app.delete("/api/classes/:id", requireAuth, async (req, res) => {
    try {
      const existingClass = await storage.getClass(req.params.id);
      if (!existingClass) {
        return res.status(404).json({ message: "Class not found" });
      }

      const deleted = await storage.deleteClass(req.params.id);
      if (deleted) {
        res.json({ message: "Class deleted successfully" });
      } else {
        res.status(500).json({ message: "Failed to delete class" });
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to delete class" });
    }
  });

  app.get("/api/sections", requireAuth, async (req, res) => {
    try {
      const classId = req.query.classId as string | undefined;
      const sections = await storage.getSections(classId);
      res.json(sections);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch sections" });
    }
  });

  app.get("/api/sections/:id", requireAuth, async (req, res) => {
    try {
      const section = await storage.getSection(req.params.id);
      if (!section) {
        return res.status(404).json({ message: "Section not found" });
      }
      res.json(section);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch section" });
    }
  });

  app.post("/api/sections", requireAuth, async (req, res) => {
    try {
      const validatedData = insertSectionSchema.parse(req.body);
      const newSection = await storage.createSection(validatedData);
      res.status(201).json(newSection);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create section" });
    }
  });

  app.put("/api/sections/:id", requireAuth, async (req, res) => {
    try {
      const existingSection = await storage.getSection(req.params.id);
      if (!existingSection) {
        return res.status(404).json({ message: "Section not found" });
      }

      const validatedData = insertSectionSchema.partial().parse(req.body);
      const updatedSection = await storage.updateSection(req.params.id, validatedData);
      res.json(updatedSection);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update section" });
    }
  });

  app.delete("/api/sections/:id", requireAuth, async (req, res) => {
    try {
      const existingSection = await storage.getSection(req.params.id);
      if (!existingSection) {
        return res.status(404).json({ message: "Section not found" });
      }

      const deleted = await storage.deleteSection(req.params.id);
      if (deleted) {
        res.json({ message: "Section deleted successfully" });
      } else {
        res.status(500).json({ message: "Failed to delete section" });
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to delete section" });
    }
  });

  app.get("/api/subjects", requireAuth, async (req, res) => {
    try {
      const subjects = await storage.getSubjects();
      res.json(subjects);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch subjects" });
    }
  });

  app.get("/api/subjects/:id", requireAuth, async (req, res) => {
    try {
      const subject = await storage.getSubject(req.params.id);
      if (!subject) {
        return res.status(404).json({ message: "Subject not found" });
      }
      res.json(subject);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch subject" });
    }
  });

  app.post("/api/subjects", requireAuth, async (req, res) => {
    try {
      const validatedData = insertSubjectSchema.parse(req.body);
      const subject = await storage.createSubject(validatedData);
      res.status(201).json(subject);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create subject" });
    }
  });

  app.put("/api/subjects/:id", requireAuth, async (req, res) => {
    try {
      const existingSubject = await storage.getSubject(req.params.id);
      if (!existingSubject) {
        return res.status(404).json({ message: "Subject not found" });
      }

      const validatedData = insertSubjectSchema.partial().parse(req.body);
      const subject = await storage.updateSubject(req.params.id, validatedData);
      res.json(subject);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update subject" });
    }
  });

  app.delete("/api/subjects/:id", requireAuth, async (req, res) => {
    try {
      const existingSubject = await storage.getSubject(req.params.id);
      if (!existingSubject) {
        return res.status(404).json({ message: "Subject not found" });
      }

      const deleted = await storage.deleteSubject(req.params.id);
      if (deleted) {
        res.json({ message: "Subject deleted successfully" });
      } else {
        res.status(500).json({ message: "Failed to delete subject" });
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to delete subject" });
    }
  });

  // ==================== CLASS-SUBJECTS ====================
  app.get("/api/class-subjects", requireAuth, async (req, res) => {
    try {
      const classId = req.query.classId as string | undefined;
      const classSubjects = await storage.getClassSubjects(classId);
      res.json(classSubjects);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch class subjects" });
    }
  });

  app.post("/api/class-subjects", requireAuth, async (req, res) => {
    try {
      const validatedData = insertClassSubjectSchema.parse(req.body);
      const classSubject = await storage.createClassSubject(validatedData);
      res.status(201).json(classSubject);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to assign subject to class" });
    }
  });

  app.delete("/api/class-subjects/:id", requireAuth, async (req, res) => {
    try {
      const deleted = await storage.deleteClassSubject(req.params.id);
      if (deleted) {
        res.json({ message: "Subject removed from class successfully" });
      } else {
        res.status(404).json({ message: "Class subject mapping not found" });
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to remove subject from class" });
    }
  });

  // ==================== ATTENDANCE ====================
  app.get("/api/attendance", requireAuth, async (req, res) => {
    try {
      const { studentId, classId, date, sectionId } = req.query;
      const attendanceRecords = await storage.getAttendance(
        studentId as string | undefined,
        classId as string | undefined,
        date as string | undefined,
        sectionId as string | undefined
      );
      res.json(attendanceRecords);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch attendance" });
    }
  });

  app.get("/api/attendance/summary", requireAuth, async (req, res) => {
    try {
      const { classId, sectionId, month } = req.query;
      const summary = await storage.getAttendanceSummary(
        classId as string | undefined,
        sectionId as string | undefined,
        month as string | undefined
      );
      res.json(summary);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch attendance summary" });
    }
  });

  app.get("/api/attendance/student/:studentId", requireAuth, async (req, res) => {
    try {
      const { startDate, endDate } = req.query;
      const history = await storage.getStudentAttendanceHistory(
        req.params.studentId,
        startDate as string | undefined,
        endDate as string | undefined
      );
      res.json(history);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch student attendance history" });
    }
  });

  const batchAttendanceSchema = z.object({
    records: z.array(insertAttendanceSchema),
  });

  app.post("/api/attendance", requireAuth, async (req, res) => {
    try {
      const { records } = batchAttendanceSchema.parse(req.body);

      const recordsWithMarker = records.map(record => ({
        ...record,
        markedBy: req.session.userId,
      }));

      const created = await storage.createAttendanceBatch(recordsWithMarker);
      res.status(201).json(created);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create attendance records" });
    }
  });

  app.put("/api/attendance/:id", requireAuth, async (req, res) => {
    try {
      const existingRecord = await storage.getAttendanceById(req.params.id);
      if (!existingRecord) {
        return res.status(404).json({ message: "Attendance record not found" });
      }

      const validatedData = insertAttendanceSchema.partial().parse(req.body);
      const updated = await storage.updateAttendance(req.params.id, validatedData);
      res.json(updated);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update attendance record" });
    }
  });

  // ==================== FEES ====================
  // Fee Types CRUD
  app.get("/api/fees/types", requireAuth, async (req, res) => {
    try {
      const feeTypes = await storage.getFeeTypes();
      res.json(feeTypes);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch fee types" });
    }
  });

  app.get("/api/fees/types/:id", requireAuth, async (req, res) => {
    try {
      const feeType = await storage.getFeeType(req.params.id);
      if (!feeType) {
        return res.status(404).json({ message: "Fee type not found" });
      }
      res.json(feeType);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch fee type" });
    }
  });

  app.post("/api/fees/types", requireAuth, async (req, res) => {
    try {
      const validatedData = insertFeeTypeSchema.parse(req.body);
      const feeType = await storage.createFeeType(validatedData);
      res.status(201).json(feeType);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create fee type" });
    }
  });

  app.put("/api/fees/types/:id", requireAuth, async (req, res) => {
    try {
      const existing = await storage.getFeeType(req.params.id);
      if (!existing) {
        return res.status(404).json({ message: "Fee type not found" });
      }
      const validatedData = insertFeeTypeSchema.partial().parse(req.body);
      const feeType = await storage.updateFeeType(req.params.id, validatedData);
      res.json(feeType);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update fee type" });
    }
  });

  app.delete("/api/fees/types/:id", requireAuth, async (req, res) => {
    try {
      const existing = await storage.getFeeType(req.params.id);
      if (!existing) {
        return res.status(404).json({ message: "Fee type not found" });
      }
      const deleted = await storage.deleteFeeType(req.params.id);
      if (deleted) {
        res.json({ message: "Fee type deleted successfully" });
      } else {
        res.status(500).json({ message: "Failed to delete fee type" });
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to delete fee type" });
    }
  });

  // Fee Structures (Fee Masters) CRUD
  app.get("/api/fees/structures", requireAuth, async (req, res) => {
    try {
      const { classId } = req.query;
      const structures = await storage.getFeeMasters(classId as string | undefined);
      res.json(structures);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch fee structures" });
    }
  });

  app.get("/api/fees/structures/:id", requireAuth, async (req, res) => {
    try {
      const structure = await storage.getFeeMaster(req.params.id);
      if (!structure) {
        return res.status(404).json({ message: "Fee structure not found" });
      }
      res.json(structure);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch fee structure" });
    }
  });

  app.post("/api/fees/structures", requireAuth, async (req, res) => {
    try {
      const validatedData = insertFeeMasterSchema.parse(req.body);
      const structure = await storage.createFeeMaster(validatedData);
      res.status(201).json(structure);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create fee structure" });
    }
  });

  app.put("/api/fees/structures/:id", requireAuth, async (req, res) => {
    try {
      const existing = await storage.getFeeMaster(req.params.id);
      if (!existing) {
        return res.status(404).json({ message: "Fee structure not found" });
      }
      const validatedData = insertFeeMasterSchema.partial().parse(req.body);
      const structure = await storage.updateFeeMaster(req.params.id, validatedData);
      res.json(structure);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update fee structure" });
    }
  });

  app.delete("/api/fees/structures/:id", requireAuth, async (req, res) => {
    try {
      const existing = await storage.getFeeMaster(req.params.id);
      if (!existing) {
        return res.status(404).json({ message: "Fee structure not found" });
      }
      const deleted = await storage.deleteFeeMaster(req.params.id);
      if (deleted) {
        res.json({ message: "Fee structure deleted successfully" });
      } else {
        res.status(500).json({ message: "Failed to delete fee structure" });
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to delete fee structure" });
    }
  });

  // Fee Discounts CRUD
  app.get("/api/fees/discounts", requireAuth, async (req, res) => {
    try {
      const discounts = await storage.getFeeDiscounts();
      res.json(discounts);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch fee discounts" });
    }
  });

  app.get("/api/fees/discounts/:id", requireAuth, async (req, res) => {
    try {
      const discount = await storage.getFeeDiscount(req.params.id);
      if (!discount) {
        return res.status(404).json({ message: "Fee discount not found" });
      }
      res.json(discount);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch fee discount" });
    }
  });

  app.post("/api/fees/discounts", requireAuth, async (req, res) => {
    try {
      const validatedData = insertFeeDiscountSchema.parse(req.body);
      const discount = await storage.createFeeDiscount(validatedData);
      res.status(201).json(discount);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create fee discount" });
    }
  });

  app.put("/api/fees/discounts/:id", requireAuth, async (req, res) => {
    try {
      const existing = await storage.getFeeDiscount(req.params.id);
      if (!existing) {
        return res.status(404).json({ message: "Fee discount not found" });
      }
      const validatedData = insertFeeDiscountSchema.partial().parse(req.body);
      const discount = await storage.updateFeeDiscount(req.params.id, validatedData);
      res.json(discount);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update fee discount" });
    }
  });

  app.delete("/api/fees/discounts/:id", requireAuth, async (req, res) => {
    try {
      const existing = await storage.getFeeDiscount(req.params.id);
      if (!existing) {
        return res.status(404).json({ message: "Fee discount not found" });
      }
      const deleted = await storage.deleteFeeDiscount(req.params.id);
      if (deleted) {
        res.json({ message: "Fee discount deleted successfully" });
      } else {
        res.status(500).json({ message: "Failed to delete fee discount" });
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to delete fee discount" });
    }
  });

  // Fee Allotments CRUD
  app.get("/api/fees/allotments", requireAuth, async (req, res) => {
    try {
      const { studentId, classId } = req.query;
      const allotments = await storage.getFeeAllotments(
        studentId as string | undefined,
        classId as string | undefined
      );
      res.json(allotments);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch fee allotments" });
    }
  });

  app.get("/api/fees/allotments/:id", requireAuth, async (req, res) => {
    try {
      const allotment = await storage.getFeeAllotment(req.params.id);
      if (!allotment) {
        return res.status(404).json({ message: "Fee allotment not found" });
      }
      res.json(allotment);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch fee allotment" });
    }
  });

  app.get("/api/fees/student/:studentId", requireAuth, async (req, res) => {
    try {
      const allotments = await storage.getFeeAllotments(req.params.studentId);
      const transactions = await storage.getFeeTransactions(req.params.studentId);
      const student = await storage.getStudent(req.params.studentId);

      if (!student) {
        return res.status(404).json({ message: "Student not found" });
      }

      res.json({ student, allotments, transactions });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch student fee details" });
    }
  });

  app.post("/api/fees/allotments", requireAuth, async (req, res) => {
    try {
      const validatedData = insertFeeAllotmentSchema.parse(req.body);
      const allotment = await storage.createFeeAllotment(validatedData);
      res.status(201).json(allotment);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create fee allotment" });
    }
  });

  app.put("/api/fees/allotments/:id", requireAuth, async (req, res) => {
    try {
      const existing = await storage.getFeeAllotment(req.params.id);
      if (!existing) {
        return res.status(404).json({ message: "Fee allotment not found" });
      }
      const validatedData = insertFeeAllotmentSchema.partial().parse(req.body);
      const allotment = await storage.updateFeeAllotment(req.params.id, validatedData);
      res.json(allotment);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update fee allotment" });
    }
  });

  app.delete("/api/fees/allotments/:id", requireAuth, async (req, res) => {
    try {
      const existing = await storage.getFeeAllotment(req.params.id);
      if (!existing) {
        return res.status(404).json({ message: "Fee allotment not found" });
      }
      const deleted = await storage.deleteFeeAllotment(req.params.id);
      if (deleted) {
        res.json({ message: "Fee allotment deleted successfully" });
      } else {
        res.status(500).json({ message: "Failed to delete fee allotment" });
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to delete fee allotment" });
    }
  });

  // Legacy fees endpoint for backward compatibility
  app.get("/api/fees", requireAuth, async (req, res) => {
    try {
      const { studentId, classId } = req.query;
      const allotments = await storage.getFeeAllotments(
        studentId as string | undefined,
        classId as string | undefined
      );
      res.json(allotments);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch fee allotments" });
    }
  });

  // Fee Transactions
  app.get("/api/fees/transactions", requireAuth, async (req, res) => {
    try {
      const { studentId, dateFrom, dateTo, paymentMode } = req.query;
      const transactions = await storage.getFeeTransactions(
        studentId as string | undefined,
        dateFrom as string | undefined,
        dateTo as string | undefined,
        paymentMode as string | undefined
      );
      res.json(transactions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch fee transactions" });
    }
  });

  app.get("/api/fees/transactions/:id", requireAuth, async (req, res) => {
    try {
      const transaction = await storage.getFeeTransaction(req.params.id);
      if (!transaction) {
        return res.status(404).json({ message: "Transaction not found" });
      }
      res.json(transaction);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch transaction" });
    }
  });

  // Fee Collection
  app.post("/api/fees/collect", requireAuth, async (req, res) => {
    try {
      const receiptNo = await storage.getNextReceiptNumber();

      const transactionData = {
        ...req.body,
        receiptNo,
        collectedBy: req.session.userId,
      };

      const validatedData = insertFeeTransactionSchema.parse(transactionData);
      const transaction = await storage.createFeeTransaction(validatedData);

      // Update allotment status if provided
      if (req.body.allotmentId) {
        const allotment = await storage.getFeeAllotment(req.body.allotmentId);
        if (allotment) {
          const totalPaid = parseFloat(allotment.paidAmount || "0") + parseFloat(req.body.amountPaid || "0");
          const netAmount = parseFloat(allotment.netAmount || "0");

          let newStatus: "pending" | "partial" | "paid" = "pending";
          if (totalPaid >= netAmount) {
            newStatus = "paid";
          } else if (totalPaid > 0) {
            newStatus = "partial";
          }

          await storage.updateFeeAllotment(req.body.allotmentId, {
            paidAmount: totalPaid.toString(),
            status: newStatus,
          });
        }
      }

      res.status(201).json(transaction);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to collect fee payment" });
    }
  });

  // Fee Receipt
  app.get("/api/fees/receipt/:transactionId", requireAuth, async (req, res) => {
    try {
      const transaction = await storage.getFeeTransaction(req.params.transactionId);
      if (!transaction) {
        return res.status(404).json({ message: "Transaction not found" });
      }

      const student = await storage.getStudent(transaction.studentId);
      if (!student) {
        return res.status(404).json({ message: "Student not found" });
      }

      const studentClass = student.classId ? await storage.getClass(student.classId) : null;
      const section = student.sectionId ? await storage.getSection(student.sectionId) : null;

      const receiptData = {
        transaction,
        student: {
          ...student,
          className: studentClass?.name || "",
          sectionName: section?.name || "",
        },
        school: {
          name: "Smart School",
          address: "123 Education Lane, Knowledge City",
          phone: "+91 98765 43210",
          email: "info@smartschool.edu.in",
          website: "www.smartschool.edu.in",
        },
        generatedAt: new Date().toISOString(),
      };

      res.json(receiptData);
    } catch (error) {
      res.status(500).json({ message: "Failed to generate receipt" });
    }
  });

  // ==================== AI ROUTES ====================
  app.get("/api/ai/settings", requireAuth, async (req, res) => {
    try {
      const settings = await storage.getAiSettings();
      res.json(settings);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch AI settings" });
    }
  });

  app.post("/api/ai/chat", requireAuth, async (req, res) => {
    try {
      const { message } = req.body;

      const user = await storage.getUser(req.session.userId!);
      const students = await storage.getStudents();
      const classes = await storage.getClasses();

      const systemPrompt = `You are a helpful AI assistant for Smart School Management System, an Indian school serving CBSE/ICSE/State board students.

Current Context:
- Total Students: ${students.length}
- Total Classes: ${classes.length}
- User Role: ${user?.role || 'unknown'}
- User Name: ${user?.firstName} ${user?.lastName}

You help with:
- Attendance information and tracking
- Fee status, payments, and financial queries (use ₹ for currency, lakhs/crores notation)
- Exam schedules and results
- Timetable and class schedules
- Homework assignments
- Library book information
- Transport and hostel details
- General school administration queries

Always be helpful, concise, and use Indian English conventions. Format amounts in Indian Rupees (₹) with proper lakh/crore notation.`;

      const completion = await zaiClient.chat.completions.create({
        model: "glm-4.7",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: message }
        ],
        max_tokens: 500,
        temperature: 0.7,
      });

      const response = completion.choices[0]?.message?.content || "I apologize, but I couldn't process your request. Please try again.";

      res.json({ response });
    } catch (error) {
      console.error("AI Chat Error:", error);
      res.status(500).json({ message: "Failed to process chat request" });
    }
  });

  // ==================== TIMETABLE ====================
  app.get("/api/timetable", requireAuth, async (req, res) => {
    try {
      const { classId, sectionId } = req.query;
      const timetable = await storage.getTimetable(
        classId as string | undefined,
        sectionId as string | undefined
      );
      res.json(timetable);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch timetable" });
    }
  });

  app.get("/api/timetable/teacher/:teacherId", requireAuth, async (req, res) => {
    try {
      const timetable = await storage.getTimetableByTeacher(req.params.teacherId);
      res.json(timetable);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch teacher's schedule" });
    }
  });

  app.post("/api/timetable", requireAuth, async (req, res) => {
    try {
      const validatedData = insertTimetableSchema.parse(req.body);

      if (validatedData.teacherId) {
        const existingSlots = await storage.getTimetable();
        const conflict = existingSlots.find(slot =>
          slot.teacherId === validatedData.teacherId &&
          slot.dayOfWeek === validatedData.dayOfWeek &&
          slot.startTime === validatedData.startTime
        );

        if (conflict) {
          return res.status(400).json({
            message: "Teacher is already assigned to another class at this time",
            conflict: true
          });
        }
      }

      const slot = await storage.createTimetableSlot(validatedData);
      res.status(201).json(slot);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create timetable slot" });
    }
  });

  app.put("/api/timetable/:id", requireAuth, async (req, res) => {
    try {
      const existingSlot = await storage.getTimetableSlot(req.params.id);
      if (!existingSlot) {
        return res.status(404).json({ message: "Timetable slot not found" });
      }

      const validatedData = insertTimetableSchema.partial().parse(req.body);

      if (validatedData.teacherId || validatedData.dayOfWeek !== undefined || validatedData.startTime) {
        const checkTeacherId = validatedData.teacherId || existingSlot.teacherId;
        const checkDayOfWeek = validatedData.dayOfWeek ?? existingSlot.dayOfWeek;
        const checkStartTime = validatedData.startTime || existingSlot.startTime;

        if (checkTeacherId) {
          const existingSlots = await storage.getTimetable();
          const conflict = existingSlots.find(slot =>
            slot.id !== req.params.id &&
            slot.teacherId === checkTeacherId &&
            slot.dayOfWeek === checkDayOfWeek &&
            slot.startTime === checkStartTime
          );

          if (conflict) {
            return res.status(400).json({
              message: "Teacher is already assigned to another class at this time",
              conflict: true
            });
          }
        }
      }

      const slot = await storage.updateTimetableSlot(req.params.id, validatedData);
      res.json(slot);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update timetable slot" });
    }
  });

  app.delete("/api/timetable/:id", requireAuth, async (req, res) => {
    try {
      const existingSlot = await storage.getTimetableSlot(req.params.id);
      if (!existingSlot) {
        return res.status(404).json({ message: "Timetable slot not found" });
      }

      const deleted = await storage.deleteTimetableSlot(req.params.id);
      if (deleted) {
        res.json({ message: "Timetable slot deleted successfully" });
      } else {
        res.status(500).json({ message: "Failed to delete timetable slot" });
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to delete timetable slot" });
    }
  });

  app.get("/api/teachers", requireAuth, async (req, res) => {
    try {
      const teachers = await storage.getTeachers();
      const teachersWithoutPassword = teachers.map(({ password, ...teacher }) => teacher);
      res.json(teachersWithoutPassword);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch teachers" });
    }
  });

  // ==================== TEACHER MY CLASSES ====================
  app.get("/api/teacher/my-classes", requireAuth, async (req, res) => {
    try {
      const teacherId = req.session.userId;
      if (!teacherId) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const timetableEntries = await storage.getTimetableByTeacher(teacherId);
      const allClasses = await storage.getClasses();
      const allSections = await storage.getSections();
      const allSubjects = await storage.getSubjects();
      const allStudents = await storage.getStudents();
      const allHomework = await storage.getHomework();

      const classMap = new Map<string, {
        classId: string;
        className: string;
        sectionId: string;
        sectionName: string;
        subjects: Array<{ id: string; name: string }>;
        studentCount: number;
        nextScheduledClass: { dayOfWeek: number; startTime: string; endTime: string } | null;
        recentHomework: Array<{ id: string; title: string; submissionDate: string }>;
      }>();

      const now = new Date();
      const currentDay = now.getDay() === 0 ? 7 : now.getDay();
      const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

      for (const entry of timetableEntries) {
        const key = `${entry.classId}-${entry.sectionId}`;
        const classData = allClasses.find(c => c.id === entry.classId);
        const sectionData = allSections.find(s => s.id === entry.sectionId);
        const subjectData = allSubjects.find(s => s.id === entry.subjectId);

        if (!classData || !sectionData) continue;

        if (!classMap.has(key)) {
          const studentsInClass = allStudents.filter(
            s => s.classId === entry.classId && s.sectionId === entry.sectionId
          );
          const classHomework = allHomework
            .filter(h => h.classId === entry.classId && h.teacherId === teacherId)
            .sort((a, b) => new Date(b.submissionDate).getTime() - new Date(a.submissionDate).getTime())
            .slice(0, 3);

          classMap.set(key, {
            classId: entry.classId,
            className: classData.name,
            sectionId: entry.sectionId,
            sectionName: sectionData.name,
            subjects: [],
            studentCount: studentsInClass.length,
            nextScheduledClass: null,
            recentHomework: classHomework.map(h => ({
              id: h.id,
              title: h.title,
              submissionDate: h.submissionDate
            }))
          });
        }

        const classEntry = classMap.get(key)!;

        if (subjectData && !classEntry.subjects.some(s => s.id === subjectData.id)) {
          classEntry.subjects.push({ id: subjectData.id, name: subjectData.name });
        }

        const isUpcoming =
          entry.dayOfWeek > currentDay ||
          (entry.dayOfWeek === currentDay && entry.startTime > currentTime);

        if (isUpcoming) {
          if (!classEntry.nextScheduledClass ||
            entry.dayOfWeek < classEntry.nextScheduledClass.dayOfWeek ||
            (entry.dayOfWeek === classEntry.nextScheduledClass.dayOfWeek &&
              entry.startTime < classEntry.nextScheduledClass.startTime)) {
            classEntry.nextScheduledClass = {
              dayOfWeek: entry.dayOfWeek,
              startTime: entry.startTime,
              endTime: entry.endTime
            };
          }
        }
      }

      res.json(Array.from(classMap.values()));
    } catch (error) {
      console.error("Failed to fetch teacher classes:", error);
      res.status(500).json({ message: "Failed to fetch teacher classes" });
    }
  });

  app.get("/api/teacher/my-schedule", requireAuth, async (req, res) => {
    try {
      const teacherId = req.session.userId;
      if (!teacherId) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const timetableEntries = await storage.getTimetableByTeacher(teacherId);
      const allClasses = await storage.getClasses();
      const allSections = await storage.getSections();
      const allSubjects = await storage.getSubjects();

      const schedule = timetableEntries.map(entry => {
        const classData = allClasses.find(c => c.id === entry.classId);
        const sectionData = allSections.find(s => s.id === entry.sectionId);
        const subjectData = allSubjects.find(s => s.id === entry.subjectId);

        return {
          id: entry.id,
          classId: entry.classId,
          className: classData?.name || "Unknown",
          sectionId: entry.sectionId,
          sectionName: sectionData?.name || "Unknown",
          subjectId: entry.subjectId,
          subjectName: subjectData?.name || "Unknown",
          dayOfWeek: entry.dayOfWeek,
          startTime: entry.startTime,
          endTime: entry.endTime,
          roomNumber: entry.roomNumber
        };
      });

      res.json(schedule);
    } catch (error) {
      console.error("Failed to fetch teacher schedule:", error);
      res.status(500).json({ message: "Failed to fetch teacher schedule" });
    }
  });

  app.get("/api/teacher/class-students/:classId/:sectionId", requireAuth, async (req, res) => {
    try {
      const { classId, sectionId } = req.params;
      const allStudents = await storage.getStudents();
      const students = allStudents.filter(
        s => s.classId === classId && s.sectionId === sectionId
      );
      res.json(students);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch class students" });
    }
  });

  // ==================== EXAMS ====================
  app.get("/api/exams", requireAuth, async (req, res) => {
    try {
      const exams = await storage.getExams();
      res.json(exams);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch exams" });
    }
  });

  app.get("/api/exams/:id", requireAuth, async (req, res) => {
    try {
      const exam = await storage.getExam(req.params.id);
      if (!exam) {
        return res.status(404).json({ message: "Exam not found" });
      }
      res.json(exam);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch exam" });
    }
  });

  app.post("/api/exams", requireAuth, async (req, res) => {
    try {
      const validatedData = insertExamSchema.parse(req.body);
      const exam = await storage.createExam(validatedData);
      res.status(201).json(exam);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create exam" });
    }
  });

  app.put("/api/exams/:id", requireAuth, async (req, res) => {
    try {
      const existingExam = await storage.getExam(req.params.id);
      if (!existingExam) {
        return res.status(404).json({ message: "Exam not found" });
      }

      const validatedData = insertExamSchema.partial().parse(req.body);
      const exam = await storage.updateExam(req.params.id, validatedData);
      res.json(exam);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update exam" });
    }
  });

  app.delete("/api/exams/:id", requireAuth, async (req, res) => {
    try {
      const existingExam = await storage.getExam(req.params.id);
      if (!existingExam) {
        return res.status(404).json({ message: "Exam not found" });
      }

      const deleted = await storage.deleteExam(req.params.id);
      if (deleted) {
        res.json({ message: "Exam deleted successfully" });
      } else {
        res.status(500).json({ message: "Failed to delete exam" });
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to delete exam" });
    }
  });

  // ==================== EXAM MARKS ====================
  app.get("/api/exam-marks", requireAuth, async (req, res) => {
    try {
      const { examId, classId, subjectId } = req.query;
      const marks = await storage.getExamMarks(
        examId as string | undefined,
        classId as string | undefined,
        subjectId as string | undefined
      );
      res.json(marks);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch exam marks" });
    }
  });

  const batchExamMarksSchema = z.object({
    marks: z.array(insertExamMarksSchema),
  });

  app.post("/api/exam-marks", requireAuth, async (req, res) => {
    try {
      const { marks } = batchExamMarksSchema.parse(req.body);

      const marksWithEntry = marks.map(mark => ({
        ...mark,
        enteredBy: req.session.userId,
      }));

      const created = await storage.createExamMarks(marksWithEntry);
      res.status(201).json(created);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create exam marks" });
    }
  });

  app.put("/api/exam-marks/:id", requireAuth, async (req, res) => {
    try {
      const existingMark = await storage.getExamMark(req.params.id);
      if (!existingMark) {
        return res.status(404).json({ message: "Exam mark not found" });
      }

      const validatedData = insertExamMarksSchema.partial().parse(req.body);
      const mark = await storage.updateExamMark(req.params.id, validatedData);
      res.json(mark);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update exam mark" });
    }
  });

  // ==================== LIBRARY BOOKS ====================
  app.get("/api/library/books", requireAuth, async (req, res) => {
    try {
      const { category } = req.query;
      const books = await storage.getLibraryBooks(category as string | undefined);
      res.json(books);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch library books" });
    }
  });

  app.get("/api/library/books/:id", requireAuth, async (req, res) => {
    try {
      const book = await storage.getLibraryBook(req.params.id);
      if (!book) {
        return res.status(404).json({ message: "Book not found" });
      }
      res.json(book);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch book" });
    }
  });

  app.post("/api/library/books", requireAuth, async (req, res) => {
    try {
      const validatedData = insertLibraryBookSchema.parse(req.body);
      const book = await storage.createLibraryBook(validatedData);
      res.status(201).json(book);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create book" });
    }
  });

  app.put("/api/library/books/:id", requireAuth, async (req, res) => {
    try {
      const existingBook = await storage.getLibraryBook(req.params.id);
      if (!existingBook) {
        return res.status(404).json({ message: "Book not found" });
      }

      const validatedData = insertLibraryBookSchema.partial().parse(req.body);
      const book = await storage.updateLibraryBook(req.params.id, validatedData);
      res.json(book);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update book" });
    }
  });

  app.delete("/api/library/books/:id", requireAuth, async (req, res) => {
    try {
      const existingBook = await storage.getLibraryBook(req.params.id);
      if (!existingBook) {
        return res.status(404).json({ message: "Book not found" });
      }

      const deleted = await storage.deleteLibraryBook(req.params.id);
      if (deleted) {
        res.json({ message: "Book deleted successfully" });
      } else {
        res.status(500).json({ message: "Failed to delete book" });
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to delete book" });
    }
  });

  // ==================== LIBRARY ISSUE/RETURN ====================
  app.get("/api/library/issued", requireAuth, async (req, res) => {
    try {
      const { status } = req.query;
      const issues = await storage.getLibraryIssues(status as string | undefined);
      res.json(issues);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch issued books" });
    }
  });

  app.post("/api/library/issue", requireAuth, async (req, res) => {
    try {
      const validatedData = insertLibraryIssueSchema.parse(req.body);

      const book = await storage.getLibraryBook(validatedData.bookId);
      if (!book) {
        return res.status(404).json({ message: "Book not found" });
      }

      if ((book.availableQuantity || 0) <= 0) {
        return res.status(400).json({ message: "Book is not available for issue" });
      }

      const issueWithIssuer = {
        ...validatedData,
        issuedBy: req.session.userId,
        status: 'issued' as const,
      };

      const issue = await storage.createLibraryIssue(issueWithIssuer);

      await storage.updateLibraryBook(book.id, {
        availableQuantity: (book.availableQuantity || 1) - 1
      });

      res.status(201).json(issue);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to issue book" });
    }
  });

  app.post("/api/library/return/:id", requireAuth, async (req, res) => {
    try {
      const issue = await storage.getLibraryIssue(req.params.id);
      if (!issue) {
        return res.status(404).json({ message: "Issue record not found" });
      }

      if (issue.status === 'returned') {
        return res.status(400).json({ message: "Book already returned" });
      }

      const today = new Date().toISOString().split('T')[0];
      const dueDate = new Date(issue.dueDate);
      const returnDate = new Date(today);

      let fineAmount = "0";
      if (returnDate > dueDate) {
        const diffTime = Math.abs(returnDate.getTime() - dueDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        const finePerDay = parseFloat(req.body.finePerDay || "2");
        fineAmount = (diffDays * finePerDay).toString();
      }

      const updatedIssue = await storage.updateLibraryIssue(req.params.id, {
        returnDate: today,
        status: 'returned',
        fineAmount
      });

      const book = await storage.getLibraryBook(issue.bookId);
      if (book) {
        await storage.updateLibraryBook(book.id, {
          availableQuantity: (book.availableQuantity || 0) + 1
        });
      }

      res.json(updatedIssue);
    } catch (error) {
      res.status(500).json({ message: "Failed to return book" });
    }
  });

  app.get("/api/library/history", requireAuth, async (req, res) => {
    try {
      const { studentId } = req.query;
      if (studentId) {
        const issues = await storage.getLibraryIssuesByMember(studentId as string);
        res.json(issues);
      } else {
        const issues = await storage.getLibraryIssues();
        res.json(issues);
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch borrowing history" });
    }
  });

  // ==================== TEACHERS ====================
  app.get("/api/teachers", requireAuth, async (req, res) => {
    try {
      const teachers = await storage.getTeachers();
      res.json(teachers);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch teachers" });
    }
  });

  // ==================== NOTICES ====================
  app.get("/api/notices", requireAuth, async (req, res) => {
    try {
      const notices = await storage.getNotices();
      res.json(notices);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch notices" });
    }
  });

  app.get("/api/notices/:id", requireAuth, async (req, res) => {
    try {
      const notice = await storage.getNotice(req.params.id);
      if (!notice) {
        return res.status(404).json({ message: "Notice not found" });
      }
      res.json(notice);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch notice" });
    }
  });

  app.post("/api/notices", requireAuth, async (req, res) => {
    try {
      const validatedData = insertNoticeSchema.parse(req.body);
      const noticeWithCreator = {
        ...validatedData,
        createdBy: req.session.userId,
      };
      const notice = await storage.createNotice(noticeWithCreator);
      res.status(201).json(notice);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create notice" });
    }
  });

  app.put("/api/notices/:id", requireAuth, async (req, res) => {
    try {
      const existingNotice = await storage.getNotice(req.params.id);
      if (!existingNotice) {
        return res.status(404).json({ message: "Notice not found" });
      }

      const validatedData = insertNoticeSchema.partial().parse(req.body);
      const notice = await storage.updateNotice(req.params.id, validatedData);
      res.json(notice);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update notice" });
    }
  });

  app.delete("/api/notices/:id", requireAuth, async (req, res) => {
    try {
      const existingNotice = await storage.getNotice(req.params.id);
      if (!existingNotice) {
        return res.status(404).json({ message: "Notice not found" });
      }

      const deleted = await storage.deleteNotice(req.params.id);
      if (deleted) {
        res.json({ message: "Notice deleted successfully" });
      } else {
        res.status(500).json({ message: "Failed to delete notice" });
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to delete notice" });
    }
  });

  // ==================== HOMEWORK ====================
  app.get("/api/homework", requireAuth, async (req, res) => {
    try {
      const { classId, subjectId } = req.query;
      const homeworkList = await storage.getHomework(
        classId as string | undefined,
        subjectId as string | undefined
      );
      res.json(homeworkList);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch homework" });
    }
  });

  app.get("/api/homework/class/:classId", requireAuth, async (req, res) => {
    try {
      const homeworkList = await storage.getHomework(req.params.classId);
      res.json(homeworkList);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch homework for class" });
    }
  });

  app.get("/api/homework/:id", requireAuth, async (req, res) => {
    try {
      const hw = await storage.getHomeworkById(req.params.id);
      if (!hw) {
        return res.status(404).json({ message: "Homework not found" });
      }
      res.json(hw);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch homework" });
    }
  });

  app.post("/api/homework", requireAuth, async (req, res) => {
    try {
      const validatedData = insertHomeworkSchema.parse(req.body);
      const hw = await storage.createHomework(validatedData);
      res.status(201).json(hw);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create homework" });
    }
  });

  app.put("/api/homework/:id", requireAuth, async (req, res) => {
    try {
      const existingHw = await storage.getHomeworkById(req.params.id);
      if (!existingHw) {
        return res.status(404).json({ message: "Homework not found" });
      }

      const validatedData = insertHomeworkSchema.partial().parse(req.body);
      const hw = await storage.updateHomework(req.params.id, validatedData);
      res.json(hw);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update homework" });
    }
  });

  app.delete("/api/homework/:id", requireAuth, async (req, res) => {
    try {
      const existingHw = await storage.getHomeworkById(req.params.id);
      if (!existingHw) {
        return res.status(404).json({ message: "Homework not found" });
      }

      const deleted = await storage.deleteHomework(req.params.id);
      if (deleted) {
        res.json({ message: "Homework deleted successfully" });
      } else {
        res.status(500).json({ message: "Failed to delete homework" });
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to delete homework" });
    }
  });

  // ==================== TRANSPORT ====================
  // Transport Routes CRUD
  app.get("/api/transport/routes", requireAuth, async (req, res) => {
    try {
      const routes = await storage.getTransportRoutes();
      res.json(routes);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch transport routes" });
    }
  });

  app.get("/api/transport/routes/:id", requireAuth, async (req, res) => {
    try {
      const route = await storage.getTransportRoute(req.params.id);
      if (!route) {
        return res.status(404).json({ message: "Transport route not found" });
      }
      res.json(route);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch transport route" });
    }
  });

  app.post("/api/transport/routes", requireAuth, async (req, res) => {
    try {
      const validatedData = insertTransportRouteSchema.parse(req.body);
      const route = await storage.createTransportRoute(validatedData);
      res.status(201).json(route);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create transport route" });
    }
  });

  app.put("/api/transport/routes/:id", requireAuth, async (req, res) => {
    try {
      const existingRoute = await storage.getTransportRoute(req.params.id);
      if (!existingRoute) {
        return res.status(404).json({ message: "Transport route not found" });
      }

      const validatedData = insertTransportRouteSchema.partial().parse(req.body);
      const route = await storage.updateTransportRoute(req.params.id, validatedData);
      res.json(route);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update transport route" });
    }
  });

  app.delete("/api/transport/routes/:id", requireAuth, async (req, res) => {
    try {
      const existingRoute = await storage.getTransportRoute(req.params.id);
      if (!existingRoute) {
        return res.status(404).json({ message: "Transport route not found" });
      }

      const deleted = await storage.deleteTransportRoute(req.params.id);
      if (deleted) {
        res.json({ message: "Transport route deleted successfully" });
      } else {
        res.status(500).json({ message: "Failed to delete transport route" });
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to delete transport route" });
    }
  });

  // Transport Vehicles CRUD
  app.get("/api/transport/vehicles", requireAuth, async (req, res) => {
    try {
      const vehicles = await storage.getTransportVehicles();
      res.json(vehicles);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch transport vehicles" });
    }
  });

  app.get("/api/transport/vehicles/:id", requireAuth, async (req, res) => {
    try {
      const vehicle = await storage.getTransportVehicle(req.params.id);
      if (!vehicle) {
        return res.status(404).json({ message: "Transport vehicle not found" });
      }
      res.json(vehicle);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch transport vehicle" });
    }
  });

  app.post("/api/transport/vehicles", requireAuth, async (req, res) => {
    try {
      const validatedData = insertTransportVehicleSchema.parse(req.body);
      const vehicle = await storage.createTransportVehicle(validatedData);
      res.status(201).json(vehicle);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create transport vehicle" });
    }
  });

  app.put("/api/transport/vehicles/:id", requireAuth, async (req, res) => {
    try {
      const existingVehicle = await storage.getTransportVehicle(req.params.id);
      if (!existingVehicle) {
        return res.status(404).json({ message: "Transport vehicle not found" });
      }

      const validatedData = insertTransportVehicleSchema.partial().parse(req.body);
      const vehicle = await storage.updateTransportVehicle(req.params.id, validatedData);
      res.json(vehicle);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update transport vehicle" });
    }
  });

  app.delete("/api/transport/vehicles/:id", requireAuth, async (req, res) => {
    try {
      const existingVehicle = await storage.getTransportVehicle(req.params.id);
      if (!existingVehicle) {
        return res.status(404).json({ message: "Transport vehicle not found" });
      }

      const deleted = await storage.deleteTransportVehicle(req.params.id);
      if (deleted) {
        res.json({ message: "Transport vehicle deleted successfully" });
      } else {
        res.status(500).json({ message: "Failed to delete transport vehicle" });
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to delete transport vehicle" });
    }
  });

  // Transport Stops
  app.get("/api/transport/stops", requireAuth, async (req, res) => {
    try {
      const { routeId } = req.query;
      const stops = await storage.getTransportStops(routeId as string | undefined);
      res.json(stops);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch transport stops" });
    }
  });

  app.post("/api/transport/stops", requireAuth, async (req, res) => {
    try {
      const validatedData = insertTransportStopSchema.parse(req.body);
      const stop = await storage.createTransportStop(validatedData);
      res.status(201).json(stop);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create transport stop" });
    }
  });

  app.delete("/api/transport/stops/:id", requireAuth, async (req, res) => {
    try {
      const deleted = await storage.deleteTransportStop(req.params.id);
      if (deleted) {
        res.json({ message: "Transport stop deleted successfully" });
      } else {
        res.status(404).json({ message: "Transport stop not found" });
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to delete transport stop" });
    }
  });

  // Student Transport Assignment
  app.get("/api/transport/students", requireAuth, async (req, res) => {
    try {
      const students = await storage.getStudentsWithTransport();
      res.json(students);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch students with transport" });
    }
  });

  const assignTransportSchema = z.object({
    studentId: z.string().min(1, "Student ID is required"),
    routeId: z.string().min(1, "Route ID is required"),
  });

  app.post("/api/transport/assign", requireAuth, async (req, res) => {
    try {
      const { studentId, routeId } = assignTransportSchema.parse(req.body);

      const student = await storage.getStudent(studentId);
      if (!student) {
        return res.status(404).json({ message: "Student not found" });
      }

      const route = await storage.getTransportRoute(routeId);
      if (!route) {
        return res.status(404).json({ message: "Transport route not found" });
      }

      const updatedStudent = await storage.assignStudentToTransport(studentId, routeId);
      res.json(updatedStudent);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to assign student to transport" });
    }
  });

  app.delete("/api/transport/unassign/:studentId", requireAuth, async (req, res) => {
    try {
      const student = await storage.getStudent(req.params.studentId);
      if (!student) {
        return res.status(404).json({ message: "Student not found" });
      }

      const updatedStudent = await storage.unassignStudentFromTransport(req.params.studentId);
      res.json(updatedStudent);
    } catch (error) {
      res.status(500).json({ message: "Failed to unassign student from transport" });
    }
  });

  // ==================== HOSTEL ====================
  // Hostels List
  app.get("/api/hostels", requireAuth, async (req, res) => {
    try {
      const hostels = await storage.getHostels();
      res.json(hostels);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch hostels" });
    }
  });

  // Hostel Rooms CRUD
  app.get("/api/hostel/rooms", requireAuth, async (req, res) => {
    try {
      const { hostelId } = req.query;
      const rooms = await storage.getHostelRooms(hostelId as string | undefined);
      res.json(rooms);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch hostel rooms" });
    }
  });

  app.get("/api/hostel/rooms/:id", requireAuth, async (req, res) => {
    try {
      const room = await storage.getHostelRoom(req.params.id);
      if (!room) {
        return res.status(404).json({ message: "Room not found" });
      }
      res.json(room);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch room" });
    }
  });

  app.post("/api/hostel/rooms", requireAuth, async (req, res) => {
    try {
      const validatedData = insertHostelRoomSchema.parse(req.body);
      const room = await storage.createHostelRoom(validatedData);
      res.status(201).json(room);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create room" });
    }
  });

  app.put("/api/hostel/rooms/:id", requireAuth, async (req, res) => {
    try {
      const existingRoom = await storage.getHostelRoom(req.params.id);
      if (!existingRoom) {
        return res.status(404).json({ message: "Room not found" });
      }

      const validatedData = insertHostelRoomSchema.partial().parse(req.body);
      const room = await storage.updateHostelRoom(req.params.id, validatedData);
      res.json(room);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update room" });
    }
  });

  app.delete("/api/hostel/rooms/:id", requireAuth, async (req, res) => {
    try {
      const existingRoom = await storage.getHostelRoom(req.params.id);
      if (!existingRoom) {
        return res.status(404).json({ message: "Room not found" });
      }

      const deleted = await storage.deleteHostelRoom(req.params.id);
      if (deleted) {
        res.json({ message: "Room deleted successfully" });
      } else {
        res.status(500).json({ message: "Failed to delete room" });
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to delete room" });
    }
  });

  // Hostel Allocations CRUD
  app.get("/api/hostel/allocations", requireAuth, async (req, res) => {
    try {
      const { roomId, isActive } = req.query;
      const allocations = await storage.getHostelAllocations(
        roomId as string | undefined,
        isActive === "true" ? true : isActive === "false" ? false : undefined
      );
      res.json(allocations);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch allocations" });
    }
  });

  app.get("/api/hostel/allocations/:id", requireAuth, async (req, res) => {
    try {
      const allocation = await storage.getHostelAllocation(req.params.id);
      if (!allocation) {
        return res.status(404).json({ message: "Allocation not found" });
      }
      res.json(allocation);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch allocation" });
    }
  });

  app.post("/api/hostel/allocate", requireAuth, async (req, res) => {
    try {
      const validatedData = insertHostelAllocationSchema.parse(req.body);
      const allocation = await storage.createHostelAllocation(validatedData);
      res.status(201).json(allocation);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to allocate room" });
    }
  });

  app.put("/api/hostel/allocations/:id", requireAuth, async (req, res) => {
    try {
      const existingAllocation = await storage.getHostelAllocation(req.params.id);
      if (!existingAllocation) {
        return res.status(404).json({ message: "Allocation not found" });
      }

      const validatedData = insertHostelAllocationSchema.partial().parse(req.body);
      const allocation = await storage.updateHostelAllocation(req.params.id, validatedData);
      res.json(allocation);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update allocation" });
    }
  });

  app.delete("/api/hostel/allocations/:id", requireAuth, async (req, res) => {
    try {
      const existingAllocation = await storage.getHostelAllocation(req.params.id);
      if (!existingAllocation) {
        return res.status(404).json({ message: "Allocation not found" });
      }

      const deleted = await storage.deleteHostelAllocation(req.params.id);
      if (deleted) {
        res.json({ message: "Allocation removed successfully" });
      } else {
        res.status(500).json({ message: "Failed to remove allocation" });
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to remove allocation" });
    }
  });

  // ==================== CERTIFICATES ====================
  app.get("/api/certificates", requireAuth, async (req, res) => {
    try {
      const { type } = req.query;
      const certs = await storage.getCertificates(type as string | undefined);
      res.json(certs);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch certificates" });
    }
  });

  app.get("/api/certificates/:id", requireAuth, async (req, res) => {
    try {
      const certificate = await storage.getCertificate(req.params.id);
      if (!certificate) {
        return res.status(404).json({ message: "Certificate not found" });
      }
      res.json(certificate);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch certificate" });
    }
  });

  const generateCertificateSchema = z.object({
    studentId: z.string().min(1, "Student is required"),
    certificateType: z.enum(['transfer', 'bonafide', 'character', 'leaving', 'marksheet', 'admit_card', 'id_card']),
    issueDate: z.string().min(1, "Issue date is required"),
    purpose: z.string().optional(),
    remarks: z.string().optional(),
    leavingDate: z.string().optional(),
    reasonForLeaving: z.string().optional(),
    conduct: z.string().optional(),
  });

  app.post("/api/certificates/generate", requireAuth, async (req, res) => {
    try {
      const validatedData = generateCertificateSchema.parse(req.body);

      const student = await storage.getStudent(validatedData.studentId);
      if (!student) {
        return res.status(404).json({ message: "Student not found" });
      }

      const studentClass = student.classId ? await storage.getClass(student.classId) : null;
      const section = student.sectionId ? await storage.getSection(student.sectionId) : null;

      const certificateNo = await storage.getNextCertificateNumber(validatedData.certificateType);

      const content = {
        studentName: `${student.firstName} ${student.lastName}`,
        admissionNo: student.admissionNo,
        rollNo: student.rollNo || '',
        className: studentClass?.name || '',
        sectionName: section?.name || '',
        dateOfBirth: student.dateOfBirth || '',
        fatherName: student.fatherName || '',
        motherName: student.motherName || '',
        address: student.currentAddress || student.permanentAddress || '',
        admissionDate: student.admissionDate || '',
        purpose: validatedData.purpose || '',
        remarks: validatedData.remarks || '',
        leavingDate: validatedData.leavingDate || '',
        reasonForLeaving: validatedData.reasonForLeaving || '',
        conduct: validatedData.conduct || 'Good',
        gender: student.gender || '',
        nationality: student.nationality || 'Indian',
        religion: student.religion || '',
        category: student.category || '',
      };

      const certificate = await storage.createCertificate({
        studentId: validatedData.studentId,
        certificateType: validatedData.certificateType,
        certificateNo,
        issueDate: validatedData.issueDate,
        content,
        generatedBy: req.session.userId,
      });

      res.status(201).json(certificate);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      console.error("Certificate generation error:", error);
      res.status(500).json({ message: "Failed to generate certificate" });
    }
  });

  app.delete("/api/certificates/:id", requireAuth, async (req, res) => {
    try {
      const existingCert = await storage.getCertificate(req.params.id);
      if (!existingCert) {
        return res.status(404).json({ message: "Certificate not found" });
      }

      const deleted = await storage.deleteCertificate(req.params.id);
      if (deleted) {
        res.json({ message: "Certificate deleted successfully" });
      } else {
        res.status(500).json({ message: "Failed to delete certificate" });
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to delete certificate" });
    }
  });

  // ==================== STUDENT PORTAL ====================
  app.get("/api/student/my-attendance", requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      if (!user || user.role !== 'student') {
        return res.status(403).json({ message: "Access denied. Students only." });
      }

      const allStudents = await storage.getStudents();
      const student = allStudents.find(s => s.userId === user.id);
      if (!student) {
        return res.status(404).json({ message: "Student profile not found" });
      }

      const attendance = await storage.getStudentAttendanceHistory(student.id);
      const totalRecords = attendance.length;
      const presentCount = attendance.filter(a => a.status === 'present' || a.status === 'late').length;
      const absentCount = attendance.filter(a => a.status === 'absent').length;
      const percentage = totalRecords > 0 ? Math.round((presentCount / totalRecords) * 100) : 0;

      res.json({
        student: {
          id: student.id,
          firstName: student.firstName,
          lastName: student.lastName,
          classId: student.classId,
          sectionId: student.sectionId,
        },
        attendance,
        summary: {
          totalDays: totalRecords,
          present: presentCount,
          absent: absentCount,
          late: attendance.filter(a => a.status === 'late').length,
          halfDay: attendance.filter(a => a.status === 'half_day').length,
          percentage,
        }
      });
    } catch (error) {
      console.error("My attendance error:", error);
      res.status(500).json({ message: "Failed to fetch attendance" });
    }
  });

  app.get("/api/student/my-exams", requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      if (!user || user.role !== 'student') {
        return res.status(403).json({ message: "Access denied. Students only." });
      }

      const allStudents = await storage.getStudents();
      const student = allStudents.find(s => s.userId === user.id);
      if (!student) {
        return res.status(404).json({ message: "Student profile not found" });
      }

      const exams = await storage.getExams();
      const subjects = await storage.getSubjects();
      const classes = await storage.getClasses();

      const studentClass = classes.find(c => c.id === student.classId);
      const today = new Date().toISOString().split('T')[0];

      const upcomingExams = exams.filter(e => e.startDate && e.startDate >= today);
      const pastExams = exams.filter(e => e.endDate && e.endDate < today);

      res.json({
        student: {
          id: student.id,
          firstName: student.firstName,
          lastName: student.lastName,
          className: studentClass?.name || 'Unknown',
        },
        upcomingExams,
        pastExams,
        subjects,
      });
    } catch (error) {
      console.error("My exams error:", error);
      res.status(500).json({ message: "Failed to fetch exams" });
    }
  });

  app.get("/api/student/my-results", requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      if (!user || user.role !== 'student') {
        return res.status(403).json({ message: "Access denied. Students only." });
      }

      const allStudents = await storage.getStudents();
      const student = allStudents.find(s => s.userId === user.id);
      if (!student) {
        return res.status(404).json({ message: "Student profile not found" });
      }

      const examMarks = await storage.getExamMarks();
      const studentMarks = examMarks.filter(m => m.studentId === student.id);
      const exams = await storage.getExams();
      const subjects = await storage.getSubjects();

      const resultsWithDetails = studentMarks.map(mark => {
        const exam = exams.find(e => e.id === mark.examId);
        const subject = subjects.find(s => s.id === mark.subjectId);
        return {
          ...mark,
          examName: exam?.name || 'Unknown Exam',
          examType: exam?.examType || 'unknown',
          subjectName: subject?.name || 'Unknown Subject',
        };
      });

      const totalMarks = studentMarks.reduce((sum, m) => sum + (parseFloat(m.marksObtained || '0')), 0);
      const avgPercentage = studentMarks.length > 0 ? Math.round((totalMarks / (studentMarks.length * 100)) * 100) : 0;

      res.json({
        student: {
          id: student.id,
          firstName: student.firstName,
          lastName: student.lastName,
        },
        results: resultsWithDetails,
        summary: {
          totalExams: new Set(studentMarks.map(m => m.examId)).size,
          totalSubjects: new Set(studentMarks.map(m => m.subjectId)).size,
          avgPercentage,
        }
      });
    } catch (error) {
      console.error("My results error:", error);
      res.status(500).json({ message: "Failed to fetch results" });
    }
  });

  app.get("/api/student/my-fees", requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      if (!user || user.role !== 'student') {
        return res.status(403).json({ message: "Access denied. Students only." });
      }

      const allStudents = await storage.getStudents();
      const student = allStudents.find(s => s.userId === user.id);
      if (!student) {
        return res.status(404).json({ message: "Student profile not found" });
      }

      const allotments = await storage.getFeeAllotments(student.id);
      const transactions = await storage.getFeeTransactions(student.id);
      const feeTypes = await storage.getFeeTypes();

      const totalFees = allotments.reduce((sum, a) => sum + parseFloat(a.netAmount || '0'), 0);
      const paidAmount = transactions.reduce((sum, t) => sum + parseFloat(t.amountPaid || '0'), 0);
      const pendingAmount = totalFees - paidAmount;

      res.json({
        student: {
          id: student.id,
          firstName: student.firstName,
          lastName: student.lastName,
          admissionNo: student.admissionNo,
        },
        allotments,
        transactions,
        feeTypes,
        summary: {
          totalFees,
          paidAmount,
          pendingAmount,
          status: pendingAmount <= 0 ? 'paid' : pendingAmount < totalFees ? 'partial' : 'pending',
        }
      });
    } catch (error) {
      console.error("My fees error:", error);
      res.status(500).json({ message: "Failed to fetch fees" });
    }
  });

  // ==================== PARENT ROUTES ====================
  app.get("/api/parent/children", requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      if (!user || user.role !== 'parent') {
        return res.status(403).json({ message: "Access denied. Parents only." });
      }

      const children = await storage.getStudentsByParentId(user.id);
      const allClasses = await storage.getClasses();
      const allSections = await storage.getSections();
      const allAttendance = await storage.getAttendance();
      const allFeeAllotments = await storage.getFeeAllotments();
      const allFeeTransactions = await storage.getFeeTransactions();

      const childrenWithDetails = children.map(child => {
        const classData = allClasses.find(c => c.id === child.classId);
        const sectionData = allSections.find(s => s.id === child.sectionId);

        const childAttendance = allAttendance.filter(a => a.studentId === child.id);
        const presentCount = childAttendance.filter(a => a.status === 'present' || a.status === 'late').length;
        const attendancePercentage = childAttendance.length > 0
          ? Math.round((presentCount / childAttendance.length) * 100)
          : 0;

        const childAllotments = allFeeAllotments.filter(a => a.studentId === child.id);
        const childTransactions = allFeeTransactions.filter(t => t.studentId === child.id);
        const totalFees = childAllotments.reduce((sum, a) => sum + parseFloat(a.netAmount || '0'), 0);
        const paidAmount = childTransactions.reduce((sum, t) => sum + parseFloat(t.amountPaid || '0'), 0);
        const pendingFees = Math.max(0, totalFees - paidAmount);

        return {
          ...child,
          className: classData?.name || 'Unknown',
          sectionName: sectionData?.name || '',
          attendancePercentage,
          pendingFees,
          totalFees,
          paidAmount,
        };
      });

      res.json(childrenWithDetails);
    } catch (error) {
      console.error("Parent children error:", error);
      res.status(500).json({ message: "Failed to fetch children" });
    }
  });

  app.get("/api/parent/child/:childId/attendance", requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      if (!user || user.role !== 'parent') {
        return res.status(403).json({ message: "Access denied. Parents only." });
      }

      const children = await storage.getStudentsByParentId(user.id);
      const child = children.find(c => c.id === req.params.childId);
      if (!child) {
        return res.status(404).json({ message: "Child not found" });
      }

      const { startDate, endDate } = req.query;
      const attendance = await storage.getStudentAttendanceHistory(
        child.id,
        startDate as string | undefined,
        endDate as string | undefined
      );

      const presentCount = attendance.filter(a => a.status === 'present' || a.status === 'late').length;
      const absentCount = attendance.filter(a => a.status === 'absent').length;
      const totalDays = attendance.length;
      const attendancePercentage = totalDays > 0 ? Math.round((presentCount / totalDays) * 100) : 0;

      res.json({
        child: {
          id: child.id,
          firstName: child.firstName,
          lastName: child.lastName,
        },
        attendance,
        summary: {
          totalDays,
          presentCount,
          absentCount,
          attendancePercentage,
        }
      });
    } catch (error) {
      console.error("Parent child attendance error:", error);
      res.status(500).json({ message: "Failed to fetch child attendance" });
    }
  });

  app.get("/api/parent/child/:childId/results", requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      if (!user || user.role !== 'parent') {
        return res.status(403).json({ message: "Access denied. Parents only." });
      }

      const children = await storage.getStudentsByParentId(user.id);
      const child = children.find(c => c.id === req.params.childId);
      if (!child) {
        return res.status(404).json({ message: "Child not found" });
      }

      const examMarks = await storage.getExamMarks();
      const studentMarks = examMarks.filter(m => m.studentId === child.id);
      const exams = await storage.getExams();
      const subjects = await storage.getSubjects();
      const allClasses = await storage.getClasses();

      const childClass = allClasses.find(c => c.id === child.classId);

      const resultsWithDetails = studentMarks.map(mark => {
        const exam = exams.find(e => e.id === mark.examId);
        const subject = subjects.find(s => s.id === mark.subjectId);
        return {
          ...mark,
          examName: exam?.name || 'Unknown Exam',
          examType: exam?.examType || 'unknown',
          subjectName: subject?.name || 'Unknown Subject',
        };
      });

      const totalMarks = studentMarks.reduce((sum, m) => sum + (parseFloat(m.marksObtained || '0')), 0);
      const avgPercentage = studentMarks.length > 0 ? Math.round((totalMarks / (studentMarks.length * 100)) * 100) : 0;

      res.json({
        child: {
          id: child.id,
          firstName: child.firstName,
          lastName: child.lastName,
          className: childClass?.name || 'Unknown',
        },
        results: resultsWithDetails,
        summary: {
          totalExams: new Set(studentMarks.map(m => m.examId)).size,
          totalSubjects: new Set(studentMarks.map(m => m.subjectId)).size,
          avgPercentage,
        }
      });
    } catch (error) {
      console.error("Parent child results error:", error);
      res.status(500).json({ message: "Failed to fetch child results" });
    }
  });

  app.get("/api/parent/child/:childId/fees", requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      if (!user || user.role !== 'parent') {
        return res.status(403).json({ message: "Access denied. Parents only." });
      }

      const children = await storage.getStudentsByParentId(user.id);
      const child = children.find(c => c.id === req.params.childId);
      if (!child) {
        return res.status(404).json({ message: "Child not found" });
      }

      const allotments = await storage.getFeeAllotments(child.id);
      const transactions = await storage.getFeeTransactions(child.id);
      const feeTypes = await storage.getFeeTypes();

      const totalFees = allotments.reduce((sum, a) => sum + parseFloat(a.netAmount || '0'), 0);
      const paidAmount = transactions.reduce((sum, t) => sum + parseFloat(t.amountPaid || '0'), 0);
      const pendingAmount = totalFees - paidAmount;

      res.json({
        child: {
          id: child.id,
          firstName: child.firstName,
          lastName: child.lastName,
          admissionNo: child.admissionNo,
        },
        allotments,
        transactions,
        feeTypes,
        summary: {
          totalFees,
          paidAmount,
          pendingAmount,
          status: pendingAmount <= 0 ? 'paid' : pendingAmount < totalFees ? 'partial' : 'pending',
        }
      });
    } catch (error) {
      console.error("Parent child fees error:", error);
      res.status(500).json({ message: "Failed to fetch child fees" });
    }
  });

  app.get("/api/parent/payments", requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      if (!user || user.role !== 'parent') {
        return res.status(403).json({ message: "Access denied. Parents only." });
      }

      const children = await storage.getStudentsByParentId(user.id);
      const allTransactions = await storage.getFeeTransactions();
      const allAllotments = await storage.getFeeAllotments();
      const allClasses = await storage.getClasses();

      const childIds = children.map(c => c.id);
      const transactions = allTransactions.filter(t => childIds.includes(t.studentId));

      const transactionsWithDetails = transactions.map(t => {
        const child = children.find(c => c.id === t.studentId);
        return {
          ...t,
          childName: child ? `${child.firstName} ${child.lastName}` : 'Unknown',
          admissionNo: child?.admissionNo || '',
        };
      });

      const childrenSummary = children.map(child => {
        const childAllotments = allAllotments.filter(a => a.studentId === child.id);
        const childTransactions = transactions.filter(t => t.studentId === child.id);
        const classData = allClasses.find(c => c.id === child.classId);

        const totalFees = childAllotments.reduce((sum, a) => sum + parseFloat(a.netAmount || '0'), 0);
        const paidAmount = childTransactions.reduce((sum, t) => sum + parseFloat(t.amountPaid || '0'), 0);
        const pendingAmount = Math.max(0, totalFees - paidAmount);

        return {
          id: child.id,
          name: `${child.firstName} ${child.lastName}`,
          className: classData?.name || 'Unknown',
          admissionNo: child.admissionNo,
          totalFees,
          paidAmount,
          pendingAmount,
        };
      });

      const totalPending = childrenSummary.reduce((sum, c) => sum + c.pendingAmount, 0);
      const totalPaid = transactions.reduce((sum, t) => sum + parseFloat(t.amountPaid || '0'), 0);

      res.json({
        transactions: transactionsWithDetails.sort((a, b) =>
          new Date(b.paymentDate || 0).getTime() - new Date(a.paymentDate || 0).getTime()
        ),
        childrenSummary,
        summary: {
          totalChildren: children.length,
          totalPaid,
          totalPending,
        }
      });
    } catch (error) {
      console.error("Parent payments error:", error);
      res.status(500).json({ message: "Failed to fetch payment history" });
    }
  });

  // ==================== ACCOUNTANT ====================
  const requireAccountant = async (req: Request, res: Response, next: () => void) => {
    const user = await storage.getUser(req.session.userId!);
    if (!user || (user.role !== 'accountant' && user.role !== 'admin')) {
      return res.status(403).json({ message: "Access denied. Accountant/Admin only." });
    }
    next();
  };

  app.get("/api/accountant/collect-fees", requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      if (!user || (user.role !== 'accountant' && user.role !== 'admin')) {
        return res.status(403).json({ message: "Access denied" });
      }

      const { search } = req.query;
      const allStudents = await storage.getStudents();
      const allClasses = await storage.getClasses();
      const allSections = await storage.getSections();
      const feeAllotments = await storage.getFeeAllotments();
      const feeTransactions = await storage.getFeeTransactions();
      const feeTypes = await storage.getFeeTypes();

      let students = allStudents.filter(s => s.isActive);

      if (search && typeof search === 'string') {
        const searchLower = search.toLowerCase();
        students = students.filter(s =>
          s.firstName?.toLowerCase().includes(searchLower) ||
          s.lastName?.toLowerCase().includes(searchLower) ||
          s.admissionNo?.toLowerCase().includes(searchLower)
        );
      }

      const studentsWithDues = students.map(student => {
        const studentAllotments = feeAllotments.filter(a => a.studentId === student.id);
        const studentTransactions = feeTransactions.filter(t => t.studentId === student.id);

        const totalFees = studentAllotments.reduce((sum, a) => sum + parseFloat(a.netAmount || '0'), 0);
        const paidAmount = studentTransactions.reduce((sum, t) => sum + parseFloat(t.amountPaid || '0'), 0);
        const pendingAmount = Math.max(0, totalFees - paidAmount);

        const classData = allClasses.find(c => c.id === student.classId);
        const sectionData = allSections.find(s => s.id === student.sectionId);

        return {
          id: student.id,
          admissionNo: student.admissionNo,
          firstName: student.firstName,
          lastName: student.lastName,
          className: classData?.name || 'Unknown',
          sectionName: sectionData?.name || '',
          totalFees,
          paidAmount,
          pendingAmount,
          status: pendingAmount <= 0 ? 'paid' : pendingAmount < totalFees ? 'partial' : 'pending',
        };
      }).filter(s => s.pendingAmount > 0);

      res.json({ students: studentsWithDues, feeTypes });
    } catch (error) {
      console.error("Collect fees error:", error);
      res.status(500).json({ message: "Failed to fetch students for fee collection" });
    }
  });

  app.post("/api/accountant/collect-fees", requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      if (!user || (user.role !== 'accountant' && user.role !== 'admin')) {
        return res.status(403).json({ message: "Access denied" });
      }

      const { studentId, amount, paymentMode, referenceNumber, remarks } = req.body;

      if (!studentId || !amount || parseFloat(amount) <= 0) {
        return res.status(400).json({ message: "Invalid payment data" });
      }

      const receiptNo = `RCP${Date.now()}${Math.floor(Math.random() * 1000)}`;
      const today = new Date().toISOString().split('T')[0];

      const transaction = await storage.createFeeTransaction({
        studentId,
        receiptNo,
        paymentDate: today,
        amountPaid: amount.toString(),
        paymentMode: paymentMode || 'cash',
        referenceNumber: referenceNumber || null,
        status: 'completed',
        receivedBy: user.id,
        remarks: remarks || null,
      });

      res.status(201).json({
        transaction,
        receiptNo,
        message: "Payment collected successfully"
      });
    } catch (error) {
      console.error("Collect fee error:", error);
      res.status(500).json({ message: "Failed to process payment" });
    }
  });

  app.get("/api/accountant/fee-reports", requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      if (!user || (user.role !== 'accountant' && user.role !== 'admin')) {
        return res.status(403).json({ message: "Access denied" });
      }

      const { dateFrom, dateTo } = req.query;
      const feeTransactions = await storage.getFeeTransactions();
      const feeAllotments = await storage.getFeeAllotments();
      const allStudents = await storage.getStudents();
      const allClasses = await storage.getClasses();

      let filteredTransactions = feeTransactions;
      if (dateFrom && typeof dateFrom === 'string') {
        filteredTransactions = filteredTransactions.filter(t =>
          t.paymentDate && t.paymentDate >= dateFrom
        );
      }
      if (dateTo && typeof dateTo === 'string') {
        filteredTransactions = filteredTransactions.filter(t =>
          t.paymentDate && t.paymentDate <= dateTo
        );
      }

      const totalCollected = filteredTransactions.reduce((sum, t) => sum + parseFloat(t.amountPaid || '0'), 0);
      const totalDues = feeAllotments.reduce((sum, a) => sum + parseFloat(a.netAmount || '0'), 0);
      const totalPaid = feeTransactions.reduce((sum, t) => sum + parseFloat(t.amountPaid || '0'), 0);
      const pendingAmount = Math.max(0, totalDues - totalPaid);

      const collectionByMode: Record<string, number> = {};
      filteredTransactions.forEach(t => {
        const mode = t.paymentMode || 'cash';
        collectionByMode[mode] = (collectionByMode[mode] || 0) + parseFloat(t.amountPaid || '0');
      });

      const dailyCollection: Record<string, number> = {};
      filteredTransactions.forEach(t => {
        if (t.paymentDate) {
          dailyCollection[t.paymentDate] = (dailyCollection[t.paymentDate] || 0) + parseFloat(t.amountPaid || '0');
        }
      });

      const studentDues = allStudents.filter(s => s.isActive).map(student => {
        const studentAllotments = feeAllotments.filter(a => a.studentId === student.id);
        const studentTransactions = feeTransactions.filter(t => t.studentId === student.id);
        const totalFees = studentAllotments.reduce((sum, a) => sum + parseFloat(a.netAmount || '0'), 0);
        const paidAmount = studentTransactions.reduce((sum, t) => sum + parseFloat(t.amountPaid || '0'), 0);
        const pending = totalFees - paidAmount;
        const classData = allClasses.find(c => c.id === student.classId);
        return {
          studentId: student.id,
          name: `${student.firstName} ${student.lastName}`,
          admissionNo: student.admissionNo,
          className: classData?.name || '',
          pending
        };
      }).filter(s => s.pending > 0).sort((a, b) => b.pending - a.pending);

      const topDefaulters = studentDues.slice(0, 10);

      res.json({
        totalCollected,
        totalDues,
        pendingAmount,
        collectionByMode: Object.entries(collectionByMode).map(([mode, amount]) => ({ mode, amount })),
        dailyCollection: Object.entries(dailyCollection).map(([date, amount]) => ({ date, amount })).sort((a, b) => a.date.localeCompare(b.date)),
        topDefaulters,
        transactionCount: filteredTransactions.length,
      });
    } catch (error) {
      console.error("Fee reports error:", error);
      res.status(500).json({ message: "Failed to fetch fee reports" });
    }
  });

  app.get("/api/accountant/income", requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      if (!user || (user.role !== 'accountant' && user.role !== 'admin')) {
        return res.status(403).json({ message: "Access denied" });
      }

      const { category, dateFrom, dateTo } = req.query;
      const incomeEntries = await storage.getIncomeEntries(
        category as string | undefined,
        dateFrom as string | undefined,
        dateTo as string | undefined
      );
      res.json(incomeEntries);
    } catch (error) {
      console.error("Get income error:", error);
      res.status(500).json({ message: "Failed to fetch income entries" });
    }
  });

  app.post("/api/accountant/income", requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      if (!user || (user.role !== 'accountant' && user.role !== 'admin')) {
        return res.status(403).json({ message: "Access denied" });
      }

      const { description, amount, incomeDate, category, remarks } = req.body;

      if (!description || !amount || parseFloat(amount) <= 0) {
        return res.status(400).json({ message: "Invalid income data" });
      }

      const incomeEntry = await storage.createIncomeEntry({
        description,
        amount: amount.toString(),
        incomeDate: incomeDate || new Date().toISOString().split('T')[0],
        category: category || 'misc',
        remarks: remarks || null,
        addedBy: user.id,
      });

      res.status(201).json(incomeEntry);
    } catch (error) {
      console.error("Create income error:", error);
      res.status(500).json({ message: "Failed to create income entry" });
    }
  });

  app.put("/api/accountant/income/:id", requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      if (!user || (user.role !== 'accountant' && user.role !== 'admin')) {
        return res.status(403).json({ message: "Access denied" });
      }

      const existingEntry = await storage.getIncomeEntry(req.params.id);
      if (!existingEntry) {
        return res.status(404).json({ message: "Income entry not found" });
      }

      const updated = await storage.updateIncomeEntry(req.params.id, req.body);
      res.json(updated);
    } catch (error) {
      console.error("Update income error:", error);
      res.status(500).json({ message: "Failed to update income entry" });
    }
  });

  app.delete("/api/accountant/income/:id", requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      if (!user || (user.role !== 'accountant' && user.role !== 'admin')) {
        return res.status(403).json({ message: "Access denied" });
      }

      const deleted = await storage.deleteIncomeEntry(req.params.id);
      if (deleted) {
        res.json({ message: "Income entry deleted successfully" });
      } else {
        res.status(404).json({ message: "Income entry not found" });
      }
    } catch (error) {
      console.error("Delete income error:", error);
      res.status(500).json({ message: "Failed to delete income entry" });
    }
  });

  app.get("/api/accountant/transactions", requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      if (!user || (user.role !== 'accountant' && user.role !== 'admin')) {
        return res.status(403).json({ message: "Access denied" });
      }

      const { search, dateFrom, dateTo, paymentMode } = req.query;
      const feeTransactions = await storage.getFeeTransactions();
      const allStudents = await storage.getStudents();
      const allClasses = await storage.getClasses();

      let transactions = feeTransactions.map(t => {
        const student = allStudents.find(s => s.id === t.studentId);
        const classData = allClasses.find(c => c.id === student?.classId);
        return {
          ...t,
          studentName: student ? `${student.firstName} ${student.lastName}` : 'Unknown',
          admissionNo: student?.admissionNo || '',
          className: classData?.name || '',
        };
      });

      if (search && typeof search === 'string') {
        const searchLower = search.toLowerCase();
        transactions = transactions.filter(t =>
          t.receiptNo?.toLowerCase().includes(searchLower) ||
          t.studentName?.toLowerCase().includes(searchLower) ||
          t.admissionNo?.toLowerCase().includes(searchLower)
        );
      }

      if (dateFrom && typeof dateFrom === 'string') {
        transactions = transactions.filter(t => t.paymentDate && t.paymentDate >= dateFrom);
      }
      if (dateTo && typeof dateTo === 'string') {
        transactions = transactions.filter(t => t.paymentDate && t.paymentDate <= dateTo);
      }
      if (paymentMode && typeof paymentMode === 'string') {
        transactions = transactions.filter(t => t.paymentMode === paymentMode);
      }

      transactions.sort((a, b) => (b.paymentDate || '').localeCompare(a.paymentDate || ''));

      res.json(transactions);
    } catch (error) {
      console.error("Transactions error:", error);
      res.status(500).json({ message: "Failed to fetch transactions" });
    }
  });

  app.get("/api/accountant/balance-report", requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      if (!user || (user.role !== 'accountant' && user.role !== 'admin')) {
        return res.status(403).json({ message: "Access denied" });
      }

      const feeTransactions = await storage.getFeeTransactions();
      const feeAllotments = await storage.getFeeAllotments();
      const incomeEntries = await storage.getIncomeEntries();

      const totalFeesDue = feeAllotments.reduce((sum, a) => sum + parseFloat(a.netAmount || '0'), 0);
      const totalFeesCollected = feeTransactions.reduce((sum, t) => sum + parseFloat(t.amountPaid || '0'), 0);
      const totalIncome = incomeEntries.reduce((sum, i) => sum + parseFloat(i.amount || '0'), 0);
      const pendingFees = Math.max(0, totalFeesDue - totalFeesCollected);

      const monthlyData: Record<string, { feeCollection: number; income: number }> = {};

      feeTransactions.forEach(t => {
        if (t.paymentDate) {
          const month = t.paymentDate.substring(0, 7);
          if (!monthlyData[month]) monthlyData[month] = { feeCollection: 0, income: 0 };
          monthlyData[month].feeCollection += parseFloat(t.amountPaid || '0');
        }
      });

      incomeEntries.forEach(i => {
        if (i.incomeDate) {
          const month = i.incomeDate.substring(0, 7);
          if (!monthlyData[month]) monthlyData[month] = { feeCollection: 0, income: 0 };
          monthlyData[month].income += parseFloat(i.amount || '0');
        }
      });

      const monthlyComparison = Object.entries(monthlyData)
        .map(([month, data]) => ({
          month,
          feeCollection: data.feeCollection,
          income: data.income,
          total: data.feeCollection + data.income
        }))
        .sort((a, b) => a.month.localeCompare(b.month));

      const incomeByCategory: Record<string, number> = {};
      incomeEntries.forEach(i => {
        const category = i.category || 'misc';
        incomeByCategory[category] = (incomeByCategory[category] || 0) + parseFloat(i.amount || '0');
      });

      res.json({
        summary: {
          totalFeesDue,
          totalFeesCollected,
          pendingFees,
          totalIncome,
          totalRevenue: totalFeesCollected + totalIncome,
          collectionPercentage: totalFeesDue > 0 ? Math.round((totalFeesCollected / totalFeesDue) * 100) : 0,
        },
        monthlyComparison,
        incomeByCategory: Object.entries(incomeByCategory).map(([category, amount]) => ({ category, amount })),
      });
    } catch (error) {
      console.error("Balance report error:", error);
      res.status(500).json({ message: "Failed to fetch balance report" });
    }
  });

  // ==================== LIBRARIAN ROUTES ====================
  const requireLibrarian = async (req: Request, res: Response, next: NextFunction) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    const user = await storage.getUser(req.session.userId);
    if (!user || (user.role !== 'librarian' && user.role !== 'admin')) {
      return res.status(403).json({ message: "Access denied. Librarian or admin role required." });
    }
    next();
  };

  app.get("/api/librarian/books", requireLibrarian, async (req, res) => {
    try {
      const { category, availability, author } = req.query;
      let books = await storage.getLibraryBooks(category as string | undefined);

      if (availability === 'available') {
        books = books.filter(b => (b.availableQuantity || 0) > 0);
      } else if (availability === 'unavailable') {
        books = books.filter(b => (b.availableQuantity || 0) === 0);
      }

      if (author) {
        const authorLower = (author as string).toLowerCase();
        books = books.filter(b => b.author?.toLowerCase().includes(authorLower));
      }

      res.json(books);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch books" });
    }
  });

  app.post("/api/librarian/books", requireLibrarian, async (req, res) => {
    try {
      const validatedData = insertLibraryBookSchema.parse(req.body);
      const book = await storage.createLibraryBook(validatedData);
      res.status(201).json(book);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create book" });
    }
  });

  app.put("/api/librarian/books/:id", requireLibrarian, async (req, res) => {
    try {
      const existingBook = await storage.getLibraryBook(req.params.id);
      if (!existingBook) {
        return res.status(404).json({ message: "Book not found" });
      }
      const validatedData = insertLibraryBookSchema.partial().parse(req.body);
      const book = await storage.updateLibraryBook(req.params.id, validatedData);
      res.json(book);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update book" });
    }
  });

  app.delete("/api/librarian/books/:id", requireLibrarian, async (req, res) => {
    try {
      const existingBook = await storage.getLibraryBook(req.params.id);
      if (!existingBook) {
        return res.status(404).json({ message: "Book not found" });
      }
      const deleted = await storage.deleteLibraryBook(req.params.id);
      if (deleted) {
        res.json({ message: "Book deleted successfully" });
      } else {
        res.status(500).json({ message: "Failed to delete book" });
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to delete book" });
    }
  });

  app.get("/api/librarian/members", requireLibrarian, async (req, res) => {
    try {
      const students = await storage.getStudents();
      const teachers = await storage.getTeachers();
      const issues = await storage.getLibraryIssues();

      const memberList = [
        ...students.map(s => ({
          id: s.id,
          type: 'student' as const,
          name: `${s.firstName} ${s.lastName}`,
          admissionNo: s.admissionNo,
          classId: s.classId,
          email: s.email,
          phone: s.phone,
          activeLoans: issues.filter(i => i.memberId === s.id && i.status === 'issued').length,
          totalBorrowed: issues.filter(i => i.memberId === s.id).length,
        })),
        ...teachers.map(t => ({
          id: t.id,
          type: 'teacher' as const,
          name: `${t.firstName} ${t.lastName}`,
          email: t.email,
          phone: t.phone,
          activeLoans: issues.filter(i => i.memberId === t.id && i.status === 'issued').length,
          totalBorrowed: issues.filter(i => i.memberId === t.id).length,
        })),
      ];

      res.json(memberList);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch library members" });
    }
  });

  app.get("/api/librarian/member/:id/history", requireLibrarian, async (req, res) => {
    try {
      const issues = await storage.getLibraryIssuesByMember(req.params.id);
      const books = await storage.getLibraryBooks();

      const history = issues.map(issue => ({
        ...issue,
        bookTitle: books.find(b => b.id === issue.bookId)?.title || 'Unknown',
      }));

      res.json(history);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch member history" });
    }
  });

  app.post("/api/librarian/issue", requireLibrarian, async (req, res) => {
    try {
      const validatedData = insertLibraryIssueSchema.parse(req.body);

      const book = await storage.getLibraryBook(validatedData.bookId);
      if (!book) {
        return res.status(404).json({ message: "Book not found" });
      }

      if ((book.availableQuantity || 0) <= 0) {
        return res.status(400).json({ message: "Book is not available for issue" });
      }

      const issueWithIssuer = {
        ...validatedData,
        issuedBy: req.session.userId,
        status: 'issued' as const,
      };

      const issue = await storage.createLibraryIssue(issueWithIssuer);

      await storage.updateLibraryBook(book.id, {
        availableQuantity: (book.availableQuantity || 1) - 1
      });

      res.status(201).json(issue);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to issue book" });
    }
  });

  app.post("/api/librarian/return/:id", requireLibrarian, async (req, res) => {
    try {
      const issue = await storage.getLibraryIssue(req.params.id);
      if (!issue) {
        return res.status(404).json({ message: "Issue record not found" });
      }

      if (issue.status === 'returned') {
        return res.status(400).json({ message: "Book already returned" });
      }

      const today = new Date().toISOString().split('T')[0];
      const dueDate = new Date(issue.dueDate);
      const returnDate = new Date(today);

      let fineAmount = "0";
      if (returnDate > dueDate) {
        const diffTime = Math.abs(returnDate.getTime() - dueDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        const finePerDay = 2;
        fineAmount = (diffDays * finePerDay).toString();
      }

      const updatedIssue = await storage.updateLibraryIssue(req.params.id, {
        returnDate: today,
        status: 'returned',
        fineAmount
      });

      const book = await storage.getLibraryBook(issue.bookId);
      if (book) {
        await storage.updateLibraryBook(book.id, {
          availableQuantity: (book.availableQuantity || 0) + 1
        });
      }

      res.json({ ...updatedIssue, calculatedFine: parseFloat(fineAmount) });
    } catch (error) {
      res.status(500).json({ message: "Failed to return book" });
    }
  });

  app.get("/api/librarian/issued", requireLibrarian, async (req, res) => {
    try {
      const { status } = req.query;
      const issues = await storage.getLibraryIssues(status as string | undefined);
      const books = await storage.getLibraryBooks();
      const students = await storage.getStudents();
      const teachers = await storage.getTeachers();

      const enrichedIssues = issues.map(issue => {
        const book = books.find(b => b.id === issue.bookId);
        const student = students.find(s => s.id === issue.memberId);
        const teacher = teachers.find(t => t.id === issue.memberId);
        const member = student || teacher;

        return {
          ...issue,
          bookTitle: book?.title || 'Unknown',
          bookIsbn: book?.isbn || '',
          memberName: member ? `${member.firstName} ${member.lastName}` : 'Unknown',
          memberType: student ? 'student' : 'teacher',
        };
      });

      res.json(enrichedIssues);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch issued books" });
    }
  });

  app.get("/api/librarian/reports", requireLibrarian, async (req, res) => {
    try {
      const books = await storage.getLibraryBooks();
      const issues = await storage.getLibraryIssues();
      const students = await storage.getStudents();
      const teachers = await storage.getTeachers();

      const totalBooks = books.reduce((sum, b) => sum + (b.quantity || 0), 0);
      const availableBooks = books.reduce((sum, b) => sum + (b.availableQuantity || 0), 0);
      const issuedBooks = totalBooks - availableBooks;
      const uniqueTitles = books.length;

      const issuedIssues = issues.filter(i => i.status === 'issued');
      const today = new Date();
      const overdueIssues = issuedIssues.filter(i => new Date(i.dueDate) < today);

      const bookIssueCount: Record<string, number> = {};
      issues.forEach(i => {
        bookIssueCount[i.bookId] = (bookIssueCount[i.bookId] || 0) + 1;
      });

      const popularBooks = Object.entries(bookIssueCount)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([bookId, count]) => {
          const book = books.find(b => b.id === bookId);
          return {
            bookId,
            title: book?.title || 'Unknown',
            author: book?.author || '',
            issueCount: count,
          };
        });

      const memberIssueCount: Record<string, number> = {};
      issues.forEach(i => {
        memberIssueCount[i.memberId] = (memberIssueCount[i.memberId] || 0) + 1;
      });

      const activeMembers = Object.entries(memberIssueCount)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([memberId, count]) => {
          const student = students.find(s => s.id === memberId);
          const teacher = teachers.find(t => t.id === memberId);
          const member = student || teacher;
          return {
            memberId,
            name: member ? `${member.firstName} ${member.lastName}` : 'Unknown',
            type: student ? 'student' : 'teacher',
            borrowCount: count,
          };
        });

      const categoryStats: Record<string, { count: number; available: number }> = {};
      books.forEach(b => {
        const cat = b.category || 'Uncategorized';
        if (!categoryStats[cat]) categoryStats[cat] = { count: 0, available: 0 };
        categoryStats[cat].count += b.quantity || 0;
        categoryStats[cat].available += b.availableQuantity || 0;
      });

      const collectionByCategory = Object.entries(categoryStats).map(([category, stats]) => ({
        category,
        count: stats.count,
        available: stats.available,
      }));

      const overdueList = overdueIssues.map(issue => {
        const book = books.find(b => b.id === issue.bookId);
        const student = students.find(s => s.id === issue.memberId);
        const teacher = teachers.find(t => t.id === issue.memberId);
        const member = student || teacher;
        const daysOverdue = Math.ceil((today.getTime() - new Date(issue.dueDate).getTime()) / (1000 * 60 * 60 * 24));
        const fine = daysOverdue * 2;

        return {
          id: issue.id,
          bookTitle: book?.title || 'Unknown',
          memberName: member ? `${member.firstName} ${member.lastName}` : 'Unknown',
          memberType: student ? 'student' : 'teacher',
          dueDate: issue.dueDate,
          daysOverdue,
          fine,
        };
      }).sort((a, b) => b.daysOverdue - a.daysOverdue);

      res.json({
        summary: {
          totalBooks,
          availableBooks,
          issuedBooks,
          uniqueTitles,
          totalMembers: students.length + teachers.length,
          activeIssues: issuedIssues.length,
          overdueCount: overdueIssues.length,
        },
        popularBooks,
        activeMembers,
        collectionByCategory,
        overdueList,
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch library reports" });
    }
  });

  // ==================== EXPENSES ====================
  app.get("/api/expenses", requireAuth, async (req, res) => {
    try {
      const { category, dateFrom, dateTo } = req.query;
      const expenses = await storage.getExpenses(
        category as string | undefined,
        dateFrom as string | undefined,
        dateTo as string | undefined
      );
      res.json(expenses);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch expenses" });
    }
  });

  app.get("/api/expenses/:id", requireAuth, async (req, res) => {
    try {
      const expense = await storage.getExpense(req.params.id);
      if (!expense) {
        return res.status(404).json({ message: "Expense not found" });
      }
      res.json(expense);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch expense" });
    }
  });

  app.post("/api/expenses", requireAuth, async (req, res) => {
    try {
      const expenseData = {
        ...req.body,
        addedBy: req.session.userId,
      };
      const expense = await storage.createExpense(expenseData);
      res.status(201).json(expense);
    } catch (error) {
      res.status(500).json({ message: "Failed to create expense" });
    }
  });

  app.put("/api/expenses/:id", requireAuth, async (req, res) => {
    try {
      const existing = await storage.getExpense(req.params.id);
      if (!existing) {
        return res.status(404).json({ message: "Expense not found" });
      }
      const expense = await storage.updateExpense(req.params.id, req.body);
      res.json(expense);
    } catch (error) {
      res.status(500).json({ message: "Failed to update expense" });
    }
  });

  app.delete("/api/expenses/:id", requireAuth, async (req, res) => {
    try {
      const existing = await storage.getExpense(req.params.id);
      if (!existing) {
        return res.status(404).json({ message: "Expense not found" });
      }
      const deleted = await storage.deleteExpense(req.params.id);
      if (deleted) {
        res.json({ message: "Expense deleted successfully" });
      } else {
        res.status(500).json({ message: "Failed to delete expense" });
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to delete expense" });
    }
  });

  // ==================== MESSAGES ====================
  app.get("/api/messages", requireAuth, async (req, res) => {
    try {
      const userId = req.session.userId;
      if (!userId) {
        return res.status(401).json({ message: "Not authenticated" });
      }
      const { type } = req.query;
      const messages = await storage.getMessages(userId, type as 'inbox' | 'sent' | undefined);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  app.get("/api/messages/:id", requireAuth, async (req, res) => {
    try {
      const message = await storage.getMessage(req.params.id);
      if (!message) {
        return res.status(404).json({ message: "Message not found" });
      }
      res.json(message);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch message" });
    }
  });

  app.post("/api/messages", requireAuth, async (req, res) => {
    try {
      const userId = req.session.userId;
      if (!userId) {
        return res.status(401).json({ message: "Not authenticated" });
      }
      const messageData = {
        ...req.body,
        senderId: userId,
        isRead: false,
      };
      const message = await storage.createMessage(messageData);
      res.status(201).json(message);
    } catch (error) {
      res.status(500).json({ message: "Failed to send message" });
    }
  });

  app.put("/api/messages/:id/read", requireAuth, async (req, res) => {
    try {
      const message = await storage.markMessageAsRead(req.params.id);
      if (!message) {
        return res.status(404).json({ message: "Message not found" });
      }
      res.json(message);
    } catch (error) {
      res.status(500).json({ message: "Failed to mark message as read" });
    }
  });

  app.delete("/api/messages/:id", requireAuth, async (req, res) => {
    try {
      const existing = await storage.getMessage(req.params.id);
      if (!existing) {
        return res.status(404).json({ message: "Message not found" });
      }
      const deleted = await storage.deleteMessage(req.params.id);
      if (deleted) {
        res.json({ message: "Message deleted successfully" });
      } else {
        res.status(500).json({ message: "Failed to delete message" });
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to delete message" });
    }
  });

  // ==================== REPORT CARDS ====================
  app.get("/api/report-cards", requireAuth, async (req, res) => {
    try {
      const { examId, classId } = req.query;
      const reportCards = await storage.getReportCards(
        examId as string | undefined,
        classId as string | undefined
      );
      res.json(reportCards);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch report cards" });
    }
  });

  app.get("/api/report-cards/:id", requireAuth, async (req, res) => {
    try {
      const reportCard = await storage.getReportCard(req.params.id);
      if (!reportCard) {
        return res.status(404).json({ message: "Report card not found" });
      }
      res.json(reportCard);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch report card" });
    }
  });

  app.post("/api/report-cards/generate", requireAuth, async (req, res) => {
    try {
      const { studentId, examId, classId, sectionId, bulkGenerate } = req.body;
      const userId = req.session.userId;

      if (bulkGenerate) {
        const students = await storage.getStudents();
        const filteredStudents = students.filter(s =>
          s.classId === classId && (!sectionId || s.sectionId === sectionId)
        );

        const generatedCards = [];
        for (const student of filteredStudents) {
          const existing = await storage.getReportCardByStudentExam(student.id, examId);
          if (existing) continue;

          const examMarks = await storage.getExamMarks(examId, classId);
          const studentMarks = examMarks.filter(m => m.studentId === student.id);

          let totalObtained = 0;
          let totalMax = 0;
          const subjectWiseMarks: any[] = [];

          const allSubjects = await storage.getSubjects();
          for (const mark of studentMarks) {
            const subject = allSubjects.find(s => s.id === mark.subjectId);
            totalObtained += parseFloat(mark.marksObtained || '0');
            totalMax += parseFloat(mark.maxMarks || '100');
            subjectWiseMarks.push({
              subjectId: mark.subjectId,
              subjectName: subject?.name || 'Unknown',
              marksObtained: mark.marksObtained,
              maxMarks: mark.maxMarks,
              grade: mark.grade,
            });
          }

          const percentage = totalMax > 0 ? (totalObtained / totalMax) * 100 : 0;
          let grade = 'F';
          if (percentage >= 90) grade = 'A+';
          else if (percentage >= 80) grade = 'A';
          else if (percentage >= 70) grade = 'B+';
          else if (percentage >= 60) grade = 'B';
          else if (percentage >= 50) grade = 'C';
          else if (percentage >= 40) grade = 'D';

          const reportCard = await storage.createReportCard({
            studentId: student.id,
            examId,
            classId,
            sectionId: student.sectionId,
            totalMarks: totalMax.toString(),
            obtainedMarks: totalObtained.toString(),
            percentage: percentage.toFixed(2),
            grade,
            subjectWiseMarks,
            generatedBy: userId,
          });

          generatedCards.push(reportCard);
        }

        res.status(201).json({ message: `Generated ${generatedCards.length} report cards`, reportCards: generatedCards });
      } else {
        const existing = await storage.getReportCardByStudentExam(studentId, examId);
        if (existing) {
          return res.status(400).json({ message: "Report card already exists for this student and exam" });
        }

        const examMarks = await storage.getExamMarks(examId, classId);
        const studentMarks = examMarks.filter(m => m.studentId === studentId);

        let totalObtained = 0;
        let totalMax = 0;
        const subjectWiseMarks: any[] = [];

        const allSubjects = await storage.getSubjects();
        for (const mark of studentMarks) {
          const subject = allSubjects.find(s => s.id === mark.subjectId);
          totalObtained += parseFloat(mark.marksObtained || '0');
          totalMax += parseFloat(mark.maxMarks || '100');
          subjectWiseMarks.push({
            subjectId: mark.subjectId,
            subjectName: subject?.name || 'Unknown',
            marksObtained: mark.marksObtained,
            maxMarks: mark.maxMarks,
            grade: mark.grade,
          });
        }

        const percentage = totalMax > 0 ? (totalObtained / totalMax) * 100 : 0;
        let grade = 'F';
        if (percentage >= 90) grade = 'A+';
        else if (percentage >= 80) grade = 'A';
        else if (percentage >= 70) grade = 'B+';
        else if (percentage >= 60) grade = 'B';
        else if (percentage >= 50) grade = 'C';
        else if (percentage >= 40) grade = 'D';

        const student = await storage.getStudent(studentId);

        const reportCard = await storage.createReportCard({
          studentId,
          examId,
          classId,
          sectionId: student?.sectionId,
          totalMarks: totalMax.toString(),
          obtainedMarks: totalObtained.toString(),
          percentage: percentage.toFixed(2),
          grade,
          subjectWiseMarks,
          generatedBy: userId,
        });

        res.status(201).json(reportCard);
      }
    } catch (error) {
      console.error("Report card generation error:", error);
      res.status(500).json({ message: "Failed to generate report card" });
    }
  });

  app.delete("/api/report-cards/:id", requireAuth, async (req, res) => {
    try {
      const existing = await storage.getReportCard(req.params.id);
      if (!existing) {
        return res.status(404).json({ message: "Report card not found" });
      }
      const deleted = await storage.deleteReportCard(req.params.id);
      if (deleted) {
        res.json({ message: "Report card deleted successfully" });
      } else {
        res.status(500).json({ message: "Failed to delete report card" });
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to delete report card" });
    }
  });

  // ==================== DASHBOARD ====================
  app.get("/api/dashboard/admin", requireAuth, async (req, res) => {
    try {
      const students = await storage.getStudents();
      const classes = await storage.getClasses();
      const subjects = await storage.getSubjects();
      const feeTransactions = await storage.getFeeTransactions();
      const feeAllotments = await storage.getFeeAllotments();

      const totalStudents = students.length;
      const activeStudents = students.filter(s => s.isActive).length;

      const feeCollected = feeTransactions.reduce((sum, t) => sum + (parseFloat(t.amountPaid) || 0), 0);
      const totalFeesDue = feeAllotments.reduce((sum, f) => sum + (parseFloat(f.totalAmount) || 0), 0);
      const feePending = totalFeesDue - feeCollected;

      const today = new Date().toISOString().split('T')[0];
      const attendance = await storage.getAttendance(undefined, undefined, today);
      const presentCount = attendance.filter(a => a.status === 'present').length;
      const attendancePercentage = totalStudents > 0
        ? Math.round((presentCount / totalStudents) * 100 * 10) / 10
        : 0;

      res.json({
        totalStudents,
        activeStudents,
        totalClasses: classes.length,
        totalSubjects: subjects.length,
        attendancePercentage,
        feeCollected,
        feePending: Math.max(0, feePending),
        recentNotices: [],
        upcomingEvents: [],
      });
    } catch (error) {
      console.error("Dashboard Error:", error);
      res.status(500).json({ message: "Failed to fetch dashboard data" });
    }
  });
  // ==================== EXPENSES ====================
  app.get("/api/expenses", requireAuth, async (req, res) => {
    try {
      const { category, dateFrom, dateTo } = req.query;
      const expenses = await storage.getExpenses(
        category as string | undefined,
        dateFrom as string | undefined,
        dateTo as string | undefined
      );
      res.json(expenses);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch expenses" });
    }
  });

  app.post("/api/expenses", requireAuth, async (req, res) => {
    try {
      const expense = await storage.createExpense(req.body);
      res.status(201).json(expense);
    } catch (error) {
      res.status(500).json({ message: "Failed to create expense" });
    }
  });

  // ==================== STUDENT PROMOTION ====================
  app.get("/api/promotion/eligible", requireAuth, async (req, res) => {
    try {
      const { classId } = req.query;

      // Get all students from the specified class
      const allStudents = await storage.getStudents();
      const classStudents = classId
        ? allStudents.filter(s => s.classId === classId)
        : allStudents;

      // Get attendance data to determine eligibility
      const studentEligibility = await Promise.all(
        classStudents.map(async (student) => {
          const attendanceRecords = await storage.getAttendance(student.id);
          const totalDays = attendanceRecords.length;
          const presentDays = attendanceRecords.filter(a => a.status === 'present' || a.status === 'late').length;
          const attendancePercentage = totalDays > 0 ? (presentDays / totalDays) * 100 : 100;

          // Students are eligible if attendance is >= 75%
          const isEligible = attendancePercentage >= 75;
          const reason = isEligible ? undefined : `Low attendance: ${attendancePercentage.toFixed(1)}%`;

          return {
            id: student.id,
            admissionNo: student.admissionNo,
            firstName: student.firstName,
            lastName: student.lastName,
            currentClass: student.classId,
            currentSection: student.sectionId,
            rollNumber: student.rollNumber,
            isEligible,
            reason,
            attendancePercentage: attendancePercentage.toFixed(1),
          };
        })
      );

      res.json(studentEligibility);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch eligible students" });
    }
  });

  app.post("/api/promotion/promote", requireAuth, async (req, res) => {
    try {
      const { studentIds, toClassId } = req.body;

      // Update each student's class
      let promoted = 0;
      for (const studentId of studentIds) {
        const updated = await storage.updateStudent(studentId, { classId: toClassId });
        if (updated) promoted++;
      }

      res.json({ promoted, message: `${promoted} students promoted successfully` });
    } catch (error) {
      res.status(500).json({ message: "Failed to promote students" });
    }
  });

  // ==================== ANALYTICS ====================
  app.get("/api/analytics/dashboard", requireAuth, async (req, res) => {
    try {
      const timeRange = req.query.timeRange as string | undefined;
      const data = await storage.getAnalyticsDashboard(timeRange);

      // Transform to expected frontend format
      const analytics = {
        overview: {
          totalStudents: data.stats.totalStudents,
          averageAttendance: data.stats.avgAttendance,
          totalRevenue: data.stats.totalRevenue,
          activeTeachers: data.stats.totalTeachers,
        },
        attendanceTrend: data.attendanceTrend.map(a => ({
          month: new Date(a.date).toLocaleDateString('en-US', { month: 'short' }),
          percentage: a.attendance,
        })),
        performanceByClass: data.performanceByClass.map(p => ({
          class: p.class,
          average: p.avgScore,
        })),
        feeCollection: data.feeCollection.map(f => ({
          name: f.status,
          value: f.amount,
        })),
        enrollmentTrend: data.enrollmentTrend.map(e => ({
          month: e.month,
          students: e.students,
        })),
      };
      res.json(analytics);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch analytics" });
    }
  });

  // ==================== STUDY MATERIALS ====================
  app.get("/api/study-materials", requireAuth, async (req, res) => {
    try {
      const { classId, subjectId, type } = req.query;
      const materials = await storage.getStudyMaterials(
        classId as string | undefined,
        subjectId as string | undefined,
        type as string | undefined
      );

      // Enrich with class/subject names
      const allClasses = await storage.getClasses();
      const allSubjects = await storage.getSubjects();

      const enrichedMaterials = materials.map(m => {
        const cls = allClasses.find(c => c.id === m.classId);
        const sub = allSubjects.find(s => s.id === m.subjectId);
        return {
          ...m,
          className: cls?.name || 'All Classes',
          subjectName: sub?.name || 'General',
        };
      });

      res.json(enrichedMaterials);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch study materials" });
    }
  });

  app.post("/api/study-materials", requireAuth, upload.single('file'), async (req, res) => {
    try {
      const { title, description, classId, subjectId, type } = req.body;
      const file = (req as any).file;

      const materialData = {
        title,
        description,
        type: type || (file ? path.extname(file.originalname).slice(1) : 'document'),
        classId: classId || null,
        subjectId: subjectId || null,
        fileUrl: file ? `/uploads/materials/${file.filename}` : '',
        fileSize: file ? file.size : 0,
        uploadedBy: req.session.userId!,
      };

      const material = await storage.createStudyMaterial(materialData);
      res.status(201).json(material);
    } catch (error) {
      res.status(500).json({ message: "Failed to upload study material" });
    }
  });

  app.get("/api/study-materials/:id/download", requireAuth, async (req, res) => {
    try {
      const material = await storage.incrementDownloads(req.params.id);
      if (!material) {
        return res.status(404).json({ message: "Material not found" });
      }
      res.json({ fileUrl: material.fileUrl, downloads: material.downloads });
    } catch (error) {
      res.status(500).json({ message: "Failed to track download" });
    }
  });

  app.delete("/api/study-materials/:id", requireAuth, async (req, res) => {
    try {
      const deleted = await storage.deleteStudyMaterial(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Material not found" });
      }
      res.json({ message: "Material deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete study material" });
    }
  });

  // ==================== MESSAGING ====================
  app.get("/api/messages/conversations", requireAuth, async (req, res) => {
    try {
      const userId = req.session.userId!;

      // Get all sent and received messages for this user
      const sentMessages = await storage.getMessages(userId, 'sent');
      const inboxMessages = await storage.getMessages(userId, 'inbox');

      // Group by conversation partners
      const conversationMap = new Map();

      [...sentMessages, ...inboxMessages].forEach(msg => {
        const partnerId = msg.senderId === userId ? msg.recipientId : msg.senderId;
        if (!conversationMap.has(partnerId) || new Date(msg.createdAt!) > new Date(conversationMap.get(partnerId).lastMessageTime)) {
          conversationMap.set(partnerId, {
            userId: partnerId,
            lastMessage: msg.subject || msg.message.substring(0, 50),
            lastMessageTime: msg.createdAt,
            unreadCount: msg.senderId !== userId && !msg.isRead ? 1 : 0,
          });
        }
      });

      // Fetch user details for each conversation
      const conversations = await Promise.all(
        Array.from(conversationMap.entries()).map(async ([partnerId, conv]) => {
          const user = await storage.getUser(partnerId);
          return {
            ...conv,
            userName: user ? `${user.firstName} ${user.lastName}` : 'Unknown User',
            userRole: user?.role || 'user',
          };
        })
      );

      res.json(conversations);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch conversations" });
    }
  });

  app.get("/api/messages/:userId", requireAuth, async (req, res) => {
    try {
      const currentUserId = req.session.userId!;
      const otherUserId = req.params.userId;

      // Get messages between these two users
      const sent = await storage.getMessages(currentUserId, 'sent');
      const inbox = await storage.getMessages(currentUserId, 'inbox');

      const messages = [...sent, ...inbox]
        .filter(msg =>
          (msg.senderId === currentUserId && msg.recipientId === otherUserId) ||
          (msg.senderId === otherUserId && msg.recipientId === currentUserId)
        )
        .sort((a, b) => new Date(a.createdAt!).getTime() - new Date(b.createdAt!).getTime())
        .map(msg => ({
          id: msg.id,
          senderId: msg.senderId,
          senderName: msg.senderId === currentUserId ? 'You' : 'User',
          content: msg.message,
          timestamp: msg.createdAt,
          isRead: msg.isRead || false,
        }));

      res.json(messages);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  app.post("/api/messages/send", requireAuth, async (req, res) => {
    try {
      const { recipientId, content } = req.body;
      const message = await storage.createMessage({
        senderId: req.session.userId!,
        recipientId,
        subject: '',
        message: content,
        isRead: false,
      });

      res.status(201).json({
        id: message.id,
        senderId: message.senderId,
        senderName: 'You',
        content: message.message,
        timestamp: message.createdAt,
        isRead: false,
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to send message" });
    }
  });

  // ==================== USERS (for messaging) ====================
  app.get("/api/users", requireAuth, async (req, res) => {
    try {
      const users = await storage.getUsers();
      const usersWithoutPasswords = users.map(({ password, ...user }) => user);
      res.json(usersWithoutPasswords);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  // ==================== STAFF MANAGEMENT ====================
  app.get("/api/staff", requireAuth, async (req, res) => {
    try {
      // Get all users who are staff (teachers, librarians, accountants, etc.)
      const allUsers = await storage.getUsers();
      const staffRoles = ['teacher', 'librarian', 'accountant', 'admin'];
      const staff = allUsers
        .filter(u => staffRoles.includes(u.role))
        .map(u => ({
          id: u.id,
          firstName: u.firstName,
          lastName: u.lastName,
          email: u.email,
          phone: u.phone || '',
          role: u.role.charAt(0).toUpperCase() + u.role.slice(1),
          department: u.role === 'teacher' ? 'Academic' : u.role === 'librarian' ? 'Library' : 'Administration',
          joiningDate: u.createdAt,
          status: u.isActive ? 'active' : 'inactive',
        }));
      res.json(staff);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch staff" });
    }
  });

  app.post("/api/staff", requireAuth, async (req, res) => {
    try {
      const { firstName, lastName, email, phone, role, department, password } = req.body;
      const newUser = await storage.createUser({
        username: email.split('@')[0],
        email,
        password: password || 'password123',
        role: role.toLowerCase() as any,
        firstName,
        lastName,
        phone,
        isActive: true,
      });

      res.status(201).json({
        id: newUser.id,
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        email: newUser.email,
        phone: newUser.phone || '',
        role: role,
        department,
        joiningDate: newUser.createdAt,
        status: 'active',
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to add staff member" });
    }
  });

  app.get("/api/staff/leaves", requireAuth, async (req, res) => {
    try {
      const { staffId, status } = req.query;
      const leaves = await storage.getStaffLeaves(
        staffId as string | undefined,
        status as string | undefined
      );

      // Enrich with staff names
      const enrichedLeaves = await Promise.all(
        leaves.map(async (leave) => {
          const staff = await storage.getUser(leave.staffId);
          return {
            ...leave,
            staffName: staff ? `${staff.firstName} ${staff.lastName}` : 'Unknown Staff',
          };
        })
      );

      res.json(enrichedLeaves);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch leave requests" });
    }
  });

  app.post("/api/staff/leaves", requireAuth, async (req, res) => {
    try {
      const { leaveType, fromDate, toDate, reason } = req.body;
      const days = Math.ceil((new Date(toDate).getTime() - new Date(fromDate).getTime()) / (1000 * 60 * 60 * 24)) + 1;

      const leave = await storage.createStaffLeave({
        staffId: req.session.userId!,
        leaveType,
        fromDate,
        toDate,
        days,
        reason,
        status: 'pending',
      });

      const staff = await storage.getUser(leave.staffId);
      res.status(201).json({
        ...leave,
        staffName: staff ? `${staff.firstName} ${staff.lastName}` : 'Current User',
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to apply for leave" });
    }
  });

  app.patch("/api/staff/leaves/:id", requireAuth, async (req, res) => {
    try {
      const { status, rejectionReason } = req.body;
      const leave = await storage.updateStaffLeave(req.params.id, {
        status,
        rejectionReason,
        approvedBy: req.session.userId,
        approvalDate: new Date(),
      } as any);

      if (!leave) {
        return res.status(404).json({ message: "Leave request not found" });
      }

      res.json({ ...leave, message: `Leave ${status} successfully` });
    } catch (error) {
      res.status(500).json({ message: "Failed to update leave status" });
    }
  });

  // ==================== SYSTEM SETTINGS ====================
  app.get("/api/settings", requireAuth, async (req, res) => {
    try {
      const { category } = req.query;
      const settings = await storage.getSystemSettings(category as string | undefined);

      // Group settings by category for easier frontend use
      const grouped = settings.reduce((acc, setting) => {
        if (!acc[setting.category]) acc[setting.category] = {};
        acc[setting.category][setting.key] = setting.isEncrypted ? '********' : (setting.value || setting.valueJson);
        return acc;
      }, {} as Record<string, Record<string, any>>);

      res.json(grouped);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch settings" });
    }
  });

  app.post("/api/settings", requireAuth, async (req, res) => {
    try {
      const { category, key, value, isEncrypted } = req.body;
      const setting = await storage.setSystemSetting({
        category,
        key,
        value: typeof value === 'string' ? value : null,
        valueJson: typeof value === 'object' ? value : null,
        isEncrypted: isEncrypted || false,
        updatedBy: req.session.userId,
      });
      res.json(setting);
    } catch (error) {
      res.status(500).json({ message: "Failed to save setting" });
    }
  });

  app.post("/api/settings/batch", requireAuth, async (req, res) => {
    try {
      const { settings } = req.body; // Array of { category, key, value }
      const savedSettings = [];

      for (const setting of settings) {
        const saved = await storage.setSystemSetting({
          category: setting.category,
          key: setting.key,
          value: typeof setting.value === 'string' ? setting.value : null,
          valueJson: typeof setting.value === 'object' ? setting.value : null,
          isEncrypted: setting.isEncrypted || false,
          updatedBy: req.session.userId,
        });
        savedSettings.push(saved);
      }

      res.json({ message: "Settings saved successfully", count: savedSettings.length });
    } catch (error) {
      res.status(500).json({ message: "Failed to save settings" });
    }
  });

  // ==================== NOTIFICATIONS ====================
  app.get("/api/notifications", requireAuth, async (req, res) => {
    try {
      const userId = req.session.userId!;
      const notifications = await storage.getNotifications(userId);
      const unreadCount = await storage.getUnreadNotificationCount(userId);
      res.json({ notifications, unreadCount });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch notifications" });
    }
  });

  app.post("/api/notifications", requireAuth, async (req, res) => {
    try {
      const { userId, title, message, type, link } = req.body;
      const notification = await storage.createNotification({
        userId,
        title,
        message,
        type: type || 'info',
        link,
      });
      res.status(201).json(notification);
    } catch (error) {
      res.status(500).json({ message: "Failed to create notification" });
    }
  });

  app.patch("/api/notifications/:id/read", requireAuth, async (req, res) => {
    try {
      const notification = await storage.markNotificationRead(req.params.id);
      if (!notification) {
        return res.status(404).json({ message: "Notification not found" });
      }
      res.json(notification);
    } catch (error) {
      res.status(500).json({ message: "Failed to mark notification as read" });
    }
  });

  app.patch("/api/notifications/read-all", requireAuth, async (req, res) => {
    try {
      await storage.markAllNotificationsRead(req.session.userId!);
      res.json({ message: "All notifications marked as read" });
    } catch (error) {
      res.status(500).json({ message: "Failed to mark notifications as read" });
    }
  });

  app.delete("/api/notifications/:id", requireAuth, async (req, res) => {
    try {
      const deleted = await storage.deleteNotification(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Notification not found" });
      }
      res.json({ message: "Notification deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete notification" });
    }
  });

  // ==================== STAFF ATTENDANCE ====================
  app.get("/api/staff/attendance", requireAuth, async (req, res) => {
    try {
      const { staffId, date } = req.query;
      const attendanceRecords = await storage.getStaffAttendance(
        staffId as string | undefined,
        date as string | undefined
      );

      // Enrich with staff names
      const enrichedRecords = await Promise.all(
        attendanceRecords.map(async (record) => {
          const staff = await storage.getUser(record.staffId);
          return {
            ...record,
            staffName: staff ? `${staff.firstName} ${staff.lastName}` : 'Unknown Staff',
            staffEmail: staff?.email || '',
          };
        })
      );

      res.json(enrichedRecords);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch staff attendance" });
    }
  });

  app.post("/api/staff/attendance", requireAuth, async (req, res) => {
    try {
      const { staffId, date, status, checkInTime, checkOutTime, remarks } = req.body;
      const attendance = await storage.markStaffAttendance({
        staffId,
        date,
        status: status || 'present',
        checkInTime,
        checkOutTime,
        remarks,
      });
      res.status(201).json(attendance);
    } catch (error) {
      res.status(500).json({ message: "Failed to mark staff attendance" });
    }
  });

  app.post("/api/staff/attendance/bulk", requireAuth, async (req, res) => {
    try {
      const { date, records } = req.body; // records: Array of { staffId, status }
      const savedRecords = [];

      for (const record of records) {
        const saved = await storage.markStaffAttendance({
          staffId: record.staffId,
          date,
          status: record.status || 'present',
          checkInTime: record.checkInTime,
          checkOutTime: record.checkOutTime,
          remarks: record.remarks,
        });
        savedRecords.push(saved);
      }

      res.json({ message: "Staff attendance recorded", count: savedRecords.length });
    } catch (error) {
      res.status(500).json({ message: "Failed to record staff attendance" });
    }
  });

  return httpServer;
}

