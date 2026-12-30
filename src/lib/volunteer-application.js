import { roles } from '../data/roles.js';

// Keep the Apps Script contract in one place. Only the server should see the deployment URL.
const catalogue = new Map(roles.map(role => [role.title, role]));
const isText = (s, max) => typeof s === 'string' && !!s.trim() && s.length <= max;
const sheetText = s => s.trim().startsWith('=') ? "'" + s.trim() : s.trim();

export function applicationEndpoint() {
  // The original Vite project and Vercel still use the first key. Resolve
  // both only in server code. The client receives a boolean, never the URL.
  const url = process.env.VITE_GOOGLE_SCRIPT_URL?.trim() ||
    process.env.NEXT_PUBLIC_GOOGLE_SCRIPT_URL?.trim();
  if (!url) return null;
  try {
    const target = new URL(url);
    return target.origin === 'https://script.google.com' &&
      !target.username && !target.password && target.pathname.endsWith('/exec') ? target.href : null;
  } catch {
    return null;
  }
}

export function applicationFields(input) {
  if (!input || !isText(input.name, 200) || !isText(input.email, 254) ||
    !/^[^\s@]+@[^\s@]+$/.test(input.email.trim()) ||
    !isText(input.about, 6000) || !isText(input.experience, 6000) ||
    !['1-2', '2-4', '4-6', '6+'].includes(input.hours) || !['yes', 'no'].includes(input.previousTrip) ||
    !Array.isArray(input.roles) || !input.roles.length || input.roles.length > roles.length ||
    new Set(input.roles).size !== input.roles.length || !input.roles.every(title => catalogue.has(title))) {
    return null;
  }

  const answers = input.roleSpecific;
  if (!answers || typeof answers !== 'object' || Array.isArray(answers)) return null;
  const roleSpecific = {};
  const permitted = new Set(input.roles.flatMap(title => {
    const role = catalogue.get(title);
    return role.questions.map(question => role.id + '-' + question.id);
  }));
  for (const [key, value] of Object.entries(answers)) {
    if (!permitted.has(key) || !isText(value, 2500)) return null;
    roleSpecific[key] = sheetText(value);
  }
  return {
    name: sheetText(input.name),
    email: sheetText(input.email),
    roles: input.roles,
    about: sheetText(input.about),
    experience: sheetText(input.experience),
    hours: input.hours,
    previousTrip: input.previousTrip,
    roleSpecific,
  };
}
