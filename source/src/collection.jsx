import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import Creatures, { ARCHETYPES } from './creature-registry.js';
import Text from './locales/en.json';
import { ensureSpineRuntime } from './spine-loader.js';

let selectedCategory = ARCHETYPES[0];
let collectionRoot = null;

function CreatureCard({ creature, slot }) {
  return <article className="card collection-card" data-creature-key={creature.assetTag}>
    <div className="collection-stack">
      <div className="collection-character-stack">
        <div className="collection-art-frame creature-art-frame" data-collection-slot={slot} data-creature-key={creature.assetTag}>
          <img
            className="px collection-creature creature-art"
            data-creature={creature.id}
            src={creature.characterSprite}
            alt=""
            onLoad={event => window.normalizeCharacterArt?.(event.currentTarget)}
          />
        </div>
      </div>
      <div className="collection-information-stack">
        <div className="collection-stats-frame">
          <div className="collection-stats">
            <span>{Text.collection.attack} <b>{creature[3]}</b></span>
            <span>{Text.collection.defense} <b>{creature[4]}</b></span>
            <span>{Text.collection.health} <b>{creature[5]}</b></span>
            <span>{Text.collection.speed} <b>{creature[6]}</b></span>
          </div>
        </div>
        <div className="collection-name-frame">
          <h3 className="collection-creature-name">{creature[0]}</h3>
        </div>
      </div>
    </div>
  </article>;
}

function CollectionPage() {
  const [category, setCategory] = useState(selectedCategory);
  const [activeCardIndex, setActiveCardIndex] = useState(0);
  const scrollRef = useRef(null);
  const creatures = useMemo(() => Creatures.filter(creature => creature[1] === category), [category]);

  useLayoutEffect(() => {
    if (!scrollRef.current) return;
    scrollRef.current.style.scrollBehavior = 'auto';
    scrollRef.current.scrollLeft = 0;
    setActiveCardIndex(0);
    requestAnimationFrame(() => {
      if (scrollRef.current) scrollRef.current.style.scrollBehavior = '';
    });
  }, [category]);

  useEffect(() => {
    let active = true;
    const frame = requestAnimationFrame(() => {
      if (!active) return;
      window.refreshCreatureArt?.();
      ensureSpineRuntime().then(ready => {
        if (active && ready) window.RDCollectionSpine?.show(creatures);
      });
    });
    return () => {
      active = false;
      cancelAnimationFrame(frame);
      window.RDCollectionSpine?.clear();
    };
  }, [category, creatures]);

  function updateActiveCard(event) {
    const track = event.currentTarget;
    const trackCenter = track.getBoundingClientRect().left + track.clientWidth / 2;
    const cards = [...track.querySelectorAll('.collection-card')];
    let closestIndex = 0;
    let closestDistance = Infinity;
    cards.forEach((card, index) => {
      const rect = card.getBoundingClientRect();
      const distance = Math.abs(rect.left + rect.width / 2 - trackCenter);
      if (distance < closestDistance) {
        closestDistance = distance;
        closestIndex = index;
      }
    });
    setActiveCardIndex(closestIndex);
  }

  function selectCategory(role) {
    if (!ARCHETYPES.includes(role)) return;
    selectedCategory = role;
    setCategory(role);
  }

  return <section className="collection-content">
    <header className="collection-header">
      <h2 className="logo">{Text.collection.title}</h2>
      <p className="collection-subtitle">{Text.collection.subtitle}</p>
      <nav className="collection-tabs" role="tablist" aria-label={Text.collection.categories}>
        {ARCHETYPES.map(role => <button
          className={`collection-tab ${role === category ? 'is-selected' : ''}`}
          type="button"
          role="tab"
          aria-selected={role === category}
          key={role}
          onClick={() => selectCategory(role)}
        >{Text.roles[role]}</button>)}
      </nav>
    </header>
    <div className="collection-scroll" ref={scrollRef} onScroll={updateActiveCard}>
      <div className="collection-grid">
        {creatures.map((creature, slot) => <CreatureCard key={creature.assetTag} creature={creature} slot={slot} />)}
      </div>
    </div>
    <footer className="collection-swipe-footer" aria-label={Text.collection.swipePosition.replace('{current}', String(activeCardIndex + 1)).replace('{total}', String(creatures.length))}>
      <span className="collection-swipe-cue" aria-hidden="true">‹</span>
      <span className="collection-swipe-hint">{Text.collection.swipeHint}</span>
      <span className="collection-swipe-cue" aria-hidden="true">›</span>
      <div className="collection-page-dots" aria-hidden="true">
        {creatures.map((creature, index) => <span className={index === activeCardIndex ? 'is-active' : ''} key={creature.assetTag} />)}
      </div>
    </footer>
  </section>;
}

export function mountCollection(container) {
  if (!container) return;
  collectionRoot?.unmount();
  collectionRoot = createRoot(container);
  collectionRoot.render(<CollectionPage />);
}

export function unmountCollection() {
  collectionRoot?.unmount();
  collectionRoot = null;
  window.RDCollectionSpine?.clear();
}
