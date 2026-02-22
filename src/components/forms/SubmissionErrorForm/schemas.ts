import { z } from 'zod';

export const submissionErrorSchema = z.object({
  claimNumber: z.string().min(1, 'Claim number is required'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  amount: z.number().min(0, 'Amount must be positive'),
});

export type SubmissionErrorFormData = z.infer<typeof submissionErrorSchema>;

export const defaultValues: SubmissionErrorFormData = {
  claimNumber: '',
  description: '',
  amount: 0,
};

export interface SubmitResult {
  success: boolean;
  message: string;
  submissionCount: number;
}

export async function submitWithRandomError(
  _data: SubmissionErrorFormData
): Promise<SubmitResult> {
  await new Promise((resolve) => setTimeout(resolve, 1000));

  const success = Math.random() > 0.5;
  const submissionCount = Math.floor(Math.random() * 100) + 1;

  if (success) {
    return {
      success: true,
      message: 'Claim submitted successfully!',
      submissionCount,
    };
  }

  return {
    success: false,
    message: 'Server error: Unable to process claim. Please try again.',
    submissionCount,
  };
}
