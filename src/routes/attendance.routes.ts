import { Router } from 'express';
import Joi from 'joi';
import { attendanceController } from '../controllers/AttendanceController';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = Router();

// All attendance routes require authentication
router.use(authenticate);

const locationSchema = Joi.object({
  latitude: Joi.number().min(-90).max(90).required(),
  longitude: Joi.number().min(-180).max(180).required(),
});

const weekQuerySchema = Joi.object({
  weekStart: Joi.string()
    .pattern(/^\d{4}-\d{2}-\d{2}$/)
    .required()
    .messages({ 'string.pattern.base': 'weekStart must be in YYYY-MM-DD format' }),
  weekEnd: Joi.string()
    .pattern(/^\d{4}-\d{2}-\d{2}$/)
    .required()
    .messages({ 'string.pattern.base': 'weekEnd must be in YYYY-MM-DD format' }),
});

/**
 * @route  POST /api/attendance/checkin
 * @access Private (employee)
 */
router.post('/checkin', validate(locationSchema), attendanceController.checkIn.bind(attendanceController));

/**
 * @route  POST /api/attendance/checkout
 * @access Private (employee)
 */
router.post('/checkout', validate(locationSchema), attendanceController.checkOut.bind(attendanceController));

/**
 * @route  GET /api/attendance/today
 * @access Private (employee)
 */
router.get('/today', attendanceController.getToday.bind(attendanceController));

/**
 * @route  GET /api/attendance/my-week?weekStart=YYYY-MM-DD&weekEnd=YYYY-MM-DD
 * @access Private (employee)
 */
router.get('/my-week', validate(weekQuerySchema, 'query'), attendanceController.getMyWeek.bind(attendanceController));

export default router;
