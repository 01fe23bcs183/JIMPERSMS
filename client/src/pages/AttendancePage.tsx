import { useState, useEffect, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StatCard } from "@/components/StatCard";
import {
  ClipboardCheck,
  Users,
  CheckCircle,
  XCircle,
  Clock,
  Calendar,
  AlertTriangle,
  Save,
  Loader2,
  Download,
  BarChart3,
  FileWarning,
  UserX,
  TrendingUp,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Student, Class, Section, Attendance } from "@shared/schema";

type AttendanceStatus = "present" | "absent" | "late" | "half_day";

interface AttendanceSummary {
  totalDays: number;
  classWiseStats: Array<{
    classId: string;
    className: string;
    totalStudents: number;
    avgAttendance: number;
  }>;
  defaulters: Array<{
    studentId: string;
    studentName: string;
    classId: string;
    attendancePercentage: number;
  }>;
}

export default function AttendancePage() {
  const { toast } = useToast();
  const [selectedClass, setSelectedClass] = useState<string>("");
  const [selectedSection, setSelectedSection] = useState<string>("");
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendance, setAttendance] = useState<Record<string, AttendanceStatus>>({});
  const [activeTab, setActiveTab] = useState("mark");
  const [calendarMonth, setCalendarMonth] = useState(new Date());
  const [selectedStudentId, setSelectedStudentId] = useState<string>("");

  const { data: classes, isLoading: isLoadingClasses } = useQuery<Class[]>({
    queryKey: ["/api/classes"],
  });

  const { data: sections, isLoading: isLoadingSections } = useQuery<Section[]>({
    queryKey: ["/api/sections", selectedClass],
    enabled: !!selectedClass,
  });

  const { data: allStudents, isLoading: isLoadingStudents } = useQuery<Student[]>({
    queryKey: ["/api/students"],
  });

  const { data: existingAttendance } = useQuery<Attendance[]>({
    queryKey: ["/api/attendance", selectedClass, selectedSection, selectedDate],
    enabled: !!selectedClass && !!selectedSection && !!selectedDate,
  });

  const { data: attendanceSummary, isLoading: isLoadingSummary } = useQuery<AttendanceSummary>({
    queryKey: ["/api/attendance/summary"],
  });

  const { data: studentHistory } = useQuery<Attendance[]>({
    queryKey: ["/api/attendance/student", selectedStudentId],
    enabled: !!selectedStudentId,
  });

  useEffect(() => {
    if (classes && classes.length > 0 && !selectedClass) {
      setSelectedClass(classes[0].id);
    }
  }, [classes, selectedClass]);

  useEffect(() => {
    if (sections && sections.length > 0 && !selectedSection) {
      const classSection = sections.find(s => s.classId === selectedClass);
      if (classSection) {
        setSelectedSection(classSection.id);
      }
    }
  }, [sections, selectedClass, selectedSection]);

  const filteredStudents = useMemo(() => {
    if (!allStudents) return [];
    return allStudents.filter(
      (student) => student.classId === selectedClass && student.sectionId === selectedSection
    );
  }, [allStudents, selectedClass, selectedSection]);

  useEffect(() => {
    if (filteredStudents.length > 0) {
      if (existingAttendance && existingAttendance.length > 0) {
        const attendanceMap: Record<string, AttendanceStatus> = {};
        existingAttendance.forEach(record => {
          attendanceMap[record.studentId] = record.status as AttendanceStatus;
        });
        filteredStudents.forEach(student => {
          if (!attendanceMap[student.id]) {
            attendanceMap[student.id] = "present";
          }
        });
        setAttendance(attendanceMap);
      } else {
        const initialAttendance = Object.fromEntries(
          filteredStudents.map((s) => [s.id, "present" as AttendanceStatus])
        );
        setAttendance(initialAttendance);
      }
    }
  }, [filteredStudents, existingAttendance]);

  const stats = useMemo(() => {
    const total = filteredStudents.length;
    const present = Object.values(attendance).filter((s) => s === "present").length;
    const absent = Object.values(attendance).filter((s) => s === "absent").length;
    const late = Object.values(attendance).filter((s) => s === "late").length;
    const halfDay = Object.values(attendance).filter((s) => s === "half_day").length;
    return { total, present, absent, late, halfDay };
  }, [filteredStudents, attendance]);

  const percentage = stats.total > 0 ? Math.round((stats.present / stats.total) * 100) : 0;

  const updateStatus = (studentId: string, status: AttendanceStatus) => {
    setAttendance((prev) => ({ ...prev, [studentId]: status }));
  };

  const markAllPresent = () => {
    const allPresent = Object.fromEntries(
      filteredStudents.map((s) => [s.id, "present" as AttendanceStatus])
    );
    setAttendance(allPresent);
  };

  const markAllAbsent = () => {
    const allAbsent = Object.fromEntries(
      filteredStudents.map((s) => [s.id, "absent" as AttendanceStatus])
    );
    setAttendance(allAbsent);
  };

  const saveAttendanceMutation = useMutation({
    mutationFn: async () => {
      const records = filteredStudents.map((student) => ({
        studentId: student.id,
        classId: selectedClass,
        sectionId: selectedSection,
        date: selectedDate,
        status: attendance[student.id] || "present",
      }));

      const response = await apiRequest("POST", "/api/attendance", { records });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/attendance"] });
      const className = classes?.find(c => c.id === selectedClass)?.name || selectedClass;
      const sectionName = sections?.find(s => s.id === selectedSection)?.name || selectedSection;
      toast({
        title: "Attendance Saved",
        description: `Attendance for Class ${className}-${sectionName} has been saved for ${selectedDate}`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to save attendance. Please try again.",
        variant: "destructive",
      });
    },
  });

  const saveAttendance = () => {
    saveAttendanceMutation.mutate();
  };

  const exportAttendanceReport = () => {
    if (!attendanceSummary) return;
    
    let csvContent = "Class,Total Students,Avg Attendance %\n";
    attendanceSummary.classWiseStats.forEach(stat => {
      csvContent += `${stat.className},${stat.totalStudents},${stat.avgAttendance}%\n`;
    });
    
    csvContent += "\n\nDefaulters List (Below 75%)\n";
    csvContent += "Student Name,Class,Attendance %\n";
    attendanceSummary.defaulters.forEach(d => {
      const className = classes?.find(c => c.id === d.classId)?.name || d.classId;
      csvContent += `${d.studentName},${className},${d.attendancePercentage}%\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `attendance_report_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const getStatusButton = (studentId: string, status: AttendanceStatus, label: string, icon: React.ReactNode, color: string) => {
    const isActive = attendance[studentId] === status;
    return (
      <Button
        size="sm"
        variant={isActive ? "default" : "outline"}
        className={isActive ? color : ""}
        onClick={() => updateStatus(studentId, status)}
        data-testid={`button-${status}-${studentId}`}
      >
        {icon}
        <span className="hidden md:inline ml-1">{label}</span>
      </Button>
    );
  };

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
    if (!studentHistory) return null;
    const dateStr = date.toISOString().split('T')[0];
    return studentHistory.find(a => a.date === dateStr);
  };

  const filteredSections = useMemo(() => {
    if (!sections) return [];
    return sections.filter(s => s.classId === selectedClass);
  }, [sections, selectedClass]);

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <ClipboardCheck className="h-7 w-7" />
            Attendance Management
          </h1>
          <p className="text-muted-foreground">Mark and manage student attendance</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="mark" data-testid="tab-mark-attendance">
            <ClipboardCheck className="h-4 w-4 mr-2" />
            Mark Attendance
          </TabsTrigger>
          <TabsTrigger value="reports" data-testid="tab-reports">
            <BarChart3 className="h-4 w-4 mr-2" />
            Reports
          </TabsTrigger>
        </TabsList>

        <TabsContent value="mark" className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <StatCard
              title="Total Students"
              value={stats.total}
              icon={Users}
              description={classes?.find(c => c.id === selectedClass)?.name || "Select class"}
              iconClassName="bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400"
            />
            <StatCard
              title="Present"
              value={stats.present}
              icon={CheckCircle}
              description={`${percentage}% attendance`}
              iconClassName="bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400"
            />
            <StatCard
              title="Absent"
              value={stats.absent}
              icon={XCircle}
              iconClassName="bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400"
            />
            <StatCard
              title="Late / Half Day"
              value={stats.late + stats.halfDay}
              icon={Clock}
              iconClassName="bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400"
            />
          </div>

          <Card>
            <CardHeader>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <CardTitle>Mark Attendance</CardTitle>
                  <CardDescription>Select class, section, and date to mark attendance</CardDescription>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Select value={selectedClass} onValueChange={(value) => {
                    setSelectedClass(value);
                    setSelectedSection("");
                  }}>
                    <SelectTrigger className="w-[140px]" data-testid="select-class">
                      <SelectValue placeholder="Select Class" />
                    </SelectTrigger>
                    <SelectContent>
                      {isLoadingClasses ? (
                        <SelectItem value="loading" disabled>Loading...</SelectItem>
                      ) : classes && classes.length > 0 ? (
                        classes.map((cls) => (
                          <SelectItem key={cls.id} value={cls.id}>{cls.name}</SelectItem>
                        ))
                      ) : (
                        <SelectItem value="none" disabled>No classes found</SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                  <Select value={selectedSection} onValueChange={setSelectedSection}>
                    <SelectTrigger className="w-[140px]" data-testid="select-section">
                      <SelectValue placeholder="Select Section" />
                    </SelectTrigger>
                    <SelectContent>
                      {isLoadingSections ? (
                        <SelectItem value="loading" disabled>Loading...</SelectItem>
                      ) : filteredSections.length > 0 ? (
                        filteredSections.map((sec) => (
                          <SelectItem key={sec.id} value={sec.id}>{sec.name}</SelectItem>
                        ))
                      ) : (
                        <SelectItem value="none" disabled>No sections found</SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <input
                      type="date"
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="border rounded-md px-3 py-2 text-sm bg-background"
                      data-testid="input-date"
                    />
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap items-center justify-between mb-4 pb-4 border-b gap-4">
                <div className="flex items-center gap-4">
                  <Progress value={percentage} className="w-32 h-2" />
                  <span className="text-sm font-medium">{percentage}% Present</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" onClick={markAllPresent} data-testid="button-mark-all-present">
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Mark All Present
                  </Button>
                  <Button variant="outline" onClick={markAllAbsent} data-testid="button-mark-all-absent">
                    <XCircle className="h-4 w-4 mr-2" />
                    Mark All Absent
                  </Button>
                  <Button 
                    onClick={saveAttendance} 
                    disabled={saveAttendanceMutation.isPending || filteredStudents.length === 0}
                    data-testid="button-save-attendance"
                  >
                    {saveAttendanceMutation.isPending ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4 mr-2" />
                    )}
                    Save Attendance
                  </Button>
                </div>
              </div>

              {isLoadingStudents ? (
                <div className="space-y-2">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="flex items-center justify-between p-3 rounded-lg border">
                      <div className="flex items-center gap-3">
                        <Skeleton className="h-9 w-9 rounded-full" />
                        <div className="space-y-2">
                          <Skeleton className="h-4 w-32" />
                          <Skeleton className="h-3 w-20" />
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Skeleton className="h-8 w-20" />
                        <Skeleton className="h-8 w-20" />
                        <Skeleton className="h-8 w-16" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : filteredStudents.length === 0 ? (
                <div className="text-center py-12">
                  <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium">No students found</h3>
                  <p className="text-muted-foreground">
                    {selectedClass && selectedSection 
                      ? "No students in the selected class and section"
                      : "Please select a class and section"}
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredStudents.map((student) => (
                    <div
                      key={student.id}
                      className="flex items-center justify-between p-3 rounded-lg border"
                      data-testid={`row-student-${student.id}`}
                    >
                      <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9">
                          <AvatarFallback className="bg-primary/10 text-primary text-sm">
                            {student.firstName?.charAt(0)}{student.lastName?.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{student.firstName} {student.lastName}</p>
                          <p className="text-sm text-muted-foreground">Roll No: {student.rollNo || "-"}</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {getStatusButton(student.id, "present", "Present", <CheckCircle className="h-4 w-4" />, "bg-green-600 hover:bg-green-700")}
                        {getStatusButton(student.id, "absent", "Absent", <XCircle className="h-4 w-4" />, "bg-red-600 hover:bg-red-700")}
                        {getStatusButton(student.id, "late", "Late", <Clock className="h-4 w-4" />, "bg-yellow-600 hover:bg-yellow-700")}
                        {getStatusButton(student.id, "half_day", "Half", <AlertTriangle className="h-4 w-4" />, "bg-orange-600 hover:bg-orange-700")}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports" className="space-y-6">
          <div className="flex flex-wrap justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold">Attendance Reports</h2>
              <p className="text-muted-foreground">View attendance statistics and reports</p>
            </div>
            <Button onClick={exportAttendanceReport} data-testid="button-export-report">
              <Download className="h-4 w-4 mr-2" />
              Export Report
            </Button>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <StatCard
              title="Total Days"
              value={attendanceSummary?.totalDays || 0}
              icon={Calendar}
              description="Attendance recorded"
              iconClassName="bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400"
            />
            <StatCard
              title="Classes"
              value={attendanceSummary?.classWiseStats.length || 0}
              icon={Users}
              description="With attendance data"
              iconClassName="bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400"
            />
            <StatCard
              title="Defaulters"
              value={attendanceSummary?.defaulters.length || 0}
              icon={UserX}
              description="Below 75% attendance"
              iconClassName="bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400"
            />
            <StatCard
              title="Avg Attendance"
              value={`${Math.round((attendanceSummary?.classWiseStats?.reduce((acc, stat) => acc + stat.avgAttendance, 0) || 0) / (attendanceSummary?.classWiseStats?.length || 1))}%`}
              icon={TrendingUp}
              description="Across all classes"
              iconClassName="bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400"
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Class-wise Attendance
                </CardTitle>
                <CardDescription>Monthly attendance percentage by class</CardDescription>
              </CardHeader>
              <CardContent>
                {isLoadingSummary ? (
                  <div className="space-y-3">
                    {[1, 2, 3].map(i => (
                      <div key={i} className="flex items-center gap-3">
                        <Skeleton className="h-4 w-20" />
                        <Skeleton className="h-4 flex-1" />
                        <Skeleton className="h-4 w-12" />
                      </div>
                    ))}
                  </div>
                ) : attendanceSummary?.classWiseStats.length === 0 ? (
                  <div className="text-center py-8">
                    <BarChart3 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-muted-foreground">No attendance data available</p>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Class</TableHead>
                        <TableHead>Students</TableHead>
                        <TableHead>Avg Attendance</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {attendanceSummary?.classWiseStats.map((stat) => (
                        <TableRow key={stat.classId} data-testid={`row-class-stats-${stat.classId}`}>
                          <TableCell className="font-medium">{stat.className}</TableCell>
                          <TableCell>{stat.totalStudents}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Progress value={stat.avgAttendance} className="w-20 h-2" />
                              <span className="text-sm">{stat.avgAttendance}%</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant={stat.avgAttendance >= 75 ? "default" : "destructive"}>
                              {stat.avgAttendance >= 75 ? "Good" : "Low"}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileWarning className="h-5 w-5" />
                  Defaulters List
                </CardTitle>
                <CardDescription>Students with attendance below 75%</CardDescription>
              </CardHeader>
              <CardContent>
                {isLoadingSummary ? (
                  <div className="space-y-3">
                    {[1, 2, 3].map(i => (
                      <div key={i} className="flex items-center gap-3">
                        <Skeleton className="h-9 w-9 rounded-full" />
                        <div className="space-y-1 flex-1">
                          <Skeleton className="h-4 w-32" />
                          <Skeleton className="h-3 w-20" />
                        </div>
                        <Skeleton className="h-6 w-16" />
                      </div>
                    ))}
                  </div>
                ) : attendanceSummary?.defaulters.length === 0 ? (
                  <div className="text-center py-8">
                    <CheckCircle className="h-12 w-12 mx-auto text-green-500 mb-4" />
                    <p className="font-medium text-green-600">No Defaulters</p>
                    <p className="text-muted-foreground">All students have attendance above 75%</p>
                  </div>
                ) : (
                  <div className="space-y-3 max-h-80 overflow-y-auto">
                    {attendanceSummary?.defaulters.map((defaulter) => (
                      <div 
                        key={defaulter.studentId} 
                        className="flex items-center justify-between p-3 rounded-lg border border-red-200 bg-red-50 dark:border-red-900/30 dark:bg-red-900/10"
                        data-testid={`row-defaulter-${defaulter.studentId}`}
                      >
                        <div className="flex items-center gap-3">
                          <Avatar className="h-9 w-9">
                            <AvatarFallback className="bg-red-100 text-red-600 text-sm">
                              {defaulter.studentName.split(' ').map(n => n[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{defaulter.studentName}</p>
                            <p className="text-sm text-muted-foreground">
                              {classes?.find(c => c.id === defaulter.classId)?.name || 'Unknown Class'}
                            </p>
                          </div>
                        </div>
                        <Badge variant="destructive">{defaulter.attendancePercentage}%</Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5" />
                    Student Attendance Calendar
                  </CardTitle>
                  <CardDescription>View individual student attendance history</CardDescription>
                </div>
                <Select value={selectedStudentId} onValueChange={setSelectedStudentId}>
                  <SelectTrigger className="w-[250px]" data-testid="select-student-history">
                    <SelectValue placeholder="Select a student" />
                  </SelectTrigger>
                  <SelectContent>
                    {allStudents?.map((student) => (
                      <SelectItem key={student.id} value={student.id}>
                        {student.firstName} {student.lastName} ({student.rollNo || 'No Roll'})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              {!selectedStudentId ? (
                <div className="text-center py-12">
                  <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">Select a student to view their attendance calendar</p>
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1))}
                      data-testid="button-prev-month"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <h3 className="font-semibold">
                      {calendarMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                    </h3>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1))}
                      data-testid="button-next-month"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="grid grid-cols-7 gap-1">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                      <div key={day} className="text-center text-sm font-medium text-muted-foreground py-2">
                        {day}
                      </div>
                    ))}
                    {getCalendarDays().map((date, index) => {
                      if (!date) {
                        return <div key={`empty-${index}`} className="aspect-square" />;
                      }
                      const attendanceRecord = getAttendanceForDate(date);
                      const statusColors: Record<string, string> = {
                        present: 'bg-green-500',
                        absent: 'bg-red-500',
                        late: 'bg-yellow-500',
                        half_day: 'bg-orange-500',
                        holiday: 'bg-gray-400',
                      };
                      return (
                        <div
                          key={date.toISOString()}
                          className="aspect-square flex flex-col items-center justify-center border rounded-md text-sm relative"
                          data-testid={`calendar-day-${date.getDate()}`}
                        >
                          <span>{date.getDate()}</span>
                          {attendanceRecord && (
                            <div className={`w-2 h-2 rounded-full mt-1 ${statusColors[attendanceRecord.status] || 'bg-gray-300'}`} />
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap gap-4 mt-4 justify-center">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-green-500" />
                      <span className="text-sm">Present</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-red-500" />
                      <span className="text-sm">Absent</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-yellow-500" />
                      <span className="text-sm">Late</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-orange-500" />
                      <span className="text-sm">Half Day</span>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
