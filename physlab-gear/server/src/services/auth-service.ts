import bcrypt from 'bcryptjs';
import { signToken } from '../middleware/auth.js';
import { readDb, withTransaction } from '../nosql/store.js';

export async function registerUser(input: {
  email: string;
  name: string;
  password: string;
  role?: 'STUDENT' | 'ADMIN';
}) {
  const email = input.email.toLowerCase();
  const passwordHash = await bcrypt.hash(input.password, 10);

  return withTransaction((db) => {
    const existing = db.users.find((u) => u.email === email);
    if (existing) return { error: 'Email already registered' as const };

    const id = ++db.counters.users;
    const now = new Date().toISOString();
    const userDoc = {
      id,
      email,
      name: input.name,
      role: input.role ?? ('STUDENT' as const),
      passwordHash,
      createdAt: now,
    };
    db.users.push(userDoc);

    const user = {
      id: userDoc.id,
      email: userDoc.email,
      name: userDoc.name,
      role: userDoc.role,
      createdAt: userDoc.createdAt,
    };
    const token = signToken(user.id, user.role);
    return { user, token };
  });
}

export async function loginUser(input: { email: string; password: string }) {
  const email = input.email.toLowerCase();
  const db = await readDb();
  const userDoc = db.users.find((u) => u.email === email);
  if (!userDoc) return { error: 'Invalid email or password' as const };

  const valid = await bcrypt.compare(input.password, userDoc.passwordHash);
  if (!valid) return { error: 'Invalid email or password' as const };

  const token = signToken(userDoc.id, userDoc.role);
  return {
    user: {
      id: userDoc.id,
      email: userDoc.email,
      name: userDoc.name,
      role: userDoc.role,
      createdAt: userDoc.createdAt,
    },
    token,
  };
}

export async function getUserById(id: number) {
  const db = await readDb();
  const userDoc = db.users.find((u) => u.id === id);
  if (!userDoc) return null;
  return {
    id: userDoc.id,
    email: userDoc.email,
    name: userDoc.name,
    role: userDoc.role,
    createdAt: userDoc.createdAt,
  };
}
