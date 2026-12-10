import type { Equipment, RentalRequest, RentalStatus } from '../types';

export const MAX_IMAGE_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

/**
 * Sanitizes plain text input by trimming and stripping angle brackets
 * to prevent accidental HTML injection when persisted or displayed.
 */
export function sanitizeText(value: string): string {
  return value.replace(/[<>]/g, '').trim();
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isValidPhone(phone: string): boolean {
  return /^[0-9+\-\s()]{8,15}$/.test(phone.trim());
}

export function isValidStudentId(studentId: string): boolean {
  return /^[A-Za-z0-9-]{4,20}$/.test(studentId.trim());
}

export function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Computes effective rental status, automatically marking BORROWED rentals
 * as OVERDUE when expectedReturnDate is strictly before today.
 */
export function computeEffectiveRentalStatus(
  rental: Pick<RentalRequest, 'status' | 'expectedReturnDate'>,
  todayIso: string = getTodayIso()
): RentalStatus {
  if (rental.status === 'BORROWED' && rental.expectedReturnDate < todayIso) {
    return 'OVERDUE';
  }
  return rental.status;
}

export interface RentalValidationInput {
  equipment: Equipment | undefined;
  quantity: number;
  borrowDate: string;
  expectedReturnDate: string;
  todayIso?: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

/**
 * Validates a rental request against all laboratory business rules:
 * - Equipment must exist and not be MAINTENANCE or UNAVAILABLE
 * - Quantity must be >= 1 and <= availableQuantity
 * - Borrow date must be valid and >= today
 * - Expected return date must be strictly after borrow date
 */
export function validateRentalRequest(
  input: RentalValidationInput
): ValidationResult {
  const errors: Record<string, string> = {};
  const today = input.todayIso ?? getTodayIso();

  if (!input.equipment) {
    errors.equipmentId = 'Please select valid laboratory equipment.';
  } else {
    if (
      input.equipment.status === 'MAINTENANCE' ||
      input.equipment.status === 'UNAVAILABLE'
    ) {
      errors.equipmentId = `Equipment is currently ${input.equipment.status.toLowerCase()} and cannot be rented.`;
    } else if (input.equipment.availableQuantity <= 0) {
      errors.equipmentId = 'No units of this equipment are currently available.';
    }

    if (!Number.isInteger(input.quantity) || input.quantity < 1) {
      errors.quantity = 'Requested quantity must be at least 1.';
    } else if (input.quantity > input.equipment.availableQuantity) {
      errors.quantity = `Requested quantity (${input.quantity}) exceeds available quantity (${input.equipment.availableQuantity}).`;
    }
  }

  if (!input.borrowDate) {
    errors.borrowDate = 'Borrowing date is required.';
  } else if (input.borrowDate < today) {
    errors.borrowDate = 'Borrowing date cannot be in the past.';
  }

  if (!input.expectedReturnDate) {
    errors.expectedReturnDate = 'Expected return date is required.';
  } else if (input.borrowDate && input.expectedReturnDate <= input.borrowDate) {
    errors.expectedReturnDate = 'Expected return date must be after the borrowing date.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Validates an uploaded image file (type and size) before reading as data URL.
 */
export function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return 'Only JPEG, PNG, and WebP images are allowed.';
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return 'Image file size must not exceed 2 MB.';
  }
  return null;
}

export function formatDisplayDate(dateStr?: string): string {
  if (!dateStr) return '—';
  const d = new Date(dateStr.includes('T') ? dateStr : `${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function daysBetween(startIso: string, endIso: string): number {
  const start = new Date(`${startIso}T00:00:00`).getTime();
  const end = new Date(`${endIso}T00:00:00`).getTime();
  return Math.round((end - start) / (1000 * 60 * 60 * 24));
}
