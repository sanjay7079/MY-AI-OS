import React, { useState, useEffect, useRef } from 'react';
import { useData } from '../context/DataContext';
import { Zap, Play, Pause, RotateCcw, Clock, BarChart2 } from 'lucide-react';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function Productivity() {
  const { productivityLogs, logFocusSession } = useData();
  
  // Timer States
  const [sessionTime, setSessionTime] = useState(25 * 60); // default 25 mins
  const [isActive, setIsActive] = useState(false);
  const [timerType, setTimerType] = useState('Focus'); // Focus, Short Break, Long Break
  const [completedSessionsThisRun, setCompletedSessionsThisRun] = useState(0);
  const timerRef = useRef(null);

  // Stats
  const totalFocusMinutes = productivityLogs.reduce((acc, curr) => acc + curr.durationMinutes, 0);
  const totalTasksCompleted = productivityLogs.reduce((acc, curr) => acc + curr.completedTasks, 0);

  // Timer Tick Handler
  useEffect(() => {
    if (isActive) {
      timerRef.current = setInterval(() => {
        setSessionTime((prev) => {
          if (prev <= 1) {
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [isActive, timerType]);

  const handleTimerComplete = () => {
    setIsActive(false);
    clearInterval(timerRef.current);
    
    // Play alert sound or trigger state
    try {
      const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-84.wav');
      audio.volume = 0.5;
      audio.play();
    } catch (e) {}

    if (timerType === 'Focus') {
      const minutesLogged = Math.round(sessionTime === 0 ? 25 : (25 * 60 - sessionTime) / 60);
      logFocusSession(25, 1); // Log 25 minutes and 1 mock task completed
      setCompletedSessionsThisRun(prev => prev + 1);
      alert('🔒 SHELBY FOCUS BLOCK COMPLETED! Operations logged to productivity database.');
    } else {
      alert('☕ Break block finished. Resume focus block operations.');
    }
    resetTimer(timerType);
  };

  const selectTimerType = (type, minutes) => {
    setIsActive(false);
    setTimerType(type);
    setSessionTime(minutes * 60);
  };

  const resetTimer = (type = timerType) => {
    setIsActive(false);
    if (type === 'Focus') setSessionTime(25 * 60);
    else if (type === 'Short Break') setSessionTime(5 * 60);
    else setSessionTime(15 * 60);
  };

  const toggleTimer = () => {
    setIsActive(!isActive);
  };

  // Format Time MM:SS
  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remainingSecs.toString().padStart(2, '0')}`;
  };

  // Chart Setup
  const chartData = {
    labels: productivityLogs.map(log => log.date.substring(5)),
    datasets: [
      {
        label: 'Duration Focus (Mins)',
        data: productivityLogs.map(log => log.durationMinutes),
        backgroundColor: '#D4AF37',
        hoverBackgroundColor: '#FFD700',
        borderRadius: 6,
        borderWidth: 0,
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
        bodyColor: '#D4AF37',
        borderColor: 'rgba(212, 175, 55, 0.2)',
        borderWidth: 1,
      }
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: '#888' } },
      y: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#888' } }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1.5">
        <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Zap size={24} className="text-gold" /> Focus Control Room
        </h2>
        <p className="text-sm text-dark-muted">
          Activate Pomodoro focus blocks, schedule breaks, and review long-term duration stats.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Pomodoro Timer Card */}
        <div className="glass-card p-6 border-gold/15 flex flex-col items-center justify-between text-center min-h-[380px]">
          {/* Header tabs */}
          <div className="flex bg-dark-bg p-1 rounded-lg border border-gold/10 w-full mb-6">
            {[
              { type: 'Focus', minutes: 25 },
              { type: 'Short Break', minutes: 5 },
              { type: 'Long Break', minutes: 15 }
            ].map((btn) => (
              <button
                key={btn.type}
                onClick={() => selectTimerType(btn.type, btn.minutes)}
                className={`flex-1 py-1.5 text-[10px] uppercase font-bold tracking-wider rounded-md cursor-pointer transition-all ${
                  timerType === btn.type
                    ? 'bg-gold text-black shadow-gold-glow'
                    : 'text-dark-muted hover:text-white'
                }`}
              >
                {btn.type.replace(' Break', '')}
              </button>
            ))}
          </div>

          {/* Time Counter */}
          <div className="space-y-2">
            <span className="text-[10px] uppercase font-bold text-gold tracking-widest block font-mono">
              {timerType === 'Focus' ? '🎯 Operational Focus Active' : '☕ Relaxing Mind'}
            </span>
            <div className="text-7xl font-extrabold text-white font-mono tracking-tighter text-glow">
              {formatTime(sessionTime)}
            </div>
          </div>

          {/* Control Buttons */}
          <div className="flex gap-4 items-center mt-6 w-full justify-center">
            <button
              onClick={resetTimer}
              className="p-3 bg-dark-surface hover:bg-gold/10 text-dark-muted hover:text-gold border border-gold/15 rounded-full cursor-pointer transition-all"
              title="Reset Timer"
            >
              <RotateCcw size={18} />
            </button>
            <button
              onClick={toggleTimer}
              className={`p-5 rounded-full shadow-gold-glow cursor-pointer transition-all active:scale-95 flex items-center justify-center ${
                isActive 
                  ? 'bg-amber-950/60 border border-gold text-gold hover:bg-gold/10'
                  : 'bg-gold text-black hover:bg-gold-glow'
              }`}
              title={isActive ? 'Pause Block' : 'Start Focus Block'}
            >
              {isActive ? <Pause size={24} /> : <Play size={24} className="ml-1" />}
            </button>
            <div className="w-11"></div> {/* Balance spacer */}
          </div>

          <div className="border-t border-gold/5 pt-4 mt-6 w-full text-[10px] text-dark-muted font-mono flex justify-between">
            <span>RUNNING SESSIONS: {completedSessionsThisRun}</span>
            <span>OS TIME-BOX</span>
          </div>
        </div>

        {/* Productivity Analytics charts */}
        <div className="lg:col-span-2 glass-card p-6 border-gold/10 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-white flex items-center gap-2 text-xs tracking-wider uppercase">
                <BarChart2 size={16} className="text-gold" /> Daily Focus Volume
              </h3>
              <span className="text-[10px] text-dark-muted font-semibold uppercase">Total logged: {totalFocusMinutes} Mins</span>
            </div>
            <div className="h-60 relative">
              {productivityLogs.length > 0 ? (
                <Bar data={chartData} options={chartOptions} />
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-dark-muted italic">
                  Insufficient data logs to display chart graph.
                </div>
              )}
            </div>
          </div>
        </div>

      </div>

      {/* Aggregated widgets grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card p-5 border-gold/5 flex gap-4 items-center">
          <div className="p-3 bg-gold/10 rounded-full border border-gold/10 text-gold">
            <Clock size={22} />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-dark-muted tracking-wider block">Duration Logged</span>
            <span className="text-2xl font-extrabold text-white mt-0.5 block">{totalFocusMinutes} Minutes</span>
          </div>
        </div>

        <div className="glass-card p-5 border-gold/5 flex gap-4 items-center">
          <div className="p-3 bg-gold/10 rounded-full border border-gold/10 text-gold">
            <Zap size={22} />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-dark-muted tracking-wider block">Score Index</span>
            <span className="text-2xl font-extrabold text-white mt-0.5 block">
              {productivityLogs.length > 0 ? productivityLogs[productivityLogs.length - 1].score : 85}%
            </span>
          </div>
        </div>

        <div className="glass-card p-5 border-gold/5 flex gap-4 items-center">
          <div className="p-3 bg-gold/10 rounded-full border border-gold/10 text-gold">
            <BarChart2 size={22} />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-dark-muted tracking-wider block">Tasks Logged</span>
            <span className="text-2xl font-extrabold text-white mt-0.5 block">{totalTasksCompleted} Completed</span>
          </div>
        </div>
      </div>
    </div>
  );
}

