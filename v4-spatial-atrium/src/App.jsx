import React, { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import SpatialHUD from './components/SpatialHUD';
import PluginShowcase from './components/PluginShowcase';
import EditorialShowcaseSections from './components/EditorialShowcaseSections';
import ArchitecturalColophon from './components/ArchitecturalColophon';
import { detectInitialLang, getLocalizedData, recordBetaSignal } from './config/architectData';

const OverviewProofDrawer = lazy(() => import('./components/OverviewProofDrawer'));

function parseIntentFromUrl() {
  if (typeof window === 'undefined') return 'render-skp';
  const rawHash = (window.location.hash || '').replace(/^#/, '').toLowerCase();
  const params = new window.URLSearchParams(window.location.search || '');
  const q = (params.get('tab') || params.get('q') || rawHash).toLowerCase();
  if (q.includes('map')) return 'mapskp';
  if (q.includes('toi-la-ai') || q.includes('about') || q.includes('hiep')) return 'about';
  return 'render-skp';
}

function intentToHash(intentId) {
  if (intentId === 'mapskp') return '#mapskp';
  if (intentId === 'about') return '#toi-la-ai';
  return '#render-skp';
}

export default function App() {
  const [lang, setLang] = useState(() => detectInitialLang());
  const [activeIntent, setActiveIntent] = useState(() => parseIntentFromUrl());
  const [hubOpen, setHubOpen] = useState(false);
  const [faqOpen, setFaqOpen] = useState(false);
  const [overviewOpen, setOverviewOpen] = useState(false);

  const data = useMemo(() => getLocalizedData(lang), [lang]);

  useEffect(() => {
    window.__hd5BootReady?.();
    document.documentElement.lang = lang;
    document.title =
      lang === 'en'
        ? 'HiepD5.com — Render SKP · MapSKP · Arch. Vuong Dac Hiep'
        : 'HiepD5.com — Render SKP · MapSKP · KTS. Vương Đắc Hiệp';
    try {
      window.localStorage.setItem('hd5_lang', lang);
    } catch {
      // ignore storage restriction
    }
  }, [lang]);

  useEffect(() => {
    try {
      const params = new window.URLSearchParams(window.location.search || '');
      const src = (params.get('src') || params.get('utm_source') || '').toLowerCase();
      if (src === 'fb_group' || src === 'hd5studio') {
        recordBetaSignal('ref_fb_group_visit', { src });
      }
    } catch {
      // ignore URLSearchParams restriction
    }
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setActiveIntent(parseIntentFromUrl());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleSelectIntent = useCallback((nextIntent) => {
    const clean =
      nextIntent === 'mapskp' || nextIntent === 'about' ? nextIntent : 'render-skp';
    setActiveIntent(clean);
    recordBetaSignal(`intent_select_${clean}`);
    try {
      window.history.replaceState(null, '', intentToHash(clean));
    } catch {
      // ignore history restriction
    }
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.target?.matches?.('input, textarea') || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === '1') handleSelectIntent('render-skp');
      else if (e.key === '2') handleSelectIntent('mapskp');
      else if (e.key === '3') handleSelectIntent('about');
      else if (e.key === '?') setFaqOpen((v) => !v);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleSelectIntent]);

  const handleToggleLang = useCallback(() => {
    setLang((prev) => (prev === 'vi' ? 'en' : 'vi'));
  }, []);

  const handleScrollTop = useCallback(() => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  }, []);

  return (
    <div className="su-blueprint-page-wrap is-v10-intent">
      <SpatialHUD
        data={data}
        lang={lang}
        activeIntent={activeIntent}
        onSelectIntent={handleSelectIntent}
        onToggleLang={handleToggleLang}
        onScrollTop={handleScrollTop}
        hubOpen={hubOpen}
        setHubOpen={setHubOpen}
        faqOpen={faqOpen}
        setFaqOpen={setFaqOpen}
        overviewOpen={overviewOpen}
        setOverviewOpen={setOverviewOpen}
      />

      {overviewOpen && (
        <Suspense fallback={null}>
          <OverviewProofDrawer
            data={data}
            lang={lang}
            onToggleLang={handleToggleLang}
            onClose={() => setOverviewOpen(false)}
          />
        </Suspense>
      )}

      <main className="scroll-driver-track is-v10-minimal">
        <PluginShowcase
          data={data}
          activeIntent={activeIntent}
          onSelectIntent={handleSelectIntent}
          onOpenOverview={() => setOverviewOpen(true)}
          faqOpen={faqOpen}
          setFaqOpen={setFaqOpen}
        />
        <EditorialShowcaseSections data={data} lang={lang} />
        <ArchitecturalColophon
          data={data}
          onSelectAbout={() => handleSelectIntent('about')}
          onOpenOverview={() => setOverviewOpen(true)}
          onOpenFaq={() => setFaqOpen(true)}
        />
      </main>
    </div>
  );
}
