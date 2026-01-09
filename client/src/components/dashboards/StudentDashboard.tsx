import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { StatCard, formatIndianCurrency } from "@/components/StatCard";
import {
  ClipboardCheck,
  Calendar,
  IndianRupee,
  BookOpen,
  Award,
  Clock,
  FileText,
  Download,
} from "lucide-react";
import { Link } from "wouter";

export function StudentDashboard() {
  const attendanceData = {
    present: 85,
    absent: 10,
    late: 5,
    percentage: 89.5,
  };

  const upcomingExams = [
    { id: "1", subject: "Mathematics", date: "2024-03-10", time: "09:00 AM" },
    { id: "2", subject: "Science", date: "2024-03-12", time: "09:00 AM" },
    { id: "3", subject: "English", date: "2024-03-14", time: "09:00 AM" },
  ];

  const todayTimetable = [
    { period: 1, subject: "Mathematics", teacher: "Mr. Sharma", time: "09:00 - 09:45" },
    { period: 2, subject: "Science", teacher: "Mrs. Gupta", time: "10:00 - 10:45" },
    { period: 3, subject: "English", teacher: "Mr. Singh", time: "11:00 - 11:45" },
    { period: 4, subject: "Hindi", teacher: "Mrs. Verma", time: "12:00 - 12:45" },
  ];

  const pendingHomework = [
    { id: "1", subject: "Mathematics", title: "Chapter 5 Exercise", dueDate: "2024-03-05" },
    { id: "2", subject: "Science", title: "Lab Report", dueDate: "2024-03-06" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Attendance"
          value={`${attendanceData.percentage}%`}
          icon={ClipboardCheck}
          description="This month"
          trend={{ value: 2.5, isPositive: true }}
          iconClassName="bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400"
        />
        <StatCard
          title="Upcoming Exams"
          value="3"
          icon={FileText}
          description="Half Yearly Exams"
          iconClassName="bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400"
        />
        <StatCard
          title="Fee Status"
          value={formatIndianCurrency(25000)}
          icon={IndianRupee}
          description="Pending payment"
          iconClassName="bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400"
        />
        <StatCard
          title="Library Books"
          value="2"
          icon={BookOpen}
          description="Currently issued"
          iconClassName="bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Today's Timetable
            </CardTitle>
            <Link href="/timetable">
              <Button variant="ghost" size="sm">Full Schedule</Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {todayTimetable.map((period) => (
                <div 
                  key={period.period} 
                  className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10 text-primary font-semibold">
                      {period.period}
                    </div>
                    <div>
                      <p className="font-medium">{period.subject}</p>
                      <p className="text-sm text-muted-foreground">{period.teacher}</p>
                    </div>
                  </div>
                  <Badge variant="outline">{period.time}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <ClipboardCheck className="h-5 w-5" />
              Attendance Overview
            </CardTitle>
            <Link href="/my-attendance">
              <Button variant="ghost" size="sm">View Details</Button>
            </Link>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center py-4">
              <div className="inline-flex h-24 w-24 items-center justify-center rounded-full bg-primary/10">
                <span className="text-3xl font-bold text-primary">{attendanceData.percentage}%</span>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">Overall Attendance</p>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg bg-green-50 dark:bg-green-900/20 p-3">
                <p className="text-lg font-semibold text-green-600 dark:text-green-400">{attendanceData.present}</p>
                <p className="text-xs text-muted-foreground">Present</p>
              </div>
              <div className="rounded-lg bg-red-50 dark:bg-red-900/20 p-3">
                <p className="text-lg font-semibold text-red-600 dark:text-red-400">{attendanceData.absent}</p>
                <p className="text-xs text-muted-foreground">Absent</p>
              </div>
              <div className="rounded-lg bg-yellow-50 dark:bg-yellow-900/20 p-3">
                <p className="text-lg font-semibold text-yellow-600 dark:text-yellow-400">{attendanceData.late}</p>
                <p className="text-xs text-muted-foreground">Late</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <Award className="h-5 w-5" />
              Upcoming Exams
            </CardTitle>
            <Link href="/my-exams">
              <Button variant="ghost" size="sm">View All</Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {upcomingExams.map((exam) => (
                <div 
                  key={exam.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-md bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 font-semibold text-sm">
                      {new Date(exam.date).getDate()}
                    </div>
                    <div>
                      <p className="font-medium">{exam.subject}</p>
                      <p className="text-sm text-muted-foreground">{exam.time}</p>
                    </div>
                  </div>
                  <Badge>
                    {Math.ceil((new Date(exam.date).getTime() - Date.now()) / (1000 * 60 * 60 * 24))} days
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              Pending Homework
            </CardTitle>
            <Link href="/homework">
              <Button variant="ghost" size="sm">View All</Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {pendingHomework.map((hw) => (
                <div 
                  key={hw.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                >
                  <div>
                    <p className="font-medium">{hw.subject}: {hw.title}</p>
                    <p className="text-sm text-muted-foreground">Due: {hw.dueDate}</p>
                  </div>
                  <Button size="sm" variant="outline">
                    Submit
                  </Button>
                </div>
              ))}
              {pendingHomework.length === 0 && (
                <p className="text-center text-muted-foreground py-4">
                  No pending homework
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
