import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  BarChart3,
  BookOpen,
  Users,
  AlertTriangle,
  TrendingUp,
  Library,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

type LibraryReports = {
  summary: {
    totalBooks: number;
    availableBooks: number;
    issuedBooks: number;
    uniqueTitles: number;
    totalMembers: number;
    activeIssues: number;
    overdueCount: number;
  };
  popularBooks: Array<{
    bookId: string;
    title: string;
    author: string;
    issueCount: number;
  }>;
  activeMembers: Array<{
    memberId: string;
    name: string;
    type: string;
    borrowCount: number;
  }>;
  collectionByCategory: Array<{
    category: string;
    count: number;
    available: number;
  }>;
  overdueList: Array<{
    id: string;
    bookTitle: string;
    memberName: string;
    memberType: string;
    dueDate: string;
    daysOverdue: number;
    fine: number;
  }>;
};

const CHART_COLORS = [
  "hsl(var(--primary))",
  "hsl(var(--chart-2, 173 58% 39%))",
  "hsl(var(--chart-3, 197 37% 24%))",
  "hsl(var(--chart-4, 43 74% 66%))",
  "hsl(var(--chart-5, 27 87% 67%))",
  "hsl(220 70% 50%)",
  "hsl(160 60% 45%)",
  "hsl(30 80% 55%)",
  "hsl(280 65% 60%)",
  "hsl(340 75% 55%)",
];

export default function LibraryReportsPage() {
  const { data: reports, isLoading, error } = useQuery<LibraryReports>({
    queryKey: ["/api/librarian/reports"],
  });

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-7 w-7" />
          <h1 className="text-2xl font-bold">Library Reports</h1>
        </div>
        <div className="grid gap-4 md:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardHeader className="pb-2">
                <Skeleton className="h-4 w-24" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-16" />
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <Skeleton className="h-5 w-32" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-64 w-full" />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <Skeleton className="h-5 w-32" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-64 w-full" />
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (error || !reports) {
    return (
      <div className="p-6">
        <div className="text-center py-12 text-muted-foreground">
          <AlertTriangle className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>Failed to load library reports</p>
        </div>
      </div>
    );
  }

  const { summary, popularBooks, activeMembers, collectionByCategory, overdueList } = reports;

  const pieData = collectionByCategory.map((cat) => ({
    name: cat.category,
    value: cat.count,
  }));

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2" data-testid="text-page-title">
            <BarChart3 className="h-7 w-7" />
            Library Reports
          </h1>
          <p className="text-muted-foreground">Analytics and insights for the library</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4 lg:grid-cols-7">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Books</CardTitle>
            <Library className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="stat-total-books">{summary.totalBooks}</div>
            <p className="text-xs text-muted-foreground">{summary.uniqueTitles} unique titles</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Available</CardTitle>
            <BookOpen className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600" data-testid="stat-available-books">{summary.availableBooks}</div>
            <p className="text-xs text-muted-foreground">{Math.round((summary.availableBooks / summary.totalBooks) * 100) || 0}% of collection</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Issued</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600" data-testid="stat-issued-books">{summary.issuedBooks}</div>
            <p className="text-xs text-muted-foreground">{summary.activeIssues} active issues</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Members</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="stat-total-members">{summary.totalMembers}</div>
            <p className="text-xs text-muted-foreground">Students & teachers</p>
          </CardContent>
        </Card>
        <Card className="md:col-span-3 lg:col-span-3">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overdue Books</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div className="text-2xl font-bold text-destructive" data-testid="stat-overdue-count">{summary.overdueCount}</div>
              {summary.overdueCount > 0 && (
                <Badge variant="destructive">
                  ₹{overdueList.reduce((sum, o) => sum + o.fine, 0)} pending fines
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Popular Books
            </CardTitle>
          </CardHeader>
          <CardContent>
            {popularBooks.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">No data available</div>
            ) : (
              <div className="h-[300px]" data-testid="chart-popular-books">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={popularBooks} layout="vertical" margin={{ left: 80 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis dataKey="title" type="category" width={70} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="issueCount" fill="hsl(var(--primary))" name="Times Borrowed" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Library className="h-5 w-5" />
              Collection by Category
            </CardTitle>
          </CardHeader>
          <CardContent>
            {pieData.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">No data available</div>
            ) : (
              <div className="h-[300px]" data-testid="chart-category-pie">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {pieData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Most Active Members
            </CardTitle>
          </CardHeader>
          <CardContent>
            {activeMembers.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">No data available</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Rank</TableHead>
                    <TableHead>Member</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="text-right">Books Borrowed</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {activeMembers.map((member, index) => (
                    <TableRow key={member.memberId} data-testid={`row-active-member-${member.memberId}`}>
                      <TableCell className="font-medium">#{index + 1}</TableCell>
                      <TableCell>{member.name}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{member.type}</Badge>
                      </TableCell>
                      <TableCell className="text-right font-medium">{member.borrowCount}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" />
              Overdue Books
            </CardTitle>
          </CardHeader>
          <CardContent>
            {overdueList.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <BookOpen className="h-10 w-10 mx-auto mb-3 opacity-50" />
                <p>No overdue books</p>
              </div>
            ) : (
              <div className="max-h-[300px] overflow-y-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Book</TableHead>
                      <TableHead>Member</TableHead>
                      <TableHead>Days Overdue</TableHead>
                      <TableHead className="text-right">Fine (₹)</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {overdueList.map((item) => (
                      <TableRow key={item.id} data-testid={`row-overdue-${item.id}`}>
                        <TableCell className="font-medium">{item.bookTitle}</TableCell>
                        <TableCell>
                          <div>{item.memberName}</div>
                          <Badge variant="outline" className="text-xs">{item.memberType}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="destructive">{item.daysOverdue} days</Badge>
                        </TableCell>
                        <TableCell className="text-right font-medium text-destructive">
                          ₹{item.fine}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
