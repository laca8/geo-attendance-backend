import { Request, Response } from 'express';
import { attendanceService } from '../services/AttendanceService';
import { sendSuccess } from '../utils/response';

export class AttendanceController {
  async checkIn(req: Request, res: Response): Promise<void> {
    const record = await attendanceService.checkIn({
      userId: req.user!.sub,
      latitude: req.body.latitude,
      longitude: req.body.longitude,
    });
    sendSuccess(res, record, 'Checked in successfully', 201);
  }

  async checkOut(req: Request, res: Response): Promise<void> {
    const record = await attendanceService.checkOut({
      userId: req.user!.sub,
      latitude: req.body.latitude,
      longitude: req.body.longitude,
    });
    sendSuccess(res, record, 'Checked out successfully');
  }

  async getMyWeek(req: Request, res: Response): Promise<void> {
    const { weekStart, weekEnd } = req.query as { weekStart: string; weekEnd: string };
    const records = await attendanceService.getMyWeek({
      userId: req.user!.sub,
      weekStart,
      weekEnd,
    });
    sendSuccess(res, records);
  }

  async getToday(req: Request, res: Response): Promise<void> {
    const record = await attendanceService.getToday(req.user!.sub);
    sendSuccess(res, record ?? null);
  }
}

export const attendanceController = new AttendanceController();
