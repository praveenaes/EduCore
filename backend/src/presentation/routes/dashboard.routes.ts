import { Router } from "express";
import { Container } from "inversify";
import { TYPES } from "@/config/di/types";
import { DashboardController } from "@/presentation/controllers/dashboard/Dashboard.controller";
import { authenticateAdmin, authenticateUser } from "../middleware/authMiddleware";
import { asyncHandler } from "@/presentation/helpers/asyncHandler";
import { API_ROUTES } from "@/config/routes.config";

export const getDashboardRoutes = (container: Container): Router => {
  const router = Router();
  const dashboardController = container.get<DashboardController>(TYPES.DashboardController);

  router.get(
    API_ROUTES.DASHBOARD.STUDENT,
    authenticateUser,
    asyncHandler(dashboardController.getStudentDashboard.bind(dashboardController))
  );

  router.get(
    API_ROUTES.DASHBOARD.TEACHER,
    authenticateUser,
    asyncHandler(dashboardController.getTeacherDashboard.bind(dashboardController))
  );

  router.use(authenticateAdmin);

  router.get(
    API_ROUTES.DASHBOARD.ADMIN,
    asyncHandler(dashboardController.getAdminDashboard.bind(dashboardController))
  );

  return router;
};
