import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { User } from './User';

export enum AttendanceStatus {
  PRESENT = 'present',
  LATE = 'late',
  ABSENT = 'absent',
}

@Entity('attendance')
@Index(['userId', 'date'], { unique: true }) // one record per user per day
export class Attendance {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  userId: string;

  @ManyToOne(() => User, (user) => user.attendance, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Index()
  @Column({ type: 'date' })
  date: string; // YYYY-MM-DD

  @Column({ type: 'timestamptz', nullable: true })
  checkInTime: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  checkOutTime: Date | null;

  // Check-in location
  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  checkInLatitude: number | null;

  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  checkInLongitude: number | null;

  // Check-out location
  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  checkOutLatitude: number | null;

  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  checkOutLongitude: number | null;

  @Column({ type: 'integer', nullable: true })
  checkInDistanceMeters: number | null; // distance from office at check-in

  @Column({ type: 'integer', nullable: true })
  checkOutDistanceMeters: number | null; // distance from office at check-out

  @Column({ type: 'enum', enum: AttendanceStatus, default: AttendanceStatus.PRESENT })
  status: AttendanceStatus;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  get durationMinutes(): number | null {
    if (!this.checkInTime || !this.checkOutTime) return null;
    return Math.round((this.checkOutTime.getTime() - this.checkInTime.getTime()) / 60_000);
  }
}
