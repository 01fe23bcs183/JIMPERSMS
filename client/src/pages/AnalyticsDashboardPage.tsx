import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    LineChart,
    Line,
    BarChart,
    Bar,
    PieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from "recharts";
import { TrendingUp, Users, BookOpen, IndianRupee, BarChart3 } from "lucide-react";

const COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899'];

export default function AnalyticsDashboardPage() {
    const [selectedClass, setSelectedClass] = useState("all");
    const [timeRange, setTimeRange] = useState("month");

    const { data: analyticsData, isLoading } = useQuery({
        queryKey: ["/api/analytics/dashboard", selectedClass, timeRange],
        queryFn: async () => {
            const params = new URLSearchParams();
            if (selectedClass !== "all") params.append("classId", selectedClass);
            params.append("range", timeRange);
            const res = await fetch(`/api/analytics/dashboard?${params.toString()}`, { credentials: 'include' });
            if (!res.ok) throw new Error('Failed to fetch');
            return res.json();
        },
    });

    const mockData = {
        overview: {
            totalStudents: 2456,
            averageAttendance: 87.5,
            totalRevenue: 12456789,
            activeTeachers: 85,
        },
        attendanceTrend: [
            { month: 'Jan', percentage: 85 },
            { month: 'Feb', percentage: 88 },
            { month: 'Mar', percentage: 86 },
            { month: 'Apr', percentage: 89 },
            { month: 'May', percentage: 87 },
            { month: 'Jun', percentage: 90 },
        ],
        performanceByClass: [
            { class: 'Class 10', average: 78 },
            { class: 'Class 9', average: 75 },
            { class: 'Class 8', average: 73 },
            { class: 'Class 7', average: 76 },
            { class: 'Class 6', average: 74 },
        ],
        feeCollection: [
            { name: 'Collected', value: 8500000 },
            { name: 'Pending', value: 2500000 },
            { name: 'Overdue', value: 1456789 },
        ],
        enrollmentTrend: [
            { month: 'Jan', students: 2300 },
            { month: 'Feb', students: 2350 },
            { month: 'Mar', students: 2380 },
            { month: 'Apr', students: 2420 },
            { month: 'May', students: 2450 },
            { month: 'Jun', students: 2456 },
        ],
    };

    const data = analyticsData || mockData;

    const formatCurrency = (value: number) => {
        if (value >= 10000000) return `₹${(value / 10000000).toFixed(1)}Cr`;
        if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`;
        return `₹${value.toLocaleString('en-IN')}`;
    };

    return (
        <div className="p-6 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold flex items-center gap-2">
                        <BarChart3 className="h-7 w-7" />
                        Analytics Dashboard
                    </h1>
                    <p className="text-muted-foreground">Comprehensive school performance analytics</p>
                </div>
                <div className="flex gap-2">
                    <Select value={timeRange} onValueChange={setTimeRange}>
                        <SelectTrigger className="w-32">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="week">This Week</SelectItem>
                            <SelectItem value="month">This Month</SelectItem>
                            <SelectItem value="quarter">This Quarter</SelectItem>
                            <SelectItem value="year">This Year</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">Total Students</p>
                                <p className="text-2xl font-bold">{data.overview.totalStudents}</p>
                                <p className="text-xs text-green-600 flex items-center gap-1 mt-1">
                                    <TrendingUp className="h-3 w-3" />
                                    +5.2% from last month
                                </p>
                            </div>
                            <div className="h-12 w-12 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                                <Users className="h-6 w-6 text-blue-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">Avg Attendance</p>
                                <p className="text-2xl font-bold">{data.overview.averageAttendance}%</p>
                                <p className="text-xs text-green-600 flex items-center gap-1 mt-1">
                                    <TrendingUp className="h-3 w-3" />
                                    +2.1% from last month
                                </p>
                            </div>
                            <div className="h-12 w-12 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                                <BookOpen className="h-6 w-6 text-green-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">Total Revenue</p>
                                <p className="text-2xl font-bold font-mono">{formatCurrency(data.overview.totalRevenue)}</p>
                                <p className="text-xs text-green-600 flex items-center gap-1 mt-1">
                                    <TrendingUp className="h-3 w-3" />
                                    +8.7% from last month
                                </p>
                            </div>
                            <div className="h-12 w-12 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                                <IndianRupee className="h-6 w-6 text-purple-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">Active Teachers</p>
                                <p className="text-2xl font-bold">{data.overview.activeTeachers}</p>
                                <p className="text-xs text-muted-foreground mt-1">Teaching staff</p>
                            </div>
                            <div className="h-12 w-12 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center">
                                <Users className="h-6 w-6 text-orange-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Tabs defaultValue="attendance" className="space-y-4">
                <TabsList>
                    <TabsTrigger value="attendance">Attendance</TabsTrigger>
                    <TabsTrigger value="performance">Performance</TabsTrigger>
                    <TabsTrigger value="fees">Fee Collection</TabsTrigger>
                    <TabsTrigger value="enrollment">Enrollment</TabsTrigger>
                </TabsList>

                <TabsContent value="attendance" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Attendance Trend</CardTitle>
                            <CardDescription>Monthly attendance percentage over time</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="h-80">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={data.attendanceTrend}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="month" />
                                        <YAxis />
                                        <Tooltip />
                                        <Legend />
                                        <Line type="monotone" dataKey="percentage" stroke="#22c55e" strokeWidth={2} name="Attendance %" />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="performance" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Performance by Class</CardTitle>
                            <CardDescription>Average performance across different classes</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="h-80">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={data.performanceByClass}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="class" />
                                        <YAxis />
                                        <Tooltip />
                                        <Legend />
                                        <Bar dataKey="average" fill="#3b82f6" name="Average Score %" />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="fees" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Fee Collection Status</CardTitle>
                            <CardDescription>Distribution of fee collection</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="h-80">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={data.feeCollection}
                                            cx="50%"
                                            cy="50%"
                                            labelLine={false}
                                            label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                                            outerRadius={120}
                                            fill="#8884d8"
                                            dataKey="value"
                                        >
                                            {data.feeCollection.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip formatter={(value: number) => formatCurrency(value)} />
                                        <Legend />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="enrollment" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Enrollment Trend</CardTitle>
                            <CardDescription>Student enrollment growth over time</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="h-80">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={data.enrollmentTrend}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="month" />
                                        <YAxis />
                                        <Tooltip />
                                        <Legend />
                                        <Line type="monotone" dataKey="students" stroke="#8b5cf6" strokeWidth={2} name="Total Students" />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
