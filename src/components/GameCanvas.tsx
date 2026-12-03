import Phaser from 'phaser';
import React, { useEffect, useImperativeHandle, useRef } from 'react';
import { BootScene } from '../game/scenes/BootScene';
import { GameScene, SceneBridgeCallbacks } from '../game/scenes/GameScene';
import { GameHudBridge, LevelCompletionResult, LevelId, SurfaceMaterial } from '../types/game';

export interface GameCanvasHandle {
  play: () => void;
  togglePause: () => void;
  retryWithEdits: () => void;
  reset: () => void;
  undo: () => void;
  rotateSelected: (deltaDeg: number) => void;
  removeSelected: () => void;
  setDropHeight: (h: 'low' | 'medium' | 'high') => void;
  setSurfaceChoice: (mat: SurfaceMaterial) => void;
}

interface GameCanvasProps {
  levelId: LevelId;
  onHudUpdate: (hud: GameHudBridge) => void;
  onLevelComplete: (result: LevelCompletionResult) => void;
}

export const GameCanvas = React.forwardRef<GameCanvasHandle, GameCanvasProps>(
  ({ levelId, onHudUpdate, onLevelComplete }, ref) => {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const phaserGameRef = useRef<Phaser.Game | null>(null);

    const callbacksRef = useRef<SceneBridgeCallbacks>({
      onHudUpdate,
      onLevelComplete,
    });
    callbacksRef.current = { onHudUpdate, onLevelComplete };

    useEffect(() => {
      const parent = containerRef.current;
      if (!parent) return;

      const game = new Phaser.Game({
        type: Phaser.AUTO,
        parent,
        width: 960,
        height: 540,
        backgroundColor: '#e0f2fe',
        scale: {
          mode: Phaser.Scale.FIT,
          autoCenter: Phaser.Scale.CENTER_BOTH,
        },
        physics: {
          default: 'matter',
          matter: {
            gravity: { x: 0, y: 1 },
            enableSleeping: false,
          },
        },
        scene: [BootScene, GameScene],
      });

      game.registry.set('initialLevelId', levelId);
      game.registry.set('bridgeCallbacks', {
        onHudUpdate: (hud: GameHudBridge) => callbacksRef.current.onHudUpdate(hud),
        onLevelComplete: (res: LevelCompletionResult) => callbacksRef.current.onLevelComplete(res),
      });

      phaserGameRef.current = game;

      return () => {
        game.destroy(true);
        phaserGameRef.current = null;
      };
    }, [levelId]);

    const getGameScene = (): GameScene | null => {
      const g = phaserGameRef.current;
      if (!g) return null;
      const sc = g.scene.getScene('GameScene');
      return sc && sc.scene.isActive() ? (sc as GameScene) : null;
    };

    useImperativeHandle(ref, () => ({
      play: () => getGameScene()?.playSimulation(),
      togglePause: () => getGameScene()?.togglePause(),
      retryWithEdits: () => getGameScene()?.retryWithCurrentEdits(),
      reset: () => getGameScene()?.resetLevel(),
      undo: () => getGameScene()?.undoEdit(),
      rotateSelected: (delta) => getGameScene()?.rotateSelected(delta),
      removeSelected: () => getGameScene()?.removeSelected(),
      setDropHeight: (h) => getGameScene()?.setDropHeight(h),
      setSurfaceChoice: (mat) => getGameScene()?.setSurfaceChoice(mat),
    }));

    return (
      <div
        ref={containerRef}
        className="w-full h-full flex items-center justify-center rounded-2xl overflow-hidden shadow-inner bg-sky-100"
      />
    );
  }
);

GameCanvas.displayName = 'GameCanvas';
