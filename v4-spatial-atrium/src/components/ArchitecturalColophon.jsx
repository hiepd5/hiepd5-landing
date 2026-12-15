import React, { useState } from 'react';
import { ARCHITECT_DATA, recordBetaSignal } from '../config/architectData';
import Icon from './Icons';
import { playPressPulse } from '../utils/microAudio';

export default function ArchitecturalColophon({
  data = ARCHITECT_DATA,
  onSelectAbout,
  onOpenOverview,
  onOpenFaq,
}) {
  const { owner, ui, commercial, langCode = 'vi' } = data;
  const [legalOpen, setLegalOpen] = useState(false);
  const col = ui.colophon;
  const isEn = langCode === 'en';

  return (
    <footer className="site-footer is-v10-slim" aria-label="Official Credits & Legal">
      <div className="v10-footer-bar">
        <div className="v10-footer-left">
          <button
            type="button"
            className="v10-footer-author-btn"
            onClick={() => {
              playPressPulse();
              onSelectAbout?.();
            }}
          >
            <span className="v12-footer-cube" aria-hidden="true">
              <Icon name="cube" size={12} />
            </span>
            <strong>{owner.name}</strong>
            <span className="v10-footer-sep">·</span>
            <span>{owner.domain}</span>
          </button>
        </div>

        <div className="v10-footer-right">
          <a
            href={owner.directChatUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="v10-footer-pill"
            onClick={() => recordBetaSignal('footer_direct_phone')}
          >
            <Icon name="phone" size={13} />
            <span>{owner.displayPhone}</span>
          </a>

          <a
            href="/blog/"
            className="v10-footer-pill"
            onClick={() => recordBetaSignal('footer_blog_seo')}
          >
            <Icon name="globe" size={13} />
            <span>{isEn ? 'Blog' : 'Blog SEO'}</span>
          </a>

          {onOpenFaq && (
            <button
              type="button"
              className="v10-footer-pill"
              onClick={() => {
                playPressPulse();
                onOpenFaq();
              }}
            >
              <Icon name="help" size={13} />
              <span>{isEn ? 'FAQ & Specs' : 'Hỏi đáp'}</span>
            </button>
          )}

          <button type="button" className="v10-footer-pill" onClick={onOpenOverview}>
            <Icon name="laser" size={13} />
            <span>{isEn ? '1:1 Proof' : 'Đối chứng 1:1'}</span>
          </button>

          <button
            type="button"
            className={`v10-footer-pill ${legalOpen ? 'is-open' : ''}`}
            onClick={() => {
              playPressPulse();
              setLegalOpen((v) => !v);
            }}
          >
            <span>{isEn ? 'Legal & IP' : 'Pháp lý VN 2026'}</span>
          </button>
        </div>
      </div>

      {legalOpen && (
        <div className="v10-legal-drawer">
          <div className="v10-legal-items">
            {col.sources.map((src, idx) => (
              <div key={idx} className="v10-legal-item">
                <strong>{src.k}:</strong> <span>{src.v}</span>
              </div>
            ))}
            <div className="v10-legal-item">
              <strong>Stage:</strong>{' '}
              <span>
                {(commercial?.commercialStage || 'beta_smoke_test').toUpperCase()} · MIT / Clean-IP
              </span>
            </div>
          </div>
          <p className="v10-legal-copy">{col.copyright}</p>
        </div>
      )}
    </footer>
  );
}
