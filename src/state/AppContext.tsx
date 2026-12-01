import React, { createContext, useContext, useEffect, useReducer } from 'react';
import { AppState, Screen } from './types';
import { AppAction, appReducer, createInitialState } from './reducer';
import { buildHash, parseHash } from '../app/routes';

interface AppContextValue {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  navigateTo: (screen: Screen, stationId?: string | null, countTap?: boolean) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, undefined, createInitialState);

  // Initial 600ms skeleton load on first mount
  useEffect(() => {
    const timer = window.setTimeout(() => {
      dispatch({ type: 'SET_STATIONS_LOADING', loading: false });
    }, 550);
    return () => window.clearTimeout(timer);
  }, []);

  // Keep <html lang="..."> synced for Hindi typography line-height & accessibility
  useEffect(() => {
    document.documentElement.lang = state.language;
  }, [state.language]);

  // Sync hash router -> state (for browser back/forward)
  useEffect(() => {
    const handleHashChange = () => {
      const parsed = parseHash(window.location.hash);
      dispatch({
        type: 'NAVIGATE',
        route: parsed.screen,
        stationId: parsed.stationId,
      });
    };

    if (!window.location.hash) {
      window.history.replaceState(null, '', '#/home');
    } else {
      handleHashChange();
    }

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Sync state.route -> window.location.hash
  useEffect(() => {
    const targetHash = buildHash(state.route, state.selectedStationId);
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
  }, [state.route, state.selectedStationId]);

  const navigateTo = (screen: Screen, stationId?: string | null, countTap = false) => {
    dispatch({ type: 'NAVIGATE', route: screen, stationId, countTap });
  };

  return (
    <AppContext.Provider value={{ state, dispatch, navigateTo }}>
      {children}
    </AppContext.Provider>
  );
};

export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppContext must be used inside AppProvider');
  }
  return ctx;
}

export function useAppState(): AppState {
  return useAppContext().state;
}
