import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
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
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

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
  totalAmount: string;
  discountAmount: string;
  netAmount: string;
  status: "pending" | "partial" | "paid" | "overdue" | "cancelled";
  dueDate?: string;
  paidAmount?: number;
}

type PaymentMode = "cash" | "upi" | "card" | "netbanking";

export default function FeesPage() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false);
  const [selectedFee, setSelectedFee] = useState<FeeAllotment | null>(null);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentMode, setPaymentMode] = useState<PaymentMode>("cash");

  const { data: feeAllotments, isLoading, error } = useQuery<FeeAllotment[]>({
    queryKey: ["/api/fees"],
  });

  const stats = {
    totalFees: feeAllotments?.reduce((sum, f) => sum + parseFloat(f.netAmount || "0"), 0) || 0,
    collected: feeAllotments?.reduce((sum, f) => sum + (f.paidAmount || 0), 0) || 0,
    pending: feeAllotments?.filter(f => f.status === "pending" || f.status === "partial").reduce((sum, f) => sum + (parseFloat(f.netAmount || "0") - (f.paidAmount || 0)), 0) || 0,
    overdue: feeAllotments?.filter(f => f.status === "overdue").reduce((sum, f) => sum + (parseFloat(f.netAmount || "0") - (f.paidAmount || 0)), 0) || 0,
  };

  const filteredFees = (feeAllotments || []).filter((fee) => {
    const studentName = `${fee.student?.firstName || ""} ${fee.student?.lastName || ""}`.toLowerCase();
    const admissionNo = fee.student?.admissionNo?.toLowerCase() || "";
    const matchesSearch = studentName.includes(searchQuery.toLowerCase()) || admissionNo.includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || fee.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const openPaymentDialog = (fee: FeeAllotment) => {
    setSelectedFee(fee);
    const pending = parseFloat(fee.netAmount || "0") - (fee.paidAmount || 0);
    setPaymentAmount(pending.toString());
    setPaymentMode("cash");
    setIsPaymentDialogOpen(true);
  };

  const processPaymentMutation = useMutation({
    mutationFn: async () => {
      if (!selectedFee) throw new Error("No fee selected");
      
      const receiptNo = `REC${Date.now()}`;
      const response = await apiRequest("POST", "/api/fees/collect", {
        allotmentId: selectedFee.id,
        studentId: selectedFee.studentId,
        receiptNo,
        amountPaid: paymentAmount,
        paymentMode,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/fees"] });
      toast({
        title: "Payment Successful",
        description: `Payment of ${formatIndianCurrency(parseFloat(paymentAmount))} has been recorded.`,
      });
      setIsPaymentDialogOpen(false);
      setSelectedFee(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Payment Failed",
        description: error.message || "Failed to process payment. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleProcessPayment = () => {
    processPaymentMutation.mutate();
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

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <IndianRupee className="h-7 w-7" />
            Fees Management
          </h1>
          <p className="text-muted-foreground">Manage fee collection and payments</p>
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

      <Tabs defaultValue="students" className="space-y-4">
        <TabsList>
          <TabsTrigger value="students">Student Fees</TabsTrigger>
          <TabsTrigger value="types">Fee Types</TabsTrigger>
          <TabsTrigger value="discounts">Discounts</TabsTrigger>
        </TabsList>

        <TabsContent value="students">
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
                    data-testid="input-search-fees"
                  />
                </div>
                <div className="flex gap-2">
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
              {isLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="flex items-center gap-4">
                      <Skeleton className="h-12 w-48" />
                      <Skeleton className="h-12 w-20" />
                      <Skeleton className="h-12 w-24" />
                      <Skeleton className="h-12 w-24" />
                      <Skeleton className="h-12 w-24" />
                      <Skeleton className="h-12 w-20" />
                    </div>
                  ))}
                </div>
              ) : error ? (
                <div className="text-center py-12">
                  <IndianRupee className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium">Failed to load fee data</h3>
                  <p className="text-muted-foreground">Please try again later</p>
                </div>
              ) : filteredFees.length === 0 ? (
                <div className="text-center py-12">
                  <IndianRupee className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium">No fee records found</h3>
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
                        <TableHead className="text-right">Paid</TableHead>
                        <TableHead className="text-right">Pending</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredFees.map((fee) => {
                        const totalAmount = parseFloat(fee.netAmount || "0");
                        const paidAmount = fee.paidAmount || 0;
                        const pendingAmount = totalAmount - paidAmount;
                        
                        return (
                          <TableRow key={fee.id} data-testid={`row-fee-${fee.id}`}>
                            <TableCell>
                              <div>
                                <p className="font-medium">{fee.student?.firstName} {fee.student?.lastName}</p>
                                <p className="text-sm text-muted-foreground font-mono">{fee.student?.admissionNo}</p>
                              </div>
                            </TableCell>
                            <TableCell>{fee.student?.classId}-{fee.student?.sectionId}</TableCell>
                            <TableCell className="text-right font-mono">{formatIndianCurrency(totalAmount)}</TableCell>
                            <TableCell className="text-right font-mono text-green-600 dark:text-green-400">{formatIndianCurrency(paidAmount)}</TableCell>
                            <TableCell className="text-right font-mono text-red-600 dark:text-red-400">{formatIndianCurrency(pendingAmount)}</TableCell>
                            <TableCell>{getStatusBadge(fee.status)}</TableCell>
                            <TableCell className="text-right">
                              {pendingAmount > 0 && (
                                <Button 
                                  size="sm"
                                  onClick={() => openPaymentDialog(fee)}
                                  data-testid={`button-collect-${fee.id}`}
                                >
                                  <CreditCard className="h-4 w-4 mr-2" />
                                  Collect
                                </Button>
                              )}
                              {pendingAmount === 0 && (
                                <Button variant="outline" size="sm">
                                  <Receipt className="h-4 w-4 mr-2" />
                                  Receipt
                                </Button>
                              )}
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

        <TabsContent value="types">
          <Card>
            <CardHeader>
              <CardTitle>Fee Types</CardTitle>
              <CardDescription>Configure different types of fees</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {["Tuition Fee", "Library Fee", "Transport Fee", "Lab Fee", "Sports Fee", "Exam Fee"].map((type) => (
                  <Card key={type} className="hover-elevate">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">{type}</p>
                          <p className="text-sm text-muted-foreground">Monthly</p>
                        </div>
                        <Badge variant="outline">Active</Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="discounts">
          <Card>
            <CardHeader>
              <CardTitle>Fee Discounts</CardTitle>
              <CardDescription>Manage discount schemes</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {[
                  { name: "Staff Child", discount: "100%", type: "Percentage" },
                  { name: "Sibling Discount", discount: "10%", type: "Percentage" },
                  { name: "Early Bird", discount: "5,000", type: "Fixed" },
                  { name: "Merit Scholarship", discount: "50%", type: "Percentage" },
                ].map((item) => (
                  <Card key={item.name} className="hover-elevate">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">{item.name}</p>
                          <p className="text-sm text-muted-foreground">{item.type}</p>
                        </div>
                        <Badge className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                          {item.type === "Fixed" ? `₹${item.discount}` : item.discount}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={isPaymentDialogOpen} onOpenChange={setIsPaymentDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Collect Fee Payment</DialogTitle>
          </DialogHeader>
          {selectedFee && (
            <div className="space-y-4">
              <div className="p-4 bg-muted rounded-lg">
                <p className="font-medium">{selectedFee.student?.firstName} {selectedFee.student?.lastName}</p>
                <p className="text-sm text-muted-foreground">
                  {selectedFee.student?.admissionNo} | Class {selectedFee.student?.classId}-{selectedFee.student?.sectionId}
                </p>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-sm">Pending Amount</span>
                  <span className="font-bold text-lg font-mono">
                    {formatIndianCurrency(parseFloat(selectedFee.netAmount || "0") - (selectedFee.paidAmount || 0))}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Amount to Pay</label>
                <Input 
                  type="number" 
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  data-testid="input-payment-amount"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Payment Mode</label>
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

              <DialogFooter>
                <Button variant="outline" onClick={() => setIsPaymentDialogOpen(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={handleProcessPayment}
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
    </div>
  );
}
