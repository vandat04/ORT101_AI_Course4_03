import { describe, expect, it } from 'vitest';
import { INITIAL_EQUIPMENT } from '../data/mockData';
import {
  computeEffectiveRentalStatus,
  isValidEmail,
  isValidStudentId,
  sanitizeText,
  validateRentalRequest,
} from '../utils/validation';

describe('Laboratory Rental Business Rules & Validation', () => {
  const availableEq = INITIAL_EQUIPMENT.find((e) => e.id === 'EQ-101')!;
  const maintenanceEq = INITIAL_EQUIPMENT.find((e) => e.id === 'EQ-106')!;

  it('rejects rental when requested quantity exceeds available quantity', () => {
    const res = validateRentalRequest({
      equipment: availableEq,
      quantity: availableEq.availableQuantity + 2,
      borrowDate: '2026-12-11',
      expectedReturnDate: '2026-12-15',
      todayIso: '2026-12-10',
    });
    expect(res.valid).toBe(false);
    expect(res.errors.quantity).toMatch(/exceeds available quantity/i);
  });

  it('rejects rental for equipment under maintenance', () => {
    const res = validateRentalRequest({
      equipment: maintenanceEq,
      quantity: 1,
      borrowDate: '2026-12-11',
      expectedReturnDate: '2026-12-15',
      todayIso: '2026-12-10',
    });
    expect(res.valid).toBe(false);
    expect(res.errors.equipmentId).toMatch(/maintenance/i);
  });

  it('rejects return date that is not after borrow date', () => {
    const res = validateRentalRequest({
      equipment: availableEq,
      quantity: 1,
      borrowDate: '2026-12-12',
      expectedReturnDate: '2026-12-12',
      todayIso: '2026-12-10',
    });
    expect(res.valid).toBe(false);
    expect(res.errors.expectedReturnDate).toMatch(/after the borrowing date/i);
  });

  it('accepts valid rental request within available stock and valid dates', () => {
    const res = validateRentalRequest({
      equipment: availableEq,
      quantity: 2,
      borrowDate: '2026-12-11',
      expectedReturnDate: '2026-12-14',
      todayIso: '2026-12-10',
    });
    expect(res.valid).toBe(true);
    expect(res.errors).toEqual({});
  });

  it('automatically marks BORROWED rental as OVERDUE when expectedReturnDate has passed', () => {
    expect(
      computeEffectiveRentalStatus(
        { status: 'BORROWED', expectedReturnDate: '2026-12-08' },
        '2026-12-10'
      )
    ).toBe('OVERDUE');

    expect(
      computeEffectiveRentalStatus(
        { status: 'RETURNED', expectedReturnDate: '2026-12-08' },
        '2026-12-10'
      )
    ).toBe('RETURNED');
  });

  it('sanitizes angle brackets and validates emails and student IDs', () => {
    expect(sanitizeText('  <script>alert(1)</script>  ')).toBe('scriptalert(1)/script');
    expect(isValidEmail('dat.tv@student.edu.vn')).toBe(true);
    expect(isValidEmail('invalid-email')).toBe(false);
    expect(isValidStudentId('SE180245')).toBe(true);
    expect(isValidStudentId('a!')).toBe(false);
  });
});
