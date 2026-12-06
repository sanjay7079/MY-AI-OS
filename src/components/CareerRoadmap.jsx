import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { Map, BookOpen, Cpu, Award, Calendar, Sparkles } from 'lucide-react';

export default function CareerRoadmap() {
  const { generateRoadmap } = useData();
  const [selectedRole, setSelectedRole] = useState('Full-Stack Developer');
  const [loading, setLoading] = useState(false);
  const [roadmap, setRoadmap] = useState(null);
  const [activeSubTab, setActiveSubTab] = useState('learning'); // learning, skills, certifications, timeline

  const roles = [
    'Full-Stack Developer',
    'Data Scientist & Analytics Engineer',
    'UI/UX Design Director',
    'Product Management Lead',
    'AI Systems Consultant'
  ];

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const data = await generateRoadmap(selectedRole);
      setRoadmap(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1.5">
        <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Map size={24} className="text-gold" /> Career Roadmap Builder
        </h2>
        <p className="text-sm text-dark-muted">
          Map out technical stages, cert paths, and skills timelines needed to achieve senior engineering positions.
        </p>
      </div>

      {/* Control Card */}
      <div className="glass-card p-6 border-gold/10 flex flex-col md:flex-row gap-4 justify-between items-center">
        <div className="w-full md:w-2/3">
          <label className="block text-xs font-semibold uppercase tracking-wider text-dark-muted mb-2">
            Select Target Objective Role
          </label>
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            className="input-field"
          >
            {roles.map((r, idx) => (
              <option key={idx} value={r} className="bg-black text-white">{r}</option>
            ))}
          </select>
        </div>
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="w-full md:w-auto btn-gold px-6 py-2.5 flex items-center justify-center gap-2 text-sm whitespace-nowrap"
        >
          {loading ? (
            <span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin"></span>
          ) : (
            <Sparkles size={16} />
          )}
          Compile Roadmap Specs
        </button>
      </div>

      {loading && (
        <div className="py-12 flex flex-col items-center justify-center space-y-4">
          <div className="w-12 h-12 border-4 border-gold border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xs font-mono text-gold tracking-widest animate-pulse">
            SHELBY OS RUNNING COMPILE COMMANDS...
          </p>
        </div>
      )}

      {roadmap && !loading && (
        <div className="space-y-6 animate-fade-in">
          
          {/* Sub Navigation */}
          <div className="flex border-b border-gold/10 overflow-x-auto">
            {[
              { id: 'learning', label: 'Learning Roadmap', icon: BookOpen },
              { id: 'skills', label: 'Target Skills', icon: Cpu },
              { id: 'certs', label: 'Certifications', icon: Award },
              { id: 'timeline', label: 'Milestone Timeline', icon: Calendar },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveSubTab(tab.id)}
                  className={`flex items-center gap-2 px-5 py-3 border-b-2 text-xs uppercase font-bold tracking-wider cursor-pointer whitespace-nowrap transition-all duration-200 ${
                    activeSubTab === tab.id 
                      ? 'border-gold text-gold font-semibold' 
                      : 'border-transparent text-dark-muted hover:text-white'
                  }`}
                >
                  <Icon size={14} />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Tab Content Panels */}
          <div className="glass-card p-6 border-gold/10 min-h-[300px]">
            
            {/* 1. Learning Stage List */}
            {activeSubTab === 'learning' && (
              <div className="relative border-l border-gold/10 pl-6 ml-3 space-y-8">
                {roadmap.learningRoadmap.map((item, idx) => (
                  <div key={idx} className="relative">
                    <div className="absolute -left-[31px] top-1.5 w-4 h-4 rounded-full bg-black border-2 border-gold flex items-center justify-center">
                      <div className="w-1.5 h-1.5 rounded-full bg-gold"></div>
                    </div>
                    <span className="text-[10px] font-mono text-gold font-bold uppercase tracking-wider block">
                      Stage 0{idx + 1}
                    </span>
                    <h4 className="text-lg font-bold text-white mt-0.5">{item.step}</h4>
                    <p className="text-xs text-slate-300 mt-1.5 leading-relaxed max-w-2xl">
                      {item.details}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* 2. Target Skills Directory */}
            {activeSubTab === 'skills' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {roadmap.skillRoadmap.map((skill, idx) => (
                  <div key={idx} className="bg-dark-surface/30 border border-gold/5 p-4 rounded-xl flex items-center justify-between hover:border-gold/25 duration-300">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-gold/10 text-gold rounded-lg border border-gold/10">
                        <Cpu size={18} />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white">{skill.name}</h4>
                        <span className="text-[10px] font-semibold text-gold font-mono uppercase tracking-wider block mt-0.5">
                          Target Level: {skill.level}
                        </span>
                      </div>
                    </div>
                    <span className="text-xs text-dark-muted font-bold font-mono">
                      {skill.duration}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* 3. Certifications Credentials List */}
            {activeSubTab === 'certs' && (
              <div className="space-y-4">
                {roadmap.certificationRoadmap.map((cert, idx) => (
                  <div key={idx} className="flex gap-4 p-4 rounded-xl bg-dark-surface/20 border border-gold/5 items-center">
                    <div className="p-3 bg-gold/10 text-gold rounded-full border border-gold/10 flex-shrink-0">
                      <Award size={20} className="animate-float" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white leading-snug">{cert.name}</h4>
                      <span className="text-xs text-dark-muted font-medium mt-0.5 block">
                        Authority: {cert.authority}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* 4. Timeline Milestones Tracker */}
            {activeSubTab === 'timeline' && (
              <div className="relative border-l border-gold/10 pl-6 ml-3 space-y-6">
                {roadmap.timelineRoadmap.map((time, idx) => (
                  <div key={idx} className="relative">
                    <div className="absolute -left-[31px] top-1 w-4 h-4 rounded-full bg-gold border border-black flex items-center justify-center shadow-gold-glow">
                      <div className="w-1.5 h-1.5 rounded-full bg-black"></div>
                    </div>
                    <span className="text-xs font-bold font-mono text-gold block">
                      {time.week}
                    </span>
                    <p className="text-sm text-slate-200 mt-1 leading-relaxed max-w-2xl">
                      {time.task}
                    </p>
                  </div>
                ))}
              </div>
            )}

          </div>
        </div>
      )}
    </div>
  );
}

