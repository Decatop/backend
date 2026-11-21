CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE SEQUENCE IF NOT EXISTS public.billing_document_number_seq;

CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role = 'admin'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.site_settings (
  id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  business_name TEXT NOT NULL DEFAULT 'Deca Top Global Roofing System',
  tagline TEXT NOT NULL DEFAULT '',
  logo_url TEXT,
  logo_public_id TEXT,
  primary_color TEXT NOT NULL DEFAULT '#2F5D8C',
  secondary_color TEXT NOT NULL DEFAULT '#FFFFFF',
  default_hero_color TEXT NOT NULL DEFAULT '#2F5D8C',
  phone TEXT NOT NULL DEFAULT '',
  whatsapp TEXT NOT NULL DEFAULT '',
  whatsapp_greeting TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL DEFAULT '',
  state TEXT NOT NULL DEFAULT '',
  country TEXT NOT NULL DEFAULT '',
  lat NUMERIC(10, 7),
  lng NUMERIC(10, 7),
  facebook_url TEXT NOT NULL DEFAULT '',
  instagram_url TEXT NOT NULL DEFAULT '',
  youtube_url TEXT NOT NULL DEFAULT '',
  tiktok_url TEXT NOT NULL DEFAULT '',
  default_meta_title TEXT NOT NULL DEFAULT '',
  default_meta_description TEXT NOT NULL DEFAULT '',
  copyright_text TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.hero_settings (
  id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  heading TEXT NOT NULL DEFAULT 'Deca Top Global Roofing System',
  subheading TEXT NOT NULL DEFAULT '',
  cta_label TEXT NOT NULL DEFAULT '',
  cta_href TEXT NOT NULL DEFAULT '',
  secondary_cta_label TEXT NOT NULL DEFAULT '',
  secondary_cta_href TEXT NOT NULL DEFAULT '',
  background_type TEXT NOT NULL DEFAULT 'color' CHECK (background_type IN ('image', 'color')),
  background_color TEXT NOT NULL DEFAULT '#2F5D8C',
  text_color TEXT NOT NULL DEFAULT '#FFFFFF',
  overlay_opacity NUMERIC(4, 3) NOT NULL DEFAULT 0.45 CHECK (overlay_opacity BETWEEN 0 AND 1),
  image_url TEXT,
  image_public_id TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.about_content (
  id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  headline TEXT NOT NULL DEFAULT 'Deca Top Global Roofing System',
  subheading TEXT NOT NULL DEFAULT '',
  body_html TEXT NOT NULL DEFAULT '',
  image_url TEXT,
  image_public_id TEXT,
  stats JSONB NOT NULL DEFAULT '[]'::JSONB CHECK (jsonb_typeof(stats) = 'array'),
  team JSONB NOT NULL DEFAULT '[]'::JSONB CHECK (jsonb_typeof(team) = 'array'),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.carousel_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  image_url TEXT NOT NULL,
  public_id TEXT,
  alt TEXT NOT NULL DEFAULT '',
  caption TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  excerpt TEXT NOT NULL DEFAULT '',
  content_html TEXT NOT NULL DEFAULT '',
  cover_image_url TEXT,
  cover_public_id TEXT,
  meta_title TEXT NOT NULL DEFAULT '',
  meta_description TEXT NOT NULL DEFAULT '',
  keywords TEXT[] NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  author TEXT NOT NULL DEFAULT 'Deca Top Global Roofing System',
  reading_minutes INTEGER NOT NULL DEFAULT 3 CHECK (reading_minutes > 0),
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.article_categories (
  article_id UUID NOT NULL REFERENCES public.articles(id) ON DELETE CASCADE,
  category_id UUID NOT NULL REFERENCES public.categories(id) ON DELETE CASCADE,
  PRIMARY KEY (article_id, category_id)
);

CREATE TABLE IF NOT EXISTS public.products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  size TEXT NOT NULL,
  width_m NUMERIC(10, 4) CHECK (width_m IS NULL OR width_m > 0),
  length_m NUMERIC(10, 4) CHECK (length_m IS NULL OR length_m > 0),
  kind TEXT NOT NULL CHECK (kind IN ('sheet', 'strip', 'roll')),
  calculator_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  price NUMERIC(14, 2) CHECK (price IS NULL OR price >= 0),
  unit_name TEXT NOT NULL,
  material TEXT,
  origin TEXT,
  thickness_mm NUMERIC(8, 2) CHECK (thickness_mm IS NULL OR thickness_mm > 0),
  guide TEXT,
  image_url TEXT,
  image_public_id TEXT,
  image_alt TEXT NOT NULL DEFAULT '',
  gallery_images JSONB NOT NULL DEFAULT '[]'::JSONB CHECK (jsonb_typeof(gallery_images) = 'array'),
  installation_videos JSONB NOT NULL DEFAULT '[]'::JSONB CHECK (jsonb_typeof(installation_videos) = 'array'),
  specifications JSONB NOT NULL DEFAULT '[]'::JSONB CHECK (jsonb_typeof(specifications) = 'array'),
  description TEXT NOT NULL DEFAULT '',
  active BOOLEAN NOT NULL DEFAULT TRUE,
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0 CHECK (sort_order >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.products ALTER COLUMN width_m DROP NOT NULL;
ALTER TABLE public.products ALTER COLUMN length_m DROP NOT NULL;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS calculator_enabled BOOLEAN NOT NULL DEFAULT TRUE;

CREATE TABLE IF NOT EXISTS public.billing_customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  tax_id TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.billing_settings (
  id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  tax_identifier TEXT NOT NULL DEFAULT '',
  default_tax_rate NUMERIC(5, 2) NOT NULL DEFAULT 0 CHECK (default_tax_rate BETWEEN 0 AND 100),
  default_due_days INTEGER NOT NULL DEFAULT 14 CHECK (default_due_days BETWEEN 0 AND 365),
  default_quote_validity_days INTEGER NOT NULL DEFAULT 30 CHECK (default_quote_validity_days BETWEEN 1 AND 365),
  payment_instructions TEXT NOT NULL DEFAULT '',
  default_terms TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.billing_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_type TEXT NOT NULL CHECK (document_type IN ('invoice', 'quotation')),
  document_number TEXT NOT NULL UNIQUE,
  converted_to UUID REFERENCES public.billing_documents(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN (
    'draft', 'sent', 'partially_paid', 'paid', 'overdue', 'void',
    'accepted', 'declined', 'expired', 'converted'
  )),
  customer_id UUID REFERENCES public.billing_customers(id) ON DELETE SET NULL,
  client_name TEXT NOT NULL,
  client_email TEXT,
  client_phone TEXT,
  client_tax_id TEXT NOT NULL DEFAULT '',
  client_reference TEXT NOT NULL DEFAULT '',
  client_address TEXT NOT NULL DEFAULT '',
  issue_date DATE NOT NULL,
  due_date DATE,
  valid_until DATE,
  currency TEXT NOT NULL DEFAULT 'NGN' CHECK (currency = 'NGN'),
  line_items JSONB NOT NULL CHECK (jsonb_typeof(line_items) = 'array'),
  subtotal NUMERIC(14, 2) NOT NULL DEFAULT 0 CHECK (subtotal >= 0),
  discount_type TEXT NOT NULL DEFAULT 'fixed' CHECK (discount_type IN ('fixed', 'percent')),
  discount_value NUMERIC(14, 2) NOT NULL DEFAULT 0 CHECK (discount_value >= 0),
  discount_amount NUMERIC(14, 2) NOT NULL DEFAULT 0 CHECK (discount_amount >= 0),
  shipping_amount NUMERIC(14, 2) NOT NULL DEFAULT 0 CHECK (shipping_amount >= 0),
  tax_label TEXT NOT NULL DEFAULT 'VAT',
  tax_rate NUMERIC(5, 2) NOT NULL DEFAULT 0 CHECK (tax_rate BETWEEN 0 AND 100),
  tax_amount NUMERIC(14, 2) NOT NULL DEFAULT 0 CHECK (tax_amount >= 0),
  total_amount NUMERIC(14, 2) NOT NULL DEFAULT 0 CHECK (total_amount >= 0),
  amount_paid NUMERIC(14, 2) NOT NULL DEFAULT 0 CHECK (amount_paid >= 0),
  company_snapshot JSONB NOT NULL DEFAULT '{}'::JSONB CHECK (jsonb_typeof(company_snapshot) = 'object'),
  company_tax_id TEXT NOT NULL DEFAULT '',
  payment_instructions TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  terms TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.billing_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID NOT NULL REFERENCES public.billing_documents(id) ON DELETE CASCADE,
  amount NUMERIC(14, 2) NOT NULL CHECK (amount > 0),
  payment_date DATE NOT NULL,
  method TEXT NOT NULL,
  reference TEXT NOT NULL DEFAULT '',
  note TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.webhook_endpoints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  url TEXT NOT NULL,
  secret TEXT NOT NULL,
  events TEXT[] NOT NULL DEFAULT '{}',
  active BOOLEAN NOT NULL DEFAULT TRUE,
  description TEXT,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  inbound_url TEXT UNIQUE,
  is_inbound BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.webhook_deliveries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  endpoint_id UUID NOT NULL REFERENCES public.webhook_endpoints(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  payload JSONB NOT NULL,
  response_status INTEGER,
  response_body TEXT,
  response_headers JSONB,
  attempt INTEGER NOT NULL DEFAULT 1 CHECK (attempt > 0),
  max_attempts INTEGER NOT NULL DEFAULT 5 CHECK (max_attempts > 0),
  next_retry_at TIMESTAMPTZ,
  delivered_at TIMESTAMPTZ,
  failed_at TIMESTAMPTZ,
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS articles_status_published_idx
  ON public.articles (status, published_at DESC);
CREATE INDEX IF NOT EXISTS articles_updated_at_idx
  ON public.articles (updated_at DESC);
CREATE INDEX IF NOT EXISTS article_categories_category_id_idx
  ON public.article_categories (category_id);
CREATE INDEX IF NOT EXISTS carousel_images_active_sort_idx
  ON public.carousel_images (active, sort_order);
CREATE INDEX IF NOT EXISTS products_active_featured_sort_idx
  ON public.products (active, featured DESC, sort_order, name);
CREATE UNIQUE INDEX IF NOT EXISTS billing_customers_identity_idx
  ON public.billing_customers (
    lower(btrim(name)),
    COALESCE(lower(btrim(email)), ''),
    COALESCE(btrim(phone), '')
  );
CREATE INDEX IF NOT EXISTS billing_documents_issue_date_idx
  ON public.billing_documents (issue_date DESC, created_at DESC);
CREATE INDEX IF NOT EXISTS billing_documents_customer_id_idx
  ON public.billing_documents (customer_id);
CREATE INDEX IF NOT EXISTS billing_payments_document_date_idx
  ON public.billing_payments (document_id, payment_date, created_at);
CREATE INDEX IF NOT EXISTS webhook_endpoints_active_idx
  ON public.webhook_endpoints (active) WHERE active = TRUE;
CREATE INDEX IF NOT EXISTS webhook_deliveries_endpoint_created_idx
  ON public.webhook_deliveries (endpoint_id, created_at DESC);
CREATE INDEX IF NOT EXISTS webhook_deliveries_retry_idx
  ON public.webhook_deliveries (next_retry_at)
  WHERE delivered_at IS NULL AND failed_at IS NULL AND attempt < max_attempts;

DROP TRIGGER IF EXISTS profiles_set_updated_at ON public.profiles;
CREATE TRIGGER profiles_set_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS site_settings_set_updated_at ON public.site_settings;
CREATE TRIGGER site_settings_set_updated_at BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS hero_settings_set_updated_at ON public.hero_settings;
CREATE TRIGGER hero_settings_set_updated_at BEFORE UPDATE ON public.hero_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS about_content_set_updated_at ON public.about_content;
CREATE TRIGGER about_content_set_updated_at BEFORE UPDATE ON public.about_content
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS articles_set_updated_at ON public.articles;
CREATE TRIGGER articles_set_updated_at BEFORE UPDATE ON public.articles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS products_set_updated_at ON public.products;
CREATE TRIGGER products_set_updated_at BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS billing_customers_set_updated_at ON public.billing_customers;
CREATE TRIGGER billing_customers_set_updated_at BEFORE UPDATE ON public.billing_customers
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS billing_settings_set_updated_at ON public.billing_settings;
CREATE TRIGGER billing_settings_set_updated_at BEFORE UPDATE ON public.billing_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS billing_documents_set_updated_at ON public.billing_documents;
CREATE TRIGGER billing_documents_set_updated_at BEFORE UPDATE ON public.billing_documents
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS webhook_endpoints_set_updated_at ON public.webhook_endpoints;
CREATE TRIGGER webhook_endpoints_set_updated_at BEFORE UPDATE ON public.webhook_endpoints
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

INSERT INTO public.site_settings (id, business_name)
VALUES (1, 'Deca Top Global Roofing System')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.hero_settings (id, heading)
VALUES (1, 'Deca Top Global Roofing System')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.about_content (id, headline)
VALUES (1, 'Deca Top Global Roofing System')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.billing_settings (id)
VALUES (1)
ON CONFLICT (id) DO NOTHING;