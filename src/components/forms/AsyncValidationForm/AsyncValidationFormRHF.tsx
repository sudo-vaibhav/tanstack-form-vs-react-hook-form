import { useRef, useCallback, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { asyncValidationSchema, type AsyncValidationFormData, defaultValues } from './schemas';
import { checkPolicyNumberUnique } from './api';
import { Input } from '../../ui';
import { Button } from '../../ui';
import { addJournalEntry } from '../../../hooks/useJournal';

interface AsyncValidationFormRHFProps {
  onSubmit?: (data: AsyncValidationFormData) => void;
}

export function AsyncValidationFormRHF({ onSubmit }: AsyncValidationFormRHFProps) {
  const [isValidating, setIsValidating] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
    setError,
    clearErrors,
  } = useForm<AsyncValidationFormData>({
    resolver: zodResolver(asyncValidationSchema),
    defaultValues,
    mode: 'onChange',
  });

  const validatePolicyNumber = useCallback(
    async (value: string) => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }

      if (!value || value.length < 3) {
        return;
      }

      setIsValidating(true);

      debounceRef.current = setTimeout(async () => {
        try {
          const result = await checkPolicyNumberUnique(value);
          if (!result.isUnique) {
            setError('policyNumber', { message: result.message! });
          } else {
            clearErrors('policyNumber');
          }
        } catch (err) {
          setError('policyNumber', { message: 'Validation failed' });
        } finally {
          setIsValidating(false);
        }
      }, 500);
    },
    [setError, clearErrors]
  );

  const handleFormSubmit = (data: AsyncValidationFormData) => {
    console.log('RHF Async Validation Form submitted:', data);
    onSubmit?.(data);
    addJournalEntry({
      scenario: 'Async Validation',
      library: 'rhf',
      issue: 'Debounce requires manual implementation with useRef + setTimeout',
      severity: 'minor',
      rootCause: 'RHF rules.validate does not have built-in debounce support',
    });
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      {/*
        DX NOTE: RHF async validation with debounce requires:
        1. useRef to store timeout
        2. useCallback for memoized validation function
        3. useState for loading state
        4. Manual setError/clearErrors calls
        
        This is more boilerplate and error-prone than built-in debounce support.
        The validate function in rules doesn't inherently support debouncing.
      */}

      <Controller
        name="policyNumber"
        control={control}
        render={({ field }) => (
          <div className="relative">
            <Input
              {...field}
              label="Policy Number"
              placeholder="e.g., POL123"
              onChange={(e) => {
                field.onChange(e.target.value);
                validatePolicyNumber(e.target.value);
              }}
              error={errors.policyNumber?.message}
            />
            {isValidating && (
              <div className="absolute right-3 top-8">
                <svg
                  className="animate-spin h-4 w-4 text-blue-500"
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
      />

      <Controller
        name="holderName"
        control={control}
        render={({ field }) => (
          <Input
            {...field}
            label="Holder Name"
            placeholder="Enter holder name"
            error={errors.holderName?.message}
          />
        )}
      />

      <div className="flex gap-2 pt-2">
        <Button type="submit" disabled={isValidating}>
          Submit
        </Button>
        <Button type="button" variant="secondary" onClick={() => reset()}>
          Reset
        </Button>
      </div>

      <div className="mt-4 p-3 bg-gray-50 rounded text-xs">
        <p className="font-medium mb-1">Validating State:</p>
        <pre className="text-gray-600">
          {JSON.stringify({ isValidating }, null, 2)}
        </pre>
      </div>
    </form>
  );
}
