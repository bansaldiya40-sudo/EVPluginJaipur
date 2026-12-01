import React from 'react';
import { useAppContext } from '../state/AppContext';

export const LanguageSwitcher: React.FC = () => {
  const { state, dispatch } = useAppContext();

  return (
    <div
      role="group"
      aria-label="Language"
      className="inline-flex border border-border rounded-control bg-surface p-0.5"
    >
      <button
        type="button"
        onClick={() => dispatch({ type: 'SET_LANGUAGE', language: 'en' })}
        aria-pressed={state.language === 'en'}
        className={[
          'px-2 min-h-[32px] min-w-[36px] rounded-control text-[12px] font-medium transition-colors duration-ui',
          state.language === 'en' ? 'bg-bg text-forest border border-border' : 'text-muted',
        ].join(' ')}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => dispatch({ type: 'SET_LANGUAGE', language: 'hi' })}
        aria-pressed={state.language === 'hi'}
        className={[
          'px-2 min-h-[32px] min-w-[36px] rounded-control text-[12px] font-medium transition-colors duration-ui',
          state.language === 'hi' ? 'bg-bg text-forest border border-border' : 'text-muted',
        ].join(' ')}
      >
        हि
      </button>
    </div>
  );
};
