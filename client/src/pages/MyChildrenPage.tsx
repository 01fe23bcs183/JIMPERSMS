import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { formatIndianCurrency } from "@/components/StatCard";
import {
  Users,
  ClipboardCheck,
  IndianRupee,
  Award,
  XCircle,
  Eye,
  CreditCard,
  TrendingUp,
  AlertCircle,
  GraduationCap,
} from "lucide-react";
import { Link } from "wouter";

interface ChildData {
  id: string;
  firstName: string;
  lastName: string;
  admissionNo: string;
  rollNo: string | null;
  photo: string | null;
  className: string;
  sectionName: string;
  attendancePercentage: number;
  pendingFees: number;
  totalFees: number;
  paidAmount: number;
}

export default function MyChildrenPage() {
  const { data: children, isLoading, error } = useQuery<ChildData[]>({
    queryKey: ["/api/parent/children"],
  });

  const getAttendanceBadge = (percentage: number) => {
    if (percentage >= 90) {
      return <Badge className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">Excellent</Badge>;
    }
    if (percentage >= 75) {
      return <Badge className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">Good</Badge>;
    }
    if (percentage >= 60) {
      return <Badge className="bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400">Average</Badge>;
    }
    return <Badge variant="destructive">Low</Badge>;
  };

  const getFeeStatusBadge = (pending: number, total: number) => {
    if (pending <= 0) {
      return <Badge className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">Paid</Badge>;
    }
    if (pending < total) {
      return <Badge className="bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400">Partial</Badge>;
    }
    return <Badge className="bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400">Pending</Badge>;
  };

  if (error) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <XCircle className="h-12 w-12 mx-auto text-red-500 mb-4" />
          <h2 className="text-xl font-semibold mb-2">Unable to Load Children</h2>
          <p className="text-muted-foreground">Please make sure you are logged in as a parent.</p>
        </div>
      </div>
    );
  }

  const totalPending = children?.reduce((sum, c) => sum + c.pendingFees, 0) || 0;
  const avgAttendance = children && children.length > 0
    ? Math.round(children.reduce((sum, c) => sum + c.attendancePercentage, 0) / children.length)
    : 0;

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2" data-testid="text-page-title">
            <Users className="h-7 w-7" />
            My Children
          </h1>
          <p className="text-muted-foreground">View and manage your children's academic details</p>
        </div>
        <Link href="/payments">
          <Button data-testid="button-view-payments">
            <CreditCard className="h-4 w-4 mr-2" />
            View All Payments
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {isLoading ? (
          <>
            {[1, 2, 3].map((i) => (
              <Card key={i}>
                <CardContent className="p-6">
                  <Skeleton className="h-4 w-20 mb-2" />
                  <Skeleton className="h-8 w-16" />
                </CardContent>
              </Card>
            ))}
          </>
        ) : (
          <>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                    <Users className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total Children</p>
                    <p className="text-2xl font-bold" data-testid="text-total-children">{children?.length || 0}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                    <ClipboardCheck className="h-6 w-6 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Avg. Attendance</p>
                    <p className="text-2xl font-bold" data-testid="text-avg-attendance">{avgAttendance}%</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-lg bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center">
                    <IndianRupee className="h-6 w-6 text-orange-600 dark:text-orange-400" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total Pending</p>
                    <p className="text-2xl font-bold font-mono" data-testid="text-total-pending">
                      {formatIndianCurrency(totalPending)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {isLoading ? (
          <>
            {[1, 2].map((i) => (
              <Card key={i}>
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <Skeleton className="h-16 w-16 rounded-full" />
                    <div className="flex-1">
                      <Skeleton className="h-6 w-40 mb-2" />
                      <Skeleton className="h-4 w-32" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </>
        ) : children && children.length > 0 ? (
          children.map((child) => (
            <Card key={child.id} className="overflow-hidden" data-testid={`card-child-${child.id}`}>
              <CardContent className="p-6">
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-6">
                  <Avatar className="h-16 w-16">
                    <AvatarImage src={child.photo || undefined} />
                    <AvatarFallback className="text-xl bg-primary/10 text-primary">
                      {child.firstName.charAt(0)}{child.lastName.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold" data-testid={`text-child-name-${child.id}`}>
                      {child.firstName} {child.lastName}
                    </h3>
                    <p className="text-muted-foreground">
                      Class {child.className}{child.sectionName && `-${child.sectionName}`} | Roll: {child.rollNo || 'N/A'}
                    </p>
                    <p className="text-sm text-muted-foreground">Admission: {child.admissionNo}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="p-4 rounded-lg bg-muted/50">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-muted-foreground">Attendance</span>
                      {getAttendanceBadge(child.attendancePercentage)}
                    </div>
                    <div className="flex items-center gap-2">
                      <ClipboardCheck className="h-5 w-5 text-green-600 dark:text-green-400" />
                      <span className="text-2xl font-bold" data-testid={`text-attendance-${child.id}`}>
                        {child.attendancePercentage}%
                      </span>
                    </div>
                    <Progress 
                      value={child.attendancePercentage} 
                      className="h-2 mt-2"
                    />
                  </div>
                  <div className="p-4 rounded-lg bg-muted/50">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-muted-foreground">Fees</span>
                      {getFeeStatusBadge(child.pendingFees, child.totalFees)}
                    </div>
                    <div className="flex items-center gap-2">
                      <IndianRupee className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                      <span className="text-lg font-bold font-mono" data-testid={`text-pending-fees-${child.id}`}>
                        {formatIndianCurrency(child.pendingFees)}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Paid: {formatIndianCurrency(child.paidAmount)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Link href={`/my-children?child=${child.id}`}>
                    <Button variant="outline" size="sm" data-testid={`button-view-details-${child.id}`}>
                      <Eye className="h-4 w-4 mr-2" />
                      Details
                    </Button>
                  </Link>
                  <Link href={`/parent-results?child=${child.id}`}>
                    <Button variant="outline" size="sm" data-testid={`button-view-results-${child.id}`}>
                      <Award className="h-4 w-4 mr-2" />
                      Results
                    </Button>
                  </Link>
                  <Link href={`/payments?child=${child.id}`}>
                    <Button size="sm" data-testid={`button-pay-fees-${child.id}`}>
                      <CreditCard className="h-4 w-4 mr-2" />
                      Pay Fees
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <Card className="col-span-full">
            <CardContent className="p-12 text-center">
              <GraduationCap className="h-16 w-16 mx-auto text-muted-foreground/50 mb-4" />
              <h3 className="text-xl font-semibold mb-2">No Children Linked</h3>
              <p className="text-muted-foreground">
                Your account is not linked to any students. Please contact the school administration.
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      {children && children.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5" />
              Quick Actions
            </CardTitle>
            <CardDescription>Common tasks for managing your children's school activities</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 md:grid-cols-3">
              <Link href="/parent-results">
                <Button variant="outline" className="w-full justify-start" data-testid="button-all-results">
                  <TrendingUp className="h-4 w-4 mr-2" />
                  View All Results
                </Button>
              </Link>
              <Link href="/payments">
                <Button variant="outline" className="w-full justify-start" data-testid="button-payment-history">
                  <CreditCard className="h-4 w-4 mr-2" />
                  Payment History
                </Button>
              </Link>
              <Link href="/notices">
                <Button variant="outline" className="w-full justify-start" data-testid="button-notices">
                  <AlertCircle className="h-4 w-4 mr-2" />
                  School Notices
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
