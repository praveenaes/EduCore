import { AdminDashboardStatisticsDTO } from "@/application/dto/dashboard/dashboardDtos";

export interface IGetAdminDashboardUseCase {
  execute(): Promise<AdminDashboardStatisticsDTO>;
}
