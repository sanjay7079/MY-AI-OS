import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { 
  Zap, Target, Clock, BookOpen, 
  CheckSquare, Award, Sparkles, Flame, ChevronRight
} from 'lucide-react';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler } from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

export default function Dashboard({ setActiveTab }) {
  const { user } = useAuth();
  const { tasks, goals, learning, skills, productivityLogs, updateTask } = useData();
  const [greeting, setGreeting] = useState('Welcome back');
  const [currentTime, setCurrentTime] = useState('');

  // Greetings logic
  useEffect(() => {
    const hours = new Date().getHours();
    if (hours < 12) setGreeting('Good Morning');
    else if (hours < 18) setGreeting('Good Afternoon');
    else setGreeting('Good Evening');

    const tick = () => {
      const date = new Date();
      setCurrentTime(date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    };
    tick();
    const timer = setInterval(tick, 1000 * 60);
    return () => clearInterval(timer);
  }, []);

  // Today's Date
  const todayStr = new Date().toISOString().split('T')[0];
  const todayTasks = tasks.filter(t => t.dueDate === todayStr);

  // Compute stats
  const activeGoalsCount = goals.filter(g => g.progress < 100).length;
  const activeSkillsCount = skills.length;
  const completedTodayCount = todayTasks.filter(t => t.completed).length;

  const currentProductivityScore = productivityLogs.length > 0 
    ? productivityLogs[productivityLogs.length - 1].score 
    : 85;

  const weeklyStreak = learning.length > 0 ? Math.max(...learning.map(l => l.streak), 0) : 4;

  // Chart data
  const chartData = {
    labels: productivityLogs.map(log => log.date.substring(5)), // MM-DD
    datasets: [
      {
        fill: true,
        label: 'Focus Score',
        data: productivityLogs.map(log => log.score),
        borderColor: '#D4AF37',
        backgroundColor: 'rgba(212, 175, 55, 0.08)',
        borderWidth: 2,
        tension: 0.4,
        pointBackgroundColor: '#D4AF37',
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#121212',
        titleColor: '#fff',
        bodyColor: '#D4AF37',
        borderColor: 'rgba(212, 175, 55, 0.2)',
        borderWidth: 1,
      }
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: '#888' } },
      y: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#888', stepSize: 20 }, min: 40, max: 100 }
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Welcome Banner */}
        <div className="lg:col-span-2 relative overflow-hidden rounded-xl bg-gradient-to-r from-dark-card to-dark-surface border border-gold/10 p-6 flex flex-col justify-between min-h-[180px]">
          <div className="absolute top-0 right-0 w-48 h-48 bg-gold/10 rounded-full blur-[40px] pointer-events-none"></div>
          <div>
            <span className="text-xs font-semibold text-gold tracking-widest uppercase">
              System Console Active
            </span>
            <h2 className="text-3xl font-extrabold text-white mt-1 text-glow">
              {greeting}, {user?.displayName || 'Tommy'}
            </h2>
            <p className="text-sm text-dark-muted mt-2 max-w-lg">
              The dashboard is configured. You have completed {completedTodayCount} of your planner tasks today. Maintain execution.
            </p>
          </div>
          <div className="flex items-center justify-between mt-4 border-t border-gold/5 pt-4">
            <span className="text-xs text-dark-muted font-mono">{currentTime} // SHELBY SECURE OS</span>
            <span className="text-xs italic text-gold font-medium">"Plan the next move before the world sees it."</span>
          </div>
        </div>

        {/* Productivity Score */}
        <div className="glass-card p-6 flex flex-col justify-between border-gold/15">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-xs font-semibold text-dark-muted uppercase tracking-wider">Productivity Index</span>
              <div className="text-5xl font-extrabold text-white mt-2 font-sans tracking-tight">
                {currentProductivityScore}%
              </div>
            </div>
            <div className="p-3 bg-gold/10 rounded-lg text-gold border border-gold/15">
              <Zap className="w-6 h-6 animate-pulse" />
            </div>
          </div>
          <div className="mt-4">
            <div className="w-full bg-dark-bg h-2 rounded-full overflow-hidden">
              <div 
                className="bg-gradient-to-r from-gold/50 to-gold h-full rounded-full transition-all duration-1000" 
                style={{ width: `${currentProductivityScore}%` }}
              ></div>
            </div>
            <div className="flex justify-between items-center mt-2.5">
              <span className="text-xs text-dark-muted">Streak Level: {weeklyStreak} Days</span>
              <span className="text-xs text-gold font-bold">Optimal Speed</span>
            </div>
          </div>
        </div>

      </div>

      {/* Main Grid Widgets */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* Today's Tasks */}
        <div className="glass-card p-5 border-gold/10 flex flex-col justify-between min-h-[350px]">
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-white flex items-center gap-2 text-sm tracking-wide uppercase">
                <CheckSquare size={16} className="text-gold" /> Today's Focus
              </h3>
              <button 
                onClick={() => setActiveTab(5)} 
                className="text-xs text-gold hover:underline flex items-center gap-0.5 cursor-pointer"
              >
                Go to Planner <ChevronRight size={12} />
              </button>
            </div>
            <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
              {todayTasks.length === 0 ? (
                <p className="text-xs text-dark-muted italic py-6 text-center">No tasks scheduled for today.</p>
              ) : (
                todayTasks.map(task => (
                  <div 
                    key={task._id}
                    onClick={() => updateTask(task._id, { completed: !task.completed })}
                    className="flex items-center gap-3 p-2.5 rounded-lg bg-dark-surface/50 border border-gold/5 hover:border-gold/20 cursor-pointer transition-all duration-200"
                  >
                    <input 
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => {}} // handled by div click
                      className="accent-gold h-4 w-4 bg-black border-gold/20 rounded cursor-pointer"
                    />
                    <span className={`text-xs truncate ${task.completed ? 'line-through text-dark-muted' : 'text-white'}`}>
                      {task.title}
                    </span>
                    {task.priority === 'High' && (
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-red-950 text-red-400 font-bold border border-red-900/40 ml-auto">
                        HI
                      </span>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
          <div className="border-t border-gold/5 pt-3 text-center">
            <span className="text-[10px] text-dark-muted font-semibold tracking-wider uppercase">
              {completedTodayCount}/{todayTasks.length} Operations Completed
            </span>
          </div>
        </div>

        {/* Goals Progress */}
        <div className="glass-card p-5 border-gold/10 flex flex-col justify-between min-h-[350px]">
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-white flex items-center gap-2 text-sm tracking-wide uppercase">
                <Target size={16} className="text-gold" /> Success Objectives
              </h3>
              <button 
                onClick={() => setActiveTab(4)} 
                className="text-xs text-gold hover:underline flex items-center gap-0.5 cursor-pointer"
              >
                Manage <ChevronRight size={12} />
              </button>
            </div>
            <div className="space-y-4 max-h-[220px] overflow-y-auto pr-1">
              {goals.length === 0 ? (
                <p className="text-xs text-dark-muted italic py-6 text-center">No goals initialized.</p>
              ) : (
                goals.slice(0, 3).map(goal => (
                  <div key={goal._id} className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-white truncate max-w-[170px]">{goal.title}</span>
                      <span className="text-gold font-mono">{goal.progress}%</span>
                    </div>
                    <div className="w-full bg-dark-bg h-1.5 rounded-full overflow-hidden">
                      <div 
                        className="bg-gold h-full rounded-full" 
                        style={{ width: `${goal.progress}%` }}
                      ></div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
          <div className="border-t border-gold/5 pt-3 text-center">
            <span className="text-[10px] text-dark-muted font-semibold tracking-wider uppercase">
              {activeGoalsCount} ACTIVE OBJECTIVES IN PROGRESS
            </span>
          </div>
        </div>

        {/* AI Insights Card */}
        <div className="glass-card p-5 border-gold/10 flex flex-col justify-between min-h-[350px] bg-gradient-to-b from-dark-card to-dark-bg">
          <div>
            <h3 className="font-bold text-white flex items-center gap-2 text-sm tracking-wide uppercase mb-3">
              <Sparkles size={16} className="text-gold" /> AI OS Insights
            </h3>
            <div className="p-3.5 rounded-lg bg-gold/5 border border-gold/10 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1.5 h-full bg-gold"></div>
              <p className="text-xs leading-relaxed text-slate-200">
                "Based on recent study sessions, you maintain highly effective focus blocks on Tuesdays and Thursdays. Consider schedule-blocking your major systems integration projects during these days. Your skill acquisition rate is up by 12%."
              </p>
            </div>
            
            {/* Quick stats grid */}
            <div className="grid grid-cols-2 gap-3 mt-4">
              <div className="bg-dark-surface/40 p-2.5 rounded-lg border border-gold/5 text-center">
                <span className="text-[10px] text-dark-muted uppercase font-bold">Skills Catalog</span>
                <div className="text-lg font-bold text-white mt-0.5">{activeSkillsCount} Active</div>
              </div>
              <div className="bg-dark-surface/40 p-2.5 rounded-lg border border-gold/5 text-center">
                <span className="text-[10px] text-dark-muted uppercase font-bold">Daily Streak</span>
                <div className="text-lg font-bold text-white mt-0.5 flex items-center justify-center gap-1">
                  <Flame size={16} className="text-orange-500 fill-orange-500" /> {weeklyStreak}
                </div>
              </div>
            </div>
          </div>
          <button 
            onClick={() => setActiveTab(14)}
            className="w-full btn-outline py-1.5 text-xs flex justify-center items-center gap-1.5 mt-3 cursor-pointer"
          >
            Launch AI Assistant <ChevronRight size={12} />
          </button>
        </div>

      </div>

      {/* Analytics Chart Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Productivity Chart widget */}
        <div className="lg:col-span-2 glass-card p-5 border-gold/10">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-white flex items-center gap-2 text-sm tracking-wide uppercase">
              <Clock size={16} className="text-gold" /> Productivity Metrics
            </h3>
            <button 
              onClick={() => setActiveTab(6)}
              className="text-xs text-dark-muted hover:text-gold cursor-pointer"
            >
              Analyze Trends
            </button>
          </div>
          <div className="h-64 relative">
            {productivityLogs.length > 0 ? (
              <Line data={chartData} options={chartOptions} />
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-dark-muted italic">
                Insufficient data logs to display chart.
              </div>
            )}
          </div>
        </div>

        {/* Motivational Card / Principles */}
        <div className="glass-card p-5 border-gold/10 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-white flex items-center gap-2 text-sm tracking-wide uppercase mb-3">
              <Award size={16} className="text-gold" /> System Directive
            </h3>
            <div className="bg-dark-surface/30 border border-gold/10 p-4 rounded-xl text-center relative overflow-hidden">
              <div className="text-4xl text-gold/15 font-serif absolute -top-2 left-2">“</div>
              <p className="text-sm font-semibold text-white relative z-10 italic mt-2">
                "Plan the next move before the world sees it."
              </p>
              <span className="block text-xs text-gold mt-3 font-mono">— Shelby Principle I</span>
            </div>
            
            <div className="mt-4 space-y-2">
              <div className="flex items-start gap-2 text-xs">
                <span className="text-gold font-mono font-bold">1.</span>
                <span className="text-slate-300">Organize objectives in goals tracker.</span>
              </div>
              <div className="flex items-start gap-2 text-xs">
                <span className="text-gold font-mono font-bold">2.</span>
                <span className="text-slate-300">Set rigid time blocks in Daily Planner.</span>
              </div>
              <div className="flex items-start gap-2 text-xs">
                <span className="text-gold font-mono font-bold">3.</span>
                <span className="text-slate-300">Evaluate skills daily via Gemini analysis.</span>
              </div>
            </div>
          </div>
          <button 
            onClick={() => setActiveTab(10)}
            className="w-full btn-gold py-2 text-xs text-center font-bold tracking-wider mt-4 cursor-pointer"
          >
            Enter Motivation Room
          </button>
        </div>
      </div>
    </div>
  );
}

