export type ProductKind = 'sheet' | 'strip' | 'roll';
export type ProductMediaCategory = 'product' | 'installation' | 'customer';

export interface ProductGalleryImage {
  url: string;
  publicId: string | null;
  alt: string;
  category: ProductMediaCategory;
  caption: string;
}

export interface ProductSpecification {
  name: string;
  value: string;
}

export interface ProductRecord {
  id: string;
  name: string;
  size: string;
  width: number | null;
  length: number | null;
  kind: ProductKind;
  calculatorEnabled: boolean;
  price: number | null;
  unitName: string;
  material: string | null;
  origin: string | null;
  thicknessMm: number | null;
  guide: string | null;
  imageUrl: string | null;
  imagePublicId: string | null;
  imageAlt: string;
  galleryImages: ProductGalleryImage[];
  installationVideos: string[];
  specifications: ProductSpecification[];
  description: string;
  active: boolean;
  featured: boolean;
  sortOrder: number;
  updatedAt: string;
}

function numberValue(value: unknown, field: string): number {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) throw new Error(`Invalid product ${field} in database.`);
  return parsed;
}

function nullableNumberValue(value: unknown, field: string): number | null {
  return value === null || value === undefined ? null : numberValue(value, field);
}

function nullableText(value: unknown): string | null {
  return typeof value === 'string' && value.length ? value : null;
}

function jsonArray(value: unknown, field: string): unknown[] {
  const parsed = typeof value === 'string' ? JSON.parse(value) : value;
  if (parsed === undefined || parsed === null) return [];
  if (!Array.isArray(parsed)) throw new Error(`Invalid product ${field} in database.`);
  return parsed;
}

function mapGalleryImages(value: unknown): ProductGalleryImage[] {
  return jsonArray(value, 'gallery images').map((item) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      throw new Error('Invalid product gallery image in database.');
    }
    const image = item as Record<string, unknown>;
    const category = image.category ?? 'product';
    if (
      typeof image.url !== 'string' ||
      (category !== 'product' && category !== 'installation' && category !== 'customer')
    ) {
      throw new Error('Invalid product gallery image in database.');
    }
    return {
      url: image.url,
      publicId: nullableText(image.publicId),
      alt: typeof image.alt === 'string' ? image.alt : '',
      category,
      caption: typeof image.caption === 'string' ? image.caption : '',
    };
  });
}

function mapSpecifications(value: unknown): ProductSpecification[] {
  return jsonArray(value, 'specifications').map((item) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      throw new Error('Invalid product specification in database.');
    }
    const specification = item as Record<string, unknown>;
    if (typeof specification.name !== 'string' || typeof specification.value !== 'string') {
      throw new Error('Invalid product specification in database.');
    }
    return { name: specification.name, value: specification.value };
  });
}

function mapInstallationVideos(value: unknown): string[] {
  return jsonArray(value, 'installation videos').map((item) => {
    if (typeof item !== 'string') throw new Error('Invalid product installation video in database.');
    return item;
  });
}

export function mapProductRecord(row: Record<string, unknown>): ProductRecord {
  const kind = row.kind;
  if (kind !== 'sheet' && kind !== 'strip' && kind !== 'roll') {
    throw new Error('Invalid product kind in database.');
  }

  return {
    id: String(row.id),
    name: String(row.name),
    size: String(row.size),
    width: nullableNumberValue(row.width_m, 'width'),
    length: nullableNumberValue(row.length_m, 'length'),
    kind,
    calculatorEnabled: row.calculator_enabled !== false,
    price: row.price === null || row.price === undefined ? null : numberValue(row.price, 'price'),
    unitName: String(row.unit_name),
    material: nullableText(row.material),
    origin: nullableText(row.origin),
    thicknessMm:
      row.thickness_mm === null || row.thickness_mm === undefined
        ? null
        : numberValue(row.thickness_mm, 'thickness'),
    guide: nullableText(row.guide),
    imageUrl: nullableText(row.image_url),
    imagePublicId: nullableText(row.image_public_id),
    imageAlt: typeof row.image_alt === 'string' ? row.image_alt : '',
    galleryImages: mapGalleryImages(row.gallery_images),
    installationVideos: mapInstallationVideos(row.installation_videos),
    specifications: mapSpecifications(row.specifications),
    description: typeof row.description === 'string' ? row.description : '',
    active: row.active === true,
    featured: row.featured === true,
    sortOrder: numberValue(row.sort_order, 'sort order'),
    updatedAt: String(row.updated_at),
  };
}

export function publicProduct(
  product: ProductRecord,
): Omit<ProductRecord, 'imagePublicId' | 'updatedAt' | 'galleryImages'> & {
  galleryImages: Omit<ProductGalleryImage, 'publicId'>[];
} {
  return {
    id: product.id,
    name: product.name,
    size: product.size,
    width: product.width,
    length: product.length,
    kind: product.kind,
    calculatorEnabled: product.calculatorEnabled,
    price: product.price,
    unitName: product.unitName,
    material: product.material,
    origin: product.origin,
    thicknessMm: product.thicknessMm,
    guide: product.guide,
    imageUrl: product.imageUrl,
    imageAlt: product.imageAlt,
    galleryImages: product.galleryImages.map(({ url, alt, category, caption }) => ({
      url,
      alt,
      category,
      caption,
    })),
    installationVideos: product.installationVideos,
    specifications: product.specifications,
    description: product.description,
    active: product.active,
    featured: product.featured,
    sortOrder: product.sortOrder,
  };
}
