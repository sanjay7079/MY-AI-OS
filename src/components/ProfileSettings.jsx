import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { Settings, Save, Sparkles, Shield, User } from 'lucide-react';

export default function ProfileSettings() {
  const { settings, updateSettings } = useData();

  // Local form states
  const [fullName, setFullName] = useState(settings?.fullName || '');
  const [email, setEmail] = useState(settings?.email || '');
  const [interestArea, setInterestArea] = useState(settings?.careerPreferences?.interestArea || '');
  const [preferredRole, setPreferredRole] = useState(settings?.careerPreferences?.preferredRole || '');
  const [targetIndustry, setTargetIndustry] = useState(settings?.careerPreferences?.targetIndustry || '');
  const [weeklyHoursGoal, setWeeklyHoursGoal] = useState(settings?.learningPreferences?.weeklyHoursGoal || 10);
  const [focusMethod, setFocusMethod] = useState(settings?.learningPreferences?.focusMethod || 'Pomodoro');
  const [dailyReminders, setDailyReminders] = useState(settings?.notifications?.dailyReminders ?? true);
  const [weeklyReports, setWeeklyReports] = useState(settings?.notifications?.weeklyReports ?? true);

  const [saved, setSaved] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    updateSettings({
      fullName,
      email,
      careerPreferences: { interestArea, preferredRole, targetIndustry },
      learningPreferences: { weeklyHoursGoal: parseInt(weeklyHoursGoal), focusMethod },
      notifications: { dailyReminders, weeklyReports }
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1.5">
        <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Settings size={24} className="text-gold" /> System Parameters
        </h2>
        <p className="text-sm text-dark-muted">
          Update your profile specifications, target careers, and notifications settings.
        </p>
      </div>

      <div className="glass-card p-6 border-gold/10">
        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Section 1: Agent Details */}
          <div className="space-y-4">
            <h3 className="text-xs uppercase font-extrabold text-gold tracking-widest font-mono flex items-center gap-1.5 border-b border-gold/5 pb-2">
              <User size={14} /> Agent Specifications
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-dark-muted">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="input-field text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-dark-muted">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field text-xs"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Career Targets */}
          <div className="space-y-4">
            <h3 className="text-xs uppercase font-extrabold text-gold tracking-widest font-mono flex items-center gap-1.5 border-b border-gold/5 pb-2">
              <Sparkles size={14} /> Career Directives
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-dark-muted">Interest Area</label>
                <input
                  type="text"
                  placeholder="e.g. Software Architecture"
                  value={interestArea}
                  onChange={(e) => setInterestArea(e.target.value)}
                  className="input-field text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-dark-muted">Target Role</label>
                <input
                  type="text"
                  placeholder="e.g. Full-Stack Developer"
                  value={preferredRole}
                  onChange={(e) => setPreferredRole(e.target.value)}
                  className="input-field text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-dark-muted">Target Industry</label>
                <input
                  type="text"
                  placeholder="e.g. Generative AI Tools"
                  value={targetIndustry}
                  onChange={(e) => setTargetIndustry(e.target.value)}
                  className="input-field text-xs"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Learning Metrics */}
          <div className="space-y-4">
            <h3 className="text-xs uppercase font-extrabold text-gold tracking-widest font-mono flex items-center gap-1.5 border-b border-gold/5 pb-2">
              <Shield size={14} /> Learning Parameters
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-dark-muted">Weekly Study Goal (Hours)</label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={weeklyHoursGoal}
                  onChange={(e) => setWeeklyHoursGoal(e.target.value)}
                  className="input-field text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-dark-muted">Preferred Focus Block Model</label>
                <select
                  value={focusMethod}
                  onChange={(e) => setFocusMethod(e.target.value)}
                  className="input-field text-xs bg-black"
                >
                  <option value="Pomodoro">Pomodoro (25-5 model)</option>
                  <option value="50-10 block">50-10 block interval</option>
                  <option value="Time Blocking">Time Blocking blocks</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 4: Notifications flags */}
          <div className="space-y-3">
            <h3 className="text-xs uppercase font-extrabold text-gold tracking-widest font-mono border-b border-gold/5 pb-2">
              System Alerts Setup
            </h3>
            <div className="space-y-2">
              <div className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  id="daily-reminders"
                  checked={dailyReminders}
                  onChange={(e) => setDailyReminders(e.target.checked)}
                  className="accent-gold h-4 w-4 bg-black border-gold/20 rounded cursor-pointer"
                />
                <label htmlFor="daily-reminders" className="text-xs text-slate-300 cursor-pointer select-none">
                  Enable Daily Planner Reminders
                </label>
              </div>
              <div className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  id="weekly-reports"
                  checked={weeklyReports}
                  onChange={(e) => setWeeklyReports(e.target.checked)}
                  className="accent-gold h-4 w-4 bg-black border-gold/20 rounded cursor-pointer"
                />
                <label htmlFor="weekly-reports" className="text-xs text-slate-300 cursor-pointer select-none">
                  Compile and Notify Weekly Growth Reports
                </label>
              </div>
            </div>
          </div>

          {/* Form Submit */}
          <div className="flex justify-end gap-3 border-t border-gold/5 pt-5">
            {saved && (
              <span className="text-xs text-green-400 font-bold flex items-center gap-1 font-mono">
                ✓ System parameters synced.
              </span>
            )}
            <button
              type="submit"
              className="btn-gold px-6 py-2.5 text-xs uppercase font-bold flex items-center gap-1.5"
            >
              <Save size={14} /> Commit Changes
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}

