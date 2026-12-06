import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import Auth from './components/Auth';
import Sidebar from './components/Sidebar';

// Panel View Components
import Dashboard from './components/Dashboard';
import CareerGuide from './components/CareerGuide';
import CareerRoadmap from './components/CareerRoadmap';
import Goals from './components/Goals';
import DailyPlanner from './components/DailyPlanner';
import Productivity from './components/Productivity';
import LearningProgress from './components/LearningProgress';
import SkillTracker from './components/SkillTracker';
import Notes from './components/Notes';
import MotivationCenter from './components/MotivationCenter';
import Achievements from './components/Achievements';
import Analytics from './components/Analytics';
import Reports from './components/Reports';
import AIAssistant from './components/AIAssistant';
import ProfileSettings from './components/ProfileSettings';

function AppContent() {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState(1);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-black">
        <div className="w-16 h-16 border-4 border-gold border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-gold font-medium tracking-widest text-glow animate-pulse">
          INITIALIZING SHELBY AI OS...
        </p>
      </div>
    );
  }

  if (!user) {
    return <Auth />;
  }

  // Render correct tab view panel
  const renderTabContent = () => {
    switch (activeTab) {
      case 1: return <Dashboard setActiveTab={setActiveTab} />;
      case 2: return <CareerGuide />;
      case 3: return <CareerRoadmap />;
      case 4: return <Goals />;
      case 5: return <DailyPlanner />;
      case 6: return <Productivity />;
      case 7: return <LearningProgress />;
      case 8: return <SkillTracker />;
      case 9: return <Notes />;
      case 10: return <MotivationCenter />;
      case 11: return <Achievements />;
      case 12: return <Analytics />;
      case 13: return <Reports />;
      case 14: return <AIAssistant />;
      case 15: return <ProfileSettings />;
      default: return <Dashboard setActiveTab={setActiveTab} />;
    }
  };

  return (
    <div className="flex min-h-screen bg-black overflow-hidden relative">
      {/* Background glow highlights */}
      <div className="absolute top-0 right-0 w-[40rem] h-[40rem] rounded-full bg-gold/5 blur-[150px] pointer-events-none animate-pulse-glow"></div>
      <div className="absolute bottom-0 left-20 w-[40rem] h-[40rem] rounded-full bg-gold/3 blur-[150px] pointer-events-none animate-pulse-glow" style={{ animationDelay: '2s' }}></div>

      {/* Interactive Sidebar Panel */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Panel Frame */}
      <main className="flex-1 h-screen overflow-y-auto p-6 lg:p-8 scrollbar-thin">
        <div className="max-w-7xl mx-auto pb-12 animate-fade-in">
          {renderTabContent()}
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <DataProvider>
        <AppContent />
      </DataProvider>
    </AuthProvider>
  );
}

