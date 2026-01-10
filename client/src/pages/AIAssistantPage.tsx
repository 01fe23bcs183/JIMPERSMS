import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { Bot, BookOpen, FileText, GraduationCap, Sparkles, Loader2, Copy, Download } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

export default function AIAssistantPage() {
    const [lessonTopic, setLessonTopic] = useState("");
    const [lessonClass, setLessonClass] = useState("");
    const [lessonSubject, setLessonSubject] = useState("");
    const [lessonDuration, setLessonDuration] = useState("45");
    const [generatedLesson, setGeneratedLesson] = useState("");

    const [examSubject, setExamSubject] = useState("");
    const [examClass, setExamClass] = useState("");
    const [examType, setExamType] = useState("unit");
    const [numQuestions, setNumQuestions] = useState("20");
    const [generatedExam, setGeneratedExam] = useState("");

    const [studyQuery, setStudyQuery] = useState("");
    const [studyResponse, setStudyResponse] = useState("");

    const { toast } = useToast();

    const generateLessonMutation = useMutation({
        mutationFn: async () => {
            const res = await apiRequest("POST", "/api/ai/lesson-plan", { topic: lessonTopic, class: lessonClass, subject: lessonSubject, duration: lessonDuration });
            return res.json();
        },
        onSuccess: (data) => setGeneratedLesson(data.content || "Generated lesson plan content here..."),
        onError: () => toast({ title: "Error", description: "Failed to generate lesson plan", variant: "destructive" }),
    });

    const generateExamMutation = useMutation({
        mutationFn: async () => {
            const res = await apiRequest("POST", "/api/ai/exam-paper", { subject: examSubject, class: examClass, examType, numQuestions });
            return res.json();
        },
        onSuccess: (data) => setGeneratedExam(data.content || "Generated exam paper content here..."),
        onError: () => toast({ title: "Error", description: "Failed to generate exam paper", variant: "destructive" }),
    });

    const studyAssistantMutation = useMutation({
        mutationFn: async () => {
            const res = await apiRequest("POST", "/api/ai/study-help", { query: studyQuery });
            return res.json();
        },
        onSuccess: (data) => setStudyResponse(data.content || "AI response here..."),
        onError: () => toast({ title: "Error", description: "Failed to get response", variant: "destructive" }),
    });

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        toast({ title: "Copied!", description: "Content copied to clipboard" });
    };

    return (
        <div className="p-6 space-y-6">
            <div><h1 className="text-2xl font-bold flex items-center gap-2"><Bot className="h-7 w-7" />AI Assistant</h1><p className="text-muted-foreground">AI-powered tools for teachers and students</p></div>

            <Tabs defaultValue="lesson" className="space-y-4">
                <TabsList>
                    <TabsTrigger value="lesson" className="flex items-center gap-2"><BookOpen className="h-4 w-4" />Lesson Plans</TabsTrigger>
                    <TabsTrigger value="exam" className="flex items-center gap-2"><FileText className="h-4 w-4" />Exam Papers</TabsTrigger>
                    <TabsTrigger value="study" className="flex items-center gap-2"><GraduationCap className="h-4 w-4" />Study Helper</TabsTrigger>
                </TabsList>

                <TabsContent value="lesson">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <Card>
                            <CardHeader><CardTitle>Generate Lesson Plan</CardTitle><CardDescription>AI will create a complete lesson plan</CardDescription></CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2"><Label>Class</Label><Select value={lessonClass} onValueChange={setLessonClass}><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent>{["6", "7", "8", "9", "10", "11", "12"].map(c => <SelectItem key={c} value={c}>Class {c}</SelectItem>)}</SelectContent></Select></div>
                                    <div className="space-y-2"><Label>Subject</Label><Select value={lessonSubject} onValueChange={setLessonSubject}><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent>{["Mathematics", "Science", "English", "History", "Geography"].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select></div>
                                </div>
                                <div className="space-y-2"><Label>Topic</Label><Input value={lessonTopic} onChange={e => setLessonTopic(e.target.value)} placeholder="e.g., Quadratic Equations" /></div>
                                <div className="space-y-2"><Label>Duration (minutes)</Label><Input type="number" value={lessonDuration} onChange={e => setLessonDuration(e.target.value)} /></div>
                                <Button onClick={() => generateLessonMutation.mutate()} disabled={!lessonTopic || !lessonClass || !lessonSubject || generateLessonMutation.isPending} className="w-full">
                                    {generateLessonMutation.isPending ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Generating...</> : <><Sparkles className="h-4 w-4 mr-2" />Generate Lesson Plan</>}
                                </Button>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader><div className="flex justify-between"><CardTitle>Generated Lesson Plan</CardTitle>{generatedLesson && <Button size="sm" variant="outline" onClick={() => copyToClipboard(generatedLesson)}><Copy className="h-4 w-4" /></Button>}</div></CardHeader>
                            <CardContent><ScrollArea className="h-[400px]"><pre className="whitespace-pre-wrap text-sm">{generatedLesson || "Your generated lesson plan will appear here..."}</pre></ScrollArea></CardContent>
                        </Card>
                    </div>
                </TabsContent>

                <TabsContent value="exam">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <Card>
                            <CardHeader><CardTitle>Generate Exam Paper</CardTitle><CardDescription>AI will create exam questions</CardDescription></CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2"><Label>Class</Label><Select value={examClass} onValueChange={setExamClass}><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent>{["6", "7", "8", "9", "10", "11", "12"].map(c => <SelectItem key={c} value={c}>Class {c}</SelectItem>)}</SelectContent></Select></div>
                                    <div className="space-y-2"><Label>Subject</Label><Select value={examSubject} onValueChange={setExamSubject}><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent>{["Mathematics", "Science", "English", "History", "Geography"].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select></div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2"><Label>Exam Type</Label><Select value={examType} onValueChange={setExamType}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="unit">Unit Test</SelectItem><SelectItem value="mid">Mid-Term</SelectItem><SelectItem value="final">Final</SelectItem></SelectContent></Select></div>
                                    <div className="space-y-2"><Label>Questions</Label><Input type="number" value={numQuestions} onChange={e => setNumQuestions(e.target.value)} /></div>
                                </div>
                                <Button onClick={() => generateExamMutation.mutate()} disabled={!examSubject || !examClass || generateExamMutation.isPending} className="w-full">
                                    {generateExamMutation.isPending ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Generating...</> : <><Sparkles className="h-4 w-4 mr-2" />Generate Exam Paper</>}
                                </Button>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader><div className="flex justify-between"><CardTitle>Generated Exam Paper</CardTitle>{generatedExam && <Button size="sm" variant="outline" onClick={() => copyToClipboard(generatedExam)}><Copy className="h-4 w-4" /></Button>}</div></CardHeader>
                            <CardContent><ScrollArea className="h-[400px]"><pre className="whitespace-pre-wrap text-sm">{generatedExam || "Your generated exam paper will appear here..."}</pre></ScrollArea></CardContent>
                        </Card>
                    </div>
                </TabsContent>

                <TabsContent value="study">
                    <Card>
                        <CardHeader><CardTitle>Study Helper</CardTitle><CardDescription>Ask any academic question</CardDescription></CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2"><Label>Your Question</Label><Textarea value={studyQuery} onChange={e => setStudyQuery(e.target.value)} placeholder="Ask anything... e.g., Explain photosynthesis" rows={3} /></div>
                            <Button onClick={() => studyAssistantMutation.mutate()} disabled={!studyQuery || studyAssistantMutation.isPending}>
                                {studyAssistantMutation.isPending ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Thinking...</> : <><Sparkles className="h-4 w-4 mr-2" />Get Answer</>}
                            </Button>
                            {studyResponse && <Card className="mt-4"><CardContent className="pt-4"><ScrollArea className="h-[300px]"><pre className="whitespace-pre-wrap text-sm">{studyResponse}</pre></ScrollArea></CardContent></Card>}
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
