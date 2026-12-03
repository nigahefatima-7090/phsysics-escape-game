import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  create() {
    this.generateBallTexture();
    this.generateStarTexture();
    this.generateExplorerTextures();
    this.generateCloudTexture();

    const startLevel = (this.registry.get('initialLevelId') as number) || 1;
    this.scene.start('GameScene', { levelId: startLevel });
  }

  private generateBallTexture() {
    const g = this.make.graphics({ x: 0, y: 0 });
    // Colorful kid-friendly physics ball (44x44)
    g.fillStyle(0xf97316, 1);
    g.fillCircle(22, 22, 20);
    // Bright stripe
    g.fillStyle(0xfef08a, 1);
    g.fillCircle(16, 16, 7);
    g.lineStyle(3, 0x9a3412, 1);
    g.strokeCircle(22, 22, 20);
    // Specular shine
    g.fillStyle(0xffffff, 0.75);
    g.fillCircle(14, 13, 4);
    g.generateTexture('physics_ball', 44, 44);
    g.destroy();
  }

  private generateStarTexture() {
    const g = this.make.graphics({ x: 0, y: 0 });
    const cx = 22;
    const cy = 22;
    const points: Phaser.Math.Vector2[] = [];
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 18 : 8;
      const a = (Math.PI / 5) * i - Math.PI / 2;
      points.push(new Phaser.Math.Vector2(cx + Math.cos(a) * r, cy + Math.sin(a) * r));
    }
    g.fillStyle(0xfbbf24, 1);
    g.fillPoints(points, true);
    g.lineStyle(2.5, 0xb45309, 1);
    g.strokePoints(points, true);
    g.fillStyle(0xfef9c3, 0.9);
    g.fillCircle(cx - 4, cy - 4, 3);
    g.generateTexture('golden_star', 44, 44);
    g.destroy();
  }

  private generateExplorerTextures() {
    const g = this.make.graphics({ x: 0, y: 0 });
    // Friendly cartoon explorer (48x64)
    // Backpack
    g.fillStyle(0xea580c, 1);
    g.fillRoundedRect(4, 24, 12, 22, 5);
    // Legs
    g.fillStyle(0x1d4ed8, 1);
    g.fillRoundedRect(16, 44, 7, 14, 3);
    g.fillRoundedRect(26, 44, 7, 14, 3);
    // Boots
    g.fillStyle(0x78350f, 1);
    g.fillRoundedRect(15, 54, 10, 6, 3);
    g.fillRoundedRect(25, 54, 10, 6, 3);
    // Explorer vest / shirt
    g.fillStyle(0x10b981, 1);
    g.fillRoundedRect(14, 24, 21, 22, 6);
    // Head
    g.fillStyle(0xfde68a, 1);
    g.fillCircle(25, 16, 11);
    // Explorer Sun Hat
    g.fillStyle(0xf59e0b, 1);
    g.fillEllipse(25, 8, 30, 8);
    g.fillRoundedRect(15, 1, 20, 8, 4);
    // Cheerful eyes & smile
    g.fillStyle(0x1e293b, 1);
    g.fillCircle(22, 15, 1.8);
    g.fillCircle(29, 15, 1.8);
    g.lineStyle(1.8, 0x9a3412, 1);
    g.beginPath();
    g.arc(25.5, 17.5, 4, 0.15, Math.PI - 0.15);
    g.strokePath();

    g.generateTexture('explorer_kid', 48, 64);
    g.destroy();
  }

  private generateCloudTexture() {
    const g = this.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0xffffff, 0.9);
    g.fillCircle(30, 30, 20);
    g.fillCircle(52, 24, 24);
    g.fillCircle(76, 30, 18);
    g.fillRoundedRect(26, 26, 54, 24, 10);
    g.generateTexture('cartoon_cloud', 110, 56);
    g.destroy();
  }
}
