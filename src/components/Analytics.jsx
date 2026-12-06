import React from 'react';
import { BarChart2, TrendingUp, BookOpen, Clock, Target } from 'lucide-react';
import { useData } from '../context/DataContext';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler } from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler);

export default function Analytics() {
  const { productivityLogs, learning, goals, tasks } = useData();

  // Tasks statistics
  const completedTasks = tasks.filter(t => t.completed).length;
  const pendingTasks = tasks.filter(t => !t.completed).length;
  const totalTasks = tasks.length;

  // Goals statistics
  const completedGoals = goals.filter(g => g.progress === 100).length;
  
  // Total study hours
  const totalHours = learning.reduce((acc, curr) => acc + curr.studyHours, 0);

  // Chart 1: Focus Score Trend (Line)
  const lineChartData = {
    labels: productivityLogs.map(log => log.date.substring(5)),
    datasets: [
      {
        fill: true,
        label: 'Focus score',
        data: productivityLogs.map(log => log.score),
        borderColor: '#D4AF37',
        backgroundColor: 'rgba(212, 175, 55, 0.05)',
        borderWidth: 2,
        tension: 0.35,
        pointBackgroundColor: '#D4AF37',
      }
    ]
  };

  const lineChartOptions = {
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
      y: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#888' }, min: 50, max: 100 }
    }
  };

  // Chart 2: Course Study Hours (Bar)
  const barChartData = {
    labels: learning.map(c => c.courseName.substring(0, 15) + '...'),
    datasets: [
      {
        label: 'Study Hours',
        data: learning.map(c => c.studyHours),
        backgroundColor: '#D4AF37',
        borderRadius: 4,
      }
    ]
  };

  const barChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#121212',
        bodyColor: '#D4AF37',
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
          <BarChart2 size={24} className="text-gold" /> System Analytics
        </h2>
        <p className="text-sm text-dark-muted">
          Review productivity analytics, task distribution, and aggregated learning stats.
        </p>
      </div>

      {/* Numerical Metrics row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass-card p-4 border-gold/5 text-center">
          <span className="text-[10px] text-dark-muted uppercase font-bold tracking-wider">Focus score</span>
          <div className="text-2xl font-extrabold text-white mt-1">
            {productivityLogs.length > 0 ? productivityLogs[productivityLogs.length - 1].score : 85}%
          </div>
        </div>
        <div className="glass-card p-4 border-gold/5 text-center">
          <span className="text-[10px] text-dark-muted uppercase font-bold tracking-wider">Study hours</span>
          <div className="text-2xl font-extrabold text-white mt-1">{totalHours} Hours</div>
        </div>
        <div className="glass-card p-4 border-gold/5 text-center">
          <span className="text-[10px] text-dark-muted uppercase font-bold tracking-wider">Tasks Done</span>
          <div className="text-2xl font-extrabold text-white mt-1">
            {completedTasks}/{totalTasks}
          </div>
        </div>
        <div className="glass-card p-4 border-gold/5 text-center">
          <span className="text-[10px] text-dark-muted uppercase font-bold tracking-wider">Goals Unlocked</span>
          <div className="text-2xl font-extrabold text-white mt-1">
            {completedGoals}/{goals.length}
          </div>
        </div>
      </div>

      {/* Main Charts grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Line chart widget */}
        <div className="glass-card p-5 border-gold/10">
          <h3 className="font-bold text-white flex items-center gap-2 text-xs tracking-wider uppercase mb-4">
            <TrendingUp size={16} className="text-gold" /> Focus Efficiency Index
          </h3>
          <div className="h-64 relative">
            {productivityLogs.length > 0 ? (
              <Line data={lineChartData} options={lineChartOptions} />
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-dark-muted italic">
                Insufficient data logs to display line charts.
              </div>
            )}
          </div>
        </div>

        {/* Bar chart widget */}
        <div className="glass-card p-5 border-gold/10">
          <h3 className="font-bold text-white flex items-center gap-2 text-xs tracking-wider uppercase mb-4">
            <BookOpen size={16} className="text-gold" /> Course study distributions
          </h3>
          <div className="h-64 relative">
            {learning.length > 0 ? (
              <Bar data={barChartData} options={barChartOptions} />
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-dark-muted italic">
                Enroll courses and log study hours to populate details.
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

