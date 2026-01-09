import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { StatCard, formatIndianCurrency } from "@/components/StatCard";
import {
  IndianRupee,
  TrendingUp,
  TrendingDown,
  Users,
  CreditCard,
  FileText,
  PieChart,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import { Link } from "wouter";

export function AccountantDashboard() {
  const financialData = {
    todayCollection: 156000,
    monthCollection: 4567890,
    pendingFees: 1234567,
    totalStudents: 2456,
    paidStudents: 1890,
    unpaidStudents: 566,
  };

  const recentTransactions = [
    { id: "1", student: "Rahul Kumar", class: "10-A", amount: 25000, mode: "UPI", time: "10:30 AM" },
    { id: "2", student: "Priya Singh", class: "9-B", amount: 20000, mode: "Card", time: "09:45 AM" },
    { id: "3", student: "Amit Sharma", class: "8-C", amount: 18000, mode: "Cash", time: "09:15 AM" },
    { id: "4", student: "Neha Gupta", class: "11-A", amount: 30000, mode: "NetBanking", time: "08:50 AM" },
  ];

  const monthlyExpenses = [
    { category: "Salary", amount: 2500000 },
    { category: "Utilities", amount: 150000 },
    { category: "Maintenance", amount: 75000 },
    { category: "Supplies", amount: 50000 },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Today's Collection"
          value={formatIndianCurrency(financialData.todayCollection)}
          icon={IndianRupee}
          description="12 transactions"
          trend={{ value: 15.3, isPositive: true }}
          iconClassName="bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400"
        />
        <StatCard
          title="This Month"
          value={formatIndianCurrency(financialData.monthCollection)}
          icon={TrendingUp}
          description="Fee collection"
          trend={{ value: 8.7, isPositive: true }}
          iconClassName="bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400"
        />
        <StatCard
          title="Pending Fees"
          value={formatIndianCurrency(financialData.pendingFees)}
          icon={TrendingDown}
          description={`${financialData.unpaidStudents} students`}
          iconClassName="bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400"
        />
        <StatCard
          title="Fee Recovery"
          value={`${Math.round((financialData.paidStudents / financialData.totalStudents) * 100)}%`}
          icon={Users}
          description={`${financialData.paidStudents}/${financialData.totalStudents} paid`}
          iconClassName="bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-lg">Recent Transactions</CardTitle>
              <CardDescription>Today's fee collection</CardDescription>
            </div>
            <Link href="/transactions">
              <Button variant="outline" size="sm">View All</Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentTransactions.map((tx) => (
                <div 
                  key={tx.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
                      <ArrowUpRight className="h-5 w-5 text-green-600 dark:text-green-400" />
                    </div>
                    <div>
                      <p className="font-medium">{tx.student}</p>
                      <p className="text-sm text-muted-foreground">Class {tx.class} | {tx.time}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold font-mono text-green-600 dark:text-green-400">
                      +{formatIndianCurrency(tx.amount)}
                    </p>
                    <Badge variant="outline" className="text-xs">{tx.mode}</Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <PieChart className="h-5 w-5" />
              Monthly Expenses
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {monthlyExpenses.map((expense) => (
                <div key={expense.category} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>{expense.category}</span>
                    <span className="font-mono">{formatIndianCurrency(expense.amount)}</span>
                  </div>
                  <Progress 
                    value={(expense.amount / monthlyExpenses.reduce((a, b) => a + b.amount, 0)) * 100} 
                    className="h-2"
                  />
                </div>
              ))}
              <div className="pt-2 border-t">
                <div className="flex items-center justify-between font-medium">
                  <span>Total</span>
                  <span className="font-mono">
                    {formatIndianCurrency(monthlyExpenses.reduce((a, b) => a + b.amount, 0))}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              <Link href="/collect-fees">
                <Button variant="outline" className="w-full h-auto py-4 flex-col gap-2">
                  <CreditCard className="h-6 w-6" />
                  <span>Collect Fees</span>
                </Button>
              </Link>
              <Link href="/expenses">
                <Button variant="outline" className="w-full h-auto py-4 flex-col gap-2">
                  <ArrowDownRight className="h-6 w-6" />
                  <span>Add Expense</span>
                </Button>
              </Link>
              <Link href="/fee-reports">
                <Button variant="outline" className="w-full h-auto py-4 flex-col gap-2">
                  <FileText className="h-6 w-6" />
                  <span>Fee Report</span>
                </Button>
              </Link>
              <Link href="/balance-report">
                <Button variant="outline" className="w-full h-auto py-4 flex-col gap-2">
                  <PieChart className="h-6 w-6" />
                  <span>Balance Report</span>
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Fee Collection Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Collection Progress</span>
                <span className="font-medium">
                  {Math.round((financialData.paidStudents / financialData.totalStudents) * 100)}%
                </span>
              </div>
              <Progress 
                value={(financialData.paidStudents / financialData.totalStudents) * 100} 
                className="h-3"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-lg bg-green-50 dark:bg-green-900/20 p-4 text-center">
                <p className="text-2xl font-bold text-green-600 dark:text-green-400">{financialData.paidStudents}</p>
                <p className="text-sm text-muted-foreground">Fees Paid</p>
              </div>
              <div className="rounded-lg bg-red-50 dark:bg-red-900/20 p-4 text-center">
                <p className="text-2xl font-bold text-red-600 dark:text-red-400">{financialData.unpaidStudents}</p>
                <p className="text-sm text-muted-foreground">Fees Pending</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
