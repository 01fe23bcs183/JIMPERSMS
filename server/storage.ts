import { 
  type User, type InsertUser,
  type Student, type InsertStudent,
  type Class, type InsertClass,
  type Subject, type InsertSubject,
  type Attendance, type InsertAttendance,
  type FeeTransaction, type InsertFeeTransaction,
  type FeeAllotment,
  type Section, type InsertSection,
  type AiSettings, type InsertAiSettings,
  type Notice, type InsertNotice,
  type ClassSubject, type InsertClassSubject,
  type Timetable, type InsertTimetable,
  users, students, classes, subjects, sections, attendance, feeTransactions, feeAllotments, aiSettings, notices, classSubjects, timetables
} from "@shared/schema";
import { db } from "./db";
import { eq, and } from "drizzle-orm";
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
  
  getAttendance(studentId?: string, classId?: string, date?: string): Promise<Attendance[]>;
  getAttendanceById(id: string): Promise<Attendance | undefined>;
  createAttendance(record: InsertAttendance): Promise<Attendance>;
  createAttendanceBatch(records: InsertAttendance[]): Promise<Attendance[]>;
  updateAttendance(id: string, record: Partial<InsertAttendance>): Promise<Attendance | undefined>;
  
  getFeeAllotments(studentId?: string, classId?: string): Promise<FeeAllotment[]>;
  getFeeTransactions(studentId?: string): Promise<FeeTransaction[]>;
  createFeeTransaction(transaction: InsertFeeTransaction): Promise<FeeTransaction>;
  
  getTimetable(classId?: string, sectionId?: string): Promise<Timetable[]>;
  getTimetableByTeacher(teacherId: string): Promise<Timetable[]>;
  getTimetableSlot(id: string): Promise<Timetable | undefined>;
  createTimetableSlot(slot: InsertTimetable): Promise<Timetable>;
  updateTimetableSlot(id: string, slot: Partial<InsertTimetable>): Promise<Timetable | undefined>;
  deleteTimetableSlot(id: string): Promise<boolean>;
  getTeachers(): Promise<User[]>;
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

  async getAttendance(studentId?: string, classId?: string, date?: string): Promise<Attendance[]> {
    const conditions = [];
    if (studentId) conditions.push(eq(attendance.studentId, studentId));
    if (classId) conditions.push(eq(attendance.classId, classId));
    if (date) conditions.push(eq(attendance.date, date));
    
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

  async getFeeAllotments(studentId?: string, classId?: string): Promise<FeeAllotment[]> {
    if (studentId) {
      return db.select().from(feeAllotments).where(eq(feeAllotments.studentId, studentId));
    }
    return db.select().from(feeAllotments);
  }

  async getFeeTransactions(studentId?: string): Promise<FeeTransaction[]> {
    if (studentId) {
      return db.select().from(feeTransactions).where(eq(feeTransactions.studentId, studentId));
    }
    return db.select().from(feeTransactions);
  }

  async createFeeTransaction(transaction: InsertFeeTransaction): Promise<FeeTransaction> {
    const result = await db.insert(feeTransactions).values(transaction).returning();
    return result[0];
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
