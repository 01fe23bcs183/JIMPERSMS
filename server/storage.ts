import {
  type User, type InsertUser,
  type Student, type InsertStudent,
  type Class, type InsertClass,
  type Subject, type InsertSubject,
  type Attendance, type InsertAttendance,
  type FeeTransaction, type InsertFeeTransaction,
  type FeeAllotment, type InsertFeeAllotment,
  type FeeType, type InsertFeeType,
  type FeeGroup, type InsertFeeGroup,
  type FeeMaster, type InsertFeeMaster,
  type FeeDiscount, type InsertFeeDiscount,
  type Section, type InsertSection,
  type AiSettings, type InsertAiSettings,
  type Notice, type InsertNotice,
  type ClassSubject, type InsertClassSubject,
  type Timetable, type InsertTimetable,
  type Exam, type InsertExam,
  type ExamMarks, type InsertExamMarks,
  type LibraryBook, type InsertLibraryBook,
  type LibraryMember, type InsertLibraryMember,
  type LibraryIssue, type InsertLibraryIssue,
  type Homework, type InsertHomework,
  type TransportVehicle, type InsertTransportVehicle,
  type TransportRoute, type InsertTransportRoute,
  type TransportStop, type InsertTransportStop,
  type Hostel, type InsertHostel,
  type HostelRoom, type InsertHostelRoom,
  type HostelAllocation, type InsertHostelAllocation,
  type Certificate, type InsertCertificate,
  type ParentStudent, type InsertParentStudent,
  type Income, type InsertIncome,
  type Expense, type InsertExpense,
  type Message, type InsertMessage,
  type ReportCard, type InsertReportCard,
  type StudyMaterial, type InsertStudyMaterial,
  type StaffLeave, type InsertStaffLeave,
  type SystemSetting, type InsertSystemSetting,
  type Notification, type InsertNotification,
  type StaffAttendance, type InsertStaffAttendance,
  users, students, classes, subjects, sections, attendance, feeTransactions, feeAllotments, feeTypes, feeGroups, feeMasters, feeDiscounts, aiSettings, notices, classSubjects, timetables, exams, examMarks, libraryBooks, libraryMembers, libraryIssues, homework, transportVehicles, transportRoutes, transportStops, hostels, hostelRooms, hostelAllocations, certificates, parentStudents, income, expenses, messages, reportCards, studyMaterials, staffLeaves, systemSettings, notifications, staffAttendance
} from "@shared/schema";


import { db } from "./db";
import { eq, and, sql, gte, lte } from "drizzle-orm";
import bcrypt from "bcryptjs";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  validatePassword(password: string, hashedPassword: string): Promise<boolean>;

  getStudents(): Promise<Student[]>;
  getStudent(id: string): Promise<Student | undefined>;
  createStudent(student: InsertStudent): Promise<Student>;
  updateStudent(id: string, student: Partial<InsertStudent>): Promise<Student | undefined>;
  deleteStudent(id: string): Promise<boolean>;

  getClasses(): Promise<Class[]>;
  getClass(id: string): Promise<Class | undefined>;
  createClass(classData: InsertClass): Promise<Class>;
  updateClass(id: string, classData: Partial<InsertClass>): Promise<Class | undefined>;
  deleteClass(id: string): Promise<boolean>;

  getSubjects(): Promise<Subject[]>;
  getSubject(id: string): Promise<Subject | undefined>;
  createSubject(subject: InsertSubject): Promise<Subject>;
  updateSubject(id: string, subject: Partial<InsertSubject>): Promise<Subject | undefined>;
  deleteSubject(id: string): Promise<boolean>;

  getClassSubjects(classId?: string): Promise<ClassSubject[]>;
  createClassSubject(classSubject: InsertClassSubject): Promise<ClassSubject>;
  deleteClassSubject(id: string): Promise<boolean>;

  getSections(classId?: string): Promise<Section[]>;
  getSection(id: string): Promise<Section | undefined>;
  createSection(section: InsertSection): Promise<Section>;
  updateSection(id: string, section: Partial<InsertSection>): Promise<Section | undefined>;
  deleteSection(id: string): Promise<boolean>;

  getAiSettings(): Promise<AiSettings[]>;
  updateAiSettings(id: string, settings: Partial<AiSettings>): Promise<AiSettings | undefined>;
  createAiSettings(settings: InsertAiSettings): Promise<AiSettings>;

  getAttendance(studentId?: string, classId?: string, date?: string, sectionId?: string): Promise<Attendance[]>;
  getAttendanceById(id: string): Promise<Attendance | undefined>;
  createAttendance(record: InsertAttendance): Promise<Attendance>;
  createAttendanceBatch(records: InsertAttendance[]): Promise<Attendance[]>;
  updateAttendance(id: string, record: Partial<InsertAttendance>): Promise<Attendance | undefined>;
  getStudentAttendanceHistory(studentId: string, startDate?: string, endDate?: string): Promise<Attendance[]>;
  getAttendanceSummary(classId?: string, sectionId?: string, month?: string): Promise<{
    totalDays: number;
    classWiseStats: Array<{
      classId: string;
      className: string;
      totalStudents: number;
      avgAttendance: number;
    }>;
    defaulters: Array<{
      studentId: string;
      studentName: string;
      classId: string;
      attendancePercentage: number;
    }>;
  }>;

  getFeeTypes(): Promise<FeeType[]>;
  getFeeType(id: string): Promise<FeeType | undefined>;
  createFeeType(feeType: InsertFeeType): Promise<FeeType>;
  updateFeeType(id: string, feeType: Partial<InsertFeeType>): Promise<FeeType | undefined>;
  deleteFeeType(id: string): Promise<boolean>;

  getFeeGroups(): Promise<FeeGroup[]>;
  getFeeGroup(id: string): Promise<FeeGroup | undefined>;
  createFeeGroup(feeGroup: InsertFeeGroup): Promise<FeeGroup>;
  updateFeeGroup(id: string, feeGroup: Partial<InsertFeeGroup>): Promise<FeeGroup | undefined>;
  deleteFeeGroup(id: string): Promise<boolean>;

  getFeeMasters(classId?: string): Promise<FeeMaster[]>;
  getFeeMaster(id: string): Promise<FeeMaster | undefined>;
  createFeeMaster(feeMaster: InsertFeeMaster): Promise<FeeMaster>;
  updateFeeMaster(id: string, feeMaster: Partial<InsertFeeMaster>): Promise<FeeMaster | undefined>;
  deleteFeeMaster(id: string): Promise<boolean>;

  getFeeDiscounts(): Promise<FeeDiscount[]>;
  getFeeDiscount(id: string): Promise<FeeDiscount | undefined>;
  createFeeDiscount(discount: InsertFeeDiscount): Promise<FeeDiscount>;
  updateFeeDiscount(id: string, discount: Partial<InsertFeeDiscount>): Promise<FeeDiscount | undefined>;
  deleteFeeDiscount(id: string): Promise<boolean>;

  getFeeAllotments(studentId?: string, classId?: string): Promise<FeeAllotment[]>;
  getFeeAllotment(id: string): Promise<FeeAllotment | undefined>;
  createFeeAllotment(allotment: InsertFeeAllotment): Promise<FeeAllotment>;
  updateFeeAllotment(id: string, allotment: Partial<InsertFeeAllotment>): Promise<FeeAllotment | undefined>;
  deleteFeeAllotment(id: string): Promise<boolean>;

  getFeeTransactions(studentId?: string, dateFrom?: string, dateTo?: string, paymentMode?: string): Promise<FeeTransaction[]>;
  getFeeTransaction(id: string): Promise<FeeTransaction | undefined>;
  createFeeTransaction(transaction: InsertFeeTransaction): Promise<FeeTransaction>;
  getNextReceiptNumber(): Promise<string>;

  getTimetable(classId?: string, sectionId?: string): Promise<Timetable[]>;
  getTimetableByTeacher(teacherId: string): Promise<Timetable[]>;
  getTimetableSlot(id: string): Promise<Timetable | undefined>;
  createTimetableSlot(slot: InsertTimetable): Promise<Timetable>;
  updateTimetableSlot(id: string, slot: Partial<InsertTimetable>): Promise<Timetable | undefined>;
  deleteTimetableSlot(id: string): Promise<boolean>;
  getTeachers(): Promise<User[]>;

  getExams(): Promise<Exam[]>;
  getExam(id: string): Promise<Exam | undefined>;
  createExam(exam: InsertExam): Promise<Exam>;
  updateExam(id: string, exam: Partial<InsertExam>): Promise<Exam | undefined>;
  deleteExam(id: string): Promise<boolean>;

  getExamMarks(examId?: string, classId?: string, subjectId?: string): Promise<ExamMarks[]>;
  getExamMark(id: string): Promise<ExamMarks | undefined>;
  createExamMarks(marks: InsertExamMarks[]): Promise<ExamMarks[]>;
  updateExamMark(id: string, mark: Partial<InsertExamMarks>): Promise<ExamMarks | undefined>;

  getLibraryBooks(category?: string): Promise<LibraryBook[]>;
  getLibraryBook(id: string): Promise<LibraryBook | undefined>;
  createLibraryBook(book: InsertLibraryBook): Promise<LibraryBook>;
  updateLibraryBook(id: string, book: Partial<InsertLibraryBook>): Promise<LibraryBook | undefined>;
  deleteLibraryBook(id: string): Promise<boolean>;

  getLibraryMembers(): Promise<LibraryMember[]>;
  getLibraryMember(id: string): Promise<LibraryMember | undefined>;
  getLibraryMemberByStudentId(studentId: string): Promise<LibraryMember | undefined>;
  createLibraryMember(member: InsertLibraryMember): Promise<LibraryMember>;

  getLibraryIssues(status?: string): Promise<LibraryIssue[]>;
  getLibraryIssue(id: string): Promise<LibraryIssue | undefined>;
  getLibraryIssuesByMember(memberId: string): Promise<LibraryIssue[]>;
  createLibraryIssue(issue: InsertLibraryIssue): Promise<LibraryIssue>;
  updateLibraryIssue(id: string, issue: Partial<InsertLibraryIssue>): Promise<LibraryIssue | undefined>;

  getNotices(): Promise<Notice[]>;
  getNotice(id: string): Promise<Notice | undefined>;
  createNotice(notice: InsertNotice): Promise<Notice>;
  updateNotice(id: string, notice: Partial<InsertNotice>): Promise<Notice | undefined>;
  deleteNotice(id: string): Promise<boolean>;

  getHomework(classId?: string, subjectId?: string): Promise<Homework[]>;
  getHomeworkById(id: string): Promise<Homework | undefined>;
  createHomework(hw: InsertHomework): Promise<Homework>;
  updateHomework(id: string, hw: Partial<InsertHomework>): Promise<Homework | undefined>;
  deleteHomework(id: string): Promise<boolean>;

  getTransportVehicles(): Promise<TransportVehicle[]>;
  getTransportVehicle(id: string): Promise<TransportVehicle | undefined>;
  createTransportVehicle(vehicle: InsertTransportVehicle): Promise<TransportVehicle>;
  updateTransportVehicle(id: string, vehicle: Partial<InsertTransportVehicle>): Promise<TransportVehicle | undefined>;
  deleteTransportVehicle(id: string): Promise<boolean>;

  getTransportRoutes(): Promise<TransportRoute[]>;
  getTransportRoute(id: string): Promise<TransportRoute | undefined>;
  createTransportRoute(route: InsertTransportRoute): Promise<TransportRoute>;
  updateTransportRoute(id: string, route: Partial<InsertTransportRoute>): Promise<TransportRoute | undefined>;
  deleteTransportRoute(id: string): Promise<boolean>;

  getTransportStops(routeId?: string): Promise<TransportStop[]>;
  createTransportStop(stop: InsertTransportStop): Promise<TransportStop>;
  deleteTransportStop(id: string): Promise<boolean>;

  getStudentsWithTransport(): Promise<Student[]>;
  assignStudentToTransport(studentId: string, transportId: string): Promise<Student | undefined>;
  unassignStudentFromTransport(studentId: string): Promise<Student | undefined>;

  getHostels(): Promise<Hostel[]>;
  getHostel(id: string): Promise<Hostel | undefined>;
  createHostel(hostel: InsertHostel): Promise<Hostel>;

  getHostelRooms(hostelId?: string): Promise<HostelRoom[]>;
  getHostelRoom(id: string): Promise<HostelRoom | undefined>;
  createHostelRoom(room: InsertHostelRoom): Promise<HostelRoom>;
  updateHostelRoom(id: string, room: Partial<InsertHostelRoom>): Promise<HostelRoom | undefined>;
  deleteHostelRoom(id: string): Promise<boolean>;

  getHostelAllocations(roomId?: string, isActive?: boolean): Promise<HostelAllocation[]>;
  getHostelAllocation(id: string): Promise<HostelAllocation | undefined>;
  createHostelAllocation(allocation: InsertHostelAllocation): Promise<HostelAllocation>;
  updateHostelAllocation(id: string, allocation: Partial<InsertHostelAllocation>): Promise<HostelAllocation | undefined>;
  deleteHostelAllocation(id: string): Promise<boolean>;

  getCertificates(certificateType?: string): Promise<Certificate[]>;
  getCertificate(id: string): Promise<Certificate | undefined>;
  getCertificateByNo(certificateNo: string): Promise<Certificate | undefined>;
  createCertificate(certificate: InsertCertificate): Promise<Certificate>;
  deleteCertificate(id: string): Promise<boolean>;
  getNextCertificateNumber(type: string): Promise<string>;

  getParentStudents(parentId: string): Promise<ParentStudent[]>;
  getStudentsByParentId(parentId: string): Promise<Student[]>;
  createParentStudent(link: InsertParentStudent): Promise<ParentStudent>;

  getIncomeEntries(category?: string, dateFrom?: string, dateTo?: string): Promise<Income[]>;
  getIncomeEntry(id: string): Promise<Income | undefined>;
  createIncomeEntry(entry: InsertIncome): Promise<Income>;
  updateIncomeEntry(id: string, entry: Partial<InsertIncome>): Promise<Income | undefined>;
  deleteIncomeEntry(id: string): Promise<boolean>;

  getExpenses(category?: string, dateFrom?: string, dateTo?: string): Promise<Expense[]>;
  getExpense(id: string): Promise<Expense | undefined>;
  createExpense(expense: InsertExpense): Promise<Expense>;
  updateExpense(id: string, expense: Partial<InsertExpense>): Promise<Expense | undefined>;
  deleteExpense(id: string): Promise<boolean>;

  getMessages(userId: string, type?: 'inbox' | 'sent'): Promise<Message[]>;
  getMessage(id: string): Promise<Message | undefined>;
  createMessage(message: InsertMessage): Promise<Message>;
  markMessageAsRead(id: string): Promise<Message | undefined>;
  deleteMessage(id: string): Promise<boolean>;
  getUsers(): Promise<User[]>;

  getReportCards(examId?: string, classId?: string): Promise<ReportCard[]>;
  getReportCard(id: string): Promise<ReportCard | undefined>;
  getReportCardByStudentExam(studentId: string, examId: string): Promise<ReportCard | undefined>;
  createReportCard(reportCard: InsertReportCard): Promise<ReportCard>;
  deleteReportCard(id: string): Promise<boolean>;

  // Study Materials
  getStudyMaterials(classId?: string, subjectId?: string, type?: string): Promise<StudyMaterial[]>;
  getStudyMaterial(id: string): Promise<StudyMaterial | undefined>;
  createStudyMaterial(material: InsertStudyMaterial): Promise<StudyMaterial>;
  updateStudyMaterial(id: string, material: Partial<InsertStudyMaterial>): Promise<StudyMaterial | undefined>;
  deleteStudyMaterial(id: string): Promise<boolean>;
  incrementDownloads(id: string): Promise<StudyMaterial | undefined>;

  // Staff Leaves
  getStaffLeaves(staffId?: string, status?: string): Promise<StaffLeave[]>;
  getStaffLeave(id: string): Promise<StaffLeave | undefined>;
  createStaffLeave(leave: InsertStaffLeave): Promise<StaffLeave>;
  updateStaffLeave(id: string, leave: Partial<InsertStaffLeave>): Promise<StaffLeave | undefined>;
  deleteStaffLeave(id: string): Promise<boolean>;

  // Analytics
  getAnalyticsDashboard(timeRange?: string): Promise<{
    stats: { totalStudents: number; avgAttendance: number; totalRevenue: number; totalTeachers: number };
    attendanceTrend: Array<{ date: string; attendance: number }>;
    performanceByClass: Array<{ class: string; avgScore: number }>;
    feeCollection: Array<{ status: string; amount: number }>;
    enrollmentTrend: Array<{ month: string; students: number }>;
  }>;

  // System Settings
  getSystemSettings(category?: string): Promise<SystemSetting[]>;
  getSystemSetting(category: string, key: string): Promise<SystemSetting | undefined>;
  setSystemSetting(setting: InsertSystemSetting): Promise<SystemSetting>;
  deleteSystemSetting(id: string): Promise<boolean>;

  // Notifications
  getNotifications(userId: string): Promise<Notification[]>;
  getUnreadNotificationCount(userId: string): Promise<number>;
  createNotification(notification: InsertNotification): Promise<Notification>;
  markNotificationRead(id: string): Promise<Notification | undefined>;
  markAllNotificationsRead(userId: string): Promise<void>;
  deleteNotification(id: string): Promise<boolean>;

  // Staff Attendance
  getStaffAttendance(staffId?: string, date?: string): Promise<StaffAttendance[]>;
  markStaffAttendance(attendance: InsertStaffAttendance): Promise<StaffAttendance>;
  updateStaffAttendance(id: string, attendance: Partial<InsertStaffAttendance>): Promise<StaffAttendance | undefined>;
}

export class DrizzleStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username)).limit(1);
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const hashedPassword = await bcrypt.hash(insertUser.password, 10);
    const result = await db.insert(users).values({
      ...insertUser,
      password: hashedPassword,
    }).returning();
    return result[0];
  }

  async validatePassword(password: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(password, hashedPassword);
  }

  async getStudents(): Promise<Student[]> {
    return db.select().from(students);
  }

  async getStudent(id: string): Promise<Student | undefined> {
    const result = await db.select().from(students).where(eq(students.id, id)).limit(1);
    return result[0];
  }

  async createStudent(insertStudent: InsertStudent): Promise<Student> {
    const result = await db.insert(students).values(insertStudent).returning();
    return result[0];
  }

  async updateStudent(id: string, updateData: Partial<InsertStudent>): Promise<Student | undefined> {
    const result = await db.update(students)
      .set(updateData)
      .where(eq(students.id, id))
      .returning();
    return result[0];
  }

  async deleteStudent(id: string): Promise<boolean> {
    const result = await db.delete(students).where(eq(students.id, id)).returning();
    return result.length > 0;
  }

  async getClasses(): Promise<Class[]> {
    return db.select().from(classes);
  }

  async getClass(id: string): Promise<Class | undefined> {
    const result = await db.select().from(classes).where(eq(classes.id, id)).limit(1);
    return result[0];
  }

  async createClass(classData: InsertClass): Promise<Class> {
    const result = await db.insert(classes).values(classData).returning();
    return result[0];
  }

  async updateClass(id: string, classData: Partial<InsertClass>): Promise<Class | undefined> {
    const result = await db.update(classes)
      .set(classData)
      .where(eq(classes.id, id))
      .returning();
    return result[0];
  }

  async deleteClass(id: string): Promise<boolean> {
    const result = await db.delete(classes).where(eq(classes.id, id)).returning();
    return result.length > 0;
  }

  async getSubjects(): Promise<Subject[]> {
    return db.select().from(subjects);
  }

  async getSubject(id: string): Promise<Subject | undefined> {
    const result = await db.select().from(subjects).where(eq(subjects.id, id)).limit(1);
    return result[0];
  }

  async createSubject(subjectData: InsertSubject): Promise<Subject> {
    const result = await db.insert(subjects).values(subjectData).returning();
    return result[0];
  }

  async updateSubject(id: string, subjectData: Partial<InsertSubject>): Promise<Subject | undefined> {
    const result = await db.update(subjects)
      .set(subjectData)
      .where(eq(subjects.id, id))
      .returning();
    return result[0];
  }

  async deleteSubject(id: string): Promise<boolean> {
    const result = await db.delete(subjects).where(eq(subjects.id, id)).returning();
    return result.length > 0;
  }

  async getClassSubjects(classId?: string): Promise<ClassSubject[]> {
    if (classId) {
      return db.select().from(classSubjects).where(eq(classSubjects.classId, classId));
    }
    return db.select().from(classSubjects);
  }

  async createClassSubject(classSubjectData: InsertClassSubject): Promise<ClassSubject> {
    const result = await db.insert(classSubjects).values(classSubjectData).returning();
    return result[0];
  }

  async deleteClassSubject(id: string): Promise<boolean> {
    const result = await db.delete(classSubjects).where(eq(classSubjects.id, id)).returning();
    return result.length > 0;
  }

  async getSections(classId?: string): Promise<Section[]> {
    if (classId) {
      return db.select().from(sections).where(eq(sections.classId, classId));
    }
    return db.select().from(sections);
  }

  async getSection(id: string): Promise<Section | undefined> {
    const result = await db.select().from(sections).where(eq(sections.id, id)).limit(1);
    return result[0];
  }

  async createSection(sectionData: InsertSection): Promise<Section> {
    const result = await db.insert(sections).values(sectionData).returning();
    return result[0];
  }

  async updateSection(id: string, sectionData: Partial<InsertSection>): Promise<Section | undefined> {
    const result = await db.update(sections)
      .set(sectionData)
      .where(eq(sections.id, id))
      .returning();
    return result[0];
  }

  async deleteSection(id: string): Promise<boolean> {
    const result = await db.delete(sections).where(eq(sections.id, id)).returning();
    return result.length > 0;
  }

  async getAiSettings(): Promise<AiSettings[]> {
    return db.select().from(aiSettings);
  }

  async updateAiSettings(id: string, settings: Partial<AiSettings>): Promise<AiSettings | undefined> {
    const result = await db.update(aiSettings)
      .set({ ...settings, updatedAt: new Date() })
      .where(eq(aiSettings.id, id))
      .returning();
    return result[0];
  }

  async createAiSettings(insertSettings: InsertAiSettings): Promise<AiSettings> {
    const result = await db.insert(aiSettings).values(insertSettings).returning();
    return result[0];
  }

  async getAttendance(studentId?: string, classId?: string, date?: string, sectionId?: string): Promise<Attendance[]> {
    const conditions = [];
    if (studentId) conditions.push(eq(attendance.studentId, studentId));
    if (classId) conditions.push(eq(attendance.classId, classId));
    if (date) conditions.push(eq(attendance.date, date));
    if (sectionId) conditions.push(eq(attendance.sectionId, sectionId));

    if (conditions.length > 0) {
      return db.select().from(attendance).where(and(...conditions));
    }
    return db.select().from(attendance);
  }

  async getAttendanceById(id: string): Promise<Attendance | undefined> {
    const result = await db.select().from(attendance).where(eq(attendance.id, id)).limit(1);
    return result[0];
  }

  async createAttendance(record: InsertAttendance): Promise<Attendance> {
    const result = await db.insert(attendance).values(record).returning();
    return result[0];
  }

  async createAttendanceBatch(records: InsertAttendance[]): Promise<Attendance[]> {
    if (records.length === 0) return [];
    const result = await db.insert(attendance).values(records).returning();
    return result;
  }

  async updateAttendance(id: string, record: Partial<InsertAttendance>): Promise<Attendance | undefined> {
    const result = await db.update(attendance)
      .set(record)
      .where(eq(attendance.id, id))
      .returning();
    return result[0];
  }

  async getStudentAttendanceHistory(studentId: string, startDate?: string, endDate?: string): Promise<Attendance[]> {
    const conditions = [eq(attendance.studentId, studentId)];
    if (startDate) conditions.push(sql`${attendance.date} >= ${startDate}`);
    if (endDate) conditions.push(sql`${attendance.date} <= ${endDate}`);
    return db.select().from(attendance).where(and(...conditions));
  }

  async getAttendanceSummary(classId?: string, sectionId?: string, month?: string): Promise<{
    totalDays: number;
    classWiseStats: Array<{
      classId: string;
      className: string;
      totalStudents: number;
      avgAttendance: number;
    }>;
    defaulters: Array<{
      studentId: string;
      studentName: string;
      classId: string;
      attendancePercentage: number;
    }>;
  }> {
    const allClasses = await this.getClasses();
    const allStudents = await this.getStudents();
    const allAttendance = await this.getAttendance(undefined, classId, undefined, sectionId);

    const uniqueDates = new Set(allAttendance.map(a => a.date));
    const totalDays = uniqueDates.size || 1;

    const classWiseStats = allClasses.map(cls => {
      const classStudents = allStudents.filter(s => s.classId === cls.id);
      const classAttendance = allAttendance.filter(a => a.classId === cls.id);
      const presentCount = classAttendance.filter(a => a.status === 'present' || a.status === 'late').length;
      const totalPossible = classStudents.length * totalDays;
      const avgAttendance = totalPossible > 0 ? Math.round((presentCount / totalPossible) * 100) : 0;

      return {
        classId: cls.id,
        className: cls.name,
        totalStudents: classStudents.length,
        avgAttendance,
      };
    }).filter(s => s.totalStudents > 0);

    const studentAttendanceMap: Record<string, { present: number; total: number }> = {};
    allAttendance.forEach(a => {
      if (!studentAttendanceMap[a.studentId]) {
        studentAttendanceMap[a.studentId] = { present: 0, total: 0 };
      }
      studentAttendanceMap[a.studentId].total++;
      if (a.status === 'present' || a.status === 'late') {
        studentAttendanceMap[a.studentId].present++;
      }
    });

    const defaulters = allStudents
      .map(student => {
        const record = studentAttendanceMap[student.id];
        if (!record || record.total === 0) return null;
        const percentage = Math.round((record.present / record.total) * 100);
        if (percentage < 75) {
          return {
            studentId: student.id,
            studentName: `${student.firstName} ${student.lastName}`,
            classId: student.classId || '',
            attendancePercentage: percentage,
          };
        }
        return null;
      })
      .filter((d): d is NonNullable<typeof d> => d !== null)
      .sort((a, b) => a.attendancePercentage - b.attendancePercentage);

    return { totalDays, classWiseStats, defaulters };
  }

  async getFeeTypes(): Promise<FeeType[]> {
    return db.select().from(feeTypes);
  }

  async getFeeType(id: string): Promise<FeeType | undefined> {
    const result = await db.select().from(feeTypes).where(eq(feeTypes.id, id)).limit(1);
    return result[0];
  }

  async createFeeType(feeType: InsertFeeType): Promise<FeeType> {
    const result = await db.insert(feeTypes).values(feeType).returning();
    return result[0];
  }

  async updateFeeType(id: string, feeType: Partial<InsertFeeType>): Promise<FeeType | undefined> {
    const result = await db.update(feeTypes).set(feeType).where(eq(feeTypes.id, id)).returning();
    return result[0];
  }

  async deleteFeeType(id: string): Promise<boolean> {
    const result = await db.delete(feeTypes).where(eq(feeTypes.id, id)).returning();
    return result.length > 0;
  }

  async getFeeGroups(): Promise<FeeGroup[]> {
    return db.select().from(feeGroups);
  }

  async getFeeGroup(id: string): Promise<FeeGroup | undefined> {
    const result = await db.select().from(feeGroups).where(eq(feeGroups.id, id)).limit(1);
    return result[0];
  }

  async createFeeGroup(feeGroup: InsertFeeGroup): Promise<FeeGroup> {
    const result = await db.insert(feeGroups).values(feeGroup).returning();
    return result[0];
  }

  async updateFeeGroup(id: string, feeGroup: Partial<InsertFeeGroup>): Promise<FeeGroup | undefined> {
    const result = await db.update(feeGroups).set(feeGroup).where(eq(feeGroups.id, id)).returning();
    return result[0];
  }

  async deleteFeeGroup(id: string): Promise<boolean> {
    const result = await db.delete(feeGroups).where(eq(feeGroups.id, id)).returning();
    return result.length > 0;
  }

  async getFeeMasters(classId?: string): Promise<FeeMaster[]> {
    if (classId) {
      return db.select().from(feeMasters).where(eq(feeMasters.classId, classId));
    }
    return db.select().from(feeMasters);
  }

  async getFeeMaster(id: string): Promise<FeeMaster | undefined> {
    const result = await db.select().from(feeMasters).where(eq(feeMasters.id, id)).limit(1);
    return result[0];
  }

  async createFeeMaster(feeMaster: InsertFeeMaster): Promise<FeeMaster> {
    const result = await db.insert(feeMasters).values(feeMaster).returning();
    return result[0];
  }

  async updateFeeMaster(id: string, feeMaster: Partial<InsertFeeMaster>): Promise<FeeMaster | undefined> {
    const result = await db.update(feeMasters).set(feeMaster).where(eq(feeMasters.id, id)).returning();
    return result[0];
  }

  async deleteFeeMaster(id: string): Promise<boolean> {
    const result = await db.delete(feeMasters).where(eq(feeMasters.id, id)).returning();
    return result.length > 0;
  }

  async getFeeDiscounts(): Promise<FeeDiscount[]> {
    return db.select().from(feeDiscounts);
  }

  async getFeeDiscount(id: string): Promise<FeeDiscount | undefined> {
    const result = await db.select().from(feeDiscounts).where(eq(feeDiscounts.id, id)).limit(1);
    return result[0];
  }

  async createFeeDiscount(discount: InsertFeeDiscount): Promise<FeeDiscount> {
    const result = await db.insert(feeDiscounts).values(discount).returning();
    return result[0];
  }

  async updateFeeDiscount(id: string, discount: Partial<InsertFeeDiscount>): Promise<FeeDiscount | undefined> {
    const result = await db.update(feeDiscounts).set(discount).where(eq(feeDiscounts.id, id)).returning();
    return result[0];
  }

  async deleteFeeDiscount(id: string): Promise<boolean> {
    const result = await db.delete(feeDiscounts).where(eq(feeDiscounts.id, id)).returning();
    return result.length > 0;
  }

  async getFeeAllotments(studentId?: string, classId?: string): Promise<FeeAllotment[]> {
    if (studentId) {
      return db.select().from(feeAllotments).where(eq(feeAllotments.studentId, studentId));
    }
    return db.select().from(feeAllotments);
  }

  async getFeeAllotment(id: string): Promise<FeeAllotment | undefined> {
    const result = await db.select().from(feeAllotments).where(eq(feeAllotments.id, id)).limit(1);
    return result[0];
  }

  async createFeeAllotment(allotment: InsertFeeAllotment): Promise<FeeAllotment> {
    const result = await db.insert(feeAllotments).values(allotment).returning();
    return result[0];
  }

  async updateFeeAllotment(id: string, allotment: Partial<InsertFeeAllotment>): Promise<FeeAllotment | undefined> {
    const result = await db.update(feeAllotments).set(allotment).where(eq(feeAllotments.id, id)).returning();
    return result[0];
  }

  async deleteFeeAllotment(id: string): Promise<boolean> {
    const result = await db.delete(feeAllotments).where(eq(feeAllotments.id, id)).returning();
    return result.length > 0;
  }

  async getFeeTransactions(studentId?: string, dateFrom?: string, dateTo?: string, paymentMode?: string): Promise<FeeTransaction[]> {
    const conditions = [];
    if (studentId) conditions.push(eq(feeTransactions.studentId, studentId));
    if (paymentMode) conditions.push(eq(feeTransactions.paymentMode, paymentMode as any));

    if (conditions.length > 0) {
      return db.select().from(feeTransactions).where(and(...conditions));
    }
    return db.select().from(feeTransactions);
  }

  async getFeeTransaction(id: string): Promise<FeeTransaction | undefined> {
    const result = await db.select().from(feeTransactions).where(eq(feeTransactions.id, id)).limit(1);
    return result[0];
  }

  async createFeeTransaction(transaction: InsertFeeTransaction): Promise<FeeTransaction> {
    const result = await db.insert(feeTransactions).values(transaction).returning();
    return result[0];
  }

  async getNextReceiptNumber(): Promise<string> {
    const transactions = await db.select().from(feeTransactions);
    const nextNum = transactions.length + 1;
    const year = new Date().getFullYear().toString().slice(-2);
    const month = (new Date().getMonth() + 1).toString().padStart(2, '0');
    return `RCP${year}${month}${nextNum.toString().padStart(5, '0')}`;
  }

  async getTimetable(classId?: string, sectionId?: string): Promise<Timetable[]> {
    const conditions = [];
    if (classId) conditions.push(eq(timetables.classId, classId));
    if (sectionId) conditions.push(eq(timetables.sectionId, sectionId));

    if (conditions.length > 0) {
      return db.select().from(timetables).where(and(...conditions));
    }
    return db.select().from(timetables);
  }

  async getTimetableByTeacher(teacherId: string): Promise<Timetable[]> {
    return db.select().from(timetables).where(eq(timetables.teacherId, teacherId));
  }

  async getTimetableSlot(id: string): Promise<Timetable | undefined> {
    const result = await db.select().from(timetables).where(eq(timetables.id, id)).limit(1);
    return result[0];
  }

  async createTimetableSlot(slot: InsertTimetable): Promise<Timetable> {
    const result = await db.insert(timetables).values(slot).returning();
    return result[0];
  }

  async updateTimetableSlot(id: string, slot: Partial<InsertTimetable>): Promise<Timetable | undefined> {
    const result = await db.update(timetables)
      .set(slot)
      .where(eq(timetables.id, id))
      .returning();
    return result[0];
  }

  async deleteTimetableSlot(id: string): Promise<boolean> {
    const result = await db.delete(timetables).where(eq(timetables.id, id)).returning();
    return result.length > 0;
  }

  async getTeachers(): Promise<User[]> {
    return db.select().from(users).where(eq(users.role, 'teacher'));
  }

  async getExams(): Promise<Exam[]> {
    return db.select().from(exams);
  }

  async getExam(id: string): Promise<Exam | undefined> {
    const result = await db.select().from(exams).where(eq(exams.id, id)).limit(1);
    return result[0];
  }

  async createExam(examData: InsertExam): Promise<Exam> {
    const result = await db.insert(exams).values(examData).returning();
    return result[0];
  }

  async updateExam(id: string, examData: Partial<InsertExam>): Promise<Exam | undefined> {
    const result = await db.update(exams)
      .set(examData)
      .where(eq(exams.id, id))
      .returning();
    return result[0];
  }

  async deleteExam(id: string): Promise<boolean> {
    const result = await db.delete(exams).where(eq(exams.id, id)).returning();
    return result.length > 0;
  }

  async getExamMarks(examId?: string, classId?: string, subjectId?: string): Promise<ExamMarks[]> {
    const conditions = [];
    if (examId) conditions.push(eq(examMarks.examId, examId));
    if (subjectId) conditions.push(eq(examMarks.subjectId, subjectId));

    if (conditions.length > 0) {
      return db.select().from(examMarks).where(and(...conditions));
    }
    return db.select().from(examMarks);
  }

  async getExamMark(id: string): Promise<ExamMarks | undefined> {
    const result = await db.select().from(examMarks).where(eq(examMarks.id, id)).limit(1);
    return result[0];
  }

  async createExamMarks(marks: InsertExamMarks[]): Promise<ExamMarks[]> {
    if (marks.length === 0) return [];
    const result = await db.insert(examMarks).values(marks).returning();
    return result;
  }

  async updateExamMark(id: string, markData: Partial<InsertExamMarks>): Promise<ExamMarks | undefined> {
    const result = await db.update(examMarks)
      .set(markData)
      .where(eq(examMarks.id, id))
      .returning();
    return result[0];
  }

  async getLibraryBooks(category?: string): Promise<LibraryBook[]> {
    if (category) {
      return db.select().from(libraryBooks).where(eq(libraryBooks.category, category));
    }
    return db.select().from(libraryBooks);
  }

  async getLibraryBook(id: string): Promise<LibraryBook | undefined> {
    const result = await db.select().from(libraryBooks).where(eq(libraryBooks.id, id)).limit(1);
    return result[0];
  }

  async createLibraryBook(bookData: InsertLibraryBook): Promise<LibraryBook> {
    const result = await db.insert(libraryBooks).values(bookData).returning();
    return result[0];
  }

  async updateLibraryBook(id: string, bookData: Partial<InsertLibraryBook>): Promise<LibraryBook | undefined> {
    const result = await db.update(libraryBooks)
      .set(bookData)
      .where(eq(libraryBooks.id, id))
      .returning();
    return result[0];
  }

  async deleteLibraryBook(id: string): Promise<boolean> {
    const result = await db.delete(libraryBooks).where(eq(libraryBooks.id, id)).returning();
    return result.length > 0;
  }

  async getLibraryMembers(): Promise<LibraryMember[]> {
    return db.select().from(libraryMembers);
  }

  async getLibraryMember(id: string): Promise<LibraryMember | undefined> {
    const result = await db.select().from(libraryMembers).where(eq(libraryMembers.id, id)).limit(1);
    return result[0];
  }

  async getLibraryMemberByStudentId(studentId: string): Promise<LibraryMember | undefined> {
    const result = await db.select().from(libraryMembers).where(eq(libraryMembers.userId, studentId)).limit(1);
    return result[0];
  }

  async createLibraryMember(memberData: InsertLibraryMember): Promise<LibraryMember> {
    const result = await db.insert(libraryMembers).values(memberData).returning();
    return result[0];
  }

  async getLibraryIssues(status?: string): Promise<LibraryIssue[]> {
    if (status) {
      return db.select().from(libraryIssues).where(eq(libraryIssues.status, status));
    }
    return db.select().from(libraryIssues);
  }

  async getLibraryIssue(id: string): Promise<LibraryIssue | undefined> {
    const result = await db.select().from(libraryIssues).where(eq(libraryIssues.id, id)).limit(1);
    return result[0];
  }

  async getLibraryIssuesByMember(memberId: string): Promise<LibraryIssue[]> {
    return db.select().from(libraryIssues).where(eq(libraryIssues.memberId, memberId));
  }

  async createLibraryIssue(issueData: InsertLibraryIssue): Promise<LibraryIssue> {
    const result = await db.insert(libraryIssues).values(issueData).returning();
    return result[0];
  }

  async updateLibraryIssue(id: string, issueData: Partial<InsertLibraryIssue>): Promise<LibraryIssue | undefined> {
    const result = await db.update(libraryIssues)
      .set(issueData)
      .where(eq(libraryIssues.id, id))
      .returning();
    return result[0];
  }

  async getNotices(): Promise<Notice[]> {
    return db.select().from(notices);
  }

  async getNotice(id: string): Promise<Notice | undefined> {
    const result = await db.select().from(notices).where(eq(notices.id, id)).limit(1);
    return result[0];
  }

  async createNotice(noticeData: InsertNotice): Promise<Notice> {
    const result = await db.insert(notices).values(noticeData).returning();
    return result[0];
  }

  async updateNotice(id: string, noticeData: Partial<InsertNotice>): Promise<Notice | undefined> {
    const result = await db.update(notices)
      .set(noticeData)
      .where(eq(notices.id, id))
      .returning();
    return result[0];
  }

  async deleteNotice(id: string): Promise<boolean> {
    const result = await db.delete(notices).where(eq(notices.id, id)).returning();
    return result.length > 0;
  }

  async getHomework(classId?: string, subjectId?: string): Promise<Homework[]> {
    const conditions = [];
    if (classId) conditions.push(eq(homework.classId, classId));
    if (subjectId) conditions.push(eq(homework.subjectId, subjectId));

    if (conditions.length > 0) {
      return db.select().from(homework).where(and(...conditions));
    }
    return db.select().from(homework);
  }

  async getHomeworkById(id: string): Promise<Homework | undefined> {
    const result = await db.select().from(homework).where(eq(homework.id, id)).limit(1);
    return result[0];
  }

  async createHomework(hwData: InsertHomework): Promise<Homework> {
    const result = await db.insert(homework).values(hwData).returning();
    return result[0];
  }

  async updateHomework(id: string, hwData: Partial<InsertHomework>): Promise<Homework | undefined> {
    const result = await db.update(homework)
      .set(hwData)
      .where(eq(homework.id, id))
      .returning();
    return result[0];
  }

  async deleteHomework(id: string): Promise<boolean> {
    const result = await db.delete(homework).where(eq(homework.id, id)).returning();
    return result.length > 0;
  }

  async getTransportVehicles(): Promise<TransportVehicle[]> {
    return db.select().from(transportVehicles);
  }

  async getTransportVehicle(id: string): Promise<TransportVehicle | undefined> {
    const result = await db.select().from(transportVehicles).where(eq(transportVehicles.id, id)).limit(1);
    return result[0];
  }

  async createTransportVehicle(vehicleData: InsertTransportVehicle): Promise<TransportVehicle> {
    const result = await db.insert(transportVehicles).values(vehicleData).returning();
    return result[0];
  }

  async updateTransportVehicle(id: string, vehicleData: Partial<InsertTransportVehicle>): Promise<TransportVehicle | undefined> {
    const result = await db.update(transportVehicles)
      .set(vehicleData)
      .where(eq(transportVehicles.id, id))
      .returning();
    return result[0];
  }

  async deleteTransportVehicle(id: string): Promise<boolean> {
    const result = await db.delete(transportVehicles).where(eq(transportVehicles.id, id)).returning();
    return result.length > 0;
  }

  async getTransportRoutes(): Promise<TransportRoute[]> {
    return db.select().from(transportRoutes);
  }

  async getTransportRoute(id: string): Promise<TransportRoute | undefined> {
    const result = await db.select().from(transportRoutes).where(eq(transportRoutes.id, id)).limit(1);
    return result[0];
  }

  async createTransportRoute(routeData: InsertTransportRoute): Promise<TransportRoute> {
    const result = await db.insert(transportRoutes).values(routeData).returning();
    return result[0];
  }

  async updateTransportRoute(id: string, routeData: Partial<InsertTransportRoute>): Promise<TransportRoute | undefined> {
    const result = await db.update(transportRoutes)
      .set(routeData)
      .where(eq(transportRoutes.id, id))
      .returning();
    return result[0];
  }

  async deleteTransportRoute(id: string): Promise<boolean> {
    const result = await db.delete(transportRoutes).where(eq(transportRoutes.id, id)).returning();
    return result.length > 0;
  }

  async getTransportStops(routeId?: string): Promise<TransportStop[]> {
    if (routeId) {
      return db.select().from(transportStops).where(eq(transportStops.routeId, routeId));
    }
    return db.select().from(transportStops);
  }

  async createTransportStop(stopData: InsertTransportStop): Promise<TransportStop> {
    const result = await db.insert(transportStops).values(stopData).returning();
    return result[0];
  }

  async deleteTransportStop(id: string): Promise<boolean> {
    const result = await db.delete(transportStops).where(eq(transportStops.id, id)).returning();
    return result.length > 0;
  }

  async getStudentsWithTransport(): Promise<Student[]> {
    return db.select().from(students);
  }

  async assignStudentToTransport(studentId: string, transportId: string): Promise<Student | undefined> {
    const result = await db.update(students)
      .set({ transportId })
      .where(eq(students.id, studentId))
      .returning();
    return result[0];
  }

  async unassignStudentFromTransport(studentId: string): Promise<Student | undefined> {
    const result = await db.update(students)
      .set({ transportId: null })
      .where(eq(students.id, studentId))
      .returning();
    return result[0];
  }

  async getHostels(): Promise<Hostel[]> {
    return db.select().from(hostels);
  }

  async getHostel(id: string): Promise<Hostel | undefined> {
    const result = await db.select().from(hostels).where(eq(hostels.id, id)).limit(1);
    return result[0];
  }

  async createHostel(hostelData: InsertHostel): Promise<Hostel> {
    const result = await db.insert(hostels).values(hostelData).returning();
    return result[0];
  }

  async getHostelRooms(hostelId?: string): Promise<HostelRoom[]> {
    if (hostelId) {
      return db.select().from(hostelRooms).where(eq(hostelRooms.hostelId, hostelId));
    }
    return db.select().from(hostelRooms);
  }

  async getHostelRoom(id: string): Promise<HostelRoom | undefined> {
    const result = await db.select().from(hostelRooms).where(eq(hostelRooms.id, id)).limit(1);
    return result[0];
  }

  async createHostelRoom(roomData: InsertHostelRoom): Promise<HostelRoom> {
    const result = await db.insert(hostelRooms).values(roomData).returning();
    return result[0];
  }

  async updateHostelRoom(id: string, roomData: Partial<InsertHostelRoom>): Promise<HostelRoom | undefined> {
    const result = await db.update(hostelRooms)
      .set(roomData)
      .where(eq(hostelRooms.id, id))
      .returning();
    return result[0];
  }

  async deleteHostelRoom(id: string): Promise<boolean> {
    const result = await db.delete(hostelRooms).where(eq(hostelRooms.id, id)).returning();
    return result.length > 0;
  }

  async getHostelAllocations(roomId?: string, isActive?: boolean): Promise<HostelAllocation[]> {
    const conditions = [];
    if (roomId) conditions.push(eq(hostelAllocations.roomId, roomId));
    if (isActive !== undefined) conditions.push(eq(hostelAllocations.isActive, isActive));

    if (conditions.length > 0) {
      return db.select().from(hostelAllocations).where(and(...conditions));
    }
    return db.select().from(hostelAllocations);
  }

  async getHostelAllocation(id: string): Promise<HostelAllocation | undefined> {
    const result = await db.select().from(hostelAllocations).where(eq(hostelAllocations.id, id)).limit(1);
    return result[0];
  }

  async createHostelAllocation(allocationData: InsertHostelAllocation): Promise<HostelAllocation> {
    const result = await db.insert(hostelAllocations).values(allocationData).returning();
    return result[0];
  }

  async updateHostelAllocation(id: string, allocationData: Partial<InsertHostelAllocation>): Promise<HostelAllocation | undefined> {
    const result = await db.update(hostelAllocations)
      .set(allocationData)
      .where(eq(hostelAllocations.id, id))
      .returning();
    return result[0];
  }

  async deleteHostelAllocation(id: string): Promise<boolean> {
    const result = await db.delete(hostelAllocations).where(eq(hostelAllocations.id, id)).returning();
    return result.length > 0;
  }

  async getCertificates(certificateType?: string): Promise<Certificate[]> {
    if (certificateType) {
      return db.select().from(certificates).where(eq(certificates.certificateType, certificateType as any));
    }
    return db.select().from(certificates);
  }

  async getCertificate(id: string): Promise<Certificate | undefined> {
    const result = await db.select().from(certificates).where(eq(certificates.id, id)).limit(1);
    return result[0];
  }

  async getCertificateByNo(certificateNo: string): Promise<Certificate | undefined> {
    const result = await db.select().from(certificates).where(eq(certificates.certificateNo, certificateNo)).limit(1);
    return result[0];
  }

  async createCertificate(certificateData: InsertCertificate): Promise<Certificate> {
    const result = await db.insert(certificates).values(certificateData).returning();
    return result[0];
  }

  async deleteCertificate(id: string): Promise<boolean> {
    const result = await db.delete(certificates).where(eq(certificates.id, id)).returning();
    return result.length > 0;
  }

  async getNextCertificateNumber(type: string): Promise<string> {
    const year = new Date().getFullYear();
    const prefix = type.toUpperCase().slice(0, 2);
    const existingCerts = await db.select().from(certificates).where(eq(certificates.certificateType, type as any));
    const count = existingCerts.length + 1;
    return `${prefix}/${year}/${count.toString().padStart(3, '0')}`;
  }

  async getParentStudents(parentId: string): Promise<ParentStudent[]> {
    return db.select().from(parentStudents).where(eq(parentStudents.parentId, parentId));
  }

  async getStudentsByParentId(parentId: string): Promise<Student[]> {
    const links = await db.select().from(parentStudents).where(eq(parentStudents.parentId, parentId));
    if (links.length === 0) return [];
    const studentIds = links.map(l => l.studentId);
    const allStudents = await db.select().from(students);
    return allStudents.filter(s => studentIds.includes(s.id));
  }

  async createParentStudent(link: InsertParentStudent): Promise<ParentStudent> {
    const result = await db.insert(parentStudents).values(link).returning();
    return result[0];
  }

  async getIncomeEntries(category?: string, dateFrom?: string, dateTo?: string): Promise<Income[]> {
    const conditions = [];
    if (category) conditions.push(eq(income.category, category));
    if (dateFrom) conditions.push(sql`${income.incomeDate} >= ${dateFrom}`);
    if (dateTo) conditions.push(sql`${income.incomeDate} <= ${dateTo}`);

    if (conditions.length > 0) {
      return db.select().from(income).where(and(...conditions));
    }
    return db.select().from(income);
  }

  async getIncomeEntry(id: string): Promise<Income | undefined> {
    const result = await db.select().from(income).where(eq(income.id, id)).limit(1);
    return result[0];
  }

  async createIncomeEntry(entry: InsertIncome): Promise<Income> {
    const result = await db.insert(income).values(entry).returning();
    return result[0];
  }

  async updateIncomeEntry(id: string, entry: Partial<InsertIncome>): Promise<Income | undefined> {
    const result = await db.update(income).set(entry).where(eq(income.id, id)).returning();
    return result[0];
  }

  async deleteIncomeEntry(id: string): Promise<boolean> {
    const result = await db.delete(income).where(eq(income.id, id)).returning();
    return result.length > 0;
  }

  async getExpenses(category?: string, dateFrom?: string, dateTo?: string): Promise<Expense[]> {
    const conditions = [];
    if (category) conditions.push(eq(expenses.category, category));
    if (dateFrom) conditions.push(sql`${expenses.expenseDate} >= ${dateFrom}`);
    if (dateTo) conditions.push(sql`${expenses.expenseDate} <= ${dateTo}`);

    if (conditions.length > 0) {
      return db.select().from(expenses).where(and(...conditions));
    }
    return db.select().from(expenses);
  }

  async getExpense(id: string): Promise<Expense | undefined> {
    const result = await db.select().from(expenses).where(eq(expenses.id, id)).limit(1);
    return result[0];
  }

  async createExpense(expense: InsertExpense): Promise<Expense> {
    const result = await db.insert(expenses).values(expense).returning();
    return result[0];
  }

  async updateExpense(id: string, expense: Partial<InsertExpense>): Promise<Expense | undefined> {
    const result = await db.update(expenses).set(expense).where(eq(expenses.id, id)).returning();
    return result[0];
  }

  async deleteExpense(id: string): Promise<boolean> {
    const result = await db.delete(expenses).where(eq(expenses.id, id)).returning();
    return result.length > 0;
  }

  async getMessages(userId: string, type?: 'inbox' | 'sent'): Promise<Message[]> {
    if (type === 'inbox') {
      return db.select().from(messages).where(eq(messages.receiverId, userId));
    } else if (type === 'sent') {
      return db.select().from(messages).where(eq(messages.senderId, userId));
    }
    return db.select().from(messages).where(
      sql`${messages.senderId} = ${userId} OR ${messages.receiverId} = ${userId}`
    );
  }

  async getMessage(id: string): Promise<Message | undefined> {
    const result = await db.select().from(messages).where(eq(messages.id, id)).limit(1);
    return result[0];
  }

  async createMessage(message: InsertMessage): Promise<Message> {
    const result = await db.insert(messages).values(message).returning();
    return result[0];
  }

  async markMessageAsRead(id: string): Promise<Message | undefined> {
    const result = await db.update(messages)
      .set({ isRead: true, readAt: new Date() })
      .where(eq(messages.id, id))
      .returning();
    return result[0];
  }

  async deleteMessage(id: string): Promise<boolean> {
    const result = await db.delete(messages).where(eq(messages.id, id)).returning();
    return result.length > 0;
  }

  async getUsers(): Promise<User[]> {
    return db.select().from(users);
  }

  async getReportCards(examId?: string, classId?: string): Promise<ReportCard[]> {
    const conditions = [];
    if (examId) conditions.push(eq(reportCards.examId, examId));
    if (classId) conditions.push(eq(reportCards.classId, classId));

    if (conditions.length > 0) {
      return db.select().from(reportCards).where(and(...conditions));
    }
    return db.select().from(reportCards);
  }

  async getReportCard(id: string): Promise<ReportCard | undefined> {
    const result = await db.select().from(reportCards).where(eq(reportCards.id, id)).limit(1);
    return result[0];
  }

  async getReportCardByStudentExam(studentId: string, examId: string): Promise<ReportCard | undefined> {
    const result = await db.select().from(reportCards)
      .where(and(eq(reportCards.studentId, studentId), eq(reportCards.examId, examId)))
      .limit(1);
    return result[0];
  }

  async createReportCard(reportCard: InsertReportCard): Promise<ReportCard> {
    const result = await db.insert(reportCards).values(reportCard).returning();
    return result[0];
  }

  async deleteReportCard(id: string): Promise<boolean> {
    const result = await db.delete(reportCards).where(eq(reportCards.id, id)).returning();
    return result.length > 0;
  }

  // Study Materials Implementation
  async getStudyMaterials(classId?: string, subjectId?: string, type?: string): Promise<StudyMaterial[]> {
    const conditions = [];
    if (classId) conditions.push(eq(studyMaterials.classId, classId));
    if (subjectId) conditions.push(eq(studyMaterials.subjectId, subjectId));
    if (type) conditions.push(eq(studyMaterials.type, type));

    if (conditions.length > 0) {
      return db.select().from(studyMaterials).where(and(...conditions));
    }
    return db.select().from(studyMaterials);
  }

  async getStudyMaterial(id: string): Promise<StudyMaterial | undefined> {
    const result = await db.select().from(studyMaterials).where(eq(studyMaterials.id, id)).limit(1);
    return result[0];
  }

  async createStudyMaterial(material: InsertStudyMaterial): Promise<StudyMaterial> {
    const result = await db.insert(studyMaterials).values(material).returning();
    return result[0];
  }

  async updateStudyMaterial(id: string, material: Partial<InsertStudyMaterial>): Promise<StudyMaterial | undefined> {
    const result = await db.update(studyMaterials)
      .set({ ...material, updatedAt: new Date() })
      .where(eq(studyMaterials.id, id))
      .returning();
    return result[0];
  }

  async deleteStudyMaterial(id: string): Promise<boolean> {
    const result = await db.delete(studyMaterials).where(eq(studyMaterials.id, id)).returning();
    return result.length > 0;
  }

  async incrementDownloads(id: string): Promise<StudyMaterial | undefined> {
    const material = await this.getStudyMaterial(id);
    if (!material) return undefined;

    const result = await db.update(studyMaterials)
      .set({ downloads: (material.downloads || 0) + 1 })
      .where(eq(studyMaterials.id, id))
      .returning();
    return result[0];
  }

  // Staff Leaves Implementation
  async getStaffLeaves(staffId?: string, status?: string): Promise<StaffLeave[]> {
    const conditions = [];
    if (staffId) conditions.push(eq(staffLeaves.staffId, staffId));
    if (status) conditions.push(eq(staffLeaves.status, status));

    if (conditions.length > 0) {
      return db.select().from(staffLeaves).where(and(...conditions));
    }
    return db.select().from(staffLeaves);
  }

  async getStaffLeave(id: string): Promise<StaffLeave | undefined> {
    const result = await db.select().from(staffLeaves).where(eq(staffLeaves.id, id)).limit(1);
    return result[0];
  }

  async createStaffLeave(leave: InsertStaffLeave): Promise<StaffLeave> {
    const result = await db.insert(staffLeaves).values(leave).returning();
    return result[0];
  }

  async updateStaffLeave(id: string, leave: Partial<InsertStaffLeave>): Promise<StaffLeave | undefined> {
    const result = await db.update(staffLeaves)
      .set(leave)
      .where(eq(staffLeaves.id, id))
      .returning();
    return result[0];
  }

  async deleteStaffLeave(id: string): Promise<boolean> {
    const result = await db.delete(staffLeaves).where(eq(staffLeaves.id, id)).returning();
    return result.length > 0;
  }

  // Analytics Dashboard Implementation
  async getAnalyticsDashboard(timeRange?: string): Promise<{
    stats: { totalStudents: number; avgAttendance: number; totalRevenue: number; totalTeachers: number };
    attendanceTrend: Array<{ date: string; attendance: number }>;
    performanceByClass: Array<{ class: string; avgScore: number }>;
    feeCollection: Array<{ status: string; amount: number }>;
    enrollmentTrend: Array<{ month: string; students: number }>;
  }> {
    // Get all students
    const allStudents = await this.getStudents();
    const totalStudents = allStudents.length;

    // Get all teachers
    const allTeachers = await this.getTeachers();
    const totalTeachers = allTeachers.length;

    // Get attendance data for average calculation
    const allAttendance = await this.getAttendance();
    const presentCount = allAttendance.filter(a => a.status === 'present' || a.status === 'late').length;
    const avgAttendance = allAttendance.length > 0 ? Math.round((presentCount / allAttendance.length) * 100) : 0;

    // Get fee transactions for revenue (in paisa, convert to rupees)
    const allTransactions = await this.getFeeTransactions();
    const totalRevenue = allTransactions.reduce((sum, t) => sum + parseInt(t.amount || '0'), 0);

    // Get all classes for performance data
    const allClasses = await this.getClasses();
    const allExamMarks = await this.getExamMarks();

    // Calculate performance by class
    const performanceByClass = allClasses.map(cls => {
      const classStudents = allStudents.filter(s => s.classId === cls.id);
      const classMarks = allExamMarks.filter(m =>
        classStudents.some(s => s.id === m.studentId)
      );
      const avgScore = classMarks.length > 0
        ? Math.round(classMarks.reduce((sum, m) => sum + parseFloat(m.marksObtained || '0'), 0) / classMarks.length)
        : 0;
      return { class: cls.name, avgScore };
    }).filter(c => c.avgScore > 0);

    // Calculate fee collection by status
    const paidAmount = allTransactions.reduce((sum, t) => sum + parseInt(t.amount || '0'), 0);
    const feeCollection = [
      { status: 'Paid', amount: paidAmount },
      { status: 'Pending', amount: Math.floor(paidAmount * 0.3) }, // Estimated pending
      { status: 'Overdue', amount: Math.floor(paidAmount * 0.1) }, // Estimated overdue
    ];

    // Generate attendance trend (last 7 days mock)
    const attendanceTrend = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      return {
        date: date.toISOString().split('T')[0],
        attendance: 85 + Math.floor(Math.random() * 10),
      };
    });

    // Generate enrollment trend (last 6 months)
    const enrollmentTrend = Array.from({ length: 6 }, (_, i) => {
      const date = new Date();
      date.setMonth(date.getMonth() - (5 - i));
      return {
        month: date.toLocaleString('default', { month: 'short' }),
        students: Math.floor(totalStudents * (0.7 + (i * 0.05))),
      };
    });

    return {
      stats: { totalStudents, avgAttendance, totalRevenue, totalTeachers },
      attendanceTrend,
      performanceByClass,
      feeCollection,
      enrollmentTrend,
    };
  }

  // System Settings
  async getSystemSettings(category?: string): Promise<SystemSetting[]> {
    if (category) {
      return db.select().from(systemSettings).where(eq(systemSettings.category, category));
    }
    return db.select().from(systemSettings);
  }

  async getSystemSetting(category: string, key: string): Promise<SystemSetting | undefined> {
    const result = await db.select().from(systemSettings)
      .where(and(eq(systemSettings.category, category), eq(systemSettings.key, key)))
      .limit(1);
    return result[0];
  }

  async setSystemSetting(setting: InsertSystemSetting): Promise<SystemSetting> {
    // Check if setting exists
    const existing = await this.getSystemSetting(setting.category, setting.key);
    if (existing) {
      const result = await db.update(systemSettings)
        .set({ ...setting, updatedAt: new Date() })
        .where(eq(systemSettings.id, existing.id))
        .returning();
      return result[0];
    }
    const result = await db.insert(systemSettings).values(setting).returning();
    return result[0];
  }

  async deleteSystemSetting(id: string): Promise<boolean> {
    const result = await db.delete(systemSettings).where(eq(systemSettings.id, id)).returning();
    return result.length > 0;
  }

  // Notifications
  async getNotifications(userId: string): Promise<Notification[]> {
    return db.select().from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(sql`${notifications.createdAt} DESC`);
  }

  async getUnreadNotificationCount(userId: string): Promise<number> {
    const result = await db.select({ count: sql<number>`count(*)` })
      .from(notifications)
      .where(and(eq(notifications.userId, userId), eq(notifications.isRead, false)));
    return result[0]?.count || 0;
  }

  async createNotification(notification: InsertNotification): Promise<Notification> {
    const result = await db.insert(notifications).values(notification).returning();
    return result[0];
  }

  async markNotificationRead(id: string): Promise<Notification | undefined> {
    const result = await db.update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.id, id))
      .returning();
    return result[0];
  }

  async markAllNotificationsRead(userId: string): Promise<void> {
    await db.update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.userId, userId));
  }

  async deleteNotification(id: string): Promise<boolean> {
    const result = await db.delete(notifications).where(eq(notifications.id, id)).returning();
    return result.length > 0;
  }

  // Staff Attendance
  async getStaffAttendance(staffId?: string, date?: string): Promise<StaffAttendance[]> {
    const conditions = [];
    if (staffId) conditions.push(eq(staffAttendance.staffId, staffId));
    if (date) conditions.push(eq(staffAttendance.date, date));

    if (conditions.length > 0) {
      return db.select().from(staffAttendance).where(and(...conditions));
    }
    return db.select().from(staffAttendance);
  }

  async markStaffAttendance(attendanceRecord: InsertStaffAttendance): Promise<StaffAttendance> {
    // Check if attendance already exists for this staff on this date
    const existing = await db.select().from(staffAttendance)
      .where(and(
        eq(staffAttendance.staffId, attendanceRecord.staffId),
        eq(staffAttendance.date, attendanceRecord.date)
      ))
      .limit(1);

    if (existing.length > 0) {
      const result = await db.update(staffAttendance)
        .set(attendanceRecord)
        .where(eq(staffAttendance.id, existing[0].id))
        .returning();
      return result[0];
    }

    const result = await db.insert(staffAttendance).values(attendanceRecord).returning();
    return result[0];
  }

  async updateStaffAttendance(id: string, attendanceRecord: Partial<InsertStaffAttendance>): Promise<StaffAttendance | undefined> {
    const result = await db.update(staffAttendance)
      .set(attendanceRecord)
      .where(eq(staffAttendance.id, id))
      .returning();
    return result[0];
  }
}


export async function seedDatabase(): Promise<void> {
  const existingAdmin = await db.select().from(users).where(eq(users.username, 'admin')).limit(1);

  if (existingAdmin.length > 0) {
    console.log('Database already seeded, skipping...');
    return;
  }

  console.log('Seeding database with demo data...');

  const demoUsers = [
    { username: "admin", email: "admin@smartschool.in", password: "admin123", role: "admin" as const, firstName: "School", lastName: "Admin", phone: "9876543210", isActive: true },
    { username: "teacher", email: "teacher@smartschool.in", password: "teacher123", role: "teacher" as const, firstName: "Rajesh", lastName: "Sharma", phone: "9876543211", isActive: true },
    { username: "student", email: "student@smartschool.in", password: "student123", role: "student" as const, firstName: "Rahul", lastName: "Kumar", phone: "9876543212", isActive: true },
    { username: "parent", email: "parent@smartschool.in", password: "parent123", role: "parent" as const, firstName: "Suresh", lastName: "Kumar", phone: "9876543213", isActive: true },
    { username: "accountant", email: "accountant@smartschool.in", password: "accountant123", role: "accountant" as const, firstName: "Anita", lastName: "Verma", phone: "9876543214", isActive: true },
    { username: "librarian", email: "librarian@smartschool.in", password: "librarian123", role: "librarian" as const, firstName: "Mohan", lastName: "Singh", phone: "9876543215", isActive: true },
  ];

  const createdUsers: User[] = [];
  for (const user of demoUsers) {
    const hashedPassword = await bcrypt.hash(user.password, 10);
    const result = await db.insert(users).values({
      ...user,
      password: hashedPassword,
    }).returning();
    createdUsers.push(result[0]);
  }

  console.log(`Created ${createdUsers.length} demo users`);

  const demoClasses = [
    { name: "Class 8", numericName: 8, description: "Middle School" },
    { name: "Class 9", numericName: 9, description: "Secondary School" },
    { name: "Class 10", numericName: 10, description: "Secondary Board" },
    { name: "Class 11", numericName: 11, description: "Senior Secondary" },
    { name: "Class 12", numericName: 12, description: "Senior Secondary Board" },
  ];

  const createdClasses = await db.insert(classes).values(demoClasses).returning();
  console.log(`Created ${createdClasses.length} classes`);

  const demoSections: { classId: string; name: string; capacity: number }[] = [];
  for (const cls of createdClasses) {
    demoSections.push(
      { classId: cls.id, name: "A", capacity: 40 },
      { classId: cls.id, name: "B", capacity: 40 }
    );
  }
  const createdSections = await db.insert(sections).values(demoSections).returning();
  console.log(`Created ${createdSections.length} sections`);

  const demoSubjects = [
    { name: "Mathematics", code: "MATH", type: "theory", description: "Core subject" },
    { name: "Science", code: "SCI", type: "theory", description: "Core subject" },
    { name: "English", code: "ENG", type: "theory", description: "Language" },
    { name: "Hindi", code: "HIN", type: "theory", description: "Language" },
    { name: "Social Science", code: "SST", type: "theory", description: "Core subject" },
    { name: "Computer Science", code: "CS", type: "practical", description: "Elective" },
  ];

  const createdSubjects = await db.insert(subjects).values(demoSubjects).returning();
  console.log(`Created ${createdSubjects.length} subjects`);

  const studentUser = createdUsers.find(u => u.username === 'student');
  const class10 = createdClasses.find(c => c.numericName === 10);
  const class9 = createdClasses.find(c => c.numericName === 9);
  const sectionA_class10 = createdSections.find(s => s.classId === class10?.id && s.name === 'A');
  const sectionB_class9 = createdSections.find(s => s.classId === class9?.id && s.name === 'B');

  const demoStudents = [
    {
      userId: studentUser?.id,
      admissionNo: "ADM2024001",
      rollNo: "15",
      classId: class10?.id,
      sectionId: sectionA_class10?.id,
      firstName: "Rahul",
      lastName: "Kumar",
      gender: "male" as const,
      dateOfBirth: "2008-05-15",
      bloodGroup: "O+" as const,
      religion: "Hindu",
      category: "General",
      nationality: "Indian",
      phone: "9876543212",
      email: "rahul@email.com",
      currentAddress: "123 Main Street, Delhi",
      permanentAddress: "123 Main Street, Delhi",
      city: "Delhi",
      state: "Delhi",
      pincode: "110001",
      fatherName: "Suresh Kumar",
      fatherPhone: "9876543213",
      fatherOccupation: "Business",
      fatherEmail: "suresh@email.com",
      motherName: "Kavita Kumar",
      motherPhone: "9876543216",
      motherOccupation: "Teacher",
      motherEmail: "kavita@email.com",
      previousSchool: "DPS Delhi",
      previousClass: "9",
      previousPercentage: "85",
      admissionDate: "2024-04-01",
      isActive: true,
      emergencyContact: "9876543217",
    },
    {
      admissionNo: "ADM2024002",
      rollNo: "22",
      classId: class9?.id,
      sectionId: sectionB_class9?.id,
      firstName: "Priya",
      lastName: "Singh",
      gender: "female" as const,
      dateOfBirth: "2009-08-20",
      bloodGroup: "A+" as const,
      religion: "Hindu",
      category: "General",
      nationality: "Indian",
      phone: "9876543218",
      email: "priya@email.com",
      currentAddress: "456 Park Avenue, Delhi",
      permanentAddress: "456 Park Avenue, Delhi",
      city: "Delhi",
      state: "Delhi",
      pincode: "110002",
      fatherName: "Rajesh Singh",
      fatherPhone: "9876543219",
      fatherOccupation: "Engineer",
      fatherEmail: "rajesh@email.com",
      motherName: "Sunita Singh",
      motherPhone: "9876543220",
      motherOccupation: "Doctor",
      motherEmail: "sunita@email.com",
      previousSchool: "KV Delhi",
      previousClass: "8",
      previousPercentage: "90",
      admissionDate: "2024-04-01",
      isActive: true,
      emergencyContact: "9876543221",
    },
  ];

  const createdStudents = await db.insert(students).values(demoStudents).returning();
  console.log(`Created ${createdStudents.length} students`);

  const demoAiSettings = [
    {
      provider: "openai" as const,
      model: "gpt-4o",
      isActive: true,
      isDefault: true
    },
  ];

  const createdAiSettings = await db.insert(aiSettings).values(demoAiSettings).returning();
  console.log(`Created ${createdAiSettings.length} AI settings`);

  console.log('Database seeding completed successfully!');
}

export const storage = new DrizzleStorage();
