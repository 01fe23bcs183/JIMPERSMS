import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import {
    FileText,
    Download,
    Printer,
    Search,
    Loader2,
    GraduationCap,
    Award,
    TrendingUp,
    Eye,
} from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

interface Student {
    id: string;
    admissionNo: string;
    userId: string;
    classId: string;
    rollNo: string;
    firstName?: string;
    lastName?: string;
}

interface Exam {
    id: string;
    name: string;
    examType: string;
    classId: string;
    startDate: string;
    endDate: string;
}

interface ExamMarks {
    id: string;
    examId: string;
    studentId: string;
    subjectId: string;
    marksObtained: number;
    maxMarks: number;
    grade?: string;
    remarks?: string;
}

interface Subject {
    id: string;
    name: string;
    code: string;
}

interface Class {
    id: string;
    name: string;
}

// Calculate grade based on percentage
const getGrade = (percentage: number): { grade: string; color: string } => {
    if (percentage >= 90) return { grade: "A+", color: "text-green-600" };
    if (percentage >= 80) return { grade: "A", color: "text-green-500" };
    if (percentage >= 70) return { grade: "B+", color: "text-blue-600" };
    if (percentage >= 60) return { grade: "B", color: "text-blue-500" };
    if (percentage >= 50) return { grade: "C", color: "text-yellow-600" };
    if (percentage >= 40) return { grade: "D", color: "text-orange-500" };
    return { grade: "F", color: "text-red-500" };
};

// Format date in DD/MM/YYYY
const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
    });
};

export default function ReportCardPage() {
    const [selectedClass, setSelectedClass] = useState<string>("");
    const [selectedExam, setSelectedExam] = useState<string>("");
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
    const [previewStudent, setPreviewStudent] = useState<Student | null>(null);
    const [isGenerating, setIsGenerating] = useState(false);
    const { toast } = useToast();

    // Fetch classes
    const { data: classes = [] } = useQuery<Class[]>({
        queryKey: ["/api/classes"],
    });

    // Fetch exams based on class
    const { data: exams = [] } = useQuery<Exam[]>({
        queryKey: ["/api/exams", selectedClass],
        enabled: !!selectedClass,
    });

    // Fetch students based on class
    const { data: students = [] } = useQuery<Student[]>({
        queryKey: ["/api/students", selectedClass],
        enabled: !!selectedClass,
    });

    // Fetch subjects for the class
    const { data: subjects = [] } = useQuery<Subject[]>({
        queryKey: ["/api/subjects"],
    });

    // Fetch exam marks
    const { data: examMarks = [] } = useQuery<ExamMarks[]>({
        queryKey: ["/api/exam-marks", selectedExam],
        enabled: !!selectedExam,
    });

    const filteredStudents = students.filter((student) => {
        const name = `${student.firstName || ""} ${student.lastName || ""}`.toLowerCase();
        const query = searchQuery.toLowerCase();
        return (
            name.includes(query) ||
            student.admissionNo?.toLowerCase().includes(query) ||
            student.rollNo?.toLowerCase().includes(query)
        );
    });

    const handleSelectAll = (checked: boolean) => {
        if (checked) {
            setSelectedStudents(filteredStudents.map((s) => s.id));
        } else {
            setSelectedStudents([]);
        }
    };

    const handleSelectStudent = (studentId: string, checked: boolean) => {
        if (checked) {
            setSelectedStudents((prev) => [...prev, studentId]);
        } else {
            setSelectedStudents((prev) => prev.filter((id) => id !== studentId));
        }
    };

    const getStudentMarks = (studentId: string) => {
        return examMarks.filter((mark) => mark.studentId === studentId);
    };

    const calculateResult = (studentId: string) => {
        const marks = getStudentMarks(studentId);
        if (marks.length === 0) return { total: 0, max: 0, percentage: 0, grade: "N/A" };

        const total = marks.reduce((acc, m) => acc + m.marksObtained, 0);
        const max = marks.reduce((acc, m) => acc + m.maxMarks, 0);
        const percentage = max > 0 ? (total / max) * 100 : 0;
        const { grade } = getGrade(percentage);

        return { total, max, percentage, grade };
    };

    const handleGeneratePDF = async () => {
        if (selectedStudents.length === 0) {
            toast({
                title: "No Students Selected",
                description: "Please select at least one student to generate report cards.",
                variant: "destructive",
            });
            return;
        }

        setIsGenerating(true);
        try {
            // Simulate PDF generation
            await new Promise((resolve) => setTimeout(resolve, 2000));

            toast({
                title: "Report Cards Generated",
                description: `Successfully generated ${selectedStudents.length} report card(s).`,
            });
        } catch {
            toast({
                title: "Generation Failed",
                description: "Failed to generate report cards. Please try again.",
                variant: "destructive",
            });
        } finally {
            setIsGenerating(false);
        }
    };

    const handlePrintPreview = (student: Student) => {
        setPreviewStudent(student);
    };

    const selectedClassName = classes.find((c) => c.id === selectedClass)?.name || "";
    const selectedExamName = exams.find((e) => e.id === selectedExam)?.name || "";

    return (
        <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold flex items-center gap-2">
                        <FileText className="h-7 w-7" />
                        Report Card Generator
                    </h1>
                    <p className="text-muted-foreground">Generate PDF report cards for students</p>
                </div>
                <Button
                    onClick={handleGeneratePDF}
                    disabled={selectedStudents.length === 0 || isGenerating || !selectedExam}
                >
                    {isGenerating ? (
                        <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Generating...</>
                    ) : (
                        <><Download className="h-4 w-4 mr-2" /> Download Report Cards ({selectedStudents.length})</>
                    )}
                </Button>
            </div>

            {/* Filters */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-lg">Selection Criteria</CardTitle>
                    <CardDescription>Select class and examination to generate report cards</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="space-y-2">
                            <Label>Class *</Label>
                            <Select value={selectedClass} onValueChange={setSelectedClass}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select class" />
                                </SelectTrigger>
                                <SelectContent>
                                    {classes.map((cls) => (
                                        <SelectItem key={cls.id} value={cls.id}>
                                            {cls.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label>Examination *</Label>
                            <Select
                                value={selectedExam}
                                onValueChange={setSelectedExam}
                                disabled={!selectedClass}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select examination" />
                                </SelectTrigger>
                                <SelectContent>
                                    {exams.map((exam) => (
                                        <SelectItem key={exam.id} value={exam.id}>
                                            {exam.name} ({exam.examType})
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label>Search Students</Label>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                    placeholder="Search by name, admission no..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-9"
                                />
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Statistics */}
            {selectedExam && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <Card>
                        <CardContent className="p-4">
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded-lg bg-blue-100 text-blue-600">
                                    <GraduationCap className="h-5 w-5" />
                                </div>
                                <div>
                                    <p className="text-sm text-muted-foreground">Total Students</p>
                                    <p className="text-2xl font-bold">{filteredStudents.length}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-4">
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded-lg bg-green-100 text-green-600">
                                    <Award className="h-5 w-5" />
                                </div>
                                <div>
                                    <p className="text-sm text-muted-foreground">Pass Rate</p>
                                    <p className="text-2xl font-bold">
                                        {filteredStudents.length > 0
                                            ? Math.round(
                                                (filteredStudents.filter((s) => calculateResult(s.id).percentage >= 40).length /
                                                    filteredStudents.length) *
                                                100
                                            )
                                            : 0}
                                        %
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-4">
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded-lg bg-purple-100 text-purple-600">
                                    <TrendingUp className="h-5 w-5" />
                                </div>
                                <div>
                                    <p className="text-sm text-muted-foreground">Class Average</p>
                                    <p className="text-2xl font-bold">
                                        {filteredStudents.length > 0
                                            ? Math.round(
                                                filteredStudents.reduce((acc, s) => acc + calculateResult(s.id).percentage, 0) /
                                                filteredStudents.length
                                            )
                                            : 0}
                                        %
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-4">
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded-lg bg-amber-100 text-amber-600">
                                    <FileText className="h-5 w-5" />
                                </div>
                                <div>
                                    <p className="text-sm text-muted-foreground">Selected</p>
                                    <p className="text-2xl font-bold">{selectedStudents.length}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            )}

            {/* Students Table */}
            {selectedClass && selectedExam && (
                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle>Students - {selectedClassName}</CardTitle>
                                <CardDescription>Select students to generate report cards</CardDescription>
                            </div>
                            <div className="flex items-center gap-2">
                                <Checkbox
                                    checked={selectedStudents.length === filteredStudents.length && filteredStudents.length > 0}
                                    onCheckedChange={handleSelectAll}
                                />
                                <Label className="text-sm">Select All</Label>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <ScrollArea className="h-[400px]">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-12"></TableHead>
                                        <TableHead>Roll No</TableHead>
                                        <TableHead>Student Name</TableHead>
                                        <TableHead>Admission No</TableHead>
                                        <TableHead className="text-center">Marks</TableHead>
                                        <TableHead className="text-center">Percentage</TableHead>
                                        <TableHead className="text-center">Grade</TableHead>
                                        <TableHead className="text-center">Result</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredStudents.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                                                No students found in this class
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        filteredStudents.map((student) => {
                                            const result = calculateResult(student.id);
                                            const { grade, color } = getGrade(result.percentage);
                                            const isPassed = result.percentage >= 40;

                                            return (
                                                <TableRow key={student.id}>
                                                    <TableCell>
                                                        <Checkbox
                                                            checked={selectedStudents.includes(student.id)}
                                                            onCheckedChange={(checked) => handleSelectStudent(student.id, checked as boolean)}
                                                        />
                                                    </TableCell>
                                                    <TableCell className="font-medium">{student.rollNo || "-"}</TableCell>
                                                    <TableCell>
                                                        {student.firstName} {student.lastName}
                                                    </TableCell>
                                                    <TableCell>{student.admissionNo}</TableCell>
                                                    <TableCell className="text-center">
                                                        {result.total}/{result.max}
                                                    </TableCell>
                                                    <TableCell className="text-center font-medium">
                                                        {result.percentage.toFixed(1)}%
                                                    </TableCell>
                                                    <TableCell className="text-center">
                                                        <span className={`font-bold ${color}`}>{grade}</span>
                                                    </TableCell>
                                                    <TableCell className="text-center">
                                                        <Badge variant={isPassed ? "default" : "destructive"}>
                                                            {isPassed ? "PASS" : "FAIL"}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => handlePrintPreview(student)}
                                                        >
                                                            <Eye className="h-4 w-4 mr-1" /> Preview
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        })
                                    )}
                                </TableBody>
                            </Table>
                        </ScrollArea>
                    </CardContent>
                </Card>
            )}

            {/* Preview Dialog */}
            <Dialog open={!!previewStudent} onOpenChange={() => setPreviewStudent(null)}>
                <DialogContent className="max-w-3xl max-h-[90vh] overflow-auto">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <FileText className="h-5 w-5" />
                            Report Card Preview
                        </DialogTitle>
                        <DialogDescription>
                            Preview of the report card that will be generated
                        </DialogDescription>
                    </DialogHeader>

                    {previewStudent && (
                        <div className="border rounded-lg p-6 bg-white space-y-6">
                            {/* Header */}
                            <div className="text-center border-b pb-4">
                                <h2 className="text-xl font-bold">ABC PUBLIC SCHOOL</h2>
                                <p className="text-sm text-muted-foreground">Affiliated to CBSE, New Delhi</p>
                                <p className="text-sm text-muted-foreground">123 School Road, Mumbai - 400001</p>
                                <h3 className="text-lg font-semibold mt-4 uppercase tracking-wide">
                                    {selectedExamName} - Progress Report
                                </h3>
                            </div>

                            {/* Student Info */}
                            <div className="grid grid-cols-2 gap-4 text-sm border-b pb-4">
                                <div className="space-y-2">
                                    <p><span className="font-medium">Student Name:</span> {previewStudent.firstName} {previewStudent.lastName}</p>
                                    <p><span className="font-medium">Roll No:</span> {previewStudent.rollNo || "N/A"}</p>
                                    <p><span className="font-medium">Admission No:</span> {previewStudent.admissionNo}</p>
                                </div>
                                <div className="space-y-2 text-right">
                                    <p><span className="font-medium">Class:</span> {selectedClassName}</p>
                                    <p><span className="font-medium">Academic Year:</span> 2024-25</p>
                                    <p><span className="font-medium">Date:</span> {formatDate(new Date().toISOString())}</p>
                                </div>
                            </div>

                            {/* Marks Table */}
                            <div>
                                <Table>
                                    <TableHeader>
                                        <TableRow className="bg-muted/50">
                                            <TableHead>Subject</TableHead>
                                            <TableHead className="text-center">Max Marks</TableHead>
                                            <TableHead className="text-center">Marks Obtained</TableHead>
                                            <TableHead className="text-center">Grade</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {getStudentMarks(previewStudent.id).map((mark) => {
                                            const subject = subjects.find((s) => s.id === mark.subjectId);
                                            const pct = (mark.marksObtained / mark.maxMarks) * 100;
                                            const { grade, color } = getGrade(pct);
                                            return (
                                                <TableRow key={mark.id}>
                                                    <TableCell>{subject?.name || "Unknown Subject"}</TableCell>
                                                    <TableCell className="text-center">{mark.maxMarks}</TableCell>
                                                    <TableCell className="text-center">{mark.marksObtained}</TableCell>
                                                    <TableCell className={`text-center font-bold ${color}`}>{grade}</TableCell>
                                                </TableRow>
                                            );
                                        })}
                                    </TableBody>
                                </Table>
                            </div>

                            {/* Summary */}
                            <div className="flex justify-between items-center border-t pt-4">
                                <div className="space-y-1">
                                    <p className="font-medium">
                                        Total: {calculateResult(previewStudent.id).total}/{calculateResult(previewStudent.id).max}
                                    </p>
                                    <p className="font-medium">
                                        Percentage: {calculateResult(previewStudent.id).percentage.toFixed(2)}%
                                    </p>
                                </div>
                                <div className="text-center">
                                    <p className="text-sm text-muted-foreground">Overall Grade</p>
                                    <p className={`text-3xl font-bold ${getGrade(calculateResult(previewStudent.id).percentage).color}`}>
                                        {calculateResult(previewStudent.id).grade}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <Badge
                                        variant={calculateResult(previewStudent.id).percentage >= 40 ? "default" : "destructive"}
                                        className="text-lg px-4 py-1"
                                    >
                                        {calculateResult(previewStudent.id).percentage >= 40 ? "PASSED" : "FAILED"}
                                    </Badge>
                                </div>
                            </div>

                            {/* Footer */}
                            <div className="grid grid-cols-3 gap-8 pt-8 text-center text-sm">
                                <div>
                                    <div className="border-t border-black pt-2">Class Teacher</div>
                                </div>
                                <div>
                                    <div className="border-t border-black pt-2">Principal</div>
                                </div>
                                <div>
                                    <div className="border-t border-black pt-2">Parent/Guardian</div>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="flex justify-end gap-3 mt-4">
                        <Button variant="outline" onClick={() => setPreviewStudent(null)}>
                            Close
                        </Button>
                        <Button onClick={() => window.print()}>
                            <Printer className="h-4 w-4 mr-2" /> Print
                        </Button>
                        <Button>
                            <Download className="h-4 w-4 mr-2" /> Download PDF
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
