import Phaser from 'phaser';
import { LevelId, SurfaceMaterial } from '../../types/game';
import { audioManager } from '../../utils/audio';
import {
  createBridgeBeamVisual,
  createFrictionPadVisual,
  createGoalBasket,
  createPhysicsBall,
  createStarCollectible,
  createStaticPlatform,
  createWeightBlockVisual,
  createWoodenRampVisual,
  SURFACE_CONFIG,
} from '../objects/LevelEntities';
import { PhysicsManager } from '../physics/PhysicsManager';
import { DragDropManager, EditableItem } from './DragDropManager';

export interface ActiveLevelState {
  levelId: LevelId;
  ball?: Phaser.Physics.Matter.Image;
  ballSpawn?: { x: number; y: number };
  stars: { sprite: Phaser.Physics.Matter.Image; collected: boolean; x: number; y: number }[];
  dropHeightLevel: 'low' | 'medium' | 'high';
  // Level 1 refs
  l1GateItem?: EditableItem;
  // Level 2 refs
  ramps: EditableItem[];
  // Level 3 refs
  frictionPads: { item: EditableItem; mat: SurfaceMaterial; x: number; w: number }[];
  ballStoppedTimer: number;
  // Level 4 refs
  seesawContainer?: Phaser.GameObjects.Container;
  seesawBody?: MatterJS.BodyType;
  weights: { item: EditableItem; massKg: number; initX: number; initY: number }[];
  balanceHoldTimer: number;
  explorerWalking: boolean;
  // Level 5 refs
  beams: { item: EditableItem; initX: number; initY: number; initAngle: number }[];
  // Explorer visual/physics
  explorerSprite?: Phaser.GameObjects.Image;
  explorerBody?: MatterJS.BodyType;
  goalX?: number;
  simElapsed: number;
}

export class LevelManager {
  private scene: Phaser.Scene;
  private physics: PhysicsManager;
  private dragDrop: DragDropManager;
  public state!: ActiveLevelState;

  constructor(scene: Phaser.Scene, physics: PhysicsManager, dragDrop: DragDropManager) {
    this.scene = scene;
    this.physics = physics;
    this.dragDrop = dragDrop;
  }

  public buildLevel(levelId: LevelId, dropHeight: 'low' | 'medium' | 'high' = 'medium'): ActiveLevelState {
    this.dragDrop.clearAll();
    this.state = {
      levelId,
      stars: [],
      dropHeightLevel: dropHeight,
      ramps: [],
      frictionPads: [],
      ballStoppedTimer: 0,
      weights: [],
      balanceHoldTimer: 0,
      explorerWalking: false,
      beams: [],
      simElapsed: 0,
    };

    this.drawBiomeBackground(levelId);

    if (levelId === 1) this.buildLevel1(dropHeight);
    else if (levelId === 2) this.buildLevel2();
    else if (levelId === 3) this.buildLevel3();
    else if (levelId === 4) this.buildLevel4();
    else this.buildLevel5();

    this.dragDrop.selectFirstInteractive();
    return this.state;
  }

  private drawBiomeBackground(levelId: LevelId) {
    const bg = this.scene.add.graphics().setDepth(0);
    const skyColors: Record<LevelId, [number, number]> = {
      1: [0xbae6fd, 0xe0f2fe],
      2: [0xa7f3d0, 0xecfdf5],
      3: [0xfde68a, 0xfef3c7],
      4: [0xddd6fe, 0xf5f3ff],
      5: [0xfecdd3, 0xfff1f2],
    };
    const [top, bot] = skyColors[levelId];
    bg.fillGradientStyle(top, top, bot, bot, 1);
    bg.fillRect(0, 0, 960, 540);

    // Sun
    const sun = this.scene.add.graphics().setDepth(1);
    sun.fillStyle(0xfef08a, 0.7);
    sun.fillCircle(840, 82, 52);
    sun.fillStyle(0xfacc15, 1);
    sun.fillCircle(840, 82, 34);

    // Drifting cartoon clouds
    [140, 440, 710].forEach((cx, idx) => {
      const cloud = this.scene.add.image(cx, 72 + (idx % 2) * 28, 'cartoon_cloud').setDepth(2).setAlpha(0.85);
      this.scene.tweens.add({
        targets: cloud,
        x: cx + 24,
        duration: 4500 + idx * 900,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    });

    // Distant rolling hills silhouette
    const hills = this.scene.add.graphics().setDepth(3);
    const hillColors: Record<LevelId, number> = {
      1: 0x86efac,
      2: 0x4ade80,
      3: 0x34d399,
      4: 0xc4b5fd,
      5: 0x67e8f9,
    };
    hills.fillStyle(hillColors[levelId], 0.55);
    hills.fillEllipse(200, 500, 520, 190);
    hills.fillEllipse(680, 510, 620, 210);
  }

  // ===========================================================================
  // LEVEL 1: GRAVITY VALLEY
  // ===========================================================================
  private buildLevel1(dropHeight: 'low' | 'medium' | 'high') {
    createStaticPlatform(this.scene, 480, 515, 960, 54, 0x22c55e, 0x78350f, 'ground');

    // Height markers on left tower
    const heightMap = { low: 270, medium: 180, high: 95 };
    const ballY = heightMap[dropHeight];
    const shelfY = ballY + 34;

    const ruler = this.scene.add.graphics().setDepth(4);
    ruler.lineStyle(2, 0x0284c7, 0.35);
    ruler.lineBetween(125, 95, 125, 470);
    [
      { label: 'HIGH (6m)', y: 95 },
      { label: 'MED (4m)', y: 180 },
      { label: 'LOW (2m)', y: 270 },
    ].forEach((m) => {
      ruler.lineBetween(115, m.y, 138, m.y);
      this.scene.add
        .text(56, m.y - 8, m.label, {
          fontFamily: 'JetBrains Mono, monospace',
          fontSize: '11px',
          fontStyle: 'bold',
          color: '#0369a1',
        })
        .setDepth(4);
    });

    // Support shelf beside ball (leaves opening below ball once gate is removed)
    createStaticPlatform(this.scene, 175, shelfY, 80, 18, 0x16a34a, 0x78350f);

    // Ball above removable gate
    this.state.ballSpawn = { x: 265, y: ballY };
    this.state.ball = createPhysicsBall(this.scene, 265, ballY, 0.5);

    // Removable wooden obstacle gate holding the ball!
    const gateW = 92;
    const gateH = 20;
    const gateY = ballY + 34;
    const gateContainer = this.scene.add.container(265, gateY).setDepth(15);
    const gg = this.scene.add.graphics();
    gg.fillStyle(0xef4444, 1);
    gg.fillRoundedRect(-gateW / 2, -gateH / 2, gateW, gateH, 6);
    gg.lineStyle(2.5, 0x7f1d1d, 1);
    gg.strokeRoundedRect(-gateW / 2, -gateH / 2, gateW, gateH, 6);
    const gateTxt = this.scene.add
      .text(0, 0, 'CLICK TO REMOVE', {
        fontFamily: 'Fredoka, sans-serif',
        fontSize: '10px',
        color: '#ffffff',
      })
      .setOrigin(0.5);
    gateContainer.add([gg, gateTxt]);

    const gateBody = this.scene.matter.add.rectangle(265, gateY, gateW, gateH, {
      isStatic: true,
      friction: 0.4,
      label: 'removable_gate',
    });

    const gateItem: EditableItem = {
      id: 'l1_gate',
      label: 'Wooden Blocker Gate',
      kind: 'obstacle',
      container: gateContainer,
      body: gateBody,
      w: gateW,
      h: gateH,
      canDrag: false,
      canRotate: false,
      canRemove: true,
      angleDeg: 0,
      removed: false,
    };
    this.dragDrop.registerItem(gateItem);
    this.state.l1GateItem = gateItem;

    // Goal Basket & Golden Stars directly along the fall path!
    createGoalBasket(this.scene, 265, 458);
    const s1 = createStarCollectible(this.scene, 265, 355, 'l1_s1');
    const s2 = createStarCollectible(this.scene, 265, 405, 'l1_s2');
    this.state.stars.push(
      { sprite: s1, collected: false, x: 265, y: 355 },
      { sprite: s2, collected: false, x: 265, y: 405 }
    );

    // Friendly Explorer watching the experiment on the right
    this.state.explorerSprite = this.scene.add.image(560, 456, 'explorer_kid').setDepth(14);
    this.scene.add
      .text(560, 405, 'Watch gravity pull the ball down!', {
        fontFamily: 'Fredoka, sans-serif',
        fontSize: '14px',
        color: '#0f172a',
        backgroundColor: '#ffffff',
        padding: { x: 10, y: 4 },
      })
      .setOrigin(0.5)
      .setDepth(14);
  }

  // ===========================================================================
  // LEVEL 2: ROLLING HILLS
  // ===========================================================================
  private buildLevel2() {
    createStaticPlatform(this.scene, 480, 515, 960, 54, 0x22c55e, 0x78350f, 'ground');
    // Upper starting hill platform
    createStaticPlatform(this.scene, 105, 165, 130, 24, 0x16a34a, 0x78350f);

    this.state.ballSpawn = { x: 90, y: 128 };
    this.state.ball = createPhysicsBall(this.scene, 90, 128, 0.25);

    // Adjustable Wooden Ramps
    const rampConfigs = [
      { id: 'l2_ramp1', label: 'Upper Ramp', x: 290, y: 235, w: 230, h: 18, angle: 8 },
      { id: 'l2_ramp2', label: 'Lower Ramp', x: 560, y: 355, w: 240, h: 18, angle: 6 },
    ];

    rampConfigs.forEach((rc) => {
      const { container, body, angleBadge } = createWoodenRampVisual(this.scene, rc.x, rc.y, rc.w, rc.h);
      const rad = Phaser.Math.DegToRad(rc.angle);
      container.setRotation(rad);
      this.physics.moveStaticBody(body, rc.x, rc.y, rad);
      angleBadge.setText(`${rc.angle}°`);

      const item: EditableItem = {
        id: rc.id,
        label: rc.label,
        kind: 'ramp',
        container,
        body,
        w: rc.w,
        h: rc.h,
        canDrag: true,
        canRotate: true,
        canRemove: false,
        angleDeg: rc.angle,
        removed: false,
        minX: 160,
        maxX: 780,
        minY: 140,
        maxY: 465,
        onPoseUpdate: () => {
          angleBadge.setText(`${item.angleDeg}°`);
        },
      };
      this.dragDrop.registerItem(item);
      this.state.ramps.push(item);
    });

    // Stars & Goal Basket
    const s1 = createStarCollectible(this.scene, 405, 255, 'l2_s1');
    const s2 = createStarCollectible(this.scene, 675, 385, 'l2_s2');
    this.state.stars.push(
      { sprite: s1, collected: false, x: 405, y: 255 },
      { sprite: s2, collected: false, x: 675, y: 385 }
    );

    createGoalBasket(this.scene, 835, 458);
    this.state.explorerSprite = this.scene.add.image(895, 456, 'explorer_kid').setDepth(14).setFlipX(true);
  }

  // ===========================================================================
  // LEVEL 3: FRICTION FOREST
  // ===========================================================================
  private buildLevel3() {
    createStaticPlatform(this.scene, 480, 515, 960, 54, 0x15803d, 0x78350f, 'ground');

    // Starter ramp chute on left that accelerates ball onto flat track!
    const chuteAngle = Phaser.Math.DegToRad(26);
    const chute = createWoodenRampVisual(this.scene, 130, 390, 210, 18);
    chute.angleBadge.setVisible(false);
    chute.container.setRotation(chuteAngle);
    this.physics.moveStaticBody(chute.body, 130, 390, chuteAngle);

    this.state.ballSpawn = { x: 65, y: 318 };
    this.state.ball = createPhysicsBall(this.scene, 65, 318, 0.1);

    // Safe Finish Target Zone (x: 645..795)
    const safeG = this.scene.add.graphics().setDepth(6);
    safeG.fillStyle(0x22c55e, 0.25);
    safeG.fillRoundedRect(645, 412, 150, 76, 10);
    safeG.lineStyle(3, 0x16a34a, 0.9);
    safeG.strokeRoundedRect(645, 412, 150, 76, 10);
    this.scene.add
      .text(720, 400, 'SAFE STOP ZONE', {
        fontFamily: 'Fredoka, sans-serif',
        fontSize: '13px',
        color: '#14532d',
        backgroundColor: '#bbf7d0',
        padding: { x: 8, y: 2 },
      })
      .setOrigin(0.5)
      .setDepth(12);

    // Danger Thorny Brambles (x: 825..930)
    const brambleG = this.scene.add.graphics().setDepth(12);
    brambleG.fillStyle(0xdc2626, 1);
    for (let sx = 820; sx <= 915; sx += 22) {
      brambleG.fillTriangle(sx, 488, sx + 11, 452, sx + 22, 488);
    }
    this.scene.add
      .text(875, 434, 'BRAMBLES!', {
        fontFamily: 'Fredoka, sans-serif',
        fontSize: '12px',
        color: '#ffffff',
        backgroundColor: '#dc2626',
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5)
      .setDepth(12);
    this.scene.matter.add.rectangle(875, 472, 95, 34, {
      isStatic: true,
      isSensor: true,
      label: 'danger_hazard',
    });

    // 3 Interactive Friction Surface Pads!
    const padStarts: { id: string; x: number; initMat: SurfaceMaterial }[] = [
      { id: 'pad1', x: 295, initMat: 'ice' },
      { id: 'pad2', x: 432, initMat: 'ice' },
      { id: 'pad3', x: 569, initMat: 'wood' },
    ];

    padStarts.forEach((p, idx) => {
      const w = 132;
      const h = 24;
      const pad = createFrictionPadVisual(this.scene, p.x, 476, w, h, p.initMat);
      const padEntry = { item: null as unknown as EditableItem, mat: p.initMat, x: p.x, w };

      const item: EditableItem = {
        id: p.id,
        label: `Track Pad ${idx + 1}`,
        kind: 'surface',
        container: pad.container,
        body: pad.body,
        w,
        h,
        canDrag: false,
        canRotate: false,
        canRemove: false,
        angleDeg: 0,
        removed: false,
        surfaceMaterial: p.initMat,
        onSurfaceChange: (mat: SurfaceMaterial) => {
          pad.drawSurface(mat);
          this.physics.setFriction(pad.body, SURFACE_CONFIG[mat].friction);
          padEntry.mat = mat;
        },
      };
      padEntry.item = item;
      this.dragDrop.registerItem(item);
      this.state.frictionPads.push(padEntry);
    });

    // Stars inside/near safe stop zone
    const s1 = createStarCollectible(this.scene, 680, 452, 'l3_s1');
    const s2 = createStarCollectible(this.scene, 755, 452, 'l3_s2');
    this.state.stars.push(
      { sprite: s1, collected: false, x: 680, y: 452 },
      { sprite: s2, collected: false, x: 755, y: 452 }
    );
  }

  // ===========================================================================
  // LEVEL 4: BALANCE BRIDGE
  // ===========================================================================
  private buildLevel4() {
    // Left and right canyon cliffs
    createStaticPlatform(this.scene, 140, 480, 280, 120, 0x8b5cf6, 0x4c1d95, 'ground');
    createStaticPlatform(this.scene, 820, 480, 280, 120, 0x8b5cf6, 0x4c1d95, 'ground');

    // Triangular stone fulcrum in center
    const fulcrumX = 480;
    const fulcrumTopY = 420;
    const fg = this.scene.add.graphics().setDepth(8);
    fg.fillStyle(0x475569, 1);
    fg.fillTriangle(fulcrumX - 36, 515, fulcrumX, fulcrumTopY, fulcrumX + 36, 515);
    fg.lineStyle(3, 0x1e293b, 1);
    fg.strokeTriangle(fulcrumX - 36, 515, fulcrumX, fulcrumTopY, fulcrumX + 36, 515);

    // Distance notch markings on seesaw reference
    const seesawW = 360;
    const seesawH = 18;
    const seesawContainer = this.scene.add.container(fulcrumX, fulcrumTopY).setDepth(14);
    const sg = this.scene.add.graphics();
    sg.fillStyle(0xd97706, 1);
    sg.fillRoundedRect(-seesawW / 2, -seesawH / 2, seesawW, seesawH, 6);
    sg.lineStyle(2.5, 0x78350f, 1);
    sg.strokeRoundedRect(-seesawW / 2, -seesawH / 2, seesawW, seesawH, 6);
    // Center pivot pin
    sg.fillStyle(0xfef08a, 1);
    sg.fillCircle(0, 0, 6);
    seesawContainer.add(sg);

    const seesawBody = this.scene.matter.add.rectangle(fulcrumX, fulcrumTopY, seesawW, seesawH, {
      isStatic: false,
      mass: 10,
      friction: 0.9,
      frictionAir: 0.08,
      restitution: 0.02,
      label: 'seesaw',
    });

    // Pin seesaw to static anchor
    const anchor = this.scene.matter.add.circle(fulcrumX, fulcrumTopY, 5, {
      isStatic: true,
      isSensor: true,
      label: 'pivot_anchor',
    });
    this.scene.matter.add.constraint(anchor, seesawBody, 0, 1);

    // Soft stopper blocks underneath so seesaw doesn't flip past +-20 deg
    this.scene.matter.add.rectangle(340, 495, 50, 20, { isStatic: true, label: 'stopper' });
    this.scene.matter.add.rectangle(620, 495, 50, 20, { isStatic: true, label: 'stopper' });

    // Start tilted left as clear visual hint!
    const initTilt = Phaser.Math.DegToRad(-12);
    seesawContainer.setRotation(initTilt);
    this.physics.moveStaticBody(seesawBody, fulcrumX, fulcrumTopY, initTilt);

    this.state.seesawContainer = seesawContainer;
    this.state.seesawBody = seesawBody;

    // Fixed 10 kg Boulder on the left side of seesaw (offset -135)
    const boulder = createWeightBlockVisual(this.scene, 342, 421, 10, true);
    this.physics.setStatic(boulder.body, false);
    this.physics.setMass(boulder.body, 10);
    // Weld boulder cleanly to left side of plank using constraint
    this.scene.matter.add.constraint(seesawBody, boulder.body, 0, 0.95, {
      pointA: { x: -135, y: -28 },
      pointB: { x: 0, y: 0 },
    });
    this.state.weights.push({
      item: {
        id: 'left_boulder',
        label: 'Boulder 10kg',
        kind: 'weight',
        container: boulder.container,
        body: boulder.body,
        w: boulder.size,
        h: boulder.size,
        canDrag: false,
        canRotate: false,
        canRemove: false,
        angleDeg: 0,
        removed: false,
        massKg: 10,
      },
      massKg: 10,
      initX: 342,
      initY: 421,
    });

    // Shelf of draggable Weight Blocks on top-right
    createStaticPlatform(this.scene, 780, 200, 220, 18, 0xa855f7, 0x4c1d95);
    const weightDefs = [
      { id: 'w_5a', label: '5 kg Weight A', mass: 5, x: 710, y: 170 },
      { id: 'w_5b', label: '5 kg Weight B', mass: 5, x: 770, y: 170 },
      { id: 'w_10', label: '10 kg Weight', mass: 10, x: 840, y: 165 },
    ];

    weightDefs.forEach((wd) => {
      const wb = createWeightBlockVisual(this.scene, wd.x, wd.y, wd.mass, false);
      const item: EditableItem = {
        id: wd.id,
        label: wd.label,
        kind: 'weight',
        container: wb.container,
        body: wb.body,
        w: wb.size,
        h: wb.size,
        canDrag: true,
        canRotate: false,
        canRemove: false,
        angleDeg: 0,
        removed: false,
        massKg: wd.mass,
        minX: 495,
        maxX: 880,
        minY: 110,
        maxY: 405,
      };
      this.dragDrop.registerItem(item);
      this.state.weights.push({ item, massKg: wd.mass, initX: wd.x, initY: wd.y });
    });

    // Explorer on left cliff & Victory Flag on right cliff
    this.state.explorerSprite = this.scene.add.image(200, 390, 'explorer_kid').setDepth(18);
    this.state.goalX = 760;
    this.drawVictoryFlag(760, 420);

    const s1 = createStarCollectible(this.scene, 480, 355, 'l4_s1');
    const s2 = createStarCollectible(this.scene, 700, 385, 'l4_s2');
    this.state.stars.push(
      { sprite: s1, collected: false, x: 480, y: 355 },
      { sprite: s2, collected: false, x: 700, y: 385 }
    );
  }

  // ===========================================================================
  // LEVEL 5: ENGINEERING ISLAND
  // ===========================================================================
  private buildLevel5() {
    // Sparkling ocean water below
    const water = this.scene.add.graphics().setDepth(4);
    water.fillStyle(0x0284c7, 0.85);
    water.fillRect(240, 485, 480, 55);
    water.fillStyle(0x38bdf8, 0.65);
    water.fillRect(240, 485, 480, 10);
    this.scene.matter.add.rectangle(480, 515, 470, 45, {
      isStatic: true,
      isSensor: true,
      label: 'danger_hazard',
    });

    // Left island cliff (edge x=255), Center stone pillar (x=480, w=76), Right island cliff (edge x=705)
    createStaticPlatform(this.scene, 128, 485, 255, 110, 0x10b981, 0x92400e, 'ground');
    createStaticPlatform(this.scene, 832, 485, 255, 110, 0x10b981, 0x92400e, 'ground');
    createStaticPlatform(this.scene, 480, 485, 78, 110, 0x94a3b8, 0x475569, 'pillar');

    // Staging beam tray label
    this.scene.add
      .text(480, 42, 'Drag & rotate beams onto the cliffs and center pillar!', {
        fontFamily: 'Fredoka, sans-serif',
        fontSize: '14px',
        color: '#0f172a',
        backgroundColor: '#fef3c7',
        padding: { x: 10, y: 4 },
      })
      .setOrigin(0.5)
      .setDepth(12);

    const beamDefs = [
      { id: 'beam_long_1', label: 'Long Deck Beam 1', x: 260, y: 120, w: 255, h: 20, angle: 0 },
      { id: 'beam_long_2', label: 'Long Deck Beam 2', x: 560, y: 120, w: 255, h: 20, angle: 0 },
      { id: 'beam_brace_1', label: 'Support Brace 1', x: 320, y: 175, w: 150, h: 18, angle: 0 },
      { id: 'beam_brace_2', label: 'Support Brace 2', x: 640, y: 175, w: 150, h: 18, angle: 0 },
    ];

    beamDefs.forEach((bd) => {
      const { container, body } = createBridgeBeamVisual(this.scene, bd.x, bd.y, bd.w, bd.h);
      const item: EditableItem = {
        id: bd.id,
        label: bd.label,
        kind: 'beam',
        container,
        body,
        w: bd.w,
        h: bd.h,
        canDrag: true,
        canRotate: true,
        canRemove: false,
        angleDeg: bd.angle,
        removed: false,
        minX: 120,
        maxX: 840,
        minY: 85,
        maxY: 460,
      };
      this.dragDrop.registerItem(item);
      this.state.beams.push({ item, initX: bd.x, initY: bd.y, initAngle: bd.angle });
    });

    // Dynamic Explorer on left cliff
    const expBody = this.scene.matter.add.rectangle(130, 396, 30, 56, {
      isStatic: true,
      mass: 5,
      friction: 0.08,
      frictionAir: 0.015,
      chamfer: { radius: 8 },
      label: 'explorer',
    });
    this.scene.matter.body.setInertia(expBody, Infinity);
    const expSprite = this.scene.add.image(130, 396, 'explorer_kid').setDepth(20);
    this.state.explorerBody = expBody;
    this.state.explorerSprite = expSprite;
    this.state.goalX = 790;
    this.drawVictoryFlag(810, 430);

    const s1 = createStarCollectible(this.scene, 365, 385, 'l5_s1');
    const s2 = createStarCollectible(this.scene, 595, 385, 'l5_s2');
    this.state.stars.push(
      { sprite: s1, collected: false, x: 365, y: 385 },
      { sprite: s2, collected: false, x: 595, y: 385 }
    );
  }

  private drawVictoryFlag(x: number, y: number) {
    const fg = this.scene.add.graphics().setDepth(10);
    fg.lineStyle(4, 0x334155, 1);
    fg.lineBetween(x, y, x, y - 62);
    fg.fillStyle(0x10b981, 1);
    fg.fillTriangle(x + 2, y - 62, x + 42, y - 48, x + 2, y - 34);
  }

  // Sync Phaser sprites to Matter bodies during simulation
  public syncVisuals() {
    const s = this.state;
    if (s.seesawContainer && s.seesawBody) {
      s.seesawContainer.setPosition(s.seesawBody.position.x, s.seesawBody.position.y);
      s.seesawContainer.setRotation(s.seesawBody.angle);
    }
    for (const w of s.weights) {
      w.item.container.setPosition(w.item.body.position.x, w.item.body.position.y);
      w.item.container.setRotation(w.item.body.angle);
    }
    for (const b of s.beams) {
      b.item.container.setPosition(b.item.body.position.x, b.item.body.position.y);
      b.item.container.setRotation(b.item.body.angle);
    }
    if (s.explorerBody && s.explorerSprite) {
      s.explorerSprite.setPosition(s.explorerBody.position.x, s.explorerBody.position.y);
    }
  }

  public collectStarByLabel(label: string): boolean {
    const id = label.replace('star:', '');
    const st = this.state.stars.find((item) => !item.collected && item.sprite.body && (item.sprite.body as MatterJS.BodyType).label === label);
    if (!st) return false;
    void id;
    st.collected = true;
    st.sprite.setVisible(false);
    audioManager.playStar();
    return true;
  }
}
