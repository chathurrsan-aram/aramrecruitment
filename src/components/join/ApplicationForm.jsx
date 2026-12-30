'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { roles } from '@/data/roles';
import styles from '@/app/join/join.module.css';

const limits = { name: 200, email: 254, about: 6000, experience: 6000 };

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

function emailVersion(data, selected) {
  const lines = [
    data.name, data.email, data.roles.join(', '),
    'Why Aram', data.about, 'Relevant experience', data.experience,
    'Hours per week: ' + data.hours, 'Previous trip: ' + data.previousTrip,
  ];
  for (const role of selected) {
    for (const question of role.questions) {
      const answer = data.roleSpecific[role.id + '-' + question.id];
      if (answer) lines.push(role.title + ' · ' + question.label, answer);
    }
  }
  return lines.join('\n\n');
}

export default function ApplicationForm({ online, fromProfile, draft, setDraft, status, setStatus, onSent }) {
  const [showAll, setShowAll] = useState(!fromProfile);
  const [errors, setErrors] = useState({});
  const failure = useRef(null);
  const copy = useRef(null);
  const [emailDraft, setEmailDraft] = useState('');
  const [copied, setCopied] = useState(false);
  const selected = roles.filter(role => draft.roles.includes(role.id));
  const pending = status === 'sending';
  const choices = showAll || !selected.length ? roles : selected;

  useEffect(() => {
    if (status === 'failed') failure.current?.focus();
  }, [status]);

  useEffect(() => {
    if (emailDraft) copy.current?.focus();
  }, [emailDraft]);

  function toggleRole(id, checked) {
    if (checked) setShowAll(true);
    change('roles', checked ? draft.roles.filter(value => value !== id) : [...draft.roles, id]);
  }

  function change(name, value) {
    if (emailDraft) {
      setEmailDraft('');
      setCopied(false);
    }
    setDraft(current => ({ ...current, [name]: value }));
    if (errors[name]) setErrors(current => ({ ...current, [name]: undefined }));
    if (status === 'failed') setStatus('idle');
  }

  function field(name, required = true) {
    return {
      id: 'apply-' + name,
      name,
      value: draft[name] || '',
      maxLength: limits[name] ?? (required ? undefined : 2500),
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
    if (!online) {
      setEmailDraft(emailVersion(payload(draft, selected), selected));
      return;
    }

    setStatus('sending');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);
    try {
      const response = await fetch('/join/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload(draft, selected)),
        signal: controller.signal,
      });
      if (!response.ok || (await response.json())?.success !== true) {
        setStatus('failed');
        return;
      }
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
        {pending ? 'Sending your application…' : 'All fields are required except the role-specific questions.'}
      </p>
      {!online && <p className={styles.byEmail}>Online submission is temporarily unavailable. You can prepare your answers here and email them to <a href="mailto:hello@aram.org.uk">hello@aram.org.uk</a>.</p>}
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
          We couldn’t confirm receipt. Your answers are still here. Please try again or email{' '}
          <a href="mailto:hello@aram.org.uk">hello@aram.org.uk</a> with your preferred roles and answers.
        </p>
      )}
      {online && (
        <div>
          <p>We keep your answers in a private Google Sheet to review your application and contact you about volunteering.</p>
          <p>Submitting again with the same email replaces your previous application. Include every role you want to apply for.</p>
        </div>
      )}
      {emailDraft ? (
        <div className={styles.byEmail}>
          <label htmlFor="email-copy">Copy your answers into an email to <a href="mailto:hello@aram.org.uk?subject=Aram%20volunteer%20application">hello@aram.org.uk</a>. Nothing has been sent yet.</label>
          <textarea id="email-copy" ref={copy} readOnly value={emailDraft} rows={7} onFocus={event => event.target.select()} />
          <button type="button" className="button" onClick={async () => {
            try { await navigator.clipboard.writeText(emailDraft); setCopied(true); }
            catch { copy.current?.focus(); copy.current?.select(); }
          }}>{copied ? 'Answers copied' : 'Copy answers'}</button>
        </div>
      ) : (
        <button type="submit" className="button" disabled={pending}>
          {pending ? 'Sending…' : online ? 'Submit application' : 'Prepare email application'} <ArrowRight size={19} aria-hidden />
        </button>
      )}
    </form>
  );
}
