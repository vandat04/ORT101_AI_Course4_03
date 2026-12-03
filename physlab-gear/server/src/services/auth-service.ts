import bcrypt from 'bcryptjs';
import { prisma } from '../db.js';
import { signToken } from '../middleware/auth.js';

export async function registerUser(input: {
  email: string;
  name: string;
  password: string;
  role?: 'STUDENT' | 'ADMIN';
}) {
  const email = input.email.toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return { error: 'Email already registered' as const };

  const passwordHash = await bcrypt.hash(input.password, 10);
  const user = await prisma.user.create({
    data: {
      email,
      name: input.name,
      role: input.role ?? 'STUDENT',
      passwordHash,
    },
    select: { id: true, email: true, name: true, role: true, createdAt: true },
  });

  const token = signToken(user.id, user.role);
  return { user, token };
}

export async function loginUser(input: { email: string; password: string }) {
  const email = input.email.toLowerCase();
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return { error: 'Invalid email or password' as const };

  const valid = await bcrypt.compare(input.password, user.passwordHash);
  if (!valid) return { error: 'Invalid email or password' as const };

  const token = signToken(user.id, user.role);
  return {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      createdAt: user.createdAt,
    },
    token,
  };
}

export async function getUserById(id: number) {
  return prisma.user.findUnique({
    where: { id },
    select: { id: true, email: true, name: true, role: true, createdAt: true },
  });
}
