import axiosInstance from "../api/axiosInstance";
import type {
  AdminDashboardData,
  StudentDashboardData,
  TeacherDashboardData,
} from "../types/dashboard";

export const getAdminDashboardStatisticsApi = () => {
  return axiosInstance.get<{ success: boolean; data: AdminDashboardData }>(
    "/dashboard/admin"
  );
};

export const getStudentDashboardStatisticsApi = () => {
  return axiosInstance.get<{ success: boolean; data: StudentDashboardData }>(
    "/dashboard/student"
  );
};

export const getTeacherDashboardStatisticsApi = () => {
  return axiosInstance.get<{ success: boolean; data: TeacherDashboardData }>(
    "/dashboard/teacher"
  );
};
