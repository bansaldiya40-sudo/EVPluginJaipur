import React from 'react';
import { AppProvider, useAppState } from '../state/AppContext';
import { AppShell } from './AppShell';
import { HomeScreen } from '../screens/HomeScreen';
import { StationDetailScreen } from '../screens/StationDetailScreen';
import { ConnectPayScreen } from '../screens/ConnectPayScreen';
import { LiveChargingScreen } from '../screens/LiveChargingScreen';
import { ReceiptsScreen } from '../screens/ReceiptsScreen';
import { HelpScreen } from '../screens/HelpScreen';

const ScreenRouter: React.FC = () => {
  const { route } = useAppState();

  switch (route) {
    case 'station':
      return <StationDetailScreen />;
    case 'pay':
      return <ConnectPayScreen />;
    case 'live':
      return <LiveChargingScreen />;
    case 'receipts':
      return <ReceiptsScreen />;
    case 'help':
      return <HelpScreen />;
    case 'home':
    default:
      return <HomeScreen />;
  }
};

export const App: React.FC = () => {
  return (
    <AppProvider>
      <AppShell>
        <ScreenRouter />
      </AppShell>
    </AppProvider>
  );
};

export default App;
