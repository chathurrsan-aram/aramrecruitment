'use client';

import { useState } from 'react';
import { ArrowRight, ArrowUpRight, Download } from 'lucide-react';
import { roles } from '@/data/roles';
import { JoinPanel } from './JoinPanel';
import ApplicationForm from './ApplicationForm';
import styles from '@/app/join/join.module.css';

const groups = [
  ['Core Leadership', 'Core leadership'],
  ['Sector Lead', 'Sector leads'],
  ['Team Lead', 'Team leads'],
];

const hours = role => role.commitment.replace('-', '–').replace('hrs/week', 'hrs / week');

function RoleProfile({ role }) {
  const { reportsTo, manages } = role.relationships;
  return (
    <article className={styles.profile}>
      <p className={styles.standfirst}>{role.shortDesc}</p>
      <dl className={styles.roleFacts}>
        <div><dt>Time</dt><dd>{hours(role)}</dd></div>
        <div><dt>Term</dt><dd>{role.term.replace('2026-2027', '2026–27')}</dd></div>
        <div><dt>Work with</dt><dd>{role.worksWith.join(', ')}</dd></div>
        <div><dt>Report to</dt><dd>{reportsTo.join(', ')}</dd></div>
        {manages.length > 0 && <div><dt>Manage</dt><dd>{manages.join(', ')}</dd></div>}
      </dl>
      <h3>About the role</h3>
      {role.aboutRole.map(text => <p key={text}>{text}</p>)}
      <h3>Responsibilities</h3>
      <ul>{role.responsibilities.map(text => <li key={text}>{text}</li>)}</ul>
      <p>{role.impact}</p>
      <h3>Skills you’ll use</h3>
      <ul>{role.skills.map(text => <li key={text}>{text}</li>)}</ul>
      <h3>What you’ll gain</h3>
      <ul>{role.whatYoullGain.map(text => <li key={text}>{text}</li>)}</ul>
    </article>
  );
}

export default function RoleDirectory({ online }) {
  const [open, setOpen] = useState(false);
  const [role, setRole] = useState(null);
  const [view, setView] = useState('profile');
  const [draft, setDraft] = useState({ roles: [] });
  const [status, setStatus] = useState('idle');

  function show(event, choice) {
    event.currentTarget.focus({ preventScroll: true });
    if (status !== 'sending') {
      setRole(choice);
      setView(choice ? 'profile' : 'apply');
      setStatus('idle');
      // Opening a different profile shouldn't add a role someone only previewed.
      if (draft.roles.length === 1 && !Object.keys(draft).some(key => key !== 'roles' && draft[key])) {
        setDraft({ roles: [] });
      }
    }
    setOpen(true);
  }

  function start() {
    if (!draft.roles.includes(role.id)) setDraft({ ...draft, roles: [...draft.roles, role.id] });
    setStatus('idle');
    setView('apply');
  }

  function sent() {
    setDraft({ roles: [] });
    setStatus('sent');
    setView('sent');
  }

  const applying = view === 'apply';
  const title = applying ? 'Apply to join Aram' : view === 'sent' ? 'Application sent' : role?.title;
  const pending = status === 'sending';
  return (
    <section className={`wrap ${styles.directory} ${styles.columns}`} id="roles" aria-labelledby="roles-heading">
      <div className={`${styles.aside} ${styles.sticky}`}>
        <h2 id="roles-heading" className="title">Open roles</h2>
        <p>Each role takes two to five hours a week. We’re especially looking for directors and sector leads.</p>
        <a className="text-link" href="/aram-roles-2026-2027.pdf" download>
          Download all roles (PDF) <Download aria-hidden size={18} />
        </a>
        <noscript>To apply, email your preferred roles and experience to <a href="mailto:hello@aram.org.uk">hello@aram.org.uk</a>.</noscript>
      </div>
      <div>
        {groups.map(([tier, group]) => {
          const positions = roles.filter(item => item.tier === tier);
          return (
            <details className={styles.group} key={tier} open>
              <summary>
                <h3 className="label">{group} <span>({positions.length})</span></h3>
                <span className={styles.toggle} aria-hidden />
              </summary>
              <ul>
                {positions.map(item => (
                  <li className={styles.position} key={item.id} id={item.id}>
                    <button
                      type="button"
                      className={styles.name}
                      onClick={event => show(event, item)}
                      aria-haspopup="dialog"
                      aria-describedby={`${item.id}-hours ${item.id}-summary`}
                    >
                      {item.title}
                    </button>
                    <noscript className={styles.name}>{item.title}</noscript>
                    <span className={styles.description} id={`${item.id}-summary`}>{item.shortDesc}</span>
                    <span className={styles.hours} id={`${item.id}-hours`}>{hours(item)}</span>
                    <ArrowUpRight aria-hidden strokeWidth={1.5} size={26} />
                  </li>
                ))}
              </ul>
            </details>
          );
        })}
        <div className={styles.general}>
          <div>
            <h3>Still deciding?</h3>
            <p>Choose a few roles you’d consider. We can talk through them together.</p>
          </div>
          <button
            type="button"
            className="button"
            onClick={event => show(event, null)}
            aria-haspopup="dialog"
          >
            Start general application <ArrowRight size={19} aria-hidden />
          </button>
        </div>
        {!open && status !== 'idle' && (
          <p role="status" className={styles.notice}>
            {pending ? 'Sending your application…' : status === 'sent'
              ? 'Application sent. Thank you for your time.'
              : 'We couldn’t confirm receipt. Your answers are still here. Reopen the form or email hello@aram.org.uk.'}
          </p>
        )}
      </div>
      <JoinPanel
        open={open}
        onDismiss={() => setOpen(false)}
        title={title}
        label={view === 'profile' ? role?.tier : 'Volunteer with Aram'}
        onBack={applying && role && !pending ? () => { setStatus('idle'); setView('profile'); } : null}
        action={view === 'profile' && role && (
          <button type="button" className="button" onClick={start}>Apply for this role <ArrowRight size={19} aria-hidden /></button>
        )}
      >
        {view === 'profile' && role && <RoleProfile role={role} />}
        {applying && (
          <ApplicationForm online={online} fromProfile={!!role} draft={draft} setDraft={setDraft} status={status} setStatus={setStatus} onSent={sent} />
        )}
        {view === 'sent' && (
          <div className={styles.confirmation}>
            <p className={styles.standfirst}>Thank you for offering your time. We aim to be in touch within a week.</p>
            <p>If you don’t hear from us, email <a href="mailto:hello@aram.org.uk">hello@aram.org.uk</a>.</p>
            <button type="button" className="button" onClick={() => setOpen(false)}>Back to roles <ArrowRight aria-hidden size={18} /></button>
          </div>
        )}
      </JoinPanel>
    </section>
  );
}
