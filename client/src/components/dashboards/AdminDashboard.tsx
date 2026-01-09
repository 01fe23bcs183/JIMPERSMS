import { useQuery } from "@tanstack/react-query";
import { StatCard, formatIndianNumber, formatIndianCurrency } from "@/components/StatCard";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Users,
  GraduationCap,
  IndianRupee,
  ClipboardCheck,
  BookOpen,
  AlertCircle,
  TrendingUp,
  Calendar,
  Bell,
  Bus,
  Library,
  Plus,
} from "lucide-react";
import { Link } from "wouter";

interface DashboardStats {
  totalStudents: number;
  totalTeachers: number;
  totalStaff: number;
  attendancePercentage: number;
  feeCollected: number;
  feePending: number;
  totalBooks: number;
  booksIssued: number;
  transportStudents: number;
  hostelStudents: number;
  recentNotices: Array<{ id: string; title: string; date: string }>;
  upcomingEvents: Array<{ id: string; title: string; date: string }>;
}

export function AdminDashboard() {
  const { data: stats, isLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/admin"],
  });

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  const demoStats: DashboardStats = stats || {
    totalStudents: 2456,
    totalTeachers: 85,
    totalStaff: 42,
    attendancePercentage: 94.5,
    feeCollected: 4567890,
    feePending: 1234567,
    totalBooks: 12500,
    booksIssued: 456,
    transportStudents: 890,
    hostelStudents: 234,
    recentNotices: [
      { id: "1", title: "Annual Day Celebration - 15th March", date: "2024-03-01" },
      { id: "2", title: "Parent Teacher Meeting Schedule", date: "2024-02-28" },
      { id: "3", title: "Winter Vacation Notice", date: "2024-02-25" },
    ],
    upcomingEvents: [
      { id: "1", title: "Half Yearly Exams Begin", date: "2024-03-10" },
      { id: "2", title: "Science Exhibition", date: "2024-03-15" },
      { id: "3", title: "Sports Day", date: "2024-03-20" },
    ],
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Students"
          value={formatIndianNumber(demoStats.totalStudents)}
          icon={GraduationCap}
          description="Active enrollments"
          trend={{ value: 5.2, isPositive: true }}
          iconClassName="bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400"
        />
        <StatCard
          title="Teaching Staff"
          value={demoStats.totalTeachers}
          icon={Users}
          description={`+ ${demoStats.totalStaff} non-teaching`}
          iconClassName="bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400"
        />
        <StatCard
          title="Today's Attendance"
          value={`${demoStats.attendancePercentage}%`}
          icon={ClipboardCheck}
          description="Present students"
          trend={{ value: 2.1, isPositive: true }}
          iconClassName="bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400"
        />
        <StatCard
          title="Fee Collection"
          value={formatIndianCurrency(demoStats.feeCollected)}
          icon={IndianRupee}
          description="This academic year"
          trend={{ value: 12.5, isPositive: true }}
          iconClassName="bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-lg">Fee Overview</CardTitle>
              <CardDescription>Current academic session</CardDescription>
            </div>
            <Link href="/fees">
              <Button variant="outline" size="sm">
                View Details
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Collection Progress</span>
                <span className="font-medium">
                  {Math.round((demoStats.feeCollected / (demoStats.feeCollected + demoStats.feePending)) * 100)}%
                </span>
              </div>
              <Progress 
                value={(demoStats.feeCollected / (demoStats.feeCollected + demoStats.feePending)) * 100} 
                className="h-2"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-lg bg-green-50 dark:bg-green-900/20 p-4">
                <p className="text-sm text-muted-foreground">Collected</p>
                <p className="text-xl font-bold text-green-600 dark:text-green-400 font-mono">
                  {formatIndianCurrency(demoStats.feeCollected)}
                </p>
              </div>
              <div className="rounded-lg bg-red-50 dark:bg-red-900/20 p-4">
                <p className="text-sm text-muted-foreground">Pending</p>
                <p className="text-xl font-bold text-red-600 dark:text-red-400 font-mono">
                  {formatIndianCurrency(demoStats.feePending)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Recent Notices
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {demoStats.recentNotices.map((notice) => (
                <div key={notice.id} className="flex items-start gap-3 p-2 rounded-lg hover-elevate cursor-pointer">
                  <div className="h-2 w-2 mt-2 rounded-full bg-primary shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{notice.title}</p>
                    <p className="text-xs text-muted-foreground">{notice.date}</p>
                  </div>
                </div>
              ))}
            </div>
            <Link href="/notices">
              <Button variant="ghost" className="w-full mt-3" size="sm">
                View All Notices
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-blue-100 dark:bg-blue-900/30">
                <Library className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Library</p>
                <p className="text-lg font-semibold">{demoStats.booksIssued} issued</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-green-100 dark:bg-green-900/30">
                <Bus className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Transport</p>
                <p className="text-lg font-semibold">{demoStats.transportStudents} students</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-purple-100 dark:bg-purple-900/30">
                <BookOpen className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Books</p>
                <p className="text-lg font-semibold">{formatIndianNumber(demoStats.totalBooks)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-orange-100 dark:bg-orange-900/30">
                <Users className="h-5 w-5 text-orange-600 dark:text-orange-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Hostel</p>
                <p className="text-lg font-semibold">{demoStats.hostelStudents} students</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Upcoming Events
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {demoStats.upcomingEvents.map((event) => (
                <div key={event.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10 text-primary font-semibold text-sm">
                      {new Date(event.date).getDate()}
                    </div>
                    <div>
                      <p className="font-medium">{event.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(event.date).toLocaleDateString("en-IN", { 
                          month: "long", 
                          year: "numeric" 
                        })}
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline">Upcoming</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              <Link href="/students">
                <Button variant="outline" className="w-full justify-start gap-2 h-auto py-3">
                  <Plus className="h-4 w-4" />
                  <div className="text-left">
                    <p className="font-medium">Add Student</p>
                    <p className="text-xs text-muted-foreground">New admission</p>
                  </div>
                </Button>
              </Link>
              <Link href="/fees">
                <Button variant="outline" className="w-full justify-start gap-2 h-auto py-3">
                  <IndianRupee className="h-4 w-4" />
                  <div className="text-left">
                    <p className="font-medium">Collect Fees</p>
                    <p className="text-xs text-muted-foreground">Fee collection</p>
                  </div>
                </Button>
              </Link>
              <Link href="/attendance">
                <Button variant="outline" className="w-full justify-start gap-2 h-auto py-3">
                  <ClipboardCheck className="h-4 w-4" />
                  <div className="text-left">
                    <p className="font-medium">Mark Attendance</p>
                    <p className="text-xs text-muted-foreground">Daily attendance</p>
                  </div>
                </Button>
              </Link>
              <Link href="/notices">
                <Button variant="outline" className="w-full justify-start gap-2 h-auto py-3">
                  <Bell className="h-4 w-4" />
                  <div className="text-left">
                    <p className="font-medium">Post Notice</p>
                    <p className="text-xs text-muted-foreground">Send announcement</p>
                  </div>
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-8 w-16" />
                  <Skeleton className="h-3 w-32" />
                </div>
                <Skeleton className="h-12 w-12 rounded-md" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardContent className="p-6">
            <Skeleton className="h-48 w-full" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <Skeleton className="h-48 w-full" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
