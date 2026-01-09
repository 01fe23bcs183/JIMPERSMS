import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatCard, formatIndianCurrency } from "@/components/StatCard";
import {
  Users,
  ClipboardCheck,
  IndianRupee,
  Bell,
  Calendar,
  Award,
  CreditCard,
} from "lucide-react";
import { Link } from "wouter";

export function ParentDashboard() {
  const children = [
    {
      id: "1",
      name: "Rahul Kumar",
      class: "10-A",
      rollNo: "15",
      photo: null,
      attendance: 92.5,
      feePending: 25000,
      lastExamScore: "85%",
    },
    {
      id: "2",
      name: "Priya Kumar",
      class: "7-B",
      rollNo: "22",
      photo: null,
      attendance: 95.0,
      feePending: 20000,
      lastExamScore: "91%",
    },
  ];

  const recentNotices = [
    { id: "1", title: "Parent Teacher Meeting on 15th March", date: "2024-03-01" },
    { id: "2", title: "Annual Day Celebration", date: "2024-02-28" },
    { id: "3", title: "Half Yearly Exam Schedule", date: "2024-02-25" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="My Children"
          value={children.length}
          icon={Users}
          description="Enrolled students"
          iconClassName="bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400"
        />
        <StatCard
          title="Avg. Attendance"
          value="93.7%"
          icon={ClipboardCheck}
          description="Across all children"
          trend={{ value: 1.5, isPositive: true }}
          iconClassName="bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400"
        />
        <StatCard
          title="Total Fee Pending"
          value={formatIndianCurrency(45000)}
          icon={IndianRupee}
          description="Combined pending"
          iconClassName="bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400"
        />
        <StatCard
          title="Unread Notices"
          value="3"
          icon={Bell}
          description="New notifications"
          iconClassName="bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400"
        />
      </div>

      <Tabs defaultValue={children[0]?.id} className="space-y-4">
        <TabsList className="grid w-full grid-cols-2 lg:w-auto lg:inline-grid">
          {children.map((child) => (
            <TabsTrigger key={child.id} value={child.id} className="gap-2">
              <Avatar className="h-6 w-6">
                <AvatarFallback className="text-xs">{child.name.charAt(0)}</AvatarFallback>
              </Avatar>
              {child.name}
            </TabsTrigger>
          ))}
        </TabsList>

        {children.map((child) => (
          <TabsContent key={child.id} value={child.id} className="space-y-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row md:items-center gap-6">
                  <Avatar className="h-20 w-20">
                    <AvatarImage src={child.photo || undefined} />
                    <AvatarFallback className="text-2xl bg-primary/10 text-primary">
                      {child.name.split(" ").map(n => n[0]).join("")}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold">{child.name}</h3>
                    <p className="text-muted-foreground">Class {child.class} | Roll No: {child.rollNo}</p>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <Link href={`/attendance?student=${child.id}`}>
                      <Button variant="outline" size="sm">
                        <ClipboardCheck className="h-4 w-4 mr-2" />
                        Attendance
                      </Button>
                    </Link>
                    <Link href={`/results?student=${child.id}`}>
                      <Button variant="outline" size="sm">
                        <Award className="h-4 w-4 mr-2" />
                        Results
                      </Button>
                    </Link>
                    <Link href={`/fees?student=${child.id}`}>
                      <Button size="sm">
                        <CreditCard className="h-4 w-4 mr-2" />
                        Pay Fees
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid gap-6 md:grid-cols-3">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Attendance</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
                      <span className="text-2xl font-bold text-green-600 dark:text-green-400">{child.attendance}%</span>
                    </div>
                    <p className="mt-2 text-sm text-muted-foreground">This Month</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Fee Pending</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-orange-600 dark:text-orange-400 font-mono">
                      {formatIndianCurrency(child.feePending)}
                    </p>
                    <p className="mt-2 text-sm text-muted-foreground">Due by 15th March</p>
                    <Link href={`/fees?student=${child.id}`}>
                      <Button size="sm" className="mt-3 w-full">Pay Now</Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Last Exam Score</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/30">
                      <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">{child.lastExamScore}</span>
                    </div>
                    <p className="mt-2 text-sm text-muted-foreground">Unit Test 2</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        ))}
      </Tabs>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-lg flex items-center gap-2">
            <Bell className="h-5 w-5" />
            School Notices
          </CardTitle>
          <Link href="/notices">
            <Button variant="ghost" size="sm">View All</Button>
          </Link>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recentNotices.map((notice) => (
              <div 
                key={notice.id}
                className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover-elevate cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="h-2 w-2 rounded-full bg-primary" />
                  <p className="font-medium">{notice.title}</p>
                </div>
                <span className="text-sm text-muted-foreground">{notice.date}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
