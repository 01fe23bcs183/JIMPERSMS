import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import session from "express-session";
import { storage } from "./storage";
import { loginSchema, insertStudentSchema, insertAttendanceSchema, insertFeeTransactionSchema } from "@shared/schema";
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
      
      const feeCollected = feeTransactions.reduce((sum, t) => sum + (t.amount || 0), 0);
      const totalFeesDue = feeAllotments.reduce((sum, f) => sum + (f.totalAmount || 0), 0);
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
