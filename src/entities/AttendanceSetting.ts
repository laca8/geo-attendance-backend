import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('attendance_settings')
export class AttendanceSetting {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 100, default: 'default' })
  name: string; // e.g. "Main Office", "Branch B"

  // Office GPS coordinates
  @Column({ type: 'decimal', precision: 10, scale: 7 })
  officeLatitude: number;

  @Column({ type: 'decimal', precision: 10, scale: 7 })
  officeLongitude: number;

  @Column({ type: 'integer', default: 100 })
  allowedRadiusMeters: number;

  // Check-in window, e.g. "08:00" to "10:00"
  @Column({ type: 'varchar', length: 5, default: '08:00' })
  checkInWindowStart: string;

  @Column({ type: 'varchar', length: 5, default: '10:00' })
  checkInWindowEnd: string;

  // Work day end time
  @Column({ type: 'varchar', length: 5, default: '17:00' })
  workDayEnd: string;

  // After this time check-in is considered "Late"
  @Column({ type: 'varchar', length: 5, default: '09:00' })
  lateThreshold: string;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
