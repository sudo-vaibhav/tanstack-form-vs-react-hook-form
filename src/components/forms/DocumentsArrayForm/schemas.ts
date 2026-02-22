import { z } from 'zod';

export const documentSchema = z.object({
  name: z.string().min(1, 'Document name is required'),
  url: z.string().url('Must be a valid URL'),
  verified: z.boolean(),
});

export const documentsArraySchema = z.object({
  policyId: z.string().min(1, 'Policy ID is required'),
  documents: z.array(documentSchema).min(1, 'At least one document is required'),
});

export type Document = z.infer<typeof documentSchema>;
export type DocumentsArrayFormData = z.infer<typeof documentsArraySchema>;

export const defaultValues: DocumentsArrayFormData = {
  policyId: '',
  documents: [
    { name: '', url: '', verified: false },
  ],
};

export const emptyDocument: Document = {
  name: '',
  url: '',
  verified: false,
};
