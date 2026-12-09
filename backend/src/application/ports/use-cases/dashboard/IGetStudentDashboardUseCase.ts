import { StudentDashboardStatisticsDTO } from "@/application/dto/dashboard/dashboardDtos";

export interface IGetStudentDashboardUseCase {
  execute(userId: string): Promise<StudentDashboardStatisticsDTO>;
}
