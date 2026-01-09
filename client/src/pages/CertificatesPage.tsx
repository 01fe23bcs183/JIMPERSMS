import { useState, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import {
  Award,
  FileText,
  Download,
  Printer,
  Search,
  Plus,
  Eye,
  GraduationCap,
  ScrollText,
  Trash2,
  X,
  Building,
  Phone,
  Mail,
  Globe,
} from "lucide-react";
import type { Student, Certificate, Class, Section } from "@shared/schema";
import { format } from "date-fns";

const certificateTypes = [
  { id: "transfer", name: "Transfer Certificate", icon: ScrollText, description: "For students leaving school", shortCode: "TC" },
  { id: "bonafide", name: "Bonafide Certificate", icon: FileText, description: "Proof of enrollment", shortCode: "BC" },
  { id: "character", name: "Character Certificate", icon: Award, description: "Character & conduct", shortCode: "CC" },
  { id: "leaving", name: "Study Certificate", icon: GraduationCap, description: "Upon completion", shortCode: "SC" },
];

interface CertificateContent {
  studentName: string;
  admissionNo: string;
  rollNo: string;
  className: string;
  sectionName: string;
  dateOfBirth: string;
  fatherName: string;
  motherName: string;
  address: string;
  admissionDate: string;
  purpose: string;
  remarks: string;
  leavingDate: string;
  reasonForLeaving: string;
  conduct: string;
  gender: string;
  nationality: string;
  religion: string;
  category: string;
}

interface CertificateWithContent extends Certificate {
  content: CertificateContent;
}

const schoolInfo = {
  name: "Smart School Management System",
  address: "123 Education Lane, Knowledge City",
  city: "New Delhi - 110001",
  phone: "+91 11 2345 6789",
  email: "info@smartschool.edu.in",
  website: "www.smartschool.edu.in",
  affiliation: "Affiliated to CBSE, New Delhi",
  affiliationNo: "CBSE/2024/123456",
};

function CertificatePreview({ 
  certificate, 
  type, 
  onClose,
  printRef 
}: { 
  certificate: CertificateWithContent; 
  type: typeof certificateTypes[0];
  onClose: () => void;
  printRef: React.RefObject<HTMLDivElement>;
}) {
  const content = certificate.content as CertificateContent;
  const issueDate = certificate.issueDate ? format(new Date(certificate.issueDate), "dd MMMM yyyy") : "";

  const renderCertificateContent = () => {
    switch (certificate.certificateType) {
      case "transfer":
        return (
          <div className="space-y-3 text-sm">
            <p>This is to certify that <strong>{content.studentName}</strong>, son/daughter of <strong>{content.fatherName}</strong> and <strong>{content.motherName}</strong>, was a bonafide student of this school.</p>
            <div className="grid grid-cols-2 gap-2 text-xs border rounded-md p-3 bg-gray-50">
              <div><span className="text-muted-foreground">Admission No:</span> <strong>{content.admissionNo}</strong></div>
              <div><span className="text-muted-foreground">Roll No:</span> <strong>{content.rollNo || "N/A"}</strong></div>
              <div><span className="text-muted-foreground">Class:</span> <strong>{content.className} - {content.sectionName}</strong></div>
              <div><span className="text-muted-foreground">Date of Birth:</span> <strong>{content.dateOfBirth || "N/A"}</strong></div>
              <div><span className="text-muted-foreground">Date of Admission:</span> <strong>{content.admissionDate || "N/A"}</strong></div>
              <div><span className="text-muted-foreground">Date of Leaving:</span> <strong>{content.leavingDate || issueDate}</strong></div>
              <div className="col-span-2"><span className="text-muted-foreground">Reason for Leaving:</span> <strong>{content.reasonForLeaving || "On parent's request"}</strong></div>
              <div><span className="text-muted-foreground">Conduct:</span> <strong>{content.conduct || "Good"}</strong></div>
              <div><span className="text-muted-foreground">Nationality:</span> <strong>{content.nationality}</strong></div>
            </div>
            <p className="text-xs text-muted-foreground">We wish the student all the best for future endeavors.</p>
          </div>
        );
      case "bonafide":
        return (
          <div className="space-y-3 text-sm">
            <p>This is to certify that <strong>{content.studentName}</strong>, son/daughter of <strong>{content.fatherName}</strong>, is a bonafide student of this institution.</p>
            <div className="grid grid-cols-2 gap-2 text-xs border rounded-md p-3 bg-gray-50">
              <div><span className="text-muted-foreground">Admission No:</span> <strong>{content.admissionNo}</strong></div>
              <div><span className="text-muted-foreground">Roll No:</span> <strong>{content.rollNo || "N/A"}</strong></div>
              <div><span className="text-muted-foreground">Class:</span> <strong>{content.className} - {content.sectionName}</strong></div>
              <div><span className="text-muted-foreground">Date of Birth:</span> <strong>{content.dateOfBirth || "N/A"}</strong></div>
              <div><span className="text-muted-foreground">Date of Admission:</span> <strong>{content.admissionDate || "N/A"}</strong></div>
              <div><span className="text-muted-foreground">Nationality:</span> <strong>{content.nationality}</strong></div>
            </div>
            {content.purpose && (
              <p className="text-xs"><span className="text-muted-foreground">Purpose:</span> <strong>{content.purpose}</strong></p>
            )}
            <p className="text-xs text-muted-foreground">This certificate is issued upon request for official purposes.</p>
          </div>
        );
      case "character":
        return (
          <div className="space-y-3 text-sm">
            <p>This is to certify that <strong>{content.studentName}</strong>, son/daughter of <strong>{content.fatherName}</strong>, is a student of this institution and bears a good moral character.</p>
            <div className="grid grid-cols-2 gap-2 text-xs border rounded-md p-3 bg-gray-50">
              <div><span className="text-muted-foreground">Admission No:</span> <strong>{content.admissionNo}</strong></div>
              <div><span className="text-muted-foreground">Class:</span> <strong>{content.className} - {content.sectionName}</strong></div>
              <div><span className="text-muted-foreground">Conduct:</span> <strong>{content.conduct || "Good"}</strong></div>
              <div><span className="text-muted-foreground">Date of Admission:</span> <strong>{content.admissionDate || "N/A"}</strong></div>
            </div>
            <p className="text-xs">To the best of my knowledge, the student has not been involved in any act of indiscipline during the period of study at this institution.</p>
            {content.purpose && (
              <p className="text-xs"><span className="text-muted-foreground">Purpose:</span> <strong>{content.purpose}</strong></p>
            )}
          </div>
        );
      case "leaving":
        return (
          <div className="space-y-3 text-sm">
            <p>This is to certify that <strong>{content.studentName}</strong>, son/daughter of <strong>{content.fatherName}</strong>, studied in this institution during the academic session.</p>
            <div className="grid grid-cols-2 gap-2 text-xs border rounded-md p-3 bg-gray-50">
              <div><span className="text-muted-foreground">Admission No:</span> <strong>{content.admissionNo}</strong></div>
              <div><span className="text-muted-foreground">Roll No:</span> <strong>{content.rollNo || "N/A"}</strong></div>
              <div><span className="text-muted-foreground">Class:</span> <strong>{content.className} - {content.sectionName}</strong></div>
              <div><span className="text-muted-foreground">Date of Birth:</span> <strong>{content.dateOfBirth || "N/A"}</strong></div>
              <div><span className="text-muted-foreground">Date of Admission:</span> <strong>{content.admissionDate || "N/A"}</strong></div>
              <div><span className="text-muted-foreground">Nationality:</span> <strong>{content.nationality}</strong></div>
            </div>
            {content.purpose && (
              <p className="text-xs"><span className="text-muted-foreground">Purpose:</span> <strong>{content.purpose}</strong></p>
            )}
            <p className="text-xs text-muted-foreground">This certificate is issued for study purpose upon request.</p>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <type.icon className="h-5 w-5" />
            {type.name} Preview
          </DialogTitle>
        </DialogHeader>
        
        <div ref={printRef} className="bg-white p-8 border-2 border-gray-200 rounded-lg print:border-0">
          <div className="border-b-2 border-primary pb-4 mb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                  <GraduationCap className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-primary">{schoolInfo.name}</h1>
                  <p className="text-xs text-muted-foreground">{schoolInfo.affiliation}</p>
                </div>
              </div>
              <div className="text-right text-xs text-muted-foreground">
                <div className="flex items-center justify-end gap-1">
                  <Building className="h-3 w-3" />
                  {schoolInfo.address}
                </div>
                <div className="flex items-center justify-end gap-1">
                  <Phone className="h-3 w-3" />
                  {schoolInfo.phone}
                </div>
                <div className="flex items-center justify-end gap-1">
                  <Mail className="h-3 w-3" />
                  {schoolInfo.email}
                </div>
              </div>
            </div>
          </div>

          <div className="text-center mb-6">
            <h2 className="text-lg font-bold uppercase tracking-wider text-primary border-b-2 border-primary inline-block pb-1">
              {type.name}
            </h2>
            <p className="text-xs text-muted-foreground mt-1 font-mono">
              Certificate No: {certificate.certificateNo}
            </p>
          </div>

          <div className="mb-6">
            {renderCertificateContent()}
          </div>

          <div className="flex justify-between items-end mt-8 pt-4 border-t">
            <div className="text-xs">
              <p className="text-muted-foreground">Issue Date</p>
              <p className="font-medium">{issueDate}</p>
            </div>
            <div className="text-center">
              <div className="border-t border-gray-400 w-32 pt-1">
                <p className="text-xs text-muted-foreground">Class Teacher</p>
              </div>
            </div>
            <div className="text-center">
              <div className="border-t border-gray-400 w-32 pt-1">
                <p className="text-xs text-muted-foreground">Principal</p>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t text-center">
            <p className="text-[10px] text-muted-foreground">
              This is a computer-generated certificate and is valid without signature for official purposes.
            </p>
            <p className="text-[10px] text-muted-foreground mt-1">
              {schoolInfo.website} | {schoolInfo.affiliationNo}
            </p>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose}>
            <X className="h-4 w-4 mr-2" />
            Close
          </Button>
          <Button variant="outline" onClick={() => window.print()} data-testid="button-print-certificate">
            <Printer className="h-4 w-4 mr-2" />
            Print
          </Button>
          <Button onClick={() => {
            const printContent = printRef.current;
            if (printContent) {
              const printWindow = window.open('', '', 'height=600,width=800');
              if (printWindow) {
                printWindow.document.write('<html><head><title>Certificate</title>');
                printWindow.document.write('<style>body { font-family: system-ui, sans-serif; } @media print { body { margin: 0; } }</style>');
                printWindow.document.write('</head><body>');
                printWindow.document.write(printContent.innerHTML);
                printWindow.document.write('</body></html>');
                printWindow.document.close();
                printWindow.print();
              }
            }
          }} data-testid="button-download-certificate">
            <Download className="h-4 w-4 mr-2" />
            Download PDF
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function GenerateCertificateDialog({
  open,
  onOpenChange,
  selectedType,
  onTypeChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedType: string;
  onTypeChange: (type: string) => void;
}) {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [purpose, setPurpose] = useState("");
  const [remarks, setRemarks] = useState("");
  const [conduct, setConduct] = useState("Good");
  const [leavingDate, setLeavingDate] = useState("");
  const [reasonForLeaving, setReasonForLeaving] = useState("");
  const [issueDate, setIssueDate] = useState(new Date().toISOString().split('T')[0]);

  const { data: students = [], isLoading: isLoadingStudents } = useQuery<Student[]>({
    queryKey: ['/api/students'],
  });

  const { data: classes = [] } = useQuery<Class[]>({
    queryKey: ['/api/classes'],
  });

  const { data: sections = [] } = useQuery<Section[]>({
    queryKey: ['/api/sections'],
  });

  const generateMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest('/api/certificates/generate', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      toast({
        title: "Certificate Generated",
        description: "The certificate has been generated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/certificates'] });
      onOpenChange(false);
      resetForm();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to generate certificate",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setSearchQuery("");
    setSelectedStudent(null);
    setPurpose("");
    setRemarks("");
    setConduct("Good");
    setLeavingDate("");
    setReasonForLeaving("");
  };

  const filteredStudents = students.filter(student =>
    `${student.firstName} ${student.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
    student.admissionNo.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getClassName = (classId: string | null) => {
    if (!classId) return "";
    const cls = classes.find(c => c.id === classId);
    return cls?.name || "";
  };

  const getSectionName = (sectionId: string | null) => {
    if (!sectionId) return "";
    const sec = sections.find(s => s.id === sectionId);
    return sec?.name || "";
  };

  const handleGenerate = () => {
    if (!selectedStudent || !selectedType) {
      toast({
        title: "Error",
        description: "Please select a student and certificate type",
        variant: "destructive",
      });
      return;
    }

    generateMutation.mutate({
      studentId: selectedStudent.id,
      certificateType: selectedType,
      issueDate,
      purpose,
      remarks,
      conduct,
      leavingDate,
      reasonForLeaving,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Generate Certificate</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Certificate Type</Label>
            <Select value={selectedType} onValueChange={onTypeChange}>
              <SelectTrigger data-testid="select-certificate-type">
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                {certificateTypes.map((type) => (
                  <SelectItem key={type.id} value={type.id}>
                    <div className="flex items-center gap-2">
                      <type.icon className="h-4 w-4" />
                      {type.name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Search Student</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Enter name or admission number"
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                data-testid="input-search-student"
              />
            </div>
            {searchQuery && (
              <div className="border rounded-md max-h-40 overflow-y-auto">
                {isLoadingStudents ? (
                  <div className="p-2 text-center text-muted-foreground">Loading...</div>
                ) : filteredStudents.length === 0 ? (
                  <div className="p-2 text-center text-muted-foreground">No students found</div>
                ) : (
                  filteredStudents.slice(0, 5).map((student) => (
                    <div
                      key={student.id}
                      className={`p-2 cursor-pointer hover-elevate ${
                        selectedStudent?.id === student.id ? "bg-primary/10" : ""
                      }`}
                      onClick={() => {
                        setSelectedStudent(student);
                        setSearchQuery("");
                      }}
                      data-testid={`student-option-${student.id}`}
                    >
                      <p className="font-medium">{student.firstName} {student.lastName}</p>
                      <p className="text-xs text-muted-foreground">
                        {student.admissionNo} | {getClassName(student.classId)} - {getSectionName(student.sectionId)}
                      </p>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          {selectedStudent && (
            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{selectedStudent.firstName} {selectedStudent.lastName}</p>
                    <p className="text-xs text-muted-foreground">
                      {selectedStudent.admissionNo} | {getClassName(selectedStudent.classId)} - {getSectionName(selectedStudent.sectionId)}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setSelectedStudent(null)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Issue Date</Label>
              <Input
                type="date"
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
                data-testid="input-issue-date"
              />
            </div>
            <div className="space-y-2">
              <Label>Conduct</Label>
              <Select value={conduct} onValueChange={setConduct}>
                <SelectTrigger data-testid="select-conduct">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Excellent">Excellent</SelectItem>
                  <SelectItem value="Very Good">Very Good</SelectItem>
                  <SelectItem value="Good">Good</SelectItem>
                  <SelectItem value="Satisfactory">Satisfactory</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {(selectedType === "transfer" || selectedType === "leaving") && (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Leaving Date</Label>
                <Input
                  type="date"
                  value={leavingDate}
                  onChange={(e) => setLeavingDate(e.target.value)}
                  data-testid="input-leaving-date"
                />
              </div>
              <div className="space-y-2">
                <Label>Reason for Leaving</Label>
                <Input
                  placeholder="e.g., On parent's request"
                  value={reasonForLeaving}
                  onChange={(e) => setReasonForLeaving(e.target.value)}
                  data-testid="input-reason-leaving"
                />
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label>Purpose (Optional)</Label>
            <Input
              placeholder="e.g., For passport application"
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              data-testid="input-purpose"
            />
          </div>

          <div className="space-y-2">
            <Label>Remarks (Optional)</Label>
            <Textarea
              placeholder="Additional notes"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              data-testid="input-remarks"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button
            onClick={handleGenerate}
            disabled={!selectedStudent || !selectedType || generateMutation.isPending}
            data-testid="button-create-certificate"
          >
            {generateMutation.isPending ? (
              <>Generating...</>
            ) : (
              <>
                <Award className="h-4 w-4 mr-2" />
                Generate Certificate
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function CertificatesPage() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [isGenerateDialogOpen, setIsGenerateDialogOpen] = useState(false);
  const [selectedType, setSelectedType] = useState("");
  const [activeTab, setActiveTab] = useState("transfer");
  const [previewCertificate, setPreviewCertificate] = useState<CertificateWithContent | null>(null);
  const printRef = useRef<HTMLDivElement>(null);

  const { data: certificates = [], isLoading: isLoadingCertificates } = useQuery<CertificateWithContent[]>({
    queryKey: ['/api/certificates'],
  });

  const { data: students = [] } = useQuery<Student[]>({
    queryKey: ['/api/students'],
  });

  const { data: classes = [] } = useQuery<Class[]>({
    queryKey: ['/api/classes'],
  });

  const { data: sections = [] } = useQuery<Section[]>({
    queryKey: ['/api/sections'],
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest(`/api/certificates/${id}`, {
        method: 'DELETE',
      });
    },
    onSuccess: () => {
      toast({
        title: "Certificate Deleted",
        description: "The certificate has been deleted successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/certificates'] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete certificate",
        variant: "destructive",
      });
    },
  });

  const getStudentName = (studentId: string) => {
    const student = students.find(s => s.id === studentId);
    return student ? `${student.firstName} ${student.lastName}` : "Unknown";
  };

  const getStudentClass = (studentId: string) => {
    const student = students.find(s => s.id === studentId);
    if (!student) return "";
    const cls = classes.find(c => c.id === student.classId);
    const sec = sections.find(s => s.id === student.sectionId);
    return `${cls?.name || ""}-${sec?.name || ""}`;
  };

  const filteredCertificates = certificates.filter(cert => {
    const matchesType = cert.certificateType === activeTab;
    const studentName = getStudentName(cert.studentId).toLowerCase();
    const matchesSearch = searchQuery === "" ||
      studentName.includes(searchQuery.toLowerCase()) ||
      cert.certificateNo.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesSearch;
  });

  const getCertificateTypeInfo = (typeId: string) => {
    return certificateTypes.find(t => t.id === typeId) || certificateTypes[0];
  };

  const certificateCounts = {
    transfer: certificates.filter(c => c.certificateType === "transfer").length,
    bonafide: certificates.filter(c => c.certificateType === "bonafide").length,
    character: certificates.filter(c => c.certificateType === "character").length,
    leaving: certificates.filter(c => c.certificateType === "leaving").length,
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Award className="h-7 w-7" />
            Certificates & Documents
          </h1>
          <p className="text-muted-foreground">Generate and manage official school documents</p>
        </div>
        <Button
          onClick={() => {
            setSelectedType(activeTab);
            setIsGenerateDialogOpen(true);
          }}
          data-testid="button-generate-certificate"
        >
          <Plus className="h-4 w-4 mr-2" />
          Generate Certificate
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {certificateTypes.map((type) => (
          <Card
            key={type.id}
            className={`hover-elevate cursor-pointer ${activeTab === type.id ? "ring-2 ring-primary" : ""}`}
            onClick={() => setActiveTab(type.id)}
            data-testid={`card-cert-type-${type.id}`}
          >
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10 text-primary">
                  <type.icon className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <p className="font-medium">{type.name}</p>
                  <p className="text-xs text-muted-foreground">{type.description}</p>
                </div>
                <Badge variant="secondary" className="text-xs">
                  {certificateCounts[type.id as keyof typeof certificateCounts]}
                </Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          {certificateTypes.map((type) => (
            <TabsTrigger key={type.id} value={type.id} data-testid={`tab-${type.id}`}>
              <type.icon className="h-4 w-4 mr-2" />
              {type.shortCode}
            </TabsTrigger>
          ))}
        </TabsList>

        {certificateTypes.map((type) => (
          <TabsContent key={type.id} value={type.id}>
            <Card>
              <CardHeader className="pb-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <type.icon className="h-5 w-5" />
                      {type.name}s
                    </CardTitle>
                    <CardDescription>Previously generated {type.name.toLowerCase()}s</CardDescription>
                  </div>
                  <div className="relative w-full md:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search certificates..."
                      className="pl-9"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      data-testid="input-search-certificates"
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {isLoadingCertificates ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="flex items-center gap-4 p-4 rounded-lg border">
                        <Skeleton className="h-12 w-12 rounded-lg" />
                        <div className="flex-1 space-y-2">
                          <Skeleton className="h-4 w-48" />
                          <Skeleton className="h-3 w-32" />
                        </div>
                        <Skeleton className="h-8 w-24" />
                      </div>
                    ))}
                  </div>
                ) : filteredCertificates.length === 0 ? (
                  <div className="text-center py-12">
                    <type.icon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No {type.name.toLowerCase()}s generated yet</p>
                    <Button
                      variant="outline"
                      className="mt-4"
                      onClick={() => {
                        setSelectedType(type.id);
                        setIsGenerateDialogOpen(true);
                      }}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Generate {type.name}
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredCertificates.map((cert) => (
                      <div
                        key={cert.id}
                        className="flex flex-col md:flex-row md:items-center justify-between p-4 rounded-lg border gap-4"
                        data-testid={`certificate-row-${cert.id}`}
                      >
                        <div className="flex items-center gap-4">
                          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
                            <type.icon className="h-6 w-6" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="font-medium">{getStudentName(cert.studentId)}</p>
                              <Badge variant="default">{type.shortCode}</Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              Class {getStudentClass(cert.studentId)}
                            </p>
                            <p className="text-xs text-muted-foreground font-mono">
                              {cert.certificateNo} | Issued: {cert.issueDate ? format(new Date(cert.issueDate), "dd MMM yyyy") : "N/A"}
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-2 flex-wrap">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setPreviewCertificate(cert)}
                            data-testid={`button-view-${cert.id}`}
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            View
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              if (confirm("Are you sure you want to delete this certificate?")) {
                                deleteMutation.mutate(cert.id);
                              }
                            }}
                            data-testid={`button-delete-${cert.id}`}
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>

      <GenerateCertificateDialog
        open={isGenerateDialogOpen}
        onOpenChange={setIsGenerateDialogOpen}
        selectedType={selectedType}
        onTypeChange={setSelectedType}
      />

      {previewCertificate && (
        <CertificatePreview
          certificate={previewCertificate}
          type={getCertificateTypeInfo(previewCertificate.certificateType)}
          onClose={() => setPreviewCertificate(null)}
          printRef={printRef as React.RefObject<HTMLDivElement>}
        />
      )}
    </div>
  );
}
