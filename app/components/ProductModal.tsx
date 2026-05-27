'use client';

import { Modal, Text, Divider } from '@shopify/polaris';
import type { Product } from '../types/product';

interface ProductModalProps {
  product: Product;
  onClose: () => void;
}

function StarRating({ rate }: { rate: number }) {
  return (
    <span>
      {[1, 2, 3, 4, 5].map(star => (
        <span
          key={star}
          style={{
            color: star <= Math.round(rate) ? '#FFB800' : '#D1D5DB',
            fontSize: '16px',
          }}
        >
          ★
        </span>
      ))}
    </span>
  );
}

// Reusable detail row used in the Details section
function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <Text as="span" fontWeight="bold">{label}: </Text>
      {children}
    </div>
  );
}

export default function ProductModal({ product, onClose }: ProductModalProps) {
  const inventoryTone =
    product.inventory === null ? 'subdued' : product.inventory < 0 ? 'critical' : 'base';

  return (
    <Modal open onClose={onClose} title={product.title}>
      <Modal.Section>
        {/* Product Image */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            padding: '24px 0',
            background: '#FAFAFA',
            borderRadius: '8px',
            marginBottom: '24px',
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={product.image}
            alt={product.title}
            style={{ maxHeight: '280px', maxWidth: '100%', objectFit: 'contain' }}
          />
        </div>

        <Divider />

        {/* Description */}
        <div style={{ marginTop: '24px', marginBottom: '24px' }}>
          <Text variant="headingMd" as="h3">A Description:</Text>
          <div style={{ marginTop: '8px' }}>
            <Text as="p" tone="subdued">{product.description}</Text>
          </div>
        </div>

        <Divider />

        {/* Rating */}
        <div style={{ marginTop: '24px', marginBottom: '24px' }}>
          <Text variant="headingMd" as="h3">Rating:</Text>
          <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Text as="span" fontWeight="bold">Score: </Text>
              <Text as="span">{product.rating.rate}</Text>
              <StarRating rate={product.rating.rate} />
            </div>
            <DetailRow label="Rated by">
              <Text as="span">{product.rating.count} customers</Text>
            </DetailRow>
          </div>
        </div>

        <Divider />

        {/* Details */}
        <div style={{ marginTop: '24px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <Text variant="headingMd" as="h3">Details</Text>
          <div style={{ marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <DetailRow label="Price">
              <Text as="span">${product.price.toFixed(2)}</Text>
            </DetailRow>
            <DetailRow label="Category">
              <Text as="span">{product.category}</Text>
            </DetailRow>
            {product.vendor && (
              <DetailRow label="Vendor">
                <Text as="span">{product.vendor}</Text>
              </DetailRow>
            )}
            {product.type && (
              <DetailRow label="Type">
                <Text as="span">{product.type}</Text>
              </DetailRow>
            )}
            <DetailRow label="Inventory">
              <Text as="span" tone={inventoryTone}>
                {product.inventory === null ? 'Not tracked' : String(product.inventory)}
              </Text>
            </DetailRow>
          </div>
        </div>
      </Modal.Section>
    </Modal>
  );
}
