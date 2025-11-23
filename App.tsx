import React, { useState, useEffect } from 'react';
import ChildInterface from './components/ChildInterface';
import ParentDashboard from './components/ParentDashboard';
import PinLock from './components/PinLock';
import { Role, AppUsage, SafetyAlert, GeoLocation } from './types';
import { INITIAL_APPS, MOCK_ALERTS, MOCK_LOCATION } from './constants';
import { analyzeContentForThreat } from './services/geminiService';

const App: React.FC = () => {
  const [role, setRole] = useState<Role>('child');
  const [showPinLock, setShowPinLock] = useState(false);
  
  // App State
  const [apps, setApps] = useState<AppUsage[]>(INITIAL_APPS);
  const [alerts, setAlerts] = useState<SafetyAlert[]>(MOCK_ALERTS);
  const [location, setLocation] = useState<GeoLocation>(MOCK_LOCATION);

  // Simulate incoming alerts or changes
  useEffect(() => {
    const timer = setInterval(() => {
      // Occasionally update usage stats randomly
      setApps(prevApps => prevApps.map(app => {
        if (!app.isBlocked && Math.random() > 0.7) {
          return { ...app, usedMinutes: app.usedMinutes + 1 };
        }
        return app;
      }));
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const handleRoleSwitchRequest = () => {
    setShowPinLock(true);
  };

  const handleParentUnlock = () => {
    setShowPinLock(false);
    setRole('parent');
  };

  const handleLogout = () => {
    setRole('child');
  };

  const handleToggleBlock = (id: string) => {
    setApps(prev => prev.map(a => a.id === id ? { ...a, isBlocked: !a.isBlocked } : a));
  };

  const handleSosTrigger = () => {
    const newAlert: SafetyAlert = {
      id: Date.now().toString(),
      type: 'sos',
      message: 'SOS Button Triggered by Child!',
      severity: 'high',
      timestamp: new Date().toISOString(),
      read: false
    };
    setAlerts(prev => [newAlert, ...prev]);
    alert("SOS Signal Sent to Parents! (Simulated)");
  };

  return (
    <div className="antialiased">
      {role === 'child' ? (
        <ChildInterface 
          apps={apps}
          onSosTrigger={handleSosTrigger}
          switchToParent={handleRoleSwitchRequest}
        />
      ) : (
        <ParentDashboard 
          apps={apps}
          location={location}
          alerts={alerts}
          onToggleBlock={handleToggleBlock}
          onLogout={handleLogout}
        />
      )}

      {showPinLock && (
        <PinLock 
          onUnlock={handleParentUnlock}
          onCancel={() => setShowPinLock(false)}
        />
      )}
    </div>
  );
};

export default App;