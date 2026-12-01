import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  selected?: boolean;
  padded?: boolean;
}

export const Card: React.FC<CardProps> = ({
  selected = false,
  padded = true,
  className = '',
  children,
  ...rest
}) => {
  return (
    <div
      className={[
        'bg-bg rounded-card border transition-colors duration-ui ease-out',
        selected ? 'border-forest' : 'border-border',
        padded ? 'p-4' : '',
        className,
      ].join(' ')}
      {...rest}
    >
      {children}
    </div>
  );
};
