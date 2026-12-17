import React, { useEffect, useLayoutEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import Text from './locales/en.json';
import { mountCollection, unmountCollection } from './collection.jsx';
import './navigation.css';

const copy = Text.navigation;

if (import.meta.env.DEV) {
  window.DebugPanel.define({
    ui: {
      projectDownloadX: { value: 0, min: -48, max: 48, cssVar: '--project-download-x', unit: 'px', label: 'Project download button horizontal position' },
      projectDownloadY: { value: 0, min: -48, max: 48, cssVar: '--project-download-y', unit: 'px', label: 'Project download button vertical position' },
      projectDownloadW: { value: 320, min: 220, max: 440, cssVar: '--project-download-w', unit: 'px', label: 'Project download button width' },
      projectDownloadH: { value: 48, min: 40, max: 72, cssVar: '--project-download-h', unit: 'px', label: 'Project download button height' },
    },
  });
}

function ActionButton({ children, kind = 'secondary', className = '', ...props }) {
  const variant = kind === 'primary' ? 'btn-primary nav-primary' : 'nav-button';
  return <button className={`btn ${variant} ${className}`.trim()} type="button" {...props}>{children}</button>;
}

function PageHeading({ eyebrow, title, description }) {
  return <header className="nav-heading">
    <p className="nav-eyebrow">{eyebrow}</p>
    <h1>{title}</h1>
    {description && <p className="nav-description">{description}</p>}
  </header>;
}

function MainMenuPage({ onChoose, onLegacy }) {
  return <>
    <section className="nav-home-composition">
      <header className="nav-brand">
        <p className="nav-eyebrow">{copy.brandEyebrow}</p>
        <h1>{copy.brand}</h1>
        <p className="nav-tagline">{copy.tagline}</p>
      </header>
      <section className="nav-home-actions" aria-label={copy.mainNavigation}>
        <ActionButton kind="primary" onClick={onChoose}>{copy.play}</ActionButton>
        <div className="nav-link-row">
          <ActionButton onClick={() => onLegacy('Collection')}>{Text.ui.collection}</ActionButton>
          <ActionButton onClick={() => onLegacy('How')}>{Text.ui.howToPlay}</ActionButton>
          <ActionButton onClick={() => onLegacy('Set')}>{Text.ui.settings}</ActionButton>
        </div>
      </section>
    </section>
    <footer className="nav-home-footer">
      <span>{copy.footerLine}</span>
      {import.meta.env.DEV && <a className="btn nav-button nav-project-download" href="/__preview/download-project?v=20261215" download="SantasWildCards.zip">{copy.downloadProject}</a>}
    </footer>
  </>;
}

function ChooseMatchPage({ navigate, back, selectedMode, onSelect }) {
  const modes = [
    { route: 'ai', numeral: 'I', title: copy.singleTitle, description: copy.singleDescription, action: copy.configure },
    { route: 'local', numeral: 'II', title: copy.localTitle, description: copy.localDescription, action: copy.continue },
    { route: 'online', numeral: 'III', title: copy.onlineTitle, description: copy.onlineDescription, action: copy.continue },
  ];

  return <>
    <PageHeading eyebrow={copy.brand} title={copy.chooseTitle} description={copy.chooseDescription} />
    <section className="mode-grid" aria-label={copy.modeOptions}>
      {modes.map(mode => <button className={`mode-card mode-${mode.route} ${selectedMode === mode.route ? 'is-selected' : ''}`} type="button" key={mode.route} aria-pressed={selectedMode === mode.route} onClick={() => { onSelect(mode.route); navigate(mode.route); }}>
        <span className="mode-mark" aria-hidden="true">{mode.numeral}</span>
        <span className="mode-title">{mode.title}</span>
        <span className="mode-description">{mode.description}</span>
        <span className="mode-enter">{mode.action}</span>
      </button>)}
    </section>
    <footer className="nav-footer"><ActionButton className="page-back" onClick={back}>{Text.ui.back}</ActionButton></footer>
  </>;
}

function AiDuelPage({ difficulty, setDifficulty, format, setFormat, onBack, onStart }) {
  return <>
    <PageHeading eyebrow={copy.singleTitle} title={copy.aiTitle} description={copy.aiDescription} />
    <section className="setup-panel">
      <fieldset className="setup-group">
        <legend>{copy.difficultyHeading}</legend>
        <div className="option-row">
          {copy.difficultyLevels.map((label, index) => <button className={`option-button ${difficulty === index ? 'is-selected' : ''}`} type="button" key={label} aria-pressed={difficulty === index} onClick={() => setDifficulty(index)}>{label}</button>)}
        </div>
        <p className="setup-hint">{copy.difficultyHint}</p>
      </fieldset>
      <fieldset className="setup-group">
        <legend>{copy.formatHeading}</legend>
        <div className="option-row">
          {copy.matchFormats.map(({ value, label }) => <button className={`option-button ${format === value ? 'is-selected' : ''}`} type="button" key={value} aria-pressed={format === value} onClick={() => setFormat(value)}>{label}</button>)}
        </div>
      </fieldset>
    </section>
    <footer className="nav-footer nav-footer-actions">
      <ActionButton className="page-back" onClick={onBack}>{Text.ui.back}</ActionButton>
      <ActionButton kind="primary" onClick={onStart}>{copy.startDuel}</ActionButton>
    </footer>
  </>;
}

function DuoEntryPage({ online, onBack, onStart }) {
  const title = online ? copy.onlineTitle : copy.localTitle;
  return <>
    <PageHeading
      eyebrow={title}
      title={online ? copy.onlinePageTitle : copy.localPageTitle}
      description={online ? copy.onlinePageDescription : copy.localPageDescription}
    />
    <section className="mode-detail-panel">
      <p className="mode-detail-kicker">{online ? copy.onlineDetailKicker : copy.localDetailKicker}</p>
      <p>{online ? copy.onlineDetail : copy.localDetail}</p>
    </section>
    <footer className="nav-footer nav-footer-actions">
      <ActionButton className="page-back" onClick={onBack}>{Text.ui.back}</ActionButton>
      <ActionButton kind="primary" onClick={onStart}>{online ? copy.findOpponent : copy.startLocal}</ActionButton>
    </footer>
  </>;
}

const LEGACY_SCREENS = { collection: 'Collection', how: 'How', settings: 'Set' };
const NAV_PAGES = new Set(['home', 'choose', 'ai', 'local', 'online']);
const ROUTES = new Set([...NAV_PAGES, ...Object.keys(LEGACY_SCREENS), 'memory', 'lineup', 'battle', 'victory', 'defeat', 'results', 'matchmaking']);
const ENTRY_ROUTES = new Set([...NAV_PAGES, ...Object.keys(LEGACY_SCREENS)]);
const ROUTE_SLUGS = {
  home: 'main-menu', choose: 'choose-your-match', ai: 'ai-duel', local: 'local-duo', online: 'online-duo',
  collection: 'winter-beastiary', how: 'how-to-play', settings: 'settings', memory: 'memory-match',
  lineup: 'creature-lineup', battle: 'battle-arena', victory: 'victory', defeat: 'defeat', results: 'results', matchmaking: 'matchmaking',
};
const ROUTES_BY_SLUG = Object.fromEntries(Object.entries(ROUTE_SLUGS).map(([route, slug]) => [slug, route]));

function Navigation({ route, onNavigate, onBack, onAction }) {
  const [pendingAction, setPendingAction] = useState(null);
  const [difficulty, setDifficulty] = useState(() => window.RDGameConfig?.getDifficulty?.() ?? 1);
  const [format, setFormat] = useState(() => window.RDGameConfig?.getFormat?.() ?? 1);
  const [selectedMode, setSelectedMode] = useState(null);

  useLayoutEffect(() => {
    if (LEGACY_SCREENS[route]) {
      onAction({ type: 'legacy-screen', screen: LEGACY_SCREENS[route] });
      return;
    }
    if (pendingAction && !NAV_PAGES.has(route)) {
      onAction(pendingAction);
      setPendingAction(null);
    }
  }, [onAction, pendingAction, route]);

  const navigateToLegacy = screen => onNavigate(({ Collection: 'collection', How: 'how', Set: 'settings' })[screen]);
  const launch = mode => {
    setPendingAction({ type: 'launch', mode, difficulty, format });
    onNavigate(mode === 'online' ? 'matchmaking' : 'memory');
  };
  const setAiDifficulty = value => {
    setDifficulty(value);
    window.RDGameConfig?.setDifficulty?.(value);
  };
  const setMatchFormat = value => {
    setFormat(value);
    window.RDGameConfig?.setFormat?.(value);
  };

  if (!NAV_PAGES.has(route)) return null;

  const content = route === 'home'
    ? <MainMenuPage onChoose={() => onNavigate('choose')} onLegacy={navigateToLegacy} />
    : route === 'choose'
      ? <ChooseMatchPage navigate={onNavigate} back={onBack} selectedMode={selectedMode} onSelect={setSelectedMode} />
      : route === 'ai'
        ? <AiDuelPage difficulty={difficulty} setDifficulty={setAiDifficulty} format={format} setFormat={setMatchFormat} onBack={onBack} onStart={() => launch('ai')} />
        : <DuoEntryPage online={route === 'online'} onBack={onBack} onStart={() => launch(route === 'online' ? 'online' : 'local')} />;

  return <main className={`nav-screen nav-page-${route}`}>
    <div className="nav-frame" aria-hidden="true" />
    {content}
  </main>;
}

export function mountNavigation(container) {
  const onAction = detail => window.dispatchEvent(new CustomEvent('rd-navigation-action', { detail }));
  let requestedSlug = window.location.hash.slice(1);
  try { requestedSlug = decodeURIComponent(requestedSlug); } catch { requestedSlug = ''; }
  const requestedRoute = ROUTES_BY_SLUG[requestedSlug] || requestedSlug;
  let route = ENTRY_ROUTES.has(requestedRoute) ? requestedRoute : 'home';
  let setRouteState = null;
  let queuedRoute = null;
  const viewFor = target => NAV_PAGES.has(target) ? 'react' : 'legacy';
  const urlFor = target => `${window.location.pathname}${window.location.search}#${ROUTE_SLUGS[target] || target}`;
  const makeState = target => ({ ...(window.history.state || {}), santaWildCards: { route: target, view: viewFor(target) } });
  const ancestry = route === 'choose' ? ['home', 'choose']
    : ['ai', 'local', 'online'].includes(route) ? ['home', 'choose', route]
      : Object.hasOwn(LEGACY_SCREENS, route) ? ['home', route]
        : ['home'];
  window.history.replaceState(makeState(ancestry[0]), '', urlFor(ancestry[0]));
  for (const page of ancestry.slice(1)) window.history.pushState(makeState(page), '', urlFor(page));

  function updateRoute(target, { replace = false } = {}) {
    if (!ROUTES.has(target)) return;
    route = target;
    const state = makeState(target);
    if (replace) window.history.replaceState(state, '', urlFor(target));
    else window.history.pushState(state, '', urlFor(target));
    if (setRouteState) setRouteState(target);
    else queuedRoute = target;
  }

  function NavigationRoot() {
    const [currentRoute, setCurrentRoute] = useState(route);
    useEffect(() => {
      setRouteState = setCurrentRoute;
      if (queuedRoute) {
        setCurrentRoute(queuedRoute);
        queuedRoute = null;
      }
    }, []);
    return <Navigation route={currentRoute} onNavigate={target => updateRoute(target)} onBack={() => window.history.back()} onAction={onAction} />;
  }

  const root = createRoot(container);
  root.render(<NavigationRoot />);

  function onPopState(event) {
    const previousRoute = route;
    const target = ROUTES.has(event.state?.santaWildCards?.route) ? event.state.santaWildCards.route : 'home';
    if (window.rdNavigationBackGuard?.()) {
      window.history.pushState(makeState(previousRoute), '', urlFor(previousRoute));
      return;
    }
    if (previousRoute === 'collection' && target !== 'collection') unmountCollection();
    if (!NAV_PAGES.has(previousRoute) && NAV_PAGES.has(target)) container.replaceChildren();
    route = target;
    if (setRouteState) setRouteState(target);
    else queuedRoute = target;
  }

  window.addEventListener('popstate', onPopState);

  function showMenu() {
    if (route === 'collection') unmountCollection();
    if (!NAV_PAGES.has(route)) container.replaceChildren();
    updateRoute('home', { replace: true });
  }

  return {
    back: () => window.history.back(),
    getCurrentRoute: () => route,
    navigate: updateRoute,
    mountCollection,
    unmountCollection,
    setLegacyPage: (target, options = { replace: true }) => updateRoute(target, options),
    showMenu,
  };
}
