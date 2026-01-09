import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/StatCard";
import {
  ClipboardCheck,
  CheckCircle,
  XCircle,
  Clock,
  Calendar,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  AlertTriangle,
} from "lucide-react";

interface AttendanceRecord {
  id: string;
  studentId: string;
  date: string;
  status: "present" | "absent" | "late" | "half_day" | "holiday";
  remarks?: string;
}

interface MyAttendanceData {
  student: {
    id: string;
    firstName: string;
    lastName: string;
    classId: string;
    sectionId: string;
  };
  attendance: AttendanceRecord[];
  summary: {
    totalDays: number;
    present: number;
    absent: number;
    late: number;
    halfDay: number;
    percentage: number;
  };
}

export default function MyAttendancePage() {
  const [calendarMonth, setCalendarMonth] = useState(new Date());

  const { data, isLoading, error } = useQuery<MyAttendanceData>({
    queryKey: ["/api/student/my-attendance"],
  });

  const getCalendarDays = () => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const days: (Date | null)[] = [];

    for (let i = 0; i < firstDay.getDay(); i++) {
      days.push(null);
    }

    for (let i = 1; i <= lastDay.getDate(); i++) {
      days.push(new Date(year, month, i));
    }

    return days;
  };

  const getAttendanceForDate = (date: Date) => {
    if (!data?.attendance) return null;
    const dateStr = date.toISOString().split("T")[0];
    return data.attendance.find((a) => a.date === dateStr);
  };

  const getStatusColor = (status: string | undefined) => {
    switch (status) {
      case "present":
        return "bg-green-500 dark:bg-green-600";
      case "absent":
        return "bg-red-500 dark:bg-red-600";
      case "late":
        return "bg-yellow-500 dark:bg-yellow-600";
      case "half_day":
        return "bg-orange-500 dark:bg-orange-600";
      case "holiday":
        return "bg-blue-500 dark:bg-blue-600";
      default:
        return "bg-muted";
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "present":
        return (
          <Badge className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
            <CheckCircle className="h-3 w-3 mr-1" />
            Present
          </Badge>
        );
      case "absent":
        return (
          <Badge variant="destructive">
            <XCircle className="h-3 w-3 mr-1" />
            Absent
          </Badge>
        );
      case "late":
        return (
          <Badge className="bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400">
            <Clock className="h-3 w-3 mr-1" />
            Late
          </Badge>
        );
      case "half_day":
        return (
          <Badge className="bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400">
            <AlertTriangle className="h-3 w-3 mr-1" />
            Half Day
          </Badge>
        );
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const prevMonth = () => {
    setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1));
  };

  const monthYearLabel = calendarMonth.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  if (error) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <XCircle className="h-12 w-12 mx-auto text-red-500 mb-4" />
          <h2 className="text-xl font-semibold mb-2">Unable to Load Attendance</h2>
          <p className="text-muted-foreground">Please make sure you are logged in as a student.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2" data-testid="text-page-title">
            <ClipboardCheck className="h-7 w-7" />
            My Attendance
          </h1>
          <p className="text-muted-foreground">
            {data?.student ? `${data.student.firstName} ${data.student.lastName}` : "View your attendance record"}
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {isLoading ? (
          <>
            {[1, 2, 3, 4].map((i) => (
              <Card key={i}>
                <CardContent className="p-6">
                  <Skeleton className="h-4 w-20 mb-2" />
                  <Skeleton className="h-8 w-16" />
                </CardContent>
              </Card>
            ))}
          </>
        ) : (
          <>
            <StatCard
              title="Total Days"
              value={data?.summary.totalDays || 0}
              icon={Calendar}
              description="Attendance recorded"
              iconClassName="bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400"
            />
            <StatCard
              title="Present"
              value={data?.summary.present || 0}
              icon={CheckCircle}
              description="Days attended"
              iconClassName="bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400"
            />
            <StatCard
              title="Absent"
              value={data?.summary.absent || 0}
              icon={XCircle}
              description="Days missed"
              iconClassName="bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400"
            />
            <StatCard
              title="Attendance %"
              value={`${data?.summary.percentage || 0}%`}
              icon={TrendingUp}
              description={data?.summary.percentage && data.summary.percentage >= 75 ? "Good standing" : "Below 75%"}
              iconClassName="bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400"
            />
          </>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between gap-4">
              <div>
                <CardTitle>Attendance Calendar</CardTitle>
                <CardDescription>Green = Present, Red = Absent</CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="icon" onClick={prevMonth} data-testid="button-prev-month">
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="text-sm font-medium min-w-[140px] text-center">{monthYearLabel}</span>
                <Button variant="outline" size="icon" onClick={nextMonth} data-testid="button-next-month">
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="grid grid-cols-7 gap-1">
                {[...Array(35)].map((_, i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-7 gap-1 mb-2">
                  {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                    <div key={day} className="text-center text-xs font-medium text-muted-foreground py-2">
                      {day}
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-1" data-testid="calendar-grid">
                  {getCalendarDays().map((date, index) => {
                    if (!date) {
                      return <div key={`empty-${index}`} className="h-10" />;
                    }
                    const attendance = getAttendanceForDate(date);
                    const isToday = date.toDateString() === new Date().toDateString();
                    const isFuture = date > new Date();

                    return (
                      <div
                        key={date.toISOString()}
                        className={`h-10 flex items-center justify-center rounded-md text-sm relative ${
                          isToday ? "ring-2 ring-primary" : ""
                        } ${isFuture ? "text-muted-foreground" : ""} ${getStatusColor(attendance?.status)}`}
                        data-testid={`calendar-day-${date.toISOString().split("T")[0]}`}
                      >
                        <span className={attendance?.status ? "text-white font-medium" : ""}>{date.getDate()}</span>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Monthly Summary</CardTitle>
            <CardDescription>{monthYearLabel}</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="flex justify-between">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-4 w-10" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-md">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span>Present</span>
                  </div>
                  <span className="font-mono font-semibold" data-testid="text-present-count">
                    {data?.summary.present || 0}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-900/20 rounded-md">
                  <div className="flex items-center gap-2">
                    <XCircle className="h-4 w-4 text-red-600" />
                    <span>Absent</span>
                  </div>
                  <span className="font-mono font-semibold" data-testid="text-absent-count">
                    {data?.summary.absent || 0}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-md">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-yellow-600" />
                    <span>Late</span>
                  </div>
                  <span className="font-mono font-semibold" data-testid="text-late-count">
                    {data?.summary.late || 0}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-orange-50 dark:bg-orange-900/20 rounded-md">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-orange-600" />
                    <span>Half Day</span>
                  </div>
                  <span className="font-mono font-semibold" data-testid="text-halfday-count">
                    {data?.summary.halfDay || 0}
                  </span>
                </div>
                <div className="border-t pt-4 mt-4">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Attendance Rate</span>
                    <span
                      className={`text-xl font-bold ${
                        (data?.summary.percentage || 0) >= 75 ? "text-green-600" : "text-red-600"
                      }`}
                      data-testid="text-attendance-percentage"
                    >
                      {data?.summary.percentage || 0}%
                    </span>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Attendance</CardTitle>
          <CardDescription>Last 10 attendance records</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-2">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : data?.attendance && data.attendance.length > 0 ? (
            <div className="space-y-2">
              {data.attendance.slice(0, 10).map((record) => (
                <div
                  key={record.id}
                  className="flex items-center justify-between p-3 rounded-md border"
                  data-testid={`row-attendance-${record.id}`}
                >
                  <div className="flex items-center gap-3">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">
                      {new Date(record.date).toLocaleDateString("en-IN", {
                        weekday: "short",
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                  {getStatusBadge(record.status)}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No attendance records found</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
