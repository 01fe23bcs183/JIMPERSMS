import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import {
    Settings, School, CreditCard, Mail, MessageSquare, Brain,
    Eye, EyeOff, Save, TestTube, Loader2, Check, X, Upload
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

// Schema validations
const schoolSettingsSchema = z.object({
    name: z.string().min(2, "School name is required"),
    address: z.string().min(5, "Address is required"),
    city: z.string().min(2, "City is required"),
    state: z.string().min(2, "State is required"),
    pincode: z.string().regex(/^\d{6}$/, "Invalid pincode"),
    phone: z.string().min(10, "Valid phone number required"),
    email: z.string().email("Valid email required"),
    website: z.string().url().optional().or(z.literal("")),
    motto: z.string().optional(),
    affiliationNo: z.string().optional(),
});

const paymentSettingsSchema = z.object({
    razorpayKeyId: z.string().min(1, "Key ID is required"),
    razorpayKeySecret: z.string().min(1, "Key Secret is required"),
    testMode: z.boolean(),
    enableUpi: z.boolean(),
    enableCards: z.boolean(),
    enableNetbanking: z.boolean(),
});

const emailSettingsSchema = z.object({
    smtpHost: z.string().min(1, "SMTP host required"),
    smtpPort: z.coerce.number().min(1).max(65535),
    smtpUser: z.string().email("Valid email required"),
    smtpPassword: z.string().min(1, "Password required"),
    fromEmail: z.string().email("Valid email required"),
    fromName: z.string().min(1, "From name required"),
    enableEmails: z.boolean(),
});

const smsSettingsSchema = z.object({
    provider: z.enum(["twilio", "msg91", "textlocal"]),
    apiKey: z.string().min(1, "API key required"),
    apiSecret: z.string().optional(),
    senderId: z.string().min(3, "Sender ID required"),
    enableSms: z.boolean(),
});

const aiSettingsSchema = z.object({
    provider: z.enum(["openai", "gemini", "anthropic", "groq", "together"]),
    apiKey: z.string().min(1, "API key required"),
    model: z.string().min(1, "Model required"),
    enableAi: z.boolean(),
    maxTokens: z.coerce.number().min(100).max(128000),
});

type SchoolSettings = z.infer<typeof schoolSettingsSchema>;
type PaymentSettings = z.infer<typeof paymentSettingsSchema>;
type EmailSettings = z.infer<typeof emailSettingsSchema>;
type SmsSettings = z.infer<typeof smsSettingsSchema>;
type AiSettings = z.infer<typeof aiSettingsSchema>;

function PasswordInput({ value, onChange, placeholder, id }: {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    id?: string;
}) {
    const [show, setShow] = useState(false);
    return (
        <div className="relative">
            <Input
                id={id}
                type={show ? "text" : "password"}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                className="pr-10"
            />
            <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-0 top-0 h-full"
                onClick={() => setShow(!show)}
            >
                {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </Button>
        </div>
    );
}

export default function SettingsPage() {
    const [activeTab, setActiveTab] = useState("school");
    const { toast } = useToast();
    const queryClient = useQueryClient();

    // Fetch existing settings
    const { data: settings, isLoading } = useQuery({
        queryKey: ["/api/settings"],
    });

    // Save settings mutation
    const saveMutation = useMutation({
        mutationFn: async (data: { settings: Array<{ category: string; key: string; value: any }> }) => {
            return apiRequest("POST", "/api/settings/batch", data);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
            toast({
                title: "Settings Saved",
                description: "Your settings have been saved successfully.",
            });
        },
        onError: () => {
            toast({
                title: "Error",
                description: "Failed to save settings. Please try again.",
                variant: "destructive",
            });
        },
    });

    // School Settings Form
    const schoolForm = useForm<SchoolSettings>({
        resolver: zodResolver(schoolSettingsSchema),
        defaultValues: {
            name: settings?.school?.name || "",
            address: settings?.school?.address || "",
            city: settings?.school?.city || "",
            state: settings?.school?.state || "",
            pincode: settings?.school?.pincode || "",
            phone: settings?.school?.phone || "",
            email: settings?.school?.email || "",
            website: settings?.school?.website || "",
            motto: settings?.school?.motto || "",
            affiliationNo: settings?.school?.affiliationNo || "",
        },
    });

    const handleSaveSchool = (data: SchoolSettings) => {
        const settingsArray = Object.entries(data).map(([key, value]) => ({
            category: "school",
            key,
            value,
        }));
        saveMutation.mutate({ settings: settingsArray });
    };

    // Payment Settings Form
    const paymentForm = useForm<PaymentSettings>({
        resolver: zodResolver(paymentSettingsSchema),
        defaultValues: {
            razorpayKeyId: "",
            razorpayKeySecret: "",
            testMode: true,
            enableUpi: true,
            enableCards: true,
            enableNetbanking: true,
        },
    });

    const handleSavePayment = (data: PaymentSettings) => {
        const settingsArray = Object.entries(data).map(([key, value]) => ({
            category: "payment",
            key,
            value,
            isEncrypted: key.toLowerCase().includes("secret") || key.toLowerCase().includes("key"),
        }));
        saveMutation.mutate({ settings: settingsArray });
    };

    // Email Settings Form
    const emailForm = useForm<EmailSettings>({
        resolver: zodResolver(emailSettingsSchema),
        defaultValues: {
            smtpHost: "smtp.gmail.com",
            smtpPort: 587,
            smtpUser: "",
            smtpPassword: "",
            fromEmail: "",
            fromName: "",
            enableEmails: true,
        },
    });

    const handleSaveEmail = (data: EmailSettings) => {
        const settingsArray = Object.entries(data).map(([key, value]) => ({
            category: "email",
            key,
            value,
            isEncrypted: key.toLowerCase().includes("password"),
        }));
        saveMutation.mutate({ settings: settingsArray });
    };

    // SMS Settings Form
    const smsForm = useForm<SmsSettings>({
        resolver: zodResolver(smsSettingsSchema),
        defaultValues: {
            provider: "msg91",
            apiKey: "",
            apiSecret: "",
            senderId: "SCHOOL",
            enableSms: true,
        },
    });

    const handleSaveSms = (data: SmsSettings) => {
        const settingsArray = Object.entries(data).map(([key, value]) => ({
            category: "sms",
            key,
            value,
            isEncrypted: key.toLowerCase().includes("key") || key.toLowerCase().includes("secret"),
        }));
        saveMutation.mutate({ settings: settingsArray });
    };

    // AI Settings Form
    const aiForm = useForm<AiSettings>({
        resolver: zodResolver(aiSettingsSchema),
        defaultValues: {
            provider: "openai",
            apiKey: "",
            model: "gpt-4o",
            enableAi: true,
            maxTokens: 4096,
        },
    });

    const handleSaveAi = (data: AiSettings) => {
        const settingsArray = Object.entries(data).map(([key, value]) => ({
            category: "ai",
            key,
            value,
            isEncrypted: key.toLowerCase().includes("key"),
        }));
        saveMutation.mutate({ settings: settingsArray });
    };

    const aiModels: Record<string, string[]> = {
        openai: ["gpt-4o", "gpt-4o-mini", "gpt-4-turbo", "gpt-3.5-turbo"],
        gemini: ["gemini-1.5-pro", "gemini-1.5-flash", "gemini-1.0-pro"],
        anthropic: ["claude-3-5-sonnet-20241022", "claude-3-opus-20240229", "claude-3-haiku-20240307"],
        groq: ["llama-3.3-70b-versatile", "llama-3.1-8b-instant", "mixtral-8x7b-32768"],
        together: ["meta-llama/Meta-Llama-3.1-70B-Instruct-Turbo", "mistralai/Mixtral-8x7B-Instruct-v0.1"],
    };

    return (
        <div className="p-6 space-y-6">
            <div>
                <h1 className="text-2xl font-bold flex items-center gap-2">
                    <Settings className="h-7 w-7" />
                    System Settings
                </h1>
                <p className="text-muted-foreground">Configure system-wide settings and integrations</p>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
                <TabsList className="grid w-full grid-cols-5">
                    <TabsTrigger value="school" className="flex items-center gap-2">
                        <School className="h-4 w-4" />
                        <span className="hidden sm:inline">School</span>
                    </TabsTrigger>
                    <TabsTrigger value="payment" className="flex items-center gap-2">
                        <CreditCard className="h-4 w-4" />
                        <span className="hidden sm:inline">Payment</span>
                    </TabsTrigger>
                    <TabsTrigger value="email" className="flex items-center gap-2">
                        <Mail className="h-4 w-4" />
                        <span className="hidden sm:inline">Email</span>
                    </TabsTrigger>
                    <TabsTrigger value="sms" className="flex items-center gap-2">
                        <MessageSquare className="h-4 w-4" />
                        <span className="hidden sm:inline">SMS</span>
                    </TabsTrigger>
                    <TabsTrigger value="ai" className="flex items-center gap-2">
                        <Brain className="h-4 w-4" />
                        <span className="hidden sm:inline">AI</span>
                    </TabsTrigger>
                </TabsList>

                {/* School Settings Tab */}
                <TabsContent value="school">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <School className="h-5 w-5" />
                                School Profile
                            </CardTitle>
                            <CardDescription>Configure your school's basic information and branding</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={schoolForm.handleSubmit(handleSaveSchool)} className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="schoolName">School Name *</Label>
                                        <Input
                                            id="schoolName"
                                            placeholder="ABC Public School"
                                            {...schoolForm.register("name")}
                                        />
                                        {schoolForm.formState.errors.name && (
                                            <p className="text-sm text-destructive">{schoolForm.formState.errors.name.message}</p>
                                        )}
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="affiliationNo">Affiliation Number</Label>
                                        <Input
                                            id="affiliationNo"
                                            placeholder="CBSE/State Board No."
                                            {...schoolForm.register("affiliationNo")}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="address">Address *</Label>
                                    <Textarea
                                        id="address"
                                        placeholder="Full school address"
                                        {...schoolForm.register("address")}
                                    />
                                    {schoolForm.formState.errors.address && (
                                        <p className="text-sm text-destructive">{schoolForm.formState.errors.address.message}</p>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="city">City *</Label>
                                        <Input id="city" placeholder="Mumbai" {...schoolForm.register("city")} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="state">State *</Label>
                                        <Input id="state" placeholder="Maharashtra" {...schoolForm.register("state")} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="pincode">Pincode *</Label>
                                        <Input id="pincode" placeholder="400001" {...schoolForm.register("pincode")} />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="phone">Phone *</Label>
                                        <Input id="phone" placeholder="+91 98765 43210" {...schoolForm.register("phone")} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="email">Email *</Label>
                                        <Input id="email" type="email" placeholder="info@school.edu.in" {...schoolForm.register("email")} />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="website">Website</Label>
                                        <Input id="website" placeholder="https://school.edu.in" {...schoolForm.register("website")} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="motto">School Motto</Label>
                                        <Input id="motto" placeholder="Knowledge is Power" {...schoolForm.register("motto")} />
                                    </div>
                                </div>

                                <Separator />

                                <div className="flex justify-end gap-3">
                                    <Button type="submit" disabled={saveMutation.isPending}>
                                        {saveMutation.isPending ? (
                                            <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Saving...</>
                                        ) : (
                                            <><Save className="h-4 w-4 mr-2" /> Save Settings</>
                                        )}
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Payment Settings Tab */}
                <TabsContent value="payment">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <CreditCard className="h-5 w-5" />
                                Payment Gateway Configuration
                                <Badge variant="secondary">Razorpay</Badge>
                            </CardTitle>
                            <CardDescription>Configure Razorpay for online fee payments</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={paymentForm.handleSubmit(handleSavePayment)} className="space-y-6">
                                <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                                    <div>
                                        <Label className="text-base">Test Mode</Label>
                                        <p className="text-sm text-muted-foreground">Use test credentials for development</p>
                                    </div>
                                    <Switch
                                        checked={paymentForm.watch("testMode")}
                                        onCheckedChange={(checked) => paymentForm.setValue("testMode", checked)}
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="razorpayKeyId">Razorpay Key ID *</Label>
                                        <Input
                                            id="razorpayKeyId"
                                            placeholder="rzp_test_xxxxxxxxxx"
                                            {...paymentForm.register("razorpayKeyId")}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="razorpayKeySecret">Razorpay Key Secret *</Label>
                                        <PasswordInput
                                            id="razorpayKeySecret"
                                            value={paymentForm.watch("razorpayKeySecret")}
                                            onChange={(val) => paymentForm.setValue("razorpayKeySecret", val)}
                                            placeholder="Enter key secret"
                                        />
                                    </div>
                                </div>

                                <Separator />

                                <div className="space-y-4">
                                    <h4 className="font-medium">Enabled Payment Methods</h4>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div className="flex items-center justify-between p-3 border rounded-lg">
                                            <Label>UPI Payments</Label>
                                            <Switch
                                                checked={paymentForm.watch("enableUpi")}
                                                onCheckedChange={(checked) => paymentForm.setValue("enableUpi", checked)}
                                            />
                                        </div>
                                        <div className="flex items-center justify-between p-3 border rounded-lg">
                                            <Label>Cards (Debit/Credit)</Label>
                                            <Switch
                                                checked={paymentForm.watch("enableCards")}
                                                onCheckedChange={(checked) => paymentForm.setValue("enableCards", checked)}
                                            />
                                        </div>
                                        <div className="flex items-center justify-between p-3 border rounded-lg">
                                            <Label>Net Banking</Label>
                                            <Switch
                                                checked={paymentForm.watch("enableNetbanking")}
                                                onCheckedChange={(checked) => paymentForm.setValue("enableNetbanking", checked)}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <Separator />

                                <div className="flex justify-between">
                                    <Button type="button" variant="outline">
                                        <TestTube className="h-4 w-4 mr-2" /> Test Connection
                                    </Button>
                                    <Button type="submit" disabled={saveMutation.isPending}>
                                        {saveMutation.isPending ? (
                                            <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Saving...</>
                                        ) : (
                                            <><Save className="h-4 w-4 mr-2" /> Save Settings</>
                                        )}
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Email Settings Tab */}
                <TabsContent value="email">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Mail className="h-5 w-5" />
                                Email (SMTP) Configuration
                            </CardTitle>
                            <CardDescription>Configure SMTP server for automated email notifications</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={emailForm.handleSubmit(handleSaveEmail)} className="space-y-6">
                                <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                                    <div>
                                        <Label className="text-base">Enable Email Notifications</Label>
                                        <p className="text-sm text-muted-foreground">Send automated emails for fees, attendance, etc.</p>
                                    </div>
                                    <Switch
                                        checked={emailForm.watch("enableEmails")}
                                        onCheckedChange={(checked) => emailForm.setValue("enableEmails", checked)}
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="smtpHost">SMTP Host *</Label>
                                        <Input
                                            id="smtpHost"
                                            placeholder="smtp.gmail.com"
                                            {...emailForm.register("smtpHost")}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="smtpPort">SMTP Port *</Label>
                                        <Input
                                            id="smtpPort"
                                            type="number"
                                            placeholder="587"
                                            {...emailForm.register("smtpPort")}
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="smtpUser">SMTP Username *</Label>
                                        <Input
                                            id="smtpUser"
                                            type="email"
                                            placeholder="your-email@gmail.com"
                                            {...emailForm.register("smtpUser")}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="smtpPassword">SMTP Password *</Label>
                                        <PasswordInput
                                            id="smtpPassword"
                                            value={emailForm.watch("smtpPassword")}
                                            onChange={(val) => emailForm.setValue("smtpPassword", val)}
                                            placeholder="App password"
                                        />
                                    </div>
                                </div>

                                <Separator />

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="fromEmail">From Email *</Label>
                                        <Input
                                            id="fromEmail"
                                            type="email"
                                            placeholder="noreply@school.edu.in"
                                            {...emailForm.register("fromEmail")}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="fromName">From Name *</Label>
                                        <Input
                                            id="fromName"
                                            placeholder="ABC Public School"
                                            {...emailForm.register("fromName")}
                                        />
                                    </div>
                                </div>

                                <Separator />

                                <div className="flex justify-between">
                                    <Button type="button" variant="outline">
                                        <TestTube className="h-4 w-4 mr-2" /> Send Test Email
                                    </Button>
                                    <Button type="submit" disabled={saveMutation.isPending}>
                                        {saveMutation.isPending ? (
                                            <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Saving...</>
                                        ) : (
                                            <><Save className="h-4 w-4 mr-2" /> Save Settings</>
                                        )}
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* SMS Settings Tab */}
                <TabsContent value="sms">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <MessageSquare className="h-5 w-5" />
                                SMS Gateway Configuration
                            </CardTitle>
                            <CardDescription>Configure SMS provider for automated notifications</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={smsForm.handleSubmit(handleSaveSms)} className="space-y-6">
                                <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                                    <div>
                                        <Label className="text-base">Enable SMS Notifications</Label>
                                        <p className="text-sm text-muted-foreground">Send automated SMS for fees, attendance, etc.</p>
                                    </div>
                                    <Switch
                                        checked={smsForm.watch("enableSms")}
                                        onCheckedChange={(checked) => smsForm.setValue("enableSms", checked)}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="smsProvider">SMS Provider *</Label>
                                    <Select
                                        value={smsForm.watch("provider")}
                                        onValueChange={(val: any) => smsForm.setValue("provider", val)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select provider" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="msg91">MSG91 (India)</SelectItem>
                                            <SelectItem value="twilio">Twilio (International)</SelectItem>
                                            <SelectItem value="textlocal">TextLocal</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="smsApiKey">API Key *</Label>
                                        <PasswordInput
                                            id="smsApiKey"
                                            value={smsForm.watch("apiKey")}
                                            onChange={(val) => smsForm.setValue("apiKey", val)}
                                            placeholder="Enter API key"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="smsApiSecret">API Secret</Label>
                                        <PasswordInput
                                            id="smsApiSecret"
                                            value={smsForm.watch("apiSecret") || ""}
                                            onChange={(val) => smsForm.setValue("apiSecret", val)}
                                            placeholder="Enter API secret (if required)"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="senderId">Sender ID *</Label>
                                    <Input
                                        id="senderId"
                                        placeholder="SCHOOL (max 6 characters)"
                                        maxLength={6}
                                        {...smsForm.register("senderId")}
                                    />
                                    <p className="text-xs text-muted-foreground">
                                        6-character alphanumeric ID that appears as the sender
                                    </p>
                                </div>

                                <Separator />

                                <div className="flex justify-between">
                                    <Button type="button" variant="outline">
                                        <TestTube className="h-4 w-4 mr-2" /> Send Test SMS
                                    </Button>
                                    <Button type="submit" disabled={saveMutation.isPending}>
                                        {saveMutation.isPending ? (
                                            <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Saving...</>
                                        ) : (
                                            <><Save className="h-4 w-4 mr-2" /> Save Settings</>
                                        )}
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* AI Settings Tab */}
                <TabsContent value="ai">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Brain className="h-5 w-5" />
                                AI Providers Configuration
                            </CardTitle>
                            <CardDescription>Configure AI providers for intelligent features</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={aiForm.handleSubmit(handleSaveAi)} className="space-y-6">
                                <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                                    <div>
                                        <Label className="text-base">Enable AI Features</Label>
                                        <p className="text-sm text-muted-foreground">Lesson planning, auto-grading, exam generation</p>
                                    </div>
                                    <Switch
                                        checked={aiForm.watch("enableAi")}
                                        onCheckedChange={(checked) => aiForm.setValue("enableAi", checked)}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="aiProvider">AI Provider *</Label>
                                    <Select
                                        value={aiForm.watch("provider")}
                                        onValueChange={(val: any) => {
                                            aiForm.setValue("provider", val);
                                            // Reset model when provider changes
                                            const models = aiModels[val];
                                            if (models && models.length > 0) {
                                                aiForm.setValue("model", models[0]);
                                            }
                                        }}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select provider" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="openai">OpenAI (GPT-4)</SelectItem>
                                            <SelectItem value="gemini">Google Gemini</SelectItem>
                                            <SelectItem value="anthropic">Anthropic (Claude)</SelectItem>
                                            <SelectItem value="groq">Groq (Fast Inference)</SelectItem>
                                            <SelectItem value="together">Together AI</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="aiApiKey">API Key *</Label>
                                        <PasswordInput
                                            id="aiApiKey"
                                            value={aiForm.watch("apiKey")}
                                            onChange={(val) => aiForm.setValue("apiKey", val)}
                                            placeholder="Enter API key"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="aiModel">Model *</Label>
                                        <Select
                                            value={aiForm.watch("model")}
                                            onValueChange={(val) => aiForm.setValue("model", val)}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select model" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {(aiModels[aiForm.watch("provider")] || []).map((model) => (
                                                    <SelectItem key={model} value={model}>
                                                        {model}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="maxTokens">Max Tokens</Label>
                                    <Input
                                        id="maxTokens"
                                        type="number"
                                        {...aiForm.register("maxTokens")}
                                    />
                                    <p className="text-xs text-muted-foreground">
                                        Maximum tokens per API call (affects cost and response length)
                                    </p>
                                </div>

                                <Separator />

                                <div className="flex justify-end">
                                    <Button type="submit" disabled={saveMutation.isPending}>
                                        {saveMutation.isPending ? (
                                            <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Saving...</>
                                        ) : (
                                            <><Save className="h-4 w-4 mr-2" /> Save Settings</>
                                        )}
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
