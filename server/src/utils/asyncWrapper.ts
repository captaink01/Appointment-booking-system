import { Request, Response, NextFunction } from 'express';
import { Prisma } from '@prisma/orm-postgres';

export const errorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  console.error(err);

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    switch (err.code) {
      case 'P2002':
        return res.status(409).json({ error: 'A record with this value already exists.' });
      case 'P2025':
        return res.status(404).json({ error: 'The requested record was not found.' });
      default:
        return res.status(400).json({ error: `Database error: ${err.message}` });
    }
  }

  if (err instanceof Prisma.PrismaClientValidationError) {
    return res.status(400).json({ error: 'Invalid data provided.' });
  }

  res.status(500).json({ error: 'Internal Server Error' });
};