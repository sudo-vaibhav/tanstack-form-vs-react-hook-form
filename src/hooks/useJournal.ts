import type { JournalEntry } from '../types/journal';

let journalEntries: JournalEntry[] = [];
let listeners: Array<() => void> = [];

const initialEntries: Omit<JournalEntry, 'id'>[] = [
  {
    scenario: 'Basic Policy',
    library: 'tanstack',
    issue: 'zodValidator() adapter no longer needed with Zod 3.24+ - pass schema directly to validators.onChange',
    severity: 'major',
    rootCause: 'TanStack Form now supports Standard Schema natively, but older docs still show zodValidator adapter pattern',
  },
  {
    scenario: 'Basic Policy',
    library: 'rhf',
    issue: 'field.onChange accepts any type - no compile-time type checking for controlled inputs',
    severity: 'minor',
    rootCause: 'RHF Controller onChange signature is (value: any) => void by design for flexibility',
  },
  {
    scenario: 'Nested Premium',
    library: 'tanstack',
    issue: 'Derived values not syncing to form state - only computed in render. Fixed with listeners.onChange',
    severity: 'major',
    rootCause: 'Initially used form.Subscribe to compute derived values but did not update actual form.state.values',
  },
  {
    scenario: 'Nested Premium',
    library: 'rhf',
    issue: 'useWatch returns T | undefined, requiring null checks even when defaultValues are set',
    severity: 'minor',
    rootCause: 'RHF useWatch typing assumes field may not exist, requiring defensive coding',
  },
  {
    scenario: 'Async Validation',
    library: 'tanstack',
    issue: 'Built-in onChangeAsyncDebounceMs is much cleaner than manual setTimeout implementation',
    severity: 'minor',
    rootCause: 'TanStack has first-class async validation support with automatic debounce, loading state, and cancellation',
  },
  {
    scenario: 'Async Validation',
    library: 'rhf',
    issue: 'Manual debounce requires useRef + setTimeout + cleanup + loading state management (~25 lines vs ~5 lines)',
    severity: 'major',
    rootCause: 'RHF rules.validate does not have built-in debounce - must implement manually or use third-party library',
  },
  {
    scenario: 'Documents Array',
    library: 'tanstack',
    issue: 'Array field paths must use bracket notation: documents[0].name, not documents.0.name',
    severity: 'minor',
    rootCause: 'TanStack uses TypeScript template literal types that only accept bracket notation for array indices',
  },
  {
    scenario: 'Documents Array',
    library: 'tanstack',
    issue: 'No pushValue method - must use setFieldValue with spread operator to add items',
    severity: 'minor',
    rootCause: 'TanStack treats arrays as regular values; mutations done via setFieldValue rather than dedicated array methods',
  },
  {
    scenario: 'Documents Array',
    library: 'rhf',
    issue: 'useFieldArray generates unique field.id for React keys - helpful for stable rendering',
    severity: 'minor',
    rootCause: 'RHF useFieldArray injects id property for tracking items across re-renders and reordering',
  },
  {
    scenario: 'Submission Error',
    library: 'tanstack',
    issue: 'No built-in setError equivalent for programmatic server errors - must use useState',
    severity: 'major',
    rootCause: 'TanStack does not have RHF-style setError/clearErrors API for setting errors outside validation',
  },
  {
    scenario: 'Submission Error',
    library: 'rhf',
    issue: 'setError("root.serverError", { message }) pattern for form-level errors works well',
    severity: 'minor',
    rootCause: 'RHF has dedicated support for form-level errors via errors.root',
  },
  {
    scenario: 'Type Safety',
    library: 'tanstack',
    issue: 'field.handleChange is type-constrained - passing wrong type causes TypeScript error',
    severity: 'minor',
    rootCause: 'TanStack FieldApi.handleChange is typed based on field schema, preventing runtime type errors',
  },
  {
    scenario: 'Type Safety',
    library: 'rhf',
    issue: 'Controller field.onChange accepts any value - string can be passed to number field without TS error',
    severity: 'major',
    rootCause: 'RHF prioritizes flexibility over type safety for onChange handler',
  },
];

export function initializeJournal() {
  if (journalEntries.length === 0) {
    journalEntries = initialEntries.map((entry, index) => ({
      ...entry,
      id: `init-${entry.scenario}-${entry.library}-${index}`,
    }));
    listeners.forEach(listener => listener());
  }
}

export function addJournalEntry(entry: Omit<JournalEntry, 'id'>) {
  const newEntry: JournalEntry = {
    ...entry,
    id: `${entry.scenario}-${entry.library}-${Date.now()}`,
  };
  journalEntries = [...journalEntries, newEntry];
  listeners.forEach(listener => listener());
}

export function getJournalEntries(): JournalEntry[] {
  return journalEntries;
}

export function clearJournalEntries() {
  journalEntries = [];
  listeners.forEach(listener => listener());
}

export function subscribeToJournal(listener: () => void) {
  listeners.push(listener);
  return () => {
    listeners = listeners.filter(l => l !== listener);
  };
}
