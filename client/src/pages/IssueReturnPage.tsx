import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Label } from "@/components/ui/label";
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  ArrowLeftRight,
  BookPlus,
  RotateCcw,
  Search,
  AlertTriangle,
  Loader2,
  Calendar,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { LibraryBook, Student } from "@shared/schema";

type IssuedBook = {
  id: string;
  bookId: string;
  bookTitle: string;
  bookIsbn: string;
  memberId: string;
  memberName: string;
  memberType: string;
  issueDate: string;
  dueDate: string;
  status: string;
};

export default function IssueReturnPage() {
  const { toast } = useToast();
  const [memberSearch, setMemberSearch] = useState("");
  const [bookSearch, setBookSearch] = useState("");
  const [selectedMemberId, setSelectedMemberId] = useState("");
  const [selectedBookId, setSelectedBookId] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [returnId, setReturnId] = useState<string | null>(null);
  const [returnBookInfo, setReturnBookInfo] = useState<IssuedBook | null>(null);

  const { data: students } = useQuery<Student[]>({
    queryKey: ["/api/students"],
  });

  const { data: books } = useQuery<LibraryBook[]>({
    queryKey: ["/api/librarian/books"],
  });

  const { data: issuedBooks, isLoading: issuedLoading } = useQuery<IssuedBook[]>({
    queryKey: ["/api/librarian/issued", "issued"],
    queryFn: async () => {
      const res = await fetch("/api/librarian/issued?status=issued", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    },
  });

  const issueMutation = useMutation({
    mutationFn: async (data: { bookId: string; memberId: string; issueDate: string; dueDate: string }) => {
      const response = await apiRequest("POST", "/api/librarian/issue", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/librarian/books"] });
      queryClient.invalidateQueries({ queryKey: ["/api/librarian/issued"] });
      toast({ title: "Book Issued", description: "Book has been issued successfully." });
      setSelectedMemberId("");
      setSelectedBookId("");
      setDueDate("");
      setMemberSearch("");
      setBookSearch("");
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const returnMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest("POST", `/api/librarian/return/${id}`, {});
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/librarian/books"] });
      queryClient.invalidateQueries({ queryKey: ["/api/librarian/issued"] });
      const fine = data.calculatedFine || 0;
      if (fine > 0) {
        toast({
          title: "Book Returned with Fine",
          description: `Fine of ₹${fine.toFixed(2)} for late return.`,
        });
      } else {
        toast({ title: "Book Returned", description: "Book has been returned successfully." });
      }
      setReturnId(null);
      setReturnBookInfo(null);
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const handleIssue = () => {
    if (!selectedMemberId || !selectedBookId || !dueDate) {
      toast({
        title: "Missing Information",
        description: "Please select member, book, and due date.",
        variant: "destructive",
      });
      return;
    }
    const today = new Date().toISOString().split('T')[0];
    issueMutation.mutate({
      bookId: selectedBookId,
      memberId: selectedMemberId,
      issueDate: today,
      dueDate: dueDate,
    });
  };

  const filteredStudents = (students || []).filter((student) =>
    `${student.firstName} ${student.lastName}`.toLowerCase().includes(memberSearch.toLowerCase()) ||
    student.admissionNo.toLowerCase().includes(memberSearch.toLowerCase())
  );

  const availableBooks = (books || []).filter(book => 
    (book.availableQuantity || 0) > 0 &&
    (book.title?.toLowerCase().includes(bookSearch.toLowerCase()) ||
     book.isbn?.toLowerCase().includes(bookSearch.toLowerCase()))
  );

  const isOverdue = (dueDate: string) => {
    return new Date() > new Date(dueDate);
  };

  const calculateFine = (dueDate: string) => {
    const today = new Date();
    const due = new Date(dueDate);
    if (today <= due) return 0;
    const diffTime = Math.abs(today.getTime() - due.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays * 2;
  };

  const handleReturnClick = (issue: IssuedBook) => {
    setReturnBookInfo(issue);
    setReturnId(issue.id);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2" data-testid="text-page-title">
            <ArrowLeftRight className="h-7 w-7" />
            Issue / Return Books
          </h1>
          <p className="text-muted-foreground">Issue books to members and process returns</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookPlus className="h-5 w-5" />
              Issue Book
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Select Member</Label>
              <Input
                placeholder="Search member by name or admission no..."
                value={memberSearch}
                onChange={(e) => setMemberSearch(e.target.value)}
                data-testid="input-member-search"
              />
              {memberSearch && (
                <Select value={selectedMemberId} onValueChange={setSelectedMemberId}>
                  <SelectTrigger data-testid="select-member">
                    <SelectValue placeholder="Select a member" />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredStudents.slice(0, 10).map((student) => (
                      <SelectItem key={student.id} value={student.id}>
                        {student.firstName} {student.lastName} ({student.admissionNo})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            <div className="space-y-2">
              <Label>Select Book</Label>
              <Input
                placeholder="Search book by title or ISBN..."
                value={bookSearch}
                onChange={(e) => setBookSearch(e.target.value)}
                data-testid="input-book-search"
              />
              {bookSearch && (
                <Select value={selectedBookId} onValueChange={setSelectedBookId}>
                  <SelectTrigger data-testid="select-book">
                    <SelectValue placeholder="Select a book" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableBooks.slice(0, 10).map((book) => (
                      <SelectItem key={book.id} value={book.id}>
                        {book.title} {book.isbn && `(${book.isbn})`} - {book.availableQuantity} available
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            <div className="space-y-2">
              <Label>Due Date</Label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="date"
                  className="pl-9"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  data-testid="input-due-date"
                />
              </div>
            </div>

            <Button
              className="w-full"
              onClick={handleIssue}
              disabled={issueMutation.isPending || !selectedMemberId || !selectedBookId || !dueDate}
              data-testid="button-issue-book"
            >
              {issueMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Issue Book
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <RotateCcw className="h-5 w-5" />
              Currently Issued Books
            </CardTitle>
          </CardHeader>
          <CardContent>
            {issuedLoading ? (
              <div className="space-y-2">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : !issuedBooks || issuedBooks.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <ArrowLeftRight className="h-10 w-10 mx-auto mb-3 opacity-50" />
                <p>No books currently issued</p>
              </div>
            ) : (
              <div className="overflow-x-auto max-h-[400px] overflow-y-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Book</TableHead>
                      <TableHead>Member</TableHead>
                      <TableHead>Due Date</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {issuedBooks.map((issue) => (
                      <TableRow key={issue.id} data-testid={`row-issued-${issue.id}`}>
                        <TableCell className="font-medium">
                          <div>{issue.bookTitle}</div>
                          {issue.bookIsbn && (
                            <div className="text-xs text-muted-foreground">{issue.bookIsbn}</div>
                          )}
                        </TableCell>
                        <TableCell>
                          <div>{issue.memberName}</div>
                          <Badge variant="outline" className="text-xs">{issue.memberType}</Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <span className={isOverdue(issue.dueDate) ? "text-destructive font-medium" : ""}>
                              {new Date(issue.dueDate).toLocaleDateString()}
                            </span>
                            {isOverdue(issue.dueDate) && (
                              <Badge variant="destructive" className="text-xs" data-testid={`badge-overdue-${issue.id}`}>
                                <AlertTriangle className="h-3 w-3 mr-1" />
                                Overdue
                              </Badge>
                            )}
                          </div>
                          {isOverdue(issue.dueDate) && (
                            <div className="text-xs text-destructive mt-1">
                              Fine: ₹{calculateFine(issue.dueDate)}
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleReturnClick(issue)}
                            data-testid={`button-return-${issue.id}`}
                          >
                            Return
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
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          <RecentTransactions />
        </CardContent>
      </Card>

      <AlertDialog open={!!returnId} onOpenChange={() => { setReturnId(null); setReturnBookInfo(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Return Book</AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-2">
                <p>Are you sure you want to return this book?</p>
                {returnBookInfo && (
                  <div className="bg-muted p-3 rounded-md text-sm">
                    <p><strong>Book:</strong> {returnBookInfo.bookTitle}</p>
                    <p><strong>Member:</strong> {returnBookInfo.memberName}</p>
                    <p><strong>Due Date:</strong> {new Date(returnBookInfo.dueDate).toLocaleDateString()}</p>
                    {isOverdue(returnBookInfo.dueDate) && (
                      <p className="text-destructive font-medium mt-2">
                        <AlertTriangle className="h-4 w-4 inline mr-1" />
                        Fine: ₹{calculateFine(returnBookInfo.dueDate)} (₹2/day overdue)
                      </p>
                    )}
                  </div>
                )}
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-return">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => returnId && returnMutation.mutate(returnId)}
              disabled={returnMutation.isPending}
              data-testid="button-confirm-return"
            >
              {returnMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Confirm Return
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function RecentTransactions() {
  const { data: allIssues, isLoading } = useQuery<IssuedBook[]>({
    queryKey: ["/api/librarian/issued"],
    queryFn: async () => {
      const res = await fetch("/api/librarian/issued", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    },
  });

  const recentTransactions = (allIssues || [])
    .sort((a, b) => new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime())
    .slice(0, 10);

  if (isLoading) {
    return (
      <div className="space-y-2">
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className="h-10 w-full" />
        ))}
      </div>
    );
  }

  if (recentTransactions.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <p>No recent transactions</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Book</TableHead>
            <TableHead>Member</TableHead>
            <TableHead>Issue Date</TableHead>
            <TableHead>Due Date</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {recentTransactions.map((transaction) => (
            <TableRow key={transaction.id} data-testid={`row-transaction-${transaction.id}`}>
              <TableCell className="font-medium">{transaction.bookTitle}</TableCell>
              <TableCell>{transaction.memberName}</TableCell>
              <TableCell>{new Date(transaction.issueDate).toLocaleDateString()}</TableCell>
              <TableCell>{new Date(transaction.dueDate).toLocaleDateString()}</TableCell>
              <TableCell>
                <Badge variant={transaction.status === 'issued' ? 'default' : 'secondary'}>
                  {transaction.status}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
