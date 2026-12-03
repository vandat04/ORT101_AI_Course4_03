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
