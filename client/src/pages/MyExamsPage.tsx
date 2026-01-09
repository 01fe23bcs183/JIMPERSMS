import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { StatCard } from "@/components/StatCard";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  FileText,
  Calendar,
  Clock,
  BookOpen,
  GraduationCap,
  XCircle,
  CheckCircle,
  AlertTriangle,
} from "lucide-react";

interface Exam {
  id: string;
  name: string;
  examType: string;
  startDate: string | null;
  endDate: string | null;
  description?: string;
  isPublished: boolean;
}

interface Subject {
  id: string;
  name: string;
  code: string;
}

interface MyExamsData {
  student: {
    id: string;
    firstName: string;
    lastName: string;
    className: string;
  };
  upcomingExams: Exam[];
  pastExams: Exam[];
  subjects: Subject[];
}

export default function MyExamsPage() {
  const { data, isLoading, error } = useQuery<MyExamsData>({
    queryKey: ["/api/student/my-exams"],
  });

  const getExamTypeBadge = (type: string) => {
    const colors: Record<string, string> = {
      unit_test: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
      midterm: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
      quarterly: "bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400",
      half_yearly: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
      annual: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
      practical: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    };
    const labels: Record<string, string> = {
      unit_test: "Unit Test",
      midterm: "Midterm",
      quarterly: "Quarterly",
      half_yearly: "Half Yearly",
      annual: "Annual",
      practical: "Practical",
    };
    return (
      <Badge className={colors[type] || "bg-gray-100 text-gray-700"}>
        {labels[type] || type}
      </Badge>
    );
  };

  const formatDateRange = (startDate: string | null, endDate: string | null) => {
    if (!startDate) return "Date TBD";
    const start = new Date(startDate).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    });
    if (!endDate || startDate === endDate) return start;
    const end = new Date(endDate).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
    return `${start} - ${end}`;
  };

  const getDaysUntil = (dateStr: string | null) => {
    if (!dateStr) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const examDate = new Date(dateStr);
    examDate.setHours(0, 0, 0, 0);
    const diffTime = examDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  if (error) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <XCircle className="h-12 w-12 mx-auto text-red-500 mb-4" />
          <h2 className="text-xl font-semibold mb-2">Unable to Load Exams</h2>
          <p className="text-muted-foreground">Please make sure you are logged in as a student.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2" data-testid="text-page-title">
            <FileText className="h-7 w-7" />
            My Exams
          </h1>
          <p className="text-muted-foreground">
            {data?.student ? `${data.student.firstName} ${data.student.lastName} - ${data.student.className}` : "View your exam schedule"}
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {isLoading ? (
          <>
            {[1, 2, 3, 4].map((i) => (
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
            <StatCard
              title="Upcoming Exams"
              value={data?.upcomingExams.length || 0}
              icon={Calendar}
              description="Scheduled exams"
              iconClassName="bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400"
            />
            <StatCard
              title="Past Exams"
              value={data?.pastExams.length || 0}
              icon={CheckCircle}
              description="Completed exams"
              iconClassName="bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400"
            />
            <StatCard
              title="Subjects"
              value={data?.subjects.length || 0}
              icon={BookOpen}
              description="In your class"
              iconClassName="bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400"
            />
            <StatCard
              title="Class"
              value={data?.student.className || "-"}
              icon={GraduationCap}
              description="Current class"
              iconClassName="bg-teal-100 text-teal-600 dark:bg-teal-900/30 dark:text-teal-400"
            />
          </>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-orange-500" />
            Upcoming Exams
          </CardTitle>
          <CardDescription>Prepare for these upcoming examinations</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : data?.upcomingExams && data.upcomingExams.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Exam Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Days Left</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.upcomingExams.map((exam) => {
                    const daysUntil = getDaysUntil(exam.startDate);
                    return (
                      <TableRow key={exam.id} data-testid={`row-exam-${exam.id}`}>
                        <TableCell className="font-medium">{exam.name}</TableCell>
                        <TableCell>{getExamTypeBadge(exam.examType)}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                            {formatDateRange(exam.startDate, exam.endDate)}
                          </div>
                        </TableCell>
                        <TableCell>
                          {daysUntil !== null && (
                            <Badge
                              className={
                                daysUntil <= 3
                                  ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                                  : daysUntil <= 7
                                  ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"
                                  : "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                              }
                            >
                              <Clock className="h-3 w-3 mr-1" />
                              {daysUntil === 0 ? "Today" : daysUntil === 1 ? "Tomorrow" : `${daysUntil} days`}
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          {exam.isPublished ? (
                            <Badge className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                              Published
                            </Badge>
                          ) : (
                            <Badge variant="secondary">Draft</Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium">No Upcoming Exams</p>
              <p className="text-sm">Check back later for scheduled examinations</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-green-500" />
            Past Exams
          </CardTitle>
          <CardDescription>Completed examinations</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : data?.pastExams && data.pastExams.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Exam Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Description</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.pastExams.map((exam) => (
                    <TableRow key={exam.id} data-testid={`row-past-exam-${exam.id}`}>
                      <TableCell className="font-medium">{exam.name}</TableCell>
                      <TableCell>{getExamTypeBadge(exam.examType)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          {formatDateRange(exam.startDate, exam.endDate)}
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {exam.description || "-"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium">No Past Exams</p>
              <p className="text-sm">Completed exams will appear here</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            My Subjects
          </CardTitle>
          <CardDescription>Subjects in your class</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Skeleton key={i} className="h-12" />
              ))}
            </div>
          ) : data?.subjects && data.subjects.length > 0 ? (
            <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-3" data-testid="subjects-grid">
              {data.subjects.map((subject) => (
                <div
                  key={subject.id}
                  className="flex items-center justify-between p-3 rounded-md border"
                  data-testid={`card-subject-${subject.id}`}
                >
                  <div>
                    <p className="font-medium">{subject.name}</p>
                    <p className="text-sm text-muted-foreground">{subject.code}</p>
                  </div>
                  <BookOpen className="h-4 w-4 text-muted-foreground" />
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No subjects assigned</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
