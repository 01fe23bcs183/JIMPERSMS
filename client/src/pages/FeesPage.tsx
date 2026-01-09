import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { StatCard, formatIndianCurrency } from "@/components/StatCard";
import {
  IndianRupee,
  Search,
  CreditCard,
  Smartphone,
  Building,
  Banknote,
  Receipt,
  Download,
  CheckCircle,
  AlertCircle,
  Clock,
  Loader2,
  Plus,
  Pencil,
  Trash2,
  FileText,
  ListFilter,
  Percent,
  Users,
  Calendar,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useLocation } from "wouter";

interface FeeType {
  id: string;
  name: string;
  code: string;
  description?: string;
  isActive: boolean;
}

interface FeeStructure {
  id: string;
  classId: string;
  feeTypeId: string;
  amount: string;
  frequency: "monthly" | "quarterly" | "half_yearly" | "yearly" | "one_time";
  dueDay?: number;
  isActive: boolean;
}

interface FeeDiscount {
  id: string;
  name: string;
  discountType: "percentage" | "fixed";
  discountValue: string;
  description?: string;
  isActive: boolean;
}

interface FeeAllotment {
  id: string;
  studentId: string;
  student?: {
    firstName: string;
    lastName: string;
    admissionNo: string;
    classId: string;
    sectionId: string;
  };
  feeMasterId?: string;
  academicYear: string;
  totalAmount: string;
  discountAmount: string;
  netAmount: string;
  paidAmount?: string;
  status: "pending" | "partial" | "paid" | "overdue" | "cancelled";
  dueDate?: string;
}

interface FeeTransaction {
  id: string;
  studentId: string;
  student?: {
    firstName: string;
    lastName: string;
    admissionNo: string;
  };
  allotmentId?: string;
  receiptNo: string;
  amountPaid: string;
  paymentMode: "cash" | "upi" | "card" | "netbanking" | "cheque";
  paymentDate?: string;
  remarks?: string;
  createdAt: string;
}

interface ClassData {
  id: string;
  name: string;
  displayOrder?: number;
}

type PaymentMode = "cash" | "upi" | "card" | "netbanking" | "cheque";

export default function FeesPage() {
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [activeTab, setActiveTab] = useState("structure");
  
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [classFilter, setClassFilter] = useState("all");
  const [paymentModeFilter, setPaymentModeFilter] = useState("all");
  const [dateFromFilter, setDateFromFilter] = useState("");
  const [dateToFilter, setDateToFilter] = useState("");
  
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false);
  const [isFeeTypeDialogOpen, setIsFeeTypeDialogOpen] = useState(false);
  const [isStructureDialogOpen, setIsStructureDialogOpen] = useState(false);
  const [isDiscountDialogOpen, setIsDiscountDialogOpen] = useState(false);
  
  const [selectedAllotment, setSelectedAllotment] = useState<FeeAllotment | null>(null);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentMode, setPaymentMode] = useState<PaymentMode>("cash");
  const [paymentRemarks, setPaymentRemarks] = useState("");
  
  const [newFeeType, setNewFeeType] = useState({ name: "", code: "", description: "" });
  const [newStructure, setNewStructure] = useState({ classId: "", feeTypeId: "", amount: "", frequency: "monthly" as const });
  const [newDiscount, setNewDiscount] = useState({ name: "", discountType: "percentage" as const, discountValue: "", description: "" });

  const { data: classes = [] } = useQuery<ClassData[]>({
    queryKey: ["/api/classes"],
  });

  const { data: feeTypes = [], isLoading: feeTypesLoading } = useQuery<FeeType[]>({
    queryKey: ["/api/fees/types"],
  });

  const { data: feeStructures = [], isLoading: structuresLoading } = useQuery<FeeStructure[]>({
    queryKey: ["/api/fees/structures"],
  });

  const { data: feeDiscounts = [], isLoading: discountsLoading } = useQuery<FeeDiscount[]>({
    queryKey: ["/api/fees/discounts"],
  });

  const { data: feeAllotments = [], isLoading: allotmentsLoading } = useQuery<FeeAllotment[]>({
    queryKey: ["/api/fees/allotments"],
  });

  const { data: feeTransactions = [], isLoading: transactionsLoading } = useQuery<FeeTransaction[]>({
    queryKey: ["/api/fees/transactions"],
  });

  const stats = {
    totalFees: feeAllotments.reduce((sum, f) => sum + parseFloat(f.netAmount || "0"), 0),
    collected: feeAllotments.reduce((sum, f) => sum + parseFloat(f.paidAmount || "0"), 0),
    pending: feeAllotments.filter(f => f.status === "pending" || f.status === "partial").reduce((sum, f) => sum + (parseFloat(f.netAmount || "0") - parseFloat(f.paidAmount || "0")), 0),
    overdue: feeAllotments.filter(f => f.status === "overdue").reduce((sum, f) => sum + (parseFloat(f.netAmount || "0") - parseFloat(f.paidAmount || "0")), 0),
  };

  const filteredAllotments = feeAllotments.filter((allotment) => {
    const studentName = `${allotment.student?.firstName || ""} ${allotment.student?.lastName || ""}`.toLowerCase();
    const admissionNo = allotment.student?.admissionNo?.toLowerCase() || "";
    const matchesSearch = studentName.includes(searchQuery.toLowerCase()) || admissionNo.includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || allotment.status === statusFilter;
    const matchesClass = classFilter === "all" || allotment.student?.classId === classFilter;
    return matchesSearch && matchesStatus && matchesClass;
  });

  const filteredTransactions = feeTransactions.filter((transaction) => {
    const matchesMode = paymentModeFilter === "all" || transaction.paymentMode === paymentModeFilter;
    const matchesSearch = !searchQuery || 
      transaction.receiptNo?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      transaction.student?.admissionNo?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesMode && matchesSearch;
  });

  const createFeeTypeMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/fees/types", newFeeType);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/fees/types"] });
      toast({ title: "Success", description: "Fee type created successfully" });
      setIsFeeTypeDialogOpen(false);
      setNewFeeType({ name: "", code: "", description: "" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create fee type", variant: "destructive" });
    },
  });

  const createStructureMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/fees/structures", newStructure);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/fees/structures"] });
      toast({ title: "Success", description: "Fee structure created successfully" });
      setIsStructureDialogOpen(false);
      setNewStructure({ classId: "", feeTypeId: "", amount: "", frequency: "monthly" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create fee structure", variant: "destructive" });
    },
  });

  const createDiscountMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/fees/discounts", newDiscount);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/fees/discounts"] });
      toast({ title: "Success", description: "Discount created successfully" });
      setIsDiscountDialogOpen(false);
      setNewDiscount({ name: "", discountType: "percentage", discountValue: "", description: "" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create discount", variant: "destructive" });
    },
  });

  const deleteFeeTypeMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/fees/types/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/fees/types"] });
      toast({ title: "Success", description: "Fee type deleted successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete fee type", variant: "destructive" });
    },
  });

  const deleteStructureMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/fees/structures/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/fees/structures"] });
      toast({ title: "Success", description: "Fee structure deleted successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete fee structure", variant: "destructive" });
    },
  });

  const deleteDiscountMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/fees/discounts/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/fees/discounts"] });
      toast({ title: "Success", description: "Discount deleted successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete discount", variant: "destructive" });
    },
  });

  const processPaymentMutation = useMutation({
    mutationFn: async () => {
      if (!selectedAllotment) throw new Error("No allotment selected");
      
      const response = await apiRequest("POST", "/api/fees/collect", {
        allotmentId: selectedAllotment.id,
        studentId: selectedAllotment.studentId,
        amountPaid: paymentAmount,
        paymentMode,
        remarks: paymentRemarks,
        paymentDate: new Date().toISOString().split("T")[0],
      });
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/fees/allotments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/fees/transactions"] });
      toast({
        title: "Payment Successful",
        description: `Payment of ${formatIndianCurrency(parseFloat(paymentAmount))} recorded. Receipt: ${data.receiptNo}`,
      });
      setIsPaymentDialogOpen(false);
      setSelectedAllotment(null);
      setPaymentAmount("");
      setPaymentRemarks("");
      
      if (data.id) {
        navigate(`/fees/receipt/${data.id}`);
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Payment Failed",
        description: error.message || "Failed to process payment",
        variant: "destructive",
      });
    },
  });

  const openPaymentDialog = (allotment: FeeAllotment) => {
    setSelectedAllotment(allotment);
    const pending = parseFloat(allotment.netAmount || "0") - parseFloat(allotment.paidAmount || "0");
    setPaymentAmount(pending.toString());
    setPaymentMode("cash");
    setPaymentRemarks("");
    setIsPaymentDialogOpen(true);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "paid":
        return <Badge className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"><CheckCircle className="h-3 w-3 mr-1" />Paid</Badge>;
      case "partial":
        return <Badge className="bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"><Clock className="h-3 w-3 mr-1" />Partial</Badge>;
      case "overdue":
        return <Badge variant="destructive"><AlertCircle className="h-3 w-3 mr-1" />Overdue</Badge>;
      default:
        return <Badge variant="secondary"><Clock className="h-3 w-3 mr-1" />Pending</Badge>;
    }
  };

  const getFrequencyLabel = (frequency: string) => {
    const labels: Record<string, string> = {
      monthly: "Monthly",
      quarterly: "Quarterly",
      half_yearly: "Half Yearly",
      yearly: "Yearly",
      one_time: "One Time",
    };
    return labels[frequency] || frequency;
  };

  const getClassName = (classId: string) => {
    return classes.find(c => c.id === classId)?.name || classId;
  };

  const getFeeTypeName = (feeTypeId: string) => {
    return feeTypes.find(t => t.id === feeTypeId)?.name || feeTypeId;
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <IndianRupee className="h-7 w-7" />
            Fees Management
          </h1>
          <p className="text-muted-foreground">Manage fee structures, allotments, and collections</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Fees"
          value={formatIndianCurrency(stats.totalFees)}
          icon={IndianRupee}
          description="This session"
          iconClassName="bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400"
        />
        <StatCard
          title="Collected"
          value={formatIndianCurrency(stats.collected)}
          icon={CheckCircle}
          description={stats.totalFees > 0 ? `${Math.round((stats.collected / stats.totalFees) * 100)}% collection` : "0% collection"}
          iconClassName="bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400"
        />
        <StatCard
          title="Pending"
          value={formatIndianCurrency(stats.pending)}
          icon={Clock}
          description="Due amount"
          iconClassName="bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400"
        />
        <StatCard
          title="Overdue"
          value={formatIndianCurrency(stats.overdue)}
          icon={AlertCircle}
          description="Past due date"
          iconClassName="bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400"
        />
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="structure" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            <span className="hidden sm:inline">Fee Structure</span>
            <span className="sm:hidden">Structure</span>
          </TabsTrigger>
          <TabsTrigger value="allotments" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            <span className="hidden sm:inline">Allotments</span>
            <span className="sm:hidden">Allot</span>
          </TabsTrigger>
          <TabsTrigger value="collection" className="flex items-center gap-2">
            <CreditCard className="h-4 w-4" />
            <span className="hidden sm:inline">Collection</span>
            <span className="sm:hidden">Collect</span>
          </TabsTrigger>
          <TabsTrigger value="transactions" className="flex items-center gap-2">
            <Receipt className="h-4 w-4" />
            <span className="hidden sm:inline">Transactions</span>
            <span className="sm:hidden">Trans</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="structure" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-2 pb-4">
                <div>
                  <CardTitle>Fee Types</CardTitle>
                  <CardDescription>Define different types of fees</CardDescription>
                </div>
                <Button size="sm" onClick={() => setIsFeeTypeDialogOpen(true)} data-testid="button-add-fee-type">
                  <Plus className="h-4 w-4 mr-2" />
                  Add
                </Button>
              </CardHeader>
              <CardContent>
                {feeTypesLoading ? (
                  <div className="space-y-2">
                    {[1, 2, 3].map(i => <Skeleton key={i} className="h-12 w-full" />)}
                  </div>
                ) : feeTypes.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <FileText className="h-10 w-10 mx-auto mb-2 opacity-50" />
                    <p>No fee types defined</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {feeTypes.map(type => (
                      <div key={type.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-md" data-testid={`row-fee-type-${type.id}`}>
                        <div>
                          <p className="font-medium">{type.name}</p>
                          <p className="text-sm text-muted-foreground">{type.code}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={type.isActive ? "default" : "secondary"}>
                            {type.isActive ? "Active" : "Inactive"}
                          </Badge>
                          <Button size="icon" variant="ghost" onClick={() => deleteFeeTypeMutation.mutate(type.id)} data-testid={`button-delete-fee-type-${type.id}`}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-2 pb-4">
                <div>
                  <CardTitle>Discounts</CardTitle>
                  <CardDescription>Sibling, merit, and other discounts</CardDescription>
                </div>
                <Button size="sm" onClick={() => setIsDiscountDialogOpen(true)} data-testid="button-add-discount">
                  <Plus className="h-4 w-4 mr-2" />
                  Add
                </Button>
              </CardHeader>
              <CardContent>
                {discountsLoading ? (
                  <div className="space-y-2">
                    {[1, 2, 3].map(i => <Skeleton key={i} className="h-12 w-full" />)}
                  </div>
                ) : feeDiscounts.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Percent className="h-10 w-10 mx-auto mb-2 opacity-50" />
                    <p>No discounts defined</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {feeDiscounts.map(discount => (
                      <div key={discount.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-md" data-testid={`row-discount-${discount.id}`}>
                        <div>
                          <p className="font-medium">{discount.name}</p>
                          <p className="text-sm text-muted-foreground">{discount.description}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                            {discount.discountType === "percentage" ? `${discount.discountValue}%` : formatIndianCurrency(parseFloat(discount.discountValue))}
                          </Badge>
                          <Button size="icon" variant="ghost" onClick={() => deleteDiscountMutation.mutate(discount.id)} data-testid={`button-delete-discount-${discount.id}`}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-4">
              <div>
                <CardTitle>Fee Structures by Class</CardTitle>
                <CardDescription>Define fees for each class</CardDescription>
              </div>
              <Button size="sm" onClick={() => setIsStructureDialogOpen(true)} data-testid="button-add-structure">
                <Plus className="h-4 w-4 mr-2" />
                Add Structure
              </Button>
            </CardHeader>
            <CardContent>
              {structuresLoading ? (
                <div className="space-y-2">
                  {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-16 w-full" />)}
                </div>
              ) : feeStructures.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p className="text-lg">No fee structures defined</p>
                  <p className="text-sm">Add fee structures to start managing class-wise fees</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Class</TableHead>
                        <TableHead>Fee Type</TableHead>
                        <TableHead className="text-right">Amount</TableHead>
                        <TableHead>Frequency</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {feeStructures.map(structure => (
                        <TableRow key={structure.id} data-testid={`row-structure-${structure.id}`}>
                          <TableCell className="font-medium">{getClassName(structure.classId)}</TableCell>
                          <TableCell>{getFeeTypeName(structure.feeTypeId)}</TableCell>
                          <TableCell className="text-right font-mono">{formatIndianCurrency(parseFloat(structure.amount))}</TableCell>
                          <TableCell>{getFrequencyLabel(structure.frequency)}</TableCell>
                          <TableCell>
                            <Badge variant={structure.isActive ? "default" : "secondary"}>
                              {structure.isActive ? "Active" : "Inactive"}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button size="icon" variant="ghost" onClick={() => deleteStructureMutation.mutate(structure.id)} data-testid={`button-delete-structure-${structure.id}`}>
                              <Trash2 className="h-4 w-4" />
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
        </TabsContent>

        <TabsContent value="allotments" className="space-y-4">
          <Card>
            <CardHeader className="pb-4">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by name, admission no..."
                    className="pl-9"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    data-testid="input-search-allotments"
                  />
                </div>
                <div className="flex gap-2 flex-wrap">
                  <Select value={classFilter} onValueChange={setClassFilter}>
                    <SelectTrigger className="w-[140px]">
                      <SelectValue placeholder="Class" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Classes</SelectItem>
                      {classes.map(cls => (
                        <SelectItem key={cls.id} value={cls.id}>{cls.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-[140px]">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="paid">Paid</SelectItem>
                      <SelectItem value="partial">Partial</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="overdue">Overdue</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button variant="outline">
                    <Download className="h-4 w-4 mr-2" />
                    Export
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {allotmentsLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3, 4].map(i => (
                    <div key={i} className="flex items-center gap-4">
                      <Skeleton className="h-12 w-48" />
                      <Skeleton className="h-12 w-20" />
                      <Skeleton className="h-12 w-24" />
                      <Skeleton className="h-12 w-24" />
                      <Skeleton className="h-12 w-20" />
                    </div>
                  ))}
                </div>
              ) : filteredAllotments.length === 0 ? (
                <div className="text-center py-12">
                  <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium">No fee allotments found</h3>
                  <p className="text-muted-foreground">Try adjusting your search or filters</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Student</TableHead>
                        <TableHead>Class</TableHead>
                        <TableHead className="text-right">Total Fee</TableHead>
                        <TableHead className="text-right">Discount</TableHead>
                        <TableHead className="text-right">Net Amount</TableHead>
                        <TableHead className="text-right">Paid</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredAllotments.map(allotment => (
                        <TableRow key={allotment.id} data-testid={`row-allotment-${allotment.id}`}>
                          <TableCell>
                            <div>
                              <p className="font-medium">{allotment.student?.firstName} {allotment.student?.lastName}</p>
                              <p className="text-sm text-muted-foreground font-mono">{allotment.student?.admissionNo}</p>
                            </div>
                          </TableCell>
                          <TableCell>{getClassName(allotment.student?.classId || "")}</TableCell>
                          <TableCell className="text-right font-mono">{formatIndianCurrency(parseFloat(allotment.totalAmount || "0"))}</TableCell>
                          <TableCell className="text-right font-mono text-green-600 dark:text-green-400">-{formatIndianCurrency(parseFloat(allotment.discountAmount || "0"))}</TableCell>
                          <TableCell className="text-right font-mono font-medium">{formatIndianCurrency(parseFloat(allotment.netAmount || "0"))}</TableCell>
                          <TableCell className="text-right font-mono">{formatIndianCurrency(parseFloat(allotment.paidAmount || "0"))}</TableCell>
                          <TableCell>{getStatusBadge(allotment.status)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="collection" className="space-y-4">
          <Card>
            <CardHeader className="pb-4">
              <CardTitle>Collect Fees</CardTitle>
              <CardDescription>Search for a student and collect pending fees</CardDescription>
              <div className="flex flex-col md:flex-row gap-4 mt-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by name, admission no..."
                    className="pl-9"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    data-testid="input-search-collection"
                  />
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[160px]">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="partial">Partial</SelectItem>
                    <SelectItem value="overdue">Overdue</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              {allotmentsLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3, 4].map(i => (
                    <div key={i} className="flex items-center gap-4">
                      <Skeleton className="h-12 w-48" />
                      <Skeleton className="h-12 w-24" />
                      <Skeleton className="h-12 w-24" />
                      <Skeleton className="h-12 w-20" />
                    </div>
                  ))}
                </div>
              ) : filteredAllotments.filter(a => a.status !== "paid").length === 0 ? (
                <div className="text-center py-12">
                  <CheckCircle className="h-12 w-12 mx-auto text-green-500 mb-4" />
                  <h3 className="text-lg font-medium">All fees collected</h3>
                  <p className="text-muted-foreground">No pending fee payments</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Student</TableHead>
                        <TableHead>Class</TableHead>
                        <TableHead className="text-right">Net Amount</TableHead>
                        <TableHead className="text-right">Paid</TableHead>
                        <TableHead className="text-right">Pending</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredAllotments.filter(a => a.status !== "paid").map(allotment => {
                        const netAmount = parseFloat(allotment.netAmount || "0");
                        const paidAmount = parseFloat(allotment.paidAmount || "0");
                        const pendingAmount = netAmount - paidAmount;
                        
                        return (
                          <TableRow key={allotment.id} data-testid={`row-collection-${allotment.id}`}>
                            <TableCell>
                              <div>
                                <p className="font-medium">{allotment.student?.firstName} {allotment.student?.lastName}</p>
                                <p className="text-sm text-muted-foreground font-mono">{allotment.student?.admissionNo}</p>
                              </div>
                            </TableCell>
                            <TableCell>{getClassName(allotment.student?.classId || "")}</TableCell>
                            <TableCell className="text-right font-mono">{formatIndianCurrency(netAmount)}</TableCell>
                            <TableCell className="text-right font-mono text-green-600 dark:text-green-400">{formatIndianCurrency(paidAmount)}</TableCell>
                            <TableCell className="text-right font-mono text-red-600 dark:text-red-400 font-medium">{formatIndianCurrency(pendingAmount)}</TableCell>
                            <TableCell>{getStatusBadge(allotment.status)}</TableCell>
                            <TableCell className="text-right">
                              <Button size="sm" onClick={() => openPaymentDialog(allotment)} data-testid={`button-collect-${allotment.id}`}>
                                <CreditCard className="h-4 w-4 mr-2" />
                                Collect
                              </Button>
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
        </TabsContent>

        <TabsContent value="transactions" className="space-y-4">
          <Card>
            <CardHeader className="pb-4">
              <CardTitle>Fee Transactions</CardTitle>
              <CardDescription>All fee payment transactions</CardDescription>
              <div className="flex flex-col md:flex-row gap-4 mt-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by receipt no, admission no..."
                    className="pl-9"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    data-testid="input-search-transactions"
                  />
                </div>
                <div className="flex gap-2 flex-wrap">
                  <Input
                    type="date"
                    placeholder="From"
                    value={dateFromFilter}
                    onChange={(e) => setDateFromFilter(e.target.value)}
                    className="w-[140px]"
                  />
                  <Input
                    type="date"
                    placeholder="To"
                    value={dateToFilter}
                    onChange={(e) => setDateToFilter(e.target.value)}
                    className="w-[140px]"
                  />
                  <Select value={paymentModeFilter} onValueChange={setPaymentModeFilter}>
                    <SelectTrigger className="w-[140px]">
                      <SelectValue placeholder="Mode" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Modes</SelectItem>
                      <SelectItem value="cash">Cash</SelectItem>
                      <SelectItem value="upi">UPI</SelectItem>
                      <SelectItem value="card">Card</SelectItem>
                      <SelectItem value="netbanking">NetBanking</SelectItem>
                      <SelectItem value="cheque">Cheque</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button variant="outline">
                    <Download className="h-4 w-4 mr-2" />
                    Export
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {transactionsLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3, 4].map(i => (
                    <div key={i} className="flex items-center gap-4">
                      <Skeleton className="h-12 w-32" />
                      <Skeleton className="h-12 w-40" />
                      <Skeleton className="h-12 w-24" />
                      <Skeleton className="h-12 w-20" />
                      <Skeleton className="h-12 w-24" />
                    </div>
                  ))}
                </div>
              ) : filteredTransactions.length === 0 ? (
                <div className="text-center py-12">
                  <Receipt className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium">No transactions found</h3>
                  <p className="text-muted-foreground">Fee transactions will appear here</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Receipt No</TableHead>
                        <TableHead>Student</TableHead>
                        <TableHead className="text-right">Amount</TableHead>
                        <TableHead>Payment Mode</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredTransactions.map(transaction => (
                        <TableRow key={transaction.id} data-testid={`row-transaction-${transaction.id}`}>
                          <TableCell className="font-mono font-medium">{transaction.receiptNo}</TableCell>
                          <TableCell>
                            <div>
                              <p className="font-medium">{transaction.student?.firstName} {transaction.student?.lastName}</p>
                              <p className="text-sm text-muted-foreground font-mono">{transaction.student?.admissionNo}</p>
                            </div>
                          </TableCell>
                          <TableCell className="text-right font-mono font-medium text-green-600 dark:text-green-400">{formatIndianCurrency(parseFloat(transaction.amountPaid))}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className="capitalize">
                              {transaction.paymentMode === "upi" ? "UPI" : transaction.paymentMode}
                            </Badge>
                          </TableCell>
                          <TableCell>{transaction.paymentDate || new Date(transaction.createdAt).toLocaleDateString("en-IN")}</TableCell>
                          <TableCell className="text-right">
                            <Button variant="outline" size="sm" onClick={() => navigate(`/fees/receipt/${transaction.id}`)} data-testid={`button-receipt-${transaction.id}`}>
                              <Receipt className="h-4 w-4 mr-2" />
                              Receipt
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
        </TabsContent>
      </Tabs>

      <Dialog open={isPaymentDialogOpen} onOpenChange={setIsPaymentDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Collect Fee Payment</DialogTitle>
          </DialogHeader>
          {selectedAllotment && (
            <div className="space-y-4">
              <div className="p-4 bg-muted rounded-lg">
                <p className="font-medium">{selectedAllotment.student?.firstName} {selectedAllotment.student?.lastName}</p>
                <p className="text-sm text-muted-foreground">
                  {selectedAllotment.student?.admissionNo} | Class {getClassName(selectedAllotment.student?.classId || "")}
                </p>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-sm">Pending Amount</span>
                  <span className="font-bold text-lg font-mono">
                    {formatIndianCurrency(parseFloat(selectedAllotment.netAmount || "0") - parseFloat(selectedAllotment.paidAmount || "0"))}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Amount to Pay</Label>
                <Input 
                  type="number" 
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  data-testid="input-payment-amount"
                />
              </div>

              <div className="space-y-2">
                <Label>Payment Mode</Label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { icon: Banknote, label: "Cash", value: "cash" as PaymentMode },
                    { icon: Smartphone, label: "UPI", value: "upi" as PaymentMode },
                    { icon: CreditCard, label: "Card", value: "card" as PaymentMode },
                    { icon: Building, label: "NetBanking", value: "netbanking" as PaymentMode },
                  ].map((mode) => (
                    <Button 
                      key={mode.value} 
                      variant={paymentMode === mode.value ? "default" : "outline"}
                      className="justify-start gap-2"
                      onClick={() => setPaymentMode(mode.value)}
                      data-testid={`button-mode-${mode.value}`}
                    >
                      <mode.icon className="h-4 w-4" />
                      {mode.label}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Remarks (Optional)</Label>
                <Input 
                  value={paymentRemarks}
                  onChange={(e) => setPaymentRemarks(e.target.value)}
                  placeholder="Any notes about this payment..."
                  data-testid="input-payment-remarks"
                />
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setIsPaymentDialogOpen(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={() => processPaymentMutation.mutate()}
                  disabled={processPaymentMutation.isPending || !paymentAmount}
                  data-testid="button-process-payment"
                >
                  {processPaymentMutation.isPending ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <CreditCard className="h-4 w-4 mr-2" />
                  )}
                  Process Payment
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={isFeeTypeDialogOpen} onOpenChange={setIsFeeTypeDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Fee Type</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input 
                value={newFeeType.name}
                onChange={(e) => setNewFeeType({ ...newFeeType, name: e.target.value })}
                placeholder="e.g., Tuition Fee"
                data-testid="input-fee-type-name"
              />
            </div>
            <div className="space-y-2">
              <Label>Code</Label>
              <Input 
                value={newFeeType.code}
                onChange={(e) => setNewFeeType({ ...newFeeType, code: e.target.value.toUpperCase() })}
                placeholder="e.g., TUI"
                data-testid="input-fee-type-code"
              />
            </div>
            <div className="space-y-2">
              <Label>Description (Optional)</Label>
              <Input 
                value={newFeeType.description}
                onChange={(e) => setNewFeeType({ ...newFeeType, description: e.target.value })}
                placeholder="Brief description"
                data-testid="input-fee-type-description"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsFeeTypeDialogOpen(false)}>Cancel</Button>
            <Button onClick={() => createFeeTypeMutation.mutate()} disabled={createFeeTypeMutation.isPending || !newFeeType.name || !newFeeType.code} data-testid="button-save-fee-type">
              {createFeeTypeMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isStructureDialogOpen} onOpenChange={setIsStructureDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Fee Structure</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Class</Label>
              <Select value={newStructure.classId} onValueChange={(v) => setNewStructure({ ...newStructure, classId: v })}>
                <SelectTrigger data-testid="select-structure-class">
                  <SelectValue placeholder="Select class" />
                </SelectTrigger>
                <SelectContent>
                  {classes.map(cls => (
                    <SelectItem key={cls.id} value={cls.id}>{cls.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Fee Type</Label>
              <Select value={newStructure.feeTypeId} onValueChange={(v) => setNewStructure({ ...newStructure, feeTypeId: v })}>
                <SelectTrigger data-testid="select-structure-fee-type">
                  <SelectValue placeholder="Select fee type" />
                </SelectTrigger>
                <SelectContent>
                  {feeTypes.map(type => (
                    <SelectItem key={type.id} value={type.id}>{type.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Amount (₹)</Label>
              <Input 
                type="number"
                value={newStructure.amount}
                onChange={(e) => setNewStructure({ ...newStructure, amount: e.target.value })}
                placeholder="Enter amount"
                data-testid="input-structure-amount"
              />
            </div>
            <div className="space-y-2">
              <Label>Frequency</Label>
              <Select value={newStructure.frequency} onValueChange={(v: any) => setNewStructure({ ...newStructure, frequency: v })}>
                <SelectTrigger data-testid="select-structure-frequency">
                  <SelectValue placeholder="Select frequency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="quarterly">Quarterly</SelectItem>
                  <SelectItem value="half_yearly">Half Yearly</SelectItem>
                  <SelectItem value="yearly">Yearly</SelectItem>
                  <SelectItem value="one_time">One Time</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsStructureDialogOpen(false)}>Cancel</Button>
            <Button onClick={() => createStructureMutation.mutate()} disabled={createStructureMutation.isPending || !newStructure.classId || !newStructure.feeTypeId || !newStructure.amount} data-testid="button-save-structure">
              {createStructureMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isDiscountDialogOpen} onOpenChange={setIsDiscountDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Discount</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input 
                value={newDiscount.name}
                onChange={(e) => setNewDiscount({ ...newDiscount, name: e.target.value })}
                placeholder="e.g., Sibling Discount"
                data-testid="input-discount-name"
              />
            </div>
            <div className="space-y-2">
              <Label>Discount Type</Label>
              <Select value={newDiscount.discountType} onValueChange={(v: any) => setNewDiscount({ ...newDiscount, discountType: v })}>
                <SelectTrigger data-testid="select-discount-type">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="percentage">Percentage</SelectItem>
                  <SelectItem value="fixed">Fixed Amount</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>{newDiscount.discountType === "percentage" ? "Percentage (%)" : "Amount (₹)"}</Label>
              <Input 
                type="number"
                value={newDiscount.discountValue}
                onChange={(e) => setNewDiscount({ ...newDiscount, discountValue: e.target.value })}
                placeholder={newDiscount.discountType === "percentage" ? "e.g., 10" : "e.g., 5000"}
                data-testid="input-discount-value"
              />
            </div>
            <div className="space-y-2">
              <Label>Description (Optional)</Label>
              <Input 
                value={newDiscount.description}
                onChange={(e) => setNewDiscount({ ...newDiscount, description: e.target.value })}
                placeholder="Brief description"
                data-testid="input-discount-description"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDiscountDialogOpen(false)}>Cancel</Button>
            <Button onClick={() => createDiscountMutation.mutate()} disabled={createDiscountMutation.isPending || !newDiscount.name || !newDiscount.discountValue} data-testid="button-save-discount">
              {createDiscountMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
