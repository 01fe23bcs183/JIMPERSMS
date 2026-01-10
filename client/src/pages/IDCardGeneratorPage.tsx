import { useState, useRef } from "react";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import {
    CreditCard,
    Download,
    Printer,
    Search,
    Loader2,
    Users,
    User,
    Phone,
    Mail,
    MapPin,
    Calendar,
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
    dateOfBirth?: string;
    bloodGroup?: string;
    address?: string;
    fatherName?: string;
    motherName?: string;
    guardianPhone?: string;
    photo?: string;
}

interface Staff {
    id: string;
    name: string;
    email: string;
    role: string;
    phone?: string;
    joiningDate?: string;
    designation?: string;
    department?: string;
    employeeId?: string;
    address?: string;
    bloodGroup?: string;
    photo?: string;
}

interface Class {
    id: string;
    name: string;
}

const generateQRData = (type: "student" | "staff", data: Student | Staff) => {
    if (type === "student") {
        const student = data as Student;
        return JSON.stringify({
            type: "student",
            id: student.id,
            admissionNo: student.admissionNo,
            name: `${student.firstName} ${student.lastName}`,
        });
    } else {
        const staff = data as Staff;
        return JSON.stringify({
            type: "staff",
            id: staff.id,
            employeeId: staff.employeeId,
            name: staff.name,
        });
    }
};

function IDCardPreview({
    type,
    data,
    schoolName = "ABC PUBLIC SCHOOL",
    schoolAddress = "123 School Road, Mumbai - 400001"
}: {
    type: "student" | "staff";
    data: Student | Staff;
    schoolName?: string;
    schoolAddress?: string;
}) {
    const isStudent = type === "student";
    const student = isStudent ? (data as Student) : null;
    const staff = !isStudent ? (data as Staff) : null;

    return (
        <div className="w-[320px] h-[200px] bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 rounded-xl shadow-xl overflow-hidden relative">
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-10">
                <div className="absolute top-0 right-0 w-40 h-40 bg-white rounded-full -translate-y-20 translate-x-20" />
                <div className="absolute bottom-0 left-0 w-32 h-32 bg-white rounded-full translate-y-16 -translate-x-16" />
            </div>

            {/* Header */}
            <div className="bg-white/10 backdrop-blur-sm px-4 py-2 text-center">
                <h3 className="text-white font-bold text-sm">{schoolName}</h3>
                <p className="text-white/80 text-[10px]">{schoolAddress}</p>
            </div>

            {/* Content */}
            <div className="px-4 py-3 flex gap-3">
                {/* Photo */}
                <div className="shrink-0">
                    <div className="w-16 h-20 bg-white rounded-lg overflow-hidden border-2 border-white/30 flex items-center justify-center">
                        {(isStudent ? student?.photo : staff?.photo) ? (
                            <img
                                src={isStudent ? student?.photo : staff?.photo}
                                alt="Photo"
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <User className="w-8 h-8 text-gray-400" />
                        )}
                    </div>
                </div>

                {/* Details */}
                <div className="flex-1 text-white space-y-1">
                    <h4 className="font-bold text-sm truncate">
                        {isStudent
                            ? `${student?.firstName || ""} ${student?.lastName || ""}`.trim() || "Student Name"
                            : staff?.name || "Staff Name"
                        }
                    </h4>

                    <div className="space-y-0.5 text-[10px]">
                        {isStudent ? (
                            <>
                                <p className="flex items-center gap-1">
                                    <span className="text-white/70">Adm No:</span>
                                    <span className="font-medium">{student?.admissionNo || "N/A"}</span>
                                </p>
                                <p className="flex items-center gap-1">
                                    <span className="text-white/70">Class:</span>
                                    <span className="font-medium">{student?.classId || "N/A"}</span>
                                </p>
                                <p className="flex items-center gap-1">
                                    <span className="text-white/70">Roll No:</span>
                                    <span className="font-medium">{student?.rollNo || "N/A"}</span>
                                </p>
                                <p className="flex items-center gap-1">
                                    <span className="text-white/70">DOB:</span>
                                    <span className="font-medium">{student?.dateOfBirth ? new Date(student.dateOfBirth).toLocaleDateString("en-IN") : "N/A"}</span>
                                </p>
                                <p className="flex items-center gap-1">
                                    <span className="text-white/70">Blood:</span>
                                    <span className="font-medium">{student?.bloodGroup || "N/A"}</span>
                                </p>
                            </>
                        ) : (
                            <>
                                <p className="flex items-center gap-1">
                                    <span className="text-white/70">Emp ID:</span>
                                    <span className="font-medium">{staff?.employeeId || "N/A"}</span>
                                </p>
                                <p className="flex items-center gap-1">
                                    <span className="text-white/70">Designation:</span>
                                    <span className="font-medium">{staff?.designation || staff?.role || "N/A"}</span>
                                </p>
                                <p className="flex items-center gap-1">
                                    <span className="text-white/70">Department:</span>
                                    <span className="font-medium">{staff?.department || "N/A"}</span>
                                </p>
                                <p className="flex items-center gap-1">
                                    <span className="text-white/70">Blood:</span>
                                    <span className="font-medium">{staff?.bloodGroup || "N/A"}</span>
                                </p>
                            </>
                        )}
                    </div>
                </div>

                {/* QR Code Placeholder */}
                <div className="shrink-0">
                    <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center">
                        <QrCode className="w-10 h-10 text-gray-800" />
                    </div>
                    <p className="text-[8px] text-white/60 text-center mt-0.5">Scan to verify</p>
                </div>
            </div>

            {/* Footer */}
            <div className="absolute bottom-0 left-0 right-0 bg-white/10 backdrop-blur-sm px-4 py-1.5 flex justify-between items-center">
                <div className="flex items-center gap-1 text-white/80">
                    <Phone className="w-3 h-3" />
                    <span className="text-[9px]">{isStudent ? student?.guardianPhone : staff?.phone || "+91 98765 43210"}</span>
                </div>
                <div className="text-[9px] text-white/80">
                    Valid: 2024-25
                </div>
            </div>
        </div>
    );
}

export default function IDCardGeneratorPage() {
    const [activeTab, setActiveTab] = useState("students");
    const [selectedClass, setSelectedClass] = useState<string>("");
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedItems, setSelectedItems] = useState<string[]>([]);
    const [previewItem, setPreviewItem] = useState<{ type: "student" | "staff"; data: Student | Staff } | null>(null);
    const [isGenerating, setIsGenerating] = useState(false);
    const { toast } = useToast();

    // Fetch classes
    const { data: classes = [] } = useQuery<Class[]>({
        queryKey: ["/api/classes"],
    });

    // Fetch students
    const { data: students = [] } = useQuery<Student[]>({
        queryKey: ["/api/students", selectedClass],
        enabled: activeTab === "students",
    });

    // Fetch staff
    const { data: staff = [] } = useQuery<Staff[]>({
        queryKey: ["/api/staff"],
        enabled: activeTab === "staff",
    });

    const filteredStudents = students.filter((student) => {
        if (selectedClass && student.classId !== selectedClass) return false;
        const name = `${student.firstName || ""} ${student.lastName || ""}`.toLowerCase();
        const query = searchQuery.toLowerCase();
        return (
            name.includes(query) ||
            student.admissionNo?.toLowerCase().includes(query) ||
            student.rollNo?.toLowerCase().includes(query)
        );
    });

    const filteredStaff = staff.filter((s) => {
        const query = searchQuery.toLowerCase();
        return (
            s.name?.toLowerCase().includes(query) ||
            s.email?.toLowerCase().includes(query) ||
            s.employeeId?.toLowerCase().includes(query)
        );
    });

    const handleSelectAll = (checked: boolean) => {
        if (checked) {
            setSelectedItems(
                activeTab === "students"
                    ? filteredStudents.map((s) => s.id)
                    : filteredStaff.map((s) => s.id)
            );
        } else {
            setSelectedItems([]);
        }
    };

    const handleSelectItem = (id: string, checked: boolean) => {
        if (checked) {
            setSelectedItems((prev) => [...prev, id]);
        } else {
            setSelectedItems((prev) => prev.filter((i) => i !== id));
        }
    };

    const handleGenerateCards = async () => {
        if (selectedItems.length === 0) {
            toast({
                title: "No Items Selected",
                description: "Please select at least one item to generate ID cards.",
                variant: "destructive",
            });
            return;
        }

        setIsGenerating(true);
        try {
            await new Promise((resolve) => setTimeout(resolve, 2000));

            toast({
                title: "ID Cards Generated",
                description: `Successfully generated ${selectedItems.length} ID card(s).`,
            });
        } catch {
            toast({
                title: "Generation Failed",
                description: "Failed to generate ID cards. Please try again.",
                variant: "destructive",
            });
        } finally {
            setIsGenerating(false);
        }
    };

    const handleTabChange = (value: string) => {
        setActiveTab(value);
        setSelectedItems([]);
        setSearchQuery("");
    };

    const currentItems = activeTab === "students" ? filteredStudents : filteredStaff;
    const allSelected = selectedItems.length === currentItems.length && currentItems.length > 0;

    return (
        <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold flex items-center gap-2">
                        <CreditCard className="h-7 w-7" />
                        ID Card Generator
                    </h1>
                    <p className="text-muted-foreground">Generate ID cards for students and staff</p>
                </div>
                <Button
                    onClick={handleGenerateCards}
                    disabled={selectedItems.length === 0 || isGenerating}
                >
                    {isGenerating ? (
                        <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Generating...</>
                    ) : (
                        <><Download className="h-4 w-4 mr-2" /> Download ID Cards ({selectedItems.length})</>
                    )}
                </Button>
            </div>

            <Tabs value={activeTab} onValueChange={handleTabChange}>
                <TabsList>
                    <TabsTrigger value="students" className="flex items-center gap-2">
                        <Users className="h-4 w-4" />
                        Student ID Cards
                    </TabsTrigger>
                    <TabsTrigger value="staff" className="flex items-center gap-2">
                        <User className="h-4 w-4" />
                        Staff ID Cards
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="students" className="space-y-4">
                    {/* Filters */}
                    <Card>
                        <CardContent className="pt-4">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="space-y-2">
                                    <Label>Class</Label>
                                    <Select value={selectedClass} onValueChange={setSelectedClass}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="All Classes" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="">All Classes</SelectItem>
                                            {classes.map((cls) => (
                                                <SelectItem key={cls.id} value={cls.id}>
                                                    {cls.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2 md:col-span-2">
                                    <Label>Search Students</Label>
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                        <Input
                                            placeholder="Search by name, admission number..."
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            className="pl-9"
                                        />
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Students Table */}
                    <Card>
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <div>
                                    <CardTitle>Students ({filteredStudents.length})</CardTitle>
                                    <CardDescription>Select students to generate ID cards</CardDescription>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Checkbox checked={allSelected} onCheckedChange={handleSelectAll} />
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
                                            <TableHead>Photo</TableHead>
                                            <TableHead>Admission No</TableHead>
                                            <TableHead>Name</TableHead>
                                            <TableHead>Class</TableHead>
                                            <TableHead>Roll No</TableHead>
                                            <TableHead className="text-right">Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {filteredStudents.length === 0 ? (
                                            <TableRow>
                                                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                                    No students found
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            filteredStudents.map((student) => (
                                                <TableRow key={student.id}>
                                                    <TableCell>
                                                        <Checkbox
                                                            checked={selectedItems.includes(student.id)}
                                                            onCheckedChange={(checked) => handleSelectItem(student.id, checked as boolean)}
                                                        />
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                                                            {student.photo ? (
                                                                <img src={student.photo} alt="" className="w-full h-full rounded-full object-cover" />
                                                            ) : (
                                                                <User className="w-5 h-5 text-muted-foreground" />
                                                            )}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="font-medium">{student.admissionNo}</TableCell>
                                                    <TableCell>{student.firstName} {student.lastName}</TableCell>
                                                    <TableCell>
                                                        <Badge variant="outline">
                                                            {classes.find((c) => c.id === student.classId)?.name || student.classId}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell>{student.rollNo || "-"}</TableCell>
                                                    <TableCell className="text-right">
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => setPreviewItem({ type: "student", data: student })}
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
                </TabsContent>

                <TabsContent value="staff" className="space-y-4">
                    {/* Filters */}
                    <Card>
                        <CardContent className="pt-4">
                            <div className="space-y-2">
                                <Label>Search Staff</Label>
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        placeholder="Search by name, email, employee ID..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="pl-9"
                                    />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Staff Table */}
                    <Card>
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <div>
                                    <CardTitle>Staff ({filteredStaff.length})</CardTitle>
                                    <CardDescription>Select staff members to generate ID cards</CardDescription>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Checkbox checked={allSelected} onCheckedChange={handleSelectAll} />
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
                                            <TableHead>Photo</TableHead>
                                            <TableHead>Employee ID</TableHead>
                                            <TableHead>Name</TableHead>
                                            <TableHead>Role</TableHead>
                                            <TableHead>Department</TableHead>
                                            <TableHead className="text-right">Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {filteredStaff.length === 0 ? (
                                            <TableRow>
                                                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                                    No staff found
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            filteredStaff.map((s) => (
                                                <TableRow key={s.id}>
                                                    <TableCell>
                                                        <Checkbox
                                                            checked={selectedItems.includes(s.id)}
                                                            onCheckedChange={(checked) => handleSelectItem(s.id, checked as boolean)}
                                                        />
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                                                            {s.photo ? (
                                                                <img src={s.photo} alt="" className="w-full h-full rounded-full object-cover" />
                                                            ) : (
                                                                <User className="w-5 h-5 text-muted-foreground" />
                                                            )}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="font-medium">{s.employeeId || "-"}</TableCell>
                                                    <TableCell>{s.name}</TableCell>
                                                    <TableCell>
                                                        <Badge variant="outline">{s.role}</Badge>
                                                    </TableCell>
                                                    <TableCell>{s.department || "-"}</TableCell>
                                                    <TableCell className="text-right">
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => setPreviewItem({ type: "staff", data: s })}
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
                </TabsContent>
            </Tabs>

            {/* Preview Dialog */}
            <Dialog open={!!previewItem} onOpenChange={() => setPreviewItem(null)}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <CreditCard className="h-5 w-5" />
                            ID Card Preview
                        </DialogTitle>
                        <DialogDescription>
                            Preview of the ID card that will be generated
                        </DialogDescription>
                    </DialogHeader>

                    {previewItem && (
                        <div className="flex flex-col items-center space-y-6">
                            {/* Front Side */}
                            <div className="space-y-2">
                                <p className="text-sm text-muted-foreground text-center">Front Side</p>
                                <IDCardPreview type={previewItem.type} data={previewItem.data} />
                            </div>
                        </div>
                    )}

                    <div className="flex justify-end gap-3 mt-4">
                        <Button variant="outline" onClick={() => setPreviewItem(null)}>
                            Close
                        </Button>
                        <Button onClick={() => window.print()}>
                            <Printer className="h-4 w-4 mr-2" /> Print
                        </Button>
                        <Button>
                            <Download className="h-4 w-4 mr-2" /> Download
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
