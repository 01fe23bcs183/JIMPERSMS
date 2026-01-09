import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { IndianRupee, TrendingUp, TrendingDown, Wallet, Download, PieChartIcon } from "lucide-react";

interface BalanceReportData {
  summary: {
    totalFeesDue: number;
    totalFeesCollected: number;
    pendingFees: number;
    totalIncome: number;
    totalRevenue: number;
    collectionPercentage: number;
  };
  monthlyComparison: {
    month: string;
    feeCollection: number;
    income: number;
    total: number;
  }[];
  incomeByCategory: {
    category: string;
    amount: number;
  }[];
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
};

const formatCompactCurrency = (amount: number) => {
  if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(1)}Cr`;
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(1)}K`;
  return `₹${amount}`;
};

const formatMonth = (monthStr: string) => {
  const [year, month] = monthStr.split('-');
  const date = new Date(parseInt(year), parseInt(month) - 1, 1);
  return date.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
};

const COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899', '#14b8a6'];

export default function BalanceReportPage() {
  const { data, isLoading } = useQuery<BalanceReportData>({
    queryKey: ['/api/accountant/balance-report'],
  });

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-page-title">Balance Report</h1>
          <p className="text-muted-foreground">Financial overview and cash flow summary</p>
        </div>
        <Button variant="outline" data-testid="button-export">
          <Download className="h-4 w-4 mr-2" />
          Export Report
        </Button>
      </div>

      {isLoading ? (
        <div className="grid gap-6 md:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="h-16 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : data ? (
        <>
          <div className="grid gap-6 md:grid-cols-3">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Revenue</p>
                    <p className="text-2xl font-bold font-mono text-green-600" data-testid="text-total-revenue">
                      {formatCurrency(data.summary.totalRevenue)}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">Fees + Other Income</p>
                  </div>
                  <div className="h-12 w-12 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                    <TrendingUp className="h-6 w-6 text-green-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Fees Collected</p>
                    <p className="text-2xl font-bold font-mono" data-testid="text-fees-collected">
                      {formatCurrency(data.summary.totalFeesCollected)}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">of {formatCurrency(data.summary.totalFeesDue)}</p>
                  </div>
                  <div className="h-12 w-12 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                    <IndianRupee className="h-6 w-6 text-blue-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Pending Fees</p>
                    <p className="text-2xl font-bold font-mono text-red-600" data-testid="text-pending-fees">
                      {formatCurrency(data.summary.pendingFees)}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">Outstanding amount</p>
                  </div>
                  <div className="h-12 w-12 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                    <TrendingDown className="h-6 w-6 text-red-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Other Income</p>
                    <p className="text-2xl font-bold font-mono text-purple-600" data-testid="text-other-income">
                      {formatCurrency(data.summary.totalIncome)}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">Donations, Events, etc.</p>
                  </div>
                  <div className="h-12 w-12 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                    <Wallet className="h-6 w-6 text-purple-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="md:col-span-2">
              <CardContent className="p-6">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-muted-foreground">Fee Collection Progress</p>
                    <p className="text-lg font-bold" data-testid="text-collection-percentage">
                      {data.summary.collectionPercentage}%
                    </p>
                  </div>
                  <Progress value={data.summary.collectionPercentage} className="h-3" />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Collected: {formatCurrency(data.summary.totalFeesCollected)}</span>
                    <span>Target: {formatCurrency(data.summary.totalFeesDue)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Monthly Cash Flow</CardTitle>
                <CardDescription>Fee collection vs other income by month</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  {data.monthlyComparison.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={data.monthlyComparison}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis 
                          dataKey="month" 
                          tickFormatter={formatMonth}
                        />
                        <YAxis tickFormatter={(value) => formatCompactCurrency(value)} />
                        <Tooltip 
                          formatter={(value: number, name: string) => [formatCurrency(value), name === 'feeCollection' ? 'Fee Collection' : 'Other Income']}
                          labelFormatter={(label) => formatMonth(label)}
                        />
                        <Legend 
                          formatter={(value) => value === 'feeCollection' ? 'Fee Collection' : 'Other Income'}
                        />
                        <Bar dataKey="feeCollection" fill="#22c55e" name="feeCollection" />
                        <Bar dataKey="income" fill="#8b5cf6" name="income" />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex items-center justify-center h-full text-muted-foreground">
                      <p>No data available</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChartIcon className="h-5 w-5" />
                  Income by Category
                </CardTitle>
                <CardDescription>Distribution of other income sources</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  {data.incomeByCategory.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={data.incomeByCategory}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ category, percent }) => `${category} (${(percent * 100).toFixed(0)}%)`}
                          outerRadius={100}
                          fill="#8884d8"
                          dataKey="amount"
                          nameKey="category"
                        >
                          {data.incomeByCategory.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value: number) => formatCurrency(value)} />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex items-center justify-center h-full text-muted-foreground">
                      <p>No income data available</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Summary Table</CardTitle>
              <CardDescription>Monthly financial breakdown</CardDescription>
            </CardHeader>
            <CardContent>
              {data.monthlyComparison.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="py-3 px-4 text-left font-medium">Month</th>
                        <th className="py-3 px-4 text-right font-medium">Fee Collection</th>
                        <th className="py-3 px-4 text-right font-medium">Other Income</th>
                        <th className="py-3 px-4 text-right font-medium">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.monthlyComparison.map((row, index) => (
                        <tr key={row.month} className={index % 2 === 0 ? 'bg-muted/50' : ''} data-testid={`row-month-${row.month}`}>
                          <td className="py-3 px-4 font-medium">{formatMonth(row.month)}</td>
                          <td className="py-3 px-4 text-right font-mono text-green-600">
                            {formatCurrency(row.feeCollection)}
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-purple-600">
                            {formatCurrency(row.income)}
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-medium">
                            {formatCurrency(row.total)}
                          </td>
                        </tr>
                      ))}
                      <tr className="border-t font-bold">
                        <td className="py-3 px-4">Total</td>
                        <td className="py-3 px-4 text-right font-mono text-green-600">
                          {formatCurrency(data.monthlyComparison.reduce((sum, row) => sum + row.feeCollection, 0))}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-purple-600">
                          {formatCurrency(data.monthlyComparison.reduce((sum, row) => sum + row.income, 0))}
                        </td>
                        <td className="py-3 px-4 text-right font-mono">
                          {formatCurrency(data.monthlyComparison.reduce((sum, row) => sum + row.total, 0))}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <p>No monthly data available yet</p>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      ) : null}
    </div>
  );
}
