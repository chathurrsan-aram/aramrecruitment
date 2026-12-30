'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { roles } from '@/data/roles';
import styles from '@/app/join/join.module.css';

const scriptUrl = process.env.NEXT_PUBLIC_GOOGLE_SCRIPT_URL;

function validate(fields, form) {
  const errors = {};
  if (!fields.name?.trim()) errors.name = 'Enter your name.';
  if (!fields.email?.trim() || !form.elements.email.validity.valid) errors.email = 'Enter a valid email address.';
  if (!fields.roles.length) errors.roles = 'Choose at least one role you’d consider.';
  if (!fields.about?.trim()) errors.about = 'Tell us what interests you about Aram.';
  if (!fields.experience?.trim()) errors.experience = 'Tell us about your skills or experience.';
  if (!fields.hours) errors.hours = 'Choose your weekly availability.';
  if (!fields.previousTrip) errors.previousTrip = 'Choose yes or no.';
  return errors;
}

function payload(draft, selected) {
  const roleSpecific = {};
  for (const role of selected) {
    for (const question of role.questions) {
      const key = `${role.id}-${question.id}`;
      if (draft[key]?.trim()) roleSpecific[key] = draft[key].trim();
    }
  }
  return {
    name: draft.name.trim(),
    email: draft.email.trim(),
    roles: selected.map(role => role.title),
    about: draft.about.trim(),
    experience: draft.experience.trim(),
    hours: draft.hours,
    previousTrip: draft.previousTrip,
    roleSpecific,
  };
}

export default function ApplicationForm({ fromProfile, draft, setDraft, status, setStatus, onSent }) {
  const [showAll, setShowAll] = useState(!fromProfile);
  const [errors, setErrors] = useState({});
  const failure = useRef(null);
  const selected = roles.filter(role => draft.roles.includes(role.id));
  const pending = status === 'sending';
  const choices = showAll || !selected.length ? roles : selected;

  useEffect(() => {
    if (status === 'failed') failure.current?.focus();
  }, [status]);

  function toggleRole(id, checked) {
    if (checked) setShowAll(true);
    change('roles', checked ? draft.roles.filter(value => value !== id) : [...draft.roles, id]);
  }

  function change(name, value) {
    setDraft(current => ({ ...current, [name]: value }));
    if (errors[name]) setErrors(current => ({ ...current, [name]: undefined }));
    if (status === 'failed') setStatus('idle');
  }

  function field(name, required = true) {
    return {
      id: 'apply-' + name,
      name,
      value: draft[name] || '',
      onChange: event => change(name, event.target.value),
      required,
      'aria-invalid': errors[name] ? true : undefined,
      'aria-describedby': errors[name] ? 'error-' + name : undefined,
    };
  }

  function error(name) {
    return errors[name] && <p id={'error-' + name} className={styles.error}>{errors[name]}</p>;
  }

  async function submit(event) {
    event.preventDefault();
    if (pending) return;

    const form = event.currentTarget;
    const issues = validate(draft, form);
    setErrors(issues);
    const first = Object.keys(issues)[0];
    if (first) {
      requestAnimationFrame(() => form.querySelector(`[name="${first}"]`)?.focus());
      return;
    }
    if (!scriptUrl) {
      setStatus('failed');
      return;
    }

    setStatus('sending');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);
    try {
      await fetch(scriptUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify(payload(draft, selected)),
        signal: controller.signal,
      });
      onSent();
    } catch {
      setStatus('failed');
    } finally {
      clearTimeout(timer);
    }
  }

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <p role="status">
        {pending ? 'Sending your application…' : 'Allow about five minutes. One application covers all your chosen roles.'}
      </p>
      <fieldset disabled={pending} aria-busy={pending} className={styles.fields}>
        <legend className="sr-only">Your application</legend>
        <div className={styles.pair}>
          <div>
            <label htmlFor="apply-name">Name</label>
            <input type="text" autoComplete="name" {...field('name')} />
            {error('name')}
          </div>
          <div>
            <label htmlFor="apply-email">Email</label>
            <input type="email" autoComplete="email" {...field('email')} />
            {error('email')}
          </div>
        </div>
        <fieldset className={styles.options} aria-describedby={errors.roles ? 'error-roles' : undefined}>
          <legend>Choose one or more roles</legend>
          {error('roles')}
          {fromProfile && (
            <button
              type="button"
              aria-expanded={showAll}
              aria-controls="role-choices"
              disabled={!selected.length}
              onClick={() => setShowAll(!showAll)}
            >
              {showAll ? 'Show selected roles only' : 'Add another role'}
            </button>
          )}
          <div id="role-choices">
            {choices.map(role => {
              const checked = draft.roles.includes(role.id);
              return (
                <label key={role.id}>
                  <input
                    type="checkbox"
                    name="roles"
                    value={role.id}
                    checked={checked}
                    aria-invalid={errors.roles ? true : undefined}
                    aria-describedby={errors.roles ? 'error-roles' : undefined}
                    onChange={() => toggleRole(role.id, checked)}
                  />
                  {role.title}
                </label>
              );
            })}
          </div>
        </fieldset>
        <div>
          <label htmlFor="apply-about">Why does Aram interest you?</label>
          <textarea rows={3} {...field('about')} />
          {error('about')}
        </div>
        <div>
          <label htmlFor="apply-experience">What relevant experience do you bring?</label>
          <textarea rows={3} {...field('experience')} />
          {error('experience')}
        </div>
        <div className={styles.pair}>
          <div>
            <label htmlFor="apply-hours">Hours per week</label>
            <select {...field('hours')}>
              <option value="">Choose hours</option>
              <option value="1-2">1–2 hours</option>
              <option value="2-4">2–4 hours</option>
              <option value="4-6">4–6 hours</option>
              <option value="6+">6+ hours</option>
            </select>
            {error('hours')}
          </div>
          <div>
            <label htmlFor="apply-previousTrip">Been on an Aram trip?</label>
            <select {...field('previousTrip')}>
              <option value="">Choose an answer</option>
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
            {error('previousTrip')}
          </div>
        </div>
        {selected.map(role => (
          <fieldset key={role.id} className={styles.extra}>
            <legend>{role.title} <span>(optional)</span></legend>
            {role.questions.map(question => {
              const key = `${role.id}-${question.id}`;
              return (
                <div key={key}>
                  <label htmlFor={'apply-' + key}>{question.label}</label>
                  <textarea rows={3} {...field(key, false)} />
                </div>
              );
            })}
          </fieldset>
        ))}
      </fieldset>
      {status === 'failed' && (
        <p role="alert" className={styles.error} tabIndex={-1} ref={failure}>
          {scriptUrl ? 'We couldn’t send your application. Please try again or email ' : 'Online applications are temporarily unavailable. Email '}
          <a href="mailto:hello@aram.org.uk">hello@aram.org.uk</a> with your preferred roles and answers.
        </p>
      )}
      <button type="submit" className="button" disabled={pending}>
        {pending ? 'Sending…' : 'Submit application'} <ArrowRight size={19} aria-hidden />
      </button>
    </form>
  );
}
