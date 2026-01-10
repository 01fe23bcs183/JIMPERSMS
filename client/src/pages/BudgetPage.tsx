import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { IndianRupee, Plus, TrendingUp, TrendingDown, Target, PieChart, Loader2 } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

interface Budget { id: string; category: string; allocated: number; spent: number; year: string; month?: string; }

const categories = ["Salaries", "Infrastructure", "Utilities", "Supplies", "Events", "Transport", "Maintenance", "Marketing", "Other"];

export default function BudgetPage() {
    const [isOpen, setIsOpen] = useState(false);
    const [formData, setFormData] = useState<Partial<Budget>>({ year: new Date().getFullYear().toString() });
    const { toast } = useToast();
    const queryClient = useQueryClient();

    const { data: budgets = [] } = useQuery<Budget[]>({ queryKey: ["/api/budgets"] });

    const createMutation = useMutation({
        mutationFn: (data: Partial<Budget>) => apiRequest("POST", "/api/budgets", data),
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/budgets"] }); setIsOpen(false); setFormData({ year: new Date().getFullYear().toString() }); toast({ title: "Budget Added" }); },
    });

    const totalAllocated = budgets.reduce((a, b) => a + b.allocated, 0);
    const totalSpent = budgets.reduce((a, b) => a + b.spent, 0);
    const utilizationPct = totalAllocated > 0 ? (totalSpent / totalAllocated * 100).toFixed(1) : 0;

    return (
        <div className="p-6 space-y-6">
            <div className="flex justify-between items-center">
                <div><h1 className="text-2xl font-bold flex items-center gap-2"><IndianRupee className="h-7 w-7" />Budget Tracking</h1><p className="text-muted-foreground">Monitor and manage school budgets</p></div>
                <Dialog open={isOpen} onOpenChange={setIsOpen}>
                    <DialogTrigger asChild><Button><Plus className="h-4 w-4 mr-2" />Add Budget</Button></DialogTrigger>
                    <DialogContent>
                        <DialogHeader><DialogTitle>Add Budget Entry</DialogTitle></DialogHeader>
                        <div className="space-y-4">
                            <div className="space-y-2"><Label>Category *</Label>
                                <Select value={formData.category} onValueChange={v => setFormData({ ...formData, category: v })}>
                                    <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                                    <SelectContent>{categories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                                </Select>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2"><Label>Allocated Amount *</Label><Input type="number" value={formData.allocated || ""} onChange={e => setFormData({ ...formData, allocated: Number(e.target.value) })} /></div>
                                <div className="space-y-2"><Label>Spent Amount</Label><Input type="number" value={formData.spent || ""} onChange={e => setFormData({ ...formData, spent: Number(e.target.value) })} /></div>
                            </div>
                            <div className="space-y-2"><Label>Year *</Label><Input value={formData.year || ""} onChange={e => setFormData({ ...formData, year: e.target.value })} /></div>
                            <Button onClick={() => createMutation.mutate(formData)} disabled={!formData.category || !formData.allocated || createMutation.isPending} className="w-full">
                                {createMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Add Budget"}
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card><CardContent className="p-4"><div className="flex justify-between"><div><p className="text-sm text-muted-foreground">Total Allocated</p><p className="text-2xl font-bold">₹{totalAllocated.toLocaleString()}</p></div><Target className="h-8 w-8 text-blue-500" /></div></CardContent></Card>
                <Card><CardContent className="p-4"><div className="flex justify-between"><div><p className="text-sm text-muted-foreground">Total Spent</p><p className="text-2xl font-bold">₹{totalSpent.toLocaleString()}</p></div><TrendingDown className="h-8 w-8 text-red-500" /></div></CardContent></Card>
                <Card><CardContent className="p-4"><div className="flex justify-between"><div><p className="text-sm text-muted-foreground">Remaining</p><p className="text-2xl font-bold">₹{(totalAllocated - totalSpent).toLocaleString()}</p></div><TrendingUp className="h-8 w-8 text-green-500" /></div></CardContent></Card>
                <Card><CardContent className="p-4"><div className="flex justify-between"><div><p className="text-sm text-muted-foreground">Utilization</p><p className="text-2xl font-bold">{utilizationPct}%</p></div><PieChart className="h-8 w-8 text-purple-500" /></div><Progress value={Number(utilizationPct)} className="mt-2" /></CardContent></Card>
            </div>

            <Card>
                <CardHeader><CardTitle>Budget Breakdown</CardTitle></CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader><TableRow><TableHead>Category</TableHead><TableHead>Year</TableHead><TableHead className="text-right">Allocated</TableHead><TableHead className="text-right">Spent</TableHead><TableHead className="text-right">Remaining</TableHead><TableHead>Utilization</TableHead></TableRow></TableHeader>
                        <TableBody>
                            {budgets.length === 0 ? <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No budgets found</TableCell></TableRow> : budgets.map(b => {
                                const pct = b.allocated > 0 ? (b.spent / b.allocated * 100) : 0;
                                return (
                                    <TableRow key={b.id}>
                                        <TableCell className="font-medium">{b.category}</TableCell>
                                        <TableCell><Badge variant="outline">{b.year}</Badge></TableCell>
                                        <TableCell className="text-right">₹{b.allocated.toLocaleString()}</TableCell>
                                        <TableCell className="text-right">₹{b.spent.toLocaleString()}</TableCell>
                                        <TableCell className="text-right">₹{(b.allocated - b.spent).toLocaleString()}</TableCell>
                                        <TableCell><div className="flex items-center gap-2"><Progress value={pct} className="w-20 h-2" /><span className="text-sm">{pct.toFixed(0)}%</span></div></TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
