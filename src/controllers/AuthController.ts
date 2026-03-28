import { Request, Response } from 'express';
import { authService } from '../services/AuthService';
import { sendSuccess, sendCreated } from '../utils/response';

export class AuthController {
  async register(req: Request, res: Response): Promise<void> {
    const result = await authService.register(req.body);
    sendCreated(res, result, 'Account created successfully');
  }

  async login(req: Request, res: Response): Promise<void> {
    const result = await authService.login(req.body);
    sendSuccess(res, result, 'Login successful');
  }

  async me(req: Request, res: Response): Promise<void> {
    const user = await authService.getProfile(req.user!.sub);
    sendSuccess(res, user);
  }
}

export const authController = new AuthController();
