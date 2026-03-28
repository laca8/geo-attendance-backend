import { AppDataSource } from '../config/database';
import { AttendanceSetting } from '../entities/AttendanceSetting';

export const SettingRepository = AppDataSource.getRepository(AttendanceSetting).extend({
  findActive(): Promise<AttendanceSetting | null> {
    return this.findOne({ where: { isActive: true } });
  },
});
