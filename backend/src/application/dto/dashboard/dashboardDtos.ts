export interface AdminDashboardStatisticsDTO {
  overview: {
    totalStudents: number;
    activeStudents: number;
    totalTeachers: number;
    activeTeachers: number;
    totalBatches: number;
    activeBatches: number;
    totalCenters: number;
    totalCourses: number;
    totalPrograms: number;
  };
  financial: {
    totalAssigned: number;
    totalCollected: number;
    totalPending: number;
    totalRefunded: number;
    completedCount: number;
    pendingCount: number;
    overdueCount: number;
    refundedCount: number;
    pendingRefundRequests: number;
    collectionRate: number;
    statusBreakdown: Array<{
      status: string;
      count: number;
      amount: number;
    }>;
  };
  monthlyTrends: Array<{
    month: string;
    revenue: number;
    admissions: number;
  }>;
  centerDistribution: Array<{
    centerId: string;
    centerName: string;
    studentCount: number;
    batchCount: number;
    percentage: number;
  }>;
  recentAdmissions: Array<{
    id: string;
    name: string;
    admissionNumber: string;
    batchName?: string;
    createdAt: string;
    photo?: string;
  }>;
  upcomingAssessments: Array<{
    id: string;
    title: string;
    courseName?: string;
    batchName?: string;
    examDate: string;
    startTime: string;
    endTime: string;
  }>;
  growth: {
    newAdmissionsLast30Days: number;
    newTeachersLast30Days: number;
    pendingLeavesCount: number;
  };
}

export interface StudentDashboardStatisticsDTO {
  profile: {
    name: string;
    admissionNumber: string;
    admissionDate: string;
    photo?: string;
    isActive: boolean;
    batchName: string;
  };
  attendance: {
    currentMonthDays: number;
    presentDays: number;
    partialDays: number;
    absentDays: number;
    percentage: number;
    recentLeaves: number;
    pendingLeaves: number;
    monthlyTrend: Array<{
      month: string;
      percentage: number;
      present: number;
      total: number;
    }>;
  };
  homework: {
    total: number;
    pending: number;
    submitted: number;
    verified: number;
    redo: number;
    late: number;
    completionRate: number;
    statusBreakdown: Array<{ status: string; count: number }>;
  };
  assessments: {
    totalResults: number;
    averageMarks: number;
    passRate: number;
    passedCount: number;
    upcomingCount: number;
    recentScores: Array<{
      title: string;
      marksObtained: number;
      maxMarks: number;
      percentage: number;
      isPassed: boolean;
    }>;
  };
  financial: {
    totalFees: number;
    completedCount: number;
    pendingCount: number;
    overdueCount: number;
    refundedCount: number;
    totalAmount: number;
    paidAmount: number;
    pendingAmount: number;
    paymentRate: number;
  };
  recentActivity: {
    homeworkLast30Days: number;
    attendanceLast30Days: number;
    assessmentsLast30Days: number;
  };
}

export interface TeacherDashboardStatisticsDTO {
  profile: {
    name: string;
    employeeId: string;
    experience: number;
    specializations: string;
    qualifications: string;
    isActive: boolean;
  };
  overview: {
    totalStudents: number;
    inChargeBatchesCount: number;
    assignedSubjectsCount: number;
    totalCourses: number;
  };
  homeworkManagement: {
    totalAssigned: number;
    pendingReviews: number;
    pendingExtensions: number;
    completionRate: number;
    statusBreakdown: Array<{ status: string; count: number }>;
  };
  batchAttendance: Array<{
    batchId: string;
    batchName: string;
    studentCount: number;
    attendanceRate: number;
  }>;
  pendingActions: {
    pendingLeaveRequests: number;
    pendingHomeworkReviews: number;
    pendingExtensions: number;
    upcomingAssessments: number;
  };
  recentActivity: {
    newStudentsLast30Days: number;
    homeworkAssignedLast30Days: number;
    assessmentsLast30Days: number;
  };
}
