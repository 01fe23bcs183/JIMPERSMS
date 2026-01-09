import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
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
  Award,
  TrendingUp,
  BookOpen,
  FileText,
  XCircle,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

interface ExamResult {
  id: string;
  examId: string;
  studentId: string;
  subjectId: string;
  marksObtained: string | null;
  isAbsent: boolean;
  remarks?: string;
  examName: string;
  examType: string;
  subjectName: string;
}

interface MyResultsData {
  student: {
    id: string;
    firstName: string;
    lastName: string;
  };
  results: ExamResult[];
  summary: {
    totalExams: number;
    totalSubjects: number;
    avgPercentage: number;
  };
}

export default function ResultsPage() {
  const { data, isLoading, error } = useQuery<MyResultsData>({
    queryKey: ["/api/student/my-results"],
  });

  const getGradeBadge = (marks: number | null, isAbsent: boolean) => {
    if (isAbsent) {
      return (
        <Badge variant="destructive">
          <AlertCircle className="h-3 w-3 mr-1" />
          Absent
        </Badge>
      );
    }
    if (marks === null) {
      return <Badge variant="secondary">Pending</Badge>;
    }
    if (marks >= 90) {
      return <Badge className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">A+</Badge>;
    }
    if (marks >= 80) {
      return <Badge className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">A</Badge>;
    }
    if (marks >= 70) {
      return <Badge className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">B+</Badge>;
    }
    if (marks >= 60) {
      return <Badge className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">B</Badge>;
    }
    if (marks >= 50) {
      return <Badge className="bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400">C</Badge>;
    }
    if (marks >= 33) {
      return <Badge className="bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400">D</Badge>;
    }
    return <Badge variant="destructive">F</Badge>;
  };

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

  const getSubjectWisePerformance = () => {
    if (!data?.results) return [];
    const subjectMap: Record<string, { name: string; totalMarks: number; count: number }> = {};
    data.results.forEach((result) => {
      if (!result.isAbsent && result.marksObtained) {
        if (!subjectMap[result.subjectId]) {
          subjectMap[result.subjectId] = {
            name: result.subjectName,
            totalMarks: 0,
            count: 0,
          };
        }
        subjectMap[result.subjectId].totalMarks += parseFloat(result.marksObtained);
        subjectMap[result.subjectId].count += 1;
      }
    });
    return Object.values(subjectMap).map((subject) => ({
      name: subject.name,
      avgMarks: Math.round(subject.totalMarks / subject.count),
    }));
  };

  const subjectPerformance = getSubjectWisePerformance();

  if (error) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <XCircle className="h-12 w-12 mx-auto text-red-500 mb-4" />
          <h2 className="text-xl font-semibold mb-2">Unable to Load Results</h2>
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
            <Award className="h-7 w-7" />
            My Results
          </h1>
          <p className="text-muted-foreground">
            {data?.student ? `${data.student.firstName} ${data.student.lastName}` : "View your exam results"}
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
              title="Total Exams"
              value={data?.summary.totalExams || 0}
              icon={FileText}
              description="Exams attempted"
              iconClassName="bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400"
            />
            <StatCard
              title="Subjects"
              value={data?.summary.totalSubjects || 0}
              icon={BookOpen}
              description="With results"
              iconClassName="bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400"
            />
            <StatCard
              title="Avg Percentage"
              value={`${data?.summary.avgPercentage || 0}%`}
              icon={TrendingUp}
              description="Overall performance"
              iconClassName="bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400"
            />
            <StatCard
              title="Grade"
              value={
                (data?.summary.avgPercentage || 0) >= 90
                  ? "A+"
                  : (data?.summary.avgPercentage || 0) >= 80
                  ? "A"
                  : (data?.summary.avgPercentage || 0) >= 70
                  ? "B+"
                  : (data?.summary.avgPercentage || 0) >= 60
                  ? "B"
                  : (data?.summary.avgPercentage || 0) >= 50
                  ? "C"
                  : (data?.summary.avgPercentage || 0) >= 33
                  ? "D"
                  : "F"
              }
              icon={Award}
              description="Overall grade"
              iconClassName="bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400"
            />
          </>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Exam Results
            </CardTitle>
            <CardDescription>Subject-wise marks and grades</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : data?.results && data.results.length > 0 ? (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Exam</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Subject</TableHead>
                      <TableHead className="text-center">Marks</TableHead>
                      <TableHead>Grade</TableHead>
                      <TableHead>Remarks</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.results.map((result) => {
                      const marks = result.marksObtained ? parseFloat(result.marksObtained) : null;
                      return (
                        <TableRow key={result.id} data-testid={`row-result-${result.id}`}>
                          <TableCell className="font-medium">{result.examName}</TableCell>
                          <TableCell>{getExamTypeBadge(result.examType)}</TableCell>
                          <TableCell>{result.subjectName}</TableCell>
                          <TableCell className="text-center">
                            {result.isAbsent ? (
                              <span className="text-muted-foreground">-</span>
                            ) : marks !== null ? (
                              <span className="font-mono font-semibold">{marks}/100</span>
                            ) : (
                              <span className="text-muted-foreground">Pending</span>
                            )}
                          </TableCell>
                          <TableCell>{getGradeBadge(marks, result.isAbsent)}</TableCell>
                          <TableCell className="text-muted-foreground">{result.remarks || "-"}</TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <Award className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="text-lg font-medium">No Results Available</p>
                <p className="text-sm">Your exam results will appear here once published</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Subject Performance
            </CardTitle>
            <CardDescription>Average marks by subject</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="space-y-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-2 w-full" />
                  </div>
                ))}
              </div>
            ) : subjectPerformance.length > 0 ? (
              <div className="space-y-4" data-testid="subject-performance">
                {subjectPerformance.map((subject, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">{subject.name}</span>
                      <span className="text-sm font-mono">{subject.avgMarks}%</span>
                    </div>
                    <Progress
                      value={subject.avgMarks}
                      className={`h-2 ${
                        subject.avgMarks >= 75
                          ? "[&>div]:bg-green-500"
                          : subject.avgMarks >= 50
                          ? "[&>div]:bg-yellow-500"
                          : "[&>div]:bg-red-500"
                      }`}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No performance data available</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Grade Legend</CardTitle>
          <CardDescription>Understanding your grades</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-2 md:grid-cols-4 lg:grid-cols-7">
            <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-md">
              <span className="font-medium">A+ (90-100)</span>
              <CheckCircle className="h-4 w-4 text-green-600" />
            </div>
            <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-md">
              <span className="font-medium">A (80-89)</span>
              <CheckCircle className="h-4 w-4 text-green-600" />
            </div>
            <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 rounded-md">
              <span className="font-medium">B+ (70-79)</span>
              <CheckCircle className="h-4 w-4 text-blue-600" />
            </div>
            <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 rounded-md">
              <span className="font-medium">B (60-69)</span>
              <CheckCircle className="h-4 w-4 text-blue-600" />
            </div>
            <div className="flex items-center justify-between p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-md">
              <span className="font-medium">C (50-59)</span>
              <AlertCircle className="h-4 w-4 text-yellow-600" />
            </div>
            <div className="flex items-center justify-between p-3 bg-orange-50 dark:bg-orange-900/20 rounded-md">
              <span className="font-medium">D (33-49)</span>
              <AlertCircle className="h-4 w-4 text-orange-600" />
            </div>
            <div className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-900/20 rounded-md">
              <span className="font-medium">F (Below 33)</span>
              <XCircle className="h-4 w-4 text-red-600" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
