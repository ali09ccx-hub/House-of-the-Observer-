// محرك WebGL ثلاثي الأبعاد محلي بالكامل (متوافق مع واجهة Three.js)
// يعمل بدون إنترنت وبأداء ثابت 60 إطار/ثانية على الهاتف مع ظلال ناعمة وخامات PS1 حادة

(function (global) {
  "use strict";

  const NearestFilter = 1003;
  const LinearFilter = 1006;
  const RepeatWrapping = 1000;
  const ClampToEdgeWrapping = 1001;
  const FrontSide = 0;
  const BackSide = 1;
  const DoubleSide = 2;
  const sRGBEncoding = 3001;
  const PCFSoftShadowMap = 2;

  class Color {
    constructor(val = 0xffffff) {
      this.r = 1;
      this.g = 1;
      this.b = 1;
      this.set(val);
    }
    set(val) {
      if (typeof val === "number") return this.setHex(val);
      if (val instanceof Color) {
        this.r = val.r;
        this.g = val.g;
        this.b = val.b;
      }
      return this;
    }
    setHex(hex) {
      hex = Math.floor(hex);
      this.r = ((hex >> 16) & 255) / 255;
      this.g = ((hex >> 8) & 255) / 255;
      this.b = (hex & 255) / 255;
      return this;
    }
  }

  class Vector2 {
    constructor(x = 0, y = 0) {
      this.x = x;
      this.y = y;
    }
    set(x, y) {
      this.x = x;
      this.y = y;
      return this;
    }
  }

  class Vector3 {
    constructor(x = 0, y = 0, z = 0) {
      this.x = x;
      this.y = y;
      this.z = z;
    }
    set(x, y, z) {
      this.x = x;
      this.y = y;
      this.z = z;
      return this;
    }
  }

  class Euler {
    constructor(x = 0, y = 0, z = 0, order = "XYZ") {
      this.x = x;
      this.y = y;
      this.z = z;
      this.order = order;
    }
    set(x, y, z, order) {
      this.x = x;
      this.y = y;
      this.z = z;
      if (order) this.order = order;
      return this;
    }
  }

  // --- عمليات المصفوفات 4x4 (Column-major) ---
  function mat4Identity(out) {
    out.fill(0);
    out[0] = 1;
    out[5] = 1;
    out[10] = 1;
    out[15] = 1;
    return out;
  }

  function mat4Mul(a, b, out) {
    const a00 = a[0], a01 = a[1], a02 = a[2], a03 = a[3];
    const a10 = a[4], a11 = a[5], a12 = a[6], a13 = a[7];
    const a20 = a[8], a21 = a[9], a22 = a[10], a23 = a[11];
    const a30 = a[12], a31 = a[13], a32 = a[14], a33 = a[15];

    for (let i = 0; i < 4; i++) {
      const b0 = b[i * 4], b1 = b[i * 4 + 1], b2 = b[i * 4 + 2], b3 = b[i * 4 + 3];
      out[i * 4] = a00 * b0 + a10 * b1 + a20 * b2 + a30 * b3;
      out[i * 4 + 1] = a01 * b0 + a11 * b1 + a21 * b2 + a31 * b3;
      out[i * 4 + 2] = a02 * b0 + a12 * b1 + a22 * b2 + a32 * b3;
      out[i * 4 + 3] = a03 * b0 + a13 * b1 + a23 * b2 + a33 * b3;
    }
    return out;
  }

  function mat3Mul(a, b, out) {
    for (let c = 0; c < 3; c++) {
      const b0 = b[c * 3], b1 = b[c * 3 + 1], b2 = b[c * 3 + 2];
      out[c * 3] = a[0] * b0 + a[3] * b1 + a[6] * b2;
      out[c * 3 + 1] = a[1] * b0 + a[4] * b1 + a[7] * b2;
      out[c * 3 + 2] = a[2] * b0 + a[5] * b1 + a[8] * b2;
    }
    return out;
  }

  const _rx = new Float32Array(9);
  const _ry = new Float32Array(9);
  const _rz = new Float32Array(9);
  const _rt = new Float32Array(9);
  const _rf = new Float32Array(9);

  function composeTRS(pos, rot, scale, out) {
    const cx = Math.cos(rot.x), sx = Math.sin(rot.x);
    const cy = Math.cos(rot.y), sy = Math.sin(rot.y);
    const cz = Math.cos(rot.z), sz = Math.sin(rot.z);

    _rx[0] = 1; _rx[3] = 0; _rx[6] = 0;
    _rx[1] = 0; _rx[4] = cx; _rx[7] = -sx;
    _rx[2] = 0; _rx[5] = sx; _rx[8] = cx;

    _ry[0] = cy; _ry[3] = 0; _ry[6] = sy;
    _ry[1] = 0; _ry[4] = 1; _ry[7] = 0;
    _ry[2] = -sy; _ry[5] = 0; _ry[8] = cy;

    _rz[0] = cz; _rz[3] = -sz; _rz[6] = 0;
    _rz[1] = sz; _rz[4] = cz; _rz[7] = 0;
    _rz[2] = 0; _rz[5] = 0; _rz[8] = 1;

    if (rot.order === "YXZ") {
      mat3Mul(_ry, _rx, _rt);
      mat3Mul(_rt, _rz, _rf);
    } else {
      mat3Mul(_rx, _ry, _rt);
      mat3Mul(_rt, _rz, _rf);
    }

    out[0] = _rf[0] * scale.x; out[1] = _rf[1] * scale.x; out[2] = _rf[2] * scale.x; out[3] = 0;
    out[4] = _rf[3] * scale.y; out[5] = _rf[4] * scale.y; out[6] = _rf[5] * scale.y; out[7] = 0;
    out[8] = _rf[6] * scale.z; out[9] = _rf[7] * scale.z; out[10] = _rf[8] * scale.z; out[11] = 0;
    out[12] = pos.x; out[13] = pos.y; out[14] = pos.z; out[15] = 1;
    return out;
  }

  function mat4Invert(m, out) {
    const m00 = m[0], m01 = m[1], m02 = m[2], m03 = m[3];
    const m10 = m[4], m11 = m[5], m12 = m[6], m13 = m[7];
    const m20 = m[8], m21 = m[9], m22 = m[10], m23 = m[11];
    const m30 = m[12], m31 = m[13], m32 = m[14], m33 = m[15];

    const b00 = m00 * m11 - m01 * m10, b01 = m00 * m12 - m02 * m10;
    const b02 = m00 * m13 - m03 * m10, b03 = m01 * m12 - m02 * m11;
    const b04 = m01 * m13 - m03 * m11, b05 = m02 * m13 - m03 * m12;
    const b06 = m20 * m31 - m21 * m30, b07 = m20 * m32 - m22 * m30;
    const b08 = m20 * m33 - m23 * m30, b09 = m21 * m32 - m22 * m31;
    const b10 = m21 * m33 - m23 * m31, b11 = m22 * m33 - m23 * m32;

    let det = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06;
    if (!det) return mat4Identity(out);
    det = 1.0 / det;

    out[0] = (m11 * b11 - m12 * b10 + m13 * b09) * det;
    out[1] = (m02 * b10 - m01 * b11 - m03 * b09) * det;
    out[2] = (m31 * b05 - m32 * b04 + m33 * b03) * det;
    out[3] = (m22 * b04 - m21 * b05 - m23 * b03) * det;
    out[4] = (m12 * b08 - m10 * b11 - m13 * b07) * det;
    out[5] = (m00 * b11 - m02 * b08 + m03 * b07) * det;
    out[6] = (m32 * b02 - m30 * b05 - m33 * b01) * det;
    out[7] = (m20 * b05 - m22 * b02 + m23 * b01) * det;
    out[8] = (m10 * b10 - m11 * b08 + m13 * b06) * det;
    out[9] = (m01 * b08 - m00 * b10 - m03 * b06) * det;
    out[10] = (m30 * b04 - m31 * b02 + m33 * b00) * det;
    out[11] = (m21 * b02 - m20 * b04 - m23 * b00) * det;
    out[12] = (m11 * b07 - m10 * b09 - m12 * b06) * det;
    out[13] = (m00 * b09 - m01 * b07 + m02 * b06) * det;
    out[14] = (m31 * b01 - m30 * b03 - m32 * b00) * det;
    out[15] = (m20 * b03 - m21 * b01 + m22 * b00) * det;
    return out;
  }

  function normalMatrixFromMat4(m, out) {
    const a00 = m[0], a01 = m[1], a02 = m[2];
    const a10 = m[4], a11 = m[5], a12 = m[6];
    const a20 = m[8], a21 = m[9], a22 = m[10];

    const b01 = a22 * a11 - a12 * a21;
    const b11 = -a22 * a10 + a12 * a20;
    const b21 = a21 * a10 - a11 * a20;

    let det = a00 * b01 + a01 * b11 + a02 * b21;
    if (!det) {
      out[0] = 1; out[1] = 0; out[2] = 0;
      out[3] = 0; out[4] = 1; out[5] = 0;
      out[6] = 0; out[7] = 0; out[8] = 1;
      return out;
    }
    det = 1.0 / det;
    // Transpose of inverse 3x3
    out[0] = b01 * det;
    out[1] = (-a22 * a01 + a02 * a21) * det;
    out[2] = (a12 * a01 - a02 * a11) * det;
    out[3] = b11 * det;
    out[4] = (a22 * a00 - a02 * a20) * det;
    out[5] = (-a12 * a00 + a02 * a10) * det;
    out[6] = b21 * det;
    out[7] = (-a21 * a00 + a01 * a20) * det;
    out[8] = (a11 * a00 - a01 * a10) * det;
    return out;
  }

  function mat4Perspective(fovDeg, aspect, near, far, out) {
    const f = 1.0 / Math.tan((fovDeg * Math.PI) / 360);
    const nf = 1 / (near - far);
    out.fill(0);
    out[0] = f / aspect;
    out[5] = f;
    out[10] = (far + near) * nf;
    out[11] = -1;
    out[14] = 2 * far * near * nf;
    return out;
  }

  function mat4Ortho(left, right, bottom, top, near, far, out) {
    const lr = 1 / (left - right);
    const bt = 1 / (bottom - top);
    const nf = 1 / (near - far);
    out.fill(0);
    out[0] = -2 * lr;
    out[5] = -2 * bt;
    out[10] = 2 * nf;
    out[12] = (left + right) * lr;
    out[13] = (top + bottom) * bt;
    out[14] = (far + near) * nf;
    out[15] = 1;
    return out;
  }

  function mat4LookAt(eye, target, up, out) {
    let zx = eye.x - target.x, zy = eye.y - target.y, zz = eye.z - target.z;
    let len = Math.hypot(zx, zy, zz) || 1;
    zx /= len; zy /= len; zz /= len;

    let xx = up.y * zz - up.z * zy;
    let xy = up.z * zx - up.x * zz;
    let xz = up.x * zy - up.y * zx;
    len = Math.hypot(xx, xy, xz) || 1;
    xx /= len; xy /= len; xz /= len;

    const yx = zy * xz - zz * xy;
    const yy = zz * xx - zx * xz;
    const yz = zx * xy - zy * xx;

    out[0] = xx; out[4] = xy; out[8] = xz; out[12] = -(xx * eye.x + xy * eye.y + xz * eye.z);
    out[1] = yx; out[5] = yy; out[9] = yz; out[13] = -(yx * eye.x + yy * eye.y + yz * eye.z);
    out[2] = zx; out[6] = zy; out[10] = zz; out[14] = -(zx * eye.x + zy * eye.y + zz * eye.z);
    out[3] = 0; out[7] = 0; out[11] = 0; out[15] = 1;
    return out;
  }

  // --- الكائنات الأساسية ---
  class Object3D {
    constructor() {
      this.position = new Vector3();
      this.rotation = new Euler();
      this.scale = new Vector3(1, 1, 1);
      this.children = [];
      this.visible = true;
      this.castShadow = false;
      this.receiveShadow = false;
      this.matrix = mat4Identity(new Float32Array(16));
      this.matrixWorld = mat4Identity(new Float32Array(16));
    }
    add(...objs) {
      for (const obj of objs) {
        if (obj) this.children.push(obj);
      }
      return this;
    }
    remove(obj) {
      const idx = this.children.indexOf(obj);
      if (idx !== -1) this.children.splice(idx, 1);
      return this;
    }
    updateWorldMatrix(parentWorld) {
      composeTRS(this.position, this.rotation, this.scale, this.matrix);
      if (parentWorld) {
        mat4Mul(parentWorld, this.matrix, this.matrixWorld);
      } else {
        this.matrixWorld.set(this.matrix);
      }
      for (let i = 0; i < this.children.length; i++) {
        this.children[i].updateWorldMatrix(this.matrixWorld);
      }
    }
  }

  class Group extends Object3D {}

  class Fog {
    constructor(color = 0x000000, near = 1, far = 100) {
      this.color = new Color(color);
      this.near = near;
      this.far = far;
    }
  }

  class Scene extends Object3D {
    constructor() {
      super();
      this.background = new Color(0x000000);
      this.fog = null;
    }
  }

  class PerspectiveCamera extends Object3D {
    constructor(fov = 60, aspect = 1, near = 0.1, far = 100) {
      super();
      this.fov = fov;
      this.aspect = aspect;
      this.near = near;
      this.far = far;
      this.projectionMatrix = new Float32Array(16);
      this.viewMatrix = new Float32Array(16);
      this.updateProjectionMatrix();
    }
    updateProjectionMatrix() {
      mat4Perspective(this.fov, this.aspect, this.near, this.far, this.projectionMatrix);
    }
    updateViewMatrix() {
      composeTRS(this.position, this.rotation, this.scale, this.matrixWorld);
      mat4Invert(this.matrixWorld, this.viewMatrix);
    }
  }

  // --- الأضواء ---
  class HemisphereLight extends Object3D {
    constructor(skyColor = 0xffffff, groundColor = 0x444444, intensity = 1) {
      super();
      this.isHemisphereLight = true;
      this.color = new Color(skyColor);
      this.groundColor = new Color(groundColor);
      this.intensity = intensity;
    }
  }

  class DirectionalLight extends Object3D {
    constructor(color = 0xffffff, intensity = 1) {
      super();
      this.isDirectionalLight = true;
      this.color = new Color(color);
      this.intensity = intensity;
      this.shadow = {
        mapSize: { width: 512, height: 512 },
        bias: -0.002,
        camera: { near: 1, far: 25, left: -10, right: 10, top: 10, bottom: -10 },
      };
    }
  }

  class PointLight extends Object3D {
    constructor(color = 0xffffff, intensity = 1, distance = 10, decay = 1.4) {
      super();
      this.isPointLight = true;
      this.color = new Color(color);
      this.intensity = intensity;
      this.distance = distance;
      this.decay = decay;
    }
  }

  // --- الخامات والمواد ---
  class CanvasTexture {
    constructor(canvas) {
      this.image = canvas;
      this.magFilter = NearestFilter;
      this.minFilter = NearestFilter;
      this.wrapS = ClampToEdgeWrapping;
      this.wrapT = ClampToEdgeWrapping;
      this.repeat = new Vector2(1, 1);
      this.generateMipmaps = false;
      this.encoding = sRGBEncoding;
      this.needsUpdate = true;
      this._glTex = null;
    }
  }

  class Material {
    constructor(params = {}) {
      this.color = new Color(params.color !== undefined ? params.color : 0xffffff);
      this.map = params.map || null;
      this.side = params.side !== undefined ? params.side : FrontSide;
      this.transparent = Boolean(params.transparent);
      this.opacity = params.opacity !== undefined ? params.opacity : 1.0;
      this.needsUpdate = false;
    }
  }

  class MeshBasicMaterial extends Material {
    constructor(params = {}) {
      super(params);
      this.isBasic = true;
    }
  }

  class MeshLambertMaterial extends Material {
    constructor(params = {}) {
      super(params);
      this.isBasic = false;
      this.emissive = new Color(params.emissive !== undefined ? params.emissive : 0x000000);
      this.emissiveIntensity = params.emissiveIntensity !== undefined ? params.emissiveIntensity : 1.0;
    }
  }

  // --- الأشكال الهندسية ---
  class Geometry {
    constructor(positions, normals, uvs, indices) {
      this.positions = positions;
      this.normals = normals;
      this.uvs = uvs;
      this.indices = indices;
      this._gpu = null;
    }
  }

  class BoxGeometry extends Geometry {
    constructor(w = 1, h = 1, d = 1) {
      const hw = w / 2, hh = h / 2, hd = d / 2;
      const pos = [], norm = [], uv = [], idx = [];
      const faces = [
        // +X
        [[hw, -hh, hd], [hw, -hh, -hd], [hw, hh, -hd], [hw, hh, hd], [1, 0, 0]],
        // -X
        [[-hw, -hh, -hd], [-hw, -hh, hd], [-hw, hh, hd], [-hw, hh, -hd], [-1, 0, 0]],
        // +Y
        [[-hw, hh, hd], [hw, hh, hd], [hw, hh, -hd], [-hw, hh, -hd], [0, 1, 0]],
        // -Y
        [[-hw, -hh, -hd], [hw, -hh, -hd], [hw, -hh, hd], [-hw, -hh, hd], [0, -1, 0]],
        // +Z
        [[-hw, -hh, hd], [hw, -hh, hd], [hw, hh, hd], [-hw, hh, hd], [0, 0, 1]],
        // -Z
        [[hw, -hh, -hd], [-hw, -hh, -hd], [-hw, hh, -hd], [hw, hh, -hd], [0, 0, -1]],
      ];
      let base = 0;
      for (const f of faces) {
        const n = f[4];
        for (let i = 0; i < 4; i++) {
          pos.push(f[i][0], f[i][1], f[i][2]);
          norm.push(n[0], n[1], n[2]);
        }
        uv.push(0, 0, 1, 0, 1, 1, 0, 1);
        idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
        base += 4;
      }
      super(new Float32Array(pos), new Float32Array(norm), new Float32Array(uv), new Uint16Array(idx));
    }
  }

  class PlaneGeometry extends Geometry {
    constructor(w = 1, h = 1) {
      const hw = w / 2, hh = h / 2;
      const pos = new Float32Array([-hw, -hh, 0, hw, -hh, 0, hw, hh, 0, -hw, hh, 0]);
      const norm = new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1]);
      const uv = new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]);
      const idx = new Uint16Array([0, 1, 2, 0, 2, 3]);
      super(pos, norm, uv, idx);
    }
  }

  class CircleGeometry extends Geometry {
    constructor(radius = 1, segments = 12) {
      const pos = [0, 0, 0], norm = [0, 0, 1], uv = [0.5, 0.5], idx = [];
      for (let i = 0; i <= segments; i++) {
        const a = (i / segments) * Math.PI * 2;
        const c = Math.cos(a), s = Math.sin(a);
        pos.push(c * radius, s * radius, 0);
        norm.push(0, 0, 1);
        uv.push(c * 0.5 + 0.5, s * 0.5 + 0.5);
      }
      for (let i = 1; i <= segments; i++) {
        idx.push(0, i, i + 1);
      }
      super(new Float32Array(pos), new Float32Array(norm), new Float32Array(uv), new Uint16Array(idx));
    }
  }

  class CylinderGeometry extends Geometry {
    constructor(rt = 0.5, rb = 0.5, h = 1, segs = 8) {
      const hh = h / 2;
      const pos = [], norm = [], uv = [], idx = [];
      // الجانب
      const slope = (rb - rt) / h;
      const nLen = Math.hypot(1, slope);
      const startSide = 0;
      for (let i = 0; i <= segs; i++) {
        const u = i / segs;
        const a = u * Math.PI * 2;
        const sa = Math.sin(a), ca = Math.cos(a);
        const nx = sa / nLen, ny = slope / nLen, nz = ca / nLen;
        pos.push(sa * rt, hh, ca * rt);
        norm.push(nx, ny, nz);
        uv.push(u, 1);
        pos.push(sa * rb, -hh, ca * rb);
        norm.push(nx, ny, nz);
        uv.push(u, 0);
      }
      for (let i = 0; i < segs; i++) {
        const b = startSide + i * 2;
        idx.push(b, b + 1, b + 3, b, b + 3, b + 2);
      }
      // الغطاء العلوي
      const topCenter = pos.length / 3;
      pos.push(0, hh, 0); norm.push(0, 1, 0); uv.push(0.5, 0.5);
      for (let i = 0; i <= segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const sa = Math.sin(a), ca = Math.cos(a);
        pos.push(sa * rt, hh, ca * rt);
        norm.push(0, 1, 0);
        uv.push(sa * 0.5 + 0.5, ca * 0.5 + 0.5);
      }
      for (let i = 1; i <= segs; i++) idx.push(topCenter, topCenter + i, topCenter + i + 1);
      // الغطاء السفلي
      const botCenter = pos.length / 3;
      pos.push(0, -hh, 0); norm.push(0, -1, 0); uv.push(0.5, 0.5);
      for (let i = 0; i <= segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const sa = Math.sin(a), ca = Math.cos(a);
        pos.push(sa * rb, -hh, ca * rb);
        norm.push(0, -1, 0);
        uv.push(sa * 0.5 + 0.5, ca * 0.5 + 0.5);
      }
      for (let i = 1; i <= segs; i++) idx.push(botCenter, botCenter + i + 1, botCenter + i);
      super(new Float32Array(pos), new Float32Array(norm), new Float32Array(uv), new Uint16Array(idx));
    }
  }

  class SphereGeometry extends Geometry {
    constructor(radius = 0.5, wSeg = 10, hSeg = 8) {
      const pos = [], norm = [], uv = [], idx = [];
      for (let y = 0; y <= hSeg; y++) {
        const v = y / hSeg;
        const phi = v * Math.PI;
        for (let x = 0; x <= wSeg; x++) {
          const u = x / wSeg;
          const theta = u * Math.PI * 2;
          const nx = -Math.cos(theta) * Math.sin(phi);
          const ny = Math.cos(phi);
          const nz = Math.sin(theta) * Math.sin(phi);
          pos.push(nx * radius, ny * radius, nz * radius);
          norm.push(nx, ny, nz);
          uv.push(u, 1 - v);
        }
      }
      const stride = wSeg + 1;
      for (let y = 0; y < hSeg; y++) {
        for (let x = 0; x < wSeg; x++) {
          const a = y * stride + x;
          const b = a + 1;
          const c = a + stride;
          const d = c + 1;
          if (y !== 0) idx.push(a, c, b);
          if (y !== hSeg - 1) idx.push(b, c, d);
        }
      }
      super(new Float32Array(pos), new Float32Array(norm), new Float32Array(uv), new Uint16Array(idx));
    }
  }

  class DodecahedronGeometry extends Geometry {
    constructor(radius = 0.5) {
      // متعدد وجوه مسطّح منخفض المضلعات بأسلوب PS1
      const t = (1 + Math.sqrt(5)) / 2;
      const rawVerts = [
        [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
        [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
        [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1],
      ].map(([x, y, z]) => {
        const l = Math.hypot(x, y, z);
        return [(x / l) * radius, (y / l) * radius, (z / l) * radius];
      });
      const faces = [
        [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
        [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
        [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
        [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
      ];
      const pos = [], norm = [], uv = [], idx = [];
      let k = 0;
      for (const [ia, ib, ic] of faces) {
        const a = rawVerts[ia], b = rawVerts[ib], c = rawVerts[ic];
        const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
        const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
        let nx = uy * vz - uz * vy;
        let ny = uz * vx - ux * vz;
        let nz = ux * vy - uy * vx;
        const nl = Math.hypot(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;
        pos.push(...a, ...b, ...c);
        norm.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
        uv.push(0, 0, 1, 0, 0.5, 1);
        idx.push(k, k + 1, k + 2);
        k += 3;
      }
      super(new Float32Array(pos), new Float32Array(norm), new Float32Array(uv), new Uint16Array(idx));
    }
  }

  class Mesh extends Object3D {
    constructor(geometry, material) {
      super();
      this.isMesh = true;
      this.geometry = geometry;
      this.material = material;
    }
  }

  // --- مظللات WebGL (تمرير الظلال + التمرير الرئيسي) ---
  const SHADOW_VS = `
    attribute vec3 aPos;
    uniform mat4 uLightMVP;
    void main() {
      gl_Position = uLightMVP * vec4(aPos, 1.0);
    }
  `;

  const SHADOW_FS = `
    precision mediump float;
    vec4 packDepth(float depth) {
      vec4 bitShift = vec4(1.0, 255.0, 65025.0, 16581375.0);
      vec4 bitMask = vec4(1.0 / 255.0, 1.0 / 255.0, 1.0 / 255.0, 0.0);
      vec4 comp = fract(depth * bitShift);
      comp -= comp.yzww * bitMask;
      return comp;
    }
    void main() {
      gl_FragColor = packDepth(gl_FragCoord.z);
    }
  `;

  const MAIN_VS = `
    attribute vec3 aPos;
    attribute vec3 aNorm;
    attribute vec2 aUv;
    uniform mat4 uModel;
    uniform mat4 uView;
    uniform mat4 uProj;
    uniform mat3 uNormMat;
    uniform mat4 uLightMatrix;
    varying vec3 vWorldPos;
    varying vec3 vNormal;
    varying vec2 vUv;
    varying vec4 vShadowPos;
    void main() {
      vec4 worldPos = uModel * vec4(aPos, 1.0);
      vWorldPos = worldPos.xyz;
      vNormal = normalize(uNormMat * aNorm);
      vUv = aUv;
      vShadowPos = uLightMatrix * worldPos;
      gl_Position = uProj * uView * worldPos;
    }
  `;

  const MAIN_FS = `
    precision mediump float;
    varying vec3 vWorldPos;
    varying vec3 vNormal;
    varying vec2 vUv;
    varying vec4 vShadowPos;

    uniform vec3 uColor;
    uniform float uOpacity;
    uniform float uIsBasic;
    uniform vec3 uEmissive;
    uniform float uHasMap;
    uniform sampler2D uMap;
    uniform vec2 uRepeat;

    uniform vec3 uHemiSky;
    uniform vec3 uHemiGround;
    uniform float uHemiIntensity;

    uniform vec3 uDirDir;
    uniform vec3 uDirColor;
    uniform float uDirIntensity;

    uniform int uPointCount;
    uniform vec3 uPointPos[8];
    uniform vec3 uPointColor[8];
    uniform float uPointIntensity[8];
    uniform float uPointDist[8];
    uniform float uPointDecay[8];

    uniform sampler2D uShadowMap;
    uniform float uReceiveShadow;
    uniform float uShadowBias;
    uniform float uShadowTexel;

    uniform vec3 uCameraPos;
    uniform vec3 uFogColor;
    uniform float uFogNear;
    uniform float uFogFar;

    float unpackDepth(vec4 rgba) {
      return dot(rgba, vec4(1.0, 1.0/255.0, 1.0/65025.0, 1.0/16581375.0));
    }

    float calcShadow() {
      if (uReceiveShadow < 0.5) return 1.0;
      vec3 proj = vShadowPos.xyz / vShadowPos.w;
      proj = proj * 0.5 + 0.5;
      if (proj.x < 0.01 || proj.x > 0.99 || proj.y < 0.01 || proj.y > 0.99 || proj.z > 1.0) {
        return 1.0;
      }
      float currentDepth = proj.z + uShadowBias;
      float shadow = 0.0;
      shadow += (currentDepth > unpackDepth(texture2D(uShadowMap, proj.xy))) ? 0.0 : 1.0;
      shadow += (currentDepth > unpackDepth(texture2D(uShadowMap, proj.xy + vec2(uShadowTexel, 0.0)))) ? 0.0 : 1.0;
      shadow += (currentDepth > unpackDepth(texture2D(uShadowMap, proj.xy + vec2(-uShadowTexel, 0.0)))) ? 0.0 : 1.0;
      shadow += (currentDepth > unpackDepth(texture2D(uShadowMap, proj.xy + vec2(0.0, uShadowTexel)))) ? 0.0 : 1.0;
      shadow += (currentDepth > unpackDepth(texture2D(uShadowMap, proj.xy + vec2(0.0, -uShadowTexel)))) ? 0.0 : 1.0;
      return mix(0.45, 1.0, shadow / 5.0);
    }

    void main() {
      vec4 texel = vec4(1.0);
      if (uHasMap > 0.5) {
        texel = texture2D(uMap, vUv * uRepeat);
      }
      vec3 baseColor = uColor * texel.rgb;
      float alpha = uOpacity * texel.a;

      vec3 finalRgb;
      if (uIsBasic > 0.5) {
        finalRgb = baseColor;
      } else {
        vec3 N = normalize(vNormal);
        vec3 hemi = mix(uHemiGround, uHemiSky, N.y * 0.5 + 0.5) * uHemiIntensity;
        float ndl = max(dot(N, normalize(uDirDir)), 0.0);
        float shadow = calcShadow();
        vec3 dirLight = uDirColor * uDirIntensity * ndl * shadow;

        vec3 ptLight = vec3(0.0);
        for (int i = 0; i < 8; i++) {
          if (i >= uPointCount) break;
          vec3 toLight = uPointPos[i] - vWorldPos;
          float d = length(toLight);
          if (d < uPointDist[i]) {
            vec3 L = toLight / max(d, 0.0001);
            float diff = max(dot(N, L), 0.0);
            float att = pow(max(1.0 - d / uPointDist[i], 0.0001), uPointDecay[i]);
            ptLight += uPointColor[i] * uPointIntensity[i] * diff * att;
          }
        }

        finalRgb = baseColor * (hemi + dirLight + ptLight) + uEmissive;
      }

      float viewDist = length(uCameraPos - vWorldPos);
      float fogFactor = clamp((viewDist - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
      finalRgb = mix(finalRgb, uFogColor, fogFactor * 0.85);
      gl_FragColor = vec4(finalRgb, alpha);
    }
  `;

  function compileShader(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.error("Shader compile error:", gl.getShaderInfoLog(sh));
    }
    return sh;
  }

  function linkProgram(gl, vsSrc, fsSrc) {
    const prog = gl.createProgram();
    gl.attachShader(prog, compileShader(gl, gl.VERTEX_SHADER, vsSrc));
    gl.attachShader(prog, compileShader(gl, gl.FRAGMENT_SHADER, fsSrc));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error("Program link error:", gl.getProgramInfoLog(prog));
    }
    return prog;
  }

  function isPOT(n) {
    return (n & (n - 1)) === 0 && n > 0;
  }

  class WebGLRenderer {
    constructor(opts = {}) {
      this.domElement = opts.canvas || document.createElement("canvas");
      this.gl = this.domElement.getContext("webgl", {
        antialias: Boolean(opts.antialias),
        alpha: false,
        powerPreference: opts.powerPreference || "high-performance",
      });
      this.shadowMap = { enabled: false, type: PCFSoftShadowMap };
      this.outputEncoding = sRGBEncoding;
      this.pixelRatio = 1;
      this.width = 640;
      this.height = 360;

      const gl = this.gl;
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.CULL_FACE);
      gl.cullFace(gl.BACK);

      this._mainProg = linkProgram(gl, MAIN_VS, MAIN_FS);
      this._shadowProg = linkProgram(gl, SHADOW_VS, SHADOW_FS);
      this._cacheLocations();
      this._initShadowFBO(512);

      this._normMat = new Float32Array(9);
      this._lightView = new Float32Array(16);
      this._lightProj = new Float32Array(16);
      this._lightVP = new Float32Array(16);
      this._lightMVP = new Float32Array(16);
    }

    _cacheLocations() {
      const gl = this.gl;
      const m = this._mainProg;
      this._mLoc = {
        aPos: gl.getAttribLocation(m, "aPos"),
        aNorm: gl.getAttribLocation(m, "aNorm"),
        aUv: gl.getAttribLocation(m, "aUv"),
        uModel: gl.getUniformLocation(m, "uModel"),
        uView: gl.getUniformLocation(m, "uView"),
        uProj: gl.getUniformLocation(m, "uProj"),
        uNormMat: gl.getUniformLocation(m, "uNormMat"),
        uLightMatrix: gl.getUniformLocation(m, "uLightMatrix"),
        uColor: gl.getUniformLocation(m, "uColor"),
        uOpacity: gl.getUniformLocation(m, "uOpacity"),
        uIsBasic: gl.getUniformLocation(m, "uIsBasic"),
        uEmissive: gl.getUniformLocation(m, "uEmissive"),
        uHasMap: gl.getUniformLocation(m, "uHasMap"),
        uMap: gl.getUniformLocation(m, "uMap"),
        uRepeat: gl.getUniformLocation(m, "uRepeat"),
        uHemiSky: gl.getUniformLocation(m, "uHemiSky"),
        uHemiGround: gl.getUniformLocation(m, "uHemiGround"),
        uHemiIntensity: gl.getUniformLocation(m, "uHemiIntensity"),
        uDirDir: gl.getUniformLocation(m, "uDirDir"),
        uDirColor: gl.getUniformLocation(m, "uDirColor"),
        uDirIntensity: gl.getUniformLocation(m, "uDirIntensity"),
        uPointCount: gl.getUniformLocation(m, "uPointCount"),
        uPointPos: gl.getUniformLocation(m, "uPointPos[0]"),
        uPointColor: gl.getUniformLocation(m, "uPointColor[0]"),
        uPointIntensity: gl.getUniformLocation(m, "uPointIntensity[0]"),
        uPointDist: gl.getUniformLocation(m, "uPointDist[0]"),
        uPointDecay: gl.getUniformLocation(m, "uPointDecay[0]"),
        uShadowMap: gl.getUniformLocation(m, "uShadowMap"),
        uReceiveShadow: gl.getUniformLocation(m, "uReceiveShadow"),
        uShadowBias: gl.getUniformLocation(m, "uShadowBias"),
        uShadowTexel: gl.getUniformLocation(m, "uShadowTexel"),
        uCameraPos: gl.getUniformLocation(m, "uCameraPos"),
        uFogColor: gl.getUniformLocation(m, "uFogColor"),
        uFogNear: gl.getUniformLocation(m, "uFogNear"),
        uFogFar: gl.getUniformLocation(m, "uFogFar"),
      };

      const s = this._shadowProg;
      this._sLoc = {
        aPos: gl.getAttribLocation(s, "aPos"),
        uLightMVP: gl.getUniformLocation(s, "uLightMVP"),
      };
    }

    _initShadowFBO(size) {
      const gl = this.gl;
      this._shadowSize = size;
      this._shadowFBO = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, this._shadowFBO);

      this._shadowTex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, this._shadowTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this._shadowTex, 0);

      const rb = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, rb);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, size, size);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb);

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }

    setPixelRatio(r) {
      this.pixelRatio = r;
    }

    setSize(width, height, updateStyle = true) {
      this.width = Math.max(1, Math.floor(width * this.pixelRatio));
      this.height = Math.max(1, Math.floor(height * this.pixelRatio));
      this.domElement.width = this.width;
      this.domElement.height = this.height;
      if (updateStyle) {
        this.domElement.style.width = `${width}px`;
        this.domElement.style.height = `${height}px`;
      }
    }

    _ensureGeometry(geo) {
      if (geo._gpu) return geo._gpu;
      const gl = this.gl;
      const posBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
      gl.bufferData(gl.ARRAY_BUFFER, geo.positions, gl.STATIC_DRAW);

      const normBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, normBuf);
      gl.bufferData(gl.ARRAY_BUFFER, geo.normals, gl.STATIC_DRAW);

      const uvBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
      gl.bufferData(gl.ARRAY_BUFFER, geo.uvs, gl.STATIC_DRAW);

      const idxBuf = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, geo.indices, gl.STATIC_DRAW);

      geo._gpu = { posBuf, normBuf, uvBuf, idxBuf, count: geo.indices.length };
      return geo._gpu;
    }

    _ensureTexture(tex) {
      const gl = this.gl;
      if (!tex._glTex) {
        tex._glTex = gl.createTexture();
        tex.needsUpdate = true;
      }
      gl.bindTexture(gl.TEXTURE_2D, tex._glTex);
      if (tex.needsUpdate) {
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tex.image);
        const pot = isPOT(tex.image.width) && isPOT(tex.image.height);
        const filt = tex.magFilter === NearestFilter ? gl.NEAREST : gl.LINEAR;
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filt);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filt);
        const wrapS = pot && tex.wrapS === RepeatWrapping ? gl.REPEAT : gl.CLAMP_TO_EDGE;
        const wrapT = pot && tex.wrapT === RepeatWrapping ? gl.REPEAT : gl.CLAMP_TO_EDGE;
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrapS);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrapT);
        tex.needsUpdate = false;
      }
      return tex._glTex;
    }

    render(scene, camera) {
      const gl = this.gl;
      scene.updateWorldMatrix(null);
      camera.updateViewMatrix();

      const meshes = [];
      let hemiLight = null;
      let dirLight = null;
      const pointLights = [];

      function traverse(node) {
        if (!node.visible) return;
        if (node.isMesh) meshes.push(node);
        else if (node.isHemisphereLight) hemiLight = node;
        else if (node.isDirectionalLight) dirLight = node;
        else if (node.isPointLight && pointLights.length < 8) pointLights.push(node);
        for (let i = 0; i < node.children.length; i++) {
          traverse(node.children[i]);
        }
      }
      traverse(scene);

      // 1. تمرير الظلال
      if (this.shadowMap.enabled && dirLight && dirLight.castShadow) {
        const sc = dirLight.shadow.camera;
        mat4LookAt(dirLight.position, { x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: -1 }, this._lightView);
        mat4Ortho(sc.left, sc.right, sc.bottom, sc.top, sc.near, sc.far, this._lightProj);
        mat4Mul(this._lightProj, this._lightView, this._lightVP);

        gl.bindFramebuffer(gl.FRAMEBUFFER, this._shadowFBO);
        gl.viewport(0, 0, this._shadowSize, this._shadowSize);
        gl.clearColor(1, 1, 1, 1);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

        gl.useProgram(this._shadowProg);
        gl.enableVertexAttribArray(this._sLoc.aPos);
        gl.enable(gl.CULL_FACE);
        gl.cullFace(gl.BACK);

        for (let i = 0; i < meshes.length; i++) {
          const m = meshes[i];
          if (!m.castShadow) continue;
          const gpu = this._ensureGeometry(m.geometry);
          mat4Mul(this._lightVP, m.matrixWorld, this._lightMVP);
          gl.uniformMatrix4fv(this._sLoc.uLightMVP, false, this._lightMVP);
          gl.bindBuffer(gl.ARRAY_BUFFER, gpu.posBuf);
          gl.vertexAttribPointer(this._sLoc.aPos, 3, gl.FLOAT, false, 0, 0);
          gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gpu.idxBuf);
          gl.drawElements(gl.TRIANGLES, gpu.count, gl.UNSIGNED_SHORT, 0);
        }
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      } else {
        mat4Identity(this._lightVP);
      }

      // 2. التمرير الرئيسي
      gl.viewport(0, 0, this.width, this.height);
      const bg = scene.background || new Color(0x000000);
      gl.clearColor(bg.r, bg.g, bg.b, 1.0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      gl.useProgram(this._mainProg);
      const L = this._mLoc;
      gl.enableVertexAttribArray(L.aPos);
      gl.enableVertexAttribArray(L.aNorm);
      gl.enableVertexAttribArray(L.aUv);

      gl.uniformMatrix4fv(L.uView, false, camera.viewMatrix);
      gl.uniformMatrix4fv(L.uProj, false, camera.projectionMatrix);
      gl.uniformMatrix4fv(L.uLightMatrix, false, this._lightVP);
      gl.uniform3f(L.uCameraPos, camera.position.x, camera.position.y, camera.position.z);

      if (scene.fog) {
        gl.uniform3f(L.uFogColor, scene.fog.color.r, scene.fog.color.g, scene.fog.color.b);
        gl.uniform1f(L.uFogNear, scene.fog.near);
        gl.uniform1f(L.uFogFar, scene.fog.far);
      } else {
        gl.uniform3f(L.uFogColor, 0, 0, 0);
        gl.uniform1f(L.uFogNear, 100);
        gl.uniform1f(L.uFogFar, 200);
      }

      if (hemiLight) {
        gl.uniform3f(L.uHemiSky, hemiLight.color.r, hemiLight.color.g, hemiLight.color.b);
        gl.uniform3f(L.uHemiGround, hemiLight.groundColor.r, hemiLight.groundColor.g, hemiLight.groundColor.b);
        gl.uniform1f(L.uHemiIntensity, hemiLight.intensity);
      } else {
        gl.uniform3f(L.uHemiSky, 1, 1, 1);
        gl.uniform3f(L.uHemiGround, 0.4, 0.4, 0.4);
        gl.uniform1f(L.uHemiIntensity, 0.5);
      }

      if (dirLight) {
        gl.uniform3f(L.uDirDir, dirLight.position.x, dirLight.position.y, dirLight.position.z);
        gl.uniform3f(L.uDirColor, dirLight.color.r, dirLight.color.g, dirLight.color.b);
        gl.uniform1f(L.uDirIntensity, dirLight.intensity);
        gl.uniform1f(L.uShadowBias, dirLight.shadow.bias);
      } else {
        gl.uniform3f(L.uDirDir, 0, 1, 0);
        gl.uniform3f(L.uDirColor, 0, 0, 0);
        gl.uniform1f(L.uDirIntensity, 0);
        gl.uniform1f(L.uShadowBias, -0.002);
      }
      gl.uniform1f(L.uShadowTexel, 1.0 / this._shadowSize);

      // تعبئة الأضواء النقطية
      const ptCount = pointLights.length;
      gl.uniform1i(L.uPointCount, ptCount);
      if (ptCount > 0) {
        const pPos = new Float32Array(24);
        const pCol = new Float32Array(24);
        const pInt = new Float32Array(8);
        const pDist = new Float32Array(8);
        const pDec = new Float32Array(8);
        for (let i = 0; i < ptCount; i++) {
          const pl = pointLights[i];
          pPos[i * 3] = pl.matrixWorld[12];
          pPos[i * 3 + 1] = pl.matrixWorld[13];
          pPos[i * 3 + 2] = pl.matrixWorld[14];
          pCol[i * 3] = pl.color.r;
          pCol[i * 3 + 1] = pl.color.g;
          pCol[i * 3 + 2] = pl.color.b;
          pInt[i] = pl.intensity;
          pDist[i] = pl.distance > 0 ? pl.distance : 15;
          pDec[i] = pl.decay;
        }
        gl.uniform3fv(L.uPointPos, pPos);
        gl.uniform3fv(L.uPointColor, pCol);
        gl.uniform1fv(L.uPointIntensity, pInt);
        gl.uniform1fv(L.uPointDist, pDist);
        gl.uniform1fv(L.uPointDecay, pDec);
      }

      // ربط خريطة الظلال بالوحدة 1
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, this._shadowTex);
      gl.uniform1i(L.uShadowMap, 1);

      const opaque = [];
      const transparent = [];
      for (let i = 0; i < meshes.length; i++) {
        if (meshes[i].material.transparent) transparent.push(meshes[i]);
        else opaque.push(meshes[i]);
      }

      const drawMesh = (m) => {
        const mat = m.material;
        const gpu = this._ensureGeometry(m.geometry);

        if (mat.side === DoubleSide) {
          gl.disable(gl.CULL_FACE);
        } else {
          gl.enable(gl.CULL_FACE);
          gl.cullFace(mat.side === BackSide ? gl.FRONT : gl.BACK);
        }

        gl.uniformMatrix4fv(L.uModel, false, m.matrixWorld);
        normalMatrixFromMat4(m.matrixWorld, this._normMat);
        gl.uniformMatrix3fv(L.uNormMat, false, this._normMat);

        gl.uniform3f(L.uColor, mat.color.r, mat.color.g, mat.color.b);
        gl.uniform1f(L.uOpacity, mat.opacity);
        gl.uniform1f(L.uIsBasic, mat.isBasic ? 1.0 : 0.0);
        if (!mat.isBasic && mat.emissive) {
          gl.uniform3f(
            L.uEmissive,
            mat.emissive.r * mat.emissiveIntensity,
            mat.emissive.g * mat.emissiveIntensity,
            mat.emissive.b * mat.emissiveIntensity
          );
        } else {
          gl.uniform3f(L.uEmissive, 0, 0, 0);
        }
        gl.uniform1f(L.uReceiveShadow, this.shadowMap.enabled && m.receiveShadow ? 1.0 : 0.0);

        if (mat.map) {
          gl.activeTexture(gl.TEXTURE0);
          this._ensureTexture(mat.map);
          gl.uniform1i(L.uMap, 0);
          gl.uniform1f(L.uHasMap, 1.0);
          gl.uniform2f(L.uRepeat, mat.map.repeat.x, mat.map.repeat.y);
        } else {
          gl.uniform1f(L.uHasMap, 0.0);
          gl.uniform2f(L.uRepeat, 1, 1);
        }

        gl.bindBuffer(gl.ARRAY_BUFFER, gpu.posBuf);
        gl.vertexAttribPointer(L.aPos, 3, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, gpu.normBuf);
        gl.vertexAttribPointer(L.aNorm, 3, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, gpu.uvBuf);
        gl.vertexAttribPointer(L.aUv, 2, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gpu.idxBuf);
        gl.drawElements(gl.TRIANGLES, gpu.count, gl.UNSIGNED_SHORT, 0);
      };

      gl.disable(gl.BLEND);
      gl.depthMask(true);
      for (let i = 0; i < opaque.length; i++) drawMesh(opaque[i]);

      if (transparent.length > 0) {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(false);
        for (let i = 0; i < transparent.length; i++) drawMesh(transparent[i]);
        gl.depthMask(true);
        gl.disable(gl.BLEND);
      }
    }
  }

  global.THREE = {
    NearestFilter,
    LinearFilter,
    RepeatWrapping,
    ClampToEdgeWrapping,
    FrontSide,
    BackSide,
    DoubleSide,
    sRGBEncoding,
    PCFSoftShadowMap,
    Color,
    Vector2,
    Vector3,
    Euler,
    Object3D,
    Group,
    Scene,
    PerspectiveCamera,
    Fog,
    HemisphereLight,
    DirectionalLight,
    PointLight,
    CanvasTexture,
    MeshBasicMaterial,
    MeshLambertMaterial,
    BoxGeometry,
    PlaneGeometry,
    CircleGeometry,
    CylinderGeometry,
    SphereGeometry,
    DodecahedronGeometry,
    Mesh,
    WebGLRenderer,
  };
})(window);
