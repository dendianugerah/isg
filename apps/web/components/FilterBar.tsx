interface FilterButtonProps {
  label: string;
  active: boolean;
  onClick: () => void;
  colorClass?: string;
}

export function FilterButton({ label, active, onClick, colorClass = 'indigo' }: FilterButtonProps) {
  const activeColors = {
    indigo: 'bg-indigo-100 text-indigo-700',
    green: 'bg-green-100 text-green-700',
    yellow: 'bg-yellow-100 text-yellow-700',
    red: 'bg-red-100 text-red-700',
  };

  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
        active
          ? activeColors[colorClass as keyof typeof activeColors]
          : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
      }`}
    >
      {label}
    </button>
  );
}

interface FilterBarProps {
  filters: Array<{
    label: string;
    value: string;
    colorClass?: string;
  }>;
  activeFilter: string;
  onFilterChange: (value: string) => void;
}

export function FilterBar({ filters, activeFilter, onFilterChange }: FilterBarProps) {
  return (
    <div className="mb-6 flex space-x-2">
      {filters.map((filter) => (
        <FilterButton
          key={filter.value}
          label={filter.label}
          active={activeFilter === filter.value}
          onClick={() => onFilterChange(filter.value)}
          colorClass={filter.colorClass}
        />
      ))}
    </div>
  );
}
