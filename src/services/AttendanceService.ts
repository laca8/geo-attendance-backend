import { AttendanceRepository } from '../repositories/AttendanceRepository';
import { SettingRepository } from '../repositories/SettingRepository';
import { Attendance, AttendanceStatus } from '../entities/Attendance';
import { isWithinAllowedRadius, isWithinTimeWindow, parseTime } from '../utils/geo';
import { AppError, NotFoundError, ValidationError } from '../utils/AppError';

export interface CheckInDto {
  userId: string;
  latitude: number;
  longitude: number;
}

export interface CheckOutDto {
  userId: string;
  latitude: number;
  longitude: number;
}

export interface WeekQuery {
  userId: string;
  weekStart: string; // YYYY-MM-DD (Monday)
  weekEnd: string;   // YYYY-MM-DD (Sunday)
}

export class AttendanceService {
  private async getActiveSetting() {
    const setting = await SettingRepository.findActive();
    if (!setting) throw new AppError('Attendance settings not configured. Contact HR.', 503);
    return setting;
  }

  async checkIn(dto: CheckInDto): Promise<Attendance> {
    const setting = await this.getActiveSetting();
    const today = new Date().toISOString().split('T')[0];

    // 1. Check for duplicate check-in
    const existing = await AttendanceRepository.findByUserAndDate(dto.userId, today);
    if (existing?.checkInTime) {
      throw new ValidationError('You have already checked in today.');
    }

    // 2. Validate time window
    if (!isWithinTimeWindow(setting.checkInWindowStart, setting.checkInWindowEnd)) {
      throw new ValidationError(
        `Check-in is only allowed between ${setting.checkInWindowStart} and ${setting.checkInWindowEnd}.`
      );
    }

    // 3. Validate GPS location
    const { allowed, distanceMeters } = isWithinAllowedRadius(
      dto.latitude,
      dto.longitude,
      Number(setting.officeLatitude),
      Number(setting.officeLongitude),
      setting.allowedRadiusMeters
    );

    if (!allowed) {
      throw new ValidationError(
        `You are ${distanceMeters}m from the office. Must be within ${setting.allowedRadiusMeters}m.`
      );
    }

    // 4. Determine status (on-time vs late)
    const now = new Date();
    const late = parseTime(setting.lateThreshold);
    const lateMinutes = late.hours * 60 + late.minutes;
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const status = currentMinutes > lateMinutes ? AttendanceStatus.LATE : AttendanceStatus.PRESENT;

    // 5. Save (upsert pattern — create if not exists)
    const record = existing ?? AttendanceRepository.create({ userId: dto.userId, date: today });
    record.checkInTime = now;
    record.checkInLatitude = dto.latitude;
    record.checkInLongitude = dto.longitude;
    record.checkInDistanceMeters = distanceMeters;
    record.status = status;

    return AttendanceRepository.save(record);
  }

  async checkOut(dto: CheckOutDto): Promise<Attendance> {
    const setting = await this.getActiveSetting();
    const today = new Date().toISOString().split('T')[0];

    const record = await AttendanceRepository.findByUserAndDate(dto.userId, today);
    if (!record?.checkInTime) {
      throw new ValidationError('You must check in before checking out.');
    }
    if (record.checkOutTime) {
      throw new ValidationError('You have already checked out today.');
    }

    // Validate location
    const { allowed, distanceMeters } = isWithinAllowedRadius(
      dto.latitude,
      dto.longitude,
      Number(setting.officeLatitude),
      Number(setting.officeLongitude),
      setting.allowedRadiusMeters
    );

    if (!allowed) {
      throw new ValidationError(
        `You are ${distanceMeters}m from the office. Must be within ${setting.allowedRadiusMeters}m to check out.`
      );
    }

    record.checkOutTime = new Date();
    record.checkOutLatitude = dto.latitude;
    record.checkOutLongitude = dto.longitude;
    record.checkOutDistanceMeters = distanceMeters;

    return AttendanceRepository.save(record);
  }

  async getMyWeek(query: WeekQuery): Promise<Attendance[]> {
    return AttendanceRepository.findWeeklyByUser(query.userId, query.weekStart, query.weekEnd);
  }

  async getToday(userId: string): Promise<Attendance | null> {
    return AttendanceRepository.todayRecord(userId);
  }

  async getAllAttendance(filters: {
    userId?: string;
    dateFrom?: string;
    dateTo?: string;
    page: number;
    limit: number;
  }): Promise<{ records: Attendance[]; total: number; page: number; totalPages: number }> {
    const [records, total] = await AttendanceRepository.findAllWithFilters(filters);
    return {
      records,
      total,
      page: filters.page,
      totalPages: Math.ceil(total / filters.limit),
    };
  }
}

export const attendanceService = new AttendanceService();
