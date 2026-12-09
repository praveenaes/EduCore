import { TeacherDashboardStatisticsDTO } from "@/application/dto/dashboard/dashboardDtos";

export interface IGetTeacherDashboardUseCase {
  execute(userId: string): Promise<TeacherDashboardStatisticsDTO>;
}
