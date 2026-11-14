export type ProductKind = 'sheet' | 'strip' | 'roll';

export interface ProductRecord {
  id: string;
  name: string;
  size: string;
  width: number;
  length: number;
  kind: ProductKind;
  price: number | null;
  unitName: string;
  material: string | null;
  origin: string | null;
  thicknessMm: number | null;
  guide: string | null;
  imageUrl: string | null;
  imagePublicId: string | null;
  imageAlt: string;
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

function nullableText(value: unknown): string | null {
  return typeof value === 'string' && value.length ? value : null;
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
    width: numberValue(row.width_m, 'width'),
    length: numberValue(row.length_m, 'length'),
    kind,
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
    description: typeof row.description === 'string' ? row.description : '',
    active: row.active === true,
    featured: row.featured === true,
    sortOrder: numberValue(row.sort_order, 'sort order'),
    updatedAt: String(row.updated_at),
  };
}

export function publicProduct(
  product: ProductRecord,
): Omit<ProductRecord, 'imagePublicId' | 'updatedAt'> {
  return {
    id: product.id,
    name: product.name,
    size: product.size,
    width: product.width,
    length: product.length,
    kind: product.kind,
    price: product.price,
    unitName: product.unitName,
    material: product.material,
    origin: product.origin,
    thicknessMm: product.thicknessMm,
    guide: product.guide,
    imageUrl: product.imageUrl,
    imageAlt: product.imageAlt,
    description: product.description,
    active: product.active,
    featured: product.featured,
    sortOrder: product.sortOrder,
  };
}
