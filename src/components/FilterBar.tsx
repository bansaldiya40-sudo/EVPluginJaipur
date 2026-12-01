import React from 'react';
import { Sun } from 'lucide-react';
import { SortOption } from '../state/types';
import { useT } from '../i18n/useT';
import { SegmentedControl } from './ui/SegmentedControl';
import { Chip } from './ui/Chip';

interface FilterBarProps {
  sort: SortOption;
  onSortChange: (sort: SortOption) => void;
  shadedOnly: boolean;
  onToggleShaded: () => void;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  sort,
  onSortChange,
  shadedOnly,
  onToggleShaded,
}) => {
  const { t } = useT();

  const sortSummary: Record<SortOption, string> = {
    nearest: t.home.sortedByNearest,
    fastest: t.home.sortedByFastest,
    reliable: t.home.sortedByReliable,
  };

  return (
    <div className="space-y-2">
      <SegmentedControl
        ariaLabel="Sort stations"
        size="sm"
        value={sort}
        onChange={onSortChange}
        options={[
          { value: 'nearest', label: t.home.sortNearest },
          { value: 'fastest', label: t.home.sortFastest },
          { value: 'reliable', label: t.home.sortReliable },
        ]}
      />
      <div className="flex items-center justify-between gap-2">
        <p className="text-caption text-muted">{sortSummary[sort]}</p>
        <Chip active={shadedOnly} onClick={onToggleShaded}>
          <Sun className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
          <span>{t.home.shadedFilterChip}</span>
        </Chip>
      </div>
    </div>
  );
};
