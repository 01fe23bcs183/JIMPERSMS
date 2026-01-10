import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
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
import { ArrowRight, Users, AlertTriangle, CheckCircle2, GraduationCap } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface Student {
    id: string;
    admissionNo: string;
    firstName: string;
    lastName: string;
    currentClass: string;
    currentSection: string;
    rollNumber: string;
    isEligible: boolean;
    reason?: string;
}

interface Class {
    id: string;
    name: string;
    sections: { id: string; name: string }[];
}

export default function StudentPromotionPage() {
    const { toast } = useToast();
    const [fromClassId, setFromClassId] = useState("");
    const [toClassId, setToClassId] = useState("");
    const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
    const [selectAll, setSelectAll] = useState(false);

    const { data: classes = [], isLoading: loadingClasses } = useQuery<Class[]>({
        queryKey: ["/api/classes"],
    });

    const { data: students = [], isLoading: loadingStudents } = useQuery<Student[]>({
        queryKey: ["/api/promotion/eligible", fromClassId],
        enabled: !!fromClassId,
        queryFn: async () => {
            const res = await fetch(`/api/promotion/eligible?classId=${fromClassId}`, { credentials: 'include' });
            if (!res.ok) throw new Error('Failed to fetch');
            return res.json();
        },
    });

    const promoteMutation = useMutation({
        mutationFn: async (data: { studentIds: string[]; toClassId: string }) => {
            const res = await apiRequest("POST", "/api/promotion/promote", data);
            return res.json();
        },
        onSuccess: (data) => {
            toast({
                title: "Success",
                description: `${data.promoted} students promoted successfully`,
            });
            setSelectedStudents([]);
            setSelectAll(false);
            queryClient.invalidateQueries({ queryKey: ["/api/promotion/eligible"] });
        },
        onError: () => {
            toast({
                title: "Error",
                description: "Failed to promote students",
                variant: "destructive",
            });
        },
    });

    const handleSelectAll = (checked: boolean) => {
        setSelectAll(checked);
        if (checked) {
            setSelectedStudents(students.filter(s => s.isEligible).map(s => s.id));
        } else {
            setSelectedStudents([]);
        }
    };

    const handleStudentToggle = (studentId: string, checked: boolean) => {
        if (checked) {
            setSelectedStudents([...selectedStudents, studentId]);
        } else {
            setSelectedStudents(selectedStudents.filter(id => id !== studentId));
            setSelectAll(false);
        }
    };

    const handlePromote = () => {
        if (selectedStudents.length === 0) {
            toast({
                title: "No Students Selected",
                description: "Please select at least one student to promote",
                variant: "destructive",
            });
            return;
        }

        if (!toClassId) {
            toast({
                title: "Target Class Required",
                description: "Please select target class for promotion",
                variant: "destructive",
            });
            return;
        }

        promoteMutation.mutate({
            studentIds: selectedStudents,
            toClassId,
        });
    };

    const eligibleCount = students.filter(s => s.isEligible).length;
    const ineligibleCount = students.filter(s => !s.isEligible).length;

    return (
        <div className="p-6 space-y-6">
            <div>
                <h1 className="text-2xl font-bold flex items-center gap-2">
                    <GraduationCap className="h-7 w-7" />
                    Student Promotion
                </h1>
                <p className="text-muted-foreground">Promote students to next academic year</p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">Total Students</p>
                                <p className="text-2xl font-bold">{students.length}</p>
                            </div>
                            <div className="h-12 w-12 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                                <Users className="h-6 w-6 text-blue-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">Eligible</p>
                                <p className="text-2xl font-bold text-green-600">{eligibleCount}</p>
                            </div>
                            <div className="h-12 w-12 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                                <CheckCircle2 className="h-6 w-6 text-green-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">Ineligible</p>
                                <p className="text-2xl font-bold text-red-600">{ineligibleCount}</p>
                            </div>
                            <div className="h-12 w-12 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                                <AlertTriangle className="h-6 w-6 text-red-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Promotion Configuration</CardTitle>
                    <CardDescription>Select source and target classes for promotion</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-wrap items-end gap-4">
                        <div className="space-y-2 flex-1 min-w-[200px]">
                            <Label>From Class</Label>
                            {loadingClasses ? (
                                <Skeleton className="h-10 w-full" />
                            ) : (
                                <Select value={fromClassId} onValueChange={setFromClassId}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select current class" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {classes.map(cls => (
                                            <SelectItem key={cls.id} value={cls.id}>{cls.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            )}
                        </div>

                        <div className="flex items-center justify-center">
                            <ArrowRight className="h-6 w-6 text-muted-foreground" />
                        </div>

                        <div className="space-y-2 flex-1 min-w-[200px]">
                            <Label>To Class</Label>
                            {loadingClasses ? (
                                <Skeleton className="h-10 w-full" />
                            ) : (
                                <Select value={toClassId} onValueChange={setToClassId}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select target class" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {classes.map(cls => (
                                            <SelectItem key={cls.id} value={cls.id}>{cls.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            )}
                        </div>

                        <Button
                            onClick={handlePromote}
                            disabled={!fromClassId || !toClassId || selectedStudents.length === 0 || promoteMutation.isPending}
                            className="min-w-[120px]"
                        >
                            {promoteMutation.isPending ? "Promoting..." : `Promote (${selectedStudents.length})`}
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {fromClassId && (
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center justify-between">
                            <span>Student List</span>
                            {students.length > 0 && (
                                <div className="flex items-center gap-2">
                                    <Checkbox
                                        id="select-all"
                                        checked={selectAll}
                                        onCheckedChange={handleSelectAll}
                                    />
                                    <Label htmlFor="select-all" className="cursor-pointer font-normal">
                                        Select All Eligible
                                    </Label>
                                </div>
                            )}
                        </CardTitle>
                        <CardDescription>
                            {selectedStudents.length} of {eligibleCount} eligible students selected
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {loadingStudents ? (
                            <div className="space-y-3">
                                {[1, 2, 3].map(i => <Skeleton key={i} className="h-12 w-full" />)}
                            </div>
                        ) : students.length > 0 ? (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-12">Select</TableHead>
                                        <TableHead>Admission No</TableHead>
                                        <TableHead>Student Name</TableHead>
                                        <TableHead>Current Class</TableHead>
                                        <TableHead>Roll No</TableHead>
                                        <TableHead>Status</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {students.map((student) => (
                                        <TableRow key={student.id} className={!student.isEligible ? "opacity-50" : ""}>
                                            <TableCell>
                                                <Checkbox
                                                    checked={selectedStudents.includes(student.id)}
                                                    onCheckedChange={(checked) => handleStudentToggle(student.id, checked as boolean)}
                                                    disabled={!student.isEligible}
                                                />
                                            </TableCell>
                                            <TableCell className="font-mono">{student.admissionNo}</TableCell>
                                            <TableCell>{student.firstName} {student.lastName}</TableCell>
                                            <TableCell>{student.currentClass} {student.currentSection}</TableCell>
                                            <TableCell>{student.rollNumber}</TableCell>
                                            <TableCell>
                                                {student.isEligible ? (
                                                    <Badge variant="default" className="bg-green-600">Eligible</Badge>
                                                ) : (
                                                    <div className="flex items-center gap-2">
                                                        <Badge variant="destructive">Ineligible</Badge>
                                                        {student.reason && (
                                                            <span className="text-xs text-muted-foreground">{student.reason}</span>
                                                        )}
                                                    </div>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        ) : (
                            <div className="text-center py-8 text-muted-foreground">
                                <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                <p>No students found in selected class</p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            )}

            {!fromClassId && (
                <Alert>
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                        Please select a source class to view eligible students for promotion.
                    </AlertDescription>
                </Alert>
            )}
        </div>
    );
}
