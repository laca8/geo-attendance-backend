import { UserRepository } from '../repositories/UserRepository';
import { User, UserRole } from '../entities/User';
import { signToken } from '../utils/jwt';
import {
  UnauthorizedError,
  ConflictError,
  NotFoundError,
  ForbiddenError,
} from '../utils/AppError';

export interface RegisterDto {
  name: string;
  username: string;
  email: string;
  password: string;
  role?: UserRole;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface AuthResult {
  user: Omit<User, 'password'>;
  token: string;
}

export class AuthService {
  async register(dto: RegisterDto): Promise<AuthResult> {
    const emailExists = await UserRepository.findByEmail(dto.email);
    if (emailExists) throw new ConflictError('Email already registered');

    const usernameExists = await UserRepository.findByUsername(dto.username);
    if (usernameExists) throw new ConflictError('Username already taken');

    const user = UserRepository.create({
      name: dto.name,
      username: dto.username.toLowerCase(),
      email: dto.email.toLowerCase(),
      password: dto.password,
      role: dto.role ?? UserRole.EMPLOYEE,
    });

    await UserRepository.save(user);

    const token = signToken({ sub: user.id, email: user.email, username: user.username, role: user.role });
    return { user: user.toJSON() as Omit<User, 'password'>, token };
  }

  async login(dto: LoginDto): Promise<AuthResult> {
    const user = await UserRepository.findByEmailWithPassword(dto.email);
    if (!user) throw new UnauthorizedError('Invalid email or password');
    if (!user.isActive) throw new ForbiddenError('Account has been deactivated. Contact HR.');

    const valid = await user.comparePassword(dto.password);
    if (!valid) throw new UnauthorizedError('Invalid email or password');

    const token = signToken({ sub: user.id, email: user.email, username: user.username, role: user.role });
    return { user: user.toJSON() as Omit<User, 'password'>, token };
  }

  async getProfile(userId: string): Promise<User> {
    const user = await UserRepository.findByIdActive(userId);
    if (!user) throw new NotFoundError('User');
    return user;
  }
}

export const authService = new AuthService();
