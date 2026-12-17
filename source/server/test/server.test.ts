/**
 * Example Test File
 * 
 * Test framework API:
 * - describe(name, fn) - Group tests
 * - test(name, fn) - Define test
 * - expect(value) - Assertions
 * - server.connect(sender) - Change user context
 */

describe('Server', () => {
  test('ping returns pong', async (server) => {
    const result = await server.ping();
    expect(result).toBe('pong');
  });

  test('getMyAccount returns account', async (server) => {
    const result = await server.getMyAccount();
    expect(result).toBeTruthy();
  });

  test('connect changes user', async (server) => {
    // Change to different user
    server.connect({ account: 'user-alice' });
    
    const account = await server.getMyAccount();
    expect(account).toBe('user-alice');
  });

  test('the memory rules define exactly six pairs, twelve cards, a 3 by 4 board, and ten seconds', async (server) => {
    const rules = await server.getRules();
    expect(rules.pairs).toBe(6);
    expect(rules.cards).toBe(12);
    expect(rules.columns).toBe(4);
    expect(rules.rows).toBe(3);
    expect(rules.memoryMs).toBe(10_000);
  });

  test('the Nine Chronicles roster has three approved creatures for each archetype', async (server) => {
    const roster = await server.getRosterSummary();
    const roles = ['Tank', 'Assassin', 'Heavy', 'Ranger', 'Support', 'Agile'];
    const ids = [
      'boar_demon_mace', 'boar_chief', 'boar_undead_mage',
      'ghost_knight_gold', 'treant_dryad', 'scarecrow_dark_witch',
      'ogre_club', 'ogre_warrior_woman', 'scarecrow_ice_warrior',
      'ogre_archer', 'hela_phantom', 'treant_scorpion',
      'fairy', 'fairy_ice', 'fairy_midnight',
      'fox_warrior_daggers', 'lizard_warrior_spear', 'neko_boy_demon_armor',
    ];
    expect(roster.length).toBe(18);
    for (const role of roles) expect(roster.filter(creature => creature.role === role).length).toBe(3);
    for (const id of ids) expect(roster.some(creature => creature.id === id)).toBe(true);
  });
});
