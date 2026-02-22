import type { AnalysisContent, LibraryType } from '../../types/journal';
import { Collapsible } from '../ui/Collapsible';

interface AnalysisPanelProps {
  content: AnalysisContent;
  library: LibraryType;
}

export function AnalysisPanel({ content, library }: AnalysisPanelProps) {
  const isRHF = library === 'rhf';
  
  return (
    <Collapsible title="Analysis" defaultOpen={false}>
      <div className="space-y-4 text-sm">
        <div>
          <h4 className={`font-semibold mb-2 ${isRHF ? 'text-blue-700' : 'text-green-700'}`}>
            {isRHF ? 'RHF Strengths' : 'TanStack Strengths'}
          </h4>
          <ul className="list-disc list-inside text-gray-600 space-y-1">
            {(isRHF ? content.rhfStrengths : content.tanstackStrengths).map((strength, i) => (
              <li key={i}>{strength}</li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className={`font-semibold mb-2 ${isRHF ? 'text-green-700' : 'text-blue-700'}`}>
            {isRHF ? 'TanStack Advantages Here' : 'RHF Advantages Here'}
          </h4>
          <ul className="list-disc list-inside text-gray-600 space-y-1">
            {(isRHF ? content.tanstackStrengths : content.rhfStrengths).map((strength, i) => (
              <li key={i}>{strength}</li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-purple-700 mb-2">Type Safety</h4>
          <pre className="bg-gray-100 p-3 rounded text-xs overflow-x-auto whitespace-pre-wrap">
            {content.typeSafetyDiff}
          </pre>
        </div>

        <div>
          <h4 className="font-semibold text-orange-700 mb-2">Performance</h4>
          <p className="text-gray-600">{content.performanceNotes}</p>
        </div>
      </div>
    </Collapsible>
  );
}
