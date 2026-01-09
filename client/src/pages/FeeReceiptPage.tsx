import { useQuery } from "@tanstack/react-query";
import { useParams } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { formatIndianCurrency } from "@/components/StatCard";
import { Printer, Download, ArrowLeft, CheckCircle } from "lucide-react";
import { useLocation } from "wouter";

interface ReceiptData {
  transaction: {
    id: string;
    receiptNo: string;
    studentId: string;
    amountPaid: string;
    paymentMode: string;
    paymentDate?: string;
    remarks?: string;
    createdAt: string;
  };
  student: {
    id: string;
    firstName: string;
    lastName: string;
    admissionNo: string;
    rollNo?: string;
    className: string;
    sectionName: string;
    fatherName?: string;
    motherName?: string;
    phone?: string;
  };
  school: {
    name: string;
    address: string;
    phone: string;
    email: string;
    website: string;
  };
  generatedAt: string;
}

export default function FeeReceiptPage() {
  const params = useParams<{ transactionId: string }>();
  const [, navigate] = useLocation();

  const { data: receipt, isLoading, error } = useQuery<ReceiptData>({
    queryKey: ["/api/fees/receipt", params.transactionId],
    enabled: !!params.transactionId,
  });

  const handlePrint = () => {
    window.print();
  };

  const getPaymentModeLabel = (mode: string) => {
    const labels: Record<string, string> = {
      cash: "Cash",
      upi: "UPI",
      card: "Credit/Debit Card",
      netbanking: "Net Banking",
      cheque: "Cheque",
    };
    return labels[mode] || mode;
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return new Date().toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
    return new Date(dateString).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const numberToWords = (num: number): string => {
    const ones = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten",
      "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
    const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
    
    if (num === 0) return "Zero";
    
    const convert = (n: number): string => {
      if (n < 20) return ones[n];
      if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? " " + ones[n % 10] : "");
      if (n < 1000) return ones[Math.floor(n / 100)] + " Hundred" + (n % 100 ? " " + convert(n % 100) : "");
      if (n < 100000) return convert(Math.floor(n / 1000)) + " Thousand" + (n % 1000 ? " " + convert(n % 1000) : "");
      if (n < 10000000) return convert(Math.floor(n / 100000)) + " Lakh" + (n % 100000 ? " " + convert(n % 100000) : "");
      return convert(Math.floor(n / 10000000)) + " Crore" + (n % 10000000 ? " " + convert(n % 10000000) : "");
    };
    
    return convert(Math.floor(num)) + " Rupees Only";
  };

  if (isLoading) {
    return (
      <div className="p-6 max-w-3xl mx-auto">
        <Skeleton className="h-[800px] w-full" />
      </div>
    );
  }

  if (error || !receipt) {
    return (
      <div className="p-6 max-w-3xl mx-auto">
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-lg text-muted-foreground">Receipt not found</p>
            <Button className="mt-4" onClick={() => navigate("/fees")}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Fees
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between print:hidden">
        <Button variant="outline" onClick={() => navigate("/fees")} data-testid="button-back">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handlePrint} data-testid="button-print">
            <Printer className="h-4 w-4 mr-2" />
            Print
          </Button>
          <Button onClick={handlePrint} data-testid="button-download">
            <Download className="h-4 w-4 mr-2" />
            Download
          </Button>
        </div>
      </div>

      <Card className="max-w-3xl mx-auto print:shadow-none print:border-none">
        <CardContent className="p-8 print:p-4">
          <div className="space-y-6">
            <div className="text-center border-b pb-6">
              <h1 className="text-2xl font-bold text-primary">{receipt.school.name}</h1>
              <p className="text-muted-foreground">{receipt.school.address}</p>
              <p className="text-sm text-muted-foreground">
                Phone: {receipt.school.phone} | Email: {receipt.school.email}
              </p>
              <p className="text-sm text-muted-foreground">{receipt.school.website}</p>
            </div>

            <div className="flex items-center justify-center">
              <div className="inline-flex items-center gap-2 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-4 py-2 rounded-full print:bg-green-100 print:text-green-700">
                <CheckCircle className="h-5 w-5" />
                <span className="font-semibold">FEE RECEIPT</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 bg-muted/50 p-4 rounded-lg print:bg-gray-50">
              <div>
                <p className="text-sm text-muted-foreground">Receipt No.</p>
                <p className="font-mono font-bold text-lg">{receipt.transaction.receiptNo}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Date</p>
                <p className="font-medium">{formatDate(receipt.transaction.paymentDate || receipt.transaction.createdAt)}</p>
              </div>
            </div>

            <Separator />

            <div>
              <h3 className="font-semibold text-lg mb-4">Student Details</h3>
              <div className="grid grid-cols-2 gap-y-3 gap-x-8">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Name:</span>
                  <span className="font-medium">{receipt.student.firstName} {receipt.student.lastName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Admission No:</span>
                  <span className="font-mono">{receipt.student.admissionNo}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Class:</span>
                  <span className="font-medium">{receipt.student.className} - {receipt.student.sectionName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Roll No:</span>
                  <span>{receipt.student.rollNo || "-"}</span>
                </div>
                {receipt.student.fatherName && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Father's Name:</span>
                    <span>{receipt.student.fatherName}</span>
                  </div>
                )}
                {receipt.student.phone && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Contact:</span>
                    <span>{receipt.student.phone}</span>
                  </div>
                )}
              </div>
            </div>

            <Separator />

            <div>
              <h3 className="font-semibold text-lg mb-4">Payment Details</h3>
              <div className="border rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead className="bg-muted">
                    <tr>
                      <th className="text-left p-3 font-medium">Description</th>
                      <th className="text-right p-3 font-medium">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-t">
                      <td className="p-3">Fee Payment</td>
                      <td className="p-3 text-right font-mono">{formatIndianCurrency(parseFloat(receipt.transaction.amountPaid))}</td>
                    </tr>
                  </tbody>
                  <tfoot className="bg-muted font-semibold">
                    <tr className="border-t">
                      <td className="p-3">Total Amount Paid</td>
                      <td className="p-3 text-right font-mono text-lg text-green-600 dark:text-green-400 print:text-green-600">
                        {formatIndianCurrency(parseFloat(receipt.transaction.amountPaid))}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            <div className="bg-muted/50 p-4 rounded-lg print:bg-gray-50">
              <p className="text-sm text-muted-foreground mb-1">Amount in Words</p>
              <p className="font-medium italic">{numberToWords(parseFloat(receipt.transaction.amountPaid))}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Payment Mode</p>
                <p className="font-medium">{getPaymentModeLabel(receipt.transaction.paymentMode)}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Transaction ID</p>
                <p className="font-mono text-sm">{receipt.transaction.id}</p>
              </div>
            </div>

            {receipt.transaction.remarks && (
              <div>
                <p className="text-sm text-muted-foreground">Remarks</p>
                <p>{receipt.transaction.remarks}</p>
              </div>
            )}

            <Separator />

            <div className="grid grid-cols-2 gap-8 pt-8">
              <div className="text-center">
                <div className="border-t border-dashed pt-2">
                  <p className="text-sm text-muted-foreground">Parent/Guardian Signature</p>
                </div>
              </div>
              <div className="text-center">
                <div className="border-t border-dashed pt-2">
                  <p className="text-sm text-muted-foreground">Authorized Signatory</p>
                </div>
              </div>
            </div>

            <div className="text-center pt-4 text-xs text-muted-foreground print:mt-8">
              <p>This is a computer-generated receipt. No signature required for amounts less than ₹50,000.</p>
              <p className="mt-1">Generated on: {formatDate(receipt.generatedAt)}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .print\\:shadow-none,
          .print\\:shadow-none * {
            visibility: visible;
          }
          .print\\:shadow-none {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          .print\\:hidden {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}
