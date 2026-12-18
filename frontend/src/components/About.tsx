import React from 'react';
import { Mail, GitBranch } from 'lucide-react';

const Github: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden><path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z"/></svg>
);
const Linkedin: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.38-1.85 3.61 0 4.28 2.38 4.28 5.47v6.27ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z"/></svg>
);
import { CREATOR, PROJECT } from '../config/creator';
import { Modal } from './GlobalFeedLeaderboard';

export const Monogram: React.FC<{ size?: number; className?: string }> = ({ size = 40, className = '' }) => (
  <div
    className={`relative grid place-items-center shrink-0 rounded-full font-mono font-bold text-ink ${className}`}
    style={{ width: size, height: size, fontSize: size * 0.34, background: 'conic-gradient(from 210deg, #9d7bff, #d4ff3a, #5cc8ff, #9d7bff)' }}
  >
    <span className="absolute inset-[2px] rounded-full bg-bone grid place-items-center">{CREATOR.initials}</span>
  </div>
);

export const CreatorLinks: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`flex flex-wrap gap-1.5 ${className}`}>
    <a className="btn" href={`mailto:${CREATOR.email}`}><Mail className="w-3.5 h-3.5" />Email</a>
    <a className="btn" href={CREATOR.github} target="_blank" rel="noreferrer"><Github className="w-3.5 h-3.5" />GitHub</a>
    <a className="btn" href={CREATOR.linkedin} target="_blank" rel="noreferrer"><Linkedin className="w-3.5 h-3.5" />LinkedIn</a>
    <a className="btn" href={CREATOR.repo} target="_blank" rel="noreferrer"><GitBranch className="w-3.5 h-3.5" />Source</a>
  </div>
);

export const AboutModal: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <Modal onClose={onClose}>
    <div className="label">About this project</div>
    <h2 className="display text-4xl leading-none mt-1">Made by <span className="italic text-signal">a human</span>, for the planet</h2>

    <div className="flex items-center gap-4 mt-6">
      <Monogram size={64} />
      <div>
        <div className="display text-3xl leading-none">{CREATOR.name}</div>
        <div className="text-sm text-bone-dim mt-1">{CREATOR.focus}</div>
      </div>
    </div>

    <p className="mt-5 text-sm leading-relaxed text-bone-dim border-l-2 border-signal pl-4">
      I designed and built TerraLens end to end: the satellite imagery pipeline, the OpenCV change-detection engine, the evidence scoring, the AI investigator, and this interface. {PROJECT.thesis}
    </p>

    <div className="mt-5">
      <div className="label mb-2">Built with</div>
      <div className="flex flex-wrap gap-1.5">
        {PROJECT.stack.map((s) => <span key={s} className="font-mono text-[10px] border border-line px-2 py-1 text-bone-dim">{s}</span>)}
      </div>
    </div>

    <CreatorLinks className="mt-6" />
    <div className="font-mono text-[10px] text-mute mt-4">{CREATOR.email} · {CREATOR.education}</div>
  </Modal>
);
