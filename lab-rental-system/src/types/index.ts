export type Role = 'ADMIN' | 'USER';

export type AccountStatus = 'ACTIVE' | 'INACTIVE';

export type EquipmentStatus =
  | 'AVAILABLE'
  | 'BORROWED'
  | 'MAINTENANCE'
  | 'UNAVAILABLE';

export type EquipmentCondition =
  | 'EXCELLENT'
  | 'GOOD'
  | 'FAIR'
  | 'DAMAGED';

export type RentalStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED'
  | 'BORROWED'
  | 'RETURNED'
  | 'OVERDUE';

export type ReturnSubmissionStatus =
  | 'NONE'
  | 'PENDING_CONFIRMATION'
  | 'CONFIRMED';

export type NotificationType =
  | 'RENTAL_REQUEST'
  | 'RENTAL_APPROVED'
  | 'RENTAL_REJECTED'
  | 'RETURN_SUBMITTED'
  | 'RETURN_CONFIRMED'
  | 'DEADLINE_REMINDER'
  | 'OVERDUE_ALERT';

export interface User {
  id: string;
  fullName: string;
  email: string;
  studentId: string;
  phoneNumber: string;
  role: Role;
  status: AccountStatus;
  registrationDate: string; // ISO date string YYYY-MM-DD
  department?: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  code: string;
}

export interface Equipment {
  id: string;
  name: string;
  description: string;
  categoryId: string;
  imageUrl: string;
  totalQuantity: number;
  availableQuantity: number;
  location: string;
  condition: EquipmentCondition;
  status: EquipmentStatus;
  rentalInstructions: string;
  modelNumber?: string;
  manufacturer?: string;
}

export interface RentalRequest {
  id: string;
  userId: string;
  equipmentId: string;
  quantity: number;
  borrowDate: string; // YYYY-MM-DD
  expectedReturnDate: string; // YYYY-MM-DD
  actualReturnDate?: string; // YYYY-MM-DD
  status: RentalStatus;
  purpose: string;
  rejectionReason?: string;
  createdAt: string; // ISO timestamp
  updatedAt: string; // ISO timestamp
  approvedBy?: string;
  returnSubmissionStatus: ReturnSubmissionStatus;
  returnNotes?: string;
  returnCondition?: EquipmentCondition;
  returnImageUrl?: string;
  damagedQuantity?: number;
  missingQuantity?: number;
}

export interface AppNotification {
  id: string;
  recipientRole: Role | 'ALL';
  recipientUserId?: string;
  type: NotificationType;
  title: string;
  message: string;
  relatedRentalId?: string;
  isRead: boolean;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  actorId: string;
  actorName: string;
  action: string;
  targetType: 'EQUIPMENT' | 'RENTAL' | 'USER' | 'CATEGORY' | 'RETURN';
  targetId: string;
  details: string;
  timestamp: string;
}

export interface AuthSession {
  token: string;
  user: User;
}

export interface ApiError {
  status: number;
  message: string;
  timestamp: string;
}
