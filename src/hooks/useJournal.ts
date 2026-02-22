import type { JournalEntry } from '../types/journal';

let journalEntries: JournalEntry[] = [];
let listeners: Array<() => void> = [];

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
