import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDB } from './db.js';
import { dbService } from './services/dbService.js';
import aiRouter from './routes/ai.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Connect to Database (with local JSON fallback)
connectDB();

// ----------------------------------------------------
// Express API Routes Mapping to dbService
// ----------------------------------------------------

// User Settings
app.get('/api/settings/:userId', async (req, res) => {
  try {
    const settings = await dbService.getUserSettings(req.params.userId);
    res.json(settings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/settings/:userId', async (req, res) => {
  try {
    const settings = await dbService.saveUserSettings(req.params.userId, req.body);
    res.json(settings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Goals
app.get('/api/goals/:userId', async (req, res) => {
  try {
    const goals = await dbService.getGoals(req.params.userId);
    res.json(goals);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/goals/:userId', async (req, res) => {
  try {
    const goal = await dbService.createGoal(req.params.userId, req.body);
    res.status(201).json(goal);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/goals/:userId/:goalId', async (req, res) => {
  try {
    const goal = await dbService.updateGoal(req.params.userId, req.params.goalId, req.body);
    if (!goal) return res.status(404).json({ error: 'Goal not found' });
    res.json(goal);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/goals/:userId/:goalId', async (req, res) => {
  try {
    await dbService.deleteGoal(req.params.userId, req.params.goalId);
    res.json({ success: true, message: 'Goal deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Tasks (Daily Planner)
app.get('/api/tasks/:userId', async (req, res) => {
  try {
    const tasks = await dbService.getTasks(req.params.userId);
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/tasks/:userId', async (req, res) => {
  try {
    const task = await dbService.createTask(req.params.userId, req.body);
    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/tasks/:userId/:taskId', async (req, res) => {
  try {
    const task = await dbService.updateTask(req.params.userId, req.params.taskId, req.body);
    if (!task) return res.status(404).json({ error: 'Task not found' });
    res.json(task);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/tasks/:userId/:taskId', async (req, res) => {
  try {
    await dbService.deleteTask(req.params.userId, req.params.taskId);
    res.json({ success: true, message: 'Task deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Productivity Log
app.get('/api/productivity/:userId', async (req, res) => {
  try {
    const logs = await dbService.getProductivity(req.params.userId);
    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/productivity/:userId', async (req, res) => {
  try {
    const session = await dbService.saveProductivitySession(req.params.userId, req.body);
    res.json(session);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Learning progress
app.get('/api/learning/:userId', async (req, res) => {
  try {
    const courses = await dbService.getLearning(req.params.userId);
    res.json(courses);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/learning/:userId', async (req, res) => {
  try {
    const course = await dbService.createLearning(req.params.userId, req.body);
    res.status(201).json(course);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/learning/:userId/:courseId', async (req, res) => {
  try {
    const course = await dbService.updateLearning(req.params.userId, req.params.courseId, req.body);
    if (!course) return res.status(404).json({ error: 'Course entry not found' });
    res.json(course);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Skills Tracker
app.get('/api/skills/:userId', async (req, res) => {
  try {
    const skills = await dbService.getSkills(req.params.userId);
    res.json(skills);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/skills/:userId', async (req, res) => {
  try {
    const skill = await dbService.createSkill(req.params.userId, req.body);
    res.status(201).json(skill);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/skills/:userId/:skillId', async (req, res) => {
  try {
    const skill = await dbService.updateSkill(req.params.userId, req.params.skillId, req.body);
    if (!skill) return res.status(404).json({ error: 'Skill not found' });
    res.json(skill);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/skills/:userId/:skillId', async (req, res) => {
  try {
    await dbService.deleteSkill(req.params.userId, req.params.skillId);
    res.json({ success: true, message: 'Skill deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Notes
app.get('/api/notes/:userId', async (req, res) => {
  try {
    const notes = await dbService.getNotes(req.params.userId);
    res.json(notes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/notes/:userId', async (req, res) => {
  try {
    const note = await dbService.createNote(req.params.userId, req.body);
    res.status(201).json(note);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/notes/:userId/:noteId', async (req, res) => {
  try {
    const note = await dbService.updateNote(req.params.userId, req.params.noteId, req.body);
    if (!note) return res.status(404).json({ error: 'Note not found' });
    res.json(note);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/notes/:userId/:noteId', async (req, res) => {
  try {
    await dbService.deleteNote(req.params.userId, req.params.noteId);
    res.json({ success: true, message: 'Note deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// AI Chatbot and generation router registration
app.use('/api/ai', aiRouter);

// Report Generation Endpoint (Weekly/Monthly Reports download mock output)
app.post('/api/reports/generate/:userId', async (req, res) => {
  try {
    const { reportType } = req.body; // 'weekly' | 'monthly' | 'growth'
    const settings = await dbService.getUserSettings(req.params.userId);
    const goals = await dbService.getGoals(req.params.userId);
    const tasks = await dbService.getTasks(req.params.userId);
    const skills = await dbService.getSkills(req.params.userId);
    const learning = await dbService.getLearning(req.params.userId);
    const productivityLogs = await dbService.getProductivity(req.params.userId);

    // Calculate aggregated metrics
    const completedTasksCount = tasks.filter(t => t.completed).length;
    const pendingTasksCount = tasks.filter(t => !t.completed).length;
    const completedGoalsCount = goals.filter(g => g.progress === 100).length;
    const totalGoalsCount = goals.length;
    const averageProductivityScore = productivityLogs.length > 0 
      ? Math.round(productivityLogs.reduce((acc, curr) => acc + curr.score, 0) / productivityLogs.length) 
      : 85;

    const reportContent = {
      title: `${reportType.charAt(0).toUpperCase() + reportType.slice(1)} Performance & Growth Report`,
      generatedAt: new Date().toISOString(),
      userName: settings.fullName || 'SHELBY User',
      metrics: {
        tasksCompleted: completedTasksCount,
        tasksPending: pendingTasksCount,
        goalsTotal: totalGoalsCount,
        goalsCompleted: completedGoalsCount,
        averageProductivityScore: averageProductivityScore,
        totalStudyHours: learning.reduce((acc, curr) => acc + curr.studyHours, 0)
      },
      skillsOverview: skills.map(s => ({ name: s.name, level: s.level, progress: s.progress })),
      notesSummary: `This report consolidates your metrics to date. You are maintaining a highly optimal study routine with an average productivity index of ${averageProductivityScore}%. Continue following the Daily Planner task schedule.`
    };

    res.json(reportContent);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Serve frontend build static files in production
const distPath = path.join(__dirname, '..', 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
} else {
  app.get('/', (req, res) => {
    res.send('SHELBY AI OS Express Backend is active. Ready to route client requests.');
  });
}

app.listen(PORT, () => {
  console.log(`🚀 SHELBY AI OS server running on http://localhost:${PORT}`);
});

