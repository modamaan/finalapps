// Shared types used across ProductsPageClient, ProductModal, etc.

export interface Product {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  rating: { rate: number; count: number };
  status: 'Draft' | 'Active' | 'Archived';
  inventory: number | null;
  type: string;
  vendor: string;
}

export interface FakeProduct {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  rating: { rate: number; count: number };
}
