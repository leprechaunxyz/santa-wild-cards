import React, { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { GameServerProvider, useGameServer } from '@agent8/gameserver';
import './audio.js';
import Text from './locales/en.json';
import Creatures from './creature-registry.js';
import { mountNavigation } from './navigation.jsx';
import './creature-scaling.js';
import { ensureSpineRuntime } from './spine-loader.js';

window.ensureSpineRuntime = ensureSpineRuntime;

function ConnectionBridge() {
  const { account, connected, connectionStatus, currentRoomId, joinRoom, leaveRoom, rsConnected, server } = useGameServer();

  useEffect(() => {
    window.RDNet = {
      account,
      connected,
      connectionStatus,
      currentRoomId,
      rsConnected,
      findMatch: async isActive => {
        const roomId = await server.remoteFunction('findMatch', [], { target: 'gs' });
        if (isActive && !isActive()) {
          await server.remoteFunction('cancelMatchmaking', [], { target: 'gs' });
          return null;
        }
        await joinRoom(roomId);
        return roomId;
      },
      selectCard: index => server.remoteFunction('selectCard', [index], { target: 'rs' }),
      intervene: kind => server.remoteFunction('intervene', [kind], { target: 'rs' }),
      cancelMatchmaking: () => server.remoteFunction('cancelMatchmaking', [], { target: 'gs' }),
      leaveRoom,
    };
    window.rdNetworkStatus?.(window.RDNet);
  }, [account, connected, connectionStatus, currentRoomId, joinRoom, leaveRoom, rsConnected, server]);

  useEffect(() => {
    if (!currentRoomId || !rsConnected) return undefined;
    const unsubscribe = server.subscribeRoomState(currentRoomId, state => {
      window.rdOnlineStateChange?.(state);
    });
    return unsubscribe;
  }, [currentRoomId, rsConnected, server]);

  return null;
}

function startApplication() {
  window.RDNavigation = mountNavigation(document.getElementById('app'));
  window.RDText = Text;
  window.RDCreatures = Creatures;
  window.dispatchEvent(new Event('rd-locale-ready'));
  createRoot(document.getElementById('network-root')).render(
    <GameServerProvider><ConnectionBridge /></GameServerProvider>,
  );
}

import('./winter-world.js')
  .catch(error => window.dispatchEvent(new ErrorEvent('error', { message: `2.5D arena failed to initialize: ${error.message}` })))
  .finally(startApplication);
