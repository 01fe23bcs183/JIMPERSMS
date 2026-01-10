import { Switch, Route, Redirect, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { ThemeToggle } from "@/components/ThemeToggle";
import { AIChatWidget } from "@/components/AIChatWidget";
import { Skeleton } from "@/components/ui/skeleton";
import { Bell, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import LoginPage from "@/pages/LoginPage";
import Dashboard from "@/pages/Dashboard";
import StudentsPage from "@/pages/StudentsPage";
import ClassesPage from "@/pages/ClassesPage";
import SubjectsPage from "@/pages/SubjectsPage";
import FeesPage from "@/pages/FeesPage";
import FeeReceiptPage from "@/pages/FeeReceiptPage";
import AttendancePage from "@/pages/AttendancePage";
import CertificatesPage from "@/pages/CertificatesPage";
import AISettingsPage from "@/pages/AISettingsPage";
import TimetablePage from "@/pages/TimetablePage";
import ExamsPage from "@/pages/ExamsPage";
import MarksEntryPage from "@/pages/MarksEntryPage";
import LibraryPage from "@/pages/LibraryPage";
import NoticesPage from "@/pages/NoticesPage";
import HomeworkPage from "@/pages/HomeworkPage";
import TransportPage from "@/pages/TransportPage";
import HostelPage from "@/pages/HostelPage";
import MyClassesPage from "@/pages/MyClassesPage";
import MyAttendancePage from "@/pages/MyAttendancePage";
import MyExamsPage from "@/pages/MyExamsPage";
import ResultsPage from "@/pages/ResultsPage";
import MyFeesPage from "@/pages/MyFeesPage";
import MyChildrenPage from "@/pages/MyChildrenPage";
import ParentResultsPage from "@/pages/ParentResultsPage";
import PaymentsPage from "@/pages/PaymentsPage";
import CollectFeesPage from "@/pages/CollectFeesPage";
import FeeReportsPage from "@/pages/FeeReportsPage";
import IncomePage from "@/pages/IncomePage";
import TransactionsPage from "@/pages/TransactionsPage";
import BalanceReportPage from "@/pages/BalanceReportPage";
import BooksPage from "@/pages/BooksPage";
import MembersPage from "@/pages/MembersPage";
import IssueReturnPage from "@/pages/IssueReturnPage";
import LibraryReportsPage from "@/pages/LibraryReportsPage";
import SettingsPage from "@/pages/SettingsPage";
import ExpensesPage from "@/pages/ExpensesPage";
import StudentPromotionPage from "@/pages/StudentPromotionPage";
import AnalyticsDashboardPage from "@/pages/AnalyticsDashboardPage";
import StudyMaterialsPage from "@/pages/StudyMaterialsPage";
import MessagingPage from "@/pages/MessagingPage";
import StaffManagementPage from "@/pages/StaffManagementPage";
import ReportCardPage from "@/pages/ReportCardPage";
import IDCardGeneratorPage from "@/pages/IDCardGeneratorPage";
import AdmitCardPage from "@/pages/AdmitCardPage";
import StudentAnalyticsPage from "@/pages/StudentAnalyticsPage";
import AlertsPage from "@/pages/AlertsPage";
import AlumniPage from "@/pages/AlumniPage";
import BudgetPage from "@/pages/BudgetPage";
import ReceiptGeneratorPage from "@/pages/ReceiptGeneratorPage";
import AIAssistantPage from "@/pages/AIAssistantPage";
import NotificationCenter from "@/components/NotificationCenter";
import NotFound from "@/pages/not-found";

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="space-y-4 w-64">
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Redirect to="/login" />;
  }

  return <Component />;
}

function AuthenticatedLayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [location] = useLocation();

  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar />
        <div className="flex flex-col flex-1 min-w-0">
          <header className="flex items-center justify-between gap-4 p-3 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="flex items-center gap-3">
              <SidebarTrigger data-testid="button-sidebar-toggle" />
              <div className="hidden md:flex items-center gap-2 text-sm text-muted-foreground">
                <span>Smart School</span>
                <span>/</span>
                <span className="text-foreground capitalize">
                  {location === "/dashboard" ? "Dashboard" : location.slice(1).replace(/-/g, " ")}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="hidden md:flex relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search..."
                  className="w-64 pl-9"
                  data-testid="input-global-search"
                />
              </div>
              <NotificationCenter />
              <ThemeToggle />
            </div>
          </header>
          <main className="flex-1 overflow-auto bg-background">
            {children}
          </main>
        </div>
      </div>
      <AIChatWidget />
    </SidebarProvider>
  );
}

function Router() {
  const { isAuthenticated, isLoading } = useAuth();
  const [location] = useLocation();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="space-y-4 w-64">
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      </div>
    );
  }

  if (!isAuthenticated && location !== "/login") {
    return <Redirect to="/login" />;
  }

  if (isAuthenticated && location === "/login") {
    return <Redirect to="/dashboard" />;
  }

  if (location === "/") {
    return <Redirect to={isAuthenticated ? "/dashboard" : "/login"} />;
  }

  return (
    <Switch>
      <Route path="/login" component={LoginPage} />
      <Route path="/dashboard">
        <AuthenticatedLayout>
          <Dashboard />
        </AuthenticatedLayout>
      </Route>
      <Route path="/students">
        <AuthenticatedLayout>
          <StudentsPage />
        </AuthenticatedLayout>
      </Route>
      <Route path="/fees">
        <AuthenticatedLayout>
          <FeesPage />
        </AuthenticatedLayout>
      </Route>
      <Route path="/fees/receipt/:transactionId">
        <AuthenticatedLayout>
          <FeeReceiptPage />
        </AuthenticatedLayout>
      </Route>
      <Route path="/attendance">
        <AuthenticatedLayout>
          <AttendancePage />
        </AuthenticatedLayout>
      </Route>
      <Route path="/certificates">
        <AuthenticatedLayout>
          <CertificatesPage />
        </AuthenticatedLayout>
      </Route>
      <Route path="/ai-settings">
        <AuthenticatedLayout>
          <AISettingsPage />
        </AuthenticatedLayout>
      </Route>
      <Route path="/classes">
        <AuthenticatedLayout>
          <ClassesPage />
        </AuthenticatedLayout>
      </Route>
      <Route path="/subjects">
        <AuthenticatedLayout>
          <SubjectsPage />
        </AuthenticatedLayout>
      </Route>
      <Route path="/timetable">
        <AuthenticatedLayout>
          <TimetablePage />
        </AuthenticatedLayout>
      </Route>
      <Route path="/exams">
        <AuthenticatedLayout>
          <ExamsPage />
        </AuthenticatedLayout>
      </Route>
      <Route path="/marks">
        <AuthenticatedLayout>
          <MarksEntryPage />
        </AuthenticatedLayout>
      </Route>
      <Route path="/report-cards">
        <AuthenticatedLayout>
          <ReportCardPage />
        </AuthenticatedLayout>
      </Route>
      <Route path="/promotion">
        <AuthenticatedLayout>
          <StudentPromotionPage />
        </AuthenticatedLayout>
      </Route>
      <Route path="/analytics">
        <AuthenticatedLayout>
          <AnalyticsDashboardPage />
        </AuthenticatedLayout>
      </Route>
      <Route path="/study-materials">
        <AuthenticatedLayout>
          <StudyMaterialsPage />
        </AuthenticatedLayout>
      </Route>
      <Route path="/receipts">
        <AuthenticatedLayout>
          <PlaceholderPage title="Fee Receipts" description="View and print fee receipts" />
        </AuthenticatedLayout>
      </Route>
      <Route path="/expenses">
        <AuthenticatedLayout>
          <ExpensesPage />
        </AuthenticatedLayout>
      </Route>
      <Route path="/library">
        <AuthenticatedLayout>
          <LibraryPage />
        </AuthenticatedLayout>
      </Route>
      <Route path="/transport">
        <AuthenticatedLayout>
          <TransportPage />
        </AuthenticatedLayout>
      </Route>
      <Route path="/hostel">
        <AuthenticatedLayout>
          <HostelPage />
        </AuthenticatedLayout>
      </Route>
      <Route path="/notices">
        <AuthenticatedLayout>
          <NoticesPage />
        </AuthenticatedLayout>
      </Route>
      <Route path="/messages">
        <AuthenticatedLayout>
          <MessagingPage />
        </AuthenticatedLayout>
      </Route>
      <Route path="/staff">
        <AuthenticatedLayout>
          <StaffManagementPage />
        </AuthenticatedLayout>
      </Route>
      <Route path="/homework">
        <AuthenticatedLayout>
          <HomeworkPage />
        </AuthenticatedLayout>
      </Route>
      <Route path="/my-classes">
        <AuthenticatedLayout>
          <MyClassesPage />
        </AuthenticatedLayout>
      </Route>
      <Route path="/my-attendance">
        <AuthenticatedLayout>
          <MyAttendancePage />
        </AuthenticatedLayout>
      </Route>
      <Route path="/my-exams">
        <AuthenticatedLayout>
          <MyExamsPage />
        </AuthenticatedLayout>
      </Route>
      <Route path="/results">
        <AuthenticatedLayout>
          <ResultsPage />
        </AuthenticatedLayout>
      </Route>
      <Route path="/my-fees">
        <AuthenticatedLayout>
          <MyFeesPage />
        </AuthenticatedLayout>
      </Route>
      <Route path="/my-children">
        <AuthenticatedLayout>
          <MyChildrenPage />
        </AuthenticatedLayout>
      </Route>
      <Route path="/parent-results">
        <AuthenticatedLayout>
          <ParentResultsPage />
        </AuthenticatedLayout>
      </Route>
      <Route path="/payments">
        <AuthenticatedLayout>
          <PaymentsPage />
        </AuthenticatedLayout>
      </Route>
      <Route path="/collect-fees">
        <AuthenticatedLayout>
          <CollectFeesPage />
        </AuthenticatedLayout>
      </Route>
      <Route path="/fee-reports">
        <AuthenticatedLayout>
          <FeeReportsPage />
        </AuthenticatedLayout>
      </Route>
      <Route path="/income">
        <AuthenticatedLayout>
          <IncomePage />
        </AuthenticatedLayout>
      </Route>
      <Route path="/transactions">
        <AuthenticatedLayout>
          <TransactionsPage />
        </AuthenticatedLayout>
      </Route>
      <Route path="/balance-report">
        <AuthenticatedLayout>
          <BalanceReportPage />
        </AuthenticatedLayout>
      </Route>
      <Route path="/books">
        <AuthenticatedLayout>
          <BooksPage />
        </AuthenticatedLayout>
      </Route>
      <Route path="/members">
        <AuthenticatedLayout>
          <MembersPage />
        </AuthenticatedLayout>
      </Route>
      <Route path="/issue-return">
        <AuthenticatedLayout>
          <IssueReturnPage />
        </AuthenticatedLayout>
      </Route>
      <Route path="/library-reports">
        <AuthenticatedLayout>
          <LibraryReportsPage />
        </AuthenticatedLayout>
      </Route>
      <Route path="/reports">
        <AuthenticatedLayout>
          <PlaceholderPage title="Reports" description="Generate various reports" />
        </AuthenticatedLayout>
      </Route>
      <Route path="/downloads">
        <AuthenticatedLayout>
          <PlaceholderPage title="Downloads" description="Study materials and resources" />
        </AuthenticatedLayout>
      </Route>
      <Route path="/ai-assistant">
        <AuthenticatedLayout>
          <PlaceholderPage title="AI Assistant" description="AI-powered learning assistant" />
        </AuthenticatedLayout>
      </Route>
      <Route path="/settings">
        <AuthenticatedLayout>
          <SettingsPage />
        </AuthenticatedLayout>
      </Route>
      <Route path="/id-cards">
        <AuthenticatedLayout>
          <IDCardGeneratorPage />
        </AuthenticatedLayout>
      </Route>
      <Route path="/admit-cards">
        <AuthenticatedLayout>
          <AdmitCardPage />
        </AuthenticatedLayout>
      </Route>
      <Route path="/student-analytics">
        <AuthenticatedLayout>
          <StudentAnalyticsPage />
        </AuthenticatedLayout>
      </Route>
      <Route path="/alerts">
        <AuthenticatedLayout>
          <AlertsPage />
        </AuthenticatedLayout>
      </Route>
      <Route path="/alumni">
        <AuthenticatedLayout>
          <AlumniPage />
        </AuthenticatedLayout>
      </Route>
      <Route path="/budget">
        <AuthenticatedLayout>
          <BudgetPage />
        </AuthenticatedLayout>
      </Route>
      <Route path="/receipt-generator">
        <AuthenticatedLayout>
          <ReceiptGeneratorPage />
        </AuthenticatedLayout>
      </Route>
      <Route path="/ai-assistant">
        <AuthenticatedLayout>
          <AIAssistantPage />
        </AuthenticatedLayout>
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function PlaceholderPage({ title, description }: { title: string; description: string }) {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="text-muted-foreground">{description}</p>
      <div className="mt-8 flex items-center justify-center h-64 border-2 border-dashed rounded-lg">
        <div className="text-center text-muted-foreground">
          <p className="text-lg font-medium">Coming Soon</p>
          <p className="text-sm">This module is under development</p>
        </div>
      </div>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
