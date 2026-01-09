# Smart School Management System

## Overview
A comprehensive AI-powered school management system built for Indian schools, supporting CBSE, ICSE, and State Board curricula. The system includes 12 AI-powered features, multiple Indian payment gateway integrations, and automated certificate/receipt generation.

## Recent Changes
- **2024-03-01**: Initial project setup with complete schema (40+ tables), authentication system, and role-based dashboards
- Added 6 user roles: Admin, Teacher, Student, Parent, Accountant, Librarian
- Implemented role-specific navigation and dashboards
- Created key modules: Students, Fees, Attendance, Certificates, AI Settings
- Set up multi-provider AI configuration (OpenAI, Anthropic, Gemini, Groq, Together AI, Custom)

## Tech Stack
- **Frontend**: React, TypeScript, TailwindCSS, Shadcn/UI, TanStack Query
- **Backend**: Express.js, Node.js
- **Database**: PostgreSQL with Drizzle ORM
- **Styling**: Material Design 3 principles, Roboto font family, dark/light mode
- **AI Integration**: Multi-provider support (OpenAI, Anthropic, Google, etc.)

## Project Structure
```
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   │   ├── dashboards/ # Role-specific dashboards
│   │   │   └── ui/         # Shadcn components
│   │   ├── contexts/       # Auth & Theme contexts
│   │   ├── pages/          # Route pages
│   │   └── lib/            # Utilities
├── server/                 # Express backend
│   ├── routes.ts          # API endpoints
│   ├── storage.ts         # Data layer (MemStorage)
│   └── index.ts           # Server entry
└── shared/                # Shared types
    └── schema.ts          # Database schema & types
```

## Key Features
1. **Role-Based Access Control**: 6 distinct user roles with tailored experiences
2. **Academic Management**: Students, Classes, Sections, Subjects, Timetable
3. **Examination System**: Exams, Marks Entry, Report Cards, Grades
4. **Fee Management**: Indian payment gateways (Razorpay, PhonePe, Paytm, Stripe)
5. **Attendance System**: Daily attendance with status tracking
6. **Library Management**: Books, Members, Issue/Return
7. **Transport & Hostel**: Vehicle routes, room allocations
8. **Communication**: Notices, Messages, Homework assignments
9. **Certificate Generation**: Transfer, Bonafide, Character, Marksheet, ID Cards
10. **AI Features**: 12 AI-powered capabilities including chatbot, homework grading, report generation

## User Preferences
- **Design**: Clean, professional Material Design 3 with Roboto fonts
- **Currency**: Indian Rupee (₹) with lakhs/crores notation
- **Date Format**: DD/MM/YYYY (Indian standard)
- **Language Support**: English primary, Devanagari support for Hindi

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
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user
- `GET /api/students` - List students
- `GET /api/classes` - List classes
- `GET /api/subjects` - List subjects
- `GET /api/ai/settings` - AI provider settings
- `POST /api/ai/chat` - AI chat endpoint
- `GET /api/dashboard/admin` - Admin dashboard stats

## Development Notes
- Frontend runs on port 5000
- Uses in-memory storage (MemStorage) for development
- Session-based authentication with express-session
- All financial amounts in paisa, displayed as rupees with proper formatting
