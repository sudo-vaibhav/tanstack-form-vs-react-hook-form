import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { basicPolicySchema, type BasicPolicyFormData, defaultValues } from './schemas';
import { Input } from '../../ui';
import { Button } from '../../ui';
import { addJournalEntry } from '../../../hooks/useJournal';

interface BasicPolicyFormRHFProps {
  onSubmit?: (data: BasicPolicyFormData) => void;
}

export function BasicPolicyFormRHF({ onSubmit }: BasicPolicyFormRHFProps) {
  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<BasicPolicyFormData>({
    resolver: zodResolver(basicPolicySchema),
    defaultValues,
  });

  const handleFormSubmit = (data: BasicPolicyFormData) => {
    console.log('RHF Basic Policy Form submitted:', data);
    onSubmit?.(data);
    addJournalEntry({
      scenario: 'Basic Policy',
      library: 'rhf',
      issue: 'Form submitted successfully with controlled components',
      severity: 'minor',
      rootCause: 'Controller pattern works well for controlled inputs with type coercion',
    });
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      {/*
        DX NOTE: RHF's Controller is the standard way to handle controlled inputs.
        The render prop gives us { field: { onChange, onBlur, value, name, ref }, fieldState }.
        
        IMPORTANT TYPE SAFETY ISSUE:
        field.onChange accepts `any` value - no type checking!
        This can lead to runtime errors if you pass the wrong type.
      */}
      
      <Controller
        name="insuredName"
        control={control}
        render={({ field }) => (
          <Input
            {...field}
            label="Insured Name"
            placeholder="Enter insured name"
            error={errors.insuredName?.message}
          />
        )}
      />

      {/*
        TYPE SAFETY TEST - Uncomment to see that RHF accepts any value:
        
        <Controller
          name="sumInsured"
          control={control}
          render={({ field }) => (
            <input
              value={field.value}
              onChange={(e) => {
                // This compiles without error even though sumInsured should be a number!
                field.onChange(e.target.value);  // String passed, not number - NO TS ERROR!
                field.onChange('wrong type');     // Completely wrong type - NO TS ERROR!
                field.onChange(null);             // Null value - NO TS ERROR!
              }}
            />
          )}
        />
        
        The onChange signature is: (value: any) => void
        This is a known limitation of RHF's Controller.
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
            error={errors.sumInsured?.message}
            onChange={(e) => field.onChange(Number(e.target.value))}
          />
        )}
      />

      <Controller
        name="policyStartDate"
        control={control}
        render={({ field }) => (
          <Input
            {...field}
            type="date"
            label="Policy Start Date"
            error={errors.policyStartDate?.message}
          />
        )}
      />

      <div className="flex gap-2 pt-2">
        <Button type="submit">Submit</Button>
        <Button type="button" variant="secondary" onClick={() => reset()}>
          Reset
        </Button>
      </div>

      <div className="mt-4 p-3 bg-gray-50 rounded text-xs">
        <p className="font-medium mb-1">Current Values:</p>
        <Controller
          name="insuredName"
          control={control}
          render={({ field }) => (
            <Controller
              name="sumInsured"
              control={control}
              render={({ field: sumField }) => (
                <Controller
                  name="policyStartDate"
                  control={control}
                  render={({ field: dateField }) => (
                    <pre className="text-gray-600">
                      {JSON.stringify({
                        insuredName: field.value,
                        sumInsured: sumField.value,
                        policyStartDate: dateField.value,
                      }, null, 2)}
                    </pre>
                  )}
                />
              )}
            />
          )}
        />
      </div>
    </form>
  );
}
