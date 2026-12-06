import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { isMongoDBActive } from '../db.js';
import * as Models from '../models/Schemas.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, '..', 'data');

// Ensure local JSON storage directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Helpers for reading/writing local JSON files
function readJSONFile(filename, defaultValue = []) {
  const filePath = path.join(DATA_DIR, filename);
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(defaultValue, null, 2));
    return defaultValue;
  }
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(content);
  } catch (error) {
    console.error(`Error reading file ${filename}: ${error.message}`);
    return defaultValue;
  }
}

function writeJSONFile(filename, data) {
  const filePath = path.join(DATA_DIR, filename);
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error(`Error writing file ${filename}: ${error.message}`);
  }
}

function generateMockId() {
  return 'mock_' + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

export const dbService = {
  // USER SETTINGS
  async getUserSettings(userId) {
    if (isMongoDBActive()) {
      let settings = await Models.UserSettings.findOne({ userId });
      if (!settings) {
        settings = await Models.UserSettings.create({ userId });
      }
      return settings;
    } else {
      const settingsList = readJSONFile('users.json');
      let settings = settingsList.find(s => s.userId === userId);
      if (!settings) {
        settings = {
          _id: generateMockId(),
          userId,
          fullName: '',
          email: '',
          careerPreferences: { interestArea: '', preferredRole: '', targetIndustry: '' },
          learningPreferences: { weeklyHoursGoal: 10, focusMethod: 'Pomodoro' },
          theme: 'dark',
          notifications: { dailyReminders: true, weeklyReports: true },
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        settingsList.push(settings);
        writeJSONFile('users.json', settingsList);
      }
      return settings;
    }
  },

  async saveUserSettings(userId, data) {
    if (isMongoDBActive()) {
      return await Models.UserSettings.findOneAndUpdate(
        { userId },
        { $set: data },
        { new: true, upsert: true }
      );
    } else {
      const settingsList = readJSONFile('users.json');
      let index = settingsList.findIndex(s => s.userId === userId);
      if (index === -1) {
        const newSettings = {
          _id: generateMockId(),
          userId,
          ...data,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        settingsList.push(newSettings);
        writeJSONFile('users.json', settingsList);
        return newSettings;
      } else {
        settingsList[index] = {
          ...settingsList[index],
          ...data,
          updatedAt: new Date().toISOString()
        };
        writeJSONFile('users.json', settingsList);
        return settingsList[index];
      }
    }
  },

  // GOALS
  async getGoals(userId) {
    if (isMongoDBActive()) {
      return await Models.Goal.find({ userId }).sort({ createdAt: -1 });
    } else {
      const goals = readJSONFile('goals.json');
      return goals.filter(g => g.userId === userId);
    }
  },

  async createGoal(userId, data) {
    if (isMongoDBActive()) {
      return await Models.Goal.create({ userId, ...data });
    } else {
      const goals = readJSONFile('goals.json');
      const newGoal = {
        _id: generateMockId(),
        userId,
        title: data.title,
        description: data.description || '',
        deadline: data.deadline || '',
        category: data.category || 'Career',
        progress: data.progress || 0,
        milestones: data.milestones || [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      goals.push(newGoal);
      writeJSONFile('goals.json', goals);
      return newGoal;
    }
  },

  async updateGoal(userId, goalId, data) {
    if (isMongoDBActive()) {
      return await Models.Goal.findOneAndUpdate(
        { _id: goalId, userId },
        { $set: data },
        { new: true }
      );
    } else {
      const goals = readJSONFile('goals.json');
      const index = goals.findIndex(g => g._id === goalId && g.userId === userId);
      if (index === -1) return null;
      goals[index] = {
        ...goals[index],
        ...data,
        updatedAt: new Date().toISOString()
      };
      writeJSONFile('goals.json', goals);
      return goals[index];
    }
  },

  async deleteGoal(userId, goalId) {
    if (isMongoDBActive()) {
      return await Models.Goal.findOneAndDelete({ _id: goalId, userId });
    } else {
      const goals = readJSONFile('goals.json');
      const filtered = goals.filter(g => !(g._id === goalId && g.userId === userId));
      writeJSONFile('goals.json', filtered);
      return { success: true };
    }
  },

  // TASKS
  async getTasks(userId) {
    if (isMongoDBActive()) {
      return await Models.Task.find({ userId }).sort({ dueDate: 1, time: 1 });
    } else {
      const tasks = readJSONFile('tasks.json');
      return tasks.filter(t => t.userId === userId).sort((a, b) => a.dueDate.localeCompare(b.dueDate) || a.time.localeCompare(b.time));
    }
  },

  async createTask(userId, data) {
    if (isMongoDBActive()) {
      return await Models.Task.create({ userId, ...data });
    } else {
      const tasks = readJSONFile('tasks.json');
      const newTask = {
        _id: generateMockId(),
        userId,
        title: data.title,
        dueDate: data.dueDate,
        priority: data.priority || 'Medium',
        completed: data.completed || false,
        reminder: data.reminder || false,
        time: data.time || '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      tasks.push(newTask);
      writeJSONFile('tasks.json', tasks);
      return newTask;
    }
  },

  async updateTask(userId, taskId, data) {
    if (isMongoDBActive()) {
      return await Models.Task.findOneAndUpdate(
        { _id: taskId, userId },
        { $set: data },
        { new: true }
      );
    } else {
      const tasks = readJSONFile('tasks.json');
      const index = tasks.findIndex(t => t._id === taskId && t.userId === userId);
      if (index === -1) return null;
      tasks[index] = {
        ...tasks[index],
        ...data,
        updatedAt: new Date().toISOString()
      };
      writeJSONFile('tasks.json', tasks);
      return tasks[index];
    }
  },

  async deleteTask(userId, taskId) {
    if (isMongoDBActive()) {
      return await Models.Task.findOneAndDelete({ _id: taskId, userId });
    } else {
      const tasks = readJSONFile('tasks.json');
      const filtered = tasks.filter(t => !(t._id === taskId && t.userId === userId));
      writeJSONFile('tasks.json', filtered);
      return { success: true };
    }
  },

  // PRODUCTIVITY SESSIONS
  async getProductivity(userId) {
    if (isMongoDBActive()) {
      return await Models.ProductivitySession.find({ userId }).sort({ date: 1 });
    } else {
      const sessions = readJSONFile('productivity.json');
      return sessions.filter(s => s.userId === userId).sort((a, b) => a.date.localeCompare(b.date));
    }
  },

  async saveProductivitySession(userId, data) {
    if (isMongoDBActive()) {
      return await Models.ProductivitySession.findOneAndUpdate(
        { userId, date: data.date },
        { $set: data },
        { new: true, upsert: true }
      );
    } else {
      const sessions = readJSONFile('productivity.json');
      const index = sessions.findIndex(s => s.userId === userId && s.date === data.date);
      if (index === -1) {
        const newSession = {
          _id: generateMockId(),
          userId,
          date: data.date,
          durationMinutes: data.durationMinutes || 0,
          score: data.score || 0,
          completedTasks: data.completedTasks || 0,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        sessions.push(newSession);
        writeJSONFile('productivity.json', sessions);
        return newSession;
      } else {
        sessions[index] = {
          ...sessions[index],
          ...data,
          updatedAt: new Date().toISOString()
        };
        writeJSONFile('productivity.json', sessions);
        return sessions[index];
      }
    }
  },

  // LEARNING PROGRESS
  async getLearning(userId) {
    if (isMongoDBActive()) {
      return await Models.LearningProgress.find({ userId }).sort({ createdAt: -1 });
    } else {
      const learnings = readJSONFile('learning.json');
      return learnings.filter(l => l.userId === userId);
    }
  },

  async createLearning(userId, data) {
    if (isMongoDBActive()) {
      return await Models.LearningProgress.create({ userId, ...data });
    } else {
      const learnings = readJSONFile('learning.json');
      const newLearning = {
        _id: generateMockId(),
        userId,
        courseName: data.courseName,
        platform: data.platform || '',
        studyHours: data.studyHours || 0,
        completed: data.completed || false,
        streak: data.streak || 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      learnings.push(newLearning);
      writeJSONFile('learning.json', learnings);
      return newLearning;
    }
  },

  async updateLearning(userId, courseId, data) {
    if (isMongoDBActive()) {
      return await Models.LearningProgress.findOneAndUpdate(
        { _id: courseId, userId },
        { $set: data },
        { new: true }
      );
    } else {
      const learnings = readJSONFile('learning.json');
      const index = learnings.findIndex(l => l._id === courseId && l.userId === userId);
      if (index === -1) return null;
      learnings[index] = {
        ...learnings[index],
        ...data,
        updatedAt: new Date().toISOString()
      };
      writeJSONFile('learning.json', learnings);
      return learnings[index];
    }
  },

  // SKILLS
  async getSkills(userId) {
    if (isMongoDBActive()) {
      return await Models.Skill.find({ userId }).sort({ name: 1 });
    } else {
      const skills = readJSONFile('skills.json');
      return skills.filter(s => s.userId === userId).sort((a, b) => a.name.localeCompare(b.name));
    }
  },

  async createSkill(userId, data) {
    if (isMongoDBActive()) {
      return await Models.Skill.create({ userId, ...data });
    } else {
      const skills = readJSONFile('skills.json');
      const newSkill = {
        _id: generateMockId(),
        userId,
        name: data.name,
        level: data.level || 'Beginner',
        progress: data.progress || 10,
        certifications: data.certifications || [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      skills.push(newSkill);
      writeJSONFile('skills.json', skills);
      return newSkill;
    }
  },

  async updateSkill(userId, skillId, data) {
    if (isMongoDBActive()) {
      return await Models.Skill.findOneAndUpdate(
        { _id: skillId, userId },
        { $set: data },
        { new: true }
      );
    } else {
      const skills = readJSONFile('skills.json');
      const index = skills.findIndex(s => s._id === skillId && s.userId === userId);
      if (index === -1) return null;
      skills[index] = {
        ...skills[index],
        ...data,
        updatedAt: new Date().toISOString()
      };
      writeJSONFile('skills.json', skills);
      return skills[index];
    }
  },

  async deleteSkill(userId, skillId) {
    if (isMongoDBActive()) {
      return await Models.Skill.findOneAndDelete({ _id: skillId, userId });
    } else {
      const skills = readJSONFile('skills.json');
      const filtered = skills.filter(s => !(s._id === skillId && s.userId === userId));
      writeJSONFile('skills.json', filtered);
      return { success: true };
    }
  },

  // NOTES
  async getNotes(userId) {
    if (isMongoDBActive()) {
      return await Models.Note.find({ userId }).sort({ updatedAt: -1 });
    } else {
      const notes = readJSONFile('notes.json');
      return notes.filter(n => n.userId === userId).sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    }
  },

  async createNote(userId, data) {
    if (isMongoDBActive()) {
      return await Models.Note.create({ userId, ...data });
    } else {
      const notes = readJSONFile('notes.json');
      const newNote = {
        _id: generateMockId(),
        userId,
        title: data.title,
        content: data.content || '',
        category: data.category || 'General',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      notes.push(newNote);
      writeJSONFile('notes.json', notes);
      return newNote;
    }
  },

  async updateNote(userId, noteId, data) {
    if (isMongoDBActive()) {
      return await Models.Note.findOneAndUpdate(
        { _id: noteId, userId },
        { $set: data },
        { new: true }
      );
    } else {
      const notes = readJSONFile('notes.json');
      const index = notes.findIndex(n => n._id === noteId && n.userId === userId);
      if (index === -1) return null;
      notes[index] = {
        ...notes[index],
        ...data,
        updatedAt: new Date().toISOString()
      };
      writeJSONFile('notes.json', notes);
      return notes[index];
    }
  },

  async deleteNote(userId, noteId) {
    if (isMongoDBActive()) {
      return await Models.Note.findOneAndDelete({ _id: noteId, userId });
    } else {
      const notes = readJSONFile('notes.json');
      const filtered = notes.filter(n => !(n._id === noteId && n.userId === userId));
      writeJSONFile('notes.json', filtered);
      return { success: true };
    }
  }
};

