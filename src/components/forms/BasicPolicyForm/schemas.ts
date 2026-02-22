import { z } from 'zod';

export const basicPolicySchema = z.object({
  insuredName: z.string().min(1, 'Insured name is required'),
  sumInsured: z.number().min(0, 'Sum insured must be positive'),
  policyStartDate: z.string().min(1, 'Policy start date is required'),
});

export type BasicPolicyFormData = z.infer<typeof basicPolicySchema>;

export const defaultValues: BasicPolicyFormData = {
  insuredName: '',
  sumInsured: 0,
  policyStartDate: new Date().toISOString().split('T')[0],
};
