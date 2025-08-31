import { Request, Response, NextFunction } from 'express';
import { createErrorResponse } from '@itservices/shared';

export const notFoundHandler = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  res.status(404).json(
    createErrorResponse(
      `Route ${req.method} ${req.originalUrl} not found`,
      'The requested resource does not exist'
    )
  );
};
