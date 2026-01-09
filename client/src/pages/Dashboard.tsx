import { useAuth } from "@/contexts/AuthContext";
import { AdminDashboard } from "@/components/dashboards/AdminDashboard";
import { TeacherDashboard } from "@/components/dashboards/TeacherDashboard";
import { StudentDashboard } from "@/components/dashboards/StudentDashboard";
import { ParentDashboard } from "@/components/dashboards/ParentDashboard";
import { AccountantDashboard } from "@/components/dashboards/AccountantDashboard";
import { LibrarianDashboard } from "@/components/dashboards/LibrarianDashboard";

export default function Dashboard() {
  const { user } = useAuth();

  const renderDashboard = () => {
    switch (user?.role) {
      case "admin":
        return <AdminDashboard />;
      case "teacher":
        return <TeacherDashboard />;
      case "student":
        return <StudentDashboard />;
      case "parent":
        return <ParentDashboard />;
      case "accountant":
        return <AccountantDashboard />;
      case "librarian":
        return <LibrarianDashboard />;
      default:
        return <StudentDashboard />;
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">
            Welcome, {user?.firstName}!
          </h1>
          <p className="text-muted-foreground">
            Here's what's happening at your school today
          </p>
        </div>
      </div>
      {renderDashboard()}
    </div>
  );
}
