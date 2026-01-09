import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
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
import { Search, IndianRupee, CreditCard, CheckCircle2 } from "lucide-react";

interface StudentWithDues {
  id: string;
  admissionNo: string;
  firstName: string;
  lastName: string;
  className: string;
  sectionName: string;
  totalFees: number;
  paidAmount: number;
  pendingAmount: number;
  status: string;
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
};

export default function CollectFeesPage() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStudent, setSelectedStudent] = useState<StudentWithDues | null>(null);
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [successDialogOpen, setSuccessDialogOpen] = useState(false);
  const [lastReceipt, setLastReceipt] = useState<{ receiptNo: string; amount: string } | null>(null);
  
  const [paymentForm, setPaymentForm] = useState({
    amount: "",
    paymentMode: "cash",
    referenceNumber: "",
    remarks: "",
  });

  const { data, isLoading } = useQuery<{ students: StudentWithDues[]; feeTypes: any[] }>({
    queryKey: ['/api/accountant/collect-fees', searchQuery],
    queryFn: async () => {
      const url = searchQuery 
        ? `/api/accountant/collect-fees?search=${encodeURIComponent(searchQuery)}`
        : '/api/accountant/collect-fees';
      const res = await fetch(url, { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch');
      return res.json();
    },
  });

  const collectPaymentMutation = useMutation({
    mutationFn: async (paymentData: {
      studentId: string;
      amount: string;
      paymentMode: string;
      referenceNumber: string;
      remarks: string;
    }) => {
      const res = await apiRequest('POST', '/api/accountant/collect-fees', paymentData);
      return res.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Payment Collected",
        description: `Receipt No: ${data.receiptNo}`,
      });
      setLastReceipt({ receiptNo: data.receiptNo, amount: paymentForm.amount });
      setPaymentDialogOpen(false);
      setSuccessDialogOpen(true);
      setPaymentForm({ amount: "", paymentMode: "cash", referenceNumber: "", remarks: "" });
      setSelectedStudent(null);
      queryClient.invalidateQueries({ queryKey: ['/api/accountant/collect-fees'] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to process payment",
        variant: "destructive",
      });
    },
  });

  const handleCollectPayment = () => {
    if (!selectedStudent || !paymentForm.amount || parseFloat(paymentForm.amount) <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid payment amount",
        variant: "destructive",
      });
      return;
    }

    collectPaymentMutation.mutate({
      studentId: selectedStudent.id,
      amount: paymentForm.amount,
      paymentMode: paymentForm.paymentMode,
      referenceNumber: paymentForm.referenceNumber,
      remarks: paymentForm.remarks,
    });
  };

  const openPaymentDialog = (student: StudentWithDues) => {
    setSelectedStudent(student);
    setPaymentForm({
      amount: student.pendingAmount.toString(),
      paymentMode: "cash",
      referenceNumber: "",
      remarks: "",
    });
    setPaymentDialogOpen(true);
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold" data-testid="text-page-title">Collect Fees</h1>
        <p className="text-muted-foreground">Search students and collect fee payments</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Search Student
          </CardTitle>
          <CardDescription>
            Search by student name or admission number
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Enter student name or admission number..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                data-testid="input-search-student"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Students with Pending Dues</CardTitle>
          <CardDescription>
            {data?.students?.length || 0} students with pending fees
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : data?.students && data.students.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Admission No</TableHead>
                  <TableHead>Student Name</TableHead>
                  <TableHead>Class</TableHead>
                  <TableHead className="text-right">Total Fees</TableHead>
                  <TableHead className="text-right">Paid</TableHead>
                  <TableHead className="text-right">Pending</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.students.map((student) => (
                  <TableRow key={student.id} data-testid={`row-student-${student.id}`}>
                    <TableCell className="font-mono">{student.admissionNo}</TableCell>
                    <TableCell>{student.firstName} {student.lastName}</TableCell>
                    <TableCell>{student.className} {student.sectionName}</TableCell>
                    <TableCell className="text-right font-mono">{formatCurrency(student.totalFees)}</TableCell>
                    <TableCell className="text-right font-mono text-green-600">{formatCurrency(student.paidAmount)}</TableCell>
                    <TableCell className="text-right font-mono text-red-600">{formatCurrency(student.pendingAmount)}</TableCell>
                    <TableCell>
                      <Badge variant={student.status === 'partial' ? 'secondary' : 'destructive'}>
                        {student.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button
                        size="sm"
                        onClick={() => openPaymentDialog(student)}
                        data-testid={`button-collect-${student.id}`}
                      >
                        <IndianRupee className="h-4 w-4 mr-1" />
                        Collect
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <CreditCard className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No students with pending fees found</p>
              {searchQuery && <p className="text-sm">Try a different search term</p>}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={paymentDialogOpen} onOpenChange={setPaymentDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Collect Fee Payment</DialogTitle>
            <DialogDescription>
              {selectedStudent && (
                <>
                  <span className="font-medium">{selectedStudent.firstName} {selectedStudent.lastName}</span>
                  <span className="mx-2">|</span>
                  <span>{selectedStudent.admissionNo}</span>
                  <span className="mx-2">|</span>
                  <span>{selectedStudent.className} {selectedStudent.sectionName}</span>
                </>
              )}
            </DialogDescription>
          </DialogHeader>
          
          {selectedStudent && (
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-muted">
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Total Fees</p>
                    <p className="font-mono font-medium">{formatCurrency(selectedStudent.totalFees)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Paid</p>
                    <p className="font-mono font-medium text-green-600">{formatCurrency(selectedStudent.paidAmount)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Pending</p>
                    <p className="font-mono font-medium text-red-600">{formatCurrency(selectedStudent.pendingAmount)}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="amount">Amount to Collect *</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">₹</span>
                    <Input
                      id="amount"
                      type="number"
                      className="pl-8 font-mono"
                      value={paymentForm.amount}
                      onChange={(e) => setPaymentForm(prev => ({ ...prev, amount: e.target.value }))}
                      data-testid="input-payment-amount"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="paymentMode">Payment Mode</Label>
                  <Select
                    value={paymentForm.paymentMode}
                    onValueChange={(value) => setPaymentForm(prev => ({ ...prev, paymentMode: value }))}
                  >
                    <SelectTrigger data-testid="select-payment-mode">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cash">Cash</SelectItem>
                      <SelectItem value="upi">UPI</SelectItem>
                      <SelectItem value="card">Card</SelectItem>
                      <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                      <SelectItem value="cheque">Cheque</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {paymentForm.paymentMode !== 'cash' && (
                  <div className="space-y-2">
                    <Label htmlFor="referenceNumber">Reference/Transaction Number</Label>
                    <Input
                      id="referenceNumber"
                      value={paymentForm.referenceNumber}
                      onChange={(e) => setPaymentForm(prev => ({ ...prev, referenceNumber: e.target.value }))}
                      data-testid="input-reference-number"
                    />
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="remarks">Remarks (Optional)</Label>
                  <Input
                    id="remarks"
                    value={paymentForm.remarks}
                    onChange={(e) => setPaymentForm(prev => ({ ...prev, remarks: e.target.value }))}
                    data-testid="input-remarks"
                  />
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setPaymentDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleCollectPayment}
              disabled={collectPaymentMutation.isPending}
              data-testid="button-submit-payment"
            >
              {collectPaymentMutation.isPending ? "Processing..." : "Collect Payment"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={successDialogOpen} onOpenChange={setSuccessDialogOpen}>
        <DialogContent className="sm:max-w-md text-center">
          <div className="py-6">
            <CheckCircle2 className="h-16 w-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold mb-2">Payment Successful!</h2>
            {lastReceipt && (
              <div className="space-y-2">
                <p className="text-muted-foreground">Amount: <span className="font-mono font-medium text-foreground">{formatCurrency(parseFloat(lastReceipt.amount))}</span></p>
                <p className="text-muted-foreground">Receipt No: <span className="font-mono font-medium text-foreground">{lastReceipt.receiptNo}</span></p>
              </div>
            )}
          </div>
          <DialogFooter className="sm:justify-center">
            <Button onClick={() => setSuccessDialogOpen(false)} data-testid="button-close-success">
              Done
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
