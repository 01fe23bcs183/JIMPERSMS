import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format, isPast, isToday } from "date-fns";
import { 
  Plus, 
  BookOpen, 
  Edit, 
  Trash2, 
  Calendar, 
  Filter,
  FileText,
  Clock,
  CheckCircle,
  AlertTriangle,
  GraduationCap
} from "lucide-react";
import type { Homework, Class, Subject, User } from "@shared/schema";

const homeworkFormSchema = z.object({
  classId: z.string().min(1, "Class is required"),
  sectionId: z.string().optional(),
  subjectId: z.string().min(1, "Subject is required"),
  teacherId: z.string().min(1, "Teacher is required"),
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  attachmentUrl: z.string().optional(),
  homeworkDate: z.string().min(1, "Assignment date is required"),
  submissionDate: z.string().min(1, "Due date is required"),
});

type HomeworkFormData = z.infer<typeof homeworkFormSchema>;

export default function HomeworkPage() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingHomework, setEditingHomework] = useState<Homework | null>(null);
  const [deleteHomework, setDeleteHomework] = useState<Homework | null>(null);
  const [filterClass, setFilterClass] = useState<string>("all");
  const [filterSubject, setFilterSubject] = useState<string>("all");

  const { data: homeworkList, isLoading: loadingHomework } = useQuery<Homework[]>({
    queryKey: ["/api/homework"],
  });

  const { data: classes } = useQuery<Class[]>({
    queryKey: ["/api/classes"],
  });

  const { data: subjects } = useQuery<Subject[]>({
    queryKey: ["/api/subjects"],
  });

  const { data: teachers } = useQuery<User[]>({
    queryKey: ["/api/teachers"],
  });

  const form = useForm<HomeworkFormData>({
    resolver: zodResolver(homeworkFormSchema),
    defaultValues: {
      classId: "",
      sectionId: "",
      subjectId: "",
      teacherId: user?.id || "",
      title: "",
      description: "",
      attachmentUrl: "",
      homeworkDate: new Date().toISOString().split("T")[0],
      submissionDate: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: HomeworkFormData) => {
      return apiRequest("/api/homework", {
        method: "POST",
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/homework"] });
      setIsAddDialogOpen(false);
      form.reset();
      toast({ title: "Homework created successfully" });
    },
    onError: () => {
      toast({ title: "Failed to create homework", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: HomeworkFormData }) => {
      return apiRequest(`/api/homework/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/homework"] });
      setEditingHomework(null);
      form.reset();
      toast({ title: "Homework updated successfully" });
    },
    onError: () => {
      toast({ title: "Failed to update homework", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest(`/api/homework/${id}`, {
        method: "DELETE",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/homework"] });
      setDeleteHomework(null);
      toast({ title: "Homework deleted successfully" });
    },
    onError: () => {
      toast({ title: "Failed to delete homework", variant: "destructive" });
    },
  });

  const handleOpenAddDialog = () => {
    form.reset({
      classId: "",
      sectionId: "",
      subjectId: "",
      teacherId: user?.id || "",
      title: "",
      description: "",
      attachmentUrl: "",
      homeworkDate: new Date().toISOString().split("T")[0],
      submissionDate: "",
    });
    setIsAddDialogOpen(true);
  };

  const handleOpenEditDialog = (hw: Homework) => {
    form.reset({
      classId: hw.classId,
      sectionId: hw.sectionId || "",
      subjectId: hw.subjectId,
      teacherId: hw.teacherId,
      title: hw.title,
      description: hw.description || "",
      attachmentUrl: hw.attachmentUrl || "",
      homeworkDate: hw.homeworkDate,
      submissionDate: hw.submissionDate,
    });
    setEditingHomework(hw);
  };

  const handleSubmit = (data: HomeworkFormData) => {
    if (editingHomework) {
      updateMutation.mutate({ id: editingHomework.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const isDialogOpen = isAddDialogOpen || !!editingHomework;
  const closeDialog = () => {
    setIsAddDialogOpen(false);
    setEditingHomework(null);
    form.reset();
  };

  const canManageHomework = user?.role === "admin" || user?.role === "teacher";

  const getClassName = (classId: string) => {
    return classes?.find((c) => c.id === classId)?.name || "Unknown";
  };

  const getSubjectName = (subjectId: string) => {
    return subjects?.find((s) => s.id === subjectId)?.name || "Unknown";
  };

  const getTeacherName = (teacherId: string) => {
    const teacher = teachers?.find((t) => t.id === teacherId);
    return teacher ? `${teacher.firstName} ${teacher.lastName}` : "Unknown";
  };

  const getDueStatus = (dueDate: string) => {
    const due = new Date(dueDate);
    if (isPast(due) && !isToday(due)) {
      return { label: "Overdue", variant: "destructive" as const, icon: AlertTriangle };
    }
    if (isToday(due)) {
      return { label: "Due Today", variant: "secondary" as const, icon: Clock };
    }
    return { label: "Upcoming", variant: "outline" as const, icon: Calendar };
  };

  const filteredHomework = homeworkList?.filter((hw) => {
    if (filterClass !== "all" && hw.classId !== filterClass) return false;
    if (filterSubject !== "all" && hw.subjectId !== filterSubject) return false;
    return true;
  });

  if (loadingHomework) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <BookOpen className="h-6 w-6" />
            Homework
          </h1>
          <p className="text-muted-foreground">Manage homework assignments</p>
        </div>
        {canManageHomework && (
          <Button onClick={handleOpenAddDialog} data-testid="button-add-homework">
            <Plus className="h-4 w-4 mr-2" />
            Add Homework
          </Button>
        )}
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Filters:</span>
            </div>
            <Select value={filterClass} onValueChange={setFilterClass}>
              <SelectTrigger className="w-40" data-testid="select-filter-class">
                <SelectValue placeholder="All Classes" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Classes</SelectItem>
                {classes?.map((cls) => (
                  <SelectItem key={cls.id} value={cls.id}>
                    {cls.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterSubject} onValueChange={setFilterSubject}>
              <SelectTrigger className="w-40" data-testid="select-filter-subject">
                <SelectValue placeholder="All Subjects" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Subjects</SelectItem>
                {subjects?.map((sub) => (
                  <SelectItem key={sub.id} value={sub.id}>
                    {sub.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {filteredHomework?.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12">
              <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-lg font-medium">No homework assignments</p>
              <p className="text-muted-foreground text-sm">
                {canManageHomework ? "Create your first homework assignment" : "No homework assigned yet"}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Class</TableHead>
                    <TableHead>Subject</TableHead>
                    <TableHead>Assigned</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Status</TableHead>
                    {canManageHomework && <TableHead className="text-right">Actions</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredHomework?.map((hw) => {
                    const status = getDueStatus(hw.submissionDate);
                    const StatusIcon = status.icon;
                    return (
                      <TableRow key={hw.id} data-testid={`row-homework-${hw.id}`}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <FileText className="h-4 w-4 text-muted-foreground" />
                            <div>
                              <p className="font-medium">{hw.title}</p>
                              {hw.description && (
                                <p className="text-sm text-muted-foreground line-clamp-1">
                                  {hw.description}
                                </p>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{getClassName(hw.classId)}</Badge>
                        </TableCell>
                        <TableCell>{getSubjectName(hw.subjectId)}</TableCell>
                        <TableCell>
                          <div className="text-sm">
                            {format(new Date(hw.homeworkDate), "MMM dd, yyyy")}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            {format(new Date(hw.submissionDate), "MMM dd, yyyy")}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={status.variant} className="flex items-center gap-1 w-fit">
                            <StatusIcon className="h-3 w-3" />
                            {status.label}
                          </Badge>
                        </TableCell>
                        {canManageHomework && (
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleOpenEditDialog(hw)}
                                data-testid={`button-edit-homework-${hw.id}`}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setDeleteHomework(hw)}
                                className="text-destructive hover:text-destructive"
                                data-testid={`button-delete-homework-${hw.id}`}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        )}
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={(open) => !open && closeDialog()}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingHomework ? "Edit Homework" : "Create Homework"}</DialogTitle>
            <DialogDescription>
              {editingHomework ? "Update the homework details" : "Assign new homework to a class"}
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="classId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Class</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-homework-class">
                            <SelectValue placeholder="Select class" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {classes?.map((cls) => (
                            <SelectItem key={cls.id} value={cls.id}>
                              {cls.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="subjectId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Subject</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-homework-subject">
                            <SelectValue placeholder="Select subject" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {subjects?.map((sub) => (
                            <SelectItem key={sub.id} value={sub.id}>
                              {sub.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="teacherId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Assigned By</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-homework-teacher">
                          <SelectValue placeholder="Select teacher" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {teachers?.map((teacher) => (
                          <SelectItem key={teacher.id} value={teacher.id}>
                            {teacher.firstName} {teacher.lastName}
                          </SelectItem>
                        ))}
                        {user && (
                          <SelectItem value={user.id}>
                            {user.firstName} {user.lastName} (You)
                          </SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter homework title" {...field} data-testid="input-homework-title" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Enter homework description and instructions"
                        className="min-h-24"
                        {...field}
                        data-testid="input-homework-description"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="homeworkDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Assigned Date</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} data-testid="input-homework-date" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="submissionDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Due Date</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} data-testid="input-homework-due-date" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="attachmentUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Attachment URL (Optional)</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Enter file URL if any"
                        {...field}
                        data-testid="input-homework-attachment"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="button" variant="outline" onClick={closeDialog}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending}
                  data-testid="button-submit-homework"
                >
                  {createMutation.isPending || updateMutation.isPending
                    ? "Saving..."
                    : editingHomework
                    ? "Update Homework"
                    : "Create Homework"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteHomework} onOpenChange={(open) => !open && setDeleteHomework(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Homework</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{deleteHomework?.title}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteHomework && deleteMutation.mutate(deleteHomework.id)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-delete-homework"
            >
              {deleteMutation.isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}