import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Clock, Trash2, AlertTriangle, Calendar } from "lucide-react";
import type { Class, Section, Subject, Timetable, User } from "@shared/schema";

const DAYS_OF_WEEK = [
  { value: 1, label: "Monday" },
  { value: 2, label: "Tuesday" },
  { value: 3, label: "Wednesday" },
  { value: 4, label: "Thursday" },
  { value: 5, label: "Friday" },
  { value: 6, label: "Saturday" },
];

const PERIODS = [
  { number: 1, startTime: "08:00", endTime: "08:45", label: "Period 1" },
  { number: 2, startTime: "08:45", endTime: "09:30", label: "Period 2" },
  { number: 3, startTime: "09:30", endTime: "10:15", label: "Period 3" },
  { number: 4, startTime: "10:30", endTime: "11:15", label: "Period 4" },
  { number: 5, startTime: "11:15", endTime: "12:00", label: "Period 5" },
  { number: 6, startTime: "12:45", endTime: "13:30", label: "Period 6" },
  { number: 7, startTime: "13:30", endTime: "14:15", label: "Period 7" },
  { number: 8, startTime: "14:15", endTime: "15:00", label: "Period 8" },
];

const SUBJECT_COLORS: Record<string, string> = {
  theory: "bg-blue-100 dark:bg-blue-900/30 border-blue-300 dark:border-blue-700",
  practical: "bg-green-100 dark:bg-green-900/30 border-green-300 dark:border-green-700",
  language: "bg-purple-100 dark:bg-purple-900/30 border-purple-300 dark:border-purple-700",
  default: "bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-600",
};

export default function TimetablePage() {
  const { toast } = useToast();
  const [selectedClassId, setSelectedClassId] = useState<string>("");
  const [selectedSectionId, setSelectedSectionId] = useState<string>("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingSlot, setEditingSlot] = useState<Timetable | null>(null);
  const [selectedDay, setSelectedDay] = useState<number>(1);
  const [selectedPeriod, setSelectedPeriod] = useState<typeof PERIODS[0] | null>(null);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>("");
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>("");

  const { data: classes = [], isLoading: classesLoading } = useQuery<Class[]>({
    queryKey: ["/api/classes"],
  });

  const { data: sections = [], isLoading: sectionsLoading } = useQuery<Section[]>({
    queryKey: ["/api/sections", selectedClassId ? `?classId=${selectedClassId}` : ""],
    enabled: !!selectedClassId,
  });

  const { data: subjects = [] } = useQuery<Subject[]>({
    queryKey: ["/api/subjects"],
  });

  const { data: teachers = [] } = useQuery<Omit<User, "password">[]>({
    queryKey: ["/api/teachers"],
  });

  const { data: timetable = [], isLoading: timetableLoading } = useQuery<Timetable[]>({
    queryKey: ["/api/timetable", selectedClassId, selectedSectionId],
    enabled: !!selectedClassId && !!selectedSectionId,
  });

  const createSlotMutation = useMutation({
    mutationFn: async (data: {
      classId: string;
      sectionId: string;
      subjectId: string;
      teacherId?: string;
      dayOfWeek: number;
      startTime: string;
      endTime: string;
    }) => {
      const res = await apiRequest("POST", "/api/timetable", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/timetable"] });
      toast({ title: "Success", description: "Timetable slot created successfully" });
      closeDialog();
    },
    onError: (error: Error) => {
      const isConflict = error.message.includes("already assigned");
      toast({
        title: isConflict ? "Conflict Detected" : "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateSlotMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Timetable> }) => {
      const res = await apiRequest("PUT", `/api/timetable/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/timetable"] });
      toast({ title: "Success", description: "Timetable slot updated successfully" });
      closeDialog();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteSlotMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/timetable/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/timetable"] });
      toast({ title: "Success", description: "Timetable slot deleted successfully" });
      closeDialog();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingSlot(null);
    setSelectedDay(1);
    setSelectedPeriod(null);
    setSelectedSubjectId("");
    setSelectedTeacherId("");
  };

  const openSlotDialog = (dayOfWeek: number, period: typeof PERIODS[0], existingSlot?: Timetable) => {
    setSelectedDay(dayOfWeek);
    setSelectedPeriod(period);
    if (existingSlot) {
      setEditingSlot(existingSlot);
      setSelectedSubjectId(existingSlot.subjectId);
      setSelectedTeacherId(existingSlot.teacherId || "");
    }
    setIsDialogOpen(true);
  };

  const handleSaveSlot = () => {
    if (!selectedSubjectId || !selectedPeriod) {
      toast({ title: "Error", description: "Please select a subject", variant: "destructive" });
      return;
    }

    const data = {
      classId: selectedClassId,
      sectionId: selectedSectionId,
      subjectId: selectedSubjectId,
      teacherId: selectedTeacherId || undefined,
      dayOfWeek: selectedDay,
      startTime: selectedPeriod.startTime,
      endTime: selectedPeriod.endTime,
    };

    if (editingSlot) {
      updateSlotMutation.mutate({ id: editingSlot.id, data });
    } else {
      createSlotMutation.mutate(data);
    }
  };

  const handleDeleteSlot = () => {
    if (editingSlot) {
      deleteSlotMutation.mutate(editingSlot.id);
    }
  };

  const getSlotForCell = (dayOfWeek: number, startTime: string): Timetable | undefined => {
    return timetable.find(
      (slot) => slot.dayOfWeek === dayOfWeek && slot.startTime === startTime
    );
  };

  const getSubject = (subjectId: string) => subjects.find((s) => s.id === subjectId);
  const getTeacher = (teacherId: string | null) =>
    teacherId ? teachers.find((t) => t.id === teacherId) : null;

  const getSubjectColorClass = (subjectId: string) => {
    const subject = getSubject(subjectId);
    const type = subject?.type || "default";
    return SUBJECT_COLORS[type] || SUBJECT_COLORS.default;
  };

  const selectedClass = classes.find((c) => c.id === selectedClassId);
  const selectedSection = sections.find((s) => s.id === selectedSectionId);

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold" data-testid="text-page-title">
            Timetable Management
          </h1>
          <p className="text-muted-foreground">
            Manage class schedules and assign teachers to periods
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Select Class & Section
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4 sm:flex-row">
            <div className="flex-1 space-y-2">
              <Label>Class</Label>
              <Select
                value={selectedClassId}
                onValueChange={(value) => {
                  setSelectedClassId(value);
                  setSelectedSectionId("");
                }}
                data-testid="select-class"
              >
                <SelectTrigger data-testid="select-class-trigger">
                  <SelectValue placeholder="Select a class" />
                </SelectTrigger>
                <SelectContent>
                  {classesLoading ? (
                    <div className="p-2">
                      <Skeleton className="h-8 w-full" />
                    </div>
                  ) : (
                    classes.map((cls) => (
                      <SelectItem
                        key={cls.id}
                        value={cls.id}
                        data-testid={`select-class-option-${cls.id}`}
                      >
                        {cls.name}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="flex-1 space-y-2">
              <Label>Section</Label>
              <Select
                value={selectedSectionId}
                onValueChange={setSelectedSectionId}
                disabled={!selectedClassId}
                data-testid="select-section"
              >
                <SelectTrigger data-testid="select-section-trigger">
                  <SelectValue placeholder="Select a section" />
                </SelectTrigger>
                <SelectContent>
                  {sectionsLoading ? (
                    <div className="p-2">
                      <Skeleton className="h-8 w-full" />
                    </div>
                  ) : (
                    sections.map((sec) => (
                      <SelectItem
                        key={sec.id}
                        value={sec.id}
                        data-testid={`select-section-option-${sec.id}`}
                      >
                        Section {sec.name}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {selectedClassId && selectedSectionId && (
        <Card>
          <CardHeader>
            <CardTitle>
              Weekly Schedule - {selectedClass?.name} (Section {selectedSection?.name})
            </CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            {timetableLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-20 w-full" />
                ))}
              </div>
            ) : (
              <div className="min-w-[900px]">
                <table className="w-full border-collapse" data-testid="timetable-grid">
                  <thead>
                    <tr>
                      <th className="border p-2 bg-muted text-left font-medium w-24">
                        Period
                      </th>
                      {DAYS_OF_WEEK.map((day) => (
                        <th
                          key={day.value}
                          className="border p-2 bg-muted text-center font-medium"
                        >
                          {day.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {PERIODS.map((period) => (
                      <tr key={period.number}>
                        <td className="border p-2 bg-muted/50">
                          <div className="font-medium text-sm">{period.label}</div>
                          <div className="text-xs text-muted-foreground flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {period.startTime} - {period.endTime}
                          </div>
                        </td>
                        {DAYS_OF_WEEK.map((day) => {
                          const slot = getSlotForCell(day.value, period.startTime);
                          const subject = slot ? getSubject(slot.subjectId) : null;
                          const teacher = slot ? getTeacher(slot.teacherId) : null;

                          return (
                            <td
                              key={`${day.value}-${period.number}`}
                              className="border p-1 min-w-[120px] h-20 align-top cursor-pointer hover-elevate"
                              onClick={() => openSlotDialog(day.value, period, slot)}
                              data-testid={`timetable-cell-${day.value}-${period.number}`}
                            >
                              {slot && subject ? (
                                <div
                                  className={`h-full p-2 rounded-md border ${getSubjectColorClass(slot.subjectId)}`}
                                  data-testid={`timetable-slot-${slot.id}`}
                                >
                                  <div className="font-medium text-sm truncate">
                                    {subject.name}
                                  </div>
                                  {teacher && (
                                    <div className="text-xs text-muted-foreground truncate mt-1">
                                      {teacher.firstName} {teacher.lastName}
                                    </div>
                                  )}
                                  <Badge
                                    variant="secondary"
                                    className="text-xs mt-1"
                                    data-testid={`badge-subject-type-${slot.id}`}
                                  >
                                    {subject.type || "theory"}
                                  </Badge>
                                </div>
                              ) : (
                                <div className="h-full flex items-center justify-center text-xs text-muted-foreground">
                                  Click to add
                                </div>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="flex flex-wrap gap-4 mt-6">
                  <div className="flex items-center gap-2">
                    <div className={`w-4 h-4 rounded ${SUBJECT_COLORS.theory}`} />
                    <span className="text-sm">Theory</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className={`w-4 h-4 rounded ${SUBJECT_COLORS.practical}`} />
                    <span className="text-sm">Practical</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className={`w-4 h-4 rounded ${SUBJECT_COLORS.language}`} />
                    <span className="text-sm">Language</span>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {!selectedClassId || !selectedSectionId ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium">Select a Class and Section</h3>
            <p className="text-muted-foreground mt-2">
              Choose a class and section from the dropdowns above to view and manage the timetable
            </p>
          </CardContent>
        </Card>
      ) : null}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent data-testid="dialog-slot">
          <DialogHeader>
            <DialogTitle>
              {editingSlot ? "Edit Timetable Slot" : "Add Timetable Slot"}
            </DialogTitle>
            <DialogDescription>
              {selectedPeriod &&
                `${DAYS_OF_WEEK.find((d) => d.value === selectedDay)?.label} - ${selectedPeriod.label} (${selectedPeriod.startTime} - ${selectedPeriod.endTime})`}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="subject">Subject *</Label>
              <Select
                value={selectedSubjectId}
                onValueChange={setSelectedSubjectId}
                data-testid="select-slot-subject"
              >
                <SelectTrigger id="subject" data-testid="select-slot-subject-trigger">
                  <SelectValue placeholder="Select a subject" />
                </SelectTrigger>
                <SelectContent>
                  {subjects.map((subject) => (
                    <SelectItem
                      key={subject.id}
                      value={subject.id}
                      data-testid={`select-slot-subject-option-${subject.id}`}
                    >
                      {subject.name} ({subject.code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="teacher">Teacher (Optional)</Label>
              <Select
                value={selectedTeacherId}
                onValueChange={setSelectedTeacherId}
                data-testid="select-slot-teacher"
              >
                <SelectTrigger id="teacher" data-testid="select-slot-teacher-trigger">
                  <SelectValue placeholder="Select a teacher" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="" data-testid="select-slot-teacher-option-none">
                    No Teacher Assigned
                  </SelectItem>
                  {teachers.map((teacher) => (
                    <SelectItem
                      key={teacher.id}
                      value={teacher.id}
                      data-testid={`select-slot-teacher-option-${teacher.id}`}
                    >
                      {teacher.firstName} {teacher.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {(createSlotMutation.error || updateSlotMutation.error) && (
              <div className="flex items-center gap-2 p-3 rounded-md bg-destructive/10 text-destructive text-sm">
                <AlertTriangle className="h-4 w-4" />
                {(createSlotMutation.error as Error)?.message ||
                  (updateSlotMutation.error as Error)?.message}
              </div>
            )}
          </div>

          <DialogFooter className="flex-col gap-2 sm:flex-row">
            {editingSlot && (
              <Button
                variant="destructive"
                onClick={handleDeleteSlot}
                disabled={deleteSlotMutation.isPending}
                data-testid="button-delete-slot"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </Button>
            )}
            <div className="flex gap-2 ml-auto">
              <Button variant="outline" onClick={closeDialog} data-testid="button-cancel">
                Cancel
              </Button>
              <Button
                onClick={handleSaveSlot}
                disabled={createSlotMutation.isPending || updateSlotMutation.isPending}
                data-testid="button-save-slot"
              >
                {createSlotMutation.isPending || updateSlotMutation.isPending
                  ? "Saving..."
                  : editingSlot
                    ? "Update"
                    : "Add Slot"}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
