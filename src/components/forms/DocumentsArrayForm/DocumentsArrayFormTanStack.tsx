import { useForm } from '@tanstack/react-form';
import type { DocumentsArrayFormData } from './schemas';
import { documentsArraySchema, defaultValues, emptyDocument } from './schemas';
import { Input, Button } from '../../ui';
import { addJournalEntry } from '../../../hooks/useJournal';

interface DocumentsArrayFormTanStackProps {
  onSubmit?: (data: DocumentsArrayFormData) => void;
}

export function DocumentsArrayFormTanStack({ onSubmit }: DocumentsArrayFormTanStackProps) {
  const form = useForm({
    defaultValues,
    onSubmit: ({ value }) => {
      console.log('TanStack Documents Array Form submitted:', value);
      onSubmit?.(value);
      addJournalEntry({
        scenario: 'Documents Array',
        library: 'tanstack',
        issue: 'Array fields use form.Field with nested path access, setFieldValue for array operations',
        severity: 'minor',
        rootCause: 'TanStack uses a different mental model - arrays are just values with setFieldValue',
      });
    },
    validators: {
      onChange: documentsArraySchema,
    },
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        form.handleSubmit();
      }}
      className="space-y-4"
    >
      {/*
        DX NOTE: TanStack Form handles arrays differently from RHF.
        
        Pattern:
        - Access array via form.Field name="documents"
        - Sub-fields use bracket notation: "documents[0].name", "documents[0].url"
        - Use form.setFieldValue with spread to add items
        - Use form.setFieldValue with filter to remove items
        
        There's no dedicated useFieldArray equivalent - arrays are just values.
        This is more flexible but requires understanding the setFieldValue pattern.
      */}

      <form.Field name="policyId">
        {(field) => (
          <Input
            label="Policy ID"
            placeholder="Enter policy ID"
            value={field.state.value}
            onBlur={field.handleBlur}
            onChange={(e) => field.handleChange(e.target.value)}
            error={field.state.meta.errors
              .map((e) => (typeof e === 'object' && e && 'message' in e ? e.message : String(e)))
              .join(', ')}
          />
        )}
      </form.Field>

      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <h4 className="font-medium text-gray-700">Documents</h4>
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              const current = form.getFieldValue('documents');
              form.setFieldValue('documents', [...current, emptyDocument]);
            }}
          >
            Add Document
          </Button>
        </div>

        <form.Field name="documents">
          {(field) => {
            const documents = field.state.value;
            
            return (
              <>
                {documents.length === 0 && (
                  <p className="text-sm text-gray-500 text-center py-4">
                    No documents added. Click "Add Document" to add one.
                  </p>
                )}

                {documents.map((_, index) => (
                  <div
                    key={index}
                    className="border border-gray-200 rounded-md p-3 space-y-3 bg-gray-50"
                  >
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-gray-600">
                        Document {index + 1}
                      </span>
                      <Button
                        type="button"
                        variant="danger"
                        onClick={() => {
                          const newDocs = documents.filter((_, i) => i !== index);
                          field.handleChange(newDocs);
                        }}
                        className="text-xs px-2 py-1"
                      >
                        Remove
                      </Button>
                    </div>

                    <form.Field name={`documents[${index}].name`}>
                      {(subField) => (
                        <Input
                          label="Document Name"
                          placeholder="Enter document name"
                          value={subField.state.value}
                          onBlur={subField.handleBlur}
                          onChange={(e) => subField.handleChange(e.target.value)}
                          error={subField.state.meta.errors
                            .map((e) => (typeof e === 'object' && e && 'message' in e ? e.message : String(e)))
                            .join(', ')}
                        />
                      )}
                    </form.Field>

                    <form.Field name={`documents[${index}].url`}>
                      {(subField) => (
                        <Input
                          label="Document URL"
                          placeholder="https://example.com/document.pdf"
                          value={subField.state.value}
                          onBlur={subField.handleBlur}
                          onChange={(e) => subField.handleChange(e.target.value)}
                          error={subField.state.meta.errors
                            .map((e) => (typeof e === 'object' && e && 'message' in e ? e.message : String(e)))
                            .join(', ')}
                        />
                      )}
                    </form.Field>

                    <form.Field name={`documents[${index}].verified`}>
                      {(subField) => (
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={subField.state.value}
                            onChange={(e) => subField.handleChange(e.target.checked)}
                            className="w-4 h-4 rounded border-gray-300"
                          />
                          <span className="text-sm text-gray-700">Verified</span>
                        </label>
                      )}
                    </form.Field>
                  </div>
                ))}
              </>
            );
          }}
        </form.Field>
      </div>

      <div className="flex gap-2 pt-2">
        <Button type="submit">Submit</Button>
        <Button type="button" variant="secondary" onClick={() => form.reset()}>
          Reset
        </Button>
      </div>

      <div className="mt-4 p-3 bg-gray-50 rounded text-xs">
        <p className="font-medium mb-1">Current Values:</p>
        <form.Subscribe selector={(state) => state.values}>
          {(values) => (
            <pre className="text-gray-600">
              {JSON.stringify({
                policyId: values.policyId,
                documents: values.documents,
                documentCount: values.documents.length,
              }, null, 2)}
            </pre>
          )}
        </form.Subscribe>
      </div>
    </form>
  );
}
