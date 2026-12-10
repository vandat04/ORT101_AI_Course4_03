import React, { createContext, useCallback, useContext, useState } from 'react';
import { INITIAL_USERS, MOCK_CREDENTIALS } from '../data/mockData';
import { setStoredToken } from '../services/apiClient';
import type { User } from '../types';
import { getTodayIso, sanitizeText } from '../utils/validation';

const SESSION_USER_KEY = 'lab_rental_current_user';
const USERS_STORAGE_KEY = 'lab_rental_users';
const CREDS_STORAGE_KEY = 'lab_rental_creds';

interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  studentId: string;
  phoneNumber: string;
  department?: string;
}

interface AuthContextValue {
  currentUser: User | null;
  users: User[];
  setUsers: React.Dispatch<React.SetStateAction<User[]>>;
  login: (email: string, password: string) => Promise<User>;
  register: (payload: RegisterPayload) => Promise<User>;
  logout: () => void;
  requestPasswordReset: (email: string) => Promise<string>;
  resetPassword: (email: string, newPassword: string) => Promise<void>;
  updateProfile: (updates: Partial<Pick<User, 'fullName' | 'phoneNumber' | 'department'>>) => void;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function loadInitialUsers(): User[] {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    if (raw) return JSON.parse(raw) as User[];
  } catch {
    // ignore corrupted storage
  }
  return INITIAL_USERS;
}

function loadInitialCreds(): Record<string, string> {
  try {
    const raw = localStorage.getItem(CREDS_STORAGE_KEY);
    if (raw) return JSON.parse(raw) as Record<string, string>;
  } catch {
    // ignore
  }
  return { ...MOCK_CREDENTIALS };
}

function loadSessionUser(usersList: User[]): User | null {
  try {
    const raw = localStorage.getItem(SESSION_USER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as User;
    const fresh = usersList.find((u) => u.id === parsed.id);
    if (!fresh || fresh.status === 'INACTIVE') return null;
    return fresh;
  } catch {
    return null;
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [users, setUsersState] = useState<User[]>(loadInitialUsers);
  const [creds, setCreds] = useState<Record<string, string>>(loadInitialCreds);
  const [currentUser, setCurrentUser] = useState<User | null>(() =>
    loadSessionUser(loadInitialUsers())
  );

  const setUsers: React.Dispatch<React.SetStateAction<User[]>> = useCallback(
    (updater) => {
      setUsersState((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(next));
        return next;
      });
    },
    []
  );

  const saveCreds = useCallback((next: Record<string, string>) => {
    setCreds(next);
    localStorage.setItem(CREDS_STORAGE_KEY, JSON.stringify(next));
  }, []);

  const login = useCallback(
    async (email: string, password: string): Promise<User> => {
      const normalized = email.trim().toLowerCase();
      const user = users.find((u) => u.email.toLowerCase() === normalized);
      if (!user || creds[normalized] !== password) {
        throw new Error('Invalid email or password.');
      }
      if (user.status === 'INACTIVE') {
        throw new Error(
          'Your account has been deactivated. Please contact the laboratory administrator.'
        );
      }
      const mockJwt = btoa(
        JSON.stringify({ sub: user.id, role: user.role, iat: Date.now() })
      );
      setStoredToken(mockJwt);
      localStorage.setItem(SESSION_USER_KEY, JSON.stringify(user));
      setCurrentUser(user);
      return user;
    },
    [users, creds]
  );

  const register = useCallback(
    async (payload: RegisterPayload): Promise<User> => {
      const normalizedEmail = payload.email.trim().toLowerCase();
      if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
        throw new Error('An account with this email already exists.');
      }
      if (
        users.some(
          (u) => u.studentId.toLowerCase() === payload.studentId.trim().toLowerCase()
        )
      ) {
        throw new Error('This Student ID is already registered.');
      }

      const newUser: User = {
        id: `USR-${String(users.length + 1).padStart(3, '0')}`,
        fullName: sanitizeText(payload.fullName),
        email: normalizedEmail,
        studentId: sanitizeText(payload.studentId).toUpperCase(),
        phoneNumber: sanitizeText(payload.phoneNumber),
        department: payload.department ? sanitizeText(payload.department) : 'General Science',
        role: 'USER',
        status: 'ACTIVE',
        registrationDate: getTodayIso(),
      };

      setUsers((prev) => [...prev, newUser]);
      saveCreds({ ...creds, [normalizedEmail]: payload.password });

      const mockJwt = btoa(
        JSON.stringify({ sub: newUser.id, role: newUser.role, iat: Date.now() })
      );
      setStoredToken(mockJwt);
      localStorage.setItem(SESSION_USER_KEY, JSON.stringify(newUser));
      setCurrentUser(newUser);
      return newUser;
    },
    [users, creds, setUsers, saveCreds]
  );

  const logout = useCallback(() => {
    setStoredToken(null);
    localStorage.removeItem(SESSION_USER_KEY);
    setCurrentUser(null);
  }, []);

  const requestPasswordReset = useCallback(
    async (email: string): Promise<string> => {
      const normalized = email.trim().toLowerCase();
      const user = users.find((u) => u.email.toLowerCase() === normalized);
      if (!user) {
        throw new Error('No account found with this email address.');
      }
      return normalized;
    },
    [users]
  );

  const resetPassword = useCallback(
    async (email: string, newPassword: string): Promise<void> => {
      const normalized = email.trim().toLowerCase();
      if (!users.some((u) => u.email.toLowerCase() === normalized)) {
        throw new Error('Account not found.');
      }
      saveCreds({ ...creds, [normalized]: newPassword });
    },
    [users, creds, saveCreds]
  );

  const updateProfile = useCallback(
    (updates: Partial<Pick<User, 'fullName' | 'phoneNumber' | 'department'>>) => {
      if (!currentUser) return;
      const updatedUser: User = {
        ...currentUser,
        fullName: updates.fullName ? sanitizeText(updates.fullName) : currentUser.fullName,
        phoneNumber: updates.phoneNumber
          ? sanitizeText(updates.phoneNumber)
          : currentUser.phoneNumber,
        department:
          updates.department !== undefined
            ? sanitizeText(updates.department)
            : currentUser.department,
      };
      setUsers((prev) =>
        prev.map((u) => (u.id === currentUser.id ? updatedUser : u))
      );
      localStorage.setItem(SESSION_USER_KEY, JSON.stringify(updatedUser));
      setCurrentUser(updatedUser);
    },
    [currentUser, setUsers]
  );

  const changePassword = useCallback(
    async (currentPassword: string, newPassword: string): Promise<void> => {
      if (!currentUser) throw new Error('Not authenticated.');
      const key = currentUser.email.toLowerCase();
      if (creds[key] !== currentPassword) {
        throw new Error('Current password is incorrect.');
      }
      saveCreds({ ...creds, [key]: newPassword });
    },
    [currentUser, creds, saveCreds]
  );

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        users,
        setUsers,
        login,
        register,
        logout,
        requestPasswordReset,
        resetPassword,
        updateProfile,
        changePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
