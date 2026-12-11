// نظام التحكم الثابت في مكانه (عصا لمس ثابتة أسفل اليسار + سحب يمين + WASD والفأرة) والتصادم السلس

const EYE_HEIGHT = 1.62;
const PLAYER_RADIUS = 0.34;
const MOVE_SPEED = 3.4;
const BASE_TOUCH_LOOK_SENS = 0.0046;
const BASE_MOUSE_LOOK_SENS = 0.0024;
const MAX_PITCH = 1.22;

export class FirstPersonController {
  constructor(camera, canvas, colliders) {
    this.camera = camera;
    this.canvas = canvas;
    this.colliders = colliders;

    this.x = 0;
    this.z = 0;
    this.yaw = 0;
    this.pitch = 0;
    this.enabled = false;
    this.lookSensitivity = 1.0;

    this.joyX = 0;
    this.joyY = 0;
    this.keys = new Set();

    this.moveTouchId = null;
    this.lookTouchId = null;
    this.lastLookX = 0;
    this.lastLookY = 0;
    this.mouseDragging = false;

    this.camera.rotation.order = "YXZ";
    this._bindElements();
    this._bindEvents();
    this.resetPose();
  }

  setLookSensitivity(mult) {
    this.lookSensitivity = Math.max(0.4, Math.min(2.0, mult));
  }

  _bindElements() {
    this.joyZone = document.getElementById("joystick-zone");
    this.joyBase = document.getElementById("joystick-base");
    this.joyKnob = document.getElementById("joystick-knob");
    this.lookZone = document.getElementById("look-zone");
  }

  _bindEvents() {
    window.addEventListener("keydown", (e) => {
      this.keys.add(e.code);
    });
    window.addEventListener("keyup", (e) => {
      this.keys.delete(e.code);
    });
    window.addEventListener("blur", () => {
      this.keys.clear();
      this._resetJoystick();
    });

    this.canvas.addEventListener("click", () => {
      if (!this.enabled) return;
      if (document.pointerLockElement !== this.canvas && this.canvas.requestPointerLock) {
        try {
          this.canvas.requestPointerLock();
        } catch (_) {}
      }
    });

    document.addEventListener("mousemove", (e) => {
      if (!this.enabled) return;
      if (document.pointerLockElement === this.canvas) {
        this._applyLookDelta(e.movementX, e.movementY, BASE_MOUSE_LOOK_SENS);
      } else if (this.mouseDragging) {
        const dx = e.clientX - this.lastLookX;
        const dy = e.clientY - this.lastLookY;
        this.lastLookX = e.clientX;
        this.lastLookY = e.clientY;
        this._applyLookDelta(dx, dy, BASE_MOUSE_LOOK_SENS * 1.4);
      }
    });

    this.lookZone.addEventListener("mousedown", (e) => {
      if (!this.enabled) return;
      this.mouseDragging = true;
      this.lastLookX = e.clientX;
      this.lastLookY = e.clientY;
    });
    window.addEventListener("mouseup", () => {
      this.mouseDragging = false;
    });

    // عصا التحكم الثابتة في مكانها أسفل اليسار
    this.joyZone.addEventListener(
      "touchstart",
      (e) => {
        if (!this.enabled) return;
        e.preventDefault();
        for (const t of e.changedTouches) {
          if (this.moveTouchId === null) {
            this.moveTouchId = t.identifier;
            this.joyBase.classList.add("active");
            this._updateJoystick(t.clientX, t.clientY);
          }
        }
      },
      { passive: false }
    );

    this.joyZone.addEventListener(
      "touchmove",
      (e) => {
        if (!this.enabled) return;
        e.preventDefault();
        for (const t of e.changedTouches) {
          if (t.identifier === this.moveTouchId) {
            this._updateJoystick(t.clientX, t.clientY);
          }
        }
      },
      { passive: false }
    );

    const endJoy = (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === this.moveTouchId) {
          this._resetJoystick();
        }
      }
    };
    this.joyZone.addEventListener("touchend", endJoy);
    this.joyZone.addEventListener("touchcancel", endJoy);

    // منطقة النظر الثابتة في اليمين
    this.lookZone.addEventListener(
      "touchstart",
      (e) => {
        if (!this.enabled) return;
        e.preventDefault();
        for (const t of e.changedTouches) {
          if (this.lookTouchId === null) {
            this.lookTouchId = t.identifier;
            this.lastLookX = t.clientX;
            this.lastLookY = t.clientY;
          }
        }
      },
      { passive: false }
    );

    this.lookZone.addEventListener(
      "touchmove",
      (e) => {
        if (!this.enabled) return;
        e.preventDefault();
        for (const t of e.changedTouches) {
          if (t.identifier === this.lookTouchId) {
            const dx = t.clientX - this.lastLookX;
            const dy = t.clientY - this.lastLookY;
            this.lastLookX = t.clientX;
            this.lastLookY = t.clientY;
            this._applyLookDelta(dx, dy, BASE_TOUCH_LOOK_SENS);
          }
        }
      },
      { passive: false }
    );

    const endLook = (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === this.lookTouchId) {
          this.lookTouchId = null;
        }
      }
    };
    this.lookZone.addEventListener("touchend", endLook);
    this.lookZone.addEventListener("touchcancel", endLook);
  }

  _updateJoystick(clientX, clientY) {
    // القاعدة ثابتة دائماً في مكانها، ونحسب الإزاحة نسبةً إلى مركزها الثابت
    const rect = this.joyBase.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxRadius = rect.width * 0.36;

    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxRadius && dist > 0) {
      dx = (dx / dist) * maxRadius;
      dy = (dy / dist) * maxRadius;
    }

    this.joyX = dx / maxRadius;
    this.joyY = dy / maxRadius;
    this.joyKnob.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
  }

  _resetJoystick() {
    this.moveTouchId = null;
    this.joyX = 0;
    this.joyY = 0;
    if (this.joyBase) this.joyBase.classList.remove("active");
    if (this.joyKnob) this.joyKnob.style.transform = "translate3d(0px, 0px, 0)";
  }

  _applyLookDelta(dx, dy, baseSens) {
    const sens = baseSens * this.lookSensitivity;
    this.yaw -= dx * sens;
    this.pitch = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, this.pitch - dy * sens));
  }

  resetPose(x = 0, z = 0, yaw = 0, pitch = 0) {
    this.x = x;
    this.z = z;
    this.yaw = yaw;
    this.pitch = pitch;
    this._resetJoystick();
    this.lookTouchId = null;
    this.mouseDragging = false;
    this.camera.position.set(this.x, EYE_HEIGHT, this.z);
    this.camera.rotation.set(this.pitch, this.yaw, 0, "YXZ");
  }

  setEnabled(value) {
    this.enabled = value;
    if (!value) {
      this._resetJoystick();
      this.keys.clear();
      this.lookTouchId = null;
      this.mouseDragging = false;
      if (document.pointerLockElement === this.canvas && document.exitPointerLock) {
        document.exitPointerLock();
      }
    }
  }

  update(dt, bobOffsetY = 0) {
    if (!this.enabled) return 0;

    let forward = -this.joyY;
    let strafe = this.joyX;

    if (this.keys.has("KeyW") || this.keys.has("ArrowUp")) forward += 1;
    if (this.keys.has("KeyS") || this.keys.has("ArrowDown")) forward -= 1;
    if (this.keys.has("KeyD") || this.keys.has("ArrowRight")) strafe += 1;
    if (this.keys.has("KeyA") || this.keys.has("ArrowLeft")) strafe -= 1;

    const mag = Math.hypot(forward, strafe);
    let movedDist = 0;

    if (mag > 0.08) {
      const clampMag = Math.min(1, mag);
      const nf = (forward / mag) * clampMag;
      const ns = (strafe / mag) * clampMag;

      const fx = -Math.sin(this.yaw);
      const fz = -Math.cos(this.yaw);
      const rx = Math.cos(this.yaw);
      const rz = -Math.sin(this.yaw);

      const vx = (fx * nf + rx * ns) * MOVE_SPEED * dt;
      const vz = (fz * nf + rz * ns) * MOVE_SPEED * dt;

      const prevX = this.x;
      const prevZ = this.z;
      const resolved = this._resolveCollision(this.x + vx, this.z + vz);
      this.x = resolved.x;
      this.z = resolved.z;
      movedDist = Math.hypot(this.x - prevX, this.z - prevZ);
    }

    this.camera.position.set(this.x, EYE_HEIGHT + bobOffsetY, this.z);
    this.camera.rotation.set(this.pitch, this.yaw, 0, "YXZ");
    return movedDist;
  }

  _resolveCollision(nx, nz) {
    let x = nx;
    let z = nz;

    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < this.colliders.length; i++) {
        const box = this.colliders[i];
        const closestX = Math.max(box.minX, Math.min(x, box.maxX));
        const closestZ = Math.max(box.minZ, Math.min(z, box.maxZ));

        const dx = x - closestX;
        const dz = z - closestZ;
        const distSq = dx * dx + dz * dz;

        if (distSq < PLAYER_RADIUS * PLAYER_RADIUS) {
          if (distSq > 1e-8) {
            const dist = Math.sqrt(distSq);
            const overlap = PLAYER_RADIUS - dist;
            x += (dx / dist) * overlap;
            z += (dz / dist) * overlap;
          } else {
            const leftPen = Math.abs(x - box.minX);
            const rightPen = Math.abs(box.maxX - x);
            const topPen = Math.abs(z - box.minZ);
            const bottomPen = Math.abs(box.maxZ - z);
            const minPen = Math.min(leftPen, rightPen, topPen, bottomPen);
            if (minPen === leftPen) x = box.minX - PLAYER_RADIUS;
            else if (minPen === rightPen) x = box.maxX + PLAYER_RADIUS;
            else if (minPen === topPen) z = box.minZ - PLAYER_RADIUS;
            else z = box.maxZ + PLAYER_RADIUS;
          }
        }
      }
    }

    return { x, z };
  }
}
