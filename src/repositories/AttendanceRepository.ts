import { AppDataSource } from '../config/database';
import { Attendance } from '../entities/Attendance';

export const AttendanceRepository = AppDataSource.getRepository(Attendance).extend({
  findByUserAndDate(userId: string, date: string): Promise<Attendance | null> {
    return this.findOne({ where: { userId, date } });
  },

  findWeeklyByUser(userId: string, weekStart: string, weekEnd: string): Promise<Attendance[]> {
    return this.createQueryBuilder('a')
      .where('a.userId = :userId', { userId })
      .andWhere('a.date >= :weekStart', { weekStart })
      .andWhere('a.date <= :weekEnd', { weekEnd })
      .orderBy('a.date', 'ASC')
      .getMany();
  },

  findAllWithFilters(filters: {
    userId?: string;
    dateFrom?: string;
    dateTo?: string;
    page: number;
    limit: number;
  }): Promise<[Attendance[], number]> {
    const qb = this.createQueryBuilder('a')
      .leftJoinAndSelect('a.user', 'user')
      .orderBy('a.date', 'DESC')
      .skip((filters.page - 1) * filters.limit)
      .take(filters.limit);

    if (filters.userId) {
      qb.andWhere('a.userId = :userId', { userId: filters.userId });
    }
    if (filters.dateFrom) {
      qb.andWhere('a.date >= :dateFrom', { dateFrom: filters.dateFrom });
    }
    if (filters.dateTo) {
      qb.andWhere('a.date <= :dateTo', { dateTo: filters.dateTo });
    }

    return qb.getManyAndCount();
  },

  todayRecord(userId: string): Promise<Attendance | null> {
    const today = new Date().toISOString().split('T')[0];
    return this.findByUserAndDate(userId, today);
  },
});
