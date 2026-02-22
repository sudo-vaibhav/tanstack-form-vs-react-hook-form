import { useForm } from '@tanstack/react-form';
import type { AsyncValidationFormData } from './schemas';
import { asyncValidationSchema, defaultValues } from './schemas';
import { checkPolicyNumberUnique } from './api';
import { Input } from '../../ui';
import { Button } from '../../ui';
import { addJournalEntry } from '../../../hooks/useJournal';

interface AsyncValidationFormTanStackProps {
  onSubmit?: (data: AsyncValidationFormData) => void;
}

export function AsyncValidationFormTanStack({ onSubmit }: AsyncValidationFormTanStackProps) {
  const form = useForm({
    defaultValues,
    onSubmit: ({ value }) => {
      console.log('TanStack Async Validation Form submitted:', value);
      onSubmit?.(value);
      addJournalEntry({
        scenario: 'Async Validation',
        library: 'tanstack',
        issue: 'Built-in onChangeAsync + onChangeAsyncDebounceMs for clean async validation',
        severity: 'minor',
        rootCause: 'TanStack Form has first-class async validation support with debounce',
      });
    },
    validators: {
      onChange: asyncValidationSchema,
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
        DX NOTE: TanStack Form has first-class async validation support.
        
        Pattern:
        <form.Field
          name="fieldName"
          validators={{
            onChangeAsync: async ({ value }) => {
              // Return undefined for valid, string for error
              return isValid ? undefined : 'Error message';
            },
            onChangeAsyncDebounceMs: 500  // Built-in debounce!
          }}
        />
        
        The isValidating state is available via field.state.meta.isValidating
        No need for useRef, setTimeout, or manual state management!
      */}

      <form.Field
        name="policyNumber"
        validators={{
          onChangeAsync: async ({ value }) => {
            if (!value || value.length < 3) return undefined;
            const result = await checkPolicyNumberUnique(value);
            return result.isUnique ? undefined : result.message;
          },
          onChangeAsyncDebounceMs: 500,
        }}
      >
        {(field) => (
          <div className="relative">
            <Input
              label="Policy Number"
              placeholder="e.g., POL123"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
              error={
                field.state.meta.errors
                  .map((e) => (typeof e === 'object' && e && 'message' in e ? e.message : String(e)))
                  .join(', ') || undefined
              }
            />
            {field.state.meta.isValidating && (
              <div className="absolute right-3 top-8">
                <svg
                  className="animate-spin h-4 w-4 text-green-500"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
              </div>
            )}
            <p className="text-xs text-gray-500 mt-1">
              Try: POL001, POL002, POL123, or POL999 (these will fail)
            </p>
          </div>
        )}
      </form.Field>

      <form.Field name="holderName">
        {(field) => (
          <Input
            label="Holder Name"
            placeholder="Enter holder name"
            value={field.state.value}
            onBlur={field.handleBlur}
            onChange={(e) => field.handleChange(e.target.value)}
            error={field.state.meta.errors
              .map((e) => (typeof e === 'object' && e && 'message' in e ? e.message : String(e)))
              .join(', ')}
          />
        )}
      </form.Field>

      <form.Subscribe selector={(state) => ({ isValidating: state.isValidating })}>
        {({ isValidating }) => (
          <div className="flex gap-2 pt-2">
            <Button type="submit" disabled={isValidating}>
              Submit
            </Button>
            <Button type="button" variant="secondary" onClick={() => form.reset()}>
              Reset
            </Button>
          </div>
        )}
      </form.Subscribe>

      <div className="mt-4 p-3 bg-gray-50 rounded text-xs">
        <p className="font-medium mb-1">Form State:</p>
        <form.Subscribe
          selector={(state) => ({
            isValidating: state.isValidating,
            values: state.values,
          })}
        >
          {(state) => (
            <pre className="text-gray-600">
              {JSON.stringify(state, null, 2)}
            </pre>
          )}
        </form.Subscribe>
      </div>
    </form>
  );
}
