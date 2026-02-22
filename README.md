# React Hook Form vs TanStack Form

An interactive comparison of controlled form patterns, type safety, and developer experience between [React Hook Form](https://react-hook-form.com/) and [TanStack Form](https://tanstack.com/form).

## Quick Start

```bash
# Install dependencies
bun install

# Start dev server
bun dev

# Build for production
bun run build
```

## Overview

This app provides a side-by-side comparison of the two most popular React form libraries, implementing identical form patterns so you can evaluate which fits your needs.

### Scenarios Covered

| # | Scenario | Key Comparison |
|---|----------|----------------|
| 1 | **Basic Policy Form** | Controlled inputs, type coercion, field state |
| 2 | **Nested Premium** | Derived values, reactive computations |
| 3 | **Async Validation** | Debounced server validation, loading states |
| 4 | **Documents Array** | Dynamic arrays, add/remove items |
| 5 | **Submission Errors** | Server errors, loading states, retry handling |

## Key Findings

### Type Safety

| Feature | React Hook Form | TanStack Form |
|---------|-----------------|---------------|
| `onChange` type checking | ❌ Accepts `any` | ✅ Type-constrained |
| Derived value types | `T \| undefined` | Fully typed |
| Array field paths | String literals | Template literal types |

```tsx
// RHF - No type error even if field expects number
field.onChange('string'); // OK at compile time

// TanStack - Type error if field expects number
field.handleChange('string'); // TypeScript error!
```

### Async Validation

| Feature | React Hook Form | TanStack Form |
|---------|-----------------|---------------|
| Built-in debounce | ❌ Manual setup | ✅ `onChangeAsyncDebounceMs` |
| Loading state | ❌ Manual `useState` | ✅ `field.state.meta.isValidating` |
| Cancellation | ❌ Manual cleanup | ✅ Automatic |

```tsx
// TanStack - 5 lines
<form.Field
  name="field"
  validators={{
    onChangeAsync: async ({ value }) => validate(value),
    onChangeAsyncDebounceMs: 500,
  }}
/>

// RHF - ~25 lines with useRef, setTimeout, cleanup
```

### Derived Values

| Feature | React Hook Form | TanStack Form |
|---------|-----------------|---------------|
| Pattern | `useWatch` + `useEffect` + `setValue` | `listeners.onChange` or `form.Subscribe` |
| Re-renders | 2 per update (effect + setValue) | 1 per update |
| Mental model | Imperative | Declarative |

### Array Fields

| Feature | React Hook Form | TanStack Form |
|---------|-----------------|---------------|
| API | `useFieldArray` hook | Direct `setFieldValue` |
| React keys | Auto-generated `field.id` | Manual (index or custom) |
| Methods | `append`, `remove`, `swap`, `move` | Spread/filter with `setFieldValue` |

### Server Error Handling

| Feature | React Hook Form | TanStack Form |
|---------|-----------------|---------------|
| `setError` API | ✅ Built-in | ❌ Manual `useState` |
| Form-level errors | `errors.root.serverError` | Manual state |
| Submission state | `formState.isSubmitting` | `form.state.isSubmitting` |

## Project Structure

```
src/
├── components/
│   ├── forms/
│   │   ├── BasicPolicyForm/       # Scenario 1
│   │   ├── NestedPremiumForm/     # Scenario 2
│   │   ├── AsyncValidationForm/   # Scenario 3
│   │   ├── DocumentsArrayForm/    # Scenario 4
│   │   └── SubmissionErrorForm/   # Scenario 5
│   ├── layout/
│   │   ├── ComparisonLayout.tsx   # Two-column layout
│   │   ├── AnalysisPanel.tsx      # Library-specific analysis
│   │   └── JournalTable.tsx       # Implementation journal
│   └── ui/
│       ├── Input.tsx
│       ├── Button.tsx
│       ├── Collapsible.tsx
│       └── CodeViewer.tsx         # Syntax-highlighted code
├── hooks/
│   └── useJournal.ts              # Implementation journal state
├── types/
│   └── journal.ts
└── App.tsx                        # Main app
```

## Implementation Journal

The app includes an **Implementation Journal** that documents real issues encountered while building each scenario. This provides honest insight into the developer experience of each library.

### Sample Issues Logged

| Scenario | Library | Issue | Severity |
|----------|---------|-------|----------|
| Async Validation | RHF | Manual debounce requires ~25 lines vs TanStack's ~5 lines | Major |
| Documents Array | TanStack | Array paths must use bracket notation `docs[0].name` | Minor |
| Submission | TanStack | No built-in `setError` for server errors | Major |
| Type Safety | RHF | `onChange` accepts any value without TS error | Major |

## When to Choose Which

### Choose React Hook Form if:
- You need maximum community support and Stack Overflow answers
- You're integrating with UI libraries that provide RHF bindings
- You prefer the `setError` / `clearErrors` pattern for programmatic errors
- Your team is already familiar with RHF patterns

### Choose TanStack Form if:
- Type safety is a priority (compile-time type checking on `handleChange`)
- You need built-in async validation with debounce
- You want framework-agnostic form logic (shares core with Vue, Angular, etc.)
- You prefer declarative patterns over `useEffect` + `setValue`

## Tech Stack

- **React 19** - UI framework
- **Vite** - Build tool
- **Tailwind CSS 4** - Styling
- **React Hook Form 7** - Form library
- **TanStack Form 1** - Form library
- **Zod** - Schema validation
- **react-syntax-highlighter** - Code highlighting

## Contributing

Contributions are welcome! If you find issues with the comparison or want to add new scenarios:

1. Fork the repo
2. Create a feature branch
3. Add your scenario in `src/components/forms/`
4. Update `App.tsx` with the new comparison
5. Submit a pull request

## License

MIT
