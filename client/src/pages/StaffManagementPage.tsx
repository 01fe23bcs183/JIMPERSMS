import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Users, Plus, Calendar, CheckCircle2, XCircle, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface StaffMember {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    role: string;
    department: string;
    joiningDate: string;
    status: 'active' | 'inactive';
}

interface LeaveRequest {
    id: string;
    staffId: string;
    staffName: string;
    leaveType: string;
    fromDate: string;
    toDate: string;
    days: number;
    reason: string;
    status: 'pending' | 'approved' | 'rejected';
    appliedDate: string;
}

export default function StaffManagementPage() {
    const { toast } = useToast();
    const [isStaffDialogOpen, setIsStaffDialogOpen] = useState(false);
    const [isLeaveDialogOpen, setIsLeaveDialogOpen] = useState(false);
    const [statusFilter, setStatusFilter] = useState("all");
    const [leaveStatusFilter, setLeaveStatusFilter] = useState("all");

    const [newStaff, setNewStaff] = useState({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        role: "",
        department: "",
    });

    const [newLeave, setNewLeave] = useState({
        leaveType: "",
        fromDate: "",
        toDate: "",
        reason: "",
    });

    const { data: staff = [], isLoading: loadingStaff } = useQuery<StaffMember[]>({
        queryKey: ["/api/staff", statusFilter],
        queryFn: async () => {
            const params = new URLSearchParams();
            if (statusFilter !== "all") params.append("status", statusFilter);
            const res = await fetch(`/api/staff?${params.toString()}`, { credentials: 'include' });
            if (!res.ok) throw new Error('Failed to fetch');
            return res.json();
        },
    });

    const { data: leaveRequests = [], isLoading: loadingLeaves } = useQuery<LeaveRequest[]>({
        queryKey: ["/api/staff/leaves", leaveStatusFilter],
        queryFn: async () => {
            const params = new URLSearchParams();
            if (leaveStatusFilter !== "all") params.append("status", leaveStatusFilter);
            const res = await fetch(`/api/staff/leaves?${params.toString()}`, { credentials: 'include' });
            if (!res.ok) throw new Error('Failed to fetch');
            return res.json();
        },
    });

    const addStaffMutation = useMutation({
        mutationFn: async (data: typeof newStaff) => {
            const res = await apiRequest("POST", "/api/staff", data);
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["/api/staff"] });
            toast({ title: "Success", description: "Staff member added successfully" });
            setIsStaffDialogOpen(false);
            setNewStaff({ firstName: "", lastName: "", email: "", phone: "", role: "", department: "" });
        },
        onError: () => {
            toast({ title: "Error", description: "Failed to add staff member", variant: "destructive" });
        },
    });

    const applyLeaveMutation = useMutation({
        mutationFn: async (data: typeof newLeave) => {
            const res = await apiRequest("POST", "/api/staff/leaves", data);
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["/api/staff/leaves"] });
            toast({ title: "Success", description: "Leave request submitted successfully" });
            setIsLeaveDialogOpen(false);
            setNewLeave({ leaveType: "", fromDate: "", toDate: "", reason: "" });
        },
        onError: () => {
            toast({ title: "Error", description: "Failed to submit leave request", variant: "destructive" });
        },
    });

    const updateLeaveStatusMutation = useMutation({
        mutationFn: async ({ leaveId, status }: { leaveId: string; status: 'approved' | 'rejected' }) => {
            const res = await apiRequest("PATCH", `/api/staff/leaves/${leaveId}`, { status });
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["/api/staff/leaves"] });
            toast({ title: "Success", description: "Leave status updated" });
        },
        onError: () => {
            toast({ title: "Error", description: "Failed to update leave status", variant: "destructive" });
        },
    });

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'active':
                return <Badge variant="default" className="bg-green-600">Active</Badge>;
            case 'inactive':
                return <Badge variant="secondary">Inactive</Badge>;
            case 'pending':
                return <Badge variant="outline" className="border-yellow-600 text-yellow-600">Pending</Badge>;
            case 'approved':
                return <Badge variant="default" className="bg-green-600">Approved</Badge>;
            case 'rejected':
                return <Badge variant="destructive">Rejected</Badge>;
            default:
                return <Badge variant="secondary">{status}</Badge>;
        }
    };

    const activeStaff = staff.filter(s => s.status === 'active').length;
    const pendingLeaves = leaveRequests.filter(l => l.status === 'pending').length;

    return (
        <div className="p-6 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold flex items-center gap-2">
                        <Users className="h-7 w-7" />
                        Staff Management
                    </h1>
                    <p className="text-muted-foreground">Manage staff members and leave requests</p>
                </div>
                <div className="flex gap-2">
                    <Button onClick={() => setIsLeaveDialogOpen(true)} variant="outline">
                        <Calendar className="h-4 w-4 mr-2" />
                        Apply Leave
                    </Button>
                    <Button onClick={() => setIsStaffDialogOpen(true)}>
                        <Plus className="h-4 w-4 mr-2" />
                        Add Staff
                    </Button>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-4">
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">Total Staff</p>
                                <p className="text-2xl font-bold">{staff.length}</p>
                            </div>
                            <div className="h-12 w-12 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                                <Users className="h-6 w-6 text-blue-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">Active Staff</p>
                                <p className="text-2xl font-bold text-green-600">{activeStaff}</p>
                            </div>
                            <div className="h-12 w-12 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                                <CheckCircle2 className="h-6 w-6 text-green-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">Pending Leaves</p>
                                <p className="text-2xl font-bold text-yellow-600">{pendingLeaves}</p>
                            </div>
                            <div className="h-12 w-12 rounded-full bg-yellow-100 dark:bg-yellow-900/30 flex items-center justify-center">
                                <Clock className="h-6 w-6 text-yellow-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Tabs defaultValue="staff" className="space-y-4">
                <TabsList>
                    <TabsTrigger value="staff">Staff Members</TabsTrigger>
                    <TabsTrigger value="leaves">Leave Requests</TabsTrigger>
                </TabsList>

                <TabsContent value="staff" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <CardTitle>Staff Directory</CardTitle>
                                <Select value={statusFilter} onValueChange={setStatusFilter}>
                                    <SelectTrigger className="w-40">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Status</SelectItem>
                                        <SelectItem value="active">Active</SelectItem>
                                        <SelectItem value="inactive">Inactive</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <CardDescription>{staff.length} staff members</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {loadingStaff ? (
                                <div className="space-y-3">
                                    {[1, 2, 3].map(i => <Skeleton key={i} className="h-16 w-full" />)}
                                </div>
                            ) : staff.length > 0 ? (
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Name</TableHead>
                                            <TableHead>Role</TableHead>
                                            <TableHead>Department</TableHead>
                                            <TableHead>Contact</TableHead>
                                            <TableHead>Joining Date</TableHead>
                                            <TableHead>Status</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {staff.map((member) => (
                                            <TableRow key={member.id}>
                                                <TableCell className="font-medium">
                                                    {member.firstName} {member.lastName}
                                                </TableCell>
                                                <TableCell>{member.role}</TableCell>
                                                <TableCell>{member.department}</TableCell>
                                                <TableCell>
                                                    <div className="text-sm">
                                                        <p>{member.email}</p>
                                                        <p className="text-muted-foreground">{member.phone}</p>
                                                    </div>
                                                </TableCell>
                                                <TableCell>{new Date(member.joiningDate).toLocaleDateString('en-IN')}</TableCell>
                                                <TableCell>{getStatusBadge(member.status)}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            ) : (
                                <div className="text-center py-8 text-muted-foreground">
                                    <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                    <p>No staff members found</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="leaves" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <CardTitle>Leave Requests</CardTitle>
                                <Select value={leaveStatusFilter} onValueChange={setLeaveStatusFilter}>
                                    <SelectTrigger className="w-40">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Status</SelectItem>
                                        <SelectItem value="pending">Pending</SelectItem>
                                        <SelectItem value="approved">Approved</SelectItem>
                                        <SelectItem value="rejected">Rejected</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <CardDescription>{leaveRequests.length} leave requests</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {loadingLeaves ? (
                                <div className="space-y-3">
                                    {[1, 2, 3].map(i => <Skeleton key={i} className="h-16 w-full" />)}
                                </div>
                            ) : leaveRequests.length > 0 ? (
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Staff Name</TableHead>
                                            <TableHead>Leave Type</TableHead>
                                            <TableHead>From Date</TableHead>
                                            <TableHead>To Date</TableHead>
                                            <TableHead>Days</TableHead>
                                            <TableHead>Reason</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead>Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {leaveRequests.map((leave) => (
                                            <TableRow key={leave.id}>
                                                <TableCell className="font-medium">{leave.staffName}</TableCell>
                                                <TableCell>{leave.leaveType}</TableCell>
                                                <TableCell>{new Date(leave.fromDate).toLocaleDateString('en-IN')}</TableCell>
                                                <TableCell>{new Date(leave.toDate).toLocaleDateString('en-IN')}</TableCell>
                                                <TableCell>{leave.days}</TableCell>
                                                <TableCell>{leave.reason}</TableCell>
                                                <TableCell>{getStatusBadge(leave.status)}</TableCell>
                                                <TableCell>
                                                    {leave.status === 'pending' && (
                                                        <div className="flex gap-2">
                                                            <Button
                                                                size="sm"
                                                                variant="outline"
                                                                onClick={() => updateLeaveStatusMutation.mutate({ leaveId: leave.id, status: 'approved' })}
                                                            >
                                                                <CheckCircle2 className="h-4 w-4 text-green-600" />
                                                            </Button>
                                                            <Button
                                                                size="sm"
                                                                variant="outline"
                                                                onClick={() => updateLeaveStatusMutation.mutate({ leaveId: leave.id, status: 'rejected' })}
                                                            >
                                                                <XCircle className="h-4 w-4 text-red-600" />
                                                            </Button>
                                                        </div>
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            ) : (
                                <div className="text-center py-8 text-muted-foreground">
                                    <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                    <p>No leave requests found</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>

            {/* Add Staff Dialog */}
            <Dialog open={isStaffDialogOpen} onOpenChange={setIsStaffDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Add Staff Member</DialogTitle>
                        <DialogDescription>Add a new staff member to the system</DialogDescription>
                    </DialogHeader>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            addStaffMutation.mutate(newStaff);
                        }}
                        className="space-y-4"
                    >
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="firstName">First Name *</Label>
                                <Input
                                    id="firstName"
                                    value={newStaff.firstName}
                                    onChange={(e) => setNewStaff({ ...newStaff, firstName: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="lastName">Last Name *</Label>
                                <Input
                                    id="lastName"
                                    value={newStaff.lastName}
                                    onChange={(e) => setNewStaff({ ...newStaff, lastName: e.target.value })}
                                    required
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="email">Email *</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    value={newStaff.email}
                                    onChange={(e) => setNewStaff({ ...newStaff, email: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="phone">Phone</Label>
                                <Input
                                    id="phone"
                                    type="tel"
                                    value={newStaff.phone}
                                    onChange={(e) => setNewStaff({ ...newStaff, phone: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="role">Role *</Label>
                                <Input
                                    id="role"
                                    value={newStaff.role}
                                    onChange={(e) => setNewStaff({ ...newStaff, role: e.target.value })}
                                    placeholder="e.g., Teacher, Librarian"
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="department">Department</Label>
                                <Input
                                    id="department"
                                    value={newStaff.department}
                                    onChange={(e) => setNewStaff({ ...newStaff, department: e.target.value })}
                                    placeholder="e.g., Science, Mathematics"
                                />
                            </div>
                        </div>

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setIsStaffDialogOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={addStaffMutation.isPending}>
                                {addStaffMutation.isPending ? "Adding..." : "Add Staff"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Apply Leave Dialog */}
            <Dialog open={isLeaveDialogOpen} onOpenChange={setIsLeaveDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Apply for Leave</DialogTitle>
                        <DialogDescription>Submit a new leave request</DialogDescription>
                    </DialogHeader>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            applyLeaveMutation.mutate(newLeave);
                        }}
                        className="space-y-4"
                    >
                        <div className="space-y-2">
                            <Label htmlFor="leaveType">Leave Type *</Label>
                            <Select
                                value={newLeave.leaveType}
                                onValueChange={(value) => setNewLeave({ ...newLeave, leaveType: value })}
                                required
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select leave type" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="sick">Sick Leave</SelectItem>
                                    <SelectItem value="casual">Casual Leave</SelectItem>
                                    <SelectItem value="earned">Earned Leave</SelectItem>
                                    <SelectItem value="maternity">Maternity Leave</SelectItem>
                                    <SelectItem value="paternity">Paternity Leave</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="fromDate">From Date *</Label>
                                <Input
                                    id="fromDate"
                                    type="date"
                                    value={newLeave.fromDate}
                                    onChange={(e) => setNewLeave({ ...newLeave, fromDate: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="toDate">To Date *</Label>
                                <Input
                                    id="toDate"
                                    type="date"
                                    value={newLeave.toDate}
                                    onChange={(e) => setNewLeave({ ...newLeave, toDate: e.target.value })}
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="reason">Reason *</Label>
                            <Input
                                id="reason"
                                value={newLeave.reason}
                                onChange={(e) => setNewLeave({ ...newLeave, reason: e.target.value })}
                                required
                            />
                        </div>

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setIsLeaveDialogOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={applyLeaveMutation.isPending}>
                                {applyLeaveMutation.isPending ? "Submitting..." : "Submit Leave Request"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}
