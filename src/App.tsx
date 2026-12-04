import React, { useState } from 'react';
import { CMSProvider, useCMS } from './context/CMSContext';
import { AudioPlayerProvider } from './context/AudioPlayerContext';
import { PublicSite } from './components/public/PublicSite';
import { AdminPanel } from './components/admin/AdminPanel';
import { PersistentPlayerBar } from './components/public/PersistentPlayerBar';
import { ErrorBoundary } from './components/ErrorBoundary';

function RadioAppShell() {
  const { state } = useCMS();
  const [view, setView] = useState<'public' | 'admin'>('public');

  const openAdmin = () => {
    setView('admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const exitAdmin = () => {
    setView('public');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {view === 'public' ? (
        <PublicSite onOpenAdmin={openAdmin} />
      ) : (
        <AdminPanel onExitAdmin={exitAdmin} />
      )}
      {state.modules.player && <PersistentPlayerBar />}
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <CMSProvider>
        <AudioPlayerProvider>
          <RadioAppShell />
        </AudioPlayerProvider>
      </CMSProvider>
    </ErrorBoundary>
  );
}
