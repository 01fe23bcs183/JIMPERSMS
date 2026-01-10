import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Mail, MessageSquare, Send, Loader2, Bell, Users, CheckCircle } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

export default function AlertsPage() {
    const [emailSubject, setEmailSubject] = useState("");
    const [emailBody, setEmailBody] = useState("");
    const [smsMessage, setSmsMessage] = useState("");
    const [targetRole, setTargetRole] = useState("all");
    const { toast } = useToast();
    const queryClient = useQueryClient();

    const sendEmailMutation = useMutation({
        mutationFn: async (data: { subject: string; body: string; targetRole: string }) => {
            return apiRequest("POST", "/api/alerts/email", data);
        },
        onSuccess: () => {
            toast({ title: "Emails Sent", description: "Alert emails have been sent successfully." });
            setEmailSubject(""); setEmailBody("");
        },
        onError: () => { toast({ title: "Error", description: "Failed to send emails.", variant: "destructive" }); },
    });

    const sendSmsMutation = useMutation({
        mutationFn: async (data: { message: string; targetRole: string }) => {
            return apiRequest("POST", "/api/alerts/sms", data);
        },
        onSuccess: () => {
            toast({ title: "SMS Sent", description: "Alert SMS have been sent successfully." });
            setSmsMessage("");
        },
        onError: () => { toast({ title: "Error", description: "Failed to send SMS.", variant: "destructive" }); },
    });

    const templates = [
        { name: "Fee Reminder", subject: "Fee Payment Reminder", body: "Dear Parent, This is a reminder that the fee payment for the current term is due. Please make the payment at your earliest convenience." },
        { name: "Attendance Alert", subject: "Low Attendance Alert", body: "Dear Parent, We would like to inform you that your ward's attendance has fallen below 75%. Please ensure regular attendance." },
        { name: "Exam Notice", subject: "Upcoming Examination Notice", body: "Dear Parent, This is to inform you that the examinations are scheduled to begin from next week. Please ensure your ward is prepared." },
        { name: "Holiday Notice", subject: "Holiday Announcement", body: "Dear Parent, The school will remain closed on account of [Holiday Name]. Regular classes will resume on [Date]." },
    ];

    return (
        <div className="p-6 space-y-6">
            <div>
                <h1 className="text-2xl font-bold flex items-center gap-2"><Bell className="h-7 w-7" />Automated Alerts System</h1>
                <p className="text-muted-foreground">Send email and SMS alerts to parents and staff</p>
            </div>

            <Tabs defaultValue="email" className="space-y-4">
                <TabsList>
                    <TabsTrigger value="email" className="flex items-center gap-2"><Mail className="h-4 w-4" />Email Alerts</TabsTrigger>
                    <TabsTrigger value="sms" className="flex items-center gap-2"><MessageSquare className="h-4 w-4" />SMS Alerts</TabsTrigger>
                </TabsList>

                <TabsContent value="email">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2">
                            <Card>
                                <CardHeader><CardTitle>Compose Email Alert</CardTitle><CardDescription>Send email notifications to selected recipients</CardDescription></CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="space-y-2">
                                        <Label>Recipients</Label>
                                        <select aria-label="Select recipients" className="w-full border rounded-md p-2" value={targetRole} onChange={(e) => setTargetRole(e.target.value)}>
                                            <option value="all">All Users</option>
                                            <option value="parent">All Parents</option>
                                            <option value="teacher">All Teachers</option>
                                            <option value="student">All Students</option>
                                        </select>
                                    </div>
                                    <div className="space-y-2"><Label>Subject</Label><Input value={emailSubject} onChange={(e) => setEmailSubject(e.target.value)} placeholder="Email subject" /></div>
                                    <div className="space-y-2"><Label>Message</Label><textarea className="w-full border rounded-md p-3 min-h-[150px]" value={emailBody} onChange={(e) => setEmailBody(e.target.value)} placeholder="Email body..." /></div>
                                    <Button onClick={() => sendEmailMutation.mutate({ subject: emailSubject, body: emailBody, targetRole })} disabled={!emailSubject || !emailBody || sendEmailMutation.isPending}>
                                        {sendEmailMutation.isPending ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Sending...</> : <><Send className="h-4 w-4 mr-2" />Send Email</>}
                                    </Button>
                                </CardContent>
                            </Card>
                        </div>
                        <div>
                            <Card>
                                <CardHeader><CardTitle>Quick Templates</CardTitle></CardHeader>
                                <CardContent className="space-y-2">
                                    {templates.map((t, i) => (
                                        <Button key={i} variant="outline" className="w-full justify-start" onClick={() => { setEmailSubject(t.subject); setEmailBody(t.body); }}>{t.name}</Button>
                                    ))}
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </TabsContent>

                <TabsContent value="sms">
                    <Card>
                        <CardHeader><CardTitle>Compose SMS Alert</CardTitle><CardDescription>Send SMS notifications (160 char limit)</CardDescription></CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label>Recipients</Label>
                                <select aria-label="Select recipients" className="w-full border rounded-md p-2" value={targetRole} onChange={(e) => setTargetRole(e.target.value)}>
                                    <option value="all">All Users</option>
                                    <option value="parent">All Parents</option>
                                    <option value="teacher">All Teachers</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <Label>Message ({smsMessage.length}/160)</Label>
                                <textarea className="w-full border rounded-md p-3 min-h-[100px]" value={smsMessage} onChange={(e) => setSmsMessage(e.target.value.slice(0, 160))} placeholder="SMS message..." maxLength={160} />
                            </div>
                            <Button onClick={() => sendSmsMutation.mutate({ message: smsMessage, targetRole })} disabled={!smsMessage || sendSmsMutation.isPending}>
                                {sendSmsMutation.isPending ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Sending...</> : <><Send className="h-4 w-4 mr-2" />Send SMS</>}
                            </Button>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
