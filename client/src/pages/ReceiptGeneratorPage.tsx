import { useState, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Receipt, Search, Download, Printer, Eye, IndianRupee, Calendar, User, CheckCircle } from "lucide-react";

interface Transaction { id: string; studentId: string; studentName: string; amount: number; feeType: string; paymentMode: string; transactionId?: string; date: string; status: string; }

function ReceiptPreview({ transaction, schoolName = "ABC PUBLIC SCHOOL", schoolAddress = "123 School Road, Mumbai" }: { transaction: Transaction; schoolName?: string; schoolAddress?: string }) {
    const date = new Date(transaction.date);
    return (
        <div className="bg-white p-8 border rounded-lg max-w-2xl mx-auto print:shadow-none">
            <div className="text-center border-b pb-4 mb-4">
                <h2 className="text-2xl font-bold">{schoolName}</h2>
                <p className="text-muted-foreground text-sm">{schoolAddress}</p>
                <p className="text-sm mt-1">Phone: +91 98765 43210 | Email: info@school.edu</p>
            </div>
            <div className="text-center mb-6"><h3 className="text-lg font-bold bg-primary/10 py-2 rounded">FEE RECEIPT</h3></div>
            <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
                <div><span className="text-muted-foreground">Receipt No:</span><p className="font-bold">{transaction.id}</p></div>
                <div className="text-right"><span className="text-muted-foreground">Date:</span><p className="font-bold">{date.toLocaleDateString("en-IN")}</p></div>
                <div><span className="text-muted-foreground">Student Name:</span><p className="font-medium">{transaction.studentName}</p></div>
                <div className="text-right"><span className="text-muted-foreground">Transaction ID:</span><p className="font-medium">{transaction.transactionId || "N/A"}</p></div>
            </div>
            <Table className="mb-6">
                <TableHeader><TableRow className="bg-muted/50"><TableHead>Description</TableHead><TableHead>Payment Mode</TableHead><TableHead className="text-right">Amount</TableHead></TableRow></TableHeader>
                <TableBody>
                    <TableRow><TableCell>{transaction.feeType} Fee</TableCell><TableCell className="capitalize">{transaction.paymentMode}</TableCell><TableCell className="text-right font-bold">₹{transaction.amount.toLocaleString()}</TableCell></TableRow>
                    <TableRow className="bg-muted/30"><TableCell colSpan={2} className="font-bold">Total Amount</TableCell><TableCell className="text-right font-bold text-lg">₹{transaction.amount.toLocaleString()}</TableCell></TableRow>
                </TableBody>
            </Table>
            <div className="flex items-center justify-center gap-2 text-green-600 mb-6"><CheckCircle className="h-5 w-5" /><span className="font-medium">Payment Received Successfully</span></div>
            <div className="grid grid-cols-2 gap-16 pt-8 text-center text-sm">
                <div><div className="border-t border-black pt-2 mt-8">Accountant</div></div>
                <div><div className="border-t border-black pt-2 mt-8">Principal</div></div>
            </div>
            <p className="text-center text-xs text-muted-foreground mt-6">This is a computer-generated receipt and does not require a signature.</p>
        </div>
    );
}

export default function ReceiptGeneratorPage() {
    const [search, setSearch] = useState("");
    const [dateFilter, setDateFilter] = useState("");
    const [selectedReceipt, setSelectedReceipt] = useState<Transaction | null>(null);

    const { data: transactions = [] } = useQuery<Transaction[]>({ queryKey: ["/api/transactions"] });

    const filtered = transactions.filter(t => {
        const matchSearch = t.studentName?.toLowerCase().includes(search.toLowerCase()) || t.transactionId?.includes(search) || t.id.includes(search);
        const matchDate = !dateFilter || t.date.startsWith(dateFilter);
        return matchSearch && matchDate && t.status === "completed";
    });

    return (
        <div className="p-6 space-y-6">
            <div><h1 className="text-2xl font-bold flex items-center gap-2"><Receipt className="h-7 w-7" />Receipt Generator</h1><p className="text-muted-foreground">Generate and print fee receipts</p></div>

            <Card>
                <CardContent className="pt-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="space-y-2 md:col-span-2">
                            <Label>Search</Label>
                            <div className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><Input placeholder="Search by name, receipt no, transaction ID..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" /></div>
                        </div>
                        <div className="space-y-2"><Label>Date Filter</Label><Input type="date" value={dateFilter} onChange={e => setDateFilter(e.target.value)} /></div>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader><CardTitle>Completed Transactions ({filtered.length})</CardTitle><CardDescription>Select a transaction to generate receipt</CardDescription></CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader><TableRow><TableHead>Receipt #</TableHead><TableHead>Student</TableHead><TableHead>Fee Type</TableHead><TableHead>Date</TableHead><TableHead className="text-right">Amount</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
                        <TableBody>
                            {filtered.length === 0 ? <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No receipts found</TableCell></TableRow> : filtered.map(t => (
                                <TableRow key={t.id}>
                                    <TableCell className="font-medium">{t.id}</TableCell>
                                    <TableCell>{t.studentName}</TableCell>
                                    <TableCell><Badge variant="outline">{t.feeType}</Badge></TableCell>
                                    <TableCell>{new Date(t.date).toLocaleDateString("en-IN")}</TableCell>
                                    <TableCell className="text-right font-medium">₹{t.amount.toLocaleString()}</TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="sm" onClick={() => setSelectedReceipt(t)}><Eye className="h-4 w-4 mr-1" />View</Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <Dialog open={!!selectedReceipt} onOpenChange={() => setSelectedReceipt(null)}>
                <DialogContent className="max-w-3xl max-h-[90vh] overflow-auto">
                    <DialogHeader><DialogTitle className="flex items-center gap-2"><Receipt className="h-5 w-5" />Fee Receipt</DialogTitle></DialogHeader>
                    {selectedReceipt && <ReceiptPreview transaction={selectedReceipt} />}
                    <div className="flex justify-end gap-3 mt-4">
                        <Button variant="outline" onClick={() => setSelectedReceipt(null)}>Close</Button>
                        <Button onClick={() => window.print()}><Printer className="h-4 w-4 mr-2" />Print</Button>
                        <Button><Download className="h-4 w-4 mr-2" />Download PDF</Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
