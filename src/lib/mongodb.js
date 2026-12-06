// MongoDB Atlas Data API helper
// Used to archive AI chat history and store exported reports
// Calls are made directly from the browser via HTTPS

const MONGODB_APP_ID = import.meta.env.VITE_MONGODB_APP_ID;
const MONGODB_API_KEY = import.meta.env.VITE_MONGODB_API_KEY;
const DATA_SOURCE = import.meta.env.VITE_MONGODB_DATA_SOURCE || 'Cluster0';
const DATABASE = import.meta.env.VITE_MONGODB_DATABASE || 'myaios_db';

const BASE_URL = `https://data.mongodb-api.com/app/${MONGODB_APP_ID}/endpoint/data/v1`;

const headers = {
  'Content-Type': 'application/json',
  'api-key': MONGODB_API_KEY,
};

// Generic helper to call MongoDB Data API
async function mongoRequest(action, collection, body = {}) {
  if (!MONGODB_APP_ID || !MONGODB_API_KEY) {
    console.warn('MongoDB Atlas not configured. Skipping Data API call.');
    return null;
  }
  try {
    const res = await fetch(`${BASE_URL}/action/${action}`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        dataSource: DATA_SOURCE,
        database: DATABASE,
        collection,
        ...body,
      }),
    });
    if (!res.ok) throw new Error(`MongoDB API error: ${res.status}`);
    return await res.json();
  } catch (err) {
    console.error('MongoDB Data API error:', err);
    return null;
  }
}

// ─── AI Chat History ───────────────────────────────────────
export async function archiveChatMessage(userId, message) {
  return mongoRequest('insertOne', 'chat_history', {
    document: {
      userId,
      ...message,
      archivedAt: new Date().toISOString(),
    },
  });
}

export async function fetchChatHistory(userId, limit = 50) {
  const res = await mongoRequest('find', 'chat_history', {
    filter: { userId },
    sort: { archivedAt: -1 },
    limit,
  });
  return res?.documents || [];
}

// ─── Reports Storage ───────────────────────────────────────
export async function saveReport(userId, report) {
  return mongoRequest('insertOne', 'reports', {
    document: {
      userId,
      ...report,
      savedAt: new Date().toISOString(),
    },
  });
}

export async function fetchReports(userId) {
  const res = await mongoRequest('find', 'reports', {
    filter: { userId },
    sort: { savedAt: -1 },
    limit: 20,
  });
  return res?.documents || [];
}

