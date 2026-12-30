import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import initiatives from '@/data/initiatives';
import { pageMeta } from '@/lib/site';
import ProjectMedia from '@/components/initiatives/ProjectMedia';
import Reveal from '@/components/site/Reveal';
import NextStory from '@/components/site/NextStory';
import styles from './story.module.css';

export function generateStaticParams() {
  return initiatives.map(({ slug }) => ({ slug }));
}

async function getProject(params) {
  const { slug } = await params;
  const project = initiatives.find(item => item.slug === slug);
  if (!project) notFound();
  return project;
}

export async function generateMetadata({ params }) {
  const project = await getProject(params);
  return pageMeta('/initiatives/' + project.slug, project.title, project.summary);
}

export default async function InitiativePage({ params }) {
  const project = await getProject(params);
  const next = initiatives[(initiatives.indexOf(project) + 1) % initiatives.length];
  const external = !project.href.startsWith('/');
  return (
    <>
      <article className={styles.story}>
        <div className="wrap">
          <Link className={styles.back} href="/initiatives"><ArrowLeft size={18}/> All initiatives</Link>
          <header className={styles.intro}>
            <div>
              <p className="label">{project.status}</p>
              <h1 className="display">{project.title}</h1>
              <p className="lead">{project.summary}</p>
              <p className={styles.region}>{project.region}</p>
            </div>
            <figure>
              <div className={styles.media}><ProjectMedia project={project} priority/></div>
              <figcaption>{project.caption}</figcaption>
            </figure>
          </header>
          <section className={styles.origin}>
            <div>
              <h2>{project.heading}</h2>
              {project.story.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
            </div>
            <dl>
              {project.facts.map(([term, value]) => <div key={term}><dt>{term}</dt><dd>{value}</dd></div>)}
            </dl>
          </section>
        </div>
        <section className={styles.process}>
          <div className={`wrap ${styles.steps}`}>
            <div><h2 className="title">{project.processTitle}</h2></div>
            <ol>
              {project.steps.map(([title, explanation], i) => (
                <li key={title}>
                  <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                  <Reveal><h3>{title}</h3><p>{explanation}</p></Reveal>
                </li>
              ))}
            </ol>
          </div>
        </section>
        <section className={`wrap ${styles.more}`}>
          <h2>{project.more}</h2>
          <div>
            <p>{project.closing}</p>
            {external
              ? <a className="button" href={project.href}>{project.action} <ArrowUpRight size={18}/></a>
              : <Link className="button" href={project.href}>{project.action} <ArrowRight size={18}/></Link>}
            {project.href !== '/join' && <Link className="text-link" href="/join">Join Aram <ArrowRight size={18}/></Link>}
          </div>
        </section>
      </article>
      <NextStory href={`/initiatives/${next.slug}`} label="Next project">{next.title}</NextStory>
    </>
  );
}
