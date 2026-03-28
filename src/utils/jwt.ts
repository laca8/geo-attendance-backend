import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { UserRole } from '../entities/User';

export interface JwtPayload {
  sub: string;       // user id
  email: string;
  username: string;
  role: UserRole;
  iat?: number;
  exp?: number;
}

export function signToken(payload: Omit<JwtPayload, 'iat' | 'exp'>): string {
  return jwt.sign(payload, env.jwt.secret, {
    expiresIn: env.jwt.expiresIn as jwt.SignOptions['expiresIn'],
  });
}

export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, env.jwt.secret) as JwtPayload;
}
