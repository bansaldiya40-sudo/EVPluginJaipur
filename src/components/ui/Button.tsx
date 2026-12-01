import React from 'react';
import { Loader2 } from 'lucide-react';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'destructive'
  | 'destructiveSolid'
  | 'ghost';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  fullWidth?: boolean;
  loading?: boolean;
  helperText?: string;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  fullWidth = false,
  loading = false,
  helperText,
  disabled,
  className = '',
  children,
  type = 'button',
  ...rest
}) => {
  const isDisabled = disabled || loading;

  const variantClasses: Record<ButtonVariant, string> = {
    primary:
      'bg-forest text-white min-h-[48px] hover:opacity-95 active:opacity-90 border border-forest',
    secondary:
      'bg-bg text-ink border border-border min-h-[44px] hover:bg-surface active:bg-surface',
    destructive:
      'bg-bg text-status-err border border-status-err min-h-[44px] hover:bg-status-err-tint',
    destructiveSolid:
      'bg-status-err text-white border border-status-err min-h-[44px] hover:opacity-95',
    ghost:
      'bg-transparent text-forest border border-transparent min-h-[44px] hover:bg-surface px-2',
  };

  return (
    <div className={fullWidth ? 'w-full' : 'inline-block'}>
      <button
        type={type}
        disabled={isDisabled}
        aria-disabled={isDisabled}
        className={[
          'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-control text-body font-medium transition-opacity duration-ui ease-out',
          fullWidth ? 'w-full' : '',
          variantClasses[variant],
          isDisabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer',
          className,
        ].join(' ')}
        {...rest}
      >
        {loading && <Loader2 className="w-5 h-5 animate-spin" strokeWidth={1.5} aria-hidden="true" />}
        <span>{children}</span>
      </button>
      {isDisabled && helperText && (
        <p className="mt-1 text-caption text-muted text-center" role="status">
          {helperText}
        </p>
      )}
    </div>
  );
};
