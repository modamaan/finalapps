'use client';

import { useState, useCallback, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Page,
  LegacyCard,
  IndexTable,
  Badge,
  Tabs,
  TextField,
  Button,
  Thumbnail,
  Text,
  Tag,
  useIndexResourceState,
  Spinner,
  Banner,
  Icon,
  InlineStack,
  BlockStack,
  Popover,
  Checkbox,
} from '@shopify/polaris';
import { SearchIcon } from '@shopify/polaris-icons';
import ProductModal from './components/ProductModal';
import MoreFiltersPanel from './components/MoreFiltersPanel';
import type { Product, FakeProduct } from './types/product';

// Module-level constant — describes a removable filter chip
type FilterTag = { label: string; onRemove: () => void };


const PRODUCT_META: Record<number, { status: 'Draft' | 'Active' | 'Archived'; inventory: number | null; type: string; vendor: string }> = {
  1:  { status: 'Draft',    inventory: 1501,  type: '',        vendor: 'Rustic LTD'   },
  2:  { status: 'Active',   inventory: -177,  type: 'Outdoor', vendor: 'Boring Rock'  },
  3:  { status: 'Archived', inventory: null,  type: '',        vendor: 'Rustic LTD'   },
  4:  { status: 'Archived', inventory: 1456,  type: 'Indoor',  vendor: 'Rustic LTD'   },
  5:  { status: 'Draft',    inventory: null,  type: '',        vendor: 'partners-demo' },
  6:  { status: 'Archived', inventory: null,  type: '',        vendor: 'Boring Rock'  },
  7:  { status: 'Draft',    inventory: null,  type: 'Outdoor', vendor: 'partners-demo' },
  8:  { status: 'Draft',    inventory: -146,  type: 'Indoor',  vendor: 'partners-demo' },
  9:  { status: 'Archived', inventory: null,  type: 'Indoor',  vendor: 'partners-demo' },
  10: { status: 'Draft',    inventory: null,  type: '',        vendor: 'Rustic LTD'   },
  11: { status: 'Active',   inventory: 254,   type: 'Indoor',  vendor: 'Boring Rock'  },
  12: { status: 'Archived', inventory: null,  type: 'Outdoor', vendor: 'partners-demo' },
  13: { status: 'Draft',    inventory: 300,   type: '',        vendor: 'Rustic LTD'   },
  14: { status: 'Active',   inventory: -50,   type: 'Outdoor', vendor: 'Boring Rock'  },
  15: { status: 'Archived', inventory: null,  type: 'Indoor',  vendor: 'partners-demo' },
  16: { status: 'Draft',    inventory: 120,   type: '',        vendor: 'Rustic LTD'   },
  17: { status: 'Active',   inventory: null,  type: 'Outdoor', vendor: 'Boring Rock'  },
  18: { status: 'Archived', inventory: 890,   type: 'Indoor',  vendor: 'partners-demo' },
  19: { status: 'Draft',    inventory: null,  type: '',        vendor: 'Rustic LTD'   },
  20: { status: 'Active',   inventory: 560,   type: 'Indoor',  vendor: 'Boring Rock'  },
};

function StatusBadge({ status }: { status: 'Draft' | 'Active' | 'Archived' }) {
  if (status === 'Active')   return <Badge tone="success">Active</Badge>;
  if (status === 'Archived') return <Badge tone="info">Archived</Badge>;
  return <Badge>Draft</Badge>;
}

const TABS = [
  { id: 'all',      content: 'All',      accessibilityLabel: 'All products',      panelID: 'all-panel'      },
  { id: 'active',   content: 'Active',   accessibilityLabel: 'Active products',   panelID: 'active-panel'   },
  { id: 'draft',    content: 'Draft',    accessibilityLabel: 'Draft products',    panelID: 'draft-panel'    },
  { id: 'archived', content: 'Archived', accessibilityLabel: 'Archived products', panelID: 'archived-panel' },
];

const TAB_STATUS: Record<number, Product['status']> = { 1: 'Active', 2: 'Draft', 3: 'Archived' };

export default function ProductsPage() {
  const { data: products = [], isLoading: loading, error: queryError } = useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      const res = await fetch('https://fakestoreapi.com/products');
      if (!res.ok) throw new Error('Network response was not ok');
      const data: FakeProduct[] = await res.json();
      return data.map(p => ({
        ...p,
        ...(PRODUCT_META[p.id] ?? { status: 'Draft', inventory: null, type: '', vendor: 'partners-demo' }),
      })) as Product[];
    },
  });

  const error = queryError ? 'Failed to load products. Please try again.' : null;

  const [selectedTab, setSelectedTab]         = useState(0);
  const [searchQuery, setSearchQuery]         = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Shared states — filter bar popovers + More Filters panel both read/write these
  const [purchaseFilter, setPurchaseFilter]         = useState<string[]>([]);
  const [purchasePopover, setPurchasePopover]       = useState(false);
  const [productTypeFilter, setProductTypeFilter]   = useState<string[]>([]);
  const [productTypePopover, setProductTypePopover] = useState(false);

  // Vendor — only in More Filters panel
  const [showMoreFilters, setShowMoreFilters] = useState(false);
  const [mfVendor, setMfVendor]               = useState<string[]>([]);

  const toggleOption = useCallback(
    (list: string[], value: string, setter: (v: string[]) => void) => {
      setter(list.includes(value) ? list.filter(o => o !== value) : [...list, value]);
    },
    []
  );

  const handleClearAllMoreFilters = useCallback(() => {
    setPurchaseFilter([]);
    setProductTypeFilter([]);
    setMfVendor([]);
  }, []);

  const filteredProducts = products.filter(p => {
    if (selectedTab > 0 && p.status !== TAB_STATUS[selectedTab]) return false;
    if (searchQuery && !p.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    if (productTypeFilter.length > 0 && !productTypeFilter.includes(p.type)) return false;
    if (mfVendor.length > 0 && !mfVendor.includes(p.vendor)) return false;
    return true;
  });

  const { selectedResources, allResourcesSelected, handleSelectionChange } =
    useIndexResourceState(filteredProducts.map(p => ({ id: String(p.id) })));

  // Active filter chips shown above the table
  const activeFilterTags = useMemo<FilterTag[]>(() => [
    ...purchaseFilter.map(v => ({
      label: `Available from: ${v}`,
      onRemove: () => setPurchaseFilter(prev => prev.filter(o => o !== v)),
    })),
    ...productTypeFilter.map(v => ({
      label: v,
      onRemove: () => setProductTypeFilter(prev => prev.filter(o => o !== v)),
    })),
    ...mfVendor.map(v => ({
      label: v,
      onRemove: () => setMfVendor(prev => prev.filter(o => o !== v)),
    })),
  ], [purchaseFilter, productTypeFilter, mfVendor]);

  const rowMarkup = useMemo(() => filteredProducts.map((product, index) => (
    <IndexTable.Row
      id={String(product.id)}
      key={product.id}
      selected={selectedResources.includes(String(product.id))}
      position={index}
      onClick={() => setSelectedProduct(product)}
    >
      <IndexTable.Cell>
        <Thumbnail source={product.image} alt={product.title} size="small" />
      </IndexTable.Cell>
      <IndexTable.Cell>
        <Text variant="bodyMd" fontWeight="bold" as="span">
          {product.title.length > 22 ? product.title.slice(0, 20) + '...' : product.title}
        </Text>
      </IndexTable.Cell>
      <IndexTable.Cell>
        <StatusBadge status={product.status} />
      </IndexTable.Cell>
      <IndexTable.Cell>
        {product.inventory !== null ? (
          <Text as="span" tone={product.inventory < 0 ? 'critical' : 'base'}>
            {String(product.inventory)}
          </Text>
        ) : (
          <Text as="span" tone="subdued">Inventory not tracked</Text>
        )}
      </IndexTable.Cell>
      <IndexTable.Cell>
        <Text as="span">{product.type}</Text>
      </IndexTable.Cell>
      <IndexTable.Cell>
        <Text as="span">{product.vendor}</Text>
      </IndexTable.Cell>
    </IndexTable.Row>
  )), [filteredProducts, selectedResources]);

  const purchaseActivator = (
    <Button
      disclosure={purchasePopover ? 'up' : 'down'}
      onClick={() => { setPurchasePopover(v => !v); setProductTypePopover(false); }}
    >
      Purchase Availability
    </Button>
  );

  const productTypeActivator = (
    <Button
      disclosure={productTypePopover ? 'up' : 'down'}
      onClick={() => { setProductTypePopover(v => !v); setPurchasePopover(false); }}
    >
      Product Type
    </Button>
  );

  return (
    <>
      <Page
        title="Products"
        primaryAction={{ content: 'Add Product', onAction: () => {} }}
        secondaryActions={[
          { content: 'Export', onAction: () => {} },
          { content: 'Import', onAction: () => {} },
        ]}
        actionGroups={[{
          title: 'More Options',
          actions: [
            { content: 'View activity log', onAction: () => {} },
            { content: 'Hide all SKUs',     onAction: () => {} },
          ],
        }]}
      >
        <LegacyCard>
          <Tabs tabs={TABS} selected={selectedTab} onSelect={setSelectedTab} />

          {/* Filter bar */}
          <LegacyCard.Section>
            <InlineStack gap="200" blockAlign="center">
              <div style={{ flex: 1 }}>
                <TextField
                  labelHidden
                  label="Search products"
                  placeholder="Filter items"
                  value={searchQuery}
                  onChange={setSearchQuery}
                  prefix={<Icon source={SearchIcon} />}
                  autoComplete="off"
                />
              </div>

              <Popover active={purchasePopover} activator={purchaseActivator} onClose={() => setPurchasePopover(false)}>
                <Popover.Pane>
                  <div style={{ padding: '12px 16px', minWidth: '220px' }}>
                    <BlockStack gap="200">
                      {['Online Store', 'Point of Sale', 'Buy Button'].map(opt => (
                        <Checkbox
                          key={opt} label={opt}
                          checked={purchaseFilter.includes(opt)}
                          onChange={() => toggleOption(purchaseFilter, opt, setPurchaseFilter)}
                        />
                      ))}
                      {purchaseFilter.length > 0 && (
                        <div style={{ marginTop: '4px' }}>
                          <Button variant="plain" onClick={() => setPurchaseFilter([])}>Clear</Button>
                        </div>
                      )}
                    </BlockStack>
                  </div>
                </Popover.Pane>
              </Popover>

              <Popover active={productTypePopover} activator={productTypeActivator} onClose={() => setProductTypePopover(false)}>
                <Popover.Pane>
                  <div style={{ padding: '12px 16px', minWidth: '180px' }}>
                    <BlockStack gap="200">
                      {['Indoor', 'Outdoor'].map(opt => (
                        <Checkbox
                          key={opt} label={opt}
                          checked={productTypeFilter.includes(opt)}
                          onChange={() => toggleOption(productTypeFilter, opt, setProductTypeFilter)}
                        />
                      ))}
                      {productTypeFilter.length > 0 && (
                        <div style={{ marginTop: '4px' }}>
                          <Button variant="plain" onClick={() => setProductTypeFilter([])}>Clear</Button>
                        </div>
                      )}
                    </BlockStack>
                  </div>
                </Popover.Pane>
              </Popover>

              <Button onClick={() => setShowMoreFilters(true)}>More filters</Button>
            </InlineStack>
          </LegacyCard.Section>

          {/* Active filter tag chips */}
          {activeFilterTags.length > 0 && (
            <LegacyCard.Section>
              <InlineStack gap="200" wrap>
                {activeFilterTags.map(tag => (
                  <Tag key={tag.label} onRemove={tag.onRemove}>{tag.label}</Tag>
                ))}
              </InlineStack>
            </LegacyCard.Section>
          )}

          {/* Table */}
          {loading ? (
            <LegacyCard.Section>
              <div style={{ display: 'flex', justifyContent: 'center', padding: '48px 0' }}>
                <Spinner accessibilityLabel="Loading products" />
              </div>
            </LegacyCard.Section>
          ) : error ? (
            <LegacyCard.Section>
              <Banner tone="critical">{error}</Banner>
            </LegacyCard.Section>
          ) : (
            <IndexTable
              resourceName={{ singular: 'product', plural: 'products' }}
              itemCount={filteredProducts.length}
              selectedItemsCount={allResourcesSelected ? 'All' : selectedResources.length}
              onSelectionChange={handleSelectionChange}
              headings={[
                { title: '' },
                { title: 'Product' },
                { title: 'Status' },
                { title: 'Inventory' },
                { title: 'Type' },
                { title: 'Vendor' },
              ]}
            >
              {rowMarkup}
            </IndexTable>
          )}
        </LegacyCard>
      </Page>

      {selectedProduct && (
        <ProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
      )}

      <MoreFiltersPanel
        open={showMoreFilters}
        onClose={() => setShowMoreFilters(false)}
        purchaseAvailability={purchaseFilter}
        onPurchaseAvailabilityChange={setPurchaseFilter}
        productTypes={productTypeFilter}
        onProductTypesChange={setProductTypeFilter}
        vendors={mfVendor}
        onVendorsChange={setMfVendor}
        onClearAll={handleClearAllMoreFilters}
      />
    </>
  );
}
