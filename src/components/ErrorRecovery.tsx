import React from 'react';
import { Banner, BannerTone } from './ui/Banner';
import { Button } from './ui/Button';

interface ActionItem {
  label: string;
  onClick: () => void;
}

interface ErrorRecoveryProps {
  tone?: BannerTone;
  title: string;
  body: string;
  primaryAction: ActionItem;
  secondaryAction?: ActionItem;
  tertiaryAction?: ActionItem;
}

export const ErrorRecovery: React.FC<ErrorRecoveryProps> = ({
  tone = 'error',
  title,
  body,
  primaryAction,
  secondaryAction,
  tertiaryAction,
}) => {
  return (
    <Banner
      tone={tone}
      title={title}
      actions={
        <>
          <Button variant="primary" onClick={primaryAction.onClick}>
            {primaryAction.label}
          </Button>
          {secondaryAction && (
            <Button variant="secondary" onClick={secondaryAction.onClick}>
              {secondaryAction.label}
            </Button>
          )}
          {tertiaryAction && (
            <Button variant="ghost" onClick={tertiaryAction.onClick}>
              {tertiaryAction.label}
            </Button>
          )}
        </>
      }
    >
      <p>{body}</p>
    </Banner>
  );
};
