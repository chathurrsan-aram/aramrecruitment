import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import initiatives from '@/data/initiatives';
import { pageMeta } from '@/lib/site';
import ProjectMedia from '@/components/initiatives/ProjectMedia';
import EasternProvince from '@/components/initiatives/EasternProvince';
import Process from './Process';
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
              <div className={styles.media}>
                {project.anchor === 'microcredit' ? <EasternProvince/> : <ProjectMedia project={project} priority story/>}
              </div>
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
        <Process kind={project.anchor} title={project.processTitle} steps={project.steps}/>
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
