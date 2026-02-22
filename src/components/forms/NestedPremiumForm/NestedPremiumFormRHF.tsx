import { useEffect } from 'react';
import { useForm, Controller, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { nestedPremiumSchema, type NestedPremiumFormData, defaultValues, calculateDerivedValues } from './schemas';
import { Input } from '../../ui';
import { Button } from '../../ui';
import { addJournalEntry } from '../../../hooks/useJournal';

interface NestedPremiumFormRHFProps {
  onSubmit?: (data: NestedPremiumFormData) => void;
}

export function NestedPremiumFormRHF({ onSubmit }: NestedPremiumFormRHFProps) {
  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
    reset,
  } = useForm<NestedPremiumFormData>({
    resolver: zodResolver(nestedPremiumSchema),
    defaultValues,
  });

  const premiumBase = useWatch({ control, name: 'premium.base' });
  const sumInsured = useWatch({ control, name: 'sumInsured' });

  useEffect(() => {
    const derived = calculateDerivedValues(premiumBase, sumInsured);
    setValue('premium.gst', derived.gst);
    setValue('premium.stampDuty', derived.stampDuty);
  }, [premiumBase, sumInsured, setValue]);

  const total = calculateDerivedValues(premiumBase, sumInsured).total;

  const handleFormSubmit = (data: NestedPremiumFormData) => {
    console.log('RHF Nested Premium Form submitted:', data);
    onSubmit?.(data);
    addJournalEntry({
      scenario: 'Nested Premium',
      library: 'rhf',
      issue: 'Derived values require useWatch + useEffect + setValue pattern',
      severity: 'minor',
      rootCause: 'RHF needs explicit subscription and imperative updates for derived state',
    });
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      {/*
        DX NOTE: RHF requires multiple hooks for derived values:
        1. useWatch() - to subscribe to field changes
        2. useEffect() - to react to changes
        3. setValue() - to update derived fields imperatively
        
        This is more boilerplate than ideal and can lead to:
        - Extra re-renders
        - Race conditions if not careful
        - Separation of logic (calculation in useEffect, not in render)
      */}

      <Controller
        name="sumInsured"
        control={control}
        render={({ field }) => (
          <Input
            {...field}
            type="number"
            label="Sum Insured"
            placeholder="Enter sum insured"
            onChange={(e) => field.onChange(Number(e.target.value))}
            error={errors.sumInsured?.message}
          />
        )}
      />

      <div className="border border-gray-200 rounded-md p-3 space-y-3 bg-gray-50">
        <h4 className="font-medium text-gray-700">Premium Breakdown</h4>

        <Controller
          name="premium.base"
          control={control}
          render={({ field }) => (
            <Input
              {...field}
              type="number"
              label="Base Premium"
              placeholder="Enter base premium"
              onChange={(e) => field.onChange(Number(e.target.value))}
              error={errors.premium?.base?.message}
            />
          )}
        />

        <Controller
          name="premium.gst"
          control={control}
          render={({ field }) => (
            <Input
              {...field}
              type="number"
              label="GST (18% of base)"
              disabled
              className="bg-gray-100"
            />
          )}
        />

        <Controller
          name="premium.stampDuty"
          control={control}
          render={({ field }) => (
            <Input
              {...field}
              type="number"
              label="Stamp Duty (0.1% of sum insured)"
              disabled
              className="bg-gray-100"
            />
          )}
        />

        <div className="pt-2 border-t border-gray-200">
          <div className="flex justify-between items-center">
            <span className="font-medium text-gray-700">Total Premium</span>
            <span className="font-bold text-lg text-green-700">${total.toFixed(2)}</span>
          </div>
        </div>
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
          name="sumInsured"
          control={control}
          render={() => (
            <Controller
              name="premium"
              control={control}
              render={({ field }) => (
                <pre className="text-gray-600">
                  {JSON.stringify({ sumInsured, premium: field.value }, null, 2)}
                </pre>
              )}
            />
          )}
        />
      </div>
    </form>
  );
}
