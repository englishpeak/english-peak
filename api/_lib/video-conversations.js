import { readFile } from 'node:fs/promises';
import { VIDEO_CONVERSATIONS } from './video-conversations-data.js';

const shellAssets = `  <link rel="stylesheet" href="/videoconversations/styles.css">
  <script type="module" src="/videoconversations/app.js"></script>
`;

let shell;

export async function serveVideoConversationsShell(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Mount the route in the existing shell without adding it to the dashboard.
  if (!shell) {
    const index = await readFile(new URL('../../index.html', import.meta.url), 'utf8');
    shell = index.replace('<head>', '<head>\n  <base href="/">').replace('</head>', shellAssets + '</head>');
  }
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('X-Robots-Tag', 'noindex');
  return res.status(200).send(shell);
}

export function serveVideoConversationContent(lessonId, userId, res) {
  if (lessonId === undefined) {
    const conversations = VIDEO_CONVERSATIONS.map(({ id, title, level, filmDuration, topics, thumbnail }) => ({
      id, title, level, filmDuration, topics, thumbnail,
    }));
    return res.status(200).json({ userId, conversations });
  }

  if (typeof lessonId !== 'string' || !/^[1-9]\d*$/.test(lessonId)) {
    return res.status(400).json({ error: 'Invalid conversation.' });
  }
  const lesson = VIDEO_CONVERSATIONS.find(conversation => String(conversation.id) === lessonId);
  if (!lesson) return res.status(404).json({ error: 'Conversation not found.' });
  return res.status(200).json({ userId, lesson });
}
