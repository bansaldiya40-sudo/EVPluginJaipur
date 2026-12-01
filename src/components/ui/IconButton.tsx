import React from 'react';

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  'aria-label': string;
  children: React.ReactNode;
}

export const IconButton: React.FC<IconButtonProps> = ({
  children,
  className = '',
  type = 'button',
  ...rest
}) => {
  return (
    <button
      type={type}
      className={[
        'inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-control text-ink hover:bg-surface transition-colors duration-ui ease-out',
        className,
      ].join(' ')}
      {...rest}
    >
      {children}
    </button>
  );
};
