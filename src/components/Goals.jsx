import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { Target, Plus, Trash2, Calendar, Folder, CheckSquare, X } from 'lucide-react';

export default function Goals() {
  const { goals, addGoal, updateGoal, deleteGoal } = useData();
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Career');
  const [deadline, setDeadline] = useState('');
  const [milestonesInput, setMilestonesInput] = useState(['']);

  const handleAddMilestoneField = () => {
    setMilestonesInput([...milestonesInput, '']);
  };

  const handleMilestoneChange = (index, value) => {
    const updated = [...milestonesInput];
    updated[index] = value;
    setMilestonesInput(updated);
  };

  const handleRemoveMilestoneField = (index) => {
    if (milestonesInput.length === 1) return;
    setMilestonesInput(milestonesInput.filter((_, i) => i !== index));
  };

  const handleCreateGoal = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    const formattedMilestones = milestonesInput
      .filter(m => m.trim() !== '')
      .map((m, idx) => ({
        id: `mil_${Date.now()}_${idx}`,
        title: m,
        completed: false
      }));

    addGoal({
      title,
      description,
      category,
      deadline,
      milestones: formattedMilestones
    });

    // Reset state
    setTitle('');
    setDescription('');
    setCategory('Career');
    setDeadline('');
    setMilestonesInput(['']);
    setShowModal(false);
  };

  const toggleMilestone = (goalId, milestoneId) => {
    const goal = goals.find(g => g._id === goalId);
    if (!goal) return;

    const updatedMilestones = goal.milestones.map(m => 
      m.id === milestoneId ? { ...m, completed: !m.completed } : m
    );

    // Calculate completion percentage
    const completedCount = updatedMilestones.filter(m => m.completed).length;
    const progress = updatedMilestones.length > 0 
      ? Math.round((completedCount / updatedMilestones.length) * 100) 
      : 100;

    updateGoal(goalId, {
      milestones: updatedMilestones,
      progress
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex flex-col gap-1.5">
          <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Target size={24} className="text-gold" /> Goals Tracker
          </h2>
          <p className="text-sm text-dark-muted">
            Define objectives, outline key milestones, and trace success metrics.
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="btn-gold flex items-center gap-1.5 text-xs py-2 px-4 uppercase font-bold"
        >
          <Plus size={16} /> Define Objective
        </button>
      </div>

      {/* Grid Goals Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {goals.length === 0 ? (
          <div className="col-span-2 glass-card py-16 border-gold/5 flex flex-col items-center justify-center space-y-4">
            <Target className="w-12 h-12 text-dark-muted" />
            <p className="text-sm text-dark-muted italic">No goals defined yet. Initialize a goal to begin.</p>
          </div>
        ) : (
          goals.map((goal) => (
            <div key={goal._id} className="glass-card p-6 border-gold/10 hover:border-gold/25 transition-all duration-300 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-4">
                  <div className="space-y-1">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold tracking-wider uppercase bg-gold/10 text-gold border border-gold/20">
                      <Folder size={10} /> {goal.category}
                    </span>
                    <h3 className="text-lg font-bold text-white leading-tight mt-1.5">{goal.title}</h3>
                  </div>
                  <button
                    onClick={() => deleteGoal(goal._id)}
                    className="p-1.5 text-dark-muted hover:text-red-400 rounded-lg transition-colors cursor-pointer"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <p className="text-xs text-dark-muted leading-relaxed mb-5">{goal.description}</p>

                {/* Progress bar info */}
                <div className="space-y-2 mb-6">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-dark-muted">Completion Matrix</span>
                    <span className="text-gold font-mono">{goal.progress}%</span>
                  </div>
                  <div className="w-full bg-dark-bg h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-gold h-full rounded-full transition-all duration-500" 
                      style={{ width: `${goal.progress}%` }}
                    ></div>
                  </div>
                </div>

                {/* Milestones list */}
                {goal.milestones && goal.milestones.length > 0 && (
                  <div className="space-y-2.5">
                    <span className="block text-[10px] uppercase font-bold text-dark-muted tracking-wider mb-2">
                      Key Milestones
                    </span>
                    <div className="space-y-2">
                      {goal.milestones.map((milestone) => (
                        <div 
                          key={milestone.id}
                          onClick={() => toggleMilestone(goal._id, milestone.id)}
                          className="flex items-center gap-3 p-2.5 rounded-lg bg-dark-surface/30 border border-gold/5 hover:border-gold/15 cursor-pointer transition-all duration-200"
                        >
                          <input
                            type="checkbox"
                            checked={milestone.completed}
                            onChange={() => {}} // handled by click
                            className="accent-gold h-3.5 w-3.5 bg-black border-gold/20 rounded cursor-pointer"
                          />
                          <span className={`text-xs ${milestone.completed ? 'line-through text-dark-muted' : 'text-slate-200'}`}>
                            {milestone.title}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Goal Footer Info */}
              {goal.deadline && (
                <div className="border-t border-gold/5 pt-4 mt-6 flex justify-between items-center text-[10px] text-dark-muted font-mono">
                  <span className="flex items-center gap-1">
                    <Calendar size={12} /> TARGET: {goal.deadline}
                  </span>
                  <span className="uppercase tracking-wider">
                    {goal.progress === 100 ? 'OBJECTIVE MET' : 'OPERATIVE STATUS'}
                  </span>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Modal Add Goal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg glass-card border border-gold/20 p-6 space-y-5 relative animate-fade-in shadow-gold-glow-lg">
            <button 
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 text-dark-muted hover:text-white cursor-pointer"
            >
              <X size={20} />
            </button>

            <div className="flex items-center gap-2 border-b border-gold/10 pb-3">
              <Target className="text-gold w-5 h-5" />
              <h3 className="text-lg font-bold text-white uppercase tracking-wider">Define New Objective</h3>
            </div>

            <form onSubmit={handleCreateGoal} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-dark-muted mb-1.5">
                  Goal Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Architect Core Database System"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="input-field text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-dark-muted mb-1.5">
                  Scope Description
                </label>
                <textarea
                  placeholder="Explain the parameters and expectations of this goal..."
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="input-field text-sm resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-dark-muted mb-1.5">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="input-field text-sm bg-black"
                  >
                    <option value="Career">Career</option>
                    <option value="Learning">Learning</option>
                    <option value="Productivity">Productivity</option>
                    <option value="Personal">Personal</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-dark-muted mb-1.5">
                    Deadline Date
                  </label>
                  <input
                    type="date"
                    required
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="input-field text-sm"
                  />
                </div>
              </div>

              {/* Milestones list inputs */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-dark-muted">
                  Milestones
                </label>
                <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1">
                  {milestonesInput.map((milestone, idx) => (
                    <div key={idx} className="flex gap-2 items-center">
                      <input
                        type="text"
                        placeholder={`Milestone #${idx + 1}`}
                        value={milestone}
                        onChange={(e) => handleMilestoneChange(idx, e.target.value)}
                        className="input-field py-1.5 text-xs"
                      />
                      {milestonesInput.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveMilestoneField(idx)}
                          className="p-1.5 bg-red-950 text-red-400 hover:bg-red-900 border border-red-900/40 rounded-lg cursor-pointer text-xs"
                        >
                          <X size={14} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleAddMilestoneField}
                  className="text-xs text-gold hover:underline font-bold mt-1 flex items-center gap-1 cursor-pointer"
                >
                  <Plus size={12} /> Add Milestone
                </button>
              </div>

              <div className="flex justify-end gap-3 border-t border-gold/10 pt-4 mt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn-outline px-4 py-2 text-xs uppercase font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-gold px-5 py-2 text-xs uppercase font-bold"
                >
                  Confirm Goal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

