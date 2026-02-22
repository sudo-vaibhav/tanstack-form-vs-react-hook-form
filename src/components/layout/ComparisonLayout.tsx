import type { ReactNode } from 'react';

interface ComparisonLayoutProps {
  rhfForm: ReactNode;
  tanstackForm: ReactNode;
  rhfAnalysis: ReactNode;
  tanstackAnalysis: ReactNode;
}

export function ComparisonLayout({ 
  rhfForm, 
  tanstackForm, 
  rhfAnalysis, 
  tanstackAnalysis 
}: ComparisonLayoutProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="border border-blue-200 rounded-lg overflow-hidden">
        <div className="bg-blue-50 px-4 py-2 border-b border-blue-200">
          <h3 className="font-semibold text-blue-800">React Hook Form</h3>
        </div>
        <div className="p-4 bg-white">
          {rhfForm}
        </div>
        <div className="border-t border-blue-200">
          {rhfAnalysis}
        </div>
      </div>

      <div className="border border-green-200 rounded-lg overflow-hidden">
        <div className="bg-green-50 px-4 py-2 border-b border-green-200">
          <h3 className="font-semibold text-green-800">TanStack Form</h3>
        </div>
        <div className="p-4 bg-white">
          {tanstackForm}
        </div>
        <div className="border-t border-green-200">
          {tanstackAnalysis}
        </div>
      </div>
    </div>
  );
}
