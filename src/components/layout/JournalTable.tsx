import type { JournalEntry } from '../../types/journal';

interface JournalTableProps {
  entries: JournalEntry[];
}

export function JournalTable({ entries }: JournalTableProps) {
  if (entries.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No journal entries yet. Implementation notes will appear here.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200 text-sm">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left font-medium text-gray-700">Scenario</th>
            <th className="px-4 py-3 text-left font-medium text-gray-700">Library</th>
            <th className="px-4 py-3 text-left font-medium text-gray-700">Issue</th>
            <th className="px-4 py-3 text-left font-medium text-gray-700">Severity</th>
            <th className="px-4 py-3 text-left font-medium text-gray-700">Root Cause</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {entries.map((entry) => (
            <tr key={entry.id} className="hover:bg-gray-50">
              <td className="px-4 py-3 text-gray-900">{entry.scenario}</td>
              <td className="px-4 py-3">
                <span className={`px-2 py-1 rounded text-xs font-medium ${
                  entry.library === 'rhf' 
                    ? 'bg-blue-100 text-blue-800' 
                    : 'bg-green-100 text-green-800'
                }`}>
                  {entry.library === 'rhf' ? 'RHF' : 'TanStack'}
                </span>
              </td>
              <td className="px-4 py-3 text-gray-700">{entry.issue}</td>
              <td className="px-4 py-3">
                <span className={`px-2 py-1 rounded text-xs font-medium ${
                  entry.severity === 'major' 
                    ? 'bg-red-100 text-red-800' 
                    : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {entry.severity}
                </span>
              </td>
              <td className="px-4 py-3 text-gray-600">{entry.rootCause}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
