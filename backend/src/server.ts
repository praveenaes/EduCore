import "reflect-metadata";
import http from "http";
import express from "express";
import mongoose from "mongoose";
import cookieParser from "cookie-parser";
import cors from "cors";
import helmet from "helmet";
import { Server as SocketIOServer } from "socket.io";
import { ENV, validateRequiredEnv } from "@/config/env.config";
import routes from "@/presentation/routes/index";
import { logger, morganMiddleware } from "@/infra/logger/logger";
import { globalErrorHandler } from "@/presentation/middleware/globalErrorHandler";
import { globalApiLimiter } from "@/presentation/middleware/rateLimiter";
import { container } from "@/config/di/container";
import { TYPES } from "@/config/di/types";
import { IAuthService } from "@/application/ports/services/IAuthService";
import { IChatMessageRepository } from "@/domain/repositories/IChatMessageRepository";
import { SocketNotificationService } from "@/infra/services/SocketNotificationService";
import { SocketChatService } from "@/infra/services/SocketChatService";

const app = express();
app.set("trust proxy", 1);
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

app.use(
  cors({
    origin: ENV.CLIENT_URL,
    credentials: true,
  })
);
app.use(
  express.json({
    limit: '10mb',
    verify: (req: any, _res, buf) => {
      req.rawBody = buf;
    },
  })
);
app.use(express.urlencoded({ limit: '10mb', extended: true }));
app.use(cookieParser());
app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use(morganMiddleware);

app.use((req, res, next) => {
  logger.info(`${req.method} ${req.url}`);
  next();
});

app.use("/api", globalApiLimiter, routes);
app.use(globalErrorHandler);

const httpServer = http.createServer(app);

//Socket.IO server instance
const allowedSocketOrigins =
  ENV.NODE_ENV === "production"
    ? ENV.CLIENT_URL
      ? [ENV.CLIENT_URL]
      : []
    : [ENV.CLIENT_URL || "http://localhost:5173", "http://localhost:5173", "http://127.0.0.1:5173"];

const io = new SocketIOServer(httpServer, {
  cors: {
    origin: allowedSocketOrigins,
    credentials: true,
  },
});

//socket authentication
io.use((socket, next) => {
  let token =
    (socket.handshake.auth?.token as string) ||
    (socket.handshake.query?.token as string) ||
    (socket.handshake.headers?.authorization as string);

  if (token && token.startsWith("Bearer ")) {
    token = token.slice(7).trim();
  }

  if (!token) {
    return next(new Error("Authentication required"));
  }

  try {
    const authService = container.get<IAuthService>(TYPES.AuthService);
    const payload = authService.verifyToken(token, "access");
    if (!payload) {
      return next(new Error("Invalid token"));
    }
    socket.data.user = payload;
    next();
  } catch (err) {
    next(new Error("Authentication failed"));
  }
});

//after client successfully connects to the Socket.IO server
io.on("connection", (socket) => {
  const userId = socket.data.user?.userId;//personal room
  if (userId) {
    socket.join(`user:${userId}`);
    logger.info(`Notification socket connected for user: ${userId}`);
  }

  socket.on("chat:join", (groupId: string) => {
    if (groupId) {
      socket.join(`chat:group:${groupId}`);
    }
  });

  socket.on("chat:leave", (groupId: string) => {//remove their socket connection
    if (groupId) {
      socket.leave(`chat:group:${groupId}`);
    }
  });

  socket.on("chat:typing", (data: { groupId: string; isTyping: boolean }) => {//broadcasts the typing statu
    if (data?.groupId && userId) {
      socket.to(`chat:group:${data.groupId}`).emit("chat:typing", {
        groupId: data.groupId,
        userId,
        isTyping: data.isTyping
      });
    }
  });

  socket.on("chat:mark_read", async (groupId: string) => {
    if (groupId && userId) {
      try {
        const messageRepo = container.get<IChatMessageRepository>(TYPES.ChatMessageRepository);
        await messageRepo.markAsReadByGroup(groupId, userId);
      } catch (err) {
        logger.warn(`Failed to mark group ${groupId} read for user ${userId}:`, { err });
      }
    }
  });
});

SocketNotificationService.setServer(io);
SocketChatService.setServer(io);

const bootstrap = async () => {
  try {
    validateRequiredEnv();
    logger.info("Connecting to MongoDB...");
    await mongoose.connect(ENV.MONGODB_URI || "");
    logger.info("MongoDB connected successfully.");

    const port = ENV.PORT;
    httpServer.listen(port, () => {
      logger.info(`Server is running in ${ENV.NODE_ENV} mode on port ${port}`);
    });

    const shutdown = (signal: string) => {
      logger.info(`${signal} received. Closing server gracefully...`);
      io.close();
      httpServer.close(async () => {
        await mongoose.connection.close();
        process.exit(0);
      });
      setTimeout(() => process.exit(1), 10000).unref();
    };

    process.on("SIGTERM", () => shutdown("SIGTERM"));
    process.on("SIGINT", () => shutdown("SIGINT"));
  } catch (error) {
    logger.error("Bootstrapping failed:", { error });
    process.exit(1);
  }
};

bootstrap();
