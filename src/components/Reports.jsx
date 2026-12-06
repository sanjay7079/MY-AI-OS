import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { ClipboardList, Printer, Download, Sparkles, CheckCircle2 } from 'lucide-react';

export default function Reports() {
  const { generateReport } = useData();
  const [reportType, setReportType] = useState('weekly');
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState(null);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const data = await generateReport(reportType);
      setReportData(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1.5">
        <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <ClipboardList size={24} className="text-gold" /> System Reports
        </h2>
        <p className="text-sm text-dark-muted">
          Compile operational reports summarizing achievements, planner checklists, and skill progressions.
        </p>
      </div>

      {/* Report selector */}
      <div className="glass-card p-6 border-gold/10 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="w-full md:w-2/3">
          <label className="block text-xs font-semibold uppercase tracking-wider text-dark-muted mb-2">
            Select Report Scope
          </label>
          <div className="flex gap-3">
            {[
              { id: 'weekly', label: 'Weekly Review' },
              { id: 'monthly', label: 'Monthly Audit' },
              { id: 'growth', label: 'Growth Summary' }
            ].map((scope) => (
              <button
                key={scope.id}
                onClick={() => setReportType(scope.id)}
                className={`flex-1 py-2 rounded-lg text-xs uppercase font-bold tracking-wider cursor-pointer border transition-all ${
                  reportType === scope.id
                    ? 'bg-gold border-gold text-black shadow-gold-glow font-semibold'
                    : 'bg-dark-surface/40 border-gold/10 text-slate-300 hover:border-gold/25'
                }`}
              >
                {scope.label}
              </button>
            ))}
          </div>
        </div>
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="w-full md:w-auto btn-gold px-6 py-2.5 flex items-center justify-center gap-2 text-sm whitespace-nowrap mt-2 md:mt-6 cursor-pointer"
        >
          {loading ? (
            <span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin"></span>
          ) : (
            <Sparkles size={16} />
          )}
          Compile Report Stats
        </button>
      </div>

      {loading && (
        <div className="py-12 flex flex-col items-center justify-center space-y-4">
          <div className="w-12 h-12 border-4 border-gold border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xs font-mono text-gold tracking-widest animate-pulse">
            SHELBY OS RUNNING COMPILE AUDITS...
          </p>
        </div>
      )}

      {/* Generated Report Card Sheet */}
      {reportData && !loading && (
        <div className="space-y-4 animate-fade-in">
          <div className="flex justify-end gap-3">
            <button
              onClick={handlePrint}
              className="btn-outline px-4 py-2 text-xs uppercase font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Printer size={14} /> Print Document
            </button>
          </div>

          {/* Printable container */}
          <div id="printable-report-card" className="glass-card p-8 border-gold/15 bg-gradient-to-b from-dark-card to-black max-w-4xl mx-auto space-y-6 text-left selection:bg-gold selection:text-black">
            
            {/* Report Header */}
            <div className="flex justify-between items-start border-b border-gold/20 pb-6">
              <div>
                <h1 className="text-2xl font-extrabold text-white tracking-widest text-glow">
                  SHELBY <span className="text-gold">AI OS</span>
                </h1>
                <span className="text-[10px] text-dark-muted font-mono block mt-1">
                  OFFICIAL AUDIT / VERIFIED METRICS SYSTEM
                </span>
              </div>
              <div className="text-right">
                <span className="text-xs font-bold text-gold uppercase tracking-wider block">
                  {reportData.title}
                </span>
                <span className="text-[9px] text-dark-muted font-mono block mt-1">
                  ISSUED: {new Date(reportData.generatedAt).toLocaleString()}
                </span>
              </div>
            </div>

            {/* User credentials */}
            <div className="grid grid-cols-2 gap-4 text-xs font-mono bg-dark-surface/40 p-4 rounded-xl border border-gold/5">
              <div>
                <span className="text-dark-muted uppercase font-bold block">OPERATIVE AGENT</span>
                <span className="text-white mt-1 block">{reportData.userName}</span>
              </div>
              <div>
                <span className="text-dark-muted uppercase font-bold block">SYSTEM PARAMETERS</span>
                <span className="text-white mt-1 block">LOCAL DECRYPT KEY: SUCCESS_01</span>
              </div>
            </div>

            {/* Metrics Grid */}
            <div className="space-y-3">
              <h3 className="text-xs uppercase font-bold text-gold tracking-wider font-mono">
                Performance Indices
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-3 bg-dark-surface/30 border border-gold/5 rounded-xl text-center">
                  <span className="text-[9px] text-dark-muted uppercase font-bold block">Tasks Logged</span>
                  <span className="text-lg font-extrabold text-white mt-1 block">
                    {reportData.metrics.tasksCompleted} Completed
                  </span>
                </div>
                <div className="p-3 bg-dark-surface/30 border border-gold/5 rounded-xl text-center">
                  <span className="text-[9px] text-dark-muted uppercase font-bold block">Tasks Pending</span>
                  <span className="text-lg font-extrabold text-white mt-1 block">
                    {reportData.metrics.tasksPending} Pending
                  </span>
                </div>
                <div className="p-3 bg-dark-surface/30 border border-gold/5 rounded-xl text-center">
                  <span className="text-[9px] text-dark-muted uppercase font-bold block">Productivity Score</span>
                  <span className="text-lg font-extrabold text-white mt-1 block">
                    {reportData.metrics.averageProductivityScore}% Index
                  </span>
                </div>
                <div className="p-3 bg-dark-surface/30 border border-gold/5 rounded-xl text-center">
                  <span className="text-[9px] text-dark-muted uppercase font-bold block">Study Log</span>
                  <span className="text-lg font-extrabold text-white mt-1 block">
                    {reportData.metrics.totalStudyHours} Hours
                  </span>
                </div>
              </div>
            </div>

            {/* Skills Progress table */}
            {reportData.skillsOverview && reportData.skillsOverview.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-xs uppercase font-bold text-gold tracking-wider font-mono">
                  Competency Matrix
                </h3>
                <div className="overflow-hidden rounded-xl border border-gold/10 bg-dark-surface/10">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-dark-surface/60 font-mono text-dark-muted uppercase border-b border-gold/10">
                      <tr>
                        <th className="p-3">Skill Description</th>
                        <th className="p-3 text-center">Tier</th>
                        <th className="p-3 text-right">Index Rating</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gold/5 text-slate-300">
                      {reportData.skillsOverview.map((sk, idx) => (
                        <tr key={idx} className="hover:bg-dark-surface/25">
                          <td className="p-3 font-semibold text-white">{sk.name}</td>
                          <td className="p-3 text-center font-mono">{sk.level}</td>
                          <td className="p-3 text-right font-mono text-gold font-bold">{sk.progress}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Executive summary block */}
            <div className="bg-gold/5 border-l-2 border-gold p-4 rounded-r-xl">
              <h4 className="text-xs uppercase font-bold text-gold font-mono tracking-wider flex items-center gap-1.5">
                <CheckCircle2 size={12} /> Operative Review Summary
              </h4>
              <p className="text-xs text-slate-200 leading-relaxed mt-2 italic">
                "{reportData.notesSummary}"
              </p>
            </div>

            {/* Report Footer signatures */}
            <div className="border-t border-gold/10 pt-6 flex justify-between items-center text-[9px] text-dark-muted font-mono uppercase">
              <span>SHELBY AUTOMATED ANALYSIS SYSTEM v1.0</span>
              <span>VERIFIED KEY STATUS: COMPLIANT</span>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}

