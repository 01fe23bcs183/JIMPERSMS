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
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import { 
  Plus, 
  Megaphone, 
  Edit, 
  Trash2, 
  Calendar, 
  Users,
  AlertCircle,
  Info,
  AlertTriangle,
  Eye
} from "lucide-react";
import type { Notice } from "@shared/schema";

const noticeFormSchema = z.object({
  title: z.string().min(1, "Title is required"),
  message: z.string().min(1, "Message is required"),
  targetRoles: z.array(z.string()).min(1, "Select at least one target role"),
  publishDate: z.string().optional(),
  expiryDate: z.string().optional(),
  isPublished: z.boolean().default(false),
});

type NoticeFormData = z.infer<typeof noticeFormSchema>;

const roleOptions = [
  { value: "admin", label: "Admin" },
  { value: "teacher", label: "Teacher" },
  { value: "student", label: "Student" },
  { value: "parent", label: "Parent" },
  { value: "accountant", label: "Accountant" },
  { value: "librarian", label: "Librarian" },
];

export default function NoticesPage() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingNotice, setEditingNotice] = useState<Notice | null>(null);
  const [deleteNotice, setDeleteNotice] = useState<Notice | null>(null);
  const [viewNotice, setViewNotice] = useState<Notice | null>(null);

  const { data: notices, isLoading } = useQuery<Notice[]>({
    queryKey: ["/api/notices"],
  });

  const form = useForm<NoticeFormData>({
    resolver: zodResolver(noticeFormSchema),
    defaultValues: {
      title: "",
      message: "",
      targetRoles: [],
      publishDate: "",
      expiryDate: "",
      isPublished: false,
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: NoticeFormData) => {
      return apiRequest("/api/notices", {
        method: "POST",
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notices"] });
      setIsAddDialogOpen(false);
      form.reset();
      toast({ title: "Notice created successfully" });
    },
    onError: () => {
      toast({ title: "Failed to create notice", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: NoticeFormData }) => {
      return apiRequest(`/api/notices/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notices"] });
      setEditingNotice(null);
      form.reset();
      toast({ title: "Notice updated successfully" });
    },
    onError: () => {
      toast({ title: "Failed to update notice", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest(`/api/notices/${id}`, {
        method: "DELETE",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notices"] });
      setDeleteNotice(null);
      toast({ title: "Notice deleted successfully" });
    },
    onError: () => {
      toast({ title: "Failed to delete notice", variant: "destructive" });
    },
  });

  const handleOpenAddDialog = () => {
    form.reset({
      title: "",
      message: "",
      targetRoles: [],
      publishDate: new Date().toISOString().split("T")[0],
      expiryDate: "",
      isPublished: false,
    });
    setIsAddDialogOpen(true);
  };

  const handleOpenEditDialog = (notice: Notice) => {
    form.reset({
      title: notice.title,
      message: notice.message,
      targetRoles: notice.targetRoles || [],
      publishDate: notice.publishDate || "",
      expiryDate: notice.expiryDate || "",
      isPublished: notice.isPublished || false,
    });
    setEditingNotice(notice);
  };

  const handleSubmit = (data: NoticeFormData) => {
    if (editingNotice) {
      updateMutation.mutate({ id: editingNotice.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const isDialogOpen = isAddDialogOpen || !!editingNotice;
  const closeDialog = () => {
    setIsAddDialogOpen(false);
    setEditingNotice(null);
    form.reset();
  };

  const canManageNotices = user?.role === "admin" || user?.role === "teacher";

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Megaphone className="h-6 w-6" />
            Notices
          </h1>
          <p className="text-muted-foreground">School announcements and notifications</p>
        </div>
        {canManageNotices && (
          <Button onClick={handleOpenAddDialog} data-testid="button-add-notice">
            <Plus className="h-4 w-4 mr-2" />
            Add Notice
          </Button>
        )}
      </div>

      {notices?.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Megaphone className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-lg font-medium">No notices yet</p>
            <p className="text-muted-foreground text-sm">
              {canManageNotices ? "Create your first notice to get started" : "Check back later for announcements"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {notices?.map((notice) => (
            <Card key={notice.id} className="flex flex-col" data-testid={`card-notice-${notice.id}`}>
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-lg line-clamp-2">{notice.title}</CardTitle>
                  <div className="flex gap-1 flex-shrink-0">
                    {notice.isPublished ? (
                      <Badge variant="default" className="text-xs">Published</Badge>
                    ) : (
                      <Badge variant="secondary" className="text-xs">Draft</Badge>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-3 w-3" />
                  {notice.publishDate ? format(new Date(notice.publishDate), "MMM dd, yyyy") : "No date"}
                </div>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col">
                <p className="text-sm text-muted-foreground line-clamp-3 mb-4 flex-1">
                  {notice.message}
                </p>
                <div className="space-y-3">
                  <div className="flex items-center gap-1 flex-wrap">
                    <Users className="h-3 w-3 text-muted-foreground" />
                    {notice.targetRoles?.map((role) => (
                      <Badge key={role} variant="outline" className="text-xs capitalize">
                        {role}
                      </Badge>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setViewNotice(notice)}
                      data-testid={`button-view-notice-${notice.id}`}
                    >
                      <Eye className="h-4 w-4 mr-1" />
                      View
                    </Button>
                    {canManageNotices && (
                      <>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenEditDialog(notice)}
                          data-testid={`button-edit-notice-${notice.id}`}
                        >
                          <Edit className="h-4 w-4 mr-1" />
                          Edit
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeleteNotice(notice)}
                          className="text-destructive hover:text-destructive"
                          data-testid={`button-delete-notice-${notice.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={isDialogOpen} onOpenChange={(open) => !open && closeDialog()}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingNotice ? "Edit Notice" : "Create Notice"}</DialogTitle>
            <DialogDescription>
              {editingNotice ? "Update the notice details" : "Create a new announcement for the school"}
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter notice title" {...field} data-testid="input-notice-title" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="message"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Message</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Enter notice content"
                        className="min-h-32"
                        {...field}
                        data-testid="input-notice-message"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="targetRoles"
                render={() => (
                  <FormItem>
                    <FormLabel>Target Roles</FormLabel>
                    <div className="grid grid-cols-2 gap-2">
                      {roleOptions.map((role) => (
                        <FormField
                          key={role.value}
                          control={form.control}
                          name="targetRoles"
                          render={({ field }) => (
                            <FormItem className="flex items-center space-x-2 space-y-0">
                              <FormControl>
                                <Checkbox
                                  checked={field.value?.includes(role.value)}
                                  onCheckedChange={(checked) => {
                                    const current = field.value || [];
                                    if (checked) {
                                      field.onChange([...current, role.value]);
                                    } else {
                                      field.onChange(current.filter((v) => v !== role.value));
                                    }
                                  }}
                                  data-testid={`checkbox-role-${role.value}`}
                                />
                              </FormControl>
                              <FormLabel className="text-sm font-normal cursor-pointer">
                                {role.label}
                              </FormLabel>
                            </FormItem>
                          )}
                        />
                      ))}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="publishDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Publish Date</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} data-testid="input-notice-publish-date" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="expiryDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Expiry Date</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} data-testid="input-notice-expiry-date" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="isPublished"
                render={({ field }) => (
                  <FormItem className="flex items-center justify-between rounded-lg border p-3">
                    <div>
                      <FormLabel>Publish Immediately</FormLabel>
                      <p className="text-sm text-muted-foreground">Make this notice visible to selected roles</p>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        data-testid="switch-notice-published"
                      />
                    </FormControl>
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
                  data-testid="button-submit-notice"
                >
                  {createMutation.isPending || updateMutation.isPending
                    ? "Saving..."
                    : editingNotice
                    ? "Update Notice"
                    : "Create Notice"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!viewNotice} onOpenChange={(open) => !open && setViewNotice(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{viewNotice?.title}</DialogTitle>
            <DialogDescription className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              {viewNotice?.publishDate
                ? format(new Date(viewNotice.publishDate), "MMMM dd, yyyy")
                : "No date"}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-medium">Target:</span>
              {viewNotice?.targetRoles?.map((role) => (
                <Badge key={role} variant="outline" className="capitalize">
                  {role}
                </Badge>
              ))}
            </div>
            <div className="prose prose-sm dark:prose-invert max-w-none">
              <p className="whitespace-pre-wrap">{viewNotice?.message}</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteNotice} onOpenChange={(open) => !open && setDeleteNotice(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Notice</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{deleteNotice?.title}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteNotice && deleteMutation.mutate(deleteNotice.id)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-delete-notice"
            >
              {deleteMutation.isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}