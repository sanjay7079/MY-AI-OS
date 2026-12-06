import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { Cpu, Plus, Trash2, Award, Sparkles, X, ChevronRight } from 'lucide-react';

export default function SkillTracker() {
  const { skills, addSkill, updateSkill, deleteSkill } = useData();
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [level, setLevel] = useState('Beginner');
  const [progress, setProgress] = useState(10);
  const [certsInput, setCertsInput] = useState('');

  const handleCreateSkill = (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    const formattedCerts = certsInput
      .split(',')
      .map(c => c.trim())
      .filter(c => c !== '');

    addSkill({
      name,
      level,
      progress: parseInt(progress),
      certifications: formattedCerts
    });

    setName('');
    setLevel('Beginner');
    setProgress(10);
    setCertsInput('');
    setShowModal(false);
  };

  const handleUpdateProgress = (skillId, val) => {
    const progressNum = parseInt(val);
    let autoLevel = 'Beginner';
    if (progressNum >= 80) autoLevel = 'Advanced';
    else if (progressNum >= 40) autoLevel = 'Intermediate';

    updateSkill(skillId, { 
      progress: progressNum,
      level: autoLevel
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex flex-col gap-1.5">
          <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Cpu size={24} className="text-gold" /> Skill Inventory
          </h2>
          <p className="text-sm text-dark-muted">
            Track technical competence, adjust skill indices, and catalog verified certifications.
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="btn-gold flex items-center gap-1.5 text-xs py-2 px-4 uppercase font-bold"
        >
          <Plus size={16} /> Catalog Skill
        </button>
      </div>

      {/* Grid Skill Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {skills.length === 0 ? (
          <div className="col-span-2 glass-card py-16 border-gold/5 flex flex-col items-center justify-center space-y-4">
            <Cpu className="w-12 h-12 text-dark-muted" />
            <p className="text-sm text-dark-muted italic">No skills cataloged. Record a skill parameters to begin.</p>
          </div>
        ) : (
          skills.map((skill) => (
            <div key={skill._id} className="glass-card p-5 border-gold/10 hover:border-gold/25 transition-all duration-300 flex flex-col justify-between">
              
              <div>
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-gold/10 text-gold rounded-lg border border-gold/15">
                      <Cpu size={18} />
                    </div>
                    <div>
                      <h3 className="font-bold text-white text-base leading-snug">{skill.name}</h3>
                      <span className="text-[10px] font-mono text-gold font-bold uppercase tracking-wider block mt-0.5">
                        LEVEL: {skill.level}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => deleteSkill(skill._id)}
                    className="p-1 text-dark-muted hover:text-red-400 transition-colors cursor-pointer"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                {/* Progress bar controller slider */}
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-xs">
                    <span className="text-dark-muted">Competency Index</span>
                    <span className="text-gold font-mono font-bold">{skill.progress}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={skill.progress}
                    onChange={(e) => handleUpdateProgress(skill._id, e.target.value)}
                    className="w-full accent-gold bg-dark-surface h-1.5 rounded-lg cursor-pointer"
                  />
                </div>

                {/* Certifications sub widget */}
                {skill.certifications && skill.certifications.length > 0 && (
                  <div className="mt-4 pt-3.5 border-t border-gold/5 space-y-1.5">
                    <span className="block text-[10px] uppercase font-bold text-dark-muted tracking-wider">
                      Credentials ({skill.certifications.length})
                    </span>
                    <div className="flex flex-col gap-1">
                      {skill.certifications.map((cert, cIdx) => (
                        <div key={cIdx} className="flex items-center gap-1.5 text-xs text-slate-300 font-medium">
                          <Award size={12} className="text-gold flex-shrink-0" /> {cert}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

            </div>
          ))
        )}
      </div>

      {/* Modal Add Skill */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-md glass-card border border-gold/20 p-6 space-y-5 relative animate-fade-in shadow-gold-glow-lg">
            <button 
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 text-dark-muted hover:text-white cursor-pointer"
            >
              <X size={20} />
            </button>

            <div className="flex items-center gap-2 border-b border-gold/10 pb-3">
              <Cpu className="text-gold w-5 h-5" />
              <h3 className="text-lg font-bold text-white uppercase tracking-wider">Catalog Skill Parameter</h3>
            </div>

            <form onSubmit={handleCreateSkill} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-dark-muted mb-1.5">
                  Skill Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. System Integration APIs"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input-field text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-dark-muted mb-1.5">
                  Competency Index ({progress}%)
                </label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={progress}
                  onChange={(e) => setProgress(e.target.value)}
                  className="w-full accent-gold bg-dark-surface h-2 rounded-lg cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-dark-muted mb-1.5">
                  Certifications (Comma separated)
                </label>
                <input
                  type="text"
                  placeholder="e.g. AWS Developer, Google Associate Cloud Developer"
                  value={certsInput}
                  onChange={(e) => setCertsInput(e.target.value)}
                  className="input-field text-sm"
                />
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
                  Save Skill
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

