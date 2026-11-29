import React, { useState } from 'react';
import { ScreenRoute } from './types';
import { MiniPlayerBar } from './components/MiniPlayerBar';
import { DashboardScreen } from './screens/DashboardScreen';
import { MechanicChatScreen } from './screens/MechanicChatScreen';
import { ServiceReminderScreen } from './screens/ServiceReminderScreen';
import { ManualViewerScreen } from './screens/ManualViewerScreen';
import { ThaiOnlineTvScreen } from './screens/ThaiOnlineTvScreen';
import { MaintenanceCalculatorScreen } from './screens/MaintenanceCalculatorScreen';
import { ThaiRadioScannerScreen } from './screens/ThaiRadioScannerScreen';
import { CameraScannerScreen } from './screens/CameraScannerScreen';
import { PaintGuideScreen } from './screens/PaintGuideScreen';
import { PaintMaintenanceMixingScreen } from './screens/PaintMaintenanceMixingScreen';
import { LibraryScreen } from './screens/LibraryScreen';
import { CloudSqlScreen } from './screens/CloudSqlScreen';
import { MovieOnlineScreen } from './screens/MovieOnlineScreen';
import { ProductPriceScreen } from './screens/ProductPriceScreen';

export const App: React.FC = () => {
  const [currentScreen, setCurrentScreen] = useState<ScreenRoute>('dashboard');

  const handleNavigate = (route: ScreenRoute) => {
    setCurrentScreen(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBack = () => {
    setCurrentScreen('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Hide mini player on media-focused fullscreen screens
  const showMiniPlayer =
    currentScreen !== 'radio_scanner' &&
    currentScreen !== 'online_tv' &&
    currentScreen !== 'movie_online';

  return (
    <div className="min-h-screen bg-[#121316] text-[#e2e2e6] flex flex-col font-['Kanit',sans-serif]">
      <main className="flex-1 w-full">
        {currentScreen === 'dashboard' && (
          <DashboardScreen onNavigate={handleNavigate} />
        )}

        {currentScreen === 'gemini_chat' && (
          <div className="h-screen">
            <MechanicChatScreen
              onBack={handleBack}
              onNavigateTo={handleNavigate}
            />
          </div>
        )}

        {currentScreen === 'service_reminder' && (
          <ServiceReminderScreen onBack={handleBack} />
        )}

        {currentScreen === 'manual_viewer' && (
          <ManualViewerScreen onBack={handleBack} />
        )}

        {currentScreen === 'online_tv' && (
          <ThaiOnlineTvScreen onBack={handleBack} />
        )}

        {currentScreen === 'calculator' && (
          <MaintenanceCalculatorScreen onBack={handleBack} />
        )}

        {currentScreen === 'radio_scanner' && (
          <ThaiRadioScannerScreen onBack={handleBack} />
        )}

        {currentScreen === 'camera_scanner' && (
          <CameraScannerScreen onBack={handleBack} />
        )}

        {currentScreen === 'paint_guide' && (
          <PaintGuideScreen
            onBack={handleBack}
            onOpenMixing={() => handleNavigate('paint_mixing')}
          />
        )}

        {currentScreen === 'paint_mixing' && (
          <PaintMaintenanceMixingScreen onBack={handleBack} />
        )}

        {currentScreen === 'pinout_library' && (
          <LibraryScreen onBack={handleBack} />
        )}

        {currentScreen === 'cloud_sql' && (
          <CloudSqlScreen onBack={handleBack} />
        )}

        {currentScreen === 'movie_online' && (
          <div className="h-screen">
            <MovieOnlineScreen onBack={handleBack} />
          </div>
        )}

        {currentScreen === 'product_prices' && (
          <ProductPriceScreen
            onBack={handleBack}
            onOpenAiChat={() => handleNavigate('gemini_chat')}
          />
        )}
      </main>

      {/* Floating Mini Player Audio Bar */}
      {showMiniPlayer && (
        <MiniPlayerBar onOpenScanner={() => handleNavigate('radio_scanner')} />
      )}
    </div>
  );
};

export default App;
