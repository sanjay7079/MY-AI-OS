import mongoose from 'mongoose';

// User Profile Settings Schema
const UserSettingsSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true },
  fullName: { type: String, default: '' },
  email: { type: String, default: '' },
  careerPreferences: {
    interestArea: { type: String, default: '' },
    preferredRole: { type: String, default: '' },
    targetIndustry: { type: String, default: '' }
  },
  learningPreferences: {
    weeklyHoursGoal: { type: Number, default: 10 },
    focusMethod: { type: String, default: 'Pomodoro' }
  },
  theme: { type: String, default: 'dark' },
  notifications: {
    dailyReminders: { type: Boolean, default: true },
    weeklyReports: { type: Boolean, default: true }
  }
}, { timestamps: true });

// Goals Schema
const GoalSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, default: '' },
  deadline: { type: String, default: '' },
  category: { type: String, default: 'Career' },
  progress: { type: Number, default: 0 }, // percentage 0-100
  milestones: [{
    id: { type: String },
    title: { type: String },
    completed: { type: Boolean, default: false }
  }]
}, { timestamps: true });

// Tasks / Daily Planner Schema
const TaskSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  title: { type: String, required: true },
  dueDate: { type: String, required: true }, // YYYY-MM-DD
  priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
  completed: { type: Boolean, default: false },
  reminder: { type: Boolean, default: false },
  time: { type: String, default: '' } // e.g. "09:00"
}, { timestamps: true });

// Productivity Session / Focus Tracking Schema
const ProductivitySessionSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  date: { type: String, required: true }, // YYYY-MM-DD
  durationMinutes: { type: Number, default: 0 },
  score: { type: Number, default: 0 }, // calculated productivity score
  completedTasks: { type: Number, default: 0 }
}, { timestamps: true });

// Learning Progress Schema
const LearningProgressSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  courseName: { type: String, required: true },
  platform: { type: String, default: '' },
  studyHours: { type: Number, default: 0 },
  completed: { type: Boolean, default: false },
  streak: { type: Number, default: 0 }
}, { timestamps: true });

// Skills Tracker Schema
const SkillSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  name: { type: String, required: true },
  level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Beginner' },
  progress: { type: Number, default: 10 }, // 0 to 100
  certifications: [{ type: String }]
}, { timestamps: true });

// Notes Schema
const NoteSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  title: { type: String, required: true },
  content: { type: String, default: '' },
  category: { type: String, default: 'General' },
}, { timestamps: true });

export const UserSettings = mongoose.model('UserSettings', UserSettingsSchema);
export const Goal = mongoose.model('Goal', GoalSchema);
export const Task = mongoose.model('Task', TaskSchema);
export const ProductivitySession = mongoose.model('ProductivitySession', ProductivitySessionSchema);
export const LearningProgress = mongoose.model('LearningProgress', LearningProgressSchema);
export const Skill = mongoose.model('Skill', SkillSchema);
export const Note = mongoose.model('Note', NoteSchema);

