import { UserRepository } from '../repositories/UserRepository';
import { SettingRepository } from '../repositories/SettingRepository';
import { User, UserRole } from '../entities/User';
import { AttendanceSetting } from '../entities/AttendanceSetting';
import { NotFoundError, ConflictError, ForbiddenError } from '../utils/AppError';

export interface CreateUserDto {
  name: string;
  username: string;
  email: string;
  password: string;
  role?: UserRole;
}

export interface UpdateUserDto {
  name?: string;
  isActive?: boolean;
  role?: UserRole;
}

export interface UpsertSettingDto {
  name?: string;
  officeLatitude: number;
  officeLongitude: number;
  allowedRadiusMeters: number;
  checkInWindowStart: string;
  checkInWindowEnd: string;
  workDayEnd: string;
  lateThreshold: string;
}

export class AdminService {
  // ── Users ──────────────────────────────────────────────────────────────
  async createUser(dto: CreateUserDto): Promise<User> {
    const emailExists = await UserRepository.findByEmail(dto.email);
    if (emailExists) throw new ConflictError('Email already registered');

    const usernameExists = await UserRepository.findByUsername(dto.username);
    if (usernameExists) throw new ConflictError('Username already taken');

    const user = UserRepository.create({
      ...dto,
      email: dto.email.toLowerCase(),
      username: dto.username.toLowerCase(),
      role: dto.role ?? UserRole.EMPLOYEE,
    });
    return UserRepository.save(user);
  }

  async getAllUsers(page = 1, limit = 20): Promise<{ users: User[]; total: number }> {
    const [users, total] = await UserRepository.findAndCount({
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return { users, total };
  }

  async getUserById(id: string): Promise<User> {
    const user = await UserRepository.findOne({ where: { id } });
    if (!user) throw new NotFoundError('User');
    return user;
  }

  async updateUser(id: string, dto: UpdateUserDto): Promise<User> {
    const user = await this.getUserById(id);
    Object.assign(user, dto);
    return UserRepository.save(user);
  }

  async deleteUser(id: string, requesterId: string): Promise<void> {
    if (id === requesterId) throw new ForbiddenError('You cannot delete your own account.');
    const user = await this.getUserById(id);
    user.isActive = false; // Soft delete
    await UserRepository.save(user);
  }

  // ── Settings ───────────────────────────────────────────────────────────
  async upsertSetting(dto: UpsertSettingDto): Promise<AttendanceSetting> {
    let setting = await SettingRepository.findActive();

    if (!setting) {
      setting = SettingRepository.create({ isActive: true });
    }

    Object.assign(setting, dto);
    return SettingRepository.save(setting);
  }

  async getSetting(): Promise<AttendanceSetting | null> {
    return SettingRepository.findActive();
  }
}

export const adminService = new AdminService();
