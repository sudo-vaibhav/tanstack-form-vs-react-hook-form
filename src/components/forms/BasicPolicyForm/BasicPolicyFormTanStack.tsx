import { useForm } from '@tanstack/react-form';
import type { BasicPolicyFormData } from './schemas';
import { basicPolicySchema, defaultValues } from './schemas';
import { Input } from '../../ui';
import { Button } from '../../ui';
import { addJournalEntry } from '../../../hooks/useJournal';

interface BasicPolicyFormTanStackProps {
  onSubmit?: (data: BasicPolicyFormData) => void;
}

export function BasicPolicyFormTanStack({ onSubmit }: BasicPolicyFormTanStackProps) {
  const form = useForm({
    defaultValues,
    onSubmit: ({ value }) => {
      console.log('TanStack Basic Policy Form submitted:', value);
      onSubmit?.(value);
      addJournalEntry({
        scenario: 'Basic Policy',
        library: 'tanstack',
        issue: 'Form submitted successfully with form.Field components',
        severity: 'minor',
        rootCause: 'form.Field provides typed handleChange with compile-time type checking',
      });
    },
    validators: {
      onChange: basicPolicySchema,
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
        DX NOTE: TanStack Form uses form.Field with a render prop pattern.
        The field handler provides:
        - field.state.value: current value (typed!)
        - field.handleChange: type-safe value setter
        - field.handleBlur: blur handler
        - field.state.meta.errors: validation errors
        
        IMPORTANT TYPE SAFETY BENEFIT:
        field.handleChange is type-constrained based on the field's type!
      */}

      <form.Field name="insuredName">
        {(field) => (
          <Input
            label="Insured Name"
            placeholder="Enter insured name"
            value={field.state.value}
            onBlur={field.handleBlur}
            onChange={(e) => field.handleChange(e.target.value)}
            error={field.state.meta.errors
              .map((e) => (typeof e === 'object' && e && 'message' in e ? e.message : String(e)))
              .join(', ')}
          />
        )}
      </form.Field>

      {/*
        TYPE SAFETY TEST - Uncomment to see TanStack's type checking:
        
        <form.Field name="sumInsured">
          {(field) => (
            <input
              value={field.state.value}
              onChange={(e) => {
                // This would be a TYPE ERROR:
                // field.handleChange(e.target.value);  // Error: string not assignable to number
                // field.handleChange('wrong type');     // Error: string not assignable to number
                // field.handleChange(null);             // Error: null not assignable to number
                
                // This works - correct type:
                field.handleChange(Number(e.target.value));  // OK!
              }}
            />
          )}
        </form.Field>
        
        The handleChange signature is constrained to the field's type!
        This provides compile-time safety against type mismatches.
      */}

      <form.Field name="sumInsured">
        {(field) => (
          <Input
            type="number"
            label="Sum Insured"
            placeholder="Enter sum insured"
            value={field.state.value}
            onBlur={field.handleBlur}
            onChange={(e) => field.handleChange(Number(e.target.value))}
            error={field.state.meta.errors
              .map((e) => (typeof e === 'object' && e && 'message' in e ? e.message : String(e)))
              .join(', ')}
          />
        )}
      </form.Field>

      <form.Field name="policyStartDate">
        {(field) => (
          <Input
            type="date"
            label="Policy Start Date"
            value={field.state.value}
            onBlur={field.handleBlur}
            onChange={(e) => field.handleChange(e.target.value)}
            error={field.state.meta.errors
              .map((e) => (typeof e === 'object' && e && 'message' in e ? e.message : String(e)))
              .join(', ')}
          />
        )}
      </form.Field>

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
              {JSON.stringify(values, null, 2)}
            </pre>
          )}
        </form.Subscribe>
      </div>
    </form>
  );
}
