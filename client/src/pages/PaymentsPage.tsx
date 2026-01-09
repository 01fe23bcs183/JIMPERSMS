import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatIndianCurrency } from "@/components/StatCard";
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
  CreditCard,
  IndianRupee,
  Download,
  FileText,
  XCircle,
  CheckCircle,
  AlertCircle,
  Wallet,
  Receipt,
  Clock,
} from "lucide-react";
import { Link } from "wouter";

interface Transaction {
  id: string;
  allotmentId: string;
  studentId: string;
  receiptNo: string;
  amountPaid: string;
  paymentMode: string;
  transactionId: string | null;
  paymentGateway: string | null;
  paymentDate: string | null;
  remarks: string | null;
  childName: string;
  admissionNo: string;
}

interface ChildSummary {
  id: string;
  name: string;
  className: string;
  admissionNo: string;
  totalFees: number;
  paidAmount: number;
  pendingAmount: number;
}

interface PaymentsData {
  transactions: Transaction[];
  childrenSummary: ChildSummary[];
  summary: {
    totalChildren: number;
    totalPaid: number;
    totalPending: number;
  };
}

export default function PaymentsPage() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(location.split('?')[1] || '');
  const initialChildId = searchParams.get('child') || 'all';
  
  const [selectedChildId, setSelectedChildId] = useState<string>(initialChildId);

  const { data, isLoading, error } = useQuery<PaymentsData>({
    queryKey: ["/api/parent/payments"],
  });

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getPaymentModeBadge = (mode: string) => {
    const colors: Record<string, string> = {
      cash: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
      upi: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
      card: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
      netbanking: "bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400",
      cheque: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
      razorpay: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400",
      stripe: "bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400",
    };
    return (
      <Badge className={colors[mode] || "bg-gray-100 text-gray-700"}>
        {mode.charAt(0).toUpperCase() + mode.slice(1)}
      </Badge>
    );
  };

  const filteredTransactions = data?.transactions.filter(t => 
    selectedChildId === 'all' || t.studentId === selectedChildId
  ) || [];

  const filteredSummary = selectedChildId === 'all' 
    ? data?.childrenSummary 
    : data?.childrenSummary.filter(c => c.id === selectedChildId);

  if (error) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <XCircle className="h-12 w-12 mx-auto text-red-500 mb-4" />
          <h2 className="text-xl font-semibold mb-2">Unable to Load Payments</h2>
          <p className="text-muted-foreground">Please make sure you are logged in as a parent.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2" data-testid="text-page-title">
            <Wallet className="h-7 w-7" />
            Payments
          </h1>
          <p className="text-muted-foreground">View payment history and pending dues</p>
        </div>
        <div className="w-full md:w-64">
          <Select
            value={selectedChildId}
            onValueChange={setSelectedChildId}
            disabled={isLoading}
          >
            <SelectTrigger data-testid="select-child-filter">
              <SelectValue placeholder="Filter by child" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Children</SelectItem>
              {data?.childrenSummary.map((child) => (
                <SelectItem key={child.id} value={child.id}>
                  {child.name} - {child.className}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {isLoading ? (
          <>
            {[1, 2, 3].map((i) => (
              <Card key={i}>
                <CardContent className="p-6">
                  <Skeleton className="h-4 w-20 mb-2" />
                  <Skeleton className="h-8 w-24" />
                </CardContent>
              </Card>
            ))}
          </>
        ) : (
          <>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                    <CheckCircle className="h-6 w-6 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total Paid</p>
                    <p className="text-2xl font-bold font-mono text-green-600 dark:text-green-400" data-testid="text-total-paid">
                      {formatIndianCurrency(data?.summary.totalPaid || 0)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-lg bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center">
                    <Clock className="h-6 w-6 text-orange-600 dark:text-orange-400" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total Pending</p>
                    <p className="text-2xl font-bold font-mono text-orange-600 dark:text-orange-400" data-testid="text-total-pending">
                      {formatIndianCurrency(data?.summary.totalPending || 0)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                    <Receipt className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Transactions</p>
                    <p className="text-2xl font-bold" data-testid="text-total-transactions">
                      {filteredTransactions.length}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              <IndianRupee className="h-5 w-5" />
              Pending Dues by Child
            </CardTitle>
            <CardDescription>Outstanding fees for each child</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2].map((i) => (
                <Skeleton key={i} className="h-20 w-full" />
              ))}
            </div>
          ) : filteredSummary && filteredSummary.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2">
              {filteredSummary.map((child) => (
                <Card key={child.id} className="overflow-hidden" data-testid={`card-dues-${child.id}`}>
                  <CardContent className="p-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <h4 className="font-semibold">{child.name}</h4>
                        <p className="text-sm text-muted-foreground">
                          {child.className} | {child.admissionNo}
                        </p>
                      </div>
                      <div className="text-right">
                        {child.pendingAmount > 0 ? (
                          <>
                            <p className="text-lg font-bold font-mono text-orange-600 dark:text-orange-400">
                              {formatIndianCurrency(child.pendingAmount)}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Paid: {formatIndianCurrency(child.paidAmount)} / {formatIndianCurrency(child.totalFees)}
                            </p>
                          </>
                        ) : (
                          <Badge className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Fully Paid
                          </Badge>
                        )}
                      </div>
                    </div>
                    {child.pendingAmount > 0 && (
                      <div className="mt-4">
                        <Button 
                          className="w-full" 
                          data-testid={`button-pay-now-${child.id}`}
                        >
                          <CreditCard className="h-4 w-4 mr-2" />
                          Pay Now
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <AlertCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No pending dues found</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Payment History
          </CardTitle>
          <CardDescription>All fee payment transactions</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-2">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : filteredTransactions.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Receipt No</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Child</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Mode</TableHead>
                    <TableHead>Transaction ID</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTransactions.map((transaction) => (
                    <TableRow key={transaction.id} data-testid={`row-transaction-${transaction.id}`}>
                      <TableCell className="font-medium font-mono">
                        {transaction.receiptNo}
                      </TableCell>
                      <TableCell>{formatDate(transaction.paymentDate)}</TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{transaction.childName}</p>
                          <p className="text-xs text-muted-foreground">{transaction.admissionNo}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="font-mono font-semibold text-green-600 dark:text-green-400">
                          {formatIndianCurrency(parseFloat(transaction.amountPaid))}
                        </span>
                      </TableCell>
                      <TableCell>{getPaymentModeBadge(transaction.paymentMode)}</TableCell>
                      <TableCell className="font-mono text-sm">
                        {transaction.transactionId || "-"}
                      </TableCell>
                      <TableCell className="text-right">
                        <Link href={`/fees/receipt/${transaction.id}`}>
                          <Button 
                            variant="ghost" 
                            size="icon"
                            data-testid={`button-download-receipt-${transaction.id}`}
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <Receipt className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium">No Transactions</p>
              <p className="text-sm">Payment history will appear here once payments are made</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5" />
            Payment Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="p-4 rounded-lg bg-muted/50">
              <h4 className="font-medium mb-2">Accepted Payment Modes</h4>
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline">Cash</Badge>
                <Badge variant="outline">UPI</Badge>
                <Badge variant="outline">Credit/Debit Card</Badge>
                <Badge variant="outline">Net Banking</Badge>
                <Badge variant="outline">Cheque</Badge>
              </div>
            </div>
            <div className="p-4 rounded-lg bg-muted/50">
              <h4 className="font-medium mb-2">Need Help?</h4>
              <p className="text-sm text-muted-foreground">
                For any payment related queries, please contact the school accounts department 
                or email at accounts@smartschool.in
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
