export interface User {
  id: number;
  email: string;
  name: string;
  role: 'STUDENT' | 'ADMIN';
  createdAt: string;
}

export interface Equipment {
  id: number;
  code: string;
  name: string;
  category: string;
  totalQty: number;
  availableQty: number;
  borrowedQty: number;
  damagedQty: number;
  imageUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BorrowRecord {
  id: number;
  equipmentId: number;
  equipment: { id: number; code: string; name: string };
  userId: number;
  quantity: number;
  status: 'BORROWED' | 'RETURNED';
  returnGoodQty: number;
  returnDamagedQty: number;
  damageNote: string | null;
  returnImageUrl: string | null;
  borrowedAt: string;
  returnedAt: string | null;
}
