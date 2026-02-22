export type LibraryType = 'rhf' | 'tanstack';

export interface JournalEntry {
  id: string;
  scenario: string;
  library: LibraryType;
  issue: string;
  severity: 'minor' | 'major';
  rootCause: string;
}

export interface AnalysisContent {
  rhfStrengths: string[];
  tanstackStrengths: string[];
  typeSafetyDiff: string;
  performanceNotes: string;
}

export interface ScenarioProps {
  onSubmit?: (data: unknown) => void;
}
