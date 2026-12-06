import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { BookOpen, Plus, Clock, Flame, CheckCircle, GraduationCap, X } from 'lucide-react';

export default function LearningProgress() {
  const { learning, addCourse, updateCourse } = useData();
  const [showModal, setShowModal] = useState(false);
  const [courseName, setCourseName] = useState('');
  const [platform, setPlatform] = useState('');
  const [studyHours, setStudyHours] = useState('');

  const handleCreateCourse = (e) => {
    e.preventDefault();
    if (!courseName.trim()) return;

    addCourse({
      courseName,
      platform,
      studyHours: studyHours ? parseInt(studyHours) : 0
    });

    setCourseName('');
    setPlatform('');
    setStudyHours('');
    setShowModal(false);
  };

  const handleIncrementHours = (courseId, currentHours) => {
    updateCourse(courseId, { studyHours: currentHours + 1 });
  };

  const toggleCourseCompleted = (courseId, isCompleted) => {
    updateCourse(courseId, { completed: !isCompleted });
  };

  const totalStudyHours = learning.reduce((acc, curr) => acc + curr.studyHours, 0);
  const completedCourses = learning.filter(c => c.completed).length;
  const longestStreak = learning.length > 0 ? Math.max(...learning.map(c => c.streak), 0) : 0;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex flex-col gap-1.5">
          <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <BookOpen size={24} className="text-gold" /> Learning Center
          </h2>
          <p className="text-sm text-dark-muted">
            Track active online courses, log study hours, and monitor daily learning streaks.
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="btn-gold flex items-center gap-1.5 text-xs py-2 px-4 uppercase font-bold"
        >
          <Plus size={16} /> Enroll Course
        </button>
      </div>

      {/* Aggregate Widgets */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card p-5 border-gold/5 flex gap-4 items-center">
          <div className="p-3 bg-gold/10 rounded-full border border-gold/10 text-gold">
            <Clock size={20} />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-dark-muted tracking-wider block">Accumulated Hours</span>
            <span className="text-xl font-extrabold text-white mt-0.5 block">{totalStudyHours} Hours</span>
          </div>
        </div>

        <div className="glass-card p-5 border-gold/5 flex gap-4 items-center">
          <div className="p-3 bg-gold/10 rounded-full border border-gold/10 text-gold">
            <Flame size={20} />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-dark-muted tracking-wider block">Longest Study Streak</span>
            <span className="text-xl font-extrabold text-white mt-0.5 block flex items-center gap-1">
              {longestStreak} Days
            </span>
          </div>
        </div>

        <div className="glass-card p-5 border-gold/5 flex gap-4 items-center">
          <div className="p-3 bg-gold/10 rounded-full border border-gold/10 text-gold">
            <GraduationCap size={20} />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-dark-muted tracking-wider block">Completions</span>
            <span className="text-xl font-extrabold text-white mt-0.5 block">{completedCourses} Courses</span>
          </div>
        </div>
      </div>

      {/* Grid Course Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {learning.length === 0 ? (
          <div className="col-span-2 glass-card py-16 border-gold/5 flex flex-col items-center justify-center space-y-4">
            <BookOpen className="w-12 h-12 text-dark-muted" />
            <p className="text-sm text-dark-muted italic">No course enrollments active. Begin by enrolling a course.</p>
          </div>
        ) : (
          learning.map((course) => (
            <div key={course._id} className="glass-card p-5 border-gold/10 hover:border-gold/25 transition-all duration-300 flex flex-col justify-between">
              
              <div>
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <span className="text-[9px] px-2 py-0.5 rounded bg-gold/10 text-gold font-bold border border-gold/20 uppercase tracking-widest font-mono">
                      {course.platform || 'General'}
                    </span>
                    <h3 className="text-base font-bold text-white leading-tight mt-1.5">{course.courseName}</h3>
                  </div>
                  <button
                    onClick={() => toggleCourseCompleted(course._id, course.completed)}
                    className={`p-1.5 rounded-lg transition-colors cursor-pointer border ${
                      course.completed 
                        ? 'bg-gold/10 border-gold/20 text-gold' 
                        : 'border-gold/10 text-dark-muted hover:text-white'
                    }`}
                    title={course.completed ? "Mark Incomplete" : "Mark Complete"}
                  >
                    <CheckCircle size={16} />
                  </button>
                </div>

                {/* Course parameters */}
                <div className="flex gap-4 items-center mt-4">
                  <div className="flex items-center gap-1 text-xs text-slate-300">
                    <Clock size={14} className="text-gold" /> {course.studyHours} Hours logged
                  </div>
                  <div className="flex items-center gap-1 text-xs text-slate-300">
                    <Flame size={14} className="text-orange-500 fill-orange-500" /> Streak: {course.streak} Days
                  </div>
                </div>
              </div>

              {/* Adjust hours button */}
              <div className="border-t border-gold/5 pt-4 mt-6 flex justify-between items-center">
                <button
                  onClick={() => handleIncrementHours(course._id, course.studyHours)}
                  className="btn-outline py-1 px-3 text-[10px] uppercase font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Plus size={10} /> Log 1 Hour
                </button>
                <span className="text-[10px] text-dark-muted font-mono uppercase">
                  {course.completed ? 'STATUS: COMPLETED' : 'STATUS: ACTIVE ROUTINE'}
                </span>
              </div>

            </div>
          ))
        )}
      </div>

      {/* Modal Add Course */}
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
              <BookOpen className="text-gold w-5 h-5" />
              <h3 className="text-lg font-bold text-white uppercase tracking-wider">Enroll New Course</h3>
            </div>

            <form onSubmit={handleCreateCourse} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-dark-muted mb-1.5">
                  Course Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Generative Design and AI Ethics"
                  value={courseName}
                  onChange={(e) => setCourseName(e.target.value)}
                  className="input-field text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-dark-muted mb-1.5">
                  Host Platform / Author
                </label>
                <input
                  type="text"
                  placeholder="e.g. Udacity, Coursera, MIT OpenCourseWare"
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value)}
                  className="input-field text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-dark-muted mb-1.5">
                  Initial Logged Study Hours
                </label>
                <input
                  type="number"
                  placeholder="e.g. 0 or 4"
                  value={studyHours}
                  onChange={(e) => setStudyHours(e.target.value)}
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
                  Confirm Enroll
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

