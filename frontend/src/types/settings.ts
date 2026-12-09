export interface OrganizationSettings {
  name: string;
  logoPath: string;
}

export interface PublicLandingData {
  organization: {
    name: string;
    logoPath: string;
  };
  stats: {
    activeStudents: number;
    activeTeachers: number;
    activeBatches: number;
    activeCenters: number;
    totalPrograms: number;
    totalCourses: number;
    totalAttendanceRecords: number;
    attendanceRate: number;
    assessmentsConducted: number;
    homeworkAssigned: number;
  };
  monthlyAttendanceTrend: Array<{
    month: string;
    rate: number;
  }>;
  programs: Array<{
    id: string;
    name: string;
    code: string;
    description: string;
  }>;
  courses: Array<{
    id: string;
    name: string;
    code: string;
    description: string;
    durationMonths: number;
    levelName: string;
    levelCount: number;
    programName: string;
  }>;
  centers: Array<{
    id: string;
    name: string;
    code: string;
    city: string;
    state: string;
    phone: string;
    email: string;
  }>;
}

export interface MySettingsResponse {
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
  };
  profile?: {
    id: string;
    firstName: string;
    lastName: string;
    photo?: string;
    admissionNumber?: string;
    employeeId?: string;
    phone?: string;
    email?: string;
  };
}
