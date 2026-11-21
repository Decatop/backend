import { sql } from '../lib/db';

async function main() {
  const headline = 'About {business_name}';
  const subheading = 'Imported roofing systems and materials for homes and projects across Nigeria.';
  const bodyHtml = `<p><strong>{business_name}</strong> supplies imported stone-coated tiles, aluminium roofing, alu-zinc sheets and roofing accessories. Products are listed by profile, gauge, grade, color and price unit.</p>
<h3>Stone-Coated Tiles</h3><p>Available profiles include Classic, Bond, Shingle, Milano and Roman. Listed gauges and prices vary by profile and color group.</p>
<h3>Aluminium Roofing</h3><p>The catalog includes long-span sheets, step tiles, Metcopo and standard-gauge caliper roofing. Gauge and A/B grade options are shown where provided.</p>
<h3>Alu-Zinc and Accessories</h3><p>Alu-zinc products include long-span sheets and 15-sheet bundles. Roofing accessories include sealant kits, nail packs and Sunbreaker products.</p>
<h3>Request a Quote</h3><p>Share your roof plan or measurements, project location, preferred profile, gauge and color to request current pricing and availability. Confirm price units, bundle quantities and accessory pack sizes before ordering.</p>`;

  const rows = await sql`
    INSERT INTO public.about_content (id, headline, subheading, body_html, stats, updated_at)
    VALUES (1, ${headline}, ${subheading}, ${bodyHtml}, '[]'::jsonb, NOW())
    ON CONFLICT (id) DO NOTHING
    RETURNING id, headline, updated_at;
  `;

  if (rows.length) {
    console.log('Roofing About content seeded:', rows[0]);
  } else {
    console.log('Existing About content preserved.');
  }
}

main().catch((error) => {
  console.error('Failed to seed About content:', error);
  process.exit(1);
});
