import { useState } from 'react';
import { useForm } from '@tanstack/react-form';
import type { SubmissionErrorFormData } from './schemas';
import { submissionErrorSchema, defaultValues, submitWithRandomError } from './schemas';
import { Input, Button } from '../../ui';
import { addJournalEntry } from '../../../hooks/useJournal';

interface SubmissionErrorFormTanStackProps {
  onSubmit?: (data: SubmissionErrorFormData) => void;
}

export function SubmissionErrorFormTanStack({ onSubmit }: SubmissionErrorFormTanStackProps) {
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [submissionCount, setSubmissionCount] = useState(0);

  const form = useForm({
    defaultValues,
    onSubmit: async ({ value }) => {
      setServerError(null);
      setSuccessMessage(null);

      try {
        const result = await submitWithRandomError(value);

        if (result.success) {
          setSuccessMessage(result.message);
          setSubmissionCount(result.submissionCount);
          onSubmit?.(value);
          addJournalEntry({
            scenario: 'Submission Error',
            library: 'tanstack',
            issue: 'Server success handled - form.state provides isSubmitting',
            severity: 'minor',
            rootCause: 'TanStack provides isSubmitting via form.state',
          });
        } else {
          setServerError(result.message);
          addJournalEntry({
            scenario: 'Submission Error',
            library: 'tanstack',
            issue: 'Server error managed with local React state',
            severity: 'minor',
            rootCause: 'TanStack error handling is more manual - no built-in setError like RHF',
          });
        }
      } catch (err) {
        setServerError('An unexpected error occurred');
      }
    },
    validators: {
      onChange: submissionErrorSchema,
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
        DX NOTE: TanStack Form handles submission state via form.state:
        - isSubmitting: true during async submit
        - submissionAttempts: count of submit calls
        
        For server errors:
        - TanStack does NOT have setError() like RHF
        - Must manage server errors with local state
        - This is more explicit but requires more manual work
        
        The onSubmit handler can be async - form handles the isSubmitting state.
      */}

      <form.Field name="claimNumber">
        {(field) => (
          <Input
            label="Claim Number"
            placeholder="Enter claim number"
            value={field.state.value}
            onBlur={field.handleBlur}
            onChange={(e) => field.handleChange(e.target.value)}
            error={field.state.meta.errors
              .map((e) => (typeof e === 'object' && e && 'message' in e ? e.message : String(e)))
              .join(', ')}
          />
        )}
      </form.Field>

      <form.Field name="description">
        {(field) => (
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Description</label>
            <textarea
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
              placeholder="Enter claim description"
              rows={3}
              className={`px-3 py-2 border rounded-md text-sm transition-colors resize-none
                ${field.state.meta.errors.length > 0
                  ? 'border-red-500 focus:ring-red-500'
                  : 'border-gray-300 focus:ring-green-500'
                }
                focus:outline-none focus:ring-2 focus:ring-opacity-50`}
            />
            {field.state.meta.errors.length > 0 && (
              <span className="text-xs text-red-600">
                {field.state.meta.errors
                  .map((e) => (typeof e === 'object' && e && 'message' in e ? e.message : String(e)))
                  .join(', ')}
              </span>
            )}
          </div>
        )}
      </form.Field>

      <form.Field name="amount">
        {(field) => (
          <Input
            type="number"
            label="Amount"
            placeholder="Enter amount"
            value={field.state.value}
            onBlur={field.handleBlur}
            onChange={(e) => field.handleChange(Number(e.target.value))}
            error={field.state.meta.errors
              .map((e) => (typeof e === 'object' && e && 'message' in e ? e.message : String(e)))
              .join(', ')}
          />
        )}
      </form.Field>

      {serverError && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-md">
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-sm text-red-700">{serverError}</span>
          </div>
        </div>
      )}

      {successMessage && (
        <div className="p-3 bg-green-50 border border-green-200 rounded-md">
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span className="text-sm text-green-700">{successMessage}</span>
          </div>
        </div>
      )}

      <form.Subscribe selector={(state) => ({ isSubmitting: state.isSubmitting })}>
        {({ isSubmitting }) => (
          <div className="flex gap-2 pt-2">
            <Button type="submit" loading={isSubmitting}>
              {isSubmitting ? 'Submitting...' : 'Submit Claim'}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                form.reset();
                setServerError(null);
                setSuccessMessage(null);
              }}
            >
              Reset
            </Button>
          </div>
        )}
      </form.Subscribe>

      <div className="mt-4 p-3 bg-gray-50 rounded text-xs space-y-2">
        <form.Subscribe
          selector={(state) => ({
            isSubmitting: state.isSubmitting,
            submissionAttempts: state.submissionAttempts,
          })}
        >
          {(state) => (
            <div>
              <p className="font-medium">Form State:</p>
              <pre className="text-gray-600">
                {JSON.stringify(state, null, 2)}
              </pre>
            </div>
          )}
        </form.Subscribe>
        <div>
          <p className="font-medium">Submission Result:</p>
          <pre className="text-gray-600">
            {JSON.stringify({
              serverError,
              successMessage,
              submissionCount,
            }, null, 2)}
          </pre>
        </div>
      </div>
    </form>
  );
}
