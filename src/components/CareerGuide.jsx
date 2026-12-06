import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { Compass, Sparkles, AlertCircle, ArrowRight } from 'lucide-react';

export default function CareerGuide() {
  const { generateCareerGuide } = useData();
  const [interest, setInterest] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!interest.trim()) return;
    setLoading(true);
    try {
      const data = await generateCareerGuide(interest);
      setResults(data);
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
          <Compass size={24} className="text-gold" /> Career Match Guide
        </h2>
        <p className="text-sm text-dark-muted">
          Analyze your interest profile and calculate compatibility scores with technical career tracks.
        </p>
      </div>

      <div className="glass-card p-6 border-gold/10">
        <form onSubmit={handleAnalyze} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-dark-muted mb-2">
              Describe your interests, skills, or favorite domains
            </label>
            <textarea
              required
              rows={3}
              placeholder="e.g. I like building user interfaces, styling layouts, solving complex logical flows, and playing with data graphics..."
              value={interest}
              onChange={(e) => setInterest(e.target.value)}
              className="input-field resize-none"
            />
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading || !interest.trim()}
              className="btn-gold flex items-center gap-2 text-sm px-6"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin"></span>
                  Processing Console...
                </>
              ) : (
                <>
                  <Sparkles size={16} />
                  Analyze Profile Parameters
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {loading && (
        <div className="py-12 flex flex-col items-center justify-center space-y-4">
          <div className="w-12 h-12 border-4 border-gold border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xs font-mono text-gold tracking-widest animate-pulse">
            SHELBY MOCK AI CALCULATING MATRIX...
          </p>
        </div>
      )}

      {results && !loading && (
        <div className="space-y-6 animate-fade-in">
          
          {/* Executive Summary */}
          <div className="bg-gold/5 border border-gold/15 p-5 rounded-xl">
            <h3 className="text-sm font-bold text-gold uppercase tracking-wider flex items-center gap-2">
              <Sparkles size={16} /> Profile Assessment
            </h3>
            <p className="text-sm text-slate-200 mt-2.5 leading-relaxed">
              {results.summary}
            </p>
          </div>

          {/* Recommendations list */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {results.recommendations.map((rec, index) => (
              <div 
                key={index} 
                className="glass-card p-5 border-gold/10 hover:border-gold/30 hover:shadow-gold-glow flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-[10px] uppercase font-bold tracking-widest text-dark-muted font-mono">
                      Track 0{index + 1}
                    </span>
                    <span className="text-xs font-bold font-mono px-2 py-0.5 rounded bg-gold/10 text-gold border border-gold/25">
                      {rec.matchPercentage}% MATCH
                    </span>
                  </div>
                  
                  <h4 className="text-lg font-bold text-white mb-2 leading-tight">
                    {rec.title}
                  </h4>
                  
                  <p className="text-xs text-dark-muted mb-4 leading-relaxed line-clamp-3">
                    {rec.description}
                  </p>

                  <div className="mb-4">
                    <span className="block text-[10px] uppercase font-semibold text-dark-muted mb-1.5 tracking-wider">
                      Required Skills
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {rec.requiredSkills.map((skill, sIdx) => (
                        <span 
                          key={sIdx}
                          className="text-[10px] px-2 py-0.5 rounded bg-dark-surface border border-gold/5 text-slate-300"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="border-t border-gold/5 pt-3.5 mt-2">
                  <span className="block text-[10px] uppercase font-semibold text-dark-muted mb-1 tracking-wider">
                    Opportunities Index
                  </span>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    {rec.futureOpportunities}
                  </p>
                </div>
              </div>
            ))}
          </div>

        </div>
      )}
    </div>
  );
}

