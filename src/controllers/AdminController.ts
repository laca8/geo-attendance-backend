import { Request, Response } from 'express';
import { adminService } from '../services/AdminService';
import { attendanceService } from '../services/AttendanceService';
import { sendSuccess, sendCreated } from '../utils/response';

export class AdminController {
  // ── Users ──────────────────────────────────────────────────────────────
  async createUser(req: Request, res: Response): Promise<void> {
    const user = await adminService.createUser(req.body);
    sendCreated(res, user, 'User created successfully');
  }

  async getAllUsers(req: Request, res: Response): Promise<void> {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const result = await adminService.getAllUsers(page, limit);
    sendSuccess(res, result.users, 'Users retrieved', 200, { total: result.total, page, limit });
  }

  async getUserById(req: Request, res: Response): Promise<void> {
    const user = await adminService.getUserById(req.params.id);
    sendSuccess(res, user);
  }

  async updateUser(req: Request, res: Response): Promise<void> {
    const user = await adminService.updateUser(req.params.id, req.body);
    sendSuccess(res, user, 'User updated successfully');
  }

  async deleteUser(req: Request, res: Response): Promise<void> {
    await adminService.deleteUser(req.params.id, req.user!.sub);
    sendSuccess(res, null, 'User deactivated successfully');
  }

  // ── Attendance Reports ─────────────────────────────────────────────────
  async getAllAttendance(req: Request, res: Response): Promise<void> {
    const { userId, dateFrom, dateTo } = req.query as Record<string, string>;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;

    const result = await attendanceService.getAllAttendance({ userId, dateFrom, dateTo, page, limit });
    sendSuccess(res, result.records, 'Attendance records retrieved', 200, {
      total: result.total,
      page: result.page,
      totalPages: result.totalPages,
    });
  }

  // ── Settings ───────────────────────────────────────────────────────────
  async getSetting(req: Request, res: Response): Promise<void> {
    const setting = await adminService.getSetting();
    sendSuccess(res, setting);
  }

  async upsertSetting(req: Request, res: Response): Promise<void> {
    const setting = await adminService.upsertSetting(req.body);
    sendSuccess(res, setting, 'Settings saved successfully');
  }
}

export const adminController = new AdminController();
