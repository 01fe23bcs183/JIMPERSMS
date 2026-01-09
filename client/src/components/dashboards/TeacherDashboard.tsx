import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { StatCard } from "@/components/StatCard";
import {
  BookOpen,
  Users,
  ClipboardCheck,
  Clock,
  FileText,
  Calendar,
  Bell,
} from "lucide-react";
import { Link } from "wouter";

export function TeacherDashboard() {
  const todayClasses = [
    { id: "1", class: "10-A", subject: "Mathematics", time: "09:00 - 09:45", room: "Room 101" },
    { id: "2", class: "9-B", subject: "Mathematics", time: "10:00 - 10:45", room: "Room 203" },
    { id: "3", class: "11-A", subject: "Mathematics", time: "11:00 - 11:45", room: "Room 305" },
    { id: "4", class: "12-B", subject: "Mathematics", time: "12:00 - 12:45", room: "Room 402" },
  ];

  const pendingHomework = [
    { id: "1", class: "10-A", title: "Chapter 5 Exercise", dueDate: "2024-03-05", submissions: 28, total: 35 },
    { id: "2", class: "9-B", title: "Geometry Problems", dueDate: "2024-03-06", submissions: 30, total: 32 },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="My Classes"
          value="6"
          icon={BookOpen}
          description="Assigned classes"
          iconClassName="bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400"
        />
        <StatCard
          title="Total Students"
          value="245"
          icon={Users}
          description="Across all classes"
          iconClassName="bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400"
        />
        <StatCard
          title="Today's Classes"
          value="4"
          icon={Clock}
          description="Scheduled for today"
          iconClassName="bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400"
        />
        <StatCard
          title="Pending Evaluation"
          value="12"
          icon={FileText}
          description="Homework submissions"
          iconClassName="bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Today's Schedule
            </CardTitle>
            <Link href="/timetable">
              <Button variant="ghost" size="sm">View Full</Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {todayClasses.map((cls, index) => (
                <div 
                  key={cls.id} 
                  className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10 text-primary font-semibold text-sm">
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium">Class {cls.class} - {cls.subject}</p>
                      <p className="text-sm text-muted-foreground">{cls.room}</p>
                    </div>
                  </div>
                  <Badge variant="outline">{cls.time}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <ClipboardCheck className="h-5 w-5" />
              Quick Attendance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">Mark attendance for your classes</p>
              <div className="grid grid-cols-2 gap-2">
                {["10-A", "9-B", "11-A", "12-B"].map((cls) => (
                  <Link key={cls} href={`/attendance?class=${cls}`}>
                    <Button variant="outline" className="w-full">
                      Class {cls}
                    </Button>
                  </Link>
                ))}
              </div>
              <Link href="/attendance">
                <Button className="w-full">Mark Attendance</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-lg flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Homework Submissions
          </CardTitle>
          <Link href="/homework">
            <Button variant="ghost" size="sm">View All</Button>
          </Link>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {pendingHomework.map((hw) => (
              <div key={hw.id} className="space-y-2 p-3 rounded-lg bg-muted/50">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Class {hw.class}: {hw.title}</p>
                    <p className="text-sm text-muted-foreground">Due: {hw.dueDate}</p>
                  </div>
                  <Badge variant={hw.submissions === hw.total ? "default" : "secondary"}>
                    {hw.submissions}/{hw.total} submitted
                  </Badge>
                </div>
                <Progress value={(hw.submissions / hw.total) * 100} className="h-2" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
