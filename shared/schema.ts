import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, decimal, date, jsonb, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Enums
export const userRoleEnum = pgEnum('user_role', ['admin', 'teacher', 'student', 'parent', 'accountant', 'librarian']);
export const genderEnum = pgEnum('gender', ['male', 'female', 'other']);
export const bloodGroupEnum = pgEnum('blood_group', ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']);
export const attendanceStatusEnum = pgEnum('attendance_status', ['present', 'absent', 'late', 'half_day', 'holiday']);
export const paymentStatusEnum = pgEnum('payment_status', ['pending', 'partial', 'paid', 'overdue', 'cancelled']);
export const paymentModeEnum = pgEnum('payment_mode', ['cash', 'upi', 'card', 'netbanking', 'cheque', 'razorpay', 'stripe']);
export const examTypeEnum = pgEnum('exam_type', ['unit_test', 'midterm', 'quarterly', 'half_yearly', 'annual', 'practical']);
export const certificateTypeEnum = pgEnum('certificate_type', ['transfer', 'bonafide', 'character', 'leaving', 'marksheet', 'admit_card', 'id_card']);
export const aiProviderEnum = pgEnum('ai_provider', ['openai', 'anthropic', 'gemini', 'groq', 'together', 'custom']);

// Users Table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  role: userRoleEnum("role").notNull().default('student'),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  phone: text("phone"),
  avatar: text("avatar"),
  isActive: boolean("is_active").default(true),
  lastLogin: timestamp("last_login"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Academic Sessions
export const academicSessions = pgTable("academic_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  startDate: date("start_date").notNull(),
  endDate: date("end_date").notNull(),
  isCurrent: boolean("is_current").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Classes
export const classes = pgTable("classes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  numericName: integer("numeric_name"),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Sections
export const sections = pgTable("sections", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  classId: varchar("class_id").notNull().references(() => classes.id),
  name: text("name").notNull(),
  capacity: integer("capacity").default(40),
  createdAt: timestamp("created_at").defaultNow(),
});

// Subjects
export const subjects = pgTable("subjects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  code: text("code").notNull().unique(),
  type: text("type").default('theory'),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Class Subjects (which subjects are taught in which class)
export const classSubjects = pgTable("class_subjects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  classId: varchar("class_id").notNull().references(() => classes.id),
  subjectId: varchar("subject_id").notNull().references(() => subjects.id),
  teacherId: varchar("teacher_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// Timetable
export const timetables = pgTable("timetables", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  classId: varchar("class_id").notNull().references(() => classes.id),
  sectionId: varchar("section_id").notNull().references(() => sections.id),
  subjectId: varchar("subject_id").notNull().references(() => subjects.id),
  teacherId: varchar("teacher_id").references(() => users.id),
  dayOfWeek: integer("day_of_week").notNull(),
  startTime: text("start_time").notNull(),
  endTime: text("end_time").notNull(),
  roomNumber: text("room_number"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Students (40+ fields)
export const students = pgTable("students", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  admissionNo: text("admission_no").notNull().unique(),
  rollNo: text("roll_no"),
  classId: varchar("class_id").references(() => classes.id),
  sectionId: varchar("section_id").references(() => sections.id),
  sessionId: varchar("session_id").references(() => academicSessions.id),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  gender: genderEnum("gender"),
  dateOfBirth: date("date_of_birth"),
  bloodGroup: bloodGroupEnum("blood_group"),
  religion: text("religion"),
  caste: text("caste"),
  category: text("category"),
  motherTongue: text("mother_tongue"),
  nationality: text("nationality").default('Indian'),
  aadhaarNo: text("aadhaar_no"),
  phone: text("phone"),
  email: text("email"),
  currentAddress: text("current_address"),
  permanentAddress: text("permanent_address"),
  city: text("city"),
  state: text("state"),
  pincode: text("pincode"),
  fatherName: text("father_name"),
  fatherPhone: text("father_phone"),
  fatherOccupation: text("father_occupation"),
  fatherEmail: text("father_email"),
  motherName: text("mother_name"),
  motherPhone: text("mother_phone"),
  motherOccupation: text("mother_occupation"),
  motherEmail: text("mother_email"),
  guardianName: text("guardian_name"),
  guardianPhone: text("guardian_phone"),
  guardianRelation: text("guardian_relation"),
  guardianAddress: text("guardian_address"),
  previousSchool: text("previous_school"),
  previousClass: text("previous_class"),
  previousPercentage: text("previous_percentage"),
  admissionDate: date("admission_date"),
  photo: text("photo"),
  isRte: boolean("is_rte").default(false),
  isActive: boolean("is_active").default(true),
  medicalConditions: text("medical_conditions"),
  allergies: text("allergies"),
  emergencyContact: text("emergency_contact"),
  transportId: varchar("transport_id"),
  hostelId: varchar("hostel_id"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Student Documents
export const studentDocuments = pgTable("student_documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").notNull().references(() => students.id),
  documentType: text("document_type").notNull(),
  documentName: text("document_name").notNull(),
  documentUrl: text("document_url").notNull(),
  uploadedAt: timestamp("uploaded_at").defaultNow(),
});

// Student Siblings
export const studentSiblings = pgTable("student_siblings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").notNull().references(() => students.id),
  siblingId: varchar("sibling_id").notNull().references(() => students.id),
  relation: text("relation"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Parent-Student Relationship
export const parentStudents = pgTable("parent_students", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  parentId: varchar("parent_id").notNull().references(() => users.id),
  studentId: varchar("student_id").notNull().references(() => students.id),
  relationship: text("relationship").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Attendance
export const attendance = pgTable("attendance", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").notNull().references(() => students.id),
  classId: varchar("class_id").notNull().references(() => classes.id),
  sectionId: varchar("section_id").notNull().references(() => sections.id),
  date: date("date").notNull(),
  status: attendanceStatusEnum("status").notNull(),
  remarks: text("remarks"),
  markedBy: varchar("marked_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// Exams
export const exams = pgTable("exams", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  examType: examTypeEnum("exam_type").notNull(),
  sessionId: varchar("session_id").references(() => academicSessions.id),
  startDate: date("start_date"),
  endDate: date("end_date"),
  description: text("description"),
  isPublished: boolean("is_published").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Exam Schedules
export const examSchedules = pgTable("exam_schedules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  examId: varchar("exam_id").notNull().references(() => exams.id),
  classId: varchar("class_id").notNull().references(() => classes.id),
  subjectId: varchar("subject_id").notNull().references(() => subjects.id),
  examDate: date("exam_date").notNull(),
  startTime: text("start_time").notNull(),
  endTime: text("end_time").notNull(),
  roomNumber: text("room_number"),
  fullMarks: integer("full_marks").notNull(),
  passingMarks: integer("passing_marks").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Exam Grades
export const examGrades = pgTable("exam_grades", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  minPercentage: decimal("min_percentage").notNull(),
  maxPercentage: decimal("max_percentage").notNull(),
  gradePoint: decimal("grade_point"),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Exam Marks
export const examMarks = pgTable("exam_marks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  examId: varchar("exam_id").notNull().references(() => exams.id),
  studentId: varchar("student_id").notNull().references(() => students.id),
  subjectId: varchar("subject_id").notNull().references(() => subjects.id),
  marksObtained: decimal("marks_obtained"),
  isAbsent: boolean("is_absent").default(false),
  remarks: text("remarks"),
  enteredBy: varchar("entered_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// Fee Types
export const feeTypes = pgTable("fee_types", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  code: text("code").notNull().unique(),
  description: text("description"),
  isOptional: boolean("is_optional").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Fee Groups
export const feeGroups = pgTable("fee_groups", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Fee Masters (Fee Configuration)
export const feeMasters = pgTable("fee_masters", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  feeGroupId: varchar("fee_group_id").notNull().references(() => feeGroups.id),
  feeTypeId: varchar("fee_type_id").notNull().references(() => feeTypes.id),
  classId: varchar("class_id").references(() => classes.id),
  amount: decimal("amount").notNull(),
  dueDate: date("due_date"),
  fineType: text("fine_type"),
  fineAmount: decimal("fine_amount"),
  finePercentage: decimal("fine_percentage"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Fee Discounts
export const feeDiscounts = pgTable("fee_discounts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  code: text("code").notNull().unique(),
  discountType: text("discount_type").notNull(),
  amount: decimal("amount"),
  percentage: decimal("percentage"),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Fee Allotments
export const feeAllotments = pgTable("fee_allotments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").notNull().references(() => students.id),
  feeMasterId: varchar("fee_master_id").notNull().references(() => feeMasters.id),
  discountId: varchar("discount_id").references(() => feeDiscounts.id),
  sessionId: varchar("session_id").references(() => academicSessions.id),
  totalAmount: decimal("total_amount").notNull(),
  discountAmount: decimal("discount_amount").default('0'),
  netAmount: decimal("net_amount").notNull(),
  status: paymentStatusEnum("status").default('pending'),
  createdAt: timestamp("created_at").defaultNow(),
});

// Fee Transactions
export const feeTransactions = pgTable("fee_transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  allotmentId: varchar("allotment_id").notNull().references(() => feeAllotments.id),
  studentId: varchar("student_id").notNull().references(() => students.id),
  receiptNo: text("receipt_no").notNull().unique(),
  amountPaid: decimal("amount_paid").notNull(),
  paymentMode: paymentModeEnum("payment_mode").notNull(),
  transactionId: text("transaction_id"),
  paymentGateway: text("payment_gateway"),
  paymentDate: timestamp("payment_date").defaultNow(),
  remarks: text("remarks"),
  collectedBy: varchar("collected_by").references(() => users.id),
  gstin: text("gstin"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Library Books
export const libraryBooks = pgTable("library_books", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  isbn: text("isbn"),
  author: text("author"),
  publisher: text("publisher"),
  edition: text("edition"),
  category: text("category"),
  rackNumber: text("rack_number"),
  quantity: integer("quantity").default(1),
  availableQuantity: integer("available_quantity").default(1),
  price: decimal("price"),
  description: text("description"),
  coverImage: text("cover_image"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Library Members
export const libraryMembers = pgTable("library_members", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  visibleId: text("library_id").notNull().unique(),
  userId: varchar("user_id").notNull().references(() => users.id),
  memberType: text("member_type").notNull(),
  maxBooks: integer("max_books").default(3),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Library Issues
export const libraryIssues = pgTable("library_issues", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  bookId: varchar("book_id").notNull().references(() => libraryBooks.id),
  memberId: varchar("member_id").notNull().references(() => libraryMembers.id),
  issueDate: date("issue_date").notNull(),
  dueDate: date("due_date").notNull(),
  returnDate: date("return_date"),
  fineAmount: decimal("fine_amount"),
  status: text("status").default('issued'),
  issuedBy: varchar("issued_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// Transport Vehicles
export const transportVehicles = pgTable("transport_vehicles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  vehicleNo: text("vehicle_no").notNull().unique(),
  vehicleType: text("vehicle_type").notNull(),
  capacity: integer("capacity"),
  driverName: text("driver_name"),
  driverPhone: text("driver_phone"),
  driverLicense: text("driver_license"),
  insuranceNo: text("insurance_no"),
  insuranceExpiry: date("insurance_expiry"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Transport Routes
export const transportRoutes = pgTable("transport_routes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  vehicleId: varchar("vehicle_id").references(() => transportVehicles.id),
  startPoint: text("start_point"),
  endPoint: text("end_point"),
  fare: decimal("fare"),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Transport Stops
export const transportStops = pgTable("transport_stops", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  routeId: varchar("route_id").notNull().references(() => transportRoutes.id),
  stopName: text("stop_name").notNull(),
  pickupTime: text("pickup_time"),
  dropTime: text("drop_time"),
  stopOrder: integer("stop_order"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Hostels
export const hostels = pgTable("hostels", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  type: text("type").notNull(),
  address: text("address"),
  intake: integer("intake"),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Hostel Rooms
export const hostelRooms = pgTable("hostel_rooms", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  hostelId: varchar("hostel_id").notNull().references(() => hostels.id),
  roomNumber: text("room_number").notNull(),
  roomType: text("room_type"),
  capacity: integer("capacity").default(2),
  costPerBed: decimal("cost_per_bed"),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Hostel Allocations
export const hostelAllocations = pgTable("hostel_allocations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").notNull().references(() => students.id),
  roomId: varchar("room_id").notNull().references(() => hostelRooms.id),
  fromDate: date("from_date").notNull(),
  toDate: date("to_date"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Notices
export const notices = pgTable("notices", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  message: text("message").notNull(),
  targetRoles: text("target_roles").array(),
  targetClasses: text("target_classes").array(),
  publishDate: date("publish_date"),
  expiryDate: date("expiry_date"),
  isPublished: boolean("is_published").default(false),
  createdBy: varchar("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// Messages
export const messages = pgTable("messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  senderId: varchar("sender_id").notNull().references(() => users.id),
  receiverId: varchar("receiver_id").notNull().references(() => users.id),
  subject: text("subject"),
  message: text("message").notNull(),
  isRead: boolean("is_read").default(false),
  readAt: timestamp("read_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Homework
export const homework = pgTable("homework", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  classId: varchar("class_id").notNull().references(() => classes.id),
  sectionId: varchar("section_id").references(() => sections.id),
  subjectId: varchar("subject_id").notNull().references(() => subjects.id),
  teacherId: varchar("teacher_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  description: text("description"),
  attachmentUrl: text("attachment_url"),
  homeworkDate: date("homework_date").notNull(),
  submissionDate: date("submission_date").notNull(),
  evaluationDate: date("evaluation_date"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Homework Submissions
export const homeworkSubmissions = pgTable("homework_submissions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  homeworkId: varchar("homework_id").notNull().references(() => homework.id),
  studentId: varchar("student_id").notNull().references(() => students.id),
  submissionText: text("submission_text"),
  attachmentUrl: text("attachment_url"),
  submittedAt: timestamp("submitted_at").defaultNow(),
  marks: decimal("marks"),
  remarks: text("remarks"),
  aiGrade: text("ai_grade"),
  aiRemarks: text("ai_remarks"),
  isAiGraded: boolean("is_ai_graded").default(false),
  evaluatedBy: varchar("evaluated_by").references(() => users.id),
  evaluatedAt: timestamp("evaluated_at"),
});

// Study Materials
export const studyMaterials = pgTable("study_materials", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description"),
  type: text("type").notNull(), // pdf, video, image, document
  classId: varchar("class_id").references(() => classes.id),
  subjectId: varchar("subject_id").references(() => subjects.id),
  fileUrl: text("file_url").notNull(),
  fileSize: integer("file_size"), // in bytes
  uploadedBy: varchar("uploaded_by").notNull().references(() => users.id),
  downloads: integer("downloads").default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Expenses
export const expenses = pgTable("expenses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  category: text("category").notNull(),
  description: text("description").notNull(),
  amount: decimal("amount").notNull(),
  expenseDate: date("expense_date").notNull(),
  paidTo: text("paid_to"),
  paymentMode: paymentModeEnum("payment_mode"),
  reference: text("reference"),
  attachmentUrl: text("attachment_url"),
  addedBy: varchar("added_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// Report Cards
export const reportCards = pgTable("report_cards", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").notNull().references(() => students.id),
  examId: varchar("exam_id").notNull().references(() => exams.id),
  classId: varchar("class_id").notNull().references(() => classes.id),
  sectionId: varchar("section_id").references(() => sections.id),
  totalMarks: decimal("total_marks"),
  obtainedMarks: decimal("obtained_marks"),
  percentage: decimal("percentage"),
  grade: text("grade"),
  rank: integer("rank"),
  remarks: text("remarks"),
  subjectWiseMarks: jsonb("subject_wise_marks"),
  generatedBy: varchar("generated_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// Income
export const income = pgTable("income", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  category: text("category").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  amount: decimal("amount").notNull(),
  incomeDate: date("income_date").notNull(),
  invoiceNo: text("invoice_no"),
  attachmentUrl: text("attachment_url"),
  createdBy: varchar("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// AI Settings (Multi-Provider Configuration)
export const aiSettings = pgTable("ai_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  provider: aiProviderEnum("provider").notNull(),
  apiKey: text("api_key"),
  baseUrl: text("base_url"),
  model: text("model"),
  isActive: boolean("is_active").default(false),
  isDefault: boolean("is_default").default(false),
  settings: jsonb("settings"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// AI Chat History
export const aiChatHistory = pgTable("ai_chat_history", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  sessionId: text("session_id").notNull(),
  role: text("role").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Certificates
export const certificates = pgTable("certificates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").notNull().references(() => students.id),
  certificateType: certificateTypeEnum("certificate_type").notNull(),
  certificateNo: text("certificate_no").notNull().unique(),
  issueDate: date("issue_date").notNull(),
  content: jsonb("content"),
  generatedBy: varchar("generated_by").references(() => users.id),
  pdfUrl: text("pdf_url"),
  createdAt: timestamp("created_at").defaultNow(),
});

// School Settings
export const schoolSettings = pgTable("school_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  key: text("key").notNull().unique(),
  value: text("value"),
  category: text("category"),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Staff Leave Management
export const staffLeaves = pgTable("staff_leaves", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  staffId: varchar("staff_id").notNull().references(() => users.id),
  leaveType: text("leave_type").notNull(), // Sick Leave, Casual Leave, Earned Leave, Maternity Leave, Paternity Leave
  fromDate: date("from_date").notNull(),
  toDate: date("to_date").notNull(),
  days: integer("days").notNull(),
  reason: text("reason").notNull(),
  status: text("status").notNull().default('pending'), // pending, approved, rejected
  approvedBy: varchar("approved_by").references(() => users.id),
  approvalDate: timestamp("approval_date"),
  rejectionReason: text("rejection_reason"),
  appliedDate: timestamp("applied_date").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

//Insert Schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true, lastLogin: true });
export const insertStudentSchema = createInsertSchema(students).omit({ id: true, createdAt: true });
export const insertClassSchema = createInsertSchema(classes).omit({ id: true, createdAt: true });
export const insertSectionSchema = createInsertSchema(sections).omit({ id: true, createdAt: true });
export const insertSubjectSchema = createInsertSchema(subjects).omit({ id: true, createdAt: true });
export const insertAttendanceSchema = createInsertSchema(attendance).omit({ id: true, createdAt: true });
export const insertExamSchema = createInsertSchema(exams).omit({ id: true, createdAt: true });
export const insertExamMarksSchema = createInsertSchema(examMarks).omit({ id: true, createdAt: true });
export const insertFeeTypeSchema = createInsertSchema(feeTypes).omit({ id: true, createdAt: true });
export const insertFeeGroupSchema = createInsertSchema(feeGroups).omit({ id: true, createdAt: true });
export const insertFeeMasterSchema = createInsertSchema(feeMasters).omit({ id: true, createdAt: true });
export const insertFeeDiscountSchema = createInsertSchema(feeDiscounts).omit({ id: true, createdAt: true });
export const insertFeeAllotmentSchema = createInsertSchema(feeAllotments).omit({ id: true, createdAt: true });
export const insertFeeTransactionSchema = createInsertSchema(feeTransactions).omit({ id: true, createdAt: true });
export const insertLibraryBookSchema = createInsertSchema(libraryBooks).omit({ id: true, createdAt: true });
export const insertLibraryMemberSchema = createInsertSchema(libraryMembers).omit({ id: true, createdAt: true });
export const insertLibraryIssueSchema = createInsertSchema(libraryIssues).omit({ id: true, createdAt: true });
export const insertNoticeSchema = createInsertSchema(notices).omit({ id: true, createdAt: true });
export const insertMessageSchema = createInsertSchema(messages).omit({ id: true, createdAt: true, readAt: true });
export const insertHomeworkSchema = createInsertSchema(homework).omit({ id: true, createdAt: true });
export const insertAiSettingsSchema = createInsertSchema(aiSettings).omit({ id: true, createdAt: true, updatedAt: true });
export const insertCertificateSchema = createInsertSchema(certificates).omit({ id: true, createdAt: true });
export const insertClassSubjectSchema = createInsertSchema(classSubjects).omit({ id: true, createdAt: true });
export const insertTimetableSchema = createInsertSchema(timetables).omit({ id: true, createdAt: true });
export const insertTransportVehicleSchema = createInsertSchema(transportVehicles).omit({ id: true, createdAt: true });
export const insertTransportRouteSchema = createInsertSchema(transportRoutes).omit({ id: true, createdAt: true });
export const insertTransportStopSchema = createInsertSchema(transportStops).omit({ id: true, createdAt: true });
export const insertHostelSchema = createInsertSchema(hostels).omit({ id: true, createdAt: true });
export const insertHostelRoomSchema = createInsertSchema(hostelRooms).omit({ id: true, createdAt: true });
export const insertHostelAllocationSchema = createInsertSchema(hostelAllocations).omit({ id: true, createdAt: true });
export const insertParentStudentSchema = createInsertSchema(parentStudents).omit({ id: true, createdAt: true });
export const insertIncomeSchema = createInsertSchema(income).omit({ id: true, createdAt: true });
export const insertExpenseSchema = createInsertSchema(expenses).omit({ id: true, createdAt: true });
export const insertReportCardSchema = createInsertSchema(reportCards).omit({ id: true, createdAt: true });
export const insertStudyMaterialSchema = createInsertSchema(studyMaterials).omit({ id: true, createdAt: true, updatedAt: true });
export const insertStaffLeaveSchema = createInsertSchema(staffLeaves).omit({ id: true, createdAt: true, appliedDate: true });

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Student = typeof students.$inferSelect;
export type InsertStudent = z.infer<typeof insertStudentSchema>;
export type Class = typeof classes.$inferSelect;
export type InsertClass = z.infer<typeof insertClassSchema>;
export type Section = typeof sections.$inferSelect;
export type InsertSection = z.infer<typeof insertSectionSchema>;
export type Subject = typeof subjects.$inferSelect;
export type InsertSubject = z.infer<typeof insertSubjectSchema>;
export type Attendance = typeof attendance.$inferSelect;
export type InsertAttendance = z.infer<typeof insertAttendanceSchema>;
export type Exam = typeof exams.$inferSelect;
export type InsertExam = z.infer<typeof insertExamSchema>;
export type ExamMarks = typeof examMarks.$inferSelect;
export type InsertExamMarks = z.infer<typeof insertExamMarksSchema>;
export type FeeType = typeof feeTypes.$inferSelect;
export type InsertFeeType = z.infer<typeof insertFeeTypeSchema>;
export type FeeGroup = typeof feeGroups.$inferSelect;
export type InsertFeeGroup = z.infer<typeof insertFeeGroupSchema>;
export type FeeMaster = typeof feeMasters.$inferSelect;
export type InsertFeeMaster = z.infer<typeof insertFeeMasterSchema>;
export type FeeDiscount = typeof feeDiscounts.$inferSelect;
export type InsertFeeDiscount = z.infer<typeof insertFeeDiscountSchema>;
export type FeeAllotment = typeof feeAllotments.$inferSelect;
export type InsertFeeAllotment = z.infer<typeof insertFeeAllotmentSchema>;
export type FeeTransaction = typeof feeTransactions.$inferSelect;
export type InsertFeeTransaction = z.infer<typeof insertFeeTransactionSchema>;
export type LibraryBook = typeof libraryBooks.$inferSelect;
export type InsertLibraryBook = z.infer<typeof insertLibraryBookSchema>;
export type Notice = typeof notices.$inferSelect;
export type InsertNotice = z.infer<typeof insertNoticeSchema>;
export type Message = typeof messages.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type Homework = typeof homework.$inferSelect;
export type InsertHomework = z.infer<typeof insertHomeworkSchema>;
export type AiSettings = typeof aiSettings.$inferSelect;
export type InsertAiSettings = z.infer<typeof insertAiSettingsSchema>;
export type Certificate = typeof certificates.$inferSelect;
export type InsertCertificate = z.infer<typeof insertCertificateSchema>;
export type AcademicSession = typeof academicSessions.$inferSelect;
export type Timetable = typeof timetables.$inferSelect;
export type TransportVehicle = typeof transportVehicles.$inferSelect;
export type InsertTransportVehicle = z.infer<typeof insertTransportVehicleSchema>;
export type TransportRoute = typeof transportRoutes.$inferSelect;
export type InsertTransportRoute = z.infer<typeof insertTransportRouteSchema>;
export type TransportStop = typeof transportStops.$inferSelect;
export type InsertTransportStop = z.infer<typeof insertTransportStopSchema>;
export type Hostel = typeof hostels.$inferSelect;
export type InsertHostel = z.infer<typeof insertHostelSchema>;
export type HostelRoom = typeof hostelRooms.$inferSelect;
export type InsertHostelRoom = z.infer<typeof insertHostelRoomSchema>;
export type HostelAllocation = typeof hostelAllocations.$inferSelect;
export type InsertHostelAllocation = z.infer<typeof insertHostelAllocationSchema>;
export type LibraryMember = typeof libraryMembers.$inferSelect;
export type InsertLibraryMember = z.infer<typeof insertLibraryMemberSchema>;
export type LibraryIssue = typeof libraryIssues.$inferSelect;
export type InsertLibraryIssue = z.infer<typeof insertLibraryIssueSchema>;
export type HomeworkSubmission = typeof homeworkSubmissions.$inferSelect;
export type Expense = typeof expenses.$inferSelect;
export type InsertExpense = z.infer<typeof insertExpenseSchema>;
export type Income = typeof income.$inferSelect;
export type ReportCard = typeof reportCards.$inferSelect;
export type InsertReportCard = z.infer<typeof insertReportCardSchema>;
export type ClassSubject = typeof classSubjects.$inferSelect;
export type InsertClassSubject = z.infer<typeof insertClassSubjectSchema>;
export type InsertTimetable = z.infer<typeof insertTimetableSchema>;
export type ParentStudent = typeof parentStudents.$inferSelect;
export type InsertParentStudent = z.infer<typeof insertParentStudentSchema>;
export type InsertIncome = z.infer<typeof insertIncomeSchema>;
export type StudyMaterial = typeof studyMaterials.$inferSelect;
export type InsertStudyMaterial = z.infer<typeof insertStudyMaterialSchema>;
export type StaffLeave = typeof staffLeaves.$inferSelect;
export type InsertStaffLeave = z.infer<typeof insertStaffLeaveSchema>;

// Additional schemas for forms
export const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const aiChatSchema = z.object({
  message: z.string().min(1, "Message is required"),
  sessionId: z.string().optional(),
});

export type AiChatInput = z.infer<typeof aiChatSchema>;

// System Settings Table
export const systemSettings = pgTable("system_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  category: text("category").notNull(), // 'school', 'payment', 'email', 'sms', 'ai', 'notification', 'academic', 'fee', 'library'
  key: text("key").notNull(),
  value: text("value"),
  valueJson: jsonb("value_json"), // For complex settings like provider configs
  isEncrypted: boolean("is_encrypted").default(false),
  updatedBy: varchar("updated_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertSystemSettingSchema = createInsertSchema(systemSettings).omit({ id: true, createdAt: true, updatedAt: true });
export type SystemSetting = typeof systemSettings.$inferSelect;
export type InsertSystemSetting = z.infer<typeof insertSystemSettingSchema>;

// Notifications Table
export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  title: text("title").notNull(),
  message: text("message").notNull(),
  type: text("type").default('info'), // 'info', 'success', 'warning', 'error'
  link: text("link"),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({ id: true, createdAt: true });
export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;

// Staff Attendance Table (for tracking staff attendance separately)
export const staffAttendance = pgTable("staff_attendance", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  staffId: varchar("staff_id").notNull().references(() => users.id),
  date: date("date").notNull(),
  status: attendanceStatusEnum("status").notNull().default('present'),
  checkInTime: text("check_in_time"),
  checkOutTime: text("check_out_time"),
  remarks: text("remarks"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertStaffAttendanceSchema = createInsertSchema(staffAttendance).omit({ id: true, createdAt: true });
export type StaffAttendance = typeof staffAttendance.$inferSelect;
export type InsertStaffAttendance = z.infer<typeof insertStaffAttendanceSchema>;
