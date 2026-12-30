import { ArrowDown, ArrowUpRight } from 'lucide-react';
import Film from '@/components/site/Film';
import { NoteButton } from '@/components/join/JoinPanel';
import { applicationEndpoint } from '@/lib/volunteer-application';
import RoleDirectory from '@/components/join/RoleDirectory';
import styles from './join.module.css';

const questions = [
  ['Do I need to have been on an Aram trip to apply?', 'No. We welcome first-time volunteers. Tell us what you’d like to work on and how much time you have.'],
  ['Can I apply for more than one role?', 'Yes. Select every role you’re interested in on one application. If you apply again with the same email address, the new application replaces your earlier one. Include all your roles and answers.'],
  ['What if my availability changes?', 'Tell your team as early as you can. We’ll work out together what to change or hand over.'],
  ['Are the roles paid?', 'No. These are voluntary roles. You’ll work alongside other volunteers who fit Aram around jobs, studies and family.'],
  ['When would I start?', 'You can start as soon as you’ve joined your team and completed your introduction.'],
];

function TeamNote() {
  return (
    <article className={styles.letter}>
      <p>Many of us grew up in the UK, Canada or Australia. We heard our parents talk about home. We knew less about the people our own age growing up in Sri Lanka.</p>
      <p>For years, our families helped by sending money home. We wanted to spend time with the people there and find out what we could do together.</p>
      <Film poster="/field/tea-road.webp" />
      <p>On our first trip, we were still finding our feet. We’ve kept going back, and the conversations have continued between visits. A few hours a week can go a long way when you spend them getting to know a student or planning a workshop with a teacher.</p>
      <h3>What we ask of you</h3>
      <p>We fit Aram around our jobs and studies, too. We ask you to set aside a few hours each week, follow through on what you’ve agreed and let someone know early if your plans change.</p>
      <p>If you join as a lead, you’ll decide what needs doing with your team and our partners. We’ll count on you to make a plan and see it through, even when nobody hands you a brief.</p>
      <h3>What you can expect</h3>
      <p>You’ll have a piece of work to call your own and other volunteers to learn from. We hope you’ll find people you want to keep working with long after your first project together.</p>
      <p>The Aram team</p>
    </article>
  );
}

export default function JoinPage() {
  return (
    <>
      <section className="wrap">
        <div className={styles.invitation}>
          <div>
            <p className="label">Open roles &nbsp; / &nbsp; 2026–27</p>
            <h1 className="display">Volunteer with Aram</h1>
          </div>
          <div className={styles.inviteCopy}>
            <p className="lead">You can join from where you live. You don’t need to have been on a trip. See who you’d work with and how much time each role takes.</p>
            <div className={styles.actions}>
              <a className="button" href="#roles">See open roles <ArrowDown aria-hidden size={18} /></a>
              <NoteButton><TeamNote /></NoteButton>
            </div>
          </div>
        </div>
        <div className={styles.portrait}>
          <img src="/field/cohort.webp" alt="Aram volunteers gather for a rooftop group photograph in the evening sun" width="1280" height="720" fetchPriority="high" />
        </div>
      </section>
      <RoleDirectory online={Boolean(applicationEndpoint())} />
      <section className={styles.questions} aria-label="Applying to Aram">
        <div className={`wrap ${styles.columns}`}>
          <div className={styles.aside}>
            <h2 className="title">After you apply</h2>
            <p>We aim to get back to you within a week. We’ll have a 20-minute chat about your interests and find a role together. Then we’ll introduce you to your team.</p>
            <a className="text-link" href="mailto:hello@aram.org.uk">hello@aram.org.uk <ArrowUpRight size={18} aria-hidden /></a>
          </div>
          <div className={styles.faq}>
            <h3 className="label">Frequently asked questions</h3>
            {questions.map(([question, answer]) => (
              <details key={question}>
                <summary>{question}<span className={styles.toggle} aria-hidden /></summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
