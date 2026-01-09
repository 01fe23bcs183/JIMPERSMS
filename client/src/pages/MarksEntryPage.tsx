import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation, useSearch } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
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
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  ClipboardList,
  Save,
  ArrowLeft,
  Loader2,
  Users,
  BookOpen,
  GraduationCap,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Exam, Student, Subject, Class, ExamMarks } from "@shared/schema";

interface MarkEntry {
  studentId: string;
  marksObtained: string;
  isAbsent: boolean;
  remarks: string;
  existingId?: string;
}

export default function MarksEntryPage() {
  const [, navigate] = useLocation();
  const searchParams = new URLSearchParams(useSearch());
  const initialExamId = searchParams.get("examId") || "";

  const [selectedExamId, setSelectedExamId] = useState(initialExamId);
  const [selectedClassId, setSelectedClassId] = useState("");
  const [selectedSubjectId, setSelectedSubjectId] = useState("");
  const [maxMarks, setMaxMarks] = useState("100");
  const [marksData, setMarksData] = useState<Record<string, MarkEntry>>({});

  const { toast } = useToast();

  const { data: exams, isLoading: examsLoading } = useQuery<Exam[]>({
    queryKey: ["/api/exams"],
  });

  const { data: classes, isLoading: classesLoading } = useQuery<Class[]>({
    queryKey: ["/api/classes"],
  });

  const { data: subjects, isLoading: subjectsLoading } = useQuery<Subject[]>({
    queryKey: ["/api/subjects"],
  });

  const { data: students, isLoading: studentsLoading } = useQuery<Student[]>({
    queryKey: ["/api/students"],
  });

  const { data: existingMarks, isLoading: marksLoading } = useQuery<ExamMarks[]>({
    queryKey: ["/api/exam-marks", selectedExamId, selectedSubjectId],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (selectedExamId) params.append("examId", selectedExamId);
      if (selectedSubjectId) params.append("subjectId", selectedSubjectId);
      const res = await fetch(`/api/exam-marks?${params.toString()}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch marks");
      return res.json();
    },
    enabled: !!selectedExamId && !!selectedSubjectId,
  });

  const filteredStudents = useMemo(() => {
    if (!students || !selectedClassId) return [];
    return students.filter((s) => s.classId === selectedClassId && s.isActive);
  }, [students, selectedClassId]);

  useMemo(() => {
    if (!existingMarks || !filteredStudents.length) return;

    const newMarksData: Record<string, MarkEntry> = {};
    filteredStudents.forEach((student) => {
      const existingMark = existingMarks.find((m) => m.studentId === student.id);
      newMarksData[student.id] = {
        studentId: student.id,
        marksObtained: existingMark?.marksObtained || "",
        isAbsent: existingMark?.isAbsent || false,
        remarks: existingMark?.remarks || "",
        existingId: existingMark?.id,
      };
    });
    setMarksData(newMarksData);
  }, [existingMarks, filteredStudents]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const marksToSave = Object.values(marksData)
        .filter((m) => m.marksObtained || m.isAbsent)
        .map((m) => ({
          examId: selectedExamId,
          studentId: m.studentId,
          subjectId: selectedSubjectId,
          marksObtained: m.isAbsent ? null : m.marksObtained,
          isAbsent: m.isAbsent,
          remarks: m.remarks || null,
        }));

      if (marksToSave.length === 0) {
        throw new Error("No marks to save");
      }

      const response = await apiRequest("POST", "/api/exam-marks", { marks: marksToSave });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/exam-marks"] });
      toast({
        title: "Marks Saved",
        description: "All marks have been saved successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to save marks.",
        variant: "destructive",
      });
    },
  });

  const updateMarkEntry = (studentId: string, field: keyof MarkEntry, value: string | boolean) => {
    setMarksData((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [field]: value,
        ...(field === "isAbsent" && value ? { marksObtained: "" } : {}),
      },
    }));
  };

  const calculatePercentage = (marks: string) => {
    const obtained = parseFloat(marks);
    const max = parseFloat(maxMarks);
    if (isNaN(obtained) || isNaN(max) || max === 0) return "-";
    return `${((obtained / max) * 100).toFixed(1)}%`;
  };

  const selectedExam = exams?.find((e) => e.id === selectedExamId);
  const selectedClass = classes?.find((c) => c.id === selectedClassId);
  const selectedSubject = subjects?.find((s) => s.id === selectedSubjectId);

  const isLoading = examsLoading || classesLoading || subjectsLoading;
  const canShowStudents = selectedExamId && selectedClassId && selectedSubjectId;

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate("/exams")} data-testid="button-back">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <ClipboardList className="h-7 w-7" />
              Marks Entry
            </h1>
            <p className="text-muted-foreground">Enter and manage exam marks for students</p>
          </div>
        </div>
        {canShowStudents && filteredStudents.length > 0 && (
          <Button
            onClick={() => saveMutation.mutate()}
            disabled={saveMutation.isPending}
            data-testid="button-save-marks"
          >
            {saveMutation.isPending ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Save className="h-4 w-4 mr-2" />
            )}
            Save All Marks
          </Button>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Select Exam Details</CardTitle>
          <CardDescription>Choose the exam, class, and subject to enter marks</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-10" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <BookOpen className="h-4 w-4" />
                  Exam
                </label>
                <Select value={selectedExamId} onValueChange={setSelectedExamId}>
                  <SelectTrigger data-testid="select-exam">
                    <SelectValue placeholder="Select exam" />
                  </SelectTrigger>
                  <SelectContent>
                    {(exams || []).map((exam) => (
                      <SelectItem key={exam.id} value={exam.id}>
                        {exam.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <GraduationCap className="h-4 w-4" />
                  Class
                </label>
                <Select value={selectedClassId} onValueChange={setSelectedClassId}>
                  <SelectTrigger data-testid="select-class">
                    <SelectValue placeholder="Select class" />
                  </SelectTrigger>
                  <SelectContent>
                    {(classes || []).map((cls) => (
                      <SelectItem key={cls.id} value={cls.id}>
                        {cls.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <BookOpen className="h-4 w-4" />
                  Subject
                </label>
                <Select value={selectedSubjectId} onValueChange={setSelectedSubjectId}>
                  <SelectTrigger data-testid="select-subject">
                    <SelectValue placeholder="Select subject" />
                  </SelectTrigger>
                  <SelectContent>
                    {(subjects || []).map((subject) => (
                      <SelectItem key={subject.id} value={subject.id}>
                        {subject.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Max Marks</label>
                <Input
                  type="number"
                  value={maxMarks}
                  onChange={(e) => setMaxMarks(e.target.value)}
                  placeholder="100"
                  data-testid="input-max-marks"
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {canShowStudents && (
        <Card>
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Student Marks
                </CardTitle>
                <CardDescription>
                  {selectedExam?.name} - {selectedClass?.name} - {selectedSubject?.name}
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline">
                  {filteredStudents.length} Students
                </Badge>
                <Badge variant="secondary">
                  Max: {maxMarks} marks
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {studentsLoading || marksLoading ? (
              <MarksTableSkeleton />
            ) : filteredStudents.length === 0 ? (
              <div className="text-center py-12">
                <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium">No students found</h3>
                <p className="text-muted-foreground">No students enrolled in this class</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12">#</TableHead>
                      <TableHead>Student</TableHead>
                      <TableHead>Roll No</TableHead>
                      <TableHead className="w-32">Marks Obtained</TableHead>
                      <TableHead className="w-24">Absent</TableHead>
                      <TableHead className="w-24">Percentage</TableHead>
                      <TableHead>Remarks</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredStudents.map((student, index) => {
                      const markEntry = marksData[student.id] || {
                        studentId: student.id,
                        marksObtained: "",
                        isAbsent: false,
                        remarks: "",
                      };
                      return (
                        <TableRow key={student.id} data-testid={`row-student-mark-${student.id}`}>
                          <TableCell className="text-muted-foreground">{index + 1}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar className="h-8 w-8">
                                <AvatarFallback className="bg-primary/10 text-primary text-sm">
                                  {student.firstName?.charAt(0)}{student.lastName?.charAt(0)}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="font-medium">{student.firstName} {student.lastName}</p>
                                <p className="text-xs text-muted-foreground">{student.admissionNo}</p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>{student.rollNo || "-"}</TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              min="0"
                              max={maxMarks}
                              value={markEntry.marksObtained}
                              onChange={(e) => updateMarkEntry(student.id, "marksObtained", e.target.value)}
                              disabled={markEntry.isAbsent}
                              className="w-24"
                              placeholder="0"
                              data-testid={`input-marks-${student.id}`}
                            />
                          </TableCell>
                          <TableCell>
                            <Checkbox
                              checked={markEntry.isAbsent}
                              onCheckedChange={(checked) => 
                                updateMarkEntry(student.id, "isAbsent", checked as boolean)
                              }
                              data-testid={`checkbox-absent-${student.id}`}
                            />
                          </TableCell>
                          <TableCell>
                            {markEntry.isAbsent ? (
                              <Badge variant="destructive">AB</Badge>
                            ) : markEntry.marksObtained ? (
                              <span className="font-mono text-sm">
                                {calculatePercentage(markEntry.marksObtained)}
                              </span>
                            ) : (
                              <span className="text-muted-foreground">-</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <Input
                              value={markEntry.remarks}
                              onChange={(e) => updateMarkEntry(student.id, "remarks", e.target.value)}
                              className="w-40"
                              placeholder="Optional"
                              data-testid={`input-remarks-${student.id}`}
                            />
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {!canShowStudents && (
        <Card>
          <CardContent className="py-12">
            <div className="text-center">
              <ClipboardList className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium">Select Exam Details</h3>
              <p className="text-muted-foreground">
                Choose an exam, class, and subject to start entering marks
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function MarksTableSkeleton() {
  return (
    <div className="space-y-4">
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="flex items-center gap-4 p-4">
          <Skeleton className="h-4 w-8" />
          <Skeleton className="h-8 w-8 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-24" />
          </div>
          <Skeleton className="h-4 w-12" />
          <Skeleton className="h-8 w-24" />
          <Skeleton className="h-4 w-6" />
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-8 w-40" />
        </div>
      ))}
    </div>
  );
}
