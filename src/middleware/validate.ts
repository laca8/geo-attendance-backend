import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';
import { ValidationError } from '../utils/AppError';

type Target = 'body' | 'query' | 'params';

/**
 * Factory – returns an Express middleware that validates req[target]
 * against the provided Joi schema.
 */
export function validate(schema: Joi.ObjectSchema, target: Target = 'body') {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const { error, value } = schema.validate(req[target], {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const message = error.details.map((d) => d.message).join('; ');
      throw new ValidationError(message);
    }

    req[target] = value;
    next();
  };
}
