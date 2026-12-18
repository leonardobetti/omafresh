export type ModeFilterValue = 'all' | 'light' | 'dark';

interface ModeFilterProps {
  mode: ModeFilterValue;
  onChange: (mode: ModeFilterValue) => void;
}

const MODES: { value: ModeFilterValue; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

export function ModeFilter({ mode, onChange }: ModeFilterProps) {
  return (
    <div className="mode-filter" role="group" aria-label="Filter by appearance">
      {MODES.map((item) => (
        <button
          key={item.value}
          type="button"
          data-mode={item.value}
          aria-pressed={mode === item.value}
          onClick={() => onChange(item.value)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
