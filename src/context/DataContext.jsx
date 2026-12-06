/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { useAuth } from './AuthContext';

const DataContext = createContext(null);
const DEFAULT_SETTINGS = {
  careerPreferences: { interestArea: 'Software Engineering', preferredRole: 'Full-Stack Developer', targetIndustry: 'AI & SaaS' },
  learningPreferences: { weeklyHoursGoal: 15, focusMethod: 'Pomodoro' },
  theme: 'dark',
  notifications: { dailyReminders: true, weeklyReports: true },
};
const emptyData = () => ({ settings: null, goals: [], tasks: [], skills: [], learning: [], productivityLogs: [], notes: [], aiHistory: [], notifications: [] });
const makeId = () => globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
const AI_API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

function getLocalCoachReply(text) {
  const msg = text.toLowerCase();
  if (msg.includes('career') || msg.includes('job')) return 'Start with the Career Guide to compare paths, then use the Career Roadmap to turn your chosen role into weekly learning steps.';
  if (msg.includes('focus') || msg.includes('productivity') || msg.includes('pomodoro')) return 'Choose one task, silence distractions, and run a 25-minute focus session. Take a short break, then record what you completed in Productivity.';
  if (msg.includes('roadmap') || msg.includes('learn')) return 'Pick one target role and study consistently: fundamentals first, then build a small project, review it, and add the result to your portfolio.';
  if (msg.includes('goal')) return 'Make the goal measurable and give it a date. Add a few milestones, then convert the nearest milestone into a task for today.';
  if (/\b(hello|hi|hey)\b/.test(msg)) return 'Hey! I can help you plan goals, career growth, learning, and focus. What would you like to work on first?';
  return 'I’m your local AI OS coach. Set one clear priority, break it into a small next action, and reserve a focused block for it.';
}

export function DataProvider({ children }) {
  const { user } = useAuth();
  const storageKey = user ? `my-ai-os-data:${user.uid}` : null;
  const [data, setData] = useState(emptyData);
  const [loading, setLoading] = useState(true);
  const loadedKey = useRef(null);

  useEffect(() => {
    if (!storageKey) {
      loadedKey.current = null;
      // Hydrate when the active workspace changes.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setData(emptyData());
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const stored = localStorage.getItem(storageKey);
      const parsed = stored ? JSON.parse(stored) : {};
      setData({ ...emptyData(), ...parsed, settings: parsed.settings || { ...DEFAULT_SETTINGS, fullName: user.displayName, email: user.email } });
    } catch {
      setData({ ...emptyData(), settings: { ...DEFAULT_SETTINGS, fullName: user.displayName, email: user.email } });
    } finally {
      loadedKey.current = storageKey;
      setLoading(false);
    }
  }, [storageKey, user]);

  useEffect(() => {
    if (storageKey && !loading && loadedKey.current === storageKey) localStorage.setItem(storageKey, JSON.stringify(data));
  }, [data, loading, storageKey]);

  const updateSettings = async (updates) => setData(current => ({ ...current, settings: { ...current.settings, ...updates } }));
  const addNotification = async (message, type = 'info') => setData(current => ({ ...current, notifications: [{ _id: makeId(), message, type, read: false, createdAt: new Date().toISOString() }, ...current.notifications] }));
  const markNotificationRead = async (id) => setData(current => ({ ...current, notifications: current.notifications.map(item => item._id === id ? { ...item, read: true } : item) }));
  const deleteNotification = async (id) => setData(current => ({ ...current, notifications: current.notifications.filter(item => item._id !== id) }));
  const addGoal = async (goal) => {
    const id = makeId();
    setData(current => ({ ...current, goals: [{ ...goal, _id: id, progress: 0, milestones: goal.milestones || [], createdAt: new Date().toISOString() }, ...current.goals], notifications: [{ _id: makeId(), message: `New goal added: "${goal.title}"`, type: 'success', read: false, createdAt: new Date().toISOString() }, ...current.notifications] }));
    return id;
  };
  const updateGoal = async (id, updates) => setData(current => ({ ...current, goals: current.goals.map(item => item._id === id ? { ...item, ...updates } : item) }));
  const deleteGoal = async (id) => setData(current => ({ ...current, goals: current.goals.filter(item => item._id !== id) }));
  const addTask = async (task) => setData(current => ({ ...current, tasks: [{ ...task, _id: makeId(), completed: false, createdAt: new Date().toISOString() }, ...current.tasks], notifications: [{ _id: makeId(), message: `Task scheduled: "${task.title}"`, type: 'info', read: false, createdAt: new Date().toISOString() }, ...current.notifications] }));
  const updateTask = async (id, updates) => setData(current => {
    const task = current.tasks.find(item => item._id === id);
    const notification = updates.completed && !task?.completed ? [{ _id: makeId(), message: `✅ Task completed: "${task?.title || 'Task'}"`, type: 'success', read: false, createdAt: new Date().toISOString() }, ...current.notifications] : current.notifications;
    return { ...current, tasks: current.tasks.map(item => item._id === id ? { ...item, ...updates } : item), notifications: notification };
  });
  const deleteTask = async (id) => setData(current => ({ ...current, tasks: current.tasks.filter(item => item._id !== id) }));
  const logFocusSession = async (minutes, completedCount) => setData(current => {
    const today = new Date().toISOString().slice(0, 10);
    const existing = current.productivityLogs.find(item => item.date === today);
    const productivityLogs = existing
      ? current.productivityLogs.map(item => item.date === today ? { ...item, durationMinutes: (item.durationMinutes || 0) + minutes, completedTasks: (item.completedTasks || 0) + completedCount, score: Math.min(100, 50 + Math.round(((item.durationMinutes || 0) + minutes) / 4 + ((item.completedTasks || 0) + completedCount) * 10)) } : item)
      : [...current.productivityLogs, { _id: makeId(), date: today, durationMinutes: minutes, completedTasks: completedCount, score: Math.min(100, 50 + Math.round(minutes / 4 + completedCount * 10)) }];
    return { ...current, productivityLogs, notifications: [{ _id: makeId(), message: `🎯 Focus session: ${minutes} mins logged!`, type: 'info', read: false, createdAt: new Date().toISOString() }, ...current.notifications] };
  });
  const addCourse = async (course) => setData(current => ({ ...current, learning: [{ ...course, _id: makeId(), completed: false, streak: 1, studyHours: 0, createdAt: new Date().toISOString() }, ...current.learning] }));
  const updateCourse = async (id, updates) => setData(current => ({ ...current, learning: current.learning.map(item => item._id === id ? { ...item, ...updates } : item) }));
  const addSkill = async (skill) => setData(current => ({ ...current, skills: [{ ...skill, _id: makeId(), progress: skill.progress || 10, certifications: skill.certifications || [], createdAt: new Date().toISOString() }, ...current.skills] }));
  const updateSkill = async (id, updates) => setData(current => ({ ...current, skills: current.skills.map(item => item._id === id ? { ...item, ...updates } : item) }));
  const deleteSkill = async (id) => setData(current => ({ ...current, skills: current.skills.filter(item => item._id !== id) }));
  const addNote = async (note) => setData(current => ({ ...current, notes: [{ ...note, _id: makeId(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }, ...current.notes] }));
  const updateNote = async (id, updates) => setData(current => ({ ...current, notes: current.notes.map(item => item._id === id ? { ...item, ...updates, updatedAt: new Date().toISOString() } : item) }));
  const deleteNote = async (id) => setData(current => ({ ...current, notes: current.notes.filter(item => item._id !== id) }));
  const sendAIMessage = async (text) => {
    const userMessage = { id: makeId(), sender: 'user', text, timestamp: new Date().toISOString() };
    setData(current => ({ ...current, aiHistory: [...current.aiHistory, userMessage] }));
    let reply;
    let source = 'local';
    try {
      const response = await fetch(`${AI_API_BASE}/api/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          category: 'General',
          history: data.aiHistory.slice(-8).map(({ sender, text: previousText }) => ({ sender, text: String(previousText || '').slice(0, 1000) })),
        }),
      });
      if (!response.ok) throw new Error(`AI API returned ${response.status}`);
      const result = await response.json();
      if (typeof result.reply !== 'string' || !result.reply.trim()) throw new Error('AI API returned an empty reply');
      reply = result.reply;
      source = result.isMock ? 'server-fallback' : 'api';
    } catch (error) {
      console.info('AI API unavailable; using the local coach.', error);
    }

    if (!reply) {
      reply = getLocalCoachReply(text);
    }
    const aiMessage = { id: makeId(), sender: 'ai', text: reply, timestamp: new Date().toISOString(), source };
    setData(current => ({ ...current, aiHistory: [...current.aiHistory, aiMessage] }));
    return aiMessage;
  };
  const generateRoadmap = async (roleName) => ({
    role: roleName,
    learningRoadmap: [
      { step: 'Phase 1: Fundamentals', details: `Core concepts for ${roleName}: algorithms, data structures, and clean code.` },
      { step: 'Phase 2: Build the craft', details: 'Practice with a modern framework and create small, complete projects.' },
      { step: 'Phase 3: Backend & Cloud', details: 'Learn APIs, databases, authentication, and deployment.' },
      { step: 'Phase 4: Launch & Improve', details: 'Polish a portfolio, gather feedback, and prepare for interviews.' },
    ],
    skillRoadmap: [{ name: 'Core fundamentals', level: 'Intermediate', duration: '3 Weeks' }, { name: 'Role-specific tools', level: 'Intermediate', duration: '4 Weeks' }, { name: 'Project delivery', level: 'Intermediate', duration: '3 Weeks' }, { name: 'Portfolio & interviews', level: 'Beginner', duration: '2 Weeks' }],
    certificationRoadmap: [{ name: `${roleName} learning track`, authority: 'Self-paced' }, { name: 'Cloud fundamentals', authority: 'Choose a provider' }, { name: 'Portfolio project', authority: 'Personal project' }],
    timelineRoadmap: [{ week: 'Weeks 1–3', task: 'Study fundamentals and practice with short exercises.' }, { week: 'Weeks 4–7', task: 'Build a complete project using your target tools.' }, { week: 'Weeks 8–10', task: 'Deploy your project and collect feedback.' }, { week: 'Weeks 11–12', task: 'Polish your portfolio and prepare applications.' }],
  });
  const generateCareerGuide = async (interestArea) => ({
    interests: interestArea,
    recommendations: [
      { title: `Full-Stack Developer (${interestArea})`, matchPercentage: 94, requiredSkills: ['JavaScript', 'React', 'APIs', 'Databases'], futureOpportunities: 'Work across product teams and SaaS companies.', description: 'Build and maintain complete web applications.' },
      { title: `Technical Lead (${interestArea})`, matchPercentage: 88, requiredSkills: ['Architecture', 'Communication', 'Planning', 'Mentoring'], futureOpportunities: 'Grow into engineering leadership.', description: 'Guide a team and shape technical decisions.' },
      { title: `${interestArea} Integration Specialist`, matchPercentage: 81, requiredSkills: ['REST APIs', 'Automation', 'Analytics'], futureOpportunities: 'Connect tools and streamline business workflows.', description: 'Help systems exchange data reliably.' },
    ],
    summary: `Use your interest in "${interestArea}" as a starting point. Compare the day-to-day work and required skills for each role before choosing a path.`,
  });
  const generateReport = async (reportType) => {
    const completedTasks = data.tasks.filter(task => task.completed).length;
    const averageScore = data.productivityLogs.length ? Math.round(data.productivityLogs.reduce((sum, item) => sum + (item.score || 0), 0) / data.productivityLogs.length) : 0;
    return { title: `${reportType.charAt(0).toUpperCase() + reportType.slice(1)} Success Review`, generatedAt: new Date().toISOString(), userName: data.settings?.fullName || user?.displayName || 'User', metrics: { tasksCompleted: completedTasks, tasksPending: data.tasks.length - completedTasks, goalsTotal: data.goals.length, goalsCompleted: data.goals.filter(goal => goal.progress === 100).length, averageProductivityScore: averageScore, totalStudyHours: data.learning.reduce((sum, course) => sum + (course.studyHours || 0), 0) }, skillsOverview: data.skills.map(skill => ({ name: skill.name, level: skill.level, progress: skill.progress })), notesSummary: `Completed ${completedTasks} tasks with an average productivity score of ${averageScore}%.` };
  };

  const value = { ...data, loading, isServerOnline: false, updateSettings, addGoal, updateGoal, deleteGoal, addTask, updateTask, deleteTask, logFocusSession, addCourse, updateCourse, addSkill, updateSkill, deleteSkill, addNote, updateNote, deleteNote, sendAIMessage, addNotification, markNotificationRead, deleteNotification, generateRoadmap, generateCareerGuide, generateReport };
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  return useContext(DataContext);
}

