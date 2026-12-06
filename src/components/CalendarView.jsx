import React, { useState } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { useData } from '../context/DataContext';
import { format, isSameDay, parseISO } from 'date-fns';
import { CheckCircle, Circle, Plus, X, Clock } from 'lucide-react';

export default function CalendarView() {
  const { tasks, goals, addTask, updateTask } = useData();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showAddTask, setShowAddTask] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', priority: 'Medium', time: '09:00' });

  // Get tasks for a given date
  const getTasksForDate = (date) =>
    tasks.filter(t => t.dueDate && isSameDay(parseISO(t.dueDate), date));

  // Get goals with upcoming deadlines
  const getGoalsForDate = (date) =>
    goals.filter(g => g.deadline && isSameDay(parseISO(g.deadline), date));

  const selectedTasks = getTasksForDate(selectedDate);
  const selectedGoals = getGoalsForDate(selectedDate);

  // Add colored dots to dates that have tasks/goals
  const tileContent = ({ date, view }) => {
    if (view !== 'month') return null;
    const dayTasks = getTasksForDate(date);
    const dayGoals = getGoalsForDate(date);
    return (
      <div className="flex justify-center gap-0.5 mt-0.5">
        {dayTasks.length > 0 && <span className="w-1.5 h-1.5 rounded-full bg-gold inline-block" />}
        {dayGoals.length > 0 && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />}
      </div>
    );
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    await addTask({
      ...newTask,
      dueDate: format(selectedDate, 'yyyy-MM-dd'),
      reminder: true,
    });
    setNewTask({ title: '', priority: 'Medium', time: '09:00' });
    setShowAddTask(false);
  };

  const priorityColor = { High: 'text-red-400', Medium: 'text-yellow-400', Low: 'text-green-400' };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Calendar</h1>
          <p className="text-dark-muted text-sm mt-1">Schedule, deadlines, and daily planning</p>
        </div>
        <button
          onClick={() => setShowAddTask(true)}
          className="btn-gold flex items-center gap-2 px-4 py-2 text-sm"
        >
          <Plus className="w-4 h-4" /> Add Task
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Calendar */}
        <div className="xl:col-span-2 glass-card p-4 border border-gold/15 calendar-container">
          <Calendar
            onChange={setSelectedDate}
            value={selectedDate}
            tileContent={tileContent}
            className="custom-calendar w-full"
          />
        </div>

        {/* Selected Day Panel */}
        <div className="glass-card p-5 border border-gold/15 space-y-4">
          <div className="border-b border-gold/10 pb-3">
            <p className="text-gold font-bold text-lg">{format(selectedDate, 'EEEE')}</p>
            <p className="text-white text-sm">{format(selectedDate, 'MMMM d, yyyy')}</p>
          </div>

          {/* Tasks for day */}
          <div>
            <p className="text-xs text-dark-muted uppercase tracking-wider font-semibold mb-2">
              Tasks ({selectedTasks.length})
            </p>
            {selectedTasks.length === 0 ? (
              <p className="text-dark-muted text-sm italic">No tasks scheduled.</p>
            ) : (
              <ul className="space-y-2">
                {selectedTasks.map(task => (
                  <li key={task._id} className="flex items-start gap-2">
                    <button
                      onClick={() => updateTask(task._id, { completed: !task.completed })}
                      className={`mt-0.5 flex-shrink-0 ${task.completed ? 'text-gold' : 'text-dark-muted'}`}
                    >
                      {task.completed ? <CheckCircle className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
                    </button>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-medium truncate ${task.completed ? 'line-through text-dark-muted' : 'text-white'}`}>
                        {task.title}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5">
                        {task.time && (
                          <span className="text-xs text-dark-muted flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {task.time}
                          </span>
                        )}
                        <span className={`text-xs font-semibold ${priorityColor[task.priority] || 'text-dark-muted'}`}>
                          {task.priority}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Goals for day */}
          {selectedGoals.length > 0 && (
            <div>
              <p className="text-xs text-dark-muted uppercase tracking-wider font-semibold mb-2">
                Goal Deadlines ({selectedGoals.length})
              </p>
              <ul className="space-y-2">
                {selectedGoals.map(goal => (
                  <li key={goal._id} className="flex items-center gap-2 bg-emerald-900/20 rounded-lg px-3 py-2">
                    <div className="w-2 h-2 rounded-full bg-emerald-400 flex-shrink-0" />
                    <p className="text-sm text-white truncate">{goal.title}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Add Task Modal */}
      {showAddTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="glass-card w-full max-w-md p-6 border border-gold/20">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-white">
                Add Task for {format(selectedDate, 'MMM d')}
              </h2>
              <button onClick={() => setShowAddTask(false)} className="text-dark-muted hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddTask} className="space-y-4">
              <div>
                <label className="block text-xs text-dark-muted uppercase tracking-wider mb-1">Title</label>
                <input
                  className="input-field"
                  required
                  value={newTask.title}
                  onChange={e => setNewTask(p => ({ ...p, title: e.target.value }))}
                  placeholder="Task title..."
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-dark-muted uppercase tracking-wider mb-1">Priority</label>
                  <select
                    className="input-field"
                    value={newTask.priority}
                    onChange={e => setNewTask(p => ({ ...p, priority: e.target.value }))}
                  >
                    <option>High</option>
                    <option>Medium</option>
                    <option>Low</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-dark-muted uppercase tracking-wider mb-1">Time</label>
                  <input
                    type="time"
                    className="input-field"
                    value={newTask.time}
                    onChange={e => setNewTask(p => ({ ...p, time: e.target.value }))}
                  />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowAddTask(false)} className="btn-outline flex-1 py-2 text-sm">Cancel</button>
                <button type="submit" className="btn-gold flex-1 py-2 text-sm">Add Task</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

