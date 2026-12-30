/**
 * @OnlyCurrentDoc
 * Aram volunteer applications. Bind this file to the private recruitment
 * workbook and publish the web app as its owner. Do not share the sheet.
 * Keep the receiver URL in the hosting environment, never in client code.
 */

const SHEET_NAME = '26-27 Recruitment';
const HEADERS = [
  'Timestamp',
  'Name',
  'Email',
  'Roles Applied For',
  'Why Aram',
  'Relevant Experience',
  'Hours/Week',
  'Attended Previous Trip',
  'Media: Portfolio Link',
  'Media: Team/Creative Leadership',
  'Finance: Budgeting/Accounting Experience',
  'Finance: Tools & Software',
  'Trip: Event/Trip Organisation Experience',
  'Trip: 2027 Improvement Ideas',
  'Healthcare: Why This Sector',
  'Healthcare: Initiative Idea',
  'SEN: Why This Sector',
  'SEN: Initiative Idea',
  'Education: Why This Sector',
  'Education: Initiative Idea',
  'Technology: Why This Sector',
  'Technology: Initiative Idea',
  'Wellbeing: Why This Sector',
  'Wellbeing: Initiative Idea',
  'Econ Dev: Why This Sector',
  'Econ Dev: Initiative Idea',
  'Research: Research/Analysis Example',
  'Socials: Social Account/Content Link',
  'Events: Event Planning Experience',
];

// In spreadsheet order, columns I through AC.
const QUESTIONS = [
  'media-director-portfolio',
  'media-director-team-experience',
  'finance-director-finance-exp',
  'finance-director-tools',
  'trip-director-2027-event-exp',
  'trip-director-2027-improvement',
  'healthcare-lead-why-sector',
  'healthcare-lead-initiative-idea',
  'sen-lead-why-sector',
  'sen-lead-initiative-idea',
  'education-lead-why-sector',
  'education-lead-initiative-idea',
  'technology-lead-why-sector',
  'technology-lead-initiative-idea',
  'wellbeing-lead-why-sector',
  'wellbeing-lead-initiative-idea',
  'economic-dev-lead-why-sector',
  'economic-dev-lead-initiative-idea',
  'research-lead-research-exp',
  'head-of-socials-social-exp',
  'events-lead-event-exp',
];

function receipt(success) {
  return ContentService.createTextOutput(JSON.stringify({ success: success }))
    .setMimeType(ContentService.MimeType.JSON);
}

function destination() {
  const workbook = SpreadsheetApp.getActiveSpreadsheet();
  const tab = workbook && workbook.getSheetByName(SHEET_NAME);
  if (!tab) throw new Error('Recruitment tab unavailable');
  const current = tab.getRange(1, 1, 1, HEADERS.length).getDisplayValues()[0];
  if (HEADERS.some((title, n) => current[n] !== title)) throw new Error('Check headings');
  return tab;
}

function cell(value) {
  const text = typeof value === 'string' ? value.trim() : '';
  return text.startsWith('=') ? "'" + text : text;
}

function buildRow(item) {
  const answers = item.roleSpecific || {};
  return [
    new Date().toISOString(), cell(item.name), cell(item.email),
    cell(item.roles.join(', ')), cell(item.about), cell(item.experience),
    cell(item.hours), cell(item.previousTrip),
    ...QUESTIONS.map(key => cell(answers[key])),
  ];
}

function doPost(event) {
  const lock = LockService.getScriptLock();
  try {
    if (!event || !event.postData || event.postData.contents.length > 256000) return receipt(false);
    const item = JSON.parse(event.postData.contents);
    if (!item || !cell(item.name) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cell(item.email)) ||
        !Array.isArray(item.roles) || !item.roles.length || item.roles.length > 12 ||
        !cell(item.about) || !cell(item.experience) ||
        !['1-2', '2-4', '4-6', '6+'].includes(item.hours) ||
        !['yes', 'no'].includes(item.previousTrip)) return receipt(false);
    const row = buildRow(item);
    if (row.some(value => value.length > 6500)) return receipt(false);

    lock.waitLock(8000);
    const sheet = destination();
    const last = sheet.getLastRow();
    const emails = last > 1 ? sheet.getRange(2, 3, last - 1, 1).getDisplayValues() : [];
    const match = emails.findIndex(entry => entry[0].trim().toLowerCase() === row[2].toLowerCase());
    const index = match < 0 ? last + 1 : match + 2;
    if (index > sheet.getMaxRows()) sheet.insertRowAfter(last);
    const target = sheet.getRange(index, 1, 1, row.length);
    target.setValues([row]);
    SpreadsheetApp.flush();
    const written = target.getDisplayValues()[0];
    return receipt(written[0] === row[0] && written[2] === row[2]);
  } catch {
    return receipt(false);
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

// Health checks never return names, responses, contact details or the row count.
function doGet() {
  try {
    destination();
    return receipt(true);
  } catch {
    return receipt(false);
  }
}
