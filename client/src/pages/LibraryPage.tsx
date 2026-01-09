import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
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
  Plus,
  Search,
  Filter,
  MoreVertical,
  Edit,
  Trash2,
  BookOpen,
  BookCheck,
  History,
  Loader2,
  ArrowLeftRight,
  AlertTriangle,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { insertLibraryBookSchema } from "@shared/schema";
import type { LibraryBook, LibraryIssue, Student } from "@shared/schema";
import { z } from "zod";

const bookFormSchema = insertLibraryBookSchema.extend({
  title: z.string().min(1, "Title is required"),
  author: z.string().optional(),
  isbn: z.string().optional(),
  publisher: z.string().optional(),
  category: z.string().optional(),
  rackNumber: z.string().optional(),
  quantity: z.coerce.number().min(1, "Quantity must be at least 1").optional(),
  price: z.string().optional(),
});

type BookFormData = z.infer<typeof bookFormSchema>;

const BOOK_CATEGORIES = [
  "Fiction",
  "Non-Fiction",
  "Science",
  "Mathematics",
  "History",
  "Geography",
  "Literature",
  "Computer Science",
  "Reference",
  "Magazine",
  "Other"
];

export default function LibraryPage() {
  const [activeTab, setActiveTab] = useState("books");

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <BookOpen className="h-7 w-7" />
            Library Management
          </h1>
          <p className="text-muted-foreground">Manage library books, issues and returns</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-3 md:w-auto md:inline-flex">
          <TabsTrigger value="books" className="flex items-center gap-2" data-testid="tab-books">
            <BookOpen className="h-4 w-4" />
            Books
          </TabsTrigger>
          <TabsTrigger value="issue-return" className="flex items-center gap-2" data-testid="tab-issue-return">
            <ArrowLeftRight className="h-4 w-4" />
            Issue/Return
          </TabsTrigger>
          <TabsTrigger value="history" className="flex items-center gap-2" data-testid="tab-history">
            <History className="h-4 w-4" />
            History
          </TabsTrigger>
        </TabsList>

        <TabsContent value="books">
          <BooksTab />
        </TabsContent>

        <TabsContent value="issue-return">
          <IssueReturnTab />
        </TabsContent>

        <TabsContent value="history">
          <HistoryTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function BooksTab() {
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<LibraryBook | null>(null);
  const [deleteBook, setDeleteBook] = useState<LibraryBook | null>(null);

  const { data: books, isLoading, error } = useQuery<LibraryBook[]>({
    queryKey: ["/api/library/books"],
  });

  const deleteBookMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest("DELETE", `/api/library/books/${id}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/library/books"] });
    },
  });

  const filteredBooks = (books || []).filter((book) => {
    const matchesSearch = 
      book.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.author?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.isbn?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === "all" || book.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <>
      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col md:flex-row gap-4 justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by title, author, ISBN..."
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                data-testid="input-search-books"
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-[160px]" data-testid="select-category-filter">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {BOOK_CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger asChild>
                  <Button data-testid="button-add-book">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Book
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Add New Book</DialogTitle>
                  </DialogHeader>
                  <BookForm onClose={() => setIsAddDialogOpen(false)} />
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <TableSkeleton />
          ) : error ? (
            <EmptyState icon={BookOpen} title="Failed to load books" description="Please try again later" />
          ) : filteredBooks.length === 0 ? (
            <EmptyState icon={BookOpen} title="No books found" description="Try adjusting your search or add a new book" />
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Author</TableHead>
                    <TableHead>ISBN</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Rack</TableHead>
                    <TableHead className="text-center">Available</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredBooks.map((book) => (
                    <TableRow key={book.id} data-testid={`row-book-${book.id}`}>
                      <TableCell className="font-medium">{book.title}</TableCell>
                      <TableCell>{book.author || "-"}</TableCell>
                      <TableCell className="font-mono text-sm">{book.isbn || "-"}</TableCell>
                      <TableCell>
                        {book.category && <Badge variant="secondary">{book.category}</Badge>}
                      </TableCell>
                      <TableCell>{book.rackNumber || "-"}</TableCell>
                      <TableCell className="text-center">
                        <Badge variant={(book.availableQuantity || 0) > 0 ? "default" : "destructive"}>
                          {book.availableQuantity || 0} / {book.quantity || 0}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" data-testid={`button-actions-${book.id}`}>
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => setEditingBook(book)}>
                              <Edit className="h-4 w-4 mr-2" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="text-destructive"
                              onClick={() => setDeleteBook(book)}
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!editingBook} onOpenChange={() => setEditingBook(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Book</DialogTitle>
          </DialogHeader>
          {editingBook && <BookForm book={editingBook} onClose={() => setEditingBook(null)} />}
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteBook} onOpenChange={() => setDeleteBook(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Book</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{deleteBook?.title}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (deleteBook) {
                  deleteBookMutation.mutate(deleteBook.id);
                  setDeleteBook(null);
                }
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

function BookForm({ book, onClose }: { book?: LibraryBook; onClose: () => void }) {
  const { toast } = useToast();
  
  const form = useForm<BookFormData>({
    resolver: zodResolver(bookFormSchema),
    defaultValues: {
      title: book?.title || "",
      author: book?.author || "",
      isbn: book?.isbn || "",
      publisher: book?.publisher || "",
      category: book?.category || "",
      rackNumber: book?.rackNumber || "",
      quantity: book?.quantity || 1,
      availableQuantity: book?.availableQuantity || 1,
      price: book?.price || "",
      description: book?.description || "",
    },
  });

  const createBookMutation = useMutation({
    mutationFn: async (data: BookFormData) => {
      if (book) {
        const response = await apiRequest("PUT", `/api/library/books/${book.id}`, data);
        return response.json();
      } else {
        const dataWithAvailable = {
          ...data,
          availableQuantity: data.quantity || 1,
        };
        const response = await apiRequest("POST", "/api/library/books", dataWithAvailable);
        return response.json();
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/library/books"] });
      toast({
        title: book ? "Book Updated" : "Book Added",
        description: book ? "Book has been updated successfully." : "New book has been added to the library.",
      });
      onClose();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to save book. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: BookFormData) => {
    createBookMutation.mutate(data);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Title *</FormLabel>
                <FormControl>
                  <Input placeholder="Enter book title" data-testid="input-book-title" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="author"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Author</FormLabel>
                <FormControl>
                  <Input placeholder="Enter author name" data-testid="input-book-author" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <FormField
            control={form.control}
            name="isbn"
            render={({ field }) => (
              <FormItem>
                <FormLabel>ISBN</FormLabel>
                <FormControl>
                  <Input placeholder="978-0-xxx" data-testid="input-book-isbn" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="publisher"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Publisher</FormLabel>
                <FormControl>
                  <Input placeholder="Enter publisher" data-testid="input-book-publisher" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="category"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Category</FormLabel>
                <Select onValueChange={field.onChange} value={field.value || ""}>
                  <FormControl>
                    <SelectTrigger data-testid="select-book-category">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {BOOK_CATEGORIES.map((cat) => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <FormField
            control={form.control}
            name="rackNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Rack Number</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., A-01" data-testid="input-book-rack" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="quantity"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Quantity</FormLabel>
                <FormControl>
                  <Input type="number" min={1} data-testid="input-book-quantity" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="price"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Price (₹)</FormLabel>
                <FormControl>
                  <Input placeholder="0.00" data-testid="input-book-price" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <div className="flex justify-end gap-3 pt-4 border-t">
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button 
            type="submit" 
            disabled={createBookMutation.isPending}
            data-testid="button-save-book"
          >
            {createBookMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            {book ? "Update Book" : "Add Book"}
          </Button>
        </div>
      </form>
    </Form>
  );
}

function IssueReturnTab() {
  const { toast } = useToast();
  const [studentSearch, setStudentSearch] = useState("");
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [selectedBookId, setSelectedBookId] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [returnId, setReturnId] = useState<string | null>(null);

  const { data: students } = useQuery<Student[]>({
    queryKey: ["/api/students"],
  });

  const { data: books } = useQuery<LibraryBook[]>({
    queryKey: ["/api/library/books"],
  });

  const { data: issuedBooks, isLoading: issuedLoading } = useQuery<LibraryIssue[]>({
    queryKey: ["/api/library/issued", "issued"],
    queryFn: async () => {
      const res = await fetch("/api/library/issued?status=issued", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    },
  });

  const issueMutation = useMutation({
    mutationFn: async (data: { bookId: string; memberId: string; issueDate: string; dueDate: string }) => {
      const response = await apiRequest("POST", "/api/library/issue", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/library/books"] });
      queryClient.invalidateQueries({ queryKey: ["/api/library/issued"] });
      toast({
        title: "Book Issued",
        description: "Book has been issued successfully.",
      });
      setSelectedStudentId("");
      setSelectedBookId("");
      setDueDate("");
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to issue book.",
        variant: "destructive",
      });
    },
  });

  const returnMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest("POST", `/api/library/return/${id}`, { finePerDay: "2" });
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/library/books"] });
      queryClient.invalidateQueries({ queryKey: ["/api/library/issued"] });
      queryClient.invalidateQueries({ queryKey: ["/api/library/history"] });
      const fine = parseFloat(data.fineAmount || "0");
      if (fine > 0) {
        toast({
          title: "Book Returned with Fine",
          description: `Fine of ₹${fine.toFixed(2)} for late return.`,
        });
      } else {
        toast({
          title: "Book Returned",
          description: "Book has been returned successfully.",
        });
      }
      setReturnId(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to return book.",
        variant: "destructive",
      });
    },
  });

  const handleIssue = () => {
    if (!selectedStudentId || !selectedBookId || !dueDate) {
      toast({
        title: "Missing Information",
        description: "Please select student, book, and due date.",
        variant: "destructive",
      });
      return;
    }

    const today = new Date().toISOString().split('T')[0];
    issueMutation.mutate({
      bookId: selectedBookId,
      memberId: selectedStudentId,
      issueDate: today,
      dueDate: dueDate,
    });
  };

  const filteredStudents = (students || []).filter((student) =>
    `${student.firstName} ${student.lastName}`.toLowerCase().includes(studentSearch.toLowerCase()) ||
    student.admissionNo.toLowerCase().includes(studentSearch.toLowerCase())
  );

  const availableBooks = (books || []).filter(book => (book.availableQuantity || 0) > 0);

  const getStudentName = (memberId: string) => {
    const student = students?.find(s => s.id === memberId);
    return student ? `${student.firstName} ${student.lastName}` : memberId;
  };

  const getBookTitle = (bookId: string) => {
    const book = books?.find(b => b.id === bookId);
    return book?.title || bookId;
  };

  const isOverdue = (dueDate: string) => {
    const today = new Date();
    const due = new Date(dueDate);
    return today > due;
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookCheck className="h-5 w-5" />
            Issue Book
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">Select Student</label>
            <Input
              placeholder="Search student by name or admission no..."
              value={studentSearch}
              onChange={(e) => setStudentSearch(e.target.value)}
              className="mb-2"
              data-testid="input-search-student"
            />
            {studentSearch && (
              <div className="border rounded-md max-h-40 overflow-y-auto">
                {filteredStudents.slice(0, 5).map((student) => (
                  <div
                    key={student.id}
                    className={`p-2 cursor-pointer hover-elevate ${selectedStudentId === student.id ? 'bg-primary/10' : ''}`}
                    onClick={() => {
                      setSelectedStudentId(student.id);
                      setStudentSearch(`${student.firstName} ${student.lastName}`);
                    }}
                    data-testid={`option-student-${student.id}`}
                  >
                    <p className="font-medium">{student.firstName} {student.lastName}</p>
                    <p className="text-sm text-muted-foreground">{student.admissionNo}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div>
            <label className="text-sm font-medium mb-2 block">Select Book</label>
            <Select value={selectedBookId} onValueChange={setSelectedBookId}>
              <SelectTrigger data-testid="select-book">
                <SelectValue placeholder="Select a book" />
              </SelectTrigger>
              <SelectContent>
                {availableBooks.map((book) => (
                  <SelectItem key={book.id} value={book.id}>
                    {book.title} ({book.availableQuantity} available)
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-sm font-medium mb-2 block">Due Date</label>
            <Input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
              data-testid="input-due-date"
            />
          </div>
          <Button 
            className="w-full" 
            onClick={handleIssue}
            disabled={issueMutation.isPending}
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
            <ArrowLeftRight className="h-5 w-5" />
            Currently Issued Books
          </CardTitle>
        </CardHeader>
        <CardContent>
          {issuedLoading ? (
            <TableSkeleton />
          ) : !issuedBooks?.length ? (
            <EmptyState icon={BookOpen} title="No books currently issued" description="Issue books to see them here" />
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {issuedBooks.map((issue) => (
                <div 
                  key={issue.id} 
                  className="flex items-center justify-between p-3 border rounded-md"
                  data-testid={`issued-book-${issue.id}`}
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{getBookTitle(issue.bookId)}</p>
                    <p className="text-sm text-muted-foreground">{getStudentName(issue.memberId)}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-muted-foreground">Due: {issue.dueDate}</span>
                      {isOverdue(issue.dueDate) && (
                        <Badge variant="destructive" className="text-xs">
                          <AlertTriangle className="h-3 w-3 mr-1" />
                          Overdue
                        </Badge>
                      )}
                    </div>
                  </div>
                  <Button 
                    size="sm"
                    onClick={() => setReturnId(issue.id)}
                    data-testid={`button-return-${issue.id}`}
                  >
                    Return
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <AlertDialog open={!!returnId} onOpenChange={() => setReturnId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Return Book</AlertDialogTitle>
            <AlertDialogDescription>
              Confirm book return. A fine of ₹2/day will be charged for overdue returns.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => returnId && returnMutation.mutate(returnId)}
              disabled={returnMutation.isPending}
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

function HistoryTab() {
  const [statusFilter, setStatusFilter] = useState("all");

  const { data: allIssues, isLoading } = useQuery<LibraryIssue[]>({
    queryKey: ["/api/library/history"],
    queryFn: async () => {
      const res = await fetch("/api/library/history", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    },
  });

  const { data: students } = useQuery<Student[]>({
    queryKey: ["/api/students"],
  });

  const { data: books } = useQuery<LibraryBook[]>({
    queryKey: ["/api/library/books"],
  });

  const getStudentName = (memberId: string) => {
    const student = students?.find(s => s.id === memberId);
    return student ? `${student.firstName} ${student.lastName}` : memberId;
  };

  const getBookTitle = (bookId: string) => {
    const book = books?.find(b => b.id === bookId);
    return book?.title || bookId;
  };

  const isOverdue = (issue: LibraryIssue) => {
    if (issue.status === 'returned') {
      const returnDate = new Date(issue.returnDate!);
      const dueDate = new Date(issue.dueDate);
      return returnDate > dueDate;
    } else {
      const today = new Date();
      const dueDate = new Date(issue.dueDate);
      return today > dueDate;
    }
  };

  const getStatus = (issue: LibraryIssue) => {
    if (issue.status === 'returned') return 'returned';
    if (isOverdue(issue)) return 'overdue';
    return 'issued';
  };

  const filteredIssues = (allIssues || []).filter((issue) => {
    if (statusFilter === "all") return true;
    return getStatus(issue) === statusFilter;
  });

  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
          <CardTitle className="flex items-center gap-2">
            <History className="h-5 w-5" />
            Borrowing History
          </CardTitle>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[160px]" data-testid="select-status-filter">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="issued">Issued</SelectItem>
              <SelectItem value="returned">Returned</SelectItem>
              <SelectItem value="overdue">Overdue</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <TableSkeleton />
        ) : !filteredIssues.length ? (
          <EmptyState icon={History} title="No history found" description="Issue history will appear here" />
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Book</TableHead>
                  <TableHead>Student</TableHead>
                  <TableHead>Issue Date</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead>Return Date</TableHead>
                  <TableHead>Fine</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredIssues.map((issue) => {
                  const status = getStatus(issue);
                  return (
                    <TableRow key={issue.id} data-testid={`row-history-${issue.id}`}>
                      <TableCell className="font-medium">{getBookTitle(issue.bookId)}</TableCell>
                      <TableCell>{getStudentName(issue.memberId)}</TableCell>
                      <TableCell>{issue.issueDate}</TableCell>
                      <TableCell>{issue.dueDate}</TableCell>
                      <TableCell>{issue.returnDate || "-"}</TableCell>
                      <TableCell>
                        {parseFloat(issue.fineAmount || "0") > 0 
                          ? `₹${parseFloat(issue.fineAmount || "0").toFixed(2)}` 
                          : "-"}
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant={
                            status === 'returned' ? 'secondary' : 
                            status === 'overdue' ? 'destructive' : 
                            'default'
                          }
                        >
                          {status === 'overdue' && <AlertTriangle className="h-3 w-3 mr-1" />}
                          {status.charAt(0).toUpperCase() + status.slice(1)}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function EmptyState({ icon: Icon, title, description }: { icon: React.ElementType; title: string; description: string }) {
  return (
    <div className="text-center py-12">
      <Icon className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
      <h3 className="text-lg font-medium">{title}</h3>
      <p className="text-muted-foreground">{description}</p>
    </div>
  );
}

function TableSkeleton() {
  return (
    <div className="space-y-4">
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="flex items-center gap-4 p-4">
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-3 w-24" />
          </div>
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-6 w-16" />
        </div>
      ))}
    </div>
  );
}
