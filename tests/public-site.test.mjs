import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import test from 'node:test';

import initiatives from '../src/data/initiatives.js';
import { partners } from '../src/data/partners.js';
import { files } from '../src/data/publications.js';
import { roles } from '../src/data/roles.js';
import activities from '../src/data/tripActivities.js';
import { navigation, origin, pageMeta } from '../src/lib/site.js';

function asset(path) {
  assert.match(path, /^\/(?!\/)/);
  const file = new URL('../public' + path, import.meta.url);
  assert.ok(statSync(file).size > 0, path);
  return file;
}

function unique(values) {
  for (const value of values) assert.ok(value?.trim(), 'Missing identifier');
  assert.equal(new Set(values).size, values.length, 'Duplicate identifier');
}

test('deep links, application titles and question keys are unambiguous', () => {
  for (const list of [roles, activities, partners]) unique(list.map(item => item.id));
  unique(initiatives.map(item => item.slug));
  unique(initiatives.map(item => item.anchor));
  unique(roles.map(role => role.title));
  unique(roles.flatMap(role => role.questions.map(question => role.id + '-' + question.id)));
});

test('publications have local PDFs and matching cover images', () => {
  unique(Object.values(files));
  for (const [key, path] of Object.entries(files)) {
    const pdf = readFileSync(asset(path));
    assert.equal(pdf.toString('ascii', 0, 5), '%PDF-');
    assert.ok(pdf.subarray(-1024).includes('%%EOF'));
    asset('/field/' + key + '.webp');
  }
});

test('project clips have a still, a description and a valid MP4 container', () => {
  for (const project of initiatives.filter(item => item.image)) {
    assert.ok(project.alt.trim());
    const stem = '/field/' + project.image;
    asset(stem + '.webp');
    assert.equal(readFileSync(asset(stem + '.mp4')).toString('ascii', 4, 8), 'ftyp');
  }
});

test('navigation leads to public pages with a shared preview image and canonical URL', () => {
  unique(navigation.map(item => item.href));
  for (const { href, label } of navigation) {
    assert.ok(statSync(new URL('../src/app' + href + '/page.jsx', import.meta.url)).isFile());
    assert.doesNotMatch(href, /^\/(?:api|members|p1|ideas)(?:\/|$)/);
    const { alternates, openGraph, twitter } = pageMeta(href, label, label);
    assert.equal(new URL(alternates.canonical, origin).href, origin + href);
    assert.equal(openGraph.url, href);
    assert.equal(openGraph.images[0].url, twitter.images[0]);
    asset(openGraph.images[0].url);
  }
});
