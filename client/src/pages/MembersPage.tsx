import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Search,
  Users,
  BookOpen,
  GraduationCap,
  UserCog,
  History,
} from "lucide-react";

type LibraryMember = {
  id: string;
  type: 'student' | 'teacher';
  name: string;
  admissionNo?: string;
  classId?: string;
  email?: string;
  phone?: string;
  activeLoans: number;
  totalBorrowed: number;
};

type BorrowingHistory = {
  id: string;
  bookId: string;
  bookTitle: string;
  issueDate: string;
  dueDate: string;
  returnDate?: string;
  status: string;
  fineAmount?: string;
};

export default function MembersPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [selectedMember, setSelectedMember] = useState<LibraryMember | null>(null);

  const { data: members, isLoading } = useQuery<LibraryMember[]>({
    queryKey: ["/api/librarian/members"],
  });

  const { data: memberHistory, isLoading: historyLoading } = useQuery<BorrowingHistory[]>({
    queryKey: ["/api/librarian/member", selectedMember?.id, "history"],
    queryFn: async () => {
      if (!selectedMember) return [];
      const res = await fetch(`/api/librarian/member/${selectedMember.id}/history`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    },
    enabled: !!selectedMember,
  });

  const filteredMembers = (members || []).filter((member) => {
    const matchesSearch = 
      member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.admissionNo?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.email?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = typeFilter === "all" || member.type === typeFilter;
    return matchesSearch && matchesType;
  });

  const totalMembers = members?.length || 0;
  const studentCount = members?.filter(m => m.type === 'student').length || 0;
  const teacherCount = members?.filter(m => m.type === 'teacher').length || 0;
  const activeLoansCount = members?.reduce((sum, m) => sum + m.activeLoans, 0) || 0;

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2" data-testid="text-page-title">
            <Users className="h-7 w-7" />
            Library Members
          </h1>
          <p className="text-muted-foreground">Students and teachers who can borrow books</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Members</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-members">{totalMembers}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Students</CardTitle>
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-student-count">{studentCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Teachers</CardTitle>
            <UserCog className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-teacher-count">{teacherCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Loans</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600" data-testid="text-active-loans">{activeLoansCount}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col md:flex-row gap-4 justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, admission no, email..."
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                data-testid="input-search-members"
              />
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-[160px]" data-testid="select-type-filter">
                <SelectValue placeholder="Member Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="student">Students</SelectItem>
                <SelectItem value="teacher">Teachers</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-2">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : filteredMembers.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No members found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>ID/Email</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead className="text-center">Active Loans</TableHead>
                    <TableHead className="text-center">Total Borrowed</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredMembers.map((member) => (
                    <TableRow key={member.id} data-testid={`row-member-${member.id}`}>
                      <TableCell className="font-medium" data-testid={`text-name-${member.id}`}>{member.name}</TableCell>
                      <TableCell>
                        <Badge variant={member.type === 'student' ? 'default' : 'secondary'} data-testid={`badge-type-${member.id}`}>
                          {member.type === 'student' ? <GraduationCap className="h-3 w-3 mr-1" /> : <UserCog className="h-3 w-3 mr-1" />}
                          {member.type}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm">
                        {member.admissionNo || member.email || "-"}
                      </TableCell>
                      <TableCell>{member.phone || "-"}</TableCell>
                      <TableCell className="text-center">
                        <Badge 
                          variant={member.activeLoans > 0 ? "default" : "secondary"}
                          data-testid={`badge-active-${member.id}`}
                        >
                          {member.activeLoans}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center" data-testid={`text-total-${member.id}`}>
                        {member.totalBorrowed}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedMember(member)}
                          data-testid={`button-history-${member.id}`}
                        >
                          <History className="h-4 w-4 mr-1" />
                          History
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!selectedMember} onOpenChange={() => setSelectedMember(null)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <History className="h-5 w-5" />
              Borrowing History - {selectedMember?.name}
            </DialogTitle>
          </DialogHeader>
          <div className="py-4">
            {historyLoading ? (
              <div className="space-y-2">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            ) : !memberHistory || memberHistory.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <BookOpen className="h-10 w-10 mx-auto mb-3 opacity-50" />
                <p>No borrowing history found</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Book</TableHead>
                    <TableHead>Issue Date</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Return Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Fine</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {memberHistory.map((record) => (
                    <TableRow key={record.id} data-testid={`row-history-${record.id}`}>
                      <TableCell className="font-medium">{record.bookTitle}</TableCell>
                      <TableCell>{new Date(record.issueDate).toLocaleDateString()}</TableCell>
                      <TableCell>{new Date(record.dueDate).toLocaleDateString()}</TableCell>
                      <TableCell>
                        {record.returnDate ? new Date(record.returnDate).toLocaleDateString() : "-"}
                      </TableCell>
                      <TableCell>
                        <Badge variant={record.status === 'issued' ? 'default' : 'secondary'}>
                          {record.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {parseFloat(record.fineAmount || "0") > 0 ? (
                          <span className="text-destructive font-medium">₹{record.fineAmount}</span>
                        ) : (
                          "-"
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
