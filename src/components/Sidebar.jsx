import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, Compass, Map, Target, Calendar, 
  Zap, BookOpen, Cpu, FileText, Flame, Trophy, 
  BarChart2, ClipboardList, MessageSquareCode, Settings,
  LogOut, ChevronLeft, ChevronRight, User2
} from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab }) {
  const { user, logoutUser } = useAuth();
  const [collapsed, setCollapsed] = useState(false);

  const menuItems = [
    { id: 1, label: 'Dashboard', icon: LayoutDashboard },
    { id: 2, label: 'Career Guide', icon: Compass },
    { id: 3, label: 'Career Roadmap', icon: Map },
    { id: 4, label: 'Goals', icon: Target },
    { id: 5, label: 'Daily Planner', icon: Calendar },
    { id: 6, label: 'Productivity', icon: Zap },
    { id: 7, label: 'Learning Progress', icon: BookOpen },
    { id: 8, label: 'Skills', icon: Cpu },
    { id: 9, label: 'Notes', icon: FileText },
    { id: 10, label: 'Motivation Center', icon: Flame },
    { id: 11, label: 'Achievements', icon: Trophy },
    { id: 12, label: 'Analytics', icon: BarChart2 },
    { id: 13, label: 'Reports', icon: ClipboardList },
    { id: 14, label: 'AI Assistant', icon: MessageSquareCode },
    { id: 15, label: 'Profile Settings', icon: Settings },
  ];

  return (
    <aside 
      className={`glass-panel h-screen flex flex-col justify-between transition-all duration-300 z-30 select-none ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Sidebar Header & Toggle */}
      <div>
        <div className="flex items-center justify-between p-4 border-b border-gold/10">
          {!collapsed && (
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-lg tracking-wider text-glow">
                SHELBY <span className="text-gold">OS</span>
              </span>
            </div>
          )}
          {collapsed && (
            <span className="font-extrabold text-gold text-center w-full tracking-wider">S</span>
          )}
          <button 
            onClick={() => setCollapsed(!collapsed)}
            className="p-1 rounded-md hover:bg-gold/10 text-gold transition-colors duration-200 cursor-pointer"
          >
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>

        {/* Scrollable Navigation List */}
        <nav className="flex-1 overflow-y-auto max-h-[calc(100vh-160px)] px-3 py-4 space-y-1.5 scrollbar-thin">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3.5 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer ${
                  isActive 
                    ? 'bg-gold text-black shadow-gold-glow font-semibold' 
                    : 'text-[#e0e0e0] hover:bg-gold/10 hover:text-gold'
                }`}
                title={collapsed ? item.label : undefined}
              >
                <Icon size={18} className={isActive ? 'text-black' : 'text-inherit'} />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Sidebar User profile info */}
      <div className="p-3 border-t border-gold/10">
        <div className="flex items-center justify-between gap-3 bg-dark-surface/40 p-2 rounded-lg border border-gold/5">
          <div className="flex items-center gap-2.5 overflow-hidden">
            {user?.photoURL ? (
              <img 
                src={user.photoURL} 
                alt="Profile" 
                className="w-8 h-8 rounded-full border border-gold/20 object-cover flex-shrink-0"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-gold/15 border border-gold/25 flex items-center justify-center text-gold flex-shrink-0">
                <User2 size={16} />
              </div>
            )}
            {!collapsed && (
              <div className="flex flex-col text-left overflow-hidden">
                <span className="text-sm font-semibold text-white truncate">
                  {user?.displayName || ' Tommy Shelby'}
                </span>
                <span className="text-[10px] text-dark-muted truncate">
                  {user?.email}
                </span>
              </div>
            )}
          </div>
          {!collapsed && (
            <button 
              onClick={logoutUser}
              className="p-1.5 rounded-md hover:bg-red-500/10 text-dark-muted hover:text-red-400 transition-all cursor-pointer"
              title="Logout"
            >
              <LogOut size={16} />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}

