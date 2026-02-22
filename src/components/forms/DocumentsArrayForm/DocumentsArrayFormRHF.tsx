import { useForm, Controller, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { documentsArraySchema, type DocumentsArrayFormData, defaultValues, emptyDocument } from './schemas';
import { Input, Button } from '../../ui';
import { addJournalEntry } from '../../../hooks/useJournal';

interface DocumentsArrayFormRHFProps {
  onSubmit?: (data: DocumentsArrayFormData) => void;
}

export function DocumentsArrayFormRHF({ onSubmit }: DocumentsArrayFormRHFProps) {
  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<DocumentsArrayFormData>({
    resolver: zodResolver(documentsArraySchema),
    defaultValues,
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'documents',
  });

  const handleFormSubmit = (data: DocumentsArrayFormData) => {
    console.log('RHF Documents Array Form submitted:', data);
    onSubmit?.(data);
    addJournalEntry({
      scenario: 'Documents Array',
      library: 'rhf',
      issue: 'useFieldArray provides append/remove but requires explicit key with field.id',
      severity: 'minor',
      rootCause: 'RHF generates unique IDs for array items to track them across re-renders',
    });
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      {/*
        DX NOTE: RHF's useFieldArray is a dedicated hook for array fields.
        
        API:
        - fields: array with generated 'id' for each item
        - append(item): add to end
        - prepend(item): add to start
        - insert(index, item): insert at position
        - remove(index): remove item
        - swap(from, to): swap positions
        - move(from, to): move item
        - update(index, item): update at position
        
        IMPORTANT: Must use field.id as React key, not array index!
      */}

      <Controller
        name="policyId"
        control={control}
        render={({ field }) => (
          <Input
            {...field}
            label="Policy ID"
            placeholder="Enter policy ID"
            error={errors.policyId?.message}
          />
        )}
      />

      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <h4 className="font-medium text-gray-700">Documents</h4>
          <Button
            type="button"
            variant="secondary"
            onClick={() => append(emptyDocument)}
          >
            Add Document
          </Button>
        </div>

        {errors.documents?.root && (
          <p className="text-sm text-red-600">{errors.documents.root.message}</p>
        )}

        {fields.map((field, index) => (
          <div
            key={field.id}
            className="border border-gray-200 rounded-md p-3 space-y-3 bg-gray-50"
          >
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-600">
                Document {index + 1}
              </span>
              <Button
                type="button"
                variant="danger"
                onClick={() => remove(index)}
                className="text-xs px-2 py-1"
              >
                Remove
              </Button>
            </div>

            <Controller
              name={`documents.${index}.name`}
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  label="Document Name"
                  placeholder="Enter document name"
                  error={errors.documents?.[index]?.name?.message}
                />
              )}
            />

            <Controller
              name={`documents.${index}.url`}
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  label="Document URL"
                  placeholder="https://example.com/document.pdf"
                  error={errors.documents?.[index]?.url?.message}
                />
              )}
            />

            <Controller
              name={`documents.${index}.verified`}
              control={control}
              render={({ field }) => (
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={field.value}
                    onChange={(e) => field.onChange(e.target.checked)}
                    className="w-4 h-4 rounded border-gray-300"
                  />
                  <span className="text-sm text-gray-700">Verified</span>
                </label>
              )}
            />
          </div>
        ))}

        {fields.length === 0 && (
          <p className="text-sm text-gray-500 text-center py-4">
            No documents added. Click "Add Document" to add one.
          </p>
        )}
      </div>

      <div className="flex gap-2 pt-2">
        <Button type="submit">Submit</Button>
        <Button type="button" variant="secondary" onClick={() => reset()}>
          Reset
        </Button>
      </div>

      <div className="mt-4 p-3 bg-gray-50 rounded text-xs">
        <p className="font-medium mb-1">Current Values:</p>
        <Controller
          name="documents"
          control={control}
          render={() => (
            <Controller
              name="policyId"
              control={control}
              render={(policyField) => (
                <Controller
                  name="documents"
                  control={control}
                  render={(docsField) => (
                    <pre className="text-gray-600">
                      {JSON.stringify({
                        policyId: policyField.field.value,
                        documents: docsField.field.value,
                        fieldCount: fields.length,
                      }, null, 2)}
                    </pre>
                  )}
                />
              )}
            />
          )}
        />
      </div>
    </form>
  );
}
