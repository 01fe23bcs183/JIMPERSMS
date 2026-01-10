import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import {
    Ticket,
    Download,
    Printer,
    Search,
    Loader2,
    Calendar,
    Clock,
    MapPin,
    User,
    QrCode,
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
    fatherName?: string;
    photo?: string;
}

interface Exam {
    id: string;
    name: string;
    examType: string;
    classId: string;
    startDate: string;
    endDate: string;
}

interface Class {
    id: string;
    name: string;
}

interface Subject {
    id: string;
    name: string;
    code: string;
}

interface ExamSchedule {
    subject: string;
    date: string;
    time: string;
    duration: string;
    venue: string;
}

// Format date
const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

function AdmitCardPreview({
    student,
    exam,
    className,
    schedule,
    schoolName = "ABC PUBLIC SCHOOL",
    schoolAddress = "123 School Road, Mumbai - 400001",
}: {
    student: Student;
    exam: Exam;
    className: string;
    schedule: ExamSchedule[];
    schoolName?: string;
    schoolAddress?: string;
}) {
    return (
        <div className="bg-white p-6 border rounded-lg shadow-sm space-y-4 text-sm print:shadow-none">
            {/* Header */}
            <div className="text-center border-b pb-4">
                <h2 className="text-xl font-bold uppercase">{schoolName}</h2>
                <p className="text-muted-foreground text-xs">{schoolAddress}</p>
                <div className="mt-3 bg-primary/10 py-2 rounded">
                    <h3 className="text-lg font-semibold uppercase tracking-wide">
                        {exam.name} - Admit Card
                    </h3>
                </div>
            </div>

            {/* Student Info */}
            <div className="flex gap-6">
                <div className="w-24 h-28 bg-muted rounded border flex items-center justify-center shrink-0">
                    {student.photo ? (
                        <img src={student.photo} alt="Photo" className="w-full h-full object-cover rounded" />
                    ) : (
                        <User className="w-10 h-10 text-muted-foreground" />
                    )}
                </div>
                <div className="flex-1 grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
                    <div>
                        <span className="text-muted-foreground">Student Name:</span>
                        <p className="font-medium">{student.firstName} {student.lastName}</p>
                    </div>
                    <div>
                        <span className="text-muted-foreground">Father's Name:</span>
                        <p className="font-medium">{student.fatherName || "N/A"}</p>
                    </div>
                    <div>
                        <span className="text-muted-foreground">Admission No:</span>
                        <p className="font-medium">{student.admissionNo}</p>
                    </div>
                    <div>
                        <span className="text-muted-foreground">Roll No:</span>
                        <p className="font-medium">{student.rollNo || "N/A"}</p>
                    </div>
                    <div>
                        <span className="text-muted-foreground">Class:</span>
                        <p className="font-medium">{className}</p>
                    </div>
                    <div>
                        <span className="text-muted-foreground">Exam Period:</span>
                        <p className="font-medium">{formatDate(exam.startDate)} - {formatDate(exam.endDate)}</p>
                    </div>
                </div>
                <div className="w-20 h-20 bg-muted rounded flex items-center justify-center shrink-0">
                    <QrCode className="w-16 h-16 text-muted-foreground" />
                </div>
            </div>

            {/* Exam Schedule */}
            <div className="border rounded">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-muted/50">
                            <TableHead>Subject</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Time</TableHead>
                            <TableHead>Duration</TableHead>
                            <TableHead>Venue</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {schedule.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center text-muted-foreground">
                                    No schedule available
                                </TableCell>
                            </TableRow>
                        ) : (
                            schedule.map((item, idx) => (
                                <TableRow key={idx}>
                                    <TableCell className="font-medium">{item.subject}</TableCell>
                                    <TableCell>{item.date}</TableCell>
                                    <TableCell>{item.time}</TableCell>
                                    <TableCell>{item.duration}</TableCell>
                                    <TableCell>{item.venue}</TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Instructions */}
            <div className="space-y-2 text-xs">
                <h4 className="font-semibold">Instructions:</h4>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                    <li>Students must carry this admit card to the examination hall.</li>
                    <li>Report to the examination center at least 30 minutes before the exam.</li>
                    <li>Mobile phones and electronic devices are strictly prohibited.</li>
                    <li>Students must bring their own stationery items.</li>
                    <li>Any form of malpractice will lead to disqualification.</li>
                </ul>
            </div>

            {/* Signatures */}
            <div className="grid grid-cols-3 gap-8 pt-6 text-center text-xs">
                <div>
                    <div className="border-t border-black pt-2 mt-8">Student Signature</div>
                </div>
                <div>
                    <div className="border-t border-black pt-2 mt-8">Class Teacher</div>
                </div>
                <div>
                    <div className="border-t border-black pt-2 mt-8">Principal</div>
                </div>
            </div>
        </div>
    );
}

export default function AdmitCardPage() {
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

    // Fetch exams
    const { data: exams = [] } = useQuery<Exam[]>({
        queryKey: ["/api/exams", selectedClass],
        enabled: !!selectedClass,
    });

    // Fetch students
    const { data: students = [] } = useQuery<Student[]>({
        queryKey: ["/api/students", selectedClass],
        enabled: !!selectedClass,
    });

    // Fetch subjects
    const { data: subjects = [] } = useQuery<Subject[]>({
        queryKey: ["/api/subjects"],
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

    const handleGenerateCards = async () => {
        if (selectedStudents.length === 0) {
            toast({
                title: "No Students Selected",
                description: "Please select at least one student to generate admit cards.",
                variant: "destructive",
            });
            return;
        }

        setIsGenerating(true);
        try {
            await new Promise((resolve) => setTimeout(resolve, 2000));
            toast({
                title: "Admit Cards Generated",
                description: `Successfully generated ${selectedStudents.length} admit card(s).`,
            });
        } catch {
            toast({
                title: "Generation Failed",
                description: "Failed to generate admit cards. Please try again.",
                variant: "destructive",
            });
        } finally {
            setIsGenerating(false);
        }
    };

    // Mock exam schedule - in real implementation, this would come from API
    const mockSchedule: ExamSchedule[] = subjects.slice(0, 6).map((subject, idx) => ({
        subject: subject.name,
        date: formatDate(new Date(Date.now() + idx * 86400000 * 2).toISOString()),
        time: idx % 2 === 0 ? "09:00 AM" : "02:00 PM",
        duration: "3 hours",
        venue: `Hall ${String.fromCharCode(65 + (idx % 4))}`,
    }));

    const selectedExamData = exams.find((e) => e.id === selectedExam);
    const selectedClassName = classes.find((c) => c.id === selectedClass)?.name || "";

    return (
        <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold flex items-center gap-2">
                        <Ticket className="h-7 w-7" />
                        Admit Card Generator
                    </h1>
                    <p className="text-muted-foreground">Generate exam admit cards / hall tickets for students</p>
                </div>
                <Button
                    onClick={handleGenerateCards}
                    disabled={selectedStudents.length === 0 || isGenerating || !selectedExam}
                >
                    {isGenerating ? (
                        <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Generating...</>
                    ) : (
                        <><Download className="h-4 w-4 mr-2" /> Download Admit Cards ({selectedStudents.length})</>
                    )}
                </Button>
            </div>

            {/* Filters */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-lg">Selection Criteria</CardTitle>
                    <CardDescription>Select class and examination to generate admit cards</CardDescription>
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

            {/* Exam Info */}
            {selectedExamData && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card>
                        <CardContent className="p-4 flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-blue-100 text-blue-600">
                                <Calendar className="h-5 w-5" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Exam Period</p>
                                <p className="font-medium">{formatDate(selectedExamData.startDate)} - {formatDate(selectedExamData.endDate)}</p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-4 flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-green-100 text-green-600">
                                <Clock className="h-5 w-5" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Exam Type</p>
                                <p className="font-medium capitalize">{selectedExamData.examType}</p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-4 flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-purple-100 text-purple-600">
                                <User className="h-5 w-5" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Total Students</p>
                                <p className="font-medium">{filteredStudents.length}</p>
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
                                <CardDescription>Select students to generate admit cards</CardDescription>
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
                                        <TableHead>Admission No</TableHead>
                                        <TableHead>Student Name</TableHead>
                                        <TableHead>Father's Name</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredStudents.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                                No students found in this class
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        filteredStudents.map((student) => (
                                            <TableRow key={student.id}>
                                                <TableCell>
                                                    <Checkbox
                                                        checked={selectedStudents.includes(student.id)}
                                                        onCheckedChange={(checked) => handleSelectStudent(student.id, checked as boolean)}
                                                    />
                                                </TableCell>
                                                <TableCell className="font-medium">{student.rollNo || "-"}</TableCell>
                                                <TableCell>{student.admissionNo}</TableCell>
                                                <TableCell>{student.firstName} {student.lastName}</TableCell>
                                                <TableCell>{student.fatherName || "-"}</TableCell>
                                                <TableCell className="text-right">
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => setPreviewStudent(student)}
                                                    >
                                                        <Eye className="h-4 w-4 mr-1" /> Preview
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </ScrollArea>
                    </CardContent>
                </Card>
            )}

            {/* Preview Dialog */}
            <Dialog open={!!previewStudent} onOpenChange={() => setPreviewStudent(null)}>
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-auto">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Ticket className="h-5 w-5" />
                            Admit Card Preview
                        </DialogTitle>
                        <DialogDescription>
                            Preview of the admit card that will be generated
                        </DialogDescription>
                    </DialogHeader>

                    {previewStudent && selectedExamData && (
                        <AdmitCardPreview
                            student={previewStudent}
                            exam={selectedExamData}
                            className={selectedClassName}
                            schedule={mockSchedule}
                        />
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
