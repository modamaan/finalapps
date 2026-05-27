'use client';

import { useCallback } from 'react';
import { Button, Checkbox, Text } from '@shopify/polaris';

interface MoreFiltersPanelProps {
  open: boolean;
  onClose: () => void;
  purchaseAvailability: string[];
  onPurchaseAvailabilityChange: (values: string[]) => void;
  productTypes: string[];
  onProductTypesChange: (values: string[]) => void;
  vendors: string[];
  onVendorsChange: (values: string[]) => void;
  onClearAll: () => void;
}

// Reusable clear link — replaces 3 identical inline button blocks
function ClearLink({ onClear }: { onClear: () => void }) {
  return (
    <div style={{ marginTop: '4px' }}>
      <button
        onClick={onClear}
        style={{
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          color: '#6D7175',
          fontSize: '14px',
          padding: 0,
        }}
      >
        Clear
      </button>
    </div>
  );
}

// -------------------------------------------------------------------
// Collapsible accordion section
// -------------------------------------------------------------------
import { useState } from 'react';

function FilterSection({
  title,
  selectedValues,
  children,
}: {
  title: string;
  selectedValues: string[];
  children: React.ReactNode;
}) {
  const [expanded, setExpanded] = useState(false);
  const hasSelection = selectedValues.length > 0;

  return (
    <div
      style={{
        borderBottom: '1px solid #E1E3E5',
        ...(hasSelection
          ? { outline: '2px solid #2C6ECB', outlineOffset: '-2px', borderRadius: '4px', marginBottom: '2px' }
          : {}),
      }}
    >
      <button
        onClick={() => setExpanded(v => !v)}
        style={{
          width: '100%',
          padding: '16px 20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          textAlign: 'left',
          gap: '8px',
        }}
        aria-expanded={expanded}
      >
        <div style={{ flex: 1 }}>
          <Text variant="headingSm" as="span" fontWeight="semibold">{title}</Text>
          {!expanded && hasSelection && (
            <div style={{ marginTop: '2px' }}>
              <Text variant="bodySm" as="span" tone="subdued">
                {selectedValues.join(', ')}
              </Text>
            </div>
          )}
        </div>

        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20" height="20" viewBox="0 0 20 20" fill="none"
          style={{
            transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.2s ease',
            flexShrink: 0,
            marginTop: '2px',
          }}
        >
          <path d="M5 7.5L10 12.5L15 7.5" stroke="#6D7175" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {expanded && (
        <div style={{ padding: '0 20px 20px' }}>{children}</div>
      )}
    </div>
  );
}

// -------------------------------------------------------------------
// Main MoreFiltersPanel
// -------------------------------------------------------------------
export default function MoreFiltersPanel({
  open,
  onClose,
  purchaseAvailability,
  onPurchaseAvailabilityChange,
  productTypes,
  onProductTypesChange,
  vendors,
  onVendorsChange,
  onClearAll,
}: MoreFiltersPanelProps) {

  const toggle = useCallback(
    (list: string[], value: string, setter: (v: string[]) => void) => {
      setter(list.includes(value) ? list.filter(o => o !== value) : [...list, value]);
    },
    []
  );

  const hasAnyFilter =
    purchaseAvailability.length > 0 ||
    productTypes.length > 0 ||
    vendors.length > 0;

  return (
    <>
      {/* Backdrop */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0, 0, 0, 0.5)',
          zIndex: 510,
          opacity: open ? 1 : 0,
          pointerEvents: open ? 'auto' : 'none',
          transition: 'opacity 0.25s ease',
        }}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Slide-in panel */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="More filters"
        style={{
          position: 'fixed',
          top: 0,
          right: 0,
          width: '380px',
          height: '100dvh',
          background: '#FFFFFF',
          zIndex: 511,
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '-4px 0 24px rgba(0, 0, 0, 0.15)',
          transform: open ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', borderBottom: '1px solid #E1E3E5', flexShrink: 0 }}>
          <Text variant="headingMd" as="h2">More filters</Text>
          <button
            onClick={onClose}
            aria-label="Close more filters"
            style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '6px', borderRadius: '4px', color: '#6D7175' }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M4 4L16 16M16 4L4 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {/* Scrollable sections */}
        <div style={{ flex: 1, overflowY: 'auto' }}>

          <FilterSection title="Purchase Availability" selectedValues={purchaseAvailability}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {['Online Store', 'Point of Sale', 'Buy Button'].map(opt => (
                <Checkbox
                  key={opt} label={opt}
                  checked={purchaseAvailability.includes(opt)}
                  onChange={() => toggle(purchaseAvailability, opt, onPurchaseAvailabilityChange)}
                />
              ))}
              {purchaseAvailability.length > 0 && <ClearLink onClear={() => onPurchaseAvailabilityChange([])} />}
            </div>
          </FilterSection>

          <FilterSection title="Product Type" selectedValues={productTypes}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {['Indoor', 'Outdoor'].map(opt => (
                <Checkbox
                  key={opt} label={opt}
                  checked={productTypes.includes(opt)}
                  onChange={() => toggle(productTypes, opt, onProductTypesChange)}
                />
              ))}
              {productTypes.length > 0 && <ClearLink onClear={() => onProductTypesChange([])} />}
            </div>
          </FilterSection>

          <FilterSection title="Vendor" selectedValues={vendors}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {['Rustic LTD', 'Boring Rock', 'partners-demo'].map(opt => (
                <Checkbox
                  key={opt} label={opt}
                  checked={vendors.includes(opt)}
                  onChange={() => toggle(vendors, opt, onVendorsChange)}
                />
              ))}
              {vendors.length > 0 && <ClearLink onClear={() => onVendorsChange([])} />}
            </div>
          </FilterSection>

        </div>

        {/* Footer */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', borderTop: '1px solid #E1E3E5', flexShrink: 0 }}>
          <Button disabled={!hasAnyFilter} onClick={onClearAll}>Clear all filters</Button>
          <Button variant="primary" onClick={onClose}>Done</Button>
        </div>
      </div>
    </>
  );
}
