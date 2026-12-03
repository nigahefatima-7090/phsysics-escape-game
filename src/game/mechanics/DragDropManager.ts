import Phaser from 'phaser';
import { SurfaceMaterial } from '../../types/game';
import { audioManager } from '../../utils/audio';

export interface EditableItem {
  id: string;
  label: string;
  kind: 'ramp' | 'weight' | 'beam' | 'obstacle' | 'surface';
  container: Phaser.GameObjects.Container;
  body: MatterJS.BodyType;
  w: number;
  h: number;
  canDrag: boolean;
  canRotate: boolean;
  canRemove: boolean;
  angleDeg: number;
  removed: boolean;
  surfaceMaterial?: SurfaceMaterial;
  massKg?: number;
  minX?: number;
  maxX?: number;
  minY?: number;
  maxY?: number;
  onSurfaceChange?: (mat: SurfaceMaterial) => void;
  onPoseUpdate?: () => void;
}

export interface ActionSnapshot {
  itemId: string;
  prevX: number;
  prevY: number;
  prevAngleDeg: number;
  prevRemoved: boolean;
  prevSurface?: SurfaceMaterial;
}

export class DragDropManager {
  private scene: Phaser.Scene;
  private items: EditableItem[] = [];
  private selectedId: string | null = null;
  private undoStack: ActionSnapshot[] = [];
  private selectionGraphics: Phaser.GameObjects.Graphics;
  private enabled = true;
  private activeSurfaceChoice: SurfaceMaterial = 'sand';
  private onChangeCallback: () => void;

  constructor(scene: Phaser.Scene, onChange: () => void) {
    this.scene = scene;
    this.onChangeCallback = onChange;
    this.selectionGraphics = scene.add.graphics();
    this.selectionGraphics.setDepth(50);
  }

  public setEnabled(enabled: boolean) {
    this.enabled = enabled;
    if (!enabled) {
      this.selectionGraphics.clear();
    } else {
      this.drawSelectionRing();
    }
  }

  public setActiveSurfaceChoice(mat: SurfaceMaterial) {
    this.activeSurfaceChoice = mat;
  }

  public getUndoCount(): number {
    return this.undoStack.length;
  }

  public getSelectedItem(): EditableItem | null {
    if (!this.selectedId) return null;
    return this.items.find((i) => i.id === this.selectedId && !i.removed) ?? null;
  }

  public registerItem(item: EditableItem) {
    this.items.push(item);
    item.container.setSize(item.w + 16, item.h + 16);
    item.container.setInteractive({ useHandCursor: true, draggable: item.canDrag });

    let dragStartSnapshot: ActionSnapshot | null = null;

    item.container.on('pointerdown', () => {
      if (!this.enabled || item.removed) return;

      if (item.kind === 'obstacle' && item.canRemove) {
        this.pushSnapshot(item);
        this.setRemoved(item, true);
        audioManager.playRemove();
        this.selectedId = null;
        this.drawSelectionRing();
        this.onChangeCallback();
        return;
      }

      if (item.kind === 'surface' && item.onSurfaceChange) {
        this.pushSnapshot(item);
        item.surfaceMaterial = this.activeSurfaceChoice;
        item.onSurfaceChange(this.activeSurfaceChoice);
        audioManager.playClick();
        this.selectedId = item.id;
        this.drawSelectionRing();
        this.onChangeCallback();
        return;
      }

      this.selectedId = item.id;
      this.drawSelectionRing();
      this.onChangeCallback();

      if (item.canDrag) {
        dragStartSnapshot = {
          itemId: item.id,
          prevX: item.container.x,
          prevY: item.container.y,
          prevAngleDeg: item.angleDeg,
          prevRemoved: item.removed,
          prevSurface: item.surfaceMaterial,
        };
      }
    });

    if (item.canDrag) {
      item.container.on('drag', (_pointer: Phaser.Input.Pointer, dragX: number, dragY: number) => {
        if (!this.enabled || item.removed) return;
        const clampedX = Phaser.Math.Clamp(dragX, item.minX ?? 40, item.maxX ?? 920);
        const clampedY = Phaser.Math.Clamp(dragY, item.minY ?? 40, item.maxY ?? 485);
        item.container.setPosition(clampedX, clampedY);
        this.scene.matter.body.setPosition(item.body, { x: clampedX, y: clampedY });
        item.onPoseUpdate?.();
        this.drawSelectionRing();
      });

      item.container.on('dragend', () => {
        if (!dragStartSnapshot) return;
        const movedDist = Math.hypot(
          item.container.x - dragStartSnapshot.prevX,
          item.container.y - dragStartSnapshot.prevY
        );
        if (movedDist > 2) {
          this.undoStack.push(dragStartSnapshot);
          audioManager.playMove();
          this.onChangeCallback();
        }
        dragStartSnapshot = null;
      });
    }
  }

  public rotateSelected(deltaDeg: number) {
    const item = this.getSelectedItem();
    if (!this.enabled || !item || !item.canRotate) return;
    this.pushSnapshot(item);
    item.angleDeg = Phaser.Math.Clamp(item.angleDeg + deltaDeg, -55, 55);
    const rad = Phaser.Math.DegToRad(item.angleDeg);
    item.container.setRotation(rad);
    this.scene.matter.body.setAngle(item.body, rad);
    item.onPoseUpdate?.();
    audioManager.playRotate();
    this.drawSelectionRing();
    this.onChangeCallback();
  }

  public removeSelected() {
    const item = this.getSelectedItem();
    if (!this.enabled || !item || !item.canRemove) return;
    this.pushSnapshot(item);
    this.setRemoved(item, true);
    audioManager.playRemove();
    this.selectedId = null;
    this.drawSelectionRing();
    this.onChangeCallback();
  }

  public undo(): boolean {
    if (!this.enabled || this.undoStack.length === 0) return false;
    const snap = this.undoStack.pop()!;
    const item = this.items.find((i) => i.id === snap.itemId);
    if (!item) return false;

    item.container.setPosition(snap.prevX, snap.prevY);
    item.angleDeg = snap.prevAngleDeg;
    const rad = Phaser.Math.DegToRad(snap.prevAngleDeg);
    item.container.setRotation(rad);
    this.scene.matter.body.setPosition(item.body, { x: snap.prevX, y: snap.prevY });
    this.scene.matter.body.setAngle(item.body, rad);
    this.setRemoved(item, snap.prevRemoved);

    if (snap.prevSurface && item.onSurfaceChange) {
      item.surfaceMaterial = snap.prevSurface;
      item.onSurfaceChange(snap.prevSurface);
    }

    item.onPoseUpdate?.();
    audioManager.playClick();
    this.selectedId = snap.prevRemoved ? null : item.id;
    this.drawSelectionRing();
    this.onChangeCallback();
    return true;
  }

  public selectFirstInteractive() {
    const first = this.items.find((i) => !i.removed);
    this.selectedId = first?.id ?? null;
    this.drawSelectionRing();
  }

  private pushSnapshot(item: EditableItem) {
    this.undoStack.push({
      itemId: item.id,
      prevX: item.container.x,
      prevY: item.container.y,
      prevAngleDeg: item.angleDeg,
      prevRemoved: item.removed,
      prevSurface: item.surfaceMaterial,
    });
  }

  private setRemoved(item: EditableItem, removed: boolean) {
    item.removed = removed;
    item.container.setVisible(!removed);
    if (removed) {
      item.body.isSensor = true;
      this.scene.matter.body.setPosition(item.body, { x: -500, y: -500 });
    } else {
      item.body.isSensor = false;
      this.scene.matter.body.setPosition(item.body, { x: item.container.x, y: item.container.y });
    }
  }

  private drawSelectionRing() {
    this.selectionGraphics.clear();
    if (!this.enabled) return;
    const item = this.getSelectedItem();
    if (!item) return;

    this.selectionGraphics.save();
    this.selectionGraphics.translateCanvas(item.container.x, item.container.y);
    this.selectionGraphics.rotateCanvas(Phaser.Math.DegToRad(item.angleDeg));
    this.selectionGraphics.lineStyle(3, 0xf59e0b, 0.95);
    this.selectionGraphics.strokeRoundedRect(-item.w / 2 - 6, -item.h / 2 - 6, item.w + 12, item.h + 12, 10);
    this.selectionGraphics.restore();
  }

  public clearAll() {
    this.items = [];
    this.undoStack = [];
    this.selectedId = null;
    this.selectionGraphics.clear();
  }
}
