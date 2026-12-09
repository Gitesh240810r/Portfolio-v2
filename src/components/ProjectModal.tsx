import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, CheckCircle2, Layers, X } from 'lucide-react';
import type { CaseStudy } from '../data/portfolio';
import { ArtifactInspector } from './ArtifactInspector';

interface ProjectModalProps {
  project: CaseStudy | null;
  onClose: () => void;
  onRequestSimilar: (project: CaseStudy) => void;
}

export function ProjectModal({ project, onClose, onRequestSimilar }: ProjectModalProps) {
  const [wireframe, setWireframe] = useState(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    setWireframe(false);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project]);

  if (!project) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card">
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: '1rem',
            marginBottom: '1.5rem',
          }}
        >
          <div>
            <div className="eyebrow" style={{ color: project.accentHex }}>
              {project.client} • {project.industry} • {project.year}
            </div>
            <h3
              id="case-study-title"
              className="font-display"
              style={{
                fontSize: 'clamp(1.45rem, 2.8vw, 2.1rem)',
                margin: '0.5rem 0 0',
                lineHeight: 1.15,
              }}
            >
              {project.title}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close case study"
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '999px',
              border: '1px solid var(--border-strong)',
              background: 'rgba(127,127,127,0.1)',
              color: 'var(--text-primary)',
              display: 'grid',
              placeItems: 'center',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            <X size={18} />
          </button>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '1.5rem',
            alignItems: 'start',
          }}
        >
          <div>
            <ArtifactInspector
              shape={project.artifactShape}
              accentColor={project.accentColor}
              wireframe={wireframe}
            />
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginTop: '0.75rem',
                gap: '0.75rem',
              }}
            >
              <span
                className="font-mono"
                style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}
              >
                DRAG TO ROTATE 3D ARTIFACT
              </span>
              <button
                type="button"
                aria-pressed={wireframe}
                onClick={() => setWireframe((w) => !w)}
                className="font-mono"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.35rem 0.75rem',
                  borderRadius: '999px',
                  border: wireframe
                    ? '1px solid var(--accent)'
                    : '1px solid var(--border-strong)',
                  background: wireframe ? 'rgba(255,255,255,0.12)' : 'transparent',
                  color: wireframe ? 'var(--accent)' : 'var(--text-primary)',
                  fontSize: '0.72rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
              >
                <Layers size={13} />
                {wireframe ? 'Wireframe: On' : 'Wireframe'}
              </button>
            </div>

            <div
              style={{
                marginTop: '1.25rem',
                padding: '1rem 1.15rem',
                borderRadius: '14px',
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <div
                className="font-mono"
                style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '0.35rem' }}
              >
                HEADLINE RESULT
              </div>
              <div
                className="font-display"
                style={{ fontSize: '1.35rem', fontWeight: 700, color: project.accentHex }}
              >
                {project.headlineMetric}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
            <div>
              <h4
                className="font-mono"
                style={{
                  fontSize: '0.72rem',
                  letterSpacing: '0.12em',
                  color: 'var(--text-muted)',
                  margin: '0 0 0.4rem',
                }}
              >
                THE CHALLENGE
              </h4>
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                {project.challenge}
              </p>
            </div>

            <div>
              <h4
                className="font-mono"
                style={{
                  fontSize: '0.72rem',
                  letterSpacing: '0.12em',
                  color: 'var(--text-muted)',
                  margin: '0 0 0.4rem',
                }}
              >
                ENGINEERED SOLUTION
              </h4>
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                {project.solution}
              </p>
            </div>

            <div>
              <h4
                className="font-mono"
                style={{
                  fontSize: '0.72rem',
                  letterSpacing: '0.12em',
                  color: 'var(--text-muted)',
                  margin: '0 0 0.55rem',
                }}
              >
                MEASURABLE IMPACT
              </h4>
              <ul
                style={{
                  listStyle: 'none',
                  padding: 0,
                  margin: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.5rem',
                }}
              >
                {project.impact.map((item) => (
                  <li
                    key={item}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '0.55rem',
                      fontSize: '0.92rem',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <CheckCircle2
                      size={16}
                      style={{ color: project.accentHex, marginTop: '0.2rem', flexShrink: 0 }}
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
              {project.stack.map((tech) => (
                <span
                  key={tech}
                  className="font-mono"
                  style={{
                    fontSize: '0.72rem',
                    padding: '0.3rem 0.65rem',
                    borderRadius: '999px',
                    border: '1px solid var(--border-subtle)',
                    background: 'rgba(255,255,255,0.03)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  {tech}
                </span>
              ))}
            </div>

            <div style={{ paddingTop: '0.5rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn-primary"
                onClick={() => onRequestSimilar(project)}
              >
                Build Something Like This
                <ArrowUpRight size={17} />
              </button>
              <button type="button" className="btn-secondary" onClick={onClose}>
                Back to Portfolio
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
