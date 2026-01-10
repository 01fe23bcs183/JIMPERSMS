import { useLocation, Link } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  Calendar,
  ClipboardCheck,
  FileText,
  IndianRupee,
  Library,
  Bus,
  Building2,
  Bell,
  MessageSquare,
  Settings,
  Bot,
  BarChart3,
  FileCheck,
  Download,
  LogOut,
  PieChart,
  Receipt,
  Award,
  CreditCard,
  TrendingUp,
  UserCog,
  ArrowUpCircle,
  BookOpenCheck,
} from "lucide-react";

interface MenuItem {
  title: string;
  url: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface MenuGroup {
  label: string;
  items: MenuItem[];
}

const adminMenus: MenuGroup[] = [
  {
    label: "Dashboard",
    items: [
      { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    label: "Academic",
    items: [
      { title: "Students", url: "/students", icon: GraduationCap },
      { title: "Classes", url: "/classes", icon: BookOpen },
      { title: "Subjects", url: "/subjects", icon: FileText },
      { title: "Timetable", url: "/timetable", icon: Calendar },
      { title: "Attendance", url: "/attendance", icon: ClipboardCheck },
    ],
  },
  {
    label: "Examination",
    items: [
      { title: "Exams", url: "/exams", icon: FileCheck },
      { title: "Marks Entry", url: "/marks", icon: ClipboardCheck },
      { title: "Report Cards", url: "/report-cards", icon: Award },
      { title: "Promotion", url: "/promotion", icon: ArrowUpCircle },
    ],
  },
  {
    label: "Finance",
    items: [
      { title: "Fees", url: "/fees", icon: IndianRupee },
      { title: "Receipts", url: "/receipts", icon: Receipt },
      { title: "Receipt Generator", url: "/receipt-generator", icon: Receipt },
      { title: "Expenses", url: "/expenses", icon: PieChart },
    ],
  },
  {
    label: "Facilities",
    items: [
      { title: "Library", url: "/library", icon: Library },
      { title: "Transport", url: "/transport", icon: Bus },
      { title: "Hostel", url: "/hostel", icon: Building2 },
    ],
  },
  {
    label: "Communication",
    items: [
      { title: "Notices", url: "/notices", icon: Bell },
      { title: "Messages", url: "/messages", icon: MessageSquare },
      { title: "Homework", url: "/homework", icon: BookOpen },
      { title: "Alerts", url: "/alerts", icon: Bell },
    ],
  },
  {
    label: "Reports & Downloads",
    items: [
      { title: "Analytics", url: "/analytics", icon: TrendingUp },
      { title: "Student Analytics", url: "/student-analytics", icon: BarChart3 },
      { title: "Reports", url: "/reports", icon: BarChart3 },
      { title: "Certificates", url: "/certificates", icon: Award },
      { title: "ID Cards", url: "/id-cards", icon: CreditCard },
      { title: "Admit Cards", url: "/admit-cards", icon: FileCheck },
      { title: "Downloads", url: "/downloads", icon: Download },
    ],
  },
  {
    label: "Administration",
    items: [
      { title: "Staff Management", url: "/staff", icon: UserCog },
      { title: "Study Materials", url: "/study-materials", icon: BookOpenCheck },
      { title: "Alumni", url: "/alumni", icon: GraduationCap },
      { title: "Budget", url: "/budget", icon: IndianRupee },
    ],
  },
  {
    label: "AI & Settings",
    items: [
      { title: "AI Assistant", url: "/ai-assistant", icon: Bot },
      { title: "AI Settings", url: "/ai-settings", icon: Settings },
      { title: "School Settings", url: "/settings", icon: Settings },
    ],
  },
];

const teacherMenus: MenuGroup[] = [
  {
    label: "Dashboard",
    items: [
      { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    label: "Academic",
    items: [
      { title: "My Classes", url: "/my-classes", icon: BookOpen },
      { title: "Attendance", url: "/attendance", icon: ClipboardCheck },
      { title: "Timetable", url: "/timetable", icon: Calendar },
    ],
  },
  {
    label: "Examination",
    items: [
      { title: "Marks Entry", url: "/marks", icon: ClipboardCheck },
      { title: "Homework", url: "/homework", icon: BookOpen },
    ],
  },
  {
    label: "Communication",
    items: [
      { title: "Notices", url: "/notices", icon: Bell },
      { title: "Messages", url: "/messages", icon: MessageSquare },
    ],
  },
  {
    label: "AI Tools",
    items: [
      { title: "AI Assistant", url: "/ai-assistant", icon: Bot },
    ],
  },
];

const studentMenus: MenuGroup[] = [
  {
    label: "Dashboard",
    items: [
      { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    label: "Academic",
    items: [
      { title: "My Attendance", url: "/my-attendance", icon: ClipboardCheck },
      { title: "Timetable", url: "/timetable", icon: Calendar },
      { title: "Homework", url: "/homework", icon: BookOpen },
    ],
  },
  {
    label: "Examination",
    items: [
      { title: "My Exams", url: "/my-exams", icon: FileCheck },
      { title: "Results", url: "/results", icon: Award },
    ],
  },
  {
    label: "Finance",
    items: [
      { title: "My Fees", url: "/my-fees", icon: IndianRupee },
    ],
  },
  {
    label: "Resources",
    items: [
      { title: "Library", url: "/library", icon: Library },
      { title: "Downloads", url: "/downloads", icon: Download },
    ],
  },
  {
    label: "AI Tools",
    items: [
      { title: "AI Study Buddy", url: "/ai-assistant", icon: Bot },
    ],
  },
];

const parentMenus: MenuGroup[] = [
  {
    label: "Dashboard",
    items: [
      { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    label: "Children",
    items: [
      { title: "My Children", url: "/my-children", icon: Users },
      { title: "Attendance", url: "/attendance", icon: ClipboardCheck },
      { title: "Results", url: "/results", icon: Award },
    ],
  },
  {
    label: "Finance",
    items: [
      { title: "Fees", url: "/fees", icon: IndianRupee },
      { title: "Payment History", url: "/payments", icon: Receipt },
    ],
  },
  {
    label: "Communication",
    items: [
      { title: "Notices", url: "/notices", icon: Bell },
      { title: "Messages", url: "/messages", icon: MessageSquare },
    ],
  },
];

const accountantMenus: MenuGroup[] = [
  {
    label: "Dashboard",
    items: [
      { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    label: "Finance",
    items: [
      { title: "Collect Fees", url: "/collect-fees", icon: IndianRupee },
      { title: "Fee Reports", url: "/fee-reports", icon: BarChart3 },
      { title: "Expenses", url: "/expenses", icon: PieChart },
      { title: "Income", url: "/income", icon: Receipt },
    ],
  },
  {
    label: "Reports",
    items: [
      { title: "Transactions", url: "/transactions", icon: FileText },
      { title: "Balance Report", url: "/balance-report", icon: BarChart3 },
    ],
  },
];

const librarianMenus: MenuGroup[] = [
  {
    label: "Dashboard",
    items: [
      { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    label: "Library",
    items: [
      { title: "Books", url: "/books", icon: BookOpen },
      { title: "Members", url: "/members", icon: Users },
      { title: "Issue/Return", url: "/issue-return", icon: Library },
    ],
  },
  {
    label: "Reports",
    items: [
      { title: "Reports", url: "/library-reports", icon: BarChart3 },
    ],
  },
];

function getMenusForRole(role: string): MenuGroup[] {
  switch (role) {
    case "admin":
      return adminMenus;
    case "teacher":
      return teacherMenus;
    case "student":
      return studentMenus;
    case "parent":
      return parentMenus;
    case "accountant":
      return accountantMenus;
    case "librarian":
      return librarianMenus;
    default:
      return [];
  }
}

function getRoleBadgeVariant(role: string): "default" | "secondary" | "destructive" | "outline" {
  switch (role) {
    case "admin":
      return "destructive";
    case "teacher":
      return "default";
    case "student":
      return "secondary";
    default:
      return "outline";
  }
}

export function AppSidebar() {
  const { user, logout } = useAuth();
  const [location] = useLocation();
  const menus = getMenusForRole(user?.role || "student");

  const getInitials = (firstName?: string, lastName?: string) => {
    return `${firstName?.charAt(0) || ""}${lastName?.charAt(0) || ""}`.toUpperCase() || "U";
  };

  return (
    <Sidebar>
      <SidebarHeader className="p-4 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary text-primary-foreground font-bold text-lg">
            SS
          </div>
          <div className="flex flex-col">
            <span className="font-semibold text-sidebar-foreground">Smart School</span>
            <span className="text-xs text-muted-foreground">Management System</span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2">
        {menus.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel className="text-xs uppercase tracking-wider text-muted-foreground px-2">
              {group.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const isActive = location === item.url;
                  return (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton
                        asChild
                        isActive={isActive}
                        data-testid={`nav-${item.title.toLowerCase().replace(/\s+/g, "-")}`}
                      >
                        <Link href={item.url}>
                          <item.icon className="h-4 w-4" />
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="p-4 border-t border-sidebar-border">
        <div className="flex items-center gap-3">
          <Avatar className="h-9 w-9">
            <AvatarImage src={user?.avatar || undefined} />
            <AvatarFallback className="bg-primary/10 text-primary text-sm">
              {getInitials(user?.firstName, user?.lastName)}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col flex-1 min-w-0">
            <span className="text-sm font-medium truncate">
              {user?.firstName} {user?.lastName}
            </span>
            <Badge
              variant={getRoleBadgeVariant(user?.role || "")}
              className="w-fit text-xs capitalize"
            >
              {user?.role}
            </Badge>
          </div>
          <SidebarMenuButton
            onClick={() => logout()}
            className="h-9 w-9 p-0 flex items-center justify-center"
            data-testid="button-logout"
          >
            <LogOut className="h-4 w-4" />
          </SidebarMenuButton>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
