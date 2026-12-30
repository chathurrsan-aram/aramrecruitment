import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { roles } from '../src/data/roles.js';

const script = readFileSync(new URL('../google-apps-script.js', import.meta.url), 'utf8');
const keys = roles.flatMap(r => r.questions.map(q => r.id + '-' + q.id));
const candidate = {
  name: 'Website test', email: 'example@example.invalid', roles: roles.map(r => r.title),
  about: 'Why', experience: 'Experience', hours: '1-2', previousTrip: 'no',
  roleSpecific: Object.fromEntries(keys.map(k => [k, 'QA ' + k])),
};

function workbook() {
  let busy = false;
  const rows = [];
  const sheet = {
    getMaxRows: () => 1000,
    getLastRow: () => rows.length,
    getRange(row, column, height, width) {
      return {
        getDisplayValues: () => rows.slice(row - 1, row - 1 + height)
          .map(values => values.slice(column - 1, column - 1 + width)),
        setValues: ([values]) => {
          assert.ok(busy);
          assert.ok(row > 1);
          assert.equal(width, 29);
          rows[row - 1] = [...values];
        },
      };
    },
  };
  const services = {
    LockService: { getScriptLock: () => ({
      waitLock() { assert.equal(busy, false); busy = true; },
      hasLock() { return busy; },
      releaseLock() { busy = false; },
    }) },
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: text => ({ setMimeType: () => JSON.parse(text) }) },
    SpreadsheetApp: {
      getActiveSpreadsheet: () => ({ getSheetByName: name => name === '26-27 Recruitment' ? sheet : null }),
      flush() {},
    },
  };
  const { HEADERS, doPost, doGet } = vm.runInNewContext(script + '\n;({ HEADERS, doPost, doGet })', services);
  rows.push([...HEADERS]);
  return { rows, status: doGet, submit: data => doPost({ postData: { contents: JSON.stringify(data) } }) };
}

test('a confirmed application maps every field to its original column and updates on resubmission', () => {
  const { rows, submit, status } = workbook();
  assert.deepEqual(status(), { success: true });
  assert.deepEqual(submit(candidate), { success: true });
  assert.equal(rows.length, 2);
  assert.deepEqual(rows[1].slice(1), [candidate.name, candidate.email, candidate.roles.join(', '),
    'Why', 'Experience', '1-2', 'no', ...keys.map(k => 'QA ' + k)]);
  assert.deepEqual(submit({ ...candidate, email: candidate.email.toUpperCase(), about: '=example' }), { success: true });
  assert.equal(rows.length, 2);
  assert.equal(rows[1][4], "'=example");
  assert.deepEqual(status(), { success: true });
});

test('bad input and a misaligned worksheet cannot cause a false acknowledgement', () => {
  const { rows, submit, status } = workbook();
  assert.deepEqual(submit({}), { success: false });
  rows[0][3] = 'A different field';
  assert.deepEqual(status(), { success: false });
  assert.deepEqual(submit(candidate), { success: false });
  assert.equal(rows.length, 1);
});
