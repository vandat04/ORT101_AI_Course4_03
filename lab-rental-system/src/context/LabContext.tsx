import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import {
  INITIAL_ACTIVITY_LOGS,
  INITIAL_CATEGORIES,
  INITIAL_EQUIPMENT,
  INITIAL_NOTIFICATIONS,
  INITIAL_RENTALS,
} from '../data/mockData';
import type {
  ActivityLog,
  AppNotification,
  Category,
  Equipment,
  EquipmentCondition,
  RentalRequest,
  User,
} from '../types';
import {
  computeEffectiveRentalStatus,
  getTodayIso,
  sanitizeText,
  validateRentalRequest,
} from '../utils/validation';
import { useAuth } from './AuthContext';

const STORAGE_KEYS = {
  categories: 'lab_rental_categories',
  equipment: 'lab_rental_equipment',
  rentals: 'lab_rental_rentals',
  notifications: 'lab_rental_notifications',
  logs: 'lab_rental_activity_logs',
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as T;
  } catch {
    // fallback
  }
  return fallback;
}

interface CreateRentalInput {
  equipmentId: string;
  quantity: number;
  borrowDate: string;
  expectedReturnDate: string;
  purpose: string;
}

interface ConfirmReturnInput {
  rentalId: string;
  actualReturnDate: string;
  returnCondition: EquipmentCondition;
  damagedQuantity: number;
  missingQuantity: number;
  returnNotes: string;
}

interface SubmitReturnInput {
  rentalId: string;
  returnNotes: string;
  returnImageUrl?: string;
}

interface LabContextValue {
  categories: Category[];
  equipment: Equipment[];
  rentals: RentalRequest[];
  notifications: AppNotification[];
  activityLogs: ActivityLog[];
  // Equipment & Category CRUD (Admin)
  addEquipment: (item: Omit<Equipment, 'id'>) => Equipment;
  updateEquipment: (id: string, updates: Partial<Equipment>) => void;
  deleteEquipment: (id: string) => void;
  addCategory: (cat: Omit<Category, 'id'>) => Category;
  updateCategory: (id: string, updates: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  // User Management (Admin)
  updateUserByAdmin: (id: string, updates: Partial<Pick<User, 'fullName' | 'phoneNumber' | 'department' | 'studentId'>>) => void;
  toggleUserStatus: (id: string) => void;
  // Rental Workflow
  submitRentalRequest: (input: CreateRentalInput) => RentalRequest;
  cancelRentalRequest: (rentalId: string) => void;
  approveRentalRequest: (rentalId: string) => void;
  rejectRentalRequest: (rentalId: string, reason: string) => void;
  handoverEquipment: (rentalId: string) => void;
  // Return Workflow
  submitReturnRequest: (input: SubmitReturnInput) => void;
  confirmReturn: (input: ConfirmReturnInput) => void;
  // Notifications
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: (user: User) => void;
  // Demo reset
  resetDemoData: () => void;
}

const LabContext = createContext<LabContextValue | undefined>(undefined);

export const LabProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { currentUser, users, setUsers } = useAuth();

  const [categories, setCategoriesState] = useState<Category[]>(() =>
    loadJson(STORAGE_KEYS.categories, INITIAL_CATEGORIES)
  );
  const [equipment, setEquipmentState] = useState<Equipment[]>(() =>
    loadJson(STORAGE_KEYS.equipment, INITIAL_EQUIPMENT)
  );
  const [rawRentals, setRentalsState] = useState<RentalRequest[]>(() =>
    loadJson(STORAGE_KEYS.rentals, INITIAL_RENTALS)
  );
  const [notifications, setNotificationsState] = useState<AppNotification[]>(() =>
    loadJson(STORAGE_KEYS.notifications, INITIAL_NOTIFICATIONS)
  );
  const [activityLogs, setLogsState] = useState<ActivityLog[]>(() =>
    loadJson(STORAGE_KEYS.logs, INITIAL_ACTIVITY_LOGS)
  );

  // Persist helpers
  const setCategories = useCallback(
    (updater: React.SetStateAction<Category[]>) => {
      setCategoriesState((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        localStorage.setItem(STORAGE_KEYS.categories, JSON.stringify(next));
        return next;
      });
    },
    []
  );

  const setEquipment = useCallback(
    (updater: React.SetStateAction<Equipment[]>) => {
      setEquipmentState((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        localStorage.setItem(STORAGE_KEYS.equipment, JSON.stringify(next));
        return next;
      });
    },
    []
  );

  const setRentals = useCallback(
    (updater: React.SetStateAction<RentalRequest[]>) => {
      setRentalsState((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        localStorage.setItem(STORAGE_KEYS.rentals, JSON.stringify(next));
        return next;
      });
    },
    []
  );

  const setNotifications = useCallback(
    (updater: React.SetStateAction<AppNotification[]>) => {
      setNotificationsState((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        localStorage.setItem(STORAGE_KEYS.notifications, JSON.stringify(next));
        return next;
      });
    },
    []
  );

  const appendLog = useCallback(
    (
      action: string,
      targetType: ActivityLog['targetType'],
      targetId: string,
      details: string
    ) => {
      const entry: ActivityLog = {
        id: `LOG-${Date.now().toString(36).toUpperCase()}`,
        actorId: currentUser?.id ?? 'SYSTEM',
        actorName: currentUser?.fullName ?? 'System',
        action,
        targetType,
        targetId,
        details,
        timestamp: new Date().toISOString(),
      };
      setLogsState((prev) => {
        const next = [entry, ...prev].slice(0, 100);
        localStorage.setItem(STORAGE_KEYS.logs, JSON.stringify(next));
        return next;
      });
    },
    [currentUser]
  );

  const pushNotification = useCallback(
    (notif: Omit<AppNotification, 'id' | 'isRead' | 'createdAt'>) => {
      const item: AppNotification = {
        ...notif,
        id: `NTF-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 5)}`,
        isRead: false,
        createdAt: new Date().toISOString(),
      };
      setNotifications((prev) => [item, ...prev]);
    },
    [setNotifications]
  );

  // Automatically compute OVERDUE status for BORROWED rentals past expectedReturnDate
  const rentals = useMemo(() => {
    const today = getTodayIso();
    return rawRentals.map((r) => ({
      ...r,
      status: computeEffectiveRentalStatus(r, today),
    }));
  }, [rawRentals]);

  // Equipment CRUD
  const addEquipment = useCallback(
    (item: Omit<Equipment, 'id'>): Equipment => {
      if (currentUser?.role !== 'ADMIN') {
        throw new Error('Only administrators can add equipment.');
      }
      const newEq: Equipment = {
        ...item,
        id: `EQ-${Math.floor(100 + Math.random() * 900)}`,
        name: sanitizeText(item.name),
        description: sanitizeText(item.description),
        location: sanitizeText(item.location),
        rentalInstructions: sanitizeText(item.rentalInstructions),
      };
      setEquipment((prev) => [newEq, ...prev]);
      appendLog('CREATE_EQUIPMENT', 'EQUIPMENT', newEq.id, `Added ${newEq.name} (Qty: ${newEq.totalQuantity})`);
      return newEq;
    },
    [currentUser, setEquipment, appendLog]
  );

  const updateEquipment = useCallback(
    (id: string, updates: Partial<Equipment>) => {
      if (currentUser?.role !== 'ADMIN') {
        throw new Error('Only administrators can update equipment.');
      }
      setEquipment((prev) =>
        prev.map((eq) =>
          eq.id === id
            ? {
                ...eq,
                ...updates,
                name: updates.name !== undefined ? sanitizeText(updates.name) : eq.name,
                description:
                  updates.description !== undefined
                    ? sanitizeText(updates.description)
                    : eq.description,
                location:
                  updates.location !== undefined ? sanitizeText(updates.location) : eq.location,
                rentalInstructions:
                  updates.rentalInstructions !== undefined
                    ? sanitizeText(updates.rentalInstructions)
                    : eq.rentalInstructions,
              }
            : eq
        )
      );
      appendLog('UPDATE_EQUIPMENT', 'EQUIPMENT', id, `Updated equipment ${id}`);
    },
    [currentUser, setEquipment, appendLog]
  );

  const deleteEquipment = useCallback(
    (id: string) => {
      if (currentUser?.role !== 'ADMIN') {
        throw new Error('Only administrators can delete equipment.');
      }
      const hasActive = rentals.some(
        (r) =>
          r.equipmentId === id &&
          (r.status === 'BORROWED' || r.status === 'OVERDUE' || r.status === 'APPROVED')
      );
      if (hasActive) {
        throw new Error('Cannot delete equipment with active or approved rentals.');
      }
      setEquipment((prev) => prev.filter((eq) => eq.id !== id));
      appendLog('DELETE_EQUIPMENT', 'EQUIPMENT', id, `Removed equipment ${id}`);
    },
    [currentUser, rentals, setEquipment, appendLog]
  );

  // Category CRUD
  const addCategory = useCallback(
    (cat: Omit<Category, 'id'>): Category => {
      if (currentUser?.role !== 'ADMIN') throw new Error('Admin access required.');
      const newCat: Category = {
        ...cat,
        id: `cat-${Date.now().toString(36)}`,
        name: sanitizeText(cat.name),
        code: sanitizeText(cat.code).toUpperCase(),
        description: sanitizeText(cat.description),
      };
      setCategories((prev) => [...prev, newCat]);
      appendLog('CREATE_CATEGORY', 'CATEGORY', newCat.id, `Created category ${newCat.name}`);
      return newCat;
    },
    [currentUser, setCategories, appendLog]
  );

  const updateCategory = useCallback(
    (id: string, updates: Partial<Category>) => {
      if (currentUser?.role !== 'ADMIN') throw new Error('Admin access required.');
      setCategories((prev) =>
        prev.map((c) => (c.id === id ? { ...c, ...updates } : c))
      );
      appendLog('UPDATE_CATEGORY', 'CATEGORY', id, `Updated category ${id}`);
    },
    [currentUser, setCategories, appendLog]
  );

  const deleteCategory = useCallback(
    (id: string) => {
      if (currentUser?.role !== 'ADMIN') throw new Error('Admin access required.');
      if (equipment.some((e) => e.categoryId === id)) {
        throw new Error('Cannot delete a category that still has assigned equipment.');
      }
      setCategories((prev) => prev.filter((c) => c.id !== id));
      appendLog('DELETE_CATEGORY', 'CATEGORY', id, `Deleted category ${id}`);
    },
    [currentUser, equipment, setCategories, appendLog]
  );

  // User Management
  const updateUserByAdmin = useCallback(
    (
      id: string,
      updates: Partial<Pick<User, 'fullName' | 'phoneNumber' | 'department' | 'studentId'>>
    ) => {
      if (currentUser?.role !== 'ADMIN') throw new Error('Admin access required.');
      setUsers((prev) =>
        prev.map((u) => (u.id === id ? { ...u, ...updates } : u))
      );
      appendLog('UPDATE_USER', 'USER', id, `Updated user profile ${id}`);
    },
    [currentUser, setUsers, appendLog]
  );

  const toggleUserStatus = useCallback(
    (id: string) => {
      if (currentUser?.role !== 'ADMIN') throw new Error('Admin access required.');
      if (id === currentUser.id) {
        throw new Error('You cannot deactivate your own administrator account.');
      }
      const target = users.find((u) => u.id === id);
      if (!target) return;
      const nextStatus = target.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
      setUsers((prev) =>
        prev.map((u) => (u.id === id ? { ...u, status: nextStatus } : u))
      );
      appendLog('TOGGLE_USER_STATUS', 'USER', id, `Set user ${target.fullName} status to ${nextStatus}`);
    },
    [currentUser, users, setUsers, appendLog]
  );

  // Rental Workflow
  const submitRentalRequest = useCallback(
    (input: CreateRentalInput): RentalRequest => {
      if (!currentUser) {
        throw new Error('You must be logged in to submit a rental request.');
      }
      const eq = equipment.find((e) => e.id === input.equipmentId);
      const check = validateRentalRequest({
        equipment: eq,
        quantity: input.quantity,
        borrowDate: input.borrowDate,
        expectedReturnDate: input.expectedReturnDate,
      });
      if (!check.valid) {
        const firstErr = Object.values(check.errors)[0] || 'Invalid rental request.';
        throw new Error(firstErr);
      }

      const now = new Date().toISOString();
      const newRental: RentalRequest = {
        id: `RNT-2026-${String(rawRentals.length + 1).padStart(3, '0')}`,
        userId: currentUser.id,
        equipmentId: input.equipmentId,
        quantity: input.quantity,
        borrowDate: input.borrowDate,
        expectedReturnDate: input.expectedReturnDate,
        status: 'PENDING',
        purpose: sanitizeText(input.purpose) || 'Laboratory experiment',
        createdAt: now,
        updatedAt: now,
        returnSubmissionStatus: 'NONE',
      };

      setRentals((prev) => [newRental, ...prev]);
      pushNotification({
        recipientRole: 'ADMIN',
        type: 'RENTAL_REQUEST',
        title: 'New Rental Request',
        message: `${currentUser.fullName} requested ${input.quantity}x ${eq!.name}.`,
        relatedRentalId: newRental.id,
      });
      appendLog(
        'SUBMIT_RENTAL_REQUEST',
        'RENTAL',
        newRental.id,
        `Requested ${input.quantity}x ${eq!.name}`
      );
      return newRental;
    },
    [currentUser, equipment, rawRentals.length, setRentals, pushNotification, appendLog]
  );

  const cancelRentalRequest = useCallback(
    (rentalId: string) => {
      if (!currentUser) throw new Error('Authentication required.');
      const rental = rawRentals.find((r) => r.id === rentalId);
      if (!rental) throw new Error('Rental request not found.');
      if (rental.userId !== currentUser.id && currentUser.role !== 'ADMIN') {
        throw new Error('You can only cancel your own rental requests.');
      }
      if (rental.status !== 'PENDING') {
        throw new Error('Only pending rental requests can be cancelled.');
      }
      setRentals((prev) => prev.filter((r) => r.id !== rentalId));
      appendLog('CANCEL_RENTAL', 'RENTAL', rentalId, `Cancelled pending rental ${rentalId}`);
    },
    [currentUser, rawRentals, setRentals, appendLog]
  );

  const approveRentalRequest = useCallback(
    (rentalId: string) => {
      if (currentUser?.role !== 'ADMIN') throw new Error('Admin access required.');
      const rental = rawRentals.find((r) => r.id === rentalId);
      if (!rental) throw new Error('Rental not found.');
      if (rental.status !== 'PENDING') {
        throw new Error('Only pending requests can be approved.');
      }
      const eq = equipment.find((e) => e.id === rental.equipmentId);
      if (!eq || eq.availableQuantity < rental.quantity) {
        throw new Error('Insufficient available equipment quantity to approve this request.');
      }

      setRentals((prev) =>
        prev.map((r) =>
          r.id === rentalId
            ? {
                ...r,
                status: 'APPROVED',
                approvedBy: currentUser.id,
                updatedAt: new Date().toISOString(),
              }
            : r
        )
      );

      pushNotification({
        recipientRole: 'USER',
        recipientUserId: rental.userId,
        type: 'RENTAL_APPROVED',
        title: 'Rental Request Approved',
        message: `Your request ${rental.id} for ${eq.name} has been approved. Please visit ${eq.location} for handover.`,
        relatedRentalId: rental.id,
      });
      appendLog('APPROVE_RENTAL', 'RENTAL', rentalId, `Approved rental ${rentalId}`);
    },
    [currentUser, rawRentals, equipment, setRentals, pushNotification, appendLog]
  );

  const rejectRentalRequest = useCallback(
    (rentalId: string, reason: string) => {
      if (currentUser?.role !== 'ADMIN') throw new Error('Admin access required.');
      const cleanReason = sanitizeText(reason);
      if (!cleanReason) {
        throw new Error('Please provide a rejection reason.');
      }
      const rental = rawRentals.find((r) => r.id === rentalId);
      if (!rental) throw new Error('Rental not found.');
      const eq = equipment.find((e) => e.id === rental.equipmentId);

      setRentals((prev) =>
        prev.map((r) =>
          r.id === rentalId
            ? {
                ...r,
                status: 'REJECTED',
                rejectionReason: cleanReason,
                approvedBy: currentUser.id,
                updatedAt: new Date().toISOString(),
              }
            : r
        )
      );

      pushNotification({
        recipientRole: 'USER',
        recipientUserId: rental.userId,
        type: 'RENTAL_REJECTED',
        title: 'Rental Request Rejected',
        message: `Request ${rental.id} (${eq?.name ?? 'Equipment'}) was rejected: ${cleanReason}`,
        relatedRentalId: rental.id,
      });
      appendLog('REJECT_RENTAL', 'RENTAL', rentalId, `Rejected rental ${rentalId}: ${cleanReason}`);
    },
    [currentUser, rawRentals, equipment, setRentals, pushNotification, appendLog]
  );

  const handoverEquipment = useCallback(
    (rentalId: string) => {
      if (currentUser?.role !== 'ADMIN') throw new Error('Admin access required.');
      const rental = rawRentals.find((r) => r.id === rentalId);
      if (!rental) throw new Error('Rental not found.');
      if (rental.status !== 'APPROVED') {
        throw new Error('Only approved rentals can be handed over.');
      }
      const eq = equipment.find((e) => e.id === rental.equipmentId);
      if (!eq || eq.availableQuantity < rental.quantity) {
        throw new Error('Insufficient available quantity for handover.');
      }

      const nextAvail = eq.availableQuantity - rental.quantity;
      setEquipment((prev) =>
        prev.map((e) =>
          e.id === eq.id
            ? {
                ...e,
                availableQuantity: nextAvail,
                status: nextAvail === 0 ? 'BORROWED' : e.status,
              }
            : e
        )
      );

      setRentals((prev) =>
        prev.map((r) =>
          r.id === rentalId
            ? {
                ...r,
                status: 'BORROWED',
                updatedAt: new Date().toISOString(),
              }
            : r
        )
      );
      appendLog('HANDOVER_EQUIPMENT', 'RENTAL', rentalId, `Handed over ${rental.quantity}x ${eq.name}`);
    },
    [currentUser, rawRentals, equipment, setEquipment, setRentals, appendLog]
  );

  const submitReturnRequest = useCallback(
    (input: SubmitReturnInput) => {
      if (!currentUser) throw new Error('Authentication required.');
      const rental = rentals.find((r) => r.id === input.rentalId);
      if (!rental) throw new Error('Rental not found.');
      if (rental.userId !== currentUser.id) {
        throw new Error('You can only submit returns for your own rentals.');
      }
      if (rental.status !== 'BORROWED' && rental.status !== 'OVERDUE') {
        throw new Error('Only borrowed or overdue equipment can be returned.');
      }
      const eq = equipment.find((e) => e.id === rental.equipmentId);

      setRentals((prev) =>
        prev.map((r) =>
          r.id === input.rentalId
            ? {
                ...r,
                returnSubmissionStatus: 'PENDING_CONFIRMATION',
                returnNotes: sanitizeText(input.returnNotes),
                returnImageUrl: input.returnImageUrl,
                updatedAt: new Date().toISOString(),
              }
            : r
        )
      );

      pushNotification({
        recipientRole: 'ADMIN',
        type: 'RETURN_SUBMITTED',
        title: 'Equipment Return Submitted',
        message: `${currentUser.fullName} submitted a return for ${eq?.name ?? rental.equipmentId}.`,
        relatedRentalId: rental.id,
      });
      appendLog('SUBMIT_RETURN', 'RETURN', rental.id, `User submitted return for ${rental.id}`);
    },
    [currentUser, rentals, equipment, setRentals, pushNotification, appendLog]
  );

  const confirmReturn = useCallback(
    (input: ConfirmReturnInput) => {
      if (currentUser?.role !== 'ADMIN') throw new Error('Admin access required.');
      const rental = rentals.find((r) => r.id === input.rentalId);
      if (!rental) throw new Error('Rental not found.');
      if (rental.status !== 'BORROWED' && rental.status !== 'OVERDUE') {
        throw new Error('Rental is not in a returnable state.');
      }

      const damaged = Math.max(0, Math.min(rental.quantity, input.damagedQuantity));
      const missing = Math.max(0, Math.min(rental.quantity - damaged, input.missingQuantity));
      const restoredQty = Math.max(0, rental.quantity - damaged - missing);

      const eq = equipment.find((e) => e.id === rental.equipmentId);
      if (eq) {
        const nextAvail = Math.min(eq.totalQuantity, eq.availableQuantity + restoredQty);
        const nextTotal = Math.max(0, eq.totalQuantity - missing);
        setEquipment((prev) =>
          prev.map((e) =>
            e.id === eq.id
              ? {
                  ...e,
                  totalQuantity: nextTotal,
                  availableQuantity: Math.min(nextTotal, nextAvail),
                  condition: damaged > 0 ? 'DAMAGED' : input.returnCondition,
                  status:
                    damaged > 0 && nextAvail === 0
                      ? 'MAINTENANCE'
                      : nextAvail > 0
                        ? 'AVAILABLE'
                        : e.status,
                }
              : e
          )
        );
      }

      setRentals((prev) =>
        prev.map((r) =>
          r.id === input.rentalId
            ? {
                ...r,
                status: 'RETURNED',
                actualReturnDate: input.actualReturnDate || getTodayIso(),
                returnSubmissionStatus: 'CONFIRMED',
                returnCondition: input.returnCondition,
                damagedQuantity: damaged,
                missingQuantity: missing,
                returnNotes: sanitizeText(input.returnNotes) || r.returnNotes,
                updatedAt: new Date().toISOString(),
              }
            : r
        )
      );

      pushNotification({
        recipientRole: 'USER',
        recipientUserId: rental.userId,
        type: 'RETURN_CONFIRMED',
        title: 'Equipment Return Confirmed',
        message: `Return for ${eq?.name ?? rental.equipmentId} (${rental.id}) has been confirmed by the lab administrator.`,
        relatedRentalId: rental.id,
      });
      appendLog(
        'CONFIRM_RETURN',
        'RETURN',
        rental.id,
        `Confirmed return (Restored: ${restoredQty}, Damaged: ${damaged}, Missing: ${missing})`
      );
    },
    [currentUser, rentals, equipment, setEquipment, setRentals, pushNotification, appendLog]
  );

  const markNotificationRead = useCallback(
    (id: string) => {
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
    },
    [setNotifications]
  );

  const markAllNotificationsRead = useCallback(
    (user: User) => {
      setNotifications((prev) =>
        prev.map((n) => {
          const isMine =
            user.role === 'ADMIN'
              ? n.recipientRole === 'ADMIN' || n.recipientRole === 'ALL'
              : n.recipientUserId === user.id || n.recipientRole === 'ALL';
          return isMine ? { ...n, isRead: true } : n;
        })
      );
    },
    [setNotifications]
  );

  const resetDemoData = useCallback(() => {
    Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
    setCategoriesState(INITIAL_CATEGORIES);
    setEquipmentState(INITIAL_EQUIPMENT);
    setRentalsState(INITIAL_RENTALS);
    setNotificationsState(INITIAL_NOTIFICATIONS);
    setLogsState(INITIAL_ACTIVITY_LOGS);
  }, []);

  return (
    <LabContext.Provider
      value={{
        categories,
        equipment,
        rentals,
        notifications,
        activityLogs,
        addEquipment,
        updateEquipment,
        deleteEquipment,
        addCategory,
        updateCategory,
        deleteCategory,
        updateUserByAdmin,
        toggleUserStatus,
        submitRentalRequest,
        cancelRentalRequest,
        approveRentalRequest,
        rejectRentalRequest,
        handoverEquipment,
        submitReturnRequest,
        confirmReturn,
        markNotificationRead,
        markAllNotificationsRead,
        resetDemoData,
      }}
    >
      {children}
    </LabContext.Provider>
  );
};

export function useLab(): LabContextValue {
  const ctx = useContext(LabContext);
  if (!ctx) throw new Error('useLab must be used within LabProvider');
  return ctx;
}
