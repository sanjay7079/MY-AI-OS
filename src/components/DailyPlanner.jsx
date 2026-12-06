import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { Calendar as CalendarIcon, Plus, Trash2, Clock, Bell, ChevronLeft, ChevronRight } from 'lucide-react';

export default function DailyPlanner() {
  const { tasks, addTask, updateTask, deleteTask } = useData();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [time, setTime] = useState('');
  const [reminder, setReminder] = useState(false);

  // Month navigation state
  const [currentMonth, setCurrentMonth] = useState(new Date());

  // Handle task submission
  const handleAddTask = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    addTask({
      title,
      dueDate: selectedDate,
      priority,
      time,
      reminder
    });

    setTitle('');
    setTime('');
    setReminder(false);
  };

  // Calendar Helper Logic
  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    
    const days = [];
    // Pad previous month days
    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }
    // Fill current month days
    for (let i = 1; i <= totalDays; i++) {
      days.push(new Date(year, month, i));
    }
    return days;
  };

  const changeMonth = (offset) => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + offset, 1));
  };

  const daysGrid = getDaysInMonth(currentMonth);
  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  // Filter tasks for the selected date
  const filteredTasks = tasks.filter(t => t.dueDate === selectedDate);

  // Helper to count tasks on a date
  const countTasksOnDate = (date) => {
    if (!date) return 0;
    const dateStr = date.toISOString().split('T')[0];
    return tasks.filter(t => t.dueDate === dateStr).length;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1.5">
        <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <CalendarIcon size={24} className="text-gold" /> Daily Scheduler
        </h2>
        <p className="text-sm text-dark-muted">
          Design your calendar agenda, configure priorities, and audit task completions.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: List and Add Tasks */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Add Task Form */}
          <div className="glass-card p-5 border-gold/10">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              Schedule Task for: {selectedDate}
            </h3>
            <form onSubmit={handleAddTask} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
              <div className="md:col-span-2 space-y-1.5">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-dark-muted">Task Description</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Integrate responsive design sheets"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="input-field text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-dark-muted">Priority</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="input-field text-xs bg-black"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-dark-muted">Start Time</label>
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="input-field text-xs"
                />
              </div>

              <div className="flex items-center gap-2 mb-2">
                <input
                  type="checkbox"
                  id="reminder"
                  checked={reminder}
                  onChange={(e) => setReminder(e.target.checked)}
                  className="accent-gold h-4 w-4 bg-black border-gold/20 rounded cursor-pointer"
                />
                <label htmlFor="reminder" className="text-xs text-slate-300 select-none cursor-pointer flex items-center gap-1">
                  <Bell size={12} className="text-gold" /> Enable Notification
                </label>
              </div>

              <button
                type="submit"
                className="btn-gold py-2 text-xs uppercase font-bold w-full"
              >
                Add to Agenda
              </button>
            </form>
          </div>

          {/* Agenda Checklist list */}
          <div className="glass-card p-5 border-gold/10 min-h-[250px] flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-center mb-4 pb-2 border-b border-gold/5">
                <h3 className="font-bold text-white text-xs tracking-wider uppercase">
                  Agenda list ({filteredTasks.length})
                </h3>
                <span className="text-[10px] font-mono text-dark-muted">DATE: {selectedDate}</span>
              </div>
              <div className="space-y-3">
                {filteredTasks.length === 0 ? (
                  <p className="text-xs text-dark-muted italic py-10 text-center">No operations mapped to this date.</p>
                ) : (
                  filteredTasks.map((task) => (
                    <div 
                      key={task._id}
                      className="flex items-center gap-3 p-3 rounded-lg bg-dark-surface/30 border border-gold/5 hover:border-gold/15 transition-all duration-200"
                    >
                      <input
                        type="checkbox"
                        checked={task.completed}
                        onChange={() => updateTask(task._id, { completed: !task.completed })}
                        className="accent-gold h-4 w-4 bg-black border-gold/20 rounded cursor-pointer"
                      />
                      <div className="flex flex-col text-left overflow-hidden">
                        <span className={`text-xs font-semibold ${task.completed ? 'line-through text-dark-muted' : 'text-white'}`}>
                          {task.title}
                        </span>
                        {task.time && (
                          <span className="text-[10px] text-gold font-mono mt-0.5 flex items-center gap-1">
                            <Clock size={10} /> {task.time}
                          </span>
                        )}
                      </div>
                      
                      {/* Priority Tag and delete */}
                      <div className="flex items-center gap-3 ml-auto">
                        <span className={`text-[9px] px-1.5 py-0.5 rounded font-extrabold border ${
                          task.priority === 'High' 
                            ? 'bg-red-950/40 text-red-400 border-red-900/30' 
                            : task.priority === 'Medium'
                            ? 'bg-amber-950/40 text-amber-400 border-amber-900/30'
                            : 'bg-slate-950 text-slate-400 border-slate-800'
                        }`}>
                          {task.priority.toUpperCase()}
                        </span>
                        <button
                          onClick={() => deleteTask(task._id)}
                          className="p-1 text-dark-muted hover:text-red-400 transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

        </div>

        {/* Right Column: Month Calendar */}
        <div className="glass-card p-5 border-gold/10">
          
          {/* Calendar Header */}
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-extrabold text-sm text-white font-mono uppercase tracking-wider">
              {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
            </h3>
            <div className="flex gap-1.5">
              <button 
                onClick={() => changeMonth(-1)}
                className="p-1.5 rounded-lg hover:bg-gold/10 text-gold cursor-pointer"
              >
                <ChevronLeft size={16} />
              </button>
              <button 
                onClick={() => changeMonth(1)}
                className="p-1.5 rounded-lg hover:bg-gold/10 text-gold cursor-pointer"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          {/* Days Labels */}
          <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-dark-muted uppercase mb-2">
            <div>Su</div><div>Mo</div><div>Tu</div><div>We</div><div>Th</div><div>Fr</div><div>Sa</div>
          </div>

          {/* Monthly Days Grid */}
          <div className="grid grid-cols-7 gap-1">
            {daysGrid.map((day, idx) => {
              if (!day) return <div key={`pad-${idx}`} className="h-10"></div>;
              const dateStr = day.toISOString().split('T')[0];
              const isSelected = selectedDate === dateStr;
              const isToday = new Date().toISOString().split('T')[0] === dateStr;
              const taskCount = countTasksOnDate(day);

              return (
                <button
                  key={idx}
                  onClick={() => setSelectedDate(dateStr)}
                  className={`h-10 rounded-lg flex flex-col items-center justify-between py-1 border transition-all duration-200 cursor-pointer ${
                    isSelected 
                      ? 'bg-gold border-gold text-black font-extrabold shadow-gold-glow'
                      : isToday
                      ? 'bg-gold/10 border-gold/40 text-gold font-bold'
                      : 'bg-dark-surface/20 border-gold/5 text-slate-300 hover:border-gold/30'
                  }`}
                >
                  <span className="text-xs leading-none">{day.getDate()}</span>
                  
                  {/* Task indicator dots */}
                  {taskCount > 0 && (
                    <div className="flex gap-0.5 justify-center mt-0.5">
                      {Array.from({ length: Math.min(taskCount, 3) }).map((_, dIdx) => (
                        <div 
                          key={dIdx} 
                          className={`w-1 h-1 rounded-full ${isSelected ? 'bg-black' : 'bg-gold'}`}
                        ></div>
                      ))}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-6 border-t border-gold/5 pt-4 text-center">
            <span className="text-[10px] text-dark-muted font-semibold uppercase tracking-wider">
              Click calendar days to filter lists
            </span>
          </div>

        </div>

      </div>
    </div>
  );
}

