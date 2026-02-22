import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { submissionErrorSchema, type SubmissionErrorFormData, defaultValues, submitWithRandomError } from './schemas';
import { Input, Button } from '../../ui';
import { addJournalEntry } from '../../../hooks/useJournal';

interface SubmissionErrorFormRHFProps {
  onSubmit?: (data: SubmissionErrorFormData) => void;
}

export function SubmissionErrorFormRHF({ onSubmit }: SubmissionErrorFormRHFProps) {
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [submissionCount, setSubmissionCount] = useState(0);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting, submitCount },
    reset,
    setError,
    clearErrors,
  } = useForm<SubmissionErrorFormData>({
    resolver: zodResolver(submissionErrorSchema),
    defaultValues,
  });

  const handleFormSubmit = async (data: SubmissionErrorFormData) => {
    setServerError(null);
    setSuccessMessage(null);
    clearErrors('root');

    try {
      const result = await submitWithRandomError(data);

      if (result.success) {
        setSuccessMessage(result.message);
        setSubmissionCount(result.submissionCount);
        onSubmit?.(data);
        addJournalEntry({
          scenario: 'Submission Error',
          library: 'rhf',
          issue: 'Server success handled with local state',
          severity: 'minor',
          rootCause: 'RHF provides isSubmitting and submitCount from formState',
        });
      } else {
        setServerError(result.message);
        setError('root.serverError', { message: result.message });
        addJournalEntry({
          scenario: 'Submission Error',
          library: 'rhf',
          issue: 'Server error surfaced via setError with root.serverError pattern',
          severity: 'minor',
          rootCause: 'RHF requires setError to programmatically set server errors',
        });
      }
    } catch (err) {
      const message = 'An unexpected error occurred';
      setServerError(message);
      setError('root.serverError', { message });
    }
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      {/*
        DX NOTE: RHF handles submission state with formState:
        - isSubmitting: true during async submit
        - submitCount: number of submission attempts
        - errors.root: for form-level errors
        
        For server errors:
        - Use setError('root.serverError', { message }) 
        - Display via errors.root?.serverError?.message
        - Clear with clearErrors('root')
      */}

      <Controller
        name="claimNumber"
        control={control}
        render={({ field }) => (
          <Input
            {...field}
            label="Claim Number"
            placeholder="Enter claim number"
            error={errors.claimNumber?.message}
          />
        )}
      />

      <Controller
        name="description"
        control={control}
        render={({ field }) => (
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Description</label>
            <textarea
              {...field}
              placeholder="Enter claim description"
              rows={3}
              className={`px-3 py-2 border rounded-md text-sm transition-colors resize-none
                ${errors.description 
                  ? 'border-red-500 focus:ring-red-500' 
                  : 'border-gray-300 focus:ring-blue-500'
                }
                focus:outline-none focus:ring-2 focus:ring-opacity-50`}
            />
            {errors.description && (
              <span className="text-xs text-red-600">{errors.description.message}</span>
            )}
          </div>
        )}
      />

      <Controller
        name="amount"
        control={control}
        render={({ field }) => (
          <Input
            {...field}
            type="number"
            label="Amount"
            placeholder="Enter amount"
            onChange={(e) => field.onChange(Number(e.target.value))}
            error={errors.amount?.message}
          />
        )}
      />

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

      <div className="flex gap-2 pt-2">
        <Button type="submit" loading={isSubmitting}>
          {isSubmitting ? 'Submitting...' : 'Submit Claim'}
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={() => {
            reset();
            setServerError(null);
            setSuccessMessage(null);
          }}
        >
          Reset
        </Button>
      </div>

      <div className="mt-4 p-3 bg-gray-50 rounded text-xs space-y-2">
        <div>
          <p className="font-medium">Form State:</p>
          <pre className="text-gray-600">
            {JSON.stringify({
              isSubmitting,
              submitCount,
              hasServerError: !!errors.root?.serverError,
            }, null, 2)}
          </pre>
        </div>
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
