import { useForm } from '@tanstack/react-form';
import type { NestedPremiumFormData } from './schemas';
import { nestedPremiumSchema, defaultValues, calculateDerivedValues } from './schemas';
import { Input } from '../../ui';
import { Button } from '../../ui';
import { addJournalEntry } from '../../../hooks/useJournal';

interface NestedPremiumFormTanStackProps {
  onSubmit?: (data: NestedPremiumFormData) => void;
}

export function NestedPremiumFormTanStack({ onSubmit }: NestedPremiumFormTanStackProps) {
  const form = useForm({
    defaultValues,
    onSubmit: ({ value }) => {
      console.log('TanStack Nested Premium Form submitted:', value);
      onSubmit?.(value);
      addJournalEntry({
        scenario: 'Nested Premium',
        library: 'tanstack',
        issue: 'Derived values computed reactively with form.Subscribe selector',
        severity: 'minor',
        rootCause: 'TanStack allows reactive computation without useEffect/setValue imperative pattern',
      });
    },
    validators: {
      onChange: nestedPremiumSchema,
    },
    listeners: {
      onChange: ({ formApi }) => {
        const values = formApi.state.values;
        const derived = calculateDerivedValues(values.premium.base, values.sumInsured);
        formApi.setFieldValue('premium.gst', derived.gst);
        formApi.setFieldValue('premium.stampDuty', derived.stampDuty);
      },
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
        DX NOTE: TanStack Form uses form.Subscribe for reactive derived values.
        
        Pattern:
        1. Subscribe to specific values with selector
        2. Compute derived values in render (pure function)
        3. Use form.listeners.onChange to sync derived values to form state
        
        Benefits:
        - Derivation logic is declarative with listeners
        - Fine-grained subscriptions with selector prevent unnecessary re-renders
        - Form state stays in sync with computed values
      */}

      <form.Subscribe
        selector={(state) => ({
          base: state.values.premium.base,
          sumInsured: state.values.sumInsured,
        })}
      >
        {({ base, sumInsured }) => {
          const derived = calculateDerivedValues(base, sumInsured);
          
          return (
            <>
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

              <div className="border border-gray-200 rounded-md p-3 space-y-3 bg-gray-50">
                <h4 className="font-medium text-gray-700">Premium Breakdown</h4>

                <form.Field name="premium.base">
                  {(field) => (
                    <Input
                      type="number"
                      label="Base Premium"
                      placeholder="Enter base premium"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(Number(e.target.value))}
                      error={field.state.meta.errors
                        .map((e) => (typeof e === 'object' && e && 'message' in e ? e.message : String(e)))
                        .join(', ')}
                    />
                  )}
                </form.Field>

                <form.Field name="premium.gst">
                  {(field) => (
                    <Input
                      type="number"
                      label="GST (18% of base)"
                      value={field.state.value}
                      disabled
                      className="bg-gray-100"
                      onChange={() => {}}
                    />
                  )}
                </form.Field>

                <form.Field name="premium.stampDuty">
                  {(field) => (
                    <Input
                      type="number"
                      label="Stamp Duty (0.1% of sum insured)"
                      value={field.state.value}
                      disabled
                      className="bg-gray-100"
                      onChange={() => {}}
                    />
                  )}
                </form.Field>

                <div className="pt-2 border-t border-gray-200">
                  <div className="flex justify-between items-center">
                    <span className="font-medium text-gray-700">Total Premium</span>
                    <span className="font-bold text-lg text-green-700">${derived.total.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </>
          );
        }}
      </form.Subscribe>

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
