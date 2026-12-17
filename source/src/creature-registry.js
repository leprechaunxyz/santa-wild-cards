import Assets from './assets.json';
import Text from './locales/en.json';

const roleColors = {
  Tank: 'var(--class-tank)',
  Assassin: 'var(--class-assassin)',
  Heavy: 'var(--class-heavy)',
  Ranger: 'var(--class-ranger)',
  Support: 'var(--class-support)',
  Agile: 'var(--class-agile)',
};

const entries = [
  ['boar_demon_mace', 'Tank', 11, 9, 130, .8],
  ['boar_chief', 'Tank', 12, 8, 120, .8],
  ['boar_undead_mage', 'Tank', 11, 9, 130, .8],
  ['ghost_knight_gold', 'Assassin', 22, 1, 80, 1.3],
  ['treant_dryad', 'Assassin', 20, 2, 85, 1.25],
  ['scarecrow_dark_witch', 'Assassin', 22, 1, 80, 1.3],
  ['ogre_club', 'Heavy', 25, 4, 110, .6],
  ['ogre_warrior_woman', 'Heavy', 24, 5, 105, .65],
  ['scarecrow_ice_warrior', 'Heavy', 25, 4, 110, .6],
  ['ogre_archer', 'Ranger', 16, 2, 90, 1],
  ['hela_phantom', 'Ranger', 15, 3, 95, 1],
  ['treant_scorpion', 'Ranger', 16, 2, 90, 1],
  ['fairy', 'Support', 11, 3, 100, 1],
  ['fairy_ice', 'Support', 10, 4, 100, 1],
  ['fairy_midnight', 'Support', 11, 3, 100, 1],
  ['fox_warrior_daggers', 'Agile', 14, 1, 85, 1.2],
  ['lizard_warrior_spear', 'Agile', 13, 2, 90, 1.15],
  ['neko_boy_demon_armor', 'Agile', 14, 1, 85, 1.2],
];

const creatures = entries.map(([assetTag, role, atk, def, hp, speed], index) => {
  const asset = Assets.character[assetTag];
  if (!asset) throw new Error(`Missing Nine Chronicles asset registration: ${assetTag}`);
  const metadata = asset.metadata;
  if (metadata.assetTag !== assetTag || metadata.archetype !== role) {
    throw new Error(`Creature mapping mismatch for ${assetTag}`);
  }
  const creature = [Text.creatures[assetTag], role, roleColors[role], atk, def, hp, speed];
  return Object.assign(creature, {
    id: index,
    creatureId: assetTag,
    assetTag,
    role,
    roleLabel: Text.roles[role],
    characterSprite: metadata.characterSprite,
    portraitUrl: metadata.portrait,
    battleSpriteUrl: metadata.battleSprite,
    spine: metadata.spine,
    normalization: metadata.normalization ?? { scale: 1 },
  });
});

export const CREATURES = Object.freeze(creatures);
export const ARCHETYPES = Object.freeze(['Tank', 'Assassin', 'Heavy', 'Ranger', 'Support', 'Agile']);
export default CREATURES;
