import jwt from 'jsonwebtoken';

type Payload = { id: number; email: string; role: 'CLIENT' | 'OWNER' };

const SECRET = process.env.JWT_SECRET;
const EXPIRES_IN = process.env.JWT_EXPIRES_IN ?? '7d';

if (!SECRET) {
  throw new Error('JWT_SECRET is not set in .env');
}

export const signToken = (payload: Payload): string =>
  jwt.sign(payload, SECRET, { expiresIn: EXPIRES_IN });

export const verifyToken = (token: string): Payload =>
  jwt.verify(token, SECRET) as Payload;