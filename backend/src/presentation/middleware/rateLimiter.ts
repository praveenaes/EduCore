import rateLimit, { Options } from "express-rate-limit";
import { Request } from "express";

type LimiterConfig = {
  windowMs: number;
  limit: number;
  message: string;
  skip?: Options["skip"];
};

const createLimiter = ({ windowMs, limit, message, skip }: LimiterConfig) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    skip,
    message: {
      success: false,
      message,
    },
  });

// 100 requests per 60 seconds across /api/* (excluding Razorpay webhook)
export const globalApiLimiter = createLimiter({
  windowMs: 60 * 1000,
  limit: 100,
  skip: (req: Request) => req.originalUrl.startsWith("/api/fees/webhook"),
  message: "Too many requests. Please slow down and try again in a minute.",
});

// 15 attempts per 5 minutes for login, forgot-password, OTP, and password reset
export const authLimiter = createLimiter({
  windowMs: 5 * 60 * 1000,
  limit: 15,
  message: "Too many authentication attempts. Please try again after 5 minutes.",
});

// 10 requests per 60 seconds for payment initialization and confirmation
export const paymentLimiter = createLimiter({
  windowMs: 60 * 1000,
  limit: 10,
  message: "Too many payment attempts. Please wait a minute before trying again.",
});

// 20 messages per 60 seconds for chat / AI tutor messages
export const chatMessageLimiter = createLimiter({
  windowMs: 60 * 1000,
  limit: 20,
  message: "You are sending messages too quickly. Please wait a moment.",
});
