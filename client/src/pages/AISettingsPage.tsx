import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import {
  Bot,
  Settings,
  Plus,
  Eye,
  EyeOff,
  Check,
  AlertCircle,
  Sparkles,
  Brain,
  Zap,
  MessageSquare,
} from "lucide-react";
import { SiOpenai, SiGooglecloud } from "react-icons/si";

interface AIProvider {
  id: string;
  name: string;
  provider: string;
  model: string;
  isActive: boolean;
  isDefault: boolean;
  icon: React.ReactNode;
  description: string;
}

const providerOptions = [
  { value: "openai", label: "OpenAI", icon: <SiOpenai className="h-5 w-5" />, models: ["gpt-5", "gpt-4o", "gpt-4o-mini"] },
  { value: "anthropic", label: "Anthropic Claude", icon: <Brain className="h-5 w-5" />, models: ["claude-opus-4-5", "claude-sonnet-4-5", "claude-haiku-4-5"] },
  { value: "gemini", label: "Google Gemini", icon: <SiGooglecloud className="h-5 w-5" />, models: ["gemini-3-pro-preview", "gemini-2.5-flash", "gemini-2.5-pro"] },
  { value: "groq", label: "Groq", icon: <Zap className="h-5 w-5" />, models: ["llama-3.3-70b", "mixtral-8x7b"] },
  { value: "together", label: "Together AI", icon: <Sparkles className="h-5 w-5" />, models: ["llama-3.1-405b", "qwen-2.5-72b"] },
  { value: "custom", label: "Custom API", icon: <Settings className="h-5 w-5" />, models: [] },
];

const aiFeatures = [
  { id: "chatbot", name: "AI Academic Chatbot", description: "24/7 virtual assistant for queries", icon: MessageSquare, enabled: true },
  { id: "homework", name: "Intelligent Homework", description: "Auto-grade and plagiarism detection", icon: Brain, enabled: true },
  { id: "attendance", name: "Attendance Insights", description: "Predict at-risk students", icon: AlertCircle, enabled: true },
  { id: "learning", name: "Learning Recommendations", description: "Personalized study plans", icon: Sparkles, enabled: false },
  { id: "reports", name: "Report Card Analysis", description: "Auto-generate comments", icon: Bot, enabled: true },
  { id: "fees", name: "Fee Management AI", description: "Predict defaulters", icon: AlertCircle, enabled: false },
  { id: "communication", name: "Smart Communication", description: "Auto-translate messages", icon: MessageSquare, enabled: true },
  { id: "exams", name: "Exam Question Generator", description: "Generate questions from syllabus", icon: Brain, enabled: false },
  { id: "library", name: "Library Recommendations", description: "Personalized book suggestions", icon: Sparkles, enabled: true },
  { id: "career", name: "Career Counseling", description: "Career guidance AI", icon: Bot, enabled: false },
  { id: "documents", name: "Document Processing", description: "OCR and auto-extract data", icon: Settings, enabled: false },
  { id: "wellness", name: "Wellness Monitoring", description: "Detect distress signals", icon: AlertCircle, enabled: false },
];

export default function AISettingsPage() {
  const { toast } = useToast();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState("openai");
  const [features, setFeatures] = useState(aiFeatures);

  const demoProviders: AIProvider[] = [
    { id: "1", name: "OpenAI GPT-5", provider: "openai", model: "gpt-5", isActive: true, isDefault: true, icon: <SiOpenai className="h-5 w-5" />, description: "Primary AI provider for all features" },
    { id: "2", name: "Claude Sonnet", provider: "anthropic", model: "claude-sonnet-4-5", isActive: true, isDefault: false, icon: <Brain className="h-5 w-5" />, description: "Backup provider for complex reasoning" },
  ];

  const toggleFeature = (featureId: string) => {
    setFeatures(features.map(f => 
      f.id === featureId ? { ...f, enabled: !f.enabled } : f
    ));
    toast({
      title: "Feature Updated",
      description: "AI feature settings have been saved.",
    });
  };

  const currentProviderConfig = providerOptions.find(p => p.value === selectedProvider);

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Bot className="h-7 w-7" />
            AI Settings
          </h1>
          <p className="text-muted-foreground">Configure AI providers and features for your school</p>
        </div>
      </div>

      <Tabs defaultValue="providers" className="space-y-6">
        <TabsList>
          <TabsTrigger value="providers">AI Providers</TabsTrigger>
          <TabsTrigger value="features">AI Features</TabsTrigger>
          <TabsTrigger value="usage">Usage & Billing</TabsTrigger>
        </TabsList>

        <TabsContent value="providers" className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Configured Providers</CardTitle>
                <CardDescription>Add and manage AI provider API keys</CardDescription>
              </div>
              <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger asChild>
                  <Button data-testid="button-add-provider">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Provider
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add AI Provider</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Provider</label>
                      <Select value={selectedProvider} onValueChange={setSelectedProvider}>
                        <SelectTrigger data-testid="select-provider">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {providerOptions.map((provider) => (
                            <SelectItem key={provider.value} value={provider.value}>
                              <div className="flex items-center gap-2">
                                {provider.icon}
                                {provider.label}
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Model</label>
                      <Select defaultValue={currentProviderConfig?.models[0]}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select model" />
                        </SelectTrigger>
                        <SelectContent>
                          {currentProviderConfig?.models.map((model) => (
                            <SelectItem key={model} value={model}>{model}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">API Key</label>
                      <div className="relative">
                        <Input
                          type={showApiKey ? "text" : "password"}
                          placeholder="sk-..."
                          data-testid="input-api-key"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="absolute right-0 top-0 h-full"
                          onClick={() => setShowApiKey(!showApiKey)}
                        >
                          {showApiKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Your API key is encrypted and stored securely
                      </p>
                    </div>

                    {selectedProvider === "custom" && (
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Base URL</label>
                        <Input placeholder="https://api.example.com/v1" data-testid="input-base-url" />
                      </div>
                    )}
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>Cancel</Button>
                    <Button data-testid="button-save-provider">Save Provider</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {demoProviders.map((provider) => (
                  <div
                    key={provider.id}
                    className="flex items-center justify-between p-4 rounded-lg border"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        {provider.icon}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium">{provider.name}</p>
                          {provider.isDefault && (
                            <Badge className="bg-primary/10 text-primary">Default</Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">{provider.description}</p>
                        <p className="text-xs text-muted-foreground mt-1">Model: {provider.model}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <div className={`h-2 w-2 rounded-full ${provider.isActive ? 'bg-green-500' : 'bg-gray-400'}`} />
                        <span className="text-sm">{provider.isActive ? 'Active' : 'Inactive'}</span>
                      </div>
                      <Switch checked={provider.isActive} />
                    </div>
                  </div>
                ))}

                {demoProviders.length === 0 && (
                  <div className="text-center py-12">
                    <Bot className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium">No AI Providers Configured</h3>
                    <p className="text-muted-foreground mb-4">Add an AI provider to enable intelligent features</p>
                    <Button onClick={() => setIsAddDialogOpen(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Add Provider
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="features" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>AI Features</CardTitle>
              <CardDescription>Enable or disable specific AI capabilities for your school</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                {features.map((feature) => (
                  <div
                    key={feature.id}
                    className="flex items-center justify-between p-4 rounded-lg border"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${feature.enabled ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>
                        <feature.icon className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="font-medium">{feature.name}</p>
                        <p className="text-sm text-muted-foreground">{feature.description}</p>
                      </div>
                    </div>
                    <Switch
                      checked={feature.enabled}
                      onCheckedChange={() => toggleFeature(feature.id)}
                      data-testid={`switch-feature-${feature.id}`}
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="usage" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-3">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/30">
                    <MessageSquare className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total Requests</p>
                    <p className="text-2xl font-bold">12,456</p>
                    <p className="text-xs text-muted-foreground">This month</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-100 dark:bg-green-900/30">
                    <Check className="h-6 w-6 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Success Rate</p>
                    <p className="text-2xl font-bold">99.2%</p>
                    <p className="text-xs text-muted-foreground">Last 30 days</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-orange-100 dark:bg-orange-900/30">
                    <Zap className="h-6 w-6 text-orange-600 dark:text-orange-400" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Tokens Used</p>
                    <p className="text-2xl font-bold">2.5M</p>
                    <p className="text-xs text-muted-foreground">This month</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Usage by Feature</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { name: "AI Chatbot", usage: 5234, percentage: 42 },
                  { name: "Homework Grading", usage: 3456, percentage: 28 },
                  { name: "Report Generation", usage: 2100, percentage: 17 },
                  { name: "Career Counseling", usage: 890, percentage: 7 },
                  { name: "Other Features", usage: 776, percentage: 6 },
                ].map((item) => (
                  <div key={item.name} className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span>{item.name}</span>
                      <span className="text-muted-foreground">{item.usage.toLocaleString()} requests</span>
                    </div>
                    <div className="h-2 rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full"
                        style={{ width: `${item.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
