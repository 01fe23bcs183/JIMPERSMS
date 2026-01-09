import { useState, useEffect, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Student } from "@shared/schema";

type AttendanceStatus = "present" | "absent" | "late" | "half_day";

export default function AttendancePage() {
  const { toast } = useToast();
  const [selectedClass, setSelectedClass] = useState("10");
  const [selectedSection, setSelectedSection] = useState("A");
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendance, setAttendance] = useState<Record<string, AttendanceStatus>>({});

  const { data: allStudents, isLoading: isLoadingStudents } = useQuery<Student[]>({
    queryKey: ["/api/students"],
  });

  const filteredStudents = useMemo(() => {
    if (!allStudents) return [];
    return allStudents.filter(
      (student) => student.classId === selectedClass && student.sectionId === selectedSection
    );
  }, [allStudents, selectedClass, selectedSection]);

  useEffect(() => {
    if (filteredStudents.length > 0) {
      const initialAttendance = Object.fromEntries(
        filteredStudents.map((s) => [s.id, "present" as AttendanceStatus])
      );
      setAttendance(initialAttendance);
    }
  }, [filteredStudents]);

  const stats = useMemo(() => {
    const total = filteredStudents.length;
    const present = Object.values(attendance).filter((s) => s === "present").length;
    const absent = Object.values(attendance).filter((s) => s === "absent").length;
    const late = Object.values(attendance).filter((s) => s === "late").length;
    return { total, present, absent, late };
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
      toast({
        title: "Attendance Saved",
        description: `Attendance for Class ${selectedClass}-${selectedSection} has been saved for ${selectedDate}`,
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

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <ClipboardCheck className="h-7 w-7" />
            Attendance
          </h1>
          <p className="text-muted-foreground">Mark and manage student attendance</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Students"
          value={stats.total}
          icon={Users}
          description={`Class ${selectedClass}-${selectedSection}`}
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
          title="Late"
          value={stats.late}
          icon={Clock}
          iconClassName="bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400"
        />
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <CardTitle>Mark Attendance</CardTitle>
              <CardDescription>Select class and date to mark attendance</CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              <Select value={selectedClass} onValueChange={setSelectedClass}>
                <SelectTrigger className="w-[100px]" data-testid="select-class">
                  <SelectValue placeholder="Class" />
                </SelectTrigger>
                <SelectContent>
                  {["8", "9", "10", "11", "12"].map((cls) => (
                    <SelectItem key={cls} value={cls}>Class {cls}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={selectedSection} onValueChange={setSelectedSection}>
                <SelectTrigger className="w-[100px]" data-testid="select-section">
                  <SelectValue placeholder="Section" />
                </SelectTrigger>
                <SelectContent>
                  {["A", "B", "C", "D"].map((sec) => (
                    <SelectItem key={sec} value={sec}>{sec}</SelectItem>
                  ))}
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
          <div className="flex items-center justify-between mb-4 pb-4 border-b">
            <div className="flex items-center gap-4">
              <Progress value={percentage} className="w-32 h-2" />
              <span className="text-sm font-medium">{percentage}% Present</span>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={markAllPresent} data-testid="button-mark-all-present">
                <CheckCircle className="h-4 w-4 mr-2" />
                Mark All Present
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
              <p className="text-muted-foreground">No students in Class {selectedClass}-{selectedSection}</p>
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
    </div>
  );
}
