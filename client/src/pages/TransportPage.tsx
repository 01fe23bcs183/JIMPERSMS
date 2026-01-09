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
  MoreVertical,
  Edit,
  Trash2,
  Bus,
  Route,
  Users,
  Loader2,
  MapPin,
  Phone,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { insertTransportRouteSchema, insertTransportVehicleSchema } from "@shared/schema";
import type { TransportRoute, TransportVehicle, Student } from "@shared/schema";
import { z } from "zod";

const routeFormSchema = insertTransportRouteSchema.extend({
  name: z.string().min(1, "Route name is required"),
  startPoint: z.string().optional(),
  endPoint: z.string().optional(),
  fare: z.string().optional(),
  description: z.string().optional(),
  vehicleId: z.string().optional().nullable(),
});

const vehicleFormSchema = insertTransportVehicleSchema.extend({
  vehicleNo: z.string().min(1, "Vehicle number is required"),
  vehicleType: z.string().min(1, "Vehicle type is required"),
  capacity: z.coerce.number().min(1, "Capacity must be at least 1").optional(),
  driverName: z.string().optional(),
  driverPhone: z.string().optional(),
  driverLicense: z.string().optional(),
  insuranceNo: z.string().optional(),
  insuranceExpiry: z.string().optional(),
});

type RouteFormData = z.infer<typeof routeFormSchema>;
type VehicleFormData = z.infer<typeof vehicleFormSchema>;

const VEHICLE_TYPES = ["Bus", "Mini Bus", "Van", "Car", "Auto"];

export default function TransportPage() {
  const [activeTab, setActiveTab] = useState("routes");

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Bus className="h-7 w-7" />
            Transport Management
          </h1>
          <p className="text-muted-foreground">Manage vehicles, routes and student assignments</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-3 md:w-auto md:inline-flex">
          <TabsTrigger value="routes" className="flex items-center gap-2" data-testid="tab-routes">
            <Route className="h-4 w-4" />
            Routes
          </TabsTrigger>
          <TabsTrigger value="vehicles" className="flex items-center gap-2" data-testid="tab-vehicles">
            <Bus className="h-4 w-4" />
            Vehicles
          </TabsTrigger>
          <TabsTrigger value="students" className="flex items-center gap-2" data-testid="tab-students">
            <Users className="h-4 w-4" />
            Students
          </TabsTrigger>
        </TabsList>

        <TabsContent value="routes">
          <RoutesTab />
        </TabsContent>

        <TabsContent value="vehicles">
          <VehiclesTab />
        </TabsContent>

        <TabsContent value="students">
          <StudentsTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function RoutesTab() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingRoute, setEditingRoute] = useState<TransportRoute | null>(null);
  const [deleteRoute, setDeleteRoute] = useState<TransportRoute | null>(null);
  const { toast } = useToast();

  const { data: routes, isLoading } = useQuery<TransportRoute[]>({
    queryKey: ["/api/transport/routes"],
  });

  const { data: vehicles } = useQuery<TransportVehicle[]>({
    queryKey: ["/api/transport/vehicles"],
  });

  const deleteRouteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest("DELETE", `/api/transport/routes/${id}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/transport/routes"] });
      toast({ title: "Route Deleted", description: "Transport route deleted successfully." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete route.", variant: "destructive" });
    },
  });

  const filteredRoutes = (routes || []).filter((route) =>
    route.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    route.startPoint?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    route.endPoint?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getVehicleInfo = (vehicleId: string | null) => {
    if (!vehicleId) return null;
    return vehicles?.find(v => v.id === vehicleId);
  };

  return (
    <>
      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col md:flex-row gap-4 justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search routes..."
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                data-testid="input-search-routes"
              />
            </div>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button data-testid="button-add-route">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Route
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Add New Route</DialogTitle>
                </DialogHeader>
                <RouteForm vehicles={vehicles || []} onClose={() => setIsAddDialogOpen(false)} />
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <TableSkeleton />
          ) : filteredRoutes.length === 0 ? (
            <EmptyState icon={Route} title="No routes found" description="Add a new transport route to get started" />
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Route Name</TableHead>
                    <TableHead>Start Point</TableHead>
                    <TableHead>End Point</TableHead>
                    <TableHead>Vehicle</TableHead>
                    <TableHead>Driver</TableHead>
                    <TableHead className="text-right">Fare</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRoutes.map((route) => {
                    const vehicle = getVehicleInfo(route.vehicleId);
                    return (
                      <TableRow key={route.id} data-testid={`row-route-${route.id}`}>
                        <TableCell className="font-medium">{route.name}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <MapPin className="h-3 w-3 text-muted-foreground" />
                            {route.startPoint || "-"}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <MapPin className="h-3 w-3 text-muted-foreground" />
                            {route.endPoint || "-"}
                          </div>
                        </TableCell>
                        <TableCell>
                          {vehicle ? (
                            <Badge variant="secondary">{vehicle.vehicleNo}</Badge>
                          ) : (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </TableCell>
                        <TableCell>{vehicle?.driverName || "-"}</TableCell>
                        <TableCell className="text-right font-mono">
                          {route.fare ? `₹${route.fare}` : "-"}
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" data-testid={`button-actions-route-${route.id}`}>
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => setEditingRoute(route)}>
                                <Edit className="h-4 w-4 mr-2" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                className="text-destructive"
                                onClick={() => setDeleteRoute(route)}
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

      <Dialog open={!!editingRoute} onOpenChange={() => setEditingRoute(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Route</DialogTitle>
          </DialogHeader>
          {editingRoute && <RouteForm route={editingRoute} vehicles={vehicles || []} onClose={() => setEditingRoute(null)} />}
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteRoute} onOpenChange={() => setDeleteRoute(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Route</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{deleteRoute?.name}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (deleteRoute) {
                  deleteRouteMutation.mutate(deleteRoute.id);
                  setDeleteRoute(null);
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

function RouteForm({ route, vehicles, onClose }: { route?: TransportRoute; vehicles: TransportVehicle[]; onClose: () => void }) {
  const { toast } = useToast();
  
  const form = useForm<RouteFormData>({
    resolver: zodResolver(routeFormSchema),
    defaultValues: {
      name: route?.name || "",
      startPoint: route?.startPoint || "",
      endPoint: route?.endPoint || "",
      fare: route?.fare || "",
      description: route?.description || "",
      vehicleId: route?.vehicleId || null,
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: RouteFormData) => {
      if (route) {
        const response = await apiRequest("PUT", `/api/transport/routes/${route.id}`, data);
        return response.json();
      } else {
        const response = await apiRequest("POST", "/api/transport/routes", data);
        return response.json();
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/transport/routes"] });
      toast({
        title: route ? "Route Updated" : "Route Added",
        description: route ? "Transport route has been updated." : "New transport route has been added.",
      });
      onClose();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to save route.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: RouteFormData) => {
    mutation.mutate(data);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Route Name *</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Route 1 - North Zone" data-testid="input-route-name" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="startPoint"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Start Point</FormLabel>
                <FormControl>
                  <Input placeholder="Starting location" data-testid="input-route-start" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="endPoint"
            render={({ field }) => (
              <FormItem>
                <FormLabel>End Point</FormLabel>
                <FormControl>
                  <Input placeholder="Ending location" data-testid="input-route-end" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="vehicleId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Assigned Vehicle</FormLabel>
                <Select onValueChange={field.onChange} value={field.value || ""}>
                  <FormControl>
                    <SelectTrigger data-testid="select-route-vehicle">
                      <SelectValue placeholder="Select vehicle" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="">No Vehicle</SelectItem>
                    {vehicles.filter(v => v.isActive).map((vehicle) => (
                      <SelectItem key={vehicle.id} value={vehicle.id}>
                        {vehicle.vehicleNo} - {vehicle.vehicleType}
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
            name="fare"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Monthly Fare (₹)</FormLabel>
                <FormControl>
                  <Input placeholder="0.00" data-testid="input-route-fare" {...field} />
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
                <Input placeholder="Additional details about the route" data-testid="input-route-description" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex justify-end gap-3 pt-4 border-t">
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={mutation.isPending} data-testid="button-save-route">
            {mutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            {route ? "Update Route" : "Add Route"}
          </Button>
        </div>
      </form>
    </Form>
  );
}

function VehiclesTab() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<TransportVehicle | null>(null);
  const [deleteVehicle, setDeleteVehicle] = useState<TransportVehicle | null>(null);
  const { toast } = useToast();

  const { data: vehicles, isLoading } = useQuery<TransportVehicle[]>({
    queryKey: ["/api/transport/vehicles"],
  });

  const deleteVehicleMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest("DELETE", `/api/transport/vehicles/${id}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/transport/vehicles"] });
      toast({ title: "Vehicle Deleted", description: "Transport vehicle deleted successfully." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete vehicle.", variant: "destructive" });
    },
  });

  const filteredVehicles = (vehicles || []).filter((vehicle) =>
    vehicle.vehicleNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
    vehicle.driverName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    vehicle.vehicleType.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col md:flex-row gap-4 justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search vehicles..."
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                data-testid="input-search-vehicles"
              />
            </div>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button data-testid="button-add-vehicle">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Vehicle
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Add New Vehicle</DialogTitle>
                </DialogHeader>
                <VehicleForm onClose={() => setIsAddDialogOpen(false)} />
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <TableSkeleton />
          ) : filteredVehicles.length === 0 ? (
            <EmptyState icon={Bus} title="No vehicles found" description="Add a new vehicle to get started" />
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Vehicle No.</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="text-center">Capacity</TableHead>
                    <TableHead>Driver Name</TableHead>
                    <TableHead>Driver Phone</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredVehicles.map((vehicle) => (
                    <TableRow key={vehicle.id} data-testid={`row-vehicle-${vehicle.id}`}>
                      <TableCell className="font-medium font-mono">{vehicle.vehicleNo}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">{vehicle.vehicleType}</Badge>
                      </TableCell>
                      <TableCell className="text-center">{vehicle.capacity || "-"}</TableCell>
                      <TableCell>{vehicle.driverName || "-"}</TableCell>
                      <TableCell>
                        {vehicle.driverPhone ? (
                          <div className="flex items-center gap-1">
                            <Phone className="h-3 w-3 text-muted-foreground" />
                            {vehicle.driverPhone}
                          </div>
                        ) : "-"}
                      </TableCell>
                      <TableCell>
                        <Badge variant={vehicle.isActive ? "default" : "secondary"}>
                          {vehicle.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" data-testid={`button-actions-vehicle-${vehicle.id}`}>
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => setEditingVehicle(vehicle)}>
                              <Edit className="h-4 w-4 mr-2" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="text-destructive"
                              onClick={() => setDeleteVehicle(vehicle)}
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

      <Dialog open={!!editingVehicle} onOpenChange={() => setEditingVehicle(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Vehicle</DialogTitle>
          </DialogHeader>
          {editingVehicle && <VehicleForm vehicle={editingVehicle} onClose={() => setEditingVehicle(null)} />}
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteVehicle} onOpenChange={() => setDeleteVehicle(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Vehicle</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete vehicle "{deleteVehicle?.vehicleNo}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (deleteVehicle) {
                  deleteVehicleMutation.mutate(deleteVehicle.id);
                  setDeleteVehicle(null);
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

function VehicleForm({ vehicle, onClose }: { vehicle?: TransportVehicle; onClose: () => void }) {
  const { toast } = useToast();
  
  const form = useForm<VehicleFormData>({
    resolver: zodResolver(vehicleFormSchema),
    defaultValues: {
      vehicleNo: vehicle?.vehicleNo || "",
      vehicleType: vehicle?.vehicleType || "",
      capacity: vehicle?.capacity || undefined,
      driverName: vehicle?.driverName || "",
      driverPhone: vehicle?.driverPhone || "",
      driverLicense: vehicle?.driverLicense || "",
      insuranceNo: vehicle?.insuranceNo || "",
      insuranceExpiry: vehicle?.insuranceExpiry || "",
      isActive: vehicle?.isActive ?? true,
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: VehicleFormData) => {
      if (vehicle) {
        const response = await apiRequest("PUT", `/api/transport/vehicles/${vehicle.id}`, data);
        return response.json();
      } else {
        const response = await apiRequest("POST", "/api/transport/vehicles", data);
        return response.json();
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/transport/vehicles"] });
      toast({
        title: vehicle ? "Vehicle Updated" : "Vehicle Added",
        description: vehicle ? "Transport vehicle has been updated." : "New transport vehicle has been added.",
      });
      onClose();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to save vehicle.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: VehicleFormData) => {
    mutation.mutate(data);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="vehicleNo"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Vehicle Number *</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., MH12AB1234" data-testid="input-vehicle-no" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="vehicleType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Vehicle Type *</FormLabel>
                <Select onValueChange={field.onChange} value={field.value || ""}>
                  <FormControl>
                    <SelectTrigger data-testid="select-vehicle-type">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {VEHICLE_TYPES.map((type) => (
                      <SelectItem key={type} value={type}>{type}</SelectItem>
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
            name="capacity"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Capacity</FormLabel>
                <FormControl>
                  <Input type="number" placeholder="e.g., 40" data-testid="input-vehicle-capacity" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="driverName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Driver Name</FormLabel>
                <FormControl>
                  <Input placeholder="Driver's name" data-testid="input-driver-name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="driverPhone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Driver Phone</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., 9876543210" data-testid="input-driver-phone" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="driverLicense"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Driver License No.</FormLabel>
                <FormControl>
                  <Input placeholder="License number" data-testid="input-driver-license" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="insuranceNo"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Insurance No.</FormLabel>
                <FormControl>
                  <Input placeholder="Insurance number" data-testid="input-insurance-no" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <div className="flex justify-end gap-3 pt-4 border-t">
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={mutation.isPending} data-testid="button-save-vehicle">
            {mutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            {vehicle ? "Update Vehicle" : "Add Vehicle"}
          </Button>
        </div>
      </form>
    </Form>
  );
}

function StudentsTab() {
  const [searchQuery, setSearchQuery] = useState("");
  const [routeFilter, setRouteFilter] = useState("all");
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const { toast } = useToast();

  const { data: students, isLoading: studentsLoading } = useQuery<Student[]>({
    queryKey: ["/api/transport/students"],
  });

  const { data: routes } = useQuery<TransportRoute[]>({
    queryKey: ["/api/transport/routes"],
  });

  const unassignMutation = useMutation({
    mutationFn: async (studentId: string) => {
      const response = await apiRequest("DELETE", `/api/transport/unassign/${studentId}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/transport/students"] });
      toast({ title: "Student Unassigned", description: "Student removed from transport." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to unassign student.", variant: "destructive" });
    },
  });

  const filteredStudents = (students || []).filter((student) => {
    const matchesSearch = 
      `${student.firstName} ${student.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.admissionNo.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRoute = routeFilter === "all" || 
      (routeFilter === "assigned" && student.transportId) ||
      (routeFilter === "unassigned" && !student.transportId) ||
      student.transportId === routeFilter;
    return matchesSearch && matchesRoute;
  });

  const getRouteName = (routeId: string | null) => {
    if (!routeId) return null;
    return routes?.find(r => r.id === routeId)?.name || "Unknown Route";
  };

  return (
    <>
      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col md:flex-row gap-4 justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search students..."
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                data-testid="input-search-students"
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              <Select value={routeFilter} onValueChange={setRouteFilter}>
                <SelectTrigger className="w-[180px]" data-testid="select-route-filter">
                  <SelectValue placeholder="Filter by route" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Students</SelectItem>
                  <SelectItem value="assigned">Assigned</SelectItem>
                  <SelectItem value="unassigned">Unassigned</SelectItem>
                  {routes?.map((route) => (
                    <SelectItem key={route.id} value={route.id}>{route.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {studentsLoading ? (
            <TableSkeleton />
          ) : filteredStudents.length === 0 ? (
            <EmptyState icon={Users} title="No students found" description="Try adjusting your search or filters" />
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Admission No.</TableHead>
                    <TableHead>Student Name</TableHead>
                    <TableHead>Class</TableHead>
                    <TableHead>Assigned Route</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStudents.map((student) => (
                    <TableRow key={student.id} data-testid={`row-student-${student.id}`}>
                      <TableCell className="font-mono">{student.admissionNo}</TableCell>
                      <TableCell className="font-medium">{student.firstName} {student.lastName}</TableCell>
                      <TableCell>{student.classId || "-"}</TableCell>
                      <TableCell>
                        {student.transportId ? (
                          <Badge variant="default">{getRouteName(student.transportId)}</Badge>
                        ) : (
                          <Badge variant="secondary">Not Assigned</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        {student.transportId ? (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => unassignMutation.mutate(student.id)}
                            disabled={unassignMutation.isPending}
                            data-testid={`button-unassign-${student.id}`}
                          >
                            Unassign
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            onClick={() => {
                              setSelectedStudent(student);
                              setAssignDialogOpen(true);
                            }}
                            data-testid={`button-assign-${student.id}`}
                          >
                            Assign Route
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={assignDialogOpen} onOpenChange={setAssignDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Transport Route</DialogTitle>
          </DialogHeader>
          {selectedStudent && (
            <AssignRouteForm 
              student={selectedStudent} 
              routes={routes || []} 
              onClose={() => {
                setAssignDialogOpen(false);
                setSelectedStudent(null);
              }} 
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

function AssignRouteForm({ student, routes, onClose }: { student: Student; routes: TransportRoute[]; onClose: () => void }) {
  const { toast } = useToast();
  const [selectedRouteId, setSelectedRouteId] = useState("");

  const assignMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/transport/assign", {
        studentId: student.id,
        routeId: selectedRouteId,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/transport/students"] });
      toast({ title: "Student Assigned", description: "Student has been assigned to the route." });
      onClose();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to assign student.",
        variant: "destructive",
      });
    },
  });

  return (
    <div className="space-y-4 py-4">
      <div className="space-y-2">
        <p className="text-sm text-muted-foreground">
          Assigning transport for: <span className="font-medium text-foreground">{student.firstName} {student.lastName}</span>
        </p>
      </div>
      <div className="space-y-2">
        <label className="text-sm font-medium">Select Route</label>
        <Select value={selectedRouteId} onValueChange={setSelectedRouteId}>
          <SelectTrigger data-testid="select-assign-route">
            <SelectValue placeholder="Choose a route" />
          </SelectTrigger>
          <SelectContent>
            {routes.map((route) => (
              <SelectItem key={route.id} value={route.id}>
                {route.name} {route.fare ? `- ₹${route.fare}/month` : ""}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex justify-end gap-3 pt-4 border-t">
        <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
        <Button 
          onClick={() => assignMutation.mutate()} 
          disabled={!selectedRouteId || assignMutation.isPending}
          data-testid="button-confirm-assign"
        >
          {assignMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
          Assign Route
        </Button>
      </div>
    </div>
  );
}

function TableSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 5 }).map((_, i) => (
        <Skeleton key={i} className="h-12 w-full" />
      ))}
    </div>
  );
}

function EmptyState({ icon: Icon, title, description }: { icon: React.ComponentType<{ className?: string }>; title: string; description: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <Icon className="h-12 w-12 text-muted-foreground/50 mb-4" />
      <h3 className="text-lg font-medium">{title}</h3>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
}
