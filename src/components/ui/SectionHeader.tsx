import React from 'react';

interface SectionHeaderProps {
  title: string;
  right?: React.ReactNode;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({ title, right }) => {
  return (
    <div className="flex items-center justify-between gap-2">
      <h2 className="text-h2 text-ink">{title}</h2>
      {right}
    </div>
  );
};
