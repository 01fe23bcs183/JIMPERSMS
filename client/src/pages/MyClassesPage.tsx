import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useLocation } from "wouter";
import { format } from "date-fns";
import {
  Users,
  BookOpen,
  Clock,
  Calendar,
  ClipboardCheck,
  PlusCircle,
  GraduationCap,
  FileText,
  ChevronRight,
} from "lucide-react";
import type { Student } from "@shared/schema";

interface TeacherClass {
  classId: string;
  className: string;
  sectionId: string;
  sectionName: string;
  subjects: Array<{ id: string; name: string }>;
  studentCount: number;
  nextScheduledClass: { dayOfWeek: number; startTime: string; endTime: string } | null;
  recentHomework: Array<{ id: string; title: string; submissionDate: string }>;
}

interface ScheduleEntry {
  id: string;
  classId: string;
  className: string;
  sectionId: string;
  sectionName: string;
  subjectId: string;
  subjectName: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  roomNumber: string | null;
}

const DAYS_OF_WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function getDayName(dayOfWeek: number): string {
  return DAYS_OF_WEEK[dayOfWeek - 1] || "Unknown";
}

function formatTime(time: string): string {
  const [hours, minutes] = time.split(":");
  const h = parseInt(hours);
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 || 12;
  return `${h12}:${minutes} ${ampm}`;
}

export default function MyClassesPage() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [selectedClass, setSelectedClass] = useState<TeacherClass | null>(null);
  const [activeTab, setActiveTab] = useState("classes");

  const { data: myClasses, isLoading: loadingClasses } = useQuery<TeacherClass[]>({
    queryKey: ["/api/teacher/my-classes"],
  });

  const { data: mySchedule, isLoading: loadingSchedule } = useQuery<ScheduleEntry[]>({
    queryKey: ["/api/teacher/my-schedule"],
  });

  const { data: classStudents, isLoading: loadingStudents } = useQuery<Student[]>({
    queryKey: ["/api/teacher/class-students", selectedClass?.classId, selectedClass?.sectionId],
    enabled: !!selectedClass,
    queryFn: async () => {
      const res = await fetch(`/api/teacher/class-students/${selectedClass?.classId}/${selectedClass?.sectionId}`);
      if (!res.ok) throw new Error("Failed to fetch students");
      return res.json();
    },
  });

  const handleTakeAttendance = (classId: string, sectionId: string) => {
    navigate(`/attendance?classId=${classId}&sectionId=${sectionId}`);
  };

  const handleAssignHomework = () => {
    navigate("/homework");
  };

  const getScheduleByDay = (day: number) => {
    return mySchedule
      ?.filter((entry) => entry.dayOfWeek === day)
      .sort((a, b) => a.startTime.localeCompare(b.startTime)) || [];
  };

  if (loadingClasses || loadingSchedule) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-48" />
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-64" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <GraduationCap className="h-6 w-6" />
            My Classes
          </h1>
          <p className="text-muted-foreground">
            Welcome, {user?.firstName}! Manage your assigned classes and schedule.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handleAssignHomework} data-testid="button-assign-homework">
            <PlusCircle className="h-4 w-4 mr-2" />
            Assign Homework
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList>
          <TabsTrigger value="classes" data-testid="tab-classes">
            <Users className="h-4 w-4 mr-2" />
            My Classes
          </TabsTrigger>
          <TabsTrigger value="schedule" data-testid="tab-schedule">
            <Calendar className="h-4 w-4 mr-2" />
            Weekly Schedule
          </TabsTrigger>
        </TabsList>

        <TabsContent value="classes" className="mt-6">
          {myClasses?.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <GraduationCap className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-lg font-medium">No classes assigned</p>
                <p className="text-muted-foreground text-sm">
                  Contact your administrator to get classes assigned.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {myClasses?.map((classData) => (
                <Card
                  key={`${classData.classId}-${classData.sectionId}`}
                  className="hover-elevate cursor-pointer transition-all"
                  onClick={() => setSelectedClass(classData)}
                  data-testid={`card-class-${classData.classId}-${classData.sectionId}`}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between gap-2">
                      <CardTitle className="text-lg">
                        {classData.className} - {classData.sectionName}
                      </CardTitle>
                      <ChevronRight className="h-5 w-5 text-muted-foreground" />
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center gap-2 text-sm">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span>{classData.studentCount} Students</span>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <BookOpen className="h-4 w-4" />
                        <span>Subjects</span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {classData.subjects.map((subject) => (
                          <Badge key={subject.id} variant="secondary" className="text-xs">
                            {subject.name}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    {classData.nextScheduledClass && (
                      <div className="flex items-center gap-2 text-sm">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span>
                          Next: {getDayName(classData.nextScheduledClass.dayOfWeek)}{" "}
                          {formatTime(classData.nextScheduledClass.startTime)}
                        </span>
                      </div>
                    )}

                    <div className="pt-3 border-t flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleTakeAttendance(classData.classId, classData.sectionId);
                        }}
                        data-testid={`button-attendance-${classData.classId}-${classData.sectionId}`}
                      >
                        <ClipboardCheck className="h-4 w-4 mr-1" />
                        Attendance
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="schedule" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Weekly Timetable
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {DAYS_OF_WEEK.map((day, index) => {
                  const dayNumber = index + 1;
                  const daySchedule = getScheduleByDay(dayNumber);
                  
                  return (
                    <Card key={day} className="overflow-hidden">
                      <CardHeader className="py-3 bg-muted/50">
                        <CardTitle className="text-sm font-medium">{day}</CardTitle>
                      </CardHeader>
                      <CardContent className="p-0">
                        {daySchedule.length === 0 ? (
                          <div className="p-4 text-sm text-muted-foreground text-center">
                            No classes scheduled
                          </div>
                        ) : (
                          <div className="divide-y">
                            {daySchedule.map((entry) => (
                              <div
                                key={entry.id}
                                className="p-3 space-y-1"
                                data-testid={`schedule-entry-${entry.id}`}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-medium text-sm">
                                    {entry.className} - {entry.sectionName}
                                  </span>
                                  {entry.roomNumber && (
                                    <Badge variant="outline" className="text-xs">
                                      {entry.roomNumber}
                                    </Badge>
                                  )}
                                </div>
                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                  <Clock className="h-3 w-3" />
                                  {formatTime(entry.startTime)} - {formatTime(entry.endTime)}
                                </div>
                                <Badge variant="secondary" className="text-xs">
                                  {entry.subjectName}
                                </Badge>
                              </div>
                            ))}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={!!selectedClass} onOpenChange={(open) => !open && setSelectedClass(null)}>
        <DialogContent className="max-w-3xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5" />
              {selectedClass?.className} - {selectedClass?.sectionName}
            </DialogTitle>
          </DialogHeader>
          
          <Tabs defaultValue="students" className="w-full">
            <TabsList className="mb-4">
              <TabsTrigger value="students" data-testid="tab-modal-students">
                <Users className="h-4 w-4 mr-2" />
                Students ({selectedClass?.studentCount})
              </TabsTrigger>
              <TabsTrigger value="homework" data-testid="tab-modal-homework">
                <FileText className="h-4 w-4 mr-2" />
                Recent Homework
              </TabsTrigger>
            </TabsList>

            <TabsContent value="students">
              <ScrollArea className="h-[400px]">
                {loadingStudents ? (
                  <div className="space-y-3">
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} className="h-16 w-full" />
                    ))}
                  </div>
                ) : classStudents?.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <Users className="h-12 w-12 text-muted-foreground mb-4" />
                    <p className="text-muted-foreground">No students in this class</p>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Student</TableHead>
                        <TableHead>Roll No</TableHead>
                        <TableHead>Admission No</TableHead>
                        <TableHead>Contact</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {classStudents?.map((student) => (
                        <TableRow key={student.id} data-testid={`row-student-${student.id}`}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar className="h-9 w-9">
                                <AvatarFallback>
                                  {student.firstName?.[0]}{student.lastName?.[0]}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="font-medium">
                                  {student.firstName} {student.lastName}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {student.email}
                                </p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>{student.rollNo || "-"}</TableCell>
                          <TableCell>{student.admissionNo || "-"}</TableCell>
                          <TableCell>{student.phone || "-"}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </ScrollArea>
            </TabsContent>

            <TabsContent value="homework">
              <ScrollArea className="h-[400px]">
                {selectedClass?.recentHomework.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                    <p className="text-muted-foreground">No homework assigned yet</p>
                    <Button
                      variant="outline"
                      className="mt-4"
                      onClick={() => {
                        setSelectedClass(null);
                        handleAssignHomework();
                      }}
                      data-testid="button-assign-first-homework"
                    >
                      <PlusCircle className="h-4 w-4 mr-2" />
                      Assign Homework
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {selectedClass?.recentHomework.map((hw) => (
                      <Card key={hw.id} data-testid={`card-homework-${hw.id}`}>
                        <CardContent className="p-4 flex items-center justify-between gap-4">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-md bg-primary/10 flex items-center justify-center">
                              <FileText className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                              <p className="font-medium">{hw.title}</p>
                              <p className="text-xs text-muted-foreground">
                                Due: {format(new Date(hw.submissionDate), "MMM dd, yyyy")}
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </TabsContent>
          </Tabs>

          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button
              variant="outline"
              onClick={() => {
                if (selectedClass) {
                  handleTakeAttendance(selectedClass.classId, selectedClass.sectionId);
                }
              }}
              data-testid="button-modal-attendance"
            >
              <ClipboardCheck className="h-4 w-4 mr-2" />
              Take Attendance
            </Button>
            <Button
              onClick={() => {
                setSelectedClass(null);
                handleAssignHomework();
              }}
              data-testid="button-modal-homework"
            >
              <PlusCircle className="h-4 w-4 mr-2" />
              Assign Homework
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
