import React, { useEffect, useRef, useState } from 'react';
import { buildExperienceRoadmapPath } from '../utils/portfolioLogic';
import TextHighlight from '@/components/ui/text-highlight';

export function ExperienceSection() {
  const roadmapRef = useRef<HTMLDivElement>(null);
  const [road, setRoad] = useState({ d: '', width: 1, height: 1 });

  useEffect(() => {
    const container = roadmapRef.current;
    if (!container) return;
    let disposed = false;

    const measure = () => {
      if (disposed) return;
      const rect = container.getBoundingClientRect();
      const points = Array.from(
        container.querySelectorAll<HTMLElement>('.journey-stop-marker')
      ).map((marker) => {
        const mRect = marker.getBoundingClientRect();
        return {
          x: mRect.left - rect.left + mRect.width / 2,
          y: mRect.top - rect.top + mRect.height / 2,
        };
      });
      if (points.length < 2) return;
      const isCompact = matchMedia('(max-width: 1000px)').matches;
      const d = buildExperienceRoadmapPath(points, isCompact);
      setRoad({ d, width: rect.width, height: rect.height });
    };

    const ro = new ResizeObserver(measure);
    ro.observe(container);
    container.querySelectorAll('.journey-stop').forEach((el) => ro.observe(el));

    const io = new IntersectionObserver(
      ([entry]) => {
        container.dataset.drawn = String(entry.isIntersecting);
      },
      { threshold: 0.2 }
    );
    io.observe(container);

    measure();
    document.fonts?.ready?.then(measure);

    return () => {
      disposed = true;
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return (
    <section
      id="experience"
      className="experience-section section-pad"
      data-sc-act="flow"
    >
      <div className="wrap">
        <div className="experience-heading">
          <h2>Experience.</h2>
          <p>
            <TextHighlight>Current work.</TextHighlight>
            <br /> Back to the foundations.
          </p>
        </div>

        <div className="journey-roadmap" ref={roadmapRef}>
          <svg
            className="journey-road"
            viewBox={`0 0 ${road.width} ${road.height}`}
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path className="journey-road-base" d={road.d} />
            <path
              className="journey-road-ink"
              d={road.d}
              pathLength={1}
              key={road.d}
            />
            <path
              className="journey-road-wave-glow"
              d={road.d}
              pathLength={1}
              key={`glow-${road.d}`}
            />
            <path
              className="journey-road-wave"
              d={road.d}
              pathLength={1}
              key={`wave-${road.d}`}
            />
          </svg>

          <article
            className="journey-stop journey-now"
            aria-labelledby="kintrexa-role-title"
          >
            <span className="journey-stop-marker" aria-hidden="true">
              <span />
            </span>
            <div className="journey-stop-content">
              <p className="journey-date">
                <span className="journey-current">Latest</span>
                20 Jul 2026 – 19 Aug 2026
              </p>
              <h3 id="kintrexa-role-title">
                AI &amp; Machine
                <br />
                Learning Intern
              </h3>
              <p className="journey-place">
                KinTrexa Software
                <span>Private Limited</span>
              </p>
              <p className="journey-description">
                Completed an AI &amp; Machine Learning internship at KinTrexa Software
                Private Limited.
              </p>
            </div>
          </article>

          <article
            className="journey-stop journey-freelance"
            aria-labelledby="r3-role-title"
          >
            <span className="journey-stop-marker" aria-hidden="true">
              <span />
            </span>
            <div className="journey-stop-content">
              <p className="journey-date">05 Jan 2026 – 20 Feb 2026</p>
              <h3 id="r3-role-title">
                Software Intern – Python &amp; Machine Learning
              </h3>
              <p className="journey-place">
                R3 Systems India
                <span>Private Limited</span>
              </p>
              <p className="journey-description">
                Built practical Python and Machine Learning solutions during the software
                internship.
              </p>
            </div>
          </article>

          <article
            className="journey-stop journey-masters"
            aria-labelledby="be-aids-title"
          >
            <span className="journey-stop-marker" aria-hidden="true">
              <span />
            </span>
            <div className="journey-stop-content">
              <p className="journey-date">
                <span className="journey-current">Pursuing</span>
                2023 – Expected 2027
              </p>
              <h3 id="be-aids-title">
                B.E. – Artificial Intelligence &amp; Data Science
              </h3>
              <p className="journey-place">
                SNJB College of Engineering (NAAC A+)
                <span>SPPU</span>
              </p>
              <p className="journey-description">Current CGPA: 8.5/10</p>
            </div>
          </article>

          <article
            className="journey-stop journey-internship"
            aria-labelledby="hsc-title"
          >
            <span className="journey-stop-marker" aria-hidden="true">
              <span />
            </span>
            <div className="journey-stop-content">
              <p className="journey-date">12th – PCM</p>
              <h3 id="hsc-title">HSC (12th – PCM)</h3>
              <p className="journey-place">
                Samata Vidyalay &amp; Jr. College
                <span>Tehare</span>
              </p>
              <p className="journey-description">75.85%</p>
            </div>
          </article>

          <article
            className="journey-stop journey-bachelors"
            aria-labelledby="ssc-title"
          >
            <span className="journey-stop-marker" aria-hidden="true">
              <span />
            </span>
            <div className="journey-stop-content">
              <p className="journey-date">10th Board</p>
              <h3 id="ssc-title">SSC</h3>
              <p className="journey-place">
                Z.P. Kakani Vidyalaya &amp; Jr. College
                <span>Malegaon</span>
              </p>
              <p className="journey-description">85.20%</p>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
