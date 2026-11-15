import fs from 'fs';
import path from 'path';
import { sql } from '../lib/db';
import { catalogProductSchema } from '../validation/schemas';

async function main() {
  const catalogPath = path.resolve(__dirname, '../../../users/src/data/surface-products.json');
  if (!fs.existsSync(catalogPath)) {
    throw new Error(`Product catalog not found at ${catalogPath}`);
  }

  const catalog = catalogProductSchema
    .array()
    .parse(JSON.parse(fs.readFileSync(catalogPath, 'utf8')));
  let insertedCount = 0;

  for (const [index, product] of catalog.entries()) {
    const inserted = await sql`
      INSERT INTO public.products (
        id, name, size, width_m, length_m, kind, calculator_enabled, price, unit_name,
        material, origin, thickness_mm, guide, image_url, image_public_id, image_alt,
        gallery_images, installation_videos, specifications, description, active,
        featured, sort_order
      ) VALUES (
        ${product.id}, ${product.name}, ${product.size}, ${product.width ?? null},
        ${product.length ?? null}, ${product.kind}, ${product.calculatorEnabled},
        ${product.price ?? null}, ${product.unitName}, ${product.material ?? null},
        ${product.origin ?? null}, ${product.thicknessMm ?? null}, ${product.guide ?? null},
        ${product.imageUrl ?? null}, ${product.imagePublicId ?? null}, ${product.imageAlt},
        ${JSON.stringify(product.galleryImages)}::jsonb,
        ${JSON.stringify(product.installationVideos)}::jsonb,
        ${JSON.stringify(product.specifications)}::jsonb, ${product.description},
        ${product.active}, ${product.featured}, ${index}
      )
      ON CONFLICT (id) DO NOTHING
      RETURNING id
    `;
    insertedCount += inserted.length;
  }

  console.log(`Seeded ${insertedCount} of ${catalog.length} products; existing products were preserved.`);
}

main().catch((error) => {
  console.error('Product seed failed:', error);
  process.exit(1);
});