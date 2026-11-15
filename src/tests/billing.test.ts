import { describe, expect, it } from 'vitest';
import {
  calculateBillingTotals,
  createCompanySnapshot,
  mapBillingCustomer,
  mapBillingDocument,
} from '../lib/billing';
import { billingCustomerSchema, billingDocumentSchema } from '../validation/schemas';

const invoice = {
  documentType: 'invoice',
  clientName: 'Example Client',
  issueDate: '2026-11-14',
  lineItems: [{ description: 'Wall panels', quantity: 2, unit: 'panel', unitPrice: 1250 }],
};

describe('billingDocumentSchema', () => {
  it('accepts saved customer and product references', () => {
    const result = billingDocumentSchema.parse({
      ...invoice,
      customerId: '550e8400-e29b-41d4-a716-446655440000',
      lineItems: [
        {
          ...invoice.lineItems[0],
          productId: 'uv-marble-8x4',
        },
      ],
    });

    expect(result.customerId).toBe('550e8400-e29b-41d4-a716-446655440000');
    expect(result.lineItems[0].productId).toBe('uv-marble-8x4');
  });

  it('requires a valid-until date for quotations', () => {
    expect(() => billingDocumentSchema.parse({ ...invoice, documentType: 'quotation' })).toThrow();
    expect(() =>
      billingDocumentSchema.parse({
        ...invoice,
        documentType: 'quotation',
        validUntil: '2026-12-14',
      }),
    ).not.toThrow();
  });

  describe('billingCustomerSchema', () => {
    it('requires a customer name and validates optional email', () => {
      expect(() => billingCustomerSchema.parse({ name: 'Example Client' })).not.toThrow();
      expect(() => billingCustomerSchema.parse({ name: 'Example Client', email: 'invalid' })).toThrow();
      expect(() => billingCustomerSchema.parse({ name: ' ' })).toThrow();
    });
  });

  describe('mapBillingCustomer', () => {
    it('maps saved customer details for invoice selection', () => {
      expect(
        mapBillingCustomer({
          id: '550e8400-e29b-41d4-a716-446655440000',
          name: 'Example Client',
          email: 'client@example.com',
          phone: '+234 800 000 0000',
          tax_id: 'TIN-123',
          address: '10 Commercial Avenue',
          created_at: '2026-11-14T00:00:00.000Z',
          updated_at: '2026-11-14T00:00:00.000Z',
        }),
      ).toEqual({
        id: '550e8400-e29b-41d4-a716-446655440000',
        name: 'Example Client',
        email: 'client@example.com',
        phone: '+234 800 000 0000',
        taxId: 'TIN-123',
        address: '10 Commercial Avenue',
        createdAt: '2026-11-14T00:00:00.000Z',
        updatedAt: '2026-11-14T00:00:00.000Z',
      });
    });
  });

  it('rejects invalid calendar dates, client emails and line quantities', () => {
    expect(() => billingDocumentSchema.parse({ ...invoice, issueDate: '2026-02-30' })).toThrow();
    expect(() => billingDocumentSchema.parse({ ...invoice, clientEmail: 'not-an-email' })).toThrow();
    expect(() =>
      billingDocumentSchema.parse({
        ...invoice,
        lineItems: [{ description: 'Panel', quantity: 0, unit: 'piece', unitPrice: 100 }],
      }),
    ).toThrow();
  });

  it('accepts currency values to cents and rejects fractions smaller than one cent', () => {
    expect(() =>
      billingDocumentSchema.parse({
        ...invoice,
        lineItems: [{ description: 'Panel', quantity: 1, unit: 'piece', unitPrice: 1.1 }],
      }),
    ).not.toThrow();
    expect(() =>
      billingDocumentSchema.parse({
        ...invoice,
        lineItems: [{ description: 'Panel', quantity: 1, unit: 'piece', unitPrice: 1.001 }],
      }),
    ).toThrow();
  });
});

describe('calculateBillingTotals', () => {
  it('calculates line totals, percentage discount, shipping and tax to cents', () => {
    const totals = calculateBillingTotals(
      [
        { description: 'Panels', quantity: 2, unit: 'panel', unitPrice: 100 },
        { description: 'Delivery', quantity: 1, unit: 'service', unitPrice: 50 },
      ],
      'percent',
      10,
      5,
      7.5,
    );

    expect(totals).toEqual({
      lineItems: [
        { description: 'Panels', quantity: 2, unit: 'panel', unitPrice: 100, lineTotal: 200 },
        { description: 'Delivery', quantity: 1, unit: 'service', unitPrice: 50, lineTotal: 50 },
      ],
      subtotal: 250,
      discountAmount: 25,
      shippingAmount: 5,
      taxAmount: 17.25,
      totalAmount: 247.25,
    });
  });

  it('rejects a fixed discount larger than the subtotal', () => {
    expect(() =>
      calculateBillingTotals(
        [{ description: 'Panel', quantity: 1, unit: 'panel', unitPrice: 100 }],
        'fixed',
        100.01,
        0,
        0,
      ),
    ).toThrow('Discount cannot exceed the line-item subtotal.');
  });
});

describe('createCompanySnapshot', () => {
  it('captures branding, address and contact details for a new document', () => {
    expect(
      createCompanySnapshot({
        business_name: 'Decatop Global Roofing System',
        logo_url: 'https://res.cloudinary.com/example/logo.png',
        phone: '+234 800 000 0000',
        whatsapp: '2348000000000',
        email: 'hello@example.com',
        address: '10 Commercial Avenue',
        city: 'Ikeja',
        state: 'Lagos',
        country: 'Nigeria',
      }),
    ).toEqual({
      businessName: 'Decatop Global Roofing System',
      logoUrl: 'https://res.cloudinary.com/example/logo.png',
      phone: '+234 800 000 0000',
      whatsapp: '2348000000000',
      email: 'hello@example.com',
      addressLines: ['10 Commercial Avenue', 'Ikeja, Lagos, Nigeria'],
    });
  });
});

describe('mapBillingDocument', () => {
  it('reports a sent quotation as expired after its validity date', () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const row = {
      id: 'quote-id',
      document_type: 'quotation',
      status: 'sent',
      valid_until: yesterday.toISOString().slice(0, 10),
      customer_id: '550e8400-e29b-41d4-a716-446655440000',
      amount_paid: 0,
      total_amount: 30000,
      line_items: [
        {
          productId: 'uv-marble-8x4',
          description: 'PVC/UV marble sheet',
          quantity: 1,
          unit: 'sheet',
          unitPrice: 30000,
          lineTotal: 30000,
        },
      ],
      subtotal: 30000,
      discount_value: 0,
      discount_amount: 0,
      shipping_amount: 0,
      tax_rate: 0,
      tax_amount: 0,
      company_snapshot: {},
    };

    const mapped = mapBillingDocument(row);
    expect(mapped.status).toBe('expired');
    expect(mapped.customerId).toBe('550e8400-e29b-41d4-a716-446655440000');
    expect(mapped.lineItems[0].productId).toBe('uv-marble-8x4');
  });
});
