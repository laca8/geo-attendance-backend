import { Router } from 'express';
import Joi from 'joi';
import { adminController } from '../controllers/AdminController';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { UserRole } from '../entities/User';

const router = Router();

// All admin routes require authentication + admin role
router.use(authenticate, authorize(UserRole.ADMIN));

// ── Validation schemas ─────────────────────────────────────────────────────
const createUserSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  username: Joi.string().alphanum().min(3).max(30).required(),
  email: Joi.string().email().lowercase().required(),
  password: Joi.string().min(8).max(72).required(),
  role: Joi.string().valid(...Object.values(UserRole)).default(UserRole.EMPLOYEE),
});

const updateUserSchema = Joi.object({
  name: Joi.string().min(2).max(100),
  isActive: Joi.boolean(),
  role: Joi.string().valid(...Object.values(UserRole)),
}).min(1);

const settingSchema = Joi.object({
  name: Joi.string().max(100).default('default'),
  officeLatitude: Joi.number().min(-90).max(90).required(),
  officeLongitude: Joi.number().min(-180).max(180).required(),
  allowedRadiusMeters: Joi.number().integer().min(10).max(50000).required(),
  checkInWindowStart: Joi.string()
    .pattern(/^\d{2}:\d{2}$/)
    .required(),
  checkInWindowEnd: Joi.string()
    .pattern(/^\d{2}:\d{2}$/)
    .required(),
  workDayEnd: Joi.string()
    .pattern(/^\d{2}:\d{2}$/)
    .required(),
  lateThreshold: Joi.string()
    .pattern(/^\d{2}:\d{2}$/)
    .required(),
});

// ── User routes ────────────────────────────────────────────────────────────
router.post('/users', validate(createUserSchema), adminController.createUser.bind(adminController));
router.get('/users', adminController.getAllUsers.bind(adminController));
router.get('/users/:id', adminController.getUserById.bind(adminController));
router.patch('/users/:id', validate(updateUserSchema), adminController.updateUser.bind(adminController));
router.delete('/users/:id', adminController.deleteUser.bind(adminController));

// ── Attendance reports ─────────────────────────────────────────────────────
router.get('/attendance', adminController.getAllAttendance.bind(adminController));

// ── Settings ───────────────────────────────────────────────────────────────
router.get('/settings', adminController.getSetting.bind(adminController));
router.post('/settings', validate(settingSchema), adminController.upsertSetting.bind(adminController));

export default router;
