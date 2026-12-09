import React from 'react';
import TextHighlight from '@/components/ui/text-highlight';

interface SkillGroup {
  label: string;
  short: string;
  skills: string[];
  note: string;
}

const SKILL_GROUPS: SkillGroup[] = [
  {
    label: 'AI, ML & Data Science',
    short: 'ai-ml-data-science',
    skills: [
      'Python',
      'SQL',
      'Machine Learning',
      'Data Analytics',
      'Pandas',
      'NumPy',
      'Scikit-learn',
      'NLTK',
      'Matplotlib',
      'Seaborn',
      'LLM APIs',
      'Multi-Agent Systems',
    ],
    note: 'Data Science & Machine Learning, Predictive Modeling, NLP & Analytics',
  },
  {
    label: 'Development Tools & Web',
    short: 'tools-and-web',
    skills: [
      'Git',
      'GitHub',
      'Vercel',
      'React',
      'Next.js',
      'TypeScript',
      'Tailwind CSS',
      'Vite',
      'Framer Motion',
      'Chrome Extensions',
      'IoT-Based Systems',
    ],
    note: 'Full-Stack Builds, Developer Workflows & Connected Systems',
  },
  {
    label: 'Certifications & Honors',
    short: 'certifications-achievements',
    skills: [
      'Salesforce Certified Agentforce Specialist',
      'Python & ML Intern — R3 Systems India',
      'Data Analytics Simulation — Deloitte',
      'Core Team Member — Kumbh Mela Nashik Innovation',
      '1st Year PBL Prize Winner',
      '3× Smart India Hackathon (SIH)',
    ],
    note: 'Verified Industry Credentials & Student Innovation Milestones',
  },
];

export function TechStackSection() {
  return (
    <section id="skills" className="skills-section section-pad" data-sc-act="flow">
      <div className="wrap">
        <div className="skills-heading">
          <h2>Tech Stack</h2>
          <p>
            The tools behind
            <br /> <TextHighlight>my work.</TextHighlight>
          </p>
        </div>
        <div className="skills-specimens">
          {SKILL_GROUPS.map((group) => {
            const headingId = `skills-${group.short.replaceAll(' ', '-')}`;
            return (
              <article
                key={group.label}
                className="skills-specimen"
                aria-labelledby={headingId}
              >
                <h3 id={headingId}>{group.label}</h3>
                <p className="skills-specimen-note">{group.note}</p>
                <ul className="skills-type-mosaic">
                  {group.skills.map((skill) => (
                    <li key={skill}>{skill}</li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
