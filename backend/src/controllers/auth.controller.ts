import { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { hashPassword, comparePassword } from "../utils/password";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../utils/jwt";
import { env } from "../config/env";
import { AppError } from "../middleware/error";
import { SignOptions } from "jsonwebtoken";
import { sendEmail } from "../utils/email";

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(["PROJECT_MANAGER", "TEAM_LEAD", "TEAM_MEMBER"]).default("TEAM_MEMBER"),
  teamId: z.string().uuid().optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
  rememberMe: z.boolean().optional(),
});

function refreshCookieOptions(days: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    maxAge: days * 24 * 60 * 60 * 1000,
    path: "/api/auth",
  };
}

async function issueTokens(res: Response, user: { id: string; role: string; teamId: string | null }, rememberMe = true) {
  const accessToken = signAccessToken({ sub: user.id, role: user.role, teamId: user.teamId });
  const refreshToken = signRefreshToken(user.id);

  const days = rememberMe ? env.refreshTokenTtlDays : 1;
  await prisma.refreshToken.create({
    data: {
      token: refreshToken,
      userId: user.id,
      expiresAt: new Date(Date.now() + days * 24 * 60 * 60 * 1000),
    },
  });

  res.cookie("refreshToken", refreshToken, refreshCookieOptions(days));
  return accessToken;
}

export async function register(req: Request, res: Response) {
  const body = registerSchema.parse(req.body);

  const existing = await prisma.user.findUnique({ where: { email: body.email } });
  if (existing) throw new AppError("An account with this email already exists", 409);

  const passwordHash = await hashPassword(body.password);
  const user = await prisma.user.create({
    data: {
      name: body.name,
      email: body.email,
      passwordHash,
      role: body.role,
      teamId: body.teamId,
      availability: { create: { status: "AVAILABLE" } },
    },
  });

  const accessToken = await issueTokens(res, user);
  res.status(201).json({
    accessToken,
    user: { id: user.id, name: user.name, email: user.email, role: user.role, teamId: user.teamId },
  });
}

export async function login(req: Request, res: Response) {
  const body = loginSchema.parse(req.body);

  const user = await prisma.user.findUnique({ where: { email: body.email } });
  if (!user) throw new AppError("Invalid email or password", 401);

  const valid = await comparePassword(body.password, user.passwordHash);
  if (!valid) throw new AppError("Invalid email or password", 401);

  const accessToken = await issueTokens(res, user, body.rememberMe ?? true);
  res.json({
    accessToken,
    user: { id: user.id, name: user.name, email: user.email, role: user.role, teamId: user.teamId },
  });
}

export async function refresh(req: Request, res: Response) {
  const token = req.cookies?.refreshToken;
  if (!token) throw new AppError("No refresh token", 401);

  const stored = await prisma.refreshToken.findUnique({ where: { token } });
  if (!stored || stored.expiresAt < new Date()) {
    throw new AppError("Refresh token expired, please sign in again", 401);
  }

  const payload = verifyRefreshToken(token);
  const user = await prisma.user.findUniqueOrThrow({ where: { id: payload.sub } });

  const accessToken = signAccessToken({ sub: user.id, role: user.role, teamId: user.teamId });
  res.json({ accessToken });
}

export async function logout(req: Request, res: Response) {
  const token = req.cookies?.refreshToken;
  if (token) {
    await prisma.refreshToken.deleteMany({ where: { token } });
  }
  res.clearCookie("refreshToken", { path: "/api/auth" });
  res.status(204).send();
}

// "Forgot password" — mock implementation. In production this would email a
// signed, expiring reset link via a transactional email provider.
export async function forgotPassword(req: Request, res: Response) {
  const { email } = z.object({ email: z.string().email() }).parse(req.body);
  const user = await prisma.user.findUnique({ where: { email } });

  if (user) {
    // Short-lived token identifying the user. Note: there is currently no
    // /reset-password endpoint or frontend page that consumes this token —
    // this sends a real email, but completing the reset flow (verifying
    // the token + setting a new password) is a separate next step.
    const jwt = await import("jsonwebtoken");
    const resetToken = jwt.sign({ sub: user.id }, env.jwtAccessSecret, {
      expiresIn: "1h",
    } as SignOptions);
    const appUrl = process.env.CLIENT_ORIGIN ?? "http://localhost:5173";

    await sendEmail({
      to: user.email,
      subject: "Reset your Pulse password",
      html: `
        <p>Hi ${user.name},</p>
        <p>Someone requested a password reset for your Pulse account. If this was you, click below:</p>
        <p><a href="${appUrl}/reset-password?token=${resetToken}">Reset your password</a></p>
        <p>If you didn't request this, you can safely ignore this email.</p>
      `,
    });
  }

  res.json({ message: "If that email exists, a reset link has been sent." });
}