# Smart School Management System - Design Guidelines

## Design Approach
**Selected System:** Material Design 3 (Material-UI)
- **Rationale:** Information-dense application requiring consistent, proven patterns for forms, tables, dashboards, and data visualization. Material Design provides excellent component coverage for educational/administrative software with strong accessibility foundations.
- **Key Principles:** Clarity over decoration, data hierarchy, role-appropriate information architecture, mobile-first responsive design

## Typography System

**Font Family:** Roboto (Material-UI default)
- **Display Text:** Roboto Medium (500) - Dashboard headers, section titles
- **Headings:** Roboto Medium (500) for H1-H3, Regular (400) for H4-H6
- **Body Text:** Roboto Regular (400) - Forms, descriptions, content
- **Data/Numbers:** Roboto Mono - Fee amounts, student IDs, transaction numbers, statistics
- **Emphasis:** Roboto Medium (500) for key metrics, status labels

**Scale:**
- H1: 2.5rem (40px) - Page titles, dashboard welcome
- H2: 2rem (32px) - Module section headers
- H3: 1.5rem (24px) - Card headers, subsection titles
- H4: 1.25rem (20px) - Form section labels
- H5: 1.125rem (18px) - Table headers
- Body: 1rem (16px) - Standard text, form inputs
- Small: 0.875rem (14px) - Helper text, captions, metadata

## Layout System

**Spacing Primitives:** Use Tailwind units of 2, 4, 6, 8, 12, 16, 20, 24
- Component padding: p-4 to p-6
- Card spacing: p-6 (internal), gap-6 (between cards)
- Section margins: my-8 to my-12
- Form field spacing: mb-4, gap-4
- Dashboard widgets: gap-6 (grid), p-6 (card padding)

**Grid Structure:**
- Dashboard: 12-column grid (lg:grid-cols-3 for metric cards, lg:grid-cols-2 for main content/sidebar)
- Tables: Full-width with horizontal scroll on mobile
- Forms: lg:grid-cols-2 for two-column layouts, single column on mobile
- Sidebar Navigation: Fixed 240px width (desktop), collapsible drawer (mobile)

## Component Library

### Navigation
**Sidebar (Role-Based):**
- Fixed left navigation (desktop), drawer (mobile)
- Hierarchical menu structure: Module groups → Individual pages
- Active state highlighting, expandable submenus
- Role badge display at top, quick profile access

**Top App Bar:**
- School logo/name (left), breadcrumb navigation (center), notifications + profile menu (right)
- Persistent across all pages, elevation shadow for depth
- Mobile: Hamburger menu, reduced elements

### Dashboards
**Role-Specific Layouts:**
- **Admin Dashboard:** 4-metric card row (students, staff, revenue, attendance %), charts below (lg:grid-cols-2), quick action cards
- **Teacher Dashboard:** Class overview cards, today's schedule, attendance shortcuts, recent homework
- **Student Dashboard:** Profile summary, attendance %, upcoming exams, fee status, recent grades
- **Parent Dashboard:** Multi-child selector, combined attendance, fee status across children
- **Accountant Dashboard:** Financial metrics (collections, expenses, pending), transaction charts
- **Librarian Dashboard:** Books issued/available, overdue items, recent transactions

**Metric Cards:**
- Icon (left), label + value (center), trend indicator (optional, right)
- Consistent height, subtle elevation, hover state for interactive cards

### Forms
**Multi-Step Forms (Student Admission):**
- Stepper component at top (40+ fields across 4-5 steps)
- Progress indicator, next/back navigation, save draft functionality
- Sections: Personal Info → Academic → Parent/Guardian → Documents → Review

**Standard Forms:**
- Two-column layout (desktop), single column (mobile/tablet)
- Labels above fields, required indicators, inline validation errors
- Autocomplete for students/teachers, date pickers for dates, dropdowns for enums
- File upload zones with drag-drop support and preview

### Data Tables
**Features:**
- Sticky header, sortable columns, search bar (top right)
- Pagination controls (bottom), row actions (kebab menu or icons)
- Export buttons (PDF, Excel, CSV) - top right toolbar
- Filters sidebar (collapsible), bulk actions (checkbox selection)
- Empty states with helpful messages and action buttons
- Mobile: Card-based view instead of table

### Cards & Panels
**Content Cards:**
- Elevation 1 (subtle shadow), rounded corners (8px)
- Header (title + optional actions), content area (p-6), optional footer
- Used for: Student profiles, exam details, fee breakdowns, library books

**Dashboard Widgets:**
- Chart cards: Consistent padding, legend placement (bottom/right)
- List cards: Max height with scroll, alternating row backgrounds
- Stat cards: Centered content, large numbers, icon accent

### Dialogs & Modals
**Types:**
- Confirmation dialogs: Destructive actions (delete student, cancel payment)
- Form modals: Quick add (homework, notice), medium-sized forms
- Detail views: Full student profile, exam details (large modal or side sheet)
- Success/Error notifications: Auto-dismiss toast (top-right)

**Structure:**
- Title bar with close button, scrollable content, fixed action buttons (bottom)
- Max-width constraints, mobile full-screen for complex forms

### Certificates & Receipts
**Print Templates:**
- A4 page layout, school letterhead header (logo + details)
- Certificate border design (traditional/formal), centered content
- Signature blocks (Principal, Class Teacher), school seal placement
- Student photo integration (top-right for ID cards, top-left for certificates)
- QR code footer (verification), print-friendly styling

**Receipt Design:**
- School header, transaction details table, GST breakdown (if applicable)
- Payment method, date/time, receipt number (prominently displayed)
- Footer: "This is a computer-generated receipt" message

### AI Features UI
**Chatbot Widget:**
- Floating action button (bottom-right), expandable chat panel
- Message bubbles (left: AI, right: user), typing indicators
- Quick action chips, language selector

**AI-Generated Content:**
- Clear labeling "AI-Generated" badge, edit functionality
- Side-by-side comparison (original vs. AI suggestion)
- Accept/Reject/Modify controls

## Images
**Hero Images:** Not applicable - this is a dashboard-based application, not a marketing site
**Functional Images:**
- Student photos: Circular avatars (profile header), rectangular (ID cards, certificates)
- School logo: Header navigation, print documents, login page
- Empty state illustrations: For tables with no data, missing modules
- Document previews: Thumbnails for uploaded files
**Placeholder Strategy:** Use Material-UI Avatar component with initials for missing photos

## Responsive Behavior
**Breakpoints:**
- Mobile: Single column, drawer navigation, card-based tables
- Tablet (md): Two-column grids, persistent sidebar option
- Desktop (lg+): Full multi-column layouts, fixed sidebar, expanded data tables

**Priority:**
- Mobile: Focus on essential actions, hide secondary features in menus
- Forms: Stack all fields vertically on mobile, maintain two-column on desktop

## Indian Market Considerations
- Support Devanagari script and regional languages throughout
- Display currency in Indian format: ₹1,23,456.00 (lakhs/crores notation)
- Date format: DD/MM/YYYY
- Academic session: April-March alignment
- Integration points for Aadhaar, PAN display formatting

This design system ensures a professional, data-focused interface that scales across all user roles while maintaining consistency and usability for Indian educational institutions.