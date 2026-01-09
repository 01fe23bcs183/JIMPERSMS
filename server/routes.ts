import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import session from "express-session";
import { storage } from "./storage";
import { loginSchema, insertStudentSchema, insertAttendanceSchema, insertFeeTransactionSchema, insertClassSchema, insertSectionSchema, insertSubjectSchema, insertClassSubjectSchema, insertTimetableSchema } from "@shared/schema";
import { z } from "zod";
import OpenAI from "openai";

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
      const { studentId, classId, date } = req.query;
      const attendanceRecords = await storage.getAttendance(
        studentId as string | undefined,
        classId as string | undefined,
        date as string | undefined
      );
      res.json(attendanceRecords);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch attendance" });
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

  app.get("/api/fees/transactions", requireAuth, async (req, res) => {
    try {
      const { studentId } = req.query;
      const transactions = await storage.getFeeTransactions(studentId as string | undefined);
      res.json(transactions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch fee transactions" });
    }
  });

  const collectFeeSchema = insertFeeTransactionSchema.extend({
    receiptNo: z.string().min(1, "Receipt number is required"),
  });

  app.post("/api/fees/collect", requireAuth, async (req, res) => {
    try {
      const validatedData = collectFeeSchema.parse(req.body);
      
      const transactionWithCollector = {
        ...validatedData,
        collectedBy: req.session.userId,
      };
      
      const transaction = await storage.createFeeTransaction(transactionWithCollector);
      res.status(201).json(transaction);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to collect fee payment" });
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

  return httpServer;
}
