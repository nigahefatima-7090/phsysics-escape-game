import Phaser from 'phaser';
import {
  GameHudBridge,
  LevelCompletionResult,
  LevelId,
  SimPhase,
  SurfaceMaterial,
} from '../../types/game';
import { audioManager } from '../../utils/audio';
import { DragDropManager } from '../mechanics/DragDropManager';
import { LevelManager } from '../mechanics/LevelManager';
import { SURFACE_CONFIG } from '../objects/LevelEntities';
import { PhysicsManager } from '../physics/PhysicsManager';

export interface SceneBridgeCallbacks {
  onHudUpdate: (hud: GameHudBridge) => void;
  onLevelComplete: (result: LevelCompletionResult) => void;
}

export class GameScene extends Phaser.Scene {
  private physicsMgr!: PhysicsManager;
  private dragDrop!: DragDropManager;
  private levelMgr!: LevelManager;

  private levelId: LevelId = 1;
  private phase: SimPhase = 'editing';
  private paused = false;
  private attempts = 0;
  private dropHeight: 'low' | 'medium' | 'high' = 'medium';
  private activeSurface: SurfaceMaterial = 'sand';
  private feedbackMessage = '';
  private liveReadout = '';
  private callbacks?: SceneBridgeCallbacks;

  // Saved user-edited poses right before Play is pressed so Retry preserves user setup!
  private savedWeightPoses: { id: string; x: number; y: number }[] = [];
  private savedBeamPoses: { id: string; x: number; y: number; angleDeg: number }[] = [];

  constructor() {
    super({ key: 'GameScene' });
  }

  init(data: { levelId?: LevelId; dropHeight?: 'low' | 'medium' | 'high' }) {
    this.levelId = data.levelId ?? ((this.registry.get('initialLevelId') as LevelId) || 1);
    this.dropHeight = data.dropHeight ?? 'medium';
    this.phase = 'editing';
    this.paused = false;
    this.attempts = 0;
    this.feedbackMessage = this.getInitialHintPrompt(this.levelId);
    this.liveReadout = '';
    this.callbacks = this.registry.get('bridgeCallbacks') as SceneBridgeCallbacks | undefined;
  }

  create() {
    this.physicsMgr = new PhysicsManager(this);
    this.physicsMgr.initWorld(1.0);

    this.dragDrop = new DragDropManager(this, () => this.emitHud());
    this.dragDrop.setActiveSurfaceChoice(this.activeSurface);

    this.levelMgr = new LevelManager(this, this.physicsMgr, this.dragDrop);
    this.levelMgr.buildLevel(this.levelId, this.dropHeight);

    this.setupCollisions();
    this.emitHud();
  }

  private getInitialHintPrompt(lvl: LevelId): string {
    if (lvl === 1) return 'Click the red wooden gate to remove it, then press Play!';
    if (lvl === 2) return 'Drag & rotate the ramps to guide the ball into the basket!';
    if (lvl === 3) return 'Pick a surface material and click the track pads, then press Play!';
    if (lvl === 4) return 'Drag weights onto the right side of the seesaw to balance it!';
    return 'Drag & rotate wooden beams across the cliffs and center pillar, then press Play!';
  }

  private setupCollisions() {
    this.matter.world.on('collisionstart', (event: Phaser.Physics.Matter.Events.CollisionStartEvent) => {
      if (this.phase !== 'running') return;

      for (const pair of event.pairs) {
        const la = pair.bodyA.label;
        const lb = pair.bodyB.label;
        const labels = [la, lb];

        // Collect star
        const starLabel = labels.find((l) => l.startsWith('star:'));
        if (starLabel && (labels.includes('ball') || labels.includes('explorer'))) {
          const obj = labels[0] === starLabel ? pair.bodyA : pair.bodyB;
          if (this.levelMgr.collectStarByLabel(starLabel)) {
            this.spawnBurst(obj.position.x, obj.position.y, 0xfbbf24, 14);
            this.emitHud();
          }
        }

        // Goal Basket sensor (Levels 1 & 2)
        if (labels.includes('goal_sensor') && labels.includes('ball')) {
          this.handleWin('Great job! The ball landed right in the goal basket!');
          return;
        }

        // Danger hazard (Level 3 brambles / Level 5 water)
        if (labels.includes('danger_hazard') && (labels.includes('ball') || labels.includes('explorer'))) {
          if (this.levelId === 3) {
            this.handleFail('The ball rolled too fast into the brambles! Try a rougher surface like Sand.');
          } else if (this.levelId === 5) {
            this.handleFail('Splash! The bridge collapsed or had a gap. Rest beams firmly on the cliffs and pillar!');
          }
          return;
        }

        // Gentle bounce SFX when ball hits solid surfaces
        if (labels.includes('ball') && !starLabel && !labels.includes('goal_sensor')) {
          const ball = this.levelMgr.state.ball;
          if (ball && ball.body) {
            const spd = Math.hypot((ball.body as MatterJS.BodyType).velocity.x, (ball.body as MatterJS.BodyType).velocity.y);
            if (spd > 2.2) {
              audioManager.playBounce(Math.min(1.2, spd / 7));
            }
          }
        }
      }
    });
  }

  // ===========================================================================
  // PUBLIC CONTROLS CALLED BY REACT TOOLBAR
  // ===========================================================================
  public playSimulation() {
    if (this.phase !== 'editing') return;
    this.attempts++;
    this.phase = 'running';
    this.paused = false;
    this.dragDrop.setEnabled(false);
    this.levelMgr.state.simElapsed = 0;
    this.levelMgr.state.ballStoppedTimer = 0;
    this.levelMgr.state.balanceHoldTimer = 0;
    this.levelMgr.state.explorerWalking = false;

    audioManager.playClick();

    // Level-specific simulation initialization
    const s = this.levelMgr.state;
    if (this.levelId === 2 && s.ball?.body) {
      // Gentle initial roll right off starting hill
      this.physicsMgr.setVelocity(s.ball.body as MatterJS.BodyType, 1.8, 0);
    } else if (this.levelId === 4) {
      // Save placed weight positions, unlock seesaw & weights for real torque!
      this.savedWeightPoses = s.weights
        .filter((w) => w.item.canDrag)
        .map((w) => ({ id: w.item.id, x: w.item.container.x, y: w.item.container.y }));
      for (const w of s.weights) {
        if (w.item.canDrag) {
          this.physicsMgr.setStatic(w.item.body, false);
          this.physicsMgr.setMass(w.item.body, w.massKg);
        }
      }
    } else if (this.levelId === 5) {
      // Save placed beam positions, make beams & explorer dynamic!
      this.savedBeamPoses = s.beams.map((b) => ({
        id: b.item.id,
        x: b.item.container.x,
        y: b.item.container.y,
        angleDeg: b.item.angleDeg,
      }));
      for (const b of s.beams) {
        this.physicsMgr.setStatic(b.item.body, false);
        this.physicsMgr.setMass(b.item.body, 8);
      }
      if (s.explorerBody) {
        this.physicsMgr.setStatic(s.explorerBody, false);
        this.physicsMgr.setMass(s.explorerBody, 5);
      }
    }

    this.feedbackMessage = 'Experiment running! Watch how the physics forces behave.';
    this.physicsMgr.resume();
    this.emitHud();
  }

  public togglePause() {
    if (this.phase !== 'running') return;
    this.paused = !this.paused;
    if (this.paused) this.physicsMgr.pause();
    else this.physicsMgr.resume();
    audioManager.playClick();
    this.emitHud();
  }

  public retryWithCurrentEdits() {
    this.physicsMgr.pause();
    this.phase = 'editing';
    this.paused = false;
    this.dragDrop.setEnabled(true);
    const s = this.levelMgr.state;

    // Reset Stars so player can collect them properly on this run
    for (const st of s.stars) {
      st.collected = false;
      st.sprite.setVisible(true);
    }

    if (s.ball && s.ballSpawn) {
      s.ball.setPosition(s.ballSpawn.x, s.ballSpawn.y);
      s.ball.setVelocity(0, 0);
      s.ball.setAngularVelocity(0);
      s.ball.setRotation(0);
    }

    if (this.levelId === 4 && s.seesawBody && s.seesawContainer) {
      const tilt = Phaser.Math.DegToRad(-12);
      this.physicsMgr.moveStaticBody(s.seesawBody, 480, 420, tilt);
      s.seesawContainer.setPosition(480, 420).setRotation(tilt);
      const boulder = s.weights.find((x) => x.item.id === 'left_boulder');
      if (boulder) {
        this.physicsMgr.moveStaticBody(boulder.item.body, boulder.initX, boulder.initY, tilt);
        boulder.item.container.setPosition(boulder.initX, boulder.initY).setRotation(tilt);
      }
      for (const pose of this.savedWeightPoses) {
        const w = s.weights.find((x) => x.item.id === pose.id);
        if (w) {
          this.physicsMgr.setStatic(w.item.body, true);
          this.physicsMgr.moveStaticBody(w.item.body, pose.x, pose.y, 0);
          w.item.container.setPosition(pose.x, pose.y).setRotation(0);
        }
      }
      if (s.explorerSprite) {
        this.tweens.killTweensOf(s.explorerSprite);
        s.explorerSprite.setPosition(200, 390);
      }
    }

    if (this.levelId === 5) {
      for (const pose of this.savedBeamPoses) {
        const b = s.beams.find((x) => x.item.id === pose.id);
        if (b) {
          this.physicsMgr.setStatic(b.item.body, true);
          const rad = Phaser.Math.DegToRad(pose.angleDeg);
          this.physicsMgr.moveStaticBody(b.item.body, pose.x, pose.y, rad);
          b.item.container.setPosition(pose.x, pose.y).setRotation(rad);
        }
      }
      if (s.explorerBody && s.explorerSprite) {
        this.physicsMgr.setStatic(s.explorerBody, true);
        this.physicsMgr.moveStaticBody(s.explorerBody, 130, 396, 0);
        s.explorerSprite.setPosition(130, 396);
      }
    }

    this.feedbackMessage = 'Adjust your setup and press Play to test again!';
    this.liveReadout = '';
    this.emitHud();
  }

  public resetLevel() {
    audioManager.playClick();
    this.scene.restart({ levelId: this.levelId, dropHeight: this.dropHeight });
  }

  public undoEdit() {
    if (this.dragDrop.undo()) {
      this.emitHud();
    }
  }

  public rotateSelected(deltaDeg: number) {
    this.dragDrop.rotateSelected(deltaDeg);
  }

  public removeSelected() {
    this.dragDrop.removeSelected();
  }

  public setDropHeight(height: 'low' | 'medium' | 'high') {
    if (this.levelId !== 1 || this.phase !== 'editing') return;
    this.dropHeight = height;
    audioManager.playClick();
    this.scene.restart({ levelId: 1, dropHeight: height });
  }

  public setSurfaceChoice(mat: SurfaceMaterial) {
    this.activeSurface = mat;
    this.dragDrop.setActiveSurfaceChoice(mat);
    audioManager.playClick();
    this.emitHud();
  }

  // ===========================================================================
  // FRAME UPDATE LOOP
  // ===========================================================================
  update(_time: number, delta: number) {
    if (this.phase !== 'running' || this.paused) return;
    const dt = delta / 1000;
    const s = this.levelMgr.state;
    s.simElapsed += dt;

    this.levelMgr.syncVisuals();

    if (this.levelId === 1) this.updateLevel1(dt);
    else if (this.levelId === 2) this.updateLevel2();
    else if (this.levelId === 3) this.updateLevel3(dt);
    else if (this.levelId === 4) this.updateLevel4(dt);
    else if (this.levelId === 5) this.updateLevel5();
  }

  private updateLevel1(_dt: number) {
    const s = this.levelMgr.state;
    const ball = s.ball;
    if (!ball?.body) return;
    const vy = (ball.body as MatterJS.BodyType).velocity.y;
    const speedMs = Math.abs(vy * 0.9).toFixed(1);
    this.liveReadout = `Fall Speed: ${speedMs} m/s`;

    // Check if gate is still blocking the ball!
    if (s.l1GateItem && !s.l1GateItem.removed && s.simElapsed > 1.2 && Math.abs(vy) < 0.15) {
      this.handleFail('The red gate is holding the ball up! Click the red gate to remove it, then try again.');
      return;
    }

    if (ball.y > 545) {
      this.handleFail('The ball missed the basket! Try resetting and dropping straight down.');
    }
    this.emitHud();
  }

  private updateLevel2() {
    const s = this.levelMgr.state;
    const ball = s.ball;
    if (!ball?.body) return;
    const b = ball.body as MatterJS.BodyType;
    const speedMs = (Math.hypot(b.velocity.x, b.velocity.y) * 0.85).toFixed(1);
    this.liveReadout = `Ball Speed: ${speedMs} m/s`;

    if (ball.y > 550 || ball.x < -20 || ball.x > 980) {
      this.handleFail('The ball rolled off course! Adjust your ramp positions or angles and try again.');
      return;
    }
    if (s.simElapsed > 6.5 && Math.hypot(b.velocity.x, b.velocity.y) < 0.12) {
      this.handleFail('The ball stopped before reaching the basket! Try making a steeper downhill slope.');
      return;
    }
    this.emitHud();
  }

  private updateLevel3(dt: number) {
    const s = this.levelMgr.state;
    const ball = s.ball;
    if (!ball?.body) return;
    const b = ball.body as MatterJS.BodyType;

    // Apply surface friction deceleration while rolling across a FrictionPad
    if (ball.y > 438 && ball.y < 475) {
      for (const pad of s.frictionPads) {
        if (Math.abs(ball.x - pad.x) <= pad.w / 2 + 8) {
          const damp = SURFACE_CONFIG[pad.mat].dampFactor;
          this.physicsMgr.setVelocity(b, b.velocity.x * damp, b.velocity.y);
          break;
        }
      }
    }

    const speed = Math.hypot(b.velocity.x, b.velocity.y);
    this.liveReadout = `Rolling Speed: ${(speed * 1.1).toFixed(1)} m/s`;

    if (speed < 0.14 && s.simElapsed > 1.5) {
      s.ballStoppedTimer += dt;
      if (s.ballStoppedTimer > 0.45) {
        if (ball.x >= 640 && ball.x <= 805) {
          this.handleWin('Awesome braking! Friction slowed the ball right inside the Safe Zone!');
        } else if (ball.x < 640) {
          this.handleFail('The ball stopped too early! Try replacing one Sand pad with smoother Grass or Wood.');
        } else {
          this.handleFail('The ball went past the safe zone! Use rougher Sand pads to slow it down sooner.');
        }
        return;
      }
    } else {
      s.ballStoppedTimer = 0;
    }
    this.emitHud();
  }

  private updateLevel4(dt: number) {
    const s = this.levelMgr.state;
    if (!s.seesawBody || s.explorerWalking) return;

    const deg = Phaser.Math.RadToDeg(s.seesawBody.angle);
    this.liveReadout = `Seesaw Tilt: ${deg.toFixed(1)}°`;

    const hasRightWeight = s.weights.some((w) => w.item.canDrag && w.item.container.x > 490 && w.item.container.y > 320);

    if (s.simElapsed > 0.7 && Math.abs(deg) <= 7.5 && Math.abs(s.seesawBody.angularVelocity) < 0.035 && hasRightWeight) {
      s.balanceHoldTimer += dt;
      if (s.balanceHoldTimer >= 0.45) {
        // Seesaw balanced! Lock seesaw flat and walk Explorer across!
        s.explorerWalking = true;
        this.physicsMgr.setStatic(s.seesawBody, true);
        this.physicsMgr.moveStaticBody(s.seesawBody, 480, 420, 0);
        s.seesawContainer?.setRotation(0);
        this.feedbackMessage = 'Perfect Balance! Explorer is crossing the bridge!';
        audioManager.playStar();

        if (s.explorerSprite) {
          this.tweens.add({
            targets: s.explorerSprite,
            x: 760,
            duration: 1850,
            ease: 'Linear',
            onUpdate: () => {
              if (!s.explorerSprite) return;
              s.explorerSprite.y = 390 + Math.abs(Math.sin(s.explorerSprite.x * 0.12)) * -5;
              // Collect stars along bridge walk
              for (const st of s.stars) {
                if (!st.collected && Math.hypot(s.explorerSprite.x - st.x, s.explorerSprite.y - st.y) < 42) {
                  st.collected = true;
                  st.sprite.setVisible(false);
                  audioManager.playStar();
                  this.spawnBurst(st.x, st.y, 0xfbbf24, 14);
                }
              }
            },
            onComplete: () => {
              this.handleWin('Balanced! Equal turning forces made a level bridge!');
            },
          });
        }
        return;
      }
    } else {
      s.balanceHoldTimer = 0;
    }

    if (s.simElapsed > 3.2 && !s.explorerWalking) {
      if (!hasRightWeight) {
        this.handleFail('Place at least one weight block onto the right side of the seesaw!');
      } else if (deg < -7.5) {
        this.handleFail('Left side is heavier! Move a weight closer to the right edge or add another weight.');
      } else {
        this.handleFail('Right side is heavier! Try moving the weight closer to the center pivot or using 5 kg.');
      }
      return;
    }
    this.emitHud();
  }

  private updateLevel5() {
    const s = this.levelMgr.state;
    const exp = s.explorerBody;
    if (!exp) return;

    // Walk Explorer steadily across the bridge!
    this.physicsMgr.setVelocity(exp, 1.95, exp.velocity.y);
    this.liveReadout = `Bridge Progress: ${Math.min(100, Math.max(0, Math.round(((exp.position.x - 130) / 660) * 100)))}%`;

    // Collect stars along walk
    for (const st of s.stars) {
      if (!st.collected && Math.hypot(exp.position.x - st.x, exp.position.y - st.y) < 45) {
        st.collected = true;
        st.sprite.setVisible(false);
        audioManager.playStar();
        this.spawnBurst(st.x, st.y, 0xfbbf24, 14);
      }
    }

    // Check if explorer reached the goal flag on the right island!
    if (s.goalX && exp.position.x >= s.goalX && exp.position.y < 445) {
      this.handleWin('Bridge held strong! Your beams carried the explorer safely across!');
      return;
    }

    if (s.simElapsed > 10.5) {
      this.handleFail('The explorer got stuck on a steep step! Align the beams smoothly across the pillar.');
      return;
    }

    this.emitHud();
  }

  private handleWin(message: string) {
    if (this.phase === 'won') return;
    this.phase = 'won';
    this.physicsMgr.pause();
    this.feedbackMessage = message;
    audioManager.playWin();

    const s = this.levelMgr.state;
    if (s.explorerSprite) {
      this.spawnBurst(s.explorerSprite.x, s.explorerSprite.y - 20, 0x22c55e, 24);
    }

    // Calculate 1-3 stars (at least 1 for completing, 2 for <= 3 attempts, 3 for <= 2 attempts & world stars!)
    const worldStars = s.stars.filter((st) => st.collected).length;
    let starsEarned = 1;
    if (this.attempts <= 3 || worldStars >= 1) starsEarned = 2;
    if (this.attempts <= 2 && worldStars >= Math.min(2, s.stars.length)) starsEarned = 3;

    const scoreEarned = 300 + starsEarned * 150 + Math.max(0, (4 - this.attempts) * 50);

    this.emitHud();
    this.time.delayedCall(650, () => {
      this.callbacks?.onLevelComplete({
        levelId: this.levelId,
        starsEarned,
        scoreEarned,
        attemptsUsed: this.attempts,
      });
    });
  }

  private handleFail(message: string) {
    if (this.phase === 'failed' || this.phase === 'won') return;
    this.phase = 'failed';
    this.physicsMgr.pause();
    this.feedbackMessage = message;
    audioManager.playFail();
    this.emitHud();
  }

  private spawnBurst(x: number, y: number, color: number, count: number) {
    for (let i = 0; i < count; i++) {
      const p = this.add.circle(x, y, 4, color).setDepth(40);
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const dist = 24 + Math.random() * 44;
      this.tweens.add({
        targets: p,
        x: x + Math.cos(ang) * dist,
        y: y + Math.sin(ang) * dist,
        alpha: 0,
        scale: 0.2,
        duration: 480,
        onComplete: () => p.destroy(),
      });
    }
  }

  private emitHud() {
    if (!this.callbacks || !this.levelMgr?.state) return;
    const sel = this.dragDrop.getSelectedItem();
    this.callbacks.onHudUpdate({
      phase: this.phase,
      attempts: this.attempts,
      undoCount: this.dragDrop.getUndoCount(),
      starsCollectedInWorld: this.levelMgr.state.stars.filter((s) => s.collected).length,
      feedbackMessage: this.feedbackMessage,
      selectedObject: sel
        ? {
            id: sel.id,
            label: sel.label,
            canRotate: sel.canRotate,
            canRemove: sel.canRemove,
            angleDeg: sel.angleDeg,
          }
        : null,
      liveReadout: this.liveReadout,
      dropHeightLevel: this.dropHeight,
      activeSurfaceChoice: this.activeSurface,
    });
  }
}
