import { BadRequestException, Body, CanActivate, Controller, ExecutionContext, ForbiddenException,
  Get, HttpCode, Post, Req, Res, UnauthorizedException, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { Role } from '@prisma/client';
import * as argon2 from 'argon2';
import { createHash, randomBytes } from 'crypto';
import type { Request, Response } from 'express';
import { z } from 'zod';
import { db } from './db';

const DAYS_14 = 14 * 24 * 3600 * 1000;
const sha = (t: string) => createHash('sha256').update(t).digest('hex');
const cookie = () => ({ httpOnly: true, sameSite: 'lax' as const, path: '/',
  secure: process.env.NODE_ENV === 'production' });
const Credentials = z.object({ email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8).max(200) });
const Register = Credentials.extend({ age15: z.literal(true), uiLang: z.enum(['ru', 'uk', 'cs', 'en']) });

function parse<T extends z.ZodTypeAny>(schema: T, body: unknown): z.infer<T> {
  const r = schema.safeParse(body);
  if (!r.success) throw new BadRequestException(r.error.issues.map(i => i.path.join('.')));
  return r.data;
}

async function startSession(userId: string, res: Response) {
  const token = randomBytes(32).toString('hex');
  await db.session.create({ data: { tokenHash: sha(token), userId, expiresAt: new Date(Date.now() + DAYS_14) } });
  res.cookie('session', token, { ...cookie(), maxAge: DAYS_14 });
}

export function requireRole(...roles: Role[]) {
  class RoleGuard implements CanActivate {
    async canActivate(ctx: ExecutionContext) {
      const req = ctx.switchToHttp().getRequest();
      const token = req.cookies?.session;
      if (!token) throw new UnauthorizedException();
      const s = await db.session.findUnique({ where: { tokenHash: sha(token) }, include: { user: true } });
      if (!s || s.expiresAt < new Date() || s.user.status !== 'active') throw new UnauthorizedException();
      if (roles.length && !roles.includes(s.user.role)) throw new ForbiddenException();
      req.user = s.user;
      return true;
    }
  }
  return RoleGuard;
}

@Controller()
export class AuthController {
  @Post('auth/register') @Throttle({ default: { limit: 5, ttl: 60000 } })
  async register(@Body() body: unknown, @Res({ passthrough: true }) res: Response) {
    if (process.env.REGISTRATION_ENABLED !== 'true') throw new ForbiddenException('registration_disabled');
    const { email, password, uiLang } = parse(Register, body);
    if (await db.user.findUnique({ where: { email } })) throw new BadRequestException('registration_failed');
    const user = await db.user.create({ data: { email, uiLang,
      passwordHash: await argon2.hash(password), consents: { create: { type: 'age15' } } } });
    await startSession(user.id, res);
    return { ok: true };
  }

  @Post('auth/login') @HttpCode(200) @Throttle({ default: { limit: 5, ttl: 60000 } })
  async login(@Body() body: unknown, @Res({ passthrough: true }) res: Response) {
    const { email, password } = parse(Credentials, body);
    const user = await db.user.findUnique({ where: { email } });
    if (!user || user.status !== 'active' || !(await argon2.verify(user.passwordHash, password)))
      throw new UnauthorizedException();
    await startSession(user.id, res);
    return { ok: true };
  }

  @Post('auth/logout') @HttpCode(200)
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    if (req.cookies?.session) await db.session.deleteMany({ where: { tokenHash: sha(req.cookies.session) } });
    res.clearCookie('session', cookie());
    return { ok: true };
  }

  @Get('me') @UseGuards(requireRole())
  me(@Req() req: any) {
    const { id, email, role, uiLang, level } = req.user;
    return { id, email, role, uiLang, level };
  }

  @Get('admin/stats') @UseGuards(requireRole('admin'))
  async stats() {
    return { users: await db.user.count() };
  }
}
