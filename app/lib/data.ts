import type { FakeProduct, Product } from '../types/product';

export const PRODUCT_META: Record<number, { status: 'Draft' | 'Active' | 'Archived'; inventory: number | null; type: string; vendor: string }> = {
  1: { status: 'Draft', inventory: 1501, type: '', vendor: 'Rustic LTD' },
  2: { status: 'Active', inventory: -177, type: 'Outdoor', vendor: 'Boring Rock' },
  3: { status: 'Archived', inventory: null, type: '', vendor: 'Rustic LTD' },
  4: { status: 'Archived', inventory: 1456, type: 'Indoor', vendor: 'Rustic LTD' },
  5: { status: 'Draft', inventory: null, type: '', vendor: 'partners-demo' },
  6: { status: 'Archived', inventory: null, type: '', vendor: 'Boring Rock' },
  7: { status: 'Draft', inventory: null, type: 'Outdoor', vendor: 'partners-demo' },
  8: { status: 'Draft', inventory: -146, type: 'Indoor', vendor: 'partners-demo' },
  9: { status: 'Archived', inventory: null, type: 'Indoor', vendor: 'partners-demo' },
  10: { status: 'Draft', inventory: null, type: '', vendor: 'Rustic LTD' },
  11: { status: 'Active', inventory: 254, type: 'Indoor', vendor: 'Boring Rock' },
  12: { status: 'Archived', inventory: null, type: 'Outdoor', vendor: 'partners-demo' },
  13: { status: 'Draft', inventory: 300, type: '', vendor: 'Rustic LTD' },
  14: { status: 'Active', inventory: -50, type: 'Outdoor', vendor: 'Boring Rock' },
  15: { status: 'Archived', inventory: null, type: 'Indoor', vendor: 'partners-demo' },
  16: { status: 'Draft', inventory: 120, type: '', vendor: 'Rustic LTD' },
  17: { status: 'Active', inventory: null, type: 'Outdoor', vendor: 'Boring Rock' },
  18: { status: 'Archived', inventory: 890, type: 'Indoor', vendor: 'partners-demo' },
  19: { status: 'Draft', inventory: null, type: '', vendor: 'Rustic LTD' },
  20: { status: 'Active', inventory: 560, type: 'Indoor', vendor: 'Boring Rock' },
};

export async function fetchProducts(): Promise<Product[]> {
  const res = await fetch('https://fakestoreapi.com/products');
  if (!res.ok) throw new Error('Network response was not ok');
  const data: FakeProduct[] = await res.json();
  return data.map(p => ({
    ...p,
    ...(PRODUCT_META[p.id] ?? { status: 'Draft', inventory: null, type: '', vendor: 'partners-demo' }),
  })) as Product[];
}
