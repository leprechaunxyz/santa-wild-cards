type PublicCard = { face: number | null; matched: boolean; owner: number | null };
type Fighter = { id: number; hp: number; max: number };
type ArenaState = {
  phase: 'waiting' | 'memorize' | 'play' | 'resolve' | 'battle' | 'result';
  players: Array<{ account: string; label: string; connected: boolean }>;
  board: PublicCard[];
  recruited: number[][];
  turn: number;
  selected: number[];
  pairsFound: number;
  memorizeEndsAt: number;
  resolveAt: number;
  lastEvent: string;
  battle?: any;
  winner?: number;
};

const PAIRS = 6;
const MEMORY_MS = 10_000;
const HIDE_MISS_MS = 1_150;
const HIDE_MATCH_MS = 750;
const INTERVENTION_MS = 1_500;
const CREATURES = [
  { tag: 'boar_demon_mace', role: 'Tank', atk: 11, def: 9, hp: 130, speed: 0.8 },
  { tag: 'boar_chief', role: 'Tank', atk: 12, def: 8, hp: 120, speed: 0.8 },
  { tag: 'boar_undead_mage', role: 'Tank', atk: 11, def: 9, hp: 130, speed: 0.8 },
  { tag: 'ghost_knight_gold', role: 'Assassin', atk: 22, def: 1, hp: 80, speed: 1.3 },
  { tag: 'treant_dryad', role: 'Assassin', atk: 20, def: 2, hp: 85, speed: 1.25 },
  { tag: 'scarecrow_dark_witch', role: 'Assassin', atk: 22, def: 1, hp: 80, speed: 1.3 },
  { tag: 'ogre_club', role: 'Heavy', atk: 25, def: 4, hp: 110, speed: 0.6 },
  { tag: 'ogre_warrior_woman', role: 'Heavy', atk: 24, def: 5, hp: 105, speed: 0.65 },
  { tag: 'scarecrow_ice_warrior', role: 'Heavy', atk: 25, def: 4, hp: 110, speed: 0.6 },
  { tag: 'ogre_archer', role: 'Ranger', atk: 16, def: 2, hp: 90, speed: 1 },
  { tag: 'hela_phantom', role: 'Ranger', atk: 15, def: 3, hp: 95, speed: 1 },
  { tag: 'treant_scorpion', role: 'Ranger', atk: 16, def: 2, hp: 90, speed: 1 },
  { tag: 'fairy', role: 'Support', atk: 11, def: 3, hp: 100, speed: 1 },
  { tag: 'fairy_ice', role: 'Support', atk: 10, def: 4, hp: 100, speed: 1 },
  { tag: 'fairy_midnight', role: 'Support', atk: 11, def: 3, hp: 100, speed: 1 },
  { tag: 'fox_warrior_daggers', role: 'Agile', atk: 14, def: 1, hp: 85, speed: 1.2 },
  { tag: 'lizard_warrior_spear', role: 'Agile', atk: 13, def: 2, hp: 90, speed: 1.15 },
  { tag: 'neko_boy_demon_armor', role: 'Agile', atk: 14, def: 1, hp: 85, speed: 1.2 },
];

// This server-only offset keeps the authoritative layout out of public room state.
const deckOffset = (position: number) => (7919 + position * 7) % CREATURES.length;
const encodeDeck = (deck: number[]) => deck.map((id, i) => (id + deckOffset(i)) % CREATURES.length);
const decodeDeck = (encoded: number[]) => encoded.map((id, i) => (id - deckOffset(i) + CREATURES.length) % CREATURES.length);
const shuffled = <T,>(items: T[]): T[] => {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};
const releaseQueueAccount = async (account: string): Promise<void> => {
  await $lock('frostbound:matchmaking', async () => {
    const global = await $global.getGlobalState();
    const queue = global.frostboundQueue;
    if (!queue?.accounts?.includes(account)) return;
    const accounts = queue.accounts.filter((entry: string) => entry !== account);
    await $global.updateGlobalState({ frostboundQueue: { ...queue, accounts, reserved: accounts.length } });
  });
};
const chooseDeck = () => {
  const creatures = shuffled(CREATURES.map((_, i) => i)).slice(0, PAIRS);
  return shuffled(creatures.flatMap(id => [id, id]));
};
const isSideAccount = (state: ArenaState, side: number) => state.players[side]?.account === $sender.account;
const newRoomId = () => `Frost${Math.random().toString(36).slice(2, 12)}`;
const createBattle = (teams: number[][]): any => ({
  teams: teams.map(team => team.map(id => ({ id, hp: CREATURES[id].hp, max: CREATURES[id].hp }))),
  active: [0, 0],
  used: [[false, false, false, false], [false, false, false, false]],
  opening: teams.map(team => CREATURES[team[0]]?.role === 'Agile' && team.some(id => CREATURES[id].role === 'Heavy')),
  attacker: 0,
  nextAt: Date.now() + 1_000,
  pending: null,
  log: [],
});
const advanceFallen = (battle: any, side: number): void => {
  while (battle.active[side] < battle.teams[side].length && battle.teams[side][battle.active[side]].hp <= 0) {
    battle.active[side] += 1;
    const next = battle.teams[side][battle.active[side]];
    battle.opening[side] = !!next && CREATURES[next.id].role === 'Agile' && battle.teams[side].some((fighter: Fighter) => CREATURES[fighter.id].role === 'Heavy');
  }
};
const calculateDamage = (battle: any, attackerSide: number, defenderSide: number): number => {
  const attacker = battle.teams[attackerSide][battle.active[attackerSide]];
  const defender = battle.teams[defenderSide][battle.active[defenderSide]];
  if (!attacker || !defender) return 0;
  const source = CREATURES[attacker.id];
  const target = CREATURES[defender.id];
  let multiplier = 1;
  if (source.role === 'Heavy' && battle.opening[attackerSide]) {
    multiplier *= 1.15;
    battle.opening[attackerSide] = false;
  }
  if (target.role === 'Ranger' && battle.teams[defenderSide].some((fighter: Fighter) => fighter.hp > 0 && CREATURES[fighter.id].role === 'Tank')) multiplier *= 0.9;
  return Math.max(1, Math.round(Math.max(1, Math.round(source.atk - target.def * 0.5)) * multiplier));
};
const attackDelay = (battle: any, side: number): number => {
  const fighter = battle.teams[side][battle.active[side]];
  if (!fighter) return 300;
  let speed = CREATURES[fighter.id].speed;
  if (CREATURES[fighter.id].role === 'Assassin' && battle.teams[side].some((entry: Fighter) => entry.hp > 0 && CREATURES[entry.id].role === 'Support')) speed *= 1.1;
  return Math.max(300, Math.round(2_000 / speed - 1_500));
};
const battleWinner = (battle: any): number | null => {
  const remaining = battle.teams.map((team: Fighter[]) => team.some(fighter => fighter.hp > 0));
  if (remaining[0] && remaining[1]) return null;
  return remaining[0] ? 0 : remaining[1] ? 1 : -1;
};

export class Server {
  async ping(): Promise<string> {
    return 'pong';
  }

  async getMyAccount(): Promise<string> {
    return $sender.account;
  }

  async getRules(): Promise<{ pairs: number; cards: number; columns: number; rows: number; memoryMs: number }> {
    return { pairs: PAIRS, cards: PAIRS * 2, columns: 4, rows: 3, memoryMs: MEMORY_MS };
  }

  async getRosterSummary(): Promise<Array<{ id: string; role: string }>> {
    return CREATURES.map(({ tag, role }) => ({ id: tag, role }));
  }

  async findMatch(): Promise<string> {
    return $lock('frostbound:matchmaking', async () => {
      const global = await $global.getGlobalState();
      const queue = global.frostboundQueue || { roomId: '', reserved: 0, accounts: [], expiresAt: 0 };
      const now = Date.now();
      if (queue.roomId && queue.expiresAt > now && queue.accounts.includes($sender.account)) return queue.roomId;
      const activeUsers = queue.roomId ? await $global.countRoomUsers(queue.roomId) : 2;
      const reusable = queue.roomId && queue.expiresAt > now && queue.reserved < 2 && activeUsers < 2;
      const roomId = reusable ? queue.roomId : newRoomId();
      const accounts = reusable ? [...queue.accounts] : [];
      if (!accounts.includes($sender.account)) accounts.push($sender.account);
      const next = {
        roomId,
        reserved: Math.min(2, reusable ? queue.reserved + (accounts.includes($sender.account) && queue.accounts.includes($sender.account) ? 0 : 1) : 1),
        accounts,
        expiresAt: now + 60_000,
      };
      await $global.updateGlobalState({ frostboundQueue: next });
      return roomId;
    });
  }

  async cancelMatchmaking(): Promise<void> {
    await releaseQueueAccount($sender.account);
  }

  async onRoomCreate(roomId: string): Promise<void> {
    const initial: ArenaState = {
      phase: 'waiting', players: [], board: [], recruited: [[], []], turn: 0,
      selected: [], pairsFound: 0, memorizeEndsAt: 0, resolveAt: 0, lastEvent: 'waiting',
    };
    await $room.updateRoomState({ ...initial, roomId });
  }

  async onRoomJoin(_roomId: string, account: string): Promise<void> {
    return $lock(`frostbound:room:${_roomId}`, async () => {
    const state = await $room.getRoomState() as ArenaState;
    const existingSide = state.players.findIndex(player => player.account === account);
    if (existingSide >= 0) {
      const players = state.players.map(player => player.account === account ? { ...player, connected: true } : player);
      await $room.updateRoomState({ players, lastEvent: 'reconnected' });
      return;
    }
    if (state.phase !== 'waiting' || state.players.length >= 2) return;
    const players = [...state.players, { account, label: `Player ${state.players.length + 1}`, connected: true }];
    if (players.length < 2) {
      await $room.updateRoomState({ players });
      return;
    }
    const deck = chooseDeck();
    await $room.addCollectionItem('frostbound_private', { encodedDeck: encodeDeck(deck) }, { id: 'layout' });
    await $room.updateRoomState({
      players,
      phase: 'memorize',
      board: deck.map(id => ({ face: id, matched: false, owner: null })),
      recruited: [[], []],
      turn: 0,
      selected: [],
      pairsFound: 0,
      memorizeEndsAt: Date.now() + MEMORY_MS,
      resolveAt: 0,
      lastEvent: 'memorize',
    });
    });
  }

  async onRoomDisconnect(_roomId: string, account: string): Promise<void> {
    return $lock(`frostbound:room:${_roomId}`, async () => {
    const state = await $room.getRoomState() as ArenaState;
    const players = state.players.map(player => player.account === account ? { ...player, connected: false } : player);
    await $room.updateRoomState({ players, lastEvent: 'disconnect' });
    });
  }

  async onRoomLeave(_roomId: string, account: string): Promise<void> {
    await releaseQueueAccount(account);
    return $lock(`frostbound:room:${_roomId}`, async () => {
    const state = await $room.getRoomState() as ArenaState;
    const side = state.players.findIndex(player => player.account === account);
    if (side < 0 || state.phase === 'result') return;
    if (state.phase === 'waiting') {
      await $room.updateRoomState({ players: state.players.filter(player => player.account !== account), lastEvent: 'waiting' });
      return;
    }
    const players = state.players.map(player => player.account === account ? { ...player, connected: false } : player);
    if (state.players.length === 2 && state.phase !== 'waiting') {
      await $room.updateRoomState({ players, phase: 'result', winner: 1 - side, lastEvent: 'opponent-left' });
    } else {
      await $room.updateRoomState({ players, lastEvent: 'opponent-left' });
    }
    });
  }

  async selectCard(index: number): Promise<void> {
    return $lock(`frostbound:room:${$sender.roomId}`, async () => {
    const state = await $room.getRoomState() as ArenaState;
    if (state.phase !== 'play' || !Number.isInteger(index) || index < 0 || index >= 12) throw new Error('Invalid card selection');
    if (!isSideAccount(state, state.turn)) throw new Error('Not your turn');
    if (state.selected.length >= 2 || state.board[index].matched || state.selected.includes(index)) throw new Error('Card is unavailable');
    const secret = await $room.getCollectionItem('frostbound_private', 'layout');
    const deck = decodeDeck(secret.encodedDeck as number[]);
    const selected = [...state.selected, index];
    const board = state.board.map((card, i) => i === index ? { ...card, face: deck[index] } : card);
    if (selected.length === 1) {
      await $room.updateRoomState({ board, selected, lastEvent: 'card-selected' });
      return;
    }
    const first = selected[0];
    const match = deck[first] === deck[index];
    let recruited = state.recruited;
    let pairsFound = state.pairsFound;
    let nextBoard = board;
    if (match) {
      recruited = state.recruited.map((team, side) => side === state.turn ? [...team, deck[first]] : team);
      pairsFound += 1;
      nextBoard = board.map((card, i) => selected.includes(i) ? { ...card, matched: true, owner: state.turn } : card);
    }
    await $room.updateRoomState({
      board: nextBoard,
      recruited,
      pairsFound,
      selected,
      turn: 1 - state.turn,
      phase: 'resolve',
      resolveAt: Date.now() + (match ? HIDE_MATCH_MS : HIDE_MISS_MS),
      lastEvent: match ? 'match' : 'miss',
    });
    });
  }

  async intervene(kind: number): Promise<void> {
    return $lock(`frostbound:room:${$sender.roomId}`, async () => {
    const state = await $room.getRoomState() as ArenaState;
    const battle = state.battle;
    if (state.phase !== 'battle' || !battle?.pending || battle.pending.dueAt <= Date.now() || !Number.isInteger(kind) || kind < 0 || kind > 3) throw new Error('No intervention is available');
    const defendingSide = 1 - battle.pending.attacker;
    if (!isSideAccount(state, defendingSide)) throw new Error('Only the defending player may intervene');
    if (battle.used[defendingSide][kind]) throw new Error('Intervention already used');
    battle.used[defendingSide][kind] = true;
    const effectNames = ['block', 'parry', 'dodge', 'counter'];
    battle.log = [...battle.log.slice(-4), effectNames[kind]];
    battle.pending = null;
    battle.attacker = defendingSide;
    battle.nextAt = Date.now() + attackDelay(battle, defendingSide);
    if (kind === 3) {
      const attacker = battle.teams[1 - defendingSide][battle.active[1 - defendingSide]];
      if (attacker) attacker.hp = Math.max(0, attacker.hp - calculateDamage(battle, defendingSide, 1 - defendingSide));
      advanceFallen(battle, 1 - defendingSide);
    }
    const winner = battleWinner(battle);
    if (winner !== null) {
      await $room.updateRoomState({ phase: 'result', winner, battle, lastEvent: 'result' });
      return;
    }
    await $room.updateRoomState({ battle, lastEvent: effectNames[kind] });
    });
  }

  async $roomTick(_deltaMS: number, _roomId: string): Promise<void> {
    return $lock(`frostbound:room:${_roomId}`, async () => {
    const state = await $room.getRoomState() as ArenaState;
    const now = Date.now();
    if (state.phase === 'memorize' && now >= state.memorizeEndsAt) {
      await $room.updateRoomState({ phase: 'play', board: state.board.map(card => ({ ...card, face: null })), turn: 0, lastEvent: 'play' });
      return;
    }
    if (state.phase === 'resolve' && now >= state.resolveAt) {
      const board = state.board.map((card, index) => state.selected.includes(index) && !card.matched ? { ...card, face: null } : card);
      if (state.pairsFound === PAIRS) {
        const battle = createBattle(state.recruited);
        const immediateWinner = battleWinner(battle);
        if (immediateWinner !== null) {
          await $room.updateRoomState({ phase: 'result', board, selected: [], battle, winner: immediateWinner, lastEvent: 'result' });
        } else {
          await $room.updateRoomState({ phase: 'battle', board, selected: [], battle, lastEvent: 'battle-start' });
        }
      } else {
        await $room.updateRoomState({ phase: 'play', board, selected: [], lastEvent: 'turn' });
      }
      return;
    }
    if (state.phase !== 'battle' || !state.battle) return;
    const battle = state.battle;
    if (battle.pending && now >= battle.pending.dueAt) {
      const { attacker, defender, damage } = battle.pending;
      const target = battle.teams[defender][battle.active[defender]];
      if (target) target.hp = Math.max(0, target.hp - damage);
      battle.log = [...battle.log.slice(-4), `hit:${damage}`];
      battle.pending = null;
      advanceFallen(battle, defender);
      const winner = battleWinner(battle);
      if (winner !== null) {
        await $room.updateRoomState({ phase: 'result', battle, winner, lastEvent: 'result' });
        return;
      }
      battle.attacker = defender;
      battle.nextAt = now + attackDelay(battle, defender);
      await $room.updateRoomState({ battle, lastEvent: 'damage' });
      return;
    }
    if (!battle.pending && now >= battle.nextAt) {
      const attacker = battle.attacker;
      const defender = 1 - attacker;
      const source = battle.teams[attacker][battle.active[attacker]];
      const target = battle.teams[defender][battle.active[defender]];
      if (!source || !target) return;
      const damage = calculateDamage(battle, attacker, defender);
      battle.pending = { attacker, defender, damage, dueAt: now + INTERVENTION_MS };
      battle.log = [...battle.log.slice(-4), `telegraph:${source.id}:${damage}`];
      await $room.updateRoomState({ battle, lastEvent: 'telegraph' });
    }
    });
  }

}
