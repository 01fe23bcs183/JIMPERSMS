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
import { Progress } from "@/components/ui/progress";
import {
  Plus,
  Search,
  MoreVertical,
  Edit,
  Trash2,
  Building2,
  Users,
  BedDouble,
  Loader2,
  UserPlus,
  LogOut,
  Home,
  LayoutGrid,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { insertHostelRoomSchema, insertHostelAllocationSchema } from "@shared/schema";
import type { HostelRoom, HostelAllocation, Student, Hostel } from "@shared/schema";
import { z } from "zod";
import { format } from "date-fns";

const roomFormSchema = insertHostelRoomSchema.extend({
  roomNumber: z.string().min(1, "Room number is required"),
  roomType: z.string().min(1, "Room type is required"),
  capacity: z.coerce.number().min(1, "Capacity must be at least 1"),
  hostelId: z.string().min(1, "Hostel is required"),
  costPerBed: z.string().optional(),
  description: z.string().optional(),
});

const allocationFormSchema = insertHostelAllocationSchema.extend({
  studentId: z.string().min(1, "Student is required"),
  roomId: z.string().min(1, "Room is required"),
  fromDate: z.string().min(1, "Check-in date is required"),
  toDate: z.string().optional(),
  isActive: z.boolean().optional(),
});

type RoomFormData = z.infer<typeof roomFormSchema>;
type AllocationFormData = z.infer<typeof allocationFormSchema>;

const ROOM_TYPES = ["Single", "Double", "Triple", "Dormitory"];

export default function HostelPage() {
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Building2 className="h-7 w-7" />
            Hostel Management
          </h1>
          <p className="text-muted-foreground">Manage hostel rooms and student allocations</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-3 md:w-auto md:inline-flex">
          <TabsTrigger value="overview" className="flex items-center gap-2" data-testid="tab-overview">
            <LayoutGrid className="h-4 w-4" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="rooms" className="flex items-center gap-2" data-testid="tab-rooms">
            <BedDouble className="h-4 w-4" />
            Rooms
          </TabsTrigger>
          <TabsTrigger value="allocations" className="flex items-center gap-2" data-testid="tab-allocations">
            <Users className="h-4 w-4" />
            Allocations
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <OverviewTab />
        </TabsContent>

        <TabsContent value="rooms">
          <RoomsTab />
        </TabsContent>

        <TabsContent value="allocations">
          <AllocationsTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function OverviewTab() {
  const { data: rooms, isLoading: roomsLoading } = useQuery<HostelRoom[]>({
    queryKey: ["/api/hostel/rooms"],
  });

  const { data: allocations, isLoading: allocationsLoading } = useQuery<HostelAllocation[]>({
    queryKey: ["/api/hostel/allocations", { isActive: "true" }],
  });

  const { data: hostels } = useQuery<Hostel[]>({
    queryKey: ["/api/hostels"],
  });

  if (roomsLoading || allocationsLoading) {
    return (
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i}>
            <CardHeader className="pb-2">
              <Skeleton className="h-4 w-20" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-16" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const totalRooms = rooms?.length || 0;
  const totalCapacity = rooms?.reduce((sum, room) => sum + (room.capacity || 0), 0) || 0;
  const occupiedBeds = allocations?.filter(a => a.isActive).length || 0;
  const availableBeds = totalCapacity - occupiedBeds;
  const occupancyRate = totalCapacity > 0 ? Math.round((occupiedBeds / totalCapacity) * 100) : 0;

  const roomsByType = ROOM_TYPES.map(type => {
    const typeRooms = rooms?.filter(r => r.roomType === type) || [];
    const typeCapacity = typeRooms.reduce((sum, r) => sum + (r.capacity || 0), 0);
    const typeOccupied = allocations?.filter(a => 
      a.isActive && typeRooms.some(r => r.id === a.roomId)
    ).length || 0;
    return {
      type,
      count: typeRooms.length,
      capacity: typeCapacity,
      occupied: typeOccupied,
    };
  }).filter(t => t.count > 0);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Rooms</CardTitle>
            <Home className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono">{totalRooms}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Capacity</CardTitle>
            <BedDouble className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono">{totalCapacity}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Occupied Beds</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono">{occupiedBeds}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Available Beds</CardTitle>
            <BedDouble className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono text-green-600 dark:text-green-400">{availableBeds}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Occupancy Rate</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Overall occupancy</span>
              <span className="font-mono font-bold">{occupancyRate}%</span>
            </div>
            <Progress value={occupancyRate} className="h-3" />
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>{occupiedBeds} occupied</span>
              <span>{availableBeds} available</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Rooms by Type</CardTitle>
          </CardHeader>
          <CardContent>
            {roomsByType.length === 0 ? (
              <p className="text-muted-foreground text-center py-4">No rooms available</p>
            ) : (
              <div className="space-y-3">
                {roomsByType.map(({ type, count, capacity, occupied }) => (
                  <div key={type} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">{type}</Badge>
                      <span className="text-sm text-muted-foreground">{count} rooms</span>
                    </div>
                    <div className="text-sm font-mono">
                      <span className="text-foreground">{occupied}</span>
                      <span className="text-muted-foreground">/{capacity}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function RoomsTab() {
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<HostelRoom | null>(null);
  const [deleteRoom, setDeleteRoom] = useState<HostelRoom | null>(null);
  const { toast } = useToast();

  const { data: rooms, isLoading, error } = useQuery<HostelRoom[]>({
    queryKey: ["/api/hostel/rooms"],
  });

  const { data: allocations } = useQuery<HostelAllocation[]>({
    queryKey: ["/api/hostel/allocations", { isActive: "true" }],
  });

  const { data: hostels } = useQuery<Hostel[]>({
    queryKey: ["/api/hostels"],
  });

  const deleteRoomMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest("DELETE", `/api/hostel/rooms/${id}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/hostel/rooms"] });
      toast({ title: "Room deleted successfully" });
      setDeleteRoom(null);
    },
    onError: () => {
      toast({ title: "Failed to delete room", variant: "destructive" });
    },
  });

  const getOccupiedCount = (roomId: string) => {
    return allocations?.filter(a => a.roomId === roomId && a.isActive).length || 0;
  };

  const getHostelName = (hostelId: string | null) => {
    if (!hostelId) return "-";
    const hostel = hostels?.find(h => h.id === hostelId);
    return hostel?.name || "-";
  };

  const filteredRooms = (rooms || []).filter((room) => {
    const matchesSearch = room.roomNumber?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = typeFilter === "all" || room.roomType === typeFilter;
    return matchesSearch && matchesType;
  });

  return (
    <>
      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col md:flex-row gap-4 justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by room number..."
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                data-testid="input-search-rooms"
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-[160px]" data-testid="select-type-filter">
                  <SelectValue placeholder="Room Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  {ROOM_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>{type}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger asChild>
                  <Button data-testid="button-add-room">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Room
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>Add New Room</DialogTitle>
                  </DialogHeader>
                  <RoomForm hostels={hostels || []} onClose={() => setIsAddDialogOpen(false)} />
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <TableSkeleton />
          ) : error ? (
            <EmptyState icon={BedDouble} title="Failed to load rooms" description="Please try again later" />
          ) : filteredRooms.length === 0 ? (
            <EmptyState icon={BedDouble} title="No rooms found" description="Add a new room to get started" />
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Room Number</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Hostel</TableHead>
                    <TableHead className="text-center">Occupancy</TableHead>
                    <TableHead>Cost/Bed</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRooms.map((room) => {
                    const occupied = getOccupiedCount(room.id);
                    const capacity = room.capacity || 0;
                    const isFull = occupied >= capacity;
                    
                    return (
                      <TableRow key={room.id} data-testid={`row-room-${room.id}`}>
                        <TableCell className="font-medium font-mono">{room.roomNumber}</TableCell>
                        <TableCell>
                          <Badge variant="secondary">{room.roomType || "-"}</Badge>
                        </TableCell>
                        <TableCell>{getHostelName(room.hostelId)}</TableCell>
                        <TableCell className="text-center">
                          <Badge variant={isFull ? "destructive" : "default"}>
                            {occupied} / {capacity}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-mono">
                          {room.costPerBed ? `₹${room.costPerBed}` : "-"}
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" data-testid={`button-actions-${room.id}`}>
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => setEditingRoom(room)}>
                                <Edit className="h-4 w-4 mr-2" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                className="text-destructive"
                                onClick={() => setDeleteRoom(room)}
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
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

      <Dialog open={!!editingRoom} onOpenChange={(open) => !open && setEditingRoom(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Room</DialogTitle>
          </DialogHeader>
          {editingRoom && (
            <RoomForm
              hostels={hostels || []}
              room={editingRoom}
              onClose={() => setEditingRoom(null)}
            />
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteRoom} onOpenChange={(open) => !open && setDeleteRoom(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Room</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete room "{deleteRoom?.roomNumber}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => deleteRoom && deleteRoomMutation.mutate(deleteRoom.id)}
            >
              {deleteRoomMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Delete"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

function AllocationsTab() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isAllocateDialogOpen, setIsAllocateDialogOpen] = useState(false);
  const [editingAllocation, setEditingAllocation] = useState<HostelAllocation | null>(null);
  const [vacateAllocation, setVacateAllocation] = useState<HostelAllocation | null>(null);
  const { toast } = useToast();

  const { data: allocations, isLoading } = useQuery<HostelAllocation[]>({
    queryKey: ["/api/hostel/allocations"],
  });

  const { data: rooms } = useQuery<HostelRoom[]>({
    queryKey: ["/api/hostel/rooms"],
  });

  const { data: students } = useQuery<Student[]>({
    queryKey: ["/api/students"],
  });

  const vacateMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest("PUT", `/api/hostel/allocations/${id}`, {
        isActive: false,
        toDate: new Date().toISOString().split('T')[0],
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/hostel/allocations"] });
      toast({ title: "Student vacated successfully" });
      setVacateAllocation(null);
    },
    onError: () => {
      toast({ title: "Failed to vacate student", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest("DELETE", `/api/hostel/allocations/${id}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/hostel/allocations"] });
      toast({ title: "Allocation removed successfully" });
    },
    onError: () => {
      toast({ title: "Failed to remove allocation", variant: "destructive" });
    },
  });

  const getRoomNumber = (roomId: string) => {
    const room = rooms?.find(r => r.id === roomId);
    return room?.roomNumber || "-";
  };

  const getStudentName = (studentId: string) => {
    const student = students?.find(s => s.id === studentId);
    return student ? `${student.firstName} ${student.lastName}` : "-";
  };

  const getStudentAdmissionNo = (studentId: string) => {
    const student = students?.find(s => s.id === studentId);
    return student?.admissionNo || "-";
  };

  const filteredAllocations = (allocations || []).filter((allocation) => {
    const studentName = getStudentName(allocation.studentId).toLowerCase();
    const roomNumber = getRoomNumber(allocation.roomId).toLowerCase();
    return studentName.includes(searchQuery.toLowerCase()) || 
           roomNumber.includes(searchQuery.toLowerCase());
  });

  const activeAllocations = filteredAllocations.filter(a => a.isActive);
  const pastAllocations = filteredAllocations.filter(a => !a.isActive);

  return (
    <>
      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col md:flex-row gap-4 justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by student or room..."
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                data-testid="input-search-allocations"
              />
            </div>
            <Dialog open={isAllocateDialogOpen} onOpenChange={setIsAllocateDialogOpen}>
              <DialogTrigger asChild>
                <Button data-testid="button-allocate-room">
                  <UserPlus className="h-4 w-4 mr-2" />
                  Allocate Room
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Allocate Room to Student</DialogTitle>
                </DialogHeader>
                <AllocationForm
                  rooms={rooms || []}
                  students={students || []}
                  allocations={allocations || []}
                  onClose={() => setIsAllocateDialogOpen(false)}
                />
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <Users className="h-5 w-5" />
              Current Residents ({activeAllocations.length})
            </h3>
            {isLoading ? (
              <TableSkeleton />
            ) : activeAllocations.length === 0 ? (
              <EmptyState icon={Users} title="No current residents" description="Allocate a room to a student to get started" />
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student</TableHead>
                      <TableHead>Admission No</TableHead>
                      <TableHead>Room</TableHead>
                      <TableHead>Check-in Date</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {activeAllocations.map((allocation) => (
                      <TableRow key={allocation.id} data-testid={`row-allocation-${allocation.id}`}>
                        <TableCell className="font-medium">{getStudentName(allocation.studentId)}</TableCell>
                        <TableCell className="font-mono text-sm">{getStudentAdmissionNo(allocation.studentId)}</TableCell>
                        <TableCell>
                          <Badge variant="secondary">{getRoomNumber(allocation.roomId)}</Badge>
                        </TableCell>
                        <TableCell>
                          {allocation.fromDate ? format(new Date(allocation.fromDate), "dd/MM/yyyy") : "-"}
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" data-testid={`button-actions-allocation-${allocation.id}`}>
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => setEditingAllocation(allocation)}>
                                <Edit className="h-4 w-4 mr-2" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                className="text-destructive"
                                onClick={() => setVacateAllocation(allocation)}
                              >
                                <LogOut className="h-4 w-4 mr-2" />
                                Vacate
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
          </div>

          {pastAllocations.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-3 text-muted-foreground">Past Allocations ({pastAllocations.length})</h3>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student</TableHead>
                      <TableHead>Room</TableHead>
                      <TableHead>From</TableHead>
                      <TableHead>To</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pastAllocations.map((allocation) => (
                      <TableRow key={allocation.id} className="opacity-60">
                        <TableCell>{getStudentName(allocation.studentId)}</TableCell>
                        <TableCell>{getRoomNumber(allocation.roomId)}</TableCell>
                        <TableCell>
                          {allocation.fromDate ? format(new Date(allocation.fromDate), "dd/MM/yyyy") : "-"}
                        </TableCell>
                        <TableCell>
                          {allocation.toDate ? format(new Date(allocation.toDate), "dd/MM/yyyy") : "-"}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => deleteMutation.mutate(allocation.id)}
                            disabled={deleteMutation.isPending}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!editingAllocation} onOpenChange={(open) => !open && setEditingAllocation(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Allocation</DialogTitle>
          </DialogHeader>
          {editingAllocation && (
            <AllocationForm
              rooms={rooms || []}
              students={students || []}
              allocations={allocations || []}
              allocation={editingAllocation}
              onClose={() => setEditingAllocation(null)}
            />
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!vacateAllocation} onOpenChange={(open) => !open && setVacateAllocation(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Vacate Room</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to vacate this student from the room? The check-out date will be set to today.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => vacateAllocation && vacateMutation.mutate(vacateAllocation.id)}
            >
              {vacateMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Vacate"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

interface RoomFormProps {
  hostels: Hostel[];
  room?: HostelRoom;
  onClose: () => void;
}

function RoomForm({ hostels, room, onClose }: RoomFormProps) {
  const { toast } = useToast();
  const isEditing = !!room;

  const form = useForm<RoomFormData>({
    resolver: zodResolver(roomFormSchema),
    defaultValues: {
      roomNumber: room?.roomNumber || "",
      roomType: room?.roomType || "",
      hostelId: room?.hostelId || "",
      capacity: room?.capacity || 2,
      costPerBed: room?.costPerBed || "",
      description: room?.description || "",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: RoomFormData) => {
      const response = await apiRequest("POST", "/api/hostel/rooms", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/hostel/rooms"] });
      toast({ title: "Room created successfully" });
      onClose();
    },
    onError: () => {
      toast({ title: "Failed to create room", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: RoomFormData) => {
      const response = await apiRequest("PUT", `/api/hostel/rooms/${room!.id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/hostel/rooms"] });
      toast({ title: "Room updated successfully" });
      onClose();
    },
    onError: () => {
      toast({ title: "Failed to update room", variant: "destructive" });
    },
  });

  const onSubmit = (data: RoomFormData) => {
    if (isEditing) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="hostelId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Hostel</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger data-testid="select-hostel">
                    <SelectValue placeholder="Select hostel" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {hostels.length === 0 ? (
                    <SelectItem value="none" disabled>No hostels available</SelectItem>
                  ) : (
                    hostels.map((hostel) => (
                      <SelectItem key={hostel.id} value={hostel.id}>{hostel.name}</SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="roomNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Room Number</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., A-101" {...field} data-testid="input-room-number" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="roomType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Room Type</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-room-type">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {ROOM_TYPES.map((type) => (
                      <SelectItem key={type} value={type}>{type}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="capacity"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Capacity</FormLabel>
                <FormControl>
                  <Input type="number" min={1} {...field} data-testid="input-capacity" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="costPerBed"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Cost per Bed (₹)</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., 5000" {...field} data-testid="input-cost" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Input placeholder="Optional description" {...field} data-testid="input-description" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end gap-2 pt-4">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={isPending} data-testid="button-submit-room">
            {isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            {isEditing ? "Update Room" : "Add Room"}
          </Button>
        </div>
      </form>
    </Form>
  );
}

interface AllocationFormProps {
  rooms: HostelRoom[];
  students: Student[];
  allocations: HostelAllocation[];
  allocation?: HostelAllocation;
  onClose: () => void;
}

function AllocationForm({ rooms, students, allocations, allocation, onClose }: AllocationFormProps) {
  const { toast } = useToast();
  const isEditing = !!allocation;

  const form = useForm<AllocationFormData>({
    resolver: zodResolver(allocationFormSchema),
    defaultValues: {
      studentId: allocation?.studentId || "",
      roomId: allocation?.roomId || "",
      fromDate: allocation?.fromDate || new Date().toISOString().split('T')[0],
      toDate: allocation?.toDate || "",
      isActive: allocation?.isActive ?? true,
    },
  });

  const getAvailableRooms = () => {
    return rooms.filter(room => {
      const occupiedCount = allocations.filter(a => a.roomId === room.id && a.isActive).length;
      const hasSpace = occupiedCount < (room.capacity || 0);
      if (isEditing && allocation?.roomId === room.id) return true;
      return hasSpace;
    });
  };

  const getAvailableStudents = () => {
    const allocatedStudentIds = allocations
      .filter(a => a.isActive && (!isEditing || a.id !== allocation?.id))
      .map(a => a.studentId);
    return students.filter(s => !allocatedStudentIds.includes(s.id));
  };

  const createMutation = useMutation({
    mutationFn: async (data: AllocationFormData) => {
      const response = await apiRequest("POST", "/api/hostel/allocate", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/hostel/allocations"] });
      toast({ title: "Room allocated successfully" });
      onClose();
    },
    onError: () => {
      toast({ title: "Failed to allocate room", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: AllocationFormData) => {
      const response = await apiRequest("PUT", `/api/hostel/allocations/${allocation!.id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/hostel/allocations"] });
      toast({ title: "Allocation updated successfully" });
      onClose();
    },
    onError: () => {
      toast({ title: "Failed to update allocation", variant: "destructive" });
    },
  });

  const onSubmit = (data: AllocationFormData) => {
    if (isEditing) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;
  const availableRooms = getAvailableRooms();
  const availableStudents = getAvailableStudents();

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="studentId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Student</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger data-testid="select-student">
                    <SelectValue placeholder="Select student" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {availableStudents.length === 0 ? (
                    <SelectItem value="none" disabled>No students available</SelectItem>
                  ) : (
                    availableStudents.map((student) => (
                      <SelectItem key={student.id} value={student.id}>
                        {student.firstName} {student.lastName} ({student.admissionNo})
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="roomId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Room</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger data-testid="select-room">
                    <SelectValue placeholder="Select room" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {availableRooms.length === 0 ? (
                    <SelectItem value="none" disabled>No rooms available</SelectItem>
                  ) : (
                    availableRooms.map((room) => {
                      const occupied = allocations.filter(a => a.roomId === room.id && a.isActive).length;
                      return (
                        <SelectItem key={room.id} value={room.id}>
                          {room.roomNumber} ({room.roomType}) - {occupied}/{room.capacity} occupied
                        </SelectItem>
                      );
                    })
                  )}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="fromDate"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Check-in Date</FormLabel>
              <FormControl>
                <Input type="date" {...field} data-testid="input-from-date" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {isEditing && (
          <FormField
            control={form.control}
            name="toDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Check-out Date (Optional)</FormLabel>
                <FormControl>
                  <Input type="date" {...field} data-testid="input-to-date" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        <div className="flex justify-end gap-2 pt-4">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={isPending} data-testid="button-submit-allocation">
            {isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            {isEditing ? "Update Allocation" : "Allocate Room"}
          </Button>
        </div>
      </form>
    </Form>
  );
}

function TableSkeleton() {
  return (
    <div className="space-y-2">
      {[1, 2, 3, 4, 5].map((i) => (
        <Skeleton key={i} className="h-12 w-full" />
      ))}
    </div>
  );
}

interface EmptyStateProps {
  icon: React.ElementType;
  title: string;
  description: string;
}

function EmptyState({ icon: Icon, title, description }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <Icon className="h-12 w-12 text-muted-foreground mb-4" />
      <h3 className="text-lg font-medium">{title}</h3>
      <p className="text-muted-foreground">{description}</p>
    </div>
  );
}
