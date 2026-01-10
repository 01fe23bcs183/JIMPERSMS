import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { GraduationCap, Plus, Search, Edit, Trash2, Mail, Phone, Calendar, Loader2 } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

interface Alumni { id: string; name: string; email: string; phone?: string; graduationYear: string; course?: string; currentCompany?: string; designation?: string; linkedIn?: string; }

export default function AlumniPage() {
    const [search, setSearch] = useState("");
    const [isOpen, setIsOpen] = useState(false);
    const [formData, setFormData] = useState<Partial<Alumni>>({});
    const { toast } = useToast();
    const queryClient = useQueryClient();

    const { data: alumni = [], isLoading } = useQuery<Alumni[]>({ queryKey: ["/api/alumni"] });

    const createMutation = useMutation({
        mutationFn: (data: Partial<Alumni>) => apiRequest("POST", "/api/alumni", data),
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/alumni"] }); setIsOpen(false); setFormData({}); toast({ title: "Alumni Added" }); },
    });

    const deleteMutation = useMutation({
        mutationFn: (id: string) => apiRequest("DELETE", `/api/alumni/${id}`),
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/alumni"] }); toast({ title: "Alumni Deleted" }); },
    });

    const filtered = alumni.filter(a => a.name.toLowerCase().includes(search.toLowerCase()) || a.email.toLowerCase().includes(search.toLowerCase()) || a.graduationYear.includes(search));

    return (
        <div className="p-6 space-y-6">
            <div className="flex justify-between items-center">
                <div><h1 className="text-2xl font-bold flex items-center gap-2"><GraduationCap className="h-7 w-7" />Alumni Management</h1><p className="text-muted-foreground">Manage school alumni records</p></div>
                <Dialog open={isOpen} onOpenChange={setIsOpen}>
                    <DialogTrigger asChild><Button><Plus className="h-4 w-4 mr-2" />Add Alumni</Button></DialogTrigger>
                    <DialogContent>
                        <DialogHeader><DialogTitle>Add Alumni</DialogTitle></DialogHeader>
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2"><Label>Name *</Label><Input value={formData.name || ""} onChange={e => setFormData({ ...formData, name: e.target.value })} /></div>
                                <div className="space-y-2"><Label>Email *</Label><Input type="email" value={formData.email || ""} onChange={e => setFormData({ ...formData, email: e.target.value })} /></div>
                                <div className="space-y-2"><Label>Phone</Label><Input value={formData.phone || ""} onChange={e => setFormData({ ...formData, phone: e.target.value })} /></div>
                                <div className="space-y-2"><Label>Graduation Year *</Label><Input value={formData.graduationYear || ""} onChange={e => setFormData({ ...formData, graduationYear: e.target.value })} placeholder="2020" /></div>
                                <div className="space-y-2"><Label>Course</Label><Input value={formData.course || ""} onChange={e => setFormData({ ...formData, course: e.target.value })} /></div>
                                <div className="space-y-2"><Label>Current Company</Label><Input value={formData.currentCompany || ""} onChange={e => setFormData({ ...formData, currentCompany: e.target.value })} /></div>
                                <div className="space-y-2"><Label>Designation</Label><Input value={formData.designation || ""} onChange={e => setFormData({ ...formData, designation: e.target.value })} /></div>
                                <div className="space-y-2"><Label>LinkedIn</Label><Input value={formData.linkedIn || ""} onChange={e => setFormData({ ...formData, linkedIn: e.target.value })} /></div>
                            </div>
                            <Button onClick={() => createMutation.mutate(formData)} disabled={!formData.name || !formData.email || !formData.graduationYear || createMutation.isPending} className="w-full">
                                {createMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Add Alumni"}
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>

            <Card>
                <CardHeader><div className="flex justify-between"><CardTitle>Alumni Directory ({filtered.length})</CardTitle><div className="relative w-64"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><Input placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" /></div></div></CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Email</TableHead><TableHead>Year</TableHead><TableHead>Company</TableHead><TableHead>Designation</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
                        <TableBody>
                            {filtered.length === 0 ? <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No alumni found</TableCell></TableRow> : filtered.map(a => (
                                <TableRow key={a.id}>
                                    <TableCell className="font-medium">{a.name}</TableCell>
                                    <TableCell>{a.email}</TableCell>
                                    <TableCell><Badge variant="outline">{a.graduationYear}</Badge></TableCell>
                                    <TableCell>{a.currentCompany || "-"}</TableCell>
                                    <TableCell>{a.designation || "-"}</TableCell>
                                    <TableCell className="text-right"><Button variant="ghost" size="icon" onClick={() => deleteMutation.mutate(a.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
