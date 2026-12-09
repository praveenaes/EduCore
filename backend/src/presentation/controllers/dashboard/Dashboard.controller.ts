import { Request, Response } from "express";
import { injectable, inject } from "inversify";
import { TYPES } from "@/config/di/types";
import { IGetAdminDashboardUseCase } from "@/application/ports/use-cases/dashboard/IGetAdminDashboardUseCase";
import { IGetStudentDashboardUseCase } from "@/application/ports/use-cases/dashboard/IGetStudentDashboardUseCase";
import { IGetTeacherDashboardUseCase } from "@/application/ports/use-cases/dashboard/IGetTeacherDashboardUseCase";
import { ResponseHelper } from "@/presentation/helpers/ResponseHelper";
import { AuthenticatedRequest } from "@/presentation/middleware/authMiddleware";
import { UserRole } from "@/domain/enums/UserRole";
import { ForbiddenError } from "@/shared/errors/AppError";

@injectable()
export class DashboardController {
  constructor(
    @inject(TYPES.GetAdminDashboardUseCase)
    private _getAdminDashboardUseCase: IGetAdminDashboardUseCase,
    @inject(TYPES.GetStudentDashboardUseCase)
    private _getStudentDashboardUseCase: IGetStudentDashboardUseCase,
    @inject(TYPES.GetTeacherDashboardUseCase)
    private _getTeacherDashboardUseCase: IGetTeacherDashboardUseCase
  ) {}

  getAdminDashboard = async (_req: Request, res: Response): Promise<void> => {
    const stats = await this._getAdminDashboardUseCase.execute();
    ResponseHelper.success(res, "Admin dashboard statistics retrieved successfully", stats, 200);
  };

  getStudentDashboard = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    if (req.user?.role?.toUpperCase() !== UserRole.STUDENT) {
      throw new ForbiddenError("Access forbidden. Students only.");
    }
    const stats = await this._getStudentDashboardUseCase.execute(req.user.id);
    ResponseHelper.success(res, "Student dashboard statistics retrieved successfully", stats, 200);
  };

  getTeacherDashboard = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    if (req.user?.role?.toUpperCase() !== UserRole.TEACHER) {
      throw new ForbiddenError("Access forbidden. Teachers only.");
    }
    const stats = await this._getTeacherDashboardUseCase.execute(req.user.id);
    ResponseHelper.success(res, "Teacher dashboard statistics retrieved successfully", stats, 200);
  };
}
