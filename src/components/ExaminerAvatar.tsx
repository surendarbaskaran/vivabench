'use client';

import { ExaminerPanelist } from '@/lib/exams/types';

interface ExaminerAvatarProps {
  panelists: ExaminerPanelist[];
  activePanelistId: string;
  isSpeaking: boolean;
  isListening: boolean;
  isThinking: boolean;
  speakingLevel: number; // 0 to 1
}

export default function ExaminerAvatar({
  panelists,
  activePanelistId,
  isSpeaking,
  isListening,
  isThinking,
  speakingLevel,
}: ExaminerAvatarProps) {
  const active =
    panelists.find((p) => p.id === activePanelistId) || panelists[0];

  const statusText = isSpeaking
    ? 'Speaking'
    : isThinking
    ? 'Reviewing response...'
    : isListening
    ? 'Listening to you'
    : 'Awaiting your turn';

  const ringScale = isSpeaking ? 1 + speakingLevel * 0.08 : 1;

  return (
    <div className="avatar-stage" id="examiner-avatar-stage">
      <div className="avatar-hero-row">
        <div
          className={`avatar-portrait-wrap ${isSpeaking ? 'is-speaking' : ''} ${
            isListening ? 'is-listening' : ''
          }`}
          style={{
            transform: `scale(${ringScale.toFixed(3)})`,
            borderColor: isSpeaking
              ? active.toneColor
              : isListening
              ? 'var(--danger)'
              : 'var(--border-strong)',
          }}
        >
          {active.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={active.avatarUrl}
              alt={`${active.name} — ${active.role}`}
              className="avatar-portrait-img"
            />
          ) : (
            <div
              className="avatar-portrait-fallback"
              style={{ background: active.toneColor }}
            >
              <span>{active.initials}</span>
            </div>
          )}

          {/* Live Voice Cadence Overlay */}
          {isSpeaking && (
            <div className="avatar-cadence-bars" aria-hidden="true">
              {[0.55, 0.95, 0.75, 1.0, 0.6].map((mult, idx) => (
                <span
                  key={idx}
                  className="cadence-bar"
                  style={{
                    height: `${Math.max(4, Math.round(speakingLevel * 18 * mult))}px`,
                  }}
                />
              ))}
            </div>
          )}
        </div>

        <div className="avatar-info">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span className="avatar-name">{active.name}</span>
            <span
              className={`tag ${
                isSpeaking ? 'tag-accent' : isListening ? 'tag-danger' : ''
              }`}
            >
              {statusText}
            </span>
          </div>
          <div className="avatar-role">{active.role}</div>
          <div className="avatar-focus">Focus: {active.focus}</div>
        </div>
      </div>

      {/* Multi-Panelist Committee Strip (PhD Viva, Research Defense, Custom Interview, IHK, FSP) */}
      {panelists.length > 1 && (
        <div className="panelist-strip" aria-label="Examination panel members">
          {panelists.map((member) => {
            const isCurrent = member.id === active.id;
            return (
              <div
                key={member.id}
                className={`panelist-chip ${isCurrent ? 'active' : ''}`}
              >
                <span
                  className="panelist-dot"
                  style={{ background: member.toneColor }}
                >
                  {member.initials}
                </span>
                <div style={{ minWidth: 0 }}>
                  <div className="panelist-chip-name">{member.name}</div>
                  <div className="panelist-chip-role">{member.role}</div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
