import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import session from "express-session";
import { storage } from "./storage";
import { loginSchema, insertStudentSchema, insertAttendanceSchema, insertFeeTransactionSchema } from "@shared/schema";
import { z } from "zod";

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

  app.get("/api/sections", requireAuth, async (req, res) => {
    try {
      const classId = req.query.classId as string | undefined;
      const sections = await storage.getSections(classId);
      res.json(sections);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch sections" });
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
      
      const responses: Record<string, string> = {
        "attendance": "Your attendance this month is 92.5%. You have been present for 74 out of 80 school days. Keep up the good work!",
        "fee": "Your current fee status shows ₹25,000 pending for the third quarter. The due date is 15th March 2024. You can pay via UPI, card, or net banking.",
        "exam": "Your upcoming exams: Mathematics (10th March), Science (12th March), English (14th March). All exams start at 9:00 AM. Download admit cards from the Downloads section.",
        "timetable": "Today's schedule: Period 1 - Mathematics (9:00-9:45), Period 2 - Science (10:00-10:45), Period 3 - English (11:00-11:45), Period 4 - Hindi (12:00-12:45).",
        "homework": "Pending homework: Mathematics - Chapter 5 Exercise (Due: 5th March), Science - Lab Report (Due: 6th March). Submit through the Homework section.",
        "library": "You currently have 2 books issued: 'Introduction to Physics' (Due: 15th March) and 'History of India' (Due: 14th March). Visit the library section to renew or return books.",
      };
      
      const lowerMessage = message.toLowerCase();
      let response = "I'm your Smart School AI Assistant. I can help you with:\n\n- Attendance information\n- Fee status and payments\n- Exam schedules\n- Timetable details\n- Homework assignments\n- Library books\n\nWhat would you like to know?";
      
      for (const [keyword, resp] of Object.entries(responses)) {
        if (lowerMessage.includes(keyword)) {
          response = resp;
          break;
        }
      }
      
      res.json({ response });
    } catch (error) {
      res.status(500).json({ message: "Failed to process chat request" });
    }
  });

  // ==================== DASHBOARD ====================
  app.get("/api/dashboard/admin", requireAuth, async (req, res) => {
    try {
      res.json({
        totalStudents: 2456,
        totalTeachers: 85,
        totalStaff: 42,
        attendancePercentage: 94.5,
        feeCollected: 4567890,
        feePending: 1234567,
        totalBooks: 12500,
        booksIssued: 456,
        transportStudents: 890,
        hostelStudents: 234,
        recentNotices: [
          { id: "1", title: "Annual Day Celebration - 15th March", date: "2024-03-01" },
          { id: "2", title: "Parent Teacher Meeting Schedule", date: "2024-02-28" },
          { id: "3", title: "Winter Vacation Notice", date: "2024-02-25" },
        ],
        upcomingEvents: [
          { id: "1", title: "Half Yearly Exams Begin", date: "2024-03-10" },
          { id: "2", title: "Science Exhibition", date: "2024-03-15" },
          { id: "3", title: "Sports Day", date: "2024-03-20" },
        ],
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch dashboard data" });
    }
  });

  return httpServer;
}
