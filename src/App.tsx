import { useEffect, useState } from 'react';
import { ComparisonLayout, AnalysisPanel, JournalTable } from './components/layout';
import { Collapsible, CodeViewer } from './components/ui';
import { 
  BasicPolicyFormRHF, 
  BasicPolicyFormTanStack 
} from './components/forms/BasicPolicyForm';
import { 
  NestedPremiumFormRHF, 
  NestedPremiumFormTanStack 
} from './components/forms/NestedPremiumForm';
import { 
  AsyncValidationFormRHF, 
  AsyncValidationFormTanStack 
} from './components/forms/AsyncValidationForm';
import { 
  DocumentsArrayFormRHF, 
  DocumentsArrayFormTanStack 
} from './components/forms/DocumentsArrayForm';
import { 
  SubmissionErrorFormRHF, 
  SubmissionErrorFormTanStack 
} from './components/forms/SubmissionErrorForm';
import { getJournalEntries, subscribeToJournal, clearJournalEntries, initializeJournal } from './hooks/useJournal';
import type { JournalEntry } from './types/journal';
import type { AnalysisContent } from './types/journal';

const basicPolicyAnalysisRHF: AnalysisContent = {
  rhfStrengths: [
    'Controller is well-documented with clear API',
    'Seamless integration with external UI libraries',
    'formState provides comprehensive field-level state',
    'Large community and ecosystem',
  ],
  tanstackStrengths: [
    'Type-safe handleChange prevents runtime errors',
    'Field-level subscriptions with selector prevent re-renders',
    'Form-level validators can be composed easily',
    'Framework-agnostic core logic',
  ],
  typeSafetyDiff: `// RHF - Controller.onChange accepts any
const { onChange } = field;
onChange('string');  // OK even if field is number
onChange(null);      // OK - no type checking

// This is a known RHF limitation - onChange is (value: any) => void
// You must manually ensure type correctness`,
  performanceNotes: 'RHF is highly optimized. Controller uses subscriptions to minimize re-renders. For most forms, performance is excellent.',
};

const basicPolicyAnalysisTanStack: AnalysisContent = {
  rhfStrengths: [
    'Controller is well-documented with clear API',
    'Seamless integration with external UI libraries',
    'formState provides comprehensive field-level state',
    'Large community and ecosystem',
  ],
  tanstackStrengths: [
    'Type-safe handleChange prevents runtime errors',
    'Field-level subscriptions with selector prevent re-renders',
    'Form-level validators can be composed easily',
    'Framework-agnostic core logic',
  ],
  typeSafetyDiff: `// TanStack - handleChange is type-constrained
const { handleChange } = field;
handleChange('string'); // ERROR if field is number!
handleChange(null);     // ERROR if field doesn't allow null!
handleChange(123);      // OK - type-safe!

// Compile-time type safety prevents whole classes of bugs`,
  performanceNotes: 'TanStack uses fine-grained selectors. Only components that depend on changed values re-render. Excellent for complex forms.',
};

const nestedPremiumAnalysisRHF: AnalysisContent = {
  rhfStrengths: [
    'useWatch provides reactive field subscriptions',
    'setValue allows imperative updates anywhere',
    'Familiar React patterns (useEffect)',
    'Works well with React DevTools',
  ],
  tanstackStrengths: [
    'No useEffect needed for derived values',
    'Computation happens in render (more React-idiomatic)',
    'form.Subscribe selector enables fine-grained reactivity',
    'Cleaner separation of concerns',
  ],
  typeSafetyDiff: `// RHF - useWatch returns potentially undefined
const base = useWatch({ name: 'premium.base' });
// base is number | undefined, need null checks

// Must use useEffect + setValue to update derived fields
useEffect(() => {
  setValue('premium.gst', base * 0.18);
}, [base, setValue]);`,
  performanceNotes: 'RHF requires useEffect + setValue for derived values. This causes two renders per update: one for the value change, one for the derived update.',
};

const nestedPremiumAnalysisTanStack: AnalysisContent = {
  rhfStrengths: [
    'useWatch provides reactive field subscriptions',
    'setValue allows imperative updates anywhere',
    'Familiar React patterns (useEffect)',
    'Works well with React DevTools',
  ],
  tanstackStrengths: [
    'No useEffect needed for derived values',
    'Computation happens in render (more React-idiomatic)',
    'form.Subscribe selector enables fine-grained reactivity',
    'Cleaner separation of concerns',
  ],
  typeSafetyDiff: `// TanStack - Subscribe selector is fully typed
<form.Subscribe 
  selector={(s) => ({
    base: s.values.premium.base,
    sumInsured: s.values.sumInsured
  })}
>
  {({ base, sumInsured }) => {
    const gst = base * 0.18;  // Computed in render!
    // No useEffect needed
  }}
</form.Subscribe>`,
  performanceNotes: 'TanStack computes derived values in render, avoiding the double-update pattern. More efficient for reactive calculations.',
};

const asyncValidationAnalysisRHF: AnalysisContent = {
  rhfStrengths: [
    'rules.validate is simple for sync validation',
    'Works with any async function',
    'setError/clearErrors API is flexible',
    'Can use third-party debounce libraries',
  ],
  tanstackStrengths: [
    'onChangeAsyncDebounceMs is built-in!',
    'isValidating state is automatic on fields',
    'No manual debounce implementation needed',
    'Clean validator composition',
  ],
  typeSafetyDiff: `// RHF - Manual debounce required
const debounceRef = useRef<NodeJS.Timeout>(null);
const validatePolicyNumber = useCallback((value) => {
  if (debounceRef.current) clearTimeout(debounceRef.current);
  debounceRef.current = setTimeout(async () => {
    const result = await checkPolicyNumberUnique(value);
    if (!result.isUnique) setError('policyNumber', { message: result.message });
  }, 500);
}, [setError]);

// ~20 lines of boilerplate for debounced async validation`,
  performanceNotes: 'Manual debounce is error-prone. Need to handle cleanup, race conditions, and loading state yourself.',
};

const asyncValidationAnalysisTanStack: AnalysisContent = {
  rhfStrengths: [
    'rules.validate is simple for sync validation',
    'Works with any async function',
    'setError/clearErrors API is flexible',
    'Can use third-party debounce libraries',
  ],
  tanstackStrengths: [
    'onChangeAsyncDebounceMs is built-in!',
    'isValidating state is automatic on fields',
    'No manual debounce implementation needed',
    'Clean validator composition',
  ],
  typeSafetyDiff: `// TanStack - Built-in async validation with debounce
<form.Field
  name="policyNumber"
  validators={{
    onChangeAsync: async ({ value }) => {
      const result = await checkPolicyNumberUnique(value);
      return result.isUnique ? undefined : result.message;
    },
    onChangeAsyncDebounceMs: 500  // Built-in!
  }}
>
  {(field) => (
    // field.state.meta.isValidating shows loading state
  )}
</form.Field>

// ~5 lines, no cleanup needed!`,
  performanceNotes: 'Built-in debounce handles cleanup, race conditions, and cancellation automatically. Much cleaner DX.',
};

const documentsArrayAnalysisRHF: AnalysisContent = {
  rhfStrengths: [
    'useFieldArray is purpose-built for arrays',
    'append/prepend/insert/remove/swap/move all provided',
    'Generated field.id ensures stable React keys',
    'Well-documented patterns for complex arrays',
  ],
  tanstackStrengths: [
    'Arrays are just values - no special API needed',
    'setFieldValue with spread for simple operations',
    'More flexible for custom array operations',
    'Sub-fields use bracket notation: documents[0].name',
  ],
  typeSafetyDiff: `// RHF - useFieldArray provides dedicated API
const { fields, append, remove } = useFieldArray({
  control,
  name: 'documents'
});

// fields has auto-generated id for React key
// append({ name: '', url: '', verified: false })
// remove(index)

// Controller for sub-fields:
// <Controller name={\`documents.\${index}.name\`} ... />`,
  performanceNotes: 'RHF generates unique IDs for each array item, ensuring stable keys. Good for reordering operations.',
};

const documentsArrayAnalysisTanStack: AnalysisContent = {
  rhfStrengths: [
    'useFieldArray is purpose-built for arrays',
    'append/prepend/insert/remove/swap/move all provided',
    'Generated field.id ensures stable React keys',
    'Well-documented patterns for complex arrays',
  ],
  tanstackStrengths: [
    'Arrays are just values - no special API needed',
    'setFieldValue with spread for simple operations',
    'More flexible for custom array operations',
    'Sub-fields use bracket notation: documents[0].name',
  ],
  typeSafetyDiff: `// TanStack - Arrays are just values
<form.Field name="documents">
  {(field) => {
    const docs = field.state.value;
    return docs.map((_, index) => (
      // Sub-field access with bracket notation
      <form.Field name={"documents[" + index + "].name"}>
        {(subField) => <input value={subField.state.value} />}
      </form.Field>
    ));
  }}
</form.Field>

// Add: setFieldValue('documents', [...current, newItem])
// Remove: setFieldValue('documents', current.filter((_, i) => i !== index))`,
  performanceNotes: 'More manual but gives full control. Using array index as key is fine for simple add/remove. May need ID generation for complex reordering.',
};

const submissionErrorAnalysisRHF: AnalysisContent = {
  rhfStrengths: [
    'isSubmitting and submitCount from formState',
    'setError can set form-level errors',
    'handleSubmit catches sync errors automatically',
    'errors.root for form-level display',
  ],
  tanstackStrengths: [
    'Async onSubmit is handled automatically',
    'isSubmitting state is reactive',
    'submissionAttempts tracks tries',
    'Clean separation of validation and submission',
  ],
  typeSafetyDiff: `// RHF - setError for server errors
const { formState: { isSubmitting, submitCount }, setError } = useForm();

const onSubmit = async (data) => {
  const result = await submitToServer(data);
  if (!result.success) {
    setError('root.serverError', { message: result.message });
  }
};

// Access via errors.root?.serverError?.message`,
  performanceNotes: 'RHF has built-in error state management. setError integrates with the form state system.',
};

const submissionErrorAnalysisTanStack: AnalysisContent = {
  rhfStrengths: [
    'isSubmitting and submitCount from formState',
    'setError can set form-level errors',
    'handleSubmit catches sync errors automatically',
    'errors.root for form-level display',
  ],
  tanstackStrengths: [
    'Async onSubmit is handled automatically',
    'isSubmitting state is reactive',
    'submissionAttempts tracks tries',
    'Clean separation of validation and submission',
  ],
  typeSafetyDiff: `// TanStack - Manual server error state
const [serverError, setServerError] = useState<string | null>(null);

const form = useForm({
  onSubmit: async ({ value }) => {
    const result = await submitToServer(value);
    if (!result.success) {
      setServerError(result.message);  // Manual state
    }
  }
});

// form.state.isSubmitting is auto-managed
// No built-in setError equivalent for server errors`,
  performanceNotes: 'TanStack requires manual state for server errors. More explicit but requires additional code. Trade-off between magic and control.',
};

const basicPolicyCodeRHF = `// BasicPolicyFormRHF.tsx
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { basicPolicySchema, defaultValues } from './schemas';

export function BasicPolicyFormRHF({ onSubmit }) {
  const { control, handleSubmit, formState: { errors }, reset } = useForm({
    resolver: zodResolver(basicPolicySchema),
    defaultValues,
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      {/* String field */}
      <Controller
        name="insuredName"
        control={control}
        render={({ field }) => (
          <input {...field} placeholder="Insured Name" />
        )}
      />
      {errors.insuredName && <span>{errors.insuredName.message}</span>}

      {/* Number field - manual type coercion */}
      <Controller
        name="sumInsured"
        control={control}
        render={({ field }) => (
          <input
            type="number"
            value={field.value}
            onChange={(e) => field.onChange(Number(e.target.value))}
          />
        )}
      />

      {/* Date field */}
      <Controller
        name="policyStartDate"
        control={control}
        render={({ field }) => (
          <input type="date" {...field} />
        )}
      />

      <button type="submit">Submit</button>
    </form>
  );
}`;

const basicPolicyCodeTanStack = `// BasicPolicyFormTanStack.tsx
import { useForm } from '@tanstack/react-form';
import { basicPolicySchema, defaultValues } from './schemas';

export function BasicPolicyFormTanStack({ onSubmit }) {
  const form = useForm({
    defaultValues,
    onSubmit: ({ value }) => onSubmit(value),
    validators: { onChange: basicPolicySchema },
  });

  return (
    <form onSubmit={(e) => { e.preventDefault(); form.handleSubmit(); }}>
      {/* String field */}
      <form.Field name="insuredName">
        {(field) => (
          <input
            value={field.state.value}
            onBlur={field.handleBlur}
            onChange={(e) => field.handleChange(e.target.value)}
          />
        )}
      </form.Field>

      {/* Number field - type-safe! */}
      <form.Field name="sumInsured">
        {(field) => (
          <input
            type="number"
            value={field.state.value}
            onChange={(e) => field.handleChange(Number(e.target.value))}
          />
        )}
      </form.Field>

      {/* Date field */}
      <form.Field name="policyStartDate">
        {(field) => (
          <input
            type="date"
            value={field.state.value}
            onChange={(e) => field.handleChange(e.target.value)}
          />
        )}
      </form.Field>

      <button type="submit">Submit</button>
    </form>
  );
}`;

const nestedPremiumCodeRHF = `// NestedPremiumFormRHF.tsx - Derived Values
import { useEffect } from 'react';
import { useForm, Controller, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

export function NestedPremiumFormRHF() {
  const { control, handleSubmit, setValue } = useForm({
    resolver: zodResolver(nestedPremiumSchema),
    defaultValues,
  });

  // Watch values reactively
  const premiumBase = useWatch({ control, name: 'premium.base' });
  const sumInsured = useWatch({ control, name: 'sumInsured' });

  // Update derived values with useEffect + setValue
  useEffect(() => {
    const gst = Math.round(premiumBase * 0.18 * 100) / 100;
    const stampDuty = Math.round(sumInsured * 0.001 * 100) / 100;
    setValue('premium.gst', gst);
    setValue('premium.stampDuty', stampDuty);
  }, [premiumBase, sumInsured, setValue]);

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Controller name="sumInsured" control={control} ... />
      
      {/* Nested object fields */}
      <Controller
        name="premium.base"
        control={control}
        render={({ field }) => <input {...field} />}
      />
      
      {/* Derived - read only */}
      <Controller
        name="premium.gst"
        control={control}
        render={({ field }) => (
          <input {...field} disabled />
        )}
      />
    </form>
  );
}`;

const nestedPremiumCodeTanStack = `// NestedPremiumFormTanStack.tsx - Derived Values
import { useForm } from '@tanstack/react-form';

export function NestedPremiumFormTanStack() {
  const form = useForm({
    defaultValues,
    onSubmit: ({ value }) => onSubmit(value),
    validators: { onChange: nestedPremiumSchema },
  });

  return (
    <form onSubmit={(e) => { e.preventDefault(); form.handleSubmit(); }}>
      {/* Subscribe to values for derived calculations */}
      <form.Subscribe
        selector={(state) => ({
          base: state.values.premium.base,
          sumInsured: state.values.sumInsured,
        })}
      >
        {({ base, sumInsured }) => {
          // Compute derived values in render - no useEffect!
          const gst = Math.round(base * 0.18 * 100) / 100;
          const stampDuty = Math.round(sumInsured * 0.001 * 100) / 100;
          const total = base + gst + stampDuty;

          return (
            <>
              <form.Field name="sumInsured">{...}</form.Field>
              <form.Field name="premium.base">{...}</form.Field>
              
              {/* Display derived values */}
              <input value={gst} disabled />
              <input value={stampDuty} disabled />
              <span>Total: {total}</span>
            </>
          );
        }}
      </form.Subscribe>
    </form>
  );
}`;

const asyncValidationCodeRHF = `// AsyncValidationFormRHF.tsx - Manual Debounce
import { useRef, useCallback, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';

export function AsyncValidationFormRHF() {
  const [isValidating, setIsValidating] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { control, handleSubmit, setError, clearErrors } = useForm({...});

  // Manual debounce implementation
  const validatePolicyNumber = useCallback((value: string) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!value || value.length < 3) return;

    setIsValidating(true);
    debounceRef.current = setTimeout(async () => {
      try {
        const result = await checkPolicyNumberUnique(value);
        if (!result.isUnique) {
          setError('policyNumber', { message: result.message });
        } else {
          clearErrors('policyNumber');
        }
      } finally {
        setIsValidating(false);
      }
    }, 500);
  }, [setError, clearErrors]);

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Controller
        name="policyNumber"
        control={control}
        render={({ field }) => (
          <input
            {...field}
            onChange={(e) => {
              field.onChange(e.target.value);
              validatePolicyNumber(e.target.value); // Manual trigger
            }}
          />
        )}
      />
      {isValidating && <span>Checking...</span>}
    </form>
  );
}`;

const asyncValidationCodeTanStack = `// AsyncValidationFormTanStack.tsx - Built-in Debounce
import { useForm } from '@tanstack/react-form';

export function AsyncValidationFormTanStack() {
  const form = useForm({
    defaultValues,
    onSubmit: ({ value }) => onSubmit(value),
    validators: { onChange: asyncValidationSchema },
  });

  return (
    <form onSubmit={(e) => { e.preventDefault(); form.handleSubmit(); }}>
      {/* Built-in async validation with debounce! */}
      <form.Field
        name="policyNumber"
        validators={{
          onChangeAsync: async ({ value }) => {
            if (!value || value.length < 3) return undefined;
            const result = await checkPolicyNumberUnique(value);
            return result.isUnique ? undefined : result.message;
          },
          onChangeAsyncDebounceMs: 500, // Built-in!
        }}
      >
        {(field) => (
          <>
            <input
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
            />
            {/* Auto-managed validating state */}
            {field.state.meta.isValidating && <span>Checking...</span>}
            {field.state.meta.errors.map(e => ...)}
          </>
        )}
      </form.Field>
    </form>
  );
}`;

const documentsArrayCodeRHF = `// DocumentsArrayFormRHF.tsx - useFieldArray
import { useForm, Controller, useFieldArray } from 'react-hook-form';

export function DocumentsArrayFormRHF() {
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(documentsArraySchema),
    defaultValues,
  });

  // Dedicated hook for array operations
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'documents',
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      {fields.map((field, index) => (
        <div key={field.id}> {/* Auto-generated ID for key */}
          <Controller
            name={\`documents.\${index}.name\`}
            control={control}
            render={({ field }) => <input {...field} />}
          />
          <Controller
            name={\`documents.\${index}.url\`}
            control={control}
            render={({ field }) => <input {...field} />}
          />
          <Controller
            name={\`documents.\${index}.verified\`}
            control={control}
            render={({ field }) => (
              <input type="checkbox" checked={field.value} onChange={e => field.onChange(e.target.checked)} />
            )}
          />
          <button onClick={() => remove(index)}>Remove</button>
        </div>
      ))}
      <button onClick={() => append({ name: '', url: '', verified: false })}>
        Add Document
      </button>
    </form>
  );
}`;

const documentsArrayCodeTanStack = `// DocumentsArrayFormTanStack.tsx - Arrays as Values
import { useForm } from '@tanstack/react-form';

export function DocumentsArrayFormTanStack() {
  const form = useForm({
    defaultValues,
    onSubmit: ({ value }) => onSubmit(value),
    validators: { onChange: documentsArraySchema },
  });

  return (
    <form onSubmit={(e) => { e.preventDefault(); form.handleSubmit(); }}>
      <form.Field name="documents">
        {(field) => {
          const documents = field.state.value;
          
          return (
            <>
              {documents.map((_, index) => (
                <div key={index}>
                  {/* Bracket notation for nested paths */}
                  <form.Field name={\`documents[\${index}].name\`}>
                    {(subField) => (
                      <input
                        value={subField.state.value}
                        onChange={(e) => subField.handleChange(e.target.value)}
                      />
                    )}
                  </form.Field>
                  
                  <form.Field name={\`documents[\${index}].url\`}>{...}</form.Field>
                  <form.Field name={\`documents[\${index}].verified\`}>{...}</form.Field>
                  
                  {/* Remove via filter */}
                  <button onClick={() => {
                    const filtered = documents.filter((_, i) => i !== index);
                    field.handleChange(filtered);
                  }}>Remove</button>
                </div>
              ))}
              
              {/* Add via spread */}
              <button onClick={() => {
                const current = form.getFieldValue('documents');
                form.setFieldValue('documents', [...current, emptyDocument]);
              }}>Add Document</button>
            </>
          );
        }}
      </form.Field>
    </form>
  );
}`;

const submissionErrorCodeRHF = `// SubmissionErrorFormRHF.tsx - Server Errors
import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';

export function SubmissionErrorFormRHF() {
  const [serverError, setServerError] = useState(null);
  
  const { 
    control, 
    handleSubmit, 
    formState: { isSubmitting, submitCount },
    setError,
    clearErrors,
  } = useForm({...});

  const onSubmit = async (data) => {
    setServerError(null);
    clearErrors('root');
    
    try {
      const result = await submitToServer(data);
      if (!result.success) {
        setServerError(result.message);
        // RHF way to set form-level errors
        setError('root.serverError', { message: result.message });
      }
    } catch (err) {
      setError('root.serverError', { message: 'Unexpected error' });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      {/* Form-level error display */}
      {serverError && <div className="error">{serverError}</div>}
      
      {/* formState provides isSubmitting and submitCount */}
      <button disabled={isSubmitting}>
        {isSubmitting ? 'Submitting...' : 'Submit'}
      </button>
      
      <p>Submission attempts: {submitCount}</p>
    </form>
  );
}`;

const submissionErrorCodeTanStack = `// SubmissionErrorFormTanStack.tsx - Server Errors
import { useState } from 'react';
import { useForm } from '@tanstack/react-form';

export function SubmissionErrorFormTanStack() {
  // Manual state for server errors (no setError equivalent)
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm({
    defaultValues,
    // Async onSubmit is handled automatically
    onSubmit: async ({ value }) => {
      setServerError(null);
      
      const result = await submitToServer(value);
      if (!result.success) {
        setServerError(result.message);
        // No built-in setError - use local state
      }
    },
    validators: { onChange: submissionErrorSchema },
  });

  return (
    <form onSubmit={(e) => { e.preventDefault(); form.handleSubmit(); }}>
      {/* Manual error display */}
      {serverError && <div className="error">{serverError}</div>}
      
      {/* Subscribe to form state */}
      <form.Subscribe selector={(state) => ({
        isSubmitting: state.isSubmitting,
        submissionAttempts: state.submissionAttempts,
      })}>
        {({ isSubmitting, submissionAttempts }) => (
          <>
            <button disabled={isSubmitting}>
              {isSubmitting ? 'Submitting...' : 'Submit'}
            </button>
            <p>Submission attempts: {submissionAttempts}</p>
          </>
        )}
      </form.Subscribe>
    </form>
  );
}`;

export default function App() {
  const [entries, setEntries] = useState<JournalEntry[]>(() => {
    initializeJournal();
    return getJournalEntries();
  });

  useEffect(() => {
    return subscribeToJournal(() => {
      setEntries(getJournalEntries());
    });
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4">
      <div className="max-w-7xl mx-auto space-y-8">
        <header className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-gray-900">
            React Hook Form vs TanStack Form
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            An interactive comparison of controlled form patterns, type safety, 
            and developer experience between the two libraries.
          </p>
        </header>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-800 border-b border-gray-300 pb-2">
            1. Basic Policy Form
          </h2>
          <p className="text-sm text-gray-600">
            Demonstrates controlled inputs with typed values. 
            Shows how each library handles string, number, and date fields.
          </p>
          <ComparisonLayout
            rhfForm={<BasicPolicyFormRHF />}
            tanstackForm={<BasicPolicyFormTanStack />}
            rhfAnalysis={<AnalysisPanel content={basicPolicyAnalysisRHF} library="rhf" />}
            tanstackAnalysis={<AnalysisPanel content={basicPolicyAnalysisTanStack} library="tanstack" />}
          />
          <CodeViewer rhfCode={basicPolicyCodeRHF} tanstackCode={basicPolicyCodeTanStack} />
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-800 border-b border-gray-300 pb-2">
            2. Nested Premium — Derived Values
          </h2>
          <p className="text-sm text-gray-600">
            Shows reactive derived calculations. GST (18% of base) and Stamp Duty (0.1% of sum insured) 
            are computed automatically. Total is read-only.
          </p>
          <ComparisonLayout
            rhfForm={<NestedPremiumFormRHF />}
            tanstackForm={<NestedPremiumFormTanStack />}
            rhfAnalysis={<AnalysisPanel content={nestedPremiumAnalysisRHF} library="rhf" />}
            tanstackAnalysis={<AnalysisPanel content={nestedPremiumAnalysisTanStack} library="tanstack" />}
          />
          <CodeViewer rhfCode={nestedPremiumCodeRHF} tanstackCode={nestedPremiumCodeTanStack} />
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-800 border-b border-gray-300 pb-2">
            3. Async Validation with Debounce
          </h2>
          <p className="text-sm text-gray-600">
            Policy number uniqueness check against a fake API (500ms delay). 
            Shows loading state and debounce behavior differences.
          </p>
          <ComparisonLayout
            rhfForm={<AsyncValidationFormRHF />}
            tanstackForm={<AsyncValidationFormTanStack />}
            rhfAnalysis={<AnalysisPanel content={asyncValidationAnalysisRHF} library="rhf" />}
            tanstackAnalysis={<AnalysisPanel content={asyncValidationAnalysisTanStack} library="tanstack" />}
          />
          <CodeViewer rhfCode={asyncValidationCodeRHF} tanstackCode={asyncValidationCodeTanStack} />
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-800 border-b border-gray-300 pb-2">
            4. Dynamic Array — Documents
          </h2>
          <p className="text-sm text-gray-600">
            Array of documents with add/remove functionality. 
            Each document has name, URL, and verified fields.
          </p>
          <ComparisonLayout
            rhfForm={<DocumentsArrayFormRHF />}
            tanstackForm={<DocumentsArrayFormTanStack />}
            rhfAnalysis={<AnalysisPanel content={documentsArrayAnalysisRHF} library="rhf" />}
            tanstackAnalysis={<AnalysisPanel content={documentsArrayAnalysisTanStack} library="tanstack" />}
          />
          <CodeViewer rhfCode={documentsArrayCodeRHF} tanstackCode={documentsArrayCodeTanStack} />
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-800 border-b border-gray-300 pb-2">
            5. Submission with Server Error
          </h2>
          <p className="text-sm text-gray-600">
            Submit handler that randomly fails 50% of the time. 
            Shows loading state, submission count, and error handling.
          </p>
          <ComparisonLayout
            rhfForm={<SubmissionErrorFormRHF />}
            tanstackForm={<SubmissionErrorFormTanStack />}
            rhfAnalysis={<AnalysisPanel content={submissionErrorAnalysisRHF} library="rhf" />}
            tanstackAnalysis={<AnalysisPanel content={submissionErrorAnalysisTanStack} library="tanstack" />}
          />
          <CodeViewer rhfCode={submissionErrorCodeRHF} tanstackCode={submissionErrorCodeTanStack} />
        </section>

        <section className="space-y-4">
          <Collapsible title="Implementation Journal" defaultOpen={false}>
            <div className="space-y-4">
              <p className="text-sm text-gray-600">
                This journal documents issues encountered during implementation, 
                confidence levels, and API clarity observations. Each entry is logged 
                as scenarios are tested.
              </p>
              <div className="flex gap-2">
                <button
                  onClick={clearJournalEntries}
                  className="text-sm text-red-600 hover:text-red-800"
                >
                  Clear Journal
                </button>
              </div>
              <JournalTable entries={entries} />
            </div>
          </Collapsible>
        </section>

        <footer className="text-center text-sm text-gray-500 py-4 border-t border-gray-300">
          <p>
            Built with React, Vite, Tailwind CSS, React Hook Form, TanStack Form, and Zod
          </p>
        </footer>
      </div>
    </div>
  );
}
