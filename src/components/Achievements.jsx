import React from 'react';
import { Trophy, Award, Flame, Zap, Target, BookOpen } from 'lucide-react';
import { useData } from '../context/DataContext';

export default function Achievements() {
  const { goals, tasks, learning, productivityLogs } = useData();

  const completedGoals = goals.filter(g => g.progress === 100).length;
  const completedTasks = tasks.filter(t => t.completed).length;
  const totalHours = learning.reduce((acc, curr) => acc + curr.studyHours, 0);

  const awards = [
    {
      id: 'focus_maestro',
      title: 'Focus Maestro',
      desc: 'Log 120+ focus minutes in a single Pomodoro run.',
      icon: Zap,
      unlocked: productivityLogs.some(log => log.durationMinutes >= 120),
      criteria: '120+ Focus Minutes logged'
    },
    {
      id: 'objective_met',
      title: 'Objective Met',
      desc: 'Complete at least 1 core objective in goals tracker.',
      icon: Target,
      unlocked: completedGoals >= 1,
      criteria: '1+ Goal Progress at 100%'
    },
    {
      id: 'task_operative',
      title: 'Task Operative',
      desc: 'Complete 3 daily scheduler agenda items.',
      icon: Award,
      unlocked: completedTasks >= 3,
      criteria: '3+ Completed Tasks in Planner'
    },
    {
      id: 'scholar_index',
      title: 'Scholar Index',
      desc: 'Log 20+ cumulative study hours across active courses.',
      icon: BookOpen,
      unlocked: totalHours >= 20,
      criteria: '20+ Study Hours logged'
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1.5">
        <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Trophy size={24} className="text-gold" /> Success Trophy Cabinet
        </h2>
        <p className="text-sm text-dark-muted">
          Review credentials unlocked, completed focus awards, and active badges index.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {awards.map((aw) => {
          const Icon = aw.icon;
          return (
            <div 
              key={aw.id}
              className={`glass-card p-5 border flex gap-4 items-center transition-all duration-300 ${
                aw.unlocked 
                  ? 'border-gold bg-gradient-to-r from-gold/5 to-dark-surface/40' 
                  : 'border-gold/5 bg-dark-surface/10 opacity-60'
              }`}
            >
              <div className={`p-4 rounded-full border flex-shrink-0 ${
                aw.unlocked
                  ? 'bg-gold/10 text-gold border-gold/20 shadow-gold-glow animate-float'
                  : 'bg-dark-surface border-gold/5 text-dark-muted'
              }`}>
                <Icon size={24} />
              </div>
              <div className="space-y-1 overflow-hidden">
                <div className="flex justify-between items-center gap-2">
                  <h3 className="font-extrabold text-sm text-white">{aw.title}</h3>
                  <span className={`text-[8px] font-mono font-bold px-1.5 py-0.5 rounded uppercase ${
                    aw.unlocked ? 'bg-gold text-black' : 'bg-dark-surface text-dark-muted border border-gold/5'
                  }`}>
                    {aw.unlocked ? 'UNLOCKED' : 'LOCKED'}
                  </span>
                </div>
                <p className="text-[11px] text-dark-muted leading-relaxed">{aw.desc}</p>
                <div className="text-[9px] text-gold font-mono uppercase font-semibold">
                  CRITERIA: {aw.criteria}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

