import Phaser from 'phaser';
import { SurfaceMaterial } from '../../types/game';

export const SURFACE_CONFIG: Record<
  SurfaceMaterial,
  { label: string; color: number; borderColor: number; friction: number; dampFactor: number }
> = {
  ice: {
    label: 'ICE',
    color: 0xbae6fd,
    borderColor: 0x0284c7,
    friction: 0.002,
    dampFactor: 0.9985,
  },
  wood: {
    label: 'WOOD',
    color: 0xfde68a,
    borderColor: 0xb45309,
    friction: 0.08,
    dampFactor: 0.986,
  },
  grass: {
    label: 'GRASS',
    color: 0x86efac,
    borderColor: 0x15803d,
    friction: 0.24,
    dampFactor: 0.962,
  },
  sand: {
    label: 'SAND',
    color: 0xfdba74,
    borderColor: 0xc2410c,
    friction: 0.56,
    dampFactor: 0.918,
  },
};

export function createStaticPlatform(
  scene: Phaser.Scene,
  x: number,
  y: number,
  w: number,
  h: number,
  topColor = 0x22c55e,
  bodyColor = 0x78350f,
  label = 'platform'
) {
  const g = scene.add.graphics();
  g.fillStyle(bodyColor, 1);
  g.fillRoundedRect(x - w / 2, y - h / 2, w, h, 8);
  g.fillStyle(topColor, 1);
  g.fillRoundedRect(x - w / 2, y - h / 2, w, Math.min(14, h * 0.45), { tl: 8, tr: 8, bl: 2, br: 2 });
  g.lineStyle(2, 0x14532d, 0.35);
  g.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 8);
  g.setDepth(5);

  const body = scene.matter.add.rectangle(x, y, w, h, {
    isStatic: true,
    friction: 0.35,
    restitution: 0.1,
    label,
  });

  return { graphics: g, body };
}

export function createPhysicsBall(
  scene: Phaser.Scene,
  x: number,
  y: number,
  restitution = 0.45
): Phaser.Physics.Matter.Image {
  const ball = scene.matter.add.image(x, y, 'physics_ball', undefined, {
    shape: { type: 'circle', radius: 20 },
    mass: 4,
    friction: 0.04,
    frictionAir: 0.002,
    restitution,
    label: 'ball',
  });
  ball.setDepth(20);
  return ball;
}

export function createGoalBasket(scene: Phaser.Scene, x: number, y: number) {
  const container = scene.add.container(x, y);
  container.setDepth(12);

  const g = scene.add.graphics();
  // Back rim glow
  g.fillStyle(0xfef08a, 0.35);
  g.fillEllipse(0, -14, 84, 24);
  // Basket body
  g.fillStyle(0xd97706, 1);
  g.fillRoundedRect(-36, -14, 72, 42, { tl: 6, tr: 6, bl: 16, br: 16 });
  g.lineStyle(3, 0x92400e, 1);
  g.strokeRoundedRect(-36, -14, 72, 42, { tl: 6, tr: 6, bl: 16, br: 16 });
  // Woven stripes
  g.lineStyle(2, 0xfef3c7, 0.7);
  g.lineBetween(-28, 0, 28, 0);
  g.lineBetween(-24, 14, 24, 14);
  // Target label
  const txt = scene.add
    .text(0, 38, 'GOAL', {
      fontFamily: 'Fredoka, sans-serif',
      fontSize: '14px',
      color: '#0f172a',
      backgroundColor: '#fef08a',
      padding: { x: 8, y: 2 },
    })
    .setOrigin(0.5);
  container.add([g, txt]);

  // Solid side & bottom walls so ball lands nicely inside basket!
  const leftWall = scene.matter.add.rectangle(x - 36, y + 6, 10, 44, { isStatic: true, label: 'basket_wall' });
  const rightWall = scene.matter.add.rectangle(x + 36, y + 6, 10, 44, { isStatic: true, label: 'basket_wall' });
  const floorWall = scene.matter.add.rectangle(x, y + 26, 72, 10, { isStatic: true, label: 'basket_wall' });
  const sensor = scene.matter.add.rectangle(x, y + 6, 52, 28, {
    isStatic: true,
    isSensor: true,
    label: 'goal_sensor',
  });

  return { container, sensor, walls: [leftWall, rightWall, floorWall] };
}

export function createStarCollectible(scene: Phaser.Scene, x: number, y: number, id: string) {
  const sprite = scene.matter.add.image(x, y, 'golden_star', undefined, {
    isStatic: true,
    isSensor: true,
    shape: { type: 'circle', radius: 18 },
    label: `star:${id}`,
  });
  sprite.setDepth(18);

  scene.tweens.add({
    targets: sprite,
    y: y - 7,
    duration: 950,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.easeInOut',
  });

  return sprite;
}

export function createWoodenRampVisual(scene: Phaser.Scene, x: number, y: number, w: number, h: number) {
  const container = scene.add.container(x, y);
  container.setDepth(15);

  const g = scene.add.graphics();
  g.fillStyle(0xb45309, 1);
  g.fillRoundedRect(-w / 2, -h / 2, w, h, 7);
  g.fillStyle(0xf59e0b, 1);
  g.fillRoundedRect(-w / 2 + 2, -h / 2 + 2, w - 4, 6, 4);
  g.lineStyle(2, 0x78350f, 1);
  g.strokeRoundedRect(-w / 2, -h / 2, w, h, 7);

  // Brass corner rivets
  g.fillStyle(0xfef3c7, 1);
  g.fillCircle(-w / 2 + 12, 0, 3);
  g.fillCircle(w / 2 - 12, 0, 3);

  const angleBadge = scene.add
    .text(0, -h / 2 - 14, '0°', {
      fontFamily: 'JetBrains Mono, monospace',
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#0f172a',
      backgroundColor: '#fef3c7',
      padding: { x: 5, y: 1 },
    })
    .setOrigin(0.5);

  container.add([g, angleBadge]);

  const body = scene.matter.add.rectangle(x, y, w, h, {
    isStatic: true,
    friction: 0.02,
    restitution: 0.1,
    label: 'ramp',
  });

  return { container, body, angleBadge };
}

export function createFrictionPadVisual(
  scene: Phaser.Scene,
  x: number,
  y: number,
  w: number,
  h: number,
  initialMat: SurfaceMaterial
) {
  const container = scene.add.container(x, y);
  container.setDepth(10);

  const g = scene.add.graphics();
  const labelText = scene.add
    .text(0, 0, SURFACE_CONFIG[initialMat].label, {
      fontFamily: 'Fredoka, sans-serif',
      fontSize: '13px',
      color: '#0f172a',
    })
    .setOrigin(0.5);

  const drawSurface = (mat: SurfaceMaterial) => {
    const cfg = SURFACE_CONFIG[mat];
    g.clear();
    g.fillStyle(cfg.color, 1);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, 6);
    g.lineStyle(2.5, cfg.borderColor, 1);
    g.strokeRoundedRect(-w / 2, -h / 2, w, h, 6);
    labelText.setText(cfg.label);
  };

  drawSurface(initialMat);
  container.add([g, labelText]);

  const body = scene.matter.add.rectangle(x, y, w, h, {
    isStatic: true,
    friction: SURFACE_CONFIG[initialMat].friction,
    label: `surface:${initialMat}`,
  });

  return { container, body, drawSurface };
}

export function createWeightBlockVisual(
  scene: Phaser.Scene,
  x: number,
  y: number,
  massKg: number,
  isStaticBoulder = false
) {
  const size = massKg >= 10 ? 44 : 34;
  const container = scene.add.container(x, y);
  container.setDepth(16);

  const g = scene.add.graphics();
  if (isStaticBoulder) {
    g.fillStyle(0x64748b, 1);
    g.fillCircle(0, 0, size / 2);
    g.lineStyle(3, 0x334155, 1);
    g.strokeCircle(0, 0, size / 2);
  } else {
    const fill = massKg >= 10 ? 0x7c3aed : 0x0ea5e9;
    const stroke = massKg >= 10 ? 0x4c1d95 : 0x0369a1;
    g.fillStyle(fill, 1);
    g.fillRoundedRect(-size / 2, -size / 2, size, size, 7);
    g.lineStyle(2.5, stroke, 1);
    g.strokeRoundedRect(-size / 2, -size / 2, size, size, 7);
  }

  const label = scene.add
    .text(0, 0, `${massKg}kg`, {
      fontFamily: 'JetBrains Mono, monospace',
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#ffffff',
    })
    .setOrigin(0.5);

  container.add([g, label]);

  const body = scene.matter.add.rectangle(x, y, size, size, {
    isStatic: true,
    mass: massKg,
    friction: 0.75,
    restitution: 0.05,
    label: 'weight',
  });

  return { container, body, size };
}

export function createBridgeBeamVisual(scene: Phaser.Scene, x: number, y: number, w: number, h: number) {
  const container = scene.add.container(x, y);
  container.setDepth(14);

  const g = scene.add.graphics();
  g.fillStyle(0xd97706, 1);
  g.fillRoundedRect(-w / 2, -h / 2, w, h, 5);
  g.fillStyle(0xfbbf24, 0.7);
  g.fillRoundedRect(-w / 2 + 4, -h / 2 + 2, w - 8, 5, 3);
  g.lineStyle(2, 0x78350f, 1);
  g.strokeRoundedRect(-w / 2, -h / 2, w, h, 5);
  container.add(g);

  const body = scene.matter.add.rectangle(x, y, w, h, {
    isStatic: true,
    mass: 8,
    friction: 0.85,
    restitution: 0.02,
    label: 'bridge_beam',
  });

  return { container, body };
}
