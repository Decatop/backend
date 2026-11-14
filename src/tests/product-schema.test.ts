import { describe, expect, it } from 'vitest';
import { productSchema } from '../validation/schemas';

const validProduct = {
  name: 'PVC/UV marble sheet',
  size: '4ft x 8ft',
  width: 1.2192,
  length: 2.4384,
  kind: 'sheet',
  price: '',
  unitName: 'sheet',
};

describe('productSchema', () => {
  it('accepts a product with price on request and applies catalog defaults', () => {
    const product = productSchema.parse(validProduct);

    expect(product.price).toBeNull();
    expect(product.active).toBe(true);
    expect(product.featured).toBe(false);
    expect(product.sortOrder).toBe(0);
  });

  it('rejects invalid dimensions and non-positive thickness', () => {
    expect(() => productSchema.parse({ ...validProduct, width: 0 })).toThrow();
    expect(() => productSchema.parse({ ...validProduct, thicknessMm: 0 })).toThrow();
  });
});
