import React from 'react';

interface StatProps {
  label: string;
  value: string;
  sublabel?: string;
}

export const Stat: React.FC<StatProps> = ({ label, value, sublabel }) => {
  return (
    <div className="py-2">
      <p className="text-caption text-muted">{label}</p>
      <p className="text-h1 text-ink tabular-nums mt-0.5">{value}</p>
      {sublabel && <p className="text-caption text-muted mt-0.5">{sublabel}</p>}
    </div>
  );
};
