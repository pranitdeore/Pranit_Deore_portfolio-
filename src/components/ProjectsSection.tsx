import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  FileText,
  GitBranch,
  X,
} from 'lucide-react';
import { WaveButton, WaveText } from './WaveElements';
import TextHighlight from '@/components/ui/text-highlight';

interface FolderPreview {
  eyebrow: string;
  headline: string;
  note: string;
}

interface FolderCardProps {
  id: string;
  title: string;
  category: string;
  image?: string;
  preview?: FolderPreview;
  kind?: 'project' | 'case-study';
  selected: boolean;
  onOpen: () => void;
}

function FolderCard({
  id,
  title,
  category,
  image,
  preview,
  kind = 'project',
  selected,
  onOpen,
}: FolderCardProps) {
  return (
    <button
      type="button"
      className="project-folder"
      data-folder-id={id}
      aria-expanded={selected}
      aria-controls="project-details-panel"
      onClick={onOpen}
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return;
        const rect = e.currentTarget.getBoundingClientRect();
        const lean = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
        e.currentTarget.style.setProperty('--folder-lean', `${lean}deg`);
      }}
      onPointerLeave={(e) => {
        e.currentTarget.style.setProperty('--folder-lean', '0deg');
      }}
    >
      <span className="sr-only">{title}</span>
      <span className="folder-scene" aria-hidden="true">
        <span className="folder-back" />
        <span className="folder-paper folder-paper-back">
          <FileText size={18} />
          <span>{kind === 'case-study' ? 'Case study overview' : 'Project overview'}</span>
          <span className="folder-paper-lines" />
        </span>
        <span className="folder-paper folder-paper-preview">
          {image ? (
            <img
              src={image}
              alt=""
              width={600}
              height={360}
              referrerPolicy="no-referrer"
            />
          ) : (
            <span className="folder-case-preview">
              <span>{preview?.eyebrow ?? title}</span>
              <strong>{preview?.headline ?? category}</strong>
              <span>{preview?.note ?? 'Project overview'}</span>
            </span>
          )}
          <span>{title}</span>
        </span>
        <span className="folder-paper folder-paper-front">
          <FileText size={18} />
          <span>{kind === 'case-study' ? 'Role, process & impact' : 'Details & source'}</span>
          <span className="folder-paper-lines" />
        </span>
        <span className="folder-front">
          <span className="folder-front-title">{title}</span>
          <span className="folder-open-icon">
            <ArrowUpRight size={20} />
          </span>
        </span>
      </span>
      <span className="folder-caption">
        <span>{category}</span>
        <span className="folder-caption-action">
          {kind === 'case-study' ? 'Read case study' : 'View project'}{' '}
          <ArrowUpRight size={15} aria-hidden="true" />
        </span>
      </span>
    </button>
  );
}

const SAFECIRCLE_APPROACH_STEPS = [
  {
    title: 'Understand the problem',
    description:
      'Identified major challenges in crowded events, including group separation, location tracking, communication difficulties, and emergency coordination.',
  },
  {
    title: 'Design the solution',
    description:
      'Designed a group-based safety application with real-time location sharing, safety-radius monitoring, smart meetup points, and emergency assistance.',
  },
  {
    title: 'Build the application',
    description:
      'Developed the application using Flutter and Dart, integrating map-based location services, GPS tracking, geofencing, and group coordination features.',
  },
  {
    title: 'Implement smart safety features',
    description:
      'Worked on safety alerts, distance monitoring, meetup coordination, and emergency SOS to improve the overall group experience.',
  },
];

const SAFECIRCLE_KEY_FEATURES = [
  {
    title: 'Real-Time Location',
    description: 'Share live GPS locations with group members.',
  },
  {
    title: 'Safety Radar',
    description:
      'Monitor the distance between group members and receive separation alerts.',
  },
  {
    title: 'Smart Meetups',
    description: 'Suggest and coordinate common meetup and arrival points.',
  },
  {
    title: 'Group Chat',
    description: 'Enable communication between connected group members.',
  },
  {
    title: 'Emergency SOS',
    description: 'Share emergency location information quickly.',
  },
  {
    title: 'Geofencing',
    description: 'Monitor predefined safety boundaries.',
  },
  {
    title: 'Offline Support Concept',
    description:
      'Explore mesh-based communication as a fallback when network connectivity is congested or unavailable.',
  },
];

function SafeCircleStudy({ active }: { active: boolean }) {
  return (
    <article
      hidden={!active}
      className="project-study jaks-case-study safecircle-study"
      aria-labelledby="safecircle-title"
    >
      <div className="case-study-overview study-content">
        <h3 id="safecircle-title">SafeCircle</h3>
        <p className="project-category">
          Technology for Togetherness · Nashik Kumbh Mela 2026
        </p>
        <p className="case-study-summary">
          Different Paths. Same Destination.{' '}
          <TextHighlight>A Safer Together.</TextHighlight>
        </p>
        <dl className="case-study-facts">
          <div>
            <dt>Role</dt>
            <dd>Core Team Member – Software Development</dd>
          </div>
          <div>
            <dt>Project Type</dt>
            <dd>Smart Safety &amp; Group Coordination System</dd>
          </div>
          <div>
            <dt>Ownership</dt>
            <dd>Concept, Design &amp; Development</dd>
          </div>
          <div>
            <dt>Stack</dt>
            <dd>Flutter · Dart · Maps API</dd>
          </div>
          <div>
            <dt>Key Tech</dt>
            <dd>GPS · Geofencing · Location Tracking</dd>
          </div>
          <div>
            <dt>Platform</dt>
            <dd>Flutter Web</dd>
          </div>
        </dl>
        <div className="project-links" style={{ marginTop: '20px' }}>
          <a
            className="text-link wave-target"
            href="https://github.com/pranitdeore"
            target="_blank"
            rel="noopener noreferrer"
          >
            <GitBranch size={15} aria-hidden="true" />{' '}
            <WaveText>GitHub</WaveText>{' '}
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </div>
      </div>

      <div className="case-study-narrative">
        <figure className="project-image image-safecircle">
          <img
            src="/safecircle-screenshot.jpg"
            alt="SafeCircle live map, safety radar, meetup spots, and emergency SOS dashboard"
            width={1024}
            height={680}
            referrerPolicy="no-referrer"
          />
        </figure>

        <section className="case-study-section" aria-labelledby="safecircle-overview-title">
          <h4 id="safecircle-overview-title">Project Overview</h4>
          <p>
            A smart group safety and coordination application designed for crowded events
            like Nashik Kumbh Mela 2026. SafeCircle helps friends and families stay
            connected through <TextHighlight>real-time location sharing</TextHighlight>,{' '}
            <TextHighlight delay={0.1}>safety-radius monitoring</TextHighlight>,{' '}
            <TextHighlight delay={0.2}>emergency SOS</TextHighlight>, and smart meetup
            coordination.
          </p>
          <p style={{ marginTop: '12px' }}>
            I contributed to developing a solution that makes group coordination easier,
            improves safety awareness, and helps people reunite quickly in crowded
            environments.
          </p>
        </section>

        <section className="case-study-section" aria-labelledby="safecircle-challenge-title">
          <h4 id="safecircle-challenge-title">The Challenge</h4>
          <p>
            During large-scale events like Kumbh Mela, managing groups in crowded
            environments becomes difficult. People can get separated, lose track of
            their group members, and face challenges finding common meeting points.
          </p>
          <p style={{ marginTop: '12px' }}>
            The goal was to develop a smart application that helps people stay connected,
            monitor group safety, and reunite without depending entirely on manual
            coordination.
          </p>
        </section>

        <section className="case-study-section" aria-labelledby="safecircle-approach-title">
          <h4 id="safecircle-approach-title">My Approach</h4>
          <ol className="case-study-delivery">
            {SAFECIRCLE_APPROACH_STEPS.map((step) => (
              <li key={step.title}>
                <h5>{step.title}</h5>
                <p>{step.description}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="case-study-section" aria-labelledby="safecircle-features-title">
          <h4 id="safecircle-features-title">Key Features</h4>
          <ul className="safecircle-features-list">
            {SAFECIRCLE_KEY_FEATURES.map((feature) => (
              <li key={feature.title}>
                <h5>{feature.title}</h5>
                <p>{feature.description}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </article>
  );
}

interface SecondaryProject {
  id: string;
  title: string;
  category: string;
  tagline: React.ReactNode;
  overview: React.ReactNode[];
  challenge?: React.ReactNode;
  facts: Array<{ label: string; value: string }>;
  stack: string[];
  github: string;
  liveUrl?: string;
  preview: FolderPreview;
}

const SECONDARY_PROJECTS: SecondaryProject[] = [
  {
    id: 'sitelens',
    title: 'SiteLens',
    category: 'Smart Website Analyzer',
    tagline: (
      <>
        Understand any website. <TextHighlight>Analyze every detail.</TextHighlight> All
        in one place.
      </>
    ),
    overview: [
      <>
        SiteLens is a Smart Website Analyzer designed to inspect and analyze public
        websites through a <TextHighlight>single, user-friendly dashboard</TextHighlight>.
      </>,
      <>
        Users simply enter a website URL, and the application analyzes various aspects of
        the website, including source code, text content, images, fonts, color palettes,
        technology stack, <TextHighlight delay={0.12}>SEO quality</TextHighlight>, and
        basic performance.
      </>,
      'The goal is to simplify website analysis by bringing multiple inspection tools together into one platform.',
    ],
    challenge: (
      <>
        Analyzing a website manually requires using multiple tools to inspect its design,{' '}
        <TextHighlight>source code</TextHighlight>, SEO structure, images, typography,
        and technical implementation.
      </>
    ),
    facts: [
      { label: 'Role', value: 'Full-Stack Project Developer' },
      { label: 'Project Type', value: 'Web Application & Website Analysis' },
      { label: 'Ownership', value: 'Project Design & Development' },
      { label: 'Frontend', value: 'React · TypeScript' },
      { label: 'Styling', value: 'Tailwind CSS' },
      { label: 'Backend', value: 'Express.js' },
      { label: 'AI Integration', value: 'Google Gemini API' },
      { label: 'Additional Tech', value: 'Next.js · Framer Motion' },
    ],
    stack: [
      'React',
      'TypeScript',
      'Tailwind CSS',
      'Express.js',
      'Google Gemini API',
      'Next.js',
      'Framer Motion',
    ],
    github: 'https://github.com/pranitdeore/SiteLens',
    liveUrl: 'https://site-lens-wine.vercel.app/',
    preview: {
      eyebrow: 'Smart Website Analyzer',
      headline: 'Analyze every detail in one place.',
      note: 'React · Express.js · Gemini API',
    },
  },
  {
    id: 'email-spam-detection',
    title: 'Email Spam Detection',
    category: 'Machine Learning & NLP',
    tagline: (
      <>
        <TextHighlight>Detect spam.</TextHighlight> Protect inboxes. Make email
        communication safer.
      </>
    ),
    overview: [
      <>
        Email Spam Detection is a machine learning project designed to automatically
        classify incoming email messages as either{' '}
        <TextHighlight>Spam or Not Spam (Ham)</TextHighlight>.
      </>,
      'The system uses Natural Language Processing (NLP) techniques to process email text, extract meaningful features, and train a machine learning model to identify spam messages.',
      <>
        I developed this project using Python and Scikit-learn, implementing
        CountVectorizer and the{' '}
        <TextHighlight delay={0.12}>Multinomial Naive Bayes</TextHighlight> algorithm to
        classify email messages automatically.
      </>,
    ],
    facts: [
      { label: 'Role', value: 'Machine Learning Developer' },
      { label: 'Project Type', value: 'Machine Learning & NLP' },
      { label: 'Ownership', value: 'Data Preprocessing to Model Development' },
      { label: 'Language', value: 'Python' },
      { label: 'Libraries', value: 'Pandas · NumPy · Scikit-learn' },
      { label: 'NLP Technique', value: 'CountVectorizer' },
      { label: 'Algorithm', value: 'Multinomial Naive Bayes' },
      { label: 'Pipeline', value: 'Scikit-learn Pipeline' },
      { label: 'Model Storage', value: 'Pickle (.pkl)' },
    ],
    stack: [
      'Python',
      'Pandas',
      'NumPy',
      'Scikit-learn',
      'CountVectorizer',
      'Multinomial Naive Bayes',
      'Pickle (.pkl)',
    ],
    github: 'https://github.com/pranitdeore/Email-spam-Detection-',
    preview: {
      eyebrow: 'ML & NLP Classifier',
      headline: 'Detect spam. Protect inboxes.',
      note: 'Python · Scikit-learn · Naive Bayes',
    },
  },
];

const FOLDERS: Array<{
  id: string;
  title: string;
  category: string;
  kind?: 'project' | 'case-study';
  image?: string;
  preview?: FolderPreview;
}> = [
  {
    id: 'safecircle',
    title: 'SafeCircle',
    category: 'Smart Safety · Nashik Kumbh Mela 2026',
    kind: 'case-study',
    image: '/safecircle-screenshot.jpg',
  },
  {
    id: 'autobrowser',
    title: 'Auto Browser',
    category: 'AI-Powered Browser Automation',
    image: '/autobrowser-github.jpg',
  },
  ...SECONDARY_PROJECTS.map(({ id, title, category, preview }) => ({
    id,
    title,
    category,
    preview,
  })),
];

export function ProjectsSection() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [autoBrowserShot, setAutoBrowserShot] = useState<'github' | 'flipkart'>('github');

  useEffect(() => {
    if (selectedId && panelRef.current) {
      panelRef.current
        .querySelectorAll<HTMLDetailsElement>('article:not([hidden]) details')
        .forEach((detailsEl) => {
          detailsEl.open = true;
        });
      panelRef.current.focus({ preventScroll: true });
      panelRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }
  }, [selectedId]);

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="projects-section wrap section-pad measure-content"
      data-sc-act="flow"
    >
      <div className="section-heading">
        <h2>
          Featured
          <br />
          Projects
        </h2>
        <a
          href="https://github.com/pranitdeore"
          target="_blank"
          rel="noopener noreferrer"
          className="text-link wave-target"
        >
          <WaveText>GitHub</WaveText> <ArrowUpRight size={18} aria-hidden="true" />
        </a>
      </div>

      <p className="projects-intro">
        <TextHighlight>Independent projects</TextHighlight> and professional work. Open a
        folder to explore a project or case study.
      </p>

      <div className="project-folder-grid">
        {FOLDERS.map((folder) => (
          <FolderCard
            key={folder.id}
            {...folder}
            selected={selectedId === folder.id}
            onOpen={() => {
              const next = folder.id;
              setSelectedId(next);
              if (next === selectedId) {
                panelRef.current?.focus({ preventScroll: true });
                panelRef.current?.scrollIntoView({
                  behavior: 'smooth',
                  block: 'start',
                });
              }
            }}
          />
        ))}
      </div>

      <div
        ref={panelRef}
        id="project-details-panel"
        className="project-details-panel"
        hidden={!selectedId}
        tabIndex={-1}
        role="region"
        aria-labelledby={selectedId ? `${selectedId}-title` : undefined}
      >
        <div className="project-panel-toolbar">
          <span>
            {selectedId === 'safecircle'
              ? 'Featured case study · Nashik Kumbh Mela 2026'
              : 'Project details'}
          </span>
          <WaveButton
            iconOnly
            className="icon-button"
            onClick={() => {
              const folderBtn = sectionRef.current?.querySelector<HTMLButtonElement>(
                `[data-folder-id="${selectedId}"]`
              );
              setSelectedId(null);
              folderBtn?.focus();
            }}
            aria-label="Close project details"
          >
            <X size={20} />
          </WaveButton>
        </div>

        <div className="project-studies">
          <SafeCircleStudy active={selectedId === 'safecircle'} />

          <article
            hidden={selectedId !== 'autobrowser'}
            className="project-study autobrowser-study"
            aria-labelledby="autobrowser-title"
          >
            <div className="project-image-link autobrowser-media-col">
              <figure className="project-image image-autobrowser">
                <img
                  src={
                    autoBrowserShot === 'github'
                      ? '/autobrowser-github.jpg'
                      : '/autobrowser-flipkart.png'
                  }
                  alt={
                    autoBrowserShot === 'github'
                      ? 'Auto Browser AI extension searching GitHub for machine learning repositories'
                      : 'Auto Browser AI side-panel navigating to Flipkart from a natural-language prompt'
                  }
                  width={autoBrowserShot === 'github' ? 1024 : 512}
                  height={autoBrowserShot === 'github' ? 480 : 860}
                  referrerPolicy="no-referrer"
                />
              </figure>
              <div
                className="route-switch autobrowser-shot-switch"
                role="group"
                aria-label="Auto Browser live screenshots"
              >
                <WaveButton
                  type="button"
                  onClick={() => setAutoBrowserShot('github')}
                  aria-pressed={autoBrowserShot === 'github'}
                >
                  GitHub ML Search
                </WaveButton>
                <WaveButton
                  type="button"
                  onClick={() => setAutoBrowserShot('flipkart')}
                  aria-pressed={autoBrowserShot === 'flipkart'}
                >
                  Flipkart Navigation
                </WaveButton>
              </div>
            </div>

            <div className="study-content">
              <h3 id="autobrowser-title">Auto Browser</h3>
              <p className="project-category">AI-Powered Browser Automation</p>
              <p className="case-study-summary" style={{ marginTop: '14px', marginBottom: '22px' }}>
                From manual browser operations to{' '}
                <TextHighlight>intelligent AI-driven automation.</TextHighlight>
              </p>

              <dl className="case-study-facts">
                <div>
                  <dt>Role</dt>
                  <dd>AI Automation Project Developer</dd>
                </div>
                <div>
                  <dt>Project Type</dt>
                  <dd>AI Agent &amp; Browser Automation</dd>
                </div>
                <div>
                  <dt>Ownership</dt>
                  <dd>Project Design &amp; Development</dd>
                </div>
                <div>
                  <dt>Stack</dt>
                  <dd>TypeScript · JavaScript · React</dd>
                </div>
                <div>
                  <dt>AI Framework</dt>
                  <dd>LangChain</dd>
                </div>
                <div>
                  <dt>Automation</dt>
                  <dd>Browser Use · Puppeteer</dd>
                </div>
                <div>
                  <dt>Frontend</dt>
                  <dd>React · Vite</dd>
                </div>
                <div>
                  <dt>Runtime</dt>
                  <dd>Node.js</dd>
                </div>
                <div>
                  <dt>Platform</dt>
                  <dd>Chrome / Edge Extension</dd>
                </div>
              </dl>

              <div className="stack-list" style={{ marginTop: '20px' }}>
                {[
                  'TypeScript',
                  'JavaScript',
                  'React',
                  'LangChain',
                  'Browser Use',
                  'Puppeteer',
                  'Vite',
                  'Node.js',
                  'Chrome / Edge Extension',
                ].map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </div>

              <div className="project-links">
                <a
                  className="text-link wave-target"
                  href="https://github.com/pranitdeore"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <GitBranch size={15} aria-hidden="true" />{' '}
                  <WaveText>GitHub</WaveText>{' '}
                  <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              </div>

              <section className="case-study-section" aria-labelledby="autobrowser-overview-title" style={{ marginTop: '24px' }}>
                <h4 id="autobrowser-overview-title">Project Overview</h4>
                <p>
                  Auto Browser is an AI-powered browser automation system designed to
                  automate everyday web-based tasks using{' '}
                  <TextHighlight>natural-language instructions</TextHighlight>.
                </p>
                <p style={{ marginTop: '12px' }}>
                  Users can simply describe what they want to accomplish, and the AI agent
                  understands the task, navigates websites, clicks buttons, fills forms,
                  collects information, and performs{' '}
                  <TextHighlight delay={0.12}>multi-step browser operations</TextHighlight>.
                </p>
                <p style={{ marginTop: '12px' }}>
                  The goal is to reduce repetitive manual browsing and make web
                  interactions faster, smarter, and more efficient.
                </p>
              </section>
            </div>
          </article>

          {SECONDARY_PROJECTS.map((proj) => (
            <article
              key={proj.id}
              hidden={selectedId !== proj.id}
              className={`project-study jaks-case-study study-${proj.id}`}
              aria-labelledby={`${proj.id}-title`}
            >
              <div className="case-study-overview study-content">
                <h3 id={`${proj.id}-title`}>{proj.title}</h3>
                <p className="project-category">{proj.category}</p>
                <p className="case-study-summary">{proj.tagline}</p>

                <dl className="case-study-facts">
                  {proj.facts.map((fact) => (
                    <div key={fact.label}>
                      <dt>{fact.label}</dt>
                      <dd>{fact.value}</dd>
                    </div>
                  ))}
                </dl>

                <div className="stack-list" style={{ marginTop: '20px' }}>
                  {proj.stack.map((tech) => (
                    <span key={tech}>{tech}</span>
                  ))}
                </div>

                <div className="project-links">
                  {proj.liveUrl && (
                    <a
                      className="text-link wave-target"
                      href={proj.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <WaveText>Live app</WaveText>{' '}
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </a>
                  )}
                  <a
                    className="text-link wave-target"
                    href={proj.github}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <GitBranch size={15} aria-hidden="true" />{' '}
                    <WaveText>GitHub repository</WaveText>{' '}
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className="case-study-narrative">
                <section
                  className="case-study-section"
                  aria-labelledby={`${proj.id}-overview-title`}
                >
                  <h4 id={`${proj.id}-overview-title`}>Project Overview</h4>
                  {proj.overview.map((paragraph, idx) => (
                    <p
                      key={idx}
                      style={idx > 0 ? { marginTop: '12px' } : undefined}
                    >
                      {paragraph}
                    </p>
                  ))}
                </section>

                {proj.challenge && (
                  <section
                    className="case-study-section"
                    aria-labelledby={`${proj.id}-challenge-title`}
                  >
                    <h4 id={`${proj.id}-challenge-title`}>The Challenge</h4>
                    <p>{proj.challenge}</p>
                  </section>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
