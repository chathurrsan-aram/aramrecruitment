import { test } from 'node:test';
import assert from 'node:assert/strict';
import { POST } from '../src/app/join/apply/route.js';
import { applicationFields, applicationEndpoint } from '../src/lib/volunteer-application.js';
import { roles } from '../src/data/roles.js';
import { readFileSync } from 'node:fs';

const url = 'https://www.aram.org.uk/join/apply';
const endpoint = 'https://script.google.com/macros/s/test-only/exec';
const data = {
  name: 'Test Form', email: 'example@example.invalid', about: 'I would like to contribute.',
  experience: 'Research', hours: '2-4', previousTrip: 'no', roles: ['Research Lead'],
  roleSpecific: { 'research-lead-research-exp': '  Survey design  ' },
};

function submit(body = data, headers = {}) {
  return POST(new Request(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  }));
}

function configure(t, target = endpoint) {
  const previous = process.env.ARAM_RECRUITMENT_WEB_APP;
  process.env.ARAM_RECRUITMENT_WEB_APP = target;
  t.after(() => {
    if (previous === undefined) delete process.env.ARAM_RECRUITMENT_WEB_APP;
    else process.env.ARAM_RECRUITMENT_WEB_APP = previous;
  });
}

test('the retired Vite deployment never receives applications', t => {
  configure(t, '');
  const old = process.env.VITE_GOOGLE_SCRIPT_URL;
  process.env.VITE_GOOGLE_SCRIPT_URL = endpoint;
  t.after(() => {
    if (old === undefined) delete process.env.VITE_GOOGLE_SCRIPT_URL;
    else process.env.VITE_GOOGLE_SCRIPT_URL = old;
  });
  assert.equal(applicationEndpoint(), null);
  process.env.ARAM_RECRUITMENT_WEB_APP = ' ' + endpoint + ' ';
  assert.equal(applicationEndpoint(), endpoint);
});

test('all role-specific prompts still map to Apps Script columns', () => {
  const script = readFileSync(new URL('../google-apps-script.js', import.meta.url), 'utf8');
  const ids = roles.flatMap(role => role.questions.map(q => role.id + '-' + q.id));
  assert.equal(new Set(roles.map(role => role.id)).size, 12);
  assert.equal(new Set(ids).size, 21);
  for (const id of ids) assert.ok(script.includes("'" + id + "'"), id);
  const roleSpecific = Object.fromEntries(ids.map(id => [id, 'yes']));
  assert.deepEqual(applicationFields({ ...data, roles: roles.map(r => r.title), roleSpecific }).roleSpecific, roleSpecific);
});

test('configuration only accepts an Apps Script deployment and fails closed when unavailable', async t => {
  configure(t, '');
  const call = t.mock.method(globalThis, 'fetch', () => { throw new Error('Unexpected outbound call'); });
  for (const target of ['', 'bad URL', 'https://example.invalid/exec', 'http://script.google.com/macros/s/test/exec']) {
    process.env.ARAM_RECRUITMENT_WEB_APP = target;
    assert.equal(applicationEndpoint(), null);
    assert.equal((await submit()).status, 503);
  }
  assert.equal(call.mock.callCount(), 0);
});

test('incomplete, cross-site, unknown and oversized answers never reach the sheet', async t => {
  configure(t);
  const call = t.mock.method(globalThis, 'fetch', () => { throw new Error('Unexpected outbound call'); });
  for (const patch of [
    { name: ' ' }, { email: 'bad' }, { hours: 'n/a' }, { experience: '' },
    { previousTrip: null }, { roles: ['Other'] }, { roles: [] }, { roles: ['Research Lead', 'Research Lead'] },
    { roleSpecific: { 'media-director-portfolio': 'not a selected role' } }, { roleSpecific: [] },
    { roleSpecific: { 'research-lead-research-exp': 'x'.repeat(2501) } },
  ]) assert.equal((await submit({ ...data, ...patch })).status, 400);
  assert.equal((await submit('{')).status, 400);
  assert.equal((await submit('x'.repeat(256001))).status, 413);
  assert.equal((await submit(data, { 'sec-fetch-site': 'cross-site' })).status, 403);
  assert.equal((await submit(data, { 'content-type': 'text/plain' })).status, 415);
  assert.equal(call.mock.callCount(), 0);
});

test('original field names, text-only values and confirmed create or update responses', async t => {
  configure(t);
  const call = t.mock.method(globalThis, 'fetch', async () =>
    Response.json({ success: true, updated: true, message: 'Private reply' }));
  const response = await submit({ ...data, name: ' =example ', extra: 'never forward' });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { success: true });
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.equal(call.mock.callCount(), 1);
  const [target, init] = call.mock.calls[0].arguments;
  assert.equal(target, endpoint);
  assert.equal(init.headers['Content-Type'], 'text/plain');
  assert.equal(init.method, 'POST');
  assert.equal(init.redirect, 'follow');
  assert.deepEqual(JSON.parse(init.body), {
    ...data, name: "'=example", roleSpecific: { 'research-lead-research-exp': 'Survey design' },
  });
});

test('failed or ambiguous writes cannot produce a false success or leak details', async t => {
  configure(t);
  const replies = [
    () => Response.json({ success: false, error: 'private' }),
    () => Response.json({ success: 'true' }),
    () => Response.json({ success: true }, { status: 500 }),
    () => new Response('Login required'),
    () => { throw new Error('Timeout'); },
  ];
  const call = t.mock.method(globalThis, 'fetch', async () => replies.shift()());
  const total = replies.length;
  for (let i = 0; i < total; i++) {
    const response = await submit();
    assert.equal(response.status, 502);
    assert.deepEqual(await response.json(), { success: false });
  }
  assert.equal(call.mock.callCount(), total);
});
