import express from 'express';
import 'dotenv/config';

const router = express.Router();
const apiKey = process.env.GEMINI_API_KEY;
const modelName = process.env.GEMINI_MODEL || 'gemini-3.8-flash';

if (!apiKey) {
  console.log('⚠️ No GEMINI_API_KEY found in environment variables. Falling back to Local Mock AI Engine.');
} else {
  console.log(`✅ Google Gemini AI configured (${modelName})`);
}

async function generateGeminiText(contents, systemInstruction) {
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelName)}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
    body: JSON.stringify({ systemInstruction: { parts: [{ text: systemInstruction }] }, contents }),
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error(`Gemini API returned ${response.status}`);
  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.map((part) => part.text || '').join('').trim();
  if (!text) throw new Error('Gemini returned no text.');
  return text;
}

// ----------------------------------------------------
// Smart Local Mock Generator (For Demo Readiness)
// ----------------------------------------------------
function getMockChatResponse(message, category = 'General') {
  const msg = message.toLowerCase();
  if (msg.includes('career') || msg.includes('job') || msg.includes('industry')) {
    return `Based on my analysis, transitioning into a modern tech role (like Software Engineering or Product Management) requires combining core analytical skills with project execution. I recommend focus areas in Node.js, React, and system architecture. Let's draft a 3-month roadmap for you!`;
  }
  if (msg.includes('roadmap') || msg.includes('learn') || msg.includes('study')) {
    return `To build a solid roadmap, I recommend structure over speed:
1. **Month 1 (Foundations)**: Focus on syntax, Git version control, and building simple tools.
2. **Month 2 (Intermediate Projects)**: Build complete CRUD applications with databases and API integrations.
3. **Month 3 (Deployment & Advanced Topics)**: Focus on cloud hosting, security, and profile optimization.`;
  }
  if (msg.includes('productivity') || msg.includes('focus') || msg.includes('time')) {
    return `Improving your focus score involves small habit changes. I suggest the **Pomodoro technique** (25 mins focus, 5 mins break) coupled with strict time-blocking in your Daily Planner. Try doing your highest-priority tasks in the morning before check-ins!`;
  }
  return `Hello from SHELBY AI OS! I am your success assistant. I can help you generate learning roadmaps, optimize your daily schedule, check career compatibility, and track growth milestones. What would you like to plan next?`;
}

function getMockCareerRecommendations(interestArea) {
  const interests = interestArea || 'Technology';
  return {
    interests: interests,
    recommendations: [
      {
        title: `Full-Stack Developer (AI Focus)`,
        matchPercentage: 92,
        requiredSkills: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'Gemini API', 'Git'],
        futureOpportunities: 'High growth with integration of generative AI tools in standard SaaS systems.',
        description: `Build complete application features from user-facing components to backend logic, integrating AI endpoints for automated workflows.`
      },
      {
        title: `Product Development Lead`,
        matchPercentage: 85,
        requiredSkills: ['Agile Methodologies', 'User Experience (UX)', 'System Architecture', 'Product Metrics'],
        futureOpportunities: 'Transition into Director of Engineering or Product Lead roles.',
        description: `Coordinate engineering efforts, structure feature maps, and ensure design aesthetics fit premium criteria.`
      },
      {
        title: `Technical Data Consultant`,
        matchPercentage: 78,
        requiredSkills: ['SQL', 'Python', 'Analytics Charts', 'Data Integration'],
        futureOpportunities: 'Enterprise analytics leadership positions.',
        description: `Help businesses connect databases to custom dashboard frontends and interpret core productivity trends.`
      }
    ],
    summary: `Based on your interest in "${interests}", you align strongly with tech-driven roles that blend developer logic with product design. We recommend starting with a Full-Stack developer roadmap.`
  };
}

function getMockRoadmap(roleName) {
  const role = roleName || 'Full-Stack Developer';
  return {
    role: role,
    learningRoadmap: [
      { step: 'Phase 1: Basic Foundations', details: 'HTML5, Semantic tags, CSS grid/flexbox, JavaScript ES6 syntax, and asynchronous API calls.' },
      { step: 'Phase 2: Frontend Frameworks', details: 'React.js component lifecycles, Hooks (useState, useEffect, useContext), and Tailwind CSS styled panels.' },
      { step: 'Phase 3: Backend & Databases', details: 'Node.js runtime, Express RESTful endpoints, MongoDB schema design, and auth token setups.' },
      { step: 'Phase 4: Cloud & Deployment', details: 'Vercel static deployment, database cloud hosting (Atlas), environment variables setup, and performance tuning.' }
    ],
    skillRoadmap: [
      { name: 'Git & Command Line', level: 'Intermediate', duration: '1 week' },
      { name: 'React UI Design', level: 'Advanced', duration: '3 weeks' },
      { name: 'API Services (Express)', level: 'Intermediate', duration: '2 weeks' },
      { name: 'AI API Integrations', level: 'Beginner', duration: '1 week' }
    ],
    certificationRoadmap: [
      { name: 'Responsive Web Design (FreeCodeCamp)', authority: 'FreeCodeCamp' },
      { name: 'MongoDB Associate Developer Certification', authority: 'MongoDB University' },
      { name: 'Google Cloud Digital Leader', authority: 'Google' }
    ],
    timelineRoadmap: [
      { week: 'Weeks 1-2', task: 'Build standard web portfolio displaying basic CSS/JS interactions.' },
      { week: 'Weeks 3-5', task: 'Develop a CRUD productivity dashboard and set up local context state.' },
      { week: 'Weeks 6-8', task: 'Create server files, write database APIs, and enable secure token authentication.' },
      { week: 'Weeks 9-12', task: 'Implement Gemini AI chatbot endpoints, run performance tests, and host live on Vercel.' }
    ]
  };
}

// ----------------------------------------------------
// Express Endpoint Routes
// ----------------------------------------------------

// AIAssistant General Chat Endpoint
router.post('/chat', async (req, res) => {
  const { message, category, history = [] } = req.body;
  if (typeof message !== 'string' || !message.trim()) return res.status(400).json({ error: 'Message content is required' });
  if (message.length > 2000) return res.status(413).json({ error: 'Messages must be 2,000 characters or fewer.' });
  const recentHistory = Array.isArray(history) ? history.slice(-8).filter((item) =>
    ['user', 'ai'].includes(item?.sender) && typeof item?.text === 'string' && item.text.length <= 1000,
  ) : [];

  if (!apiKey) {
    const reply = getMockChatResponse(message, category);
    return res.json({ reply, isMock: true });
  }

  try {
    const contents = recentHistory.map((item) => ({
      role: item.sender === 'ai' ? 'model' : 'user',
      parts: [{ text: item.text }],
    }));
    contents.push({ role: 'user', parts: [{ text: message.trim() }] });
    const prompt = `You are the AI productivity coach inside MY AI-OS. The selected category is ${category || 'General'}. Give practical, concise, encouraging advice and keep replies under 200 words.`;
    const reply = await generateGeminiText(contents, prompt);
    res.json({ reply, isMock: false });
  } catch (error) {
    console.error('Gemini Chat Error:', error);
    res.json({ reply: getMockChatResponse(message, category), isMock: true });
  }
});

// Career Guide Endpoint
router.post('/career-guide', async (req, res) => {
  const { interestArea } = req.body;
  if (!interestArea) return res.status(400).json({ error: 'Interest area is required' });

  if (!apiKey) {
    return res.json(getMockCareerRecommendations(interestArea));
  }

  try {
    const prompt = `You are a career development expert for SHELBY AI OS.
    Analyze this interest area: "${interestArea}".
    Generate 3 distinct career suggestions. For each, provide:
    1. Title
    2. Career Match Percentage (integer between 50 and 99)
    3. Required Skills (list of 5-7 items)
    4. Future Opportunities description
    5. A brief 2-sentence description of the role
    Also provide a short 2-sentence summary paragraph.
    Return ONLY a valid JSON object matching this schema, without any markdown backticks or explanations:
    {
      "interests": "interestArea text",
      "recommendations": [
        {
          "title": "Role Title",
          "matchPercentage": 85,
          "requiredSkills": ["SkillA", "SkillB"],
          "futureOpportunities": "Description of future",
          "description": "Short description of role"
        }
      ],
      "summary": "Overall summary paragraph"
    }`;

    const text = (await generateGeminiText([{ role: 'user', parts: [{ text: prompt }] }], 'You are a practical career development coach. Return only the requested JSON.')).trim();
    // Clean potential markdown code blocks if the model ignored instructions
    const cleanJsonText = text.replace(/^```json\s*/i, '').replace(/```$/, '').trim();
    res.json(JSON.parse(cleanJsonText));
  } catch (error) {
    console.error('Gemini Career Guide Error:', error);
    res.json({ ...getMockCareerRecommendations(interestArea), error: error.message });
  }
});

// Career Roadmap Endpoint
router.post('/roadmap', async (req, res) => {
  const { role } = req.body;
  if (!role) return res.status(400).json({ error: 'Role is required' });

  if (!apiKey) {
    return res.json(getMockRoadmap(role));
  }

  try {
    const prompt = `You are a technical education director. Build a learning roadmap for: "${role}".
    You must output four detailed roadmaps:
    1. learningRoadmap: 4 steps, each with "step" title and "details" (1-2 sentences).
    2. skillRoadmap: 4 skills, each with "name", "level" (Beginner/Intermediate/Advanced) and "duration".
    3. certificationRoadmap: 3 certifications, each with "name" and "authority".
    4. timelineRoadmap: 4 chronological checkpoints, each with "week" (e.g. Weeks 1-2) and "task".
    Return ONLY a valid JSON object matching this schema, without any markdown formatting or extra text:
    {
      "role": "role name",
      "learningRoadmap": [
        { "step": "Phase Name", "details": "Phase detail description" }
      ],
      "skillRoadmap": [
        { "name": "Skill Name", "level": "Level", "duration": "Duration" }
      ],
      "certificationRoadmap": [
        { "name": "Cert Name", "authority": "Cert Body" }
      ],
      "timelineRoadmap": [
        { "week": "Timeframe", "task": "Milestone activity" }
      ]
    }`;

    const text = (await generateGeminiText([{ role: 'user', parts: [{ text: prompt }] }], 'You are a technical learning roadmap expert. Return only the requested JSON.')).trim();
    const cleanJsonText = text.replace(/^```json\s*/i, '').replace(/```$/, '').trim();
    res.json(JSON.parse(cleanJsonText));
  } catch (error) {
    console.error('Gemini Roadmap Error:', error);
    res.json({ ...getMockRoadmap(role), error: error.message });
  }
});

export default router;

