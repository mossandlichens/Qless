import { Prisma } from '@prisma/client';
import { ApiError } from '../utils/ApiError.js';
import { isProd } from '../config/env.js';

export const notFound = (req, _res, next) => next(ApiError.notFound(`Route ${req.method} ${req.originalUrl} not found`));

// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, _req, res, _next) => {
  if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2025') {
    err = ApiError.notFound();
  }
  const status = err.status ?? 500;
  if (status >= 500) console.error(err);
  res.status(status).json({
    message: status >= 500 && isProd ? 'Internal server error' : err.message,
    ...(err.details && { details: err.details }),
  });
};
