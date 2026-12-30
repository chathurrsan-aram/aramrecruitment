import { applicationEndpoint, applicationFields } from '../../../lib/volunteer-application.js';

function result(status) {
  return Response.json({ success: status === 200 }, { status, headers: { 'Cache-Control': 'no-store' } });
}

// The browser cannot read an opaque cross-origin response. Wait for the
// existing Apps Script to confirm a write before the form clears a draft.
export async function POST(request) {
  const type = request.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
  if (type !== 'application/json') return result(415);
  if (request.headers.get('sec-fetch-site') === 'cross-site') return result(403);
  if (Number(request.headers.get('content-length')) > 256000) return result(413);

  const endpoint = applicationEndpoint();
  if (!endpoint) return result(503);

  let data;
  try {
    const raw = await request.text();
    if (raw.length > 256000) return result(413);
    data = applicationFields(JSON.parse(raw));
  } catch {
    return result(400);
  }
  if (!data) return result(400);
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify(data),
      redirect: 'follow',
      cache: 'no-store',
      signal: AbortSignal.timeout(24000),
    });
    if (response.ok && (await response.json())?.success === true) return result(200);
  } catch {
    // A timeout can happen after a save. Do not retry or log applicant data.
  }
  return result(502);
}
