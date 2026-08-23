export interface MockProductState {
  isBroken: boolean;
  brokenField?: string;
  price: string;
  originalPrice: string;
  stockCount: number;
  stockStatus: string;
  rating: string;
  productName: string;
  lastChanged: string;
  activeSelectorClass: {
    title: string;
    price: string;
    stock: string;
    rating: string;
  };
}

let mockStoreState: MockProductState = {
  isBroken: false,
  price: '$79.99',
  originalPrice: '$129.99',
  stockCount: 14,
  stockStatus: 'In Stock (14 units left)',
  rating: '4.8 / 5.0 (1,420 reviews)',
  productName: 'UltraWidget X-1000 Gaming Mouse',
  lastChanged: new Date().toISOString(),
  activeSelectorClass: {
    title: 'product-title-heading',
    price: 'product-price-display',
    stock: 'product-stock-badge',
    rating: 'product-rating-score'
  }
};

export function getMockStoreState(): MockProductState {
  return { ...mockStoreState };
}

export function updateMockStorePrice(newPrice: string, newOriginalPrice?: string): MockProductState {
  mockStoreState.price = newPrice;
  if (newOriginalPrice) mockStoreState.originalPrice = newOriginalPrice;
  mockStoreState.lastChanged = new Date().toISOString();
  return { ...mockStoreState };
}

export function breakMockStoreSelector(field: string = 'price'): MockProductState {
  mockStoreState.isBroken = true;
  mockStoreState.brokenField = field;
  if (field === 'price') {
    mockStoreState.activeSelectorClass.price = 'price-block-v2-shifted-renamed';
  } else if (field === 'stock') {
    mockStoreState.activeSelectorClass.stock = 'inventory-status-redesigned';
  } else if (field === 'title') {
    mockStoreState.activeSelectorClass.title = 'item-header-revamped';
  }
  mockStoreState.lastChanged = new Date().toISOString();
  return { ...mockStoreState };
}

export function healMockStoreSelector(): MockProductState {
  mockStoreState.isBroken = false;
  mockStoreState.brokenField = undefined;
  mockStoreState.activeSelectorClass = {
    title: 'product-title-heading',
    price: 'product-price-display',
    stock: 'product-stock-badge',
    rating: 'product-rating-score'
  };
  mockStoreState.lastChanged = new Date().toISOString();
  return { ...mockStoreState };
}

export function extractMockStoreData(fields: string[]): Record<string, any> {
  const result: Record<string, any> = {};

  fields.forEach(field => {
    const fLower = field.toLowerCase();
    
    // Check if broken
    if (mockStoreState.isBroken) {
      if (mockStoreState.brokenField === 'price' && (fLower.includes('price') || fLower.includes('cost'))) {
        result[field] = null; // Extraction failed due to broken selector!
        return;
      }
      if (mockStoreState.brokenField === 'stock' && (fLower.includes('stock') || fLower.includes('avail'))) {
        result[field] = null;
        return;
      }
      if (mockStoreState.brokenField === 'title' && (fLower.includes('title') || fLower.includes('name'))) {
        result[field] = null;
        return;
      }
    }

    if (fLower.includes('name') || fLower.includes('title')) {
      result[field] = mockStoreState.productName;
    } else if (fLower.includes('orig') || fLower.includes('mrp') || fLower.includes('regular')) {
      result[field] = mockStoreState.originalPrice;
    } else if (fLower.includes('price') || fLower.includes('cost') || fLower.includes('rate')) {
      result[field] = mockStoreState.price;
    } else if (fLower.includes('stock') || fLower.includes('avail')) {
      result[field] = mockStoreState.stockStatus;
    } else if (fLower.includes('rat') || fLower.includes('score') || fLower.includes('review')) {
      result[field] = mockStoreState.rating;
    } else if (fLower.includes('spec') || fLower.includes('feature')) {
      result[field] = '26,000 DPI Optical Sensor, 63g Lightweight Wireless, 80h Battery';
    } else {
      result[field] = `Verified Value (${field})`;
    }
  });

  return result;
}
