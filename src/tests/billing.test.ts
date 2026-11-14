import { describe, expect, it } from 'vitest';
import { calculateBillingTotals, createCompanySnapshot, mapBillingDocument } from '../lib/billing';
import { billingDocumentSchema } from '../validation/schemas';

const invoice = {
  documentType: 'invoice',
  clientName: 'Example Client',
  issueDate: '2026-11-14',
  lineItems: [{ description: 'Wall panels', quantity: 2, unit: 'panel', unitPrice: 1250 }],
};

describe('billingDocumentSchema', () => {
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
        business_name: 'Nasuru Interiors',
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
      businessName: 'Nasuru Interiors',
      logoUrl: 'https://res.cloudinary.com/example/logo.png',
      phone: '+234 800 000 0000',
      whatsapp: '2348000000000',
      email: 'hello@example.com',
      addressLines: ['10 Commercial Avenue', 'Ikeja, Lagos, Nigeria'],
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
        amount_paid: 0,
        total_amount: 100,
        line_items: [],
        subtotal: 100,
        discount_value: 0,
        discount_amount: 0,
        shipping_amount: 0,
        tax_rate: 0,
        tax_amount: 0,
        company_snapshot: {},
      };

      expect(mapBillingDocument(row).status).toBe('expired');
    });
  });
});
