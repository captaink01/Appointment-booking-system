import { Router, Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { asyncWrapper } from '../utils/asyncWrapper';
import { hashPassword, verifyPassword } from '../utils/password';
import { signToken } from '../utils/jwt';

const router = Router();

router.post('/register', asyncWrapper(async (req: Request, res: Response) => {
  const { email, password, name } = req.body as {
    email?: string;
    password?: string;
    name?: string;
  };

  if (!email || !password || !name) {
    return res.status(400).json({ error: 'email, password, and name are required' });
  }
  if (password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters' });
  }

  const passwordHash = await hashPassword(password);

  const user = await prisma.user.create({
    data: { email: email.toLowerCase(), password: passwordHash, name },
    select: { id: true, email: true, name: true, role: true },
  });

  const token = signToken({ id: user.id, email: user.email, role: user.role });
  res.status(201).json({ user, token });
}));

router.post('/login', asyncWrapper(async (req: Request, res: Response) => {
  const { email, password } = req.body as { email?: string; password?: string };

  if (!email || !password) {
    return res.status(400).json({ error: 'email and password are required' });
  }

  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
  });

  if (!user || !(await verifyPassword(password, user.password))) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const token = signToken({ id: user.id, email: user.email, role: user.role });
  res.json({
    user: { id: user.id, email: user.email, name: user.name, role: user.role },
    token,
  });
}));

export default router;