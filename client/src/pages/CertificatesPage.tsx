import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Award,
  FileText,
  Download,
  Printer,
  Search,
  Plus,
  Eye,
  GraduationCap,
  IdCard,
  ScrollText,
} from "lucide-react";

const certificateTypes = [
  { id: "transfer", name: "Transfer Certificate", icon: ScrollText, description: "For students leaving school" },
  { id: "bonafide", name: "Bonafide Certificate", icon: FileText, description: "Proof of enrollment" },
  { id: "character", name: "Character Certificate", icon: Award, description: "Character & conduct" },
  { id: "leaving", name: "Leaving Certificate", icon: GraduationCap, description: "Upon completion" },
  { id: "marksheet", name: "Mark Sheet", icon: FileText, description: "Examination results" },
  { id: "admit_card", name: "Admit Card", icon: IdCard, description: "Exam hall ticket" },
  { id: "id_card", name: "ID Card", icon: IdCard, description: "Student identity" },
];

const recentCertificates = [
  { id: "1", certificateNo: "TC/2024/001", type: "Transfer Certificate", student: "Rahul Kumar", class: "10-A", issueDate: "2024-03-01", status: "issued" },
  { id: "2", certificateNo: "BC/2024/015", type: "Bonafide Certificate", student: "Priya Singh", class: "9-B", issueDate: "2024-02-28", status: "issued" },
  { id: "3", certificateNo: "CC/2024/008", type: "Character Certificate", student: "Amit Sharma", class: "12-A", issueDate: "2024-02-25", status: "pending" },
];

export default function CertificatesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isGenerateDialogOpen, setIsGenerateDialogOpen] = useState(false);
  const [selectedType, setSelectedType] = useState("");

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
        <Dialog open={isGenerateDialogOpen} onOpenChange={setIsGenerateDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-generate-certificate">
              <Plus className="h-4 w-4 mr-2" />
              Generate Certificate
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Generate Certificate</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Certificate Type</label>
                <Select value={selectedType} onValueChange={setSelectedType}>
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
                <label className="text-sm font-medium">Search Student</label>
                <Input placeholder="Enter name or admission number" data-testid="input-search-student" />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Issue Date</label>
                <Input type="date" defaultValue={new Date().toISOString().split('T')[0]} data-testid="input-issue-date" />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Remarks (Optional)</label>
                <Input placeholder="Additional notes" data-testid="input-remarks" />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsGenerateDialogOpen(false)}>Cancel</Button>
              <Button data-testid="button-create-certificate">
                <Award className="h-4 w-4 mr-2" />
                Generate
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {certificateTypes.slice(0, 4).map((type) => (
          <Card key={type.id} className="hover-elevate cursor-pointer" onClick={() => {
            setSelectedType(type.id);
            setIsGenerateDialogOpen(true);
          }}>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10 text-primary">
                  <type.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-medium">{type.name}</p>
                  <p className="text-xs text-muted-foreground">{type.description}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="recent" className="space-y-4">
        <TabsList>
          <TabsTrigger value="recent">Recent Certificates</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
        </TabsList>

        <TabsContent value="recent">
          <Card>
            <CardHeader className="pb-4">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search certificates..."
                    className="pl-9"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    data-testid="input-search-certificates"
                  />
                </div>
                <Select defaultValue="all">
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Certificate Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    {certificateTypes.map((type) => (
                      <SelectItem key={type.id} value={type.id}>{type.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentCertificates.map((cert) => (
                  <div
                    key={cert.id}
                    className="flex flex-col md:flex-row md:items-center justify-between p-4 rounded-lg border gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Award className="h-6 w-6" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium">{cert.type}</p>
                          <Badge variant={cert.status === "issued" ? "default" : "secondary"}>
                            {cert.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {cert.student} | Class {cert.class}
                        </p>
                        <p className="text-xs text-muted-foreground font-mono">
                          {cert.certificateNo} | Issued: {cert.issueDate}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">
                        <Eye className="h-4 w-4 mr-2" />
                        View
                      </Button>
                      <Button variant="outline" size="sm">
                        <Download className="h-4 w-4 mr-2" />
                        Download
                      </Button>
                      <Button variant="outline" size="sm">
                        <Printer className="h-4 w-4 mr-2" />
                        Print
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="templates">
          <Card>
            <CardHeader>
              <CardTitle>Certificate Templates</CardTitle>
              <CardDescription>Customize the appearance of your certificates</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {certificateTypes.map((type) => (
                  <Card key={type.id} className="hover-elevate">
                    <CardContent className="p-4">
                      <div className="aspect-[4/3] rounded-lg bg-gradient-to-br from-primary/5 to-primary/10 flex items-center justify-center mb-3 border-2 border-dashed border-primary/20">
                        <type.icon className="h-12 w-12 text-primary/40" />
                      </div>
                      <p className="font-medium">{type.name}</p>
                      <p className="text-sm text-muted-foreground">{type.description}</p>
                      <Button variant="outline" size="sm" className="w-full mt-3">
                        Customize Template
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
