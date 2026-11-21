import { sql } from '../lib/db';
import { estimateReadingMinutes, slugify } from '../lib/slug';

type RoofingArticle = {
  slug: string;
  title: string;
  excerpt: string;
  contentHtml: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  categories: string[];
};

const CATEGORIES = [
  { name: 'Aluminium Roofing', description: 'Guides to aluminium roofing profiles, gauges and grades.' },
  { name: 'Roofing Guides', description: 'Practical information for comparing roofing products and preparing quotes.' },
  { name: 'Roofing Sheets Prices & Estimation', description: 'Price units, gauge options and information for roofing quotations.' },
  { name: 'Stone-Coated Roofing', description: 'Stone-coated tile profiles, gauges and color options.' },
];

const ARTICLES: RoofingArticle[] = [
  {
    slug: 'aluminium-or-stone-coated-roofing-lagos',
    title: 'Aluminium or Stone-Coated Roofing in Lagos? How to Choose',
    excerpt: 'Compare the roofing types in the Deca Top catalog and prepare the details needed for a project quote.',
    metaTitle: 'Aluminium or Stone-Coated Roofing in Lagos?',
    metaDescription: 'Compare aluminium and stone-coated roofing by profile, gauge, grade, color and listed price unit before requesting a quote in Lagos.',
    keywords: ['aluminium roofing Lagos', 'stone-coated roofing Nigeria', 'roofing profiles', 'roofing quote'],
    categories: ['Aluminium Roofing', 'Stone-Coated Roofing', 'Roofing Guides'],
    contentHtml: `<p>Choosing roofing starts with the building plan and the product options that fit the project. Deca Top lists aluminium long-span, step tiles, Metcopo and caliper products, as well as stone-coated tile profiles.</p>
<h2>Compare the listed products</h2><p>Aluminium products are listed by gauge, with A/B grades on selected long-span, step-tile and Metcopo products. Stone-coated tiles are listed in Classic, Bond, Shingle, Milano and Roman profiles. Their listed rates also vary by gauge and color group.</p>
<h2>What to confirm before ordering</h2><p>Share your roof plan or measurements, location, preferred profile, gauge, grade and color. Confirm the price unit, current availability and any accessories needed for your project.</p>
<p>For a quotation, use the product list to identify the options you want and contact Deca Top Global Roofing System with your project details.</p>`,
  },
  {
    slug: 'benefits-of-stone-coated-roofing-tiles-nigeria',
    title: '7 Benefits of Stone-Coated Roofing Tiles in Nigeria',
    excerpt: 'A practical overview of stone-coated tile profiles, gauge choices and the details to compare when requesting a quote.',
    metaTitle: 'Stone-Coated Roofing Tiles in Nigeria: Profiles & Gauges',
    metaDescription: 'Review Classic, Bond, Shingle, Milano and Roman stone-coated tile profiles, gauge groups and color-dependent pricing in Nigeria.',
    keywords: ['stone-coated roofing tiles Nigeria', 'stone-coated tile profiles', 'roof tile gauges', 'roofing colors'],
    categories: ['Stone-Coated Roofing', 'Roofing Guides'],
    contentHtml: `<p>Stone-coated roofing tiles are available in several profiles. Deca Top lists Classic, Bond, Shingle, Milano and Roman options, with low, medium and hard gauge groups.</p>
<h2>Compare profile, gauge and color</h2><p>The catalog lists low gauge at 0.45 mm for all colors, medium gauge at 0.50 mm with separate black and other-color rates, and hard gauge at 0.55 mm with separate black and other-color rates. Compare the exact product row before requesting a quote.</p>
<h2>Prepare your product enquiry</h2><p>Include the preferred profile, gauge and color group, along with your roof plan or measurements and delivery location. Ask the team to confirm the applicable price unit and current availability.</p>
<p>Prices and product availability may change. Confirm the current details with Deca Top Global Roofing System before ordering.</p>`,
  },
  {
    slug: 'buying-aluminium-roofing-sheets-nigeria',
    title: 'Buying Aluminium Roofing Sheets in Nigeria: A Complete Guide',
    excerpt: 'Understand the aluminium roofing profiles, gauges and grades listed by Deca Top before preparing a project enquiry.',
    metaTitle: 'Buying Aluminium Roofing Sheets in Nigeria',
    metaDescription: 'Compare aluminium long-span, step tiles, Metcopo and caliper roofing by gauge and grade, then request a quote for your project.',
    keywords: ['aluminium roofing sheets Nigeria', 'aluminium long span', 'step tiles', 'Metcopo roofing', 'caliper roofing'],
    categories: ['Aluminium Roofing', 'Roofing Guides'],
    contentHtml: `<p>Aluminium roofing in the Deca Top catalog includes long-span sheets, step tiles, Metcopo and standard-gauge caliper products. Listed thicknesses and grade options differ by product type.</p>
<h2>Check the gauge and grade</h2><p>Some long-span, step-tile and Metcopo products are listed in A and B grades. Caliper products are listed by standard gauge; ask for current prices where the catalog shows price on request.</p>
<h2>Request a useful comparison</h2><p>When asking for a quote, specify the profile and gauge, include a roof plan or measurements, and state your project location. Confirm whether the rate is per square metre and ask about any accessories required.</p>
<p>The right comparison is between matching profile, gauge, grade and price units. Contact Deca Top Global Roofing System to confirm current availability and rates.</p>`,
  },
  {
    slug: 'calculate-roofing-sheets-for-building',
    title: 'How to Calculate Roofing Sheets for Your Building in Nigeria',
    excerpt: 'Learn which roof-plan and product details to gather before estimating sheet quantities for a building.',
    metaTitle: 'How to Estimate Roofing Sheets for a Building',
    metaDescription: 'Prepare roof-plan measurements, profile, gauge and coverage details before estimating roofing sheets or requesting a quantity check.',
    keywords: ['calculate roofing sheets Nigeria', 'roof sheet quantity', 'roof plan measurements', 'roofing estimate'],
    categories: ['Roofing Sheets Prices & Estimation', 'Roofing Guides'],
    contentHtml: `<p>Roof sheet quantities depend on the actual roof shape, slope, dimensions, overhangs and the effective coverage width of the selected product. A floor-plan area alone is not enough for a reliable order quantity.</p>
<h2>Gather the project information</h2><ul><li>Roof plan or measured dimensions for each section.</li><li>Roof pitch or slope details and any hips, valleys or projections.</li><li>The selected profile, gauge, grade and color.</li><li>The product's effective cover width and the supplier's overlap guidance.</li></ul>
<h2>Confirm the estimate before ordering</h2><p>Ask a roofing professional or supplier to check the plan and the product's coverage details. Include any accessories and confirm whether prices are per square metre, per sheet or per bundle.</p>
<p>Deca Top Global Roofing System can review the product details for a quote when you share your roof plan and preferred profile.</p>`,
  },
  {
    slug: 'why-roofing-quotes-differ-nigeria',
    title: 'Why Roofing Quotes Differ in Nigeria: Cost Factors to Check',
    excerpt: 'A checklist of product and project details that affect how roofing quotations are prepared.',
    metaTitle: 'Why Roofing Quotes Differ in Nigeria',
    metaDescription: 'Understand how profile, gauge, grade, color, price unit and roof-plan details affect roofing quotations in Nigeria.',
    keywords: ['roofing quotes Nigeria', 'roofing sheet prices', 'roofing gauge and grade', 'roofing accessories'],
    categories: ['Roofing Sheets Prices & Estimation', 'Roofing Guides'],
    contentHtml: `<p>Two roofing quotations are only comparable when they describe the same product and project requirements. The Deca Top catalog separates product types, gauges, grades, color groups and price units.</p>
<h2>Compare like for like</h2><ul><li>Roofing type and profile, such as long-span, step tile, Metcopo or a stone-coated profile.</li><li>Gauge or thickness and any listed A/B grade.</li><li>Color group where the product rate varies by color.</li><li>Whether the price is per square metre, kit, pack, piece or 15-sheet bundle.</li><li>Roof-plan measurements, project location and accessories included.</li></ul>
<p>Ask the supplier to confirm current availability, product specifications and any items not included in the quoted rate. Deca Top Global Roofing System can prepare a quotation when you share these details.</p>`,
  },
];

async function main() {
  const categoryIds = new Map<string, string>();
  for (const category of CATEGORIES) {
    const slug = slugify(category.name);
    await sql`
      INSERT INTO public.categories (name, slug, description)
      VALUES (${category.name}, ${slug}, ${category.description})
      ON CONFLICT (slug) DO NOTHING
    `;
    const rows = await sql`SELECT id FROM public.categories WHERE slug = ${slug} LIMIT 1`;
    if (rows[0]) categoryIds.set(category.name, String(rows[0].id));
  }

  let insertedCount = 0;
  for (const article of ARTICLES) {
    const slug = article.slug;
    const inserted = await sql`
      INSERT INTO public.articles (
        slug, title, excerpt, content_html, meta_title, meta_description, keywords,
        status, featured, author, reading_minutes, published_at
      ) VALUES (
        ${slug}, ${article.title}, ${article.excerpt}, ${article.contentHtml},
        ${article.metaTitle}, ${article.metaDescription}, ${article.keywords},
        'published', false, 'Deca Top Global Roofing System',
        ${estimateReadingMinutes(article.contentHtml)}, NOW()
      )
      ON CONFLICT (slug) DO NOTHING
      RETURNING id
    `;
    if (!inserted.length) continue;

    insertedCount++;
    for (const category of article.categories) {
      const categoryId = categoryIds.get(category);
      if (!categoryId) continue;
      await sql`
        INSERT INTO public.article_categories (article_id, category_id)
        VALUES (${inserted[0].id}, ${categoryId})
        ON CONFLICT DO NOTHING
      `;
    }
  }

  console.log(`Seeded ${insertedCount} new roofing articles; existing articles were preserved.`);
}

main().catch((error) => {
  console.error('Roofing article seed failed:', error);
  process.exit(1);
});
