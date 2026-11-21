import { describe, expect, it } from 'vitest';
import { productSchema } from '../validation/schemas';
import { mapProductRecord, publicProduct } from '../lib/products';

const validProduct = {
  name: 'Stone-coated roof tile',
  size: '0.45 mm | Low Gauge',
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
    expect(product.galleryImages).toEqual([]);
    expect(product.installationVideos).toEqual([]);
    expect(product.specifications).toEqual([]);
    expect(product.active).toBe(true);
    expect(product.featured).toBe(false);
    expect(product.sortOrder).toBe(0);
  });

  it('rejects invalid dimensions and non-positive thickness', () => {
    expect(() => productSchema.parse({ ...validProduct, width: 0 })).toThrow();
    expect(() => productSchema.parse({ ...validProduct, thicknessMm: 0 })).toThrow();
  });

  it('allows products without dimensions only when excluded from the calculator', () => {
    const roofingProduct = productSchema.parse({
      ...validProduct,
      width: null,
      length: null,
      calculatorEnabled: false,
    });

    expect(roofingProduct.calculatorEnabled).toBe(false);
    expect(roofingProduct.width).toBeNull();
    expect(() => productSchema.parse({ ...validProduct, width: null, length: null })).toThrow();
  });

  it('accepts product, installation, and customer gallery images with specifications and video links', () => {
    const product = productSchema.parse({
      ...validProduct,
      galleryImages: [{
        url: 'https://res.cloudinary.com/example/image/upload/product.jpg',
        publicId: 'products/product',
        alt: 'Installed stone-coated roof tile',
        category: 'customer',
        caption: 'Customer living-room installation',
      }],
      installationVideos: ['https://youtu.be/installation123'],
      specifications: [{ name: 'Finish', value: 'Polished' }],
    });

    expect(product.galleryImages[0].category).toBe('customer');
    expect(product.installationVideos).toEqual(['https://youtu.be/installation123']);
    expect(product.specifications[0]).toEqual({ name: 'Finish', value: 'Polished' });
  });

  it('rejects unsupported installation-video hosts and oversized galleries', () => {
    expect(() => productSchema.parse({
      ...validProduct,
      installationVideos: ['https://example.com/installation'],
    })).toThrow();
    expect(() => productSchema.parse({
      ...validProduct,
      galleryImages: Array.from({ length: 25 }, () => ({
        url: 'https://res.cloudinary.com/example/image/upload/product.jpg',
      })),
    })).toThrow();
  });

  it('requires secure image URLs', () => {
    expect(() => productSchema.parse({
      ...validProduct,
      galleryImages: [{ url: 'http://example.com/product.jpg' }],
    })).toThrow();
  });
});

describe('product record mapping', () => {
  const legacyRecord = {
    id: 'stone-coated-classic-low-045-all-colors',
    name: 'Stone-coated roof tile',
    size: '0.45 mm | Low Gauge',
    width_m: 1.2192,
    length_m: 2.4384,
    kind: 'sheet',
    price: 30000,
    unit_name: 'sheet',
    active: true,
    featured: false,
    sort_order: 0,
    updated_at: '2026-01-01T00:00:00.000Z',
  };

  it('keeps legacy rows valid and omits Cloudinary public IDs from public products', () => {
    const product = mapProductRecord({
      ...legacyRecord,
      image_url: 'https://res.cloudinary.com/example/image/upload/product.jpg',
      image_public_id: 'products/product',
      gallery_images: [{
        url: 'https://res.cloudinary.com/example/image/upload/product.jpg',
        publicId: 'products/product',
        alt: 'Stone-coated roof tile',
        category: 'product',
        caption: '',
      }],
      installation_videos: ['https://youtu.be/installation123'],
      specifications: [{ name: 'Finish', value: 'Polished' }],
    });
    const publicRecord = publicProduct(product);

    expect(mapProductRecord(legacyRecord).galleryImages).toEqual([]);
    expect(publicRecord.galleryImages[0]).toEqual({
      url: 'https://res.cloudinary.com/example/image/upload/product.jpg',
      alt: 'Stone-coated roof tile',
      category: 'product',
      caption: '',
    });
    expect(publicRecord.galleryImages[0]).not.toHaveProperty('publicId');
    expect(publicRecord).not.toHaveProperty('imagePublicId');
  });
});
