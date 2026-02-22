import { z } from 'zod';

export const nestedPremiumSchema = z.object({
  sumInsured: z.number().min(0, 'Sum insured must be positive'),
  premium: z.object({
    base: z.number().min(0, 'Base premium must be positive'),
    gst: z.number(),       // Derived: 18% of base
    stampDuty: z.number(), // Derived: 0.1% of sumInsured
  }),
});

export type NestedPremiumFormData = z.infer<typeof nestedPremiumSchema>;

export const defaultValues: NestedPremiumFormData = {
  sumInsured: 100000,
  premium: {
    base: 1000,
    gst: 0,
    stampDuty: 0,
  },
};

export function calculateDerivedValues(base: number, sumInsured: number) {
  return {
    gst: Math.round(base * 0.18 * 100) / 100,
    stampDuty: Math.round(sumInsured * 0.001 * 100) / 100,
    total: Math.round((base + base * 0.18 + sumInsured * 0.001) * 100) / 100,
  };
}
