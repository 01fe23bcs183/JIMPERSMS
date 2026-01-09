import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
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
  DialogFooter,
  DialogDescription,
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
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Plus,
  Search,
  MoreVertical,
  Edit,
  Trash2,
  Loader2,
  School,
  ChevronDown,
  ChevronRight,
  Users,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { insertClassSchema, insertSectionSchema } from "@shared/schema";
import type { Class, Section } from "@shared/schema";
import { z } from "zod";

const classFormSchema = insertClassSchema.extend({
  name: z.string().min(1, "Class name is required"),
  numericName: z.coerce.number().optional().nullable(),
  description: z.string().optional().nullable(),
});

const sectionFormSchema = insertSectionSchema.extend({
  name: z.string().min(1, "Section name is required"),
  classId: z.string().min(1, "Class is required"),
  capacity: z.coerce.number().min(1, "Capacity must be at least 1").optional().nullable(),
});

type ClassFormData = z.infer<typeof classFormSchema>;
type SectionFormData = z.infer<typeof sectionFormSchema>;

export default function ClassesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddClassDialogOpen, setIsAddClassDialogOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<Class | null>(null);
  const [deletingClass, setDeletingClass] = useState<Class | null>(null);
  const [expandedClasses, setExpandedClasses] = useState<Set<string>>(new Set());
  const [addingSectionForClass, setAddingSectionForClass] = useState<Class | null>(null);
  const [editingSection, setEditingSection] = useState<Section | null>(null);
  const [deletingSection, setDeletingSection] = useState<Section | null>(null);

  const { toast } = useToast();

  const { data: classes, isLoading, error } = useQuery<Class[]>({
    queryKey: ["/api/classes"],
  });

  const { data: sections } = useQuery<Section[]>({
    queryKey: ["/api/sections"],
  });

  const filteredClasses = (classes || []).filter((cls) =>
    cls.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    cls.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleExpanded = (classId: string) => {
    const newExpanded = new Set(expandedClasses);
    if (newExpanded.has(classId)) {
      newExpanded.delete(classId);
    } else {
      newExpanded.add(classId);
    }
    setExpandedClasses(newExpanded);
  };

  const getSectionsForClass = (classId: string) => {
    return (sections || []).filter((s) => s.classId === classId);
  };

  const deleteClassMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest("DELETE", `/api/classes/${id}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/classes"] });
      queryClient.invalidateQueries({ queryKey: ["/api/sections"] });
      toast({
        title: "Class Deleted",
        description: "Class has been deleted successfully.",
      });
      setDeletingClass(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete class. Please try again.",
        variant: "destructive",
      });
    },
  });

  const deleteSectionMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest("DELETE", `/api/sections/${id}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sections"] });
      toast({
        title: "Section Deleted",
        description: "Section has been deleted successfully.",
      });
      setDeletingSection(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete section. Please try again.",
        variant: "destructive",
      });
    },
  });

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <School className="h-7 w-7" />
            Classes & Sections
          </h1>
          <p className="text-muted-foreground">Manage classes and their sections</p>
        </div>
        <Dialog open={isAddClassDialogOpen} onOpenChange={setIsAddClassDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-class">
              <Plus className="h-4 w-4 mr-2" />
              Add Class
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Class</DialogTitle>
            </DialogHeader>
            <ClassForm onClose={() => setIsAddClassDialogOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search classes..."
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                data-testid="input-search-classes"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <ClassTableSkeleton />
          ) : error ? (
            <div className="text-center py-12">
              <School className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium">Failed to load classes</h3>
              <p className="text-muted-foreground">Please try again later</p>
            </div>
          ) : filteredClasses.length === 0 ? (
            <div className="text-center py-12">
              <School className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium">No classes found</h3>
              <p className="text-muted-foreground">Add your first class to get started</p>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredClasses.map((cls) => {
                const classSections = getSectionsForClass(cls.id);
                const isExpanded = expandedClasses.has(cls.id);

                return (
                  <Collapsible key={cls.id} open={isExpanded} onOpenChange={() => toggleExpanded(cls.id)}>
                    <div className="border rounded-md" data-testid={`card-class-${cls.id}`}>
                      <div className="flex items-center justify-between p-4 hover-elevate">
                        <CollapsibleTrigger asChild>
                          <button className="flex items-center gap-3 flex-1 text-left" data-testid={`button-expand-class-${cls.id}`}>
                            {isExpanded ? (
                              <ChevronDown className="h-4 w-4" />
                            ) : (
                              <ChevronRight className="h-4 w-4" />
                            )}
                            <div>
                              <div className="flex items-center gap-2">
                                <p className="font-medium">{cls.name}</p>
                                {cls.numericName && (
                                  <Badge variant="secondary">
                                    Grade {cls.numericName}
                                  </Badge>
                                )}
                              </div>
                              <p className="text-sm text-muted-foreground">{cls.description || "No description"}</p>
                            </div>
                          </button>
                        </CollapsibleTrigger>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">
                            <Users className="h-3 w-3 mr-1" />
                            {classSections.length} section{classSections.length !== 1 ? 's' : ''}
                          </Badge>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" data-testid={`button-class-actions-${cls.id}`}>
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => setAddingSectionForClass(cls)} data-testid={`button-add-section-${cls.id}`}>
                                <Plus className="h-4 w-4 mr-2" />
                                Add Section
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => setEditingClass(cls)} data-testid={`button-edit-class-${cls.id}`}>
                                <Edit className="h-4 w-4 mr-2" />
                                Edit Class
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="text-destructive"
                                onClick={() => setDeletingClass(cls)}
                                data-testid={`button-delete-class-${cls.id}`}
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Delete Class
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                      <CollapsibleContent>
                        <div className="border-t px-4 py-3 bg-muted/30">
                          {classSections.length === 0 ? (
                            <div className="text-center py-4 text-muted-foreground text-sm">
                              No sections added yet.{" "}
                              <button
                                className="text-primary underline"
                                onClick={() => setAddingSectionForClass(cls)}
                              >
                                Add a section
                              </button>
                            </div>
                          ) : (
                            <Table>
                              <TableHeader>
                                <TableRow>
                                  <TableHead>Section Name</TableHead>
                                  <TableHead>Capacity</TableHead>
                                  <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {classSections.map((section) => (
                                  <TableRow key={section.id} data-testid={`row-section-${section.id}`}>
                                    <TableCell className="font-medium">{section.name}</TableCell>
                                    <TableCell>{section.capacity || 40} students</TableCell>
                                    <TableCell className="text-right">
                                      <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                          <Button variant="ghost" size="icon" data-testid={`button-section-actions-${section.id}`}>
                                            <MoreVertical className="h-4 w-4" />
                                          </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                          <DropdownMenuItem
                                            onClick={() => setEditingSection(section)}
                                            data-testid={`button-edit-section-${section.id}`}
                                          >
                                            <Edit className="h-4 w-4 mr-2" />
                                            Edit Section
                                          </DropdownMenuItem>
                                          <DropdownMenuItem
                                            className="text-destructive"
                                            onClick={() => setDeletingSection(section)}
                                            data-testid={`button-delete-section-${section.id}`}
                                          >
                                            <Trash2 className="h-4 w-4 mr-2" />
                                            Delete Section
                                          </DropdownMenuItem>
                                        </DropdownMenuContent>
                                      </DropdownMenu>
                                    </TableCell>
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                          )}
                        </div>
                      </CollapsibleContent>
                    </div>
                  </Collapsible>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!editingClass} onOpenChange={(open) => !open && setEditingClass(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Class</DialogTitle>
          </DialogHeader>
          {editingClass && (
            <ClassForm
              initialData={editingClass}
              onClose={() => setEditingClass(null)}
            />
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!addingSectionForClass} onOpenChange={(open) => !open && setAddingSectionForClass(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Section to {addingSectionForClass?.name}</DialogTitle>
          </DialogHeader>
          {addingSectionForClass && (
            <SectionForm
              classId={addingSectionForClass.id}
              onClose={() => setAddingSectionForClass(null)}
            />
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!editingSection} onOpenChange={(open) => !open && setEditingSection(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Section</DialogTitle>
          </DialogHeader>
          {editingSection && (
            <SectionForm
              classId={editingSection.classId}
              initialData={editingSection}
              onClose={() => setEditingSection(null)}
            />
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deletingClass} onOpenChange={(open) => !open && setDeletingClass(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Class</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{deletingClass?.name}"? This action cannot be undone.
              All sections in this class will also be affected.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete-class">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deletingClass && deleteClassMutation.mutate(deletingClass.id)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-delete-class"
            >
              {deleteClassMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Delete"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={!!deletingSection} onOpenChange={(open) => !open && setDeletingSection(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Section</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete section "{deletingSection?.name}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete-section">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deletingSection && deleteSectionMutation.mutate(deletingSection.id)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-delete-section"
            >
              {deleteSectionMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Delete"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function ClassForm({ initialData, onClose }: { initialData?: Class; onClose: () => void }) {
  const { toast } = useToast();
  const isEditing = !!initialData;

  const form = useForm<ClassFormData>({
    resolver: zodResolver(classFormSchema),
    defaultValues: {
      name: initialData?.name || "",
      numericName: initialData?.numericName || null,
      description: initialData?.description || "",
    },
  });

  const createClassMutation = useMutation({
    mutationFn: async (data: ClassFormData) => {
      const response = await apiRequest("POST", "/api/classes", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/classes"] });
      toast({
        title: "Class Created",
        description: "New class has been created successfully.",
      });
      onClose();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create class. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateClassMutation = useMutation({
    mutationFn: async (data: ClassFormData) => {
      const response = await apiRequest("PUT", `/api/classes/${initialData!.id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/classes"] });
      toast({
        title: "Class Updated",
        description: "Class has been updated successfully.",
      });
      onClose();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update class. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ClassFormData) => {
    if (isEditing) {
      updateClassMutation.mutate(data);
    } else {
      createClassMutation.mutate(data);
    }
  };

  const isPending = createClassMutation.isPending || updateClassMutation.isPending;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Class Name *</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Class 10" data-testid="input-class-name" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="numericName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Grade Number</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  placeholder="e.g., 10"
                  data-testid="input-numeric-name"
                  {...field}
                  value={field.value ?? ""}
                  onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : null)}
                />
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
                <Input placeholder="e.g., Secondary Board" data-testid="input-class-description" {...field} value={field.value || ""} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="outline" onClick={onClose} data-testid="button-cancel-class">
            Cancel
          </Button>
          <Button type="submit" disabled={isPending} data-testid="button-save-class">
            {isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            {isEditing ? "Update Class" : "Create Class"}
          </Button>
        </div>
      </form>
    </Form>
  );
}

function SectionForm({
  classId,
  initialData,
  onClose,
}: {
  classId: string;
  initialData?: Section;
  onClose: () => void;
}) {
  const { toast } = useToast();
  const isEditing = !!initialData;

  const form = useForm<SectionFormData>({
    resolver: zodResolver(sectionFormSchema),
    defaultValues: {
      name: initialData?.name || "",
      classId: classId,
      capacity: initialData?.capacity || 40,
    },
  });

  const createSectionMutation = useMutation({
    mutationFn: async (data: SectionFormData) => {
      const response = await apiRequest("POST", "/api/sections", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sections"] });
      toast({
        title: "Section Created",
        description: "New section has been created successfully.",
      });
      onClose();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create section. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateSectionMutation = useMutation({
    mutationFn: async (data: SectionFormData) => {
      const response = await apiRequest("PUT", `/api/sections/${initialData!.id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sections"] });
      toast({
        title: "Section Updated",
        description: "Section has been updated successfully.",
      });
      onClose();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update section. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: SectionFormData) => {
    if (isEditing) {
      updateSectionMutation.mutate(data);
    } else {
      createSectionMutation.mutate(data);
    }
  };

  const isPending = createSectionMutation.isPending || updateSectionMutation.isPending;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Section Name *</FormLabel>
              <FormControl>
                <Input placeholder="e.g., A" data-testid="input-section-name" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="capacity"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Capacity</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  placeholder="e.g., 40"
                  data-testid="input-section-capacity"
                  {...field}
                  value={field.value ?? ""}
                  onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : null)}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="outline" onClick={onClose} data-testid="button-cancel-section">
            Cancel
          </Button>
          <Button type="submit" disabled={isPending} data-testid="button-save-section">
            {isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            {isEditing ? "Update Section" : "Create Section"}
          </Button>
        </div>
      </form>
    </Form>
  );
}

function ClassTableSkeleton() {
  return (
    <div className="space-y-3">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="border rounded-md p-4">
          <div className="flex items-center gap-4">
            <Skeleton className="h-4 w-4" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-4 w-48" />
            </div>
            <Skeleton className="h-6 w-24" />
            <Skeleton className="h-8 w-8 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}
