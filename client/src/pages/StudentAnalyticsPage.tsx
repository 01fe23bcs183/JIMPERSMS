import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { TrendingUp, TrendingDown, Award, Target, BarChart3, Calendar } from "lucide-react";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar } from "recharts";

interface Student { id: string; admissionNo: string; classId: string; firstName?: string; lastName?: string; }
interface ExamMarks { id: string; examId: string; studentId: string; subjectId: string; marksObtained: number; maxMarks: number; }
interface Exam { id: string; name: string; }
interface Subject { id: string; name: string; }
interface Class { id: string; name: string; }

export default function StudentAnalyticsPage() {
    const [selectedClass, setSelectedClass] = useState<string>("");
    const [selectedStudent, setSelectedStudent] = useState<string>("");

    const { data: classes = [] } = useQuery<Class[]>({ queryKey: ["/api/classes"] });
    const { data: students = [] } = useQuery<Student[]>({ queryKey: ["/api/students", selectedClass], enabled: !!selectedClass });
    const { data: exams = [] } = useQuery<Exam[]>({ queryKey: ["/api/exams"] });
    const { data: subjects = [] } = useQuery<Subject[]>({ queryKey: ["/api/subjects"] });
    const { data: examMarks = [] } = useQuery<ExamMarks[]>({ queryKey: ["/api/exam-marks", selectedStudent], enabled: !!selectedStudent });

    const metrics = examMarks.length ? {
        total: examMarks.reduce((a, m) => a + m.marksObtained, 0),
        max: examMarks.reduce((a, m) => a + m.maxMarks, 0),
        percentage: ((examMarks.reduce((a, m) => a + m.marksObtained, 0) / examMarks.reduce((a, m) => a + m.maxMarks, 0)) * 100).toFixed(1),
    } : null;

    const subjectData = Object.entries(examMarks.reduce((acc, m) => {
        if (!acc[m.subjectId]) acc[m.subjectId] = { obtained: 0, max: 0 };
        acc[m.subjectId].obtained += m.marksObtained;
        acc[m.subjectId].max += m.maxMarks;
        return acc;
    }, {} as Record<string, { obtained: number; max: number }>)).map(([id, d]) => ({
        subject: subjects.find(s => s.id === id)?.name || "Unknown",
        percentage: d.max > 0 ? Math.round((d.obtained / d.max) * 100) : 0,
    }));

    return (
        <div className="p-6 space-y-6">
            <div>
                <h1 className="text-2xl font-bold flex items-center gap-2"><BarChart3 className="h-7 w-7" />Student Performance Analytics</h1>
                <p className="text-muted-foreground">Analyze student performance trends</p>
            </div>

            <Card>
                <CardContent className="pt-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Class</Label>
                            <Select value={selectedClass} onValueChange={(v) => { setSelectedClass(v); setSelectedStudent(""); }}>
                                <SelectTrigger><SelectValue placeholder="Select class" /></SelectTrigger>
                                <SelectContent>{classes.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Student</Label>
                            <Select value={selectedStudent} onValueChange={setSelectedStudent} disabled={!selectedClass}>
                                <SelectTrigger><SelectValue placeholder="Select student" /></SelectTrigger>
                                <SelectContent>{students.map(s => <SelectItem key={s.id} value={s.id}>{s.firstName} {s.lastName}</SelectItem>)}</SelectContent>
                            </Select>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {selectedStudent && metrics && (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <Card><CardContent className="p-4"><div className="flex justify-between"><div><p className="text-sm text-muted-foreground">Overall</p><p className="text-3xl font-bold">{metrics.percentage}%</p></div><Target className="h-8 w-8 text-blue-500" /></div><Progress value={Number(metrics.percentage)} className="mt-2" /></CardContent></Card>
                        <Card><CardContent className="p-4"><div className="flex justify-between"><div><p className="text-sm text-muted-foreground">Total Marks</p><p className="text-3xl font-bold">{metrics.total}/{metrics.max}</p></div><Award className="h-8 w-8 text-green-500" /></div></CardContent></Card>
                        <Card><CardContent className="p-4"><div className="flex justify-between"><div><p className="text-sm text-muted-foreground">Subjects</p><p className="text-3xl font-bold">{subjectData.length}</p></div><Calendar className="h-8 w-8 text-purple-500" /></div></CardContent></Card>
                    </div>

                    <Card>
                        <CardHeader><CardTitle>Subject-wise Performance</CardTitle></CardHeader>
                        <CardContent>
                            <div className="h-[300px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={subjectData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="subject" /><YAxis domain={[0, 100]} /><Tooltip /><Bar dataKey="percentage" fill="#3b82f6" radius={[4, 4, 0, 0]} /></BarChart>
                                </ResponsiveContainer>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader><CardTitle>Subject Breakdown</CardTitle></CardHeader>
                        <CardContent className="space-y-3">
                            {subjectData.map((s, i) => (
                                <div key={i} className="flex items-center gap-4">
                                    <div className="w-28 truncate font-medium">{s.subject}</div>
                                    <Progress value={s.percentage} className="flex-1 h-3" />
                                    <Badge variant={s.percentage >= 60 ? "default" : s.percentage >= 40 ? "secondary" : "destructive"}>{s.percentage}%</Badge>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </>
            )}

            {!selectedStudent && <Card><CardContent className="py-16 text-center"><BarChart3 className="h-16 w-16 mx-auto text-muted-foreground/50 mb-4" /><p className="text-muted-foreground">Select a student to view analytics</p></CardContent></Card>}
        </div>
    );
}
