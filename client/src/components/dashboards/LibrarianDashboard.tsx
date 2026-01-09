import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StatCard, formatIndianNumber } from "@/components/StatCard";
import {
  BookOpen,
  Users,
  AlertTriangle,
  Clock,
  Plus,
  Search,
  ArrowLeftRight,
} from "lucide-react";
import { Link } from "wouter";

export function LibrarianDashboard() {
  const libraryStats = {
    totalBooks: 12500,
    issuedBooks: 456,
    availableBooks: 12044,
    totalMembers: 2890,
    overdueBooks: 23,
  };

  const recentIssues = [
    { id: "1", book: "Introduction to Physics", student: "Rahul Kumar", class: "10-A", date: "2024-03-01", dueDate: "2024-03-15" },
    { id: "2", book: "History of India", student: "Priya Singh", class: "9-B", date: "2024-02-28", dueDate: "2024-03-14" },
    { id: "3", book: "Mathematics Vol 2", student: "Amit Sharma", class: "11-A", date: "2024-02-27", dueDate: "2024-03-13" },
  ];

  const overdueBooks = [
    { id: "1", book: "English Grammar", student: "Neha Gupta", class: "8-C", dueDate: "2024-02-20", daysOverdue: 10 },
    { id: "2", book: "Science Experiments", student: "Vikram Singh", class: "7-A", dueDate: "2024-02-22", daysOverdue: 8 },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Books"
          value={formatIndianNumber(libraryStats.totalBooks)}
          icon={BookOpen}
          description="In library collection"
          iconClassName="bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400"
        />
        <StatCard
          title="Books Issued"
          value={libraryStats.issuedBooks}
          icon={ArrowLeftRight}
          description="Currently with members"
          iconClassName="bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400"
        />
        <StatCard
          title="Total Members"
          value={formatIndianNumber(libraryStats.totalMembers)}
          icon={Users}
          description="Students & teachers"
          iconClassName="bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400"
        />
        <StatCard
          title="Overdue Books"
          value={libraryStats.overdueBooks}
          icon={AlertTriangle}
          description="Require attention"
          iconClassName="bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Recent Issues
            </CardTitle>
            <Link href="/issue-return">
              <Button variant="ghost" size="sm">View All</Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentIssues.map((issue) => (
                <div 
                  key={issue.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10">
                      <BookOpen className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">{issue.book}</p>
                      <p className="text-sm text-muted-foreground">
                        {issue.student} | Class {issue.class}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge variant="outline">Due: {issue.dueDate}</Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-lg flex items-center gap-2 text-red-600 dark:text-red-400">
              <AlertTriangle className="h-5 w-5" />
              Overdue Books
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {overdueBooks.map((book) => (
                <div 
                  key={book.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-red-50 dark:bg-red-900/20"
                >
                  <div>
                    <p className="font-medium">{book.book}</p>
                    <p className="text-sm text-muted-foreground">
                      {book.student} | Class {book.class}
                    </p>
                  </div>
                  <div className="text-right">
                    <Badge variant="destructive">{book.daysOverdue} days overdue</Badge>
                    <p className="text-xs text-muted-foreground mt-1">Due: {book.dueDate}</p>
                  </div>
                </div>
              ))}
              {overdueBooks.length === 0 && (
                <p className="text-center text-muted-foreground py-4">
                  No overdue books
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Link href="/issue-return">
              <Button variant="outline" className="w-full h-auto py-4 flex-col gap-2">
                <ArrowLeftRight className="h-6 w-6" />
                <span>Issue/Return</span>
              </Button>
            </Link>
            <Link href="/books">
              <Button variant="outline" className="w-full h-auto py-4 flex-col gap-2">
                <Plus className="h-6 w-6" />
                <span>Add Book</span>
              </Button>
            </Link>
            <Link href="/books">
              <Button variant="outline" className="w-full h-auto py-4 flex-col gap-2">
                <Search className="h-6 w-6" />
                <span>Search Book</span>
              </Button>
            </Link>
            <Link href="/members">
              <Button variant="outline" className="w-full h-auto py-4 flex-col gap-2">
                <Users className="h-6 w-6" />
                <span>Members</span>
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
