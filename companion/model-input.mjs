// Only user/assistant history may cross the browser-to-server boundary.
export function sanitizeHistory(history) {
  return Array.isArray(history) ? history.slice(-8)
    .filter(m => m && ['user','assistant'].includes(m.role) &&
      typeof m.content === 'string' && m.content.trim())
    .map(m => ({role:m.role, content:m.content.slice(0,2000)})) : [];
}

export function modelMessages(question, history) {
  return [...sanitizeHistory(history), {role:'user', content:question}];
}

// useChat sends UI messages (parts), not the simple role/content history.
export function sdkRequest(messages) {
  if (!Array.isArray(messages) || messages.length === 0) return null;
  const turns = messages.map(m => ({
    role:m?.role,
    content:Array.isArray(m?.parts) ? m.parts
      .filter(p => p?.type === 'text' && typeof p.text === 'string')
      .map(p => p.text).join('') : ''
  }));
  const last = turns.at(-1);
  if (last.role !== 'user' || !last.content.trim()) return null;
  return {question:last.content.trim().slice(0,2000),
    history:sanitizeHistory(turns.slice(0,-1))};
}
