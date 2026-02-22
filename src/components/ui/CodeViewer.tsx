import { useState } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Collapsible } from './Collapsible';

interface CodeViewerProps {
  rhfCode: string;
  tanstackCode: string;
}

export function CodeViewer({ rhfCode, tanstackCode }: CodeViewerProps) {
  const [activeTab, setActiveTab] = useState<'rhf' | 'tanstack'>('rhf');

  return (
    <Collapsible title="View Code" defaultOpen={false}>
      <div className="space-y-3">
        <div className="flex gap-2 border-b border-gray-200">
          <button
            onClick={() => setActiveTab('rhf')}
            className={`px-3 py-2 text-sm font-medium transition-colors ${
              activeTab === 'rhf'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            React Hook Form
          </button>
          <button
            onClick={() => setActiveTab('tanstack')}
            className={`px-3 py-2 text-sm font-medium transition-colors ${
              activeTab === 'tanstack'
                ? 'text-green-600 border-b-2 border-green-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            TanStack Form
          </button>
        </div>
        <div className="rounded-md overflow-hidden max-h-96 overflow-y-auto">
          <SyntaxHighlighter
            language="tsx"
            style={vscDarkPlus}
            customStyle={{
              margin: 0,
              borderRadius: '0.375rem',
              fontSize: '0.75rem',
            }}
            showLineNumbers
          >
            {activeTab === 'rhf' ? rhfCode : tanstackCode}
          </SyntaxHighlighter>
        </div>
      </div>
    </Collapsible>
  );
}
