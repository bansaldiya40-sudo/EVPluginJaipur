import React from 'react';
import { Search, X } from 'lucide-react';
import { useT } from '../i18n/useT';
import { IconButton } from './ui/IconButton';

interface SearchBarProps {
  value: string;
  onChange: (val: string) => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({ value, onChange }) => {
  const { t } = useT();

  return (
    <div className="relative flex items-center h-[48px] bg-bg border border-border rounded-control px-3">
      <Search className="w-5 h-5 text-muted shrink-0 mr-2.5" strokeWidth={1.5} aria-hidden="true" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={t.home.searchPlaceholder}
        aria-label={t.home.searchPlaceholder}
        className="w-full bg-transparent text-body text-ink placeholder:text-muted focus:outline-none"
      />
      {value && (
        <IconButton
          aria-label={t.home.clearSearch}
          onClick={() => onChange('')}
          className="-mr-2"
        >
          <X className="w-4 h-4 text-muted" strokeWidth={1.5} />
        </IconButton>
      )}
    </div>
  );
};
