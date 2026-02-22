import { z } from 'zod';

export const asyncValidationSchema = z.object({
  policyNumber: z
    .string()
    .min(3, 'Policy number must be at least 3 characters')
    .max(20, 'Policy number must be at most 20 characters')
    .regex(/^POL\d+$/i, 'Policy number must start with POL followed by digits'),
  holderName: z.string().min(1, 'Holder name is required'),
});

export type AsyncValidationFormData = z.infer<typeof asyncValidationSchema>;

export const defaultValues: AsyncValidationFormData = {
  policyNumber: '',
  holderName: '',
};
