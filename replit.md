# Smart School Management System

## Overview
A comprehensive AI-powered school management system built for Indian schools, supporting CBSE, ICSE, and State Board curricula. The system includes 12 AI-powered features, multiple Indian payment gateway integrations, and automated certificate/receipt generation with school letterhead.

## Recent Changes
- **2026-01-09**: Completed all 12 major modules with full backend connectivity:
  - Classes & Sections management with full CRUD
  - Subjects with class-subject mapping and teacher allocation
  - Timetable with weekly grid builder and conflict detection
  - Exams with marks entry and report cards
  - Fees with structure, allotments, collection, and receipt generation
  - Certificates (TC, Bonafide, Character, Study) with PDF generation
  - Communication (Notices, Homework)
  - Library with books, issue/return, fine calculation (₹2/day)
  - Transport with routes, vehicles, student assignments
  - Hostel with rooms, allocations, occupancy tracking
  - Attendance with marking, reports, and defaulter tracking
  - AI Chat integrated with Z.AI (glm-4.7) and Gemini APIs

## Tech Stack
- **Frontend**: React 18, TypeScript, TailwindCSS, Shadcn/UI, TanStack Query v5
- **Backend**: Express.js, Node.js, TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Styling**: Material Design 3 principles, Roboto font family, dark/light mode
- **AI Integration**: Z.AI (glm-4.7), Gemini, OpenAI (multi-provider support)

## Project Structure
```
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   │   ├── dashboards/ # Role-specific dashboards
│   │   │   └── ui/         # Shadcn components
│   │   ├── contexts/       # Auth & Theme contexts
│   │   ├── pages/          # Route pages (all modules)
│   │   └── lib/            # Utilities, queryClient
├── server/                 # Express backend
│   ├── routes.ts          # API endpoints (100+ routes)
│   ├── storage.ts         # DrizzleStorage data layer
│   ├── db.ts              # Database connection
│   └── index.ts           # Server entry
└── shared/                # Shared types
    └── schema.ts          # Drizzle schema (40+ tables)
```

## Completed Modules

### 1. Classes & Sections
- Full CRUD for classes and sections
- Teacher-in-charge assignment
- Capacity management

### 2. Subjects
- Subject catalog with types (Theory/Practical/Lab)
- Class-subject mapping
- Teacher allocation per class-subject

### 3. Timetable
- Weekly grid view (Mon-Sat, 8 periods)
- Conflict detection for teacher assignments
- Color-coded by subject type

### 4. Exams & Marks
- Exam creation (Unit Test, Mid-Term, Quarterly, Half-Yearly, Annual)
- Bulk marks entry with absent marking
- Percentage calculation

### 5. Fees Management
- Fee structure by class
- Discounts (sibling, merit, need-based)
- Payment collection (Cash, UPI, Card, NetBanking)
- Receipt generation with school letterhead
- Indian currency formatting (₹ lakh/crore)

### 6. Attendance
- Daily/session-based marking
- Bulk actions (Mark All Present/Absent)
- Attendance reports with defaulters list
- Calendar view for student history

### 7. Library
- Book catalog with categories
- Issue/Return tracking
- Fine calculation (₹2/day overdue)
- Borrowing history

### 8. Transport
- Route management with stops
- Vehicle fleet management
- Student route assignments
- Driver information tracking

### 9. Hostel
- Room management (Single/Double/Dormitory)
- Student allocation
- Occupancy tracking
- Check-in/Check-out dates

### 10. Communication
- Notices with role targeting
- Homework assignments
- Due date tracking

### 11. Certificates
- Transfer Certificate (TC)
- Bonafide Certificate
- Character Certificate
- Study Certificate
- PDF generation via browser print

### 12. AI Chat
- Integrated with Z.AI (glm-4.7 model)
- School context awareness
- Role-based responses

## User Preferences
- **Design**: Clean, professional Material Design 3 with Roboto fonts
- **Currency**: Indian Rupee (₹) with lakhs/crores notation
- **Date Format**: DD/MM/YYYY (Indian standard)
- **Language Support**: English primary

## Demo Credentials
| Role       | Username   | Password      |
|------------|------------|---------------|
| Admin      | admin      | admin123      |
| Teacher    | teacher    | teacher123    |
| Student    | student    | student123    |
| Parent     | parent     | parent123     |
| Accountant | accountant | accountant123 |
| Librarian  | librarian  | librarian123  |

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user

### Students
- `GET /api/students` - List all students
- `GET /api/students/:id` - Get student by ID
- `POST /api/students` - Create new student
- `PUT /api/students/:id` - Update student
- `DELETE /api/students/:id` - Delete student

### Classes & Sections
- `GET /api/classes` - List classes
- `POST /api/classes` - Create class
- `PUT /api/classes/:id` - Update class
- `DELETE /api/classes/:id` - Delete class
- `GET /api/sections` - Get sections (filter by classId)
- `POST /api/sections` - Create section
- `PUT /api/sections/:id` - Update section
- `DELETE /api/sections/:id` - Delete section

### Subjects
- `GET /api/subjects` - List subjects
- `POST /api/subjects` - Create subject
- `PUT /api/subjects/:id` - Update subject
- `DELETE /api/subjects/:id` - Delete subject
- `GET /api/class-subjects` - Get class-subject mappings
- `POST /api/class-subjects` - Assign subject to class

### Timetable
- `GET /api/timetable` - Get timetable (filter by classId, sectionId)
- `POST /api/timetable` - Create slot
- `PUT /api/timetable/:id` - Update slot
- `DELETE /api/timetable/:id` - Delete slot
- `GET /api/timetable/teacher/:teacherId` - Get teacher schedule

### Exams & Marks
- `GET /api/exams` - List exams
- `POST /api/exams` - Create exam
- `PUT /api/exams/:id` - Update exam
- `DELETE /api/exams/:id` - Delete exam
- `GET /api/exam-marks` - Get marks (filter by examId, subjectId)
- `POST /api/exam-marks` - Batch create marks
- `PUT /api/exam-marks/:id` - Update marks

### Attendance
- `GET /api/attendance` - Get attendance (filter by date, classId, sectionId)
- `POST /api/attendance` - Batch mark attendance
- `PUT /api/attendance/:id` - Update attendance
- `GET /api/attendance/summary` - Attendance statistics
- `GET /api/attendance/student/:studentId` - Student history

### Fees
- `GET /api/fees` - Get fee allotments
- `POST /api/fees/collect` - Process payment
- `GET /api/fees/transactions` - Get transactions
- `GET /api/fees/receipt/:transactionId` - Get receipt data

### Library
- `GET /api/library/books` - List books
- `POST /api/library/books` - Add book
- `PUT /api/library/books/:id` - Update book
- `DELETE /api/library/books/:id` - Delete book
- `GET /api/library/issued` - Get issued books
- `POST /api/library/issue` - Issue book
- `POST /api/library/return/:id` - Return book

### Transport
- `GET /api/transport/routes` - List routes
- `POST /api/transport/routes` - Create route
- `GET /api/transport/vehicles` - List vehicles
- `POST /api/transport/vehicles` - Add vehicle
- `POST /api/transport/assign` - Assign student to route

### Hostel
- `GET /api/hostel/rooms` - List rooms
- `POST /api/hostel/rooms` - Create room
- `PUT /api/hostel/rooms/:id` - Update room
- `GET /api/hostel/allocations` - Get allocations
- `POST /api/hostel/allocate` - Allocate student

### Communication
- `GET /api/notices` - List notices
- `POST /api/notices` - Create notice
- `PUT /api/notices/:id` - Update notice
- `DELETE /api/notices/:id` - Delete notice
- `GET /api/homework` - List homework
- `POST /api/homework` - Create homework

### Certificates
- `GET /api/certificates` - List certificates
- `POST /api/certificates/generate` - Generate certificate
- `DELETE /api/certificates/:id` - Delete certificate

### AI & Dashboard
- `POST /api/ai/chat` - AI chat endpoint
- `GET /api/dashboard/admin` - Admin dashboard stats
- `GET /api/teachers` - List all teachers

## Development Notes
- Frontend runs on port 5000
- PostgreSQL database with Drizzle ORM (DATABASE_URL environment variable)
- Session-based authentication with express-session
- Database auto-seeds on first startup with demo data
- All financial amounts stored in paisa, displayed as rupees
- Z.AI API Key stored in REPLIT secrets as ZAI_API_KEY
- Gemini API Key stored as GEMINI_API_KEY
