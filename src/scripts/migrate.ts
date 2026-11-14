import fs from 'fs';
import path from 'path';
import { sql } from '../lib/db';
import { catalogProductSchema } from '../validation/schemas';

function splitSqlStatements(sqlText: string): string[] {
  const statements: string[] = [];
  let current = '';
  let inDollarQuote = false;
  let dollarTag = '';
  let inSingleQuote = false;

  const lines = sqlText.split('\n');

  for (const line of lines) {
    const trimmed = line.trim();
    if (!inDollarQuote && !inSingleQuote && trimmed.startsWith('--')) {
      continue;
    }

    let idx = 0;
    while (idx < line.length) {
      const char = line[idx];

      if (char === "'" && !inDollarQuote) {
        // Toggles on each quote; an escaped '' toggles twice, leaving the state unchanged.
        inSingleQuote = !inSingleQuote;
      }

      if (char === '$' && !inSingleQuote) {
        const match = line.slice(idx).match(/^\$[a-zA-Z0-9_]*\$/);
        if (match) {
          const tag = match[0];
          if (!inDollarQuote) {
            inDollarQuote = true;
            dollarTag = tag;
          } else if (dollarTag === tag) {
            inDollarQuote = false;
            dollarTag = '';
          }
          current += tag;
          idx += tag.length;
          continue;
        }
      }

      if (char === ';' && !inDollarQuote && !inSingleQuote) {
        if (current.trim()) {
          statements.push(current.trim());
        }
        current = '';
      } else {
        current += char;
      }
      idx++;
    }
    current += '\n';
  }

  if (current.trim()) {
    statements.push(current.trim());
  }

  return statements;
}

async function main() {
  console.log('Applying database schema to Neon Database...');

  const schemaPath = path.resolve(__dirname, '../../../database/schema.sql');
  if (!fs.existsSync(schemaPath)) {
    throw new Error(`schema.sql file not found at ${schemaPath}`);
  }

  const schemaSql = fs.readFileSync(schemaPath, 'utf8');
  const statements = splitSqlStatements(schemaSql);

  console.log(`Executing ${statements.length} SQL statements...`);

  for (let i = 0; i < statements.length; i++) {
    const stmt = statements[i];
    try {
      await sql(stmt);
    } catch (err) {
      console.error(`❌ Statement ${i + 1} failed:`, stmt);
      throw err;
    }
  }

  const catalogPath = path.resolve(__dirname, '../../../users/src/data/surface-products.json');
  if (!fs.existsSync(catalogPath)) {
    throw new Error(`Product catalog not found at ${catalogPath}`);
  }
  const catalog = catalogProductSchema
    .array()
    .parse(JSON.parse(fs.readFileSync(catalogPath, 'utf8')));

  for (const [index, product] of catalog.entries()) {
    await sql`
      INSERT INTO public.products (
        id, name, size, width_m, length_m, kind, price, unit_name, material, origin,
        thickness_mm, guide, image_url, image_public_id, image_alt, description,
        active, featured, sort_order
      ) VALUES (
        ${product.id}, ${product.name}, ${product.size}, ${product.width}, ${product.length},
        ${product.kind}, ${product.price ?? null}, ${product.unitName}, ${product.material ?? null},
        ${product.origin ?? null}, ${product.thicknessMm ?? null}, ${product.guide ?? null},
        ${product.imageUrl ?? null}, ${product.imagePublicId ?? null}, ${product.imageAlt},
        ${product.description}, ${product.active}, ${product.featured}, ${index}
      )
      ON CONFLICT (id) DO NOTHING
    `;
  }

  console.log(`✅ Seeded ${catalog.length} initial catalog products (existing admin edits preserved).`);
  console.log(`✅ Database schema & tables migrated successfully!`);
}

main().catch((err) => {
  console.error('❌ Migration failed:', err);
  process.exit(1);
});
