import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StatCard, formatIndianCurrency } from "@/components/StatCard";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useLocation } from "wouter";
import {
  IndianRupee,
  CheckCircle,
  Clock,
  AlertCircle,
  Receipt,
  Download,
  CreditCard,
  XCircle,
  Smartphone,
  Building,
  Banknote,
} from "lucide-react";

interface FeeAllotment {
  id: string;
  studentId: string;
  feeMasterId?: string;
  totalAmount: string;
  discountAmount?: string;
  netAmount: string;
  status: string;
}

interface FeeTransaction {
  id: string;
  studentId: string;
  allotmentId: string;
  receiptNo: string;
  amountPaid: string;
  paymentMode: string;
  paymentDate?: string;
  transactionId?: string;
  remarks?: string;
  createdAt: string;
}

interface FeeType {
  id: string;
  name: string;
  code: string;
}

interface MyFeesData {
  student: {
    id: string;
    firstName: string;
    lastName: string;
    admissionNo: string;
  };
  allotments: FeeAllotment[];
  transactions: FeeTransaction[];
  feeTypes: FeeType[];
  summary: {
    totalFees: number;
    paidAmount: number;
    pendingAmount: number;
    status: string;
  };
}

export default function MyFeesPage() {
  const [, navigate] = useLocation();

  const { data, isLoading, error } = useQuery<MyFeesData>({
    queryKey: ["/api/student/my-fees"],
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "paid":
        return (
          <Badge className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
            <CheckCircle className="h-3 w-3 mr-1" />
            Paid
          </Badge>
        );
      case "partial":
        return (
          <Badge className="bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400">
            <Clock className="h-3 w-3 mr-1" />
            Partial
          </Badge>
        );
      case "overdue":
        return (
          <Badge variant="destructive">
            <AlertCircle className="h-3 w-3 mr-1" />
            Overdue
          </Badge>
        );
      default:
        return (
          <Badge variant="secondary">
            <Clock className="h-3 w-3 mr-1" />
            Pending
          </Badge>
        );
    }
  };

  const getPaymentModeIcon = (mode: string) => {
    switch (mode) {
      case "cash":
        return <Banknote className="h-4 w-4" />;
      case "upi":
        return <Smartphone className="h-4 w-4" />;
      case "card":
        return <CreditCard className="h-4 w-4" />;
      case "netbanking":
        return <Building className="h-4 w-4" />;
      default:
        return <CreditCard className="h-4 w-4" />;
    }
  };

  const getPaymentModeLabel = (mode: string) => {
    const labels: Record<string, string> = {
      cash: "Cash",
      upi: "UPI",
      card: "Card",
      netbanking: "Net Banking",
      cheque: "Cheque",
      razorpay: "Razorpay",
      stripe: "Stripe",
    };
    return labels[mode] || mode;
  };

  const viewReceipt = (transactionId: string) => {
    navigate(`/fees/receipt/${transactionId}`);
  };

  if (error) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <XCircle className="h-12 w-12 mx-auto text-red-500 mb-4" />
          <h2 className="text-xl font-semibold mb-2">Unable to Load Fee Information</h2>
          <p className="text-muted-foreground">Please make sure you are logged in as a student.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2" data-testid="text-page-title">
            <IndianRupee className="h-7 w-7" />
            My Fees
          </h1>
          <p className="text-muted-foreground">
            {data?.student
              ? `${data.student.firstName} ${data.student.lastName} (${data.student.admissionNo})`
              : "View your fee details and payment history"}
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {isLoading ? (
          <>
            {[1, 2, 3, 4].map((i) => (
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
            <StatCard
              title="Total Fees"
              value={formatIndianCurrency(data?.summary.totalFees || 0)}
              icon={IndianRupee}
              description="For this session"
              iconClassName="bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400"
            />
            <StatCard
              title="Paid Amount"
              value={formatIndianCurrency(data?.summary.paidAmount || 0)}
              icon={CheckCircle}
              description={`${
                data?.summary.totalFees
                  ? Math.round((data.summary.paidAmount / data.summary.totalFees) * 100)
                  : 0
              }% paid`}
              iconClassName="bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400"
            />
            <StatCard
              title="Pending Amount"
              value={formatIndianCurrency(data?.summary.pendingAmount || 0)}
              icon={Clock}
              description="Due amount"
              iconClassName="bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400"
            />
            <StatCard
              title="Status"
              value={
                data?.summary.status === "paid"
                  ? "All Paid"
                  : data?.summary.status === "partial"
                  ? "Partial"
                  : "Pending"
              }
              icon={data?.summary.status === "paid" ? CheckCircle : AlertCircle}
              description="Payment status"
              iconClassName={
                data?.summary.status === "paid"
                  ? "bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400"
                  : "bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400"
              }
            />
          </>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <IndianRupee className="h-5 w-5" />
              Fee Summary
            </CardTitle>
            <CardDescription>Your fee allotments and dues</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : data?.allotments && data.allotments.length > 0 ? (
              <div className="space-y-3">
                {data.allotments.map((allotment) => {
                  const netAmount = parseFloat(allotment.netAmount || "0");
                  const discountAmount = parseFloat(allotment.discountAmount || "0");
                  return (
                    <div
                      key={allotment.id}
                      className="flex items-center justify-between p-4 rounded-lg border"
                      data-testid={`row-allotment-${allotment.id}`}
                    >
                      <div>
                        <p className="font-medium">Fee Allotment</p>
                        {discountAmount > 0 && (
                          <p className="text-sm text-green-600">
                            Discount: {formatIndianCurrency(discountAmount)}
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="font-mono text-lg font-semibold">
                          {formatIndianCurrency(netAmount)}
                        </p>
                        {getStatusBadge(allotment.status)}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <IndianRupee className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No fee allotments found</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Receipt className="h-5 w-5" />
              Quick Summary
            </CardTitle>
            <CardDescription>Payment breakdown</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="flex justify-between">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-4 w-20" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-muted/50 rounded-md">
                  <span className="text-muted-foreground">Total Fees</span>
                  <span className="font-mono font-semibold" data-testid="text-total-fees">
                    {formatIndianCurrency(data?.summary.totalFees || 0)}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-md">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span>Amount Paid</span>
                  </div>
                  <span className="font-mono font-semibold text-green-600" data-testid="text-paid-amount">
                    {formatIndianCurrency(data?.summary.paidAmount || 0)}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-orange-50 dark:bg-orange-900/20 rounded-md">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-orange-600" />
                    <span>Pending Amount</span>
                  </div>
                  <span className="font-mono font-semibold text-orange-600" data-testid="text-pending-amount">
                    {formatIndianCurrency(data?.summary.pendingAmount || 0)}
                  </span>
                </div>
                <div className="border-t pt-4 mt-4">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Overall Status</span>
                    {getStatusBadge(data?.summary.status || "pending")}
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Receipt className="h-5 w-5" />
            Payment History
          </CardTitle>
          <CardDescription>All your fee payments and receipts</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-2">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : data?.transactions && data.transactions.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Receipt No</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Payment Mode</TableHead>
                    <TableHead>Transaction ID</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.transactions.map((transaction) => (
                    <TableRow key={transaction.id} data-testid={`row-transaction-${transaction.id}`}>
                      <TableCell className="font-mono font-medium">{transaction.receiptNo}</TableCell>
                      <TableCell>
                        {transaction.paymentDate
                          ? new Date(transaction.paymentDate).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })
                          : new Date(transaction.createdAt).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                      </TableCell>
                      <TableCell>
                        <span className="font-mono font-semibold text-green-600">
                          {formatIndianCurrency(parseFloat(transaction.amountPaid))}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getPaymentModeIcon(transaction.paymentMode)}
                          <span>{getPaymentModeLabel(transaction.paymentMode)}</span>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-sm text-muted-foreground">
                        {transaction.transactionId || "-"}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => viewReceipt(transaction.id)}
                          data-testid={`button-view-receipt-${transaction.id}`}
                        >
                          <Download className="h-4 w-4 mr-2" />
                          Receipt
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <Receipt className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium">No Payment History</p>
              <p className="text-sm">Your payment transactions will appear here</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
