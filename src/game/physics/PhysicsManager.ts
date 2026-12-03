import Phaser from 'phaser';

export class PhysicsManager {
  private scene: Phaser.Scene;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  public initWorld(gravityY = 1.0) {
    this.scene.matter.world.setBounds(0, -120, 960, 740, 32, true, true, false, false);
    this.scene.matter.world.setGravity(0, gravityY);
    this.pause();
  }

  public pause() {
    this.scene.matter.world.pause();
  }

  public resume() {
    this.scene.matter.world.resume();
  }

  public setGravityY(y: number) {
    this.scene.matter.world.setGravity(0, y);
  }

  public moveStaticBody(body: MatterJS.BodyType, x: number, y: number, angleRad?: number) {
    this.scene.matter.body.setPosition(body, { x, y });
    this.scene.matter.body.setVelocity(body, { x: 0, y: 0 });
    this.scene.matter.body.setAngularVelocity(body, 0);
    if (angleRad !== undefined) {
      this.scene.matter.body.setAngle(body, angleRad);
    }
  }

  public setStatic(body: MatterJS.BodyType, isStatic: boolean) {
    this.scene.matter.body.setStatic(body, isStatic);
  }

  public setMass(body: MatterJS.BodyType, mass: number) {
    this.scene.matter.body.setMass(body, mass);
  }

  public setFriction(body: MatterJS.BodyType, friction: number) {
    body.friction = friction;
  }

  public setVelocity(body: MatterJS.BodyType, vx: number, vy: number) {
    this.scene.matter.body.setVelocity(body, { x: vx, y: vy });
  }
}
