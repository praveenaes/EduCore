import { injectable } from "inversify";
import bcrypt from "bcryptjs";
import jwt, { SignOptions, JwtPayload } from "jsonwebtoken";
import { Response } from "express";
import { IAuthService } from "@/application/ports/services/IAuthService";
import { ENV } from "@/config/env.config";
import {
  setRefreshTokenCookie,
  clearRefreshTokenCookie,
} from "@/presentation/helpers/cookieUtils";

@injectable()
export class JwtAuthService implements IAuthService {
  private getJwtSecret(): string {
    if (!ENV.JWT_SECRET) {
      throw new Error("JWT_SECRET environment variable is required.");
    }
    return ENV.JWT_SECRET;
  }

  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 10);
  }

  async comparePassword(password: string, hashed: string): Promise<boolean> {
    return bcrypt.compare(password, hashed);
  }

  generateAccessToken(userId: string, email: string, role: string): string {
    return jwt.sign(
      { userId, email, role, purpose: "access" },
      this.getJwtSecret(),
      {
        expiresIn: ENV.JWT_ACCESS_EXPIRATION as SignOptions["expiresIn"],
      }
    );
  }

  generateRefreshToken(userId: string, email: string, role: string): string {
    return jwt.sign(
      { userId, email, role, purpose: "refresh" },
      this.getJwtSecret(),
      {
        expiresIn: ENV.JWT_REFRESH_EXPIRATION as SignOptions["expiresIn"],
      }
    );
  }

  generateResetToken(email: string, role: string): string {
    return jwt.sign(
      { email, role, purpose: "password-reset" },
      this.getJwtSecret(),
      {
        expiresIn: ENV.RESET_PASS_TOKEN_EXPIRY as SignOptions["expiresIn"],
      }
    );
  }

  generateEmailChangeToken(userId: string, email: string): string {
    return jwt.sign(
      { userId, email, purpose: "email-change" },
      this.getJwtSecret(),
      {
        expiresIn: "15m",
      }
    );
  }

  verifyToken(token: string, expectedPurpose?: string): JwtPayload | null {
    try {
      const decoded = jwt.verify(token, this.getJwtSecret());
      if (typeof decoded === "string") return null;
      if (expectedPurpose && decoded.purpose !== expectedPurpose) {
        return null;
      }
      return decoded;
    } catch {
      return null;
    }
  }

  setCookies(res: Response, accessToken: string, refreshToken: string): void {
    setRefreshTokenCookie(res, refreshToken);
  }

  clearCookies(res: Response): void {
    clearRefreshTokenCookie(res);
  }
}
