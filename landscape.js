/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */
const pi = { ROTATE: 0, DOLLY: 1, PAN: 2 }, hi = { ROTATE: 0, PAN: 1, DOLLY_PAN: 2, DOLLY_ROTATE: 3 }, pl = 0, oa = 1, ml = 2, Mc = 1, gl = 2, un = 3, An = 0, Ae = 1, Fe = 2, Tn = 0, mi = 1, aa = 2, ca = 3, la = 4, _l = 5, On = 100, vl = 101, xl = 102, Ml = 103, yl = 104, Sl = 200, El = 201, bl = 202, Tl = 203, Ds = 204, Ls = 205, wl = 206, Al = 207, Rl = 208, Cl = 209, Pl = 210, Dl = 211, Ll = 212, Il = 213, Ul = 214, Is = 0, Us = 1, Ns = 2, _i = 3, Fs = 4, Os = 5, Bs = 6, zs = 7, Ao = 0, Nl = 1, Fl = 2, wn = 0, Ol = 1, Bl = 2, zl = 3, kl = 4, Hl = 5, Vl = 6, Gl = 7, yc = 300, vi = 301, xi = 302, ks = 303, Hs = 304, Br = 306, Bi = 1e3, zn = 1001, Vs = 1002, Oe = 1003, Wl = 1004, Qi = 1005, He = 1006, qr = 1007, bn = 1008, en = 1009, Sc = 1010, Ec = 1011, zi = 1012, Ro = 1013, Hn = 1014, Qe = 1015, Ki = 1016, Co = 1017, Po = 1018, ki = 1020, bc = 35902, Tc = 35899, wc = 1021, Ac = 1022, Ke = 1023, Hi = 1026, Vi = 1027, zr = 1028, Do = 1029, Rc = 1030, Lo = 1031, Io = 1033, Rr = 33776, Cr = 33777, Pr = 33778, Dr = 33779, Gs = 35840, Ws = 35841, Xs = 35842, qs = 35843, Ys = 36196, Ks = 37492, Zs = 37496, js = 37808, Js = 37809, $s = 37810, Qs = 37811, to = 37812, eo = 37813, no = 37814, io = 37815, ro = 37816, so = 37817, oo = 37818, ao = 37819, co = 37820, lo = 37821, ho = 36492, uo = 36494, fo = 36495, po = 36283, mo = 36284, go = 36285, _o = 36286, Xl = 3200, ql = 3201, Cc = 0, Yl = 1, En = "", we = "srgb", Mi = "srgb-linear", Ur = "linear", ee = "srgb", Kn = 7680, ha = 519, Kl = 512, Zl = 513, jl = 514, Pc = 515, Jl = 516, $l = 517, Ql = 518, th = 519, vo = 35044, ua = "300 es", tn = 2e3, Nr = 2001;
class Wn {
  /**
   * Adds the given event listener to the given event type.
   *
   * @param {string} type - The type of event to listen to.
   * @param {Function} listener - The function that gets called when the event is fired.
   */
  addEventListener(t, e) {
    this._listeners === void 0 && (this._listeners = {});
    const n = this._listeners;
    n[t] === void 0 && (n[t] = []), n[t].indexOf(e) === -1 && n[t].push(e);
  }
  /**
   * Returns `true` if the given event listener has been added to the given event type.
   *
   * @param {string} type - The type of event.
   * @param {Function} listener - The listener to check.
   * @return {boolean} Whether the given event listener has been added to the given event type.
   */
  hasEventListener(t, e) {
    const n = this._listeners;
    return n === void 0 ? !1 : n[t] !== void 0 && n[t].indexOf(e) !== -1;
  }
  /**
   * Removes the given event listener from the given event type.
   *
   * @param {string} type - The type of event.
   * @param {Function} listener - The listener to remove.
   */
  removeEventListener(t, e) {
    const n = this._listeners;
    if (n === void 0) return;
    const r = n[t];
    if (r !== void 0) {
      const s = r.indexOf(e);
      s !== -1 && r.splice(s, 1);
    }
  }
  /**
   * Dispatches an event object.
   *
   * @param {Object} event - The event that gets fired.
   */
  dispatchEvent(t) {
    const e = this._listeners;
    if (e === void 0) return;
    const n = e[t.type];
    if (n !== void 0) {
      t.target = this;
      const r = n.slice(0);
      for (let s = 0, o = r.length; s < o; s++)
        r[s].call(this, t);
      t.target = null;
    }
  }
}
const ye = ["00", "01", "02", "03", "04", "05", "06", "07", "08", "09", "0a", "0b", "0c", "0d", "0e", "0f", "10", "11", "12", "13", "14", "15", "16", "17", "18", "19", "1a", "1b", "1c", "1d", "1e", "1f", "20", "21", "22", "23", "24", "25", "26", "27", "28", "29", "2a", "2b", "2c", "2d", "2e", "2f", "30", "31", "32", "33", "34", "35", "36", "37", "38", "39", "3a", "3b", "3c", "3d", "3e", "3f", "40", "41", "42", "43", "44", "45", "46", "47", "48", "49", "4a", "4b", "4c", "4d", "4e", "4f", "50", "51", "52", "53", "54", "55", "56", "57", "58", "59", "5a", "5b", "5c", "5d", "5e", "5f", "60", "61", "62", "63", "64", "65", "66", "67", "68", "69", "6a", "6b", "6c", "6d", "6e", "6f", "70", "71", "72", "73", "74", "75", "76", "77", "78", "79", "7a", "7b", "7c", "7d", "7e", "7f", "80", "81", "82", "83", "84", "85", "86", "87", "88", "89", "8a", "8b", "8c", "8d", "8e", "8f", "90", "91", "92", "93", "94", "95", "96", "97", "98", "99", "9a", "9b", "9c", "9d", "9e", "9f", "a0", "a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "a9", "aa", "ab", "ac", "ad", "ae", "af", "b0", "b1", "b2", "b3", "b4", "b5", "b6", "b7", "b8", "b9", "ba", "bb", "bc", "bd", "be", "bf", "c0", "c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "ca", "cb", "cc", "cd", "ce", "cf", "d0", "d1", "d2", "d3", "d4", "d5", "d6", "d7", "d8", "d9", "da", "db", "dc", "dd", "de", "df", "e0", "e1", "e2", "e3", "e4", "e5", "e6", "e7", "e8", "e9", "ea", "eb", "ec", "ed", "ee", "ef", "f0", "f1", "f2", "f3", "f4", "f5", "f6", "f7", "f8", "f9", "fa", "fb", "fc", "fd", "fe", "ff"], Lr = Math.PI / 180, xo = 180 / Math.PI;
function dn() {
  const i = Math.random() * 4294967295 | 0, t = Math.random() * 4294967295 | 0, e = Math.random() * 4294967295 | 0, n = Math.random() * 4294967295 | 0;
  return (ye[i & 255] + ye[i >> 8 & 255] + ye[i >> 16 & 255] + ye[i >> 24 & 255] + "-" + ye[t & 255] + ye[t >> 8 & 255] + "-" + ye[t >> 16 & 15 | 64] + ye[t >> 24 & 255] + "-" + ye[e & 63 | 128] + ye[e >> 8 & 255] + "-" + ye[e >> 16 & 255] + ye[e >> 24 & 255] + ye[n & 255] + ye[n >> 8 & 255] + ye[n >> 16 & 255] + ye[n >> 24 & 255]).toLowerCase();
}
function Gt(i, t, e) {
  return Math.max(t, Math.min(e, i));
}
function eh(i, t) {
  return (i % t + t) % t;
}
function Yr(i, t, e) {
  return (1 - e) * i + e * t;
}
function $e(i, t) {
  switch (t.constructor) {
    case Float32Array:
      return i;
    case Uint32Array:
      return i / 4294967295;
    case Uint16Array:
      return i / 65535;
    case Uint8Array:
      return i / 255;
    case Int32Array:
      return Math.max(i / 2147483647, -1);
    case Int16Array:
      return Math.max(i / 32767, -1);
    case Int8Array:
      return Math.max(i / 127, -1);
    default:
      throw new Error("Invalid component type.");
  }
}
function ne(i, t) {
  switch (t.constructor) {
    case Float32Array:
      return i;
    case Uint32Array:
      return Math.round(i * 4294967295);
    case Uint16Array:
      return Math.round(i * 65535);
    case Uint8Array:
      return Math.round(i * 255);
    case Int32Array:
      return Math.round(i * 2147483647);
    case Int16Array:
      return Math.round(i * 32767);
    case Int8Array:
      return Math.round(i * 127);
    default:
      throw new Error("Invalid component type.");
  }
}
const Dc = {
  DEG2RAD: Lr,
  /**
   * Clamps the given value between min and max.
   *
   * @static
   * @method
   * @param {number} value - The value to clamp.
   * @param {number} min - The min value.
   * @param {number} max - The max value.
   * @return {number} The clamped value.
   */
  clamp: Gt
};
class ht {
  /**
   * Constructs a new 2D vector.
   *
   * @param {number} [x=0] - The x value of this vector.
   * @param {number} [y=0] - The y value of this vector.
   */
  constructor(t = 0, e = 0) {
    ht.prototype.isVector2 = !0, this.x = t, this.y = e;
  }
  /**
   * Alias for {@link Vector2#x}.
   *
   * @type {number}
   */
  get width() {
    return this.x;
  }
  set width(t) {
    this.x = t;
  }
  /**
   * Alias for {@link Vector2#y}.
   *
   * @type {number}
   */
  get height() {
    return this.y;
  }
  set height(t) {
    this.y = t;
  }
  /**
   * Sets the vector components.
   *
   * @param {number} x - The value of the x component.
   * @param {number} y - The value of the y component.
   * @return {Vector2} A reference to this vector.
   */
  set(t, e) {
    return this.x = t, this.y = e, this;
  }
  /**
   * Sets the vector components to the same value.
   *
   * @param {number} scalar - The value to set for all vector components.
   * @return {Vector2} A reference to this vector.
   */
  setScalar(t) {
    return this.x = t, this.y = t, this;
  }
  /**
   * Sets the vector's x component to the given value
   *
   * @param {number} x - The value to set.
   * @return {Vector2} A reference to this vector.
   */
  setX(t) {
    return this.x = t, this;
  }
  /**
   * Sets the vector's y component to the given value
   *
   * @param {number} y - The value to set.
   * @return {Vector2} A reference to this vector.
   */
  setY(t) {
    return this.y = t, this;
  }
  /**
   * Allows to set a vector component with an index.
   *
   * @param {number} index - The component index. `0` equals to x, `1` equals to y.
   * @param {number} value - The value to set.
   * @return {Vector2} A reference to this vector.
   */
  setComponent(t, e) {
    switch (t) {
      case 0:
        this.x = e;
        break;
      case 1:
        this.y = e;
        break;
      default:
        throw new Error("index is out of range: " + t);
    }
    return this;
  }
  /**
   * Returns the value of the vector component which matches the given index.
   *
   * @param {number} index - The component index. `0` equals to x, `1` equals to y.
   * @return {number} A vector component value.
   */
  getComponent(t) {
    switch (t) {
      case 0:
        return this.x;
      case 1:
        return this.y;
      default:
        throw new Error("index is out of range: " + t);
    }
  }
  /**
   * Returns a new vector with copied values from this instance.
   *
   * @return {Vector2} A clone of this instance.
   */
  clone() {
    return new this.constructor(this.x, this.y);
  }
  /**
   * Copies the values of the given vector to this instance.
   *
   * @param {Vector2} v - The vector to copy.
   * @return {Vector2} A reference to this vector.
   */
  copy(t) {
    return this.x = t.x, this.y = t.y, this;
  }
  /**
   * Adds the given vector to this instance.
   *
   * @param {Vector2} v - The vector to add.
   * @return {Vector2} A reference to this vector.
   */
  add(t) {
    return this.x += t.x, this.y += t.y, this;
  }
  /**
   * Adds the given scalar value to all components of this instance.
   *
   * @param {number} s - The scalar to add.
   * @return {Vector2} A reference to this vector.
   */
  addScalar(t) {
    return this.x += t, this.y += t, this;
  }
  /**
   * Adds the given vectors and stores the result in this instance.
   *
   * @param {Vector2} a - The first vector.
   * @param {Vector2} b - The second vector.
   * @return {Vector2} A reference to this vector.
   */
  addVectors(t, e) {
    return this.x = t.x + e.x, this.y = t.y + e.y, this;
  }
  /**
   * Adds the given vector scaled by the given factor to this instance.
   *
   * @param {Vector2} v - The vector.
   * @param {number} s - The factor that scales `v`.
   * @return {Vector2} A reference to this vector.
   */
  addScaledVector(t, e) {
    return this.x += t.x * e, this.y += t.y * e, this;
  }
  /**
   * Subtracts the given vector from this instance.
   *
   * @param {Vector2} v - The vector to subtract.
   * @return {Vector2} A reference to this vector.
   */
  sub(t) {
    return this.x -= t.x, this.y -= t.y, this;
  }
  /**
   * Subtracts the given scalar value from all components of this instance.
   *
   * @param {number} s - The scalar to subtract.
   * @return {Vector2} A reference to this vector.
   */
  subScalar(t) {
    return this.x -= t, this.y -= t, this;
  }
  /**
   * Subtracts the given vectors and stores the result in this instance.
   *
   * @param {Vector2} a - The first vector.
   * @param {Vector2} b - The second vector.
   * @return {Vector2} A reference to this vector.
   */
  subVectors(t, e) {
    return this.x = t.x - e.x, this.y = t.y - e.y, this;
  }
  /**
   * Multiplies the given vector with this instance.
   *
   * @param {Vector2} v - The vector to multiply.
   * @return {Vector2} A reference to this vector.
   */
  multiply(t) {
    return this.x *= t.x, this.y *= t.y, this;
  }
  /**
   * Multiplies the given scalar value with all components of this instance.
   *
   * @param {number} scalar - The scalar to multiply.
   * @return {Vector2} A reference to this vector.
   */
  multiplyScalar(t) {
    return this.x *= t, this.y *= t, this;
  }
  /**
   * Divides this instance by the given vector.
   *
   * @param {Vector2} v - The vector to divide.
   * @return {Vector2} A reference to this vector.
   */
  divide(t) {
    return this.x /= t.x, this.y /= t.y, this;
  }
  /**
   * Divides this vector by the given scalar.
   *
   * @param {number} scalar - The scalar to divide.
   * @return {Vector2} A reference to this vector.
   */
  divideScalar(t) {
    return this.multiplyScalar(1 / t);
  }
  /**
   * Multiplies this vector (with an implicit 1 as the 3rd component) by
   * the given 3x3 matrix.
   *
   * @param {Matrix3} m - The matrix to apply.
   * @return {Vector2} A reference to this vector.
   */
  applyMatrix3(t) {
    const e = this.x, n = this.y, r = t.elements;
    return this.x = r[0] * e + r[3] * n + r[6], this.y = r[1] * e + r[4] * n + r[7], this;
  }
  /**
   * If this vector's x or y value is greater than the given vector's x or y
   * value, replace that value with the corresponding min value.
   *
   * @param {Vector2} v - The vector.
   * @return {Vector2} A reference to this vector.
   */
  min(t) {
    return this.x = Math.min(this.x, t.x), this.y = Math.min(this.y, t.y), this;
  }
  /**
   * If this vector's x or y value is less than the given vector's x or y
   * value, replace that value with the corresponding max value.
   *
   * @param {Vector2} v - The vector.
   * @return {Vector2} A reference to this vector.
   */
  max(t) {
    return this.x = Math.max(this.x, t.x), this.y = Math.max(this.y, t.y), this;
  }
  /**
   * If this vector's x or y value is greater than the max vector's x or y
   * value, it is replaced by the corresponding value.
   * If this vector's x or y value is less than the min vector's x or y value,
   * it is replaced by the corresponding value.
   *
   * @param {Vector2} min - The minimum x and y values.
   * @param {Vector2} max - The maximum x and y values in the desired range.
   * @return {Vector2} A reference to this vector.
   */
  clamp(t, e) {
    return this.x = Gt(this.x, t.x, e.x), this.y = Gt(this.y, t.y, e.y), this;
  }
  /**
   * If this vector's x or y values are greater than the max value, they are
   * replaced by the max value.
   * If this vector's x or y values are less than the min value, they are
   * replaced by the min value.
   *
   * @param {number} minVal - The minimum value the components will be clamped to.
   * @param {number} maxVal - The maximum value the components will be clamped to.
   * @return {Vector2} A reference to this vector.
   */
  clampScalar(t, e) {
    return this.x = Gt(this.x, t, e), this.y = Gt(this.y, t, e), this;
  }
  /**
   * If this vector's length is greater than the max value, it is replaced by
   * the max value.
   * If this vector's length is less than the min value, it is replaced by the
   * min value.
   *
   * @param {number} min - The minimum value the vector length will be clamped to.
   * @param {number} max - The maximum value the vector length will be clamped to.
   * @return {Vector2} A reference to this vector.
   */
  clampLength(t, e) {
    const n = this.length();
    return this.divideScalar(n || 1).multiplyScalar(Gt(n, t, e));
  }
  /**
   * The components of this vector are rounded down to the nearest integer value.
   *
   * @return {Vector2} A reference to this vector.
   */
  floor() {
    return this.x = Math.floor(this.x), this.y = Math.floor(this.y), this;
  }
  /**
   * The components of this vector are rounded up to the nearest integer value.
   *
   * @return {Vector2} A reference to this vector.
   */
  ceil() {
    return this.x = Math.ceil(this.x), this.y = Math.ceil(this.y), this;
  }
  /**
   * The components of this vector are rounded to the nearest integer value
   *
   * @return {Vector2} A reference to this vector.
   */
  round() {
    return this.x = Math.round(this.x), this.y = Math.round(this.y), this;
  }
  /**
   * The components of this vector are rounded towards zero (up if negative,
   * down if positive) to an integer value.
   *
   * @return {Vector2} A reference to this vector.
   */
  roundToZero() {
    return this.x = Math.trunc(this.x), this.y = Math.trunc(this.y), this;
  }
  /**
   * Inverts this vector - i.e. sets x = -x and y = -y.
   *
   * @return {Vector2} A reference to this vector.
   */
  negate() {
    return this.x = -this.x, this.y = -this.y, this;
  }
  /**
   * Calculates the dot product of the given vector with this instance.
   *
   * @param {Vector2} v - The vector to compute the dot product with.
   * @return {number} The result of the dot product.
   */
  dot(t) {
    return this.x * t.x + this.y * t.y;
  }
  /**
   * Calculates the cross product of the given vector with this instance.
   *
   * @param {Vector2} v - The vector to compute the cross product with.
   * @return {number} The result of the cross product.
   */
  cross(t) {
    return this.x * t.y - this.y * t.x;
  }
  /**
   * Computes the square of the Euclidean length (straight-line length) from
   * (0, 0) to (x, y). If you are comparing the lengths of vectors, you should
   * compare the length squared instead as it is slightly more efficient to calculate.
   *
   * @return {number} The square length of this vector.
   */
  lengthSq() {
    return this.x * this.x + this.y * this.y;
  }
  /**
   * Computes the  Euclidean length (straight-line length) from (0, 0) to (x, y).
   *
   * @return {number} The length of this vector.
   */
  length() {
    return Math.sqrt(this.x * this.x + this.y * this.y);
  }
  /**
   * Computes the Manhattan length of this vector.
   *
   * @return {number} The length of this vector.
   */
  manhattanLength() {
    return Math.abs(this.x) + Math.abs(this.y);
  }
  /**
   * Converts this vector to a unit vector - that is, sets it equal to a vector
   * with the same direction as this one, but with a vector length of `1`.
   *
   * @return {Vector2} A reference to this vector.
   */
  normalize() {
    return this.divideScalar(this.length() || 1);
  }
  /**
   * Computes the angle in radians of this vector with respect to the positive x-axis.
   *
   * @return {number} The angle in radians.
   */
  angle() {
    return Math.atan2(-this.y, -this.x) + Math.PI;
  }
  /**
   * Returns the angle between the given vector and this instance in radians.
   *
   * @param {Vector2} v - The vector to compute the angle with.
   * @return {number} The angle in radians.
   */
  angleTo(t) {
    const e = Math.sqrt(this.lengthSq() * t.lengthSq());
    if (e === 0) return Math.PI / 2;
    const n = this.dot(t) / e;
    return Math.acos(Gt(n, -1, 1));
  }
  /**
   * Computes the distance from the given vector to this instance.
   *
   * @param {Vector2} v - The vector to compute the distance to.
   * @return {number} The distance.
   */
  distanceTo(t) {
    return Math.sqrt(this.distanceToSquared(t));
  }
  /**
   * Computes the squared distance from the given vector to this instance.
   * If you are just comparing the distance with another distance, you should compare
   * the distance squared instead as it is slightly more efficient to calculate.
   *
   * @param {Vector2} v - The vector to compute the squared distance to.
   * @return {number} The squared distance.
   */
  distanceToSquared(t) {
    const e = this.x - t.x, n = this.y - t.y;
    return e * e + n * n;
  }
  /**
   * Computes the Manhattan distance from the given vector to this instance.
   *
   * @param {Vector2} v - The vector to compute the Manhattan distance to.
   * @return {number} The Manhattan distance.
   */
  manhattanDistanceTo(t) {
    return Math.abs(this.x - t.x) + Math.abs(this.y - t.y);
  }
  /**
   * Sets this vector to a vector with the same direction as this one, but
   * with the specified length.
   *
   * @param {number} length - The new length of this vector.
   * @return {Vector2} A reference to this vector.
   */
  setLength(t) {
    return this.normalize().multiplyScalar(t);
  }
  /**
   * Linearly interpolates between the given vector and this instance, where
   * alpha is the percent distance along the line - alpha = 0 will be this
   * vector, and alpha = 1 will be the given one.
   *
   * @param {Vector2} v - The vector to interpolate towards.
   * @param {number} alpha - The interpolation factor, typically in the closed interval `[0, 1]`.
   * @return {Vector2} A reference to this vector.
   */
  lerp(t, e) {
    return this.x += (t.x - this.x) * e, this.y += (t.y - this.y) * e, this;
  }
  /**
   * Linearly interpolates between the given vectors, where alpha is the percent
   * distance along the line - alpha = 0 will be first vector, and alpha = 1 will
   * be the second one. The result is stored in this instance.
   *
   * @param {Vector2} v1 - The first vector.
   * @param {Vector2} v2 - The second vector.
   * @param {number} alpha - The interpolation factor, typically in the closed interval `[0, 1]`.
   * @return {Vector2} A reference to this vector.
   */
  lerpVectors(t, e, n) {
    return this.x = t.x + (e.x - t.x) * n, this.y = t.y + (e.y - t.y) * n, this;
  }
  /**
   * Returns `true` if this vector is equal with the given one.
   *
   * @param {Vector2} v - The vector to test for equality.
   * @return {boolean} Whether this vector is equal with the given one.
   */
  equals(t) {
    return t.x === this.x && t.y === this.y;
  }
  /**
   * Sets this vector's x value to be `array[ offset ]` and y
   * value to be `array[ offset + 1 ]`.
   *
   * @param {Array<number>} array - An array holding the vector component values.
   * @param {number} [offset=0] - The offset into the array.
   * @return {Vector2} A reference to this vector.
   */
  fromArray(t, e = 0) {
    return this.x = t[e], this.y = t[e + 1], this;
  }
  /**
   * Writes the components of this vector to the given array. If no array is provided,
   * the method returns a new instance.
   *
   * @param {Array<number>} [array=[]] - The target array holding the vector components.
   * @param {number} [offset=0] - Index of the first element in the array.
   * @return {Array<number>} The vector components.
   */
  toArray(t = [], e = 0) {
    return t[e] = this.x, t[e + 1] = this.y, t;
  }
  /**
   * Sets the components of this vector from the given buffer attribute.
   *
   * @param {BufferAttribute} attribute - The buffer attribute holding vector data.
   * @param {number} index - The index into the attribute.
   * @return {Vector2} A reference to this vector.
   */
  fromBufferAttribute(t, e) {
    return this.x = t.getX(e), this.y = t.getY(e), this;
  }
  /**
   * Rotates this vector around the given center by the given angle.
   *
   * @param {Vector2} center - The point around which to rotate.
   * @param {number} angle - The angle to rotate, in radians.
   * @return {Vector2} A reference to this vector.
   */
  rotateAround(t, e) {
    const n = Math.cos(e), r = Math.sin(e), s = this.x - t.x, o = this.y - t.y;
    return this.x = s * n - o * r + t.x, this.y = s * r + o * n + t.y, this;
  }
  /**
   * Sets each component of this vector to a pseudo-random value between `0` and
   * `1`, excluding `1`.
   *
   * @return {Vector2} A reference to this vector.
   */
  random() {
    return this.x = Math.random(), this.y = Math.random(), this;
  }
  *[Symbol.iterator]() {
    yield this.x, yield this.y;
  }
}
class Vn {
  /**
   * Constructs a new quaternion.
   *
   * @param {number} [x=0] - The x value of this quaternion.
   * @param {number} [y=0] - The y value of this quaternion.
   * @param {number} [z=0] - The z value of this quaternion.
   * @param {number} [w=1] - The w value of this quaternion.
   */
  constructor(t = 0, e = 0, n = 0, r = 1) {
    this.isQuaternion = !0, this._x = t, this._y = e, this._z = n, this._w = r;
  }
  /**
   * Interpolates between two quaternions via SLERP. This implementation assumes the
   * quaternion data are managed  in flat arrays.
   *
   * @param {Array<number>} dst - The destination array.
   * @param {number} dstOffset - An offset into the destination array.
   * @param {Array<number>} src0 - The source array of the first quaternion.
   * @param {number} srcOffset0 - An offset into the first source array.
   * @param {Array<number>} src1 -  The source array of the second quaternion.
   * @param {number} srcOffset1 - An offset into the second source array.
   * @param {number} t - The interpolation factor in the range `[0,1]`.
   * @see {@link Quaternion#slerp}
   */
  static slerpFlat(t, e, n, r, s, o, a) {
    let c = n[r + 0], l = n[r + 1], h = n[r + 2], u = n[r + 3];
    const f = s[o + 0], p = s[o + 1], g = s[o + 2], x = s[o + 3];
    if (a === 0) {
      t[e + 0] = c, t[e + 1] = l, t[e + 2] = h, t[e + 3] = u;
      return;
    }
    if (a === 1) {
      t[e + 0] = f, t[e + 1] = p, t[e + 2] = g, t[e + 3] = x;
      return;
    }
    if (u !== x || c !== f || l !== p || h !== g) {
      let m = 1 - a;
      const d = c * f + l * p + h * g + u * x, S = d >= 0 ? 1 : -1, y = 1 - d * d;
      if (y > Number.EPSILON) {
        const A = Math.sqrt(y), w = Math.atan2(A, d * S);
        m = Math.sin(m * w) / A, a = Math.sin(a * w) / A;
      }
      const v = a * S;
      if (c = c * m + f * v, l = l * m + p * v, h = h * m + g * v, u = u * m + x * v, m === 1 - a) {
        const A = 1 / Math.sqrt(c * c + l * l + h * h + u * u);
        c *= A, l *= A, h *= A, u *= A;
      }
    }
    t[e] = c, t[e + 1] = l, t[e + 2] = h, t[e + 3] = u;
  }
  /**
   * Multiplies two quaternions. This implementation assumes the quaternion data are managed
   * in flat arrays.
   *
   * @param {Array<number>} dst - The destination array.
   * @param {number} dstOffset - An offset into the destination array.
   * @param {Array<number>} src0 - The source array of the first quaternion.
   * @param {number} srcOffset0 - An offset into the first source array.
   * @param {Array<number>} src1 -  The source array of the second quaternion.
   * @param {number} srcOffset1 - An offset into the second source array.
   * @return {Array<number>} The destination array.
   * @see {@link Quaternion#multiplyQuaternions}.
   */
  static multiplyQuaternionsFlat(t, e, n, r, s, o) {
    const a = n[r], c = n[r + 1], l = n[r + 2], h = n[r + 3], u = s[o], f = s[o + 1], p = s[o + 2], g = s[o + 3];
    return t[e] = a * g + h * u + c * p - l * f, t[e + 1] = c * g + h * f + l * u - a * p, t[e + 2] = l * g + h * p + a * f - c * u, t[e + 3] = h * g - a * u - c * f - l * p, t;
  }
  /**
   * The x value of this quaternion.
   *
   * @type {number}
   * @default 0
   */
  get x() {
    return this._x;
  }
  set x(t) {
    this._x = t, this._onChangeCallback();
  }
  /**
   * The y value of this quaternion.
   *
   * @type {number}
   * @default 0
   */
  get y() {
    return this._y;
  }
  set y(t) {
    this._y = t, this._onChangeCallback();
  }
  /**
   * The z value of this quaternion.
   *
   * @type {number}
   * @default 0
   */
  get z() {
    return this._z;
  }
  set z(t) {
    this._z = t, this._onChangeCallback();
  }
  /**
   * The w value of this quaternion.
   *
   * @type {number}
   * @default 1
   */
  get w() {
    return this._w;
  }
  set w(t) {
    this._w = t, this._onChangeCallback();
  }
  /**
   * Sets the quaternion components.
   *
   * @param {number} x - The x value of this quaternion.
   * @param {number} y - The y value of this quaternion.
   * @param {number} z - The z value of this quaternion.
   * @param {number} w - The w value of this quaternion.
   * @return {Quaternion} A reference to this quaternion.
   */
  set(t, e, n, r) {
    return this._x = t, this._y = e, this._z = n, this._w = r, this._onChangeCallback(), this;
  }
  /**
   * Returns a new quaternion with copied values from this instance.
   *
   * @return {Quaternion} A clone of this instance.
   */
  clone() {
    return new this.constructor(this._x, this._y, this._z, this._w);
  }
  /**
   * Copies the values of the given quaternion to this instance.
   *
   * @param {Quaternion} quaternion - The quaternion to copy.
   * @return {Quaternion} A reference to this quaternion.
   */
  copy(t) {
    return this._x = t.x, this._y = t.y, this._z = t.z, this._w = t.w, this._onChangeCallback(), this;
  }
  /**
   * Sets this quaternion from the rotation specified by the given
   * Euler angles.
   *
   * @param {Euler} euler - The Euler angles.
   * @param {boolean} [update=true] - Whether the internal `onChange` callback should be executed or not.
   * @return {Quaternion} A reference to this quaternion.
   */
  setFromEuler(t, e = !0) {
    const n = t._x, r = t._y, s = t._z, o = t._order, a = Math.cos, c = Math.sin, l = a(n / 2), h = a(r / 2), u = a(s / 2), f = c(n / 2), p = c(r / 2), g = c(s / 2);
    switch (o) {
      case "XYZ":
        this._x = f * h * u + l * p * g, this._y = l * p * u - f * h * g, this._z = l * h * g + f * p * u, this._w = l * h * u - f * p * g;
        break;
      case "YXZ":
        this._x = f * h * u + l * p * g, this._y = l * p * u - f * h * g, this._z = l * h * g - f * p * u, this._w = l * h * u + f * p * g;
        break;
      case "ZXY":
        this._x = f * h * u - l * p * g, this._y = l * p * u + f * h * g, this._z = l * h * g + f * p * u, this._w = l * h * u - f * p * g;
        break;
      case "ZYX":
        this._x = f * h * u - l * p * g, this._y = l * p * u + f * h * g, this._z = l * h * g - f * p * u, this._w = l * h * u + f * p * g;
        break;
      case "YZX":
        this._x = f * h * u + l * p * g, this._y = l * p * u + f * h * g, this._z = l * h * g - f * p * u, this._w = l * h * u - f * p * g;
        break;
      case "XZY":
        this._x = f * h * u - l * p * g, this._y = l * p * u - f * h * g, this._z = l * h * g + f * p * u, this._w = l * h * u + f * p * g;
        break;
      default:
        console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: " + o);
    }
    return e === !0 && this._onChangeCallback(), this;
  }
  /**
   * Sets this quaternion from the given axis and angle.
   *
   * @param {Vector3} axis - The normalized axis.
   * @param {number} angle - The angle in radians.
   * @return {Quaternion} A reference to this quaternion.
   */
  setFromAxisAngle(t, e) {
    const n = e / 2, r = Math.sin(n);
    return this._x = t.x * r, this._y = t.y * r, this._z = t.z * r, this._w = Math.cos(n), this._onChangeCallback(), this;
  }
  /**
   * Sets this quaternion from the given rotation matrix.
   *
   * @param {Matrix4} m - A 4x4 matrix of which the upper 3x3 of matrix is a pure rotation matrix (i.e. unscaled).
   * @return {Quaternion} A reference to this quaternion.
   */
  setFromRotationMatrix(t) {
    const e = t.elements, n = e[0], r = e[4], s = e[8], o = e[1], a = e[5], c = e[9], l = e[2], h = e[6], u = e[10], f = n + a + u;
    if (f > 0) {
      const p = 0.5 / Math.sqrt(f + 1);
      this._w = 0.25 / p, this._x = (h - c) * p, this._y = (s - l) * p, this._z = (o - r) * p;
    } else if (n > a && n > u) {
      const p = 2 * Math.sqrt(1 + n - a - u);
      this._w = (h - c) / p, this._x = 0.25 * p, this._y = (r + o) / p, this._z = (s + l) / p;
    } else if (a > u) {
      const p = 2 * Math.sqrt(1 + a - n - u);
      this._w = (s - l) / p, this._x = (r + o) / p, this._y = 0.25 * p, this._z = (c + h) / p;
    } else {
      const p = 2 * Math.sqrt(1 + u - n - a);
      this._w = (o - r) / p, this._x = (s + l) / p, this._y = (c + h) / p, this._z = 0.25 * p;
    }
    return this._onChangeCallback(), this;
  }
  /**
   * Sets this quaternion to the rotation required to rotate the direction vector
   * `vFrom` to the direction vector `vTo`.
   *
   * @param {Vector3} vFrom - The first (normalized) direction vector.
   * @param {Vector3} vTo - The second (normalized) direction vector.
   * @return {Quaternion} A reference to this quaternion.
   */
  setFromUnitVectors(t, e) {
    let n = t.dot(e) + 1;
    return n < 1e-8 ? (n = 0, Math.abs(t.x) > Math.abs(t.z) ? (this._x = -t.y, this._y = t.x, this._z = 0, this._w = n) : (this._x = 0, this._y = -t.z, this._z = t.y, this._w = n)) : (this._x = t.y * e.z - t.z * e.y, this._y = t.z * e.x - t.x * e.z, this._z = t.x * e.y - t.y * e.x, this._w = n), this.normalize();
  }
  /**
   * Returns the angle between this quaternion and the given one in radians.
   *
   * @param {Quaternion} q - The quaternion to compute the angle with.
   * @return {number} The angle in radians.
   */
  angleTo(t) {
    return 2 * Math.acos(Math.abs(Gt(this.dot(t), -1, 1)));
  }
  /**
   * Rotates this quaternion by a given angular step to the given quaternion.
   * The method ensures that the final quaternion will not overshoot `q`.
   *
   * @param {Quaternion} q - The target quaternion.
   * @param {number} step - The angular step in radians.
   * @return {Quaternion} A reference to this quaternion.
   */
  rotateTowards(t, e) {
    const n = this.angleTo(t);
    if (n === 0) return this;
    const r = Math.min(1, e / n);
    return this.slerp(t, r), this;
  }
  /**
   * Sets this quaternion to the identity quaternion; that is, to the
   * quaternion that represents "no rotation".
   *
   * @return {Quaternion} A reference to this quaternion.
   */
  identity() {
    return this.set(0, 0, 0, 1);
  }
  /**
   * Inverts this quaternion via {@link Quaternion#conjugate}. The
   * quaternion is assumed to have unit length.
   *
   * @return {Quaternion} A reference to this quaternion.
   */
  invert() {
    return this.conjugate();
  }
  /**
   * Returns the rotational conjugate of this quaternion. The conjugate of a
   * quaternion represents the same rotation in the opposite direction about
   * the rotational axis.
   *
   * @return {Quaternion} A reference to this quaternion.
   */
  conjugate() {
    return this._x *= -1, this._y *= -1, this._z *= -1, this._onChangeCallback(), this;
  }
  /**
   * Calculates the dot product of this quaternion and the given one.
   *
   * @param {Quaternion} v - The quaternion to compute the dot product with.
   * @return {number} The result of the dot product.
   */
  dot(t) {
    return this._x * t._x + this._y * t._y + this._z * t._z + this._w * t._w;
  }
  /**
   * Computes the squared Euclidean length (straight-line length) of this quaternion,
   * considered as a 4 dimensional vector. This can be useful if you are comparing the
   * lengths of two quaternions, as this is a slightly more efficient calculation than
   * {@link Quaternion#length}.
   *
   * @return {number} The squared Euclidean length.
   */
  lengthSq() {
    return this._x * this._x + this._y * this._y + this._z * this._z + this._w * this._w;
  }
  /**
   * Computes the Euclidean length (straight-line length) of this quaternion,
   * considered as a 4 dimensional vector.
   *
   * @return {number} The Euclidean length.
   */
  length() {
    return Math.sqrt(this._x * this._x + this._y * this._y + this._z * this._z + this._w * this._w);
  }
  /**
   * Normalizes this quaternion - that is, calculated the quaternion that performs
   * the same rotation as this one, but has a length equal to `1`.
   *
   * @return {Quaternion} A reference to this quaternion.
   */
  normalize() {
    let t = this.length();
    return t === 0 ? (this._x = 0, this._y = 0, this._z = 0, this._w = 1) : (t = 1 / t, this._x = this._x * t, this._y = this._y * t, this._z = this._z * t, this._w = this._w * t), this._onChangeCallback(), this;
  }
  /**
   * Multiplies this quaternion by the given one.
   *
   * @param {Quaternion} q - The quaternion.
   * @return {Quaternion} A reference to this quaternion.
   */
  multiply(t) {
    return this.multiplyQuaternions(this, t);
  }
  /**
   * Pre-multiplies this quaternion by the given one.
   *
   * @param {Quaternion} q - The quaternion.
   * @return {Quaternion} A reference to this quaternion.
   */
  premultiply(t) {
    return this.multiplyQuaternions(t, this);
  }
  /**
   * Multiplies the given quaternions and stores the result in this instance.
   *
   * @param {Quaternion} a - The first quaternion.
   * @param {Quaternion} b - The second quaternion.
   * @return {Quaternion} A reference to this quaternion.
   */
  multiplyQuaternions(t, e) {
    const n = t._x, r = t._y, s = t._z, o = t._w, a = e._x, c = e._y, l = e._z, h = e._w;
    return this._x = n * h + o * a + r * l - s * c, this._y = r * h + o * c + s * a - n * l, this._z = s * h + o * l + n * c - r * a, this._w = o * h - n * a - r * c - s * l, this._onChangeCallback(), this;
  }
  /**
   * Performs a spherical linear interpolation between quaternions.
   *
   * @param {Quaternion} qb - The target quaternion.
   * @param {number} t - The interpolation factor in the closed interval `[0, 1]`.
   * @return {Quaternion} A reference to this quaternion.
   */
  slerp(t, e) {
    if (e === 0) return this;
    if (e === 1) return this.copy(t);
    const n = this._x, r = this._y, s = this._z, o = this._w;
    let a = o * t._w + n * t._x + r * t._y + s * t._z;
    if (a < 0 ? (this._w = -t._w, this._x = -t._x, this._y = -t._y, this._z = -t._z, a = -a) : this.copy(t), a >= 1)
      return this._w = o, this._x = n, this._y = r, this._z = s, this;
    const c = 1 - a * a;
    if (c <= Number.EPSILON) {
      const p = 1 - e;
      return this._w = p * o + e * this._w, this._x = p * n + e * this._x, this._y = p * r + e * this._y, this._z = p * s + e * this._z, this.normalize(), this;
    }
    const l = Math.sqrt(c), h = Math.atan2(l, a), u = Math.sin((1 - e) * h) / l, f = Math.sin(e * h) / l;
    return this._w = o * u + this._w * f, this._x = n * u + this._x * f, this._y = r * u + this._y * f, this._z = s * u + this._z * f, this._onChangeCallback(), this;
  }
  /**
   * Performs a spherical linear interpolation between the given quaternions
   * and stores the result in this quaternion.
   *
   * @param {Quaternion} qa - The source quaternion.
   * @param {Quaternion} qb - The target quaternion.
   * @param {number} t - The interpolation factor in the closed interval `[0, 1]`.
   * @return {Quaternion} A reference to this quaternion.
   */
  slerpQuaternions(t, e, n) {
    return this.copy(t).slerp(e, n);
  }
  /**
   * Sets this quaternion to a uniformly random, normalized quaternion.
   *
   * @return {Quaternion} A reference to this quaternion.
   */
  random() {
    const t = 2 * Math.PI * Math.random(), e = 2 * Math.PI * Math.random(), n = Math.random(), r = Math.sqrt(1 - n), s = Math.sqrt(n);
    return this.set(
      r * Math.sin(t),
      r * Math.cos(t),
      s * Math.sin(e),
      s * Math.cos(e)
    );
  }
  /**
   * Returns `true` if this quaternion is equal with the given one.
   *
   * @param {Quaternion} quaternion - The quaternion to test for equality.
   * @return {boolean} Whether this quaternion is equal with the given one.
   */
  equals(t) {
    return t._x === this._x && t._y === this._y && t._z === this._z && t._w === this._w;
  }
  /**
   * Sets this quaternion's components from the given array.
   *
   * @param {Array<number>} array - An array holding the quaternion component values.
   * @param {number} [offset=0] - The offset into the array.
   * @return {Quaternion} A reference to this quaternion.
   */
  fromArray(t, e = 0) {
    return this._x = t[e], this._y = t[e + 1], this._z = t[e + 2], this._w = t[e + 3], this._onChangeCallback(), this;
  }
  /**
   * Writes the components of this quaternion to the given array. If no array is provided,
   * the method returns a new instance.
   *
   * @param {Array<number>} [array=[]] - The target array holding the quaternion components.
   * @param {number} [offset=0] - Index of the first element in the array.
   * @return {Array<number>} The quaternion components.
   */
  toArray(t = [], e = 0) {
    return t[e] = this._x, t[e + 1] = this._y, t[e + 2] = this._z, t[e + 3] = this._w, t;
  }
  /**
   * Sets the components of this quaternion from the given buffer attribute.
   *
   * @param {BufferAttribute} attribute - The buffer attribute holding quaternion data.
   * @param {number} index - The index into the attribute.
   * @return {Quaternion} A reference to this quaternion.
   */
  fromBufferAttribute(t, e) {
    return this._x = t.getX(e), this._y = t.getY(e), this._z = t.getZ(e), this._w = t.getW(e), this._onChangeCallback(), this;
  }
  /**
   * This methods defines the serialization result of this class. Returns the
   * numerical elements of this quaternion in an array of format `[x, y, z, w]`.
   *
   * @return {Array<number>} The serialized quaternion.
   */
  toJSON() {
    return this.toArray();
  }
  _onChange(t) {
    return this._onChangeCallback = t, this;
  }
  _onChangeCallback() {
  }
  *[Symbol.iterator]() {
    yield this._x, yield this._y, yield this._z, yield this._w;
  }
}
class U {
  /**
   * Constructs a new 3D vector.
   *
   * @param {number} [x=0] - The x value of this vector.
   * @param {number} [y=0] - The y value of this vector.
   * @param {number} [z=0] - The z value of this vector.
   */
  constructor(t = 0, e = 0, n = 0) {
    U.prototype.isVector3 = !0, this.x = t, this.y = e, this.z = n;
  }
  /**
   * Sets the vector components.
   *
   * @param {number} x - The value of the x component.
   * @param {number} y - The value of the y component.
   * @param {number} z - The value of the z component.
   * @return {Vector3} A reference to this vector.
   */
  set(t, e, n) {
    return n === void 0 && (n = this.z), this.x = t, this.y = e, this.z = n, this;
  }
  /**
   * Sets the vector components to the same value.
   *
   * @param {number} scalar - The value to set for all vector components.
   * @return {Vector3} A reference to this vector.
   */
  setScalar(t) {
    return this.x = t, this.y = t, this.z = t, this;
  }
  /**
   * Sets the vector's x component to the given value
   *
   * @param {number} x - The value to set.
   * @return {Vector3} A reference to this vector.
   */
  setX(t) {
    return this.x = t, this;
  }
  /**
   * Sets the vector's y component to the given value
   *
   * @param {number} y - The value to set.
   * @return {Vector3} A reference to this vector.
   */
  setY(t) {
    return this.y = t, this;
  }
  /**
   * Sets the vector's z component to the given value
   *
   * @param {number} z - The value to set.
   * @return {Vector3} A reference to this vector.
   */
  setZ(t) {
    return this.z = t, this;
  }
  /**
   * Allows to set a vector component with an index.
   *
   * @param {number} index - The component index. `0` equals to x, `1` equals to y, `2` equals to z.
   * @param {number} value - The value to set.
   * @return {Vector3} A reference to this vector.
   */
  setComponent(t, e) {
    switch (t) {
      case 0:
        this.x = e;
        break;
      case 1:
        this.y = e;
        break;
      case 2:
        this.z = e;
        break;
      default:
        throw new Error("index is out of range: " + t);
    }
    return this;
  }
  /**
   * Returns the value of the vector component which matches the given index.
   *
   * @param {number} index - The component index. `0` equals to x, `1` equals to y, `2` equals to z.
   * @return {number} A vector component value.
   */
  getComponent(t) {
    switch (t) {
      case 0:
        return this.x;
      case 1:
        return this.y;
      case 2:
        return this.z;
      default:
        throw new Error("index is out of range: " + t);
    }
  }
  /**
   * Returns a new vector with copied values from this instance.
   *
   * @return {Vector3} A clone of this instance.
   */
  clone() {
    return new this.constructor(this.x, this.y, this.z);
  }
  /**
   * Copies the values of the given vector to this instance.
   *
   * @param {Vector3} v - The vector to copy.
   * @return {Vector3} A reference to this vector.
   */
  copy(t) {
    return this.x = t.x, this.y = t.y, this.z = t.z, this;
  }
  /**
   * Adds the given vector to this instance.
   *
   * @param {Vector3} v - The vector to add.
   * @return {Vector3} A reference to this vector.
   */
  add(t) {
    return this.x += t.x, this.y += t.y, this.z += t.z, this;
  }
  /**
   * Adds the given scalar value to all components of this instance.
   *
   * @param {number} s - The scalar to add.
   * @return {Vector3} A reference to this vector.
   */
  addScalar(t) {
    return this.x += t, this.y += t, this.z += t, this;
  }
  /**
   * Adds the given vectors and stores the result in this instance.
   *
   * @param {Vector3} a - The first vector.
   * @param {Vector3} b - The second vector.
   * @return {Vector3} A reference to this vector.
   */
  addVectors(t, e) {
    return this.x = t.x + e.x, this.y = t.y + e.y, this.z = t.z + e.z, this;
  }
  /**
   * Adds the given vector scaled by the given factor to this instance.
   *
   * @param {Vector3|Vector4} v - The vector.
   * @param {number} s - The factor that scales `v`.
   * @return {Vector3} A reference to this vector.
   */
  addScaledVector(t, e) {
    return this.x += t.x * e, this.y += t.y * e, this.z += t.z * e, this;
  }
  /**
   * Subtracts the given vector from this instance.
   *
   * @param {Vector3} v - The vector to subtract.
   * @return {Vector3} A reference to this vector.
   */
  sub(t) {
    return this.x -= t.x, this.y -= t.y, this.z -= t.z, this;
  }
  /**
   * Subtracts the given scalar value from all components of this instance.
   *
   * @param {number} s - The scalar to subtract.
   * @return {Vector3} A reference to this vector.
   */
  subScalar(t) {
    return this.x -= t, this.y -= t, this.z -= t, this;
  }
  /**
   * Subtracts the given vectors and stores the result in this instance.
   *
   * @param {Vector3} a - The first vector.
   * @param {Vector3} b - The second vector.
   * @return {Vector3} A reference to this vector.
   */
  subVectors(t, e) {
    return this.x = t.x - e.x, this.y = t.y - e.y, this.z = t.z - e.z, this;
  }
  /**
   * Multiplies the given vector with this instance.
   *
   * @param {Vector3} v - The vector to multiply.
   * @return {Vector3} A reference to this vector.
   */
  multiply(t) {
    return this.x *= t.x, this.y *= t.y, this.z *= t.z, this;
  }
  /**
   * Multiplies the given scalar value with all components of this instance.
   *
   * @param {number} scalar - The scalar to multiply.
   * @return {Vector3} A reference to this vector.
   */
  multiplyScalar(t) {
    return this.x *= t, this.y *= t, this.z *= t, this;
  }
  /**
   * Multiplies the given vectors and stores the result in this instance.
   *
   * @param {Vector3} a - The first vector.
   * @param {Vector3} b - The second vector.
   * @return {Vector3} A reference to this vector.
   */
  multiplyVectors(t, e) {
    return this.x = t.x * e.x, this.y = t.y * e.y, this.z = t.z * e.z, this;
  }
  /**
   * Applies the given Euler rotation to this vector.
   *
   * @param {Euler} euler - The Euler angles.
   * @return {Vector3} A reference to this vector.
   */
  applyEuler(t) {
    return this.applyQuaternion(fa.setFromEuler(t));
  }
  /**
   * Applies a rotation specified by an axis and an angle to this vector.
   *
   * @param {Vector3} axis - A normalized vector representing the rotation axis.
   * @param {number} angle - The angle in radians.
   * @return {Vector3} A reference to this vector.
   */
  applyAxisAngle(t, e) {
    return this.applyQuaternion(fa.setFromAxisAngle(t, e));
  }
  /**
   * Multiplies this vector with the given 3x3 matrix.
   *
   * @param {Matrix3} m - The 3x3 matrix.
   * @return {Vector3} A reference to this vector.
   */
  applyMatrix3(t) {
    const e = this.x, n = this.y, r = this.z, s = t.elements;
    return this.x = s[0] * e + s[3] * n + s[6] * r, this.y = s[1] * e + s[4] * n + s[7] * r, this.z = s[2] * e + s[5] * n + s[8] * r, this;
  }
  /**
   * Multiplies this vector by the given normal matrix and normalizes
   * the result.
   *
   * @param {Matrix3} m - The normal matrix.
   * @return {Vector3} A reference to this vector.
   */
  applyNormalMatrix(t) {
    return this.applyMatrix3(t).normalize();
  }
  /**
   * Multiplies this vector (with an implicit 1 in the 4th dimension) by m, and
   * divides by perspective.
   *
   * @param {Matrix4} m - The matrix to apply.
   * @return {Vector3} A reference to this vector.
   */
  applyMatrix4(t) {
    const e = this.x, n = this.y, r = this.z, s = t.elements, o = 1 / (s[3] * e + s[7] * n + s[11] * r + s[15]);
    return this.x = (s[0] * e + s[4] * n + s[8] * r + s[12]) * o, this.y = (s[1] * e + s[5] * n + s[9] * r + s[13]) * o, this.z = (s[2] * e + s[6] * n + s[10] * r + s[14]) * o, this;
  }
  /**
   * Applies the given Quaternion to this vector.
   *
   * @param {Quaternion} q - The Quaternion.
   * @return {Vector3} A reference to this vector.
   */
  applyQuaternion(t) {
    const e = this.x, n = this.y, r = this.z, s = t.x, o = t.y, a = t.z, c = t.w, l = 2 * (o * r - a * n), h = 2 * (a * e - s * r), u = 2 * (s * n - o * e);
    return this.x = e + c * l + o * u - a * h, this.y = n + c * h + a * l - s * u, this.z = r + c * u + s * h - o * l, this;
  }
  /**
   * Projects this vector from world space into the camera's normalized
   * device coordinate (NDC) space.
   *
   * @param {Camera} camera - The camera.
   * @return {Vector3} A reference to this vector.
   */
  project(t) {
    return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix);
  }
  /**
   * Unprojects this vector from the camera's normalized device coordinate (NDC)
   * space into world space.
   *
   * @param {Camera} camera - The camera.
   * @return {Vector3} A reference to this vector.
   */
  unproject(t) {
    return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld);
  }
  /**
   * Transforms the direction of this vector by a matrix (the upper left 3 x 3
   * subset of the given 4x4 matrix and then normalizes the result.
   *
   * @param {Matrix4} m - The matrix.
   * @return {Vector3} A reference to this vector.
   */
  transformDirection(t) {
    const e = this.x, n = this.y, r = this.z, s = t.elements;
    return this.x = s[0] * e + s[4] * n + s[8] * r, this.y = s[1] * e + s[5] * n + s[9] * r, this.z = s[2] * e + s[6] * n + s[10] * r, this.normalize();
  }
  /**
   * Divides this instance by the given vector.
   *
   * @param {Vector3} v - The vector to divide.
   * @return {Vector3} A reference to this vector.
   */
  divide(t) {
    return this.x /= t.x, this.y /= t.y, this.z /= t.z, this;
  }
  /**
   * Divides this vector by the given scalar.
   *
   * @param {number} scalar - The scalar to divide.
   * @return {Vector3} A reference to this vector.
   */
  divideScalar(t) {
    return this.multiplyScalar(1 / t);
  }
  /**
   * If this vector's x, y or z value is greater than the given vector's x, y or z
   * value, replace that value with the corresponding min value.
   *
   * @param {Vector3} v - The vector.
   * @return {Vector3} A reference to this vector.
   */
  min(t) {
    return this.x = Math.min(this.x, t.x), this.y = Math.min(this.y, t.y), this.z = Math.min(this.z, t.z), this;
  }
  /**
   * If this vector's x, y or z value is less than the given vector's x, y or z
   * value, replace that value with the corresponding max value.
   *
   * @param {Vector3} v - The vector.
   * @return {Vector3} A reference to this vector.
   */
  max(t) {
    return this.x = Math.max(this.x, t.x), this.y = Math.max(this.y, t.y), this.z = Math.max(this.z, t.z), this;
  }
  /**
   * If this vector's x, y or z value is greater than the max vector's x, y or z
   * value, it is replaced by the corresponding value.
   * If this vector's x, y or z value is less than the min vector's x, y or z value,
   * it is replaced by the corresponding value.
   *
   * @param {Vector3} min - The minimum x, y and z values.
   * @param {Vector3} max - The maximum x, y and z values in the desired range.
   * @return {Vector3} A reference to this vector.
   */
  clamp(t, e) {
    return this.x = Gt(this.x, t.x, e.x), this.y = Gt(this.y, t.y, e.y), this.z = Gt(this.z, t.z, e.z), this;
  }
  /**
   * If this vector's x, y or z values are greater than the max value, they are
   * replaced by the max value.
   * If this vector's x, y or z values are less than the min value, they are
   * replaced by the min value.
   *
   * @param {number} minVal - The minimum value the components will be clamped to.
   * @param {number} maxVal - The maximum value the components will be clamped to.
   * @return {Vector3} A reference to this vector.
   */
  clampScalar(t, e) {
    return this.x = Gt(this.x, t, e), this.y = Gt(this.y, t, e), this.z = Gt(this.z, t, e), this;
  }
  /**
   * If this vector's length is greater than the max value, it is replaced by
   * the max value.
   * If this vector's length is less than the min value, it is replaced by the
   * min value.
   *
   * @param {number} min - The minimum value the vector length will be clamped to.
   * @param {number} max - The maximum value the vector length will be clamped to.
   * @return {Vector3} A reference to this vector.
   */
  clampLength(t, e) {
    const n = this.length();
    return this.divideScalar(n || 1).multiplyScalar(Gt(n, t, e));
  }
  /**
   * The components of this vector are rounded down to the nearest integer value.
   *
   * @return {Vector3} A reference to this vector.
   */
  floor() {
    return this.x = Math.floor(this.x), this.y = Math.floor(this.y), this.z = Math.floor(this.z), this;
  }
  /**
   * The components of this vector are rounded up to the nearest integer value.
   *
   * @return {Vector3} A reference to this vector.
   */
  ceil() {
    return this.x = Math.ceil(this.x), this.y = Math.ceil(this.y), this.z = Math.ceil(this.z), this;
  }
  /**
   * The components of this vector are rounded to the nearest integer value
   *
   * @return {Vector3} A reference to this vector.
   */
  round() {
    return this.x = Math.round(this.x), this.y = Math.round(this.y), this.z = Math.round(this.z), this;
  }
  /**
   * The components of this vector are rounded towards zero (up if negative,
   * down if positive) to an integer value.
   *
   * @return {Vector3} A reference to this vector.
   */
  roundToZero() {
    return this.x = Math.trunc(this.x), this.y = Math.trunc(this.y), this.z = Math.trunc(this.z), this;
  }
  /**
   * Inverts this vector - i.e. sets x = -x, y = -y and z = -z.
   *
   * @return {Vector3} A reference to this vector.
   */
  negate() {
    return this.x = -this.x, this.y = -this.y, this.z = -this.z, this;
  }
  /**
   * Calculates the dot product of the given vector with this instance.
   *
   * @param {Vector3} v - The vector to compute the dot product with.
   * @return {number} The result of the dot product.
   */
  dot(t) {
    return this.x * t.x + this.y * t.y + this.z * t.z;
  }
  // TODO lengthSquared?
  /**
   * Computes the square of the Euclidean length (straight-line length) from
   * (0, 0, 0) to (x, y, z). If you are comparing the lengths of vectors, you should
   * compare the length squared instead as it is slightly more efficient to calculate.
   *
   * @return {number} The square length of this vector.
   */
  lengthSq() {
    return this.x * this.x + this.y * this.y + this.z * this.z;
  }
  /**
   * Computes the  Euclidean length (straight-line length) from (0, 0, 0) to (x, y, z).
   *
   * @return {number} The length of this vector.
   */
  length() {
    return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z);
  }
  /**
   * Computes the Manhattan length of this vector.
   *
   * @return {number} The length of this vector.
   */
  manhattanLength() {
    return Math.abs(this.x) + Math.abs(this.y) + Math.abs(this.z);
  }
  /**
   * Converts this vector to a unit vector - that is, sets it equal to a vector
   * with the same direction as this one, but with a vector length of `1`.
   *
   * @return {Vector3} A reference to this vector.
   */
  normalize() {
    return this.divideScalar(this.length() || 1);
  }
  /**
   * Sets this vector to a vector with the same direction as this one, but
   * with the specified length.
   *
   * @param {number} length - The new length of this vector.
   * @return {Vector3} A reference to this vector.
   */
  setLength(t) {
    return this.normalize().multiplyScalar(t);
  }
  /**
   * Linearly interpolates between the given vector and this instance, where
   * alpha is the percent distance along the line - alpha = 0 will be this
   * vector, and alpha = 1 will be the given one.
   *
   * @param {Vector3} v - The vector to interpolate towards.
   * @param {number} alpha - The interpolation factor, typically in the closed interval `[0, 1]`.
   * @return {Vector3} A reference to this vector.
   */
  lerp(t, e) {
    return this.x += (t.x - this.x) * e, this.y += (t.y - this.y) * e, this.z += (t.z - this.z) * e, this;
  }
  /**
   * Linearly interpolates between the given vectors, where alpha is the percent
   * distance along the line - alpha = 0 will be first vector, and alpha = 1 will
   * be the second one. The result is stored in this instance.
   *
   * @param {Vector3} v1 - The first vector.
   * @param {Vector3} v2 - The second vector.
   * @param {number} alpha - The interpolation factor, typically in the closed interval `[0, 1]`.
   * @return {Vector3} A reference to this vector.
   */
  lerpVectors(t, e, n) {
    return this.x = t.x + (e.x - t.x) * n, this.y = t.y + (e.y - t.y) * n, this.z = t.z + (e.z - t.z) * n, this;
  }
  /**
   * Calculates the cross product of the given vector with this instance.
   *
   * @param {Vector3} v - The vector to compute the cross product with.
   * @return {Vector3} The result of the cross product.
   */
  cross(t) {
    return this.crossVectors(this, t);
  }
  /**
   * Calculates the cross product of the given vectors and stores the result
   * in this instance.
   *
   * @param {Vector3} a - The first vector.
   * @param {Vector3} b - The second vector.
   * @return {Vector3} A reference to this vector.
   */
  crossVectors(t, e) {
    const n = t.x, r = t.y, s = t.z, o = e.x, a = e.y, c = e.z;
    return this.x = r * c - s * a, this.y = s * o - n * c, this.z = n * a - r * o, this;
  }
  /**
   * Projects this vector onto the given one.
   *
   * @param {Vector3} v - The vector to project to.
   * @return {Vector3} A reference to this vector.
   */
  projectOnVector(t) {
    const e = t.lengthSq();
    if (e === 0) return this.set(0, 0, 0);
    const n = t.dot(this) / e;
    return this.copy(t).multiplyScalar(n);
  }
  /**
   * Projects this vector onto a plane by subtracting this
   * vector projected onto the plane's normal from this vector.
   *
   * @param {Vector3} planeNormal - The plane normal.
   * @return {Vector3} A reference to this vector.
   */
  projectOnPlane(t) {
    return Kr.copy(this).projectOnVector(t), this.sub(Kr);
  }
  /**
   * Reflects this vector off a plane orthogonal to the given normal vector.
   *
   * @param {Vector3} normal - The (normalized) normal vector.
   * @return {Vector3} A reference to this vector.
   */
  reflect(t) {
    return this.sub(Kr.copy(t).multiplyScalar(2 * this.dot(t)));
  }
  /**
   * Returns the angle between the given vector and this instance in radians.
   *
   * @param {Vector3} v - The vector to compute the angle with.
   * @return {number} The angle in radians.
   */
  angleTo(t) {
    const e = Math.sqrt(this.lengthSq() * t.lengthSq());
    if (e === 0) return Math.PI / 2;
    const n = this.dot(t) / e;
    return Math.acos(Gt(n, -1, 1));
  }
  /**
   * Computes the distance from the given vector to this instance.
   *
   * @param {Vector3} v - The vector to compute the distance to.
   * @return {number} The distance.
   */
  distanceTo(t) {
    return Math.sqrt(this.distanceToSquared(t));
  }
  /**
   * Computes the squared distance from the given vector to this instance.
   * If you are just comparing the distance with another distance, you should compare
   * the distance squared instead as it is slightly more efficient to calculate.
   *
   * @param {Vector3} v - The vector to compute the squared distance to.
   * @return {number} The squared distance.
   */
  distanceToSquared(t) {
    const e = this.x - t.x, n = this.y - t.y, r = this.z - t.z;
    return e * e + n * n + r * r;
  }
  /**
   * Computes the Manhattan distance from the given vector to this instance.
   *
   * @param {Vector3} v - The vector to compute the Manhattan distance to.
   * @return {number} The Manhattan distance.
   */
  manhattanDistanceTo(t) {
    return Math.abs(this.x - t.x) + Math.abs(this.y - t.y) + Math.abs(this.z - t.z);
  }
  /**
   * Sets the vector components from the given spherical coordinates.
   *
   * @param {Spherical} s - The spherical coordinates.
   * @return {Vector3} A reference to this vector.
   */
  setFromSpherical(t) {
    return this.setFromSphericalCoords(t.radius, t.phi, t.theta);
  }
  /**
   * Sets the vector components from the given spherical coordinates.
   *
   * @param {number} radius - The radius.
   * @param {number} phi - The phi angle in radians.
   * @param {number} theta - The theta angle in radians.
   * @return {Vector3} A reference to this vector.
   */
  setFromSphericalCoords(t, e, n) {
    const r = Math.sin(e) * t;
    return this.x = r * Math.sin(n), this.y = Math.cos(e) * t, this.z = r * Math.cos(n), this;
  }
  /**
   * Sets the vector components from the given cylindrical coordinates.
   *
   * @param {Cylindrical} c - The cylindrical coordinates.
   * @return {Vector3} A reference to this vector.
   */
  setFromCylindrical(t) {
    return this.setFromCylindricalCoords(t.radius, t.theta, t.y);
  }
  /**
   * Sets the vector components from the given cylindrical coordinates.
   *
   * @param {number} radius - The radius.
   * @param {number} theta - The theta angle in radians.
   * @param {number} y - The y value.
   * @return {Vector3} A reference to this vector.
   */
  setFromCylindricalCoords(t, e, n) {
    return this.x = t * Math.sin(e), this.y = n, this.z = t * Math.cos(e), this;
  }
  /**
   * Sets the vector components to the position elements of the
   * given transformation matrix.
   *
   * @param {Matrix4} m - The 4x4 matrix.
   * @return {Vector3} A reference to this vector.
   */
  setFromMatrixPosition(t) {
    const e = t.elements;
    return this.x = e[12], this.y = e[13], this.z = e[14], this;
  }
  /**
   * Sets the vector components to the scale elements of the
   * given transformation matrix.
   *
   * @param {Matrix4} m - The 4x4 matrix.
   * @return {Vector3} A reference to this vector.
   */
  setFromMatrixScale(t) {
    const e = this.setFromMatrixColumn(t, 0).length(), n = this.setFromMatrixColumn(t, 1).length(), r = this.setFromMatrixColumn(t, 2).length();
    return this.x = e, this.y = n, this.z = r, this;
  }
  /**
   * Sets the vector components from the specified matrix column.
   *
   * @param {Matrix4} m - The 4x4 matrix.
   * @param {number} index - The column index.
   * @return {Vector3} A reference to this vector.
   */
  setFromMatrixColumn(t, e) {
    return this.fromArray(t.elements, e * 4);
  }
  /**
   * Sets the vector components from the specified matrix column.
   *
   * @param {Matrix3} m - The 3x3 matrix.
   * @param {number} index - The column index.
   * @return {Vector3} A reference to this vector.
   */
  setFromMatrix3Column(t, e) {
    return this.fromArray(t.elements, e * 3);
  }
  /**
   * Sets the vector components from the given Euler angles.
   *
   * @param {Euler} e - The Euler angles to set.
   * @return {Vector3} A reference to this vector.
   */
  setFromEuler(t) {
    return this.x = t._x, this.y = t._y, this.z = t._z, this;
  }
  /**
   * Sets the vector components from the RGB components of the
   * given color.
   *
   * @param {Color} c - The color to set.
   * @return {Vector3} A reference to this vector.
   */
  setFromColor(t) {
    return this.x = t.r, this.y = t.g, this.z = t.b, this;
  }
  /**
   * Returns `true` if this vector is equal with the given one.
   *
   * @param {Vector3} v - The vector to test for equality.
   * @return {boolean} Whether this vector is equal with the given one.
   */
  equals(t) {
    return t.x === this.x && t.y === this.y && t.z === this.z;
  }
  /**
   * Sets this vector's x value to be `array[ offset ]`, y value to be `array[ offset + 1 ]`
   * and z value to be `array[ offset + 2 ]`.
   *
   * @param {Array<number>} array - An array holding the vector component values.
   * @param {number} [offset=0] - The offset into the array.
   * @return {Vector3} A reference to this vector.
   */
  fromArray(t, e = 0) {
    return this.x = t[e], this.y = t[e + 1], this.z = t[e + 2], this;
  }
  /**
   * Writes the components of this vector to the given array. If no array is provided,
   * the method returns a new instance.
   *
   * @param {Array<number>} [array=[]] - The target array holding the vector components.
   * @param {number} [offset=0] - Index of the first element in the array.
   * @return {Array<number>} The vector components.
   */
  toArray(t = [], e = 0) {
    return t[e] = this.x, t[e + 1] = this.y, t[e + 2] = this.z, t;
  }
  /**
   * Sets the components of this vector from the given buffer attribute.
   *
   * @param {BufferAttribute} attribute - The buffer attribute holding vector data.
   * @param {number} index - The index into the attribute.
   * @return {Vector3} A reference to this vector.
   */
  fromBufferAttribute(t, e) {
    return this.x = t.getX(e), this.y = t.getY(e), this.z = t.getZ(e), this;
  }
  /**
   * Sets each component of this vector to a pseudo-random value between `0` and
   * `1`, excluding `1`.
   *
   * @return {Vector3} A reference to this vector.
   */
  random() {
    return this.x = Math.random(), this.y = Math.random(), this.z = Math.random(), this;
  }
  /**
   * Sets this vector to a uniformly random point on a unit sphere.
   *
   * @return {Vector3} A reference to this vector.
   */
  randomDirection() {
    const t = Math.random() * Math.PI * 2, e = Math.random() * 2 - 1, n = Math.sqrt(1 - e * e);
    return this.x = n * Math.cos(t), this.y = e, this.z = n * Math.sin(t), this;
  }
  *[Symbol.iterator]() {
    yield this.x, yield this.y, yield this.z;
  }
}
const Kr = /* @__PURE__ */ new U(), fa = /* @__PURE__ */ new Vn();
class Ht {
  /**
   * Constructs a new 3x3 matrix. The arguments are supposed to be
   * in row-major order. If no arguments are provided, the constructor
   * initializes the matrix as an identity matrix.
   *
   * @param {number} [n11] - 1-1 matrix element.
   * @param {number} [n12] - 1-2 matrix element.
   * @param {number} [n13] - 1-3 matrix element.
   * @param {number} [n21] - 2-1 matrix element.
   * @param {number} [n22] - 2-2 matrix element.
   * @param {number} [n23] - 2-3 matrix element.
   * @param {number} [n31] - 3-1 matrix element.
   * @param {number} [n32] - 3-2 matrix element.
   * @param {number} [n33] - 3-3 matrix element.
   */
  constructor(t, e, n, r, s, o, a, c, l) {
    Ht.prototype.isMatrix3 = !0, this.elements = [
      1,
      0,
      0,
      0,
      1,
      0,
      0,
      0,
      1
    ], t !== void 0 && this.set(t, e, n, r, s, o, a, c, l);
  }
  /**
   * Sets the elements of the matrix.The arguments are supposed to be
   * in row-major order.
   *
   * @param {number} [n11] - 1-1 matrix element.
   * @param {number} [n12] - 1-2 matrix element.
   * @param {number} [n13] - 1-3 matrix element.
   * @param {number} [n21] - 2-1 matrix element.
   * @param {number} [n22] - 2-2 matrix element.
   * @param {number} [n23] - 2-3 matrix element.
   * @param {number} [n31] - 3-1 matrix element.
   * @param {number} [n32] - 3-2 matrix element.
   * @param {number} [n33] - 3-3 matrix element.
   * @return {Matrix3} A reference to this matrix.
   */
  set(t, e, n, r, s, o, a, c, l) {
    const h = this.elements;
    return h[0] = t, h[1] = r, h[2] = a, h[3] = e, h[4] = s, h[5] = c, h[6] = n, h[7] = o, h[8] = l, this;
  }
  /**
   * Sets this matrix to the 3x3 identity matrix.
   *
   * @return {Matrix3} A reference to this matrix.
   */
  identity() {
    return this.set(
      1,
      0,
      0,
      0,
      1,
      0,
      0,
      0,
      1
    ), this;
  }
  /**
   * Copies the values of the given matrix to this instance.
   *
   * @param {Matrix3} m - The matrix to copy.
   * @return {Matrix3} A reference to this matrix.
   */
  copy(t) {
    const e = this.elements, n = t.elements;
    return e[0] = n[0], e[1] = n[1], e[2] = n[2], e[3] = n[3], e[4] = n[4], e[5] = n[5], e[6] = n[6], e[7] = n[7], e[8] = n[8], this;
  }
  /**
   * Extracts the basis of this matrix into the three axis vectors provided.
   *
   * @param {Vector3} xAxis - The basis's x axis.
   * @param {Vector3} yAxis - The basis's y axis.
   * @param {Vector3} zAxis - The basis's z axis.
   * @return {Matrix3} A reference to this matrix.
   */
  extractBasis(t, e, n) {
    return t.setFromMatrix3Column(this, 0), e.setFromMatrix3Column(this, 1), n.setFromMatrix3Column(this, 2), this;
  }
  /**
   * Set this matrix to the upper 3x3 matrix of the given 4x4 matrix.
   *
   * @param {Matrix4} m - The 4x4 matrix.
   * @return {Matrix3} A reference to this matrix.
   */
  setFromMatrix4(t) {
    const e = t.elements;
    return this.set(
      e[0],
      e[4],
      e[8],
      e[1],
      e[5],
      e[9],
      e[2],
      e[6],
      e[10]
    ), this;
  }
  /**
   * Post-multiplies this matrix by the given 3x3 matrix.
   *
   * @param {Matrix3} m - The matrix to multiply with.
   * @return {Matrix3} A reference to this matrix.
   */
  multiply(t) {
    return this.multiplyMatrices(this, t);
  }
  /**
   * Pre-multiplies this matrix by the given 3x3 matrix.
   *
   * @param {Matrix3} m - The matrix to multiply with.
   * @return {Matrix3} A reference to this matrix.
   */
  premultiply(t) {
    return this.multiplyMatrices(t, this);
  }
  /**
   * Multiples the given 3x3 matrices and stores the result
   * in this matrix.
   *
   * @param {Matrix3} a - The first matrix.
   * @param {Matrix3} b - The second matrix.
   * @return {Matrix3} A reference to this matrix.
   */
  multiplyMatrices(t, e) {
    const n = t.elements, r = e.elements, s = this.elements, o = n[0], a = n[3], c = n[6], l = n[1], h = n[4], u = n[7], f = n[2], p = n[5], g = n[8], x = r[0], m = r[3], d = r[6], S = r[1], y = r[4], v = r[7], A = r[2], w = r[5], R = r[8];
    return s[0] = o * x + a * S + c * A, s[3] = o * m + a * y + c * w, s[6] = o * d + a * v + c * R, s[1] = l * x + h * S + u * A, s[4] = l * m + h * y + u * w, s[7] = l * d + h * v + u * R, s[2] = f * x + p * S + g * A, s[5] = f * m + p * y + g * w, s[8] = f * d + p * v + g * R, this;
  }
  /**
   * Multiplies every component of the matrix by the given scalar.
   *
   * @param {number} s - The scalar.
   * @return {Matrix3} A reference to this matrix.
   */
  multiplyScalar(t) {
    const e = this.elements;
    return e[0] *= t, e[3] *= t, e[6] *= t, e[1] *= t, e[4] *= t, e[7] *= t, e[2] *= t, e[5] *= t, e[8] *= t, this;
  }
  /**
   * Computes and returns the determinant of this matrix.
   *
   * @return {number} The determinant.
   */
  determinant() {
    const t = this.elements, e = t[0], n = t[1], r = t[2], s = t[3], o = t[4], a = t[5], c = t[6], l = t[7], h = t[8];
    return e * o * h - e * a * l - n * s * h + n * a * c + r * s * l - r * o * c;
  }
  /**
   * Inverts this matrix, using the [analytic method]{@link https://en.wikipedia.org/wiki/Invertible_matrix#Analytic_solution}.
   * You can not invert with a determinant of zero. If you attempt this, the method produces
   * a zero matrix instead.
   *
   * @return {Matrix3} A reference to this matrix.
   */
  invert() {
    const t = this.elements, e = t[0], n = t[1], r = t[2], s = t[3], o = t[4], a = t[5], c = t[6], l = t[7], h = t[8], u = h * o - a * l, f = a * c - h * s, p = l * s - o * c, g = e * u + n * f + r * p;
    if (g === 0) return this.set(0, 0, 0, 0, 0, 0, 0, 0, 0);
    const x = 1 / g;
    return t[0] = u * x, t[1] = (r * l - h * n) * x, t[2] = (a * n - r * o) * x, t[3] = f * x, t[4] = (h * e - r * c) * x, t[5] = (r * s - a * e) * x, t[6] = p * x, t[7] = (n * c - l * e) * x, t[8] = (o * e - n * s) * x, this;
  }
  /**
   * Transposes this matrix in place.
   *
   * @return {Matrix3} A reference to this matrix.
   */
  transpose() {
    let t;
    const e = this.elements;
    return t = e[1], e[1] = e[3], e[3] = t, t = e[2], e[2] = e[6], e[6] = t, t = e[5], e[5] = e[7], e[7] = t, this;
  }
  /**
   * Computes the normal matrix which is the inverse transpose of the upper
   * left 3x3 portion of the given 4x4 matrix.
   *
   * @param {Matrix4} matrix4 - The 4x4 matrix.
   * @return {Matrix3} A reference to this matrix.
   */
  getNormalMatrix(t) {
    return this.setFromMatrix4(t).invert().transpose();
  }
  /**
   * Transposes this matrix into the supplied array, and returns itself unchanged.
   *
   * @param {Array<number>} r - An array to store the transposed matrix elements.
   * @return {Matrix3} A reference to this matrix.
   */
  transposeIntoArray(t) {
    const e = this.elements;
    return t[0] = e[0], t[1] = e[3], t[2] = e[6], t[3] = e[1], t[4] = e[4], t[5] = e[7], t[6] = e[2], t[7] = e[5], t[8] = e[8], this;
  }
  /**
   * Sets the UV transform matrix from offset, repeat, rotation, and center.
   *
   * @param {number} tx - Offset x.
   * @param {number} ty - Offset y.
   * @param {number} sx - Repeat x.
   * @param {number} sy - Repeat y.
   * @param {number} rotation - Rotation, in radians. Positive values rotate counterclockwise.
   * @param {number} cx - Center x of rotation.
   * @param {number} cy - Center y of rotation
   * @return {Matrix3} A reference to this matrix.
   */
  setUvTransform(t, e, n, r, s, o, a) {
    const c = Math.cos(s), l = Math.sin(s);
    return this.set(
      n * c,
      n * l,
      -n * (c * o + l * a) + o + t,
      -r * l,
      r * c,
      -r * (-l * o + c * a) + a + e,
      0,
      0,
      1
    ), this;
  }
  /**
   * Scales this matrix with the given scalar values.
   *
   * @param {number} sx - The amount to scale in the X axis.
   * @param {number} sy - The amount to scale in the Y axis.
   * @return {Matrix3} A reference to this matrix.
   */
  scale(t, e) {
    return this.premultiply(Zr.makeScale(t, e)), this;
  }
  /**
   * Rotates this matrix by the given angle.
   *
   * @param {number} theta - The rotation in radians.
   * @return {Matrix3} A reference to this matrix.
   */
  rotate(t) {
    return this.premultiply(Zr.makeRotation(-t)), this;
  }
  /**
   * Translates this matrix by the given scalar values.
   *
   * @param {number} tx - The amount to translate in the X axis.
   * @param {number} ty - The amount to translate in the Y axis.
   * @return {Matrix3} A reference to this matrix.
   */
  translate(t, e) {
    return this.premultiply(Zr.makeTranslation(t, e)), this;
  }
  // for 2D Transforms
  /**
   * Sets this matrix as a 2D translation transform.
   *
   * @param {number|Vector2} x - The amount to translate in the X axis or alternatively a translation vector.
   * @param {number} y - The amount to translate in the Y axis.
   * @return {Matrix3} A reference to this matrix.
   */
  makeTranslation(t, e) {
    return t.isVector2 ? this.set(
      1,
      0,
      t.x,
      0,
      1,
      t.y,
      0,
      0,
      1
    ) : this.set(
      1,
      0,
      t,
      0,
      1,
      e,
      0,
      0,
      1
    ), this;
  }
  /**
   * Sets this matrix as a 2D rotational transformation.
   *
   * @param {number} theta - The rotation in radians.
   * @return {Matrix3} A reference to this matrix.
   */
  makeRotation(t) {
    const e = Math.cos(t), n = Math.sin(t);
    return this.set(
      e,
      -n,
      0,
      n,
      e,
      0,
      0,
      0,
      1
    ), this;
  }
  /**
   * Sets this matrix as a 2D scale transform.
   *
   * @param {number} x - The amount to scale in the X axis.
   * @param {number} y - The amount to scale in the Y axis.
   * @return {Matrix3} A reference to this matrix.
   */
  makeScale(t, e) {
    return this.set(
      t,
      0,
      0,
      0,
      e,
      0,
      0,
      0,
      1
    ), this;
  }
  /**
   * Returns `true` if this matrix is equal with the given one.
   *
   * @param {Matrix3} matrix - The matrix to test for equality.
   * @return {boolean} Whether this matrix is equal with the given one.
   */
  equals(t) {
    const e = this.elements, n = t.elements;
    for (let r = 0; r < 9; r++)
      if (e[r] !== n[r]) return !1;
    return !0;
  }
  /**
   * Sets the elements of the matrix from the given array.
   *
   * @param {Array<number>} array - The matrix elements in column-major order.
   * @param {number} [offset=0] - Index of the first element in the array.
   * @return {Matrix3} A reference to this matrix.
   */
  fromArray(t, e = 0) {
    for (let n = 0; n < 9; n++)
      this.elements[n] = t[n + e];
    return this;
  }
  /**
   * Writes the elements of this matrix to the given array. If no array is provided,
   * the method returns a new instance.
   *
   * @param {Array<number>} [array=[]] - The target array holding the matrix elements in column-major order.
   * @param {number} [offset=0] - Index of the first element in the array.
   * @return {Array<number>} The matrix elements in column-major order.
   */
  toArray(t = [], e = 0) {
    const n = this.elements;
    return t[e] = n[0], t[e + 1] = n[1], t[e + 2] = n[2], t[e + 3] = n[3], t[e + 4] = n[4], t[e + 5] = n[5], t[e + 6] = n[6], t[e + 7] = n[7], t[e + 8] = n[8], t;
  }
  /**
   * Returns a matrix with copied values from this instance.
   *
   * @return {Matrix3} A clone of this instance.
   */
  clone() {
    return new this.constructor().fromArray(this.elements);
  }
}
const Zr = /* @__PURE__ */ new Ht();
function Lc(i) {
  for (let t = i.length - 1; t >= 0; --t)
    if (i[t] >= 65535) return !0;
  return !1;
}
function Gi(i) {
  return document.createElementNS("http://www.w3.org/1999/xhtml", i);
}
function nh() {
  const i = Gi("canvas");
  return i.style.display = "block", i;
}
const da = {};
function Wi(i) {
  i in da || (da[i] = !0, console.warn(i));
}
function ih(i, t, e) {
  return new Promise(function(n, r) {
    function s() {
      switch (i.clientWaitSync(t, i.SYNC_FLUSH_COMMANDS_BIT, 0)) {
        case i.WAIT_FAILED:
          r();
          break;
        case i.TIMEOUT_EXPIRED:
          setTimeout(s, e);
          break;
        default:
          n();
      }
    }
    setTimeout(s, e);
  });
}
const pa = /* @__PURE__ */ new Ht().set(
  0.4123908,
  0.3575843,
  0.1804808,
  0.212639,
  0.7151687,
  0.0721923,
  0.0193308,
  0.1191948,
  0.9505322
), ma = /* @__PURE__ */ new Ht().set(
  3.2409699,
  -1.5373832,
  -0.4986108,
  -0.9692436,
  1.8759675,
  0.0415551,
  0.0556301,
  -0.203977,
  1.0569715
);
function rh() {
  const i = {
    enabled: !0,
    workingColorSpace: Mi,
    /**
     * Implementations of supported color spaces.
     *
     * Required:
     *	- primaries: chromaticity coordinates [ rx ry gx gy bx by ]
     *	- whitePoint: reference white [ x y ]
     *	- transfer: transfer function (pre-defined)
     *	- toXYZ: Matrix3 RGB to XYZ transform
     *	- fromXYZ: Matrix3 XYZ to RGB transform
     *	- luminanceCoefficients: RGB luminance coefficients
     *
     * Optional:
     *  - outputColorSpaceConfig: { drawingBufferColorSpace: ColorSpace, toneMappingMode: 'extended' | 'standard' }
     *  - workingColorSpaceConfig: { unpackColorSpace: ColorSpace }
     *
     * Reference:
     * - https://www.russellcottrell.com/photo/matrixCalculator.htm
     */
    spaces: {},
    convert: function(r, s, o) {
      return this.enabled === !1 || s === o || !s || !o || (this.spaces[s].transfer === ee && (r.r = pn(r.r), r.g = pn(r.g), r.b = pn(r.b)), this.spaces[s].primaries !== this.spaces[o].primaries && (r.applyMatrix3(this.spaces[s].toXYZ), r.applyMatrix3(this.spaces[o].fromXYZ)), this.spaces[o].transfer === ee && (r.r = gi(r.r), r.g = gi(r.g), r.b = gi(r.b))), r;
    },
    workingToColorSpace: function(r, s) {
      return this.convert(r, this.workingColorSpace, s);
    },
    colorSpaceToWorking: function(r, s) {
      return this.convert(r, s, this.workingColorSpace);
    },
    getPrimaries: function(r) {
      return this.spaces[r].primaries;
    },
    getTransfer: function(r) {
      return r === En ? Ur : this.spaces[r].transfer;
    },
    getToneMappingMode: function(r) {
      return this.spaces[r].outputColorSpaceConfig.toneMappingMode || "standard";
    },
    getLuminanceCoefficients: function(r, s = this.workingColorSpace) {
      return r.fromArray(this.spaces[s].luminanceCoefficients);
    },
    define: function(r) {
      Object.assign(this.spaces, r);
    },
    // Internal APIs
    _getMatrix: function(r, s, o) {
      return r.copy(this.spaces[s].toXYZ).multiply(this.spaces[o].fromXYZ);
    },
    _getDrawingBufferColorSpace: function(r) {
      return this.spaces[r].outputColorSpaceConfig.drawingBufferColorSpace;
    },
    _getUnpackColorSpace: function(r = this.workingColorSpace) {
      return this.spaces[r].workingColorSpaceConfig.unpackColorSpace;
    },
    // Deprecated
    fromWorkingColorSpace: function(r, s) {
      return Wi("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."), i.workingToColorSpace(r, s);
    },
    toWorkingColorSpace: function(r, s) {
      return Wi("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."), i.colorSpaceToWorking(r, s);
    }
  }, t = [0.64, 0.33, 0.3, 0.6, 0.15, 0.06], e = [0.2126, 0.7152, 0.0722], n = [0.3127, 0.329];
  return i.define({
    [Mi]: {
      primaries: t,
      whitePoint: n,
      transfer: Ur,
      toXYZ: pa,
      fromXYZ: ma,
      luminanceCoefficients: e,
      workingColorSpaceConfig: { unpackColorSpace: we },
      outputColorSpaceConfig: { drawingBufferColorSpace: we }
    },
    [we]: {
      primaries: t,
      whitePoint: n,
      transfer: ee,
      toXYZ: pa,
      fromXYZ: ma,
      luminanceCoefficients: e,
      outputColorSpaceConfig: { drawingBufferColorSpace: we }
    }
  }), i;
}
const jt = /* @__PURE__ */ rh();
function pn(i) {
  return i < 0.04045 ? i * 0.0773993808 : Math.pow(i * 0.9478672986 + 0.0521327014, 2.4);
}
function gi(i) {
  return i < 31308e-7 ? i * 12.92 : 1.055 * Math.pow(i, 0.41666) - 0.055;
}
let Zn;
class sh {
  /**
   * Returns a data URI containing a representation of the given image.
   *
   * @param {(HTMLImageElement|HTMLCanvasElement)} image - The image object.
   * @param {string} [type='image/png'] - Indicates the image format.
   * @return {string} The data URI.
   */
  static getDataURL(t, e = "image/png") {
    if (/^data:/i.test(t.src) || typeof HTMLCanvasElement > "u")
      return t.src;
    let n;
    if (t instanceof HTMLCanvasElement)
      n = t;
    else {
      Zn === void 0 && (Zn = Gi("canvas")), Zn.width = t.width, Zn.height = t.height;
      const r = Zn.getContext("2d");
      t instanceof ImageData ? r.putImageData(t, 0, 0) : r.drawImage(t, 0, 0, t.width, t.height), n = Zn;
    }
    return n.toDataURL(e);
  }
  /**
   * Converts the given sRGB image data to linear color space.
   *
   * @param {(HTMLImageElement|HTMLCanvasElement|ImageBitmap|Object)} image - The image object.
   * @return {HTMLCanvasElement|Object} The converted image.
   */
  static sRGBToLinear(t) {
    if (typeof HTMLImageElement < "u" && t instanceof HTMLImageElement || typeof HTMLCanvasElement < "u" && t instanceof HTMLCanvasElement || typeof ImageBitmap < "u" && t instanceof ImageBitmap) {
      const e = Gi("canvas");
      e.width = t.width, e.height = t.height;
      const n = e.getContext("2d");
      n.drawImage(t, 0, 0, t.width, t.height);
      const r = n.getImageData(0, 0, t.width, t.height), s = r.data;
      for (let o = 0; o < s.length; o++)
        s[o] = pn(s[o] / 255) * 255;
      return n.putImageData(r, 0, 0), e;
    } else if (t.data) {
      const e = t.data.slice(0);
      for (let n = 0; n < e.length; n++)
        e instanceof Uint8Array || e instanceof Uint8ClampedArray ? e[n] = Math.floor(pn(e[n] / 255) * 255) : e[n] = pn(e[n]);
      return {
        data: e,
        width: t.width,
        height: t.height
      };
    } else
      return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."), t;
  }
}
let oh = 0;
class Uo {
  /**
   * Constructs a new video texture.
   *
   * @param {any} [data=null] - The data definition of a texture.
   */
  constructor(t = null) {
    this.isSource = !0, Object.defineProperty(this, "id", { value: oh++ }), this.uuid = dn(), this.data = t, this.dataReady = !0, this.version = 0;
  }
  /**
   * Returns the dimensions of the source into the given target vector.
   *
   * @param {(Vector2|Vector3)} target - The target object the result is written into.
   * @return {(Vector2|Vector3)} The dimensions of the source.
   */
  getSize(t) {
    const e = this.data;
    return typeof HTMLVideoElement < "u" && e instanceof HTMLVideoElement ? t.set(e.videoWidth, e.videoHeight, 0) : e instanceof VideoFrame ? t.set(e.displayHeight, e.displayWidth, 0) : e !== null ? t.set(e.width, e.height, e.depth || 0) : t.set(0, 0, 0), t;
  }
  /**
   * When the property is set to `true`, the engine allocates the memory
   * for the texture (if necessary) and triggers the actual texture upload
   * to the GPU next time the source is used.
   *
   * @type {boolean}
   * @default false
   * @param {boolean} value
   */
  set needsUpdate(t) {
    t === !0 && this.version++;
  }
  /**
   * Serializes the source into JSON.
   *
   * @param {?(Object|string)} meta - An optional value holding meta information about the serialization.
   * @return {Object} A JSON object representing the serialized source.
   * @see {@link ObjectLoader#parse}
   */
  toJSON(t) {
    const e = t === void 0 || typeof t == "string";
    if (!e && t.images[this.uuid] !== void 0)
      return t.images[this.uuid];
    const n = {
      uuid: this.uuid,
      url: ""
    }, r = this.data;
    if (r !== null) {
      let s;
      if (Array.isArray(r)) {
        s = [];
        for (let o = 0, a = r.length; o < a; o++)
          r[o].isDataTexture ? s.push(jr(r[o].image)) : s.push(jr(r[o]));
      } else
        s = jr(r);
      n.url = s;
    }
    return e || (t.images[this.uuid] = n), n;
  }
}
function jr(i) {
  return typeof HTMLImageElement < "u" && i instanceof HTMLImageElement || typeof HTMLCanvasElement < "u" && i instanceof HTMLCanvasElement || typeof ImageBitmap < "u" && i instanceof ImageBitmap ? sh.getDataURL(i) : i.data ? {
    data: Array.from(i.data),
    width: i.width,
    height: i.height,
    type: i.data.constructor.name
  } : (console.warn("THREE.Texture: Unable to serialize Texture."), {});
}
let ah = 0;
const Jr = /* @__PURE__ */ new U();
class Me extends Wn {
  /**
   * Constructs a new texture.
   *
   * @param {?Object} [image=Texture.DEFAULT_IMAGE] - The image holding the texture data.
   * @param {number} [mapping=Texture.DEFAULT_MAPPING] - The texture mapping.
   * @param {number} [wrapS=ClampToEdgeWrapping] - The wrapS value.
   * @param {number} [wrapT=ClampToEdgeWrapping] - The wrapT value.
   * @param {number} [magFilter=LinearFilter] - The mag filter value.
   * @param {number} [minFilter=LinearMipmapLinearFilter] - The min filter value.
   * @param {number} [format=RGBAFormat] - The texture format.
   * @param {number} [type=UnsignedByteType] - The texture type.
   * @param {number} [anisotropy=Texture.DEFAULT_ANISOTROPY] - The anisotropy value.
   * @param {string} [colorSpace=NoColorSpace] - The color space.
   */
  constructor(t = Me.DEFAULT_IMAGE, e = Me.DEFAULT_MAPPING, n = zn, r = zn, s = He, o = bn, a = Ke, c = en, l = Me.DEFAULT_ANISOTROPY, h = En) {
    super(), this.isTexture = !0, Object.defineProperty(this, "id", { value: ah++ }), this.uuid = dn(), this.name = "", this.source = new Uo(t), this.mipmaps = [], this.mapping = e, this.channel = 0, this.wrapS = n, this.wrapT = r, this.magFilter = s, this.minFilter = o, this.anisotropy = l, this.format = a, this.internalFormat = null, this.type = c, this.offset = new ht(0, 0), this.repeat = new ht(1, 1), this.center = new ht(0, 0), this.rotation = 0, this.matrixAutoUpdate = !0, this.matrix = new Ht(), this.generateMipmaps = !0, this.premultiplyAlpha = !1, this.flipY = !0, this.unpackAlignment = 4, this.colorSpace = h, this.userData = {}, this.updateRanges = [], this.version = 0, this.onUpdate = null, this.renderTarget = null, this.isRenderTargetTexture = !1, this.isArrayTexture = !!(t && t.depth && t.depth > 1), this.pmremVersion = 0;
  }
  /**
   * The width of the texture in pixels.
   */
  get width() {
    return this.source.getSize(Jr).x;
  }
  /**
   * The height of the texture in pixels.
   */
  get height() {
    return this.source.getSize(Jr).y;
  }
  /**
   * The depth of the texture in pixels.
   */
  get depth() {
    return this.source.getSize(Jr).z;
  }
  /**
   * The image object holding the texture data.
   *
   * @type {?Object}
   */
  get image() {
    return this.source.data;
  }
  set image(t = null) {
    this.source.data = t;
  }
  /**
   * Updates the texture transformation matrix from the from the properties {@link Texture#offset},
   * {@link Texture#repeat}, {@link Texture#rotation}, and {@link Texture#center}.
   */
  updateMatrix() {
    this.matrix.setUvTransform(this.offset.x, this.offset.y, this.repeat.x, this.repeat.y, this.rotation, this.center.x, this.center.y);
  }
  /**
   * Adds a range of data in the data texture to be updated on the GPU.
   *
   * @param {number} start - Position at which to start update.
   * @param {number} count - The number of components to update.
   */
  addUpdateRange(t, e) {
    this.updateRanges.push({ start: t, count: e });
  }
  /**
   * Clears the update ranges.
   */
  clearUpdateRanges() {
    this.updateRanges.length = 0;
  }
  /**
   * Returns a new texture with copied values from this instance.
   *
   * @return {Texture} A clone of this instance.
   */
  clone() {
    return new this.constructor().copy(this);
  }
  /**
   * Copies the values of the given texture to this instance.
   *
   * @param {Texture} source - The texture to copy.
   * @return {Texture} A reference to this instance.
   */
  copy(t) {
    return this.name = t.name, this.source = t.source, this.mipmaps = t.mipmaps.slice(0), this.mapping = t.mapping, this.channel = t.channel, this.wrapS = t.wrapS, this.wrapT = t.wrapT, this.magFilter = t.magFilter, this.minFilter = t.minFilter, this.anisotropy = t.anisotropy, this.format = t.format, this.internalFormat = t.internalFormat, this.type = t.type, this.offset.copy(t.offset), this.repeat.copy(t.repeat), this.center.copy(t.center), this.rotation = t.rotation, this.matrixAutoUpdate = t.matrixAutoUpdate, this.matrix.copy(t.matrix), this.generateMipmaps = t.generateMipmaps, this.premultiplyAlpha = t.premultiplyAlpha, this.flipY = t.flipY, this.unpackAlignment = t.unpackAlignment, this.colorSpace = t.colorSpace, this.renderTarget = t.renderTarget, this.isRenderTargetTexture = t.isRenderTargetTexture, this.isArrayTexture = t.isArrayTexture, this.userData = JSON.parse(JSON.stringify(t.userData)), this.needsUpdate = !0, this;
  }
  /**
   * Sets this texture's properties based on `values`.
   * @param {Object} values - A container with texture parameters.
   */
  setValues(t) {
    for (const e in t) {
      const n = t[e];
      if (n === void 0) {
        console.warn(`THREE.Texture.setValues(): parameter '${e}' has value of undefined.`);
        continue;
      }
      const r = this[e];
      if (r === void 0) {
        console.warn(`THREE.Texture.setValues(): property '${e}' does not exist.`);
        continue;
      }
      r && n && r.isVector2 && n.isVector2 || r && n && r.isVector3 && n.isVector3 || r && n && r.isMatrix3 && n.isMatrix3 ? r.copy(n) : this[e] = n;
    }
  }
  /**
   * Serializes the texture into JSON.
   *
   * @param {?(Object|string)} meta - An optional value holding meta information about the serialization.
   * @return {Object} A JSON object representing the serialized texture.
   * @see {@link ObjectLoader#parse}
   */
  toJSON(t) {
    const e = t === void 0 || typeof t == "string";
    if (!e && t.textures[this.uuid] !== void 0)
      return t.textures[this.uuid];
    const n = {
      metadata: {
        version: 4.7,
        type: "Texture",
        generator: "Texture.toJSON"
      },
      uuid: this.uuid,
      name: this.name,
      image: this.source.toJSON(t).uuid,
      mapping: this.mapping,
      channel: this.channel,
      repeat: [this.repeat.x, this.repeat.y],
      offset: [this.offset.x, this.offset.y],
      center: [this.center.x, this.center.y],
      rotation: this.rotation,
      wrap: [this.wrapS, this.wrapT],
      format: this.format,
      internalFormat: this.internalFormat,
      type: this.type,
      colorSpace: this.colorSpace,
      minFilter: this.minFilter,
      magFilter: this.magFilter,
      anisotropy: this.anisotropy,
      flipY: this.flipY,
      generateMipmaps: this.generateMipmaps,
      premultiplyAlpha: this.premultiplyAlpha,
      unpackAlignment: this.unpackAlignment
    };
    return Object.keys(this.userData).length > 0 && (n.userData = this.userData), e || (t.textures[this.uuid] = n), n;
  }
  /**
   * Frees the GPU-related resources allocated by this instance. Call this
   * method whenever this instance is no longer used in your app.
   *
   * @fires Texture#dispose
   */
  dispose() {
    this.dispatchEvent({ type: "dispose" });
  }
  /**
   * Transforms the given uv vector with the textures uv transformation matrix.
   *
   * @param {Vector2} uv - The uv vector.
   * @return {Vector2} The transformed uv vector.
   */
  transformUv(t) {
    if (this.mapping !== yc) return t;
    if (t.applyMatrix3(this.matrix), t.x < 0 || t.x > 1)
      switch (this.wrapS) {
        case Bi:
          t.x = t.x - Math.floor(t.x);
          break;
        case zn:
          t.x = t.x < 0 ? 0 : 1;
          break;
        case Vs:
          Math.abs(Math.floor(t.x) % 2) === 1 ? t.x = Math.ceil(t.x) - t.x : t.x = t.x - Math.floor(t.x);
          break;
      }
    if (t.y < 0 || t.y > 1)
      switch (this.wrapT) {
        case Bi:
          t.y = t.y - Math.floor(t.y);
          break;
        case zn:
          t.y = t.y < 0 ? 0 : 1;
          break;
        case Vs:
          Math.abs(Math.floor(t.y) % 2) === 1 ? t.y = Math.ceil(t.y) - t.y : t.y = t.y - Math.floor(t.y);
          break;
      }
    return this.flipY && (t.y = 1 - t.y), t;
  }
  /**
   * Setting this property to `true` indicates the engine the texture
   * must be updated in the next render. This triggers a texture upload
   * to the GPU and ensures correct texture parameter configuration.
   *
   * @type {boolean}
   * @default false
   * @param {boolean} value
   */
  set needsUpdate(t) {
    t === !0 && (this.version++, this.source.needsUpdate = !0);
  }
  /**
   * Setting this property to `true` indicates the engine the PMREM
   * must be regenerated.
   *
   * @type {boolean}
   * @default false
   * @param {boolean} value
   */
  set needsPMREMUpdate(t) {
    t === !0 && this.pmremVersion++;
  }
}
Me.DEFAULT_IMAGE = null;
Me.DEFAULT_MAPPING = yc;
Me.DEFAULT_ANISOTROPY = 1;
class ae {
  /**
   * Constructs a new 4D vector.
   *
   * @param {number} [x=0] - The x value of this vector.
   * @param {number} [y=0] - The y value of this vector.
   * @param {number} [z=0] - The z value of this vector.
   * @param {number} [w=1] - The w value of this vector.
   */
  constructor(t = 0, e = 0, n = 0, r = 1) {
    ae.prototype.isVector4 = !0, this.x = t, this.y = e, this.z = n, this.w = r;
  }
  /**
   * Alias for {@link Vector4#z}.
   *
   * @type {number}
   */
  get width() {
    return this.z;
  }
  set width(t) {
    this.z = t;
  }
  /**
   * Alias for {@link Vector4#w}.
   *
   * @type {number}
   */
  get height() {
    return this.w;
  }
  set height(t) {
    this.w = t;
  }
  /**
   * Sets the vector components.
   *
   * @param {number} x - The value of the x component.
   * @param {number} y - The value of the y component.
   * @param {number} z - The value of the z component.
   * @param {number} w - The value of the w component.
   * @return {Vector4} A reference to this vector.
   */
  set(t, e, n, r) {
    return this.x = t, this.y = e, this.z = n, this.w = r, this;
  }
  /**
   * Sets the vector components to the same value.
   *
   * @param {number} scalar - The value to set for all vector components.
   * @return {Vector4} A reference to this vector.
   */
  setScalar(t) {
    return this.x = t, this.y = t, this.z = t, this.w = t, this;
  }
  /**
   * Sets the vector's x component to the given value
   *
   * @param {number} x - The value to set.
   * @return {Vector4} A reference to this vector.
   */
  setX(t) {
    return this.x = t, this;
  }
  /**
   * Sets the vector's y component to the given value
   *
   * @param {number} y - The value to set.
   * @return {Vector4} A reference to this vector.
   */
  setY(t) {
    return this.y = t, this;
  }
  /**
   * Sets the vector's z component to the given value
   *
   * @param {number} z - The value to set.
   * @return {Vector4} A reference to this vector.
   */
  setZ(t) {
    return this.z = t, this;
  }
  /**
   * Sets the vector's w component to the given value
   *
   * @param {number} w - The value to set.
   * @return {Vector4} A reference to this vector.
   */
  setW(t) {
    return this.w = t, this;
  }
  /**
   * Allows to set a vector component with an index.
   *
   * @param {number} index - The component index. `0` equals to x, `1` equals to y,
   * `2` equals to z, `3` equals to w.
   * @param {number} value - The value to set.
   * @return {Vector4} A reference to this vector.
   */
  setComponent(t, e) {
    switch (t) {
      case 0:
        this.x = e;
        break;
      case 1:
        this.y = e;
        break;
      case 2:
        this.z = e;
        break;
      case 3:
        this.w = e;
        break;
      default:
        throw new Error("index is out of range: " + t);
    }
    return this;
  }
  /**
   * Returns the value of the vector component which matches the given index.
   *
   * @param {number} index - The component index. `0` equals to x, `1` equals to y,
   * `2` equals to z, `3` equals to w.
   * @return {number} A vector component value.
   */
  getComponent(t) {
    switch (t) {
      case 0:
        return this.x;
      case 1:
        return this.y;
      case 2:
        return this.z;
      case 3:
        return this.w;
      default:
        throw new Error("index is out of range: " + t);
    }
  }
  /**
   * Returns a new vector with copied values from this instance.
   *
   * @return {Vector4} A clone of this instance.
   */
  clone() {
    return new this.constructor(this.x, this.y, this.z, this.w);
  }
  /**
   * Copies the values of the given vector to this instance.
   *
   * @param {Vector3|Vector4} v - The vector to copy.
   * @return {Vector4} A reference to this vector.
   */
  copy(t) {
    return this.x = t.x, this.y = t.y, this.z = t.z, this.w = t.w !== void 0 ? t.w : 1, this;
  }
  /**
   * Adds the given vector to this instance.
   *
   * @param {Vector4} v - The vector to add.
   * @return {Vector4} A reference to this vector.
   */
  add(t) {
    return this.x += t.x, this.y += t.y, this.z += t.z, this.w += t.w, this;
  }
  /**
   * Adds the given scalar value to all components of this instance.
   *
   * @param {number} s - The scalar to add.
   * @return {Vector4} A reference to this vector.
   */
  addScalar(t) {
    return this.x += t, this.y += t, this.z += t, this.w += t, this;
  }
  /**
   * Adds the given vectors and stores the result in this instance.
   *
   * @param {Vector4} a - The first vector.
   * @param {Vector4} b - The second vector.
   * @return {Vector4} A reference to this vector.
   */
  addVectors(t, e) {
    return this.x = t.x + e.x, this.y = t.y + e.y, this.z = t.z + e.z, this.w = t.w + e.w, this;
  }
  /**
   * Adds the given vector scaled by the given factor to this instance.
   *
   * @param {Vector4} v - The vector.
   * @param {number} s - The factor that scales `v`.
   * @return {Vector4} A reference to this vector.
   */
  addScaledVector(t, e) {
    return this.x += t.x * e, this.y += t.y * e, this.z += t.z * e, this.w += t.w * e, this;
  }
  /**
   * Subtracts the given vector from this instance.
   *
   * @param {Vector4} v - The vector to subtract.
   * @return {Vector4} A reference to this vector.
   */
  sub(t) {
    return this.x -= t.x, this.y -= t.y, this.z -= t.z, this.w -= t.w, this;
  }
  /**
   * Subtracts the given scalar value from all components of this instance.
   *
   * @param {number} s - The scalar to subtract.
   * @return {Vector4} A reference to this vector.
   */
  subScalar(t) {
    return this.x -= t, this.y -= t, this.z -= t, this.w -= t, this;
  }
  /**
   * Subtracts the given vectors and stores the result in this instance.
   *
   * @param {Vector4} a - The first vector.
   * @param {Vector4} b - The second vector.
   * @return {Vector4} A reference to this vector.
   */
  subVectors(t, e) {
    return this.x = t.x - e.x, this.y = t.y - e.y, this.z = t.z - e.z, this.w = t.w - e.w, this;
  }
  /**
   * Multiplies the given vector with this instance.
   *
   * @param {Vector4} v - The vector to multiply.
   * @return {Vector4} A reference to this vector.
   */
  multiply(t) {
    return this.x *= t.x, this.y *= t.y, this.z *= t.z, this.w *= t.w, this;
  }
  /**
   * Multiplies the given scalar value with all components of this instance.
   *
   * @param {number} scalar - The scalar to multiply.
   * @return {Vector4} A reference to this vector.
   */
  multiplyScalar(t) {
    return this.x *= t, this.y *= t, this.z *= t, this.w *= t, this;
  }
  /**
   * Multiplies this vector with the given 4x4 matrix.
   *
   * @param {Matrix4} m - The 4x4 matrix.
   * @return {Vector4} A reference to this vector.
   */
  applyMatrix4(t) {
    const e = this.x, n = this.y, r = this.z, s = this.w, o = t.elements;
    return this.x = o[0] * e + o[4] * n + o[8] * r + o[12] * s, this.y = o[1] * e + o[5] * n + o[9] * r + o[13] * s, this.z = o[2] * e + o[6] * n + o[10] * r + o[14] * s, this.w = o[3] * e + o[7] * n + o[11] * r + o[15] * s, this;
  }
  /**
   * Divides this instance by the given vector.
   *
   * @param {Vector4} v - The vector to divide.
   * @return {Vector4} A reference to this vector.
   */
  divide(t) {
    return this.x /= t.x, this.y /= t.y, this.z /= t.z, this.w /= t.w, this;
  }
  /**
   * Divides this vector by the given scalar.
   *
   * @param {number} scalar - The scalar to divide.
   * @return {Vector4} A reference to this vector.
   */
  divideScalar(t) {
    return this.multiplyScalar(1 / t);
  }
  /**
   * Sets the x, y and z components of this
   * vector to the quaternion's axis and w to the angle.
   *
   * @param {Quaternion} q - The Quaternion to set.
   * @return {Vector4} A reference to this vector.
   */
  setAxisAngleFromQuaternion(t) {
    this.w = 2 * Math.acos(t.w);
    const e = Math.sqrt(1 - t.w * t.w);
    return e < 1e-4 ? (this.x = 1, this.y = 0, this.z = 0) : (this.x = t.x / e, this.y = t.y / e, this.z = t.z / e), this;
  }
  /**
   * Sets the x, y and z components of this
   * vector to the axis of rotation and w to the angle.
   *
   * @param {Matrix4} m - A 4x4 matrix of which the upper left 3x3 matrix is a pure rotation matrix.
   * @return {Vector4} A reference to this vector.
   */
  setAxisAngleFromRotationMatrix(t) {
    let e, n, r, s;
    const c = t.elements, l = c[0], h = c[4], u = c[8], f = c[1], p = c[5], g = c[9], x = c[2], m = c[6], d = c[10];
    if (Math.abs(h - f) < 0.01 && Math.abs(u - x) < 0.01 && Math.abs(g - m) < 0.01) {
      if (Math.abs(h + f) < 0.1 && Math.abs(u + x) < 0.1 && Math.abs(g + m) < 0.1 && Math.abs(l + p + d - 3) < 0.1)
        return this.set(1, 0, 0, 0), this;
      e = Math.PI;
      const y = (l + 1) / 2, v = (p + 1) / 2, A = (d + 1) / 2, w = (h + f) / 4, R = (u + x) / 4, P = (g + m) / 4;
      return y > v && y > A ? y < 0.01 ? (n = 0, r = 0.707106781, s = 0.707106781) : (n = Math.sqrt(y), r = w / n, s = R / n) : v > A ? v < 0.01 ? (n = 0.707106781, r = 0, s = 0.707106781) : (r = Math.sqrt(v), n = w / r, s = P / r) : A < 0.01 ? (n = 0.707106781, r = 0.707106781, s = 0) : (s = Math.sqrt(A), n = R / s, r = P / s), this.set(n, r, s, e), this;
    }
    let S = Math.sqrt((m - g) * (m - g) + (u - x) * (u - x) + (f - h) * (f - h));
    return Math.abs(S) < 1e-3 && (S = 1), this.x = (m - g) / S, this.y = (u - x) / S, this.z = (f - h) / S, this.w = Math.acos((l + p + d - 1) / 2), this;
  }
  /**
   * Sets the vector components to the position elements of the
   * given transformation matrix.
   *
   * @param {Matrix4} m - The 4x4 matrix.
   * @return {Vector4} A reference to this vector.
   */
  setFromMatrixPosition(t) {
    const e = t.elements;
    return this.x = e[12], this.y = e[13], this.z = e[14], this.w = e[15], this;
  }
  /**
   * If this vector's x, y, z or w value is greater than the given vector's x, y, z or w
   * value, replace that value with the corresponding min value.
   *
   * @param {Vector4} v - The vector.
   * @return {Vector4} A reference to this vector.
   */
  min(t) {
    return this.x = Math.min(this.x, t.x), this.y = Math.min(this.y, t.y), this.z = Math.min(this.z, t.z), this.w = Math.min(this.w, t.w), this;
  }
  /**
   * If this vector's x, y, z or w value is less than the given vector's x, y, z or w
   * value, replace that value with the corresponding max value.
   *
   * @param {Vector4} v - The vector.
   * @return {Vector4} A reference to this vector.
   */
  max(t) {
    return this.x = Math.max(this.x, t.x), this.y = Math.max(this.y, t.y), this.z = Math.max(this.z, t.z), this.w = Math.max(this.w, t.w), this;
  }
  /**
   * If this vector's x, y, z or w value is greater than the max vector's x, y, z or w
   * value, it is replaced by the corresponding value.
   * If this vector's x, y, z or w value is less than the min vector's x, y, z or w value,
   * it is replaced by the corresponding value.
   *
   * @param {Vector4} min - The minimum x, y and z values.
   * @param {Vector4} max - The maximum x, y and z values in the desired range.
   * @return {Vector4} A reference to this vector.
   */
  clamp(t, e) {
    return this.x = Gt(this.x, t.x, e.x), this.y = Gt(this.y, t.y, e.y), this.z = Gt(this.z, t.z, e.z), this.w = Gt(this.w, t.w, e.w), this;
  }
  /**
   * If this vector's x, y, z or w values are greater than the max value, they are
   * replaced by the max value.
   * If this vector's x, y, z or w values are less than the min value, they are
   * replaced by the min value.
   *
   * @param {number} minVal - The minimum value the components will be clamped to.
   * @param {number} maxVal - The maximum value the components will be clamped to.
   * @return {Vector4} A reference to this vector.
   */
  clampScalar(t, e) {
    return this.x = Gt(this.x, t, e), this.y = Gt(this.y, t, e), this.z = Gt(this.z, t, e), this.w = Gt(this.w, t, e), this;
  }
  /**
   * If this vector's length is greater than the max value, it is replaced by
   * the max value.
   * If this vector's length is less than the min value, it is replaced by the
   * min value.
   *
   * @param {number} min - The minimum value the vector length will be clamped to.
   * @param {number} max - The maximum value the vector length will be clamped to.
   * @return {Vector4} A reference to this vector.
   */
  clampLength(t, e) {
    const n = this.length();
    return this.divideScalar(n || 1).multiplyScalar(Gt(n, t, e));
  }
  /**
   * The components of this vector are rounded down to the nearest integer value.
   *
   * @return {Vector4} A reference to this vector.
   */
  floor() {
    return this.x = Math.floor(this.x), this.y = Math.floor(this.y), this.z = Math.floor(this.z), this.w = Math.floor(this.w), this;
  }
  /**
   * The components of this vector are rounded up to the nearest integer value.
   *
   * @return {Vector4} A reference to this vector.
   */
  ceil() {
    return this.x = Math.ceil(this.x), this.y = Math.ceil(this.y), this.z = Math.ceil(this.z), this.w = Math.ceil(this.w), this;
  }
  /**
   * The components of this vector are rounded to the nearest integer value
   *
   * @return {Vector4} A reference to this vector.
   */
  round() {
    return this.x = Math.round(this.x), this.y = Math.round(this.y), this.z = Math.round(this.z), this.w = Math.round(this.w), this;
  }
  /**
   * The components of this vector are rounded towards zero (up if negative,
   * down if positive) to an integer value.
   *
   * @return {Vector4} A reference to this vector.
   */
  roundToZero() {
    return this.x = Math.trunc(this.x), this.y = Math.trunc(this.y), this.z = Math.trunc(this.z), this.w = Math.trunc(this.w), this;
  }
  /**
   * Inverts this vector - i.e. sets x = -x, y = -y, z = -z, w = -w.
   *
   * @return {Vector4} A reference to this vector.
   */
  negate() {
    return this.x = -this.x, this.y = -this.y, this.z = -this.z, this.w = -this.w, this;
  }
  /**
   * Calculates the dot product of the given vector with this instance.
   *
   * @param {Vector4} v - The vector to compute the dot product with.
   * @return {number} The result of the dot product.
   */
  dot(t) {
    return this.x * t.x + this.y * t.y + this.z * t.z + this.w * t.w;
  }
  /**
   * Computes the square of the Euclidean length (straight-line length) from
   * (0, 0, 0, 0) to (x, y, z, w). If you are comparing the lengths of vectors, you should
   * compare the length squared instead as it is slightly more efficient to calculate.
   *
   * @return {number} The square length of this vector.
   */
  lengthSq() {
    return this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w;
  }
  /**
   * Computes the  Euclidean length (straight-line length) from (0, 0, 0, 0) to (x, y, z, w).
   *
   * @return {number} The length of this vector.
   */
  length() {
    return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w);
  }
  /**
   * Computes the Manhattan length of this vector.
   *
   * @return {number} The length of this vector.
   */
  manhattanLength() {
    return Math.abs(this.x) + Math.abs(this.y) + Math.abs(this.z) + Math.abs(this.w);
  }
  /**
   * Converts this vector to a unit vector - that is, sets it equal to a vector
   * with the same direction as this one, but with a vector length of `1`.
   *
   * @return {Vector4} A reference to this vector.
   */
  normalize() {
    return this.divideScalar(this.length() || 1);
  }
  /**
   * Sets this vector to a vector with the same direction as this one, but
   * with the specified length.
   *
   * @param {number} length - The new length of this vector.
   * @return {Vector4} A reference to this vector.
   */
  setLength(t) {
    return this.normalize().multiplyScalar(t);
  }
  /**
   * Linearly interpolates between the given vector and this instance, where
   * alpha is the percent distance along the line - alpha = 0 will be this
   * vector, and alpha = 1 will be the given one.
   *
   * @param {Vector4} v - The vector to interpolate towards.
   * @param {number} alpha - The interpolation factor, typically in the closed interval `[0, 1]`.
   * @return {Vector4} A reference to this vector.
   */
  lerp(t, e) {
    return this.x += (t.x - this.x) * e, this.y += (t.y - this.y) * e, this.z += (t.z - this.z) * e, this.w += (t.w - this.w) * e, this;
  }
  /**
   * Linearly interpolates between the given vectors, where alpha is the percent
   * distance along the line - alpha = 0 will be first vector, and alpha = 1 will
   * be the second one. The result is stored in this instance.
   *
   * @param {Vector4} v1 - The first vector.
   * @param {Vector4} v2 - The second vector.
   * @param {number} alpha - The interpolation factor, typically in the closed interval `[0, 1]`.
   * @return {Vector4} A reference to this vector.
   */
  lerpVectors(t, e, n) {
    return this.x = t.x + (e.x - t.x) * n, this.y = t.y + (e.y - t.y) * n, this.z = t.z + (e.z - t.z) * n, this.w = t.w + (e.w - t.w) * n, this;
  }
  /**
   * Returns `true` if this vector is equal with the given one.
   *
   * @param {Vector4} v - The vector to test for equality.
   * @return {boolean} Whether this vector is equal with the given one.
   */
  equals(t) {
    return t.x === this.x && t.y === this.y && t.z === this.z && t.w === this.w;
  }
  /**
   * Sets this vector's x value to be `array[ offset ]`, y value to be `array[ offset + 1 ]`,
   * z value to be `array[ offset + 2 ]`, w value to be `array[ offset + 3 ]`.
   *
   * @param {Array<number>} array - An array holding the vector component values.
   * @param {number} [offset=0] - The offset into the array.
   * @return {Vector4} A reference to this vector.
   */
  fromArray(t, e = 0) {
    return this.x = t[e], this.y = t[e + 1], this.z = t[e + 2], this.w = t[e + 3], this;
  }
  /**
   * Writes the components of this vector to the given array. If no array is provided,
   * the method returns a new instance.
   *
   * @param {Array<number>} [array=[]] - The target array holding the vector components.
   * @param {number} [offset=0] - Index of the first element in the array.
   * @return {Array<number>} The vector components.
   */
  toArray(t = [], e = 0) {
    return t[e] = this.x, t[e + 1] = this.y, t[e + 2] = this.z, t[e + 3] = this.w, t;
  }
  /**
   * Sets the components of this vector from the given buffer attribute.
   *
   * @param {BufferAttribute} attribute - The buffer attribute holding vector data.
   * @param {number} index - The index into the attribute.
   * @return {Vector4} A reference to this vector.
   */
  fromBufferAttribute(t, e) {
    return this.x = t.getX(e), this.y = t.getY(e), this.z = t.getZ(e), this.w = t.getW(e), this;
  }
  /**
   * Sets each component of this vector to a pseudo-random value between `0` and
   * `1`, excluding `1`.
   *
   * @return {Vector4} A reference to this vector.
   */
  random() {
    return this.x = Math.random(), this.y = Math.random(), this.z = Math.random(), this.w = Math.random(), this;
  }
  *[Symbol.iterator]() {
    yield this.x, yield this.y, yield this.z, yield this.w;
  }
}
class ch extends Wn {
  /**
   * Render target options.
   *
   * @typedef {Object} RenderTarget~Options
   * @property {boolean} [generateMipmaps=false] - Whether to generate mipmaps or not.
   * @property {number} [magFilter=LinearFilter] - The mag filter.
   * @property {number} [minFilter=LinearFilter] - The min filter.
   * @property {number} [format=RGBAFormat] - The texture format.
   * @property {number} [type=UnsignedByteType] - The texture type.
   * @property {?string} [internalFormat=null] - The texture's internal format.
   * @property {number} [wrapS=ClampToEdgeWrapping] - The texture's uv wrapping mode.
   * @property {number} [wrapT=ClampToEdgeWrapping] - The texture's uv wrapping mode.
   * @property {number} [anisotropy=1] - The texture's anisotropy value.
   * @property {string} [colorSpace=NoColorSpace] - The texture's color space.
   * @property {boolean} [depthBuffer=true] - Whether to allocate a depth buffer or not.
   * @property {boolean} [stencilBuffer=false] - Whether to allocate a stencil buffer or not.
   * @property {boolean} [resolveDepthBuffer=true] - Whether to resolve the depth buffer or not.
   * @property {boolean} [resolveStencilBuffer=true] - Whether  to resolve the stencil buffer or not.
   * @property {?Texture} [depthTexture=null] - Reference to a depth texture.
   * @property {number} [samples=0] - The MSAA samples count.
   * @property {number} [count=1] - Defines the number of color attachments . Must be at least `1`.
   * @property {number} [depth=1] - The texture depth.
   * @property {boolean} [multiview=false] - Whether this target is used for multiview rendering.
   */
  /**
   * Constructs a new render target.
   *
   * @param {number} [width=1] - The width of the render target.
   * @param {number} [height=1] - The height of the render target.
   * @param {RenderTarget~Options} [options] - The configuration object.
   */
  constructor(t = 1, e = 1, n = {}) {
    super(), n = Object.assign({
      generateMipmaps: !1,
      internalFormat: null,
      minFilter: He,
      depthBuffer: !0,
      stencilBuffer: !1,
      resolveDepthBuffer: !0,
      resolveStencilBuffer: !0,
      depthTexture: null,
      samples: 0,
      count: 1,
      depth: 1,
      multiview: !1
    }, n), this.isRenderTarget = !0, this.width = t, this.height = e, this.depth = n.depth, this.scissor = new ae(0, 0, t, e), this.scissorTest = !1, this.viewport = new ae(0, 0, t, e);
    const r = { width: t, height: e, depth: n.depth }, s = new Me(r);
    this.textures = [];
    const o = n.count;
    for (let a = 0; a < o; a++)
      this.textures[a] = s.clone(), this.textures[a].isRenderTargetTexture = !0, this.textures[a].renderTarget = this;
    this._setTextureOptions(n), this.depthBuffer = n.depthBuffer, this.stencilBuffer = n.stencilBuffer, this.resolveDepthBuffer = n.resolveDepthBuffer, this.resolveStencilBuffer = n.resolveStencilBuffer, this._depthTexture = null, this.depthTexture = n.depthTexture, this.samples = n.samples, this.multiview = n.multiview;
  }
  _setTextureOptions(t = {}) {
    const e = {
      minFilter: He,
      generateMipmaps: !1,
      flipY: !1,
      internalFormat: null
    };
    t.mapping !== void 0 && (e.mapping = t.mapping), t.wrapS !== void 0 && (e.wrapS = t.wrapS), t.wrapT !== void 0 && (e.wrapT = t.wrapT), t.wrapR !== void 0 && (e.wrapR = t.wrapR), t.magFilter !== void 0 && (e.magFilter = t.magFilter), t.minFilter !== void 0 && (e.minFilter = t.minFilter), t.format !== void 0 && (e.format = t.format), t.type !== void 0 && (e.type = t.type), t.anisotropy !== void 0 && (e.anisotropy = t.anisotropy), t.colorSpace !== void 0 && (e.colorSpace = t.colorSpace), t.flipY !== void 0 && (e.flipY = t.flipY), t.generateMipmaps !== void 0 && (e.generateMipmaps = t.generateMipmaps), t.internalFormat !== void 0 && (e.internalFormat = t.internalFormat);
    for (let n = 0; n < this.textures.length; n++)
      this.textures[n].setValues(e);
  }
  /**
   * The texture representing the default color attachment.
   *
   * @type {Texture}
   */
  get texture() {
    return this.textures[0];
  }
  set texture(t) {
    this.textures[0] = t;
  }
  set depthTexture(t) {
    this._depthTexture !== null && (this._depthTexture.renderTarget = null), t !== null && (t.renderTarget = this), this._depthTexture = t;
  }
  /**
   * Instead of saving the depth in a renderbuffer, a texture
   * can be used instead which is useful for further processing
   * e.g. in context of post-processing.
   *
   * @type {?DepthTexture}
   * @default null
   */
  get depthTexture() {
    return this._depthTexture;
  }
  /**
   * Sets the size of this render target.
   *
   * @param {number} width - The width.
   * @param {number} height - The height.
   * @param {number} [depth=1] - The depth.
   */
  setSize(t, e, n = 1) {
    if (this.width !== t || this.height !== e || this.depth !== n) {
      this.width = t, this.height = e, this.depth = n;
      for (let r = 0, s = this.textures.length; r < s; r++)
        this.textures[r].image.width = t, this.textures[r].image.height = e, this.textures[r].image.depth = n, this.textures[r].isArrayTexture = this.textures[r].image.depth > 1;
      this.dispose();
    }
    this.viewport.set(0, 0, t, e), this.scissor.set(0, 0, t, e);
  }
  /**
   * Returns a new render target with copied values from this instance.
   *
   * @return {RenderTarget} A clone of this instance.
   */
  clone() {
    return new this.constructor().copy(this);
  }
  /**
   * Copies the settings of the given render target. This is a structural copy so
   * no resources are shared between render targets after the copy. That includes
   * all MRT textures and the depth texture.
   *
   * @param {RenderTarget} source - The render target to copy.
   * @return {RenderTarget} A reference to this instance.
   */
  copy(t) {
    this.width = t.width, this.height = t.height, this.depth = t.depth, this.scissor.copy(t.scissor), this.scissorTest = t.scissorTest, this.viewport.copy(t.viewport), this.textures.length = 0;
    for (let e = 0, n = t.textures.length; e < n; e++) {
      this.textures[e] = t.textures[e].clone(), this.textures[e].isRenderTargetTexture = !0, this.textures[e].renderTarget = this;
      const r = Object.assign({}, t.textures[e].image);
      this.textures[e].source = new Uo(r);
    }
    return this.depthBuffer = t.depthBuffer, this.stencilBuffer = t.stencilBuffer, this.resolveDepthBuffer = t.resolveDepthBuffer, this.resolveStencilBuffer = t.resolveStencilBuffer, t.depthTexture !== null && (this.depthTexture = t.depthTexture.clone()), this.samples = t.samples, this;
  }
  /**
   * Frees the GPU-related resources allocated by this instance. Call this
   * method whenever this instance is no longer used in your app.
   *
   * @fires RenderTarget#dispose
   */
  dispose() {
    this.dispatchEvent({ type: "dispose" });
  }
}
class mn extends ch {
  /**
   * Constructs a new 3D render target.
   *
   * @param {number} [width=1] - The width of the render target.
   * @param {number} [height=1] - The height of the render target.
   * @param {RenderTarget~Options} [options] - The configuration object.
   */
  constructor(t = 1, e = 1, n = {}) {
    super(t, e, n), this.isWebGLRenderTarget = !0;
  }
}
class No extends Me {
  /**
   * Constructs a new data array texture.
   *
   * @param {?TypedArray} [data=null] - The buffer data.
   * @param {number} [width=1] - The width of the texture.
   * @param {number} [height=1] - The height of the texture.
   * @param {number} [depth=1] - The depth of the texture.
   */
  constructor(t = null, e = 1, n = 1, r = 1) {
    super(null), this.isDataArrayTexture = !0, this.image = { data: t, width: e, height: n, depth: r }, this.magFilter = Oe, this.minFilter = Oe, this.wrapR = zn, this.generateMipmaps = !1, this.flipY = !1, this.unpackAlignment = 1, this.layerUpdates = /* @__PURE__ */ new Set();
  }
  /**
   * Describes that a specific layer of the texture needs to be updated.
   * Normally when {@link Texture#needsUpdate} is set to `true`, the
   * entire data texture array is sent to the GPU. Marking specific
   * layers will only transmit subsets of all mipmaps associated with a
   * specific depth in the array which is often much more performant.
   *
   * @param {number} layerIndex - The layer index that should be updated.
   */
  addLayerUpdate(t) {
    this.layerUpdates.add(t);
  }
  /**
   * Resets the layer updates registry.
   */
  clearLayerUpdates() {
    this.layerUpdates.clear();
  }
}
class lh extends Me {
  /**
   * Constructs a new data array texture.
   *
   * @param {?TypedArray} [data=null] - The buffer data.
   * @param {number} [width=1] - The width of the texture.
   * @param {number} [height=1] - The height of the texture.
   * @param {number} [depth=1] - The depth of the texture.
   */
  constructor(t = null, e = 1, n = 1, r = 1) {
    super(null), this.isData3DTexture = !0, this.image = { data: t, width: e, height: n, depth: r }, this.magFilter = Oe, this.minFilter = Oe, this.wrapR = zn, this.generateMipmaps = !1, this.flipY = !1, this.unpackAlignment = 1;
  }
}
class Xn {
  /**
   * Constructs a new bounding box.
   *
   * @param {Vector3} [min=(Infinity,Infinity,Infinity)] - A vector representing the lower boundary of the box.
   * @param {Vector3} [max=(-Infinity,-Infinity,-Infinity)] - A vector representing the upper boundary of the box.
   */
  constructor(t = new U(1 / 0, 1 / 0, 1 / 0), e = new U(-1 / 0, -1 / 0, -1 / 0)) {
    this.isBox3 = !0, this.min = t, this.max = e;
  }
  /**
   * Sets the lower and upper boundaries of this box.
   * Please note that this method only copies the values from the given objects.
   *
   * @param {Vector3} min - The lower boundary of the box.
   * @param {Vector3} max - The upper boundary of the box.
   * @return {Box3} A reference to this bounding box.
   */
  set(t, e) {
    return this.min.copy(t), this.max.copy(e), this;
  }
  /**
   * Sets the upper and lower bounds of this box so it encloses the position data
   * in the given array.
   *
   * @param {Array<number>} array - An array holding 3D position data.
   * @return {Box3} A reference to this bounding box.
   */
  setFromArray(t) {
    this.makeEmpty();
    for (let e = 0, n = t.length; e < n; e += 3)
      this.expandByPoint(We.fromArray(t, e));
    return this;
  }
  /**
   * Sets the upper and lower bounds of this box so it encloses the position data
   * in the given buffer attribute.
   *
   * @param {BufferAttribute} attribute - A buffer attribute holding 3D position data.
   * @return {Box3} A reference to this bounding box.
   */
  setFromBufferAttribute(t) {
    this.makeEmpty();
    for (let e = 0, n = t.count; e < n; e++)
      this.expandByPoint(We.fromBufferAttribute(t, e));
    return this;
  }
  /**
   * Sets the upper and lower bounds of this box so it encloses the position data
   * in the given array.
   *
   * @param {Array<Vector3>} points - An array holding 3D position data as instances of {@link Vector3}.
   * @return {Box3} A reference to this bounding box.
   */
  setFromPoints(t) {
    this.makeEmpty();
    for (let e = 0, n = t.length; e < n; e++)
      this.expandByPoint(t[e]);
    return this;
  }
  /**
   * Centers this box on the given center vector and sets this box's width, height and
   * depth to the given size values.
   *
   * @param {Vector3} center - The center of the box.
   * @param {Vector3} size - The x, y and z dimensions of the box.
   * @return {Box3} A reference to this bounding box.
   */
  setFromCenterAndSize(t, e) {
    const n = We.copy(e).multiplyScalar(0.5);
    return this.min.copy(t).sub(n), this.max.copy(t).add(n), this;
  }
  /**
   * Computes the world-axis-aligned bounding box for the given 3D object
   * (including its children), accounting for the object's, and children's,
   * world transforms. The function may result in a larger box than strictly necessary.
   *
   * @param {Object3D} object - The 3D object to compute the bounding box for.
   * @param {boolean} [precise=false] - If set to `true`, the method computes the smallest
   * world-axis-aligned bounding box at the expense of more computation.
   * @return {Box3} A reference to this bounding box.
   */
  setFromObject(t, e = !1) {
    return this.makeEmpty(), this.expandByObject(t, e);
  }
  /**
   * Returns a new box with copied values from this instance.
   *
   * @return {Box3} A clone of this instance.
   */
  clone() {
    return new this.constructor().copy(this);
  }
  /**
   * Copies the values of the given box to this instance.
   *
   * @param {Box3} box - The box to copy.
   * @return {Box3} A reference to this bounding box.
   */
  copy(t) {
    return this.min.copy(t.min), this.max.copy(t.max), this;
  }
  /**
   * Makes this box empty which means in encloses a zero space in 3D.
   *
   * @return {Box3} A reference to this bounding box.
   */
  makeEmpty() {
    return this.min.x = this.min.y = this.min.z = 1 / 0, this.max.x = this.max.y = this.max.z = -1 / 0, this;
  }
  /**
   * Returns true if this box includes zero points within its bounds.
   * Note that a box with equal lower and upper bounds still includes one
   * point, the one both bounds share.
   *
   * @return {boolean} Whether this box is empty or not.
   */
  isEmpty() {
    return this.max.x < this.min.x || this.max.y < this.min.y || this.max.z < this.min.z;
  }
  /**
   * Returns the center point of this box.
   *
   * @param {Vector3} target - The target vector that is used to store the method's result.
   * @return {Vector3} The center point.
   */
  getCenter(t) {
    return this.isEmpty() ? t.set(0, 0, 0) : t.addVectors(this.min, this.max).multiplyScalar(0.5);
  }
  /**
   * Returns the dimensions of this box.
   *
   * @param {Vector3} target - The target vector that is used to store the method's result.
   * @return {Vector3} The size.
   */
  getSize(t) {
    return this.isEmpty() ? t.set(0, 0, 0) : t.subVectors(this.max, this.min);
  }
  /**
   * Expands the boundaries of this box to include the given point.
   *
   * @param {Vector3} point - The point that should be included by the bounding box.
   * @return {Box3} A reference to this bounding box.
   */
  expandByPoint(t) {
    return this.min.min(t), this.max.max(t), this;
  }
  /**
   * Expands this box equilaterally by the given vector. The width of this
   * box will be expanded by the x component of the vector in both
   * directions. The height of this box will be expanded by the y component of
   * the vector in both directions. The depth of this box will be
   * expanded by the z component of the vector in both directions.
   *
   * @param {Vector3} vector - The vector that should expand the bounding box.
   * @return {Box3} A reference to this bounding box.
   */
  expandByVector(t) {
    return this.min.sub(t), this.max.add(t), this;
  }
  /**
   * Expands each dimension of the box by the given scalar. If negative, the
   * dimensions of the box will be contracted.
   *
   * @param {number} scalar - The scalar value that should expand the bounding box.
   * @return {Box3} A reference to this bounding box.
   */
  expandByScalar(t) {
    return this.min.addScalar(-t), this.max.addScalar(t), this;
  }
  /**
   * Expands the boundaries of this box to include the given 3D object and
   * its children, accounting for the object's, and children's, world
   * transforms. The function may result in a larger box than strictly
   * necessary (unless the precise parameter is set to true).
   *
   * @param {Object3D} object - The 3D object that should expand the bounding box.
   * @param {boolean} precise - If set to `true`, the method expands the bounding box
   * as little as necessary at the expense of more computation.
   * @return {Box3} A reference to this bounding box.
   */
  expandByObject(t, e = !1) {
    t.updateWorldMatrix(!1, !1);
    const n = t.geometry;
    if (n !== void 0) {
      const s = n.getAttribute("position");
      if (e === !0 && s !== void 0 && t.isInstancedMesh !== !0)
        for (let o = 0, a = s.count; o < a; o++)
          t.isMesh === !0 ? t.getVertexPosition(o, We) : We.fromBufferAttribute(s, o), We.applyMatrix4(t.matrixWorld), this.expandByPoint(We);
      else
        t.boundingBox !== void 0 ? (t.boundingBox === null && t.computeBoundingBox(), tr.copy(t.boundingBox)) : (n.boundingBox === null && n.computeBoundingBox(), tr.copy(n.boundingBox)), tr.applyMatrix4(t.matrixWorld), this.union(tr);
    }
    const r = t.children;
    for (let s = 0, o = r.length; s < o; s++)
      this.expandByObject(r[s], e);
    return this;
  }
  /**
   * Returns `true` if the given point lies within or on the boundaries of this box.
   *
   * @param {Vector3} point - The point to test.
   * @return {boolean} Whether the bounding box contains the given point or not.
   */
  containsPoint(t) {
    return t.x >= this.min.x && t.x <= this.max.x && t.y >= this.min.y && t.y <= this.max.y && t.z >= this.min.z && t.z <= this.max.z;
  }
  /**
   * Returns `true` if this bounding box includes the entirety of the given bounding box.
   * If this box and the given one are identical, this function also returns `true`.
   *
   * @param {Box3} box - The bounding box to test.
   * @return {boolean} Whether the bounding box contains the given bounding box or not.
   */
  containsBox(t) {
    return this.min.x <= t.min.x && t.max.x <= this.max.x && this.min.y <= t.min.y && t.max.y <= this.max.y && this.min.z <= t.min.z && t.max.z <= this.max.z;
  }
  /**
   * Returns a point as a proportion of this box's width, height and depth.
   *
   * @param {Vector3} point - A point in 3D space.
   * @param {Vector3} target - The target vector that is used to store the method's result.
   * @return {Vector3} A point as a proportion of this box's width, height and depth.
   */
  getParameter(t, e) {
    return e.set(
      (t.x - this.min.x) / (this.max.x - this.min.x),
      (t.y - this.min.y) / (this.max.y - this.min.y),
      (t.z - this.min.z) / (this.max.z - this.min.z)
    );
  }
  /**
   * Returns `true` if the given bounding box intersects with this bounding box.
   *
   * @param {Box3} box - The bounding box to test.
   * @return {boolean} Whether the given bounding box intersects with this bounding box.
   */
  intersectsBox(t) {
    return t.max.x >= this.min.x && t.min.x <= this.max.x && t.max.y >= this.min.y && t.min.y <= this.max.y && t.max.z >= this.min.z && t.min.z <= this.max.z;
  }
  /**
   * Returns `true` if the given bounding sphere intersects with this bounding box.
   *
   * @param {Sphere} sphere - The bounding sphere to test.
   * @return {boolean} Whether the given bounding sphere intersects with this bounding box.
   */
  intersectsSphere(t) {
    return this.clampPoint(t.center, We), We.distanceToSquared(t.center) <= t.radius * t.radius;
  }
  /**
   * Returns `true` if the given plane intersects with this bounding box.
   *
   * @param {Plane} plane - The plane to test.
   * @return {boolean} Whether the given plane intersects with this bounding box.
   */
  intersectsPlane(t) {
    let e, n;
    return t.normal.x > 0 ? (e = t.normal.x * this.min.x, n = t.normal.x * this.max.x) : (e = t.normal.x * this.max.x, n = t.normal.x * this.min.x), t.normal.y > 0 ? (e += t.normal.y * this.min.y, n += t.normal.y * this.max.y) : (e += t.normal.y * this.max.y, n += t.normal.y * this.min.y), t.normal.z > 0 ? (e += t.normal.z * this.min.z, n += t.normal.z * this.max.z) : (e += t.normal.z * this.max.z, n += t.normal.z * this.min.z), e <= -t.constant && n >= -t.constant;
  }
  /**
   * Returns `true` if the given triangle intersects with this bounding box.
   *
   * @param {Triangle} triangle - The triangle to test.
   * @return {boolean} Whether the given triangle intersects with this bounding box.
   */
  intersectsTriangle(t) {
    if (this.isEmpty())
      return !1;
    this.getCenter(wi), er.subVectors(this.max, wi), jn.subVectors(t.a, wi), Jn.subVectors(t.b, wi), $n.subVectors(t.c, wi), gn.subVectors(Jn, jn), _n.subVectors($n, Jn), Pn.subVectors(jn, $n);
    let e = [
      0,
      -gn.z,
      gn.y,
      0,
      -_n.z,
      _n.y,
      0,
      -Pn.z,
      Pn.y,
      gn.z,
      0,
      -gn.x,
      _n.z,
      0,
      -_n.x,
      Pn.z,
      0,
      -Pn.x,
      -gn.y,
      gn.x,
      0,
      -_n.y,
      _n.x,
      0,
      -Pn.y,
      Pn.x,
      0
    ];
    return !$r(e, jn, Jn, $n, er) || (e = [1, 0, 0, 0, 1, 0, 0, 0, 1], !$r(e, jn, Jn, $n, er)) ? !1 : (nr.crossVectors(gn, _n), e = [nr.x, nr.y, nr.z], $r(e, jn, Jn, $n, er));
  }
  /**
   * Clamps the given point within the bounds of this box.
   *
   * @param {Vector3} point - The point to clamp.
   * @param {Vector3} target - The target vector that is used to store the method's result.
   * @return {Vector3} The clamped point.
   */
  clampPoint(t, e) {
    return e.copy(t).clamp(this.min, this.max);
  }
  /**
   * Returns the euclidean distance from any edge of this box to the specified point. If
   * the given point lies inside of this box, the distance will be `0`.
   *
   * @param {Vector3} point - The point to compute the distance to.
   * @return {number} The euclidean distance.
   */
  distanceToPoint(t) {
    return this.clampPoint(t, We).distanceTo(t);
  }
  /**
   * Returns a bounding sphere that encloses this bounding box.
   *
   * @param {Sphere} target - The target sphere that is used to store the method's result.
   * @return {Sphere} The bounding sphere that encloses this bounding box.
   */
  getBoundingSphere(t) {
    return this.isEmpty() ? t.makeEmpty() : (this.getCenter(t.center), t.radius = this.getSize(We).length() * 0.5), t;
  }
  /**
   * Computes the intersection of this bounding box and the given one, setting the upper
   * bound of this box to the lesser of the two boxes' upper bounds and the
   * lower bound of this box to the greater of the two boxes' lower bounds. If
   * there's no overlap, makes this box empty.
   *
   * @param {Box3} box - The bounding box to intersect with.
   * @return {Box3} A reference to this bounding box.
   */
  intersect(t) {
    return this.min.max(t.min), this.max.min(t.max), this.isEmpty() && this.makeEmpty(), this;
  }
  /**
   * Computes the union of this box and another and the given one, setting the upper
   * bound of this box to the greater of the two boxes' upper bounds and the
   * lower bound of this box to the lesser of the two boxes' lower bounds.
   *
   * @param {Box3} box - The bounding box that will be unioned with this instance.
   * @return {Box3} A reference to this bounding box.
   */
  union(t) {
    return this.min.min(t.min), this.max.max(t.max), this;
  }
  /**
   * Transforms this bounding box by the given 4x4 transformation matrix.
   *
   * @param {Matrix4} matrix - The transformation matrix.
   * @return {Box3} A reference to this bounding box.
   */
  applyMatrix4(t) {
    return this.isEmpty() ? this : (on[0].set(this.min.x, this.min.y, this.min.z).applyMatrix4(t), on[1].set(this.min.x, this.min.y, this.max.z).applyMatrix4(t), on[2].set(this.min.x, this.max.y, this.min.z).applyMatrix4(t), on[3].set(this.min.x, this.max.y, this.max.z).applyMatrix4(t), on[4].set(this.max.x, this.min.y, this.min.z).applyMatrix4(t), on[5].set(this.max.x, this.min.y, this.max.z).applyMatrix4(t), on[6].set(this.max.x, this.max.y, this.min.z).applyMatrix4(t), on[7].set(this.max.x, this.max.y, this.max.z).applyMatrix4(t), this.setFromPoints(on), this);
  }
  /**
   * Adds the given offset to both the upper and lower bounds of this bounding box,
   * effectively moving it in 3D space.
   *
   * @param {Vector3} offset - The offset that should be used to translate the bounding box.
   * @return {Box3} A reference to this bounding box.
   */
  translate(t) {
    return this.min.add(t), this.max.add(t), this;
  }
  /**
   * Returns `true` if this bounding box is equal with the given one.
   *
   * @param {Box3} box - The box to test for equality.
   * @return {boolean} Whether this bounding box is equal with the given one.
   */
  equals(t) {
    return t.min.equals(this.min) && t.max.equals(this.max);
  }
  /**
   * Returns a serialized structure of the bounding box.
   *
   * @return {Object} Serialized structure with fields representing the object state.
   */
  toJSON() {
    return {
      min: this.min.toArray(),
      max: this.max.toArray()
    };
  }
  /**
   * Returns a serialized structure of the bounding box.
   *
   * @param {Object} json - The serialized json to set the box from.
   * @return {Box3} A reference to this bounding box.
   */
  fromJSON(t) {
    return this.min.fromArray(t.min), this.max.fromArray(t.max), this;
  }
}
const on = [
  /* @__PURE__ */ new U(),
  /* @__PURE__ */ new U(),
  /* @__PURE__ */ new U(),
  /* @__PURE__ */ new U(),
  /* @__PURE__ */ new U(),
  /* @__PURE__ */ new U(),
  /* @__PURE__ */ new U(),
  /* @__PURE__ */ new U()
], We = /* @__PURE__ */ new U(), tr = /* @__PURE__ */ new Xn(), jn = /* @__PURE__ */ new U(), Jn = /* @__PURE__ */ new U(), $n = /* @__PURE__ */ new U(), gn = /* @__PURE__ */ new U(), _n = /* @__PURE__ */ new U(), Pn = /* @__PURE__ */ new U(), wi = /* @__PURE__ */ new U(), er = /* @__PURE__ */ new U(), nr = /* @__PURE__ */ new U(), Dn = /* @__PURE__ */ new U();
function $r(i, t, e, n, r) {
  for (let s = 0, o = i.length - 3; s <= o; s += 3) {
    Dn.fromArray(i, s);
    const a = r.x * Math.abs(Dn.x) + r.y * Math.abs(Dn.y) + r.z * Math.abs(Dn.z), c = t.dot(Dn), l = e.dot(Dn), h = n.dot(Dn);
    if (Math.max(-Math.max(c, l, h), Math.min(c, l, h)) > a)
      return !1;
  }
  return !0;
}
const hh = /* @__PURE__ */ new Xn(), Ai = /* @__PURE__ */ new U(), Qr = /* @__PURE__ */ new U();
class Zi {
  /**
   * Constructs a new sphere.
   *
   * @param {Vector3} [center=(0,0,0)] - The center of the sphere
   * @param {number} [radius=-1] - The radius of the sphere.
   */
  constructor(t = new U(), e = -1) {
    this.isSphere = !0, this.center = t, this.radius = e;
  }
  /**
   * Sets the sphere's components by copying the given values.
   *
   * @param {Vector3} center - The center.
   * @param {number} radius - The radius.
   * @return {Sphere} A reference to this sphere.
   */
  set(t, e) {
    return this.center.copy(t), this.radius = e, this;
  }
  /**
   * Computes the minimum bounding sphere for list of points.
   * If the optional center point is given, it is used as the sphere's
   * center. Otherwise, the center of the axis-aligned bounding box
   * encompassing the points is calculated.
   *
   * @param {Array<Vector3>} points - A list of points in 3D space.
   * @param {Vector3} [optionalCenter] - The center of the sphere.
   * @return {Sphere} A reference to this sphere.
   */
  setFromPoints(t, e) {
    const n = this.center;
    e !== void 0 ? n.copy(e) : hh.setFromPoints(t).getCenter(n);
    let r = 0;
    for (let s = 0, o = t.length; s < o; s++)
      r = Math.max(r, n.distanceToSquared(t[s]));
    return this.radius = Math.sqrt(r), this;
  }
  /**
   * Copies the values of the given sphere to this instance.
   *
   * @param {Sphere} sphere - The sphere to copy.
   * @return {Sphere} A reference to this sphere.
   */
  copy(t) {
    return this.center.copy(t.center), this.radius = t.radius, this;
  }
  /**
   * Returns `true` if the sphere is empty (the radius set to a negative number).
   *
   * Spheres with a radius of `0` contain only their center point and are not
   * considered to be empty.
   *
   * @return {boolean} Whether this sphere is empty or not.
   */
  isEmpty() {
    return this.radius < 0;
  }
  /**
   * Makes this sphere empty which means in encloses a zero space in 3D.
   *
   * @return {Sphere} A reference to this sphere.
   */
  makeEmpty() {
    return this.center.set(0, 0, 0), this.radius = -1, this;
  }
  /**
   * Returns `true` if this sphere contains the given point inclusive of
   * the surface of the sphere.
   *
   * @param {Vector3} point - The point to check.
   * @return {boolean} Whether this sphere contains the given point or not.
   */
  containsPoint(t) {
    return t.distanceToSquared(this.center) <= this.radius * this.radius;
  }
  /**
   * Returns the closest distance from the boundary of the sphere to the
   * given point. If the sphere contains the point, the distance will
   * be negative.
   *
   * @param {Vector3} point - The point to compute the distance to.
   * @return {number} The distance to the point.
   */
  distanceToPoint(t) {
    return t.distanceTo(this.center) - this.radius;
  }
  /**
   * Returns `true` if this sphere intersects with the given one.
   *
   * @param {Sphere} sphere - The sphere to test.
   * @return {boolean} Whether this sphere intersects with the given one or not.
   */
  intersectsSphere(t) {
    const e = this.radius + t.radius;
    return t.center.distanceToSquared(this.center) <= e * e;
  }
  /**
   * Returns `true` if this sphere intersects with the given box.
   *
   * @param {Box3} box - The box to test.
   * @return {boolean} Whether this sphere intersects with the given box or not.
   */
  intersectsBox(t) {
    return t.intersectsSphere(this);
  }
  /**
   * Returns `true` if this sphere intersects with the given plane.
   *
   * @param {Plane} plane - The plane to test.
   * @return {boolean} Whether this sphere intersects with the given plane or not.
   */
  intersectsPlane(t) {
    return Math.abs(t.distanceToPoint(this.center)) <= this.radius;
  }
  /**
   * Clamps a point within the sphere. If the point is outside the sphere, it
   * will clamp it to the closest point on the edge of the sphere. Points
   * already inside the sphere will not be affected.
   *
   * @param {Vector3} point - The plane to clamp.
   * @param {Vector3} target - The target vector that is used to store the method's result.
   * @return {Vector3} The clamped point.
   */
  clampPoint(t, e) {
    const n = this.center.distanceToSquared(t);
    return e.copy(t), n > this.radius * this.radius && (e.sub(this.center).normalize(), e.multiplyScalar(this.radius).add(this.center)), e;
  }
  /**
   * Returns a bounding box that encloses this sphere.
   *
   * @param {Box3} target - The target box that is used to store the method's result.
   * @return {Box3} The bounding box that encloses this sphere.
   */
  getBoundingBox(t) {
    return this.isEmpty() ? (t.makeEmpty(), t) : (t.set(this.center, this.center), t.expandByScalar(this.radius), t);
  }
  /**
   * Transforms this sphere with the given 4x4 transformation matrix.
   *
   * @param {Matrix4} matrix - The transformation matrix.
   * @return {Sphere} A reference to this sphere.
   */
  applyMatrix4(t) {
    return this.center.applyMatrix4(t), this.radius = this.radius * t.getMaxScaleOnAxis(), this;
  }
  /**
   * Translates the sphere's center by the given offset.
   *
   * @param {Vector3} offset - The offset.
   * @return {Sphere} A reference to this sphere.
   */
  translate(t) {
    return this.center.add(t), this;
  }
  /**
   * Expands the boundaries of this sphere to include the given point.
   *
   * @param {Vector3} point - The point to include.
   * @return {Sphere} A reference to this sphere.
   */
  expandByPoint(t) {
    if (this.isEmpty())
      return this.center.copy(t), this.radius = 0, this;
    Ai.subVectors(t, this.center);
    const e = Ai.lengthSq();
    if (e > this.radius * this.radius) {
      const n = Math.sqrt(e), r = (n - this.radius) * 0.5;
      this.center.addScaledVector(Ai, r / n), this.radius += r;
    }
    return this;
  }
  /**
   * Expands this sphere to enclose both the original sphere and the given sphere.
   *
   * @param {Sphere} sphere - The sphere to include.
   * @return {Sphere} A reference to this sphere.
   */
  union(t) {
    return t.isEmpty() ? this : this.isEmpty() ? (this.copy(t), this) : (this.center.equals(t.center) === !0 ? this.radius = Math.max(this.radius, t.radius) : (Qr.subVectors(t.center, this.center).setLength(t.radius), this.expandByPoint(Ai.copy(t.center).add(Qr)), this.expandByPoint(Ai.copy(t.center).sub(Qr))), this);
  }
  /**
   * Returns `true` if this sphere is equal with the given one.
   *
   * @param {Sphere} sphere - The sphere to test for equality.
   * @return {boolean} Whether this bounding sphere is equal with the given one.
   */
  equals(t) {
    return t.center.equals(this.center) && t.radius === this.radius;
  }
  /**
   * Returns a new sphere with copied values from this instance.
   *
   * @return {Sphere} A clone of this instance.
   */
  clone() {
    return new this.constructor().copy(this);
  }
  /**
   * Returns a serialized structure of the bounding sphere.
   *
   * @return {Object} Serialized structure with fields representing the object state.
   */
  toJSON() {
    return {
      radius: this.radius,
      center: this.center.toArray()
    };
  }
  /**
   * Returns a serialized structure of the bounding sphere.
   *
   * @param {Object} json - The serialized json to set the sphere from.
   * @return {Box3} A reference to this bounding sphere.
   */
  fromJSON(t) {
    return this.radius = t.radius, this.center.fromArray(t.center), this;
  }
}
const an = /* @__PURE__ */ new U(), ts = /* @__PURE__ */ new U(), ir = /* @__PURE__ */ new U(), vn = /* @__PURE__ */ new U(), es = /* @__PURE__ */ new U(), rr = /* @__PURE__ */ new U(), ns = /* @__PURE__ */ new U();
class Fo {
  /**
   * Constructs a new ray.
   *
   * @param {Vector3} [origin=(0,0,0)] - The origin of the ray.
   * @param {Vector3} [direction=(0,0,-1)] - The (normalized) direction of the ray.
   */
  constructor(t = new U(), e = new U(0, 0, -1)) {
    this.origin = t, this.direction = e;
  }
  /**
   * Sets the ray's components by copying the given values.
   *
   * @param {Vector3} origin - The origin.
   * @param {Vector3} direction - The direction.
   * @return {Ray} A reference to this ray.
   */
  set(t, e) {
    return this.origin.copy(t), this.direction.copy(e), this;
  }
  /**
   * Copies the values of the given ray to this instance.
   *
   * @param {Ray} ray - The ray to copy.
   * @return {Ray} A reference to this ray.
   */
  copy(t) {
    return this.origin.copy(t.origin), this.direction.copy(t.direction), this;
  }
  /**
   * Returns a vector that is located at a given distance along this ray.
   *
   * @param {number} t - The distance along the ray to retrieve a position for.
   * @param {Vector3} target - The target vector that is used to store the method's result.
   * @return {Vector3} A position on the ray.
   */
  at(t, e) {
    return e.copy(this.origin).addScaledVector(this.direction, t);
  }
  /**
   * Adjusts the direction of the ray to point at the given vector in world space.
   *
   * @param {Vector3} v - The target position.
   * @return {Ray} A reference to this ray.
   */
  lookAt(t) {
    return this.direction.copy(t).sub(this.origin).normalize(), this;
  }
  /**
   * Shift the origin of this ray along its direction by the given distance.
   *
   * @param {number} t - The distance along the ray to interpolate.
   * @return {Ray} A reference to this ray.
   */
  recast(t) {
    return this.origin.copy(this.at(t, an)), this;
  }
  /**
   * Returns the point along this ray that is closest to the given point.
   *
   * @param {Vector3} point - A point in 3D space to get the closet location on the ray for.
   * @param {Vector3} target - The target vector that is used to store the method's result.
   * @return {Vector3} The closest point on this ray.
   */
  closestPointToPoint(t, e) {
    e.subVectors(t, this.origin);
    const n = e.dot(this.direction);
    return n < 0 ? e.copy(this.origin) : e.copy(this.origin).addScaledVector(this.direction, n);
  }
  /**
   * Returns the distance of the closest approach between this ray and the given point.
   *
   * @param {Vector3} point - A point in 3D space to compute the distance to.
   * @return {number} The distance.
   */
  distanceToPoint(t) {
    return Math.sqrt(this.distanceSqToPoint(t));
  }
  /**
   * Returns the squared distance of the closest approach between this ray and the given point.
   *
   * @param {Vector3} point - A point in 3D space to compute the distance to.
   * @return {number} The squared distance.
   */
  distanceSqToPoint(t) {
    const e = an.subVectors(t, this.origin).dot(this.direction);
    return e < 0 ? this.origin.distanceToSquared(t) : (an.copy(this.origin).addScaledVector(this.direction, e), an.distanceToSquared(t));
  }
  /**
   * Returns the squared distance between this ray and the given line segment.
   *
   * @param {Vector3} v0 - The start point of the line segment.
   * @param {Vector3} v1 - The end point of the line segment.
   * @param {Vector3} [optionalPointOnRay] - When provided, it receives the point on this ray that is closest to the segment.
   * @param {Vector3} [optionalPointOnSegment] - When provided, it receives the point on the line segment that is closest to this ray.
   * @return {number} The squared distance.
   */
  distanceSqToSegment(t, e, n, r) {
    ts.copy(t).add(e).multiplyScalar(0.5), ir.copy(e).sub(t).normalize(), vn.copy(this.origin).sub(ts);
    const s = t.distanceTo(e) * 0.5, o = -this.direction.dot(ir), a = vn.dot(this.direction), c = -vn.dot(ir), l = vn.lengthSq(), h = Math.abs(1 - o * o);
    let u, f, p, g;
    if (h > 0)
      if (u = o * c - a, f = o * a - c, g = s * h, u >= 0)
        if (f >= -g)
          if (f <= g) {
            const x = 1 / h;
            u *= x, f *= x, p = u * (u + o * f + 2 * a) + f * (o * u + f + 2 * c) + l;
          } else
            f = s, u = Math.max(0, -(o * f + a)), p = -u * u + f * (f + 2 * c) + l;
        else
          f = -s, u = Math.max(0, -(o * f + a)), p = -u * u + f * (f + 2 * c) + l;
      else
        f <= -g ? (u = Math.max(0, -(-o * s + a)), f = u > 0 ? -s : Math.min(Math.max(-s, -c), s), p = -u * u + f * (f + 2 * c) + l) : f <= g ? (u = 0, f = Math.min(Math.max(-s, -c), s), p = f * (f + 2 * c) + l) : (u = Math.max(0, -(o * s + a)), f = u > 0 ? s : Math.min(Math.max(-s, -c), s), p = -u * u + f * (f + 2 * c) + l);
    else
      f = o > 0 ? -s : s, u = Math.max(0, -(o * f + a)), p = -u * u + f * (f + 2 * c) + l;
    return n && n.copy(this.origin).addScaledVector(this.direction, u), r && r.copy(ts).addScaledVector(ir, f), p;
  }
  /**
   * Intersects this ray with the given sphere, returning the intersection
   * point or `null` if there is no intersection.
   *
   * @param {Sphere} sphere - The sphere to intersect.
   * @param {Vector3} target - The target vector that is used to store the method's result.
   * @return {?Vector3} The intersection point.
   */
  intersectSphere(t, e) {
    an.subVectors(t.center, this.origin);
    const n = an.dot(this.direction), r = an.dot(an) - n * n, s = t.radius * t.radius;
    if (r > s) return null;
    const o = Math.sqrt(s - r), a = n - o, c = n + o;
    return c < 0 ? null : a < 0 ? this.at(c, e) : this.at(a, e);
  }
  /**
   * Returns `true` if this ray intersects with the given sphere.
   *
   * @param {Sphere} sphere - The sphere to intersect.
   * @return {boolean} Whether this ray intersects with the given sphere or not.
   */
  intersectsSphere(t) {
    return t.radius < 0 ? !1 : this.distanceSqToPoint(t.center) <= t.radius * t.radius;
  }
  /**
   * Computes the distance from the ray's origin to the given plane. Returns `null` if the ray
   * does not intersect with the plane.
   *
   * @param {Plane} plane - The plane to compute the distance to.
   * @return {?number} Whether this ray intersects with the given sphere or not.
   */
  distanceToPlane(t) {
    const e = t.normal.dot(this.direction);
    if (e === 0)
      return t.distanceToPoint(this.origin) === 0 ? 0 : null;
    const n = -(this.origin.dot(t.normal) + t.constant) / e;
    return n >= 0 ? n : null;
  }
  /**
   * Intersects this ray with the given plane, returning the intersection
   * point or `null` if there is no intersection.
   *
   * @param {Plane} plane - The plane to intersect.
   * @param {Vector3} target - The target vector that is used to store the method's result.
   * @return {?Vector3} The intersection point.
   */
  intersectPlane(t, e) {
    const n = this.distanceToPlane(t);
    return n === null ? null : this.at(n, e);
  }
  /**
   * Returns `true` if this ray intersects with the given plane.
   *
   * @param {Plane} plane - The plane to intersect.
   * @return {boolean} Whether this ray intersects with the given plane or not.
   */
  intersectsPlane(t) {
    const e = t.distanceToPoint(this.origin);
    return e === 0 || t.normal.dot(this.direction) * e < 0;
  }
  /**
   * Intersects this ray with the given bounding box, returning the intersection
   * point or `null` if there is no intersection.
   *
   * @param {Box3} box - The box to intersect.
   * @param {Vector3} target - The target vector that is used to store the method's result.
   * @return {?Vector3} The intersection point.
   */
  intersectBox(t, e) {
    let n, r, s, o, a, c;
    const l = 1 / this.direction.x, h = 1 / this.direction.y, u = 1 / this.direction.z, f = this.origin;
    return l >= 0 ? (n = (t.min.x - f.x) * l, r = (t.max.x - f.x) * l) : (n = (t.max.x - f.x) * l, r = (t.min.x - f.x) * l), h >= 0 ? (s = (t.min.y - f.y) * h, o = (t.max.y - f.y) * h) : (s = (t.max.y - f.y) * h, o = (t.min.y - f.y) * h), n > o || s > r || ((s > n || isNaN(n)) && (n = s), (o < r || isNaN(r)) && (r = o), u >= 0 ? (a = (t.min.z - f.z) * u, c = (t.max.z - f.z) * u) : (a = (t.max.z - f.z) * u, c = (t.min.z - f.z) * u), n > c || a > r) || ((a > n || n !== n) && (n = a), (c < r || r !== r) && (r = c), r < 0) ? null : this.at(n >= 0 ? n : r, e);
  }
  /**
   * Returns `true` if this ray intersects with the given box.
   *
   * @param {Box3} box - The box to intersect.
   * @return {boolean} Whether this ray intersects with the given box or not.
   */
  intersectsBox(t) {
    return this.intersectBox(t, an) !== null;
  }
  /**
   * Intersects this ray with the given triangle, returning the intersection
   * point or `null` if there is no intersection.
   *
   * @param {Vector3} a - The first vertex of the triangle.
   * @param {Vector3} b - The second vertex of the triangle.
   * @param {Vector3} c - The third vertex of the triangle.
   * @param {boolean} backfaceCulling - Whether to use backface culling or not.
   * @param {Vector3} target - The target vector that is used to store the method's result.
   * @return {?Vector3} The intersection point.
   */
  intersectTriangle(t, e, n, r, s) {
    es.subVectors(e, t), rr.subVectors(n, t), ns.crossVectors(es, rr);
    let o = this.direction.dot(ns), a;
    if (o > 0) {
      if (r) return null;
      a = 1;
    } else if (o < 0)
      a = -1, o = -o;
    else
      return null;
    vn.subVectors(this.origin, t);
    const c = a * this.direction.dot(rr.crossVectors(vn, rr));
    if (c < 0)
      return null;
    const l = a * this.direction.dot(es.cross(vn));
    if (l < 0 || c + l > o)
      return null;
    const h = -a * vn.dot(ns);
    return h < 0 ? null : this.at(h / o, s);
  }
  /**
   * Transforms this ray with the given 4x4 transformation matrix.
   *
   * @param {Matrix4} matrix4 - The transformation matrix.
   * @return {Ray} A reference to this ray.
   */
  applyMatrix4(t) {
    return this.origin.applyMatrix4(t), this.direction.transformDirection(t), this;
  }
  /**
   * Returns `true` if this ray is equal with the given one.
   *
   * @param {Ray} ray - The ray to test for equality.
   * @return {boolean} Whether this ray is equal with the given one.
   */
  equals(t) {
    return t.origin.equals(this.origin) && t.direction.equals(this.direction);
  }
  /**
   * Returns a new ray with copied values from this instance.
   *
   * @return {Ray} A clone of this instance.
   */
  clone() {
    return new this.constructor().copy(this);
  }
}
class $t {
  /**
   * Constructs a new 4x4 matrix. The arguments are supposed to be
   * in row-major order. If no arguments are provided, the constructor
   * initializes the matrix as an identity matrix.
   *
   * @param {number} [n11] - 1-1 matrix element.
   * @param {number} [n12] - 1-2 matrix element.
   * @param {number} [n13] - 1-3 matrix element.
   * @param {number} [n14] - 1-4 matrix element.
   * @param {number} [n21] - 2-1 matrix element.
   * @param {number} [n22] - 2-2 matrix element.
   * @param {number} [n23] - 2-3 matrix element.
   * @param {number} [n24] - 2-4 matrix element.
   * @param {number} [n31] - 3-1 matrix element.
   * @param {number} [n32] - 3-2 matrix element.
   * @param {number} [n33] - 3-3 matrix element.
   * @param {number} [n34] - 3-4 matrix element.
   * @param {number} [n41] - 4-1 matrix element.
   * @param {number} [n42] - 4-2 matrix element.
   * @param {number} [n43] - 4-3 matrix element.
   * @param {number} [n44] - 4-4 matrix element.
   */
  constructor(t, e, n, r, s, o, a, c, l, h, u, f, p, g, x, m) {
    $t.prototype.isMatrix4 = !0, this.elements = [
      1,
      0,
      0,
      0,
      0,
      1,
      0,
      0,
      0,
      0,
      1,
      0,
      0,
      0,
      0,
      1
    ], t !== void 0 && this.set(t, e, n, r, s, o, a, c, l, h, u, f, p, g, x, m);
  }
  /**
   * Sets the elements of the matrix.The arguments are supposed to be
   * in row-major order.
   *
   * @param {number} [n11] - 1-1 matrix element.
   * @param {number} [n12] - 1-2 matrix element.
   * @param {number} [n13] - 1-3 matrix element.
   * @param {number} [n14] - 1-4 matrix element.
   * @param {number} [n21] - 2-1 matrix element.
   * @param {number} [n22] - 2-2 matrix element.
   * @param {number} [n23] - 2-3 matrix element.
   * @param {number} [n24] - 2-4 matrix element.
   * @param {number} [n31] - 3-1 matrix element.
   * @param {number} [n32] - 3-2 matrix element.
   * @param {number} [n33] - 3-3 matrix element.
   * @param {number} [n34] - 3-4 matrix element.
   * @param {number} [n41] - 4-1 matrix element.
   * @param {number} [n42] - 4-2 matrix element.
   * @param {number} [n43] - 4-3 matrix element.
   * @param {number} [n44] - 4-4 matrix element.
   * @return {Matrix4} A reference to this matrix.
   */
  set(t, e, n, r, s, o, a, c, l, h, u, f, p, g, x, m) {
    const d = this.elements;
    return d[0] = t, d[4] = e, d[8] = n, d[12] = r, d[1] = s, d[5] = o, d[9] = a, d[13] = c, d[2] = l, d[6] = h, d[10] = u, d[14] = f, d[3] = p, d[7] = g, d[11] = x, d[15] = m, this;
  }
  /**
   * Sets this matrix to the 4x4 identity matrix.
   *
   * @return {Matrix4} A reference to this matrix.
   */
  identity() {
    return this.set(
      1,
      0,
      0,
      0,
      0,
      1,
      0,
      0,
      0,
      0,
      1,
      0,
      0,
      0,
      0,
      1
    ), this;
  }
  /**
   * Returns a matrix with copied values from this instance.
   *
   * @return {Matrix4} A clone of this instance.
   */
  clone() {
    return new $t().fromArray(this.elements);
  }
  /**
   * Copies the values of the given matrix to this instance.
   *
   * @param {Matrix4} m - The matrix to copy.
   * @return {Matrix4} A reference to this matrix.
   */
  copy(t) {
    const e = this.elements, n = t.elements;
    return e[0] = n[0], e[1] = n[1], e[2] = n[2], e[3] = n[3], e[4] = n[4], e[5] = n[5], e[6] = n[6], e[7] = n[7], e[8] = n[8], e[9] = n[9], e[10] = n[10], e[11] = n[11], e[12] = n[12], e[13] = n[13], e[14] = n[14], e[15] = n[15], this;
  }
  /**
   * Copies the translation component of the given matrix
   * into this matrix's translation component.
   *
   * @param {Matrix4} m - The matrix to copy the translation component.
   * @return {Matrix4} A reference to this matrix.
   */
  copyPosition(t) {
    const e = this.elements, n = t.elements;
    return e[12] = n[12], e[13] = n[13], e[14] = n[14], this;
  }
  /**
   * Set the upper 3x3 elements of this matrix to the values of given 3x3 matrix.
   *
   * @param {Matrix3} m - The 3x3 matrix.
   * @return {Matrix4} A reference to this matrix.
   */
  setFromMatrix3(t) {
    const e = t.elements;
    return this.set(
      e[0],
      e[3],
      e[6],
      0,
      e[1],
      e[4],
      e[7],
      0,
      e[2],
      e[5],
      e[8],
      0,
      0,
      0,
      0,
      1
    ), this;
  }
  /**
   * Extracts the basis of this matrix into the three axis vectors provided.
   *
   * @param {Vector3} xAxis - The basis's x axis.
   * @param {Vector3} yAxis - The basis's y axis.
   * @param {Vector3} zAxis - The basis's z axis.
   * @return {Matrix4} A reference to this matrix.
   */
  extractBasis(t, e, n) {
    return t.setFromMatrixColumn(this, 0), e.setFromMatrixColumn(this, 1), n.setFromMatrixColumn(this, 2), this;
  }
  /**
   * Sets the given basis vectors to this matrix.
   *
   * @param {Vector3} xAxis - The basis's x axis.
   * @param {Vector3} yAxis - The basis's y axis.
   * @param {Vector3} zAxis - The basis's z axis.
   * @return {Matrix4} A reference to this matrix.
   */
  makeBasis(t, e, n) {
    return this.set(
      t.x,
      e.x,
      n.x,
      0,
      t.y,
      e.y,
      n.y,
      0,
      t.z,
      e.z,
      n.z,
      0,
      0,
      0,
      0,
      1
    ), this;
  }
  /**
   * Extracts the rotation component of the given matrix
   * into this matrix's rotation component.
   *
   * Note: This method does not support reflection matrices.
   *
   * @param {Matrix4} m - The matrix.
   * @return {Matrix4} A reference to this matrix.
   */
  extractRotation(t) {
    const e = this.elements, n = t.elements, r = 1 / Qn.setFromMatrixColumn(t, 0).length(), s = 1 / Qn.setFromMatrixColumn(t, 1).length(), o = 1 / Qn.setFromMatrixColumn(t, 2).length();
    return e[0] = n[0] * r, e[1] = n[1] * r, e[2] = n[2] * r, e[3] = 0, e[4] = n[4] * s, e[5] = n[5] * s, e[6] = n[6] * s, e[7] = 0, e[8] = n[8] * o, e[9] = n[9] * o, e[10] = n[10] * o, e[11] = 0, e[12] = 0, e[13] = 0, e[14] = 0, e[15] = 1, this;
  }
  /**
   * Sets the rotation component (the upper left 3x3 matrix) of this matrix to
   * the rotation specified by the given Euler angles. The rest of
   * the matrix is set to the identity. Depending on the {@link Euler#order},
   * there are six possible outcomes. See [this page]{@link https://en.wikipedia.org/wiki/Euler_angles#Rotation_matrix}
   * for a complete list.
   *
   * @param {Euler} euler - The Euler angles.
   * @return {Matrix4} A reference to this matrix.
   */
  makeRotationFromEuler(t) {
    const e = this.elements, n = t.x, r = t.y, s = t.z, o = Math.cos(n), a = Math.sin(n), c = Math.cos(r), l = Math.sin(r), h = Math.cos(s), u = Math.sin(s);
    if (t.order === "XYZ") {
      const f = o * h, p = o * u, g = a * h, x = a * u;
      e[0] = c * h, e[4] = -c * u, e[8] = l, e[1] = p + g * l, e[5] = f - x * l, e[9] = -a * c, e[2] = x - f * l, e[6] = g + p * l, e[10] = o * c;
    } else if (t.order === "YXZ") {
      const f = c * h, p = c * u, g = l * h, x = l * u;
      e[0] = f + x * a, e[4] = g * a - p, e[8] = o * l, e[1] = o * u, e[5] = o * h, e[9] = -a, e[2] = p * a - g, e[6] = x + f * a, e[10] = o * c;
    } else if (t.order === "ZXY") {
      const f = c * h, p = c * u, g = l * h, x = l * u;
      e[0] = f - x * a, e[4] = -o * u, e[8] = g + p * a, e[1] = p + g * a, e[5] = o * h, e[9] = x - f * a, e[2] = -o * l, e[6] = a, e[10] = o * c;
    } else if (t.order === "ZYX") {
      const f = o * h, p = o * u, g = a * h, x = a * u;
      e[0] = c * h, e[4] = g * l - p, e[8] = f * l + x, e[1] = c * u, e[5] = x * l + f, e[9] = p * l - g, e[2] = -l, e[6] = a * c, e[10] = o * c;
    } else if (t.order === "YZX") {
      const f = o * c, p = o * l, g = a * c, x = a * l;
      e[0] = c * h, e[4] = x - f * u, e[8] = g * u + p, e[1] = u, e[5] = o * h, e[9] = -a * h, e[2] = -l * h, e[6] = p * u + g, e[10] = f - x * u;
    } else if (t.order === "XZY") {
      const f = o * c, p = o * l, g = a * c, x = a * l;
      e[0] = c * h, e[4] = -u, e[8] = l * h, e[1] = f * u + x, e[5] = o * h, e[9] = p * u - g, e[2] = g * u - p, e[6] = a * h, e[10] = x * u + f;
    }
    return e[3] = 0, e[7] = 0, e[11] = 0, e[12] = 0, e[13] = 0, e[14] = 0, e[15] = 1, this;
  }
  /**
   * Sets the rotation component of this matrix to the rotation specified by
   * the given Quaternion as outlined [here]{@link https://en.wikipedia.org/wiki/Rotation_matrix#Quaternion}
   * The rest of the matrix is set to the identity.
   *
   * @param {Quaternion} q - The Quaternion.
   * @return {Matrix4} A reference to this matrix.
   */
  makeRotationFromQuaternion(t) {
    return this.compose(uh, t, fh);
  }
  /**
   * Sets the rotation component of the transformation matrix, looking from `eye` towards
   * `target`, and oriented by the up-direction.
   *
   * @param {Vector3} eye - The eye vector.
   * @param {Vector3} target - The target vector.
   * @param {Vector3} up - The up vector.
   * @return {Matrix4} A reference to this matrix.
   */
  lookAt(t, e, n) {
    const r = this.elements;
    return Ie.subVectors(t, e), Ie.lengthSq() === 0 && (Ie.z = 1), Ie.normalize(), xn.crossVectors(n, Ie), xn.lengthSq() === 0 && (Math.abs(n.z) === 1 ? Ie.x += 1e-4 : Ie.z += 1e-4, Ie.normalize(), xn.crossVectors(n, Ie)), xn.normalize(), sr.crossVectors(Ie, xn), r[0] = xn.x, r[4] = sr.x, r[8] = Ie.x, r[1] = xn.y, r[5] = sr.y, r[9] = Ie.y, r[2] = xn.z, r[6] = sr.z, r[10] = Ie.z, this;
  }
  /**
   * Post-multiplies this matrix by the given 4x4 matrix.
   *
   * @param {Matrix4} m - The matrix to multiply with.
   * @return {Matrix4} A reference to this matrix.
   */
  multiply(t) {
    return this.multiplyMatrices(this, t);
  }
  /**
   * Pre-multiplies this matrix by the given 4x4 matrix.
   *
   * @param {Matrix4} m - The matrix to multiply with.
   * @return {Matrix4} A reference to this matrix.
   */
  premultiply(t) {
    return this.multiplyMatrices(t, this);
  }
  /**
   * Multiples the given 4x4 matrices and stores the result
   * in this matrix.
   *
   * @param {Matrix4} a - The first matrix.
   * @param {Matrix4} b - The second matrix.
   * @return {Matrix4} A reference to this matrix.
   */
  multiplyMatrices(t, e) {
    const n = t.elements, r = e.elements, s = this.elements, o = n[0], a = n[4], c = n[8], l = n[12], h = n[1], u = n[5], f = n[9], p = n[13], g = n[2], x = n[6], m = n[10], d = n[14], S = n[3], y = n[7], v = n[11], A = n[15], w = r[0], R = r[4], P = r[8], b = r[12], E = r[1], D = r[5], k = r[9], Y = r[13], J = r[2], tt = r[6], Q = r[10], st = r[14], B = r[3], ft = r[7], _t = r[11], St = r[15];
    return s[0] = o * w + a * E + c * J + l * B, s[4] = o * R + a * D + c * tt + l * ft, s[8] = o * P + a * k + c * Q + l * _t, s[12] = o * b + a * Y + c * st + l * St, s[1] = h * w + u * E + f * J + p * B, s[5] = h * R + u * D + f * tt + p * ft, s[9] = h * P + u * k + f * Q + p * _t, s[13] = h * b + u * Y + f * st + p * St, s[2] = g * w + x * E + m * J + d * B, s[6] = g * R + x * D + m * tt + d * ft, s[10] = g * P + x * k + m * Q + d * _t, s[14] = g * b + x * Y + m * st + d * St, s[3] = S * w + y * E + v * J + A * B, s[7] = S * R + y * D + v * tt + A * ft, s[11] = S * P + y * k + v * Q + A * _t, s[15] = S * b + y * Y + v * st + A * St, this;
  }
  /**
   * Multiplies every component of the matrix by the given scalar.
   *
   * @param {number} s - The scalar.
   * @return {Matrix4} A reference to this matrix.
   */
  multiplyScalar(t) {
    const e = this.elements;
    return e[0] *= t, e[4] *= t, e[8] *= t, e[12] *= t, e[1] *= t, e[5] *= t, e[9] *= t, e[13] *= t, e[2] *= t, e[6] *= t, e[10] *= t, e[14] *= t, e[3] *= t, e[7] *= t, e[11] *= t, e[15] *= t, this;
  }
  /**
   * Computes and returns the determinant of this matrix.
   *
   * Based on the method outlined [here]{@link http://www.euclideanspace.com/maths/algebra/matrix/functions/inverse/fourD/index.html}.
   *
   * @return {number} The determinant.
   */
  determinant() {
    const t = this.elements, e = t[0], n = t[4], r = t[8], s = t[12], o = t[1], a = t[5], c = t[9], l = t[13], h = t[2], u = t[6], f = t[10], p = t[14], g = t[3], x = t[7], m = t[11], d = t[15];
    return g * (+s * c * u - r * l * u - s * a * f + n * l * f + r * a * p - n * c * p) + x * (+e * c * p - e * l * f + s * o * f - r * o * p + r * l * h - s * c * h) + m * (+e * l * u - e * a * p - s * o * u + n * o * p + s * a * h - n * l * h) + d * (-r * a * h - e * c * u + e * a * f + r * o * u - n * o * f + n * c * h);
  }
  /**
   * Transposes this matrix in place.
   *
   * @return {Matrix4} A reference to this matrix.
   */
  transpose() {
    const t = this.elements;
    let e;
    return e = t[1], t[1] = t[4], t[4] = e, e = t[2], t[2] = t[8], t[8] = e, e = t[6], t[6] = t[9], t[9] = e, e = t[3], t[3] = t[12], t[12] = e, e = t[7], t[7] = t[13], t[13] = e, e = t[11], t[11] = t[14], t[14] = e, this;
  }
  /**
   * Sets the position component for this matrix from the given vector,
   * without affecting the rest of the matrix.
   *
   * @param {number|Vector3} x - The x component of the vector or alternatively the vector object.
   * @param {number} y - The y component of the vector.
   * @param {number} z - The z component of the vector.
   * @return {Matrix4} A reference to this matrix.
   */
  setPosition(t, e, n) {
    const r = this.elements;
    return t.isVector3 ? (r[12] = t.x, r[13] = t.y, r[14] = t.z) : (r[12] = t, r[13] = e, r[14] = n), this;
  }
  /**
   * Inverts this matrix, using the [analytic method]{@link https://en.wikipedia.org/wiki/Invertible_matrix#Analytic_solution}.
   * You can not invert with a determinant of zero. If you attempt this, the method produces
   * a zero matrix instead.
   *
   * @return {Matrix4} A reference to this matrix.
   */
  invert() {
    const t = this.elements, e = t[0], n = t[1], r = t[2], s = t[3], o = t[4], a = t[5], c = t[6], l = t[7], h = t[8], u = t[9], f = t[10], p = t[11], g = t[12], x = t[13], m = t[14], d = t[15], S = u * m * l - x * f * l + x * c * p - a * m * p - u * c * d + a * f * d, y = g * f * l - h * m * l - g * c * p + o * m * p + h * c * d - o * f * d, v = h * x * l - g * u * l + g * a * p - o * x * p - h * a * d + o * u * d, A = g * u * c - h * x * c - g * a * f + o * x * f + h * a * m - o * u * m, w = e * S + n * y + r * v + s * A;
    if (w === 0) return this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
    const R = 1 / w;
    return t[0] = S * R, t[1] = (x * f * s - u * m * s - x * r * p + n * m * p + u * r * d - n * f * d) * R, t[2] = (a * m * s - x * c * s + x * r * l - n * m * l - a * r * d + n * c * d) * R, t[3] = (u * c * s - a * f * s - u * r * l + n * f * l + a * r * p - n * c * p) * R, t[4] = y * R, t[5] = (h * m * s - g * f * s + g * r * p - e * m * p - h * r * d + e * f * d) * R, t[6] = (g * c * s - o * m * s - g * r * l + e * m * l + o * r * d - e * c * d) * R, t[7] = (o * f * s - h * c * s + h * r * l - e * f * l - o * r * p + e * c * p) * R, t[8] = v * R, t[9] = (g * u * s - h * x * s - g * n * p + e * x * p + h * n * d - e * u * d) * R, t[10] = (o * x * s - g * a * s + g * n * l - e * x * l - o * n * d + e * a * d) * R, t[11] = (h * a * s - o * u * s - h * n * l + e * u * l + o * n * p - e * a * p) * R, t[12] = A * R, t[13] = (h * x * r - g * u * r + g * n * f - e * x * f - h * n * m + e * u * m) * R, t[14] = (g * a * r - o * x * r - g * n * c + e * x * c + o * n * m - e * a * m) * R, t[15] = (o * u * r - h * a * r + h * n * c - e * u * c - o * n * f + e * a * f) * R, this;
  }
  /**
   * Multiplies the columns of this matrix by the given vector.
   *
   * @param {Vector3} v - The scale vector.
   * @return {Matrix4} A reference to this matrix.
   */
  scale(t) {
    const e = this.elements, n = t.x, r = t.y, s = t.z;
    return e[0] *= n, e[4] *= r, e[8] *= s, e[1] *= n, e[5] *= r, e[9] *= s, e[2] *= n, e[6] *= r, e[10] *= s, e[3] *= n, e[7] *= r, e[11] *= s, this;
  }
  /**
   * Gets the maximum scale value of the three axes.
   *
   * @return {number} The maximum scale.
   */
  getMaxScaleOnAxis() {
    const t = this.elements, e = t[0] * t[0] + t[1] * t[1] + t[2] * t[2], n = t[4] * t[4] + t[5] * t[5] + t[6] * t[6], r = t[8] * t[8] + t[9] * t[9] + t[10] * t[10];
    return Math.sqrt(Math.max(e, n, r));
  }
  /**
   * Sets this matrix as a translation transform from the given vector.
   *
   * @param {number|Vector3} x - The amount to translate in the X axis or alternatively a translation vector.
   * @param {number} y - The amount to translate in the Y axis.
   * @param {number} z - The amount to translate in the z axis.
   * @return {Matrix4} A reference to this matrix.
   */
  makeTranslation(t, e, n) {
    return t.isVector3 ? this.set(
      1,
      0,
      0,
      t.x,
      0,
      1,
      0,
      t.y,
      0,
      0,
      1,
      t.z,
      0,
      0,
      0,
      1
    ) : this.set(
      1,
      0,
      0,
      t,
      0,
      1,
      0,
      e,
      0,
      0,
      1,
      n,
      0,
      0,
      0,
      1
    ), this;
  }
  /**
   * Sets this matrix as a rotational transformation around the X axis by
   * the given angle.
   *
   * @param {number} theta - The rotation in radians.
   * @return {Matrix4} A reference to this matrix.
   */
  makeRotationX(t) {
    const e = Math.cos(t), n = Math.sin(t);
    return this.set(
      1,
      0,
      0,
      0,
      0,
      e,
      -n,
      0,
      0,
      n,
      e,
      0,
      0,
      0,
      0,
      1
    ), this;
  }
  /**
   * Sets this matrix as a rotational transformation around the Y axis by
   * the given angle.
   *
   * @param {number} theta - The rotation in radians.
   * @return {Matrix4} A reference to this matrix.
   */
  makeRotationY(t) {
    const e = Math.cos(t), n = Math.sin(t);
    return this.set(
      e,
      0,
      n,
      0,
      0,
      1,
      0,
      0,
      -n,
      0,
      e,
      0,
      0,
      0,
      0,
      1
    ), this;
  }
  /**
   * Sets this matrix as a rotational transformation around the Z axis by
   * the given angle.
   *
   * @param {number} theta - The rotation in radians.
   * @return {Matrix4} A reference to this matrix.
   */
  makeRotationZ(t) {
    const e = Math.cos(t), n = Math.sin(t);
    return this.set(
      e,
      -n,
      0,
      0,
      n,
      e,
      0,
      0,
      0,
      0,
      1,
      0,
      0,
      0,
      0,
      1
    ), this;
  }
  /**
   * Sets this matrix as a rotational transformation around the given axis by
   * the given angle.
   *
   * This is a somewhat controversial but mathematically sound alternative to
   * rotating via Quaternions. See the discussion [here]{@link https://www.gamedev.net/articles/programming/math-and-physics/do-we-really-need-quaternions-r1199}.
   *
   * @param {Vector3} axis - The normalized rotation axis.
   * @param {number} angle - The rotation in radians.
   * @return {Matrix4} A reference to this matrix.
   */
  makeRotationAxis(t, e) {
    const n = Math.cos(e), r = Math.sin(e), s = 1 - n, o = t.x, a = t.y, c = t.z, l = s * o, h = s * a;
    return this.set(
      l * o + n,
      l * a - r * c,
      l * c + r * a,
      0,
      l * a + r * c,
      h * a + n,
      h * c - r * o,
      0,
      l * c - r * a,
      h * c + r * o,
      s * c * c + n,
      0,
      0,
      0,
      0,
      1
    ), this;
  }
  /**
   * Sets this matrix as a scale transformation.
   *
   * @param {number} x - The amount to scale in the X axis.
   * @param {number} y - The amount to scale in the Y axis.
   * @param {number} z - The amount to scale in the Z axis.
   * @return {Matrix4} A reference to this matrix.
   */
  makeScale(t, e, n) {
    return this.set(
      t,
      0,
      0,
      0,
      0,
      e,
      0,
      0,
      0,
      0,
      n,
      0,
      0,
      0,
      0,
      1
    ), this;
  }
  /**
   * Sets this matrix as a shear transformation.
   *
   * @param {number} xy - The amount to shear X by Y.
   * @param {number} xz - The amount to shear X by Z.
   * @param {number} yx - The amount to shear Y by X.
   * @param {number} yz - The amount to shear Y by Z.
   * @param {number} zx - The amount to shear Z by X.
   * @param {number} zy - The amount to shear Z by Y.
   * @return {Matrix4} A reference to this matrix.
   */
  makeShear(t, e, n, r, s, o) {
    return this.set(
      1,
      n,
      s,
      0,
      t,
      1,
      o,
      0,
      e,
      r,
      1,
      0,
      0,
      0,
      0,
      1
    ), this;
  }
  /**
   * Sets this matrix to the transformation composed of the given position,
   * rotation (Quaternion) and scale.
   *
   * @param {Vector3} position - The position vector.
   * @param {Quaternion} quaternion - The rotation as a Quaternion.
   * @param {Vector3} scale - The scale vector.
   * @return {Matrix4} A reference to this matrix.
   */
  compose(t, e, n) {
    const r = this.elements, s = e._x, o = e._y, a = e._z, c = e._w, l = s + s, h = o + o, u = a + a, f = s * l, p = s * h, g = s * u, x = o * h, m = o * u, d = a * u, S = c * l, y = c * h, v = c * u, A = n.x, w = n.y, R = n.z;
    return r[0] = (1 - (x + d)) * A, r[1] = (p + v) * A, r[2] = (g - y) * A, r[3] = 0, r[4] = (p - v) * w, r[5] = (1 - (f + d)) * w, r[6] = (m + S) * w, r[7] = 0, r[8] = (g + y) * R, r[9] = (m - S) * R, r[10] = (1 - (f + x)) * R, r[11] = 0, r[12] = t.x, r[13] = t.y, r[14] = t.z, r[15] = 1, this;
  }
  /**
   * Decomposes this matrix into its position, rotation and scale components
   * and provides the result in the given objects.
   *
   * Note: Not all matrices are decomposable in this way. For example, if an
   * object has a non-uniformly scaled parent, then the object's world matrix
   * may not be decomposable, and this method may not be appropriate.
   *
   * @param {Vector3} position - The position vector.
   * @param {Quaternion} quaternion - The rotation as a Quaternion.
   * @param {Vector3} scale - The scale vector.
   * @return {Matrix4} A reference to this matrix.
   */
  decompose(t, e, n) {
    const r = this.elements;
    let s = Qn.set(r[0], r[1], r[2]).length();
    const o = Qn.set(r[4], r[5], r[6]).length(), a = Qn.set(r[8], r[9], r[10]).length();
    this.determinant() < 0 && (s = -s), t.x = r[12], t.y = r[13], t.z = r[14], Xe.copy(this);
    const l = 1 / s, h = 1 / o, u = 1 / a;
    return Xe.elements[0] *= l, Xe.elements[1] *= l, Xe.elements[2] *= l, Xe.elements[4] *= h, Xe.elements[5] *= h, Xe.elements[6] *= h, Xe.elements[8] *= u, Xe.elements[9] *= u, Xe.elements[10] *= u, e.setFromRotationMatrix(Xe), n.x = s, n.y = o, n.z = a, this;
  }
  /**
  	 * Creates a perspective projection matrix. This is used internally by
  	 * {@link PerspectiveCamera#updateProjectionMatrix}.
  
  	 * @param {number} left - Left boundary of the viewing frustum at the near plane.
  	 * @param {number} right - Right boundary of the viewing frustum at the near plane.
  	 * @param {number} top - Top boundary of the viewing frustum at the near plane.
  	 * @param {number} bottom - Bottom boundary of the viewing frustum at the near plane.
  	 * @param {number} near - The distance from the camera to the near plane.
  	 * @param {number} far - The distance from the camera to the far plane.
  	 * @param {(WebGLCoordinateSystem|WebGPUCoordinateSystem)} [coordinateSystem=WebGLCoordinateSystem] - The coordinate system.
  	 * @param {boolean} [reversedDepth=false] - Whether to use a reversed depth.
  	 * @return {Matrix4} A reference to this matrix.
  	 */
  makePerspective(t, e, n, r, s, o, a = tn, c = !1) {
    const l = this.elements, h = 2 * s / (e - t), u = 2 * s / (n - r), f = (e + t) / (e - t), p = (n + r) / (n - r);
    let g, x;
    if (c)
      g = s / (o - s), x = o * s / (o - s);
    else if (a === tn)
      g = -(o + s) / (o - s), x = -2 * o * s / (o - s);
    else if (a === Nr)
      g = -o / (o - s), x = -o * s / (o - s);
    else
      throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: " + a);
    return l[0] = h, l[4] = 0, l[8] = f, l[12] = 0, l[1] = 0, l[5] = u, l[9] = p, l[13] = 0, l[2] = 0, l[6] = 0, l[10] = g, l[14] = x, l[3] = 0, l[7] = 0, l[11] = -1, l[15] = 0, this;
  }
  /**
  	 * Creates a orthographic projection matrix. This is used internally by
  	 * {@link OrthographicCamera#updateProjectionMatrix}.
  
  	 * @param {number} left - Left boundary of the viewing frustum at the near plane.
  	 * @param {number} right - Right boundary of the viewing frustum at the near plane.
  	 * @param {number} top - Top boundary of the viewing frustum at the near plane.
  	 * @param {number} bottom - Bottom boundary of the viewing frustum at the near plane.
  	 * @param {number} near - The distance from the camera to the near plane.
  	 * @param {number} far - The distance from the camera to the far plane.
  	 * @param {(WebGLCoordinateSystem|WebGPUCoordinateSystem)} [coordinateSystem=WebGLCoordinateSystem] - The coordinate system.
  	 * @param {boolean} [reversedDepth=false] - Whether to use a reversed depth.
  	 * @return {Matrix4} A reference to this matrix.
  	 */
  makeOrthographic(t, e, n, r, s, o, a = tn, c = !1) {
    const l = this.elements, h = 2 / (e - t), u = 2 / (n - r), f = -(e + t) / (e - t), p = -(n + r) / (n - r);
    let g, x;
    if (c)
      g = 1 / (o - s), x = o / (o - s);
    else if (a === tn)
      g = -2 / (o - s), x = -(o + s) / (o - s);
    else if (a === Nr)
      g = -1 / (o - s), x = -s / (o - s);
    else
      throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: " + a);
    return l[0] = h, l[4] = 0, l[8] = 0, l[12] = f, l[1] = 0, l[5] = u, l[9] = 0, l[13] = p, l[2] = 0, l[6] = 0, l[10] = g, l[14] = x, l[3] = 0, l[7] = 0, l[11] = 0, l[15] = 1, this;
  }
  /**
   * Returns `true` if this matrix is equal with the given one.
   *
   * @param {Matrix4} matrix - The matrix to test for equality.
   * @return {boolean} Whether this matrix is equal with the given one.
   */
  equals(t) {
    const e = this.elements, n = t.elements;
    for (let r = 0; r < 16; r++)
      if (e[r] !== n[r]) return !1;
    return !0;
  }
  /**
   * Sets the elements of the matrix from the given array.
   *
   * @param {Array<number>} array - The matrix elements in column-major order.
   * @param {number} [offset=0] - Index of the first element in the array.
   * @return {Matrix4} A reference to this matrix.
   */
  fromArray(t, e = 0) {
    for (let n = 0; n < 16; n++)
      this.elements[n] = t[n + e];
    return this;
  }
  /**
   * Writes the elements of this matrix to the given array. If no array is provided,
   * the method returns a new instance.
   *
   * @param {Array<number>} [array=[]] - The target array holding the matrix elements in column-major order.
   * @param {number} [offset=0] - Index of the first element in the array.
   * @return {Array<number>} The matrix elements in column-major order.
   */
  toArray(t = [], e = 0) {
    const n = this.elements;
    return t[e] = n[0], t[e + 1] = n[1], t[e + 2] = n[2], t[e + 3] = n[3], t[e + 4] = n[4], t[e + 5] = n[5], t[e + 6] = n[6], t[e + 7] = n[7], t[e + 8] = n[8], t[e + 9] = n[9], t[e + 10] = n[10], t[e + 11] = n[11], t[e + 12] = n[12], t[e + 13] = n[13], t[e + 14] = n[14], t[e + 15] = n[15], t;
  }
}
const Qn = /* @__PURE__ */ new U(), Xe = /* @__PURE__ */ new $t(), uh = /* @__PURE__ */ new U(0, 0, 0), fh = /* @__PURE__ */ new U(1, 1, 1), xn = /* @__PURE__ */ new U(), sr = /* @__PURE__ */ new U(), Ie = /* @__PURE__ */ new U(), ga = /* @__PURE__ */ new $t(), _a = /* @__PURE__ */ new Vn();
class nn {
  /**
   * Constructs a new euler instance.
   *
   * @param {number} [x=0] - The angle of the x axis in radians.
   * @param {number} [y=0] - The angle of the y axis in radians.
   * @param {number} [z=0] - The angle of the z axis in radians.
   * @param {string} [order=Euler.DEFAULT_ORDER] - A string representing the order that the rotations are applied.
   */
  constructor(t = 0, e = 0, n = 0, r = nn.DEFAULT_ORDER) {
    this.isEuler = !0, this._x = t, this._y = e, this._z = n, this._order = r;
  }
  /**
   * The angle of the x axis in radians.
   *
   * @type {number}
   * @default 0
   */
  get x() {
    return this._x;
  }
  set x(t) {
    this._x = t, this._onChangeCallback();
  }
  /**
   * The angle of the y axis in radians.
   *
   * @type {number}
   * @default 0
   */
  get y() {
    return this._y;
  }
  set y(t) {
    this._y = t, this._onChangeCallback();
  }
  /**
   * The angle of the z axis in radians.
   *
   * @type {number}
   * @default 0
   */
  get z() {
    return this._z;
  }
  set z(t) {
    this._z = t, this._onChangeCallback();
  }
  /**
   * A string representing the order that the rotations are applied.
   *
   * @type {string}
   * @default 'XYZ'
   */
  get order() {
    return this._order;
  }
  set order(t) {
    this._order = t, this._onChangeCallback();
  }
  /**
   * Sets the Euler components.
   *
   * @param {number} x - The angle of the x axis in radians.
   * @param {number} y - The angle of the y axis in radians.
   * @param {number} z - The angle of the z axis in radians.
   * @param {string} [order] - A string representing the order that the rotations are applied.
   * @return {Euler} A reference to this Euler instance.
   */
  set(t, e, n, r = this._order) {
    return this._x = t, this._y = e, this._z = n, this._order = r, this._onChangeCallback(), this;
  }
  /**
   * Returns a new Euler instance with copied values from this instance.
   *
   * @return {Euler} A clone of this instance.
   */
  clone() {
    return new this.constructor(this._x, this._y, this._z, this._order);
  }
  /**
   * Copies the values of the given Euler instance to this instance.
   *
   * @param {Euler} euler - The Euler instance to copy.
   * @return {Euler} A reference to this Euler instance.
   */
  copy(t) {
    return this._x = t._x, this._y = t._y, this._z = t._z, this._order = t._order, this._onChangeCallback(), this;
  }
  /**
   * Sets the angles of this Euler instance from a pure rotation matrix.
   *
   * @param {Matrix4} m - A 4x4 matrix of which the upper 3x3 of matrix is a pure rotation matrix (i.e. unscaled).
   * @param {string} [order] - A string representing the order that the rotations are applied.
   * @param {boolean} [update=true] - Whether the internal `onChange` callback should be executed or not.
   * @return {Euler} A reference to this Euler instance.
   */
  setFromRotationMatrix(t, e = this._order, n = !0) {
    const r = t.elements, s = r[0], o = r[4], a = r[8], c = r[1], l = r[5], h = r[9], u = r[2], f = r[6], p = r[10];
    switch (e) {
      case "XYZ":
        this._y = Math.asin(Gt(a, -1, 1)), Math.abs(a) < 0.9999999 ? (this._x = Math.atan2(-h, p), this._z = Math.atan2(-o, s)) : (this._x = Math.atan2(f, l), this._z = 0);
        break;
      case "YXZ":
        this._x = Math.asin(-Gt(h, -1, 1)), Math.abs(h) < 0.9999999 ? (this._y = Math.atan2(a, p), this._z = Math.atan2(c, l)) : (this._y = Math.atan2(-u, s), this._z = 0);
        break;
      case "ZXY":
        this._x = Math.asin(Gt(f, -1, 1)), Math.abs(f) < 0.9999999 ? (this._y = Math.atan2(-u, p), this._z = Math.atan2(-o, l)) : (this._y = 0, this._z = Math.atan2(c, s));
        break;
      case "ZYX":
        this._y = Math.asin(-Gt(u, -1, 1)), Math.abs(u) < 0.9999999 ? (this._x = Math.atan2(f, p), this._z = Math.atan2(c, s)) : (this._x = 0, this._z = Math.atan2(-o, l));
        break;
      case "YZX":
        this._z = Math.asin(Gt(c, -1, 1)), Math.abs(c) < 0.9999999 ? (this._x = Math.atan2(-h, l), this._y = Math.atan2(-u, s)) : (this._x = 0, this._y = Math.atan2(a, p));
        break;
      case "XZY":
        this._z = Math.asin(-Gt(o, -1, 1)), Math.abs(o) < 0.9999999 ? (this._x = Math.atan2(f, l), this._y = Math.atan2(a, s)) : (this._x = Math.atan2(-h, p), this._y = 0);
        break;
      default:
        console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: " + e);
    }
    return this._order = e, n === !0 && this._onChangeCallback(), this;
  }
  /**
   * Sets the angles of this Euler instance from a normalized quaternion.
   *
   * @param {Quaternion} q - A normalized Quaternion.
   * @param {string} [order] - A string representing the order that the rotations are applied.
   * @param {boolean} [update=true] - Whether the internal `onChange` callback should be executed or not.
   * @return {Euler} A reference to this Euler instance.
   */
  setFromQuaternion(t, e, n) {
    return ga.makeRotationFromQuaternion(t), this.setFromRotationMatrix(ga, e, n);
  }
  /**
   * Sets the angles of this Euler instance from the given vector.
   *
   * @param {Vector3} v - The vector.
   * @param {string} [order] - A string representing the order that the rotations are applied.
   * @return {Euler} A reference to this Euler instance.
   */
  setFromVector3(t, e = this._order) {
    return this.set(t.x, t.y, t.z, e);
  }
  /**
   * Resets the euler angle with a new order by creating a quaternion from this
   * euler angle and then setting this euler angle with the quaternion and the
   * new order.
   *
   * Warning: This discards revolution information.
   *
   * @param {string} [newOrder] - A string representing the new order that the rotations are applied.
   * @return {Euler} A reference to this Euler instance.
   */
  reorder(t) {
    return _a.setFromEuler(this), this.setFromQuaternion(_a, t);
  }
  /**
   * Returns `true` if this Euler instance is equal with the given one.
   *
   * @param {Euler} euler - The Euler instance to test for equality.
   * @return {boolean} Whether this Euler instance is equal with the given one.
   */
  equals(t) {
    return t._x === this._x && t._y === this._y && t._z === this._z && t._order === this._order;
  }
  /**
   * Sets this Euler instance's components to values from the given array. The first three
   * entries of the array are assign to the x,y and z components. An optional fourth entry
   * defines the Euler order.
   *
   * @param {Array<number,number,number,?string>} array - An array holding the Euler component values.
   * @return {Euler} A reference to this Euler instance.
   */
  fromArray(t) {
    return this._x = t[0], this._y = t[1], this._z = t[2], t[3] !== void 0 && (this._order = t[3]), this._onChangeCallback(), this;
  }
  /**
   * Writes the components of this Euler instance to the given array. If no array is provided,
   * the method returns a new instance.
   *
   * @param {Array<number,number,number,string>} [array=[]] - The target array holding the Euler components.
   * @param {number} [offset=0] - Index of the first element in the array.
   * @return {Array<number,number,number,string>} The Euler components.
   */
  toArray(t = [], e = 0) {
    return t[e] = this._x, t[e + 1] = this._y, t[e + 2] = this._z, t[e + 3] = this._order, t;
  }
  _onChange(t) {
    return this._onChangeCallback = t, this;
  }
  _onChangeCallback() {
  }
  *[Symbol.iterator]() {
    yield this._x, yield this._y, yield this._z, yield this._order;
  }
}
nn.DEFAULT_ORDER = "XYZ";
class Oo {
  /**
   * Constructs a new layers instance, with membership
   * initially set to layer `0`.
   */
  constructor() {
    this.mask = 1;
  }
  /**
   * Sets membership to the given layer, and remove membership all other layers.
   *
   * @param {number} layer - The layer to set.
   */
  set(t) {
    this.mask = (1 << t | 0) >>> 0;
  }
  /**
   * Adds membership of the given layer.
   *
   * @param {number} layer - The layer to enable.
   */
  enable(t) {
    this.mask |= 1 << t | 0;
  }
  /**
   * Adds membership to all layers.
   */
  enableAll() {
    this.mask = -1;
  }
  /**
   * Toggles the membership of the given layer.
   *
   * @param {number} layer - The layer to toggle.
   */
  toggle(t) {
    this.mask ^= 1 << t | 0;
  }
  /**
   * Removes membership of the given layer.
   *
   * @param {number} layer - The layer to enable.
   */
  disable(t) {
    this.mask &= ~(1 << t | 0);
  }
  /**
   * Removes the membership from all layers.
   */
  disableAll() {
    this.mask = 0;
  }
  /**
   * Returns `true` if this and the given layers object have at least one
   * layer in common.
   *
   * @param {Layers} layers - The layers to test.
   * @return {boolean } Whether this and the given layers object have at least one layer in common or not.
   */
  test(t) {
    return (this.mask & t.mask) !== 0;
  }
  /**
   * Returns `true` if the given layer is enabled.
   *
   * @param {number} layer - The layer to test.
   * @return {boolean } Whether the given layer is enabled or not.
   */
  isEnabled(t) {
    return (this.mask & (1 << t | 0)) !== 0;
  }
}
let dh = 0;
const va = /* @__PURE__ */ new U(), ti = /* @__PURE__ */ new Vn(), cn = /* @__PURE__ */ new $t(), or = /* @__PURE__ */ new U(), Ri = /* @__PURE__ */ new U(), ph = /* @__PURE__ */ new U(), mh = /* @__PURE__ */ new Vn(), xa = /* @__PURE__ */ new U(1, 0, 0), Ma = /* @__PURE__ */ new U(0, 1, 0), ya = /* @__PURE__ */ new U(0, 0, 1), Sa = { type: "added" }, gh = { type: "removed" }, ei = { type: "childadded", child: null }, is = { type: "childremoved", child: null };
class me extends Wn {
  /**
   * Constructs a new 3D object.
   */
  constructor() {
    super(), this.isObject3D = !0, Object.defineProperty(this, "id", { value: dh++ }), this.uuid = dn(), this.name = "", this.type = "Object3D", this.parent = null, this.children = [], this.up = me.DEFAULT_UP.clone();
    const t = new U(), e = new nn(), n = new Vn(), r = new U(1, 1, 1);
    function s() {
      n.setFromEuler(e, !1);
    }
    function o() {
      e.setFromQuaternion(n, void 0, !1);
    }
    e._onChange(s), n._onChange(o), Object.defineProperties(this, {
      /**
       * Represents the object's local position.
       *
       * @name Object3D#position
       * @type {Vector3}
       * @default (0,0,0)
       */
      position: {
        configurable: !0,
        enumerable: !0,
        value: t
      },
      /**
       * Represents the object's local rotation as Euler angles, in radians.
       *
       * @name Object3D#rotation
       * @type {Euler}
       * @default (0,0,0)
       */
      rotation: {
        configurable: !0,
        enumerable: !0,
        value: e
      },
      /**
       * Represents the object's local rotation as Quaternions.
       *
       * @name Object3D#quaternion
       * @type {Quaternion}
       */
      quaternion: {
        configurable: !0,
        enumerable: !0,
        value: n
      },
      /**
       * Represents the object's local scale.
       *
       * @name Object3D#scale
       * @type {Vector3}
       * @default (1,1,1)
       */
      scale: {
        configurable: !0,
        enumerable: !0,
        value: r
      },
      /**
       * Represents the object's model-view matrix.
       *
       * @name Object3D#modelViewMatrix
       * @type {Matrix4}
       */
      modelViewMatrix: {
        value: new $t()
      },
      /**
       * Represents the object's normal matrix.
       *
       * @name Object3D#normalMatrix
       * @type {Matrix3}
       */
      normalMatrix: {
        value: new Ht()
      }
    }), this.matrix = new $t(), this.matrixWorld = new $t(), this.matrixAutoUpdate = me.DEFAULT_MATRIX_AUTO_UPDATE, this.matrixWorldAutoUpdate = me.DEFAULT_MATRIX_WORLD_AUTO_UPDATE, this.matrixWorldNeedsUpdate = !1, this.layers = new Oo(), this.visible = !0, this.castShadow = !1, this.receiveShadow = !1, this.frustumCulled = !0, this.renderOrder = 0, this.animations = [], this.customDepthMaterial = void 0, this.customDistanceMaterial = void 0, this.userData = {};
  }
  /**
   * A callback that is executed immediately before a 3D object is rendered to a shadow map.
   *
   * @param {Renderer|WebGLRenderer} renderer - The renderer.
   * @param {Object3D} object - The 3D object.
   * @param {Camera} camera - The camera that is used to render the scene.
   * @param {Camera} shadowCamera - The shadow camera.
   * @param {BufferGeometry} geometry - The 3D object's geometry.
   * @param {Material} depthMaterial - The depth material.
   * @param {Object} group - The geometry group data.
   */
  onBeforeShadow() {
  }
  /**
   * A callback that is executed immediately after a 3D object is rendered to a shadow map.
   *
   * @param {Renderer|WebGLRenderer} renderer - The renderer.
   * @param {Object3D} object - The 3D object.
   * @param {Camera} camera - The camera that is used to render the scene.
   * @param {Camera} shadowCamera - The shadow camera.
   * @param {BufferGeometry} geometry - The 3D object's geometry.
   * @param {Material} depthMaterial - The depth material.
   * @param {Object} group - The geometry group data.
   */
  onAfterShadow() {
  }
  /**
   * A callback that is executed immediately before a 3D object is rendered.
   *
   * @param {Renderer|WebGLRenderer} renderer - The renderer.
   * @param {Object3D} object - The 3D object.
   * @param {Camera} camera - The camera that is used to render the scene.
   * @param {BufferGeometry} geometry - The 3D object's geometry.
   * @param {Material} material - The 3D object's material.
   * @param {Object} group - The geometry group data.
   */
  onBeforeRender() {
  }
  /**
   * A callback that is executed immediately after a 3D object is rendered.
   *
   * @param {Renderer|WebGLRenderer} renderer - The renderer.
   * @param {Object3D} object - The 3D object.
   * @param {Camera} camera - The camera that is used to render the scene.
   * @param {BufferGeometry} geometry - The 3D object's geometry.
   * @param {Material} material - The 3D object's material.
   * @param {Object} group - The geometry group data.
   */
  onAfterRender() {
  }
  /**
   * Applies the given transformation matrix to the object and updates the object's position,
   * rotation and scale.
   *
   * @param {Matrix4} matrix - The transformation matrix.
   */
  applyMatrix4(t) {
    this.matrixAutoUpdate && this.updateMatrix(), this.matrix.premultiply(t), this.matrix.decompose(this.position, this.quaternion, this.scale);
  }
  /**
   * Applies a rotation represented by given the quaternion to the 3D object.
   *
   * @param {Quaternion} q - The quaternion.
   * @return {Object3D} A reference to this instance.
   */
  applyQuaternion(t) {
    return this.quaternion.premultiply(t), this;
  }
  /**
   * Sets the given rotation represented as an axis/angle couple to the 3D object.
   *
   * @param {Vector3} axis - The (normalized) axis vector.
   * @param {number} angle - The angle in radians.
   */
  setRotationFromAxisAngle(t, e) {
    this.quaternion.setFromAxisAngle(t, e);
  }
  /**
   * Sets the given rotation represented as Euler angles to the 3D object.
   *
   * @param {Euler} euler - The Euler angles.
   */
  setRotationFromEuler(t) {
    this.quaternion.setFromEuler(t, !0);
  }
  /**
   * Sets the given rotation represented as rotation matrix to the 3D object.
   *
   * @param {Matrix4} m - Although a 4x4 matrix is expected, the upper 3x3 portion must be
   * a pure rotation matrix (i.e, unscaled).
   */
  setRotationFromMatrix(t) {
    this.quaternion.setFromRotationMatrix(t);
  }
  /**
   * Sets the given rotation represented as a Quaternion to the 3D object.
   *
   * @param {Quaternion} q - The Quaternion
   */
  setRotationFromQuaternion(t) {
    this.quaternion.copy(t);
  }
  /**
   * Rotates the 3D object along an axis in local space.
   *
   * @param {Vector3} axis - The (normalized) axis vector.
   * @param {number} angle - The angle in radians.
   * @return {Object3D} A reference to this instance.
   */
  rotateOnAxis(t, e) {
    return ti.setFromAxisAngle(t, e), this.quaternion.multiply(ti), this;
  }
  /**
   * Rotates the 3D object along an axis in world space.
   *
   * @param {Vector3} axis - The (normalized) axis vector.
   * @param {number} angle - The angle in radians.
   * @return {Object3D} A reference to this instance.
   */
  rotateOnWorldAxis(t, e) {
    return ti.setFromAxisAngle(t, e), this.quaternion.premultiply(ti), this;
  }
  /**
   * Rotates the 3D object around its X axis in local space.
   *
   * @param {number} angle - The angle in radians.
   * @return {Object3D} A reference to this instance.
   */
  rotateX(t) {
    return this.rotateOnAxis(xa, t);
  }
  /**
   * Rotates the 3D object around its Y axis in local space.
   *
   * @param {number} angle - The angle in radians.
   * @return {Object3D} A reference to this instance.
   */
  rotateY(t) {
    return this.rotateOnAxis(Ma, t);
  }
  /**
   * Rotates the 3D object around its Z axis in local space.
   *
   * @param {number} angle - The angle in radians.
   * @return {Object3D} A reference to this instance.
   */
  rotateZ(t) {
    return this.rotateOnAxis(ya, t);
  }
  /**
   * Translate the 3D object by a distance along the given axis in local space.
   *
   * @param {Vector3} axis - The (normalized) axis vector.
   * @param {number} distance - The distance in world units.
   * @return {Object3D} A reference to this instance.
   */
  translateOnAxis(t, e) {
    return va.copy(t).applyQuaternion(this.quaternion), this.position.add(va.multiplyScalar(e)), this;
  }
  /**
   * Translate the 3D object by a distance along its X-axis in local space.
   *
   * @param {number} distance - The distance in world units.
   * @return {Object3D} A reference to this instance.
   */
  translateX(t) {
    return this.translateOnAxis(xa, t);
  }
  /**
   * Translate the 3D object by a distance along its Y-axis in local space.
   *
   * @param {number} distance - The distance in world units.
   * @return {Object3D} A reference to this instance.
   */
  translateY(t) {
    return this.translateOnAxis(Ma, t);
  }
  /**
   * Translate the 3D object by a distance along its Z-axis in local space.
   *
   * @param {number} distance - The distance in world units.
   * @return {Object3D} A reference to this instance.
   */
  translateZ(t) {
    return this.translateOnAxis(ya, t);
  }
  /**
   * Converts the given vector from this 3D object's local space to world space.
   *
   * @param {Vector3} vector - The vector to convert.
   * @return {Vector3} The converted vector.
   */
  localToWorld(t) {
    return this.updateWorldMatrix(!0, !1), t.applyMatrix4(this.matrixWorld);
  }
  /**
   * Converts the given vector from this 3D object's word space to local space.
   *
   * @param {Vector3} vector - The vector to convert.
   * @return {Vector3} The converted vector.
   */
  worldToLocal(t) {
    return this.updateWorldMatrix(!0, !1), t.applyMatrix4(cn.copy(this.matrixWorld).invert());
  }
  /**
   * Rotates the object to face a point in world space.
   *
   * This method does not support objects having non-uniformly-scaled parent(s).
   *
   * @param {number|Vector3} x - The x coordinate in world space. Alternatively, a vector representing a position in world space
   * @param {number} [y] - The y coordinate in world space.
   * @param {number} [z] - The z coordinate in world space.
   */
  lookAt(t, e, n) {
    t.isVector3 ? or.copy(t) : or.set(t, e, n);
    const r = this.parent;
    this.updateWorldMatrix(!0, !1), Ri.setFromMatrixPosition(this.matrixWorld), this.isCamera || this.isLight ? cn.lookAt(Ri, or, this.up) : cn.lookAt(or, Ri, this.up), this.quaternion.setFromRotationMatrix(cn), r && (cn.extractRotation(r.matrixWorld), ti.setFromRotationMatrix(cn), this.quaternion.premultiply(ti.invert()));
  }
  /**
   * Adds the given 3D object as a child to this 3D object. An arbitrary number of
   * objects may be added. Any current parent on an object passed in here will be
   * removed, since an object can have at most one parent.
   *
   * @fires Object3D#added
   * @fires Object3D#childadded
   * @param {Object3D} object - The 3D object to add.
   * @return {Object3D} A reference to this instance.
   */
  add(t) {
    if (arguments.length > 1) {
      for (let e = 0; e < arguments.length; e++)
        this.add(arguments[e]);
      return this;
    }
    return t === this ? (console.error("THREE.Object3D.add: object can't be added as a child of itself.", t), this) : (t && t.isObject3D ? (t.removeFromParent(), t.parent = this, this.children.push(t), t.dispatchEvent(Sa), ei.child = t, this.dispatchEvent(ei), ei.child = null) : console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.", t), this);
  }
  /**
   * Removes the given 3D object as child from this 3D object.
   * An arbitrary number of objects may be removed.
   *
   * @fires Object3D#removed
   * @fires Object3D#childremoved
   * @param {Object3D} object - The 3D object to remove.
   * @return {Object3D} A reference to this instance.
   */
  remove(t) {
    if (arguments.length > 1) {
      for (let n = 0; n < arguments.length; n++)
        this.remove(arguments[n]);
      return this;
    }
    const e = this.children.indexOf(t);
    return e !== -1 && (t.parent = null, this.children.splice(e, 1), t.dispatchEvent(gh), is.child = t, this.dispatchEvent(is), is.child = null), this;
  }
  /**
   * Removes this 3D object from its current parent.
   *
   * @fires Object3D#removed
   * @fires Object3D#childremoved
   * @return {Object3D} A reference to this instance.
   */
  removeFromParent() {
    const t = this.parent;
    return t !== null && t.remove(this), this;
  }
  /**
   * Removes all child objects.
   *
   * @fires Object3D#removed
   * @fires Object3D#childremoved
   * @return {Object3D} A reference to this instance.
   */
  clear() {
    return this.remove(...this.children);
  }
  /**
   * Adds the given 3D object as a child of this 3D object, while maintaining the object's world
   * transform. This method does not support scene graphs having non-uniformly-scaled nodes(s).
   *
   * @fires Object3D#added
   * @fires Object3D#childadded
   * @param {Object3D} object - The 3D object to attach.
   * @return {Object3D} A reference to this instance.
   */
  attach(t) {
    return this.updateWorldMatrix(!0, !1), cn.copy(this.matrixWorld).invert(), t.parent !== null && (t.parent.updateWorldMatrix(!0, !1), cn.multiply(t.parent.matrixWorld)), t.applyMatrix4(cn), t.removeFromParent(), t.parent = this, this.children.push(t), t.updateWorldMatrix(!1, !0), t.dispatchEvent(Sa), ei.child = t, this.dispatchEvent(ei), ei.child = null, this;
  }
  /**
   * Searches through the 3D object and its children, starting with the 3D object
   * itself, and returns the first with a matching ID.
   *
   * @param {number} id - The id.
   * @return {Object3D|undefined} The found 3D object. Returns `undefined` if no 3D object has been found.
   */
  getObjectById(t) {
    return this.getObjectByProperty("id", t);
  }
  /**
   * Searches through the 3D object and its children, starting with the 3D object
   * itself, and returns the first with a matching name.
   *
   * @param {string} name - The name.
   * @return {Object3D|undefined} The found 3D object. Returns `undefined` if no 3D object has been found.
   */
  getObjectByName(t) {
    return this.getObjectByProperty("name", t);
  }
  /**
   * Searches through the 3D object and its children, starting with the 3D object
   * itself, and returns the first with a matching property value.
   *
   * @param {string} name - The name of the property.
   * @param {any} value - The value.
   * @return {Object3D|undefined} The found 3D object. Returns `undefined` if no 3D object has been found.
   */
  getObjectByProperty(t, e) {
    if (this[t] === e) return this;
    for (let n = 0, r = this.children.length; n < r; n++) {
      const o = this.children[n].getObjectByProperty(t, e);
      if (o !== void 0)
        return o;
    }
  }
  /**
   * Searches through the 3D object and its children, starting with the 3D object
   * itself, and returns all 3D objects with a matching property value.
   *
   * @param {string} name - The name of the property.
   * @param {any} value - The value.
   * @param {Array<Object3D>} result - The method stores the result in this array.
   * @return {Array<Object3D>} The found 3D objects.
   */
  getObjectsByProperty(t, e, n = []) {
    this[t] === e && n.push(this);
    const r = this.children;
    for (let s = 0, o = r.length; s < o; s++)
      r[s].getObjectsByProperty(t, e, n);
    return n;
  }
  /**
   * Returns a vector representing the position of the 3D object in world space.
   *
   * @param {Vector3} target - The target vector the result is stored to.
   * @return {Vector3} The 3D object's position in world space.
   */
  getWorldPosition(t) {
    return this.updateWorldMatrix(!0, !1), t.setFromMatrixPosition(this.matrixWorld);
  }
  /**
   * Returns a Quaternion representing the position of the 3D object in world space.
   *
   * @param {Quaternion} target - The target Quaternion the result is stored to.
   * @return {Quaternion} The 3D object's rotation in world space.
   */
  getWorldQuaternion(t) {
    return this.updateWorldMatrix(!0, !1), this.matrixWorld.decompose(Ri, t, ph), t;
  }
  /**
   * Returns a vector representing the scale of the 3D object in world space.
   *
   * @param {Vector3} target - The target vector the result is stored to.
   * @return {Vector3} The 3D object's scale in world space.
   */
  getWorldScale(t) {
    return this.updateWorldMatrix(!0, !1), this.matrixWorld.decompose(Ri, mh, t), t;
  }
  /**
   * Returns a vector representing the ("look") direction of the 3D object in world space.
   *
   * @param {Vector3} target - The target vector the result is stored to.
   * @return {Vector3} The 3D object's direction in world space.
   */
  getWorldDirection(t) {
    this.updateWorldMatrix(!0, !1);
    const e = this.matrixWorld.elements;
    return t.set(e[8], e[9], e[10]).normalize();
  }
  /**
   * Abstract method to get intersections between a casted ray and this
   * 3D object. Renderable 3D objects such as {@link Mesh}, {@link Line} or {@link Points}
   * implement this method in order to use raycasting.
   *
   * @abstract
   * @param {Raycaster} raycaster - The raycaster.
   * @param {Array<Object>} intersects - An array holding the result of the method.
   */
  raycast() {
  }
  /**
   * Executes the callback on this 3D object and all descendants.
   *
   * Note: Modifying the scene graph inside the callback is discouraged.
   *
   * @param {Function} callback - A callback function that allows to process the current 3D object.
   */
  traverse(t) {
    t(this);
    const e = this.children;
    for (let n = 0, r = e.length; n < r; n++)
      e[n].traverse(t);
  }
  /**
   * Like {@link Object3D#traverse}, but the callback will only be executed for visible 3D objects.
   * Descendants of invisible 3D objects are not traversed.
   *
   * Note: Modifying the scene graph inside the callback is discouraged.
   *
   * @param {Function} callback - A callback function that allows to process the current 3D object.
   */
  traverseVisible(t) {
    if (this.visible === !1) return;
    t(this);
    const e = this.children;
    for (let n = 0, r = e.length; n < r; n++)
      e[n].traverseVisible(t);
  }
  /**
   * Like {@link Object3D#traverse}, but the callback will only be executed for all ancestors.
   *
   * Note: Modifying the scene graph inside the callback is discouraged.
   *
   * @param {Function} callback - A callback function that allows to process the current 3D object.
   */
  traverseAncestors(t) {
    const e = this.parent;
    e !== null && (t(e), e.traverseAncestors(t));
  }
  /**
   * Updates the transformation matrix in local space by computing it from the current
   * position, rotation and scale values.
   */
  updateMatrix() {
    this.matrix.compose(this.position, this.quaternion, this.scale), this.matrixWorldNeedsUpdate = !0;
  }
  /**
   * Updates the transformation matrix in world space of this 3D objects and its descendants.
   *
   * To ensure correct results, this method also recomputes the 3D object's transformation matrix in
   * local space. The computation of the local and world matrix can be controlled with the
   * {@link Object3D#matrixAutoUpdate} and {@link Object3D#matrixWorldAutoUpdate} flags which are both
   * `true` by default.  Set these flags to `false` if you need more control over the update matrix process.
   *
   * @param {boolean} [force=false] - When set to `true`, a recomputation of world matrices is forced even
   * when {@link Object3D#matrixWorldAutoUpdate} is set to `false`.
   */
  updateMatrixWorld(t) {
    this.matrixAutoUpdate && this.updateMatrix(), (this.matrixWorldNeedsUpdate || t) && (this.matrixWorldAutoUpdate === !0 && (this.parent === null ? this.matrixWorld.copy(this.matrix) : this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix)), this.matrixWorldNeedsUpdate = !1, t = !0);
    const e = this.children;
    for (let n = 0, r = e.length; n < r; n++)
      e[n].updateMatrixWorld(t);
  }
  /**
   * An alternative version of {@link Object3D#updateMatrixWorld} with more control over the
   * update of ancestor and descendant nodes.
   *
   * @param {boolean} [updateParents=false] Whether ancestor nodes should be updated or not.
   * @param {boolean} [updateChildren=false] Whether descendant nodes should be updated or not.
   */
  updateWorldMatrix(t, e) {
    const n = this.parent;
    if (t === !0 && n !== null && n.updateWorldMatrix(!0, !1), this.matrixAutoUpdate && this.updateMatrix(), this.matrixWorldAutoUpdate === !0 && (this.parent === null ? this.matrixWorld.copy(this.matrix) : this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix)), e === !0) {
      const r = this.children;
      for (let s = 0, o = r.length; s < o; s++)
        r[s].updateWorldMatrix(!1, !0);
    }
  }
  /**
   * Serializes the 3D object into JSON.
   *
   * @param {?(Object|string)} meta - An optional value holding meta information about the serialization.
   * @return {Object} A JSON object representing the serialized 3D object.
   * @see {@link ObjectLoader#parse}
   */
  toJSON(t) {
    const e = t === void 0 || typeof t == "string", n = {};
    e && (t = {
      geometries: {},
      materials: {},
      textures: {},
      images: {},
      shapes: {},
      skeletons: {},
      animations: {},
      nodes: {}
    }, n.metadata = {
      version: 4.7,
      type: "Object",
      generator: "Object3D.toJSON"
    });
    const r = {};
    r.uuid = this.uuid, r.type = this.type, this.name !== "" && (r.name = this.name), this.castShadow === !0 && (r.castShadow = !0), this.receiveShadow === !0 && (r.receiveShadow = !0), this.visible === !1 && (r.visible = !1), this.frustumCulled === !1 && (r.frustumCulled = !1), this.renderOrder !== 0 && (r.renderOrder = this.renderOrder), Object.keys(this.userData).length > 0 && (r.userData = this.userData), r.layers = this.layers.mask, r.matrix = this.matrix.toArray(), r.up = this.up.toArray(), this.matrixAutoUpdate === !1 && (r.matrixAutoUpdate = !1), this.isInstancedMesh && (r.type = "InstancedMesh", r.count = this.count, r.instanceMatrix = this.instanceMatrix.toJSON(), this.instanceColor !== null && (r.instanceColor = this.instanceColor.toJSON())), this.isBatchedMesh && (r.type = "BatchedMesh", r.perObjectFrustumCulled = this.perObjectFrustumCulled, r.sortObjects = this.sortObjects, r.drawRanges = this._drawRanges, r.reservedRanges = this._reservedRanges, r.geometryInfo = this._geometryInfo.map((a) => ({
      ...a,
      boundingBox: a.boundingBox ? a.boundingBox.toJSON() : void 0,
      boundingSphere: a.boundingSphere ? a.boundingSphere.toJSON() : void 0
    })), r.instanceInfo = this._instanceInfo.map((a) => ({ ...a })), r.availableInstanceIds = this._availableInstanceIds.slice(), r.availableGeometryIds = this._availableGeometryIds.slice(), r.nextIndexStart = this._nextIndexStart, r.nextVertexStart = this._nextVertexStart, r.geometryCount = this._geometryCount, r.maxInstanceCount = this._maxInstanceCount, r.maxVertexCount = this._maxVertexCount, r.maxIndexCount = this._maxIndexCount, r.geometryInitialized = this._geometryInitialized, r.matricesTexture = this._matricesTexture.toJSON(t), r.indirectTexture = this._indirectTexture.toJSON(t), this._colorsTexture !== null && (r.colorsTexture = this._colorsTexture.toJSON(t)), this.boundingSphere !== null && (r.boundingSphere = this.boundingSphere.toJSON()), this.boundingBox !== null && (r.boundingBox = this.boundingBox.toJSON()));
    function s(a, c) {
      return a[c.uuid] === void 0 && (a[c.uuid] = c.toJSON(t)), c.uuid;
    }
    if (this.isScene)
      this.background && (this.background.isColor ? r.background = this.background.toJSON() : this.background.isTexture && (r.background = this.background.toJSON(t).uuid)), this.environment && this.environment.isTexture && this.environment.isRenderTargetTexture !== !0 && (r.environment = this.environment.toJSON(t).uuid);
    else if (this.isMesh || this.isLine || this.isPoints) {
      r.geometry = s(t.geometries, this.geometry);
      const a = this.geometry.parameters;
      if (a !== void 0 && a.shapes !== void 0) {
        const c = a.shapes;
        if (Array.isArray(c))
          for (let l = 0, h = c.length; l < h; l++) {
            const u = c[l];
            s(t.shapes, u);
          }
        else
          s(t.shapes, c);
      }
    }
    if (this.isSkinnedMesh && (r.bindMode = this.bindMode, r.bindMatrix = this.bindMatrix.toArray(), this.skeleton !== void 0 && (s(t.skeletons, this.skeleton), r.skeleton = this.skeleton.uuid)), this.material !== void 0)
      if (Array.isArray(this.material)) {
        const a = [];
        for (let c = 0, l = this.material.length; c < l; c++)
          a.push(s(t.materials, this.material[c]));
        r.material = a;
      } else
        r.material = s(t.materials, this.material);
    if (this.children.length > 0) {
      r.children = [];
      for (let a = 0; a < this.children.length; a++)
        r.children.push(this.children[a].toJSON(t).object);
    }
    if (this.animations.length > 0) {
      r.animations = [];
      for (let a = 0; a < this.animations.length; a++) {
        const c = this.animations[a];
        r.animations.push(s(t.animations, c));
      }
    }
    if (e) {
      const a = o(t.geometries), c = o(t.materials), l = o(t.textures), h = o(t.images), u = o(t.shapes), f = o(t.skeletons), p = o(t.animations), g = o(t.nodes);
      a.length > 0 && (n.geometries = a), c.length > 0 && (n.materials = c), l.length > 0 && (n.textures = l), h.length > 0 && (n.images = h), u.length > 0 && (n.shapes = u), f.length > 0 && (n.skeletons = f), p.length > 0 && (n.animations = p), g.length > 0 && (n.nodes = g);
    }
    return n.object = r, n;
    function o(a) {
      const c = [];
      for (const l in a) {
        const h = a[l];
        delete h.metadata, c.push(h);
      }
      return c;
    }
  }
  /**
   * Returns a new 3D object with copied values from this instance.
   *
   * @param {boolean} [recursive=true] - When set to `true`, descendants of the 3D object are also cloned.
   * @return {Object3D} A clone of this instance.
   */
  clone(t) {
    return new this.constructor().copy(this, t);
  }
  /**
   * Copies the values of the given 3D object to this instance.
   *
   * @param {Object3D} source - The 3D object to copy.
   * @param {boolean} [recursive=true] - When set to `true`, descendants of the 3D object are cloned.
   * @return {Object3D} A reference to this instance.
   */
  copy(t, e = !0) {
    if (this.name = t.name, this.up.copy(t.up), this.position.copy(t.position), this.rotation.order = t.rotation.order, this.quaternion.copy(t.quaternion), this.scale.copy(t.scale), this.matrix.copy(t.matrix), this.matrixWorld.copy(t.matrixWorld), this.matrixAutoUpdate = t.matrixAutoUpdate, this.matrixWorldAutoUpdate = t.matrixWorldAutoUpdate, this.matrixWorldNeedsUpdate = t.matrixWorldNeedsUpdate, this.layers.mask = t.layers.mask, this.visible = t.visible, this.castShadow = t.castShadow, this.receiveShadow = t.receiveShadow, this.frustumCulled = t.frustumCulled, this.renderOrder = t.renderOrder, this.animations = t.animations.slice(), this.userData = JSON.parse(JSON.stringify(t.userData)), e === !0)
      for (let n = 0; n < t.children.length; n++) {
        const r = t.children[n];
        this.add(r.clone());
      }
    return this;
  }
}
me.DEFAULT_UP = /* @__PURE__ */ new U(0, 1, 0);
me.DEFAULT_MATRIX_AUTO_UPDATE = !0;
me.DEFAULT_MATRIX_WORLD_AUTO_UPDATE = !0;
const qe = /* @__PURE__ */ new U(), ln = /* @__PURE__ */ new U(), rs = /* @__PURE__ */ new U(), hn = /* @__PURE__ */ new U(), ni = /* @__PURE__ */ new U(), ii = /* @__PURE__ */ new U(), Ea = /* @__PURE__ */ new U(), ss = /* @__PURE__ */ new U(), os = /* @__PURE__ */ new U(), as = /* @__PURE__ */ new U(), cs = /* @__PURE__ */ new ae(), ls = /* @__PURE__ */ new ae(), hs = /* @__PURE__ */ new ae();
class Ye {
  /**
   * Constructs a new triangle.
   *
   * @param {Vector3} [a=(0,0,0)] - The first corner of the triangle.
   * @param {Vector3} [b=(0,0,0)] - The second corner of the triangle.
   * @param {Vector3} [c=(0,0,0)] - The third corner of the triangle.
   */
  constructor(t = new U(), e = new U(), n = new U()) {
    this.a = t, this.b = e, this.c = n;
  }
  /**
   * Computes the normal vector of a triangle.
   *
   * @param {Vector3} a - The first corner of the triangle.
   * @param {Vector3} b - The second corner of the triangle.
   * @param {Vector3} c - The third corner of the triangle.
   * @param {Vector3} target - The target vector that is used to store the method's result.
   * @return {Vector3} The triangle's normal.
   */
  static getNormal(t, e, n, r) {
    r.subVectors(n, e), qe.subVectors(t, e), r.cross(qe);
    const s = r.lengthSq();
    return s > 0 ? r.multiplyScalar(1 / Math.sqrt(s)) : r.set(0, 0, 0);
  }
  /**
   * Computes a barycentric coordinates from the given vector.
   * Returns `null` if the triangle is degenerate.
   *
   * @param {Vector3} point - A point in 3D space.
   * @param {Vector3} a - The first corner of the triangle.
   * @param {Vector3} b - The second corner of the triangle.
   * @param {Vector3} c - The third corner of the triangle.
   * @param {Vector3} target - The target vector that is used to store the method's result.
   * @return {?Vector3} The barycentric coordinates for the given point
   */
  static getBarycoord(t, e, n, r, s) {
    qe.subVectors(r, e), ln.subVectors(n, e), rs.subVectors(t, e);
    const o = qe.dot(qe), a = qe.dot(ln), c = qe.dot(rs), l = ln.dot(ln), h = ln.dot(rs), u = o * l - a * a;
    if (u === 0)
      return s.set(0, 0, 0), null;
    const f = 1 / u, p = (l * c - a * h) * f, g = (o * h - a * c) * f;
    return s.set(1 - p - g, g, p);
  }
  /**
   * Returns `true` if the given point, when projected onto the plane of the
   * triangle, lies within the triangle.
   *
   * @param {Vector3} point - The point in 3D space to test.
   * @param {Vector3} a - The first corner of the triangle.
   * @param {Vector3} b - The second corner of the triangle.
   * @param {Vector3} c - The third corner of the triangle.
   * @return {boolean} Whether the given point, when projected onto the plane of the
   * triangle, lies within the triangle or not.
   */
  static containsPoint(t, e, n, r) {
    return this.getBarycoord(t, e, n, r, hn) === null ? !1 : hn.x >= 0 && hn.y >= 0 && hn.x + hn.y <= 1;
  }
  /**
   * Computes the value barycentrically interpolated for the given point on the
   * triangle. Returns `null` if the triangle is degenerate.
   *
   * @param {Vector3} point - Position of interpolated point.
   * @param {Vector3} p1 - The first corner of the triangle.
   * @param {Vector3} p2 - The second corner of the triangle.
   * @param {Vector3} p3 - The third corner of the triangle.
   * @param {Vector3} v1 - Value to interpolate of first vertex.
   * @param {Vector3} v2 - Value to interpolate of second vertex.
   * @param {Vector3} v3 - Value to interpolate of third vertex.
   * @param {Vector3} target - The target vector that is used to store the method's result.
   * @return {?Vector3} The interpolated value.
   */
  static getInterpolation(t, e, n, r, s, o, a, c) {
    return this.getBarycoord(t, e, n, r, hn) === null ? (c.x = 0, c.y = 0, "z" in c && (c.z = 0), "w" in c && (c.w = 0), null) : (c.setScalar(0), c.addScaledVector(s, hn.x), c.addScaledVector(o, hn.y), c.addScaledVector(a, hn.z), c);
  }
  /**
   * Computes the value barycentrically interpolated for the given attribute and indices.
   *
   * @param {BufferAttribute} attr - The attribute to interpolate.
   * @param {number} i1 - Index of first vertex.
   * @param {number} i2 - Index of second vertex.
   * @param {number} i3 - Index of third vertex.
   * @param {Vector3} barycoord - The barycoordinate value to use to interpolate.
   * @param {Vector3} target - The target vector that is used to store the method's result.
   * @return {Vector3} The interpolated attribute value.
   */
  static getInterpolatedAttribute(t, e, n, r, s, o) {
    return cs.setScalar(0), ls.setScalar(0), hs.setScalar(0), cs.fromBufferAttribute(t, e), ls.fromBufferAttribute(t, n), hs.fromBufferAttribute(t, r), o.setScalar(0), o.addScaledVector(cs, s.x), o.addScaledVector(ls, s.y), o.addScaledVector(hs, s.z), o;
  }
  /**
   * Returns `true` if the triangle is oriented towards the given direction.
   *
   * @param {Vector3} a - The first corner of the triangle.
   * @param {Vector3} b - The second corner of the triangle.
   * @param {Vector3} c - The third corner of the triangle.
   * @param {Vector3} direction - The (normalized) direction vector.
   * @return {boolean} Whether the triangle is oriented towards the given direction or not.
   */
  static isFrontFacing(t, e, n, r) {
    return qe.subVectors(n, e), ln.subVectors(t, e), qe.cross(ln).dot(r) < 0;
  }
  /**
   * Sets the triangle's vertices by copying the given values.
   *
   * @param {Vector3} a - The first corner of the triangle.
   * @param {Vector3} b - The second corner of the triangle.
   * @param {Vector3} c - The third corner of the triangle.
   * @return {Triangle} A reference to this triangle.
   */
  set(t, e, n) {
    return this.a.copy(t), this.b.copy(e), this.c.copy(n), this;
  }
  /**
   * Sets the triangle's vertices by copying the given array values.
   *
   * @param {Array<Vector3>} points - An array with 3D points.
   * @param {number} i0 - The array index representing the first corner of the triangle.
   * @param {number} i1 - The array index representing the second corner of the triangle.
   * @param {number} i2 - The array index representing the third corner of the triangle.
   * @return {Triangle} A reference to this triangle.
   */
  setFromPointsAndIndices(t, e, n, r) {
    return this.a.copy(t[e]), this.b.copy(t[n]), this.c.copy(t[r]), this;
  }
  /**
   * Sets the triangle's vertices by copying the given attribute values.
   *
   * @param {BufferAttribute} attribute - A buffer attribute with 3D points data.
   * @param {number} i0 - The attribute index representing the first corner of the triangle.
   * @param {number} i1 - The attribute index representing the second corner of the triangle.
   * @param {number} i2 - The attribute index representing the third corner of the triangle.
   * @return {Triangle} A reference to this triangle.
   */
  setFromAttributeAndIndices(t, e, n, r) {
    return this.a.fromBufferAttribute(t, e), this.b.fromBufferAttribute(t, n), this.c.fromBufferAttribute(t, r), this;
  }
  /**
   * Returns a new triangle with copied values from this instance.
   *
   * @return {Triangle} A clone of this instance.
   */
  clone() {
    return new this.constructor().copy(this);
  }
  /**
   * Copies the values of the given triangle to this instance.
   *
   * @param {Triangle} triangle - The triangle to copy.
   * @return {Triangle} A reference to this triangle.
   */
  copy(t) {
    return this.a.copy(t.a), this.b.copy(t.b), this.c.copy(t.c), this;
  }
  /**
   * Computes the area of the triangle.
   *
   * @return {number} The triangle's area.
   */
  getArea() {
    return qe.subVectors(this.c, this.b), ln.subVectors(this.a, this.b), qe.cross(ln).length() * 0.5;
  }
  /**
   * Computes the midpoint of the triangle.
   *
   * @param {Vector3} target - The target vector that is used to store the method's result.
   * @return {Vector3} The triangle's midpoint.
   */
  getMidpoint(t) {
    return t.addVectors(this.a, this.b).add(this.c).multiplyScalar(1 / 3);
  }
  /**
   * Computes the normal of the triangle.
   *
   * @param {Vector3} target - The target vector that is used to store the method's result.
   * @return {Vector3} The triangle's normal.
   */
  getNormal(t) {
    return Ye.getNormal(this.a, this.b, this.c, t);
  }
  /**
   * Computes a plane the triangle lies within.
   *
   * @param {Plane} target - The target vector that is used to store the method's result.
   * @return {Plane} The plane the triangle lies within.
   */
  getPlane(t) {
    return t.setFromCoplanarPoints(this.a, this.b, this.c);
  }
  /**
   * Computes a barycentric coordinates from the given vector.
   * Returns `null` if the triangle is degenerate.
   *
   * @param {Vector3} point - A point in 3D space.
   * @param {Vector3} target - The target vector that is used to store the method's result.
   * @return {?Vector3} The barycentric coordinates for the given point
   */
  getBarycoord(t, e) {
    return Ye.getBarycoord(t, this.a, this.b, this.c, e);
  }
  /**
   * Computes the value barycentrically interpolated for the given point on the
   * triangle. Returns `null` if the triangle is degenerate.
   *
   * @param {Vector3} point - Position of interpolated point.
   * @param {Vector3} v1 - Value to interpolate of first vertex.
   * @param {Vector3} v2 - Value to interpolate of second vertex.
   * @param {Vector3} v3 - Value to interpolate of third vertex.
   * @param {Vector3} target - The target vector that is used to store the method's result.
   * @return {?Vector3} The interpolated value.
   */
  getInterpolation(t, e, n, r, s) {
    return Ye.getInterpolation(t, this.a, this.b, this.c, e, n, r, s);
  }
  /**
   * Returns `true` if the given point, when projected onto the plane of the
   * triangle, lies within the triangle.
   *
   * @param {Vector3} point - The point in 3D space to test.
   * @return {boolean} Whether the given point, when projected onto the plane of the
   * triangle, lies within the triangle or not.
   */
  containsPoint(t) {
    return Ye.containsPoint(t, this.a, this.b, this.c);
  }
  /**
   * Returns `true` if the triangle is oriented towards the given direction.
   *
   * @param {Vector3} direction - The (normalized) direction vector.
   * @return {boolean} Whether the triangle is oriented towards the given direction or not.
   */
  isFrontFacing(t) {
    return Ye.isFrontFacing(this.a, this.b, this.c, t);
  }
  /**
   * Returns `true` if this triangle intersects with the given box.
   *
   * @param {Box3} box - The box to intersect.
   * @return {boolean} Whether this triangle intersects with the given box or not.
   */
  intersectsBox(t) {
    return t.intersectsTriangle(this);
  }
  /**
   * Returns the closest point on the triangle to the given point.
   *
   * @param {Vector3} p - The point to compute the closest point for.
   * @param {Vector3} target - The target vector that is used to store the method's result.
   * @return {Vector3} The closest point on the triangle.
   */
  closestPointToPoint(t, e) {
    const n = this.a, r = this.b, s = this.c;
    let o, a;
    ni.subVectors(r, n), ii.subVectors(s, n), ss.subVectors(t, n);
    const c = ni.dot(ss), l = ii.dot(ss);
    if (c <= 0 && l <= 0)
      return e.copy(n);
    os.subVectors(t, r);
    const h = ni.dot(os), u = ii.dot(os);
    if (h >= 0 && u <= h)
      return e.copy(r);
    const f = c * u - h * l;
    if (f <= 0 && c >= 0 && h <= 0)
      return o = c / (c - h), e.copy(n).addScaledVector(ni, o);
    as.subVectors(t, s);
    const p = ni.dot(as), g = ii.dot(as);
    if (g >= 0 && p <= g)
      return e.copy(s);
    const x = p * l - c * g;
    if (x <= 0 && l >= 0 && g <= 0)
      return a = l / (l - g), e.copy(n).addScaledVector(ii, a);
    const m = h * g - p * u;
    if (m <= 0 && u - h >= 0 && p - g >= 0)
      return Ea.subVectors(s, r), a = (u - h) / (u - h + (p - g)), e.copy(r).addScaledVector(Ea, a);
    const d = 1 / (m + x + f);
    return o = x * d, a = f * d, e.copy(n).addScaledVector(ni, o).addScaledVector(ii, a);
  }
  /**
   * Returns `true` if this triangle is equal with the given one.
   *
   * @param {Triangle} triangle - The triangle to test for equality.
   * @return {boolean} Whether this triangle is equal with the given one.
   */
  equals(t) {
    return t.a.equals(this.a) && t.b.equals(this.b) && t.c.equals(this.c);
  }
}
const Ic = {
  aliceblue: 15792383,
  antiquewhite: 16444375,
  aqua: 65535,
  aquamarine: 8388564,
  azure: 15794175,
  beige: 16119260,
  bisque: 16770244,
  black: 0,
  blanchedalmond: 16772045,
  blue: 255,
  blueviolet: 9055202,
  brown: 10824234,
  burlywood: 14596231,
  cadetblue: 6266528,
  chartreuse: 8388352,
  chocolate: 13789470,
  coral: 16744272,
  cornflowerblue: 6591981,
  cornsilk: 16775388,
  crimson: 14423100,
  cyan: 65535,
  darkblue: 139,
  darkcyan: 35723,
  darkgoldenrod: 12092939,
  darkgray: 11119017,
  darkgreen: 25600,
  darkgrey: 11119017,
  darkkhaki: 12433259,
  darkmagenta: 9109643,
  darkolivegreen: 5597999,
  darkorange: 16747520,
  darkorchid: 10040012,
  darkred: 9109504,
  darksalmon: 15308410,
  darkseagreen: 9419919,
  darkslateblue: 4734347,
  darkslategray: 3100495,
  darkslategrey: 3100495,
  darkturquoise: 52945,
  darkviolet: 9699539,
  deeppink: 16716947,
  deepskyblue: 49151,
  dimgray: 6908265,
  dimgrey: 6908265,
  dodgerblue: 2003199,
  firebrick: 11674146,
  floralwhite: 16775920,
  forestgreen: 2263842,
  fuchsia: 16711935,
  gainsboro: 14474460,
  ghostwhite: 16316671,
  gold: 16766720,
  goldenrod: 14329120,
  gray: 8421504,
  green: 32768,
  greenyellow: 11403055,
  grey: 8421504,
  honeydew: 15794160,
  hotpink: 16738740,
  indianred: 13458524,
  indigo: 4915330,
  ivory: 16777200,
  khaki: 15787660,
  lavender: 15132410,
  lavenderblush: 16773365,
  lawngreen: 8190976,
  lemonchiffon: 16775885,
  lightblue: 11393254,
  lightcoral: 15761536,
  lightcyan: 14745599,
  lightgoldenrodyellow: 16448210,
  lightgray: 13882323,
  lightgreen: 9498256,
  lightgrey: 13882323,
  lightpink: 16758465,
  lightsalmon: 16752762,
  lightseagreen: 2142890,
  lightskyblue: 8900346,
  lightslategray: 7833753,
  lightslategrey: 7833753,
  lightsteelblue: 11584734,
  lightyellow: 16777184,
  lime: 65280,
  limegreen: 3329330,
  linen: 16445670,
  magenta: 16711935,
  maroon: 8388608,
  mediumaquamarine: 6737322,
  mediumblue: 205,
  mediumorchid: 12211667,
  mediumpurple: 9662683,
  mediumseagreen: 3978097,
  mediumslateblue: 8087790,
  mediumspringgreen: 64154,
  mediumturquoise: 4772300,
  mediumvioletred: 13047173,
  midnightblue: 1644912,
  mintcream: 16121850,
  mistyrose: 16770273,
  moccasin: 16770229,
  navajowhite: 16768685,
  navy: 128,
  oldlace: 16643558,
  olive: 8421376,
  olivedrab: 7048739,
  orange: 16753920,
  orangered: 16729344,
  orchid: 14315734,
  palegoldenrod: 15657130,
  palegreen: 10025880,
  paleturquoise: 11529966,
  palevioletred: 14381203,
  papayawhip: 16773077,
  peachpuff: 16767673,
  peru: 13468991,
  pink: 16761035,
  plum: 14524637,
  powderblue: 11591910,
  purple: 8388736,
  rebeccapurple: 6697881,
  red: 16711680,
  rosybrown: 12357519,
  royalblue: 4286945,
  saddlebrown: 9127187,
  salmon: 16416882,
  sandybrown: 16032864,
  seagreen: 3050327,
  seashell: 16774638,
  sienna: 10506797,
  silver: 12632256,
  skyblue: 8900331,
  slateblue: 6970061,
  slategray: 7372944,
  slategrey: 7372944,
  snow: 16775930,
  springgreen: 65407,
  steelblue: 4620980,
  tan: 13808780,
  teal: 32896,
  thistle: 14204888,
  tomato: 16737095,
  turquoise: 4251856,
  violet: 15631086,
  wheat: 16113331,
  white: 16777215,
  whitesmoke: 16119285,
  yellow: 16776960,
  yellowgreen: 10145074
}, Mn = { h: 0, s: 0, l: 0 }, ar = { h: 0, s: 0, l: 0 };
function us(i, t, e) {
  return e < 0 && (e += 1), e > 1 && (e -= 1), e < 1 / 6 ? i + (t - i) * 6 * e : e < 1 / 2 ? t : e < 2 / 3 ? i + (t - i) * 6 * (2 / 3 - e) : i;
}
class Xt {
  /**
   * Constructs a new color.
   *
   * Note that standard method of specifying color in three.js is with a hexadecimal triplet,
   * and that method is used throughout the rest of the documentation.
   *
   * @param {(number|string|Color)} [r] - The red component of the color. If `g` and `b` are
   * not provided, it can be hexadecimal triplet, a CSS-style string or another `Color` instance.
   * @param {number} [g] - The green component.
   * @param {number} [b] - The blue component.
   */
  constructor(t, e, n) {
    return this.isColor = !0, this.r = 1, this.g = 1, this.b = 1, this.set(t, e, n);
  }
  /**
   * Sets the colors's components from the given values.
   *
   * @param {(number|string|Color)} [r] - The red component of the color. If `g` and `b` are
   * not provided, it can be hexadecimal triplet, a CSS-style string or another `Color` instance.
   * @param {number} [g] - The green component.
   * @param {number} [b] - The blue component.
   * @return {Color} A reference to this color.
   */
  set(t, e, n) {
    if (e === void 0 && n === void 0) {
      const r = t;
      r && r.isColor ? this.copy(r) : typeof r == "number" ? this.setHex(r) : typeof r == "string" && this.setStyle(r);
    } else
      this.setRGB(t, e, n);
    return this;
  }
  /**
   * Sets the colors's components to the given scalar value.
   *
   * @param {number} scalar - The scalar value.
   * @return {Color} A reference to this color.
   */
  setScalar(t) {
    return this.r = t, this.g = t, this.b = t, this;
  }
  /**
   * Sets this color from a hexadecimal value.
   *
   * @param {number} hex - The hexadecimal value.
   * @param {string} [colorSpace=SRGBColorSpace] - The color space.
   * @return {Color} A reference to this color.
   */
  setHex(t, e = we) {
    return t = Math.floor(t), this.r = (t >> 16 & 255) / 255, this.g = (t >> 8 & 255) / 255, this.b = (t & 255) / 255, jt.colorSpaceToWorking(this, e), this;
  }
  /**
   * Sets this color from RGB values.
   *
   * @param {number} r - Red channel value between `0.0` and `1.0`.
   * @param {number} g - Green channel value between `0.0` and `1.0`.
   * @param {number} b - Blue channel value between `0.0` and `1.0`.
   * @param {string} [colorSpace=ColorManagement.workingColorSpace] - The color space.
   * @return {Color} A reference to this color.
   */
  setRGB(t, e, n, r = jt.workingColorSpace) {
    return this.r = t, this.g = e, this.b = n, jt.colorSpaceToWorking(this, r), this;
  }
  /**
   * Sets this color from RGB values.
   *
   * @param {number} h - Hue value between `0.0` and `1.0`.
   * @param {number} s - Saturation value between `0.0` and `1.0`.
   * @param {number} l - Lightness value between `0.0` and `1.0`.
   * @param {string} [colorSpace=ColorManagement.workingColorSpace] - The color space.
   * @return {Color} A reference to this color.
   */
  setHSL(t, e, n, r = jt.workingColorSpace) {
    if (t = eh(t, 1), e = Gt(e, 0, 1), n = Gt(n, 0, 1), e === 0)
      this.r = this.g = this.b = n;
    else {
      const s = n <= 0.5 ? n * (1 + e) : n + e - n * e, o = 2 * n - s;
      this.r = us(o, s, t + 1 / 3), this.g = us(o, s, t), this.b = us(o, s, t - 1 / 3);
    }
    return jt.colorSpaceToWorking(this, r), this;
  }
  /**
   * Sets this color from a CSS-style string. For example, `rgb(250, 0,0)`,
   * `rgb(100%, 0%, 0%)`, `hsl(0, 100%, 50%)`, `#ff0000`, `#f00`, or `red` ( or
   * any [X11 color name]{@link https://en.wikipedia.org/wiki/X11_color_names#Color_name_chart} -
   * all 140 color names are supported).
   *
   * @param {string} style - Color as a CSS-style string.
   * @param {string} [colorSpace=SRGBColorSpace] - The color space.
   * @return {Color} A reference to this color.
   */
  setStyle(t, e = we) {
    function n(s) {
      s !== void 0 && parseFloat(s) < 1 && console.warn("THREE.Color: Alpha component of " + t + " will be ignored.");
    }
    let r;
    if (r = /^(\w+)\(([^\)]*)\)/.exec(t)) {
      let s;
      const o = r[1], a = r[2];
      switch (o) {
        case "rgb":
        case "rgba":
          if (s = /^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))
            return n(s[4]), this.setRGB(
              Math.min(255, parseInt(s[1], 10)) / 255,
              Math.min(255, parseInt(s[2], 10)) / 255,
              Math.min(255, parseInt(s[3], 10)) / 255,
              e
            );
          if (s = /^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))
            return n(s[4]), this.setRGB(
              Math.min(100, parseInt(s[1], 10)) / 100,
              Math.min(100, parseInt(s[2], 10)) / 100,
              Math.min(100, parseInt(s[3], 10)) / 100,
              e
            );
          break;
        case "hsl":
        case "hsla":
          if (s = /^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))
            return n(s[4]), this.setHSL(
              parseFloat(s[1]) / 360,
              parseFloat(s[2]) / 100,
              parseFloat(s[3]) / 100,
              e
            );
          break;
        default:
          console.warn("THREE.Color: Unknown color model " + t);
      }
    } else if (r = /^\#([A-Fa-f\d]+)$/.exec(t)) {
      const s = r[1], o = s.length;
      if (o === 3)
        return this.setRGB(
          parseInt(s.charAt(0), 16) / 15,
          parseInt(s.charAt(1), 16) / 15,
          parseInt(s.charAt(2), 16) / 15,
          e
        );
      if (o === 6)
        return this.setHex(parseInt(s, 16), e);
      console.warn("THREE.Color: Invalid hex color " + t);
    } else if (t && t.length > 0)
      return this.setColorName(t, e);
    return this;
  }
  /**
   * Sets this color from a color name. Faster than {@link Color#setStyle} if
   * you don't need the other CSS-style formats.
   *
   * For convenience, the list of names is exposed in `Color.NAMES` as a hash.
   * ```js
   * Color.NAMES.aliceblue // returns 0xF0F8FF
   * ```
   *
   * @param {string} style - The color name.
   * @param {string} [colorSpace=SRGBColorSpace] - The color space.
   * @return {Color} A reference to this color.
   */
  setColorName(t, e = we) {
    const n = Ic[t.toLowerCase()];
    return n !== void 0 ? this.setHex(n, e) : console.warn("THREE.Color: Unknown color " + t), this;
  }
  /**
   * Returns a new color with copied values from this instance.
   *
   * @return {Color} A clone of this instance.
   */
  clone() {
    return new this.constructor(this.r, this.g, this.b);
  }
  /**
   * Copies the values of the given color to this instance.
   *
   * @param {Color} color - The color to copy.
   * @return {Color} A reference to this color.
   */
  copy(t) {
    return this.r = t.r, this.g = t.g, this.b = t.b, this;
  }
  /**
   * Copies the given color into this color, and then converts this color from
   * `SRGBColorSpace` to `LinearSRGBColorSpace`.
   *
   * @param {Color} color - The color to copy/convert.
   * @return {Color} A reference to this color.
   */
  copySRGBToLinear(t) {
    return this.r = pn(t.r), this.g = pn(t.g), this.b = pn(t.b), this;
  }
  /**
   * Copies the given color into this color, and then converts this color from
   * `LinearSRGBColorSpace` to `SRGBColorSpace`.
   *
   * @param {Color} color - The color to copy/convert.
   * @return {Color} A reference to this color.
   */
  copyLinearToSRGB(t) {
    return this.r = gi(t.r), this.g = gi(t.g), this.b = gi(t.b), this;
  }
  /**
   * Converts this color from `SRGBColorSpace` to `LinearSRGBColorSpace`.
   *
   * @return {Color} A reference to this color.
   */
  convertSRGBToLinear() {
    return this.copySRGBToLinear(this), this;
  }
  /**
   * Converts this color from `LinearSRGBColorSpace` to `SRGBColorSpace`.
   *
   * @return {Color} A reference to this color.
   */
  convertLinearToSRGB() {
    return this.copyLinearToSRGB(this), this;
  }
  /**
   * Returns the hexadecimal value of this color.
   *
   * @param {string} [colorSpace=SRGBColorSpace] - The color space.
   * @return {number} The hexadecimal value.
   */
  getHex(t = we) {
    return jt.workingToColorSpace(Se.copy(this), t), Math.round(Gt(Se.r * 255, 0, 255)) * 65536 + Math.round(Gt(Se.g * 255, 0, 255)) * 256 + Math.round(Gt(Se.b * 255, 0, 255));
  }
  /**
   * Returns the hexadecimal value of this color as a string (for example, 'FFFFFF').
   *
   * @param {string} [colorSpace=SRGBColorSpace] - The color space.
   * @return {string} The hexadecimal value as a string.
   */
  getHexString(t = we) {
    return ("000000" + this.getHex(t).toString(16)).slice(-6);
  }
  /**
   * Converts the colors RGB values into the HSL format and stores them into the
   * given target object.
   *
   * @param {{h:number,s:number,l:number}} target - The target object that is used to store the method's result.
   * @param {string} [colorSpace=ColorManagement.workingColorSpace] - The color space.
   * @return {{h:number,s:number,l:number}} The HSL representation of this color.
   */
  getHSL(t, e = jt.workingColorSpace) {
    jt.workingToColorSpace(Se.copy(this), e);
    const n = Se.r, r = Se.g, s = Se.b, o = Math.max(n, r, s), a = Math.min(n, r, s);
    let c, l;
    const h = (a + o) / 2;
    if (a === o)
      c = 0, l = 0;
    else {
      const u = o - a;
      switch (l = h <= 0.5 ? u / (o + a) : u / (2 - o - a), o) {
        case n:
          c = (r - s) / u + (r < s ? 6 : 0);
          break;
        case r:
          c = (s - n) / u + 2;
          break;
        case s:
          c = (n - r) / u + 4;
          break;
      }
      c /= 6;
    }
    return t.h = c, t.s = l, t.l = h, t;
  }
  /**
   * Returns the RGB values of this color and stores them into the given target object.
   *
   * @param {Color} target - The target color that is used to store the method's result.
   * @param {string} [colorSpace=ColorManagement.workingColorSpace] - The color space.
   * @return {Color} The RGB representation of this color.
   */
  getRGB(t, e = jt.workingColorSpace) {
    return jt.workingToColorSpace(Se.copy(this), e), t.r = Se.r, t.g = Se.g, t.b = Se.b, t;
  }
  /**
   * Returns the value of this color as a CSS style string. Example: `rgb(255,0,0)`.
   *
   * @param {string} [colorSpace=SRGBColorSpace] - The color space.
   * @return {string} The CSS representation of this color.
   */
  getStyle(t = we) {
    jt.workingToColorSpace(Se.copy(this), t);
    const e = Se.r, n = Se.g, r = Se.b;
    return t !== we ? `color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})` : `rgb(${Math.round(e * 255)},${Math.round(n * 255)},${Math.round(r * 255)})`;
  }
  /**
   * Adds the given HSL values to this color's values.
   * Internally, this converts the color's RGB values to HSL, adds HSL
   * and then converts the color back to RGB.
   *
   * @param {number} h - Hue value between `0.0` and `1.0`.
   * @param {number} s - Saturation value between `0.0` and `1.0`.
   * @param {number} l - Lightness value between `0.0` and `1.0`.
   * @return {Color} A reference to this color.
   */
  offsetHSL(t, e, n) {
    return this.getHSL(Mn), this.setHSL(Mn.h + t, Mn.s + e, Mn.l + n);
  }
  /**
   * Adds the RGB values of the given color to the RGB values of this color.
   *
   * @param {Color} color - The color to add.
   * @return {Color} A reference to this color.
   */
  add(t) {
    return this.r += t.r, this.g += t.g, this.b += t.b, this;
  }
  /**
   * Adds the RGB values of the given colors and stores the result in this instance.
   *
   * @param {Color} color1 - The first color.
   * @param {Color} color2 - The second color.
   * @return {Color} A reference to this color.
   */
  addColors(t, e) {
    return this.r = t.r + e.r, this.g = t.g + e.g, this.b = t.b + e.b, this;
  }
  /**
   * Adds the given scalar value to the RGB values of this color.
   *
   * @param {number} s - The scalar to add.
   * @return {Color} A reference to this color.
   */
  addScalar(t) {
    return this.r += t, this.g += t, this.b += t, this;
  }
  /**
   * Subtracts the RGB values of the given color from the RGB values of this color.
   *
   * @param {Color} color - The color to subtract.
   * @return {Color} A reference to this color.
   */
  sub(t) {
    return this.r = Math.max(0, this.r - t.r), this.g = Math.max(0, this.g - t.g), this.b = Math.max(0, this.b - t.b), this;
  }
  /**
   * Multiplies the RGB values of the given color with the RGB values of this color.
   *
   * @param {Color} color - The color to multiply.
   * @return {Color} A reference to this color.
   */
  multiply(t) {
    return this.r *= t.r, this.g *= t.g, this.b *= t.b, this;
  }
  /**
   * Multiplies the given scalar value with the RGB values of this color.
   *
   * @param {number} s - The scalar to multiply.
   * @return {Color} A reference to this color.
   */
  multiplyScalar(t) {
    return this.r *= t, this.g *= t, this.b *= t, this;
  }
  /**
   * Linearly interpolates this color's RGB values toward the RGB values of the
   * given color. The alpha argument can be thought of as the ratio between
   * the two colors, where `0.0` is this color and `1.0` is the first argument.
   *
   * @param {Color} color - The color to converge on.
   * @param {number} alpha - The interpolation factor in the closed interval `[0,1]`.
   * @return {Color} A reference to this color.
   */
  lerp(t, e) {
    return this.r += (t.r - this.r) * e, this.g += (t.g - this.g) * e, this.b += (t.b - this.b) * e, this;
  }
  /**
   * Linearly interpolates between the given colors and stores the result in this instance.
   * The alpha argument can be thought of as the ratio between the two colors, where `0.0`
   * is the first and `1.0` is the second color.
   *
   * @param {Color} color1 - The first color.
   * @param {Color} color2 - The second color.
   * @param {number} alpha - The interpolation factor in the closed interval `[0,1]`.
   * @return {Color} A reference to this color.
   */
  lerpColors(t, e, n) {
    return this.r = t.r + (e.r - t.r) * n, this.g = t.g + (e.g - t.g) * n, this.b = t.b + (e.b - t.b) * n, this;
  }
  /**
   * Linearly interpolates this color's HSL values toward the HSL values of the
   * given color. It differs from {@link Color#lerp} by not interpolating straight
   * from one color to the other, but instead going through all the hues in between
   * those two colors. The alpha argument can be thought of as the ratio between
   * the two colors, where 0.0 is this color and 1.0 is the first argument.
   *
   * @param {Color} color - The color to converge on.
   * @param {number} alpha - The interpolation factor in the closed interval `[0,1]`.
   * @return {Color} A reference to this color.
   */
  lerpHSL(t, e) {
    this.getHSL(Mn), t.getHSL(ar);
    const n = Yr(Mn.h, ar.h, e), r = Yr(Mn.s, ar.s, e), s = Yr(Mn.l, ar.l, e);
    return this.setHSL(n, r, s), this;
  }
  /**
   * Sets the color's RGB components from the given 3D vector.
   *
   * @param {Vector3} v - The vector to set.
   * @return {Color} A reference to this color.
   */
  setFromVector3(t) {
    return this.r = t.x, this.g = t.y, this.b = t.z, this;
  }
  /**
   * Transforms this color with the given 3x3 matrix.
   *
   * @param {Matrix3} m - The matrix.
   * @return {Color} A reference to this color.
   */
  applyMatrix3(t) {
    const e = this.r, n = this.g, r = this.b, s = t.elements;
    return this.r = s[0] * e + s[3] * n + s[6] * r, this.g = s[1] * e + s[4] * n + s[7] * r, this.b = s[2] * e + s[5] * n + s[8] * r, this;
  }
  /**
   * Returns `true` if this color is equal with the given one.
   *
   * @param {Color} c - The color to test for equality.
   * @return {boolean} Whether this bounding color is equal with the given one.
   */
  equals(t) {
    return t.r === this.r && t.g === this.g && t.b === this.b;
  }
  /**
   * Sets this color's RGB components from the given array.
   *
   * @param {Array<number>} array - An array holding the RGB values.
   * @param {number} [offset=0] - The offset into the array.
   * @return {Color} A reference to this color.
   */
  fromArray(t, e = 0) {
    return this.r = t[e], this.g = t[e + 1], this.b = t[e + 2], this;
  }
  /**
   * Writes the RGB components of this color to the given array. If no array is provided,
   * the method returns a new instance.
   *
   * @param {Array<number>} [array=[]] - The target array holding the color components.
   * @param {number} [offset=0] - Index of the first element in the array.
   * @return {Array<number>} The color components.
   */
  toArray(t = [], e = 0) {
    return t[e] = this.r, t[e + 1] = this.g, t[e + 2] = this.b, t;
  }
  /**
   * Sets the components of this color from the given buffer attribute.
   *
   * @param {BufferAttribute} attribute - The buffer attribute holding color data.
   * @param {number} index - The index into the attribute.
   * @return {Color} A reference to this color.
   */
  fromBufferAttribute(t, e) {
    return this.r = t.getX(e), this.g = t.getY(e), this.b = t.getZ(e), this;
  }
  /**
   * This methods defines the serialization result of this class. Returns the color
   * as a hexadecimal value.
   *
   * @return {number} The hexadecimal value.
   */
  toJSON() {
    return this.getHex();
  }
  *[Symbol.iterator]() {
    yield this.r, yield this.g, yield this.b;
  }
}
const Se = /* @__PURE__ */ new Xt();
Xt.NAMES = Ic;
let _h = 0;
class ji extends Wn {
  /**
   * Constructs a new material.
   */
  constructor() {
    super(), this.isMaterial = !0, Object.defineProperty(this, "id", { value: _h++ }), this.uuid = dn(), this.name = "", this.type = "Material", this.blending = mi, this.side = An, this.vertexColors = !1, this.opacity = 1, this.transparent = !1, this.alphaHash = !1, this.blendSrc = Ds, this.blendDst = Ls, this.blendEquation = On, this.blendSrcAlpha = null, this.blendDstAlpha = null, this.blendEquationAlpha = null, this.blendColor = new Xt(0, 0, 0), this.blendAlpha = 0, this.depthFunc = _i, this.depthTest = !0, this.depthWrite = !0, this.stencilWriteMask = 255, this.stencilFunc = ha, this.stencilRef = 0, this.stencilFuncMask = 255, this.stencilFail = Kn, this.stencilZFail = Kn, this.stencilZPass = Kn, this.stencilWrite = !1, this.clippingPlanes = null, this.clipIntersection = !1, this.clipShadows = !1, this.shadowSide = null, this.colorWrite = !0, this.precision = null, this.polygonOffset = !1, this.polygonOffsetFactor = 0, this.polygonOffsetUnits = 0, this.dithering = !1, this.alphaToCoverage = !1, this.premultipliedAlpha = !1, this.forceSinglePass = !1, this.allowOverride = !0, this.visible = !0, this.toneMapped = !0, this.userData = {}, this.version = 0, this._alphaTest = 0;
  }
  /**
   * Sets the alpha value to be used when running an alpha test. The material
   * will not be rendered if the opacity is lower than this value.
   *
   * @type {number}
   * @readonly
   * @default 0
   */
  get alphaTest() {
    return this._alphaTest;
  }
  set alphaTest(t) {
    this._alphaTest > 0 != t > 0 && this.version++, this._alphaTest = t;
  }
  /**
   * An optional callback that is executed immediately before the material is used to render a 3D object.
   *
   * This method can only be used when rendering with {@link WebGLRenderer}.
   *
   * @param {WebGLRenderer} renderer - The renderer.
   * @param {Scene} scene - The scene.
   * @param {Camera} camera - The camera that is used to render the scene.
   * @param {BufferGeometry} geometry - The 3D object's geometry.
   * @param {Object3D} object - The 3D object.
   * @param {Object} group - The geometry group data.
   */
  onBeforeRender() {
  }
  /**
   * An optional callback that is executed immediately before the shader
   * program is compiled. This function is called with the shader source code
   * as a parameter. Useful for the modification of built-in materials.
   *
   * This method can only be used when rendering with {@link WebGLRenderer}. The
   * recommended approach when customizing materials is to use `WebGPURenderer` with the new
   * Node Material system and [TSL]{@link https://github.com/mrdoob/three.js/wiki/Three.js-Shading-Language}.
   *
   * @param {{vertexShader:string,fragmentShader:string,uniforms:Object}} shaderobject - The object holds the uniforms and the vertex and fragment shader source.
   * @param {WebGLRenderer} renderer - A reference to the renderer.
   */
  onBeforeCompile() {
  }
  /**
   * In case {@link Material#onBeforeCompile} is used, this callback can be used to identify
   * values of settings used in `onBeforeCompile()`, so three.js can reuse a cached
   * shader or recompile the shader for this material as needed.
   *
   * This method can only be used when rendering with {@link WebGLRenderer}.
   *
   * @return {string} The custom program cache key.
   */
  customProgramCacheKey() {
    return this.onBeforeCompile.toString();
  }
  /**
   * This method can be used to set default values from parameter objects.
   * It is a generic implementation so it can be used with different types
   * of materials.
   *
   * @param {Object} [values] - The material values to set.
   */
  setValues(t) {
    if (t !== void 0)
      for (const e in t) {
        const n = t[e];
        if (n === void 0) {
          console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);
          continue;
        }
        const r = this[e];
        if (r === void 0) {
          console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);
          continue;
        }
        r && r.isColor ? r.set(n) : r && r.isVector3 && n && n.isVector3 ? r.copy(n) : this[e] = n;
      }
  }
  /**
   * Serializes the material into JSON.
   *
   * @param {?(Object|string)} meta - An optional value holding meta information about the serialization.
   * @return {Object} A JSON object representing the serialized material.
   * @see {@link ObjectLoader#parse}
   */
  toJSON(t) {
    const e = t === void 0 || typeof t == "string";
    e && (t = {
      textures: {},
      images: {}
    });
    const n = {
      metadata: {
        version: 4.7,
        type: "Material",
        generator: "Material.toJSON"
      }
    };
    n.uuid = this.uuid, n.type = this.type, this.name !== "" && (n.name = this.name), this.color && this.color.isColor && (n.color = this.color.getHex()), this.roughness !== void 0 && (n.roughness = this.roughness), this.metalness !== void 0 && (n.metalness = this.metalness), this.sheen !== void 0 && (n.sheen = this.sheen), this.sheenColor && this.sheenColor.isColor && (n.sheenColor = this.sheenColor.getHex()), this.sheenRoughness !== void 0 && (n.sheenRoughness = this.sheenRoughness), this.emissive && this.emissive.isColor && (n.emissive = this.emissive.getHex()), this.emissiveIntensity !== void 0 && this.emissiveIntensity !== 1 && (n.emissiveIntensity = this.emissiveIntensity), this.specular && this.specular.isColor && (n.specular = this.specular.getHex()), this.specularIntensity !== void 0 && (n.specularIntensity = this.specularIntensity), this.specularColor && this.specularColor.isColor && (n.specularColor = this.specularColor.getHex()), this.shininess !== void 0 && (n.shininess = this.shininess), this.clearcoat !== void 0 && (n.clearcoat = this.clearcoat), this.clearcoatRoughness !== void 0 && (n.clearcoatRoughness = this.clearcoatRoughness), this.clearcoatMap && this.clearcoatMap.isTexture && (n.clearcoatMap = this.clearcoatMap.toJSON(t).uuid), this.clearcoatRoughnessMap && this.clearcoatRoughnessMap.isTexture && (n.clearcoatRoughnessMap = this.clearcoatRoughnessMap.toJSON(t).uuid), this.clearcoatNormalMap && this.clearcoatNormalMap.isTexture && (n.clearcoatNormalMap = this.clearcoatNormalMap.toJSON(t).uuid, n.clearcoatNormalScale = this.clearcoatNormalScale.toArray()), this.sheenColorMap && this.sheenColorMap.isTexture && (n.sheenColorMap = this.sheenColorMap.toJSON(t).uuid), this.sheenRoughnessMap && this.sheenRoughnessMap.isTexture && (n.sheenRoughnessMap = this.sheenRoughnessMap.toJSON(t).uuid), this.dispersion !== void 0 && (n.dispersion = this.dispersion), this.iridescence !== void 0 && (n.iridescence = this.iridescence), this.iridescenceIOR !== void 0 && (n.iridescenceIOR = this.iridescenceIOR), this.iridescenceThicknessRange !== void 0 && (n.iridescenceThicknessRange = this.iridescenceThicknessRange), this.iridescenceMap && this.iridescenceMap.isTexture && (n.iridescenceMap = this.iridescenceMap.toJSON(t).uuid), this.iridescenceThicknessMap && this.iridescenceThicknessMap.isTexture && (n.iridescenceThicknessMap = this.iridescenceThicknessMap.toJSON(t).uuid), this.anisotropy !== void 0 && (n.anisotropy = this.anisotropy), this.anisotropyRotation !== void 0 && (n.anisotropyRotation = this.anisotropyRotation), this.anisotropyMap && this.anisotropyMap.isTexture && (n.anisotropyMap = this.anisotropyMap.toJSON(t).uuid), this.map && this.map.isTexture && (n.map = this.map.toJSON(t).uuid), this.matcap && this.matcap.isTexture && (n.matcap = this.matcap.toJSON(t).uuid), this.alphaMap && this.alphaMap.isTexture && (n.alphaMap = this.alphaMap.toJSON(t).uuid), this.lightMap && this.lightMap.isTexture && (n.lightMap = this.lightMap.toJSON(t).uuid, n.lightMapIntensity = this.lightMapIntensity), this.aoMap && this.aoMap.isTexture && (n.aoMap = this.aoMap.toJSON(t).uuid, n.aoMapIntensity = this.aoMapIntensity), this.bumpMap && this.bumpMap.isTexture && (n.bumpMap = this.bumpMap.toJSON(t).uuid, n.bumpScale = this.bumpScale), this.normalMap && this.normalMap.isTexture && (n.normalMap = this.normalMap.toJSON(t).uuid, n.normalMapType = this.normalMapType, n.normalScale = this.normalScale.toArray()), this.displacementMap && this.displacementMap.isTexture && (n.displacementMap = this.displacementMap.toJSON(t).uuid, n.displacementScale = this.displacementScale, n.displacementBias = this.displacementBias), this.roughnessMap && this.roughnessMap.isTexture && (n.roughnessMap = this.roughnessMap.toJSON(t).uuid), this.metalnessMap && this.metalnessMap.isTexture && (n.metalnessMap = this.metalnessMap.toJSON(t).uuid), this.emissiveMap && this.emissiveMap.isTexture && (n.emissiveMap = this.emissiveMap.toJSON(t).uuid), this.specularMap && this.specularMap.isTexture && (n.specularMap = this.specularMap.toJSON(t).uuid), this.specularIntensityMap && this.specularIntensityMap.isTexture && (n.specularIntensityMap = this.specularIntensityMap.toJSON(t).uuid), this.specularColorMap && this.specularColorMap.isTexture && (n.specularColorMap = this.specularColorMap.toJSON(t).uuid), this.envMap && this.envMap.isTexture && (n.envMap = this.envMap.toJSON(t).uuid, this.combine !== void 0 && (n.combine = this.combine)), this.envMapRotation !== void 0 && (n.envMapRotation = this.envMapRotation.toArray()), this.envMapIntensity !== void 0 && (n.envMapIntensity = this.envMapIntensity), this.reflectivity !== void 0 && (n.reflectivity = this.reflectivity), this.refractionRatio !== void 0 && (n.refractionRatio = this.refractionRatio), this.gradientMap && this.gradientMap.isTexture && (n.gradientMap = this.gradientMap.toJSON(t).uuid), this.transmission !== void 0 && (n.transmission = this.transmission), this.transmissionMap && this.transmissionMap.isTexture && (n.transmissionMap = this.transmissionMap.toJSON(t).uuid), this.thickness !== void 0 && (n.thickness = this.thickness), this.thicknessMap && this.thicknessMap.isTexture && (n.thicknessMap = this.thicknessMap.toJSON(t).uuid), this.attenuationDistance !== void 0 && this.attenuationDistance !== 1 / 0 && (n.attenuationDistance = this.attenuationDistance), this.attenuationColor !== void 0 && (n.attenuationColor = this.attenuationColor.getHex()), this.size !== void 0 && (n.size = this.size), this.shadowSide !== null && (n.shadowSide = this.shadowSide), this.sizeAttenuation !== void 0 && (n.sizeAttenuation = this.sizeAttenuation), this.blending !== mi && (n.blending = this.blending), this.side !== An && (n.side = this.side), this.vertexColors === !0 && (n.vertexColors = !0), this.opacity < 1 && (n.opacity = this.opacity), this.transparent === !0 && (n.transparent = !0), this.blendSrc !== Ds && (n.blendSrc = this.blendSrc), this.blendDst !== Ls && (n.blendDst = this.blendDst), this.blendEquation !== On && (n.blendEquation = this.blendEquation), this.blendSrcAlpha !== null && (n.blendSrcAlpha = this.blendSrcAlpha), this.blendDstAlpha !== null && (n.blendDstAlpha = this.blendDstAlpha), this.blendEquationAlpha !== null && (n.blendEquationAlpha = this.blendEquationAlpha), this.blendColor && this.blendColor.isColor && (n.blendColor = this.blendColor.getHex()), this.blendAlpha !== 0 && (n.blendAlpha = this.blendAlpha), this.depthFunc !== _i && (n.depthFunc = this.depthFunc), this.depthTest === !1 && (n.depthTest = this.depthTest), this.depthWrite === !1 && (n.depthWrite = this.depthWrite), this.colorWrite === !1 && (n.colorWrite = this.colorWrite), this.stencilWriteMask !== 255 && (n.stencilWriteMask = this.stencilWriteMask), this.stencilFunc !== ha && (n.stencilFunc = this.stencilFunc), this.stencilRef !== 0 && (n.stencilRef = this.stencilRef), this.stencilFuncMask !== 255 && (n.stencilFuncMask = this.stencilFuncMask), this.stencilFail !== Kn && (n.stencilFail = this.stencilFail), this.stencilZFail !== Kn && (n.stencilZFail = this.stencilZFail), this.stencilZPass !== Kn && (n.stencilZPass = this.stencilZPass), this.stencilWrite === !0 && (n.stencilWrite = this.stencilWrite), this.rotation !== void 0 && this.rotation !== 0 && (n.rotation = this.rotation), this.polygonOffset === !0 && (n.polygonOffset = !0), this.polygonOffsetFactor !== 0 && (n.polygonOffsetFactor = this.polygonOffsetFactor), this.polygonOffsetUnits !== 0 && (n.polygonOffsetUnits = this.polygonOffsetUnits), this.linewidth !== void 0 && this.linewidth !== 1 && (n.linewidth = this.linewidth), this.dashSize !== void 0 && (n.dashSize = this.dashSize), this.gapSize !== void 0 && (n.gapSize = this.gapSize), this.scale !== void 0 && (n.scale = this.scale), this.dithering === !0 && (n.dithering = !0), this.alphaTest > 0 && (n.alphaTest = this.alphaTest), this.alphaHash === !0 && (n.alphaHash = !0), this.alphaToCoverage === !0 && (n.alphaToCoverage = !0), this.premultipliedAlpha === !0 && (n.premultipliedAlpha = !0), this.forceSinglePass === !0 && (n.forceSinglePass = !0), this.wireframe === !0 && (n.wireframe = !0), this.wireframeLinewidth > 1 && (n.wireframeLinewidth = this.wireframeLinewidth), this.wireframeLinecap !== "round" && (n.wireframeLinecap = this.wireframeLinecap), this.wireframeLinejoin !== "round" && (n.wireframeLinejoin = this.wireframeLinejoin), this.flatShading === !0 && (n.flatShading = !0), this.visible === !1 && (n.visible = !1), this.toneMapped === !1 && (n.toneMapped = !1), this.fog === !1 && (n.fog = !1), Object.keys(this.userData).length > 0 && (n.userData = this.userData);
    function r(s) {
      const o = [];
      for (const a in s) {
        const c = s[a];
        delete c.metadata, o.push(c);
      }
      return o;
    }
    if (e) {
      const s = r(t.textures), o = r(t.images);
      s.length > 0 && (n.textures = s), o.length > 0 && (n.images = o);
    }
    return n;
  }
  /**
   * Returns a new material with copied values from this instance.
   *
   * @return {Material} A clone of this instance.
   */
  clone() {
    return new this.constructor().copy(this);
  }
  /**
   * Copies the values of the given material to this instance.
   *
   * @param {Material} source - The material to copy.
   * @return {Material} A reference to this instance.
   */
  copy(t) {
    this.name = t.name, this.blending = t.blending, this.side = t.side, this.vertexColors = t.vertexColors, this.opacity = t.opacity, this.transparent = t.transparent, this.blendSrc = t.blendSrc, this.blendDst = t.blendDst, this.blendEquation = t.blendEquation, this.blendSrcAlpha = t.blendSrcAlpha, this.blendDstAlpha = t.blendDstAlpha, this.blendEquationAlpha = t.blendEquationAlpha, this.blendColor.copy(t.blendColor), this.blendAlpha = t.blendAlpha, this.depthFunc = t.depthFunc, this.depthTest = t.depthTest, this.depthWrite = t.depthWrite, this.stencilWriteMask = t.stencilWriteMask, this.stencilFunc = t.stencilFunc, this.stencilRef = t.stencilRef, this.stencilFuncMask = t.stencilFuncMask, this.stencilFail = t.stencilFail, this.stencilZFail = t.stencilZFail, this.stencilZPass = t.stencilZPass, this.stencilWrite = t.stencilWrite;
    const e = t.clippingPlanes;
    let n = null;
    if (e !== null) {
      const r = e.length;
      n = new Array(r);
      for (let s = 0; s !== r; ++s)
        n[s] = e[s].clone();
    }
    return this.clippingPlanes = n, this.clipIntersection = t.clipIntersection, this.clipShadows = t.clipShadows, this.shadowSide = t.shadowSide, this.colorWrite = t.colorWrite, this.precision = t.precision, this.polygonOffset = t.polygonOffset, this.polygonOffsetFactor = t.polygonOffsetFactor, this.polygonOffsetUnits = t.polygonOffsetUnits, this.dithering = t.dithering, this.alphaTest = t.alphaTest, this.alphaHash = t.alphaHash, this.alphaToCoverage = t.alphaToCoverage, this.premultipliedAlpha = t.premultipliedAlpha, this.forceSinglePass = t.forceSinglePass, this.visible = t.visible, this.toneMapped = t.toneMapped, this.userData = JSON.parse(JSON.stringify(t.userData)), this;
  }
  /**
   * Frees the GPU-related resources allocated by this instance. Call this
   * method whenever this instance is no longer used in your app.
   *
   * @fires Material#dispose
   */
  dispose() {
    this.dispatchEvent({ type: "dispose" });
  }
  /**
   * Setting this property to `true` indicates the engine the material
   * needs to be recompiled.
   *
   * @type {boolean}
   * @default false
   * @param {boolean} value
   */
  set needsUpdate(t) {
    t === !0 && this.version++;
  }
}
class Bo extends ji {
  /**
   * Constructs a new mesh basic material.
   *
   * @param {Object} [parameters] - An object with one or more properties
   * defining the material's appearance. Any property of the material
   * (including any property from inherited materials) can be passed
   * in here. Color values can be passed any type of value accepted
   * by {@link Color#set}.
   */
  constructor(t) {
    super(), this.isMeshBasicMaterial = !0, this.type = "MeshBasicMaterial", this.color = new Xt(16777215), this.map = null, this.lightMap = null, this.lightMapIntensity = 1, this.aoMap = null, this.aoMapIntensity = 1, this.specularMap = null, this.alphaMap = null, this.envMap = null, this.envMapRotation = new nn(), this.combine = Ao, this.reflectivity = 1, this.refractionRatio = 0.98, this.wireframe = !1, this.wireframeLinewidth = 1, this.wireframeLinecap = "round", this.wireframeLinejoin = "round", this.fog = !0, this.setValues(t);
  }
  copy(t) {
    return super.copy(t), this.color.copy(t.color), this.map = t.map, this.lightMap = t.lightMap, this.lightMapIntensity = t.lightMapIntensity, this.aoMap = t.aoMap, this.aoMapIntensity = t.aoMapIntensity, this.specularMap = t.specularMap, this.alphaMap = t.alphaMap, this.envMap = t.envMap, this.envMapRotation.copy(t.envMapRotation), this.combine = t.combine, this.reflectivity = t.reflectivity, this.refractionRatio = t.refractionRatio, this.wireframe = t.wireframe, this.wireframeLinewidth = t.wireframeLinewidth, this.wireframeLinecap = t.wireframeLinecap, this.wireframeLinejoin = t.wireframeLinejoin, this.fog = t.fog, this;
  }
}
const de = /* @__PURE__ */ new U(), cr = /* @__PURE__ */ new ht();
let vh = 0;
class Ve {
  /**
   * Constructs a new buffer attribute.
   *
   * @param {TypedArray} array - The array holding the attribute data.
   * @param {number} itemSize - The item size.
   * @param {boolean} [normalized=false] - Whether the data are normalized or not.
   */
  constructor(t, e, n = !1) {
    if (Array.isArray(t))
      throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");
    this.isBufferAttribute = !0, Object.defineProperty(this, "id", { value: vh++ }), this.name = "", this.array = t, this.itemSize = e, this.count = t !== void 0 ? t.length / e : 0, this.normalized = n, this.usage = vo, this.updateRanges = [], this.gpuType = Qe, this.version = 0;
  }
  /**
   * A callback function that is executed after the renderer has transferred the attribute
   * array data to the GPU.
   */
  onUploadCallback() {
  }
  /**
   * Flag to indicate that this attribute has changed and should be re-sent to
   * the GPU. Set this to `true` when you modify the value of the array.
   *
   * @type {number}
   * @default false
   * @param {boolean} value
   */
  set needsUpdate(t) {
    t === !0 && this.version++;
  }
  /**
   * Sets the usage of this buffer attribute.
   *
   * @param {(StaticDrawUsage|DynamicDrawUsage|StreamDrawUsage|StaticReadUsage|DynamicReadUsage|StreamReadUsage|StaticCopyUsage|DynamicCopyUsage|StreamCopyUsage)} value - The usage to set.
   * @return {BufferAttribute} A reference to this buffer attribute.
   */
  setUsage(t) {
    return this.usage = t, this;
  }
  /**
   * Adds a range of data in the data array to be updated on the GPU.
   *
   * @param {number} start - Position at which to start update.
   * @param {number} count - The number of components to update.
   */
  addUpdateRange(t, e) {
    this.updateRanges.push({ start: t, count: e });
  }
  /**
   * Clears the update ranges.
   */
  clearUpdateRanges() {
    this.updateRanges.length = 0;
  }
  /**
   * Copies the values of the given buffer attribute to this instance.
   *
   * @param {BufferAttribute} source - The buffer attribute to copy.
   * @return {BufferAttribute} A reference to this instance.
   */
  copy(t) {
    return this.name = t.name, this.array = new t.array.constructor(t.array), this.itemSize = t.itemSize, this.count = t.count, this.normalized = t.normalized, this.usage = t.usage, this.gpuType = t.gpuType, this;
  }
  /**
   * Copies a vector from the given buffer attribute to this one. The start
   * and destination position in the attribute buffers are represented by the
   * given indices.
   *
   * @param {number} index1 - The destination index into this buffer attribute.
   * @param {BufferAttribute} attribute - The buffer attribute to copy from.
   * @param {number} index2 - The source index into the given buffer attribute.
   * @return {BufferAttribute} A reference to this instance.
   */
  copyAt(t, e, n) {
    t *= this.itemSize, n *= e.itemSize;
    for (let r = 0, s = this.itemSize; r < s; r++)
      this.array[t + r] = e.array[n + r];
    return this;
  }
  /**
   * Copies the given array data into this buffer attribute.
   *
   * @param {(TypedArray|Array)} array - The array to copy.
   * @return {BufferAttribute} A reference to this instance.
   */
  copyArray(t) {
    return this.array.set(t), this;
  }
  /**
   * Applies the given 3x3 matrix to the given attribute. Works with
   * item size `2` and `3`.
   *
   * @param {Matrix3} m - The matrix to apply.
   * @return {BufferAttribute} A reference to this instance.
   */
  applyMatrix3(t) {
    if (this.itemSize === 2)
      for (let e = 0, n = this.count; e < n; e++)
        cr.fromBufferAttribute(this, e), cr.applyMatrix3(t), this.setXY(e, cr.x, cr.y);
    else if (this.itemSize === 3)
      for (let e = 0, n = this.count; e < n; e++)
        de.fromBufferAttribute(this, e), de.applyMatrix3(t), this.setXYZ(e, de.x, de.y, de.z);
    return this;
  }
  /**
   * Applies the given 4x4 matrix to the given attribute. Only works with
   * item size `3`.
   *
   * @param {Matrix4} m - The matrix to apply.
   * @return {BufferAttribute} A reference to this instance.
   */
  applyMatrix4(t) {
    for (let e = 0, n = this.count; e < n; e++)
      de.fromBufferAttribute(this, e), de.applyMatrix4(t), this.setXYZ(e, de.x, de.y, de.z);
    return this;
  }
  /**
   * Applies the given 3x3 normal matrix to the given attribute. Only works with
   * item size `3`.
   *
   * @param {Matrix3} m - The normal matrix to apply.
   * @return {BufferAttribute} A reference to this instance.
   */
  applyNormalMatrix(t) {
    for (let e = 0, n = this.count; e < n; e++)
      de.fromBufferAttribute(this, e), de.applyNormalMatrix(t), this.setXYZ(e, de.x, de.y, de.z);
    return this;
  }
  /**
   * Applies the given 4x4 matrix to the given attribute. Only works with
   * item size `3` and with direction vectors.
   *
   * @param {Matrix4} m - The matrix to apply.
   * @return {BufferAttribute} A reference to this instance.
   */
  transformDirection(t) {
    for (let e = 0, n = this.count; e < n; e++)
      de.fromBufferAttribute(this, e), de.transformDirection(t), this.setXYZ(e, de.x, de.y, de.z);
    return this;
  }
  /**
   * Sets the given array data in the buffer attribute.
   *
   * @param {(TypedArray|Array)} value - The array data to set.
   * @param {number} [offset=0] - The offset in this buffer attribute's array.
   * @return {BufferAttribute} A reference to this instance.
   */
  set(t, e = 0) {
    return this.array.set(t, e), this;
  }
  /**
   * Returns the given component of the vector at the given index.
   *
   * @param {number} index - The index into the buffer attribute.
   * @param {number} component - The component index.
   * @return {number} The returned value.
   */
  getComponent(t, e) {
    let n = this.array[t * this.itemSize + e];
    return this.normalized && (n = $e(n, this.array)), n;
  }
  /**
   * Sets the given value to the given component of the vector at the given index.
   *
   * @param {number} index - The index into the buffer attribute.
   * @param {number} component - The component index.
   * @param {number} value - The value to set.
   * @return {BufferAttribute} A reference to this instance.
   */
  setComponent(t, e, n) {
    return this.normalized && (n = ne(n, this.array)), this.array[t * this.itemSize + e] = n, this;
  }
  /**
   * Returns the x component of the vector at the given index.
   *
   * @param {number} index - The index into the buffer attribute.
   * @return {number} The x component.
   */
  getX(t) {
    let e = this.array[t * this.itemSize];
    return this.normalized && (e = $e(e, this.array)), e;
  }
  /**
   * Sets the x component of the vector at the given index.
   *
   * @param {number} index - The index into the buffer attribute.
   * @param {number} x - The value to set.
   * @return {BufferAttribute} A reference to this instance.
   */
  setX(t, e) {
    return this.normalized && (e = ne(e, this.array)), this.array[t * this.itemSize] = e, this;
  }
  /**
   * Returns the y component of the vector at the given index.
   *
   * @param {number} index - The index into the buffer attribute.
   * @return {number} The y component.
   */
  getY(t) {
    let e = this.array[t * this.itemSize + 1];
    return this.normalized && (e = $e(e, this.array)), e;
  }
  /**
   * Sets the y component of the vector at the given index.
   *
   * @param {number} index - The index into the buffer attribute.
   * @param {number} y - The value to set.
   * @return {BufferAttribute} A reference to this instance.
   */
  setY(t, e) {
    return this.normalized && (e = ne(e, this.array)), this.array[t * this.itemSize + 1] = e, this;
  }
  /**
   * Returns the z component of the vector at the given index.
   *
   * @param {number} index - The index into the buffer attribute.
   * @return {number} The z component.
   */
  getZ(t) {
    let e = this.array[t * this.itemSize + 2];
    return this.normalized && (e = $e(e, this.array)), e;
  }
  /**
   * Sets the z component of the vector at the given index.
   *
   * @param {number} index - The index into the buffer attribute.
   * @param {number} z - The value to set.
   * @return {BufferAttribute} A reference to this instance.
   */
  setZ(t, e) {
    return this.normalized && (e = ne(e, this.array)), this.array[t * this.itemSize + 2] = e, this;
  }
  /**
   * Returns the w component of the vector at the given index.
   *
   * @param {number} index - The index into the buffer attribute.
   * @return {number} The w component.
   */
  getW(t) {
    let e = this.array[t * this.itemSize + 3];
    return this.normalized && (e = $e(e, this.array)), e;
  }
  /**
   * Sets the w component of the vector at the given index.
   *
   * @param {number} index - The index into the buffer attribute.
   * @param {number} w - The value to set.
   * @return {BufferAttribute} A reference to this instance.
   */
  setW(t, e) {
    return this.normalized && (e = ne(e, this.array)), this.array[t * this.itemSize + 3] = e, this;
  }
  /**
   * Sets the x and y component of the vector at the given index.
   *
   * @param {number} index - The index into the buffer attribute.
   * @param {number} x - The value for the x component to set.
   * @param {number} y - The value for the y component to set.
   * @return {BufferAttribute} A reference to this instance.
   */
  setXY(t, e, n) {
    return t *= this.itemSize, this.normalized && (e = ne(e, this.array), n = ne(n, this.array)), this.array[t + 0] = e, this.array[t + 1] = n, this;
  }
  /**
   * Sets the x, y and z component of the vector at the given index.
   *
   * @param {number} index - The index into the buffer attribute.
   * @param {number} x - The value for the x component to set.
   * @param {number} y - The value for the y component to set.
   * @param {number} z - The value for the z component to set.
   * @return {BufferAttribute} A reference to this instance.
   */
  setXYZ(t, e, n, r) {
    return t *= this.itemSize, this.normalized && (e = ne(e, this.array), n = ne(n, this.array), r = ne(r, this.array)), this.array[t + 0] = e, this.array[t + 1] = n, this.array[t + 2] = r, this;
  }
  /**
   * Sets the x, y, z and w component of the vector at the given index.
   *
   * @param {number} index - The index into the buffer attribute.
   * @param {number} x - The value for the x component to set.
   * @param {number} y - The value for the y component to set.
   * @param {number} z - The value for the z component to set.
   * @param {number} w - The value for the w component to set.
   * @return {BufferAttribute} A reference to this instance.
   */
  setXYZW(t, e, n, r, s) {
    return t *= this.itemSize, this.normalized && (e = ne(e, this.array), n = ne(n, this.array), r = ne(r, this.array), s = ne(s, this.array)), this.array[t + 0] = e, this.array[t + 1] = n, this.array[t + 2] = r, this.array[t + 3] = s, this;
  }
  /**
   * Sets the given callback function that is executed after the Renderer has transferred
   * the attribute array data to the GPU. Can be used to perform clean-up operations after
   * the upload when attribute data are not needed anymore on the CPU side.
   *
   * @param {Function} callback - The `onUpload()` callback.
   * @return {BufferAttribute} A reference to this instance.
   */
  onUpload(t) {
    return this.onUploadCallback = t, this;
  }
  /**
   * Returns a new buffer attribute with copied values from this instance.
   *
   * @return {BufferAttribute} A clone of this instance.
   */
  clone() {
    return new this.constructor(this.array, this.itemSize).copy(this);
  }
  /**
   * Serializes the buffer attribute into JSON.
   *
   * @return {Object} A JSON object representing the serialized buffer attribute.
   */
  toJSON() {
    const t = {
      itemSize: this.itemSize,
      type: this.array.constructor.name,
      array: Array.from(this.array),
      normalized: this.normalized
    };
    return this.name !== "" && (t.name = this.name), this.usage !== vo && (t.usage = this.usage), t;
  }
}
class Uc extends Ve {
  /**
   * Constructs a new buffer attribute.
   *
   * @param {(Array<number>|Uint16Array)} array - The array holding the attribute data.
   * @param {number} itemSize - The item size.
   * @param {boolean} [normalized=false] - Whether the data are normalized or not.
   */
  constructor(t, e, n) {
    super(new Uint16Array(t), e, n);
  }
}
class Nc extends Ve {
  /**
   * Constructs a new buffer attribute.
   *
   * @param {(Array<number>|Uint32Array)} array - The array holding the attribute data.
   * @param {number} itemSize - The item size.
   * @param {boolean} [normalized=false] - Whether the data are normalized or not.
   */
  constructor(t, e, n) {
    super(new Uint32Array(t), e, n);
  }
}
class fe extends Ve {
  /**
   * Constructs a new buffer attribute.
   *
   * @param {(Array<number>|Float32Array)} array - The array holding the attribute data.
   * @param {number} itemSize - The item size.
   * @param {boolean} [normalized=false] - Whether the data are normalized or not.
   */
  constructor(t, e, n) {
    super(new Float32Array(t), e, n);
  }
}
let xh = 0;
const ke = /* @__PURE__ */ new $t(), fs = /* @__PURE__ */ new me(), ri = /* @__PURE__ */ new U(), Ue = /* @__PURE__ */ new Xn(), Ci = /* @__PURE__ */ new Xn(), ve = /* @__PURE__ */ new U();
class Re extends Wn {
  /**
   * Constructs a new geometry.
   */
  constructor() {
    super(), this.isBufferGeometry = !0, Object.defineProperty(this, "id", { value: xh++ }), this.uuid = dn(), this.name = "", this.type = "BufferGeometry", this.index = null, this.indirect = null, this.attributes = {}, this.morphAttributes = {}, this.morphTargetsRelative = !1, this.groups = [], this.boundingBox = null, this.boundingSphere = null, this.drawRange = { start: 0, count: 1 / 0 }, this.userData = {};
  }
  /**
   * Returns the index of this geometry.
   *
   * @return {?BufferAttribute} The index. Returns `null` if no index is defined.
   */
  getIndex() {
    return this.index;
  }
  /**
   * Sets the given index to this geometry.
   *
   * @param {Array<number>|BufferAttribute} index - The index to set.
   * @return {BufferGeometry} A reference to this instance.
   */
  setIndex(t) {
    return Array.isArray(t) ? this.index = new (Lc(t) ? Nc : Uc)(t, 1) : this.index = t, this;
  }
  /**
   * Sets the given indirect attribute to this geometry.
   *
   * @param {BufferAttribute} indirect - The attribute holding indirect draw calls.
   * @return {BufferGeometry} A reference to this instance.
   */
  setIndirect(t) {
    return this.indirect = t, this;
  }
  /**
   * Returns the indirect attribute of this geometry.
   *
   * @return {?BufferAttribute} The indirect attribute. Returns `null` if no indirect attribute is defined.
   */
  getIndirect() {
    return this.indirect;
  }
  /**
   * Returns the buffer attribute for the given name.
   *
   * @param {string} name - The attribute name.
   * @return {BufferAttribute|InterleavedBufferAttribute|undefined} The buffer attribute.
   * Returns `undefined` if not attribute has been found.
   */
  getAttribute(t) {
    return this.attributes[t];
  }
  /**
   * Sets the given attribute for the given name.
   *
   * @param {string} name - The attribute name.
   * @param {BufferAttribute|InterleavedBufferAttribute} attribute - The attribute to set.
   * @return {BufferGeometry} A reference to this instance.
   */
  setAttribute(t, e) {
    return this.attributes[t] = e, this;
  }
  /**
   * Deletes the attribute for the given name.
   *
   * @param {string} name - The attribute name to delete.
   * @return {BufferGeometry} A reference to this instance.
   */
  deleteAttribute(t) {
    return delete this.attributes[t], this;
  }
  /**
   * Returns `true` if this geometry has an attribute for the given name.
   *
   * @param {string} name - The attribute name.
   * @return {boolean} Whether this geometry has an attribute for the given name or not.
   */
  hasAttribute(t) {
    return this.attributes[t] !== void 0;
  }
  /**
   * Adds a group to this geometry.
   *
   * @param {number} start - The first element in this draw call. That is the first
   * vertex for non-indexed geometry, otherwise the first triangle index.
   * @param {number} count - Specifies how many vertices (or indices) are part of this group.
   * @param {number} [materialIndex=0] - The material array index to use.
   */
  addGroup(t, e, n = 0) {
    this.groups.push({
      start: t,
      count: e,
      materialIndex: n
    });
  }
  /**
   * Clears all groups.
   */
  clearGroups() {
    this.groups = [];
  }
  /**
   * Sets the draw range for this geometry.
   *
   * @param {number} start - The first vertex for non-indexed geometry, otherwise the first triangle index.
   * @param {number} count - For non-indexed BufferGeometry, `count` is the number of vertices to render.
   * For indexed BufferGeometry, `count` is the number of indices to render.
   */
  setDrawRange(t, e) {
    this.drawRange.start = t, this.drawRange.count = e;
  }
  /**
   * Applies the given 4x4 transformation matrix to the geometry.
   *
   * @param {Matrix4} matrix - The matrix to apply.
   * @return {BufferGeometry} A reference to this instance.
   */
  applyMatrix4(t) {
    const e = this.attributes.position;
    e !== void 0 && (e.applyMatrix4(t), e.needsUpdate = !0);
    const n = this.attributes.normal;
    if (n !== void 0) {
      const s = new Ht().getNormalMatrix(t);
      n.applyNormalMatrix(s), n.needsUpdate = !0;
    }
    const r = this.attributes.tangent;
    return r !== void 0 && (r.transformDirection(t), r.needsUpdate = !0), this.boundingBox !== null && this.computeBoundingBox(), this.boundingSphere !== null && this.computeBoundingSphere(), this;
  }
  /**
   * Applies the rotation represented by the Quaternion to the geometry.
   *
   * @param {Quaternion} q - The Quaternion to apply.
   * @return {BufferGeometry} A reference to this instance.
   */
  applyQuaternion(t) {
    return ke.makeRotationFromQuaternion(t), this.applyMatrix4(ke), this;
  }
  /**
   * Rotates the geometry about the X axis. This is typically done as a one time
   * operation, and not during a loop. Use {@link Object3D#rotation} for typical
   * real-time mesh rotation.
   *
   * @param {number} angle - The angle in radians.
   * @return {BufferGeometry} A reference to this instance.
   */
  rotateX(t) {
    return ke.makeRotationX(t), this.applyMatrix4(ke), this;
  }
  /**
   * Rotates the geometry about the Y axis. This is typically done as a one time
   * operation, and not during a loop. Use {@link Object3D#rotation} for typical
   * real-time mesh rotation.
   *
   * @param {number} angle - The angle in radians.
   * @return {BufferGeometry} A reference to this instance.
   */
  rotateY(t) {
    return ke.makeRotationY(t), this.applyMatrix4(ke), this;
  }
  /**
   * Rotates the geometry about the Z axis. This is typically done as a one time
   * operation, and not during a loop. Use {@link Object3D#rotation} for typical
   * real-time mesh rotation.
   *
   * @param {number} angle - The angle in radians.
   * @return {BufferGeometry} A reference to this instance.
   */
  rotateZ(t) {
    return ke.makeRotationZ(t), this.applyMatrix4(ke), this;
  }
  /**
   * Translates the geometry. This is typically done as a one time
   * operation, and not during a loop. Use {@link Object3D#position} for typical
   * real-time mesh rotation.
   *
   * @param {number} x - The x offset.
   * @param {number} y - The y offset.
   * @param {number} z - The z offset.
   * @return {BufferGeometry} A reference to this instance.
   */
  translate(t, e, n) {
    return ke.makeTranslation(t, e, n), this.applyMatrix4(ke), this;
  }
  /**
   * Scales the geometry. This is typically done as a one time
   * operation, and not during a loop. Use {@link Object3D#scale} for typical
   * real-time mesh rotation.
   *
   * @param {number} x - The x scale.
   * @param {number} y - The y scale.
   * @param {number} z - The z scale.
   * @return {BufferGeometry} A reference to this instance.
   */
  scale(t, e, n) {
    return ke.makeScale(t, e, n), this.applyMatrix4(ke), this;
  }
  /**
   * Rotates the geometry to face a point in 3D space. This is typically done as a one time
   * operation, and not during a loop. Use {@link Object3D#lookAt} for typical
   * real-time mesh rotation.
   *
   * @param {Vector3} vector - The target point.
   * @return {BufferGeometry} A reference to this instance.
   */
  lookAt(t) {
    return fs.lookAt(t), fs.updateMatrix(), this.applyMatrix4(fs.matrix), this;
  }
  /**
   * Center the geometry based on its bounding box.
   *
   * @return {BufferGeometry} A reference to this instance.
   */
  center() {
    return this.computeBoundingBox(), this.boundingBox.getCenter(ri).negate(), this.translate(ri.x, ri.y, ri.z), this;
  }
  /**
   * Defines a geometry by creating a `position` attribute based on the given array of points. The array
   * can hold 2D or 3D vectors. When using two-dimensional data, the `z` coordinate for all vertices is
   * set to `0`.
   *
   * If the method is used with an existing `position` attribute, the vertex data are overwritten with the
   * data from the array. The length of the array must match the vertex count.
   *
   * @param {Array<Vector2>|Array<Vector3>} points - The points.
   * @return {BufferGeometry} A reference to this instance.
   */
  setFromPoints(t) {
    const e = this.getAttribute("position");
    if (e === void 0) {
      const n = [];
      for (let r = 0, s = t.length; r < s; r++) {
        const o = t[r];
        n.push(o.x, o.y, o.z || 0);
      }
      this.setAttribute("position", new fe(n, 3));
    } else {
      const n = Math.min(t.length, e.count);
      for (let r = 0; r < n; r++) {
        const s = t[r];
        e.setXYZ(r, s.x, s.y, s.z || 0);
      }
      t.length > e.count && console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."), e.needsUpdate = !0;
    }
    return this;
  }
  /**
   * Computes the bounding box of the geometry, and updates the `boundingBox` member.
   * The bounding box is not computed by the engine; it must be computed by your app.
   * You may need to recompute the bounding box if the geometry vertices are modified.
   */
  computeBoundingBox() {
    this.boundingBox === null && (this.boundingBox = new Xn());
    const t = this.attributes.position, e = this.morphAttributes.position;
    if (t && t.isGLBufferAttribute) {
      console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.", this), this.boundingBox.set(
        new U(-1 / 0, -1 / 0, -1 / 0),
        new U(1 / 0, 1 / 0, 1 / 0)
      );
      return;
    }
    if (t !== void 0) {
      if (this.boundingBox.setFromBufferAttribute(t), e)
        for (let n = 0, r = e.length; n < r; n++) {
          const s = e[n];
          Ue.setFromBufferAttribute(s), this.morphTargetsRelative ? (ve.addVectors(this.boundingBox.min, Ue.min), this.boundingBox.expandByPoint(ve), ve.addVectors(this.boundingBox.max, Ue.max), this.boundingBox.expandByPoint(ve)) : (this.boundingBox.expandByPoint(Ue.min), this.boundingBox.expandByPoint(Ue.max));
        }
    } else
      this.boundingBox.makeEmpty();
    (isNaN(this.boundingBox.min.x) || isNaN(this.boundingBox.min.y) || isNaN(this.boundingBox.min.z)) && console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.', this);
  }
  /**
   * Computes the bounding sphere of the geometry, and updates the `boundingSphere` member.
   * The engine automatically computes the bounding sphere when it is needed, e.g., for ray casting or view frustum culling.
   * You may need to recompute the bounding sphere if the geometry vertices are modified.
   */
  computeBoundingSphere() {
    this.boundingSphere === null && (this.boundingSphere = new Zi());
    const t = this.attributes.position, e = this.morphAttributes.position;
    if (t && t.isGLBufferAttribute) {
      console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.", this), this.boundingSphere.set(new U(), 1 / 0);
      return;
    }
    if (t) {
      const n = this.boundingSphere.center;
      if (Ue.setFromBufferAttribute(t), e)
        for (let s = 0, o = e.length; s < o; s++) {
          const a = e[s];
          Ci.setFromBufferAttribute(a), this.morphTargetsRelative ? (ve.addVectors(Ue.min, Ci.min), Ue.expandByPoint(ve), ve.addVectors(Ue.max, Ci.max), Ue.expandByPoint(ve)) : (Ue.expandByPoint(Ci.min), Ue.expandByPoint(Ci.max));
        }
      Ue.getCenter(n);
      let r = 0;
      for (let s = 0, o = t.count; s < o; s++)
        ve.fromBufferAttribute(t, s), r = Math.max(r, n.distanceToSquared(ve));
      if (e)
        for (let s = 0, o = e.length; s < o; s++) {
          const a = e[s], c = this.morphTargetsRelative;
          for (let l = 0, h = a.count; l < h; l++)
            ve.fromBufferAttribute(a, l), c && (ri.fromBufferAttribute(t, l), ve.add(ri)), r = Math.max(r, n.distanceToSquared(ve));
        }
      this.boundingSphere.radius = Math.sqrt(r), isNaN(this.boundingSphere.radius) && console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.', this);
    }
  }
  /**
   * Calculates and adds a tangent attribute to this geometry.
   *
   * The computation is only supported for indexed geometries and if position, normal, and uv attributes
   * are defined. When using a tangent space normal map, prefer the MikkTSpace algorithm provided by
   * {@link BufferGeometryUtils#computeMikkTSpaceTangents} instead.
   */
  computeTangents() {
    const t = this.index, e = this.attributes;
    if (t === null || e.position === void 0 || e.normal === void 0 || e.uv === void 0) {
      console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");
      return;
    }
    const n = e.position, r = e.normal, s = e.uv;
    this.hasAttribute("tangent") === !1 && this.setAttribute("tangent", new Ve(new Float32Array(4 * n.count), 4));
    const o = this.getAttribute("tangent"), a = [], c = [];
    for (let P = 0; P < n.count; P++)
      a[P] = new U(), c[P] = new U();
    const l = new U(), h = new U(), u = new U(), f = new ht(), p = new ht(), g = new ht(), x = new U(), m = new U();
    function d(P, b, E) {
      l.fromBufferAttribute(n, P), h.fromBufferAttribute(n, b), u.fromBufferAttribute(n, E), f.fromBufferAttribute(s, P), p.fromBufferAttribute(s, b), g.fromBufferAttribute(s, E), h.sub(l), u.sub(l), p.sub(f), g.sub(f);
      const D = 1 / (p.x * g.y - g.x * p.y);
      isFinite(D) && (x.copy(h).multiplyScalar(g.y).addScaledVector(u, -p.y).multiplyScalar(D), m.copy(u).multiplyScalar(p.x).addScaledVector(h, -g.x).multiplyScalar(D), a[P].add(x), a[b].add(x), a[E].add(x), c[P].add(m), c[b].add(m), c[E].add(m));
    }
    let S = this.groups;
    S.length === 0 && (S = [{
      start: 0,
      count: t.count
    }]);
    for (let P = 0, b = S.length; P < b; ++P) {
      const E = S[P], D = E.start, k = E.count;
      for (let Y = D, J = D + k; Y < J; Y += 3)
        d(
          t.getX(Y + 0),
          t.getX(Y + 1),
          t.getX(Y + 2)
        );
    }
    const y = new U(), v = new U(), A = new U(), w = new U();
    function R(P) {
      A.fromBufferAttribute(r, P), w.copy(A);
      const b = a[P];
      y.copy(b), y.sub(A.multiplyScalar(A.dot(b))).normalize(), v.crossVectors(w, b);
      const D = v.dot(c[P]) < 0 ? -1 : 1;
      o.setXYZW(P, y.x, y.y, y.z, D);
    }
    for (let P = 0, b = S.length; P < b; ++P) {
      const E = S[P], D = E.start, k = E.count;
      for (let Y = D, J = D + k; Y < J; Y += 3)
        R(t.getX(Y + 0)), R(t.getX(Y + 1)), R(t.getX(Y + 2));
    }
  }
  /**
   * Computes vertex normals for the given vertex data. For indexed geometries, the method sets
   * each vertex normal to be the average of the face normals of the faces that share that vertex.
   * For non-indexed geometries, vertices are not shared, and the method sets each vertex normal
   * to be the same as the face normal.
   */
  computeVertexNormals() {
    const t = this.index, e = this.getAttribute("position");
    if (e !== void 0) {
      let n = this.getAttribute("normal");
      if (n === void 0)
        n = new Ve(new Float32Array(e.count * 3), 3), this.setAttribute("normal", n);
      else
        for (let f = 0, p = n.count; f < p; f++)
          n.setXYZ(f, 0, 0, 0);
      const r = new U(), s = new U(), o = new U(), a = new U(), c = new U(), l = new U(), h = new U(), u = new U();
      if (t)
        for (let f = 0, p = t.count; f < p; f += 3) {
          const g = t.getX(f + 0), x = t.getX(f + 1), m = t.getX(f + 2);
          r.fromBufferAttribute(e, g), s.fromBufferAttribute(e, x), o.fromBufferAttribute(e, m), h.subVectors(o, s), u.subVectors(r, s), h.cross(u), a.fromBufferAttribute(n, g), c.fromBufferAttribute(n, x), l.fromBufferAttribute(n, m), a.add(h), c.add(h), l.add(h), n.setXYZ(g, a.x, a.y, a.z), n.setXYZ(x, c.x, c.y, c.z), n.setXYZ(m, l.x, l.y, l.z);
        }
      else
        for (let f = 0, p = e.count; f < p; f += 3)
          r.fromBufferAttribute(e, f + 0), s.fromBufferAttribute(e, f + 1), o.fromBufferAttribute(e, f + 2), h.subVectors(o, s), u.subVectors(r, s), h.cross(u), n.setXYZ(f + 0, h.x, h.y, h.z), n.setXYZ(f + 1, h.x, h.y, h.z), n.setXYZ(f + 2, h.x, h.y, h.z);
      this.normalizeNormals(), n.needsUpdate = !0;
    }
  }
  /**
   * Ensures every normal vector in a geometry will have a magnitude of `1`. This will
   * correct lighting on the geometry surfaces.
   */
  normalizeNormals() {
    const t = this.attributes.normal;
    for (let e = 0, n = t.count; e < n; e++)
      ve.fromBufferAttribute(t, e), ve.normalize(), t.setXYZ(e, ve.x, ve.y, ve.z);
  }
  /**
   * Return a new non-index version of this indexed geometry. If the geometry
   * is already non-indexed, the method is a NOOP.
   *
   * @return {BufferGeometry} The non-indexed version of this indexed geometry.
   */
  toNonIndexed() {
    function t(a, c) {
      const l = a.array, h = a.itemSize, u = a.normalized, f = new l.constructor(c.length * h);
      let p = 0, g = 0;
      for (let x = 0, m = c.length; x < m; x++) {
        a.isInterleavedBufferAttribute ? p = c[x] * a.data.stride + a.offset : p = c[x] * h;
        for (let d = 0; d < h; d++)
          f[g++] = l[p++];
      }
      return new Ve(f, h, u);
    }
    if (this.index === null)
      return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."), this;
    const e = new Re(), n = this.index.array, r = this.attributes;
    for (const a in r) {
      const c = r[a], l = t(c, n);
      e.setAttribute(a, l);
    }
    const s = this.morphAttributes;
    for (const a in s) {
      const c = [], l = s[a];
      for (let h = 0, u = l.length; h < u; h++) {
        const f = l[h], p = t(f, n);
        c.push(p);
      }
      e.morphAttributes[a] = c;
    }
    e.morphTargetsRelative = this.morphTargetsRelative;
    const o = this.groups;
    for (let a = 0, c = o.length; a < c; a++) {
      const l = o[a];
      e.addGroup(l.start, l.count, l.materialIndex);
    }
    return e;
  }
  /**
   * Serializes the geometry into JSON.
   *
   * @return {Object} A JSON object representing the serialized geometry.
   */
  toJSON() {
    const t = {
      metadata: {
        version: 4.7,
        type: "BufferGeometry",
        generator: "BufferGeometry.toJSON"
      }
    };
    if (t.uuid = this.uuid, t.type = this.type, this.name !== "" && (t.name = this.name), Object.keys(this.userData).length > 0 && (t.userData = this.userData), this.parameters !== void 0) {
      const c = this.parameters;
      for (const l in c)
        c[l] !== void 0 && (t[l] = c[l]);
      return t;
    }
    t.data = { attributes: {} };
    const e = this.index;
    e !== null && (t.data.index = {
      type: e.array.constructor.name,
      array: Array.prototype.slice.call(e.array)
    });
    const n = this.attributes;
    for (const c in n) {
      const l = n[c];
      t.data.attributes[c] = l.toJSON(t.data);
    }
    const r = {};
    let s = !1;
    for (const c in this.morphAttributes) {
      const l = this.morphAttributes[c], h = [];
      for (let u = 0, f = l.length; u < f; u++) {
        const p = l[u];
        h.push(p.toJSON(t.data));
      }
      h.length > 0 && (r[c] = h, s = !0);
    }
    s && (t.data.morphAttributes = r, t.data.morphTargetsRelative = this.morphTargetsRelative);
    const o = this.groups;
    o.length > 0 && (t.data.groups = JSON.parse(JSON.stringify(o)));
    const a = this.boundingSphere;
    return a !== null && (t.data.boundingSphere = a.toJSON()), t;
  }
  /**
   * Returns a new geometry with copied values from this instance.
   *
   * @return {BufferGeometry} A clone of this instance.
   */
  clone() {
    return new this.constructor().copy(this);
  }
  /**
   * Copies the values of the given geometry to this instance.
   *
   * @param {BufferGeometry} source - The geometry to copy.
   * @return {BufferGeometry} A reference to this instance.
   */
  copy(t) {
    this.index = null, this.attributes = {}, this.morphAttributes = {}, this.groups = [], this.boundingBox = null, this.boundingSphere = null;
    const e = {};
    this.name = t.name;
    const n = t.index;
    n !== null && this.setIndex(n.clone());
    const r = t.attributes;
    for (const l in r) {
      const h = r[l];
      this.setAttribute(l, h.clone(e));
    }
    const s = t.morphAttributes;
    for (const l in s) {
      const h = [], u = s[l];
      for (let f = 0, p = u.length; f < p; f++)
        h.push(u[f].clone(e));
      this.morphAttributes[l] = h;
    }
    this.morphTargetsRelative = t.morphTargetsRelative;
    const o = t.groups;
    for (let l = 0, h = o.length; l < h; l++) {
      const u = o[l];
      this.addGroup(u.start, u.count, u.materialIndex);
    }
    const a = t.boundingBox;
    a !== null && (this.boundingBox = a.clone());
    const c = t.boundingSphere;
    return c !== null && (this.boundingSphere = c.clone()), this.drawRange.start = t.drawRange.start, this.drawRange.count = t.drawRange.count, this.userData = t.userData, this;
  }
  /**
   * Frees the GPU-related resources allocated by this instance. Call this
   * method whenever this instance is no longer used in your app.
   *
   * @fires BufferGeometry#dispose
   */
  dispose() {
    this.dispatchEvent({ type: "dispose" });
  }
}
const ba = /* @__PURE__ */ new $t(), Ln = /* @__PURE__ */ new Fo(), lr = /* @__PURE__ */ new Zi(), Ta = /* @__PURE__ */ new U(), hr = /* @__PURE__ */ new U(), ur = /* @__PURE__ */ new U(), fr = /* @__PURE__ */ new U(), ds = /* @__PURE__ */ new U(), dr = /* @__PURE__ */ new U(), wa = /* @__PURE__ */ new U(), pr = /* @__PURE__ */ new U();
class xe extends me {
  /**
   * Constructs a new mesh.
   *
   * @param {BufferGeometry} [geometry] - The mesh geometry.
   * @param {Material|Array<Material>} [material] - The mesh material.
   */
  constructor(t = new Re(), e = new Bo()) {
    super(), this.isMesh = !0, this.type = "Mesh", this.geometry = t, this.material = e, this.morphTargetDictionary = void 0, this.morphTargetInfluences = void 0, this.count = 1, this.updateMorphTargets();
  }
  copy(t, e) {
    return super.copy(t, e), t.morphTargetInfluences !== void 0 && (this.morphTargetInfluences = t.morphTargetInfluences.slice()), t.morphTargetDictionary !== void 0 && (this.morphTargetDictionary = Object.assign({}, t.morphTargetDictionary)), this.material = Array.isArray(t.material) ? t.material.slice() : t.material, this.geometry = t.geometry, this;
  }
  /**
   * Sets the values of {@link Mesh#morphTargetDictionary} and {@link Mesh#morphTargetInfluences}
   * to make sure existing morph targets can influence this 3D object.
   */
  updateMorphTargets() {
    const e = this.geometry.morphAttributes, n = Object.keys(e);
    if (n.length > 0) {
      const r = e[n[0]];
      if (r !== void 0) {
        this.morphTargetInfluences = [], this.morphTargetDictionary = {};
        for (let s = 0, o = r.length; s < o; s++) {
          const a = r[s].name || String(s);
          this.morphTargetInfluences.push(0), this.morphTargetDictionary[a] = s;
        }
      }
    }
  }
  /**
   * Returns the local-space position of the vertex at the given index, taking into
   * account the current animation state of both morph targets and skinning.
   *
   * @param {number} index - The vertex index.
   * @param {Vector3} target - The target object that is used to store the method's result.
   * @return {Vector3} The vertex position in local space.
   */
  getVertexPosition(t, e) {
    const n = this.geometry, r = n.attributes.position, s = n.morphAttributes.position, o = n.morphTargetsRelative;
    e.fromBufferAttribute(r, t);
    const a = this.morphTargetInfluences;
    if (s && a) {
      dr.set(0, 0, 0);
      for (let c = 0, l = s.length; c < l; c++) {
        const h = a[c], u = s[c];
        h !== 0 && (ds.fromBufferAttribute(u, t), o ? dr.addScaledVector(ds, h) : dr.addScaledVector(ds.sub(e), h));
      }
      e.add(dr);
    }
    return e;
  }
  /**
   * Computes intersection points between a casted ray and this line.
   *
   * @param {Raycaster} raycaster - The raycaster.
   * @param {Array<Object>} intersects - The target array that holds the intersection points.
   */
  raycast(t, e) {
    const n = this.geometry, r = this.material, s = this.matrixWorld;
    r !== void 0 && (n.boundingSphere === null && n.computeBoundingSphere(), lr.copy(n.boundingSphere), lr.applyMatrix4(s), Ln.copy(t.ray).recast(t.near), !(lr.containsPoint(Ln.origin) === !1 && (Ln.intersectSphere(lr, Ta) === null || Ln.origin.distanceToSquared(Ta) > (t.far - t.near) ** 2)) && (ba.copy(s).invert(), Ln.copy(t.ray).applyMatrix4(ba), !(n.boundingBox !== null && Ln.intersectsBox(n.boundingBox) === !1) && this._computeIntersections(t, e, Ln)));
  }
  _computeIntersections(t, e, n) {
    let r;
    const s = this.geometry, o = this.material, a = s.index, c = s.attributes.position, l = s.attributes.uv, h = s.attributes.uv1, u = s.attributes.normal, f = s.groups, p = s.drawRange;
    if (a !== null)
      if (Array.isArray(o))
        for (let g = 0, x = f.length; g < x; g++) {
          const m = f[g], d = o[m.materialIndex], S = Math.max(m.start, p.start), y = Math.min(a.count, Math.min(m.start + m.count, p.start + p.count));
          for (let v = S, A = y; v < A; v += 3) {
            const w = a.getX(v), R = a.getX(v + 1), P = a.getX(v + 2);
            r = mr(this, d, t, n, l, h, u, w, R, P), r && (r.faceIndex = Math.floor(v / 3), r.face.materialIndex = m.materialIndex, e.push(r));
          }
        }
      else {
        const g = Math.max(0, p.start), x = Math.min(a.count, p.start + p.count);
        for (let m = g, d = x; m < d; m += 3) {
          const S = a.getX(m), y = a.getX(m + 1), v = a.getX(m + 2);
          r = mr(this, o, t, n, l, h, u, S, y, v), r && (r.faceIndex = Math.floor(m / 3), e.push(r));
        }
      }
    else if (c !== void 0)
      if (Array.isArray(o))
        for (let g = 0, x = f.length; g < x; g++) {
          const m = f[g], d = o[m.materialIndex], S = Math.max(m.start, p.start), y = Math.min(c.count, Math.min(m.start + m.count, p.start + p.count));
          for (let v = S, A = y; v < A; v += 3) {
            const w = v, R = v + 1, P = v + 2;
            r = mr(this, d, t, n, l, h, u, w, R, P), r && (r.faceIndex = Math.floor(v / 3), r.face.materialIndex = m.materialIndex, e.push(r));
          }
        }
      else {
        const g = Math.max(0, p.start), x = Math.min(c.count, p.start + p.count);
        for (let m = g, d = x; m < d; m += 3) {
          const S = m, y = m + 1, v = m + 2;
          r = mr(this, o, t, n, l, h, u, S, y, v), r && (r.faceIndex = Math.floor(m / 3), e.push(r));
        }
      }
  }
}
function Mh(i, t, e, n, r, s, o, a) {
  let c;
  if (t.side === Ae ? c = n.intersectTriangle(o, s, r, !0, a) : c = n.intersectTriangle(r, s, o, t.side === An, a), c === null) return null;
  pr.copy(a), pr.applyMatrix4(i.matrixWorld);
  const l = e.ray.origin.distanceTo(pr);
  return l < e.near || l > e.far ? null : {
    distance: l,
    point: pr.clone(),
    object: i
  };
}
function mr(i, t, e, n, r, s, o, a, c, l) {
  i.getVertexPosition(a, hr), i.getVertexPosition(c, ur), i.getVertexPosition(l, fr);
  const h = Mh(i, t, e, n, hr, ur, fr, wa);
  if (h) {
    const u = new U();
    Ye.getBarycoord(wa, hr, ur, fr, u), r && (h.uv = Ye.getInterpolatedAttribute(r, a, c, l, u, new ht())), s && (h.uv1 = Ye.getInterpolatedAttribute(s, a, c, l, u, new ht())), o && (h.normal = Ye.getInterpolatedAttribute(o, a, c, l, u, new U()), h.normal.dot(n.direction) > 0 && h.normal.multiplyScalar(-1));
    const f = {
      a,
      b: c,
      c: l,
      normal: new U(),
      materialIndex: 0
    };
    Ye.getNormal(hr, ur, fr, f.normal), h.face = f, h.barycoord = u;
  }
  return h;
}
class Ei extends Re {
  /**
   * Constructs a new box geometry.
   *
   * @param {number} [width=1] - The width. That is, the length of the edges parallel to the X axis.
   * @param {number} [height=1] - The height. That is, the length of the edges parallel to the Y axis.
   * @param {number} [depth=1] - The depth. That is, the length of the edges parallel to the Z axis.
   * @param {number} [widthSegments=1] - Number of segmented rectangular faces along the width of the sides.
   * @param {number} [heightSegments=1] - Number of segmented rectangular faces along the height of the sides.
   * @param {number} [depthSegments=1] - Number of segmented rectangular faces along the depth of the sides.
   */
  constructor(t = 1, e = 1, n = 1, r = 1, s = 1, o = 1) {
    super(), this.type = "BoxGeometry", this.parameters = {
      width: t,
      height: e,
      depth: n,
      widthSegments: r,
      heightSegments: s,
      depthSegments: o
    };
    const a = this;
    r = Math.floor(r), s = Math.floor(s), o = Math.floor(o);
    const c = [], l = [], h = [], u = [];
    let f = 0, p = 0;
    g("z", "y", "x", -1, -1, n, e, t, o, s, 0), g("z", "y", "x", 1, -1, n, e, -t, o, s, 1), g("x", "z", "y", 1, 1, t, n, e, r, o, 2), g("x", "z", "y", 1, -1, t, n, -e, r, o, 3), g("x", "y", "z", 1, -1, t, e, n, r, s, 4), g("x", "y", "z", -1, -1, t, e, -n, r, s, 5), this.setIndex(c), this.setAttribute("position", new fe(l, 3)), this.setAttribute("normal", new fe(h, 3)), this.setAttribute("uv", new fe(u, 2));
    function g(x, m, d, S, y, v, A, w, R, P, b) {
      const E = v / R, D = A / P, k = v / 2, Y = A / 2, J = w / 2, tt = R + 1, Q = P + 1;
      let st = 0, B = 0;
      const ft = new U();
      for (let _t = 0; _t < Q; _t++) {
        const St = _t * D - Y;
        for (let Bt = 0; Bt < tt; Bt++) {
          const qt = Bt * E - k;
          ft[x] = qt * S, ft[m] = St * y, ft[d] = J, l.push(ft.x, ft.y, ft.z), ft[x] = 0, ft[m] = 0, ft[d] = w > 0 ? 1 : -1, h.push(ft.x, ft.y, ft.z), u.push(Bt / R), u.push(1 - _t / P), st += 1;
        }
      }
      for (let _t = 0; _t < P; _t++)
        for (let St = 0; St < R; St++) {
          const Bt = f + St + tt * _t, qt = f + St + tt * (_t + 1), Kt = f + (St + 1) + tt * (_t + 1), Wt = f + (St + 1) + tt * _t;
          c.push(Bt, qt, Wt), c.push(qt, Kt, Wt), B += 6;
        }
      a.addGroup(p, B, b), p += B, f += st;
    }
  }
  copy(t) {
    return super.copy(t), this.parameters = Object.assign({}, t.parameters), this;
  }
  /**
   * Factory method for creating an instance of this class from the given
   * JSON object.
   *
   * @param {Object} data - A JSON object representing the serialized geometry.
   * @return {BoxGeometry} A new instance.
   */
  static fromJSON(t) {
    return new Ei(t.width, t.height, t.depth, t.widthSegments, t.heightSegments, t.depthSegments);
  }
}
function yi(i) {
  const t = {};
  for (const e in i) {
    t[e] = {};
    for (const n in i[e]) {
      const r = i[e][n];
      r && (r.isColor || r.isMatrix3 || r.isMatrix4 || r.isVector2 || r.isVector3 || r.isVector4 || r.isTexture || r.isQuaternion) ? r.isRenderTargetTexture ? (console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."), t[e][n] = null) : t[e][n] = r.clone() : Array.isArray(r) ? t[e][n] = r.slice() : t[e][n] = r;
    }
  }
  return t;
}
function Te(i) {
  const t = {};
  for (let e = 0; e < i.length; e++) {
    const n = yi(i[e]);
    for (const r in n)
      t[r] = n[r];
  }
  return t;
}
function yh(i) {
  const t = [];
  for (let e = 0; e < i.length; e++)
    t.push(i[e].clone());
  return t;
}
function Fc(i) {
  const t = i.getRenderTarget();
  return t === null ? i.outputColorSpace : t.isXRRenderTarget === !0 ? t.texture.colorSpace : jt.workingColorSpace;
}
const Sh = { clone: yi, merge: Te };
var Eh = `void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`, bh = `void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;
class Ge extends ji {
  /**
   * Constructs a new shader material.
   *
   * @param {Object} [parameters] - An object with one or more properties
   * defining the material's appearance. Any property of the material
   * (including any property from inherited materials) can be passed
   * in here. Color values can be passed any type of value accepted
   * by {@link Color#set}.
   */
  constructor(t) {
    super(), this.isShaderMaterial = !0, this.type = "ShaderMaterial", this.defines = {}, this.uniforms = {}, this.uniformsGroups = [], this.vertexShader = Eh, this.fragmentShader = bh, this.linewidth = 1, this.wireframe = !1, this.wireframeLinewidth = 1, this.fog = !1, this.lights = !1, this.clipping = !1, this.forceSinglePass = !0, this.extensions = {
      clipCullDistance: !1,
      // set to use vertex shader clipping
      multiDraw: !1
      // set to use vertex shader multi_draw / enable gl_DrawID
    }, this.defaultAttributeValues = {
      color: [1, 1, 1],
      uv: [0, 0],
      uv1: [0, 0]
    }, this.index0AttributeName = void 0, this.uniformsNeedUpdate = !1, this.glslVersion = null, t !== void 0 && this.setValues(t);
  }
  copy(t) {
    return super.copy(t), this.fragmentShader = t.fragmentShader, this.vertexShader = t.vertexShader, this.uniforms = yi(t.uniforms), this.uniformsGroups = yh(t.uniformsGroups), this.defines = Object.assign({}, t.defines), this.wireframe = t.wireframe, this.wireframeLinewidth = t.wireframeLinewidth, this.fog = t.fog, this.lights = t.lights, this.clipping = t.clipping, this.extensions = Object.assign({}, t.extensions), this.glslVersion = t.glslVersion, this;
  }
  toJSON(t) {
    const e = super.toJSON(t);
    e.glslVersion = this.glslVersion, e.uniforms = {};
    for (const r in this.uniforms) {
      const o = this.uniforms[r].value;
      o && o.isTexture ? e.uniforms[r] = {
        type: "t",
        value: o.toJSON(t).uuid
      } : o && o.isColor ? e.uniforms[r] = {
        type: "c",
        value: o.getHex()
      } : o && o.isVector2 ? e.uniforms[r] = {
        type: "v2",
        value: o.toArray()
      } : o && o.isVector3 ? e.uniforms[r] = {
        type: "v3",
        value: o.toArray()
      } : o && o.isVector4 ? e.uniforms[r] = {
        type: "v4",
        value: o.toArray()
      } : o && o.isMatrix3 ? e.uniforms[r] = {
        type: "m3",
        value: o.toArray()
      } : o && o.isMatrix4 ? e.uniforms[r] = {
        type: "m4",
        value: o.toArray()
      } : e.uniforms[r] = {
        value: o
      };
    }
    Object.keys(this.defines).length > 0 && (e.defines = this.defines), e.vertexShader = this.vertexShader, e.fragmentShader = this.fragmentShader, e.lights = this.lights, e.clipping = this.clipping;
    const n = {};
    for (const r in this.extensions)
      this.extensions[r] === !0 && (n[r] = !0);
    return Object.keys(n).length > 0 && (e.extensions = n), e;
  }
}
class Oc extends me {
  /**
   * Constructs a new camera.
   */
  constructor() {
    super(), this.isCamera = !0, this.type = "Camera", this.matrixWorldInverse = new $t(), this.projectionMatrix = new $t(), this.projectionMatrixInverse = new $t(), this.coordinateSystem = tn, this._reversedDepth = !1;
  }
  /**
   * The flag that indicates whether the camera uses a reversed depth buffer.
   *
   * @type {boolean}
   * @default false
   */
  get reversedDepth() {
    return this._reversedDepth;
  }
  copy(t, e) {
    return super.copy(t, e), this.matrixWorldInverse.copy(t.matrixWorldInverse), this.projectionMatrix.copy(t.projectionMatrix), this.projectionMatrixInverse.copy(t.projectionMatrixInverse), this.coordinateSystem = t.coordinateSystem, this;
  }
  /**
   * Returns a vector representing the ("look") direction of the 3D object in world space.
   *
   * This method is overwritten since cameras have a different forward vector compared to other
   * 3D objects. A camera looks down its local, negative z-axis by default.
   *
   * @param {Vector3} target - The target vector the result is stored to.
   * @return {Vector3} The 3D object's direction in world space.
   */
  getWorldDirection(t) {
    return super.getWorldDirection(t).negate();
  }
  updateMatrixWorld(t) {
    super.updateMatrixWorld(t), this.matrixWorldInverse.copy(this.matrixWorld).invert();
  }
  updateWorldMatrix(t, e) {
    super.updateWorldMatrix(t, e), this.matrixWorldInverse.copy(this.matrixWorld).invert();
  }
  clone() {
    return new this.constructor().copy(this);
  }
}
const yn = /* @__PURE__ */ new U(), Aa = /* @__PURE__ */ new ht(), Ra = /* @__PURE__ */ new ht();
class Ne extends Oc {
  /**
   * Constructs a new perspective camera.
   *
   * @param {number} [fov=50] - The vertical field of view.
   * @param {number} [aspect=1] - The aspect ratio.
   * @param {number} [near=0.1] - The camera's near plane.
   * @param {number} [far=2000] - The camera's far plane.
   */
  constructor(t = 50, e = 1, n = 0.1, r = 2e3) {
    super(), this.isPerspectiveCamera = !0, this.type = "PerspectiveCamera", this.fov = t, this.zoom = 1, this.near = n, this.far = r, this.focus = 10, this.aspect = e, this.view = null, this.filmGauge = 35, this.filmOffset = 0, this.updateProjectionMatrix();
  }
  copy(t, e) {
    return super.copy(t, e), this.fov = t.fov, this.zoom = t.zoom, this.near = t.near, this.far = t.far, this.focus = t.focus, this.aspect = t.aspect, this.view = t.view === null ? null : Object.assign({}, t.view), this.filmGauge = t.filmGauge, this.filmOffset = t.filmOffset, this;
  }
  /**
   * Sets the FOV by focal length in respect to the current {@link PerspectiveCamera#filmGauge}.
   *
   * The default film gauge is 35, so that the focal length can be specified for
   * a 35mm (full frame) camera.
   *
   * @param {number} focalLength - Values for focal length and film gauge must have the same unit.
   */
  setFocalLength(t) {
    const e = 0.5 * this.getFilmHeight() / t;
    this.fov = xo * 2 * Math.atan(e), this.updateProjectionMatrix();
  }
  /**
   * Returns the focal length from the current {@link PerspectiveCamera#fov} and
   * {@link PerspectiveCamera#filmGauge}.
   *
   * @return {number} The computed focal length.
   */
  getFocalLength() {
    const t = Math.tan(Lr * 0.5 * this.fov);
    return 0.5 * this.getFilmHeight() / t;
  }
  /**
   * Returns the current vertical field of view angle in degrees considering {@link PerspectiveCamera#zoom}.
   *
   * @return {number} The effective FOV.
   */
  getEffectiveFOV() {
    return xo * 2 * Math.atan(
      Math.tan(Lr * 0.5 * this.fov) / this.zoom
    );
  }
  /**
   * Returns the width of the image on the film. If {@link PerspectiveCamera#aspect} is greater than or
   * equal to one (landscape format), the result equals {@link PerspectiveCamera#filmGauge}.
   *
   * @return {number} The film width.
   */
  getFilmWidth() {
    return this.filmGauge * Math.min(this.aspect, 1);
  }
  /**
   * Returns the height of the image on the film. If {@link PerspectiveCamera#aspect} is greater than or
   * equal to one (landscape format), the result equals {@link PerspectiveCamera#filmGauge}.
   *
   * @return {number} The film width.
   */
  getFilmHeight() {
    return this.filmGauge / Math.max(this.aspect, 1);
  }
  /**
   * Computes the 2D bounds of the camera's viewable rectangle at a given distance along the viewing direction.
   * Sets `minTarget` and `maxTarget` to the coordinates of the lower-left and upper-right corners of the view rectangle.
   *
   * @param {number} distance - The viewing distance.
   * @param {Vector2} minTarget - The lower-left corner of the view rectangle is written into this vector.
   * @param {Vector2} maxTarget - The upper-right corner of the view rectangle is written into this vector.
   */
  getViewBounds(t, e, n) {
    yn.set(-1, -1, 0.5).applyMatrix4(this.projectionMatrixInverse), e.set(yn.x, yn.y).multiplyScalar(-t / yn.z), yn.set(1, 1, 0.5).applyMatrix4(this.projectionMatrixInverse), n.set(yn.x, yn.y).multiplyScalar(-t / yn.z);
  }
  /**
   * Computes the width and height of the camera's viewable rectangle at a given distance along the viewing direction.
   *
   * @param {number} distance - The viewing distance.
   * @param {Vector2} target - The target vector that is used to store result where x is width and y is height.
   * @returns {Vector2} The view size.
   */
  getViewSize(t, e) {
    return this.getViewBounds(t, Aa, Ra), e.subVectors(Ra, Aa);
  }
  /**
   * Sets an offset in a larger frustum. This is useful for multi-window or
   * multi-monitor/multi-machine setups.
   *
   * For example, if you have 3x2 monitors and each monitor is 1920x1080 and
   * the monitors are in grid like this
   *```
   *   +---+---+---+
   *   | A | B | C |
   *   +---+---+---+
   *   | D | E | F |
   *   +---+---+---+
   *```
   * then for each monitor you would call it like this:
   *```js
   * const w = 1920;
   * const h = 1080;
   * const fullWidth = w * 3;
   * const fullHeight = h * 2;
   *
   * // --A--
   * camera.setViewOffset( fullWidth, fullHeight, w * 0, h * 0, w, h );
   * // --B--
   * camera.setViewOffset( fullWidth, fullHeight, w * 1, h * 0, w, h );
   * // --C--
   * camera.setViewOffset( fullWidth, fullHeight, w * 2, h * 0, w, h );
   * // --D--
   * camera.setViewOffset( fullWidth, fullHeight, w * 0, h * 1, w, h );
   * // --E--
   * camera.setViewOffset( fullWidth, fullHeight, w * 1, h * 1, w, h );
   * // --F--
   * camera.setViewOffset( fullWidth, fullHeight, w * 2, h * 1, w, h );
   * ```
   *
   * Note there is no reason monitors have to be the same size or in a grid.
   *
   * @param {number} fullWidth - The full width of multiview setup.
   * @param {number} fullHeight - The full height of multiview setup.
   * @param {number} x - The horizontal offset of the subcamera.
   * @param {number} y - The vertical offset of the subcamera.
   * @param {number} width - The width of subcamera.
   * @param {number} height - The height of subcamera.
   */
  setViewOffset(t, e, n, r, s, o) {
    this.aspect = t / e, this.view === null && (this.view = {
      enabled: !0,
      fullWidth: 1,
      fullHeight: 1,
      offsetX: 0,
      offsetY: 0,
      width: 1,
      height: 1
    }), this.view.enabled = !0, this.view.fullWidth = t, this.view.fullHeight = e, this.view.offsetX = n, this.view.offsetY = r, this.view.width = s, this.view.height = o, this.updateProjectionMatrix();
  }
  /**
   * Removes the view offset from the projection matrix.
   */
  clearViewOffset() {
    this.view !== null && (this.view.enabled = !1), this.updateProjectionMatrix();
  }
  /**
   * Updates the camera's projection matrix. Must be called after any change of
   * camera properties.
   */
  updateProjectionMatrix() {
    const t = this.near;
    let e = t * Math.tan(Lr * 0.5 * this.fov) / this.zoom, n = 2 * e, r = this.aspect * n, s = -0.5 * r;
    const o = this.view;
    if (this.view !== null && this.view.enabled) {
      const c = o.fullWidth, l = o.fullHeight;
      s += o.offsetX * r / c, e -= o.offsetY * n / l, r *= o.width / c, n *= o.height / l;
    }
    const a = this.filmOffset;
    a !== 0 && (s += t * a / this.getFilmWidth()), this.projectionMatrix.makePerspective(s, s + r, e, e - n, t, this.far, this.coordinateSystem, this.reversedDepth), this.projectionMatrixInverse.copy(this.projectionMatrix).invert();
  }
  toJSON(t) {
    const e = super.toJSON(t);
    return e.object.fov = this.fov, e.object.zoom = this.zoom, e.object.near = this.near, e.object.far = this.far, e.object.focus = this.focus, e.object.aspect = this.aspect, this.view !== null && (e.object.view = Object.assign({}, this.view)), e.object.filmGauge = this.filmGauge, e.object.filmOffset = this.filmOffset, e;
  }
}
const si = -90, oi = 1;
class Th extends me {
  /**
   * Constructs a new cube camera.
   *
   * @param {number} near - The camera's near plane.
   * @param {number} far - The camera's far plane.
   * @param {WebGLCubeRenderTarget} renderTarget - The cube render target.
   */
  constructor(t, e, n) {
    super(), this.type = "CubeCamera", this.renderTarget = n, this.coordinateSystem = null, this.activeMipmapLevel = 0;
    const r = new Ne(si, oi, t, e);
    r.layers = this.layers, this.add(r);
    const s = new Ne(si, oi, t, e);
    s.layers = this.layers, this.add(s);
    const o = new Ne(si, oi, t, e);
    o.layers = this.layers, this.add(o);
    const a = new Ne(si, oi, t, e);
    a.layers = this.layers, this.add(a);
    const c = new Ne(si, oi, t, e);
    c.layers = this.layers, this.add(c);
    const l = new Ne(si, oi, t, e);
    l.layers = this.layers, this.add(l);
  }
  /**
   * Must be called when the coordinate system of the cube camera is changed.
   */
  updateCoordinateSystem() {
    const t = this.coordinateSystem, e = this.children.concat(), [n, r, s, o, a, c] = e;
    for (const l of e) this.remove(l);
    if (t === tn)
      n.up.set(0, 1, 0), n.lookAt(1, 0, 0), r.up.set(0, 1, 0), r.lookAt(-1, 0, 0), s.up.set(0, 0, -1), s.lookAt(0, 1, 0), o.up.set(0, 0, 1), o.lookAt(0, -1, 0), a.up.set(0, 1, 0), a.lookAt(0, 0, 1), c.up.set(0, 1, 0), c.lookAt(0, 0, -1);
    else if (t === Nr)
      n.up.set(0, -1, 0), n.lookAt(-1, 0, 0), r.up.set(0, -1, 0), r.lookAt(1, 0, 0), s.up.set(0, 0, 1), s.lookAt(0, 1, 0), o.up.set(0, 0, -1), o.lookAt(0, -1, 0), a.up.set(0, -1, 0), a.lookAt(0, 0, 1), c.up.set(0, -1, 0), c.lookAt(0, 0, -1);
    else
      throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: " + t);
    for (const l of e)
      this.add(l), l.updateMatrixWorld();
  }
  /**
   * Calling this method will render the given scene with the given renderer
   * into the cube render target of the camera.
   *
   * @param {(Renderer|WebGLRenderer)} renderer - The renderer.
   * @param {Scene} scene - The scene to render.
   */
  update(t, e) {
    this.parent === null && this.updateMatrixWorld();
    const { renderTarget: n, activeMipmapLevel: r } = this;
    this.coordinateSystem !== t.coordinateSystem && (this.coordinateSystem = t.coordinateSystem, this.updateCoordinateSystem());
    const [s, o, a, c, l, h] = this.children, u = t.getRenderTarget(), f = t.getActiveCubeFace(), p = t.getActiveMipmapLevel(), g = t.xr.enabled;
    t.xr.enabled = !1;
    const x = n.texture.generateMipmaps;
    n.texture.generateMipmaps = !1, t.setRenderTarget(n, 0, r), t.render(e, s), t.setRenderTarget(n, 1, r), t.render(e, o), t.setRenderTarget(n, 2, r), t.render(e, a), t.setRenderTarget(n, 3, r), t.render(e, c), t.setRenderTarget(n, 4, r), t.render(e, l), n.texture.generateMipmaps = x, t.setRenderTarget(n, 5, r), t.render(e, h), t.setRenderTarget(u, f, p), t.xr.enabled = g, n.texture.needsPMREMUpdate = !0;
  }
}
class Bc extends Me {
  /**
   * Constructs a new cube texture.
   *
   * @param {Array<Image>} [images=[]] - An array holding a image for each side of a cube.
   * @param {number} [mapping=CubeReflectionMapping] - The texture mapping.
   * @param {number} [wrapS=ClampToEdgeWrapping] - The wrapS value.
   * @param {number} [wrapT=ClampToEdgeWrapping] - The wrapT value.
   * @param {number} [magFilter=LinearFilter] - The mag filter value.
   * @param {number} [minFilter=LinearMipmapLinearFilter] - The min filter value.
   * @param {number} [format=RGBAFormat] - The texture format.
   * @param {number} [type=UnsignedByteType] - The texture type.
   * @param {number} [anisotropy=Texture.DEFAULT_ANISOTROPY] - The anisotropy value.
   * @param {string} [colorSpace=NoColorSpace] - The color space value.
   */
  constructor(t = [], e = vi, n, r, s, o, a, c, l, h) {
    super(t, e, n, r, s, o, a, c, l, h), this.isCubeTexture = !0, this.flipY = !1;
  }
  /**
   * Alias for {@link CubeTexture#image}.
   *
   * @type {Array<Image>}
   */
  get images() {
    return this.image;
  }
  set images(t) {
    this.image = t;
  }
}
class wh extends mn {
  /**
   * Constructs a new cube render target.
   *
   * @param {number} [size=1] - The size of the render target.
   * @param {RenderTarget~Options} [options] - The configuration object.
   */
  constructor(t = 1, e = {}) {
    super(t, t, e), this.isWebGLCubeRenderTarget = !0;
    const n = { width: t, height: t, depth: 1 }, r = [n, n, n, n, n, n];
    this.texture = new Bc(r), this._setTextureOptions(e), this.texture.isRenderTargetTexture = !0;
  }
  /**
   * Converts the given equirectangular texture to a cube map.
   *
   * @param {WebGLRenderer} renderer - The renderer.
   * @param {Texture} texture - The equirectangular texture.
   * @return {WebGLCubeRenderTarget} A reference to this cube render target.
   */
  fromEquirectangularTexture(t, e) {
    this.texture.type = e.type, this.texture.colorSpace = e.colorSpace, this.texture.generateMipmaps = e.generateMipmaps, this.texture.minFilter = e.minFilter, this.texture.magFilter = e.magFilter;
    const n = {
      uniforms: {
        tEquirect: { value: null }
      },
      vertexShader: (
        /* glsl */
        `

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`
      ),
      fragmentShader: (
        /* glsl */
        `

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`
      )
    }, r = new Ei(5, 5, 5), s = new Ge({
      name: "CubemapFromEquirect",
      uniforms: yi(n.uniforms),
      vertexShader: n.vertexShader,
      fragmentShader: n.fragmentShader,
      side: Ae,
      blending: Tn
    });
    s.uniforms.tEquirect.value = e;
    const o = new xe(r, s), a = e.minFilter;
    return e.minFilter === bn && (e.minFilter = He), new Th(1, 10, this).update(t, o), e.minFilter = a, o.geometry.dispose(), o.material.dispose(), this;
  }
  /**
   * Clears this cube render target.
   *
   * @param {WebGLRenderer} renderer - The renderer.
   * @param {boolean} [color=true] - Whether the color buffer should be cleared or not.
   * @param {boolean} [depth=true] - Whether the depth buffer should be cleared or not.
   * @param {boolean} [stencil=true] - Whether the stencil buffer should be cleared or not.
   */
  clear(t, e = !0, n = !0, r = !0) {
    const s = t.getRenderTarget();
    for (let o = 0; o < 6; o++)
      t.setRenderTarget(this, o), t.clear(e, n, r);
    t.setRenderTarget(s);
  }
}
class gr extends me {
  constructor() {
    super(), this.isGroup = !0, this.type = "Group";
  }
}
const Ah = { type: "move" };
class ps {
  /**
   * Constructs a new XR controller.
   */
  constructor() {
    this._targetRay = null, this._grip = null, this._hand = null;
  }
  /**
   * Returns a group representing the hand space of the XR controller.
   *
   * @return {Group} A group representing the hand space of the XR controller.
   */
  getHandSpace() {
    return this._hand === null && (this._hand = new gr(), this._hand.matrixAutoUpdate = !1, this._hand.visible = !1, this._hand.joints = {}, this._hand.inputState = { pinching: !1 }), this._hand;
  }
  /**
   * Returns a group representing the target ray space of the XR controller.
   *
   * @return {Group} A group representing the target ray space of the XR controller.
   */
  getTargetRaySpace() {
    return this._targetRay === null && (this._targetRay = new gr(), this._targetRay.matrixAutoUpdate = !1, this._targetRay.visible = !1, this._targetRay.hasLinearVelocity = !1, this._targetRay.linearVelocity = new U(), this._targetRay.hasAngularVelocity = !1, this._targetRay.angularVelocity = new U()), this._targetRay;
  }
  /**
   * Returns a group representing the grip space of the XR controller.
   *
   * @return {Group} A group representing the grip space of the XR controller.
   */
  getGripSpace() {
    return this._grip === null && (this._grip = new gr(), this._grip.matrixAutoUpdate = !1, this._grip.visible = !1, this._grip.hasLinearVelocity = !1, this._grip.linearVelocity = new U(), this._grip.hasAngularVelocity = !1, this._grip.angularVelocity = new U()), this._grip;
  }
  /**
   * Dispatches the given event to the groups representing
   * the different coordinate spaces of the XR controller.
   *
   * @param {Object} event - The event to dispatch.
   * @return {WebXRController} A reference to this instance.
   */
  dispatchEvent(t) {
    return this._targetRay !== null && this._targetRay.dispatchEvent(t), this._grip !== null && this._grip.dispatchEvent(t), this._hand !== null && this._hand.dispatchEvent(t), this;
  }
  /**
   * Connects the controller with the given XR input source.
   *
   * @param {XRInputSource} inputSource - The input source.
   * @return {WebXRController} A reference to this instance.
   */
  connect(t) {
    if (t && t.hand) {
      const e = this._hand;
      if (e)
        for (const n of t.hand.values())
          this._getHandJoint(e, n);
    }
    return this.dispatchEvent({ type: "connected", data: t }), this;
  }
  /**
   * Disconnects the controller from the given XR input source.
   *
   * @param {XRInputSource} inputSource - The input source.
   * @return {WebXRController} A reference to this instance.
   */
  disconnect(t) {
    return this.dispatchEvent({ type: "disconnected", data: t }), this._targetRay !== null && (this._targetRay.visible = !1), this._grip !== null && (this._grip.visible = !1), this._hand !== null && (this._hand.visible = !1), this;
  }
  /**
   * Updates the controller with the given input source, XR frame and reference space.
   * This updates the transformations of the groups that represent the different
   * coordinate systems of the controller.
   *
   * @param {XRInputSource} inputSource - The input source.
   * @param {XRFrame} frame - The XR frame.
   * @param {XRReferenceSpace} referenceSpace - The reference space.
   * @return {WebXRController} A reference to this instance.
   */
  update(t, e, n) {
    let r = null, s = null, o = null;
    const a = this._targetRay, c = this._grip, l = this._hand;
    if (t && e.session.visibilityState !== "visible-blurred") {
      if (l && t.hand) {
        o = !0;
        for (const x of t.hand.values()) {
          const m = e.getJointPose(x, n), d = this._getHandJoint(l, x);
          m !== null && (d.matrix.fromArray(m.transform.matrix), d.matrix.decompose(d.position, d.rotation, d.scale), d.matrixWorldNeedsUpdate = !0, d.jointRadius = m.radius), d.visible = m !== null;
        }
        const h = l.joints["index-finger-tip"], u = l.joints["thumb-tip"], f = h.position.distanceTo(u.position), p = 0.02, g = 5e-3;
        l.inputState.pinching && f > p + g ? (l.inputState.pinching = !1, this.dispatchEvent({
          type: "pinchend",
          handedness: t.handedness,
          target: this
        })) : !l.inputState.pinching && f <= p - g && (l.inputState.pinching = !0, this.dispatchEvent({
          type: "pinchstart",
          handedness: t.handedness,
          target: this
        }));
      } else
        c !== null && t.gripSpace && (s = e.getPose(t.gripSpace, n), s !== null && (c.matrix.fromArray(s.transform.matrix), c.matrix.decompose(c.position, c.rotation, c.scale), c.matrixWorldNeedsUpdate = !0, s.linearVelocity ? (c.hasLinearVelocity = !0, c.linearVelocity.copy(s.linearVelocity)) : c.hasLinearVelocity = !1, s.angularVelocity ? (c.hasAngularVelocity = !0, c.angularVelocity.copy(s.angularVelocity)) : c.hasAngularVelocity = !1));
      a !== null && (r = e.getPose(t.targetRaySpace, n), r === null && s !== null && (r = s), r !== null && (a.matrix.fromArray(r.transform.matrix), a.matrix.decompose(a.position, a.rotation, a.scale), a.matrixWorldNeedsUpdate = !0, r.linearVelocity ? (a.hasLinearVelocity = !0, a.linearVelocity.copy(r.linearVelocity)) : a.hasLinearVelocity = !1, r.angularVelocity ? (a.hasAngularVelocity = !0, a.angularVelocity.copy(r.angularVelocity)) : a.hasAngularVelocity = !1, this.dispatchEvent(Ah)));
    }
    return a !== null && (a.visible = r !== null), c !== null && (c.visible = s !== null), l !== null && (l.visible = o !== null), this;
  }
  /**
   * Returns a group representing the hand joint for the given input joint.
   *
   * @private
   * @param {Group} hand - The group representing the hand space.
   * @param {XRJointSpace} inputjoint - The hand joint data.
   * @return {Group} A group representing the hand joint for the given input joint.
   */
  _getHandJoint(t, e) {
    if (t.joints[e.jointName] === void 0) {
      const n = new gr();
      n.matrixAutoUpdate = !1, n.visible = !1, t.joints[e.jointName] = n, t.add(n);
    }
    return t.joints[e.jointName];
  }
}
class kr {
  /**
   * Constructs a new fog.
   *
   * @param {number|Color} color - The fog's color.
   * @param {number} [near=1] - The minimum distance to start applying fog.
   * @param {number} [far=1000] - The maximum distance at which fog stops being calculated and applied.
   */
  constructor(t, e = 1, n = 1e3) {
    this.isFog = !0, this.name = "", this.color = new Xt(t), this.near = e, this.far = n;
  }
  /**
   * Returns a new fog with copied values from this instance.
   *
   * @return {Fog} A clone of this instance.
   */
  clone() {
    return new kr(this.color, this.near, this.far);
  }
  /**
   * Serializes the fog into JSON.
   *
   * @param {?(Object|string)} meta - An optional value holding meta information about the serialization.
   * @return {Object} A JSON object representing the serialized fog
   */
  toJSON() {
    return {
      type: "Fog",
      name: this.name,
      color: this.color.getHex(),
      near: this.near,
      far: this.far
    };
  }
}
class Rh extends me {
  /**
   * Constructs a new scene.
   */
  constructor() {
    super(), this.isScene = !0, this.type = "Scene", this.background = null, this.environment = null, this.fog = null, this.backgroundBlurriness = 0, this.backgroundIntensity = 1, this.backgroundRotation = new nn(), this.environmentIntensity = 1, this.environmentRotation = new nn(), this.overrideMaterial = null, typeof __THREE_DEVTOOLS__ < "u" && __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe", { detail: this }));
  }
  copy(t, e) {
    return super.copy(t, e), t.background !== null && (this.background = t.background.clone()), t.environment !== null && (this.environment = t.environment.clone()), t.fog !== null && (this.fog = t.fog.clone()), this.backgroundBlurriness = t.backgroundBlurriness, this.backgroundIntensity = t.backgroundIntensity, this.backgroundRotation.copy(t.backgroundRotation), this.environmentIntensity = t.environmentIntensity, this.environmentRotation.copy(t.environmentRotation), t.overrideMaterial !== null && (this.overrideMaterial = t.overrideMaterial.clone()), this.matrixAutoUpdate = t.matrixAutoUpdate, this;
  }
  toJSON(t) {
    const e = super.toJSON(t);
    return this.fog !== null && (e.object.fog = this.fog.toJSON()), this.backgroundBlurriness > 0 && (e.object.backgroundBlurriness = this.backgroundBlurriness), this.backgroundIntensity !== 1 && (e.object.backgroundIntensity = this.backgroundIntensity), e.object.backgroundRotation = this.backgroundRotation.toArray(), this.environmentIntensity !== 1 && (e.object.environmentIntensity = this.environmentIntensity), e.object.environmentRotation = this.environmentRotation.toArray(), e;
  }
}
class Ch {
  /**
   * Constructs a new interleaved buffer.
   *
   * @param {TypedArray} array - A typed array with a shared buffer storing attribute data.
   * @param {number} stride - The number of typed-array elements per vertex.
   */
  constructor(t, e) {
    this.isInterleavedBuffer = !0, this.array = t, this.stride = e, this.count = t !== void 0 ? t.length / e : 0, this.usage = vo, this.updateRanges = [], this.version = 0, this.uuid = dn();
  }
  /**
   * A callback function that is executed after the renderer has transferred the attribute array
   * data to the GPU.
   */
  onUploadCallback() {
  }
  /**
   * Flag to indicate that this attribute has changed and should be re-sent to
   * the GPU. Set this to `true` when you modify the value of the array.
   *
   * @type {number}
   * @default false
   * @param {boolean} value
   */
  set needsUpdate(t) {
    t === !0 && this.version++;
  }
  /**
   * Sets the usage of this interleaved buffer.
   *
   * @param {(StaticDrawUsage|DynamicDrawUsage|StreamDrawUsage|StaticReadUsage|DynamicReadUsage|StreamReadUsage|StaticCopyUsage|DynamicCopyUsage|StreamCopyUsage)} value - The usage to set.
   * @return {InterleavedBuffer} A reference to this interleaved buffer.
   */
  setUsage(t) {
    return this.usage = t, this;
  }
  /**
   * Adds a range of data in the data array to be updated on the GPU.
   *
   * @param {number} start - Position at which to start update.
   * @param {number} count - The number of components to update.
   */
  addUpdateRange(t, e) {
    this.updateRanges.push({ start: t, count: e });
  }
  /**
   * Clears the update ranges.
   */
  clearUpdateRanges() {
    this.updateRanges.length = 0;
  }
  /**
   * Copies the values of the given interleaved buffer to this instance.
   *
   * @param {InterleavedBuffer} source - The interleaved buffer to copy.
   * @return {InterleavedBuffer} A reference to this instance.
   */
  copy(t) {
    return this.array = new t.array.constructor(t.array), this.count = t.count, this.stride = t.stride, this.usage = t.usage, this;
  }
  /**
   * Copies a vector from the given interleaved buffer to this one. The start
   * and destination position in the attribute buffers are represented by the
   * given indices.
   *
   * @param {number} index1 - The destination index into this interleaved buffer.
   * @param {InterleavedBuffer} interleavedBuffer - The interleaved buffer to copy from.
   * @param {number} index2 - The source index into the given interleaved buffer.
   * @return {InterleavedBuffer} A reference to this instance.
   */
  copyAt(t, e, n) {
    t *= this.stride, n *= e.stride;
    for (let r = 0, s = this.stride; r < s; r++)
      this.array[t + r] = e.array[n + r];
    return this;
  }
  /**
   * Sets the given array data in the interleaved buffer.
   *
   * @param {(TypedArray|Array)} value - The array data to set.
   * @param {number} [offset=0] - The offset in this interleaved buffer's array.
   * @return {InterleavedBuffer} A reference to this instance.
   */
  set(t, e = 0) {
    return this.array.set(t, e), this;
  }
  /**
   * Returns a new interleaved buffer with copied values from this instance.
   *
   * @param {Object} [data] - An object with shared array buffers that allows to retain shared structures.
   * @return {InterleavedBuffer} A clone of this instance.
   */
  clone(t) {
    t.arrayBuffers === void 0 && (t.arrayBuffers = {}), this.array.buffer._uuid === void 0 && (this.array.buffer._uuid = dn()), t.arrayBuffers[this.array.buffer._uuid] === void 0 && (t.arrayBuffers[this.array.buffer._uuid] = this.array.slice(0).buffer);
    const e = new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]), n = new this.constructor(e, this.stride);
    return n.setUsage(this.usage), n;
  }
  /**
   * Sets the given callback function that is executed after the Renderer has transferred
   * the array data to the GPU. Can be used to perform clean-up operations after
   * the upload when data are not needed anymore on the CPU side.
   *
   * @param {Function} callback - The `onUpload()` callback.
   * @return {InterleavedBuffer} A reference to this instance.
   */
  onUpload(t) {
    return this.onUploadCallback = t, this;
  }
  /**
   * Serializes the interleaved buffer into JSON.
   *
   * @param {Object} [data] - An optional value holding meta information about the serialization.
   * @return {Object} A JSON object representing the serialized interleaved buffer.
   */
  toJSON(t) {
    return t.arrayBuffers === void 0 && (t.arrayBuffers = {}), this.array.buffer._uuid === void 0 && (this.array.buffer._uuid = dn()), t.arrayBuffers[this.array.buffer._uuid] === void 0 && (t.arrayBuffers[this.array.buffer._uuid] = Array.from(new Uint32Array(this.array.buffer))), {
      uuid: this.uuid,
      buffer: this.array.buffer._uuid,
      type: this.array.constructor.name,
      stride: this.stride
    };
  }
}
const be = /* @__PURE__ */ new U();
class Ui {
  /**
   * Constructs a new interleaved buffer attribute.
   *
   * @param {InterleavedBuffer} interleavedBuffer - The buffer holding the interleaved data.
   * @param {number} itemSize - The item size.
   * @param {number} offset - The attribute offset into the buffer.
   * @param {boolean} [normalized=false] - Whether the data are normalized or not.
   */
  constructor(t, e, n, r = !1) {
    this.isInterleavedBufferAttribute = !0, this.name = "", this.data = t, this.itemSize = e, this.offset = n, this.normalized = r;
  }
  /**
   * The item count of this buffer attribute.
   *
   * @type {number}
   * @readonly
   */
  get count() {
    return this.data.count;
  }
  /**
   * The array holding the interleaved buffer attribute data.
   *
   * @type {TypedArray}
   */
  get array() {
    return this.data.array;
  }
  /**
   * Flag to indicate that this attribute has changed and should be re-sent to
   * the GPU. Set this to `true` when you modify the value of the array.
   *
   * @type {number}
   * @default false
   * @param {boolean} value
   */
  set needsUpdate(t) {
    this.data.needsUpdate = t;
  }
  /**
   * Applies the given 4x4 matrix to the given attribute. Only works with
   * item size `3`.
   *
   * @param {Matrix4} m - The matrix to apply.
   * @return {InterleavedBufferAttribute} A reference to this instance.
   */
  applyMatrix4(t) {
    for (let e = 0, n = this.data.count; e < n; e++)
      be.fromBufferAttribute(this, e), be.applyMatrix4(t), this.setXYZ(e, be.x, be.y, be.z);
    return this;
  }
  /**
   * Applies the given 3x3 normal matrix to the given attribute. Only works with
   * item size `3`.
   *
   * @param {Matrix3} m - The normal matrix to apply.
   * @return {InterleavedBufferAttribute} A reference to this instance.
   */
  applyNormalMatrix(t) {
    for (let e = 0, n = this.count; e < n; e++)
      be.fromBufferAttribute(this, e), be.applyNormalMatrix(t), this.setXYZ(e, be.x, be.y, be.z);
    return this;
  }
  /**
   * Applies the given 4x4 matrix to the given attribute. Only works with
   * item size `3` and with direction vectors.
   *
   * @param {Matrix4} m - The matrix to apply.
   * @return {InterleavedBufferAttribute} A reference to this instance.
   */
  transformDirection(t) {
    for (let e = 0, n = this.count; e < n; e++)
      be.fromBufferAttribute(this, e), be.transformDirection(t), this.setXYZ(e, be.x, be.y, be.z);
    return this;
  }
  /**
   * Returns the given component of the vector at the given index.
   *
   * @param {number} index - The index into the buffer attribute.
   * @param {number} component - The component index.
   * @return {number} The returned value.
   */
  getComponent(t, e) {
    let n = this.array[t * this.data.stride + this.offset + e];
    return this.normalized && (n = $e(n, this.array)), n;
  }
  /**
   * Sets the given value to the given component of the vector at the given index.
   *
   * @param {number} index - The index into the buffer attribute.
   * @param {number} component - The component index.
   * @param {number} value - The value to set.
   * @return {InterleavedBufferAttribute} A reference to this instance.
   */
  setComponent(t, e, n) {
    return this.normalized && (n = ne(n, this.array)), this.data.array[t * this.data.stride + this.offset + e] = n, this;
  }
  /**
   * Sets the x component of the vector at the given index.
   *
   * @param {number} index - The index into the buffer attribute.
   * @param {number} x - The value to set.
   * @return {InterleavedBufferAttribute} A reference to this instance.
   */
  setX(t, e) {
    return this.normalized && (e = ne(e, this.array)), this.data.array[t * this.data.stride + this.offset] = e, this;
  }
  /**
   * Sets the y component of the vector at the given index.
   *
   * @param {number} index - The index into the buffer attribute.
   * @param {number} y - The value to set.
   * @return {InterleavedBufferAttribute} A reference to this instance.
   */
  setY(t, e) {
    return this.normalized && (e = ne(e, this.array)), this.data.array[t * this.data.stride + this.offset + 1] = e, this;
  }
  /**
   * Sets the z component of the vector at the given index.
   *
   * @param {number} index - The index into the buffer attribute.
   * @param {number} z - The value to set.
   * @return {InterleavedBufferAttribute} A reference to this instance.
   */
  setZ(t, e) {
    return this.normalized && (e = ne(e, this.array)), this.data.array[t * this.data.stride + this.offset + 2] = e, this;
  }
  /**
   * Sets the w component of the vector at the given index.
   *
   * @param {number} index - The index into the buffer attribute.
   * @param {number} w - The value to set.
   * @return {InterleavedBufferAttribute} A reference to this instance.
   */
  setW(t, e) {
    return this.normalized && (e = ne(e, this.array)), this.data.array[t * this.data.stride + this.offset + 3] = e, this;
  }
  /**
   * Returns the x component of the vector at the given index.
   *
   * @param {number} index - The index into the buffer attribute.
   * @return {number} The x component.
   */
  getX(t) {
    let e = this.data.array[t * this.data.stride + this.offset];
    return this.normalized && (e = $e(e, this.array)), e;
  }
  /**
   * Returns the y component of the vector at the given index.
   *
   * @param {number} index - The index into the buffer attribute.
   * @return {number} The y component.
   */
  getY(t) {
    let e = this.data.array[t * this.data.stride + this.offset + 1];
    return this.normalized && (e = $e(e, this.array)), e;
  }
  /**
   * Returns the z component of the vector at the given index.
   *
   * @param {number} index - The index into the buffer attribute.
   * @return {number} The z component.
   */
  getZ(t) {
    let e = this.data.array[t * this.data.stride + this.offset + 2];
    return this.normalized && (e = $e(e, this.array)), e;
  }
  /**
   * Returns the w component of the vector at the given index.
   *
   * @param {number} index - The index into the buffer attribute.
   * @return {number} The w component.
   */
  getW(t) {
    let e = this.data.array[t * this.data.stride + this.offset + 3];
    return this.normalized && (e = $e(e, this.array)), e;
  }
  /**
   * Sets the x and y component of the vector at the given index.
   *
   * @param {number} index - The index into the buffer attribute.
   * @param {number} x - The value for the x component to set.
   * @param {number} y - The value for the y component to set.
   * @return {InterleavedBufferAttribute} A reference to this instance.
   */
  setXY(t, e, n) {
    return t = t * this.data.stride + this.offset, this.normalized && (e = ne(e, this.array), n = ne(n, this.array)), this.data.array[t + 0] = e, this.data.array[t + 1] = n, this;
  }
  /**
   * Sets the x, y and z component of the vector at the given index.
   *
   * @param {number} index - The index into the buffer attribute.
   * @param {number} x - The value for the x component to set.
   * @param {number} y - The value for the y component to set.
   * @param {number} z - The value for the z component to set.
   * @return {InterleavedBufferAttribute} A reference to this instance.
   */
  setXYZ(t, e, n, r) {
    return t = t * this.data.stride + this.offset, this.normalized && (e = ne(e, this.array), n = ne(n, this.array), r = ne(r, this.array)), this.data.array[t + 0] = e, this.data.array[t + 1] = n, this.data.array[t + 2] = r, this;
  }
  /**
   * Sets the x, y, z and w component of the vector at the given index.
   *
   * @param {number} index - The index into the buffer attribute.
   * @param {number} x - The value for the x component to set.
   * @param {number} y - The value for the y component to set.
   * @param {number} z - The value for the z component to set.
   * @param {number} w - The value for the w component to set.
   * @return {InterleavedBufferAttribute} A reference to this instance.
   */
  setXYZW(t, e, n, r, s) {
    return t = t * this.data.stride + this.offset, this.normalized && (e = ne(e, this.array), n = ne(n, this.array), r = ne(r, this.array), s = ne(s, this.array)), this.data.array[t + 0] = e, this.data.array[t + 1] = n, this.data.array[t + 2] = r, this.data.array[t + 3] = s, this;
  }
  /**
   * Returns a new buffer attribute with copied values from this instance.
   *
   * If no parameter is provided, cloning an interleaved buffer attribute will de-interleave buffer data.
   *
   * @param {Object} [data] - An object with interleaved buffers that allows to retain the interleaved property.
   * @return {BufferAttribute|InterleavedBufferAttribute} A clone of this instance.
   */
  clone(t) {
    if (t === void 0) {
      console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");
      const e = [];
      for (let n = 0; n < this.count; n++) {
        const r = n * this.data.stride + this.offset;
        for (let s = 0; s < this.itemSize; s++)
          e.push(this.data.array[r + s]);
      }
      return new Ve(new this.array.constructor(e), this.itemSize, this.normalized);
    } else
      return t.interleavedBuffers === void 0 && (t.interleavedBuffers = {}), t.interleavedBuffers[this.data.uuid] === void 0 && (t.interleavedBuffers[this.data.uuid] = this.data.clone(t)), new Ui(t.interleavedBuffers[this.data.uuid], this.itemSize, this.offset, this.normalized);
  }
  /**
   * Serializes the buffer attribute into JSON.
   *
   * If no parameter is provided, cloning an interleaved buffer attribute will de-interleave buffer data.
   *
   * @param {Object} [data] - An optional value holding meta information about the serialization.
   * @return {Object} A JSON object representing the serialized buffer attribute.
   */
  toJSON(t) {
    if (t === void 0) {
      console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");
      const e = [];
      for (let n = 0; n < this.count; n++) {
        const r = n * this.data.stride + this.offset;
        for (let s = 0; s < this.itemSize; s++)
          e.push(this.data.array[r + s]);
      }
      return {
        itemSize: this.itemSize,
        type: this.array.constructor.name,
        array: e,
        normalized: this.normalized
      };
    } else
      return t.interleavedBuffers === void 0 && (t.interleavedBuffers = {}), t.interleavedBuffers[this.data.uuid] === void 0 && (t.interleavedBuffers[this.data.uuid] = this.data.toJSON(t)), {
        isInterleavedBufferAttribute: !0,
        itemSize: this.itemSize,
        data: this.data.uuid,
        offset: this.offset,
        normalized: this.normalized
      };
  }
}
class Fr extends Me {
  /**
   * Constructs a new data texture.
   *
   * @param {?TypedArray} [data=null] - The buffer data.
   * @param {number} [width=1] - The width of the texture.
   * @param {number} [height=1] - The height of the texture.
   * @param {number} [format=RGBAFormat] - The texture format.
   * @param {number} [type=UnsignedByteType] - The texture type.
   * @param {number} [mapping=Texture.DEFAULT_MAPPING] - The texture mapping.
   * @param {number} [wrapS=ClampToEdgeWrapping] - The wrapS value.
   * @param {number} [wrapT=ClampToEdgeWrapping] - The wrapT value.
   * @param {number} [magFilter=NearestFilter] - The mag filter value.
   * @param {number} [minFilter=NearestFilter] - The min filter value.
   * @param {number} [anisotropy=Texture.DEFAULT_ANISOTROPY] - The anisotropy value.
   * @param {string} [colorSpace=NoColorSpace] - The color space.
   */
  constructor(t = null, e = 1, n = 1, r, s, o, a, c, l = Oe, h = Oe, u, f) {
    super(null, o, a, c, l, h, r, s, u, f), this.isDataTexture = !0, this.image = { data: t, width: e, height: n }, this.generateMipmaps = !1, this.flipY = !1, this.unpackAlignment = 1;
  }
}
class Mo extends Ve {
  /**
   * Constructs a new instanced buffer attribute.
   *
   * @param {TypedArray} array - The array holding the attribute data.
   * @param {number} itemSize - The item size.
   * @param {boolean} [normalized=false] - Whether the data are normalized or not.
   * @param {number} [meshPerAttribute=1] - How often a value of this buffer attribute should be repeated.
   */
  constructor(t, e, n, r = 1) {
    super(t, e, n), this.isInstancedBufferAttribute = !0, this.meshPerAttribute = r;
  }
  copy(t) {
    return super.copy(t), this.meshPerAttribute = t.meshPerAttribute, this;
  }
  toJSON() {
    const t = super.toJSON();
    return t.meshPerAttribute = this.meshPerAttribute, t.isInstancedBufferAttribute = !0, t;
  }
}
const ai = /* @__PURE__ */ new $t(), Ca = /* @__PURE__ */ new $t(), _r = [], Pa = /* @__PURE__ */ new Xn(), Ph = /* @__PURE__ */ new $t(), Pi = /* @__PURE__ */ new xe(), Di = /* @__PURE__ */ new Zi();
class zc extends xe {
  /**
   * Constructs a new instanced mesh.
   *
   * @param {BufferGeometry} [geometry] - The mesh geometry.
   * @param {Material|Array<Material>} [material] - The mesh material.
   * @param {number} count - The number of instances.
   */
  constructor(t, e, n) {
    super(t, e), this.isInstancedMesh = !0, this.instanceMatrix = new Mo(new Float32Array(n * 16), 16), this.instanceColor = null, this.morphTexture = null, this.count = n, this.boundingBox = null, this.boundingSphere = null;
    for (let r = 0; r < n; r++)
      this.setMatrixAt(r, Ph);
  }
  /**
   * Computes the bounding box of the instanced mesh, and updates {@link InstancedMesh#boundingBox}.
   * The bounding box is not automatically computed by the engine; this method must be called by your app.
   * You may need to recompute the bounding box if an instance is transformed via {@link InstancedMesh#setMatrixAt}.
   */
  computeBoundingBox() {
    const t = this.geometry, e = this.count;
    this.boundingBox === null && (this.boundingBox = new Xn()), t.boundingBox === null && t.computeBoundingBox(), this.boundingBox.makeEmpty();
    for (let n = 0; n < e; n++)
      this.getMatrixAt(n, ai), Pa.copy(t.boundingBox).applyMatrix4(ai), this.boundingBox.union(Pa);
  }
  /**
   * Computes the bounding sphere of the instanced mesh, and updates {@link InstancedMesh#boundingSphere}
   * The engine automatically computes the bounding sphere when it is needed, e.g., for ray casting or view frustum culling.
   * You may need to recompute the bounding sphere if an instance is transformed via {@link InstancedMesh#setMatrixAt}.
   */
  computeBoundingSphere() {
    const t = this.geometry, e = this.count;
    this.boundingSphere === null && (this.boundingSphere = new Zi()), t.boundingSphere === null && t.computeBoundingSphere(), this.boundingSphere.makeEmpty();
    for (let n = 0; n < e; n++)
      this.getMatrixAt(n, ai), Di.copy(t.boundingSphere).applyMatrix4(ai), this.boundingSphere.union(Di);
  }
  copy(t, e) {
    return super.copy(t, e), this.instanceMatrix.copy(t.instanceMatrix), t.morphTexture !== null && (this.morphTexture = t.morphTexture.clone()), t.instanceColor !== null && (this.instanceColor = t.instanceColor.clone()), this.count = t.count, t.boundingBox !== null && (this.boundingBox = t.boundingBox.clone()), t.boundingSphere !== null && (this.boundingSphere = t.boundingSphere.clone()), this;
  }
  /**
   * Gets the color of the defined instance.
   *
   * @param {number} index - The instance index.
   * @param {Color} color - The target object that is used to store the method's result.
   */
  getColorAt(t, e) {
    e.fromArray(this.instanceColor.array, t * 3);
  }
  /**
   * Gets the local transformation matrix of the defined instance.
   *
   * @param {number} index - The instance index.
   * @param {Matrix4} matrix - The target object that is used to store the method's result.
   */
  getMatrixAt(t, e) {
    e.fromArray(this.instanceMatrix.array, t * 16);
  }
  /**
   * Gets the morph target weights of the defined instance.
   *
   * @param {number} index - The instance index.
   * @param {Mesh} object - The target object that is used to store the method's result.
   */
  getMorphAt(t, e) {
    const n = e.morphTargetInfluences, r = this.morphTexture.source.data.data, s = n.length + 1, o = t * s + 1;
    for (let a = 0; a < n.length; a++)
      n[a] = r[o + a];
  }
  raycast(t, e) {
    const n = this.matrixWorld, r = this.count;
    if (Pi.geometry = this.geometry, Pi.material = this.material, Pi.material !== void 0 && (this.boundingSphere === null && this.computeBoundingSphere(), Di.copy(this.boundingSphere), Di.applyMatrix4(n), t.ray.intersectsSphere(Di) !== !1))
      for (let s = 0; s < r; s++) {
        this.getMatrixAt(s, ai), Ca.multiplyMatrices(n, ai), Pi.matrixWorld = Ca, Pi.raycast(t, _r);
        for (let o = 0, a = _r.length; o < a; o++) {
          const c = _r[o];
          c.instanceId = s, c.object = this, e.push(c);
        }
        _r.length = 0;
      }
  }
  /**
   * Sets the given color to the defined instance. Make sure you set the `needsUpdate` flag of
   * {@link InstancedMesh#instanceColor} to `true` after updating all the colors.
   *
   * @param {number} index - The instance index.
   * @param {Color} color - The instance color.
   */
  setColorAt(t, e) {
    this.instanceColor === null && (this.instanceColor = new Mo(new Float32Array(this.instanceMatrix.count * 3).fill(1), 3)), e.toArray(this.instanceColor.array, t * 3);
  }
  /**
   * Sets the given local transformation matrix to the defined instance. Make sure you set the `needsUpdate` flag of
   * {@link InstancedMesh#instanceMatrix} to `true` after updating all the colors.
   *
   * @param {number} index - The instance index.
   * @param {Matrix4} matrix - The local transformation.
   */
  setMatrixAt(t, e) {
    e.toArray(this.instanceMatrix.array, t * 16);
  }
  /**
   * Sets the morph target weights to the defined instance. Make sure you set the `needsUpdate` flag of
   * {@link InstancedMesh#morphTexture} to `true` after updating all the influences.
   *
   * @param {number} index - The instance index.
   * @param {Mesh} object -  A mesh which `morphTargetInfluences` property containing the morph target weights
   * of a single instance.
   */
  setMorphAt(t, e) {
    const n = e.morphTargetInfluences, r = n.length + 1;
    this.morphTexture === null && (this.morphTexture = new Fr(new Float32Array(r * this.count), r, this.count, zr, Qe));
    const s = this.morphTexture.source.data.data;
    let o = 0;
    for (let l = 0; l < n.length; l++)
      o += n[l];
    const a = this.geometry.morphTargetsRelative ? 1 : 1 - o, c = r * t;
    s[c] = a, s.set(n, c + 1);
  }
  updateMorphTargets() {
  }
  /**
   * Frees the GPU-related resources allocated by this instance. Call this
   * method whenever this instance is no longer used in your app.
   */
  dispose() {
    this.dispatchEvent({ type: "dispose" }), this.morphTexture !== null && (this.morphTexture.dispose(), this.morphTexture = null);
  }
}
const ms = /* @__PURE__ */ new U(), Dh = /* @__PURE__ */ new U(), Lh = /* @__PURE__ */ new Ht();
class Sn {
  /**
   * Constructs a new plane.
   *
   * @param {Vector3} [normal=(1,0,0)] - A unit length vector defining the normal of the plane.
   * @param {number} [constant=0] - The signed distance from the origin to the plane.
   */
  constructor(t = new U(1, 0, 0), e = 0) {
    this.isPlane = !0, this.normal = t, this.constant = e;
  }
  /**
   * Sets the plane components by copying the given values.
   *
   * @param {Vector3} normal - The normal.
   * @param {number} constant - The constant.
   * @return {Plane} A reference to this plane.
   */
  set(t, e) {
    return this.normal.copy(t), this.constant = e, this;
  }
  /**
   * Sets the plane components by defining `x`, `y`, `z` as the
   * plane normal and `w` as the constant.
   *
   * @param {number} x - The value for the normal's x component.
   * @param {number} y - The value for the normal's y component.
   * @param {number} z - The value for the normal's z component.
   * @param {number} w - The constant value.
   * @return {Plane} A reference to this plane.
   */
  setComponents(t, e, n, r) {
    return this.normal.set(t, e, n), this.constant = r, this;
  }
  /**
   * Sets the plane from the given normal and coplanar point (that is a point
   * that lies onto the plane).
   *
   * @param {Vector3} normal - The normal.
   * @param {Vector3} point - A coplanar point.
   * @return {Plane} A reference to this plane.
   */
  setFromNormalAndCoplanarPoint(t, e) {
    return this.normal.copy(t), this.constant = -e.dot(this.normal), this;
  }
  /**
   * Sets the plane from three coplanar points. The winding order is
   * assumed to be counter-clockwise, and determines the direction of
   * the plane normal.
   *
   * @param {Vector3} a - The first coplanar point.
   * @param {Vector3} b - The second coplanar point.
   * @param {Vector3} c - The third coplanar point.
   * @return {Plane} A reference to this plane.
   */
  setFromCoplanarPoints(t, e, n) {
    const r = ms.subVectors(n, e).cross(Dh.subVectors(t, e)).normalize();
    return this.setFromNormalAndCoplanarPoint(r, t), this;
  }
  /**
   * Copies the values of the given plane to this instance.
   *
   * @param {Plane} plane - The plane to copy.
   * @return {Plane} A reference to this plane.
   */
  copy(t) {
    return this.normal.copy(t.normal), this.constant = t.constant, this;
  }
  /**
   * Normalizes the plane normal and adjusts the constant accordingly.
   *
   * @return {Plane} A reference to this plane.
   */
  normalize() {
    const t = 1 / this.normal.length();
    return this.normal.multiplyScalar(t), this.constant *= t, this;
  }
  /**
   * Negates both the plane normal and the constant.
   *
   * @return {Plane} A reference to this plane.
   */
  negate() {
    return this.constant *= -1, this.normal.negate(), this;
  }
  /**
   * Returns the signed distance from the given point to this plane.
   *
   * @param {Vector3} point - The point to compute the distance for.
   * @return {number} The signed distance.
   */
  distanceToPoint(t) {
    return this.normal.dot(t) + this.constant;
  }
  /**
   * Returns the signed distance from the given sphere to this plane.
   *
   * @param {Sphere} sphere - The sphere to compute the distance for.
   * @return {number} The signed distance.
   */
  distanceToSphere(t) {
    return this.distanceToPoint(t.center) - t.radius;
  }
  /**
   * Projects a the given point onto the plane.
   *
   * @param {Vector3} point - The point to project.
   * @param {Vector3} target - The target vector that is used to store the method's result.
   * @return {Vector3} The projected point on the plane.
   */
  projectPoint(t, e) {
    return e.copy(t).addScaledVector(this.normal, -this.distanceToPoint(t));
  }
  /**
   * Returns the intersection point of the passed line and the plane. Returns
   * `null` if the line does not intersect. Returns the line's starting point if
   * the line is coplanar with the plane.
   *
   * @param {Line3} line - The line to compute the intersection for.
   * @param {Vector3} target - The target vector that is used to store the method's result.
   * @return {?Vector3} The intersection point.
   */
  intersectLine(t, e) {
    const n = t.delta(ms), r = this.normal.dot(n);
    if (r === 0)
      return this.distanceToPoint(t.start) === 0 ? e.copy(t.start) : null;
    const s = -(t.start.dot(this.normal) + this.constant) / r;
    return s < 0 || s > 1 ? null : e.copy(t.start).addScaledVector(n, s);
  }
  /**
   * Returns `true` if the given line segment intersects with (passes through) the plane.
   *
   * @param {Line3} line - The line to test.
   * @return {boolean} Whether the given line segment intersects with the plane or not.
   */
  intersectsLine(t) {
    const e = this.distanceToPoint(t.start), n = this.distanceToPoint(t.end);
    return e < 0 && n > 0 || n < 0 && e > 0;
  }
  /**
   * Returns `true` if the given bounding box intersects with the plane.
   *
   * @param {Box3} box - The bounding box to test.
   * @return {boolean} Whether the given bounding box intersects with the plane or not.
   */
  intersectsBox(t) {
    return t.intersectsPlane(this);
  }
  /**
   * Returns `true` if the given bounding sphere intersects with the plane.
   *
   * @param {Sphere} sphere - The bounding sphere to test.
   * @return {boolean} Whether the given bounding sphere intersects with the plane or not.
   */
  intersectsSphere(t) {
    return t.intersectsPlane(this);
  }
  /**
   * Returns a coplanar vector to the plane, by calculating the
   * projection of the normal at the origin onto the plane.
   *
   * @param {Vector3} target - The target vector that is used to store the method's result.
   * @return {Vector3} The coplanar point.
   */
  coplanarPoint(t) {
    return t.copy(this.normal).multiplyScalar(-this.constant);
  }
  /**
   * Apply a 4x4 matrix to the plane. The matrix must be an affine, homogeneous transform.
   *
   * The optional normal matrix can be pre-computed like so:
   * ```js
   * const optionalNormalMatrix = new THREE.Matrix3().getNormalMatrix( matrix );
   * ```
   *
   * @param {Matrix4} matrix - The transformation matrix.
   * @param {Matrix4} [optionalNormalMatrix] - A pre-computed normal matrix.
   * @return {Plane} A reference to this plane.
   */
  applyMatrix4(t, e) {
    const n = e || Lh.getNormalMatrix(t), r = this.coplanarPoint(ms).applyMatrix4(t), s = this.normal.applyMatrix3(n).normalize();
    return this.constant = -r.dot(s), this;
  }
  /**
   * Translates the plane by the distance defined by the given offset vector.
   * Note that this only affects the plane constant and will not affect the normal vector.
   *
   * @param {Vector3} offset - The offset vector.
   * @return {Plane} A reference to this plane.
   */
  translate(t) {
    return this.constant -= t.dot(this.normal), this;
  }
  /**
   * Returns `true` if this plane is equal with the given one.
   *
   * @param {Plane} plane - The plane to test for equality.
   * @return {boolean} Whether this plane is equal with the given one.
   */
  equals(t) {
    return t.normal.equals(this.normal) && t.constant === this.constant;
  }
  /**
   * Returns a new plane with copied values from this instance.
   *
   * @return {Plane} A clone of this instance.
   */
  clone() {
    return new this.constructor().copy(this);
  }
}
const In = /* @__PURE__ */ new Zi(), Ih = /* @__PURE__ */ new ht(0.5, 0.5), vr = /* @__PURE__ */ new U();
class zo {
  /**
   * Constructs a new frustum.
   *
   * @param {Plane} [p0] - The first plane that encloses the frustum.
   * @param {Plane} [p1] - The second plane that encloses the frustum.
   * @param {Plane} [p2] - The third plane that encloses the frustum.
   * @param {Plane} [p3] - The fourth plane that encloses the frustum.
   * @param {Plane} [p4] - The fifth plane that encloses the frustum.
   * @param {Plane} [p5] - The sixth plane that encloses the frustum.
   */
  constructor(t = new Sn(), e = new Sn(), n = new Sn(), r = new Sn(), s = new Sn(), o = new Sn()) {
    this.planes = [t, e, n, r, s, o];
  }
  /**
   * Sets the frustum planes by copying the given planes.
   *
   * @param {Plane} [p0] - The first plane that encloses the frustum.
   * @param {Plane} [p1] - The second plane that encloses the frustum.
   * @param {Plane} [p2] - The third plane that encloses the frustum.
   * @param {Plane} [p3] - The fourth plane that encloses the frustum.
   * @param {Plane} [p4] - The fifth plane that encloses the frustum.
   * @param {Plane} [p5] - The sixth plane that encloses the frustum.
   * @return {Frustum} A reference to this frustum.
   */
  set(t, e, n, r, s, o) {
    const a = this.planes;
    return a[0].copy(t), a[1].copy(e), a[2].copy(n), a[3].copy(r), a[4].copy(s), a[5].copy(o), this;
  }
  /**
   * Copies the values of the given frustum to this instance.
   *
   * @param {Frustum} frustum - The frustum to copy.
   * @return {Frustum} A reference to this frustum.
   */
  copy(t) {
    const e = this.planes;
    for (let n = 0; n < 6; n++)
      e[n].copy(t.planes[n]);
    return this;
  }
  /**
   * Sets the frustum planes from the given projection matrix.
   *
   * @param {Matrix4} m - The projection matrix.
   * @param {(WebGLCoordinateSystem|WebGPUCoordinateSystem)} coordinateSystem - The coordinate system.
   * @param {boolean} [reversedDepth=false] - Whether to use a reversed depth.
   * @return {Frustum} A reference to this frustum.
   */
  setFromProjectionMatrix(t, e = tn, n = !1) {
    const r = this.planes, s = t.elements, o = s[0], a = s[1], c = s[2], l = s[3], h = s[4], u = s[5], f = s[6], p = s[7], g = s[8], x = s[9], m = s[10], d = s[11], S = s[12], y = s[13], v = s[14], A = s[15];
    if (r[0].setComponents(l - o, p - h, d - g, A - S).normalize(), r[1].setComponents(l + o, p + h, d + g, A + S).normalize(), r[2].setComponents(l + a, p + u, d + x, A + y).normalize(), r[3].setComponents(l - a, p - u, d - x, A - y).normalize(), n)
      r[4].setComponents(c, f, m, v).normalize(), r[5].setComponents(l - c, p - f, d - m, A - v).normalize();
    else if (r[4].setComponents(l - c, p - f, d - m, A - v).normalize(), e === tn)
      r[5].setComponents(l + c, p + f, d + m, A + v).normalize();
    else if (e === Nr)
      r[5].setComponents(c, f, m, v).normalize();
    else
      throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: " + e);
    return this;
  }
  /**
   * Returns `true` if the 3D object's bounding sphere is intersecting this frustum.
   *
   * Note that the 3D object must have a geometry so that the bounding sphere can be calculated.
   *
   * @param {Object3D} object - The 3D object to test.
   * @return {boolean} Whether the 3D object's bounding sphere is intersecting this frustum or not.
   */
  intersectsObject(t) {
    if (t.boundingSphere !== void 0)
      t.boundingSphere === null && t.computeBoundingSphere(), In.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);
    else {
      const e = t.geometry;
      e.boundingSphere === null && e.computeBoundingSphere(), In.copy(e.boundingSphere).applyMatrix4(t.matrixWorld);
    }
    return this.intersectsSphere(In);
  }
  /**
   * Returns `true` if the given sprite is intersecting this frustum.
   *
   * @param {Sprite} sprite - The sprite to test.
   * @return {boolean} Whether the sprite is intersecting this frustum or not.
   */
  intersectsSprite(t) {
    In.center.set(0, 0, 0);
    const e = Ih.distanceTo(t.center);
    return In.radius = 0.7071067811865476 + e, In.applyMatrix4(t.matrixWorld), this.intersectsSphere(In);
  }
  /**
   * Returns `true` if the given bounding sphere is intersecting this frustum.
   *
   * @param {Sphere} sphere - The bounding sphere to test.
   * @return {boolean} Whether the bounding sphere is intersecting this frustum or not.
   */
  intersectsSphere(t) {
    const e = this.planes, n = t.center, r = -t.radius;
    for (let s = 0; s < 6; s++)
      if (e[s].distanceToPoint(n) < r)
        return !1;
    return !0;
  }
  /**
   * Returns `true` if the given bounding box is intersecting this frustum.
   *
   * @param {Box3} box - The bounding box to test.
   * @return {boolean} Whether the bounding box is intersecting this frustum or not.
   */
  intersectsBox(t) {
    const e = this.planes;
    for (let n = 0; n < 6; n++) {
      const r = e[n];
      if (vr.x = r.normal.x > 0 ? t.max.x : t.min.x, vr.y = r.normal.y > 0 ? t.max.y : t.min.y, vr.z = r.normal.z > 0 ? t.max.z : t.min.z, r.distanceToPoint(vr) < 0)
        return !1;
    }
    return !0;
  }
  /**
   * Returns `true` if the given point lies within the frustum.
   *
   * @param {Vector3} point - The point to test.
   * @return {boolean} Whether the point lies within this frustum or not.
   */
  containsPoint(t) {
    const e = this.planes;
    for (let n = 0; n < 6; n++)
      if (e[n].distanceToPoint(t) < 0)
        return !1;
    return !0;
  }
  /**
   * Returns a new frustum with copied values from this instance.
   *
   * @return {Frustum} A clone of this instance.
   */
  clone() {
    return new this.constructor().copy(this);
  }
}
class Hr extends Me {
  /**
   * Constructs a new texture.
   *
   * @param {HTMLCanvasElement} [canvas] - The HTML canvas element.
   * @param {number} [mapping=Texture.DEFAULT_MAPPING] - The texture mapping.
   * @param {number} [wrapS=ClampToEdgeWrapping] - The wrapS value.
   * @param {number} [wrapT=ClampToEdgeWrapping] - The wrapT value.
   * @param {number} [magFilter=LinearFilter] - The mag filter value.
   * @param {number} [minFilter=LinearMipmapLinearFilter] - The min filter value.
   * @param {number} [format=RGBAFormat] - The texture format.
   * @param {number} [type=UnsignedByteType] - The texture type.
   * @param {number} [anisotropy=Texture.DEFAULT_ANISOTROPY] - The anisotropy value.
   */
  constructor(t, e, n, r, s, o, a, c, l) {
    super(t, e, n, r, s, o, a, c, l), this.isCanvasTexture = !0, this.needsUpdate = !0;
  }
}
class ko extends Me {
  /**
   * Constructs a new depth texture.
   *
   * @param {number} width - The width of the texture.
   * @param {number} height - The height of the texture.
   * @param {number} [type=UnsignedIntType] - The texture type.
   * @param {number} [mapping=Texture.DEFAULT_MAPPING] - The texture mapping.
   * @param {number} [wrapS=ClampToEdgeWrapping] - The wrapS value.
   * @param {number} [wrapT=ClampToEdgeWrapping] - The wrapT value.
   * @param {number} [magFilter=LinearFilter] - The mag filter value.
   * @param {number} [minFilter=LinearFilter] - The min filter value.
   * @param {number} [anisotropy=Texture.DEFAULT_ANISOTROPY] - The anisotropy value.
   * @param {number} [format=DepthFormat] - The texture format.
   * @param {number} [depth=1] - The depth of the texture.
   */
  constructor(t, e, n = Hn, r, s, o, a = Oe, c = Oe, l, h = Hi, u = 1) {
    if (h !== Hi && h !== Vi)
      throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");
    const f = { width: t, height: e, depth: u };
    super(f, r, s, o, a, c, h, n, l), this.isDepthTexture = !0, this.flipY = !1, this.generateMipmaps = !1, this.compareFunction = null;
  }
  copy(t) {
    return super.copy(t), this.source = new Uo(Object.assign({}, t.image)), this.compareFunction = t.compareFunction, this;
  }
  toJSON(t) {
    const e = super.toJSON(t);
    return this.compareFunction !== null && (e.compareFunction = this.compareFunction), e;
  }
}
class kc extends Me {
  /**
   * Creates a new raw texture.
   *
   * @param {?(WebGLTexture|GPUTexture)} [sourceTexture=null] - The external texture.
   */
  constructor(t = null) {
    super(), this.sourceTexture = t, this.isExternalTexture = !0;
  }
  copy(t) {
    return super.copy(t), this.sourceTexture = t.sourceTexture, this;
  }
}
class Vr extends Re {
  /**
   * Constructs a new cylinder geometry.
   *
   * @param {number} [radiusTop=1] - Radius of the cylinder at the top.
   * @param {number} [radiusBottom=1] - Radius of the cylinder at the bottom.
   * @param {number} [height=1] - Height of the cylinder.
   * @param {number} [radialSegments=32] - Number of segmented faces around the circumference of the cylinder.
   * @param {number} [heightSegments=1] - Number of rows of faces along the height of the cylinder.
   * @param {boolean} [openEnded=false] - Whether the base of the cylinder is open or capped.
   * @param {number} [thetaStart=0] - Start angle for first segment, in radians.
   * @param {number} [thetaLength=Math.PI*2] - The central angle, often called theta, of the circular sector, in radians.
   * The default value results in a complete cylinder.
   */
  constructor(t = 1, e = 1, n = 1, r = 32, s = 1, o = !1, a = 0, c = Math.PI * 2) {
    super(), this.type = "CylinderGeometry", this.parameters = {
      radiusTop: t,
      radiusBottom: e,
      height: n,
      radialSegments: r,
      heightSegments: s,
      openEnded: o,
      thetaStart: a,
      thetaLength: c
    };
    const l = this;
    r = Math.floor(r), s = Math.floor(s);
    const h = [], u = [], f = [], p = [];
    let g = 0;
    const x = [], m = n / 2;
    let d = 0;
    S(), o === !1 && (t > 0 && y(!0), e > 0 && y(!1)), this.setIndex(h), this.setAttribute("position", new fe(u, 3)), this.setAttribute("normal", new fe(f, 3)), this.setAttribute("uv", new fe(p, 2));
    function S() {
      const v = new U(), A = new U();
      let w = 0;
      const R = (e - t) / n;
      for (let P = 0; P <= s; P++) {
        const b = [], E = P / s, D = E * (e - t) + t;
        for (let k = 0; k <= r; k++) {
          const Y = k / r, J = Y * c + a, tt = Math.sin(J), Q = Math.cos(J);
          A.x = D * tt, A.y = -E * n + m, A.z = D * Q, u.push(A.x, A.y, A.z), v.set(tt, R, Q).normalize(), f.push(v.x, v.y, v.z), p.push(Y, 1 - E), b.push(g++);
        }
        x.push(b);
      }
      for (let P = 0; P < r; P++)
        for (let b = 0; b < s; b++) {
          const E = x[b][P], D = x[b + 1][P], k = x[b + 1][P + 1], Y = x[b][P + 1];
          (t > 0 || b !== 0) && (h.push(E, D, Y), w += 3), (e > 0 || b !== s - 1) && (h.push(D, k, Y), w += 3);
        }
      l.addGroup(d, w, 0), d += w;
    }
    function y(v) {
      const A = g, w = new ht(), R = new U();
      let P = 0;
      const b = v === !0 ? t : e, E = v === !0 ? 1 : -1;
      for (let k = 1; k <= r; k++)
        u.push(0, m * E, 0), f.push(0, E, 0), p.push(0.5, 0.5), g++;
      const D = g;
      for (let k = 0; k <= r; k++) {
        const J = k / r * c + a, tt = Math.cos(J), Q = Math.sin(J);
        R.x = b * Q, R.y = m * E, R.z = b * tt, u.push(R.x, R.y, R.z), f.push(0, E, 0), w.x = tt * 0.5 + 0.5, w.y = Q * 0.5 * E + 0.5, p.push(w.x, w.y), g++;
      }
      for (let k = 0; k < r; k++) {
        const Y = A + k, J = D + k;
        v === !0 ? h.push(J, J + 1, Y) : h.push(J + 1, J, Y), P += 3;
      }
      l.addGroup(d, P, v === !0 ? 1 : 2), d += P;
    }
  }
  copy(t) {
    return super.copy(t), this.parameters = Object.assign({}, t.parameters), this;
  }
  /**
   * Factory method for creating an instance of this class from the given
   * JSON object.
   *
   * @param {Object} data - A JSON object representing the serialized geometry.
   * @return {CylinderGeometry} A new instance.
   */
  static fromJSON(t) {
    return new Vr(t.radiusTop, t.radiusBottom, t.height, t.radialSegments, t.heightSegments, t.openEnded, t.thetaStart, t.thetaLength);
  }
}
class Ho extends Vr {
  /**
   * Constructs a new cone geometry.
   *
   * @param {number} [radius=1] - Radius of the cone base.
   * @param {number} [height=1] - Height of the cone.
   * @param {number} [radialSegments=32] - Number of segmented faces around the circumference of the cone.
   * @param {number} [heightSegments=1] - Number of rows of faces along the height of the cone.
   * @param {boolean} [openEnded=false] - Whether the base of the cone is open or capped.
   * @param {number} [thetaStart=0] - Start angle for first segment, in radians.
   * @param {number} [thetaLength=Math.PI*2] - The central angle, often called theta, of the circular sector, in radians.
   * The default value results in a complete cone.
   */
  constructor(t = 1, e = 1, n = 32, r = 1, s = !1, o = 0, a = Math.PI * 2) {
    super(0, t, e, n, r, s, o, a), this.type = "ConeGeometry", this.parameters = {
      radius: t,
      height: e,
      radialSegments: n,
      heightSegments: r,
      openEnded: s,
      thetaStart: o,
      thetaLength: a
    };
  }
  /**
   * Factory method for creating an instance of this class from the given
   * JSON object.
   *
   * @param {Object} data - A JSON object representing the serialized geometry.
   * @return {ConeGeometry} A new instance.
   */
  static fromJSON(t) {
    return new Ho(t.radius, t.height, t.radialSegments, t.heightSegments, t.openEnded, t.thetaStart, t.thetaLength);
  }
}
class Vo extends Re {
  /**
   * Constructs a new polyhedron geometry.
   *
   * @param {Array<number>} [vertices] - A flat array of vertices describing the base shape.
   * @param {Array<number>} [indices] - A flat array of indices describing the base shape.
   * @param {number} [radius=1] - The radius of the shape.
   * @param {number} [detail=0] - How many levels to subdivide the geometry. The more detail, the smoother the shape.
   */
  constructor(t = [], e = [], n = 1, r = 0) {
    super(), this.type = "PolyhedronGeometry", this.parameters = {
      vertices: t,
      indices: e,
      radius: n,
      detail: r
    };
    const s = [], o = [];
    a(r), l(n), h(), this.setAttribute("position", new fe(s, 3)), this.setAttribute("normal", new fe(s.slice(), 3)), this.setAttribute("uv", new fe(o, 2)), r === 0 ? this.computeVertexNormals() : this.normalizeNormals();
    function a(S) {
      const y = new U(), v = new U(), A = new U();
      for (let w = 0; w < e.length; w += 3)
        p(e[w + 0], y), p(e[w + 1], v), p(e[w + 2], A), c(y, v, A, S);
    }
    function c(S, y, v, A) {
      const w = A + 1, R = [];
      for (let P = 0; P <= w; P++) {
        R[P] = [];
        const b = S.clone().lerp(v, P / w), E = y.clone().lerp(v, P / w), D = w - P;
        for (let k = 0; k <= D; k++)
          k === 0 && P === w ? R[P][k] = b : R[P][k] = b.clone().lerp(E, k / D);
      }
      for (let P = 0; P < w; P++)
        for (let b = 0; b < 2 * (w - P) - 1; b++) {
          const E = Math.floor(b / 2);
          b % 2 === 0 ? (f(R[P][E + 1]), f(R[P + 1][E]), f(R[P][E])) : (f(R[P][E + 1]), f(R[P + 1][E + 1]), f(R[P + 1][E]));
        }
    }
    function l(S) {
      const y = new U();
      for (let v = 0; v < s.length; v += 3)
        y.x = s[v + 0], y.y = s[v + 1], y.z = s[v + 2], y.normalize().multiplyScalar(S), s[v + 0] = y.x, s[v + 1] = y.y, s[v + 2] = y.z;
    }
    function h() {
      const S = new U();
      for (let y = 0; y < s.length; y += 3) {
        S.x = s[y + 0], S.y = s[y + 1], S.z = s[y + 2];
        const v = m(S) / 2 / Math.PI + 0.5, A = d(S) / Math.PI + 0.5;
        o.push(v, 1 - A);
      }
      g(), u();
    }
    function u() {
      for (let S = 0; S < o.length; S += 6) {
        const y = o[S + 0], v = o[S + 2], A = o[S + 4], w = Math.max(y, v, A), R = Math.min(y, v, A);
        w > 0.9 && R < 0.1 && (y < 0.2 && (o[S + 0] += 1), v < 0.2 && (o[S + 2] += 1), A < 0.2 && (o[S + 4] += 1));
      }
    }
    function f(S) {
      s.push(S.x, S.y, S.z);
    }
    function p(S, y) {
      const v = S * 3;
      y.x = t[v + 0], y.y = t[v + 1], y.z = t[v + 2];
    }
    function g() {
      const S = new U(), y = new U(), v = new U(), A = new U(), w = new ht(), R = new ht(), P = new ht();
      for (let b = 0, E = 0; b < s.length; b += 9, E += 6) {
        S.set(s[b + 0], s[b + 1], s[b + 2]), y.set(s[b + 3], s[b + 4], s[b + 5]), v.set(s[b + 6], s[b + 7], s[b + 8]), w.set(o[E + 0], o[E + 1]), R.set(o[E + 2], o[E + 3]), P.set(o[E + 4], o[E + 5]), A.copy(S).add(y).add(v).divideScalar(3);
        const D = m(A);
        x(w, E + 0, S, D), x(R, E + 2, y, D), x(P, E + 4, v, D);
      }
    }
    function x(S, y, v, A) {
      A < 0 && S.x === 1 && (o[y] = S.x - 1), v.x === 0 && v.z === 0 && (o[y] = A / 2 / Math.PI + 0.5);
    }
    function m(S) {
      return Math.atan2(S.z, -S.x);
    }
    function d(S) {
      return Math.atan2(-S.y, Math.sqrt(S.x * S.x + S.z * S.z));
    }
  }
  copy(t) {
    return super.copy(t), this.parameters = Object.assign({}, t.parameters), this;
  }
  /**
   * Factory method for creating an instance of this class from the given
   * JSON object.
   *
   * @param {Object} data - A JSON object representing the serialized geometry.
   * @return {PolyhedronGeometry} A new instance.
   */
  static fromJSON(t) {
    return new Vo(t.vertices, t.indices, t.radius, t.details);
  }
}
class rn {
  /**
   * Constructs a new curve.
   */
  constructor() {
    this.type = "Curve", this.arcLengthDivisions = 200, this.needsUpdate = !1, this.cacheArcLengths = null;
  }
  /**
   * This method returns a vector in 2D or 3D space (depending on the curve definition)
   * for the given interpolation factor.
   *
   * @abstract
   * @param {number} t - A interpolation factor representing a position on the curve. Must be in the range `[0,1]`.
   * @param {(Vector2|Vector3)} [optionalTarget] - The optional target vector the result is written to.
   * @return {(Vector2|Vector3)} The position on the curve. It can be a 2D or 3D vector depending on the curve definition.
   */
  getPoint() {
    console.warn("THREE.Curve: .getPoint() not implemented.");
  }
  /**
   * This method returns a vector in 2D or 3D space (depending on the curve definition)
   * for the given interpolation factor. Unlike {@link Curve#getPoint}, this method honors the length
   * of the curve which equidistant samples.
   *
   * @param {number} u - A interpolation factor representing a position on the curve. Must be in the range `[0,1]`.
   * @param {(Vector2|Vector3)} [optionalTarget] - The optional target vector the result is written to.
   * @return {(Vector2|Vector3)} The position on the curve. It can be a 2D or 3D vector depending on the curve definition.
   */
  getPointAt(t, e) {
    const n = this.getUtoTmapping(t);
    return this.getPoint(n, e);
  }
  /**
   * This method samples the curve via {@link Curve#getPoint} and returns an array of points representing
   * the curve shape.
   *
   * @param {number} [divisions=5] - The number of divisions.
   * @return {Array<(Vector2|Vector3)>} An array holding the sampled curve values. The number of points is `divisions + 1`.
   */
  getPoints(t = 5) {
    const e = [];
    for (let n = 0; n <= t; n++)
      e.push(this.getPoint(n / t));
    return e;
  }
  // Get sequence of points using getPointAt( u )
  /**
   * This method samples the curve via {@link Curve#getPointAt} and returns an array of points representing
   * the curve shape. Unlike {@link Curve#getPoints}, this method returns equi-spaced points across the entire
   * curve.
   *
   * @param {number} [divisions=5] - The number of divisions.
   * @return {Array<(Vector2|Vector3)>} An array holding the sampled curve values. The number of points is `divisions + 1`.
   */
  getSpacedPoints(t = 5) {
    const e = [];
    for (let n = 0; n <= t; n++)
      e.push(this.getPointAt(n / t));
    return e;
  }
  /**
   * Returns the total arc length of the curve.
   *
   * @return {number} The length of the curve.
   */
  getLength() {
    const t = this.getLengths();
    return t[t.length - 1];
  }
  /**
   * Returns an array of cumulative segment lengths of the curve.
   *
   * @param {number} [divisions=this.arcLengthDivisions] - The number of divisions.
   * @return {Array<number>} An array holding the cumulative segment lengths.
   */
  getLengths(t = this.arcLengthDivisions) {
    if (this.cacheArcLengths && this.cacheArcLengths.length === t + 1 && !this.needsUpdate)
      return this.cacheArcLengths;
    this.needsUpdate = !1;
    const e = [];
    let n, r = this.getPoint(0), s = 0;
    e.push(0);
    for (let o = 1; o <= t; o++)
      n = this.getPoint(o / t), s += n.distanceTo(r), e.push(s), r = n;
    return this.cacheArcLengths = e, e;
  }
  /**
   * Update the cumulative segment distance cache. The method must be called
   * every time curve parameters are changed. If an updated curve is part of a
   * composed curve like {@link CurvePath}, this method must be called on the
   * composed curve, too.
   */
  updateArcLengths() {
    this.needsUpdate = !0, this.getLengths();
  }
  /**
   * Given an interpolation factor in the range `[0,1]`, this method returns an updated
   * interpolation factor in the same range that can be ued to sample equidistant points
   * from a curve.
   *
   * @param {number} u - The interpolation factor.
   * @param {?number} distance - An optional distance on the curve.
   * @return {number} The updated interpolation factor.
   */
  getUtoTmapping(t, e = null) {
    const n = this.getLengths();
    let r = 0;
    const s = n.length;
    let o;
    e ? o = e : o = t * n[s - 1];
    let a = 0, c = s - 1, l;
    for (; a <= c; )
      if (r = Math.floor(a + (c - a) / 2), l = n[r] - o, l < 0)
        a = r + 1;
      else if (l > 0)
        c = r - 1;
      else {
        c = r;
        break;
      }
    if (r = c, n[r] === o)
      return r / (s - 1);
    const h = n[r], f = n[r + 1] - h, p = (o - h) / f;
    return (r + p) / (s - 1);
  }
  /**
   * Returns a unit vector tangent for the given interpolation factor.
   * If the derived curve does not implement its tangent derivation,
   * two points a small delta apart will be used to find its gradient
   * which seems to give a reasonable approximation.
   *
   * @param {number} t - The interpolation factor.
   * @param {(Vector2|Vector3)} [optionalTarget] - The optional target vector the result is written to.
   * @return {(Vector2|Vector3)} The tangent vector.
   */
  getTangent(t, e) {
    let r = t - 1e-4, s = t + 1e-4;
    r < 0 && (r = 0), s > 1 && (s = 1);
    const o = this.getPoint(r), a = this.getPoint(s), c = e || (o.isVector2 ? new ht() : new U());
    return c.copy(a).sub(o).normalize(), c;
  }
  /**
   * Same as {@link Curve#getTangent} but with equidistant samples.
   *
   * @param {number} u - The interpolation factor.
   * @param {(Vector2|Vector3)} [optionalTarget] - The optional target vector the result is written to.
   * @return {(Vector2|Vector3)} The tangent vector.
   * @see {@link Curve#getPointAt}
   */
  getTangentAt(t, e) {
    const n = this.getUtoTmapping(t);
    return this.getTangent(n, e);
  }
  /**
   * Generates the Frenet Frames. Requires a curve definition in 3D space. Used
   * in geometries like {@link TubeGeometry} or {@link ExtrudeGeometry}.
   *
   * @param {number} segments - The number of segments.
   * @param {boolean} [closed=false] - Whether the curve is closed or not.
   * @return {{tangents: Array<Vector3>, normals: Array<Vector3>, binormals: Array<Vector3>}} The Frenet Frames.
   */
  computeFrenetFrames(t, e = !1) {
    const n = new U(), r = [], s = [], o = [], a = new U(), c = new $t();
    for (let p = 0; p <= t; p++) {
      const g = p / t;
      r[p] = this.getTangentAt(g, new U());
    }
    s[0] = new U(), o[0] = new U();
    let l = Number.MAX_VALUE;
    const h = Math.abs(r[0].x), u = Math.abs(r[0].y), f = Math.abs(r[0].z);
    h <= l && (l = h, n.set(1, 0, 0)), u <= l && (l = u, n.set(0, 1, 0)), f <= l && n.set(0, 0, 1), a.crossVectors(r[0], n).normalize(), s[0].crossVectors(r[0], a), o[0].crossVectors(r[0], s[0]);
    for (let p = 1; p <= t; p++) {
      if (s[p] = s[p - 1].clone(), o[p] = o[p - 1].clone(), a.crossVectors(r[p - 1], r[p]), a.length() > Number.EPSILON) {
        a.normalize();
        const g = Math.acos(Gt(r[p - 1].dot(r[p]), -1, 1));
        s[p].applyMatrix4(c.makeRotationAxis(a, g));
      }
      o[p].crossVectors(r[p], s[p]);
    }
    if (e === !0) {
      let p = Math.acos(Gt(s[0].dot(s[t]), -1, 1));
      p /= t, r[0].dot(a.crossVectors(s[0], s[t])) > 0 && (p = -p);
      for (let g = 1; g <= t; g++)
        s[g].applyMatrix4(c.makeRotationAxis(r[g], p * g)), o[g].crossVectors(r[g], s[g]);
    }
    return {
      tangents: r,
      normals: s,
      binormals: o
    };
  }
  /**
   * Returns a new curve with copied values from this instance.
   *
   * @return {Curve} A clone of this instance.
   */
  clone() {
    return new this.constructor().copy(this);
  }
  /**
   * Copies the values of the given curve to this instance.
   *
   * @param {Curve} source - The curve to copy.
   * @return {Curve} A reference to this curve.
   */
  copy(t) {
    return this.arcLengthDivisions = t.arcLengthDivisions, this;
  }
  /**
   * Serializes the curve into JSON.
   *
   * @return {Object} A JSON object representing the serialized curve.
   * @see {@link ObjectLoader#parse}
   */
  toJSON() {
    const t = {
      metadata: {
        version: 4.7,
        type: "Curve",
        generator: "Curve.toJSON"
      }
    };
    return t.arcLengthDivisions = this.arcLengthDivisions, t.type = this.type, t;
  }
  /**
   * Deserializes the curve from the given JSON.
   *
   * @param {Object} json - The JSON holding the serialized curve.
   * @return {Curve} A reference to this curve.
   */
  fromJSON(t) {
    return this.arcLengthDivisions = t.arcLengthDivisions, this;
  }
}
class Go extends rn {
  /**
   * Constructs a new ellipse curve.
   *
   * @param {number} [aX=0] - The X center of the ellipse.
   * @param {number} [aY=0] - The Y center of the ellipse.
   * @param {number} [xRadius=1] - The radius of the ellipse in the x direction.
   * @param {number} [yRadius=1] - The radius of the ellipse in the y direction.
   * @param {number} [aStartAngle=0] - The start angle of the curve in radians starting from the positive X axis.
   * @param {number} [aEndAngle=Math.PI*2] - The end angle of the curve in radians starting from the positive X axis.
   * @param {boolean} [aClockwise=false] - Whether the ellipse is drawn clockwise or not.
   * @param {number} [aRotation=0] - The rotation angle of the ellipse in radians, counterclockwise from the positive X axis.
   */
  constructor(t = 0, e = 0, n = 1, r = 1, s = 0, o = Math.PI * 2, a = !1, c = 0) {
    super(), this.isEllipseCurve = !0, this.type = "EllipseCurve", this.aX = t, this.aY = e, this.xRadius = n, this.yRadius = r, this.aStartAngle = s, this.aEndAngle = o, this.aClockwise = a, this.aRotation = c;
  }
  /**
   * Returns a point on the curve.
   *
   * @param {number} t - A interpolation factor representing a position on the curve. Must be in the range `[0,1]`.
   * @param {Vector2} [optionalTarget] - The optional target vector the result is written to.
   * @return {Vector2} The position on the curve.
   */
  getPoint(t, e = new ht()) {
    const n = e, r = Math.PI * 2;
    let s = this.aEndAngle - this.aStartAngle;
    const o = Math.abs(s) < Number.EPSILON;
    for (; s < 0; ) s += r;
    for (; s > r; ) s -= r;
    s < Number.EPSILON && (o ? s = 0 : s = r), this.aClockwise === !0 && !o && (s === r ? s = -r : s = s - r);
    const a = this.aStartAngle + t * s;
    let c = this.aX + this.xRadius * Math.cos(a), l = this.aY + this.yRadius * Math.sin(a);
    if (this.aRotation !== 0) {
      const h = Math.cos(this.aRotation), u = Math.sin(this.aRotation), f = c - this.aX, p = l - this.aY;
      c = f * h - p * u + this.aX, l = f * u + p * h + this.aY;
    }
    return n.set(c, l);
  }
  copy(t) {
    return super.copy(t), this.aX = t.aX, this.aY = t.aY, this.xRadius = t.xRadius, this.yRadius = t.yRadius, this.aStartAngle = t.aStartAngle, this.aEndAngle = t.aEndAngle, this.aClockwise = t.aClockwise, this.aRotation = t.aRotation, this;
  }
  toJSON() {
    const t = super.toJSON();
    return t.aX = this.aX, t.aY = this.aY, t.xRadius = this.xRadius, t.yRadius = this.yRadius, t.aStartAngle = this.aStartAngle, t.aEndAngle = this.aEndAngle, t.aClockwise = this.aClockwise, t.aRotation = this.aRotation, t;
  }
  fromJSON(t) {
    return super.fromJSON(t), this.aX = t.aX, this.aY = t.aY, this.xRadius = t.xRadius, this.yRadius = t.yRadius, this.aStartAngle = t.aStartAngle, this.aEndAngle = t.aEndAngle, this.aClockwise = t.aClockwise, this.aRotation = t.aRotation, this;
  }
}
class Uh extends Go {
  /**
   * Constructs a new arc curve.
   *
   * @param {number} [aX=0] - The X center of the ellipse.
   * @param {number} [aY=0] - The Y center of the ellipse.
   * @param {number} [aRadius=1] - The radius of the ellipse in the x direction.
   * @param {number} [aStartAngle=0] - The start angle of the curve in radians starting from the positive X axis.
   * @param {number} [aEndAngle=Math.PI*2] - The end angle of the curve in radians starting from the positive X axis.
   * @param {boolean} [aClockwise=false] - Whether the ellipse is drawn clockwise or not.
   */
  constructor(t, e, n, r, s, o) {
    super(t, e, n, n, r, s, o), this.isArcCurve = !0, this.type = "ArcCurve";
  }
}
function Wo() {
  let i = 0, t = 0, e = 0, n = 0;
  function r(s, o, a, c) {
    i = s, t = a, e = -3 * s + 3 * o - 2 * a - c, n = 2 * s - 2 * o + a + c;
  }
  return {
    initCatmullRom: function(s, o, a, c, l) {
      r(o, a, l * (a - s), l * (c - o));
    },
    initNonuniformCatmullRom: function(s, o, a, c, l, h, u) {
      let f = (o - s) / l - (a - s) / (l + h) + (a - o) / h, p = (a - o) / h - (c - o) / (h + u) + (c - a) / u;
      f *= h, p *= h, r(o, a, f, p);
    },
    calc: function(s) {
      const o = s * s, a = o * s;
      return i + t * s + e * o + n * a;
    }
  };
}
const xr = /* @__PURE__ */ new U(), gs = /* @__PURE__ */ new Wo(), _s = /* @__PURE__ */ new Wo(), vs = /* @__PURE__ */ new Wo();
class Nh extends rn {
  /**
   * Constructs a new Catmull-Rom curve.
   *
   * @param {Array<Vector3>} [points] - An array of 3D points defining the curve.
   * @param {boolean} [closed=false] - Whether the curve is closed or not.
   * @param {('centripetal'|'chordal'|'catmullrom')} [curveType='centripetal'] - The curve type.
   * @param {number} [tension=0.5] - Tension of the curve.
   */
  constructor(t = [], e = !1, n = "centripetal", r = 0.5) {
    super(), this.isCatmullRomCurve3 = !0, this.type = "CatmullRomCurve3", this.points = t, this.closed = e, this.curveType = n, this.tension = r;
  }
  /**
   * Returns a point on the curve.
   *
   * @param {number} t - A interpolation factor representing a position on the curve. Must be in the range `[0,1]`.
   * @param {Vector3} [optionalTarget] - The optional target vector the result is written to.
   * @return {Vector3} The position on the curve.
   */
  getPoint(t, e = new U()) {
    const n = e, r = this.points, s = r.length, o = (s - (this.closed ? 0 : 1)) * t;
    let a = Math.floor(o), c = o - a;
    this.closed ? a += a > 0 ? 0 : (Math.floor(Math.abs(a) / s) + 1) * s : c === 0 && a === s - 1 && (a = s - 2, c = 1);
    let l, h;
    this.closed || a > 0 ? l = r[(a - 1) % s] : (xr.subVectors(r[0], r[1]).add(r[0]), l = xr);
    const u = r[a % s], f = r[(a + 1) % s];
    if (this.closed || a + 2 < s ? h = r[(a + 2) % s] : (xr.subVectors(r[s - 1], r[s - 2]).add(r[s - 1]), h = xr), this.curveType === "centripetal" || this.curveType === "chordal") {
      const p = this.curveType === "chordal" ? 0.5 : 0.25;
      let g = Math.pow(l.distanceToSquared(u), p), x = Math.pow(u.distanceToSquared(f), p), m = Math.pow(f.distanceToSquared(h), p);
      x < 1e-4 && (x = 1), g < 1e-4 && (g = x), m < 1e-4 && (m = x), gs.initNonuniformCatmullRom(l.x, u.x, f.x, h.x, g, x, m), _s.initNonuniformCatmullRom(l.y, u.y, f.y, h.y, g, x, m), vs.initNonuniformCatmullRom(l.z, u.z, f.z, h.z, g, x, m);
    } else this.curveType === "catmullrom" && (gs.initCatmullRom(l.x, u.x, f.x, h.x, this.tension), _s.initCatmullRom(l.y, u.y, f.y, h.y, this.tension), vs.initCatmullRom(l.z, u.z, f.z, h.z, this.tension));
    return n.set(
      gs.calc(c),
      _s.calc(c),
      vs.calc(c)
    ), n;
  }
  copy(t) {
    super.copy(t), this.points = [];
    for (let e = 0, n = t.points.length; e < n; e++) {
      const r = t.points[e];
      this.points.push(r.clone());
    }
    return this.closed = t.closed, this.curveType = t.curveType, this.tension = t.tension, this;
  }
  toJSON() {
    const t = super.toJSON();
    t.points = [];
    for (let e = 0, n = this.points.length; e < n; e++) {
      const r = this.points[e];
      t.points.push(r.toArray());
    }
    return t.closed = this.closed, t.curveType = this.curveType, t.tension = this.tension, t;
  }
  fromJSON(t) {
    super.fromJSON(t), this.points = [];
    for (let e = 0, n = t.points.length; e < n; e++) {
      const r = t.points[e];
      this.points.push(new U().fromArray(r));
    }
    return this.closed = t.closed, this.curveType = t.curveType, this.tension = t.tension, this;
  }
}
function Da(i, t, e, n, r) {
  const s = (n - t) * 0.5, o = (r - e) * 0.5, a = i * i, c = i * a;
  return (2 * e - 2 * n + s + o) * c + (-3 * e + 3 * n - 2 * s - o) * a + s * i + e;
}
function Fh(i, t) {
  const e = 1 - i;
  return e * e * t;
}
function Oh(i, t) {
  return 2 * (1 - i) * i * t;
}
function Bh(i, t) {
  return i * i * t;
}
function Ni(i, t, e, n) {
  return Fh(i, t) + Oh(i, e) + Bh(i, n);
}
function zh(i, t) {
  const e = 1 - i;
  return e * e * e * t;
}
function kh(i, t) {
  const e = 1 - i;
  return 3 * e * e * i * t;
}
function Hh(i, t) {
  return 3 * (1 - i) * i * i * t;
}
function Vh(i, t) {
  return i * i * i * t;
}
function Fi(i, t, e, n, r) {
  return zh(i, t) + kh(i, e) + Hh(i, n) + Vh(i, r);
}
class Hc extends rn {
  /**
   * Constructs a new Cubic Bezier curve.
   *
   * @param {Vector2} [v0] - The start point.
   * @param {Vector2} [v1] - The first control point.
   * @param {Vector2} [v2] - The second control point.
   * @param {Vector2} [v3] - The end point.
   */
  constructor(t = new ht(), e = new ht(), n = new ht(), r = new ht()) {
    super(), this.isCubicBezierCurve = !0, this.type = "CubicBezierCurve", this.v0 = t, this.v1 = e, this.v2 = n, this.v3 = r;
  }
  /**
   * Returns a point on the curve.
   *
   * @param {number} t - A interpolation factor representing a position on the curve. Must be in the range `[0,1]`.
   * @param {Vector2} [optionalTarget] - The optional target vector the result is written to.
   * @return {Vector2} The position on the curve.
   */
  getPoint(t, e = new ht()) {
    const n = e, r = this.v0, s = this.v1, o = this.v2, a = this.v3;
    return n.set(
      Fi(t, r.x, s.x, o.x, a.x),
      Fi(t, r.y, s.y, o.y, a.y)
    ), n;
  }
  copy(t) {
    return super.copy(t), this.v0.copy(t.v0), this.v1.copy(t.v1), this.v2.copy(t.v2), this.v3.copy(t.v3), this;
  }
  toJSON() {
    const t = super.toJSON();
    return t.v0 = this.v0.toArray(), t.v1 = this.v1.toArray(), t.v2 = this.v2.toArray(), t.v3 = this.v3.toArray(), t;
  }
  fromJSON(t) {
    return super.fromJSON(t), this.v0.fromArray(t.v0), this.v1.fromArray(t.v1), this.v2.fromArray(t.v2), this.v3.fromArray(t.v3), this;
  }
}
class Gh extends rn {
  /**
   * Constructs a new Cubic Bezier curve.
   *
   * @param {Vector3} [v0] - The start point.
   * @param {Vector3} [v1] - The first control point.
   * @param {Vector3} [v2] - The second control point.
   * @param {Vector3} [v3] - The end point.
   */
  constructor(t = new U(), e = new U(), n = new U(), r = new U()) {
    super(), this.isCubicBezierCurve3 = !0, this.type = "CubicBezierCurve3", this.v0 = t, this.v1 = e, this.v2 = n, this.v3 = r;
  }
  /**
   * Returns a point on the curve.
   *
   * @param {number} t - A interpolation factor representing a position on the curve. Must be in the range `[0,1]`.
   * @param {Vector3} [optionalTarget] - The optional target vector the result is written to.
   * @return {Vector3} The position on the curve.
   */
  getPoint(t, e = new U()) {
    const n = e, r = this.v0, s = this.v1, o = this.v2, a = this.v3;
    return n.set(
      Fi(t, r.x, s.x, o.x, a.x),
      Fi(t, r.y, s.y, o.y, a.y),
      Fi(t, r.z, s.z, o.z, a.z)
    ), n;
  }
  copy(t) {
    return super.copy(t), this.v0.copy(t.v0), this.v1.copy(t.v1), this.v2.copy(t.v2), this.v3.copy(t.v3), this;
  }
  toJSON() {
    const t = super.toJSON();
    return t.v0 = this.v0.toArray(), t.v1 = this.v1.toArray(), t.v2 = this.v2.toArray(), t.v3 = this.v3.toArray(), t;
  }
  fromJSON(t) {
    return super.fromJSON(t), this.v0.fromArray(t.v0), this.v1.fromArray(t.v1), this.v2.fromArray(t.v2), this.v3.fromArray(t.v3), this;
  }
}
class Vc extends rn {
  /**
   * Constructs a new line curve.
   *
   * @param {Vector2} [v1] - The start point.
   * @param {Vector2} [v2] - The end point.
   */
  constructor(t = new ht(), e = new ht()) {
    super(), this.isLineCurve = !0, this.type = "LineCurve", this.v1 = t, this.v2 = e;
  }
  /**
   * Returns a point on the line.
   *
   * @param {number} t - A interpolation factor representing a position on the line. Must be in the range `[0,1]`.
   * @param {Vector2} [optionalTarget] - The optional target vector the result is written to.
   * @return {Vector2} The position on the line.
   */
  getPoint(t, e = new ht()) {
    const n = e;
    return t === 1 ? n.copy(this.v2) : (n.copy(this.v2).sub(this.v1), n.multiplyScalar(t).add(this.v1)), n;
  }
  // Line curve is linear, so we can overwrite default getPointAt
  getPointAt(t, e) {
    return this.getPoint(t, e);
  }
  getTangent(t, e = new ht()) {
    return e.subVectors(this.v2, this.v1).normalize();
  }
  getTangentAt(t, e) {
    return this.getTangent(t, e);
  }
  copy(t) {
    return super.copy(t), this.v1.copy(t.v1), this.v2.copy(t.v2), this;
  }
  toJSON() {
    const t = super.toJSON();
    return t.v1 = this.v1.toArray(), t.v2 = this.v2.toArray(), t;
  }
  fromJSON(t) {
    return super.fromJSON(t), this.v1.fromArray(t.v1), this.v2.fromArray(t.v2), this;
  }
}
class Wh extends rn {
  /**
   * Constructs a new line curve.
   *
   * @param {Vector3} [v1] - The start point.
   * @param {Vector3} [v2] - The end point.
   */
  constructor(t = new U(), e = new U()) {
    super(), this.isLineCurve3 = !0, this.type = "LineCurve3", this.v1 = t, this.v2 = e;
  }
  /**
   * Returns a point on the line.
   *
   * @param {number} t - A interpolation factor representing a position on the line. Must be in the range `[0,1]`.
   * @param {Vector3} [optionalTarget] - The optional target vector the result is written to.
   * @return {Vector3} The position on the line.
   */
  getPoint(t, e = new U()) {
    const n = e;
    return t === 1 ? n.copy(this.v2) : (n.copy(this.v2).sub(this.v1), n.multiplyScalar(t).add(this.v1)), n;
  }
  // Line curve is linear, so we can overwrite default getPointAt
  getPointAt(t, e) {
    return this.getPoint(t, e);
  }
  getTangent(t, e = new U()) {
    return e.subVectors(this.v2, this.v1).normalize();
  }
  getTangentAt(t, e) {
    return this.getTangent(t, e);
  }
  copy(t) {
    return super.copy(t), this.v1.copy(t.v1), this.v2.copy(t.v2), this;
  }
  toJSON() {
    const t = super.toJSON();
    return t.v1 = this.v1.toArray(), t.v2 = this.v2.toArray(), t;
  }
  fromJSON(t) {
    return super.fromJSON(t), this.v1.fromArray(t.v1), this.v2.fromArray(t.v2), this;
  }
}
class Gc extends rn {
  /**
   * Constructs a new Quadratic Bezier curve.
   *
   * @param {Vector2} [v0] - The start point.
   * @param {Vector2} [v1] - The control point.
   * @param {Vector2} [v2] - The end point.
   */
  constructor(t = new ht(), e = new ht(), n = new ht()) {
    super(), this.isQuadraticBezierCurve = !0, this.type = "QuadraticBezierCurve", this.v0 = t, this.v1 = e, this.v2 = n;
  }
  /**
   * Returns a point on the curve.
   *
   * @param {number} t - A interpolation factor representing a position on the curve. Must be in the range `[0,1]`.
   * @param {Vector2} [optionalTarget] - The optional target vector the result is written to.
   * @return {Vector2} The position on the curve.
   */
  getPoint(t, e = new ht()) {
    const n = e, r = this.v0, s = this.v1, o = this.v2;
    return n.set(
      Ni(t, r.x, s.x, o.x),
      Ni(t, r.y, s.y, o.y)
    ), n;
  }
  copy(t) {
    return super.copy(t), this.v0.copy(t.v0), this.v1.copy(t.v1), this.v2.copy(t.v2), this;
  }
  toJSON() {
    const t = super.toJSON();
    return t.v0 = this.v0.toArray(), t.v1 = this.v1.toArray(), t.v2 = this.v2.toArray(), t;
  }
  fromJSON(t) {
    return super.fromJSON(t), this.v0.fromArray(t.v0), this.v1.fromArray(t.v1), this.v2.fromArray(t.v2), this;
  }
}
class Xh extends rn {
  /**
   * Constructs a new Quadratic Bezier curve.
   *
   * @param {Vector3} [v0] - The start point.
   * @param {Vector3} [v1] - The control point.
   * @param {Vector3} [v2] - The end point.
   */
  constructor(t = new U(), e = new U(), n = new U()) {
    super(), this.isQuadraticBezierCurve3 = !0, this.type = "QuadraticBezierCurve3", this.v0 = t, this.v1 = e, this.v2 = n;
  }
  /**
   * Returns a point on the curve.
   *
   * @param {number} t - A interpolation factor representing a position on the curve. Must be in the range `[0,1]`.
   * @param {Vector3} [optionalTarget] - The optional target vector the result is written to.
   * @return {Vector3} The position on the curve.
   */
  getPoint(t, e = new U()) {
    const n = e, r = this.v0, s = this.v1, o = this.v2;
    return n.set(
      Ni(t, r.x, s.x, o.x),
      Ni(t, r.y, s.y, o.y),
      Ni(t, r.z, s.z, o.z)
    ), n;
  }
  copy(t) {
    return super.copy(t), this.v0.copy(t.v0), this.v1.copy(t.v1), this.v2.copy(t.v2), this;
  }
  toJSON() {
    const t = super.toJSON();
    return t.v0 = this.v0.toArray(), t.v1 = this.v1.toArray(), t.v2 = this.v2.toArray(), t;
  }
  fromJSON(t) {
    return super.fromJSON(t), this.v0.fromArray(t.v0), this.v1.fromArray(t.v1), this.v2.fromArray(t.v2), this;
  }
}
class Wc extends rn {
  /**
   * Constructs a new 2D spline curve.
   *
   * @param {Array<Vector2>} [points] -  An array of 2D points defining the curve.
   */
  constructor(t = []) {
    super(), this.isSplineCurve = !0, this.type = "SplineCurve", this.points = t;
  }
  /**
   * Returns a point on the curve.
   *
   * @param {number} t - A interpolation factor representing a position on the curve. Must be in the range `[0,1]`.
   * @param {Vector2} [optionalTarget] - The optional target vector the result is written to.
   * @return {Vector2} The position on the curve.
   */
  getPoint(t, e = new ht()) {
    const n = e, r = this.points, s = (r.length - 1) * t, o = Math.floor(s), a = s - o, c = r[o === 0 ? o : o - 1], l = r[o], h = r[o > r.length - 2 ? r.length - 1 : o + 1], u = r[o > r.length - 3 ? r.length - 1 : o + 2];
    return n.set(
      Da(a, c.x, l.x, h.x, u.x),
      Da(a, c.y, l.y, h.y, u.y)
    ), n;
  }
  copy(t) {
    super.copy(t), this.points = [];
    for (let e = 0, n = t.points.length; e < n; e++) {
      const r = t.points[e];
      this.points.push(r.clone());
    }
    return this;
  }
  toJSON() {
    const t = super.toJSON();
    t.points = [];
    for (let e = 0, n = this.points.length; e < n; e++) {
      const r = this.points[e];
      t.points.push(r.toArray());
    }
    return t;
  }
  fromJSON(t) {
    super.fromJSON(t), this.points = [];
    for (let e = 0, n = t.points.length; e < n; e++) {
      const r = t.points[e];
      this.points.push(new ht().fromArray(r));
    }
    return this;
  }
}
var yo = /* @__PURE__ */ Object.freeze({
  __proto__: null,
  ArcCurve: Uh,
  CatmullRomCurve3: Nh,
  CubicBezierCurve: Hc,
  CubicBezierCurve3: Gh,
  EllipseCurve: Go,
  LineCurve: Vc,
  LineCurve3: Wh,
  QuadraticBezierCurve: Gc,
  QuadraticBezierCurve3: Xh,
  SplineCurve: Wc
});
class qh extends rn {
  /**
   * Constructs a new curve path.
   */
  constructor() {
    super(), this.type = "CurvePath", this.curves = [], this.autoClose = !1;
  }
  /**
   * Adds a curve to this curve path.
   *
   * @param {Curve} curve - The curve to add.
   */
  add(t) {
    this.curves.push(t);
  }
  /**
   * Adds a line curve to close the path.
   *
   * @return {CurvePath} A reference to this curve path.
   */
  closePath() {
    const t = this.curves[0].getPoint(0), e = this.curves[this.curves.length - 1].getPoint(1);
    if (!t.equals(e)) {
      const n = t.isVector2 === !0 ? "LineCurve" : "LineCurve3";
      this.curves.push(new yo[n](e, t));
    }
    return this;
  }
  /**
   * This method returns a vector in 2D or 3D space (depending on the curve definitions)
   * for the given interpolation factor.
   *
   * @param {number} t - A interpolation factor representing a position on the curve. Must be in the range `[0,1]`.
   * @param {(Vector2|Vector3)} [optionalTarget] - The optional target vector the result is written to.
   * @return {?(Vector2|Vector3)} The position on the curve. It can be a 2D or 3D vector depending on the curve definition.
   */
  getPoint(t, e) {
    const n = t * this.getLength(), r = this.getCurveLengths();
    let s = 0;
    for (; s < r.length; ) {
      if (r[s] >= n) {
        const o = r[s] - n, a = this.curves[s], c = a.getLength(), l = c === 0 ? 0 : 1 - o / c;
        return a.getPointAt(l, e);
      }
      s++;
    }
    return null;
  }
  getLength() {
    const t = this.getCurveLengths();
    return t[t.length - 1];
  }
  updateArcLengths() {
    this.needsUpdate = !0, this.cacheLengths = null, this.getCurveLengths();
  }
  /**
   * Returns list of cumulative curve lengths of the defined curves.
   *
   * @return {Array<number>} The curve lengths.
   */
  getCurveLengths() {
    if (this.cacheLengths && this.cacheLengths.length === this.curves.length)
      return this.cacheLengths;
    const t = [];
    let e = 0;
    for (let n = 0, r = this.curves.length; n < r; n++)
      e += this.curves[n].getLength(), t.push(e);
    return this.cacheLengths = t, t;
  }
  getSpacedPoints(t = 40) {
    const e = [];
    for (let n = 0; n <= t; n++)
      e.push(this.getPoint(n / t));
    return this.autoClose && e.push(e[0]), e;
  }
  getPoints(t = 12) {
    const e = [];
    let n;
    for (let r = 0, s = this.curves; r < s.length; r++) {
      const o = s[r], a = o.isEllipseCurve ? t * 2 : o.isLineCurve || o.isLineCurve3 ? 1 : o.isSplineCurve ? t * o.points.length : t, c = o.getPoints(a);
      for (let l = 0; l < c.length; l++) {
        const h = c[l];
        n && n.equals(h) || (e.push(h), n = h);
      }
    }
    return this.autoClose && e.length > 1 && !e[e.length - 1].equals(e[0]) && e.push(e[0]), e;
  }
  copy(t) {
    super.copy(t), this.curves = [];
    for (let e = 0, n = t.curves.length; e < n; e++) {
      const r = t.curves[e];
      this.curves.push(r.clone());
    }
    return this.autoClose = t.autoClose, this;
  }
  toJSON() {
    const t = super.toJSON();
    t.autoClose = this.autoClose, t.curves = [];
    for (let e = 0, n = this.curves.length; e < n; e++) {
      const r = this.curves[e];
      t.curves.push(r.toJSON());
    }
    return t;
  }
  fromJSON(t) {
    super.fromJSON(t), this.autoClose = t.autoClose, this.curves = [];
    for (let e = 0, n = t.curves.length; e < n; e++) {
      const r = t.curves[e];
      this.curves.push(new yo[r.type]().fromJSON(r));
    }
    return this;
  }
}
class La extends qh {
  /**
   * Constructs a new path.
   *
   * @param {Array<Vector2>} [points] - An array of 2D points defining the path.
   */
  constructor(t) {
    super(), this.type = "Path", this.currentPoint = new ht(), t && this.setFromPoints(t);
  }
  /**
   * Creates a path from the given list of points. The points are added
   * to the path as instances of {@link LineCurve}.
   *
   * @param {Array<Vector2>} points - An array of 2D points.
   * @return {Path} A reference to this path.
   */
  setFromPoints(t) {
    this.moveTo(t[0].x, t[0].y);
    for (let e = 1, n = t.length; e < n; e++)
      this.lineTo(t[e].x, t[e].y);
    return this;
  }
  /**
   * Moves {@link Path#currentPoint} to the given point.
   *
   * @param {number} x - The x coordinate.
   * @param {number} y - The y coordinate.
   * @return {Path} A reference to this path.
   */
  moveTo(t, e) {
    return this.currentPoint.set(t, e), this;
  }
  /**
   * Adds an instance of {@link LineCurve} to the path by connecting
   * the current point with the given one.
   *
   * @param {number} x - The x coordinate of the end point.
   * @param {number} y - The y coordinate of the end point.
   * @return {Path} A reference to this path.
   */
  lineTo(t, e) {
    const n = new Vc(this.currentPoint.clone(), new ht(t, e));
    return this.curves.push(n), this.currentPoint.set(t, e), this;
  }
  /**
   * Adds an instance of {@link QuadraticBezierCurve} to the path by connecting
   * the current point with the given one.
   *
   * @param {number} aCPx - The x coordinate of the control point.
   * @param {number} aCPy - The y coordinate of the control point.
   * @param {number} aX - The x coordinate of the end point.
   * @param {number} aY - The y coordinate of the end point.
   * @return {Path} A reference to this path.
   */
  quadraticCurveTo(t, e, n, r) {
    const s = new Gc(
      this.currentPoint.clone(),
      new ht(t, e),
      new ht(n, r)
    );
    return this.curves.push(s), this.currentPoint.set(n, r), this;
  }
  /**
   * Adds an instance of {@link CubicBezierCurve} to the path by connecting
   * the current point with the given one.
   *
   * @param {number} aCP1x - The x coordinate of the first control point.
   * @param {number} aCP1y - The y coordinate of the first control point.
   * @param {number} aCP2x - The x coordinate of the second control point.
   * @param {number} aCP2y - The y coordinate of the second control point.
   * @param {number} aX - The x coordinate of the end point.
   * @param {number} aY - The y coordinate of the end point.
   * @return {Path} A reference to this path.
   */
  bezierCurveTo(t, e, n, r, s, o) {
    const a = new Hc(
      this.currentPoint.clone(),
      new ht(t, e),
      new ht(n, r),
      new ht(s, o)
    );
    return this.curves.push(a), this.currentPoint.set(s, o), this;
  }
  /**
   * Adds an instance of {@link SplineCurve} to the path by connecting
   * the current point with the given list of points.
   *
   * @param {Array<Vector2>} pts - An array of points in 2D space.
   * @return {Path} A reference to this path.
   */
  splineThru(t) {
    const e = [this.currentPoint.clone()].concat(t), n = new Wc(e);
    return this.curves.push(n), this.currentPoint.copy(t[t.length - 1]), this;
  }
  /**
   * Adds an arc as an instance of {@link EllipseCurve} to the path, positioned relative
   * to the current point.
   *
   * @param {number} [aX=0] - The x coordinate of the center of the arc offsetted from the previous curve.
   * @param {number} [aY=0] - The y coordinate of the center of the arc offsetted from the previous curve.
   * @param {number} [aRadius=1] - The radius of the arc.
   * @param {number} [aStartAngle=0] - The start angle in radians.
   * @param {number} [aEndAngle=Math.PI*2] - The end angle in radians.
   * @param {boolean} [aClockwise=false] - Whether to sweep the arc clockwise or not.
   * @return {Path} A reference to this path.
   */
  arc(t, e, n, r, s, o) {
    const a = this.currentPoint.x, c = this.currentPoint.y;
    return this.absarc(
      t + a,
      e + c,
      n,
      r,
      s,
      o
    ), this;
  }
  /**
   * Adds an absolutely positioned arc as an instance of {@link EllipseCurve} to the path.
   *
   * @param {number} [aX=0] - The x coordinate of the center of the arc.
   * @param {number} [aY=0] - The y coordinate of the center of the arc.
   * @param {number} [aRadius=1] - The radius of the arc.
   * @param {number} [aStartAngle=0] - The start angle in radians.
   * @param {number} [aEndAngle=Math.PI*2] - The end angle in radians.
   * @param {boolean} [aClockwise=false] - Whether to sweep the arc clockwise or not.
   * @return {Path} A reference to this path.
   */
  absarc(t, e, n, r, s, o) {
    return this.absellipse(t, e, n, n, r, s, o), this;
  }
  /**
   * Adds an ellipse as an instance of {@link EllipseCurve} to the path, positioned relative
   * to the current point
   *
   * @param {number} [aX=0] - The x coordinate of the center of the ellipse offsetted from the previous curve.
   * @param {number} [aY=0] - The y coordinate of the center of the ellipse offsetted from the previous curve.
   * @param {number} [xRadius=1] - The radius of the ellipse in the x axis.
   * @param {number} [yRadius=1] - The radius of the ellipse in the y axis.
   * @param {number} [aStartAngle=0] - The start angle in radians.
   * @param {number} [aEndAngle=Math.PI*2] - The end angle in radians.
   * @param {boolean} [aClockwise=false] - Whether to sweep the ellipse clockwise or not.
   * @param {number} [aRotation=0] - The rotation angle of the ellipse in radians, counterclockwise from the positive X axis.
   * @return {Path} A reference to this path.
   */
  ellipse(t, e, n, r, s, o, a, c) {
    const l = this.currentPoint.x, h = this.currentPoint.y;
    return this.absellipse(t + l, e + h, n, r, s, o, a, c), this;
  }
  /**
   * Adds an absolutely positioned ellipse as an instance of {@link EllipseCurve} to the path.
   *
   * @param {number} [aX=0] - The x coordinate of the absolute center of the ellipse.
   * @param {number} [aY=0] - The y coordinate of the absolute center of the ellipse.
   * @param {number} [xRadius=1] - The radius of the ellipse in the x axis.
   * @param {number} [yRadius=1] - The radius of the ellipse in the y axis.
   * @param {number} [aStartAngle=0] - The start angle in radians.
   * @param {number} [aEndAngle=Math.PI*2] - The end angle in radians.
   * @param {boolean} [aClockwise=false] - Whether to sweep the ellipse clockwise or not.
   * @param {number} [aRotation=0] - The rotation angle of the ellipse in radians, counterclockwise from the positive X axis.
   * @return {Path} A reference to this path.
   */
  absellipse(t, e, n, r, s, o, a, c) {
    const l = new Go(t, e, n, r, s, o, a, c);
    if (this.curves.length > 0) {
      const u = l.getPoint(0);
      u.equals(this.currentPoint) || this.lineTo(u.x, u.y);
    }
    this.curves.push(l);
    const h = l.getPoint(1);
    return this.currentPoint.copy(h), this;
  }
  copy(t) {
    return super.copy(t), this.currentPoint.copy(t.currentPoint), this;
  }
  toJSON() {
    const t = super.toJSON();
    return t.currentPoint = this.currentPoint.toArray(), t;
  }
  fromJSON(t) {
    return super.fromJSON(t), this.currentPoint.fromArray(t.currentPoint), this;
  }
}
class Xc extends La {
  /**
   * Constructs a new shape.
   *
   * @param {Array<Vector2>} [points] - An array of 2D points defining the shape.
   */
  constructor(t) {
    super(t), this.uuid = dn(), this.type = "Shape", this.holes = [];
  }
  /**
   * Returns an array representing each contour of the holes
   * as a list of 2D points.
   *
   * @param {number} divisions - The fineness of the result.
   * @return {Array<Array<Vector2>>} The holes as a series of 2D points.
   */
  getPointsHoles(t) {
    const e = [];
    for (let n = 0, r = this.holes.length; n < r; n++)
      e[n] = this.holes[n].getPoints(t);
    return e;
  }
  // get points of shape and holes (keypoints based on segments parameter)
  /**
   * Returns an object that holds contour data for the shape and its holes as
   * arrays of 2D points.
   *
   * @param {number} divisions - The fineness of the result.
   * @return {{shape:Array<Vector2>,holes:Array<Array<Vector2>>}} An object with contour data.
   */
  extractPoints(t) {
    return {
      shape: this.getPoints(t),
      holes: this.getPointsHoles(t)
    };
  }
  copy(t) {
    super.copy(t), this.holes = [];
    for (let e = 0, n = t.holes.length; e < n; e++) {
      const r = t.holes[e];
      this.holes.push(r.clone());
    }
    return this;
  }
  toJSON() {
    const t = super.toJSON();
    t.uuid = this.uuid, t.holes = [];
    for (let e = 0, n = this.holes.length; e < n; e++) {
      const r = this.holes[e];
      t.holes.push(r.toJSON());
    }
    return t;
  }
  fromJSON(t) {
    super.fromJSON(t), this.uuid = t.uuid, this.holes = [];
    for (let e = 0, n = t.holes.length; e < n; e++) {
      const r = t.holes[e];
      this.holes.push(new La().fromJSON(r));
    }
    return this;
  }
}
function Yh(i, t, e = 2) {
  const n = t && t.length, r = n ? t[0] * e : i.length;
  let s = qc(i, 0, r, e, !0);
  const o = [];
  if (!s || s.next === s.prev) return o;
  let a, c, l;
  if (n && (s = $h(i, t, s, e)), i.length > 80 * e) {
    a = 1 / 0, c = 1 / 0;
    let h = -1 / 0, u = -1 / 0;
    for (let f = e; f < r; f += e) {
      const p = i[f], g = i[f + 1];
      p < a && (a = p), g < c && (c = g), p > h && (h = p), g > u && (u = g);
    }
    l = Math.max(h - a, u - c), l = l !== 0 ? 32767 / l : 0;
  }
  return Xi(s, o, e, a, c, l, 0), o;
}
function qc(i, t, e, n, r) {
  let s;
  if (r === lu(i, t, e, n) > 0)
    for (let o = t; o < e; o += n) s = Ia(o / n | 0, i[o], i[o + 1], s);
  else
    for (let o = e - n; o >= t; o -= n) s = Ia(o / n | 0, i[o], i[o + 1], s);
  return s && Si(s, s.next) && (Yi(s), s = s.next), s;
}
function Gn(i, t) {
  if (!i) return i;
  t || (t = i);
  let e = i, n;
  do
    if (n = !1, !e.steiner && (Si(e, e.next) || he(e.prev, e, e.next) === 0)) {
      if (Yi(e), e = t = e.prev, e === e.next) break;
      n = !0;
    } else
      e = e.next;
  while (n || e !== t);
  return t;
}
function Xi(i, t, e, n, r, s, o) {
  if (!i) return;
  !o && s && iu(i, n, r, s);
  let a = i;
  for (; i.prev !== i.next; ) {
    const c = i.prev, l = i.next;
    if (s ? Zh(i, n, r, s) : Kh(i)) {
      t.push(c.i, i.i, l.i), Yi(i), i = l.next, a = l.next;
      continue;
    }
    if (i = l, i === a) {
      o ? o === 1 ? (i = jh(Gn(i), t), Xi(i, t, e, n, r, s, 2)) : o === 2 && Jh(i, t, e, n, r, s) : Xi(Gn(i), t, e, n, r, s, 1);
      break;
    }
  }
}
function Kh(i) {
  const t = i.prev, e = i, n = i.next;
  if (he(t, e, n) >= 0) return !1;
  const r = t.x, s = e.x, o = n.x, a = t.y, c = e.y, l = n.y, h = Math.min(r, s, o), u = Math.min(a, c, l), f = Math.max(r, s, o), p = Math.max(a, c, l);
  let g = n.next;
  for (; g !== t; ) {
    if (g.x >= h && g.x <= f && g.y >= u && g.y <= p && Li(r, a, s, c, o, l, g.x, g.y) && he(g.prev, g, g.next) >= 0) return !1;
    g = g.next;
  }
  return !0;
}
function Zh(i, t, e, n) {
  const r = i.prev, s = i, o = i.next;
  if (he(r, s, o) >= 0) return !1;
  const a = r.x, c = s.x, l = o.x, h = r.y, u = s.y, f = o.y, p = Math.min(a, c, l), g = Math.min(h, u, f), x = Math.max(a, c, l), m = Math.max(h, u, f), d = So(p, g, t, e, n), S = So(x, m, t, e, n);
  let y = i.prevZ, v = i.nextZ;
  for (; y && y.z >= d && v && v.z <= S; ) {
    if (y.x >= p && y.x <= x && y.y >= g && y.y <= m && y !== r && y !== o && Li(a, h, c, u, l, f, y.x, y.y) && he(y.prev, y, y.next) >= 0 || (y = y.prevZ, v.x >= p && v.x <= x && v.y >= g && v.y <= m && v !== r && v !== o && Li(a, h, c, u, l, f, v.x, v.y) && he(v.prev, v, v.next) >= 0)) return !1;
    v = v.nextZ;
  }
  for (; y && y.z >= d; ) {
    if (y.x >= p && y.x <= x && y.y >= g && y.y <= m && y !== r && y !== o && Li(a, h, c, u, l, f, y.x, y.y) && he(y.prev, y, y.next) >= 0) return !1;
    y = y.prevZ;
  }
  for (; v && v.z <= S; ) {
    if (v.x >= p && v.x <= x && v.y >= g && v.y <= m && v !== r && v !== o && Li(a, h, c, u, l, f, v.x, v.y) && he(v.prev, v, v.next) >= 0) return !1;
    v = v.nextZ;
  }
  return !0;
}
function jh(i, t) {
  let e = i;
  do {
    const n = e.prev, r = e.next.next;
    !Si(n, r) && Kc(n, e, e.next, r) && qi(n, r) && qi(r, n) && (t.push(n.i, e.i, r.i), Yi(e), Yi(e.next), e = i = r), e = e.next;
  } while (e !== i);
  return Gn(e);
}
function Jh(i, t, e, n, r, s) {
  let o = i;
  do {
    let a = o.next.next;
    for (; a !== o.prev; ) {
      if (o.i !== a.i && ou(o, a)) {
        let c = Zc(o, a);
        o = Gn(o, o.next), c = Gn(c, c.next), Xi(o, t, e, n, r, s, 0), Xi(c, t, e, n, r, s, 0);
        return;
      }
      a = a.next;
    }
    o = o.next;
  } while (o !== i);
}
function $h(i, t, e, n) {
  const r = [];
  for (let s = 0, o = t.length; s < o; s++) {
    const a = t[s] * n, c = s < o - 1 ? t[s + 1] * n : i.length, l = qc(i, a, c, n, !1);
    l === l.next && (l.steiner = !0), r.push(su(l));
  }
  r.sort(Qh);
  for (let s = 0; s < r.length; s++)
    e = tu(r[s], e);
  return e;
}
function Qh(i, t) {
  let e = i.x - t.x;
  if (e === 0 && (e = i.y - t.y, e === 0)) {
    const n = (i.next.y - i.y) / (i.next.x - i.x), r = (t.next.y - t.y) / (t.next.x - t.x);
    e = n - r;
  }
  return e;
}
function tu(i, t) {
  const e = eu(i, t);
  if (!e)
    return t;
  const n = Zc(e, i);
  return Gn(n, n.next), Gn(e, e.next);
}
function eu(i, t) {
  let e = t;
  const n = i.x, r = i.y;
  let s = -1 / 0, o;
  if (Si(i, e)) return e;
  do {
    if (Si(i, e.next)) return e.next;
    if (r <= e.y && r >= e.next.y && e.next.y !== e.y) {
      const u = e.x + (r - e.y) * (e.next.x - e.x) / (e.next.y - e.y);
      if (u <= n && u > s && (s = u, o = e.x < e.next.x ? e : e.next, u === n))
        return o;
    }
    e = e.next;
  } while (e !== t);
  if (!o) return null;
  const a = o, c = o.x, l = o.y;
  let h = 1 / 0;
  e = o;
  do {
    if (n >= e.x && e.x >= c && n !== e.x && Yc(r < l ? n : s, r, c, l, r < l ? s : n, r, e.x, e.y)) {
      const u = Math.abs(r - e.y) / (n - e.x);
      qi(e, i) && (u < h || u === h && (e.x > o.x || e.x === o.x && nu(o, e))) && (o = e, h = u);
    }
    e = e.next;
  } while (e !== a);
  return o;
}
function nu(i, t) {
  return he(i.prev, i, t.prev) < 0 && he(t.next, i, i.next) < 0;
}
function iu(i, t, e, n) {
  let r = i;
  do
    r.z === 0 && (r.z = So(r.x, r.y, t, e, n)), r.prevZ = r.prev, r.nextZ = r.next, r = r.next;
  while (r !== i);
  r.prevZ.nextZ = null, r.prevZ = null, ru(r);
}
function ru(i) {
  let t, e = 1;
  do {
    let n = i, r;
    i = null;
    let s = null;
    for (t = 0; n; ) {
      t++;
      let o = n, a = 0;
      for (let l = 0; l < e && (a++, o = o.nextZ, !!o); l++)
        ;
      let c = e;
      for (; a > 0 || c > 0 && o; )
        a !== 0 && (c === 0 || !o || n.z <= o.z) ? (r = n, n = n.nextZ, a--) : (r = o, o = o.nextZ, c--), s ? s.nextZ = r : i = r, r.prevZ = s, s = r;
      n = o;
    }
    s.nextZ = null, e *= 2;
  } while (t > 1);
  return i;
}
function So(i, t, e, n, r) {
  return i = (i - e) * r | 0, t = (t - n) * r | 0, i = (i | i << 8) & 16711935, i = (i | i << 4) & 252645135, i = (i | i << 2) & 858993459, i = (i | i << 1) & 1431655765, t = (t | t << 8) & 16711935, t = (t | t << 4) & 252645135, t = (t | t << 2) & 858993459, t = (t | t << 1) & 1431655765, i | t << 1;
}
function su(i) {
  let t = i, e = i;
  do
    (t.x < e.x || t.x === e.x && t.y < e.y) && (e = t), t = t.next;
  while (t !== i);
  return e;
}
function Yc(i, t, e, n, r, s, o, a) {
  return (r - o) * (t - a) >= (i - o) * (s - a) && (i - o) * (n - a) >= (e - o) * (t - a) && (e - o) * (s - a) >= (r - o) * (n - a);
}
function Li(i, t, e, n, r, s, o, a) {
  return !(i === o && t === a) && Yc(i, t, e, n, r, s, o, a);
}
function ou(i, t) {
  return i.next.i !== t.i && i.prev.i !== t.i && !au(i, t) && // doesn't intersect other edges
  (qi(i, t) && qi(t, i) && cu(i, t) && // locally visible
  (he(i.prev, i, t.prev) || he(i, t.prev, t)) || // does not create opposite-facing sectors
  Si(i, t) && he(i.prev, i, i.next) > 0 && he(t.prev, t, t.next) > 0);
}
function he(i, t, e) {
  return (t.y - i.y) * (e.x - t.x) - (t.x - i.x) * (e.y - t.y);
}
function Si(i, t) {
  return i.x === t.x && i.y === t.y;
}
function Kc(i, t, e, n) {
  const r = yr(he(i, t, e)), s = yr(he(i, t, n)), o = yr(he(e, n, i)), a = yr(he(e, n, t));
  return !!(r !== s && o !== a || r === 0 && Mr(i, e, t) || s === 0 && Mr(i, n, t) || o === 0 && Mr(e, i, n) || a === 0 && Mr(e, t, n));
}
function Mr(i, t, e) {
  return t.x <= Math.max(i.x, e.x) && t.x >= Math.min(i.x, e.x) && t.y <= Math.max(i.y, e.y) && t.y >= Math.min(i.y, e.y);
}
function yr(i) {
  return i > 0 ? 1 : i < 0 ? -1 : 0;
}
function au(i, t) {
  let e = i;
  do {
    if (e.i !== i.i && e.next.i !== i.i && e.i !== t.i && e.next.i !== t.i && Kc(e, e.next, i, t)) return !0;
    e = e.next;
  } while (e !== i);
  return !1;
}
function qi(i, t) {
  return he(i.prev, i, i.next) < 0 ? he(i, t, i.next) >= 0 && he(i, i.prev, t) >= 0 : he(i, t, i.prev) < 0 || he(i, i.next, t) < 0;
}
function cu(i, t) {
  let e = i, n = !1;
  const r = (i.x + t.x) / 2, s = (i.y + t.y) / 2;
  do
    e.y > s != e.next.y > s && e.next.y !== e.y && r < (e.next.x - e.x) * (s - e.y) / (e.next.y - e.y) + e.x && (n = !n), e = e.next;
  while (e !== i);
  return n;
}
function Zc(i, t) {
  const e = Eo(i.i, i.x, i.y), n = Eo(t.i, t.x, t.y), r = i.next, s = t.prev;
  return i.next = t, t.prev = i, e.next = r, r.prev = e, n.next = e, e.prev = n, s.next = n, n.prev = s, n;
}
function Ia(i, t, e, n) {
  const r = Eo(i, t, e);
  return n ? (r.next = n.next, r.prev = n, n.next.prev = r, n.next = r) : (r.prev = r, r.next = r), r;
}
function Yi(i) {
  i.next.prev = i.prev, i.prev.next = i.next, i.prevZ && (i.prevZ.nextZ = i.nextZ), i.nextZ && (i.nextZ.prevZ = i.prevZ);
}
function Eo(i, t, e) {
  return {
    i,
    // vertex index in coordinates array
    x: t,
    y: e,
    // vertex coordinates
    prev: null,
    // previous and next vertex nodes in a polygon ring
    next: null,
    z: 0,
    // z-order curve value
    prevZ: null,
    // previous and next nodes in z-order
    nextZ: null,
    steiner: !1
    // indicates whether this is a steiner point
  };
}
function lu(i, t, e, n) {
  let r = 0;
  for (let s = t, o = e - n; s < e; s += n)
    r += (i[o] - i[s]) * (i[s + 1] + i[o + 1]), o = s;
  return r;
}
class hu {
  /**
   * Triangulates the given shape definition by returning an array of triangles.
   *
   * @param {Array<number>} data - An array with 2D points.
   * @param {Array<number>} holeIndices - An array with indices defining holes.
   * @param {number} [dim=2] - The number of coordinates per vertex in the input array.
   * @return {Array<number>} An array representing the triangulated faces. Each face is defined by three consecutive numbers
   * representing vertex indices.
   */
  static triangulate(t, e, n = 2) {
    return Yh(t, e, n);
  }
}
class ui {
  /**
   * Calculate area of a ( 2D ) contour polygon.
   *
   * @param {Array<Vector2>} contour - An array of 2D points.
   * @return {number} The area.
   */
  static area(t) {
    const e = t.length;
    let n = 0;
    for (let r = e - 1, s = 0; s < e; r = s++)
      n += t[r].x * t[s].y - t[s].x * t[r].y;
    return n * 0.5;
  }
  /**
   * Returns `true` if the given contour uses a clockwise winding order.
   *
   * @param {Array<Vector2>} pts - An array of 2D points defining a polygon.
   * @return {boolean} Whether the given contour uses a clockwise winding order or not.
   */
  static isClockWise(t) {
    return ui.area(t) < 0;
  }
  /**
   * Triangulates the given shape definition.
   *
   * @param {Array<Vector2>} contour - An array of 2D points defining the contour.
   * @param {Array<Array<Vector2>>} holes - An array that holds arrays of 2D points defining the holes.
   * @return {Array<Array<number>>} An array that holds for each face definition an array with three indices.
   */
  static triangulateShape(t, e) {
    const n = [], r = [], s = [];
    Ua(t), Na(n, t);
    let o = t.length;
    e.forEach(Ua);
    for (let c = 0; c < e.length; c++)
      r.push(o), o += e[c].length, Na(n, e[c]);
    const a = hu.triangulate(n, r);
    for (let c = 0; c < a.length; c += 3)
      s.push(a.slice(c, c + 3));
    return s;
  }
}
function Ua(i) {
  const t = i.length;
  t > 2 && i[t - 1].equals(i[0]) && i.pop();
}
function Na(i, t) {
  for (let e = 0; e < t.length; e++)
    i.push(t[e].x), i.push(t[e].y);
}
class Xo extends Re {
  /**
   * Constructs a new extrude geometry.
   *
   * @param {Shape|Array<Shape>} [shapes] - A shape or an array of shapes.
   * @param {ExtrudeGeometry~Options} [options] - The extrude settings.
   */
  constructor(t = new Xc([new ht(0.5, 0.5), new ht(-0.5, 0.5), new ht(-0.5, -0.5), new ht(0.5, -0.5)]), e = {}) {
    super(), this.type = "ExtrudeGeometry", this.parameters = {
      shapes: t,
      options: e
    }, t = Array.isArray(t) ? t : [t];
    const n = this, r = [], s = [];
    for (let a = 0, c = t.length; a < c; a++) {
      const l = t[a];
      o(l);
    }
    this.setAttribute("position", new fe(r, 3)), this.setAttribute("uv", new fe(s, 2)), this.computeVertexNormals();
    function o(a) {
      const c = [], l = e.curveSegments !== void 0 ? e.curveSegments : 12, h = e.steps !== void 0 ? e.steps : 1, u = e.depth !== void 0 ? e.depth : 1;
      let f = e.bevelEnabled !== void 0 ? e.bevelEnabled : !0, p = e.bevelThickness !== void 0 ? e.bevelThickness : 0.2, g = e.bevelSize !== void 0 ? e.bevelSize : p - 0.1, x = e.bevelOffset !== void 0 ? e.bevelOffset : 0, m = e.bevelSegments !== void 0 ? e.bevelSegments : 3;
      const d = e.extrudePath, S = e.UVGenerator !== void 0 ? e.UVGenerator : uu;
      let y, v = !1, A, w, R, P;
      d && (y = d.getSpacedPoints(h), v = !0, f = !1, A = d.computeFrenetFrames(h, !1), w = new U(), R = new U(), P = new U()), f || (m = 0, p = 0, g = 0, x = 0);
      const b = a.extractPoints(l);
      let E = b.shape;
      const D = b.holes;
      if (!ui.isClockWise(E)) {
        E = E.reverse();
        for (let rt = 0, nt = D.length; rt < nt; rt++) {
          const I = D[rt];
          ui.isClockWise(I) && (D[rt] = I.reverse());
        }
      }
      function Y(rt) {
        const I = 10000000000000001e-36;
        let N = rt[0];
        for (let $ = 1; $ <= rt.length; $++) {
          const K = $ % rt.length, V = rt[K], pt = V.x - N.x, q = V.y - N.y, M = pt * pt + q * q, _ = Math.max(
            Math.abs(V.x),
            Math.abs(V.y),
            Math.abs(N.x),
            Math.abs(N.y)
          ), L = I * _ * _;
          if (M <= L) {
            rt.splice(K, 1), $--;
            continue;
          }
          N = V;
        }
      }
      Y(E), D.forEach(Y);
      const J = D.length, tt = E;
      for (let rt = 0; rt < J; rt++) {
        const nt = D[rt];
        E = E.concat(nt);
      }
      function Q(rt, nt, I) {
        return nt || console.error("THREE.ExtrudeGeometry: vec does not exist"), rt.clone().addScaledVector(nt, I);
      }
      const st = E.length;
      function B(rt, nt, I) {
        let N, $, K;
        const V = rt.x - nt.x, pt = rt.y - nt.y, q = I.x - rt.x, M = I.y - rt.y, _ = V * V + pt * pt, L = V * M - pt * q;
        if (Math.abs(L) > Number.EPSILON) {
          const W = Math.sqrt(_), O = Math.sqrt(q * q + M * M), X = nt.x - pt / W, dt = nt.y + V / W, at = I.x - M / O, Et = I.y + q / O, Tt = ((at - X) * M - (Et - dt) * q) / (V * M - pt * q);
          N = X + V * Tt - rt.x, $ = dt + pt * Tt - rt.y;
          const ot = N * N + $ * $;
          if (ot <= 2)
            return new ht(N, $);
          K = Math.sqrt(ot / 2);
        } else {
          let W = !1;
          V > Number.EPSILON ? q > Number.EPSILON && (W = !0) : V < -Number.EPSILON ? q < -Number.EPSILON && (W = !0) : Math.sign(pt) === Math.sign(M) && (W = !0), W ? (N = -pt, $ = V, K = Math.sqrt(_)) : (N = V, $ = pt, K = Math.sqrt(_ / 2));
        }
        return new ht(N / K, $ / K);
      }
      const ft = [];
      for (let rt = 0, nt = tt.length, I = nt - 1, N = rt + 1; rt < nt; rt++, I++, N++)
        I === nt && (I = 0), N === nt && (N = 0), ft[rt] = B(tt[rt], tt[I], tt[N]);
      const _t = [];
      let St, Bt = ft.concat();
      for (let rt = 0, nt = J; rt < nt; rt++) {
        const I = D[rt];
        St = [];
        for (let N = 0, $ = I.length, K = $ - 1, V = N + 1; N < $; N++, K++, V++)
          K === $ && (K = 0), V === $ && (V = 0), St[N] = B(I[N], I[K], I[V]);
        _t.push(St), Bt = Bt.concat(St);
      }
      let qt;
      if (m === 0)
        qt = ui.triangulateShape(tt, D);
      else {
        const rt = [], nt = [];
        for (let I = 0; I < m; I++) {
          const N = I / m, $ = p * Math.cos(N * Math.PI / 2), K = g * Math.sin(N * Math.PI / 2) + x;
          for (let V = 0, pt = tt.length; V < pt; V++) {
            const q = Q(tt[V], ft[V], K);
            wt(q.x, q.y, -$), N === 0 && rt.push(q);
          }
          for (let V = 0, pt = J; V < pt; V++) {
            const q = D[V];
            St = _t[V];
            const M = [];
            for (let _ = 0, L = q.length; _ < L; _++) {
              const W = Q(q[_], St[_], K);
              wt(W.x, W.y, -$), N === 0 && M.push(W);
            }
            N === 0 && nt.push(M);
          }
        }
        qt = ui.triangulateShape(rt, nt);
      }
      const Kt = qt.length, Wt = g + x;
      for (let rt = 0; rt < st; rt++) {
        const nt = f ? Q(E[rt], Bt[rt], Wt) : E[rt];
        v ? (R.copy(A.normals[0]).multiplyScalar(nt.x), w.copy(A.binormals[0]).multiplyScalar(nt.y), P.copy(y[0]).add(R).add(w), wt(P.x, P.y, P.z)) : wt(nt.x, nt.y, 0);
      }
      for (let rt = 1; rt <= h; rt++)
        for (let nt = 0; nt < st; nt++) {
          const I = f ? Q(E[nt], Bt[nt], Wt) : E[nt];
          v ? (R.copy(A.normals[rt]).multiplyScalar(I.x), w.copy(A.binormals[rt]).multiplyScalar(I.y), P.copy(y[rt]).add(R).add(w), wt(P.x, P.y, P.z)) : wt(I.x, I.y, u / h * rt);
        }
      for (let rt = m - 1; rt >= 0; rt--) {
        const nt = rt / m, I = p * Math.cos(nt * Math.PI / 2), N = g * Math.sin(nt * Math.PI / 2) + x;
        for (let $ = 0, K = tt.length; $ < K; $++) {
          const V = Q(tt[$], ft[$], N);
          wt(V.x, V.y, u + I);
        }
        for (let $ = 0, K = D.length; $ < K; $++) {
          const V = D[$];
          St = _t[$];
          for (let pt = 0, q = V.length; pt < q; pt++) {
            const M = Q(V[pt], St[pt], N);
            v ? wt(M.x, M.y + y[h - 1].y, y[h - 1].x + I) : wt(M.x, M.y, u + I);
          }
        }
      }
      G(), et();
      function G() {
        const rt = r.length / 3;
        if (f) {
          let nt = 0, I = st * nt;
          for (let N = 0; N < Kt; N++) {
            const $ = qt[N];
            Rt($[2] + I, $[1] + I, $[0] + I);
          }
          nt = h + m * 2, I = st * nt;
          for (let N = 0; N < Kt; N++) {
            const $ = qt[N];
            Rt($[0] + I, $[1] + I, $[2] + I);
          }
        } else {
          for (let nt = 0; nt < Kt; nt++) {
            const I = qt[nt];
            Rt(I[2], I[1], I[0]);
          }
          for (let nt = 0; nt < Kt; nt++) {
            const I = qt[nt];
            Rt(I[0] + st * h, I[1] + st * h, I[2] + st * h);
          }
        }
        n.addGroup(rt, r.length / 3 - rt, 0);
      }
      function et() {
        const rt = r.length / 3;
        let nt = 0;
        yt(tt, nt), nt += tt.length;
        for (let I = 0, N = D.length; I < N; I++) {
          const $ = D[I];
          yt($, nt), nt += $.length;
        }
        n.addGroup(rt, r.length / 3 - rt, 1);
      }
      function yt(rt, nt) {
        let I = rt.length;
        for (; --I >= 0; ) {
          const N = I;
          let $ = I - 1;
          $ < 0 && ($ = rt.length - 1);
          for (let K = 0, V = h + m * 2; K < V; K++) {
            const pt = st * K, q = st * (K + 1), M = nt + N + pt, _ = nt + $ + pt, L = nt + $ + q, W = nt + N + q;
            Ot(M, _, L, W);
          }
        }
      }
      function wt(rt, nt, I) {
        c.push(rt), c.push(nt), c.push(I);
      }
      function Rt(rt, nt, I) {
        Qt(rt), Qt(nt), Qt(I);
        const N = r.length / 3, $ = S.generateTopUV(n, r, N - 3, N - 2, N - 1);
        C($[0]), C($[1]), C($[2]);
      }
      function Ot(rt, nt, I, N) {
        Qt(rt), Qt(nt), Qt(N), Qt(nt), Qt(I), Qt(N);
        const $ = r.length / 3, K = S.generateSideWallUV(n, r, $ - 6, $ - 3, $ - 2, $ - 1);
        C(K[0]), C(K[1]), C(K[3]), C(K[1]), C(K[2]), C(K[3]);
      }
      function Qt(rt) {
        r.push(c[rt * 3 + 0]), r.push(c[rt * 3 + 1]), r.push(c[rt * 3 + 2]);
      }
      function C(rt) {
        s.push(rt.x), s.push(rt.y);
      }
    }
  }
  copy(t) {
    return super.copy(t), this.parameters = Object.assign({}, t.parameters), this;
  }
  toJSON() {
    const t = super.toJSON(), e = this.parameters.shapes, n = this.parameters.options;
    return fu(e, n, t);
  }
  /**
   * Factory method for creating an instance of this class from the given
   * JSON object.
   *
   * @param {Object} data - A JSON object representing the serialized geometry.
   * @param {Array<Shape>} shapes - An array of shapes.
   * @return {ExtrudeGeometry} A new instance.
   */
  static fromJSON(t, e) {
    const n = [];
    for (let s = 0, o = t.shapes.length; s < o; s++) {
      const a = e[t.shapes[s]];
      n.push(a);
    }
    const r = t.options.extrudePath;
    return r !== void 0 && (t.options.extrudePath = new yo[r.type]().fromJSON(r)), new Xo(n, t.options);
  }
}
const uu = {
  generateTopUV: function(i, t, e, n, r) {
    const s = t[e * 3], o = t[e * 3 + 1], a = t[n * 3], c = t[n * 3 + 1], l = t[r * 3], h = t[r * 3 + 1];
    return [
      new ht(s, o),
      new ht(a, c),
      new ht(l, h)
    ];
  },
  generateSideWallUV: function(i, t, e, n, r, s) {
    const o = t[e * 3], a = t[e * 3 + 1], c = t[e * 3 + 2], l = t[n * 3], h = t[n * 3 + 1], u = t[n * 3 + 2], f = t[r * 3], p = t[r * 3 + 1], g = t[r * 3 + 2], x = t[s * 3], m = t[s * 3 + 1], d = t[s * 3 + 2];
    return Math.abs(a - h) < Math.abs(o - l) ? [
      new ht(o, 1 - c),
      new ht(l, 1 - u),
      new ht(f, 1 - g),
      new ht(x, 1 - d)
    ] : [
      new ht(a, 1 - c),
      new ht(h, 1 - u),
      new ht(p, 1 - g),
      new ht(m, 1 - d)
    ];
  }
};
function fu(i, t, e) {
  if (e.shapes = [], Array.isArray(i))
    for (let n = 0, r = i.length; n < r; n++) {
      const s = i[n];
      e.shapes.push(s.uuid);
    }
  else
    e.shapes.push(i.uuid);
  return e.options = Object.assign({}, t), t.extrudePath !== void 0 && (e.options.extrudePath = t.extrudePath.toJSON()), e;
}
class qo extends Vo {
  /**
   * Constructs a new icosahedron geometry.
   *
   * @param {number} [radius=1] - Radius of the icosahedron.
   * @param {number} [detail=0] - Setting this to a value greater than `0` adds vertices making it no longer a icosahedron.
   */
  constructor(t = 1, e = 0) {
    const n = (1 + Math.sqrt(5)) / 2, r = [
      -1,
      n,
      0,
      1,
      n,
      0,
      -1,
      -n,
      0,
      1,
      -n,
      0,
      0,
      -1,
      n,
      0,
      1,
      n,
      0,
      -1,
      -n,
      0,
      1,
      -n,
      n,
      0,
      -1,
      n,
      0,
      1,
      -n,
      0,
      -1,
      -n,
      0,
      1
    ], s = [
      0,
      11,
      5,
      0,
      5,
      1,
      0,
      1,
      7,
      0,
      7,
      10,
      0,
      10,
      11,
      1,
      5,
      9,
      5,
      11,
      4,
      11,
      10,
      2,
      10,
      7,
      6,
      7,
      1,
      8,
      3,
      9,
      4,
      3,
      4,
      2,
      3,
      2,
      6,
      3,
      6,
      8,
      3,
      8,
      9,
      4,
      9,
      5,
      2,
      4,
      11,
      6,
      2,
      10,
      8,
      6,
      7,
      9,
      8,
      1
    ];
    super(r, s, t, e), this.type = "IcosahedronGeometry", this.parameters = {
      radius: t,
      detail: e
    };
  }
  /**
   * Factory method for creating an instance of this class from the given
   * JSON object.
   *
   * @param {Object} data - A JSON object representing the serialized geometry.
   * @return {IcosahedronGeometry} A new instance.
   */
  static fromJSON(t) {
    return new qo(t.radius, t.detail);
  }
}
class qn extends Re {
  /**
   * Constructs a new plane geometry.
   *
   * @param {number} [width=1] - The width along the X axis.
   * @param {number} [height=1] - The height along the Y axis
   * @param {number} [widthSegments=1] - The number of segments along the X axis.
   * @param {number} [heightSegments=1] - The number of segments along the Y axis.
   */
  constructor(t = 1, e = 1, n = 1, r = 1) {
    super(), this.type = "PlaneGeometry", this.parameters = {
      width: t,
      height: e,
      widthSegments: n,
      heightSegments: r
    };
    const s = t / 2, o = e / 2, a = Math.floor(n), c = Math.floor(r), l = a + 1, h = c + 1, u = t / a, f = e / c, p = [], g = [], x = [], m = [];
    for (let d = 0; d < h; d++) {
      const S = d * f - o;
      for (let y = 0; y < l; y++) {
        const v = y * u - s;
        g.push(v, -S, 0), x.push(0, 0, 1), m.push(y / a), m.push(1 - d / c);
      }
    }
    for (let d = 0; d < c; d++)
      for (let S = 0; S < a; S++) {
        const y = S + l * d, v = S + l * (d + 1), A = S + 1 + l * (d + 1), w = S + 1 + l * d;
        p.push(y, v, w), p.push(v, A, w);
      }
    this.setIndex(p), this.setAttribute("position", new fe(g, 3)), this.setAttribute("normal", new fe(x, 3)), this.setAttribute("uv", new fe(m, 2));
  }
  copy(t) {
    return super.copy(t), this.parameters = Object.assign({}, t.parameters), this;
  }
  /**
   * Factory method for creating an instance of this class from the given
   * JSON object.
   *
   * @param {Object} data - A JSON object representing the serialized geometry.
   * @return {PlaneGeometry} A new instance.
   */
  static fromJSON(t) {
    return new qn(t.width, t.height, t.widthSegments, t.heightSegments);
  }
}
class Yo extends Re {
  /**
   * Constructs a new sphere geometry.
   *
   * @param {number} [radius=1] - The sphere radius.
   * @param {number} [widthSegments=32] - The number of horizontal segments. Minimum value is `3`.
   * @param {number} [heightSegments=16] - The number of vertical segments. Minimum value is `2`.
   * @param {number} [phiStart=0] - The horizontal starting angle in radians.
   * @param {number} [phiLength=Math.PI*2] - The horizontal sweep angle size.
   * @param {number} [thetaStart=0] - The vertical starting angle in radians.
   * @param {number} [thetaLength=Math.PI] - The vertical sweep angle size.
   */
  constructor(t = 1, e = 32, n = 16, r = 0, s = Math.PI * 2, o = 0, a = Math.PI) {
    super(), this.type = "SphereGeometry", this.parameters = {
      radius: t,
      widthSegments: e,
      heightSegments: n,
      phiStart: r,
      phiLength: s,
      thetaStart: o,
      thetaLength: a
    }, e = Math.max(3, Math.floor(e)), n = Math.max(2, Math.floor(n));
    const c = Math.min(o + a, Math.PI);
    let l = 0;
    const h = [], u = new U(), f = new U(), p = [], g = [], x = [], m = [];
    for (let d = 0; d <= n; d++) {
      const S = [], y = d / n;
      let v = 0;
      d === 0 && o === 0 ? v = 0.5 / e : d === n && c === Math.PI && (v = -0.5 / e);
      for (let A = 0; A <= e; A++) {
        const w = A / e;
        u.x = -t * Math.cos(r + w * s) * Math.sin(o + y * a), u.y = t * Math.cos(o + y * a), u.z = t * Math.sin(r + w * s) * Math.sin(o + y * a), g.push(u.x, u.y, u.z), f.copy(u).normalize(), x.push(f.x, f.y, f.z), m.push(w + v, 1 - y), S.push(l++);
      }
      h.push(S);
    }
    for (let d = 0; d < n; d++)
      for (let S = 0; S < e; S++) {
        const y = h[d][S + 1], v = h[d][S], A = h[d + 1][S], w = h[d + 1][S + 1];
        (d !== 0 || o > 0) && p.push(y, v, w), (d !== n - 1 || c < Math.PI) && p.push(v, A, w);
      }
    this.setIndex(p), this.setAttribute("position", new fe(g, 3)), this.setAttribute("normal", new fe(x, 3)), this.setAttribute("uv", new fe(m, 2));
  }
  copy(t) {
    return super.copy(t), this.parameters = Object.assign({}, t.parameters), this;
  }
  /**
   * Factory method for creating an instance of this class from the given
   * JSON object.
   *
   * @param {Object} data - A JSON object representing the serialized geometry.
   * @return {SphereGeometry} A new instance.
   */
  static fromJSON(t) {
    return new Yo(t.radius, t.widthSegments, t.heightSegments, t.phiStart, t.phiLength, t.thetaStart, t.thetaLength);
  }
}
class Oi extends ji {
  /**
   * Constructs a new mesh lambert material.
   *
   * @param {Object} [parameters] - An object with one or more properties
   * defining the material's appearance. Any property of the material
   * (including any property from inherited materials) can be passed
   * in here. Color values can be passed any type of value accepted
   * by {@link Color#set}.
   */
  constructor(t) {
    super(), this.isMeshLambertMaterial = !0, this.type = "MeshLambertMaterial", this.color = new Xt(16777215), this.map = null, this.lightMap = null, this.lightMapIntensity = 1, this.aoMap = null, this.aoMapIntensity = 1, this.emissive = new Xt(0), this.emissiveIntensity = 1, this.emissiveMap = null, this.bumpMap = null, this.bumpScale = 1, this.normalMap = null, this.normalMapType = Cc, this.normalScale = new ht(1, 1), this.displacementMap = null, this.displacementScale = 1, this.displacementBias = 0, this.specularMap = null, this.alphaMap = null, this.envMap = null, this.envMapRotation = new nn(), this.combine = Ao, this.reflectivity = 1, this.refractionRatio = 0.98, this.wireframe = !1, this.wireframeLinewidth = 1, this.wireframeLinecap = "round", this.wireframeLinejoin = "round", this.flatShading = !1, this.fog = !0, this.setValues(t);
  }
  copy(t) {
    return super.copy(t), this.color.copy(t.color), this.map = t.map, this.lightMap = t.lightMap, this.lightMapIntensity = t.lightMapIntensity, this.aoMap = t.aoMap, this.aoMapIntensity = t.aoMapIntensity, this.emissive.copy(t.emissive), this.emissiveMap = t.emissiveMap, this.emissiveIntensity = t.emissiveIntensity, this.bumpMap = t.bumpMap, this.bumpScale = t.bumpScale, this.normalMap = t.normalMap, this.normalMapType = t.normalMapType, this.normalScale.copy(t.normalScale), this.displacementMap = t.displacementMap, this.displacementScale = t.displacementScale, this.displacementBias = t.displacementBias, this.specularMap = t.specularMap, this.alphaMap = t.alphaMap, this.envMap = t.envMap, this.envMapRotation.copy(t.envMapRotation), this.combine = t.combine, this.reflectivity = t.reflectivity, this.refractionRatio = t.refractionRatio, this.wireframe = t.wireframe, this.wireframeLinewidth = t.wireframeLinewidth, this.wireframeLinecap = t.wireframeLinecap, this.wireframeLinejoin = t.wireframeLinejoin, this.flatShading = t.flatShading, this.fog = t.fog, this;
  }
}
class du extends ji {
  /**
   * Constructs a new mesh depth material.
   *
   * @param {Object} [parameters] - An object with one or more properties
   * defining the material's appearance. Any property of the material
   * (including any property from inherited materials) can be passed
   * in here. Color values can be passed any type of value accepted
   * by {@link Color#set}.
   */
  constructor(t) {
    super(), this.isMeshDepthMaterial = !0, this.type = "MeshDepthMaterial", this.depthPacking = Xl, this.map = null, this.alphaMap = null, this.displacementMap = null, this.displacementScale = 1, this.displacementBias = 0, this.wireframe = !1, this.wireframeLinewidth = 1, this.setValues(t);
  }
  copy(t) {
    return super.copy(t), this.depthPacking = t.depthPacking, this.map = t.map, this.alphaMap = t.alphaMap, this.displacementMap = t.displacementMap, this.displacementScale = t.displacementScale, this.displacementBias = t.displacementBias, this.wireframe = t.wireframe, this.wireframeLinewidth = t.wireframeLinewidth, this;
  }
}
class pu extends ji {
  /**
   * Constructs a new mesh distance material.
   *
   * @param {Object} [parameters] - An object with one or more properties
   * defining the material's appearance. Any property of the material
   * (including any property from inherited materials) can be passed
   * in here. Color values can be passed any type of value accepted
   * by {@link Color#set}.
   */
  constructor(t) {
    super(), this.isMeshDistanceMaterial = !0, this.type = "MeshDistanceMaterial", this.map = null, this.alphaMap = null, this.displacementMap = null, this.displacementScale = 1, this.displacementBias = 0, this.setValues(t);
  }
  copy(t) {
    return super.copy(t), this.map = t.map, this.alphaMap = t.alphaMap, this.displacementMap = t.displacementMap, this.displacementScale = t.displacementScale, this.displacementBias = t.displacementBias, this;
  }
}
const xs = {
  /**
   * Whether caching is enabled or not.
   *
   * @static
   * @type {boolean}
   * @default false
   */
  enabled: !1,
  /**
   * A dictionary that holds cached files.
   *
   * @static
   * @type {Object<string,Object>}
   */
  files: {},
  /**
   * Adds a cache entry with a key to reference the file. If this key already
   * holds a file, it is overwritten.
   *
   * @static
   * @param {string} key - The key to reference the cached file.
   * @param {Object} file -  The file to be cached.
   */
  add: function(i, t) {
    this.enabled !== !1 && (this.files[i] = t);
  },
  /**
   * Gets the cached value for the given key.
   *
   * @static
   * @param {string} key - The key to reference the cached file.
   * @return {Object|undefined} The cached file. If the key does not exist `undefined` is returned.
   */
  get: function(i) {
    if (this.enabled !== !1)
      return this.files[i];
  },
  /**
   * Removes the cached file associated with the given key.
   *
   * @static
   * @param {string} key - The key to reference the cached file.
   */
  remove: function(i) {
    delete this.files[i];
  },
  /**
   * Remove all values from the cache.
   *
   * @static
   */
  clear: function() {
    this.files = {};
  }
};
class mu {
  /**
   * Constructs a new loading manager.
   *
   * @param {Function} [onLoad] - Executes when all items have been loaded.
   * @param {Function} [onProgress] - Executes when single items have been loaded.
   * @param {Function} [onError] - Executes when an error occurs.
   */
  constructor(t, e, n) {
    const r = this;
    let s = !1, o = 0, a = 0, c;
    const l = [];
    this.onStart = void 0, this.onLoad = t, this.onProgress = e, this.onError = n, this.abortController = new AbortController(), this.itemStart = function(h) {
      a++, s === !1 && r.onStart !== void 0 && r.onStart(h, o, a), s = !0;
    }, this.itemEnd = function(h) {
      o++, r.onProgress !== void 0 && r.onProgress(h, o, a), o === a && (s = !1, r.onLoad !== void 0 && r.onLoad());
    }, this.itemError = function(h) {
      r.onError !== void 0 && r.onError(h);
    }, this.resolveURL = function(h) {
      return c ? c(h) : h;
    }, this.setURLModifier = function(h) {
      return c = h, this;
    }, this.addHandler = function(h, u) {
      return l.push(h, u), this;
    }, this.removeHandler = function(h) {
      const u = l.indexOf(h);
      return u !== -1 && l.splice(u, 2), this;
    }, this.getHandler = function(h) {
      for (let u = 0, f = l.length; u < f; u += 2) {
        const p = l[u], g = l[u + 1];
        if (p.global && (p.lastIndex = 0), p.test(h))
          return g;
      }
      return null;
    }, this.abort = function() {
      return this.abortController.abort(), this.abortController = new AbortController(), this;
    };
  }
}
const gu = /* @__PURE__ */ new mu();
class Ko {
  /**
   * Constructs a new loader.
   *
   * @param {LoadingManager} [manager] - The loading manager.
   */
  constructor(t) {
    this.manager = t !== void 0 ? t : gu, this.crossOrigin = "anonymous", this.withCredentials = !1, this.path = "", this.resourcePath = "", this.requestHeader = {};
  }
  /**
   * This method needs to be implemented by all concrete loaders. It holds the
   * logic for loading assets from the backend.
   *
   * @abstract
   * @param {string} url - The path/URL of the file to be loaded.
   * @param {Function} onLoad - Executed when the loading process has been finished.
   * @param {onProgressCallback} [onProgress] - Executed while the loading is in progress.
   * @param {onErrorCallback} [onError] - Executed when errors occur.
   */
  load() {
  }
  /**
   * A async version of {@link Loader#load}.
   *
   * @param {string} url - The path/URL of the file to be loaded.
   * @param {onProgressCallback} [onProgress] - Executed while the loading is in progress.
   * @return {Promise} A Promise that resolves when the asset has been loaded.
   */
  loadAsync(t, e) {
    const n = this;
    return new Promise(function(r, s) {
      n.load(t, r, e, s);
    });
  }
  /**
   * This method needs to be implemented by all concrete loaders. It holds the
   * logic for parsing the asset into three.js entities.
   *
   * @abstract
   * @param {any} data - The data to parse.
   */
  parse() {
  }
  /**
   * Sets the `crossOrigin` String to implement CORS for loading the URL
   * from a different domain that allows CORS.
   *
   * @param {string} crossOrigin - The `crossOrigin` value.
   * @return {Loader} A reference to this instance.
   */
  setCrossOrigin(t) {
    return this.crossOrigin = t, this;
  }
  /**
   * Whether the XMLHttpRequest uses credentials such as cookies, authorization
   * headers or TLS client certificates, see [XMLHttpRequest.withCredentials]{@link https://developer.mozilla.org/en-US/docs/Web/API/XMLHttpRequest/withCredentials}.
   *
   * Note: This setting has no effect if you are loading files locally or from the same domain.
   *
   * @param {boolean} value - The `withCredentials` value.
   * @return {Loader} A reference to this instance.
   */
  setWithCredentials(t) {
    return this.withCredentials = t, this;
  }
  /**
   * Sets the base path for the asset.
   *
   * @param {string} path - The base path.
   * @return {Loader} A reference to this instance.
   */
  setPath(t) {
    return this.path = t, this;
  }
  /**
   * Sets the base path for dependent resources like textures.
   *
   * @param {string} resourcePath - The resource path.
   * @return {Loader} A reference to this instance.
   */
  setResourcePath(t) {
    return this.resourcePath = t, this;
  }
  /**
   * Sets the given request header.
   *
   * @param {Object} requestHeader - A [request header]{@link https://developer.mozilla.org/en-US/docs/Glossary/Request_header}
   * for configuring the HTTP request.
   * @return {Loader} A reference to this instance.
   */
  setRequestHeader(t) {
    return this.requestHeader = t, this;
  }
  /**
   * This method can be implemented in loaders for aborting ongoing requests.
   *
   * @abstract
   * @return {Loader} A reference to this instance.
   */
  abort() {
    return this;
  }
}
Ko.DEFAULT_MATERIAL_NAME = "__DEFAULT";
const ci = /* @__PURE__ */ new WeakMap();
class _u extends Ko {
  /**
   * Constructs a new image loader.
   *
   * @param {LoadingManager} [manager] - The loading manager.
   */
  constructor(t) {
    super(t);
  }
  /**
   * Starts loading from the given URL and passes the loaded image
   * to the `onLoad()` callback. The method also returns a new `Image` object which can
   * directly be used for texture creation. If you do it this way, the texture
   * may pop up in your scene once the respective loading process is finished.
   *
   * @param {string} url - The path/URL of the file to be loaded. This can also be a data URI.
   * @param {function(Image)} onLoad - Executed when the loading process has been finished.
   * @param {onProgressCallback} onProgress - Unsupported in this loader.
   * @param {onErrorCallback} onError - Executed when errors occur.
   * @return {Image} The image.
   */
  load(t, e, n, r) {
    this.path !== void 0 && (t = this.path + t), t = this.manager.resolveURL(t);
    const s = this, o = xs.get(`image:${t}`);
    if (o !== void 0) {
      if (o.complete === !0)
        s.manager.itemStart(t), setTimeout(function() {
          e && e(o), s.manager.itemEnd(t);
        }, 0);
      else {
        let u = ci.get(o);
        u === void 0 && (u = [], ci.set(o, u)), u.push({ onLoad: e, onError: r });
      }
      return o;
    }
    const a = Gi("img");
    function c() {
      h(), e && e(this);
      const u = ci.get(this) || [];
      for (let f = 0; f < u.length; f++) {
        const p = u[f];
        p.onLoad && p.onLoad(this);
      }
      ci.delete(this), s.manager.itemEnd(t);
    }
    function l(u) {
      h(), r && r(u), xs.remove(`image:${t}`);
      const f = ci.get(this) || [];
      for (let p = 0; p < f.length; p++) {
        const g = f[p];
        g.onError && g.onError(u);
      }
      ci.delete(this), s.manager.itemError(t), s.manager.itemEnd(t);
    }
    function h() {
      a.removeEventListener("load", c, !1), a.removeEventListener("error", l, !1);
    }
    return a.addEventListener("load", c, !1), a.addEventListener("error", l, !1), t.slice(0, 5) !== "data:" && this.crossOrigin !== void 0 && (a.crossOrigin = this.crossOrigin), xs.add(`image:${t}`, a), s.manager.itemStart(t), a.src = t, a;
  }
}
class vu extends Ko {
  /**
   * Constructs a new texture loader.
   *
   * @param {LoadingManager} [manager] - The loading manager.
   */
  constructor(t) {
    super(t);
  }
  /**
   * Starts loading from the given URL and pass the fully loaded texture
   * to the `onLoad()` callback. The method also returns a new texture object which can
   * directly be used for material creation. If you do it this way, the texture
   * may pop up in your scene once the respective loading process is finished.
   *
   * @param {string} url - The path/URL of the file to be loaded. This can also be a data URI.
   * @param {function(Texture)} onLoad - Executed when the loading process has been finished.
   * @param {onProgressCallback} onProgress - Unsupported in this loader.
   * @param {onErrorCallback} onError - Executed when errors occur.
   * @return {Texture} The texture.
   */
  load(t, e, n, r) {
    const s = new Me(), o = new _u(this.manager);
    return o.setCrossOrigin(this.crossOrigin), o.setPath(this.path), o.load(t, function(a) {
      s.image = a, s.needsUpdate = !0, e !== void 0 && e(s);
    }, n, r), s;
  }
}
class jc extends me {
  /**
   * Constructs a new light.
   *
   * @param {(number|Color|string)} [color=0xffffff] - The light's color.
   * @param {number} [intensity=1] - The light's strength/intensity.
   */
  constructor(t, e = 1) {
    super(), this.isLight = !0, this.type = "Light", this.color = new Xt(t), this.intensity = e;
  }
  /**
   * Frees the GPU-related resources allocated by this instance. Call this
   * method whenever this instance is no longer used in your app.
   */
  dispose() {
  }
  copy(t, e) {
    return super.copy(t, e), this.color.copy(t.color), this.intensity = t.intensity, this;
  }
  toJSON(t) {
    const e = super.toJSON(t);
    return e.object.color = this.color.getHex(), e.object.intensity = this.intensity, this.groundColor !== void 0 && (e.object.groundColor = this.groundColor.getHex()), this.distance !== void 0 && (e.object.distance = this.distance), this.angle !== void 0 && (e.object.angle = this.angle), this.decay !== void 0 && (e.object.decay = this.decay), this.penumbra !== void 0 && (e.object.penumbra = this.penumbra), this.shadow !== void 0 && (e.object.shadow = this.shadow.toJSON()), this.target !== void 0 && (e.object.target = this.target.uuid), e;
  }
}
class xu extends jc {
  /**
   * Constructs a new hemisphere light.
   *
   * @param {(number|Color|string)} [skyColor=0xffffff] - The light's sky color.
   * @param {(number|Color|string)} [groundColor=0xffffff] - The light's ground color.
   * @param {number} [intensity=1] - The light's strength/intensity.
   */
  constructor(t, e, n) {
    super(t, n), this.isHemisphereLight = !0, this.type = "HemisphereLight", this.position.copy(me.DEFAULT_UP), this.updateMatrix(), this.groundColor = new Xt(e);
  }
  copy(t, e) {
    return super.copy(t, e), this.groundColor.copy(t.groundColor), this;
  }
}
const Ms = /* @__PURE__ */ new $t(), Fa = /* @__PURE__ */ new U(), Oa = /* @__PURE__ */ new U();
class Mu {
  /**
   * Constructs a new light shadow.
   *
   * @param {Camera} camera - The light's view of the world.
   */
  constructor(t) {
    this.camera = t, this.intensity = 1, this.bias = 0, this.normalBias = 0, this.radius = 1, this.blurSamples = 8, this.mapSize = new ht(512, 512), this.mapType = en, this.map = null, this.mapPass = null, this.matrix = new $t(), this.autoUpdate = !0, this.needsUpdate = !1, this._frustum = new zo(), this._frameExtents = new ht(1, 1), this._viewportCount = 1, this._viewports = [
      new ae(0, 0, 1, 1)
    ];
  }
  /**
   * Used internally by the renderer to get the number of viewports that need
   * to be rendered for this shadow.
   *
   * @return {number} The viewport count.
   */
  getViewportCount() {
    return this._viewportCount;
  }
  /**
   * Gets the shadow cameras frustum. Used internally by the renderer to cull objects.
   *
   * @return {Frustum} The shadow camera frustum.
   */
  getFrustum() {
    return this._frustum;
  }
  /**
   * Update the matrices for the camera and shadow, used internally by the renderer.
   *
   * @param {Light} light - The light for which the shadow is being rendered.
   */
  updateMatrices(t) {
    const e = this.camera, n = this.matrix;
    Fa.setFromMatrixPosition(t.matrixWorld), e.position.copy(Fa), Oa.setFromMatrixPosition(t.target.matrixWorld), e.lookAt(Oa), e.updateMatrixWorld(), Ms.multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse), this._frustum.setFromProjectionMatrix(Ms, e.coordinateSystem, e.reversedDepth), e.reversedDepth ? n.set(
      0.5,
      0,
      0,
      0.5,
      0,
      0.5,
      0,
      0.5,
      0,
      0,
      1,
      0,
      0,
      0,
      0,
      1
    ) : n.set(
      0.5,
      0,
      0,
      0.5,
      0,
      0.5,
      0,
      0.5,
      0,
      0,
      0.5,
      0.5,
      0,
      0,
      0,
      1
    ), n.multiply(Ms);
  }
  /**
   * Returns a viewport definition for the given viewport index.
   *
   * @param {number} viewportIndex - The viewport index.
   * @return {Vector4} The viewport.
   */
  getViewport(t) {
    return this._viewports[t];
  }
  /**
   * Returns the frame extends.
   *
   * @return {Vector2} The frame extends.
   */
  getFrameExtents() {
    return this._frameExtents;
  }
  /**
   * Frees the GPU-related resources allocated by this instance. Call this
   * method whenever this instance is no longer used in your app.
   */
  dispose() {
    this.map && this.map.dispose(), this.mapPass && this.mapPass.dispose();
  }
  /**
   * Copies the values of the given light shadow instance to this instance.
   *
   * @param {LightShadow} source - The light shadow to copy.
   * @return {LightShadow} A reference to this light shadow instance.
   */
  copy(t) {
    return this.camera = t.camera.clone(), this.intensity = t.intensity, this.bias = t.bias, this.radius = t.radius, this.autoUpdate = t.autoUpdate, this.needsUpdate = t.needsUpdate, this.normalBias = t.normalBias, this.blurSamples = t.blurSamples, this.mapSize.copy(t.mapSize), this;
  }
  /**
   * Returns a new light shadow instance with copied values from this instance.
   *
   * @return {LightShadow} A clone of this instance.
   */
  clone() {
    return new this.constructor().copy(this);
  }
  /**
   * Serializes the light shadow into JSON.
   *
   * @return {Object} A JSON object representing the serialized light shadow.
   * @see {@link ObjectLoader#parse}
   */
  toJSON() {
    const t = {};
    return this.intensity !== 1 && (t.intensity = this.intensity), this.bias !== 0 && (t.bias = this.bias), this.normalBias !== 0 && (t.normalBias = this.normalBias), this.radius !== 1 && (t.radius = this.radius), (this.mapSize.x !== 512 || this.mapSize.y !== 512) && (t.mapSize = this.mapSize.toArray()), t.camera = this.camera.toJSON(!1).object, delete t.camera.matrix, t;
  }
}
class Zo extends Oc {
  /**
   * Constructs a new orthographic camera.
   *
   * @param {number} [left=-1] - The left plane of the camera's frustum.
   * @param {number} [right=1] - The right plane of the camera's frustum.
   * @param {number} [top=1] - The top plane of the camera's frustum.
   * @param {number} [bottom=-1] - The bottom plane of the camera's frustum.
   * @param {number} [near=0.1] - The camera's near plane.
   * @param {number} [far=2000] - The camera's far plane.
   */
  constructor(t = -1, e = 1, n = 1, r = -1, s = 0.1, o = 2e3) {
    super(), this.isOrthographicCamera = !0, this.type = "OrthographicCamera", this.zoom = 1, this.view = null, this.left = t, this.right = e, this.top = n, this.bottom = r, this.near = s, this.far = o, this.updateProjectionMatrix();
  }
  copy(t, e) {
    return super.copy(t, e), this.left = t.left, this.right = t.right, this.top = t.top, this.bottom = t.bottom, this.near = t.near, this.far = t.far, this.zoom = t.zoom, this.view = t.view === null ? null : Object.assign({}, t.view), this;
  }
  /**
   * Sets an offset in a larger frustum. This is useful for multi-window or
   * multi-monitor/multi-machine setups.
   *
   * @param {number} fullWidth - The full width of multiview setup.
   * @param {number} fullHeight - The full height of multiview setup.
   * @param {number} x - The horizontal offset of the subcamera.
   * @param {number} y - The vertical offset of the subcamera.
   * @param {number} width - The width of subcamera.
   * @param {number} height - The height of subcamera.
   * @see {@link PerspectiveCamera#setViewOffset}
   */
  setViewOffset(t, e, n, r, s, o) {
    this.view === null && (this.view = {
      enabled: !0,
      fullWidth: 1,
      fullHeight: 1,
      offsetX: 0,
      offsetY: 0,
      width: 1,
      height: 1
    }), this.view.enabled = !0, this.view.fullWidth = t, this.view.fullHeight = e, this.view.offsetX = n, this.view.offsetY = r, this.view.width = s, this.view.height = o, this.updateProjectionMatrix();
  }
  /**
   * Removes the view offset from the projection matrix.
   */
  clearViewOffset() {
    this.view !== null && (this.view.enabled = !1), this.updateProjectionMatrix();
  }
  /**
   * Updates the camera's projection matrix. Must be called after any change of
   * camera properties.
   */
  updateProjectionMatrix() {
    const t = (this.right - this.left) / (2 * this.zoom), e = (this.top - this.bottom) / (2 * this.zoom), n = (this.right + this.left) / 2, r = (this.top + this.bottom) / 2;
    let s = n - t, o = n + t, a = r + e, c = r - e;
    if (this.view !== null && this.view.enabled) {
      const l = (this.right - this.left) / this.view.fullWidth / this.zoom, h = (this.top - this.bottom) / this.view.fullHeight / this.zoom;
      s += l * this.view.offsetX, o = s + l * this.view.width, a -= h * this.view.offsetY, c = a - h * this.view.height;
    }
    this.projectionMatrix.makeOrthographic(s, o, a, c, this.near, this.far, this.coordinateSystem, this.reversedDepth), this.projectionMatrixInverse.copy(this.projectionMatrix).invert();
  }
  toJSON(t) {
    const e = super.toJSON(t);
    return e.object.zoom = this.zoom, e.object.left = this.left, e.object.right = this.right, e.object.top = this.top, e.object.bottom = this.bottom, e.object.near = this.near, e.object.far = this.far, this.view !== null && (e.object.view = Object.assign({}, this.view)), e;
  }
}
class yu extends Mu {
  /**
   * Constructs a new directional light shadow.
   */
  constructor() {
    super(new Zo(-5, 5, 5, -5, 0.5, 500)), this.isDirectionalLightShadow = !0;
  }
}
class Ba extends jc {
  /**
   * Constructs a new directional light.
   *
   * @param {(number|Color|string)} [color=0xffffff] - The light's color.
   * @param {number} [intensity=1] - The light's strength/intensity.
   */
  constructor(t, e) {
    super(t, e), this.isDirectionalLight = !0, this.type = "DirectionalLight", this.position.copy(me.DEFAULT_UP), this.updateMatrix(), this.target = new me(), this.shadow = new yu();
  }
  dispose() {
    this.shadow.dispose();
  }
  copy(t) {
    return super.copy(t), this.target = t.target.clone(), this.shadow = t.shadow.clone(), this;
  }
}
class Su extends Re {
  /**
   * Constructs a new instanced buffer geometry.
   */
  constructor() {
    super(), this.isInstancedBufferGeometry = !0, this.type = "InstancedBufferGeometry", this.instanceCount = 1 / 0;
  }
  copy(t) {
    return super.copy(t), this.instanceCount = t.instanceCount, this;
  }
  toJSON() {
    const t = super.toJSON();
    return t.instanceCount = this.instanceCount, t.isInstancedBufferGeometry = !0, t;
  }
}
class Eu extends Ne {
  /**
   * Constructs a new array camera.
   *
   * @param {Array<PerspectiveCamera>} [array=[]] - An array of perspective sub cameras.
   */
  constructor(t = []) {
    super(), this.isArrayCamera = !0, this.isMultiViewCamera = !1, this.cameras = t;
  }
}
class bu extends Ch {
  /**
   * Constructs a new instanced interleaved buffer.
   *
   * @param {TypedArray} array - A typed array with a shared buffer storing attribute data.
   * @param {number} stride - The number of typed-array elements per vertex.
   * @param {number} [meshPerAttribute=1] - Defines how often a value of this interleaved buffer should be repeated.
   */
  constructor(t, e, n = 1) {
    super(t, e), this.isInstancedInterleavedBuffer = !0, this.meshPerAttribute = n;
  }
  copy(t) {
    return super.copy(t), this.meshPerAttribute = t.meshPerAttribute, this;
  }
  clone(t) {
    const e = super.clone(t);
    return e.meshPerAttribute = this.meshPerAttribute, e;
  }
  toJSON(t) {
    const e = super.toJSON(t);
    return e.isInstancedInterleavedBuffer = !0, e.meshPerAttribute = this.meshPerAttribute, e;
  }
}
const za = /* @__PURE__ */ new $t();
class Tu {
  /**
   * Constructs a new raycaster.
   *
   * @param {Vector3} origin - The origin vector where the ray casts from.
   * @param {Vector3} direction - The (normalized) direction vector that gives direction to the ray.
   * @param {number} [near=0] - All results returned are further away than near. Near can't be negative.
   * @param {number} [far=Infinity] - All results returned are closer than far. Far can't be lower than near.
   */
  constructor(t, e, n = 0, r = 1 / 0) {
    this.ray = new Fo(t, e), this.near = n, this.far = r, this.camera = null, this.layers = new Oo(), this.params = {
      Mesh: {},
      Line: { threshold: 1 },
      LOD: {},
      Points: { threshold: 1 },
      Sprite: {}
    };
  }
  /**
   * Updates the ray with a new origin and direction by copying the values from the arguments.
   *
   * @param {Vector3} origin - The origin vector where the ray casts from.
   * @param {Vector3} direction - The (normalized) direction vector that gives direction to the ray.
   */
  set(t, e) {
    this.ray.set(t, e);
  }
  /**
   * Uses the given coordinates and camera to compute a new origin and direction for the internal ray.
   *
   * @param {Vector2} coords - 2D coordinates of the mouse, in normalized device coordinates (NDC).
   * X and Y components should be between `-1` and `1`.
   * @param {Camera} camera - The camera from which the ray should originate.
   */
  setFromCamera(t, e) {
    e.isPerspectiveCamera ? (this.ray.origin.setFromMatrixPosition(e.matrixWorld), this.ray.direction.set(t.x, t.y, 0.5).unproject(e).sub(this.ray.origin).normalize(), this.camera = e) : e.isOrthographicCamera ? (this.ray.origin.set(t.x, t.y, (e.near + e.far) / (e.near - e.far)).unproject(e), this.ray.direction.set(0, 0, -1).transformDirection(e.matrixWorld), this.camera = e) : console.error("THREE.Raycaster: Unsupported camera type: " + e.type);
  }
  /**
   * Uses the given WebXR controller to compute a new origin and direction for the internal ray.
   *
   * @param {WebXRController} controller - The controller to copy the position and direction from.
   * @return {Raycaster} A reference to this raycaster.
   */
  setFromXRController(t) {
    return za.identity().extractRotation(t.matrixWorld), this.ray.origin.setFromMatrixPosition(t.matrixWorld), this.ray.direction.set(0, 0, -1).applyMatrix4(za), this;
  }
  /**
   * The intersection point of a raycaster intersection test.
   * @typedef {Object} Raycaster~Intersection
   * @property {number} distance - The distance from the ray's origin to the intersection point.
   * @property {number} distanceToRay -  Some 3D objects e.g. {@link Points} provide the distance of the
   * intersection to the nearest point on the ray. For other objects it will be `undefined`.
   * @property {Vector3} point - The intersection point, in world coordinates.
   * @property {Object} face - The face that has been intersected.
   * @property {number} faceIndex - The face index.
   * @property {Object3D} object - The 3D object that has been intersected.
   * @property {Vector2} uv - U,V coordinates at point of intersection.
   * @property {Vector2} uv1 - Second set of U,V coordinates at point of intersection.
   * @property {Vector3} uv1 - Interpolated normal vector at point of intersection.
   * @property {number} instanceId - The index number of the instance where the ray
   * intersects the {@link InstancedMesh}.
   */
  /**
   * Checks all intersection between the ray and the object with or without the
   * descendants. Intersections are returned sorted by distance, closest first.
   *
   * `Raycaster` delegates to the `raycast()` method of the passed 3D object, when
   * evaluating whether the ray intersects the object or not. This allows meshes to respond
   * differently to ray casting than lines or points.
   *
   * Note that for meshes, faces must be pointed towards the origin of the ray in order
   * to be detected; intersections of the ray passing through the back of a face will not
   * be detected. To raycast against both faces of an object, you'll want to set  {@link Material#side}
   * to `THREE.DoubleSide`.
   *
   * @param {Object3D} object - The 3D object to check for intersection with the ray.
   * @param {boolean} [recursive=true] - If set to `true`, it also checks all descendants.
   * Otherwise it only checks intersection with the object.
   * @param {Array<Raycaster~Intersection>} [intersects=[]] The target array that holds the result of the method.
   * @return {Array<Raycaster~Intersection>} An array holding the intersection points.
   */
  intersectObject(t, e = !0, n = []) {
    return bo(t, this, n, e), n.sort(ka), n;
  }
  /**
   * Checks all intersection between the ray and the objects with or without
   * the descendants. Intersections are returned sorted by distance, closest first.
   *
   * @param {Array<Object3D>} objects - The 3D objects to check for intersection with the ray.
   * @param {boolean} [recursive=true] - If set to `true`, it also checks all descendants.
   * Otherwise it only checks intersection with the object.
   * @param {Array<Raycaster~Intersection>} [intersects=[]] The target array that holds the result of the method.
   * @return {Array<Raycaster~Intersection>} An array holding the intersection points.
   */
  intersectObjects(t, e = !0, n = []) {
    for (let r = 0, s = t.length; r < s; r++)
      bo(t[r], this, n, e);
    return n.sort(ka), n;
  }
}
function ka(i, t) {
  return i.distance - t.distance;
}
function bo(i, t, e, n) {
  let r = !0;
  if (i.layers.test(t.layers) && i.raycast(t, e) === !1 && (r = !1), r === !0 && n === !0) {
    const s = i.children;
    for (let o = 0, a = s.length; o < a; o++)
      bo(s[o], t, e, !0);
  }
}
class Or {
  /**
   * Constructs a new spherical.
   *
   * @param {number} [radius=1] - The radius, or the Euclidean distance (straight-line distance) from the point to the origin.
   * @param {number} [phi=0] - The polar angle in radians from the y (up) axis.
   * @param {number} [theta=0] - The equator/azimuthal angle in radians around the y (up) axis.
   */
  constructor(t = 1, e = 0, n = 0) {
    this.radius = t, this.phi = e, this.theta = n;
  }
  /**
   * Sets the spherical components by copying the given values.
   *
   * @param {number} radius - The radius.
   * @param {number} phi - The polar angle.
   * @param {number} theta - The azimuthal angle.
   * @return {Spherical} A reference to this spherical.
   */
  set(t, e, n) {
    return this.radius = t, this.phi = e, this.theta = n, this;
  }
  /**
   * Copies the values of the given spherical to this instance.
   *
   * @param {Spherical} other - The spherical to copy.
   * @return {Spherical} A reference to this spherical.
   */
  copy(t) {
    return this.radius = t.radius, this.phi = t.phi, this.theta = t.theta, this;
  }
  /**
   * Restricts the polar angle [page:.phi phi] to be between `0.000001` and pi -
   * `0.000001`.
   *
   * @return {Spherical} A reference to this spherical.
   */
  makeSafe() {
    return this.phi = Gt(this.phi, 1e-6, Math.PI - 1e-6), this;
  }
  /**
   * Sets the spherical components from the given vector which is assumed to hold
   * Cartesian coordinates.
   *
   * @param {Vector3} v - The vector to set.
   * @return {Spherical} A reference to this spherical.
   */
  setFromVector3(t) {
    return this.setFromCartesianCoords(t.x, t.y, t.z);
  }
  /**
   * Sets the spherical components from the given Cartesian coordinates.
   *
   * @param {number} x - The x value.
   * @param {number} y - The y value.
   * @param {number} z - The z value.
   * @return {Spherical} A reference to this spherical.
   */
  setFromCartesianCoords(t, e, n) {
    return this.radius = Math.sqrt(t * t + e * e + n * n), this.radius === 0 ? (this.theta = 0, this.phi = 0) : (this.theta = Math.atan2(t, n), this.phi = Math.acos(Gt(e / this.radius, -1, 1))), this;
  }
  /**
   * Returns a new spherical with copied values from this instance.
   *
   * @return {Spherical} A clone of this instance.
   */
  clone() {
    return new this.constructor().copy(this);
  }
}
class wu extends Wn {
  /**
   * Constructs a new controls instance.
   *
   * @param {Object3D} object - The object that is managed by the controls.
   * @param {?HTMLDOMElement} domElement - The HTML element used for event listeners.
   */
  constructor(t, e = null) {
    super(), this.object = t, this.domElement = e, this.enabled = !0, this.state = -1, this.keys = {}, this.mouseButtons = { LEFT: null, MIDDLE: null, RIGHT: null }, this.touches = { ONE: null, TWO: null };
  }
  /**
   * Connects the controls to the DOM. This method has so called "side effects" since
   * it adds the module's event listeners to the DOM.
   *
   * @param {HTMLDOMElement} element - The DOM element to connect to.
   */
  connect(t) {
    if (t === void 0) {
      console.warn("THREE.Controls: connect() now requires an element.");
      return;
    }
    this.domElement !== null && this.disconnect(), this.domElement = t;
  }
  /**
   * Disconnects the controls from the DOM.
   */
  disconnect() {
  }
  /**
   * Call this method if you no longer want use to the controls. It frees all internal
   * resources and removes all event listeners.
   */
  dispose() {
  }
  /**
   * Controls should implement this method if they have to update their internal state
   * per simulation step.
   *
   * @param {number} [delta] - The time delta in seconds.
   */
  update() {
  }
}
function Ha(i, t, e, n) {
  const r = Au(n);
  switch (e) {
    // https://registry.khronos.org/OpenGL-Refpages/es3.0/html/glTexImage2D.xhtml
    case wc:
      return i * t;
    case zr:
      return i * t / r.components * r.byteLength;
    case Do:
      return i * t / r.components * r.byteLength;
    case Rc:
      return i * t * 2 / r.components * r.byteLength;
    case Lo:
      return i * t * 2 / r.components * r.byteLength;
    case Ac:
      return i * t * 3 / r.components * r.byteLength;
    case Ke:
      return i * t * 4 / r.components * r.byteLength;
    case Io:
      return i * t * 4 / r.components * r.byteLength;
    // https://registry.khronos.org/webgl/extensions/WEBGL_compressed_texture_s3tc_srgb/
    case Rr:
    case Cr:
      return Math.floor((i + 3) / 4) * Math.floor((t + 3) / 4) * 8;
    case Pr:
    case Dr:
      return Math.floor((i + 3) / 4) * Math.floor((t + 3) / 4) * 16;
    // https://registry.khronos.org/webgl/extensions/WEBGL_compressed_texture_pvrtc/
    case Ws:
    case qs:
      return Math.max(i, 16) * Math.max(t, 8) / 4;
    case Gs:
    case Xs:
      return Math.max(i, 8) * Math.max(t, 8) / 2;
    // https://registry.khronos.org/webgl/extensions/WEBGL_compressed_texture_etc/
    case Ys:
    case Ks:
      return Math.floor((i + 3) / 4) * Math.floor((t + 3) / 4) * 8;
    case Zs:
      return Math.floor((i + 3) / 4) * Math.floor((t + 3) / 4) * 16;
    // https://registry.khronos.org/webgl/extensions/WEBGL_compressed_texture_astc/
    case js:
      return Math.floor((i + 3) / 4) * Math.floor((t + 3) / 4) * 16;
    case Js:
      return Math.floor((i + 4) / 5) * Math.floor((t + 3) / 4) * 16;
    case $s:
      return Math.floor((i + 4) / 5) * Math.floor((t + 4) / 5) * 16;
    case Qs:
      return Math.floor((i + 5) / 6) * Math.floor((t + 4) / 5) * 16;
    case to:
      return Math.floor((i + 5) / 6) * Math.floor((t + 5) / 6) * 16;
    case eo:
      return Math.floor((i + 7) / 8) * Math.floor((t + 4) / 5) * 16;
    case no:
      return Math.floor((i + 7) / 8) * Math.floor((t + 5) / 6) * 16;
    case io:
      return Math.floor((i + 7) / 8) * Math.floor((t + 7) / 8) * 16;
    case ro:
      return Math.floor((i + 9) / 10) * Math.floor((t + 4) / 5) * 16;
    case so:
      return Math.floor((i + 9) / 10) * Math.floor((t + 5) / 6) * 16;
    case oo:
      return Math.floor((i + 9) / 10) * Math.floor((t + 7) / 8) * 16;
    case ao:
      return Math.floor((i + 9) / 10) * Math.floor((t + 9) / 10) * 16;
    case co:
      return Math.floor((i + 11) / 12) * Math.floor((t + 9) / 10) * 16;
    case lo:
      return Math.floor((i + 11) / 12) * Math.floor((t + 11) / 12) * 16;
    // https://registry.khronos.org/webgl/extensions/EXT_texture_compression_bptc/
    case ho:
    case uo:
    case fo:
      return Math.ceil(i / 4) * Math.ceil(t / 4) * 16;
    // https://registry.khronos.org/webgl/extensions/EXT_texture_compression_rgtc/
    case po:
    case mo:
      return Math.ceil(i / 4) * Math.ceil(t / 4) * 8;
    case go:
    case _o:
      return Math.ceil(i / 4) * Math.ceil(t / 4) * 16;
  }
  throw new Error(
    `Unable to determine texture byte length for ${e} format.`
  );
}
function Au(i) {
  switch (i) {
    case en:
    case Sc:
      return { byteLength: 1, components: 1 };
    case zi:
    case Ec:
    case Ki:
      return { byteLength: 2, components: 1 };
    case Co:
    case Po:
      return { byteLength: 2, components: 4 };
    case Hn:
    case Ro:
    case Qe:
      return { byteLength: 4, components: 1 };
    case bc:
    case Tc:
      return { byteLength: 4, components: 3 };
  }
  throw new Error(`Unknown texture type ${i}.`);
}
typeof __THREE_DEVTOOLS__ < "u" && __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register", { detail: {
  revision: "180"
} }));
typeof window < "u" && (window.__THREE__ ? console.warn("WARNING: Multiple instances of Three.js being imported.") : window.__THREE__ = "180");
/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */
function Jc() {
  let i = null, t = !1, e = null, n = null;
  function r(s, o) {
    e(s, o), n = i.requestAnimationFrame(r);
  }
  return {
    start: function() {
      t !== !0 && e !== null && (n = i.requestAnimationFrame(r), t = !0);
    },
    stop: function() {
      i.cancelAnimationFrame(n), t = !1;
    },
    setAnimationLoop: function(s) {
      e = s;
    },
    setContext: function(s) {
      i = s;
    }
  };
}
function Ru(i) {
  const t = /* @__PURE__ */ new WeakMap();
  function e(a, c) {
    const l = a.array, h = a.usage, u = l.byteLength, f = i.createBuffer();
    i.bindBuffer(c, f), i.bufferData(c, l, h), a.onUploadCallback();
    let p;
    if (l instanceof Float32Array)
      p = i.FLOAT;
    else if (typeof Float16Array < "u" && l instanceof Float16Array)
      p = i.HALF_FLOAT;
    else if (l instanceof Uint16Array)
      a.isFloat16BufferAttribute ? p = i.HALF_FLOAT : p = i.UNSIGNED_SHORT;
    else if (l instanceof Int16Array)
      p = i.SHORT;
    else if (l instanceof Uint32Array)
      p = i.UNSIGNED_INT;
    else if (l instanceof Int32Array)
      p = i.INT;
    else if (l instanceof Int8Array)
      p = i.BYTE;
    else if (l instanceof Uint8Array)
      p = i.UNSIGNED_BYTE;
    else if (l instanceof Uint8ClampedArray)
      p = i.UNSIGNED_BYTE;
    else
      throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: " + l);
    return {
      buffer: f,
      type: p,
      bytesPerElement: l.BYTES_PER_ELEMENT,
      version: a.version,
      size: u
    };
  }
  function n(a, c, l) {
    const h = c.array, u = c.updateRanges;
    if (i.bindBuffer(l, a), u.length === 0)
      i.bufferSubData(l, 0, h);
    else {
      u.sort((p, g) => p.start - g.start);
      let f = 0;
      for (let p = 1; p < u.length; p++) {
        const g = u[f], x = u[p];
        x.start <= g.start + g.count + 1 ? g.count = Math.max(
          g.count,
          x.start + x.count - g.start
        ) : (++f, u[f] = x);
      }
      u.length = f + 1;
      for (let p = 0, g = u.length; p < g; p++) {
        const x = u[p];
        i.bufferSubData(
          l,
          x.start * h.BYTES_PER_ELEMENT,
          h,
          x.start,
          x.count
        );
      }
      c.clearUpdateRanges();
    }
    c.onUploadCallback();
  }
  function r(a) {
    return a.isInterleavedBufferAttribute && (a = a.data), t.get(a);
  }
  function s(a) {
    a.isInterleavedBufferAttribute && (a = a.data);
    const c = t.get(a);
    c && (i.deleteBuffer(c.buffer), t.delete(a));
  }
  function o(a, c) {
    if (a.isInterleavedBufferAttribute && (a = a.data), a.isGLBufferAttribute) {
      const h = t.get(a);
      (!h || h.version < a.version) && t.set(a, {
        buffer: a.buffer,
        type: a.type,
        bytesPerElement: a.elementSize,
        version: a.version
      });
      return;
    }
    const l = t.get(a);
    if (l === void 0)
      t.set(a, e(a, c));
    else if (l.version < a.version) {
      if (l.size !== a.array.byteLength)
        throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");
      n(l.buffer, a, c), l.version = a.version;
    }
  }
  return {
    get: r,
    remove: s,
    update: o
  };
}
var Cu = `#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`, Pu = `#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`, Du = `#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`, Lu = `#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`, Iu = `#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`, Uu = `#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`, Nu = `#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`, Fu = `#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`, Ou = `#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`, Bu = `#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`, zu = `vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`, ku = `vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`, Hu = `float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`, Vu = `#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`, Gu = `#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`, Wu = `#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`, Xu = `#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`, qu = `#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`, Yu = `#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`, Ku = `#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`, Zu = `#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`, ju = `#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`, Ju = `#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`, $u = `#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`, Qu = `#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`, tf = `vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`, ef = `#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`, nf = `#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`, rf = `#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`, sf = `#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`, of = "gl_FragColor = linearToOutputTexel( gl_FragColor );", af = `vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`, cf = `#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`, lf = `#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`, hf = `#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`, uf = `#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`, ff = `#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`, df = `#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`, pf = `#ifdef USE_FOG
	varying float vFogDepth;
#endif`, mf = `#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`, gf = `#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`, _f = `#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`, vf = `#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`, xf = `LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`, Mf = `varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`, yf = `uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`, Sf = `#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`, Ef = `ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`, bf = `varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`, Tf = `BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`, wf = `varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`, Af = `PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`, Rf = `struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`, Cf = `
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`, Pf = `#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`, Df = `#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`, Lf = `#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`, If = `#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`, Uf = `#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`, Nf = `#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`, Ff = `#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`, Of = `#ifdef USE_MAP
	uniform sampler2D map;
#endif`, Bf = `#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`, zf = `#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`, kf = `float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`, Hf = `#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`, Vf = `#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`, Gf = `#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`, Wf = `#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`, Xf = `#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`, qf = `#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`, Yf = `float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`, Kf = `#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`, Zf = `#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`, jf = `#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`, Jf = `#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`, $f = `#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`, Qf = `#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`, td = `#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`, ed = `#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`, nd = `#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`, id = `#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`, rd = `vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`, sd = `#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`, od = `vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`, ad = `#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`, cd = `#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`, ld = `float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`, hd = `#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`, ud = `#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			return step( depth, compare );
		#else
			return step( compare, depth );
		#endif
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow( sampler2D shadow, vec2 uv, float compare ) {
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			float hard_shadow = step( distribution.x, compare );
		#else
			float hard_shadow = step( compare, distribution.x );
		#endif
		if ( hard_shadow != 1.0 ) {
			float distance = compare - distribution.x;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`, fd = `#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`, dd = `#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`, pd = `float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`, md = `#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`, gd = `#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`, _d = `#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`, vd = `#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`, xd = `float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`, Md = `#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`, yd = `#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`, Sd = `#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`, Ed = `#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`, bd = `#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`, Td = `#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`, wd = `#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`, Ad = `#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`, Rd = `#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;
const Cd = `varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`, Pd = `uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`, Dd = `varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`, Ld = `#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`, Id = `varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`, Ud = `uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`, Nd = `#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`, Fd = `#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`, Od = `#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`, Bd = `#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`, zd = `varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`, kd = `uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`, Hd = `uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`, Vd = `uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`, Gd = `#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`, Wd = `uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`, Xd = `#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`, qd = `#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`, Yd = `#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`, Kd = `#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`, Zd = `#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`, jd = `#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`, Jd = `#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`, $d = `#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`, Qd = `#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`, tp = `#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`, ep = `#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`, np = `#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`, ip = `uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`, rp = `uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`, sp = `#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`, op = `uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`, ap = `uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`, cp = `uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`, Vt = {
  alphahash_fragment: Cu,
  alphahash_pars_fragment: Pu,
  alphamap_fragment: Du,
  alphamap_pars_fragment: Lu,
  alphatest_fragment: Iu,
  alphatest_pars_fragment: Uu,
  aomap_fragment: Nu,
  aomap_pars_fragment: Fu,
  batching_pars_vertex: Ou,
  batching_vertex: Bu,
  begin_vertex: zu,
  beginnormal_vertex: ku,
  bsdfs: Hu,
  iridescence_fragment: Vu,
  bumpmap_pars_fragment: Gu,
  clipping_planes_fragment: Wu,
  clipping_planes_pars_fragment: Xu,
  clipping_planes_pars_vertex: qu,
  clipping_planes_vertex: Yu,
  color_fragment: Ku,
  color_pars_fragment: Zu,
  color_pars_vertex: ju,
  color_vertex: Ju,
  common: $u,
  cube_uv_reflection_fragment: Qu,
  defaultnormal_vertex: tf,
  displacementmap_pars_vertex: ef,
  displacementmap_vertex: nf,
  emissivemap_fragment: rf,
  emissivemap_pars_fragment: sf,
  colorspace_fragment: of,
  colorspace_pars_fragment: af,
  envmap_fragment: cf,
  envmap_common_pars_fragment: lf,
  envmap_pars_fragment: hf,
  envmap_pars_vertex: uf,
  envmap_physical_pars_fragment: Sf,
  envmap_vertex: ff,
  fog_vertex: df,
  fog_pars_vertex: pf,
  fog_fragment: mf,
  fog_pars_fragment: gf,
  gradientmap_pars_fragment: _f,
  lightmap_pars_fragment: vf,
  lights_lambert_fragment: xf,
  lights_lambert_pars_fragment: Mf,
  lights_pars_begin: yf,
  lights_toon_fragment: Ef,
  lights_toon_pars_fragment: bf,
  lights_phong_fragment: Tf,
  lights_phong_pars_fragment: wf,
  lights_physical_fragment: Af,
  lights_physical_pars_fragment: Rf,
  lights_fragment_begin: Cf,
  lights_fragment_maps: Pf,
  lights_fragment_end: Df,
  logdepthbuf_fragment: Lf,
  logdepthbuf_pars_fragment: If,
  logdepthbuf_pars_vertex: Uf,
  logdepthbuf_vertex: Nf,
  map_fragment: Ff,
  map_pars_fragment: Of,
  map_particle_fragment: Bf,
  map_particle_pars_fragment: zf,
  metalnessmap_fragment: kf,
  metalnessmap_pars_fragment: Hf,
  morphinstance_vertex: Vf,
  morphcolor_vertex: Gf,
  morphnormal_vertex: Wf,
  morphtarget_pars_vertex: Xf,
  morphtarget_vertex: qf,
  normal_fragment_begin: Yf,
  normal_fragment_maps: Kf,
  normal_pars_fragment: Zf,
  normal_pars_vertex: jf,
  normal_vertex: Jf,
  normalmap_pars_fragment: $f,
  clearcoat_normal_fragment_begin: Qf,
  clearcoat_normal_fragment_maps: td,
  clearcoat_pars_fragment: ed,
  iridescence_pars_fragment: nd,
  opaque_fragment: id,
  packing: rd,
  premultiplied_alpha_fragment: sd,
  project_vertex: od,
  dithering_fragment: ad,
  dithering_pars_fragment: cd,
  roughnessmap_fragment: ld,
  roughnessmap_pars_fragment: hd,
  shadowmap_pars_fragment: ud,
  shadowmap_pars_vertex: fd,
  shadowmap_vertex: dd,
  shadowmask_pars_fragment: pd,
  skinbase_vertex: md,
  skinning_pars_vertex: gd,
  skinning_vertex: _d,
  skinnormal_vertex: vd,
  specularmap_fragment: xd,
  specularmap_pars_fragment: Md,
  tonemapping_fragment: yd,
  tonemapping_pars_fragment: Sd,
  transmission_fragment: Ed,
  transmission_pars_fragment: bd,
  uv_pars_fragment: Td,
  uv_pars_vertex: wd,
  uv_vertex: Ad,
  worldpos_vertex: Rd,
  background_vert: Cd,
  background_frag: Pd,
  backgroundCube_vert: Dd,
  backgroundCube_frag: Ld,
  cube_vert: Id,
  cube_frag: Ud,
  depth_vert: Nd,
  depth_frag: Fd,
  distanceRGBA_vert: Od,
  distanceRGBA_frag: Bd,
  equirect_vert: zd,
  equirect_frag: kd,
  linedashed_vert: Hd,
  linedashed_frag: Vd,
  meshbasic_vert: Gd,
  meshbasic_frag: Wd,
  meshlambert_vert: Xd,
  meshlambert_frag: qd,
  meshmatcap_vert: Yd,
  meshmatcap_frag: Kd,
  meshnormal_vert: Zd,
  meshnormal_frag: jd,
  meshphong_vert: Jd,
  meshphong_frag: $d,
  meshphysical_vert: Qd,
  meshphysical_frag: tp,
  meshtoon_vert: ep,
  meshtoon_frag: np,
  points_vert: ip,
  points_frag: rp,
  shadow_vert: sp,
  shadow_frag: op,
  sprite_vert: ap,
  sprite_frag: cp
}, gt = {
  common: {
    diffuse: { value: /* @__PURE__ */ new Xt(16777215) },
    opacity: { value: 1 },
    map: { value: null },
    mapTransform: { value: /* @__PURE__ */ new Ht() },
    alphaMap: { value: null },
    alphaMapTransform: { value: /* @__PURE__ */ new Ht() },
    alphaTest: { value: 0 }
  },
  specularmap: {
    specularMap: { value: null },
    specularMapTransform: { value: /* @__PURE__ */ new Ht() }
  },
  envmap: {
    envMap: { value: null },
    envMapRotation: { value: /* @__PURE__ */ new Ht() },
    flipEnvMap: { value: -1 },
    reflectivity: { value: 1 },
    // basic, lambert, phong
    ior: { value: 1.5 },
    // physical
    refractionRatio: { value: 0.98 }
    // basic, lambert, phong
  },
  aomap: {
    aoMap: { value: null },
    aoMapIntensity: { value: 1 },
    aoMapTransform: { value: /* @__PURE__ */ new Ht() }
  },
  lightmap: {
    lightMap: { value: null },
    lightMapIntensity: { value: 1 },
    lightMapTransform: { value: /* @__PURE__ */ new Ht() }
  },
  bumpmap: {
    bumpMap: { value: null },
    bumpMapTransform: { value: /* @__PURE__ */ new Ht() },
    bumpScale: { value: 1 }
  },
  normalmap: {
    normalMap: { value: null },
    normalMapTransform: { value: /* @__PURE__ */ new Ht() },
    normalScale: { value: /* @__PURE__ */ new ht(1, 1) }
  },
  displacementmap: {
    displacementMap: { value: null },
    displacementMapTransform: { value: /* @__PURE__ */ new Ht() },
    displacementScale: { value: 1 },
    displacementBias: { value: 0 }
  },
  emissivemap: {
    emissiveMap: { value: null },
    emissiveMapTransform: { value: /* @__PURE__ */ new Ht() }
  },
  metalnessmap: {
    metalnessMap: { value: null },
    metalnessMapTransform: { value: /* @__PURE__ */ new Ht() }
  },
  roughnessmap: {
    roughnessMap: { value: null },
    roughnessMapTransform: { value: /* @__PURE__ */ new Ht() }
  },
  gradientmap: {
    gradientMap: { value: null }
  },
  fog: {
    fogDensity: { value: 25e-5 },
    fogNear: { value: 1 },
    fogFar: { value: 2e3 },
    fogColor: { value: /* @__PURE__ */ new Xt(16777215) }
  },
  lights: {
    ambientLightColor: { value: [] },
    lightProbe: { value: [] },
    directionalLights: { value: [], properties: {
      direction: {},
      color: {}
    } },
    directionalLightShadows: { value: [], properties: {
      shadowIntensity: 1,
      shadowBias: {},
      shadowNormalBias: {},
      shadowRadius: {},
      shadowMapSize: {}
    } },
    directionalShadowMap: { value: [] },
    directionalShadowMatrix: { value: [] },
    spotLights: { value: [], properties: {
      color: {},
      position: {},
      direction: {},
      distance: {},
      coneCos: {},
      penumbraCos: {},
      decay: {}
    } },
    spotLightShadows: { value: [], properties: {
      shadowIntensity: 1,
      shadowBias: {},
      shadowNormalBias: {},
      shadowRadius: {},
      shadowMapSize: {}
    } },
    spotLightMap: { value: [] },
    spotShadowMap: { value: [] },
    spotLightMatrix: { value: [] },
    pointLights: { value: [], properties: {
      color: {},
      position: {},
      decay: {},
      distance: {}
    } },
    pointLightShadows: { value: [], properties: {
      shadowIntensity: 1,
      shadowBias: {},
      shadowNormalBias: {},
      shadowRadius: {},
      shadowMapSize: {},
      shadowCameraNear: {},
      shadowCameraFar: {}
    } },
    pointShadowMap: { value: [] },
    pointShadowMatrix: { value: [] },
    hemisphereLights: { value: [], properties: {
      direction: {},
      skyColor: {},
      groundColor: {}
    } },
    // TODO (abelnation): RectAreaLight BRDF data needs to be moved from example to main src
    rectAreaLights: { value: [], properties: {
      color: {},
      position: {},
      width: {},
      height: {}
    } },
    ltc_1: { value: null },
    ltc_2: { value: null }
  },
  points: {
    diffuse: { value: /* @__PURE__ */ new Xt(16777215) },
    opacity: { value: 1 },
    size: { value: 1 },
    scale: { value: 1 },
    map: { value: null },
    alphaMap: { value: null },
    alphaMapTransform: { value: /* @__PURE__ */ new Ht() },
    alphaTest: { value: 0 },
    uvTransform: { value: /* @__PURE__ */ new Ht() }
  },
  sprite: {
    diffuse: { value: /* @__PURE__ */ new Xt(16777215) },
    opacity: { value: 1 },
    center: { value: /* @__PURE__ */ new ht(0.5, 0.5) },
    rotation: { value: 0 },
    map: { value: null },
    mapTransform: { value: /* @__PURE__ */ new Ht() },
    alphaMap: { value: null },
    alphaMapTransform: { value: /* @__PURE__ */ new Ht() },
    alphaTest: { value: 0 }
  }
}, Je = {
  basic: {
    uniforms: /* @__PURE__ */ Te([
      gt.common,
      gt.specularmap,
      gt.envmap,
      gt.aomap,
      gt.lightmap,
      gt.fog
    ]),
    vertexShader: Vt.meshbasic_vert,
    fragmentShader: Vt.meshbasic_frag
  },
  lambert: {
    uniforms: /* @__PURE__ */ Te([
      gt.common,
      gt.specularmap,
      gt.envmap,
      gt.aomap,
      gt.lightmap,
      gt.emissivemap,
      gt.bumpmap,
      gt.normalmap,
      gt.displacementmap,
      gt.fog,
      gt.lights,
      {
        emissive: { value: /* @__PURE__ */ new Xt(0) }
      }
    ]),
    vertexShader: Vt.meshlambert_vert,
    fragmentShader: Vt.meshlambert_frag
  },
  phong: {
    uniforms: /* @__PURE__ */ Te([
      gt.common,
      gt.specularmap,
      gt.envmap,
      gt.aomap,
      gt.lightmap,
      gt.emissivemap,
      gt.bumpmap,
      gt.normalmap,
      gt.displacementmap,
      gt.fog,
      gt.lights,
      {
        emissive: { value: /* @__PURE__ */ new Xt(0) },
        specular: { value: /* @__PURE__ */ new Xt(1118481) },
        shininess: { value: 30 }
      }
    ]),
    vertexShader: Vt.meshphong_vert,
    fragmentShader: Vt.meshphong_frag
  },
  standard: {
    uniforms: /* @__PURE__ */ Te([
      gt.common,
      gt.envmap,
      gt.aomap,
      gt.lightmap,
      gt.emissivemap,
      gt.bumpmap,
      gt.normalmap,
      gt.displacementmap,
      gt.roughnessmap,
      gt.metalnessmap,
      gt.fog,
      gt.lights,
      {
        emissive: { value: /* @__PURE__ */ new Xt(0) },
        roughness: { value: 1 },
        metalness: { value: 0 },
        envMapIntensity: { value: 1 }
      }
    ]),
    vertexShader: Vt.meshphysical_vert,
    fragmentShader: Vt.meshphysical_frag
  },
  toon: {
    uniforms: /* @__PURE__ */ Te([
      gt.common,
      gt.aomap,
      gt.lightmap,
      gt.emissivemap,
      gt.bumpmap,
      gt.normalmap,
      gt.displacementmap,
      gt.gradientmap,
      gt.fog,
      gt.lights,
      {
        emissive: { value: /* @__PURE__ */ new Xt(0) }
      }
    ]),
    vertexShader: Vt.meshtoon_vert,
    fragmentShader: Vt.meshtoon_frag
  },
  matcap: {
    uniforms: /* @__PURE__ */ Te([
      gt.common,
      gt.bumpmap,
      gt.normalmap,
      gt.displacementmap,
      gt.fog,
      {
        matcap: { value: null }
      }
    ]),
    vertexShader: Vt.meshmatcap_vert,
    fragmentShader: Vt.meshmatcap_frag
  },
  points: {
    uniforms: /* @__PURE__ */ Te([
      gt.points,
      gt.fog
    ]),
    vertexShader: Vt.points_vert,
    fragmentShader: Vt.points_frag
  },
  dashed: {
    uniforms: /* @__PURE__ */ Te([
      gt.common,
      gt.fog,
      {
        scale: { value: 1 },
        dashSize: { value: 1 },
        totalSize: { value: 2 }
      }
    ]),
    vertexShader: Vt.linedashed_vert,
    fragmentShader: Vt.linedashed_frag
  },
  depth: {
    uniforms: /* @__PURE__ */ Te([
      gt.common,
      gt.displacementmap
    ]),
    vertexShader: Vt.depth_vert,
    fragmentShader: Vt.depth_frag
  },
  normal: {
    uniforms: /* @__PURE__ */ Te([
      gt.common,
      gt.bumpmap,
      gt.normalmap,
      gt.displacementmap,
      {
        opacity: { value: 1 }
      }
    ]),
    vertexShader: Vt.meshnormal_vert,
    fragmentShader: Vt.meshnormal_frag
  },
  sprite: {
    uniforms: /* @__PURE__ */ Te([
      gt.sprite,
      gt.fog
    ]),
    vertexShader: Vt.sprite_vert,
    fragmentShader: Vt.sprite_frag
  },
  background: {
    uniforms: {
      uvTransform: { value: /* @__PURE__ */ new Ht() },
      t2D: { value: null },
      backgroundIntensity: { value: 1 }
    },
    vertexShader: Vt.background_vert,
    fragmentShader: Vt.background_frag
  },
  backgroundCube: {
    uniforms: {
      envMap: { value: null },
      flipEnvMap: { value: -1 },
      backgroundBlurriness: { value: 0 },
      backgroundIntensity: { value: 1 },
      backgroundRotation: { value: /* @__PURE__ */ new Ht() }
    },
    vertexShader: Vt.backgroundCube_vert,
    fragmentShader: Vt.backgroundCube_frag
  },
  cube: {
    uniforms: {
      tCube: { value: null },
      tFlip: { value: -1 },
      opacity: { value: 1 }
    },
    vertexShader: Vt.cube_vert,
    fragmentShader: Vt.cube_frag
  },
  equirect: {
    uniforms: {
      tEquirect: { value: null }
    },
    vertexShader: Vt.equirect_vert,
    fragmentShader: Vt.equirect_frag
  },
  distanceRGBA: {
    uniforms: /* @__PURE__ */ Te([
      gt.common,
      gt.displacementmap,
      {
        referencePosition: { value: /* @__PURE__ */ new U() },
        nearDistance: { value: 1 },
        farDistance: { value: 1e3 }
      }
    ]),
    vertexShader: Vt.distanceRGBA_vert,
    fragmentShader: Vt.distanceRGBA_frag
  },
  shadow: {
    uniforms: /* @__PURE__ */ Te([
      gt.lights,
      gt.fog,
      {
        color: { value: /* @__PURE__ */ new Xt(0) },
        opacity: { value: 1 }
      }
    ]),
    vertexShader: Vt.shadow_vert,
    fragmentShader: Vt.shadow_frag
  }
};
Je.physical = {
  uniforms: /* @__PURE__ */ Te([
    Je.standard.uniforms,
    {
      clearcoat: { value: 0 },
      clearcoatMap: { value: null },
      clearcoatMapTransform: { value: /* @__PURE__ */ new Ht() },
      clearcoatNormalMap: { value: null },
      clearcoatNormalMapTransform: { value: /* @__PURE__ */ new Ht() },
      clearcoatNormalScale: { value: /* @__PURE__ */ new ht(1, 1) },
      clearcoatRoughness: { value: 0 },
      clearcoatRoughnessMap: { value: null },
      clearcoatRoughnessMapTransform: { value: /* @__PURE__ */ new Ht() },
      dispersion: { value: 0 },
      iridescence: { value: 0 },
      iridescenceMap: { value: null },
      iridescenceMapTransform: { value: /* @__PURE__ */ new Ht() },
      iridescenceIOR: { value: 1.3 },
      iridescenceThicknessMinimum: { value: 100 },
      iridescenceThicknessMaximum: { value: 400 },
      iridescenceThicknessMap: { value: null },
      iridescenceThicknessMapTransform: { value: /* @__PURE__ */ new Ht() },
      sheen: { value: 0 },
      sheenColor: { value: /* @__PURE__ */ new Xt(0) },
      sheenColorMap: { value: null },
      sheenColorMapTransform: { value: /* @__PURE__ */ new Ht() },
      sheenRoughness: { value: 1 },
      sheenRoughnessMap: { value: null },
      sheenRoughnessMapTransform: { value: /* @__PURE__ */ new Ht() },
      transmission: { value: 0 },
      transmissionMap: { value: null },
      transmissionMapTransform: { value: /* @__PURE__ */ new Ht() },
      transmissionSamplerSize: { value: /* @__PURE__ */ new ht() },
      transmissionSamplerMap: { value: null },
      thickness: { value: 0 },
      thicknessMap: { value: null },
      thicknessMapTransform: { value: /* @__PURE__ */ new Ht() },
      attenuationDistance: { value: 0 },
      attenuationColor: { value: /* @__PURE__ */ new Xt(0) },
      specularColor: { value: /* @__PURE__ */ new Xt(1, 1, 1) },
      specularColorMap: { value: null },
      specularColorMapTransform: { value: /* @__PURE__ */ new Ht() },
      specularIntensity: { value: 1 },
      specularIntensityMap: { value: null },
      specularIntensityMapTransform: { value: /* @__PURE__ */ new Ht() },
      anisotropyVector: { value: /* @__PURE__ */ new ht() },
      anisotropyMap: { value: null },
      anisotropyMapTransform: { value: /* @__PURE__ */ new Ht() }
    }
  ]),
  vertexShader: Vt.meshphysical_vert,
  fragmentShader: Vt.meshphysical_frag
};
const Sr = { r: 0, b: 0, g: 0 }, Un = /* @__PURE__ */ new nn(), lp = /* @__PURE__ */ new $t();
function hp(i, t, e, n, r, s, o) {
  const a = new Xt(0);
  let c = s === !0 ? 0 : 1, l, h, u = null, f = 0, p = null;
  function g(y) {
    let v = y.isScene === !0 ? y.background : null;
    return v && v.isTexture && (v = (y.backgroundBlurriness > 0 ? e : t).get(v)), v;
  }
  function x(y) {
    let v = !1;
    const A = g(y);
    A === null ? d(a, c) : A && A.isColor && (d(A, 1), v = !0);
    const w = i.xr.getEnvironmentBlendMode();
    w === "additive" ? n.buffers.color.setClear(0, 0, 0, 1, o) : w === "alpha-blend" && n.buffers.color.setClear(0, 0, 0, 0, o), (i.autoClear || v) && (n.buffers.depth.setTest(!0), n.buffers.depth.setMask(!0), n.buffers.color.setMask(!0), i.clear(i.autoClearColor, i.autoClearDepth, i.autoClearStencil));
  }
  function m(y, v) {
    const A = g(v);
    A && (A.isCubeTexture || A.mapping === Br) ? (h === void 0 && (h = new xe(
      new Ei(1, 1, 1),
      new Ge({
        name: "BackgroundCubeMaterial",
        uniforms: yi(Je.backgroundCube.uniforms),
        vertexShader: Je.backgroundCube.vertexShader,
        fragmentShader: Je.backgroundCube.fragmentShader,
        side: Ae,
        depthTest: !1,
        depthWrite: !1,
        fog: !1,
        allowOverride: !1
      })
    ), h.geometry.deleteAttribute("normal"), h.geometry.deleteAttribute("uv"), h.onBeforeRender = function(w, R, P) {
      this.matrixWorld.copyPosition(P.matrixWorld);
    }, Object.defineProperty(h.material, "envMap", {
      get: function() {
        return this.uniforms.envMap.value;
      }
    }), r.update(h)), Un.copy(v.backgroundRotation), Un.x *= -1, Un.y *= -1, Un.z *= -1, A.isCubeTexture && A.isRenderTargetTexture === !1 && (Un.y *= -1, Un.z *= -1), h.material.uniforms.envMap.value = A, h.material.uniforms.flipEnvMap.value = A.isCubeTexture && A.isRenderTargetTexture === !1 ? -1 : 1, h.material.uniforms.backgroundBlurriness.value = v.backgroundBlurriness, h.material.uniforms.backgroundIntensity.value = v.backgroundIntensity, h.material.uniforms.backgroundRotation.value.setFromMatrix4(lp.makeRotationFromEuler(Un)), h.material.toneMapped = jt.getTransfer(A.colorSpace) !== ee, (u !== A || f !== A.version || p !== i.toneMapping) && (h.material.needsUpdate = !0, u = A, f = A.version, p = i.toneMapping), h.layers.enableAll(), y.unshift(h, h.geometry, h.material, 0, 0, null)) : A && A.isTexture && (l === void 0 && (l = new xe(
      new qn(2, 2),
      new Ge({
        name: "BackgroundMaterial",
        uniforms: yi(Je.background.uniforms),
        vertexShader: Je.background.vertexShader,
        fragmentShader: Je.background.fragmentShader,
        side: An,
        depthTest: !1,
        depthWrite: !1,
        fog: !1,
        allowOverride: !1
      })
    ), l.geometry.deleteAttribute("normal"), Object.defineProperty(l.material, "map", {
      get: function() {
        return this.uniforms.t2D.value;
      }
    }), r.update(l)), l.material.uniforms.t2D.value = A, l.material.uniforms.backgroundIntensity.value = v.backgroundIntensity, l.material.toneMapped = jt.getTransfer(A.colorSpace) !== ee, A.matrixAutoUpdate === !0 && A.updateMatrix(), l.material.uniforms.uvTransform.value.copy(A.matrix), (u !== A || f !== A.version || p !== i.toneMapping) && (l.material.needsUpdate = !0, u = A, f = A.version, p = i.toneMapping), l.layers.enableAll(), y.unshift(l, l.geometry, l.material, 0, 0, null));
  }
  function d(y, v) {
    y.getRGB(Sr, Fc(i)), n.buffers.color.setClear(Sr.r, Sr.g, Sr.b, v, o);
  }
  function S() {
    h !== void 0 && (h.geometry.dispose(), h.material.dispose(), h = void 0), l !== void 0 && (l.geometry.dispose(), l.material.dispose(), l = void 0);
  }
  return {
    getClearColor: function() {
      return a;
    },
    setClearColor: function(y, v = 1) {
      a.set(y), c = v, d(a, c);
    },
    getClearAlpha: function() {
      return c;
    },
    setClearAlpha: function(y) {
      c = y, d(a, c);
    },
    render: x,
    addToRenderList: m,
    dispose: S
  };
}
function up(i, t) {
  const e = i.getParameter(i.MAX_VERTEX_ATTRIBS), n = {}, r = f(null);
  let s = r, o = !1;
  function a(E, D, k, Y, J) {
    let tt = !1;
    const Q = u(Y, k, D);
    s !== Q && (s = Q, l(s.object)), tt = p(E, Y, k, J), tt && g(E, Y, k, J), J !== null && t.update(J, i.ELEMENT_ARRAY_BUFFER), (tt || o) && (o = !1, v(E, D, k, Y), J !== null && i.bindBuffer(i.ELEMENT_ARRAY_BUFFER, t.get(J).buffer));
  }
  function c() {
    return i.createVertexArray();
  }
  function l(E) {
    return i.bindVertexArray(E);
  }
  function h(E) {
    return i.deleteVertexArray(E);
  }
  function u(E, D, k) {
    const Y = k.wireframe === !0;
    let J = n[E.id];
    J === void 0 && (J = {}, n[E.id] = J);
    let tt = J[D.id];
    tt === void 0 && (tt = {}, J[D.id] = tt);
    let Q = tt[Y];
    return Q === void 0 && (Q = f(c()), tt[Y] = Q), Q;
  }
  function f(E) {
    const D = [], k = [], Y = [];
    for (let J = 0; J < e; J++)
      D[J] = 0, k[J] = 0, Y[J] = 0;
    return {
      // for backward compatibility on non-VAO support browser
      geometry: null,
      program: null,
      wireframe: !1,
      newAttributes: D,
      enabledAttributes: k,
      attributeDivisors: Y,
      object: E,
      attributes: {},
      index: null
    };
  }
  function p(E, D, k, Y) {
    const J = s.attributes, tt = D.attributes;
    let Q = 0;
    const st = k.getAttributes();
    for (const B in st)
      if (st[B].location >= 0) {
        const _t = J[B];
        let St = tt[B];
        if (St === void 0 && (B === "instanceMatrix" && E.instanceMatrix && (St = E.instanceMatrix), B === "instanceColor" && E.instanceColor && (St = E.instanceColor)), _t === void 0 || _t.attribute !== St || St && _t.data !== St.data) return !0;
        Q++;
      }
    return s.attributesNum !== Q || s.index !== Y;
  }
  function g(E, D, k, Y) {
    const J = {}, tt = D.attributes;
    let Q = 0;
    const st = k.getAttributes();
    for (const B in st)
      if (st[B].location >= 0) {
        let _t = tt[B];
        _t === void 0 && (B === "instanceMatrix" && E.instanceMatrix && (_t = E.instanceMatrix), B === "instanceColor" && E.instanceColor && (_t = E.instanceColor));
        const St = {};
        St.attribute = _t, _t && _t.data && (St.data = _t.data), J[B] = St, Q++;
      }
    s.attributes = J, s.attributesNum = Q, s.index = Y;
  }
  function x() {
    const E = s.newAttributes;
    for (let D = 0, k = E.length; D < k; D++)
      E[D] = 0;
  }
  function m(E) {
    d(E, 0);
  }
  function d(E, D) {
    const k = s.newAttributes, Y = s.enabledAttributes, J = s.attributeDivisors;
    k[E] = 1, Y[E] === 0 && (i.enableVertexAttribArray(E), Y[E] = 1), J[E] !== D && (i.vertexAttribDivisor(E, D), J[E] = D);
  }
  function S() {
    const E = s.newAttributes, D = s.enabledAttributes;
    for (let k = 0, Y = D.length; k < Y; k++)
      D[k] !== E[k] && (i.disableVertexAttribArray(k), D[k] = 0);
  }
  function y(E, D, k, Y, J, tt, Q) {
    Q === !0 ? i.vertexAttribIPointer(E, D, k, J, tt) : i.vertexAttribPointer(E, D, k, Y, J, tt);
  }
  function v(E, D, k, Y) {
    x();
    const J = Y.attributes, tt = k.getAttributes(), Q = D.defaultAttributeValues;
    for (const st in tt) {
      const B = tt[st];
      if (B.location >= 0) {
        let ft = J[st];
        if (ft === void 0 && (st === "instanceMatrix" && E.instanceMatrix && (ft = E.instanceMatrix), st === "instanceColor" && E.instanceColor && (ft = E.instanceColor)), ft !== void 0) {
          const _t = ft.normalized, St = ft.itemSize, Bt = t.get(ft);
          if (Bt === void 0) continue;
          const qt = Bt.buffer, Kt = Bt.type, Wt = Bt.bytesPerElement, G = Kt === i.INT || Kt === i.UNSIGNED_INT || ft.gpuType === Ro;
          if (ft.isInterleavedBufferAttribute) {
            const et = ft.data, yt = et.stride, wt = ft.offset;
            if (et.isInstancedInterleavedBuffer) {
              for (let Rt = 0; Rt < B.locationSize; Rt++)
                d(B.location + Rt, et.meshPerAttribute);
              E.isInstancedMesh !== !0 && Y._maxInstanceCount === void 0 && (Y._maxInstanceCount = et.meshPerAttribute * et.count);
            } else
              for (let Rt = 0; Rt < B.locationSize; Rt++)
                m(B.location + Rt);
            i.bindBuffer(i.ARRAY_BUFFER, qt);
            for (let Rt = 0; Rt < B.locationSize; Rt++)
              y(
                B.location + Rt,
                St / B.locationSize,
                Kt,
                _t,
                yt * Wt,
                (wt + St / B.locationSize * Rt) * Wt,
                G
              );
          } else {
            if (ft.isInstancedBufferAttribute) {
              for (let et = 0; et < B.locationSize; et++)
                d(B.location + et, ft.meshPerAttribute);
              E.isInstancedMesh !== !0 && Y._maxInstanceCount === void 0 && (Y._maxInstanceCount = ft.meshPerAttribute * ft.count);
            } else
              for (let et = 0; et < B.locationSize; et++)
                m(B.location + et);
            i.bindBuffer(i.ARRAY_BUFFER, qt);
            for (let et = 0; et < B.locationSize; et++)
              y(
                B.location + et,
                St / B.locationSize,
                Kt,
                _t,
                St * Wt,
                St / B.locationSize * et * Wt,
                G
              );
          }
        } else if (Q !== void 0) {
          const _t = Q[st];
          if (_t !== void 0)
            switch (_t.length) {
              case 2:
                i.vertexAttrib2fv(B.location, _t);
                break;
              case 3:
                i.vertexAttrib3fv(B.location, _t);
                break;
              case 4:
                i.vertexAttrib4fv(B.location, _t);
                break;
              default:
                i.vertexAttrib1fv(B.location, _t);
            }
        }
      }
    }
    S();
  }
  function A() {
    P();
    for (const E in n) {
      const D = n[E];
      for (const k in D) {
        const Y = D[k];
        for (const J in Y)
          h(Y[J].object), delete Y[J];
        delete D[k];
      }
      delete n[E];
    }
  }
  function w(E) {
    if (n[E.id] === void 0) return;
    const D = n[E.id];
    for (const k in D) {
      const Y = D[k];
      for (const J in Y)
        h(Y[J].object), delete Y[J];
      delete D[k];
    }
    delete n[E.id];
  }
  function R(E) {
    for (const D in n) {
      const k = n[D];
      if (k[E.id] === void 0) continue;
      const Y = k[E.id];
      for (const J in Y)
        h(Y[J].object), delete Y[J];
      delete k[E.id];
    }
  }
  function P() {
    b(), o = !0, s !== r && (s = r, l(s.object));
  }
  function b() {
    r.geometry = null, r.program = null, r.wireframe = !1;
  }
  return {
    setup: a,
    reset: P,
    resetDefaultState: b,
    dispose: A,
    releaseStatesOfGeometry: w,
    releaseStatesOfProgram: R,
    initAttributes: x,
    enableAttribute: m,
    disableUnusedAttributes: S
  };
}
function fp(i, t, e) {
  let n;
  function r(l) {
    n = l;
  }
  function s(l, h) {
    i.drawArrays(n, l, h), e.update(h, n, 1);
  }
  function o(l, h, u) {
    u !== 0 && (i.drawArraysInstanced(n, l, h, u), e.update(h, n, u));
  }
  function a(l, h, u) {
    if (u === 0) return;
    t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n, l, 0, h, 0, u);
    let p = 0;
    for (let g = 0; g < u; g++)
      p += h[g];
    e.update(p, n, 1);
  }
  function c(l, h, u, f) {
    if (u === 0) return;
    const p = t.get("WEBGL_multi_draw");
    if (p === null)
      for (let g = 0; g < l.length; g++)
        o(l[g], h[g], f[g]);
    else {
      p.multiDrawArraysInstancedWEBGL(n, l, 0, h, 0, f, 0, u);
      let g = 0;
      for (let x = 0; x < u; x++)
        g += h[x] * f[x];
      e.update(g, n, 1);
    }
  }
  this.setMode = r, this.render = s, this.renderInstances = o, this.renderMultiDraw = a, this.renderMultiDrawInstances = c;
}
function dp(i, t, e, n) {
  let r;
  function s() {
    if (r !== void 0) return r;
    if (t.has("EXT_texture_filter_anisotropic") === !0) {
      const R = t.get("EXT_texture_filter_anisotropic");
      r = i.getParameter(R.MAX_TEXTURE_MAX_ANISOTROPY_EXT);
    } else
      r = 0;
    return r;
  }
  function o(R) {
    return !(R !== Ke && n.convert(R) !== i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT));
  }
  function a(R) {
    const P = R === Ki && (t.has("EXT_color_buffer_half_float") || t.has("EXT_color_buffer_float"));
    return !(R !== en && n.convert(R) !== i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE) && // Edge and Chrome Mac < 52 (#9513)
    R !== Qe && !P);
  }
  function c(R) {
    if (R === "highp") {
      if (i.getShaderPrecisionFormat(i.VERTEX_SHADER, i.HIGH_FLOAT).precision > 0 && i.getShaderPrecisionFormat(i.FRAGMENT_SHADER, i.HIGH_FLOAT).precision > 0)
        return "highp";
      R = "mediump";
    }
    return R === "mediump" && i.getShaderPrecisionFormat(i.VERTEX_SHADER, i.MEDIUM_FLOAT).precision > 0 && i.getShaderPrecisionFormat(i.FRAGMENT_SHADER, i.MEDIUM_FLOAT).precision > 0 ? "mediump" : "lowp";
  }
  let l = e.precision !== void 0 ? e.precision : "highp";
  const h = c(l);
  h !== l && (console.warn("THREE.WebGLRenderer:", l, "not supported, using", h, "instead."), l = h);
  const u = e.logarithmicDepthBuffer === !0, f = e.reversedDepthBuffer === !0 && t.has("EXT_clip_control"), p = i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS), g = i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS), x = i.getParameter(i.MAX_TEXTURE_SIZE), m = i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE), d = i.getParameter(i.MAX_VERTEX_ATTRIBS), S = i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS), y = i.getParameter(i.MAX_VARYING_VECTORS), v = i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS), A = g > 0, w = i.getParameter(i.MAX_SAMPLES);
  return {
    isWebGL2: !0,
    // keeping this for backwards compatibility
    getMaxAnisotropy: s,
    getMaxPrecision: c,
    textureFormatReadable: o,
    textureTypeReadable: a,
    precision: l,
    logarithmicDepthBuffer: u,
    reversedDepthBuffer: f,
    maxTextures: p,
    maxVertexTextures: g,
    maxTextureSize: x,
    maxCubemapSize: m,
    maxAttributes: d,
    maxVertexUniforms: S,
    maxVaryings: y,
    maxFragmentUniforms: v,
    vertexTextures: A,
    maxSamples: w
  };
}
function pp(i) {
  const t = this;
  let e = null, n = 0, r = !1, s = !1;
  const o = new Sn(), a = new Ht(), c = { value: null, needsUpdate: !1 };
  this.uniform = c, this.numPlanes = 0, this.numIntersection = 0, this.init = function(u, f) {
    const p = u.length !== 0 || f || // enable state of previous frame - the clipping code has to
    // run another frame in order to reset the state:
    n !== 0 || r;
    return r = f, n = u.length, p;
  }, this.beginShadows = function() {
    s = !0, h(null);
  }, this.endShadows = function() {
    s = !1;
  }, this.setGlobalState = function(u, f) {
    e = h(u, f, 0);
  }, this.setState = function(u, f, p) {
    const g = u.clippingPlanes, x = u.clipIntersection, m = u.clipShadows, d = i.get(u);
    if (!r || g === null || g.length === 0 || s && !m)
      s ? h(null) : l();
    else {
      const S = s ? 0 : n, y = S * 4;
      let v = d.clippingState || null;
      c.value = v, v = h(g, f, y, p);
      for (let A = 0; A !== y; ++A)
        v[A] = e[A];
      d.clippingState = v, this.numIntersection = x ? this.numPlanes : 0, this.numPlanes += S;
    }
  };
  function l() {
    c.value !== e && (c.value = e, c.needsUpdate = n > 0), t.numPlanes = n, t.numIntersection = 0;
  }
  function h(u, f, p, g) {
    const x = u !== null ? u.length : 0;
    let m = null;
    if (x !== 0) {
      if (m = c.value, g !== !0 || m === null) {
        const d = p + x * 4, S = f.matrixWorldInverse;
        a.getNormalMatrix(S), (m === null || m.length < d) && (m = new Float32Array(d));
        for (let y = 0, v = p; y !== x; ++y, v += 4)
          o.copy(u[y]).applyMatrix4(S, a), o.normal.toArray(m, v), m[v + 3] = o.constant;
      }
      c.value = m, c.needsUpdate = !0;
    }
    return t.numPlanes = x, t.numIntersection = 0, m;
  }
}
function mp(i) {
  let t = /* @__PURE__ */ new WeakMap();
  function e(o, a) {
    return a === ks ? o.mapping = vi : a === Hs && (o.mapping = xi), o;
  }
  function n(o) {
    if (o && o.isTexture) {
      const a = o.mapping;
      if (a === ks || a === Hs)
        if (t.has(o)) {
          const c = t.get(o).texture;
          return e(c, o.mapping);
        } else {
          const c = o.image;
          if (c && c.height > 0) {
            const l = new wh(c.height);
            return l.fromEquirectangularTexture(i, o), t.set(o, l), o.addEventListener("dispose", r), e(l.texture, o.mapping);
          } else
            return null;
        }
    }
    return o;
  }
  function r(o) {
    const a = o.target;
    a.removeEventListener("dispose", r);
    const c = t.get(a);
    c !== void 0 && (t.delete(a), c.dispose());
  }
  function s() {
    t = /* @__PURE__ */ new WeakMap();
  }
  return {
    get: n,
    dispose: s
  };
}
const fi = 4, Va = [0.125, 0.215, 0.35, 0.446, 0.526, 0.582], Bn = 20, ys = /* @__PURE__ */ new Zo(), Ga = /* @__PURE__ */ new Xt();
let Ss = null, Es = 0, bs = 0, Ts = !1;
const Fn = (1 + Math.sqrt(5)) / 2, li = 1 / Fn, Wa = [
  /* @__PURE__ */ new U(-Fn, li, 0),
  /* @__PURE__ */ new U(Fn, li, 0),
  /* @__PURE__ */ new U(-li, 0, Fn),
  /* @__PURE__ */ new U(li, 0, Fn),
  /* @__PURE__ */ new U(0, Fn, -li),
  /* @__PURE__ */ new U(0, Fn, li),
  /* @__PURE__ */ new U(-1, 1, -1),
  /* @__PURE__ */ new U(1, 1, -1),
  /* @__PURE__ */ new U(-1, 1, 1),
  /* @__PURE__ */ new U(1, 1, 1)
], gp = /* @__PURE__ */ new U();
class Xa {
  /**
   * Constructs a new PMREM generator.
   *
   * @param {WebGLRenderer} renderer - The renderer.
   */
  constructor(t) {
    this._renderer = t, this._pingPongRenderTarget = null, this._lodMax = 0, this._cubeSize = 0, this._lodPlanes = [], this._sizeLods = [], this._sigmas = [], this._blurMaterial = null, this._cubemapMaterial = null, this._equirectMaterial = null, this._compileMaterial(this._blurMaterial);
  }
  /**
   * Generates a PMREM from a supplied Scene, which can be faster than using an
   * image if networking bandwidth is low. Optional sigma specifies a blur radius
   * in radians to be applied to the scene before PMREM generation. Optional near
   * and far planes ensure the scene is rendered in its entirety.
   *
   * @param {Scene} scene - The scene to be captured.
   * @param {number} [sigma=0] - The blur radius in radians.
   * @param {number} [near=0.1] - The near plane distance.
   * @param {number} [far=100] - The far plane distance.
   * @param {Object} [options={}] - The configuration options.
   * @param {number} [options.size=256] - The texture size of the PMREM.
   * @param {Vector3} [options.renderTarget=origin] - The position of the internal cube camera that renders the scene.
   * @return {WebGLRenderTarget} The resulting PMREM.
   */
  fromScene(t, e = 0, n = 0.1, r = 100, s = {}) {
    const {
      size: o = 256,
      position: a = gp
    } = s;
    Ss = this._renderer.getRenderTarget(), Es = this._renderer.getActiveCubeFace(), bs = this._renderer.getActiveMipmapLevel(), Ts = this._renderer.xr.enabled, this._renderer.xr.enabled = !1, this._setSize(o);
    const c = this._allocateTargets();
    return c.depthBuffer = !0, this._sceneToCubeUV(t, n, r, c, a), e > 0 && this._blur(c, 0, 0, e), this._applyPMREM(c), this._cleanup(c), c;
  }
  /**
   * Generates a PMREM from an equirectangular texture, which can be either LDR
   * or HDR. The ideal input image size is 1k (1024 x 512),
   * as this matches best with the 256 x 256 cubemap output.
   *
   * @param {Texture} equirectangular - The equirectangular texture to be converted.
   * @param {?WebGLRenderTarget} [renderTarget=null] - The render target to use.
   * @return {WebGLRenderTarget} The resulting PMREM.
   */
  fromEquirectangular(t, e = null) {
    return this._fromTexture(t, e);
  }
  /**
   * Generates a PMREM from an cubemap texture, which can be either LDR
   * or HDR. The ideal input cube size is 256 x 256,
   * as this matches best with the 256 x 256 cubemap output.
   *
   * @param {Texture} cubemap - The cubemap texture to be converted.
   * @param {?WebGLRenderTarget} [renderTarget=null] - The render target to use.
   * @return {WebGLRenderTarget} The resulting PMREM.
   */
  fromCubemap(t, e = null) {
    return this._fromTexture(t, e);
  }
  /**
   * Pre-compiles the cubemap shader. You can get faster start-up by invoking this method during
   * your texture's network fetch for increased concurrency.
   */
  compileCubemapShader() {
    this._cubemapMaterial === null && (this._cubemapMaterial = Ka(), this._compileMaterial(this._cubemapMaterial));
  }
  /**
   * Pre-compiles the equirectangular shader. You can get faster start-up by invoking this method during
   * your texture's network fetch for increased concurrency.
   */
  compileEquirectangularShader() {
    this._equirectMaterial === null && (this._equirectMaterial = Ya(), this._compileMaterial(this._equirectMaterial));
  }
  /**
   * Disposes of the PMREMGenerator's internal memory. Note that PMREMGenerator is a static class,
   * so you should not need more than one PMREMGenerator object. If you do, calling dispose() on
   * one of them will cause any others to also become unusable.
   */
  dispose() {
    this._dispose(), this._cubemapMaterial !== null && this._cubemapMaterial.dispose(), this._equirectMaterial !== null && this._equirectMaterial.dispose();
  }
  // private interface
  _setSize(t) {
    this._lodMax = Math.floor(Math.log2(t)), this._cubeSize = Math.pow(2, this._lodMax);
  }
  _dispose() {
    this._blurMaterial !== null && this._blurMaterial.dispose(), this._pingPongRenderTarget !== null && this._pingPongRenderTarget.dispose();
    for (let t = 0; t < this._lodPlanes.length; t++)
      this._lodPlanes[t].dispose();
  }
  _cleanup(t) {
    this._renderer.setRenderTarget(Ss, Es, bs), this._renderer.xr.enabled = Ts, t.scissorTest = !1, Er(t, 0, 0, t.width, t.height);
  }
  _fromTexture(t, e) {
    t.mapping === vi || t.mapping === xi ? this._setSize(t.image.length === 0 ? 16 : t.image[0].width || t.image[0].image.width) : this._setSize(t.image.width / 4), Ss = this._renderer.getRenderTarget(), Es = this._renderer.getActiveCubeFace(), bs = this._renderer.getActiveMipmapLevel(), Ts = this._renderer.xr.enabled, this._renderer.xr.enabled = !1;
    const n = e || this._allocateTargets();
    return this._textureToCubeUV(t, n), this._applyPMREM(n), this._cleanup(n), n;
  }
  _allocateTargets() {
    const t = 3 * Math.max(this._cubeSize, 112), e = 4 * this._cubeSize, n = {
      magFilter: He,
      minFilter: He,
      generateMipmaps: !1,
      type: Ki,
      format: Ke,
      colorSpace: Mi,
      depthBuffer: !1
    }, r = qa(t, e, n);
    if (this._pingPongRenderTarget === null || this._pingPongRenderTarget.width !== t || this._pingPongRenderTarget.height !== e) {
      this._pingPongRenderTarget !== null && this._dispose(), this._pingPongRenderTarget = qa(t, e, n);
      const { _lodMax: s } = this;
      ({ sizeLods: this._sizeLods, lodPlanes: this._lodPlanes, sigmas: this._sigmas } = _p(s)), this._blurMaterial = vp(s, t, e);
    }
    return r;
  }
  _compileMaterial(t) {
    const e = new xe(this._lodPlanes[0], t);
    this._renderer.compile(e, ys);
  }
  _sceneToCubeUV(t, e, n, r, s) {
    const c = new Ne(90, 1, e, n), l = [1, -1, 1, 1, 1, 1], h = [1, 1, 1, -1, -1, -1], u = this._renderer, f = u.autoClear, p = u.toneMapping;
    u.getClearColor(Ga), u.toneMapping = wn, u.autoClear = !1, u.state.buffers.depth.getReversed() && (u.setRenderTarget(r), u.clearDepth(), u.setRenderTarget(null));
    const x = new Bo({
      name: "PMREM.Background",
      side: Ae,
      depthWrite: !1,
      depthTest: !1
    }), m = new xe(new Ei(), x);
    let d = !1;
    const S = t.background;
    S ? S.isColor && (x.color.copy(S), t.background = null, d = !0) : (x.color.copy(Ga), d = !0);
    for (let y = 0; y < 6; y++) {
      const v = y % 3;
      v === 0 ? (c.up.set(0, l[y], 0), c.position.set(s.x, s.y, s.z), c.lookAt(s.x + h[y], s.y, s.z)) : v === 1 ? (c.up.set(0, 0, l[y]), c.position.set(s.x, s.y, s.z), c.lookAt(s.x, s.y + h[y], s.z)) : (c.up.set(0, l[y], 0), c.position.set(s.x, s.y, s.z), c.lookAt(s.x, s.y, s.z + h[y]));
      const A = this._cubeSize;
      Er(r, v * A, y > 2 ? A : 0, A, A), u.setRenderTarget(r), d && u.render(m, c), u.render(t, c);
    }
    m.geometry.dispose(), m.material.dispose(), u.toneMapping = p, u.autoClear = f, t.background = S;
  }
  _textureToCubeUV(t, e) {
    const n = this._renderer, r = t.mapping === vi || t.mapping === xi;
    r ? (this._cubemapMaterial === null && (this._cubemapMaterial = Ka()), this._cubemapMaterial.uniforms.flipEnvMap.value = t.isRenderTargetTexture === !1 ? -1 : 1) : this._equirectMaterial === null && (this._equirectMaterial = Ya());
    const s = r ? this._cubemapMaterial : this._equirectMaterial, o = new xe(this._lodPlanes[0], s), a = s.uniforms;
    a.envMap.value = t;
    const c = this._cubeSize;
    Er(e, 0, 0, 3 * c, 2 * c), n.setRenderTarget(e), n.render(o, ys);
  }
  _applyPMREM(t) {
    const e = this._renderer, n = e.autoClear;
    e.autoClear = !1;
    const r = this._lodPlanes.length;
    for (let s = 1; s < r; s++) {
      const o = Math.sqrt(this._sigmas[s] * this._sigmas[s] - this._sigmas[s - 1] * this._sigmas[s - 1]), a = Wa[(r - s - 1) % Wa.length];
      this._blur(t, s - 1, s, o, a);
    }
    e.autoClear = n;
  }
  /**
   * This is a two-pass Gaussian blur for a cubemap. Normally this is done
   * vertically and horizontally, but this breaks down on a cube. Here we apply
   * the blur latitudinally (around the poles), and then longitudinally (towards
   * the poles) to approximate the orthogonally-separable blur. It is least
   * accurate at the poles, but still does a decent job.
   *
   * @private
   * @param {WebGLRenderTarget} cubeUVRenderTarget
   * @param {number} lodIn
   * @param {number} lodOut
   * @param {number} sigma
   * @param {Vector3} [poleAxis]
   */
  _blur(t, e, n, r, s) {
    const o = this._pingPongRenderTarget;
    this._halfBlur(
      t,
      o,
      e,
      n,
      r,
      "latitudinal",
      s
    ), this._halfBlur(
      o,
      t,
      n,
      n,
      r,
      "longitudinal",
      s
    );
  }
  _halfBlur(t, e, n, r, s, o, a) {
    const c = this._renderer, l = this._blurMaterial;
    o !== "latitudinal" && o !== "longitudinal" && console.error(
      "blur direction must be either latitudinal or longitudinal!"
    );
    const h = 3, u = new xe(this._lodPlanes[r], l), f = l.uniforms, p = this._sizeLods[n] - 1, g = isFinite(s) ? Math.PI / (2 * p) : 2 * Math.PI / (2 * Bn - 1), x = s / g, m = isFinite(s) ? 1 + Math.floor(h * x) : Bn;
    m > Bn && console.warn(`sigmaRadians, ${s}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${Bn}`);
    const d = [];
    let S = 0;
    for (let R = 0; R < Bn; ++R) {
      const P = R / x, b = Math.exp(-P * P / 2);
      d.push(b), R === 0 ? S += b : R < m && (S += 2 * b);
    }
    for (let R = 0; R < d.length; R++)
      d[R] = d[R] / S;
    f.envMap.value = t.texture, f.samples.value = m, f.weights.value = d, f.latitudinal.value = o === "latitudinal", a && (f.poleAxis.value = a);
    const { _lodMax: y } = this;
    f.dTheta.value = g, f.mipInt.value = y - n;
    const v = this._sizeLods[r], A = 3 * v * (r > y - fi ? r - y + fi : 0), w = 4 * (this._cubeSize - v);
    Er(e, A, w, 3 * v, 2 * v), c.setRenderTarget(e), c.render(u, ys);
  }
}
function _p(i) {
  const t = [], e = [], n = [];
  let r = i;
  const s = i - fi + 1 + Va.length;
  for (let o = 0; o < s; o++) {
    const a = Math.pow(2, r);
    e.push(a);
    let c = 1 / a;
    o > i - fi ? c = Va[o - i + fi - 1] : o === 0 && (c = 0), n.push(c);
    const l = 1 / (a - 2), h = -l, u = 1 + l, f = [h, h, u, h, u, u, h, h, u, u, h, u], p = 6, g = 6, x = 3, m = 2, d = 1, S = new Float32Array(x * g * p), y = new Float32Array(m * g * p), v = new Float32Array(d * g * p);
    for (let w = 0; w < p; w++) {
      const R = w % 3 * 2 / 3 - 1, P = w > 2 ? 0 : -1, b = [
        R,
        P,
        0,
        R + 2 / 3,
        P,
        0,
        R + 2 / 3,
        P + 1,
        0,
        R,
        P,
        0,
        R + 2 / 3,
        P + 1,
        0,
        R,
        P + 1,
        0
      ];
      S.set(b, x * g * w), y.set(f, m * g * w);
      const E = [w, w, w, w, w, w];
      v.set(E, d * g * w);
    }
    const A = new Re();
    A.setAttribute("position", new Ve(S, x)), A.setAttribute("uv", new Ve(y, m)), A.setAttribute("faceIndex", new Ve(v, d)), t.push(A), r > fi && r--;
  }
  return { lodPlanes: t, sizeLods: e, sigmas: n };
}
function qa(i, t, e) {
  const n = new mn(i, t, e);
  return n.texture.mapping = Br, n.texture.name = "PMREM.cubeUv", n.scissorTest = !0, n;
}
function Er(i, t, e, n, r) {
  i.viewport.set(t, e, n, r), i.scissor.set(t, e, n, r);
}
function vp(i, t, e) {
  const n = new Float32Array(Bn), r = new U(0, 1, 0);
  return new Ge({
    name: "SphericalGaussianBlur",
    defines: {
      n: Bn,
      CUBEUV_TEXEL_WIDTH: 1 / t,
      CUBEUV_TEXEL_HEIGHT: 1 / e,
      CUBEUV_MAX_MIP: `${i}.0`
    },
    uniforms: {
      envMap: { value: null },
      samples: { value: 1 },
      weights: { value: n },
      latitudinal: { value: !1 },
      dTheta: { value: 0 },
      mipInt: { value: 0 },
      poleAxis: { value: r }
    },
    vertexShader: jo(),
    fragmentShader: (
      /* glsl */
      `

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`
    ),
    blending: Tn,
    depthTest: !1,
    depthWrite: !1
  });
}
function Ya() {
  return new Ge({
    name: "EquirectangularToCubeUV",
    uniforms: {
      envMap: { value: null }
    },
    vertexShader: jo(),
    fragmentShader: (
      /* glsl */
      `

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`
    ),
    blending: Tn,
    depthTest: !1,
    depthWrite: !1
  });
}
function Ka() {
  return new Ge({
    name: "CubemapToCubeUV",
    uniforms: {
      envMap: { value: null },
      flipEnvMap: { value: -1 }
    },
    vertexShader: jo(),
    fragmentShader: (
      /* glsl */
      `

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`
    ),
    blending: Tn,
    depthTest: !1,
    depthWrite: !1
  });
}
function jo() {
  return (
    /* glsl */
    `

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`
  );
}
function xp(i) {
  let t = /* @__PURE__ */ new WeakMap(), e = null;
  function n(a) {
    if (a && a.isTexture) {
      const c = a.mapping, l = c === ks || c === Hs, h = c === vi || c === xi;
      if (l || h) {
        let u = t.get(a);
        const f = u !== void 0 ? u.texture.pmremVersion : 0;
        if (a.isRenderTargetTexture && a.pmremVersion !== f)
          return e === null && (e = new Xa(i)), u = l ? e.fromEquirectangular(a, u) : e.fromCubemap(a, u), u.texture.pmremVersion = a.pmremVersion, t.set(a, u), u.texture;
        if (u !== void 0)
          return u.texture;
        {
          const p = a.image;
          return l && p && p.height > 0 || h && p && r(p) ? (e === null && (e = new Xa(i)), u = l ? e.fromEquirectangular(a) : e.fromCubemap(a), u.texture.pmremVersion = a.pmremVersion, t.set(a, u), a.addEventListener("dispose", s), u.texture) : null;
        }
      }
    }
    return a;
  }
  function r(a) {
    let c = 0;
    const l = 6;
    for (let h = 0; h < l; h++)
      a[h] !== void 0 && c++;
    return c === l;
  }
  function s(a) {
    const c = a.target;
    c.removeEventListener("dispose", s);
    const l = t.get(c);
    l !== void 0 && (t.delete(c), l.dispose());
  }
  function o() {
    t = /* @__PURE__ */ new WeakMap(), e !== null && (e.dispose(), e = null);
  }
  return {
    get: n,
    dispose: o
  };
}
function Mp(i) {
  const t = {};
  function e(n) {
    if (t[n] !== void 0)
      return t[n];
    let r;
    switch (n) {
      case "WEBGL_depth_texture":
        r = i.getExtension("WEBGL_depth_texture") || i.getExtension("MOZ_WEBGL_depth_texture") || i.getExtension("WEBKIT_WEBGL_depth_texture");
        break;
      case "EXT_texture_filter_anisotropic":
        r = i.getExtension("EXT_texture_filter_anisotropic") || i.getExtension("MOZ_EXT_texture_filter_anisotropic") || i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");
        break;
      case "WEBGL_compressed_texture_s3tc":
        r = i.getExtension("WEBGL_compressed_texture_s3tc") || i.getExtension("MOZ_WEBGL_compressed_texture_s3tc") || i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");
        break;
      case "WEBGL_compressed_texture_pvrtc":
        r = i.getExtension("WEBGL_compressed_texture_pvrtc") || i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");
        break;
      default:
        r = i.getExtension(n);
    }
    return t[n] = r, r;
  }
  return {
    has: function(n) {
      return e(n) !== null;
    },
    init: function() {
      e("EXT_color_buffer_float"), e("WEBGL_clip_cull_distance"), e("OES_texture_float_linear"), e("EXT_color_buffer_half_float"), e("WEBGL_multisampled_render_to_texture"), e("WEBGL_render_shared_exponent");
    },
    get: function(n) {
      const r = e(n);
      return r === null && Wi("THREE.WebGLRenderer: " + n + " extension not supported."), r;
    }
  };
}
function yp(i, t, e, n) {
  const r = {}, s = /* @__PURE__ */ new WeakMap();
  function o(u) {
    const f = u.target;
    f.index !== null && t.remove(f.index);
    for (const g in f.attributes)
      t.remove(f.attributes[g]);
    f.removeEventListener("dispose", o), delete r[f.id];
    const p = s.get(f);
    p && (t.remove(p), s.delete(f)), n.releaseStatesOfGeometry(f), f.isInstancedBufferGeometry === !0 && delete f._maxInstanceCount, e.memory.geometries--;
  }
  function a(u, f) {
    return r[f.id] === !0 || (f.addEventListener("dispose", o), r[f.id] = !0, e.memory.geometries++), f;
  }
  function c(u) {
    const f = u.attributes;
    for (const p in f)
      t.update(f[p], i.ARRAY_BUFFER);
  }
  function l(u) {
    const f = [], p = u.index, g = u.attributes.position;
    let x = 0;
    if (p !== null) {
      const S = p.array;
      x = p.version;
      for (let y = 0, v = S.length; y < v; y += 3) {
        const A = S[y + 0], w = S[y + 1], R = S[y + 2];
        f.push(A, w, w, R, R, A);
      }
    } else if (g !== void 0) {
      const S = g.array;
      x = g.version;
      for (let y = 0, v = S.length / 3 - 1; y < v; y += 3) {
        const A = y + 0, w = y + 1, R = y + 2;
        f.push(A, w, w, R, R, A);
      }
    } else
      return;
    const m = new (Lc(f) ? Nc : Uc)(f, 1);
    m.version = x;
    const d = s.get(u);
    d && t.remove(d), s.set(u, m);
  }
  function h(u) {
    const f = s.get(u);
    if (f) {
      const p = u.index;
      p !== null && f.version < p.version && l(u);
    } else
      l(u);
    return s.get(u);
  }
  return {
    get: a,
    update: c,
    getWireframeAttribute: h
  };
}
function Sp(i, t, e) {
  let n;
  function r(f) {
    n = f;
  }
  let s, o;
  function a(f) {
    s = f.type, o = f.bytesPerElement;
  }
  function c(f, p) {
    i.drawElements(n, p, s, f * o), e.update(p, n, 1);
  }
  function l(f, p, g) {
    g !== 0 && (i.drawElementsInstanced(n, p, s, f * o, g), e.update(p, n, g));
  }
  function h(f, p, g) {
    if (g === 0) return;
    t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n, p, 0, s, f, 0, g);
    let m = 0;
    for (let d = 0; d < g; d++)
      m += p[d];
    e.update(m, n, 1);
  }
  function u(f, p, g, x) {
    if (g === 0) return;
    const m = t.get("WEBGL_multi_draw");
    if (m === null)
      for (let d = 0; d < f.length; d++)
        l(f[d] / o, p[d], x[d]);
    else {
      m.multiDrawElementsInstancedWEBGL(n, p, 0, s, f, 0, x, 0, g);
      let d = 0;
      for (let S = 0; S < g; S++)
        d += p[S] * x[S];
      e.update(d, n, 1);
    }
  }
  this.setMode = r, this.setIndex = a, this.render = c, this.renderInstances = l, this.renderMultiDraw = h, this.renderMultiDrawInstances = u;
}
function Ep(i) {
  const t = {
    geometries: 0,
    textures: 0
  }, e = {
    frame: 0,
    calls: 0,
    triangles: 0,
    points: 0,
    lines: 0
  };
  function n(s, o, a) {
    switch (e.calls++, o) {
      case i.TRIANGLES:
        e.triangles += a * (s / 3);
        break;
      case i.LINES:
        e.lines += a * (s / 2);
        break;
      case i.LINE_STRIP:
        e.lines += a * (s - 1);
        break;
      case i.LINE_LOOP:
        e.lines += a * s;
        break;
      case i.POINTS:
        e.points += a * s;
        break;
      default:
        console.error("THREE.WebGLInfo: Unknown draw mode:", o);
        break;
    }
  }
  function r() {
    e.calls = 0, e.triangles = 0, e.points = 0, e.lines = 0;
  }
  return {
    memory: t,
    render: e,
    programs: null,
    autoReset: !0,
    reset: r,
    update: n
  };
}
function bp(i, t, e) {
  const n = /* @__PURE__ */ new WeakMap(), r = new ae();
  function s(o, a, c) {
    const l = o.morphTargetInfluences, h = a.morphAttributes.position || a.morphAttributes.normal || a.morphAttributes.color, u = h !== void 0 ? h.length : 0;
    let f = n.get(a);
    if (f === void 0 || f.count !== u) {
      let b = function() {
        R.dispose(), n.delete(a), a.removeEventListener("dispose", b);
      };
      f !== void 0 && f.texture.dispose();
      const p = a.morphAttributes.position !== void 0, g = a.morphAttributes.normal !== void 0, x = a.morphAttributes.color !== void 0, m = a.morphAttributes.position || [], d = a.morphAttributes.normal || [], S = a.morphAttributes.color || [];
      let y = 0;
      p === !0 && (y = 1), g === !0 && (y = 2), x === !0 && (y = 3);
      let v = a.attributes.position.count * y, A = 1;
      v > t.maxTextureSize && (A = Math.ceil(v / t.maxTextureSize), v = t.maxTextureSize);
      const w = new Float32Array(v * A * 4 * u), R = new No(w, v, A, u);
      R.type = Qe, R.needsUpdate = !0;
      const P = y * 4;
      for (let E = 0; E < u; E++) {
        const D = m[E], k = d[E], Y = S[E], J = v * A * 4 * E;
        for (let tt = 0; tt < D.count; tt++) {
          const Q = tt * P;
          p === !0 && (r.fromBufferAttribute(D, tt), w[J + Q + 0] = r.x, w[J + Q + 1] = r.y, w[J + Q + 2] = r.z, w[J + Q + 3] = 0), g === !0 && (r.fromBufferAttribute(k, tt), w[J + Q + 4] = r.x, w[J + Q + 5] = r.y, w[J + Q + 6] = r.z, w[J + Q + 7] = 0), x === !0 && (r.fromBufferAttribute(Y, tt), w[J + Q + 8] = r.x, w[J + Q + 9] = r.y, w[J + Q + 10] = r.z, w[J + Q + 11] = Y.itemSize === 4 ? r.w : 1);
        }
      }
      f = {
        count: u,
        texture: R,
        size: new ht(v, A)
      }, n.set(a, f), a.addEventListener("dispose", b);
    }
    if (o.isInstancedMesh === !0 && o.morphTexture !== null)
      c.getUniforms().setValue(i, "morphTexture", o.morphTexture, e);
    else {
      let p = 0;
      for (let x = 0; x < l.length; x++)
        p += l[x];
      const g = a.morphTargetsRelative ? 1 : 1 - p;
      c.getUniforms().setValue(i, "morphTargetBaseInfluence", g), c.getUniforms().setValue(i, "morphTargetInfluences", l);
    }
    c.getUniforms().setValue(i, "morphTargetsTexture", f.texture, e), c.getUniforms().setValue(i, "morphTargetsTextureSize", f.size);
  }
  return {
    update: s
  };
}
function Tp(i, t, e, n) {
  let r = /* @__PURE__ */ new WeakMap();
  function s(c) {
    const l = n.render.frame, h = c.geometry, u = t.get(c, h);
    if (r.get(u) !== l && (t.update(u), r.set(u, l)), c.isInstancedMesh && (c.hasEventListener("dispose", a) === !1 && c.addEventListener("dispose", a), r.get(c) !== l && (e.update(c.instanceMatrix, i.ARRAY_BUFFER), c.instanceColor !== null && e.update(c.instanceColor, i.ARRAY_BUFFER), r.set(c, l))), c.isSkinnedMesh) {
      const f = c.skeleton;
      r.get(f) !== l && (f.update(), r.set(f, l));
    }
    return u;
  }
  function o() {
    r = /* @__PURE__ */ new WeakMap();
  }
  function a(c) {
    const l = c.target;
    l.removeEventListener("dispose", a), e.remove(l.instanceMatrix), l.instanceColor !== null && e.remove(l.instanceColor);
  }
  return {
    update: s,
    dispose: o
  };
}
const $c = /* @__PURE__ */ new Me(), Za = /* @__PURE__ */ new ko(1, 1), Qc = /* @__PURE__ */ new No(), tl = /* @__PURE__ */ new lh(), el = /* @__PURE__ */ new Bc(), ja = [], Ja = [], $a = new Float32Array(16), Qa = new Float32Array(9), tc = new Float32Array(4);
function bi(i, t, e) {
  const n = i[0];
  if (n <= 0 || n > 0) return i;
  const r = t * e;
  let s = ja[r];
  if (s === void 0 && (s = new Float32Array(r), ja[r] = s), t !== 0) {
    n.toArray(s, 0);
    for (let o = 1, a = 0; o !== t; ++o)
      a += e, i[o].toArray(s, a);
  }
  return s;
}
function ge(i, t) {
  if (i.length !== t.length) return !1;
  for (let e = 0, n = i.length; e < n; e++)
    if (i[e] !== t[e]) return !1;
  return !0;
}
function _e(i, t) {
  for (let e = 0, n = t.length; e < n; e++)
    i[e] = t[e];
}
function Gr(i, t) {
  let e = Ja[t];
  e === void 0 && (e = new Int32Array(t), Ja[t] = e);
  for (let n = 0; n !== t; ++n)
    e[n] = i.allocateTextureUnit();
  return e;
}
function wp(i, t) {
  const e = this.cache;
  e[0] !== t && (i.uniform1f(this.addr, t), e[0] = t);
}
function Ap(i, t) {
  const e = this.cache;
  if (t.x !== void 0)
    (e[0] !== t.x || e[1] !== t.y) && (i.uniform2f(this.addr, t.x, t.y), e[0] = t.x, e[1] = t.y);
  else {
    if (ge(e, t)) return;
    i.uniform2fv(this.addr, t), _e(e, t);
  }
}
function Rp(i, t) {
  const e = this.cache;
  if (t.x !== void 0)
    (e[0] !== t.x || e[1] !== t.y || e[2] !== t.z) && (i.uniform3f(this.addr, t.x, t.y, t.z), e[0] = t.x, e[1] = t.y, e[2] = t.z);
  else if (t.r !== void 0)
    (e[0] !== t.r || e[1] !== t.g || e[2] !== t.b) && (i.uniform3f(this.addr, t.r, t.g, t.b), e[0] = t.r, e[1] = t.g, e[2] = t.b);
  else {
    if (ge(e, t)) return;
    i.uniform3fv(this.addr, t), _e(e, t);
  }
}
function Cp(i, t) {
  const e = this.cache;
  if (t.x !== void 0)
    (e[0] !== t.x || e[1] !== t.y || e[2] !== t.z || e[3] !== t.w) && (i.uniform4f(this.addr, t.x, t.y, t.z, t.w), e[0] = t.x, e[1] = t.y, e[2] = t.z, e[3] = t.w);
  else {
    if (ge(e, t)) return;
    i.uniform4fv(this.addr, t), _e(e, t);
  }
}
function Pp(i, t) {
  const e = this.cache, n = t.elements;
  if (n === void 0) {
    if (ge(e, t)) return;
    i.uniformMatrix2fv(this.addr, !1, t), _e(e, t);
  } else {
    if (ge(e, n)) return;
    tc.set(n), i.uniformMatrix2fv(this.addr, !1, tc), _e(e, n);
  }
}
function Dp(i, t) {
  const e = this.cache, n = t.elements;
  if (n === void 0) {
    if (ge(e, t)) return;
    i.uniformMatrix3fv(this.addr, !1, t), _e(e, t);
  } else {
    if (ge(e, n)) return;
    Qa.set(n), i.uniformMatrix3fv(this.addr, !1, Qa), _e(e, n);
  }
}
function Lp(i, t) {
  const e = this.cache, n = t.elements;
  if (n === void 0) {
    if (ge(e, t)) return;
    i.uniformMatrix4fv(this.addr, !1, t), _e(e, t);
  } else {
    if (ge(e, n)) return;
    $a.set(n), i.uniformMatrix4fv(this.addr, !1, $a), _e(e, n);
  }
}
function Ip(i, t) {
  const e = this.cache;
  e[0] !== t && (i.uniform1i(this.addr, t), e[0] = t);
}
function Up(i, t) {
  const e = this.cache;
  if (t.x !== void 0)
    (e[0] !== t.x || e[1] !== t.y) && (i.uniform2i(this.addr, t.x, t.y), e[0] = t.x, e[1] = t.y);
  else {
    if (ge(e, t)) return;
    i.uniform2iv(this.addr, t), _e(e, t);
  }
}
function Np(i, t) {
  const e = this.cache;
  if (t.x !== void 0)
    (e[0] !== t.x || e[1] !== t.y || e[2] !== t.z) && (i.uniform3i(this.addr, t.x, t.y, t.z), e[0] = t.x, e[1] = t.y, e[2] = t.z);
  else {
    if (ge(e, t)) return;
    i.uniform3iv(this.addr, t), _e(e, t);
  }
}
function Fp(i, t) {
  const e = this.cache;
  if (t.x !== void 0)
    (e[0] !== t.x || e[1] !== t.y || e[2] !== t.z || e[3] !== t.w) && (i.uniform4i(this.addr, t.x, t.y, t.z, t.w), e[0] = t.x, e[1] = t.y, e[2] = t.z, e[3] = t.w);
  else {
    if (ge(e, t)) return;
    i.uniform4iv(this.addr, t), _e(e, t);
  }
}
function Op(i, t) {
  const e = this.cache;
  e[0] !== t && (i.uniform1ui(this.addr, t), e[0] = t);
}
function Bp(i, t) {
  const e = this.cache;
  if (t.x !== void 0)
    (e[0] !== t.x || e[1] !== t.y) && (i.uniform2ui(this.addr, t.x, t.y), e[0] = t.x, e[1] = t.y);
  else {
    if (ge(e, t)) return;
    i.uniform2uiv(this.addr, t), _e(e, t);
  }
}
function zp(i, t) {
  const e = this.cache;
  if (t.x !== void 0)
    (e[0] !== t.x || e[1] !== t.y || e[2] !== t.z) && (i.uniform3ui(this.addr, t.x, t.y, t.z), e[0] = t.x, e[1] = t.y, e[2] = t.z);
  else {
    if (ge(e, t)) return;
    i.uniform3uiv(this.addr, t), _e(e, t);
  }
}
function kp(i, t) {
  const e = this.cache;
  if (t.x !== void 0)
    (e[0] !== t.x || e[1] !== t.y || e[2] !== t.z || e[3] !== t.w) && (i.uniform4ui(this.addr, t.x, t.y, t.z, t.w), e[0] = t.x, e[1] = t.y, e[2] = t.z, e[3] = t.w);
  else {
    if (ge(e, t)) return;
    i.uniform4uiv(this.addr, t), _e(e, t);
  }
}
function Hp(i, t, e) {
  const n = this.cache, r = e.allocateTextureUnit();
  n[0] !== r && (i.uniform1i(this.addr, r), n[0] = r);
  let s;
  this.type === i.SAMPLER_2D_SHADOW ? (Za.compareFunction = Pc, s = Za) : s = $c, e.setTexture2D(t || s, r);
}
function Vp(i, t, e) {
  const n = this.cache, r = e.allocateTextureUnit();
  n[0] !== r && (i.uniform1i(this.addr, r), n[0] = r), e.setTexture3D(t || tl, r);
}
function Gp(i, t, e) {
  const n = this.cache, r = e.allocateTextureUnit();
  n[0] !== r && (i.uniform1i(this.addr, r), n[0] = r), e.setTextureCube(t || el, r);
}
function Wp(i, t, e) {
  const n = this.cache, r = e.allocateTextureUnit();
  n[0] !== r && (i.uniform1i(this.addr, r), n[0] = r), e.setTexture2DArray(t || Qc, r);
}
function Xp(i) {
  switch (i) {
    case 5126:
      return wp;
    // FLOAT
    case 35664:
      return Ap;
    // _VEC2
    case 35665:
      return Rp;
    // _VEC3
    case 35666:
      return Cp;
    // _VEC4
    case 35674:
      return Pp;
    // _MAT2
    case 35675:
      return Dp;
    // _MAT3
    case 35676:
      return Lp;
    // _MAT4
    case 5124:
    case 35670:
      return Ip;
    // INT, BOOL
    case 35667:
    case 35671:
      return Up;
    // _VEC2
    case 35668:
    case 35672:
      return Np;
    // _VEC3
    case 35669:
    case 35673:
      return Fp;
    // _VEC4
    case 5125:
      return Op;
    // UINT
    case 36294:
      return Bp;
    // _VEC2
    case 36295:
      return zp;
    // _VEC3
    case 36296:
      return kp;
    // _VEC4
    case 35678:
    // SAMPLER_2D
    case 36198:
    // SAMPLER_EXTERNAL_OES
    case 36298:
    // INT_SAMPLER_2D
    case 36306:
    // UNSIGNED_INT_SAMPLER_2D
    case 35682:
      return Hp;
    case 35679:
    // SAMPLER_3D
    case 36299:
    // INT_SAMPLER_3D
    case 36307:
      return Vp;
    case 35680:
    // SAMPLER_CUBE
    case 36300:
    // INT_SAMPLER_CUBE
    case 36308:
    // UNSIGNED_INT_SAMPLER_CUBE
    case 36293:
      return Gp;
    case 36289:
    // SAMPLER_2D_ARRAY
    case 36303:
    // INT_SAMPLER_2D_ARRAY
    case 36311:
    // UNSIGNED_INT_SAMPLER_2D_ARRAY
    case 36292:
      return Wp;
  }
}
function qp(i, t) {
  i.uniform1fv(this.addr, t);
}
function Yp(i, t) {
  const e = bi(t, this.size, 2);
  i.uniform2fv(this.addr, e);
}
function Kp(i, t) {
  const e = bi(t, this.size, 3);
  i.uniform3fv(this.addr, e);
}
function Zp(i, t) {
  const e = bi(t, this.size, 4);
  i.uniform4fv(this.addr, e);
}
function jp(i, t) {
  const e = bi(t, this.size, 4);
  i.uniformMatrix2fv(this.addr, !1, e);
}
function Jp(i, t) {
  const e = bi(t, this.size, 9);
  i.uniformMatrix3fv(this.addr, !1, e);
}
function $p(i, t) {
  const e = bi(t, this.size, 16);
  i.uniformMatrix4fv(this.addr, !1, e);
}
function Qp(i, t) {
  i.uniform1iv(this.addr, t);
}
function tm(i, t) {
  i.uniform2iv(this.addr, t);
}
function em(i, t) {
  i.uniform3iv(this.addr, t);
}
function nm(i, t) {
  i.uniform4iv(this.addr, t);
}
function im(i, t) {
  i.uniform1uiv(this.addr, t);
}
function rm(i, t) {
  i.uniform2uiv(this.addr, t);
}
function sm(i, t) {
  i.uniform3uiv(this.addr, t);
}
function om(i, t) {
  i.uniform4uiv(this.addr, t);
}
function am(i, t, e) {
  const n = this.cache, r = t.length, s = Gr(e, r);
  ge(n, s) || (i.uniform1iv(this.addr, s), _e(n, s));
  for (let o = 0; o !== r; ++o)
    e.setTexture2D(t[o] || $c, s[o]);
}
function cm(i, t, e) {
  const n = this.cache, r = t.length, s = Gr(e, r);
  ge(n, s) || (i.uniform1iv(this.addr, s), _e(n, s));
  for (let o = 0; o !== r; ++o)
    e.setTexture3D(t[o] || tl, s[o]);
}
function lm(i, t, e) {
  const n = this.cache, r = t.length, s = Gr(e, r);
  ge(n, s) || (i.uniform1iv(this.addr, s), _e(n, s));
  for (let o = 0; o !== r; ++o)
    e.setTextureCube(t[o] || el, s[o]);
}
function hm(i, t, e) {
  const n = this.cache, r = t.length, s = Gr(e, r);
  ge(n, s) || (i.uniform1iv(this.addr, s), _e(n, s));
  for (let o = 0; o !== r; ++o)
    e.setTexture2DArray(t[o] || Qc, s[o]);
}
function um(i) {
  switch (i) {
    case 5126:
      return qp;
    // FLOAT
    case 35664:
      return Yp;
    // _VEC2
    case 35665:
      return Kp;
    // _VEC3
    case 35666:
      return Zp;
    // _VEC4
    case 35674:
      return jp;
    // _MAT2
    case 35675:
      return Jp;
    // _MAT3
    case 35676:
      return $p;
    // _MAT4
    case 5124:
    case 35670:
      return Qp;
    // INT, BOOL
    case 35667:
    case 35671:
      return tm;
    // _VEC2
    case 35668:
    case 35672:
      return em;
    // _VEC3
    case 35669:
    case 35673:
      return nm;
    // _VEC4
    case 5125:
      return im;
    // UINT
    case 36294:
      return rm;
    // _VEC2
    case 36295:
      return sm;
    // _VEC3
    case 36296:
      return om;
    // _VEC4
    case 35678:
    // SAMPLER_2D
    case 36198:
    // SAMPLER_EXTERNAL_OES
    case 36298:
    // INT_SAMPLER_2D
    case 36306:
    // UNSIGNED_INT_SAMPLER_2D
    case 35682:
      return am;
    case 35679:
    // SAMPLER_3D
    case 36299:
    // INT_SAMPLER_3D
    case 36307:
      return cm;
    case 35680:
    // SAMPLER_CUBE
    case 36300:
    // INT_SAMPLER_CUBE
    case 36308:
    // UNSIGNED_INT_SAMPLER_CUBE
    case 36293:
      return lm;
    case 36289:
    // SAMPLER_2D_ARRAY
    case 36303:
    // INT_SAMPLER_2D_ARRAY
    case 36311:
    // UNSIGNED_INT_SAMPLER_2D_ARRAY
    case 36292:
      return hm;
  }
}
class fm {
  constructor(t, e, n) {
    this.id = t, this.addr = n, this.cache = [], this.type = e.type, this.setValue = Xp(e.type);
  }
}
class dm {
  constructor(t, e, n) {
    this.id = t, this.addr = n, this.cache = [], this.type = e.type, this.size = e.size, this.setValue = um(e.type);
  }
}
class pm {
  constructor(t) {
    this.id = t, this.seq = [], this.map = {};
  }
  setValue(t, e, n) {
    const r = this.seq;
    for (let s = 0, o = r.length; s !== o; ++s) {
      const a = r[s];
      a.setValue(t, e[a.id], n);
    }
  }
}
const ws = /(\w+)(\])?(\[|\.)?/g;
function ec(i, t) {
  i.seq.push(t), i.map[t.id] = t;
}
function mm(i, t, e) {
  const n = i.name, r = n.length;
  for (ws.lastIndex = 0; ; ) {
    const s = ws.exec(n), o = ws.lastIndex;
    let a = s[1];
    const c = s[2] === "]", l = s[3];
    if (c && (a = a | 0), l === void 0 || l === "[" && o + 2 === r) {
      ec(e, l === void 0 ? new fm(a, i, t) : new dm(a, i, t));
      break;
    } else {
      let u = e.map[a];
      u === void 0 && (u = new pm(a), ec(e, u)), e = u;
    }
  }
}
class Ir {
  constructor(t, e) {
    this.seq = [], this.map = {};
    const n = t.getProgramParameter(e, t.ACTIVE_UNIFORMS);
    for (let r = 0; r < n; ++r) {
      const s = t.getActiveUniform(e, r), o = t.getUniformLocation(e, s.name);
      mm(s, o, this);
    }
  }
  setValue(t, e, n, r) {
    const s = this.map[e];
    s !== void 0 && s.setValue(t, n, r);
  }
  setOptional(t, e, n) {
    const r = e[n];
    r !== void 0 && this.setValue(t, n, r);
  }
  static upload(t, e, n, r) {
    for (let s = 0, o = e.length; s !== o; ++s) {
      const a = e[s], c = n[a.id];
      c.needsUpdate !== !1 && a.setValue(t, c.value, r);
    }
  }
  static seqWithValue(t, e) {
    const n = [];
    for (let r = 0, s = t.length; r !== s; ++r) {
      const o = t[r];
      o.id in e && n.push(o);
    }
    return n;
  }
}
function nc(i, t, e) {
  const n = i.createShader(t);
  return i.shaderSource(n, e), i.compileShader(n), n;
}
const gm = 37297;
let _m = 0;
function vm(i, t) {
  const e = i.split(`
`), n = [], r = Math.max(t - 6, 0), s = Math.min(t + 6, e.length);
  for (let o = r; o < s; o++) {
    const a = o + 1;
    n.push(`${a === t ? ">" : " "} ${a}: ${e[o]}`);
  }
  return n.join(`
`);
}
const ic = /* @__PURE__ */ new Ht();
function xm(i) {
  jt._getMatrix(ic, jt.workingColorSpace, i);
  const t = `mat3( ${ic.elements.map((e) => e.toFixed(4))} )`;
  switch (jt.getTransfer(i)) {
    case Ur:
      return [t, "LinearTransferOETF"];
    case ee:
      return [t, "sRGBTransferOETF"];
    default:
      return console.warn("THREE.WebGLProgram: Unsupported color space: ", i), [t, "LinearTransferOETF"];
  }
}
function rc(i, t, e) {
  const n = i.getShaderParameter(t, i.COMPILE_STATUS), s = (i.getShaderInfoLog(t) || "").trim();
  if (n && s === "") return "";
  const o = /ERROR: 0:(\d+)/.exec(s);
  if (o) {
    const a = parseInt(o[1]);
    return e.toUpperCase() + `

` + s + `

` + vm(i.getShaderSource(t), a);
  } else
    return s;
}
function Mm(i, t) {
  const e = xm(t);
  return [
    `vec4 ${i}( vec4 value ) {`,
    `	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,
    "}"
  ].join(`
`);
}
function ym(i, t) {
  let e;
  switch (t) {
    case Ol:
      e = "Linear";
      break;
    case Bl:
      e = "Reinhard";
      break;
    case zl:
      e = "Cineon";
      break;
    case kl:
      e = "ACESFilmic";
      break;
    case Vl:
      e = "AgX";
      break;
    case Gl:
      e = "Neutral";
      break;
    case Hl:
      e = "Custom";
      break;
    default:
      console.warn("THREE.WebGLProgram: Unsupported toneMapping:", t), e = "Linear";
  }
  return "vec3 " + i + "( vec3 color ) { return " + e + "ToneMapping( color ); }";
}
const br = /* @__PURE__ */ new U();
function Sm() {
  jt.getLuminanceCoefficients(br);
  const i = br.x.toFixed(4), t = br.y.toFixed(4), e = br.z.toFixed(4);
  return [
    "float luminance( const in vec3 rgb ) {",
    `	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,
    "	return dot( weights, rgb );",
    "}"
  ].join(`
`);
}
function Em(i) {
  return [
    i.extensionClipCullDistance ? "#extension GL_ANGLE_clip_cull_distance : require" : "",
    i.extensionMultiDraw ? "#extension GL_ANGLE_multi_draw : require" : ""
  ].filter(Ii).join(`
`);
}
function bm(i) {
  const t = [];
  for (const e in i) {
    const n = i[e];
    n !== !1 && t.push("#define " + e + " " + n);
  }
  return t.join(`
`);
}
function Tm(i, t) {
  const e = {}, n = i.getProgramParameter(t, i.ACTIVE_ATTRIBUTES);
  for (let r = 0; r < n; r++) {
    const s = i.getActiveAttrib(t, r), o = s.name;
    let a = 1;
    s.type === i.FLOAT_MAT2 && (a = 2), s.type === i.FLOAT_MAT3 && (a = 3), s.type === i.FLOAT_MAT4 && (a = 4), e[o] = {
      type: s.type,
      location: i.getAttribLocation(t, o),
      locationSize: a
    };
  }
  return e;
}
function Ii(i) {
  return i !== "";
}
function sc(i, t) {
  const e = t.numSpotLightShadows + t.numSpotLightMaps - t.numSpotLightShadowsWithMaps;
  return i.replace(/NUM_DIR_LIGHTS/g, t.numDirLights).replace(/NUM_SPOT_LIGHTS/g, t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g, t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g, e).replace(/NUM_RECT_AREA_LIGHTS/g, t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g, t.numPointLights).replace(/NUM_HEMI_LIGHTS/g, t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g, t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g, t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g, t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g, t.numPointLightShadows);
}
function oc(i, t) {
  return i.replace(/NUM_CLIPPING_PLANES/g, t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g, t.numClippingPlanes - t.numClipIntersection);
}
const wm = /^[ \t]*#include +<([\w\d./]+)>/gm;
function To(i) {
  return i.replace(wm, Rm);
}
const Am = /* @__PURE__ */ new Map();
function Rm(i, t) {
  let e = Vt[t];
  if (e === void 0) {
    const n = Am.get(t);
    if (n !== void 0)
      e = Vt[n], console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.', t, n);
    else
      throw new Error("Can not resolve #include <" + t + ">");
  }
  return To(e);
}
const Cm = /#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;
function ac(i) {
  return i.replace(Cm, Pm);
}
function Pm(i, t, e, n) {
  let r = "";
  for (let s = parseInt(t); s < parseInt(e); s++)
    r += n.replace(/\[\s*i\s*\]/g, "[ " + s + " ]").replace(/UNROLLED_LOOP_INDEX/g, s);
  return r;
}
function cc(i) {
  let t = `precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;
  return i.precision === "highp" ? t += `
#define HIGH_PRECISION` : i.precision === "mediump" ? t += `
#define MEDIUM_PRECISION` : i.precision === "lowp" && (t += `
#define LOW_PRECISION`), t;
}
function Dm(i) {
  let t = "SHADOWMAP_TYPE_BASIC";
  return i.shadowMapType === Mc ? t = "SHADOWMAP_TYPE_PCF" : i.shadowMapType === gl ? t = "SHADOWMAP_TYPE_PCF_SOFT" : i.shadowMapType === un && (t = "SHADOWMAP_TYPE_VSM"), t;
}
function Lm(i) {
  let t = "ENVMAP_TYPE_CUBE";
  if (i.envMap)
    switch (i.envMapMode) {
      case vi:
      case xi:
        t = "ENVMAP_TYPE_CUBE";
        break;
      case Br:
        t = "ENVMAP_TYPE_CUBE_UV";
        break;
    }
  return t;
}
function Im(i) {
  let t = "ENVMAP_MODE_REFLECTION";
  if (i.envMap)
    switch (i.envMapMode) {
      case xi:
        t = "ENVMAP_MODE_REFRACTION";
        break;
    }
  return t;
}
function Um(i) {
  let t = "ENVMAP_BLENDING_NONE";
  if (i.envMap)
    switch (i.combine) {
      case Ao:
        t = "ENVMAP_BLENDING_MULTIPLY";
        break;
      case Nl:
        t = "ENVMAP_BLENDING_MIX";
        break;
      case Fl:
        t = "ENVMAP_BLENDING_ADD";
        break;
    }
  return t;
}
function Nm(i) {
  const t = i.envMapCubeUVHeight;
  if (t === null) return null;
  const e = Math.log2(t) - 2, n = 1 / t;
  return { texelWidth: 1 / (3 * Math.max(Math.pow(2, e), 112)), texelHeight: n, maxMip: e };
}
function Fm(i, t, e, n) {
  const r = i.getContext(), s = e.defines;
  let o = e.vertexShader, a = e.fragmentShader;
  const c = Dm(e), l = Lm(e), h = Im(e), u = Um(e), f = Nm(e), p = Em(e), g = bm(s), x = r.createProgram();
  let m, d, S = e.glslVersion ? "#version " + e.glslVersion + `
` : "";
  e.isRawShaderMaterial ? (m = [
    "#define SHADER_TYPE " + e.shaderType,
    "#define SHADER_NAME " + e.shaderName,
    g
  ].filter(Ii).join(`
`), m.length > 0 && (m += `
`), d = [
    "#define SHADER_TYPE " + e.shaderType,
    "#define SHADER_NAME " + e.shaderName,
    g
  ].filter(Ii).join(`
`), d.length > 0 && (d += `
`)) : (m = [
    cc(e),
    "#define SHADER_TYPE " + e.shaderType,
    "#define SHADER_NAME " + e.shaderName,
    g,
    e.extensionClipCullDistance ? "#define USE_CLIP_DISTANCE" : "",
    e.batching ? "#define USE_BATCHING" : "",
    e.batchingColor ? "#define USE_BATCHING_COLOR" : "",
    e.instancing ? "#define USE_INSTANCING" : "",
    e.instancingColor ? "#define USE_INSTANCING_COLOR" : "",
    e.instancingMorph ? "#define USE_INSTANCING_MORPH" : "",
    e.useFog && e.fog ? "#define USE_FOG" : "",
    e.useFog && e.fogExp2 ? "#define FOG_EXP2" : "",
    e.map ? "#define USE_MAP" : "",
    e.envMap ? "#define USE_ENVMAP" : "",
    e.envMap ? "#define " + h : "",
    e.lightMap ? "#define USE_LIGHTMAP" : "",
    e.aoMap ? "#define USE_AOMAP" : "",
    e.bumpMap ? "#define USE_BUMPMAP" : "",
    e.normalMap ? "#define USE_NORMALMAP" : "",
    e.normalMapObjectSpace ? "#define USE_NORMALMAP_OBJECTSPACE" : "",
    e.normalMapTangentSpace ? "#define USE_NORMALMAP_TANGENTSPACE" : "",
    e.displacementMap ? "#define USE_DISPLACEMENTMAP" : "",
    e.emissiveMap ? "#define USE_EMISSIVEMAP" : "",
    e.anisotropy ? "#define USE_ANISOTROPY" : "",
    e.anisotropyMap ? "#define USE_ANISOTROPYMAP" : "",
    e.clearcoatMap ? "#define USE_CLEARCOATMAP" : "",
    e.clearcoatRoughnessMap ? "#define USE_CLEARCOAT_ROUGHNESSMAP" : "",
    e.clearcoatNormalMap ? "#define USE_CLEARCOAT_NORMALMAP" : "",
    e.iridescenceMap ? "#define USE_IRIDESCENCEMAP" : "",
    e.iridescenceThicknessMap ? "#define USE_IRIDESCENCE_THICKNESSMAP" : "",
    e.specularMap ? "#define USE_SPECULARMAP" : "",
    e.specularColorMap ? "#define USE_SPECULAR_COLORMAP" : "",
    e.specularIntensityMap ? "#define USE_SPECULAR_INTENSITYMAP" : "",
    e.roughnessMap ? "#define USE_ROUGHNESSMAP" : "",
    e.metalnessMap ? "#define USE_METALNESSMAP" : "",
    e.alphaMap ? "#define USE_ALPHAMAP" : "",
    e.alphaHash ? "#define USE_ALPHAHASH" : "",
    e.transmission ? "#define USE_TRANSMISSION" : "",
    e.transmissionMap ? "#define USE_TRANSMISSIONMAP" : "",
    e.thicknessMap ? "#define USE_THICKNESSMAP" : "",
    e.sheenColorMap ? "#define USE_SHEEN_COLORMAP" : "",
    e.sheenRoughnessMap ? "#define USE_SHEEN_ROUGHNESSMAP" : "",
    //
    e.mapUv ? "#define MAP_UV " + e.mapUv : "",
    e.alphaMapUv ? "#define ALPHAMAP_UV " + e.alphaMapUv : "",
    e.lightMapUv ? "#define LIGHTMAP_UV " + e.lightMapUv : "",
    e.aoMapUv ? "#define AOMAP_UV " + e.aoMapUv : "",
    e.emissiveMapUv ? "#define EMISSIVEMAP_UV " + e.emissiveMapUv : "",
    e.bumpMapUv ? "#define BUMPMAP_UV " + e.bumpMapUv : "",
    e.normalMapUv ? "#define NORMALMAP_UV " + e.normalMapUv : "",
    e.displacementMapUv ? "#define DISPLACEMENTMAP_UV " + e.displacementMapUv : "",
    e.metalnessMapUv ? "#define METALNESSMAP_UV " + e.metalnessMapUv : "",
    e.roughnessMapUv ? "#define ROUGHNESSMAP_UV " + e.roughnessMapUv : "",
    e.anisotropyMapUv ? "#define ANISOTROPYMAP_UV " + e.anisotropyMapUv : "",
    e.clearcoatMapUv ? "#define CLEARCOATMAP_UV " + e.clearcoatMapUv : "",
    e.clearcoatNormalMapUv ? "#define CLEARCOAT_NORMALMAP_UV " + e.clearcoatNormalMapUv : "",
    e.clearcoatRoughnessMapUv ? "#define CLEARCOAT_ROUGHNESSMAP_UV " + e.clearcoatRoughnessMapUv : "",
    e.iridescenceMapUv ? "#define IRIDESCENCEMAP_UV " + e.iridescenceMapUv : "",
    e.iridescenceThicknessMapUv ? "#define IRIDESCENCE_THICKNESSMAP_UV " + e.iridescenceThicknessMapUv : "",
    e.sheenColorMapUv ? "#define SHEEN_COLORMAP_UV " + e.sheenColorMapUv : "",
    e.sheenRoughnessMapUv ? "#define SHEEN_ROUGHNESSMAP_UV " + e.sheenRoughnessMapUv : "",
    e.specularMapUv ? "#define SPECULARMAP_UV " + e.specularMapUv : "",
    e.specularColorMapUv ? "#define SPECULAR_COLORMAP_UV " + e.specularColorMapUv : "",
    e.specularIntensityMapUv ? "#define SPECULAR_INTENSITYMAP_UV " + e.specularIntensityMapUv : "",
    e.transmissionMapUv ? "#define TRANSMISSIONMAP_UV " + e.transmissionMapUv : "",
    e.thicknessMapUv ? "#define THICKNESSMAP_UV " + e.thicknessMapUv : "",
    //
    e.vertexTangents && e.flatShading === !1 ? "#define USE_TANGENT" : "",
    e.vertexColors ? "#define USE_COLOR" : "",
    e.vertexAlphas ? "#define USE_COLOR_ALPHA" : "",
    e.vertexUv1s ? "#define USE_UV1" : "",
    e.vertexUv2s ? "#define USE_UV2" : "",
    e.vertexUv3s ? "#define USE_UV3" : "",
    e.pointsUvs ? "#define USE_POINTS_UV" : "",
    e.flatShading ? "#define FLAT_SHADED" : "",
    e.skinning ? "#define USE_SKINNING" : "",
    e.morphTargets ? "#define USE_MORPHTARGETS" : "",
    e.morphNormals && e.flatShading === !1 ? "#define USE_MORPHNORMALS" : "",
    e.morphColors ? "#define USE_MORPHCOLORS" : "",
    e.morphTargetsCount > 0 ? "#define MORPHTARGETS_TEXTURE_STRIDE " + e.morphTextureStride : "",
    e.morphTargetsCount > 0 ? "#define MORPHTARGETS_COUNT " + e.morphTargetsCount : "",
    e.doubleSided ? "#define DOUBLE_SIDED" : "",
    e.flipSided ? "#define FLIP_SIDED" : "",
    e.shadowMapEnabled ? "#define USE_SHADOWMAP" : "",
    e.shadowMapEnabled ? "#define " + c : "",
    e.sizeAttenuation ? "#define USE_SIZEATTENUATION" : "",
    e.numLightProbes > 0 ? "#define USE_LIGHT_PROBES" : "",
    e.logarithmicDepthBuffer ? "#define USE_LOGARITHMIC_DEPTH_BUFFER" : "",
    e.reversedDepthBuffer ? "#define USE_REVERSED_DEPTH_BUFFER" : "",
    "uniform mat4 modelMatrix;",
    "uniform mat4 modelViewMatrix;",
    "uniform mat4 projectionMatrix;",
    "uniform mat4 viewMatrix;",
    "uniform mat3 normalMatrix;",
    "uniform vec3 cameraPosition;",
    "uniform bool isOrthographic;",
    "#ifdef USE_INSTANCING",
    "	attribute mat4 instanceMatrix;",
    "#endif",
    "#ifdef USE_INSTANCING_COLOR",
    "	attribute vec3 instanceColor;",
    "#endif",
    "#ifdef USE_INSTANCING_MORPH",
    "	uniform sampler2D morphTexture;",
    "#endif",
    "attribute vec3 position;",
    "attribute vec3 normal;",
    "attribute vec2 uv;",
    "#ifdef USE_UV1",
    "	attribute vec2 uv1;",
    "#endif",
    "#ifdef USE_UV2",
    "	attribute vec2 uv2;",
    "#endif",
    "#ifdef USE_UV3",
    "	attribute vec2 uv3;",
    "#endif",
    "#ifdef USE_TANGENT",
    "	attribute vec4 tangent;",
    "#endif",
    "#if defined( USE_COLOR_ALPHA )",
    "	attribute vec4 color;",
    "#elif defined( USE_COLOR )",
    "	attribute vec3 color;",
    "#endif",
    "#ifdef USE_SKINNING",
    "	attribute vec4 skinIndex;",
    "	attribute vec4 skinWeight;",
    "#endif",
    `
`
  ].filter(Ii).join(`
`), d = [
    cc(e),
    "#define SHADER_TYPE " + e.shaderType,
    "#define SHADER_NAME " + e.shaderName,
    g,
    e.useFog && e.fog ? "#define USE_FOG" : "",
    e.useFog && e.fogExp2 ? "#define FOG_EXP2" : "",
    e.alphaToCoverage ? "#define ALPHA_TO_COVERAGE" : "",
    e.map ? "#define USE_MAP" : "",
    e.matcap ? "#define USE_MATCAP" : "",
    e.envMap ? "#define USE_ENVMAP" : "",
    e.envMap ? "#define " + l : "",
    e.envMap ? "#define " + h : "",
    e.envMap ? "#define " + u : "",
    f ? "#define CUBEUV_TEXEL_WIDTH " + f.texelWidth : "",
    f ? "#define CUBEUV_TEXEL_HEIGHT " + f.texelHeight : "",
    f ? "#define CUBEUV_MAX_MIP " + f.maxMip + ".0" : "",
    e.lightMap ? "#define USE_LIGHTMAP" : "",
    e.aoMap ? "#define USE_AOMAP" : "",
    e.bumpMap ? "#define USE_BUMPMAP" : "",
    e.normalMap ? "#define USE_NORMALMAP" : "",
    e.normalMapObjectSpace ? "#define USE_NORMALMAP_OBJECTSPACE" : "",
    e.normalMapTangentSpace ? "#define USE_NORMALMAP_TANGENTSPACE" : "",
    e.emissiveMap ? "#define USE_EMISSIVEMAP" : "",
    e.anisotropy ? "#define USE_ANISOTROPY" : "",
    e.anisotropyMap ? "#define USE_ANISOTROPYMAP" : "",
    e.clearcoat ? "#define USE_CLEARCOAT" : "",
    e.clearcoatMap ? "#define USE_CLEARCOATMAP" : "",
    e.clearcoatRoughnessMap ? "#define USE_CLEARCOAT_ROUGHNESSMAP" : "",
    e.clearcoatNormalMap ? "#define USE_CLEARCOAT_NORMALMAP" : "",
    e.dispersion ? "#define USE_DISPERSION" : "",
    e.iridescence ? "#define USE_IRIDESCENCE" : "",
    e.iridescenceMap ? "#define USE_IRIDESCENCEMAP" : "",
    e.iridescenceThicknessMap ? "#define USE_IRIDESCENCE_THICKNESSMAP" : "",
    e.specularMap ? "#define USE_SPECULARMAP" : "",
    e.specularColorMap ? "#define USE_SPECULAR_COLORMAP" : "",
    e.specularIntensityMap ? "#define USE_SPECULAR_INTENSITYMAP" : "",
    e.roughnessMap ? "#define USE_ROUGHNESSMAP" : "",
    e.metalnessMap ? "#define USE_METALNESSMAP" : "",
    e.alphaMap ? "#define USE_ALPHAMAP" : "",
    e.alphaTest ? "#define USE_ALPHATEST" : "",
    e.alphaHash ? "#define USE_ALPHAHASH" : "",
    e.sheen ? "#define USE_SHEEN" : "",
    e.sheenColorMap ? "#define USE_SHEEN_COLORMAP" : "",
    e.sheenRoughnessMap ? "#define USE_SHEEN_ROUGHNESSMAP" : "",
    e.transmission ? "#define USE_TRANSMISSION" : "",
    e.transmissionMap ? "#define USE_TRANSMISSIONMAP" : "",
    e.thicknessMap ? "#define USE_THICKNESSMAP" : "",
    e.vertexTangents && e.flatShading === !1 ? "#define USE_TANGENT" : "",
    e.vertexColors || e.instancingColor || e.batchingColor ? "#define USE_COLOR" : "",
    e.vertexAlphas ? "#define USE_COLOR_ALPHA" : "",
    e.vertexUv1s ? "#define USE_UV1" : "",
    e.vertexUv2s ? "#define USE_UV2" : "",
    e.vertexUv3s ? "#define USE_UV3" : "",
    e.pointsUvs ? "#define USE_POINTS_UV" : "",
    e.gradientMap ? "#define USE_GRADIENTMAP" : "",
    e.flatShading ? "#define FLAT_SHADED" : "",
    e.doubleSided ? "#define DOUBLE_SIDED" : "",
    e.flipSided ? "#define FLIP_SIDED" : "",
    e.shadowMapEnabled ? "#define USE_SHADOWMAP" : "",
    e.shadowMapEnabled ? "#define " + c : "",
    e.premultipliedAlpha ? "#define PREMULTIPLIED_ALPHA" : "",
    e.numLightProbes > 0 ? "#define USE_LIGHT_PROBES" : "",
    e.decodeVideoTexture ? "#define DECODE_VIDEO_TEXTURE" : "",
    e.decodeVideoTextureEmissive ? "#define DECODE_VIDEO_TEXTURE_EMISSIVE" : "",
    e.logarithmicDepthBuffer ? "#define USE_LOGARITHMIC_DEPTH_BUFFER" : "",
    e.reversedDepthBuffer ? "#define USE_REVERSED_DEPTH_BUFFER" : "",
    "uniform mat4 viewMatrix;",
    "uniform vec3 cameraPosition;",
    "uniform bool isOrthographic;",
    e.toneMapping !== wn ? "#define TONE_MAPPING" : "",
    e.toneMapping !== wn ? Vt.tonemapping_pars_fragment : "",
    // this code is required here because it is used by the toneMapping() function defined below
    e.toneMapping !== wn ? ym("toneMapping", e.toneMapping) : "",
    e.dithering ? "#define DITHERING" : "",
    e.opaque ? "#define OPAQUE" : "",
    Vt.colorspace_pars_fragment,
    // this code is required here because it is used by the various encoding/decoding function defined below
    Mm("linearToOutputTexel", e.outputColorSpace),
    Sm(),
    e.useDepthPacking ? "#define DEPTH_PACKING " + e.depthPacking : "",
    `
`
  ].filter(Ii).join(`
`)), o = To(o), o = sc(o, e), o = oc(o, e), a = To(a), a = sc(a, e), a = oc(a, e), o = ac(o), a = ac(a), e.isRawShaderMaterial !== !0 && (S = `#version 300 es
`, m = [
    p,
    "#define attribute in",
    "#define varying out",
    "#define texture2D texture"
  ].join(`
`) + `
` + m, d = [
    "#define varying in",
    e.glslVersion === ua ? "" : "layout(location = 0) out highp vec4 pc_fragColor;",
    e.glslVersion === ua ? "" : "#define gl_FragColor pc_fragColor",
    "#define gl_FragDepthEXT gl_FragDepth",
    "#define texture2D texture",
    "#define textureCube texture",
    "#define texture2DProj textureProj",
    "#define texture2DLodEXT textureLod",
    "#define texture2DProjLodEXT textureProjLod",
    "#define textureCubeLodEXT textureLod",
    "#define texture2DGradEXT textureGrad",
    "#define texture2DProjGradEXT textureProjGrad",
    "#define textureCubeGradEXT textureGrad"
  ].join(`
`) + `
` + d);
  const y = S + m + o, v = S + d + a, A = nc(r, r.VERTEX_SHADER, y), w = nc(r, r.FRAGMENT_SHADER, v);
  r.attachShader(x, A), r.attachShader(x, w), e.index0AttributeName !== void 0 ? r.bindAttribLocation(x, 0, e.index0AttributeName) : e.morphTargets === !0 && r.bindAttribLocation(x, 0, "position"), r.linkProgram(x);
  function R(D) {
    if (i.debug.checkShaderErrors) {
      const k = r.getProgramInfoLog(x) || "", Y = r.getShaderInfoLog(A) || "", J = r.getShaderInfoLog(w) || "", tt = k.trim(), Q = Y.trim(), st = J.trim();
      let B = !0, ft = !0;
      if (r.getProgramParameter(x, r.LINK_STATUS) === !1)
        if (B = !1, typeof i.debug.onShaderError == "function")
          i.debug.onShaderError(r, x, A, w);
        else {
          const _t = rc(r, A, "vertex"), St = rc(r, w, "fragment");
          console.error(
            "THREE.WebGLProgram: Shader Error " + r.getError() + " - VALIDATE_STATUS " + r.getProgramParameter(x, r.VALIDATE_STATUS) + `

Material Name: ` + D.name + `
Material Type: ` + D.type + `

Program Info Log: ` + tt + `
` + _t + `
` + St
          );
        }
      else tt !== "" ? console.warn("THREE.WebGLProgram: Program Info Log:", tt) : (Q === "" || st === "") && (ft = !1);
      ft && (D.diagnostics = {
        runnable: B,
        programLog: tt,
        vertexShader: {
          log: Q,
          prefix: m
        },
        fragmentShader: {
          log: st,
          prefix: d
        }
      });
    }
    r.deleteShader(A), r.deleteShader(w), P = new Ir(r, x), b = Tm(r, x);
  }
  let P;
  this.getUniforms = function() {
    return P === void 0 && R(this), P;
  };
  let b;
  this.getAttributes = function() {
    return b === void 0 && R(this), b;
  };
  let E = e.rendererExtensionParallelShaderCompile === !1;
  return this.isReady = function() {
    return E === !1 && (E = r.getProgramParameter(x, gm)), E;
  }, this.destroy = function() {
    n.releaseStatesOfProgram(this), r.deleteProgram(x), this.program = void 0;
  }, this.type = e.shaderType, this.name = e.shaderName, this.id = _m++, this.cacheKey = t, this.usedTimes = 1, this.program = x, this.vertexShader = A, this.fragmentShader = w, this;
}
let Om = 0;
class Bm {
  constructor() {
    this.shaderCache = /* @__PURE__ */ new Map(), this.materialCache = /* @__PURE__ */ new Map();
  }
  update(t) {
    const e = t.vertexShader, n = t.fragmentShader, r = this._getShaderStage(e), s = this._getShaderStage(n), o = this._getShaderCacheForMaterial(t);
    return o.has(r) === !1 && (o.add(r), r.usedTimes++), o.has(s) === !1 && (o.add(s), s.usedTimes++), this;
  }
  remove(t) {
    const e = this.materialCache.get(t);
    for (const n of e)
      n.usedTimes--, n.usedTimes === 0 && this.shaderCache.delete(n.code);
    return this.materialCache.delete(t), this;
  }
  getVertexShaderID(t) {
    return this._getShaderStage(t.vertexShader).id;
  }
  getFragmentShaderID(t) {
    return this._getShaderStage(t.fragmentShader).id;
  }
  dispose() {
    this.shaderCache.clear(), this.materialCache.clear();
  }
  _getShaderCacheForMaterial(t) {
    const e = this.materialCache;
    let n = e.get(t);
    return n === void 0 && (n = /* @__PURE__ */ new Set(), e.set(t, n)), n;
  }
  _getShaderStage(t) {
    const e = this.shaderCache;
    let n = e.get(t);
    return n === void 0 && (n = new zm(t), e.set(t, n)), n;
  }
}
class zm {
  constructor(t) {
    this.id = Om++, this.code = t, this.usedTimes = 0;
  }
}
function km(i, t, e, n, r, s, o) {
  const a = new Oo(), c = new Bm(), l = /* @__PURE__ */ new Set(), h = [], u = r.logarithmicDepthBuffer, f = r.vertexTextures;
  let p = r.precision;
  const g = {
    MeshDepthMaterial: "depth",
    MeshDistanceMaterial: "distanceRGBA",
    MeshNormalMaterial: "normal",
    MeshBasicMaterial: "basic",
    MeshLambertMaterial: "lambert",
    MeshPhongMaterial: "phong",
    MeshToonMaterial: "toon",
    MeshStandardMaterial: "physical",
    MeshPhysicalMaterial: "physical",
    MeshMatcapMaterial: "matcap",
    LineBasicMaterial: "basic",
    LineDashedMaterial: "dashed",
    PointsMaterial: "points",
    ShadowMaterial: "shadow",
    SpriteMaterial: "sprite"
  };
  function x(b) {
    return l.add(b), b === 0 ? "uv" : `uv${b}`;
  }
  function m(b, E, D, k, Y) {
    const J = k.fog, tt = Y.geometry, Q = b.isMeshStandardMaterial ? k.environment : null, st = (b.isMeshStandardMaterial ? e : t).get(b.envMap || Q), B = st && st.mapping === Br ? st.image.height : null, ft = g[b.type];
    b.precision !== null && (p = r.getMaxPrecision(b.precision), p !== b.precision && console.warn("THREE.WebGLProgram.getParameters:", b.precision, "not supported, using", p, "instead."));
    const _t = tt.morphAttributes.position || tt.morphAttributes.normal || tt.morphAttributes.color, St = _t !== void 0 ? _t.length : 0;
    let Bt = 0;
    tt.morphAttributes.position !== void 0 && (Bt = 1), tt.morphAttributes.normal !== void 0 && (Bt = 2), tt.morphAttributes.color !== void 0 && (Bt = 3);
    let qt, Kt, Wt, G;
    if (ft) {
      const Jt = Je[ft];
      qt = Jt.vertexShader, Kt = Jt.fragmentShader;
    } else
      qt = b.vertexShader, Kt = b.fragmentShader, c.update(b), Wt = c.getVertexShaderID(b), G = c.getFragmentShaderID(b);
    const et = i.getRenderTarget(), yt = i.state.buffers.depth.getReversed(), wt = Y.isInstancedMesh === !0, Rt = Y.isBatchedMesh === !0, Ot = !!b.map, Qt = !!b.matcap, C = !!st, rt = !!b.aoMap, nt = !!b.lightMap, I = !!b.bumpMap, N = !!b.normalMap, $ = !!b.displacementMap, K = !!b.emissiveMap, V = !!b.metalnessMap, pt = !!b.roughnessMap, q = b.anisotropy > 0, M = b.clearcoat > 0, _ = b.dispersion > 0, L = b.iridescence > 0, W = b.sheen > 0, O = b.transmission > 0, X = q && !!b.anisotropyMap, dt = M && !!b.clearcoatMap, at = M && !!b.clearcoatNormalMap, Et = M && !!b.clearcoatRoughnessMap, Tt = L && !!b.iridescenceMap, ot = L && !!b.iridescenceThicknessMap, vt = W && !!b.sheenColorMap, Nt = W && !!b.sheenRoughnessMap, Dt = !!b.specularMap, xt = !!b.specularColorMap, kt = !!b.specularIntensityMap, F = O && !!b.transmissionMap, ut = O && !!b.thicknessMap, mt = !!b.gradientMap, At = !!b.alphaMap, ct = b.alphaTest > 0, it = !!b.alphaHash, Pt = !!b.extensions;
    let zt = wn;
    b.toneMapped && (et === null || et.isXRRenderTarget === !0) && (zt = i.toneMapping);
    const se = {
      shaderID: ft,
      shaderType: b.type,
      shaderName: b.name,
      vertexShader: qt,
      fragmentShader: Kt,
      defines: b.defines,
      customVertexShaderID: Wt,
      customFragmentShaderID: G,
      isRawShaderMaterial: b.isRawShaderMaterial === !0,
      glslVersion: b.glslVersion,
      precision: p,
      batching: Rt,
      batchingColor: Rt && Y._colorsTexture !== null,
      instancing: wt,
      instancingColor: wt && Y.instanceColor !== null,
      instancingMorph: wt && Y.morphTexture !== null,
      supportsVertexTextures: f,
      outputColorSpace: et === null ? i.outputColorSpace : et.isXRRenderTarget === !0 ? et.texture.colorSpace : Mi,
      alphaToCoverage: !!b.alphaToCoverage,
      map: Ot,
      matcap: Qt,
      envMap: C,
      envMapMode: C && st.mapping,
      envMapCubeUVHeight: B,
      aoMap: rt,
      lightMap: nt,
      bumpMap: I,
      normalMap: N,
      displacementMap: f && $,
      emissiveMap: K,
      normalMapObjectSpace: N && b.normalMapType === Yl,
      normalMapTangentSpace: N && b.normalMapType === Cc,
      metalnessMap: V,
      roughnessMap: pt,
      anisotropy: q,
      anisotropyMap: X,
      clearcoat: M,
      clearcoatMap: dt,
      clearcoatNormalMap: at,
      clearcoatRoughnessMap: Et,
      dispersion: _,
      iridescence: L,
      iridescenceMap: Tt,
      iridescenceThicknessMap: ot,
      sheen: W,
      sheenColorMap: vt,
      sheenRoughnessMap: Nt,
      specularMap: Dt,
      specularColorMap: xt,
      specularIntensityMap: kt,
      transmission: O,
      transmissionMap: F,
      thicknessMap: ut,
      gradientMap: mt,
      opaque: b.transparent === !1 && b.blending === mi && b.alphaToCoverage === !1,
      alphaMap: At,
      alphaTest: ct,
      alphaHash: it,
      combine: b.combine,
      //
      mapUv: Ot && x(b.map.channel),
      aoMapUv: rt && x(b.aoMap.channel),
      lightMapUv: nt && x(b.lightMap.channel),
      bumpMapUv: I && x(b.bumpMap.channel),
      normalMapUv: N && x(b.normalMap.channel),
      displacementMapUv: $ && x(b.displacementMap.channel),
      emissiveMapUv: K && x(b.emissiveMap.channel),
      metalnessMapUv: V && x(b.metalnessMap.channel),
      roughnessMapUv: pt && x(b.roughnessMap.channel),
      anisotropyMapUv: X && x(b.anisotropyMap.channel),
      clearcoatMapUv: dt && x(b.clearcoatMap.channel),
      clearcoatNormalMapUv: at && x(b.clearcoatNormalMap.channel),
      clearcoatRoughnessMapUv: Et && x(b.clearcoatRoughnessMap.channel),
      iridescenceMapUv: Tt && x(b.iridescenceMap.channel),
      iridescenceThicknessMapUv: ot && x(b.iridescenceThicknessMap.channel),
      sheenColorMapUv: vt && x(b.sheenColorMap.channel),
      sheenRoughnessMapUv: Nt && x(b.sheenRoughnessMap.channel),
      specularMapUv: Dt && x(b.specularMap.channel),
      specularColorMapUv: xt && x(b.specularColorMap.channel),
      specularIntensityMapUv: kt && x(b.specularIntensityMap.channel),
      transmissionMapUv: F && x(b.transmissionMap.channel),
      thicknessMapUv: ut && x(b.thicknessMap.channel),
      alphaMapUv: At && x(b.alphaMap.channel),
      //
      vertexTangents: !!tt.attributes.tangent && (N || q),
      vertexColors: b.vertexColors,
      vertexAlphas: b.vertexColors === !0 && !!tt.attributes.color && tt.attributes.color.itemSize === 4,
      pointsUvs: Y.isPoints === !0 && !!tt.attributes.uv && (Ot || At),
      fog: !!J,
      useFog: b.fog === !0,
      fogExp2: !!J && J.isFogExp2,
      flatShading: b.flatShading === !0 && b.wireframe === !1,
      sizeAttenuation: b.sizeAttenuation === !0,
      logarithmicDepthBuffer: u,
      reversedDepthBuffer: yt,
      skinning: Y.isSkinnedMesh === !0,
      morphTargets: tt.morphAttributes.position !== void 0,
      morphNormals: tt.morphAttributes.normal !== void 0,
      morphColors: tt.morphAttributes.color !== void 0,
      morphTargetsCount: St,
      morphTextureStride: Bt,
      numDirLights: E.directional.length,
      numPointLights: E.point.length,
      numSpotLights: E.spot.length,
      numSpotLightMaps: E.spotLightMap.length,
      numRectAreaLights: E.rectArea.length,
      numHemiLights: E.hemi.length,
      numDirLightShadows: E.directionalShadowMap.length,
      numPointLightShadows: E.pointShadowMap.length,
      numSpotLightShadows: E.spotShadowMap.length,
      numSpotLightShadowsWithMaps: E.numSpotLightShadowsWithMaps,
      numLightProbes: E.numLightProbes,
      numClippingPlanes: o.numPlanes,
      numClipIntersection: o.numIntersection,
      dithering: b.dithering,
      shadowMapEnabled: i.shadowMap.enabled && D.length > 0,
      shadowMapType: i.shadowMap.type,
      toneMapping: zt,
      decodeVideoTexture: Ot && b.map.isVideoTexture === !0 && jt.getTransfer(b.map.colorSpace) === ee,
      decodeVideoTextureEmissive: K && b.emissiveMap.isVideoTexture === !0 && jt.getTransfer(b.emissiveMap.colorSpace) === ee,
      premultipliedAlpha: b.premultipliedAlpha,
      doubleSided: b.side === Fe,
      flipSided: b.side === Ae,
      useDepthPacking: b.depthPacking >= 0,
      depthPacking: b.depthPacking || 0,
      index0AttributeName: b.index0AttributeName,
      extensionClipCullDistance: Pt && b.extensions.clipCullDistance === !0 && n.has("WEBGL_clip_cull_distance"),
      extensionMultiDraw: (Pt && b.extensions.multiDraw === !0 || Rt) && n.has("WEBGL_multi_draw"),
      rendererExtensionParallelShaderCompile: n.has("KHR_parallel_shader_compile"),
      customProgramCacheKey: b.customProgramCacheKey()
    };
    return se.vertexUv1s = l.has(1), se.vertexUv2s = l.has(2), se.vertexUv3s = l.has(3), l.clear(), se;
  }
  function d(b) {
    const E = [];
    if (b.shaderID ? E.push(b.shaderID) : (E.push(b.customVertexShaderID), E.push(b.customFragmentShaderID)), b.defines !== void 0)
      for (const D in b.defines)
        E.push(D), E.push(b.defines[D]);
    return b.isRawShaderMaterial === !1 && (S(E, b), y(E, b), E.push(i.outputColorSpace)), E.push(b.customProgramCacheKey), E.join();
  }
  function S(b, E) {
    b.push(E.precision), b.push(E.outputColorSpace), b.push(E.envMapMode), b.push(E.envMapCubeUVHeight), b.push(E.mapUv), b.push(E.alphaMapUv), b.push(E.lightMapUv), b.push(E.aoMapUv), b.push(E.bumpMapUv), b.push(E.normalMapUv), b.push(E.displacementMapUv), b.push(E.emissiveMapUv), b.push(E.metalnessMapUv), b.push(E.roughnessMapUv), b.push(E.anisotropyMapUv), b.push(E.clearcoatMapUv), b.push(E.clearcoatNormalMapUv), b.push(E.clearcoatRoughnessMapUv), b.push(E.iridescenceMapUv), b.push(E.iridescenceThicknessMapUv), b.push(E.sheenColorMapUv), b.push(E.sheenRoughnessMapUv), b.push(E.specularMapUv), b.push(E.specularColorMapUv), b.push(E.specularIntensityMapUv), b.push(E.transmissionMapUv), b.push(E.thicknessMapUv), b.push(E.combine), b.push(E.fogExp2), b.push(E.sizeAttenuation), b.push(E.morphTargetsCount), b.push(E.morphAttributeCount), b.push(E.numDirLights), b.push(E.numPointLights), b.push(E.numSpotLights), b.push(E.numSpotLightMaps), b.push(E.numHemiLights), b.push(E.numRectAreaLights), b.push(E.numDirLightShadows), b.push(E.numPointLightShadows), b.push(E.numSpotLightShadows), b.push(E.numSpotLightShadowsWithMaps), b.push(E.numLightProbes), b.push(E.shadowMapType), b.push(E.toneMapping), b.push(E.numClippingPlanes), b.push(E.numClipIntersection), b.push(E.depthPacking);
  }
  function y(b, E) {
    a.disableAll(), E.supportsVertexTextures && a.enable(0), E.instancing && a.enable(1), E.instancingColor && a.enable(2), E.instancingMorph && a.enable(3), E.matcap && a.enable(4), E.envMap && a.enable(5), E.normalMapObjectSpace && a.enable(6), E.normalMapTangentSpace && a.enable(7), E.clearcoat && a.enable(8), E.iridescence && a.enable(9), E.alphaTest && a.enable(10), E.vertexColors && a.enable(11), E.vertexAlphas && a.enable(12), E.vertexUv1s && a.enable(13), E.vertexUv2s && a.enable(14), E.vertexUv3s && a.enable(15), E.vertexTangents && a.enable(16), E.anisotropy && a.enable(17), E.alphaHash && a.enable(18), E.batching && a.enable(19), E.dispersion && a.enable(20), E.batchingColor && a.enable(21), E.gradientMap && a.enable(22), b.push(a.mask), a.disableAll(), E.fog && a.enable(0), E.useFog && a.enable(1), E.flatShading && a.enable(2), E.logarithmicDepthBuffer && a.enable(3), E.reversedDepthBuffer && a.enable(4), E.skinning && a.enable(5), E.morphTargets && a.enable(6), E.morphNormals && a.enable(7), E.morphColors && a.enable(8), E.premultipliedAlpha && a.enable(9), E.shadowMapEnabled && a.enable(10), E.doubleSided && a.enable(11), E.flipSided && a.enable(12), E.useDepthPacking && a.enable(13), E.dithering && a.enable(14), E.transmission && a.enable(15), E.sheen && a.enable(16), E.opaque && a.enable(17), E.pointsUvs && a.enable(18), E.decodeVideoTexture && a.enable(19), E.decodeVideoTextureEmissive && a.enable(20), E.alphaToCoverage && a.enable(21), b.push(a.mask);
  }
  function v(b) {
    const E = g[b.type];
    let D;
    if (E) {
      const k = Je[E];
      D = Sh.clone(k.uniforms);
    } else
      D = b.uniforms;
    return D;
  }
  function A(b, E) {
    let D;
    for (let k = 0, Y = h.length; k < Y; k++) {
      const J = h[k];
      if (J.cacheKey === E) {
        D = J, ++D.usedTimes;
        break;
      }
    }
    return D === void 0 && (D = new Fm(i, E, b, s), h.push(D)), D;
  }
  function w(b) {
    if (--b.usedTimes === 0) {
      const E = h.indexOf(b);
      h[E] = h[h.length - 1], h.pop(), b.destroy();
    }
  }
  function R(b) {
    c.remove(b);
  }
  function P() {
    c.dispose();
  }
  return {
    getParameters: m,
    getProgramCacheKey: d,
    getUniforms: v,
    acquireProgram: A,
    releaseProgram: w,
    releaseShaderCache: R,
    // Exposed for resource monitoring & error feedback via renderer.info:
    programs: h,
    dispose: P
  };
}
function Hm() {
  let i = /* @__PURE__ */ new WeakMap();
  function t(o) {
    return i.has(o);
  }
  function e(o) {
    let a = i.get(o);
    return a === void 0 && (a = {}, i.set(o, a)), a;
  }
  function n(o) {
    i.delete(o);
  }
  function r(o, a, c) {
    i.get(o)[a] = c;
  }
  function s() {
    i = /* @__PURE__ */ new WeakMap();
  }
  return {
    has: t,
    get: e,
    remove: n,
    update: r,
    dispose: s
  };
}
function Vm(i, t) {
  return i.groupOrder !== t.groupOrder ? i.groupOrder - t.groupOrder : i.renderOrder !== t.renderOrder ? i.renderOrder - t.renderOrder : i.material.id !== t.material.id ? i.material.id - t.material.id : i.z !== t.z ? i.z - t.z : i.id - t.id;
}
function lc(i, t) {
  return i.groupOrder !== t.groupOrder ? i.groupOrder - t.groupOrder : i.renderOrder !== t.renderOrder ? i.renderOrder - t.renderOrder : i.z !== t.z ? t.z - i.z : i.id - t.id;
}
function hc() {
  const i = [];
  let t = 0;
  const e = [], n = [], r = [];
  function s() {
    t = 0, e.length = 0, n.length = 0, r.length = 0;
  }
  function o(u, f, p, g, x, m) {
    let d = i[t];
    return d === void 0 ? (d = {
      id: u.id,
      object: u,
      geometry: f,
      material: p,
      groupOrder: g,
      renderOrder: u.renderOrder,
      z: x,
      group: m
    }, i[t] = d) : (d.id = u.id, d.object = u, d.geometry = f, d.material = p, d.groupOrder = g, d.renderOrder = u.renderOrder, d.z = x, d.group = m), t++, d;
  }
  function a(u, f, p, g, x, m) {
    const d = o(u, f, p, g, x, m);
    p.transmission > 0 ? n.push(d) : p.transparent === !0 ? r.push(d) : e.push(d);
  }
  function c(u, f, p, g, x, m) {
    const d = o(u, f, p, g, x, m);
    p.transmission > 0 ? n.unshift(d) : p.transparent === !0 ? r.unshift(d) : e.unshift(d);
  }
  function l(u, f) {
    e.length > 1 && e.sort(u || Vm), n.length > 1 && n.sort(f || lc), r.length > 1 && r.sort(f || lc);
  }
  function h() {
    for (let u = t, f = i.length; u < f; u++) {
      const p = i[u];
      if (p.id === null) break;
      p.id = null, p.object = null, p.geometry = null, p.material = null, p.group = null;
    }
  }
  return {
    opaque: e,
    transmissive: n,
    transparent: r,
    init: s,
    push: a,
    unshift: c,
    finish: h,
    sort: l
  };
}
function Gm() {
  let i = /* @__PURE__ */ new WeakMap();
  function t(n, r) {
    const s = i.get(n);
    let o;
    return s === void 0 ? (o = new hc(), i.set(n, [o])) : r >= s.length ? (o = new hc(), s.push(o)) : o = s[r], o;
  }
  function e() {
    i = /* @__PURE__ */ new WeakMap();
  }
  return {
    get: t,
    dispose: e
  };
}
function Wm() {
  const i = {};
  return {
    get: function(t) {
      if (i[t.id] !== void 0)
        return i[t.id];
      let e;
      switch (t.type) {
        case "DirectionalLight":
          e = {
            direction: new U(),
            color: new Xt()
          };
          break;
        case "SpotLight":
          e = {
            position: new U(),
            direction: new U(),
            color: new Xt(),
            distance: 0,
            coneCos: 0,
            penumbraCos: 0,
            decay: 0
          };
          break;
        case "PointLight":
          e = {
            position: new U(),
            color: new Xt(),
            distance: 0,
            decay: 0
          };
          break;
        case "HemisphereLight":
          e = {
            direction: new U(),
            skyColor: new Xt(),
            groundColor: new Xt()
          };
          break;
        case "RectAreaLight":
          e = {
            color: new Xt(),
            position: new U(),
            halfWidth: new U(),
            halfHeight: new U()
          };
          break;
      }
      return i[t.id] = e, e;
    }
  };
}
function Xm() {
  const i = {};
  return {
    get: function(t) {
      if (i[t.id] !== void 0)
        return i[t.id];
      let e;
      switch (t.type) {
        case "DirectionalLight":
          e = {
            shadowIntensity: 1,
            shadowBias: 0,
            shadowNormalBias: 0,
            shadowRadius: 1,
            shadowMapSize: new ht()
          };
          break;
        case "SpotLight":
          e = {
            shadowIntensity: 1,
            shadowBias: 0,
            shadowNormalBias: 0,
            shadowRadius: 1,
            shadowMapSize: new ht()
          };
          break;
        case "PointLight":
          e = {
            shadowIntensity: 1,
            shadowBias: 0,
            shadowNormalBias: 0,
            shadowRadius: 1,
            shadowMapSize: new ht(),
            shadowCameraNear: 1,
            shadowCameraFar: 1e3
          };
          break;
      }
      return i[t.id] = e, e;
    }
  };
}
let qm = 0;
function Ym(i, t) {
  return (t.castShadow ? 2 : 0) - (i.castShadow ? 2 : 0) + (t.map ? 1 : 0) - (i.map ? 1 : 0);
}
function Km(i) {
  const t = new Wm(), e = Xm(), n = {
    version: 0,
    hash: {
      directionalLength: -1,
      pointLength: -1,
      spotLength: -1,
      rectAreaLength: -1,
      hemiLength: -1,
      numDirectionalShadows: -1,
      numPointShadows: -1,
      numSpotShadows: -1,
      numSpotMaps: -1,
      numLightProbes: -1
    },
    ambient: [0, 0, 0],
    probe: [],
    directional: [],
    directionalShadow: [],
    directionalShadowMap: [],
    directionalShadowMatrix: [],
    spot: [],
    spotLightMap: [],
    spotShadow: [],
    spotShadowMap: [],
    spotLightMatrix: [],
    rectArea: [],
    rectAreaLTC1: null,
    rectAreaLTC2: null,
    point: [],
    pointShadow: [],
    pointShadowMap: [],
    pointShadowMatrix: [],
    hemi: [],
    numSpotLightShadowsWithMaps: 0,
    numLightProbes: 0
  };
  for (let l = 0; l < 9; l++) n.probe.push(new U());
  const r = new U(), s = new $t(), o = new $t();
  function a(l) {
    let h = 0, u = 0, f = 0;
    for (let b = 0; b < 9; b++) n.probe[b].set(0, 0, 0);
    let p = 0, g = 0, x = 0, m = 0, d = 0, S = 0, y = 0, v = 0, A = 0, w = 0, R = 0;
    l.sort(Ym);
    for (let b = 0, E = l.length; b < E; b++) {
      const D = l[b], k = D.color, Y = D.intensity, J = D.distance, tt = D.shadow && D.shadow.map ? D.shadow.map.texture : null;
      if (D.isAmbientLight)
        h += k.r * Y, u += k.g * Y, f += k.b * Y;
      else if (D.isLightProbe) {
        for (let Q = 0; Q < 9; Q++)
          n.probe[Q].addScaledVector(D.sh.coefficients[Q], Y);
        R++;
      } else if (D.isDirectionalLight) {
        const Q = t.get(D);
        if (Q.color.copy(D.color).multiplyScalar(D.intensity), D.castShadow) {
          const st = D.shadow, B = e.get(D);
          B.shadowIntensity = st.intensity, B.shadowBias = st.bias, B.shadowNormalBias = st.normalBias, B.shadowRadius = st.radius, B.shadowMapSize = st.mapSize, n.directionalShadow[p] = B, n.directionalShadowMap[p] = tt, n.directionalShadowMatrix[p] = D.shadow.matrix, S++;
        }
        n.directional[p] = Q, p++;
      } else if (D.isSpotLight) {
        const Q = t.get(D);
        Q.position.setFromMatrixPosition(D.matrixWorld), Q.color.copy(k).multiplyScalar(Y), Q.distance = J, Q.coneCos = Math.cos(D.angle), Q.penumbraCos = Math.cos(D.angle * (1 - D.penumbra)), Q.decay = D.decay, n.spot[x] = Q;
        const st = D.shadow;
        if (D.map && (n.spotLightMap[A] = D.map, A++, st.updateMatrices(D), D.castShadow && w++), n.spotLightMatrix[x] = st.matrix, D.castShadow) {
          const B = e.get(D);
          B.shadowIntensity = st.intensity, B.shadowBias = st.bias, B.shadowNormalBias = st.normalBias, B.shadowRadius = st.radius, B.shadowMapSize = st.mapSize, n.spotShadow[x] = B, n.spotShadowMap[x] = tt, v++;
        }
        x++;
      } else if (D.isRectAreaLight) {
        const Q = t.get(D);
        Q.color.copy(k).multiplyScalar(Y), Q.halfWidth.set(D.width * 0.5, 0, 0), Q.halfHeight.set(0, D.height * 0.5, 0), n.rectArea[m] = Q, m++;
      } else if (D.isPointLight) {
        const Q = t.get(D);
        if (Q.color.copy(D.color).multiplyScalar(D.intensity), Q.distance = D.distance, Q.decay = D.decay, D.castShadow) {
          const st = D.shadow, B = e.get(D);
          B.shadowIntensity = st.intensity, B.shadowBias = st.bias, B.shadowNormalBias = st.normalBias, B.shadowRadius = st.radius, B.shadowMapSize = st.mapSize, B.shadowCameraNear = st.camera.near, B.shadowCameraFar = st.camera.far, n.pointShadow[g] = B, n.pointShadowMap[g] = tt, n.pointShadowMatrix[g] = D.shadow.matrix, y++;
        }
        n.point[g] = Q, g++;
      } else if (D.isHemisphereLight) {
        const Q = t.get(D);
        Q.skyColor.copy(D.color).multiplyScalar(Y), Q.groundColor.copy(D.groundColor).multiplyScalar(Y), n.hemi[d] = Q, d++;
      }
    }
    m > 0 && (i.has("OES_texture_float_linear") === !0 ? (n.rectAreaLTC1 = gt.LTC_FLOAT_1, n.rectAreaLTC2 = gt.LTC_FLOAT_2) : (n.rectAreaLTC1 = gt.LTC_HALF_1, n.rectAreaLTC2 = gt.LTC_HALF_2)), n.ambient[0] = h, n.ambient[1] = u, n.ambient[2] = f;
    const P = n.hash;
    (P.directionalLength !== p || P.pointLength !== g || P.spotLength !== x || P.rectAreaLength !== m || P.hemiLength !== d || P.numDirectionalShadows !== S || P.numPointShadows !== y || P.numSpotShadows !== v || P.numSpotMaps !== A || P.numLightProbes !== R) && (n.directional.length = p, n.spot.length = x, n.rectArea.length = m, n.point.length = g, n.hemi.length = d, n.directionalShadow.length = S, n.directionalShadowMap.length = S, n.pointShadow.length = y, n.pointShadowMap.length = y, n.spotShadow.length = v, n.spotShadowMap.length = v, n.directionalShadowMatrix.length = S, n.pointShadowMatrix.length = y, n.spotLightMatrix.length = v + A - w, n.spotLightMap.length = A, n.numSpotLightShadowsWithMaps = w, n.numLightProbes = R, P.directionalLength = p, P.pointLength = g, P.spotLength = x, P.rectAreaLength = m, P.hemiLength = d, P.numDirectionalShadows = S, P.numPointShadows = y, P.numSpotShadows = v, P.numSpotMaps = A, P.numLightProbes = R, n.version = qm++);
  }
  function c(l, h) {
    let u = 0, f = 0, p = 0, g = 0, x = 0;
    const m = h.matrixWorldInverse;
    for (let d = 0, S = l.length; d < S; d++) {
      const y = l[d];
      if (y.isDirectionalLight) {
        const v = n.directional[u];
        v.direction.setFromMatrixPosition(y.matrixWorld), r.setFromMatrixPosition(y.target.matrixWorld), v.direction.sub(r), v.direction.transformDirection(m), u++;
      } else if (y.isSpotLight) {
        const v = n.spot[p];
        v.position.setFromMatrixPosition(y.matrixWorld), v.position.applyMatrix4(m), v.direction.setFromMatrixPosition(y.matrixWorld), r.setFromMatrixPosition(y.target.matrixWorld), v.direction.sub(r), v.direction.transformDirection(m), p++;
      } else if (y.isRectAreaLight) {
        const v = n.rectArea[g];
        v.position.setFromMatrixPosition(y.matrixWorld), v.position.applyMatrix4(m), o.identity(), s.copy(y.matrixWorld), s.premultiply(m), o.extractRotation(s), v.halfWidth.set(y.width * 0.5, 0, 0), v.halfHeight.set(0, y.height * 0.5, 0), v.halfWidth.applyMatrix4(o), v.halfHeight.applyMatrix4(o), g++;
      } else if (y.isPointLight) {
        const v = n.point[f];
        v.position.setFromMatrixPosition(y.matrixWorld), v.position.applyMatrix4(m), f++;
      } else if (y.isHemisphereLight) {
        const v = n.hemi[x];
        v.direction.setFromMatrixPosition(y.matrixWorld), v.direction.transformDirection(m), x++;
      }
    }
  }
  return {
    setup: a,
    setupView: c,
    state: n
  };
}
function uc(i) {
  const t = new Km(i), e = [], n = [];
  function r(h) {
    l.camera = h, e.length = 0, n.length = 0;
  }
  function s(h) {
    e.push(h);
  }
  function o(h) {
    n.push(h);
  }
  function a() {
    t.setup(e);
  }
  function c(h) {
    t.setupView(e, h);
  }
  const l = {
    lightsArray: e,
    shadowsArray: n,
    camera: null,
    lights: t,
    transmissionRenderTarget: {}
  };
  return {
    init: r,
    state: l,
    setupLights: a,
    setupLightsView: c,
    pushLight: s,
    pushShadow: o
  };
}
function Zm(i) {
  let t = /* @__PURE__ */ new WeakMap();
  function e(r, s = 0) {
    const o = t.get(r);
    let a;
    return o === void 0 ? (a = new uc(i), t.set(r, [a])) : s >= o.length ? (a = new uc(i), o.push(a)) : a = o[s], a;
  }
  function n() {
    t = /* @__PURE__ */ new WeakMap();
  }
  return {
    get: e,
    dispose: n
  };
}
const jm = `void main() {
	gl_Position = vec4( position, 1.0 );
}`, Jm = `uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;
function $m(i, t, e) {
  let n = new zo();
  const r = new ht(), s = new ht(), o = new ae(), a = new du({ depthPacking: ql }), c = new pu(), l = {}, h = e.maxTextureSize, u = { [An]: Ae, [Ae]: An, [Fe]: Fe }, f = new Ge({
    defines: {
      VSM_SAMPLES: 8
    },
    uniforms: {
      shadow_pass: { value: null },
      resolution: { value: new ht() },
      radius: { value: 4 }
    },
    vertexShader: jm,
    fragmentShader: Jm
  }), p = f.clone();
  p.defines.HORIZONTAL_PASS = 1;
  const g = new Re();
  g.setAttribute(
    "position",
    new Ve(
      new Float32Array([-1, -1, 0.5, 3, -1, 0.5, -1, 3, 0.5]),
      3
    )
  );
  const x = new xe(g, f), m = this;
  this.enabled = !1, this.autoUpdate = !0, this.needsUpdate = !1, this.type = Mc;
  let d = this.type;
  this.render = function(w, R, P) {
    if (m.enabled === !1 || m.autoUpdate === !1 && m.needsUpdate === !1 || w.length === 0) return;
    const b = i.getRenderTarget(), E = i.getActiveCubeFace(), D = i.getActiveMipmapLevel(), k = i.state;
    k.setBlending(Tn), k.buffers.depth.getReversed() === !0 ? k.buffers.color.setClear(0, 0, 0, 0) : k.buffers.color.setClear(1, 1, 1, 1), k.buffers.depth.setTest(!0), k.setScissorTest(!1);
    const Y = d !== un && this.type === un, J = d === un && this.type !== un;
    for (let tt = 0, Q = w.length; tt < Q; tt++) {
      const st = w[tt], B = st.shadow;
      if (B === void 0) {
        console.warn("THREE.WebGLShadowMap:", st, "has no shadow.");
        continue;
      }
      if (B.autoUpdate === !1 && B.needsUpdate === !1) continue;
      r.copy(B.mapSize);
      const ft = B.getFrameExtents();
      if (r.multiply(ft), s.copy(B.mapSize), (r.x > h || r.y > h) && (r.x > h && (s.x = Math.floor(h / ft.x), r.x = s.x * ft.x, B.mapSize.x = s.x), r.y > h && (s.y = Math.floor(h / ft.y), r.y = s.y * ft.y, B.mapSize.y = s.y)), B.map === null || Y === !0 || J === !0) {
        const St = this.type !== un ? { minFilter: Oe, magFilter: Oe } : {};
        B.map !== null && B.map.dispose(), B.map = new mn(r.x, r.y, St), B.map.texture.name = st.name + ".shadowMap", B.camera.updateProjectionMatrix();
      }
      i.setRenderTarget(B.map), i.clear();
      const _t = B.getViewportCount();
      for (let St = 0; St < _t; St++) {
        const Bt = B.getViewport(St);
        o.set(
          s.x * Bt.x,
          s.y * Bt.y,
          s.x * Bt.z,
          s.y * Bt.w
        ), k.viewport(o), B.updateMatrices(st, St), n = B.getFrustum(), v(R, P, B.camera, st, this.type);
      }
      B.isPointLightShadow !== !0 && this.type === un && S(B, P), B.needsUpdate = !1;
    }
    d = this.type, m.needsUpdate = !1, i.setRenderTarget(b, E, D);
  };
  function S(w, R) {
    const P = t.update(x);
    f.defines.VSM_SAMPLES !== w.blurSamples && (f.defines.VSM_SAMPLES = w.blurSamples, p.defines.VSM_SAMPLES = w.blurSamples, f.needsUpdate = !0, p.needsUpdate = !0), w.mapPass === null && (w.mapPass = new mn(r.x, r.y)), f.uniforms.shadow_pass.value = w.map.texture, f.uniforms.resolution.value = w.mapSize, f.uniforms.radius.value = w.radius, i.setRenderTarget(w.mapPass), i.clear(), i.renderBufferDirect(R, null, P, f, x, null), p.uniforms.shadow_pass.value = w.mapPass.texture, p.uniforms.resolution.value = w.mapSize, p.uniforms.radius.value = w.radius, i.setRenderTarget(w.map), i.clear(), i.renderBufferDirect(R, null, P, p, x, null);
  }
  function y(w, R, P, b) {
    let E = null;
    const D = P.isPointLight === !0 ? w.customDistanceMaterial : w.customDepthMaterial;
    if (D !== void 0)
      E = D;
    else if (E = P.isPointLight === !0 ? c : a, i.localClippingEnabled && R.clipShadows === !0 && Array.isArray(R.clippingPlanes) && R.clippingPlanes.length !== 0 || R.displacementMap && R.displacementScale !== 0 || R.alphaMap && R.alphaTest > 0 || R.map && R.alphaTest > 0 || R.alphaToCoverage === !0) {
      const k = E.uuid, Y = R.uuid;
      let J = l[k];
      J === void 0 && (J = {}, l[k] = J);
      let tt = J[Y];
      tt === void 0 && (tt = E.clone(), J[Y] = tt, R.addEventListener("dispose", A)), E = tt;
    }
    if (E.visible = R.visible, E.wireframe = R.wireframe, b === un ? E.side = R.shadowSide !== null ? R.shadowSide : R.side : E.side = R.shadowSide !== null ? R.shadowSide : u[R.side], E.alphaMap = R.alphaMap, E.alphaTest = R.alphaToCoverage === !0 ? 0.5 : R.alphaTest, E.map = R.map, E.clipShadows = R.clipShadows, E.clippingPlanes = R.clippingPlanes, E.clipIntersection = R.clipIntersection, E.displacementMap = R.displacementMap, E.displacementScale = R.displacementScale, E.displacementBias = R.displacementBias, E.wireframeLinewidth = R.wireframeLinewidth, E.linewidth = R.linewidth, P.isPointLight === !0 && E.isMeshDistanceMaterial === !0) {
      const k = i.properties.get(E);
      k.light = P;
    }
    return E;
  }
  function v(w, R, P, b, E) {
    if (w.visible === !1) return;
    if (w.layers.test(R.layers) && (w.isMesh || w.isLine || w.isPoints) && (w.castShadow || w.receiveShadow && E === un) && (!w.frustumCulled || n.intersectsObject(w))) {
      w.modelViewMatrix.multiplyMatrices(P.matrixWorldInverse, w.matrixWorld);
      const Y = t.update(w), J = w.material;
      if (Array.isArray(J)) {
        const tt = Y.groups;
        for (let Q = 0, st = tt.length; Q < st; Q++) {
          const B = tt[Q], ft = J[B.materialIndex];
          if (ft && ft.visible) {
            const _t = y(w, ft, b, E);
            w.onBeforeShadow(i, w, R, P, Y, _t, B), i.renderBufferDirect(P, null, Y, _t, w, B), w.onAfterShadow(i, w, R, P, Y, _t, B);
          }
        }
      } else if (J.visible) {
        const tt = y(w, J, b, E);
        w.onBeforeShadow(i, w, R, P, Y, tt, null), i.renderBufferDirect(P, null, Y, tt, w, null), w.onAfterShadow(i, w, R, P, Y, tt, null);
      }
    }
    const k = w.children;
    for (let Y = 0, J = k.length; Y < J; Y++)
      v(k[Y], R, P, b, E);
  }
  function A(w) {
    w.target.removeEventListener("dispose", A);
    for (const P in l) {
      const b = l[P], E = w.target.uuid;
      E in b && (b[E].dispose(), delete b[E]);
    }
  }
}
const Qm = {
  [Is]: Us,
  [Ns]: Bs,
  [Fs]: zs,
  [_i]: Os,
  [Us]: Is,
  [Bs]: Ns,
  [zs]: Fs,
  [Os]: _i
};
function tg(i, t) {
  function e() {
    let F = !1;
    const ut = new ae();
    let mt = null;
    const At = new ae(0, 0, 0, 0);
    return {
      setMask: function(ct) {
        mt !== ct && !F && (i.colorMask(ct, ct, ct, ct), mt = ct);
      },
      setLocked: function(ct) {
        F = ct;
      },
      setClear: function(ct, it, Pt, zt, se) {
        se === !0 && (ct *= zt, it *= zt, Pt *= zt), ut.set(ct, it, Pt, zt), At.equals(ut) === !1 && (i.clearColor(ct, it, Pt, zt), At.copy(ut));
      },
      reset: function() {
        F = !1, mt = null, At.set(-1, 0, 0, 0);
      }
    };
  }
  function n() {
    let F = !1, ut = !1, mt = null, At = null, ct = null;
    return {
      setReversed: function(it) {
        if (ut !== it) {
          const Pt = t.get("EXT_clip_control");
          it ? Pt.clipControlEXT(Pt.LOWER_LEFT_EXT, Pt.ZERO_TO_ONE_EXT) : Pt.clipControlEXT(Pt.LOWER_LEFT_EXT, Pt.NEGATIVE_ONE_TO_ONE_EXT), ut = it;
          const zt = ct;
          ct = null, this.setClear(zt);
        }
      },
      getReversed: function() {
        return ut;
      },
      setTest: function(it) {
        it ? et(i.DEPTH_TEST) : yt(i.DEPTH_TEST);
      },
      setMask: function(it) {
        mt !== it && !F && (i.depthMask(it), mt = it);
      },
      setFunc: function(it) {
        if (ut && (it = Qm[it]), At !== it) {
          switch (it) {
            case Is:
              i.depthFunc(i.NEVER);
              break;
            case Us:
              i.depthFunc(i.ALWAYS);
              break;
            case Ns:
              i.depthFunc(i.LESS);
              break;
            case _i:
              i.depthFunc(i.LEQUAL);
              break;
            case Fs:
              i.depthFunc(i.EQUAL);
              break;
            case Os:
              i.depthFunc(i.GEQUAL);
              break;
            case Bs:
              i.depthFunc(i.GREATER);
              break;
            case zs:
              i.depthFunc(i.NOTEQUAL);
              break;
            default:
              i.depthFunc(i.LEQUAL);
          }
          At = it;
        }
      },
      setLocked: function(it) {
        F = it;
      },
      setClear: function(it) {
        ct !== it && (ut && (it = 1 - it), i.clearDepth(it), ct = it);
      },
      reset: function() {
        F = !1, mt = null, At = null, ct = null, ut = !1;
      }
    };
  }
  function r() {
    let F = !1, ut = null, mt = null, At = null, ct = null, it = null, Pt = null, zt = null, se = null;
    return {
      setTest: function(Jt) {
        F || (Jt ? et(i.STENCIL_TEST) : yt(i.STENCIL_TEST));
      },
      setMask: function(Jt) {
        ut !== Jt && !F && (i.stencilMask(Jt), ut = Jt);
      },
      setFunc: function(Jt, sn, Ze) {
        (mt !== Jt || At !== sn || ct !== Ze) && (i.stencilFunc(Jt, sn, Ze), mt = Jt, At = sn, ct = Ze);
      },
      setOp: function(Jt, sn, Ze) {
        (it !== Jt || Pt !== sn || zt !== Ze) && (i.stencilOp(Jt, sn, Ze), it = Jt, Pt = sn, zt = Ze);
      },
      setLocked: function(Jt) {
        F = Jt;
      },
      setClear: function(Jt) {
        se !== Jt && (i.clearStencil(Jt), se = Jt);
      },
      reset: function() {
        F = !1, ut = null, mt = null, At = null, ct = null, it = null, Pt = null, zt = null, se = null;
      }
    };
  }
  const s = new e(), o = new n(), a = new r(), c = /* @__PURE__ */ new WeakMap(), l = /* @__PURE__ */ new WeakMap();
  let h = {}, u = {}, f = /* @__PURE__ */ new WeakMap(), p = [], g = null, x = !1, m = null, d = null, S = null, y = null, v = null, A = null, w = null, R = new Xt(0, 0, 0), P = 0, b = !1, E = null, D = null, k = null, Y = null, J = null;
  const tt = i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);
  let Q = !1, st = 0;
  const B = i.getParameter(i.VERSION);
  B.indexOf("WebGL") !== -1 ? (st = parseFloat(/^WebGL (\d)/.exec(B)[1]), Q = st >= 1) : B.indexOf("OpenGL ES") !== -1 && (st = parseFloat(/^OpenGL ES (\d)/.exec(B)[1]), Q = st >= 2);
  let ft = null, _t = {};
  const St = i.getParameter(i.SCISSOR_BOX), Bt = i.getParameter(i.VIEWPORT), qt = new ae().fromArray(St), Kt = new ae().fromArray(Bt);
  function Wt(F, ut, mt, At) {
    const ct = new Uint8Array(4), it = i.createTexture();
    i.bindTexture(F, it), i.texParameteri(F, i.TEXTURE_MIN_FILTER, i.NEAREST), i.texParameteri(F, i.TEXTURE_MAG_FILTER, i.NEAREST);
    for (let Pt = 0; Pt < mt; Pt++)
      F === i.TEXTURE_3D || F === i.TEXTURE_2D_ARRAY ? i.texImage3D(ut, 0, i.RGBA, 1, 1, At, 0, i.RGBA, i.UNSIGNED_BYTE, ct) : i.texImage2D(ut + Pt, 0, i.RGBA, 1, 1, 0, i.RGBA, i.UNSIGNED_BYTE, ct);
    return it;
  }
  const G = {};
  G[i.TEXTURE_2D] = Wt(i.TEXTURE_2D, i.TEXTURE_2D, 1), G[i.TEXTURE_CUBE_MAP] = Wt(i.TEXTURE_CUBE_MAP, i.TEXTURE_CUBE_MAP_POSITIVE_X, 6), G[i.TEXTURE_2D_ARRAY] = Wt(i.TEXTURE_2D_ARRAY, i.TEXTURE_2D_ARRAY, 1, 1), G[i.TEXTURE_3D] = Wt(i.TEXTURE_3D, i.TEXTURE_3D, 1, 1), s.setClear(0, 0, 0, 1), o.setClear(1), a.setClear(0), et(i.DEPTH_TEST), o.setFunc(_i), I(!1), N(oa), et(i.CULL_FACE), rt(Tn);
  function et(F) {
    h[F] !== !0 && (i.enable(F), h[F] = !0);
  }
  function yt(F) {
    h[F] !== !1 && (i.disable(F), h[F] = !1);
  }
  function wt(F, ut) {
    return u[F] !== ut ? (i.bindFramebuffer(F, ut), u[F] = ut, F === i.DRAW_FRAMEBUFFER && (u[i.FRAMEBUFFER] = ut), F === i.FRAMEBUFFER && (u[i.DRAW_FRAMEBUFFER] = ut), !0) : !1;
  }
  function Rt(F, ut) {
    let mt = p, At = !1;
    if (F) {
      mt = f.get(ut), mt === void 0 && (mt = [], f.set(ut, mt));
      const ct = F.textures;
      if (mt.length !== ct.length || mt[0] !== i.COLOR_ATTACHMENT0) {
        for (let it = 0, Pt = ct.length; it < Pt; it++)
          mt[it] = i.COLOR_ATTACHMENT0 + it;
        mt.length = ct.length, At = !0;
      }
    } else
      mt[0] !== i.BACK && (mt[0] = i.BACK, At = !0);
    At && i.drawBuffers(mt);
  }
  function Ot(F) {
    return g !== F ? (i.useProgram(F), g = F, !0) : !1;
  }
  const Qt = {
    [On]: i.FUNC_ADD,
    [vl]: i.FUNC_SUBTRACT,
    [xl]: i.FUNC_REVERSE_SUBTRACT
  };
  Qt[Ml] = i.MIN, Qt[yl] = i.MAX;
  const C = {
    [Sl]: i.ZERO,
    [El]: i.ONE,
    [bl]: i.SRC_COLOR,
    [Ds]: i.SRC_ALPHA,
    [Pl]: i.SRC_ALPHA_SATURATE,
    [Rl]: i.DST_COLOR,
    [wl]: i.DST_ALPHA,
    [Tl]: i.ONE_MINUS_SRC_COLOR,
    [Ls]: i.ONE_MINUS_SRC_ALPHA,
    [Cl]: i.ONE_MINUS_DST_COLOR,
    [Al]: i.ONE_MINUS_DST_ALPHA,
    [Dl]: i.CONSTANT_COLOR,
    [Ll]: i.ONE_MINUS_CONSTANT_COLOR,
    [Il]: i.CONSTANT_ALPHA,
    [Ul]: i.ONE_MINUS_CONSTANT_ALPHA
  };
  function rt(F, ut, mt, At, ct, it, Pt, zt, se, Jt) {
    if (F === Tn) {
      x === !0 && (yt(i.BLEND), x = !1);
      return;
    }
    if (x === !1 && (et(i.BLEND), x = !0), F !== _l) {
      if (F !== m || Jt !== b) {
        if ((d !== On || v !== On) && (i.blendEquation(i.FUNC_ADD), d = On, v = On), Jt)
          switch (F) {
            case mi:
              i.blendFuncSeparate(i.ONE, i.ONE_MINUS_SRC_ALPHA, i.ONE, i.ONE_MINUS_SRC_ALPHA);
              break;
            case aa:
              i.blendFunc(i.ONE, i.ONE);
              break;
            case ca:
              i.blendFuncSeparate(i.ZERO, i.ONE_MINUS_SRC_COLOR, i.ZERO, i.ONE);
              break;
            case la:
              i.blendFuncSeparate(i.DST_COLOR, i.ONE_MINUS_SRC_ALPHA, i.ZERO, i.ONE);
              break;
            default:
              console.error("THREE.WebGLState: Invalid blending: ", F);
              break;
          }
        else
          switch (F) {
            case mi:
              i.blendFuncSeparate(i.SRC_ALPHA, i.ONE_MINUS_SRC_ALPHA, i.ONE, i.ONE_MINUS_SRC_ALPHA);
              break;
            case aa:
              i.blendFuncSeparate(i.SRC_ALPHA, i.ONE, i.ONE, i.ONE);
              break;
            case ca:
              console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");
              break;
            case la:
              console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");
              break;
            default:
              console.error("THREE.WebGLState: Invalid blending: ", F);
              break;
          }
        S = null, y = null, A = null, w = null, R.set(0, 0, 0), P = 0, m = F, b = Jt;
      }
      return;
    }
    ct = ct || ut, it = it || mt, Pt = Pt || At, (ut !== d || ct !== v) && (i.blendEquationSeparate(Qt[ut], Qt[ct]), d = ut, v = ct), (mt !== S || At !== y || it !== A || Pt !== w) && (i.blendFuncSeparate(C[mt], C[At], C[it], C[Pt]), S = mt, y = At, A = it, w = Pt), (zt.equals(R) === !1 || se !== P) && (i.blendColor(zt.r, zt.g, zt.b, se), R.copy(zt), P = se), m = F, b = !1;
  }
  function nt(F, ut) {
    F.side === Fe ? yt(i.CULL_FACE) : et(i.CULL_FACE);
    let mt = F.side === Ae;
    ut && (mt = !mt), I(mt), F.blending === mi && F.transparent === !1 ? rt(Tn) : rt(F.blending, F.blendEquation, F.blendSrc, F.blendDst, F.blendEquationAlpha, F.blendSrcAlpha, F.blendDstAlpha, F.blendColor, F.blendAlpha, F.premultipliedAlpha), o.setFunc(F.depthFunc), o.setTest(F.depthTest), o.setMask(F.depthWrite), s.setMask(F.colorWrite);
    const At = F.stencilWrite;
    a.setTest(At), At && (a.setMask(F.stencilWriteMask), a.setFunc(F.stencilFunc, F.stencilRef, F.stencilFuncMask), a.setOp(F.stencilFail, F.stencilZFail, F.stencilZPass)), K(F.polygonOffset, F.polygonOffsetFactor, F.polygonOffsetUnits), F.alphaToCoverage === !0 ? et(i.SAMPLE_ALPHA_TO_COVERAGE) : yt(i.SAMPLE_ALPHA_TO_COVERAGE);
  }
  function I(F) {
    E !== F && (F ? i.frontFace(i.CW) : i.frontFace(i.CCW), E = F);
  }
  function N(F) {
    F !== pl ? (et(i.CULL_FACE), F !== D && (F === oa ? i.cullFace(i.BACK) : F === ml ? i.cullFace(i.FRONT) : i.cullFace(i.FRONT_AND_BACK))) : yt(i.CULL_FACE), D = F;
  }
  function $(F) {
    F !== k && (Q && i.lineWidth(F), k = F);
  }
  function K(F, ut, mt) {
    F ? (et(i.POLYGON_OFFSET_FILL), (Y !== ut || J !== mt) && (i.polygonOffset(ut, mt), Y = ut, J = mt)) : yt(i.POLYGON_OFFSET_FILL);
  }
  function V(F) {
    F ? et(i.SCISSOR_TEST) : yt(i.SCISSOR_TEST);
  }
  function pt(F) {
    F === void 0 && (F = i.TEXTURE0 + tt - 1), ft !== F && (i.activeTexture(F), ft = F);
  }
  function q(F, ut, mt) {
    mt === void 0 && (ft === null ? mt = i.TEXTURE0 + tt - 1 : mt = ft);
    let At = _t[mt];
    At === void 0 && (At = { type: void 0, texture: void 0 }, _t[mt] = At), (At.type !== F || At.texture !== ut) && (ft !== mt && (i.activeTexture(mt), ft = mt), i.bindTexture(F, ut || G[F]), At.type = F, At.texture = ut);
  }
  function M() {
    const F = _t[ft];
    F !== void 0 && F.type !== void 0 && (i.bindTexture(F.type, null), F.type = void 0, F.texture = void 0);
  }
  function _() {
    try {
      i.compressedTexImage2D(...arguments);
    } catch (F) {
      console.error("THREE.WebGLState:", F);
    }
  }
  function L() {
    try {
      i.compressedTexImage3D(...arguments);
    } catch (F) {
      console.error("THREE.WebGLState:", F);
    }
  }
  function W() {
    try {
      i.texSubImage2D(...arguments);
    } catch (F) {
      console.error("THREE.WebGLState:", F);
    }
  }
  function O() {
    try {
      i.texSubImage3D(...arguments);
    } catch (F) {
      console.error("THREE.WebGLState:", F);
    }
  }
  function X() {
    try {
      i.compressedTexSubImage2D(...arguments);
    } catch (F) {
      console.error("THREE.WebGLState:", F);
    }
  }
  function dt() {
    try {
      i.compressedTexSubImage3D(...arguments);
    } catch (F) {
      console.error("THREE.WebGLState:", F);
    }
  }
  function at() {
    try {
      i.texStorage2D(...arguments);
    } catch (F) {
      console.error("THREE.WebGLState:", F);
    }
  }
  function Et() {
    try {
      i.texStorage3D(...arguments);
    } catch (F) {
      console.error("THREE.WebGLState:", F);
    }
  }
  function Tt() {
    try {
      i.texImage2D(...arguments);
    } catch (F) {
      console.error("THREE.WebGLState:", F);
    }
  }
  function ot() {
    try {
      i.texImage3D(...arguments);
    } catch (F) {
      console.error("THREE.WebGLState:", F);
    }
  }
  function vt(F) {
    qt.equals(F) === !1 && (i.scissor(F.x, F.y, F.z, F.w), qt.copy(F));
  }
  function Nt(F) {
    Kt.equals(F) === !1 && (i.viewport(F.x, F.y, F.z, F.w), Kt.copy(F));
  }
  function Dt(F, ut) {
    let mt = l.get(ut);
    mt === void 0 && (mt = /* @__PURE__ */ new WeakMap(), l.set(ut, mt));
    let At = mt.get(F);
    At === void 0 && (At = i.getUniformBlockIndex(ut, F.name), mt.set(F, At));
  }
  function xt(F, ut) {
    const At = l.get(ut).get(F);
    c.get(ut) !== At && (i.uniformBlockBinding(ut, At, F.__bindingPointIndex), c.set(ut, At));
  }
  function kt() {
    i.disable(i.BLEND), i.disable(i.CULL_FACE), i.disable(i.DEPTH_TEST), i.disable(i.POLYGON_OFFSET_FILL), i.disable(i.SCISSOR_TEST), i.disable(i.STENCIL_TEST), i.disable(i.SAMPLE_ALPHA_TO_COVERAGE), i.blendEquation(i.FUNC_ADD), i.blendFunc(i.ONE, i.ZERO), i.blendFuncSeparate(i.ONE, i.ZERO, i.ONE, i.ZERO), i.blendColor(0, 0, 0, 0), i.colorMask(!0, !0, !0, !0), i.clearColor(0, 0, 0, 0), i.depthMask(!0), i.depthFunc(i.LESS), o.setReversed(!1), i.clearDepth(1), i.stencilMask(4294967295), i.stencilFunc(i.ALWAYS, 0, 4294967295), i.stencilOp(i.KEEP, i.KEEP, i.KEEP), i.clearStencil(0), i.cullFace(i.BACK), i.frontFace(i.CCW), i.polygonOffset(0, 0), i.activeTexture(i.TEXTURE0), i.bindFramebuffer(i.FRAMEBUFFER, null), i.bindFramebuffer(i.DRAW_FRAMEBUFFER, null), i.bindFramebuffer(i.READ_FRAMEBUFFER, null), i.useProgram(null), i.lineWidth(1), i.scissor(0, 0, i.canvas.width, i.canvas.height), i.viewport(0, 0, i.canvas.width, i.canvas.height), h = {}, ft = null, _t = {}, u = {}, f = /* @__PURE__ */ new WeakMap(), p = [], g = null, x = !1, m = null, d = null, S = null, y = null, v = null, A = null, w = null, R = new Xt(0, 0, 0), P = 0, b = !1, E = null, D = null, k = null, Y = null, J = null, qt.set(0, 0, i.canvas.width, i.canvas.height), Kt.set(0, 0, i.canvas.width, i.canvas.height), s.reset(), o.reset(), a.reset();
  }
  return {
    buffers: {
      color: s,
      depth: o,
      stencil: a
    },
    enable: et,
    disable: yt,
    bindFramebuffer: wt,
    drawBuffers: Rt,
    useProgram: Ot,
    setBlending: rt,
    setMaterial: nt,
    setFlipSided: I,
    setCullFace: N,
    setLineWidth: $,
    setPolygonOffset: K,
    setScissorTest: V,
    activeTexture: pt,
    bindTexture: q,
    unbindTexture: M,
    compressedTexImage2D: _,
    compressedTexImage3D: L,
    texImage2D: Tt,
    texImage3D: ot,
    updateUBOMapping: Dt,
    uniformBlockBinding: xt,
    texStorage2D: at,
    texStorage3D: Et,
    texSubImage2D: W,
    texSubImage3D: O,
    compressedTexSubImage2D: X,
    compressedTexSubImage3D: dt,
    scissor: vt,
    viewport: Nt,
    reset: kt
  };
}
function eg(i, t, e, n, r, s, o) {
  const a = t.has("WEBGL_multisampled_render_to_texture") ? t.get("WEBGL_multisampled_render_to_texture") : null, c = typeof navigator > "u" ? !1 : /OculusBrowser/g.test(navigator.userAgent), l = new ht(), h = /* @__PURE__ */ new WeakMap();
  let u;
  const f = /* @__PURE__ */ new WeakMap();
  let p = !1;
  try {
    p = typeof OffscreenCanvas < "u" && new OffscreenCanvas(1, 1).getContext("2d") !== null;
  } catch {
  }
  function g(M, _) {
    return p ? (
      // eslint-disable-next-line compat/compat
      new OffscreenCanvas(M, _)
    ) : Gi("canvas");
  }
  function x(M, _, L) {
    let W = 1;
    const O = q(M);
    if ((O.width > L || O.height > L) && (W = L / Math.max(O.width, O.height)), W < 1)
      if (typeof HTMLImageElement < "u" && M instanceof HTMLImageElement || typeof HTMLCanvasElement < "u" && M instanceof HTMLCanvasElement || typeof ImageBitmap < "u" && M instanceof ImageBitmap || typeof VideoFrame < "u" && M instanceof VideoFrame) {
        const X = Math.floor(W * O.width), dt = Math.floor(W * O.height);
        u === void 0 && (u = g(X, dt));
        const at = _ ? g(X, dt) : u;
        return at.width = X, at.height = dt, at.getContext("2d").drawImage(M, 0, 0, X, dt), console.warn("THREE.WebGLRenderer: Texture has been resized from (" + O.width + "x" + O.height + ") to (" + X + "x" + dt + ")."), at;
      } else
        return "data" in M && console.warn("THREE.WebGLRenderer: Image in DataTexture is too big (" + O.width + "x" + O.height + ")."), M;
    return M;
  }
  function m(M) {
    return M.generateMipmaps;
  }
  function d(M) {
    i.generateMipmap(M);
  }
  function S(M) {
    return M.isWebGLCubeRenderTarget ? i.TEXTURE_CUBE_MAP : M.isWebGL3DRenderTarget ? i.TEXTURE_3D : M.isWebGLArrayRenderTarget || M.isCompressedArrayTexture ? i.TEXTURE_2D_ARRAY : i.TEXTURE_2D;
  }
  function y(M, _, L, W, O = !1) {
    if (M !== null) {
      if (i[M] !== void 0) return i[M];
      console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '" + M + "'");
    }
    let X = _;
    if (_ === i.RED && (L === i.FLOAT && (X = i.R32F), L === i.HALF_FLOAT && (X = i.R16F), L === i.UNSIGNED_BYTE && (X = i.R8)), _ === i.RED_INTEGER && (L === i.UNSIGNED_BYTE && (X = i.R8UI), L === i.UNSIGNED_SHORT && (X = i.R16UI), L === i.UNSIGNED_INT && (X = i.R32UI), L === i.BYTE && (X = i.R8I), L === i.SHORT && (X = i.R16I), L === i.INT && (X = i.R32I)), _ === i.RG && (L === i.FLOAT && (X = i.RG32F), L === i.HALF_FLOAT && (X = i.RG16F), L === i.UNSIGNED_BYTE && (X = i.RG8)), _ === i.RG_INTEGER && (L === i.UNSIGNED_BYTE && (X = i.RG8UI), L === i.UNSIGNED_SHORT && (X = i.RG16UI), L === i.UNSIGNED_INT && (X = i.RG32UI), L === i.BYTE && (X = i.RG8I), L === i.SHORT && (X = i.RG16I), L === i.INT && (X = i.RG32I)), _ === i.RGB_INTEGER && (L === i.UNSIGNED_BYTE && (X = i.RGB8UI), L === i.UNSIGNED_SHORT && (X = i.RGB16UI), L === i.UNSIGNED_INT && (X = i.RGB32UI), L === i.BYTE && (X = i.RGB8I), L === i.SHORT && (X = i.RGB16I), L === i.INT && (X = i.RGB32I)), _ === i.RGBA_INTEGER && (L === i.UNSIGNED_BYTE && (X = i.RGBA8UI), L === i.UNSIGNED_SHORT && (X = i.RGBA16UI), L === i.UNSIGNED_INT && (X = i.RGBA32UI), L === i.BYTE && (X = i.RGBA8I), L === i.SHORT && (X = i.RGBA16I), L === i.INT && (X = i.RGBA32I)), _ === i.RGB && (L === i.UNSIGNED_INT_5_9_9_9_REV && (X = i.RGB9_E5), L === i.UNSIGNED_INT_10F_11F_11F_REV && (X = i.R11F_G11F_B10F)), _ === i.RGBA) {
      const dt = O ? Ur : jt.getTransfer(W);
      L === i.FLOAT && (X = i.RGBA32F), L === i.HALF_FLOAT && (X = i.RGBA16F), L === i.UNSIGNED_BYTE && (X = dt === ee ? i.SRGB8_ALPHA8 : i.RGBA8), L === i.UNSIGNED_SHORT_4_4_4_4 && (X = i.RGBA4), L === i.UNSIGNED_SHORT_5_5_5_1 && (X = i.RGB5_A1);
    }
    return (X === i.R16F || X === i.R32F || X === i.RG16F || X === i.RG32F || X === i.RGBA16F || X === i.RGBA32F) && t.get("EXT_color_buffer_float"), X;
  }
  function v(M, _) {
    let L;
    return M ? _ === null || _ === Hn || _ === ki ? L = i.DEPTH24_STENCIL8 : _ === Qe ? L = i.DEPTH32F_STENCIL8 : _ === zi && (L = i.DEPTH24_STENCIL8, console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")) : _ === null || _ === Hn || _ === ki ? L = i.DEPTH_COMPONENT24 : _ === Qe ? L = i.DEPTH_COMPONENT32F : _ === zi && (L = i.DEPTH_COMPONENT16), L;
  }
  function A(M, _) {
    return m(M) === !0 || M.isFramebufferTexture && M.minFilter !== Oe && M.minFilter !== He ? Math.log2(Math.max(_.width, _.height)) + 1 : M.mipmaps !== void 0 && M.mipmaps.length > 0 ? M.mipmaps.length : M.isCompressedTexture && Array.isArray(M.image) ? _.mipmaps.length : 1;
  }
  function w(M) {
    const _ = M.target;
    _.removeEventListener("dispose", w), P(_), _.isVideoTexture && h.delete(_);
  }
  function R(M) {
    const _ = M.target;
    _.removeEventListener("dispose", R), E(_);
  }
  function P(M) {
    const _ = n.get(M);
    if (_.__webglInit === void 0) return;
    const L = M.source, W = f.get(L);
    if (W) {
      const O = W[_.__cacheKey];
      O.usedTimes--, O.usedTimes === 0 && b(M), Object.keys(W).length === 0 && f.delete(L);
    }
    n.remove(M);
  }
  function b(M) {
    const _ = n.get(M);
    i.deleteTexture(_.__webglTexture);
    const L = M.source, W = f.get(L);
    delete W[_.__cacheKey], o.memory.textures--;
  }
  function E(M) {
    const _ = n.get(M);
    if (M.depthTexture && (M.depthTexture.dispose(), n.remove(M.depthTexture)), M.isWebGLCubeRenderTarget)
      for (let W = 0; W < 6; W++) {
        if (Array.isArray(_.__webglFramebuffer[W]))
          for (let O = 0; O < _.__webglFramebuffer[W].length; O++) i.deleteFramebuffer(_.__webglFramebuffer[W][O]);
        else
          i.deleteFramebuffer(_.__webglFramebuffer[W]);
        _.__webglDepthbuffer && i.deleteRenderbuffer(_.__webglDepthbuffer[W]);
      }
    else {
      if (Array.isArray(_.__webglFramebuffer))
        for (let W = 0; W < _.__webglFramebuffer.length; W++) i.deleteFramebuffer(_.__webglFramebuffer[W]);
      else
        i.deleteFramebuffer(_.__webglFramebuffer);
      if (_.__webglDepthbuffer && i.deleteRenderbuffer(_.__webglDepthbuffer), _.__webglMultisampledFramebuffer && i.deleteFramebuffer(_.__webglMultisampledFramebuffer), _.__webglColorRenderbuffer)
        for (let W = 0; W < _.__webglColorRenderbuffer.length; W++)
          _.__webglColorRenderbuffer[W] && i.deleteRenderbuffer(_.__webglColorRenderbuffer[W]);
      _.__webglDepthRenderbuffer && i.deleteRenderbuffer(_.__webglDepthRenderbuffer);
    }
    const L = M.textures;
    for (let W = 0, O = L.length; W < O; W++) {
      const X = n.get(L[W]);
      X.__webglTexture && (i.deleteTexture(X.__webglTexture), o.memory.textures--), n.remove(L[W]);
    }
    n.remove(M);
  }
  let D = 0;
  function k() {
    D = 0;
  }
  function Y() {
    const M = D;
    return M >= r.maxTextures && console.warn("THREE.WebGLTextures: Trying to use " + M + " texture units while this GPU supports only " + r.maxTextures), D += 1, M;
  }
  function J(M) {
    const _ = [];
    return _.push(M.wrapS), _.push(M.wrapT), _.push(M.wrapR || 0), _.push(M.magFilter), _.push(M.minFilter), _.push(M.anisotropy), _.push(M.internalFormat), _.push(M.format), _.push(M.type), _.push(M.generateMipmaps), _.push(M.premultiplyAlpha), _.push(M.flipY), _.push(M.unpackAlignment), _.push(M.colorSpace), _.join();
  }
  function tt(M, _) {
    const L = n.get(M);
    if (M.isVideoTexture && V(M), M.isRenderTargetTexture === !1 && M.isExternalTexture !== !0 && M.version > 0 && L.__version !== M.version) {
      const W = M.image;
      if (W === null)
        console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");
      else if (W.complete === !1)
        console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");
      else {
        G(L, M, _);
        return;
      }
    } else M.isExternalTexture && (L.__webglTexture = M.sourceTexture ? M.sourceTexture : null);
    e.bindTexture(i.TEXTURE_2D, L.__webglTexture, i.TEXTURE0 + _);
  }
  function Q(M, _) {
    const L = n.get(M);
    if (M.isRenderTargetTexture === !1 && M.version > 0 && L.__version !== M.version) {
      G(L, M, _);
      return;
    }
    e.bindTexture(i.TEXTURE_2D_ARRAY, L.__webglTexture, i.TEXTURE0 + _);
  }
  function st(M, _) {
    const L = n.get(M);
    if (M.isRenderTargetTexture === !1 && M.version > 0 && L.__version !== M.version) {
      G(L, M, _);
      return;
    }
    e.bindTexture(i.TEXTURE_3D, L.__webglTexture, i.TEXTURE0 + _);
  }
  function B(M, _) {
    const L = n.get(M);
    if (M.version > 0 && L.__version !== M.version) {
      et(L, M, _);
      return;
    }
    e.bindTexture(i.TEXTURE_CUBE_MAP, L.__webglTexture, i.TEXTURE0 + _);
  }
  const ft = {
    [Bi]: i.REPEAT,
    [zn]: i.CLAMP_TO_EDGE,
    [Vs]: i.MIRRORED_REPEAT
  }, _t = {
    [Oe]: i.NEAREST,
    [Wl]: i.NEAREST_MIPMAP_NEAREST,
    [Qi]: i.NEAREST_MIPMAP_LINEAR,
    [He]: i.LINEAR,
    [qr]: i.LINEAR_MIPMAP_NEAREST,
    [bn]: i.LINEAR_MIPMAP_LINEAR
  }, St = {
    [Kl]: i.NEVER,
    [th]: i.ALWAYS,
    [Zl]: i.LESS,
    [Pc]: i.LEQUAL,
    [jl]: i.EQUAL,
    [Ql]: i.GEQUAL,
    [Jl]: i.GREATER,
    [$l]: i.NOTEQUAL
  };
  function Bt(M, _) {
    if (_.type === Qe && t.has("OES_texture_float_linear") === !1 && (_.magFilter === He || _.magFilter === qr || _.magFilter === Qi || _.magFilter === bn || _.minFilter === He || _.minFilter === qr || _.minFilter === Qi || _.minFilter === bn) && console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."), i.texParameteri(M, i.TEXTURE_WRAP_S, ft[_.wrapS]), i.texParameteri(M, i.TEXTURE_WRAP_T, ft[_.wrapT]), (M === i.TEXTURE_3D || M === i.TEXTURE_2D_ARRAY) && i.texParameteri(M, i.TEXTURE_WRAP_R, ft[_.wrapR]), i.texParameteri(M, i.TEXTURE_MAG_FILTER, _t[_.magFilter]), i.texParameteri(M, i.TEXTURE_MIN_FILTER, _t[_.minFilter]), _.compareFunction && (i.texParameteri(M, i.TEXTURE_COMPARE_MODE, i.COMPARE_REF_TO_TEXTURE), i.texParameteri(M, i.TEXTURE_COMPARE_FUNC, St[_.compareFunction])), t.has("EXT_texture_filter_anisotropic") === !0) {
      if (_.magFilter === Oe || _.minFilter !== Qi && _.minFilter !== bn || _.type === Qe && t.has("OES_texture_float_linear") === !1) return;
      if (_.anisotropy > 1 || n.get(_).__currentAnisotropy) {
        const L = t.get("EXT_texture_filter_anisotropic");
        i.texParameterf(M, L.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(_.anisotropy, r.getMaxAnisotropy())), n.get(_).__currentAnisotropy = _.anisotropy;
      }
    }
  }
  function qt(M, _) {
    let L = !1;
    M.__webglInit === void 0 && (M.__webglInit = !0, _.addEventListener("dispose", w));
    const W = _.source;
    let O = f.get(W);
    O === void 0 && (O = {}, f.set(W, O));
    const X = J(_);
    if (X !== M.__cacheKey) {
      O[X] === void 0 && (O[X] = {
        texture: i.createTexture(),
        usedTimes: 0
      }, o.memory.textures++, L = !0), O[X].usedTimes++;
      const dt = O[M.__cacheKey];
      dt !== void 0 && (O[M.__cacheKey].usedTimes--, dt.usedTimes === 0 && b(_)), M.__cacheKey = X, M.__webglTexture = O[X].texture;
    }
    return L;
  }
  function Kt(M, _, L) {
    return Math.floor(Math.floor(M / L) / _);
  }
  function Wt(M, _, L, W) {
    const X = M.updateRanges;
    if (X.length === 0)
      e.texSubImage2D(i.TEXTURE_2D, 0, 0, 0, _.width, _.height, L, W, _.data);
    else {
      X.sort((ot, vt) => ot.start - vt.start);
      let dt = 0;
      for (let ot = 1; ot < X.length; ot++) {
        const vt = X[dt], Nt = X[ot], Dt = vt.start + vt.count, xt = Kt(Nt.start, _.width, 4), kt = Kt(vt.start, _.width, 4);
        Nt.start <= Dt + 1 && xt === kt && Kt(Nt.start + Nt.count - 1, _.width, 4) === xt ? vt.count = Math.max(
          vt.count,
          Nt.start + Nt.count - vt.start
        ) : (++dt, X[dt] = Nt);
      }
      X.length = dt + 1;
      const at = i.getParameter(i.UNPACK_ROW_LENGTH), Et = i.getParameter(i.UNPACK_SKIP_PIXELS), Tt = i.getParameter(i.UNPACK_SKIP_ROWS);
      i.pixelStorei(i.UNPACK_ROW_LENGTH, _.width);
      for (let ot = 0, vt = X.length; ot < vt; ot++) {
        const Nt = X[ot], Dt = Math.floor(Nt.start / 4), xt = Math.ceil(Nt.count / 4), kt = Dt % _.width, F = Math.floor(Dt / _.width), ut = xt, mt = 1;
        i.pixelStorei(i.UNPACK_SKIP_PIXELS, kt), i.pixelStorei(i.UNPACK_SKIP_ROWS, F), e.texSubImage2D(i.TEXTURE_2D, 0, kt, F, ut, mt, L, W, _.data);
      }
      M.clearUpdateRanges(), i.pixelStorei(i.UNPACK_ROW_LENGTH, at), i.pixelStorei(i.UNPACK_SKIP_PIXELS, Et), i.pixelStorei(i.UNPACK_SKIP_ROWS, Tt);
    }
  }
  function G(M, _, L) {
    let W = i.TEXTURE_2D;
    (_.isDataArrayTexture || _.isCompressedArrayTexture) && (W = i.TEXTURE_2D_ARRAY), _.isData3DTexture && (W = i.TEXTURE_3D);
    const O = qt(M, _), X = _.source;
    e.bindTexture(W, M.__webglTexture, i.TEXTURE0 + L);
    const dt = n.get(X);
    if (X.version !== dt.__version || O === !0) {
      e.activeTexture(i.TEXTURE0 + L);
      const at = jt.getPrimaries(jt.workingColorSpace), Et = _.colorSpace === En ? null : jt.getPrimaries(_.colorSpace), Tt = _.colorSpace === En || at === Et ? i.NONE : i.BROWSER_DEFAULT_WEBGL;
      i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL, _.flipY), i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL, _.premultiplyAlpha), i.pixelStorei(i.UNPACK_ALIGNMENT, _.unpackAlignment), i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL, Tt);
      let ot = x(_.image, !1, r.maxTextureSize);
      ot = pt(_, ot);
      const vt = s.convert(_.format, _.colorSpace), Nt = s.convert(_.type);
      let Dt = y(_.internalFormat, vt, Nt, _.colorSpace, _.isVideoTexture);
      Bt(W, _);
      let xt;
      const kt = _.mipmaps, F = _.isVideoTexture !== !0, ut = dt.__version === void 0 || O === !0, mt = X.dataReady, At = A(_, ot);
      if (_.isDepthTexture)
        Dt = v(_.format === Vi, _.type), ut && (F ? e.texStorage2D(i.TEXTURE_2D, 1, Dt, ot.width, ot.height) : e.texImage2D(i.TEXTURE_2D, 0, Dt, ot.width, ot.height, 0, vt, Nt, null));
      else if (_.isDataTexture)
        if (kt.length > 0) {
          F && ut && e.texStorage2D(i.TEXTURE_2D, At, Dt, kt[0].width, kt[0].height);
          for (let ct = 0, it = kt.length; ct < it; ct++)
            xt = kt[ct], F ? mt && e.texSubImage2D(i.TEXTURE_2D, ct, 0, 0, xt.width, xt.height, vt, Nt, xt.data) : e.texImage2D(i.TEXTURE_2D, ct, Dt, xt.width, xt.height, 0, vt, Nt, xt.data);
          _.generateMipmaps = !1;
        } else
          F ? (ut && e.texStorage2D(i.TEXTURE_2D, At, Dt, ot.width, ot.height), mt && Wt(_, ot, vt, Nt)) : e.texImage2D(i.TEXTURE_2D, 0, Dt, ot.width, ot.height, 0, vt, Nt, ot.data);
      else if (_.isCompressedTexture)
        if (_.isCompressedArrayTexture) {
          F && ut && e.texStorage3D(i.TEXTURE_2D_ARRAY, At, Dt, kt[0].width, kt[0].height, ot.depth);
          for (let ct = 0, it = kt.length; ct < it; ct++)
            if (xt = kt[ct], _.format !== Ke)
              if (vt !== null)
                if (F) {
                  if (mt)
                    if (_.layerUpdates.size > 0) {
                      const Pt = Ha(xt.width, xt.height, _.format, _.type);
                      for (const zt of _.layerUpdates) {
                        const se = xt.data.subarray(
                          zt * Pt / xt.data.BYTES_PER_ELEMENT,
                          (zt + 1) * Pt / xt.data.BYTES_PER_ELEMENT
                        );
                        e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY, ct, 0, 0, zt, xt.width, xt.height, 1, vt, se);
                      }
                      _.clearLayerUpdates();
                    } else
                      e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY, ct, 0, 0, 0, xt.width, xt.height, ot.depth, vt, xt.data);
                } else
                  e.compressedTexImage3D(i.TEXTURE_2D_ARRAY, ct, Dt, xt.width, xt.height, ot.depth, 0, xt.data, 0, 0);
              else
                console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");
            else
              F ? mt && e.texSubImage3D(i.TEXTURE_2D_ARRAY, ct, 0, 0, 0, xt.width, xt.height, ot.depth, vt, Nt, xt.data) : e.texImage3D(i.TEXTURE_2D_ARRAY, ct, Dt, xt.width, xt.height, ot.depth, 0, vt, Nt, xt.data);
        } else {
          F && ut && e.texStorage2D(i.TEXTURE_2D, At, Dt, kt[0].width, kt[0].height);
          for (let ct = 0, it = kt.length; ct < it; ct++)
            xt = kt[ct], _.format !== Ke ? vt !== null ? F ? mt && e.compressedTexSubImage2D(i.TEXTURE_2D, ct, 0, 0, xt.width, xt.height, vt, xt.data) : e.compressedTexImage2D(i.TEXTURE_2D, ct, Dt, xt.width, xt.height, 0, xt.data) : console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()") : F ? mt && e.texSubImage2D(i.TEXTURE_2D, ct, 0, 0, xt.width, xt.height, vt, Nt, xt.data) : e.texImage2D(i.TEXTURE_2D, ct, Dt, xt.width, xt.height, 0, vt, Nt, xt.data);
        }
      else if (_.isDataArrayTexture)
        if (F) {
          if (ut && e.texStorage3D(i.TEXTURE_2D_ARRAY, At, Dt, ot.width, ot.height, ot.depth), mt)
            if (_.layerUpdates.size > 0) {
              const ct = Ha(ot.width, ot.height, _.format, _.type);
              for (const it of _.layerUpdates) {
                const Pt = ot.data.subarray(
                  it * ct / ot.data.BYTES_PER_ELEMENT,
                  (it + 1) * ct / ot.data.BYTES_PER_ELEMENT
                );
                e.texSubImage3D(i.TEXTURE_2D_ARRAY, 0, 0, 0, it, ot.width, ot.height, 1, vt, Nt, Pt);
              }
              _.clearLayerUpdates();
            } else
              e.texSubImage3D(i.TEXTURE_2D_ARRAY, 0, 0, 0, 0, ot.width, ot.height, ot.depth, vt, Nt, ot.data);
        } else
          e.texImage3D(i.TEXTURE_2D_ARRAY, 0, Dt, ot.width, ot.height, ot.depth, 0, vt, Nt, ot.data);
      else if (_.isData3DTexture)
        F ? (ut && e.texStorage3D(i.TEXTURE_3D, At, Dt, ot.width, ot.height, ot.depth), mt && e.texSubImage3D(i.TEXTURE_3D, 0, 0, 0, 0, ot.width, ot.height, ot.depth, vt, Nt, ot.data)) : e.texImage3D(i.TEXTURE_3D, 0, Dt, ot.width, ot.height, ot.depth, 0, vt, Nt, ot.data);
      else if (_.isFramebufferTexture) {
        if (ut)
          if (F)
            e.texStorage2D(i.TEXTURE_2D, At, Dt, ot.width, ot.height);
          else {
            let ct = ot.width, it = ot.height;
            for (let Pt = 0; Pt < At; Pt++)
              e.texImage2D(i.TEXTURE_2D, Pt, Dt, ct, it, 0, vt, Nt, null), ct >>= 1, it >>= 1;
          }
      } else if (kt.length > 0) {
        if (F && ut) {
          const ct = q(kt[0]);
          e.texStorage2D(i.TEXTURE_2D, At, Dt, ct.width, ct.height);
        }
        for (let ct = 0, it = kt.length; ct < it; ct++)
          xt = kt[ct], F ? mt && e.texSubImage2D(i.TEXTURE_2D, ct, 0, 0, vt, Nt, xt) : e.texImage2D(i.TEXTURE_2D, ct, Dt, vt, Nt, xt);
        _.generateMipmaps = !1;
      } else if (F) {
        if (ut) {
          const ct = q(ot);
          e.texStorage2D(i.TEXTURE_2D, At, Dt, ct.width, ct.height);
        }
        mt && e.texSubImage2D(i.TEXTURE_2D, 0, 0, 0, vt, Nt, ot);
      } else
        e.texImage2D(i.TEXTURE_2D, 0, Dt, vt, Nt, ot);
      m(_) && d(W), dt.__version = X.version, _.onUpdate && _.onUpdate(_);
    }
    M.__version = _.version;
  }
  function et(M, _, L) {
    if (_.image.length !== 6) return;
    const W = qt(M, _), O = _.source;
    e.bindTexture(i.TEXTURE_CUBE_MAP, M.__webglTexture, i.TEXTURE0 + L);
    const X = n.get(O);
    if (O.version !== X.__version || W === !0) {
      e.activeTexture(i.TEXTURE0 + L);
      const dt = jt.getPrimaries(jt.workingColorSpace), at = _.colorSpace === En ? null : jt.getPrimaries(_.colorSpace), Et = _.colorSpace === En || dt === at ? i.NONE : i.BROWSER_DEFAULT_WEBGL;
      i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL, _.flipY), i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL, _.premultiplyAlpha), i.pixelStorei(i.UNPACK_ALIGNMENT, _.unpackAlignment), i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL, Et);
      const Tt = _.isCompressedTexture || _.image[0].isCompressedTexture, ot = _.image[0] && _.image[0].isDataTexture, vt = [];
      for (let it = 0; it < 6; it++)
        !Tt && !ot ? vt[it] = x(_.image[it], !0, r.maxCubemapSize) : vt[it] = ot ? _.image[it].image : _.image[it], vt[it] = pt(_, vt[it]);
      const Nt = vt[0], Dt = s.convert(_.format, _.colorSpace), xt = s.convert(_.type), kt = y(_.internalFormat, Dt, xt, _.colorSpace), F = _.isVideoTexture !== !0, ut = X.__version === void 0 || W === !0, mt = O.dataReady;
      let At = A(_, Nt);
      Bt(i.TEXTURE_CUBE_MAP, _);
      let ct;
      if (Tt) {
        F && ut && e.texStorage2D(i.TEXTURE_CUBE_MAP, At, kt, Nt.width, Nt.height);
        for (let it = 0; it < 6; it++) {
          ct = vt[it].mipmaps;
          for (let Pt = 0; Pt < ct.length; Pt++) {
            const zt = ct[Pt];
            _.format !== Ke ? Dt !== null ? F ? mt && e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + it, Pt, 0, 0, zt.width, zt.height, Dt, zt.data) : e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + it, Pt, kt, zt.width, zt.height, 0, zt.data) : console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()") : F ? mt && e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + it, Pt, 0, 0, zt.width, zt.height, Dt, xt, zt.data) : e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + it, Pt, kt, zt.width, zt.height, 0, Dt, xt, zt.data);
          }
        }
      } else {
        if (ct = _.mipmaps, F && ut) {
          ct.length > 0 && At++;
          const it = q(vt[0]);
          e.texStorage2D(i.TEXTURE_CUBE_MAP, At, kt, it.width, it.height);
        }
        for (let it = 0; it < 6; it++)
          if (ot) {
            F ? mt && e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + it, 0, 0, 0, vt[it].width, vt[it].height, Dt, xt, vt[it].data) : e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + it, 0, kt, vt[it].width, vt[it].height, 0, Dt, xt, vt[it].data);
            for (let Pt = 0; Pt < ct.length; Pt++) {
              const se = ct[Pt].image[it].image;
              F ? mt && e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + it, Pt + 1, 0, 0, se.width, se.height, Dt, xt, se.data) : e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + it, Pt + 1, kt, se.width, se.height, 0, Dt, xt, se.data);
            }
          } else {
            F ? mt && e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + it, 0, 0, 0, Dt, xt, vt[it]) : e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + it, 0, kt, Dt, xt, vt[it]);
            for (let Pt = 0; Pt < ct.length; Pt++) {
              const zt = ct[Pt];
              F ? mt && e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + it, Pt + 1, 0, 0, Dt, xt, zt.image[it]) : e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X + it, Pt + 1, kt, Dt, xt, zt.image[it]);
            }
          }
      }
      m(_) && d(i.TEXTURE_CUBE_MAP), X.__version = O.version, _.onUpdate && _.onUpdate(_);
    }
    M.__version = _.version;
  }
  function yt(M, _, L, W, O, X) {
    const dt = s.convert(L.format, L.colorSpace), at = s.convert(L.type), Et = y(L.internalFormat, dt, at, L.colorSpace), Tt = n.get(_), ot = n.get(L);
    if (ot.__renderTarget = _, !Tt.__hasExternalTextures) {
      const vt = Math.max(1, _.width >> X), Nt = Math.max(1, _.height >> X);
      O === i.TEXTURE_3D || O === i.TEXTURE_2D_ARRAY ? e.texImage3D(O, X, Et, vt, Nt, _.depth, 0, dt, at, null) : e.texImage2D(O, X, Et, vt, Nt, 0, dt, at, null);
    }
    e.bindFramebuffer(i.FRAMEBUFFER, M), K(_) ? a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER, W, O, ot.__webglTexture, 0, $(_)) : (O === i.TEXTURE_2D || O >= i.TEXTURE_CUBE_MAP_POSITIVE_X && O <= i.TEXTURE_CUBE_MAP_NEGATIVE_Z) && i.framebufferTexture2D(i.FRAMEBUFFER, W, O, ot.__webglTexture, X), e.bindFramebuffer(i.FRAMEBUFFER, null);
  }
  function wt(M, _, L) {
    if (i.bindRenderbuffer(i.RENDERBUFFER, M), _.depthBuffer) {
      const W = _.depthTexture, O = W && W.isDepthTexture ? W.type : null, X = v(_.stencilBuffer, O), dt = _.stencilBuffer ? i.DEPTH_STENCIL_ATTACHMENT : i.DEPTH_ATTACHMENT, at = $(_);
      K(_) ? a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER, at, X, _.width, _.height) : L ? i.renderbufferStorageMultisample(i.RENDERBUFFER, at, X, _.width, _.height) : i.renderbufferStorage(i.RENDERBUFFER, X, _.width, _.height), i.framebufferRenderbuffer(i.FRAMEBUFFER, dt, i.RENDERBUFFER, M);
    } else {
      const W = _.textures;
      for (let O = 0; O < W.length; O++) {
        const X = W[O], dt = s.convert(X.format, X.colorSpace), at = s.convert(X.type), Et = y(X.internalFormat, dt, at, X.colorSpace), Tt = $(_);
        L && K(_) === !1 ? i.renderbufferStorageMultisample(i.RENDERBUFFER, Tt, Et, _.width, _.height) : K(_) ? a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER, Tt, Et, _.width, _.height) : i.renderbufferStorage(i.RENDERBUFFER, Et, _.width, _.height);
      }
    }
    i.bindRenderbuffer(i.RENDERBUFFER, null);
  }
  function Rt(M, _) {
    if (_ && _.isWebGLCubeRenderTarget) throw new Error("Depth Texture with cube render targets is not supported");
    if (e.bindFramebuffer(i.FRAMEBUFFER, M), !(_.depthTexture && _.depthTexture.isDepthTexture))
      throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");
    const W = n.get(_.depthTexture);
    W.__renderTarget = _, (!W.__webglTexture || _.depthTexture.image.width !== _.width || _.depthTexture.image.height !== _.height) && (_.depthTexture.image.width = _.width, _.depthTexture.image.height = _.height, _.depthTexture.needsUpdate = !0), tt(_.depthTexture, 0);
    const O = W.__webglTexture, X = $(_);
    if (_.depthTexture.format === Hi)
      K(_) ? a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER, i.DEPTH_ATTACHMENT, i.TEXTURE_2D, O, 0, X) : i.framebufferTexture2D(i.FRAMEBUFFER, i.DEPTH_ATTACHMENT, i.TEXTURE_2D, O, 0);
    else if (_.depthTexture.format === Vi)
      K(_) ? a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER, i.DEPTH_STENCIL_ATTACHMENT, i.TEXTURE_2D, O, 0, X) : i.framebufferTexture2D(i.FRAMEBUFFER, i.DEPTH_STENCIL_ATTACHMENT, i.TEXTURE_2D, O, 0);
    else
      throw new Error("Unknown depthTexture format");
  }
  function Ot(M) {
    const _ = n.get(M), L = M.isWebGLCubeRenderTarget === !0;
    if (_.__boundDepthTexture !== M.depthTexture) {
      const W = M.depthTexture;
      if (_.__depthDisposeCallback && _.__depthDisposeCallback(), W) {
        const O = () => {
          delete _.__boundDepthTexture, delete _.__depthDisposeCallback, W.removeEventListener("dispose", O);
        };
        W.addEventListener("dispose", O), _.__depthDisposeCallback = O;
      }
      _.__boundDepthTexture = W;
    }
    if (M.depthTexture && !_.__autoAllocateDepthBuffer) {
      if (L) throw new Error("target.depthTexture not supported in Cube render targets");
      const W = M.texture.mipmaps;
      W && W.length > 0 ? Rt(_.__webglFramebuffer[0], M) : Rt(_.__webglFramebuffer, M);
    } else if (L) {
      _.__webglDepthbuffer = [];
      for (let W = 0; W < 6; W++)
        if (e.bindFramebuffer(i.FRAMEBUFFER, _.__webglFramebuffer[W]), _.__webglDepthbuffer[W] === void 0)
          _.__webglDepthbuffer[W] = i.createRenderbuffer(), wt(_.__webglDepthbuffer[W], M, !1);
        else {
          const O = M.stencilBuffer ? i.DEPTH_STENCIL_ATTACHMENT : i.DEPTH_ATTACHMENT, X = _.__webglDepthbuffer[W];
          i.bindRenderbuffer(i.RENDERBUFFER, X), i.framebufferRenderbuffer(i.FRAMEBUFFER, O, i.RENDERBUFFER, X);
        }
    } else {
      const W = M.texture.mipmaps;
      if (W && W.length > 0 ? e.bindFramebuffer(i.FRAMEBUFFER, _.__webglFramebuffer[0]) : e.bindFramebuffer(i.FRAMEBUFFER, _.__webglFramebuffer), _.__webglDepthbuffer === void 0)
        _.__webglDepthbuffer = i.createRenderbuffer(), wt(_.__webglDepthbuffer, M, !1);
      else {
        const O = M.stencilBuffer ? i.DEPTH_STENCIL_ATTACHMENT : i.DEPTH_ATTACHMENT, X = _.__webglDepthbuffer;
        i.bindRenderbuffer(i.RENDERBUFFER, X), i.framebufferRenderbuffer(i.FRAMEBUFFER, O, i.RENDERBUFFER, X);
      }
    }
    e.bindFramebuffer(i.FRAMEBUFFER, null);
  }
  function Qt(M, _, L) {
    const W = n.get(M);
    _ !== void 0 && yt(W.__webglFramebuffer, M, M.texture, i.COLOR_ATTACHMENT0, i.TEXTURE_2D, 0), L !== void 0 && Ot(M);
  }
  function C(M) {
    const _ = M.texture, L = n.get(M), W = n.get(_);
    M.addEventListener("dispose", R);
    const O = M.textures, X = M.isWebGLCubeRenderTarget === !0, dt = O.length > 1;
    if (dt || (W.__webglTexture === void 0 && (W.__webglTexture = i.createTexture()), W.__version = _.version, o.memory.textures++), X) {
      L.__webglFramebuffer = [];
      for (let at = 0; at < 6; at++)
        if (_.mipmaps && _.mipmaps.length > 0) {
          L.__webglFramebuffer[at] = [];
          for (let Et = 0; Et < _.mipmaps.length; Et++)
            L.__webglFramebuffer[at][Et] = i.createFramebuffer();
        } else
          L.__webglFramebuffer[at] = i.createFramebuffer();
    } else {
      if (_.mipmaps && _.mipmaps.length > 0) {
        L.__webglFramebuffer = [];
        for (let at = 0; at < _.mipmaps.length; at++)
          L.__webglFramebuffer[at] = i.createFramebuffer();
      } else
        L.__webglFramebuffer = i.createFramebuffer();
      if (dt)
        for (let at = 0, Et = O.length; at < Et; at++) {
          const Tt = n.get(O[at]);
          Tt.__webglTexture === void 0 && (Tt.__webglTexture = i.createTexture(), o.memory.textures++);
        }
      if (M.samples > 0 && K(M) === !1) {
        L.__webglMultisampledFramebuffer = i.createFramebuffer(), L.__webglColorRenderbuffer = [], e.bindFramebuffer(i.FRAMEBUFFER, L.__webglMultisampledFramebuffer);
        for (let at = 0; at < O.length; at++) {
          const Et = O[at];
          L.__webglColorRenderbuffer[at] = i.createRenderbuffer(), i.bindRenderbuffer(i.RENDERBUFFER, L.__webglColorRenderbuffer[at]);
          const Tt = s.convert(Et.format, Et.colorSpace), ot = s.convert(Et.type), vt = y(Et.internalFormat, Tt, ot, Et.colorSpace, M.isXRRenderTarget === !0), Nt = $(M);
          i.renderbufferStorageMultisample(i.RENDERBUFFER, Nt, vt, M.width, M.height), i.framebufferRenderbuffer(i.FRAMEBUFFER, i.COLOR_ATTACHMENT0 + at, i.RENDERBUFFER, L.__webglColorRenderbuffer[at]);
        }
        i.bindRenderbuffer(i.RENDERBUFFER, null), M.depthBuffer && (L.__webglDepthRenderbuffer = i.createRenderbuffer(), wt(L.__webglDepthRenderbuffer, M, !0)), e.bindFramebuffer(i.FRAMEBUFFER, null);
      }
    }
    if (X) {
      e.bindTexture(i.TEXTURE_CUBE_MAP, W.__webglTexture), Bt(i.TEXTURE_CUBE_MAP, _);
      for (let at = 0; at < 6; at++)
        if (_.mipmaps && _.mipmaps.length > 0)
          for (let Et = 0; Et < _.mipmaps.length; Et++)
            yt(L.__webglFramebuffer[at][Et], M, _, i.COLOR_ATTACHMENT0, i.TEXTURE_CUBE_MAP_POSITIVE_X + at, Et);
        else
          yt(L.__webglFramebuffer[at], M, _, i.COLOR_ATTACHMENT0, i.TEXTURE_CUBE_MAP_POSITIVE_X + at, 0);
      m(_) && d(i.TEXTURE_CUBE_MAP), e.unbindTexture();
    } else if (dt) {
      for (let at = 0, Et = O.length; at < Et; at++) {
        const Tt = O[at], ot = n.get(Tt);
        let vt = i.TEXTURE_2D;
        (M.isWebGL3DRenderTarget || M.isWebGLArrayRenderTarget) && (vt = M.isWebGL3DRenderTarget ? i.TEXTURE_3D : i.TEXTURE_2D_ARRAY), e.bindTexture(vt, ot.__webglTexture), Bt(vt, Tt), yt(L.__webglFramebuffer, M, Tt, i.COLOR_ATTACHMENT0 + at, vt, 0), m(Tt) && d(vt);
      }
      e.unbindTexture();
    } else {
      let at = i.TEXTURE_2D;
      if ((M.isWebGL3DRenderTarget || M.isWebGLArrayRenderTarget) && (at = M.isWebGL3DRenderTarget ? i.TEXTURE_3D : i.TEXTURE_2D_ARRAY), e.bindTexture(at, W.__webglTexture), Bt(at, _), _.mipmaps && _.mipmaps.length > 0)
        for (let Et = 0; Et < _.mipmaps.length; Et++)
          yt(L.__webglFramebuffer[Et], M, _, i.COLOR_ATTACHMENT0, at, Et);
      else
        yt(L.__webglFramebuffer, M, _, i.COLOR_ATTACHMENT0, at, 0);
      m(_) && d(at), e.unbindTexture();
    }
    M.depthBuffer && Ot(M);
  }
  function rt(M) {
    const _ = M.textures;
    for (let L = 0, W = _.length; L < W; L++) {
      const O = _[L];
      if (m(O)) {
        const X = S(M), dt = n.get(O).__webglTexture;
        e.bindTexture(X, dt), d(X), e.unbindTexture();
      }
    }
  }
  const nt = [], I = [];
  function N(M) {
    if (M.samples > 0) {
      if (K(M) === !1) {
        const _ = M.textures, L = M.width, W = M.height;
        let O = i.COLOR_BUFFER_BIT;
        const X = M.stencilBuffer ? i.DEPTH_STENCIL_ATTACHMENT : i.DEPTH_ATTACHMENT, dt = n.get(M), at = _.length > 1;
        if (at)
          for (let Tt = 0; Tt < _.length; Tt++)
            e.bindFramebuffer(i.FRAMEBUFFER, dt.__webglMultisampledFramebuffer), i.framebufferRenderbuffer(i.FRAMEBUFFER, i.COLOR_ATTACHMENT0 + Tt, i.RENDERBUFFER, null), e.bindFramebuffer(i.FRAMEBUFFER, dt.__webglFramebuffer), i.framebufferTexture2D(i.DRAW_FRAMEBUFFER, i.COLOR_ATTACHMENT0 + Tt, i.TEXTURE_2D, null, 0);
        e.bindFramebuffer(i.READ_FRAMEBUFFER, dt.__webglMultisampledFramebuffer);
        const Et = M.texture.mipmaps;
        Et && Et.length > 0 ? e.bindFramebuffer(i.DRAW_FRAMEBUFFER, dt.__webglFramebuffer[0]) : e.bindFramebuffer(i.DRAW_FRAMEBUFFER, dt.__webglFramebuffer);
        for (let Tt = 0; Tt < _.length; Tt++) {
          if (M.resolveDepthBuffer && (M.depthBuffer && (O |= i.DEPTH_BUFFER_BIT), M.stencilBuffer && M.resolveStencilBuffer && (O |= i.STENCIL_BUFFER_BIT)), at) {
            i.framebufferRenderbuffer(i.READ_FRAMEBUFFER, i.COLOR_ATTACHMENT0, i.RENDERBUFFER, dt.__webglColorRenderbuffer[Tt]);
            const ot = n.get(_[Tt]).__webglTexture;
            i.framebufferTexture2D(i.DRAW_FRAMEBUFFER, i.COLOR_ATTACHMENT0, i.TEXTURE_2D, ot, 0);
          }
          i.blitFramebuffer(0, 0, L, W, 0, 0, L, W, O, i.NEAREST), c === !0 && (nt.length = 0, I.length = 0, nt.push(i.COLOR_ATTACHMENT0 + Tt), M.depthBuffer && M.resolveDepthBuffer === !1 && (nt.push(X), I.push(X), i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER, I)), i.invalidateFramebuffer(i.READ_FRAMEBUFFER, nt));
        }
        if (e.bindFramebuffer(i.READ_FRAMEBUFFER, null), e.bindFramebuffer(i.DRAW_FRAMEBUFFER, null), at)
          for (let Tt = 0; Tt < _.length; Tt++) {
            e.bindFramebuffer(i.FRAMEBUFFER, dt.__webglMultisampledFramebuffer), i.framebufferRenderbuffer(i.FRAMEBUFFER, i.COLOR_ATTACHMENT0 + Tt, i.RENDERBUFFER, dt.__webglColorRenderbuffer[Tt]);
            const ot = n.get(_[Tt]).__webglTexture;
            e.bindFramebuffer(i.FRAMEBUFFER, dt.__webglFramebuffer), i.framebufferTexture2D(i.DRAW_FRAMEBUFFER, i.COLOR_ATTACHMENT0 + Tt, i.TEXTURE_2D, ot, 0);
          }
        e.bindFramebuffer(i.DRAW_FRAMEBUFFER, dt.__webglMultisampledFramebuffer);
      } else if (M.depthBuffer && M.resolveDepthBuffer === !1 && c) {
        const _ = M.stencilBuffer ? i.DEPTH_STENCIL_ATTACHMENT : i.DEPTH_ATTACHMENT;
        i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER, [_]);
      }
    }
  }
  function $(M) {
    return Math.min(r.maxSamples, M.samples);
  }
  function K(M) {
    const _ = n.get(M);
    return M.samples > 0 && t.has("WEBGL_multisampled_render_to_texture") === !0 && _.__useRenderToTexture !== !1;
  }
  function V(M) {
    const _ = o.render.frame;
    h.get(M) !== _ && (h.set(M, _), M.update());
  }
  function pt(M, _) {
    const L = M.colorSpace, W = M.format, O = M.type;
    return M.isCompressedTexture === !0 || M.isVideoTexture === !0 || L !== Mi && L !== En && (jt.getTransfer(L) === ee ? (W !== Ke || O !== en) && console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.") : console.error("THREE.WebGLTextures: Unsupported texture color space:", L)), _;
  }
  function q(M) {
    return typeof HTMLImageElement < "u" && M instanceof HTMLImageElement ? (l.width = M.naturalWidth || M.width, l.height = M.naturalHeight || M.height) : typeof VideoFrame < "u" && M instanceof VideoFrame ? (l.width = M.displayWidth, l.height = M.displayHeight) : (l.width = M.width, l.height = M.height), l;
  }
  this.allocateTextureUnit = Y, this.resetTextureUnits = k, this.setTexture2D = tt, this.setTexture2DArray = Q, this.setTexture3D = st, this.setTextureCube = B, this.rebindTextures = Qt, this.setupRenderTarget = C, this.updateRenderTargetMipmap = rt, this.updateMultisampleRenderTarget = N, this.setupDepthRenderbuffer = Ot, this.setupFrameBufferTexture = yt, this.useMultisampledRTT = K;
}
function ng(i, t) {
  function e(n, r = En) {
    let s;
    const o = jt.getTransfer(r);
    if (n === en) return i.UNSIGNED_BYTE;
    if (n === Co) return i.UNSIGNED_SHORT_4_4_4_4;
    if (n === Po) return i.UNSIGNED_SHORT_5_5_5_1;
    if (n === bc) return i.UNSIGNED_INT_5_9_9_9_REV;
    if (n === Tc) return i.UNSIGNED_INT_10F_11F_11F_REV;
    if (n === Sc) return i.BYTE;
    if (n === Ec) return i.SHORT;
    if (n === zi) return i.UNSIGNED_SHORT;
    if (n === Ro) return i.INT;
    if (n === Hn) return i.UNSIGNED_INT;
    if (n === Qe) return i.FLOAT;
    if (n === Ki) return i.HALF_FLOAT;
    if (n === wc) return i.ALPHA;
    if (n === Ac) return i.RGB;
    if (n === Ke) return i.RGBA;
    if (n === Hi) return i.DEPTH_COMPONENT;
    if (n === Vi) return i.DEPTH_STENCIL;
    if (n === zr) return i.RED;
    if (n === Do) return i.RED_INTEGER;
    if (n === Rc) return i.RG;
    if (n === Lo) return i.RG_INTEGER;
    if (n === Io) return i.RGBA_INTEGER;
    if (n === Rr || n === Cr || n === Pr || n === Dr)
      if (o === ee)
        if (s = t.get("WEBGL_compressed_texture_s3tc_srgb"), s !== null) {
          if (n === Rr) return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;
          if (n === Cr) return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;
          if (n === Pr) return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;
          if (n === Dr) return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT;
        } else
          return null;
      else if (s = t.get("WEBGL_compressed_texture_s3tc"), s !== null) {
        if (n === Rr) return s.COMPRESSED_RGB_S3TC_DXT1_EXT;
        if (n === Cr) return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;
        if (n === Pr) return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;
        if (n === Dr) return s.COMPRESSED_RGBA_S3TC_DXT5_EXT;
      } else
        return null;
    if (n === Gs || n === Ws || n === Xs || n === qs)
      if (s = t.get("WEBGL_compressed_texture_pvrtc"), s !== null) {
        if (n === Gs) return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;
        if (n === Ws) return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;
        if (n === Xs) return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;
        if (n === qs) return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG;
      } else
        return null;
    if (n === Ys || n === Ks || n === Zs)
      if (s = t.get("WEBGL_compressed_texture_etc"), s !== null) {
        if (n === Ys || n === Ks) return o === ee ? s.COMPRESSED_SRGB8_ETC2 : s.COMPRESSED_RGB8_ETC2;
        if (n === Zs) return o === ee ? s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC : s.COMPRESSED_RGBA8_ETC2_EAC;
      } else
        return null;
    if (n === js || n === Js || n === $s || n === Qs || n === to || n === eo || n === no || n === io || n === ro || n === so || n === oo || n === ao || n === co || n === lo)
      if (s = t.get("WEBGL_compressed_texture_astc"), s !== null) {
        if (n === js) return o === ee ? s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR : s.COMPRESSED_RGBA_ASTC_4x4_KHR;
        if (n === Js) return o === ee ? s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR : s.COMPRESSED_RGBA_ASTC_5x4_KHR;
        if (n === $s) return o === ee ? s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR : s.COMPRESSED_RGBA_ASTC_5x5_KHR;
        if (n === Qs) return o === ee ? s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR : s.COMPRESSED_RGBA_ASTC_6x5_KHR;
        if (n === to) return o === ee ? s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR : s.COMPRESSED_RGBA_ASTC_6x6_KHR;
        if (n === eo) return o === ee ? s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR : s.COMPRESSED_RGBA_ASTC_8x5_KHR;
        if (n === no) return o === ee ? s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR : s.COMPRESSED_RGBA_ASTC_8x6_KHR;
        if (n === io) return o === ee ? s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR : s.COMPRESSED_RGBA_ASTC_8x8_KHR;
        if (n === ro) return o === ee ? s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR : s.COMPRESSED_RGBA_ASTC_10x5_KHR;
        if (n === so) return o === ee ? s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR : s.COMPRESSED_RGBA_ASTC_10x6_KHR;
        if (n === oo) return o === ee ? s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR : s.COMPRESSED_RGBA_ASTC_10x8_KHR;
        if (n === ao) return o === ee ? s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR : s.COMPRESSED_RGBA_ASTC_10x10_KHR;
        if (n === co) return o === ee ? s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR : s.COMPRESSED_RGBA_ASTC_12x10_KHR;
        if (n === lo) return o === ee ? s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR : s.COMPRESSED_RGBA_ASTC_12x12_KHR;
      } else
        return null;
    if (n === ho || n === uo || n === fo)
      if (s = t.get("EXT_texture_compression_bptc"), s !== null) {
        if (n === ho) return o === ee ? s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT : s.COMPRESSED_RGBA_BPTC_UNORM_EXT;
        if (n === uo) return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;
        if (n === fo) return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT;
      } else
        return null;
    if (n === po || n === mo || n === go || n === _o)
      if (s = t.get("EXT_texture_compression_rgtc"), s !== null) {
        if (n === po) return s.COMPRESSED_RED_RGTC1_EXT;
        if (n === mo) return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;
        if (n === go) return s.COMPRESSED_RED_GREEN_RGTC2_EXT;
        if (n === _o) return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT;
      } else
        return null;
    return n === ki ? i.UNSIGNED_INT_24_8 : i[n] !== void 0 ? i[n] : null;
  }
  return { convert: e };
}
const ig = `
void main() {

	gl_Position = vec4( position, 1.0 );

}`, rg = `
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;
class sg {
  /**
   * Constructs a new depth sensing module.
   */
  constructor() {
    this.texture = null, this.mesh = null, this.depthNear = 0, this.depthFar = 0;
  }
  /**
   * Inits the depth sensing module
   *
   * @param {XRWebGLDepthInformation} depthData - The XR depth data.
   * @param {XRRenderState} renderState - The XR render state.
   */
  init(t, e) {
    if (this.texture === null) {
      const n = new kc(t.texture);
      (t.depthNear !== e.depthNear || t.depthFar !== e.depthFar) && (this.depthNear = t.depthNear, this.depthFar = t.depthFar), this.texture = n;
    }
  }
  /**
   * Returns a plane mesh that visualizes the depth texture.
   *
   * @param {ArrayCamera} cameraXR - The XR camera.
   * @return {?Mesh} The plane mesh.
   */
  getMesh(t) {
    if (this.texture !== null && this.mesh === null) {
      const e = t.cameras[0].viewport, n = new Ge({
        vertexShader: ig,
        fragmentShader: rg,
        uniforms: {
          depthColor: { value: this.texture },
          depthWidth: { value: e.z },
          depthHeight: { value: e.w }
        }
      });
      this.mesh = new xe(new qn(20, 20), n);
    }
    return this.mesh;
  }
  /**
   * Resets the module
   */
  reset() {
    this.texture = null, this.mesh = null;
  }
  /**
   * Returns a texture representing the depth of the user's environment.
   *
   * @return {?ExternalTexture} The depth texture.
   */
  getDepthTexture() {
    return this.texture;
  }
}
class og extends Wn {
  /**
   * Constructs a new WebGL renderer.
   *
   * @param {WebGLRenderer} renderer - The renderer.
   * @param {WebGL2RenderingContext} gl - The rendering context.
   */
  constructor(t, e) {
    super();
    const n = this;
    let r = null, s = 1, o = null, a = "local-floor", c = 1, l = null, h = null, u = null, f = null, p = null, g = null;
    const x = typeof XRWebGLBinding < "u", m = new sg(), d = {}, S = e.getContextAttributes();
    let y = null, v = null;
    const A = [], w = [], R = new ht();
    let P = null;
    const b = new Ne();
    b.viewport = new ae();
    const E = new Ne();
    E.viewport = new ae();
    const D = [b, E], k = new Eu();
    let Y = null, J = null;
    this.cameraAutoUpdate = !0, this.enabled = !1, this.isPresenting = !1, this.getController = function(G) {
      let et = A[G];
      return et === void 0 && (et = new ps(), A[G] = et), et.getTargetRaySpace();
    }, this.getControllerGrip = function(G) {
      let et = A[G];
      return et === void 0 && (et = new ps(), A[G] = et), et.getGripSpace();
    }, this.getHand = function(G) {
      let et = A[G];
      return et === void 0 && (et = new ps(), A[G] = et), et.getHandSpace();
    };
    function tt(G) {
      const et = w.indexOf(G.inputSource);
      if (et === -1)
        return;
      const yt = A[et];
      yt !== void 0 && (yt.update(G.inputSource, G.frame, l || o), yt.dispatchEvent({ type: G.type, data: G.inputSource }));
    }
    function Q() {
      r.removeEventListener("select", tt), r.removeEventListener("selectstart", tt), r.removeEventListener("selectend", tt), r.removeEventListener("squeeze", tt), r.removeEventListener("squeezestart", tt), r.removeEventListener("squeezeend", tt), r.removeEventListener("end", Q), r.removeEventListener("inputsourceschange", st);
      for (let G = 0; G < A.length; G++) {
        const et = w[G];
        et !== null && (w[G] = null, A[G].disconnect(et));
      }
      Y = null, J = null, m.reset();
      for (const G in d)
        delete d[G];
      t.setRenderTarget(y), p = null, f = null, u = null, r = null, v = null, Wt.stop(), n.isPresenting = !1, t.setPixelRatio(P), t.setSize(R.width, R.height, !1), n.dispatchEvent({ type: "sessionend" });
    }
    this.setFramebufferScaleFactor = function(G) {
      s = G, n.isPresenting === !0 && console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.");
    }, this.setReferenceSpaceType = function(G) {
      a = G, n.isPresenting === !0 && console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.");
    }, this.getReferenceSpace = function() {
      return l || o;
    }, this.setReferenceSpace = function(G) {
      l = G;
    }, this.getBaseLayer = function() {
      return f !== null ? f : p;
    }, this.getBinding = function() {
      return u === null && x && (u = new XRWebGLBinding(r, e)), u;
    }, this.getFrame = function() {
      return g;
    }, this.getSession = function() {
      return r;
    }, this.setSession = async function(G) {
      if (r = G, r !== null) {
        if (y = t.getRenderTarget(), r.addEventListener("select", tt), r.addEventListener("selectstart", tt), r.addEventListener("selectend", tt), r.addEventListener("squeeze", tt), r.addEventListener("squeezestart", tt), r.addEventListener("squeezeend", tt), r.addEventListener("end", Q), r.addEventListener("inputsourceschange", st), S.xrCompatible !== !0 && await e.makeXRCompatible(), P = t.getPixelRatio(), t.getSize(R), x && "createProjectionLayer" in XRWebGLBinding.prototype) {
          let yt = null, wt = null, Rt = null;
          S.depth && (Rt = S.stencil ? e.DEPTH24_STENCIL8 : e.DEPTH_COMPONENT24, yt = S.stencil ? Vi : Hi, wt = S.stencil ? ki : Hn);
          const Ot = {
            colorFormat: e.RGBA8,
            depthFormat: Rt,
            scaleFactor: s
          };
          u = this.getBinding(), f = u.createProjectionLayer(Ot), r.updateRenderState({ layers: [f] }), t.setPixelRatio(1), t.setSize(f.textureWidth, f.textureHeight, !1), v = new mn(
            f.textureWidth,
            f.textureHeight,
            {
              format: Ke,
              type: en,
              depthTexture: new ko(f.textureWidth, f.textureHeight, wt, void 0, void 0, void 0, void 0, void 0, void 0, yt),
              stencilBuffer: S.stencil,
              colorSpace: t.outputColorSpace,
              samples: S.antialias ? 4 : 0,
              resolveDepthBuffer: f.ignoreDepthValues === !1,
              resolveStencilBuffer: f.ignoreDepthValues === !1
            }
          );
        } else {
          const yt = {
            antialias: S.antialias,
            alpha: !0,
            depth: S.depth,
            stencil: S.stencil,
            framebufferScaleFactor: s
          };
          p = new XRWebGLLayer(r, e, yt), r.updateRenderState({ baseLayer: p }), t.setPixelRatio(1), t.setSize(p.framebufferWidth, p.framebufferHeight, !1), v = new mn(
            p.framebufferWidth,
            p.framebufferHeight,
            {
              format: Ke,
              type: en,
              colorSpace: t.outputColorSpace,
              stencilBuffer: S.stencil,
              resolveDepthBuffer: p.ignoreDepthValues === !1,
              resolveStencilBuffer: p.ignoreDepthValues === !1
            }
          );
        }
        v.isXRRenderTarget = !0, this.setFoveation(c), l = null, o = await r.requestReferenceSpace(a), Wt.setContext(r), Wt.start(), n.isPresenting = !0, n.dispatchEvent({ type: "sessionstart" });
      }
    }, this.getEnvironmentBlendMode = function() {
      if (r !== null)
        return r.environmentBlendMode;
    }, this.getDepthTexture = function() {
      return m.getDepthTexture();
    };
    function st(G) {
      for (let et = 0; et < G.removed.length; et++) {
        const yt = G.removed[et], wt = w.indexOf(yt);
        wt >= 0 && (w[wt] = null, A[wt].disconnect(yt));
      }
      for (let et = 0; et < G.added.length; et++) {
        const yt = G.added[et];
        let wt = w.indexOf(yt);
        if (wt === -1) {
          for (let Ot = 0; Ot < A.length; Ot++)
            if (Ot >= w.length) {
              w.push(yt), wt = Ot;
              break;
            } else if (w[Ot] === null) {
              w[Ot] = yt, wt = Ot;
              break;
            }
          if (wt === -1) break;
        }
        const Rt = A[wt];
        Rt && Rt.connect(yt);
      }
    }
    const B = new U(), ft = new U();
    function _t(G, et, yt) {
      B.setFromMatrixPosition(et.matrixWorld), ft.setFromMatrixPosition(yt.matrixWorld);
      const wt = B.distanceTo(ft), Rt = et.projectionMatrix.elements, Ot = yt.projectionMatrix.elements, Qt = Rt[14] / (Rt[10] - 1), C = Rt[14] / (Rt[10] + 1), rt = (Rt[9] + 1) / Rt[5], nt = (Rt[9] - 1) / Rt[5], I = (Rt[8] - 1) / Rt[0], N = (Ot[8] + 1) / Ot[0], $ = Qt * I, K = Qt * N, V = wt / (-I + N), pt = V * -I;
      if (et.matrixWorld.decompose(G.position, G.quaternion, G.scale), G.translateX(pt), G.translateZ(V), G.matrixWorld.compose(G.position, G.quaternion, G.scale), G.matrixWorldInverse.copy(G.matrixWorld).invert(), Rt[10] === -1)
        G.projectionMatrix.copy(et.projectionMatrix), G.projectionMatrixInverse.copy(et.projectionMatrixInverse);
      else {
        const q = Qt + V, M = C + V, _ = $ - pt, L = K + (wt - pt), W = rt * C / M * q, O = nt * C / M * q;
        G.projectionMatrix.makePerspective(_, L, W, O, q, M), G.projectionMatrixInverse.copy(G.projectionMatrix).invert();
      }
    }
    function St(G, et) {
      et === null ? G.matrixWorld.copy(G.matrix) : G.matrixWorld.multiplyMatrices(et.matrixWorld, G.matrix), G.matrixWorldInverse.copy(G.matrixWorld).invert();
    }
    this.updateCamera = function(G) {
      if (r === null) return;
      let et = G.near, yt = G.far;
      m.texture !== null && (m.depthNear > 0 && (et = m.depthNear), m.depthFar > 0 && (yt = m.depthFar)), k.near = E.near = b.near = et, k.far = E.far = b.far = yt, (Y !== k.near || J !== k.far) && (r.updateRenderState({
        depthNear: k.near,
        depthFar: k.far
      }), Y = k.near, J = k.far), k.layers.mask = G.layers.mask | 6, b.layers.mask = k.layers.mask & 3, E.layers.mask = k.layers.mask & 5;
      const wt = G.parent, Rt = k.cameras;
      St(k, wt);
      for (let Ot = 0; Ot < Rt.length; Ot++)
        St(Rt[Ot], wt);
      Rt.length === 2 ? _t(k, b, E) : k.projectionMatrix.copy(b.projectionMatrix), Bt(G, k, wt);
    };
    function Bt(G, et, yt) {
      yt === null ? G.matrix.copy(et.matrixWorld) : (G.matrix.copy(yt.matrixWorld), G.matrix.invert(), G.matrix.multiply(et.matrixWorld)), G.matrix.decompose(G.position, G.quaternion, G.scale), G.updateMatrixWorld(!0), G.projectionMatrix.copy(et.projectionMatrix), G.projectionMatrixInverse.copy(et.projectionMatrixInverse), G.isPerspectiveCamera && (G.fov = xo * 2 * Math.atan(1 / G.projectionMatrix.elements[5]), G.zoom = 1);
    }
    this.getCamera = function() {
      return k;
    }, this.getFoveation = function() {
      if (!(f === null && p === null))
        return c;
    }, this.setFoveation = function(G) {
      c = G, f !== null && (f.fixedFoveation = G), p !== null && p.fixedFoveation !== void 0 && (p.fixedFoveation = G);
    }, this.hasDepthSensing = function() {
      return m.texture !== null;
    }, this.getDepthSensingMesh = function() {
      return m.getMesh(k);
    }, this.getCameraTexture = function(G) {
      return d[G];
    };
    let qt = null;
    function Kt(G, et) {
      if (h = et.getViewerPose(l || o), g = et, h !== null) {
        const yt = h.views;
        p !== null && (t.setRenderTargetFramebuffer(v, p.framebuffer), t.setRenderTarget(v));
        let wt = !1;
        yt.length !== k.cameras.length && (k.cameras.length = 0, wt = !0);
        for (let C = 0; C < yt.length; C++) {
          const rt = yt[C];
          let nt = null;
          if (p !== null)
            nt = p.getViewport(rt);
          else {
            const N = u.getViewSubImage(f, rt);
            nt = N.viewport, C === 0 && (t.setRenderTargetTextures(
              v,
              N.colorTexture,
              N.depthStencilTexture
            ), t.setRenderTarget(v));
          }
          let I = D[C];
          I === void 0 && (I = new Ne(), I.layers.enable(C), I.viewport = new ae(), D[C] = I), I.matrix.fromArray(rt.transform.matrix), I.matrix.decompose(I.position, I.quaternion, I.scale), I.projectionMatrix.fromArray(rt.projectionMatrix), I.projectionMatrixInverse.copy(I.projectionMatrix).invert(), I.viewport.set(nt.x, nt.y, nt.width, nt.height), C === 0 && (k.matrix.copy(I.matrix), k.matrix.decompose(k.position, k.quaternion, k.scale)), wt === !0 && k.cameras.push(I);
        }
        const Rt = r.enabledFeatures;
        if (Rt && Rt.includes("depth-sensing") && r.depthUsage == "gpu-optimized" && x) {
          u = n.getBinding();
          const C = u.getDepthInformation(yt[0]);
          C && C.isValid && C.texture && m.init(C, r.renderState);
        }
        if (Rt && Rt.includes("camera-access") && x) {
          t.state.unbindTexture(), u = n.getBinding();
          for (let C = 0; C < yt.length; C++) {
            const rt = yt[C].camera;
            if (rt) {
              let nt = d[rt];
              nt || (nt = new kc(), d[rt] = nt);
              const I = u.getCameraImage(rt);
              nt.sourceTexture = I;
            }
          }
        }
      }
      for (let yt = 0; yt < A.length; yt++) {
        const wt = w[yt], Rt = A[yt];
        wt !== null && Rt !== void 0 && Rt.update(wt, et, l || o);
      }
      qt && qt(G, et), et.detectedPlanes && n.dispatchEvent({ type: "planesdetected", data: et }), g = null;
    }
    const Wt = new Jc();
    Wt.setAnimationLoop(Kt), this.setAnimationLoop = function(G) {
      qt = G;
    }, this.dispose = function() {
    };
  }
}
const Nn = /* @__PURE__ */ new nn(), ag = /* @__PURE__ */ new $t();
function cg(i, t) {
  function e(m, d) {
    m.matrixAutoUpdate === !0 && m.updateMatrix(), d.value.copy(m.matrix);
  }
  function n(m, d) {
    d.color.getRGB(m.fogColor.value, Fc(i)), d.isFog ? (m.fogNear.value = d.near, m.fogFar.value = d.far) : d.isFogExp2 && (m.fogDensity.value = d.density);
  }
  function r(m, d, S, y, v) {
    d.isMeshBasicMaterial || d.isMeshLambertMaterial ? s(m, d) : d.isMeshToonMaterial ? (s(m, d), u(m, d)) : d.isMeshPhongMaterial ? (s(m, d), h(m, d)) : d.isMeshStandardMaterial ? (s(m, d), f(m, d), d.isMeshPhysicalMaterial && p(m, d, v)) : d.isMeshMatcapMaterial ? (s(m, d), g(m, d)) : d.isMeshDepthMaterial ? s(m, d) : d.isMeshDistanceMaterial ? (s(m, d), x(m, d)) : d.isMeshNormalMaterial ? s(m, d) : d.isLineBasicMaterial ? (o(m, d), d.isLineDashedMaterial && a(m, d)) : d.isPointsMaterial ? c(m, d, S, y) : d.isSpriteMaterial ? l(m, d) : d.isShadowMaterial ? (m.color.value.copy(d.color), m.opacity.value = d.opacity) : d.isShaderMaterial && (d.uniformsNeedUpdate = !1);
  }
  function s(m, d) {
    m.opacity.value = d.opacity, d.color && m.diffuse.value.copy(d.color), d.emissive && m.emissive.value.copy(d.emissive).multiplyScalar(d.emissiveIntensity), d.map && (m.map.value = d.map, e(d.map, m.mapTransform)), d.alphaMap && (m.alphaMap.value = d.alphaMap, e(d.alphaMap, m.alphaMapTransform)), d.bumpMap && (m.bumpMap.value = d.bumpMap, e(d.bumpMap, m.bumpMapTransform), m.bumpScale.value = d.bumpScale, d.side === Ae && (m.bumpScale.value *= -1)), d.normalMap && (m.normalMap.value = d.normalMap, e(d.normalMap, m.normalMapTransform), m.normalScale.value.copy(d.normalScale), d.side === Ae && m.normalScale.value.negate()), d.displacementMap && (m.displacementMap.value = d.displacementMap, e(d.displacementMap, m.displacementMapTransform), m.displacementScale.value = d.displacementScale, m.displacementBias.value = d.displacementBias), d.emissiveMap && (m.emissiveMap.value = d.emissiveMap, e(d.emissiveMap, m.emissiveMapTransform)), d.specularMap && (m.specularMap.value = d.specularMap, e(d.specularMap, m.specularMapTransform)), d.alphaTest > 0 && (m.alphaTest.value = d.alphaTest);
    const S = t.get(d), y = S.envMap, v = S.envMapRotation;
    y && (m.envMap.value = y, Nn.copy(v), Nn.x *= -1, Nn.y *= -1, Nn.z *= -1, y.isCubeTexture && y.isRenderTargetTexture === !1 && (Nn.y *= -1, Nn.z *= -1), m.envMapRotation.value.setFromMatrix4(ag.makeRotationFromEuler(Nn)), m.flipEnvMap.value = y.isCubeTexture && y.isRenderTargetTexture === !1 ? -1 : 1, m.reflectivity.value = d.reflectivity, m.ior.value = d.ior, m.refractionRatio.value = d.refractionRatio), d.lightMap && (m.lightMap.value = d.lightMap, m.lightMapIntensity.value = d.lightMapIntensity, e(d.lightMap, m.lightMapTransform)), d.aoMap && (m.aoMap.value = d.aoMap, m.aoMapIntensity.value = d.aoMapIntensity, e(d.aoMap, m.aoMapTransform));
  }
  function o(m, d) {
    m.diffuse.value.copy(d.color), m.opacity.value = d.opacity, d.map && (m.map.value = d.map, e(d.map, m.mapTransform));
  }
  function a(m, d) {
    m.dashSize.value = d.dashSize, m.totalSize.value = d.dashSize + d.gapSize, m.scale.value = d.scale;
  }
  function c(m, d, S, y) {
    m.diffuse.value.copy(d.color), m.opacity.value = d.opacity, m.size.value = d.size * S, m.scale.value = y * 0.5, d.map && (m.map.value = d.map, e(d.map, m.uvTransform)), d.alphaMap && (m.alphaMap.value = d.alphaMap, e(d.alphaMap, m.alphaMapTransform)), d.alphaTest > 0 && (m.alphaTest.value = d.alphaTest);
  }
  function l(m, d) {
    m.diffuse.value.copy(d.color), m.opacity.value = d.opacity, m.rotation.value = d.rotation, d.map && (m.map.value = d.map, e(d.map, m.mapTransform)), d.alphaMap && (m.alphaMap.value = d.alphaMap, e(d.alphaMap, m.alphaMapTransform)), d.alphaTest > 0 && (m.alphaTest.value = d.alphaTest);
  }
  function h(m, d) {
    m.specular.value.copy(d.specular), m.shininess.value = Math.max(d.shininess, 1e-4);
  }
  function u(m, d) {
    d.gradientMap && (m.gradientMap.value = d.gradientMap);
  }
  function f(m, d) {
    m.metalness.value = d.metalness, d.metalnessMap && (m.metalnessMap.value = d.metalnessMap, e(d.metalnessMap, m.metalnessMapTransform)), m.roughness.value = d.roughness, d.roughnessMap && (m.roughnessMap.value = d.roughnessMap, e(d.roughnessMap, m.roughnessMapTransform)), d.envMap && (m.envMapIntensity.value = d.envMapIntensity);
  }
  function p(m, d, S) {
    m.ior.value = d.ior, d.sheen > 0 && (m.sheenColor.value.copy(d.sheenColor).multiplyScalar(d.sheen), m.sheenRoughness.value = d.sheenRoughness, d.sheenColorMap && (m.sheenColorMap.value = d.sheenColorMap, e(d.sheenColorMap, m.sheenColorMapTransform)), d.sheenRoughnessMap && (m.sheenRoughnessMap.value = d.sheenRoughnessMap, e(d.sheenRoughnessMap, m.sheenRoughnessMapTransform))), d.clearcoat > 0 && (m.clearcoat.value = d.clearcoat, m.clearcoatRoughness.value = d.clearcoatRoughness, d.clearcoatMap && (m.clearcoatMap.value = d.clearcoatMap, e(d.clearcoatMap, m.clearcoatMapTransform)), d.clearcoatRoughnessMap && (m.clearcoatRoughnessMap.value = d.clearcoatRoughnessMap, e(d.clearcoatRoughnessMap, m.clearcoatRoughnessMapTransform)), d.clearcoatNormalMap && (m.clearcoatNormalMap.value = d.clearcoatNormalMap, e(d.clearcoatNormalMap, m.clearcoatNormalMapTransform), m.clearcoatNormalScale.value.copy(d.clearcoatNormalScale), d.side === Ae && m.clearcoatNormalScale.value.negate())), d.dispersion > 0 && (m.dispersion.value = d.dispersion), d.iridescence > 0 && (m.iridescence.value = d.iridescence, m.iridescenceIOR.value = d.iridescenceIOR, m.iridescenceThicknessMinimum.value = d.iridescenceThicknessRange[0], m.iridescenceThicknessMaximum.value = d.iridescenceThicknessRange[1], d.iridescenceMap && (m.iridescenceMap.value = d.iridescenceMap, e(d.iridescenceMap, m.iridescenceMapTransform)), d.iridescenceThicknessMap && (m.iridescenceThicknessMap.value = d.iridescenceThicknessMap, e(d.iridescenceThicknessMap, m.iridescenceThicknessMapTransform))), d.transmission > 0 && (m.transmission.value = d.transmission, m.transmissionSamplerMap.value = S.texture, m.transmissionSamplerSize.value.set(S.width, S.height), d.transmissionMap && (m.transmissionMap.value = d.transmissionMap, e(d.transmissionMap, m.transmissionMapTransform)), m.thickness.value = d.thickness, d.thicknessMap && (m.thicknessMap.value = d.thicknessMap, e(d.thicknessMap, m.thicknessMapTransform)), m.attenuationDistance.value = d.attenuationDistance, m.attenuationColor.value.copy(d.attenuationColor)), d.anisotropy > 0 && (m.anisotropyVector.value.set(d.anisotropy * Math.cos(d.anisotropyRotation), d.anisotropy * Math.sin(d.anisotropyRotation)), d.anisotropyMap && (m.anisotropyMap.value = d.anisotropyMap, e(d.anisotropyMap, m.anisotropyMapTransform))), m.specularIntensity.value = d.specularIntensity, m.specularColor.value.copy(d.specularColor), d.specularColorMap && (m.specularColorMap.value = d.specularColorMap, e(d.specularColorMap, m.specularColorMapTransform)), d.specularIntensityMap && (m.specularIntensityMap.value = d.specularIntensityMap, e(d.specularIntensityMap, m.specularIntensityMapTransform));
  }
  function g(m, d) {
    d.matcap && (m.matcap.value = d.matcap);
  }
  function x(m, d) {
    const S = t.get(d).light;
    m.referencePosition.value.setFromMatrixPosition(S.matrixWorld), m.nearDistance.value = S.shadow.camera.near, m.farDistance.value = S.shadow.camera.far;
  }
  return {
    refreshFogUniforms: n,
    refreshMaterialUniforms: r
  };
}
function lg(i, t, e, n) {
  let r = {}, s = {}, o = [];
  const a = i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);
  function c(S, y) {
    const v = y.program;
    n.uniformBlockBinding(S, v);
  }
  function l(S, y) {
    let v = r[S.id];
    v === void 0 && (g(S), v = h(S), r[S.id] = v, S.addEventListener("dispose", m));
    const A = y.program;
    n.updateUBOMapping(S, A);
    const w = t.render.frame;
    s[S.id] !== w && (f(S), s[S.id] = w);
  }
  function h(S) {
    const y = u();
    S.__bindingPointIndex = y;
    const v = i.createBuffer(), A = S.__size, w = S.usage;
    return i.bindBuffer(i.UNIFORM_BUFFER, v), i.bufferData(i.UNIFORM_BUFFER, A, w), i.bindBuffer(i.UNIFORM_BUFFER, null), i.bindBufferBase(i.UNIFORM_BUFFER, y, v), v;
  }
  function u() {
    for (let S = 0; S < a; S++)
      if (o.indexOf(S) === -1)
        return o.push(S), S;
    return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."), 0;
  }
  function f(S) {
    const y = r[S.id], v = S.uniforms, A = S.__cache;
    i.bindBuffer(i.UNIFORM_BUFFER, y);
    for (let w = 0, R = v.length; w < R; w++) {
      const P = Array.isArray(v[w]) ? v[w] : [v[w]];
      for (let b = 0, E = P.length; b < E; b++) {
        const D = P[b];
        if (p(D, w, b, A) === !0) {
          const k = D.__offset, Y = Array.isArray(D.value) ? D.value : [D.value];
          let J = 0;
          for (let tt = 0; tt < Y.length; tt++) {
            const Q = Y[tt], st = x(Q);
            typeof Q == "number" || typeof Q == "boolean" ? (D.__data[0] = Q, i.bufferSubData(i.UNIFORM_BUFFER, k + J, D.__data)) : Q.isMatrix3 ? (D.__data[0] = Q.elements[0], D.__data[1] = Q.elements[1], D.__data[2] = Q.elements[2], D.__data[3] = 0, D.__data[4] = Q.elements[3], D.__data[5] = Q.elements[4], D.__data[6] = Q.elements[5], D.__data[7] = 0, D.__data[8] = Q.elements[6], D.__data[9] = Q.elements[7], D.__data[10] = Q.elements[8], D.__data[11] = 0) : (Q.toArray(D.__data, J), J += st.storage / Float32Array.BYTES_PER_ELEMENT);
          }
          i.bufferSubData(i.UNIFORM_BUFFER, k, D.__data);
        }
      }
    }
    i.bindBuffer(i.UNIFORM_BUFFER, null);
  }
  function p(S, y, v, A) {
    const w = S.value, R = y + "_" + v;
    if (A[R] === void 0)
      return typeof w == "number" || typeof w == "boolean" ? A[R] = w : A[R] = w.clone(), !0;
    {
      const P = A[R];
      if (typeof w == "number" || typeof w == "boolean") {
        if (P !== w)
          return A[R] = w, !0;
      } else if (P.equals(w) === !1)
        return P.copy(w), !0;
    }
    return !1;
  }
  function g(S) {
    const y = S.uniforms;
    let v = 0;
    const A = 16;
    for (let R = 0, P = y.length; R < P; R++) {
      const b = Array.isArray(y[R]) ? y[R] : [y[R]];
      for (let E = 0, D = b.length; E < D; E++) {
        const k = b[E], Y = Array.isArray(k.value) ? k.value : [k.value];
        for (let J = 0, tt = Y.length; J < tt; J++) {
          const Q = Y[J], st = x(Q), B = v % A, ft = B % st.boundary, _t = B + ft;
          v += ft, _t !== 0 && A - _t < st.storage && (v += A - _t), k.__data = new Float32Array(st.storage / Float32Array.BYTES_PER_ELEMENT), k.__offset = v, v += st.storage;
        }
      }
    }
    const w = v % A;
    return w > 0 && (v += A - w), S.__size = v, S.__cache = {}, this;
  }
  function x(S) {
    const y = {
      boundary: 0,
      // bytes
      storage: 0
      // bytes
    };
    return typeof S == "number" || typeof S == "boolean" ? (y.boundary = 4, y.storage = 4) : S.isVector2 ? (y.boundary = 8, y.storage = 8) : S.isVector3 || S.isColor ? (y.boundary = 16, y.storage = 12) : S.isVector4 ? (y.boundary = 16, y.storage = 16) : S.isMatrix3 ? (y.boundary = 48, y.storage = 48) : S.isMatrix4 ? (y.boundary = 64, y.storage = 64) : S.isTexture ? console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group.") : console.warn("THREE.WebGLRenderer: Unsupported uniform value type.", S), y;
  }
  function m(S) {
    const y = S.target;
    y.removeEventListener("dispose", m);
    const v = o.indexOf(y.__bindingPointIndex);
    o.splice(v, 1), i.deleteBuffer(r[y.id]), delete r[y.id], delete s[y.id];
  }
  function d() {
    for (const S in r)
      i.deleteBuffer(r[S]);
    o = [], r = {}, s = {};
  }
  return {
    bind: c,
    update: l,
    dispose: d
  };
}
class hg {
  /**
   * Constructs a new WebGL renderer.
   *
   * @param {WebGLRenderer~Options} [parameters] - The configuration parameter.
   */
  constructor(t = {}) {
    const {
      canvas: e = nh(),
      context: n = null,
      depth: r = !0,
      stencil: s = !1,
      alpha: o = !1,
      antialias: a = !1,
      premultipliedAlpha: c = !0,
      preserveDrawingBuffer: l = !1,
      powerPreference: h = "default",
      failIfMajorPerformanceCaveat: u = !1,
      reversedDepthBuffer: f = !1
    } = t;
    this.isWebGLRenderer = !0;
    let p;
    if (n !== null) {
      if (typeof WebGLRenderingContext < "u" && n instanceof WebGLRenderingContext)
        throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");
      p = n.getContextAttributes().alpha;
    } else
      p = o;
    const g = new Uint32Array(4), x = new Int32Array(4);
    let m = null, d = null;
    const S = [], y = [];
    this.domElement = e, this.debug = {
      /**
       * Enables error checking and reporting when shader programs are being compiled.
       * @type {boolean}
       */
      checkShaderErrors: !0,
      /**
       * Callback for custom error reporting.
       * @type {?Function}
       */
      onShaderError: null
    }, this.autoClear = !0, this.autoClearColor = !0, this.autoClearDepth = !0, this.autoClearStencil = !0, this.sortObjects = !0, this.clippingPlanes = [], this.localClippingEnabled = !1, this.toneMapping = wn, this.toneMappingExposure = 1, this.transmissionResolutionScale = 1;
    const v = this;
    let A = !1;
    this._outputColorSpace = we;
    let w = 0, R = 0, P = null, b = -1, E = null;
    const D = new ae(), k = new ae();
    let Y = null;
    const J = new Xt(0);
    let tt = 0, Q = e.width, st = e.height, B = 1, ft = null, _t = null;
    const St = new ae(0, 0, Q, st), Bt = new ae(0, 0, Q, st);
    let qt = !1;
    const Kt = new zo();
    let Wt = !1, G = !1;
    const et = new $t(), yt = new U(), wt = new ae(), Rt = { background: null, fog: null, environment: null, overrideMaterial: null, isScene: !0 };
    let Ot = !1;
    function Qt() {
      return P === null ? B : 1;
    }
    let C = n;
    function rt(T, z) {
      return e.getContext(T, z);
    }
    try {
      const T = {
        alpha: !0,
        depth: r,
        stencil: s,
        antialias: a,
        premultipliedAlpha: c,
        preserveDrawingBuffer: l,
        powerPreference: h,
        failIfMajorPerformanceCaveat: u
      };
      if ("setAttribute" in e && e.setAttribute("data-engine", "three.js r180"), e.addEventListener("webglcontextlost", mt, !1), e.addEventListener("webglcontextrestored", At, !1), e.addEventListener("webglcontextcreationerror", ct, !1), C === null) {
        const z = "webgl2";
        if (C = rt(z, T), C === null)
          throw rt(z) ? new Error("Error creating WebGL context with your selected attributes.") : new Error("Error creating WebGL context.");
      }
    } catch (T) {
      throw console.error("THREE.WebGLRenderer: " + T.message), T;
    }
    let nt, I, N, $, K, V, pt, q, M, _, L, W, O, X, dt, at, Et, Tt, ot, vt, Nt, Dt, xt, kt;
    function F() {
      nt = new Mp(C), nt.init(), Dt = new ng(C, nt), I = new dp(C, nt, t, Dt), N = new tg(C, nt), I.reversedDepthBuffer && f && N.buffers.depth.setReversed(!0), $ = new Ep(C), K = new Hm(), V = new eg(C, nt, N, K, I, Dt, $), pt = new mp(v), q = new xp(v), M = new Ru(C), xt = new up(C, M), _ = new yp(C, M, $, xt), L = new Tp(C, _, M, $), ot = new bp(C, I, V), at = new pp(K), W = new km(v, pt, q, nt, I, xt, at), O = new cg(v, K), X = new Gm(), dt = new Zm(nt), Tt = new hp(v, pt, q, N, L, p, c), Et = new $m(v, L, I), kt = new lg(C, $, I, N), vt = new fp(C, nt, $), Nt = new Sp(C, nt, $), $.programs = W.programs, v.capabilities = I, v.extensions = nt, v.properties = K, v.renderLists = X, v.shadowMap = Et, v.state = N, v.info = $;
    }
    F();
    const ut = new og(v, C);
    this.xr = ut, this.getContext = function() {
      return C;
    }, this.getContextAttributes = function() {
      return C.getContextAttributes();
    }, this.forceContextLoss = function() {
      const T = nt.get("WEBGL_lose_context");
      T && T.loseContext();
    }, this.forceContextRestore = function() {
      const T = nt.get("WEBGL_lose_context");
      T && T.restoreContext();
    }, this.getPixelRatio = function() {
      return B;
    }, this.setPixelRatio = function(T) {
      T !== void 0 && (B = T, this.setSize(Q, st, !1));
    }, this.getSize = function(T) {
      return T.set(Q, st);
    }, this.setSize = function(T, z, Z = !0) {
      if (ut.isPresenting) {
        console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");
        return;
      }
      Q = T, st = z, e.width = Math.floor(T * B), e.height = Math.floor(z * B), Z === !0 && (e.style.width = T + "px", e.style.height = z + "px"), this.setViewport(0, 0, T, z);
    }, this.getDrawingBufferSize = function(T) {
      return T.set(Q * B, st * B).floor();
    }, this.setDrawingBufferSize = function(T, z, Z) {
      Q = T, st = z, B = Z, e.width = Math.floor(T * Z), e.height = Math.floor(z * Z), this.setViewport(0, 0, T, z);
    }, this.getCurrentViewport = function(T) {
      return T.copy(D);
    }, this.getViewport = function(T) {
      return T.copy(St);
    }, this.setViewport = function(T, z, Z, j) {
      T.isVector4 ? St.set(T.x, T.y, T.z, T.w) : St.set(T, z, Z, j), N.viewport(D.copy(St).multiplyScalar(B).round());
    }, this.getScissor = function(T) {
      return T.copy(Bt);
    }, this.setScissor = function(T, z, Z, j) {
      T.isVector4 ? Bt.set(T.x, T.y, T.z, T.w) : Bt.set(T, z, Z, j), N.scissor(k.copy(Bt).multiplyScalar(B).round());
    }, this.getScissorTest = function() {
      return qt;
    }, this.setScissorTest = function(T) {
      N.setScissorTest(qt = T);
    }, this.setOpaqueSort = function(T) {
      ft = T;
    }, this.setTransparentSort = function(T) {
      _t = T;
    }, this.getClearColor = function(T) {
      return T.copy(Tt.getClearColor());
    }, this.setClearColor = function() {
      Tt.setClearColor(...arguments);
    }, this.getClearAlpha = function() {
      return Tt.getClearAlpha();
    }, this.setClearAlpha = function() {
      Tt.setClearAlpha(...arguments);
    }, this.clear = function(T = !0, z = !0, Z = !0) {
      let j = 0;
      if (T) {
        let H = !1;
        if (P !== null) {
          const lt = P.texture.format;
          H = lt === Io || lt === Lo || lt === Do;
        }
        if (H) {
          const lt = P.texture.type, Mt = lt === en || lt === Hn || lt === zi || lt === ki || lt === Co || lt === Po, Ct = Tt.getClearColor(), bt = Tt.getClearAlpha(), Ut = Ct.r, Ft = Ct.g, Lt = Ct.b;
          Mt ? (g[0] = Ut, g[1] = Ft, g[2] = Lt, g[3] = bt, C.clearBufferuiv(C.COLOR, 0, g)) : (x[0] = Ut, x[1] = Ft, x[2] = Lt, x[3] = bt, C.clearBufferiv(C.COLOR, 0, x));
        } else
          j |= C.COLOR_BUFFER_BIT;
      }
      z && (j |= C.DEPTH_BUFFER_BIT), Z && (j |= C.STENCIL_BUFFER_BIT, this.state.buffers.stencil.setMask(4294967295)), C.clear(j);
    }, this.clearColor = function() {
      this.clear(!0, !1, !1);
    }, this.clearDepth = function() {
      this.clear(!1, !0, !1);
    }, this.clearStencil = function() {
      this.clear(!1, !1, !0);
    }, this.dispose = function() {
      e.removeEventListener("webglcontextlost", mt, !1), e.removeEventListener("webglcontextrestored", At, !1), e.removeEventListener("webglcontextcreationerror", ct, !1), Tt.dispose(), X.dispose(), dt.dispose(), K.dispose(), pt.dispose(), q.dispose(), L.dispose(), xt.dispose(), kt.dispose(), W.dispose(), ut.dispose(), ut.removeEventListener("sessionstart", Ze), ut.removeEventListener("sessionend", ta), Rn.stop();
    };
    function mt(T) {
      T.preventDefault(), console.log("THREE.WebGLRenderer: Context Lost."), A = !0;
    }
    function At() {
      console.log("THREE.WebGLRenderer: Context Restored."), A = !1;
      const T = $.autoReset, z = Et.enabled, Z = Et.autoUpdate, j = Et.needsUpdate, H = Et.type;
      F(), $.autoReset = T, Et.enabled = z, Et.autoUpdate = Z, Et.needsUpdate = j, Et.type = H;
    }
    function ct(T) {
      console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ", T.statusMessage);
    }
    function it(T) {
      const z = T.target;
      z.removeEventListener("dispose", it), Pt(z);
    }
    function Pt(T) {
      zt(T), K.remove(T);
    }
    function zt(T) {
      const z = K.get(T).programs;
      z !== void 0 && (z.forEach(function(Z) {
        W.releaseProgram(Z);
      }), T.isShaderMaterial && W.releaseShaderCache(T));
    }
    this.renderBufferDirect = function(T, z, Z, j, H, lt) {
      z === null && (z = Rt);
      const Mt = H.isMesh && H.matrixWorld.determinant() < 0, Ct = cl(T, z, Z, j, H);
      N.setMaterial(j, Mt);
      let bt = Z.index, Ut = 1;
      if (j.wireframe === !0) {
        if (bt = _.getWireframeAttribute(Z), bt === void 0) return;
        Ut = 2;
      }
      const Ft = Z.drawRange, Lt = Z.attributes.position;
      let Yt = Ft.start * Ut, te = (Ft.start + Ft.count) * Ut;
      lt !== null && (Yt = Math.max(Yt, lt.start * Ut), te = Math.min(te, (lt.start + lt.count) * Ut)), bt !== null ? (Yt = Math.max(Yt, 0), te = Math.min(te, bt.count)) : Lt != null && (Yt = Math.max(Yt, 0), te = Math.min(te, Lt.count));
      const ue = te - Yt;
      if (ue < 0 || ue === 1 / 0) return;
      xt.setup(H, j, Ct, Z, bt);
      let oe, re = vt;
      if (bt !== null && (oe = M.get(bt), re = Nt, re.setIndex(oe)), H.isMesh)
        j.wireframe === !0 ? (N.setLineWidth(j.wireframeLinewidth * Qt()), re.setMode(C.LINES)) : re.setMode(C.TRIANGLES);
      else if (H.isLine) {
        let It = j.linewidth;
        It === void 0 && (It = 1), N.setLineWidth(It * Qt()), H.isLineSegments ? re.setMode(C.LINES) : H.isLineLoop ? re.setMode(C.LINE_LOOP) : re.setMode(C.LINE_STRIP);
      } else H.isPoints ? re.setMode(C.POINTS) : H.isSprite && re.setMode(C.TRIANGLES);
      if (H.isBatchedMesh)
        if (H._multiDrawInstances !== null)
          Wi("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."), re.renderMultiDrawInstances(H._multiDrawStarts, H._multiDrawCounts, H._multiDrawCount, H._multiDrawInstances);
        else if (nt.get("WEBGL_multi_draw"))
          re.renderMultiDraw(H._multiDrawStarts, H._multiDrawCounts, H._multiDrawCount);
        else {
          const It = H._multiDrawStarts, ce = H._multiDrawCounts, Zt = H._multiDrawCount, De = bt ? M.get(bt).bytesPerElement : 1, Yn = K.get(j).currentProgram.getUniforms();
          for (let Le = 0; Le < Zt; Le++)
            Yn.setValue(C, "_gl_DrawID", Le), re.render(It[Le] / De, ce[Le]);
        }
      else if (H.isInstancedMesh)
        re.renderInstances(Yt, ue, H.count);
      else if (Z.isInstancedBufferGeometry) {
        const It = Z._maxInstanceCount !== void 0 ? Z._maxInstanceCount : 1 / 0, ce = Math.min(Z.instanceCount, It);
        re.renderInstances(Yt, ue, ce);
      } else
        re.render(Yt, ue);
    };
    function se(T, z, Z) {
      T.transparent === !0 && T.side === Fe && T.forceSinglePass === !1 ? (T.side = Ae, T.needsUpdate = !0, $i(T, z, Z), T.side = An, T.needsUpdate = !0, $i(T, z, Z), T.side = Fe) : $i(T, z, Z);
    }
    this.compile = function(T, z, Z = null) {
      Z === null && (Z = T), d = dt.get(Z), d.init(z), y.push(d), Z.traverseVisible(function(H) {
        H.isLight && H.layers.test(z.layers) && (d.pushLight(H), H.castShadow && d.pushShadow(H));
      }), T !== Z && T.traverseVisible(function(H) {
        H.isLight && H.layers.test(z.layers) && (d.pushLight(H), H.castShadow && d.pushShadow(H));
      }), d.setupLights();
      const j = /* @__PURE__ */ new Set();
      return T.traverse(function(H) {
        if (!(H.isMesh || H.isPoints || H.isLine || H.isSprite))
          return;
        const lt = H.material;
        if (lt)
          if (Array.isArray(lt))
            for (let Mt = 0; Mt < lt.length; Mt++) {
              const Ct = lt[Mt];
              se(Ct, Z, H), j.add(Ct);
            }
          else
            se(lt, Z, H), j.add(lt);
      }), d = y.pop(), j;
    }, this.compileAsync = function(T, z, Z = null) {
      const j = this.compile(T, z, Z);
      return new Promise((H) => {
        function lt() {
          if (j.forEach(function(Mt) {
            K.get(Mt).currentProgram.isReady() && j.delete(Mt);
          }), j.size === 0) {
            H(T);
            return;
          }
          setTimeout(lt, 10);
        }
        nt.get("KHR_parallel_shader_compile") !== null ? lt() : setTimeout(lt, 10);
      });
    };
    let Jt = null;
    function sn(T) {
      Jt && Jt(T);
    }
    function Ze() {
      Rn.stop();
    }
    function ta() {
      Rn.start();
    }
    const Rn = new Jc();
    Rn.setAnimationLoop(sn), typeof self < "u" && Rn.setContext(self), this.setAnimationLoop = function(T) {
      Jt = T, ut.setAnimationLoop(T), T === null ? Rn.stop() : Rn.start();
    }, ut.addEventListener("sessionstart", Ze), ut.addEventListener("sessionend", ta), this.render = function(T, z) {
      if (z !== void 0 && z.isCamera !== !0) {
        console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");
        return;
      }
      if (A === !0) return;
      if (T.matrixWorldAutoUpdate === !0 && T.updateMatrixWorld(), z.parent === null && z.matrixWorldAutoUpdate === !0 && z.updateMatrixWorld(), ut.enabled === !0 && ut.isPresenting === !0 && (ut.cameraAutoUpdate === !0 && ut.updateCamera(z), z = ut.getCamera()), T.isScene === !0 && T.onBeforeRender(v, T, z, P), d = dt.get(T, y.length), d.init(z), y.push(d), et.multiplyMatrices(z.projectionMatrix, z.matrixWorldInverse), Kt.setFromProjectionMatrix(et, tn, z.reversedDepth), G = this.localClippingEnabled, Wt = at.init(this.clippingPlanes, G), m = X.get(T, S.length), m.init(), S.push(m), ut.enabled === !0 && ut.isPresenting === !0) {
        const lt = v.xr.getDepthSensingMesh();
        lt !== null && Wr(lt, z, -1 / 0, v.sortObjects);
      }
      Wr(T, z, 0, v.sortObjects), m.finish(), v.sortObjects === !0 && m.sort(ft, _t), Ot = ut.enabled === !1 || ut.isPresenting === !1 || ut.hasDepthSensing() === !1, Ot && Tt.addToRenderList(m, T), this.info.render.frame++, Wt === !0 && at.beginShadows();
      const Z = d.state.shadowsArray;
      Et.render(Z, T, z), Wt === !0 && at.endShadows(), this.info.autoReset === !0 && this.info.reset();
      const j = m.opaque, H = m.transmissive;
      if (d.setupLights(), z.isArrayCamera) {
        const lt = z.cameras;
        if (H.length > 0)
          for (let Mt = 0, Ct = lt.length; Mt < Ct; Mt++) {
            const bt = lt[Mt];
            na(j, H, T, bt);
          }
        Ot && Tt.render(T);
        for (let Mt = 0, Ct = lt.length; Mt < Ct; Mt++) {
          const bt = lt[Mt];
          ea(m, T, bt, bt.viewport);
        }
      } else
        H.length > 0 && na(j, H, T, z), Ot && Tt.render(T), ea(m, T, z);
      P !== null && R === 0 && (V.updateMultisampleRenderTarget(P), V.updateRenderTargetMipmap(P)), T.isScene === !0 && T.onAfterRender(v, T, z), xt.resetDefaultState(), b = -1, E = null, y.pop(), y.length > 0 ? (d = y[y.length - 1], Wt === !0 && at.setGlobalState(v.clippingPlanes, d.state.camera)) : d = null, S.pop(), S.length > 0 ? m = S[S.length - 1] : m = null;
    };
    function Wr(T, z, Z, j) {
      if (T.visible === !1) return;
      if (T.layers.test(z.layers)) {
        if (T.isGroup)
          Z = T.renderOrder;
        else if (T.isLOD)
          T.autoUpdate === !0 && T.update(z);
        else if (T.isLight)
          d.pushLight(T), T.castShadow && d.pushShadow(T);
        else if (T.isSprite) {
          if (!T.frustumCulled || Kt.intersectsSprite(T)) {
            j && wt.setFromMatrixPosition(T.matrixWorld).applyMatrix4(et);
            const Mt = L.update(T), Ct = T.material;
            Ct.visible && m.push(T, Mt, Ct, Z, wt.z, null);
          }
        } else if ((T.isMesh || T.isLine || T.isPoints) && (!T.frustumCulled || Kt.intersectsObject(T))) {
          const Mt = L.update(T), Ct = T.material;
          if (j && (T.boundingSphere !== void 0 ? (T.boundingSphere === null && T.computeBoundingSphere(), wt.copy(T.boundingSphere.center)) : (Mt.boundingSphere === null && Mt.computeBoundingSphere(), wt.copy(Mt.boundingSphere.center)), wt.applyMatrix4(T.matrixWorld).applyMatrix4(et)), Array.isArray(Ct)) {
            const bt = Mt.groups;
            for (let Ut = 0, Ft = bt.length; Ut < Ft; Ut++) {
              const Lt = bt[Ut], Yt = Ct[Lt.materialIndex];
              Yt && Yt.visible && m.push(T, Mt, Yt, Z, wt.z, Lt);
            }
          } else Ct.visible && m.push(T, Mt, Ct, Z, wt.z, null);
        }
      }
      const lt = T.children;
      for (let Mt = 0, Ct = lt.length; Mt < Ct; Mt++)
        Wr(lt[Mt], z, Z, j);
    }
    function ea(T, z, Z, j) {
      const H = T.opaque, lt = T.transmissive, Mt = T.transparent;
      d.setupLightsView(Z), Wt === !0 && at.setGlobalState(v.clippingPlanes, Z), j && N.viewport(D.copy(j)), H.length > 0 && Ji(H, z, Z), lt.length > 0 && Ji(lt, z, Z), Mt.length > 0 && Ji(Mt, z, Z), N.buffers.depth.setTest(!0), N.buffers.depth.setMask(!0), N.buffers.color.setMask(!0), N.setPolygonOffset(!1);
    }
    function na(T, z, Z, j) {
      if ((Z.isScene === !0 ? Z.overrideMaterial : null) !== null)
        return;
      d.state.transmissionRenderTarget[j.id] === void 0 && (d.state.transmissionRenderTarget[j.id] = new mn(1, 1, {
        generateMipmaps: !0,
        type: nt.has("EXT_color_buffer_half_float") || nt.has("EXT_color_buffer_float") ? Ki : en,
        minFilter: bn,
        samples: 4,
        stencilBuffer: s,
        resolveDepthBuffer: !1,
        resolveStencilBuffer: !1,
        colorSpace: jt.workingColorSpace
      }));
      const lt = d.state.transmissionRenderTarget[j.id], Mt = j.viewport || D;
      lt.setSize(Mt.z * v.transmissionResolutionScale, Mt.w * v.transmissionResolutionScale);
      const Ct = v.getRenderTarget(), bt = v.getActiveCubeFace(), Ut = v.getActiveMipmapLevel();
      v.setRenderTarget(lt), v.getClearColor(J), tt = v.getClearAlpha(), tt < 1 && v.setClearColor(16777215, 0.5), v.clear(), Ot && Tt.render(Z);
      const Ft = v.toneMapping;
      v.toneMapping = wn;
      const Lt = j.viewport;
      if (j.viewport !== void 0 && (j.viewport = void 0), d.setupLightsView(j), Wt === !0 && at.setGlobalState(v.clippingPlanes, j), Ji(T, Z, j), V.updateMultisampleRenderTarget(lt), V.updateRenderTargetMipmap(lt), nt.has("WEBGL_multisampled_render_to_texture") === !1) {
        let Yt = !1;
        for (let te = 0, ue = z.length; te < ue; te++) {
          const oe = z[te], re = oe.object, It = oe.geometry, ce = oe.material, Zt = oe.group;
          if (ce.side === Fe && re.layers.test(j.layers)) {
            const De = ce.side;
            ce.side = Ae, ce.needsUpdate = !0, ia(re, Z, j, It, ce, Zt), ce.side = De, ce.needsUpdate = !0, Yt = !0;
          }
        }
        Yt === !0 && (V.updateMultisampleRenderTarget(lt), V.updateRenderTargetMipmap(lt));
      }
      v.setRenderTarget(Ct, bt, Ut), v.setClearColor(J, tt), Lt !== void 0 && (j.viewport = Lt), v.toneMapping = Ft;
    }
    function Ji(T, z, Z) {
      const j = z.isScene === !0 ? z.overrideMaterial : null;
      for (let H = 0, lt = T.length; H < lt; H++) {
        const Mt = T[H], Ct = Mt.object, bt = Mt.geometry, Ut = Mt.group;
        let Ft = Mt.material;
        Ft.allowOverride === !0 && j !== null && (Ft = j), Ct.layers.test(Z.layers) && ia(Ct, z, Z, bt, Ft, Ut);
      }
    }
    function ia(T, z, Z, j, H, lt) {
      T.onBeforeRender(v, z, Z, j, H, lt), T.modelViewMatrix.multiplyMatrices(Z.matrixWorldInverse, T.matrixWorld), T.normalMatrix.getNormalMatrix(T.modelViewMatrix), H.onBeforeRender(v, z, Z, j, T, lt), H.transparent === !0 && H.side === Fe && H.forceSinglePass === !1 ? (H.side = Ae, H.needsUpdate = !0, v.renderBufferDirect(Z, z, j, H, T, lt), H.side = An, H.needsUpdate = !0, v.renderBufferDirect(Z, z, j, H, T, lt), H.side = Fe) : v.renderBufferDirect(Z, z, j, H, T, lt), T.onAfterRender(v, z, Z, j, H, lt);
    }
    function $i(T, z, Z) {
      z.isScene !== !0 && (z = Rt);
      const j = K.get(T), H = d.state.lights, lt = d.state.shadowsArray, Mt = H.state.version, Ct = W.getParameters(T, H.state, lt, z, Z), bt = W.getProgramCacheKey(Ct);
      let Ut = j.programs;
      j.environment = T.isMeshStandardMaterial ? z.environment : null, j.fog = z.fog, j.envMap = (T.isMeshStandardMaterial ? q : pt).get(T.envMap || j.environment), j.envMapRotation = j.environment !== null && T.envMap === null ? z.environmentRotation : T.envMapRotation, Ut === void 0 && (T.addEventListener("dispose", it), Ut = /* @__PURE__ */ new Map(), j.programs = Ut);
      let Ft = Ut.get(bt);
      if (Ft !== void 0) {
        if (j.currentProgram === Ft && j.lightsStateVersion === Mt)
          return sa(T, Ct), Ft;
      } else
        Ct.uniforms = W.getUniforms(T), T.onBeforeCompile(Ct, v), Ft = W.acquireProgram(Ct, bt), Ut.set(bt, Ft), j.uniforms = Ct.uniforms;
      const Lt = j.uniforms;
      return (!T.isShaderMaterial && !T.isRawShaderMaterial || T.clipping === !0) && (Lt.clippingPlanes = at.uniform), sa(T, Ct), j.needsLights = hl(T), j.lightsStateVersion = Mt, j.needsLights && (Lt.ambientLightColor.value = H.state.ambient, Lt.lightProbe.value = H.state.probe, Lt.directionalLights.value = H.state.directional, Lt.directionalLightShadows.value = H.state.directionalShadow, Lt.spotLights.value = H.state.spot, Lt.spotLightShadows.value = H.state.spotShadow, Lt.rectAreaLights.value = H.state.rectArea, Lt.ltc_1.value = H.state.rectAreaLTC1, Lt.ltc_2.value = H.state.rectAreaLTC2, Lt.pointLights.value = H.state.point, Lt.pointLightShadows.value = H.state.pointShadow, Lt.hemisphereLights.value = H.state.hemi, Lt.directionalShadowMap.value = H.state.directionalShadowMap, Lt.directionalShadowMatrix.value = H.state.directionalShadowMatrix, Lt.spotShadowMap.value = H.state.spotShadowMap, Lt.spotLightMatrix.value = H.state.spotLightMatrix, Lt.spotLightMap.value = H.state.spotLightMap, Lt.pointShadowMap.value = H.state.pointShadowMap, Lt.pointShadowMatrix.value = H.state.pointShadowMatrix), j.currentProgram = Ft, j.uniformsList = null, Ft;
    }
    function ra(T) {
      if (T.uniformsList === null) {
        const z = T.currentProgram.getUniforms();
        T.uniformsList = Ir.seqWithValue(z.seq, T.uniforms);
      }
      return T.uniformsList;
    }
    function sa(T, z) {
      const Z = K.get(T);
      Z.outputColorSpace = z.outputColorSpace, Z.batching = z.batching, Z.batchingColor = z.batchingColor, Z.instancing = z.instancing, Z.instancingColor = z.instancingColor, Z.instancingMorph = z.instancingMorph, Z.skinning = z.skinning, Z.morphTargets = z.morphTargets, Z.morphNormals = z.morphNormals, Z.morphColors = z.morphColors, Z.morphTargetsCount = z.morphTargetsCount, Z.numClippingPlanes = z.numClippingPlanes, Z.numIntersection = z.numClipIntersection, Z.vertexAlphas = z.vertexAlphas, Z.vertexTangents = z.vertexTangents, Z.toneMapping = z.toneMapping;
    }
    function cl(T, z, Z, j, H) {
      z.isScene !== !0 && (z = Rt), V.resetTextureUnits();
      const lt = z.fog, Mt = j.isMeshStandardMaterial ? z.environment : null, Ct = P === null ? v.outputColorSpace : P.isXRRenderTarget === !0 ? P.texture.colorSpace : Mi, bt = (j.isMeshStandardMaterial ? q : pt).get(j.envMap || Mt), Ut = j.vertexColors === !0 && !!Z.attributes.color && Z.attributes.color.itemSize === 4, Ft = !!Z.attributes.tangent && (!!j.normalMap || j.anisotropy > 0), Lt = !!Z.morphAttributes.position, Yt = !!Z.morphAttributes.normal, te = !!Z.morphAttributes.color;
      let ue = wn;
      j.toneMapped && (P === null || P.isXRRenderTarget === !0) && (ue = v.toneMapping);
      const oe = Z.morphAttributes.position || Z.morphAttributes.normal || Z.morphAttributes.color, re = oe !== void 0 ? oe.length : 0, It = K.get(j), ce = d.state.lights;
      if (Wt === !0 && (G === !0 || T !== E)) {
        const Ee = T === E && j.id === b;
        at.setState(j, T, Ee);
      }
      let Zt = !1;
      j.version === It.__version ? (It.needsLights && It.lightsStateVersion !== ce.state.version || It.outputColorSpace !== Ct || H.isBatchedMesh && It.batching === !1 || !H.isBatchedMesh && It.batching === !0 || H.isBatchedMesh && It.batchingColor === !0 && H.colorTexture === null || H.isBatchedMesh && It.batchingColor === !1 && H.colorTexture !== null || H.isInstancedMesh && It.instancing === !1 || !H.isInstancedMesh && It.instancing === !0 || H.isSkinnedMesh && It.skinning === !1 || !H.isSkinnedMesh && It.skinning === !0 || H.isInstancedMesh && It.instancingColor === !0 && H.instanceColor === null || H.isInstancedMesh && It.instancingColor === !1 && H.instanceColor !== null || H.isInstancedMesh && It.instancingMorph === !0 && H.morphTexture === null || H.isInstancedMesh && It.instancingMorph === !1 && H.morphTexture !== null || It.envMap !== bt || j.fog === !0 && It.fog !== lt || It.numClippingPlanes !== void 0 && (It.numClippingPlanes !== at.numPlanes || It.numIntersection !== at.numIntersection) || It.vertexAlphas !== Ut || It.vertexTangents !== Ft || It.morphTargets !== Lt || It.morphNormals !== Yt || It.morphColors !== te || It.toneMapping !== ue || It.morphTargetsCount !== re) && (Zt = !0) : (Zt = !0, It.__version = j.version);
      let De = It.currentProgram;
      Zt === !0 && (De = $i(j, z, H));
      let Yn = !1, Le = !1, Ti = !1;
      const le = De.getUniforms(), Be = It.uniforms;
      if (N.useProgram(De.program) && (Yn = !0, Le = !0, Ti = !0), j.id !== b && (b = j.id, Le = !0), Yn || E !== T) {
        N.buffers.depth.getReversed() && T.reversedDepth !== !0 && (T._reversedDepth = !0, T.updateProjectionMatrix()), le.setValue(C, "projectionMatrix", T.projectionMatrix), le.setValue(C, "viewMatrix", T.matrixWorldInverse);
        const Ce = le.map.cameraPosition;
        Ce !== void 0 && Ce.setValue(C, yt.setFromMatrixPosition(T.matrixWorld)), I.logarithmicDepthBuffer && le.setValue(
          C,
          "logDepthBufFC",
          2 / (Math.log(T.far + 1) / Math.LN2)
        ), (j.isMeshPhongMaterial || j.isMeshToonMaterial || j.isMeshLambertMaterial || j.isMeshBasicMaterial || j.isMeshStandardMaterial || j.isShaderMaterial) && le.setValue(C, "isOrthographic", T.isOrthographicCamera === !0), E !== T && (E = T, Le = !0, Ti = !0);
      }
      if (H.isSkinnedMesh) {
        le.setOptional(C, H, "bindMatrix"), le.setOptional(C, H, "bindMatrixInverse");
        const Ee = H.skeleton;
        Ee && (Ee.boneTexture === null && Ee.computeBoneTexture(), le.setValue(C, "boneTexture", Ee.boneTexture, V));
      }
      H.isBatchedMesh && (le.setOptional(C, H, "batchingTexture"), le.setValue(C, "batchingTexture", H._matricesTexture, V), le.setOptional(C, H, "batchingIdTexture"), le.setValue(C, "batchingIdTexture", H._indirectTexture, V), le.setOptional(C, H, "batchingColorTexture"), H._colorsTexture !== null && le.setValue(C, "batchingColorTexture", H._colorsTexture, V));
      const ze = Z.morphAttributes;
      if ((ze.position !== void 0 || ze.normal !== void 0 || ze.color !== void 0) && ot.update(H, Z, De), (Le || It.receiveShadow !== H.receiveShadow) && (It.receiveShadow = H.receiveShadow, le.setValue(C, "receiveShadow", H.receiveShadow)), j.isMeshGouraudMaterial && j.envMap !== null && (Be.envMap.value = bt, Be.flipEnvMap.value = bt.isCubeTexture && bt.isRenderTargetTexture === !1 ? -1 : 1), j.isMeshStandardMaterial && j.envMap === null && z.environment !== null && (Be.envMapIntensity.value = z.environmentIntensity), Le && (le.setValue(C, "toneMappingExposure", v.toneMappingExposure), It.needsLights && ll(Be, Ti), lt && j.fog === !0 && O.refreshFogUniforms(Be, lt), O.refreshMaterialUniforms(Be, j, B, st, d.state.transmissionRenderTarget[T.id]), Ir.upload(C, ra(It), Be, V)), j.isShaderMaterial && j.uniformsNeedUpdate === !0 && (Ir.upload(C, ra(It), Be, V), j.uniformsNeedUpdate = !1), j.isSpriteMaterial && le.setValue(C, "center", H.center), le.setValue(C, "modelViewMatrix", H.modelViewMatrix), le.setValue(C, "normalMatrix", H.normalMatrix), le.setValue(C, "modelMatrix", H.matrixWorld), j.isShaderMaterial || j.isRawShaderMaterial) {
        const Ee = j.uniformsGroups;
        for (let Ce = 0, Xr = Ee.length; Ce < Xr; Ce++) {
          const Cn = Ee[Ce];
          kt.update(Cn, De), kt.bind(Cn, De);
        }
      }
      return De;
    }
    function ll(T, z) {
      T.ambientLightColor.needsUpdate = z, T.lightProbe.needsUpdate = z, T.directionalLights.needsUpdate = z, T.directionalLightShadows.needsUpdate = z, T.pointLights.needsUpdate = z, T.pointLightShadows.needsUpdate = z, T.spotLights.needsUpdate = z, T.spotLightShadows.needsUpdate = z, T.rectAreaLights.needsUpdate = z, T.hemisphereLights.needsUpdate = z;
    }
    function hl(T) {
      return T.isMeshLambertMaterial || T.isMeshToonMaterial || T.isMeshPhongMaterial || T.isMeshStandardMaterial || T.isShadowMaterial || T.isShaderMaterial && T.lights === !0;
    }
    this.getActiveCubeFace = function() {
      return w;
    }, this.getActiveMipmapLevel = function() {
      return R;
    }, this.getRenderTarget = function() {
      return P;
    }, this.setRenderTargetTextures = function(T, z, Z) {
      const j = K.get(T);
      j.__autoAllocateDepthBuffer = T.resolveDepthBuffer === !1, j.__autoAllocateDepthBuffer === !1 && (j.__useRenderToTexture = !1), K.get(T.texture).__webglTexture = z, K.get(T.depthTexture).__webglTexture = j.__autoAllocateDepthBuffer ? void 0 : Z, j.__hasExternalTextures = !0;
    }, this.setRenderTargetFramebuffer = function(T, z) {
      const Z = K.get(T);
      Z.__webglFramebuffer = z, Z.__useDefaultFramebuffer = z === void 0;
    };
    const ul = C.createFramebuffer();
    this.setRenderTarget = function(T, z = 0, Z = 0) {
      P = T, w = z, R = Z;
      let j = !0, H = null, lt = !1, Mt = !1;
      if (T) {
        const bt = K.get(T);
        if (bt.__useDefaultFramebuffer !== void 0)
          N.bindFramebuffer(C.FRAMEBUFFER, null), j = !1;
        else if (bt.__webglFramebuffer === void 0)
          V.setupRenderTarget(T);
        else if (bt.__hasExternalTextures)
          V.rebindTextures(T, K.get(T.texture).__webglTexture, K.get(T.depthTexture).__webglTexture);
        else if (T.depthBuffer) {
          const Lt = T.depthTexture;
          if (bt.__boundDepthTexture !== Lt) {
            if (Lt !== null && K.has(Lt) && (T.width !== Lt.image.width || T.height !== Lt.image.height))
              throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");
            V.setupDepthRenderbuffer(T);
          }
        }
        const Ut = T.texture;
        (Ut.isData3DTexture || Ut.isDataArrayTexture || Ut.isCompressedArrayTexture) && (Mt = !0);
        const Ft = K.get(T).__webglFramebuffer;
        T.isWebGLCubeRenderTarget ? (Array.isArray(Ft[z]) ? H = Ft[z][Z] : H = Ft[z], lt = !0) : T.samples > 0 && V.useMultisampledRTT(T) === !1 ? H = K.get(T).__webglMultisampledFramebuffer : Array.isArray(Ft) ? H = Ft[Z] : H = Ft, D.copy(T.viewport), k.copy(T.scissor), Y = T.scissorTest;
      } else
        D.copy(St).multiplyScalar(B).floor(), k.copy(Bt).multiplyScalar(B).floor(), Y = qt;
      if (Z !== 0 && (H = ul), N.bindFramebuffer(C.FRAMEBUFFER, H) && j && N.drawBuffers(T, H), N.viewport(D), N.scissor(k), N.setScissorTest(Y), lt) {
        const bt = K.get(T.texture);
        C.framebufferTexture2D(C.FRAMEBUFFER, C.COLOR_ATTACHMENT0, C.TEXTURE_CUBE_MAP_POSITIVE_X + z, bt.__webglTexture, Z);
      } else if (Mt) {
        const bt = z;
        for (let Ut = 0; Ut < T.textures.length; Ut++) {
          const Ft = K.get(T.textures[Ut]);
          C.framebufferTextureLayer(C.FRAMEBUFFER, C.COLOR_ATTACHMENT0 + Ut, Ft.__webglTexture, Z, bt);
        }
      } else if (T !== null && Z !== 0) {
        const bt = K.get(T.texture);
        C.framebufferTexture2D(C.FRAMEBUFFER, C.COLOR_ATTACHMENT0, C.TEXTURE_2D, bt.__webglTexture, Z);
      }
      b = -1;
    }, this.readRenderTargetPixels = function(T, z, Z, j, H, lt, Mt, Ct = 0) {
      if (!(T && T.isWebGLRenderTarget)) {
        console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");
        return;
      }
      let bt = K.get(T).__webglFramebuffer;
      if (T.isWebGLCubeRenderTarget && Mt !== void 0 && (bt = bt[Mt]), bt) {
        N.bindFramebuffer(C.FRAMEBUFFER, bt);
        try {
          const Ut = T.textures[Ct], Ft = Ut.format, Lt = Ut.type;
          if (!I.textureFormatReadable(Ft)) {
            console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");
            return;
          }
          if (!I.textureTypeReadable(Lt)) {
            console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");
            return;
          }
          z >= 0 && z <= T.width - j && Z >= 0 && Z <= T.height - H && (T.textures.length > 1 && C.readBuffer(C.COLOR_ATTACHMENT0 + Ct), C.readPixels(z, Z, j, H, Dt.convert(Ft), Dt.convert(Lt), lt));
        } finally {
          const Ut = P !== null ? K.get(P).__webglFramebuffer : null;
          N.bindFramebuffer(C.FRAMEBUFFER, Ut);
        }
      }
    }, this.readRenderTargetPixelsAsync = async function(T, z, Z, j, H, lt, Mt, Ct = 0) {
      if (!(T && T.isWebGLRenderTarget))
        throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");
      let bt = K.get(T).__webglFramebuffer;
      if (T.isWebGLCubeRenderTarget && Mt !== void 0 && (bt = bt[Mt]), bt)
        if (z >= 0 && z <= T.width - j && Z >= 0 && Z <= T.height - H) {
          N.bindFramebuffer(C.FRAMEBUFFER, bt);
          const Ut = T.textures[Ct], Ft = Ut.format, Lt = Ut.type;
          if (!I.textureFormatReadable(Ft))
            throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");
          if (!I.textureTypeReadable(Lt))
            throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");
          const Yt = C.createBuffer();
          C.bindBuffer(C.PIXEL_PACK_BUFFER, Yt), C.bufferData(C.PIXEL_PACK_BUFFER, lt.byteLength, C.STREAM_READ), T.textures.length > 1 && C.readBuffer(C.COLOR_ATTACHMENT0 + Ct), C.readPixels(z, Z, j, H, Dt.convert(Ft), Dt.convert(Lt), 0);
          const te = P !== null ? K.get(P).__webglFramebuffer : null;
          N.bindFramebuffer(C.FRAMEBUFFER, te);
          const ue = C.fenceSync(C.SYNC_GPU_COMMANDS_COMPLETE, 0);
          return C.flush(), await ih(C, ue, 4), C.bindBuffer(C.PIXEL_PACK_BUFFER, Yt), C.getBufferSubData(C.PIXEL_PACK_BUFFER, 0, lt), C.deleteBuffer(Yt), C.deleteSync(ue), lt;
        } else
          throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.");
    }, this.copyFramebufferToTexture = function(T, z = null, Z = 0) {
      const j = Math.pow(2, -Z), H = Math.floor(T.image.width * j), lt = Math.floor(T.image.height * j), Mt = z !== null ? z.x : 0, Ct = z !== null ? z.y : 0;
      V.setTexture2D(T, 0), C.copyTexSubImage2D(C.TEXTURE_2D, Z, 0, 0, Mt, Ct, H, lt), N.unbindTexture();
    };
    const fl = C.createFramebuffer(), dl = C.createFramebuffer();
    this.copyTextureToTexture = function(T, z, Z = null, j = null, H = 0, lt = null) {
      lt === null && (H !== 0 ? (Wi("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."), lt = H, H = 0) : lt = 0);
      let Mt, Ct, bt, Ut, Ft, Lt, Yt, te, ue;
      const oe = T.isCompressedTexture ? T.mipmaps[lt] : T.image;
      if (Z !== null)
        Mt = Z.max.x - Z.min.x, Ct = Z.max.y - Z.min.y, bt = Z.isBox3 ? Z.max.z - Z.min.z : 1, Ut = Z.min.x, Ft = Z.min.y, Lt = Z.isBox3 ? Z.min.z : 0;
      else {
        const ze = Math.pow(2, -H);
        Mt = Math.floor(oe.width * ze), Ct = Math.floor(oe.height * ze), T.isDataArrayTexture ? bt = oe.depth : T.isData3DTexture ? bt = Math.floor(oe.depth * ze) : bt = 1, Ut = 0, Ft = 0, Lt = 0;
      }
      j !== null ? (Yt = j.x, te = j.y, ue = j.z) : (Yt = 0, te = 0, ue = 0);
      const re = Dt.convert(z.format), It = Dt.convert(z.type);
      let ce;
      z.isData3DTexture ? (V.setTexture3D(z, 0), ce = C.TEXTURE_3D) : z.isDataArrayTexture || z.isCompressedArrayTexture ? (V.setTexture2DArray(z, 0), ce = C.TEXTURE_2D_ARRAY) : (V.setTexture2D(z, 0), ce = C.TEXTURE_2D), C.pixelStorei(C.UNPACK_FLIP_Y_WEBGL, z.flipY), C.pixelStorei(C.UNPACK_PREMULTIPLY_ALPHA_WEBGL, z.premultiplyAlpha), C.pixelStorei(C.UNPACK_ALIGNMENT, z.unpackAlignment);
      const Zt = C.getParameter(C.UNPACK_ROW_LENGTH), De = C.getParameter(C.UNPACK_IMAGE_HEIGHT), Yn = C.getParameter(C.UNPACK_SKIP_PIXELS), Le = C.getParameter(C.UNPACK_SKIP_ROWS), Ti = C.getParameter(C.UNPACK_SKIP_IMAGES);
      C.pixelStorei(C.UNPACK_ROW_LENGTH, oe.width), C.pixelStorei(C.UNPACK_IMAGE_HEIGHT, oe.height), C.pixelStorei(C.UNPACK_SKIP_PIXELS, Ut), C.pixelStorei(C.UNPACK_SKIP_ROWS, Ft), C.pixelStorei(C.UNPACK_SKIP_IMAGES, Lt);
      const le = T.isDataArrayTexture || T.isData3DTexture, Be = z.isDataArrayTexture || z.isData3DTexture;
      if (T.isDepthTexture) {
        const ze = K.get(T), Ee = K.get(z), Ce = K.get(ze.__renderTarget), Xr = K.get(Ee.__renderTarget);
        N.bindFramebuffer(C.READ_FRAMEBUFFER, Ce.__webglFramebuffer), N.bindFramebuffer(C.DRAW_FRAMEBUFFER, Xr.__webglFramebuffer);
        for (let Cn = 0; Cn < bt; Cn++)
          le && (C.framebufferTextureLayer(C.READ_FRAMEBUFFER, C.COLOR_ATTACHMENT0, K.get(T).__webglTexture, H, Lt + Cn), C.framebufferTextureLayer(C.DRAW_FRAMEBUFFER, C.COLOR_ATTACHMENT0, K.get(z).__webglTexture, lt, ue + Cn)), C.blitFramebuffer(Ut, Ft, Mt, Ct, Yt, te, Mt, Ct, C.DEPTH_BUFFER_BIT, C.NEAREST);
        N.bindFramebuffer(C.READ_FRAMEBUFFER, null), N.bindFramebuffer(C.DRAW_FRAMEBUFFER, null);
      } else if (H !== 0 || T.isRenderTargetTexture || K.has(T)) {
        const ze = K.get(T), Ee = K.get(z);
        N.bindFramebuffer(C.READ_FRAMEBUFFER, fl), N.bindFramebuffer(C.DRAW_FRAMEBUFFER, dl);
        for (let Ce = 0; Ce < bt; Ce++)
          le ? C.framebufferTextureLayer(C.READ_FRAMEBUFFER, C.COLOR_ATTACHMENT0, ze.__webglTexture, H, Lt + Ce) : C.framebufferTexture2D(C.READ_FRAMEBUFFER, C.COLOR_ATTACHMENT0, C.TEXTURE_2D, ze.__webglTexture, H), Be ? C.framebufferTextureLayer(C.DRAW_FRAMEBUFFER, C.COLOR_ATTACHMENT0, Ee.__webglTexture, lt, ue + Ce) : C.framebufferTexture2D(C.DRAW_FRAMEBUFFER, C.COLOR_ATTACHMENT0, C.TEXTURE_2D, Ee.__webglTexture, lt), H !== 0 ? C.blitFramebuffer(Ut, Ft, Mt, Ct, Yt, te, Mt, Ct, C.COLOR_BUFFER_BIT, C.NEAREST) : Be ? C.copyTexSubImage3D(ce, lt, Yt, te, ue + Ce, Ut, Ft, Mt, Ct) : C.copyTexSubImage2D(ce, lt, Yt, te, Ut, Ft, Mt, Ct);
        N.bindFramebuffer(C.READ_FRAMEBUFFER, null), N.bindFramebuffer(C.DRAW_FRAMEBUFFER, null);
      } else
        Be ? T.isDataTexture || T.isData3DTexture ? C.texSubImage3D(ce, lt, Yt, te, ue, Mt, Ct, bt, re, It, oe.data) : z.isCompressedArrayTexture ? C.compressedTexSubImage3D(ce, lt, Yt, te, ue, Mt, Ct, bt, re, oe.data) : C.texSubImage3D(ce, lt, Yt, te, ue, Mt, Ct, bt, re, It, oe) : T.isDataTexture ? C.texSubImage2D(C.TEXTURE_2D, lt, Yt, te, Mt, Ct, re, It, oe.data) : T.isCompressedTexture ? C.compressedTexSubImage2D(C.TEXTURE_2D, lt, Yt, te, oe.width, oe.height, re, oe.data) : C.texSubImage2D(C.TEXTURE_2D, lt, Yt, te, Mt, Ct, re, It, oe);
      C.pixelStorei(C.UNPACK_ROW_LENGTH, Zt), C.pixelStorei(C.UNPACK_IMAGE_HEIGHT, De), C.pixelStorei(C.UNPACK_SKIP_PIXELS, Yn), C.pixelStorei(C.UNPACK_SKIP_ROWS, Le), C.pixelStorei(C.UNPACK_SKIP_IMAGES, Ti), lt === 0 && z.generateMipmaps && C.generateMipmap(ce), N.unbindTexture();
    }, this.initRenderTarget = function(T) {
      K.get(T).__webglFramebuffer === void 0 && V.setupRenderTarget(T);
    }, this.initTexture = function(T) {
      T.isCubeTexture ? V.setTextureCube(T, 0) : T.isData3DTexture ? V.setTexture3D(T, 0) : T.isDataArrayTexture || T.isCompressedArrayTexture ? V.setTexture2DArray(T, 0) : V.setTexture2D(T, 0), N.unbindTexture();
    }, this.resetState = function() {
      w = 0, R = 0, P = null, N.reset(), xt.reset();
    }, typeof __THREE_DEVTOOLS__ < "u" && __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe", { detail: this }));
  }
  /**
   * Defines the coordinate system of the renderer.
   *
   * In `WebGLRenderer`, the value is always `WebGLCoordinateSystem`.
   *
   * @type {WebGLCoordinateSystem|WebGPUCoordinateSystem}
   * @default WebGLCoordinateSystem
   * @readonly
   */
  get coordinateSystem() {
    return tn;
  }
  /**
   * Defines the output color space of the renderer.
   *
   * @type {SRGBColorSpace|LinearSRGBColorSpace}
   * @default SRGBColorSpace
   */
  get outputColorSpace() {
    return this._outputColorSpace;
  }
  set outputColorSpace(t) {
    this._outputColorSpace = t;
    const e = this.getContext();
    e.drawingBufferColorSpace = jt._getDrawingBufferColorSpace(t), e.unpackColorSpace = jt._getUnpackColorSpace();
  }
}
const { clamp: kn } = Dc;
function ug(i) {
  const t = /* @__PURE__ */ new Map();
  function e(s, o) {
    const a = o ? s.attributes.position.clone().applyMatrix4(o) : s.attributes.position, c = s.index?.array;
    for (let l = 0; l < (c?.length ?? a.count); l += 3) {
      const h = c?.[l] ?? l, u = c?.[l + 1] ?? l + 1, f = c?.[l + 2] ?? l + 2, p = a.getX(h), g = a.getZ(h), x = a.getY(h), m = a.getX(u) - p, d = a.getZ(u) - g, S = a.getX(f) - p, y = a.getZ(f) - g, v = m * y - d * S;
      if (!v) continue;
      const A = [
        p,
        g,
        x,
        y / v,
        -S / v,
        -d / v,
        m / v,
        a.getY(u) - x,
        a.getY(f) - x
      ], w = Math.floor((p + Math.max(0, m, S)) / 8), R = Math.floor((g + Math.max(0, d, y)) / 8);
      for (let P = Math.floor((g + Math.min(0, d, y)) / 8); P <= R; P++)
        for (let b = Math.floor((p + Math.min(0, m, S)) / 8); b <= w; b++) {
          const E = P * 256 + b;
          t.has(E) || t.set(E, []), t.get(E).push(A);
        }
    }
  }
  e(i);
  function n(s, o) {
    const a = t.get(Math.floor(o / 8) * 256 + Math.floor(s / 8));
    let c = -1 / 0;
    if (a)
      for (const l of a) {
        const h = s - l[0], u = o - l[1], f = l[3] * h + l[4] * u, p = l[5] * h + l[6] * u;
        f >= -1e-6 && p >= -1e-6 && f + p <= 1.000001 && (c = Math.max(c, l[2] + l[7] * f + l[8] * p));
      }
    return c;
  }
  function r(s) {
    const o = new $t(), a = new U();
    for (let c = 0; c < s.count; c++)
      s.getMatrixAt(c, o), a.setFromMatrixScale(o).length() > 0.9 && e(s.geometry, o);
  }
  return { add: e, at: n, addRocks: r };
}
function fg(i, t, e) {
  t.screenSpacePanning = !1;
  const n = new U(1 / 0, 0, 0), r = new U(), s = new Or();
  let o = 0, a = 0, c = 0;
  function l() {
    const h = t.target, u = i.position;
    r.subVectors(u, h);
    const f = Math.abs(n.y - h.y) < 1e-7 && (n.x !== h.x || n.z !== h.z);
    h.x = kn(h.x, -160, 160), h.z = kn(h.z, -160, 160);
    const p = e.at(h.x, h.z);
    f && Number.isFinite(n.x) && (h.y = p + o), h.y = Math.max(h.y, p + 0.45), o = h.y - p, n.copy(h), s.setFromVector3(r), s.radius = kn(s.radius, t.minDistance, t.maxDistance), f && Math.abs(s.phi - c) < 1e-6 ? s.phi = a : a = s.phi;
    const g = () => {
      r.setFromSpherical(s);
      const x = h.x + r.x, m = h.z + r.z;
      if (Math.max(Math.abs(x), Math.abs(m)) > 600 || h.y + r.y < e.at(x, m) + 1.55)
        return !1;
      const d = Math.ceil(Math.hypot(r.x, r.z) / 2);
      for (let S = 1; S < d; S++) {
        const y = S / d;
        if (h.y + r.y * y < e.at(h.x + y * r.x, h.z + y * r.z) + 0.16)
          return !1;
      }
      return !0;
    };
    if (!g()) {
      let x = s.phi, m = 0;
      for (let d = 0; d < 10; d++)
        s.phi = (x + m) * 0.5, g() ? m = s.phi : x = s.phi;
      s.phi = m, r.setFromSpherical(s);
    }
    c = s.phi, u.copy(h).add(r), i.lookAt(h), i.updateMatrixWorld();
  }
  return t.addEventListener("change", l), l;
}
const dg = /* @__PURE__ */ new Set([
  "KeyW",
  "KeyS",
  "KeyA",
  "KeyD",
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "KeyQ",
  "KeyE",
  "KeyR",
  "KeyF",
  "Equal",
  "Minus",
  "NumpadAdd",
  "NumpadSubtract",
  "KeyZ",
  "KeyX"
]);
function pg(i, t, e, { preset: n, help: r, hide: s, manual: o } = {}) {
  const a = /* @__PURE__ */ new Set(), c = new U(), l = new Or();
  let h = 0, u = 0, f = !1;
  const p = (m) => m.metaKey || m.ctrlKey || m.altKey || m.isComposing || document.querySelector("dialog[open]") || m.target.closest?.("input,textarea,select,[contenteditable=true]");
  function g() {
    a.clear(), cancelAnimationFrame(h), h = 0, f = !1;
  }
  function x(m) {
    const d = kn((m - u) / 1e3, 0, 0.05);
    u = m;
    const S = (...D) => Number(D.some((k) => a.has(k))), y = S("KeyW", "ArrowUp") - S("KeyS", "ArrowDown"), v = S("KeyD", "ArrowRight") - S("KeyA", "ArrowLeft"), A = S("KeyQ") - S("KeyE"), w = S("KeyF") - S("KeyR"), R = S("Minus", "NumpadSubtract", "KeyX") - S("Equal", "NumpadAdd", "KeyZ");
    l.setFromVector3(c.subVectors(t.position, e.target)), l.theta += A * d * 1.35, l.phi = kn(l.phi + w * d, 0.045, e.maxPolarAngle), l.radius = kn(
      l.radius * Math.exp(R * d * 1.45),
      e.minDistance,
      e.maxDistance
    );
    const P = kn(l.radius * 0.68, 4, 125) * d * (f ? 2.5 : 1) / Math.max(1, Math.hypot(y, v)), b = Math.sin(l.theta), E = Math.cos(l.theta);
    e.target.x += (v * E - y * b) * P, e.target.z -= (y * E + v * b) * P, t.position.copy(e.target).add(c.setFromSpherical(l)), e.update(), h = requestAnimationFrame(x);
  }
  i.tabIndex = 0, i.addEventListener(
    "pointerdown",
    () => i.focus({ preventScroll: !0 })
  ), window.addEventListener("keydown", (m) => {
    if (m.ctrlKey || m.altKey || m.metaKey) {
      g();
      return;
    }
    if (p(m) || m.defaultPrevented) return;
    f = m.shiftKey;
    const d = {
      Digit1: "near",
      Digit2: "hill",
      Digit3: "map",
      Home: "hill"
    }[m.code], S = d && n ? () => n(d) : m.key === "?" ? r : m.code === "KeyH" ? s : null;
    if (S) {
      m.preventDefault(), g(), m.repeat || S();
      return;
    }
    dg.has(m.code) && (m.preventDefault(), !m.repeat && (a.add(m.code), h || (o?.(), u = performance.now() - 1e3 / 60, x(performance.now()))));
  }), window.addEventListener("keyup", (m) => {
    f = m.shiftKey, a.delete(m.code), a.size || g();
  }), window.addEventListener("blur", g), window.addEventListener("pointerdown", g, !0), document.addEventListener("visibilitychange", g), document.addEventListener("focusin", (m) => {
    m.target !== i && g();
  });
}
function mg(i, { heights: t, geography: e }) {
  const n = e.widthM / 320, r = e.maxM - e.minM, s = [1, 2, 5, 10, 20, 50, 100].find((p) => r / p <= 22) ?? 200, o = new qn(320, 320, 80, 80).rotateX(-Math.PI / 2), a = o.attributes.position;
  t.forEach((p, g) => a.setY(g, p)), o.computeVertexNormals();
  const c = { value: !0 }, l = new xe(
    o,
    new Ge({
      uniforms: {
        historyMap: { value: null },
        showHistory: { value: !1 },
        contours: c,
        interval: { value: s },
        units: {
          value: new ae(n, e.centerM, e.minM, Math.max(r, 0.1))
        }
      },
      vertexShader: `
      varying vec3 n,p;
      void main(){
        p=position;n=normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
      fragmentShader: `
      varying vec3 n,p;
      uniform sampler2D historyMap;
      uniform bool showHistory;
      uniform vec4 units;
      uniform bool contours;
      uniform float interval;
      float line(float f,float width){
        float px=max(fwidth(f),.00001);
        return (1.-smoothstep(.0,width,abs(fract(f+.5)-.5)/px))*(1.-smoothstep(.2,.6,px));
      }
      void main(){
        float elevation=p.y*units.x+units.y;
        float h=clamp((elevation-units.z)/units.w,0.,1.);
        vec3 color=mix(vec3(.13,.29,.29),vec3(.39,.55,.42),smoothstep(0.,.39,h));
        color=mix(color,vec3(.77,.74,.46),smoothstep(.32,.68,h));
        color=mix(color,vec3(.95,.83,.62),smoothstep(.63,.91,h));
        color=mix(color,vec3(.99,.95,.81),smoothstep(.9,1.,h));
        vec3 hill=normalize(n*vec3(3.,1.,3.));
        float sun=dot(hill,normalize(vec3(-.84,.85,-.54)));
        color*=.68+.54*sun;
        if(contours) {
          float level=elevation/interval;
          color=mix(color,vec3(.06,.13,.12),.34*line(level,1.05)+.26*line(level*.2,1.65));
        }
        float edge=max(abs(p.x),abs(p.z));
        color=mix(color,vec3(.99,.91,.69),.63*line(edge/1000.-.16,1.6));
        if(showHistory){
          vec4 ink=texture2D(historyMap,vec2(p.x,-p.z)/320.+.5);
          color=mix(color,ink.rgb,ink.a);
        }
        gl_FragColor=vec4(color,1.);
      }`
    })
  );
  i.add(l);
  const h = [], u = (e.minM - e.centerM) / n - 6;
  for (const [p, g] of [
    [0, 1],
    [80, 81],
    [6560, -1],
    [6480, -81]
  ])
    for (let x = 0; x < 80; x++) {
      const m = p + x * g, d = m + g;
      for (const [S, y] of [
        [m, 0],
        [m, 1],
        [d, 0],
        [m, 1],
        [d, 1],
        [d, 0]
      ])
        h.push(a.getX(S), y ? u : a.getY(S), a.getZ(S));
    }
  const f = new Re();
  return f.setAttribute("position", new fe(h, 3)), f.computeVertexNormals(), i.add(
    new xe(
      f,
      new Oi({ color: 3555643, side: Fe })
    )
  ), i.background = new Xt("#142325"), i.fog = null, { field: l, ready: Promise.resolve(), contours: c, interval: s };
}
function w0(i, t, e, n, r) {
  const s = new Tu(), o = new ht();
  i.addEventListener("pointermove", (a) => {
    const c = i.getBoundingClientRect();
    o.set(
      (a.clientX - c.left) * 2 / c.width - 1,
      1 - (a.clientY - c.top) * 2 / c.height
    ), s.setFromCamera(o, e);
    const l = s.intersectObject(t, !1)[0];
    r(l ? n.centerM + l.point.y * n.widthM / 320 : null);
  }), i.addEventListener("pointerleave", () => r(null));
}
const fc = { type: "change" }, Jo = { type: "start" }, nl = { type: "end" }, Tr = new Fo(), dc = new Sn(), gg = Math.cos(70 * Dc.DEG2RAD), pe = new U(), Pe = 2 * Math.PI, ie = {
  NONE: -1,
  ROTATE: 0,
  DOLLY: 1,
  PAN: 2,
  TOUCH_ROTATE: 3,
  TOUCH_PAN: 4,
  TOUCH_DOLLY_PAN: 5,
  TOUCH_DOLLY_ROTATE: 6
}, As = 1e-6;
class _g extends wu {
  /**
   * Constructs a new controls instance.
   *
   * @param {Object3D} object - The object that is managed by the controls.
   * @param {?HTMLDOMElement} domElement - The HTML element used for event listeners.
   */
  constructor(t, e = null) {
    super(t, e), this.state = ie.NONE, this.target = new U(), this.cursor = new U(), this.minDistance = 0, this.maxDistance = 1 / 0, this.minZoom = 0, this.maxZoom = 1 / 0, this.minTargetRadius = 0, this.maxTargetRadius = 1 / 0, this.minPolarAngle = 0, this.maxPolarAngle = Math.PI, this.minAzimuthAngle = -1 / 0, this.maxAzimuthAngle = 1 / 0, this.enableDamping = !1, this.dampingFactor = 0.05, this.enableZoom = !0, this.zoomSpeed = 1, this.enableRotate = !0, this.rotateSpeed = 1, this.keyRotateSpeed = 1, this.enablePan = !0, this.panSpeed = 1, this.screenSpacePanning = !0, this.keyPanSpeed = 7, this.zoomToCursor = !1, this.autoRotate = !1, this.autoRotateSpeed = 2, this.keys = { LEFT: "ArrowLeft", UP: "ArrowUp", RIGHT: "ArrowRight", BOTTOM: "ArrowDown" }, this.mouseButtons = { LEFT: pi.ROTATE, MIDDLE: pi.DOLLY, RIGHT: pi.PAN }, this.touches = { ONE: hi.ROTATE, TWO: hi.DOLLY_PAN }, this.target0 = this.target.clone(), this.position0 = this.object.position.clone(), this.zoom0 = this.object.zoom, this._domElementKeyEvents = null, this._lastPosition = new U(), this._lastQuaternion = new Vn(), this._lastTargetPosition = new U(), this._quat = new Vn().setFromUnitVectors(t.up, new U(0, 1, 0)), this._quatInverse = this._quat.clone().invert(), this._spherical = new Or(), this._sphericalDelta = new Or(), this._scale = 1, this._panOffset = new U(), this._rotateStart = new ht(), this._rotateEnd = new ht(), this._rotateDelta = new ht(), this._panStart = new ht(), this._panEnd = new ht(), this._panDelta = new ht(), this._dollyStart = new ht(), this._dollyEnd = new ht(), this._dollyDelta = new ht(), this._dollyDirection = new U(), this._mouse = new ht(), this._performCursorZoom = !1, this._pointers = [], this._pointerPositions = {}, this._controlActive = !1, this._onPointerMove = xg.bind(this), this._onPointerDown = vg.bind(this), this._onPointerUp = Mg.bind(this), this._onContextMenu = Ag.bind(this), this._onMouseWheel = Eg.bind(this), this._onKeyDown = bg.bind(this), this._onTouchStart = Tg.bind(this), this._onTouchMove = wg.bind(this), this._onMouseDown = yg.bind(this), this._onMouseMove = Sg.bind(this), this._interceptControlDown = Rg.bind(this), this._interceptControlUp = Cg.bind(this), this.domElement !== null && this.connect(this.domElement), this.update();
  }
  connect(t) {
    super.connect(t), this.domElement.addEventListener("pointerdown", this._onPointerDown), this.domElement.addEventListener("pointercancel", this._onPointerUp), this.domElement.addEventListener("contextmenu", this._onContextMenu), this.domElement.addEventListener("wheel", this._onMouseWheel, { passive: !1 }), this.domElement.getRootNode().addEventListener("keydown", this._interceptControlDown, { passive: !0, capture: !0 }), this.domElement.style.touchAction = "none";
  }
  disconnect() {
    this.domElement.removeEventListener("pointerdown", this._onPointerDown), this.domElement.removeEventListener("pointermove", this._onPointerMove), this.domElement.removeEventListener("pointerup", this._onPointerUp), this.domElement.removeEventListener("pointercancel", this._onPointerUp), this.domElement.removeEventListener("wheel", this._onMouseWheel), this.domElement.removeEventListener("contextmenu", this._onContextMenu), this.stopListenToKeyEvents(), this.domElement.getRootNode().removeEventListener("keydown", this._interceptControlDown, { capture: !0 }), this.domElement.style.touchAction = "auto";
  }
  dispose() {
    this.disconnect();
  }
  /**
   * Get the current vertical rotation, in radians.
   *
   * @return {number} The current vertical rotation, in radians.
   */
  getPolarAngle() {
    return this._spherical.phi;
  }
  /**
   * Get the current horizontal rotation, in radians.
   *
   * @return {number} The current horizontal rotation, in radians.
   */
  getAzimuthalAngle() {
    return this._spherical.theta;
  }
  /**
   * Returns the distance from the camera to the target.
   *
   * @return {number} The distance from the camera to the target.
   */
  getDistance() {
    return this.object.position.distanceTo(this.target);
  }
  /**
   * Adds key event listeners to the given DOM element.
   * `window` is a recommended argument for using this method.
   *
   * @param {HTMLDOMElement} domElement - The DOM element
   */
  listenToKeyEvents(t) {
    t.addEventListener("keydown", this._onKeyDown), this._domElementKeyEvents = t;
  }
  /**
   * Removes the key event listener previously defined with `listenToKeyEvents()`.
   */
  stopListenToKeyEvents() {
    this._domElementKeyEvents !== null && (this._domElementKeyEvents.removeEventListener("keydown", this._onKeyDown), this._domElementKeyEvents = null);
  }
  /**
   * Save the current state of the controls. This can later be recovered with `reset()`.
   */
  saveState() {
    this.target0.copy(this.target), this.position0.copy(this.object.position), this.zoom0 = this.object.zoom;
  }
  /**
   * Reset the controls to their state from either the last time the `saveState()`
   * was called, or the initial state.
   */
  reset() {
    this.target.copy(this.target0), this.object.position.copy(this.position0), this.object.zoom = this.zoom0, this.object.updateProjectionMatrix(), this.dispatchEvent(fc), this.update(), this.state = ie.NONE;
  }
  update(t = null) {
    const e = this.object.position;
    pe.copy(e).sub(this.target), pe.applyQuaternion(this._quat), this._spherical.setFromVector3(pe), this.autoRotate && this.state === ie.NONE && this._rotateLeft(this._getAutoRotationAngle(t)), this.enableDamping ? (this._spherical.theta += this._sphericalDelta.theta * this.dampingFactor, this._spherical.phi += this._sphericalDelta.phi * this.dampingFactor) : (this._spherical.theta += this._sphericalDelta.theta, this._spherical.phi += this._sphericalDelta.phi);
    let n = this.minAzimuthAngle, r = this.maxAzimuthAngle;
    isFinite(n) && isFinite(r) && (n < -Math.PI ? n += Pe : n > Math.PI && (n -= Pe), r < -Math.PI ? r += Pe : r > Math.PI && (r -= Pe), n <= r ? this._spherical.theta = Math.max(n, Math.min(r, this._spherical.theta)) : this._spherical.theta = this._spherical.theta > (n + r) / 2 ? Math.max(n, this._spherical.theta) : Math.min(r, this._spherical.theta)), this._spherical.phi = Math.max(this.minPolarAngle, Math.min(this.maxPolarAngle, this._spherical.phi)), this._spherical.makeSafe(), this.enableDamping === !0 ? this.target.addScaledVector(this._panOffset, this.dampingFactor) : this.target.add(this._panOffset), this.target.sub(this.cursor), this.target.clampLength(this.minTargetRadius, this.maxTargetRadius), this.target.add(this.cursor);
    let s = !1;
    if (this.zoomToCursor && this._performCursorZoom || this.object.isOrthographicCamera)
      this._spherical.radius = this._clampDistance(this._spherical.radius);
    else {
      const o = this._spherical.radius;
      this._spherical.radius = this._clampDistance(this._spherical.radius * this._scale), s = o != this._spherical.radius;
    }
    if (pe.setFromSpherical(this._spherical), pe.applyQuaternion(this._quatInverse), e.copy(this.target).add(pe), this.object.lookAt(this.target), this.enableDamping === !0 ? (this._sphericalDelta.theta *= 1 - this.dampingFactor, this._sphericalDelta.phi *= 1 - this.dampingFactor, this._panOffset.multiplyScalar(1 - this.dampingFactor)) : (this._sphericalDelta.set(0, 0, 0), this._panOffset.set(0, 0, 0)), this.zoomToCursor && this._performCursorZoom) {
      let o = null;
      if (this.object.isPerspectiveCamera) {
        const a = pe.length();
        o = this._clampDistance(a * this._scale);
        const c = a - o;
        this.object.position.addScaledVector(this._dollyDirection, c), this.object.updateMatrixWorld(), s = !!c;
      } else if (this.object.isOrthographicCamera) {
        const a = new U(this._mouse.x, this._mouse.y, 0);
        a.unproject(this.object);
        const c = this.object.zoom;
        this.object.zoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.object.zoom / this._scale)), this.object.updateProjectionMatrix(), s = c !== this.object.zoom;
        const l = new U(this._mouse.x, this._mouse.y, 0);
        l.unproject(this.object), this.object.position.sub(l).add(a), this.object.updateMatrixWorld(), o = pe.length();
      } else
        console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."), this.zoomToCursor = !1;
      o !== null && (this.screenSpacePanning ? this.target.set(0, 0, -1).transformDirection(this.object.matrix).multiplyScalar(o).add(this.object.position) : (Tr.origin.copy(this.object.position), Tr.direction.set(0, 0, -1).transformDirection(this.object.matrix), Math.abs(this.object.up.dot(Tr.direction)) < gg ? this.object.lookAt(this.target) : (dc.setFromNormalAndCoplanarPoint(this.object.up, this.target), Tr.intersectPlane(dc, this.target))));
    } else if (this.object.isOrthographicCamera) {
      const o = this.object.zoom;
      this.object.zoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.object.zoom / this._scale)), o !== this.object.zoom && (this.object.updateProjectionMatrix(), s = !0);
    }
    return this._scale = 1, this._performCursorZoom = !1, s || this._lastPosition.distanceToSquared(this.object.position) > As || 8 * (1 - this._lastQuaternion.dot(this.object.quaternion)) > As || this._lastTargetPosition.distanceToSquared(this.target) > As ? (this.dispatchEvent(fc), this._lastPosition.copy(this.object.position), this._lastQuaternion.copy(this.object.quaternion), this._lastTargetPosition.copy(this.target), !0) : !1;
  }
  _getAutoRotationAngle(t) {
    return t !== null ? Pe / 60 * this.autoRotateSpeed * t : Pe / 60 / 60 * this.autoRotateSpeed;
  }
  _getZoomScale(t) {
    const e = Math.abs(t * 0.01);
    return Math.pow(0.95, this.zoomSpeed * e);
  }
  _rotateLeft(t) {
    this._sphericalDelta.theta -= t;
  }
  _rotateUp(t) {
    this._sphericalDelta.phi -= t;
  }
  _panLeft(t, e) {
    pe.setFromMatrixColumn(e, 0), pe.multiplyScalar(-t), this._panOffset.add(pe);
  }
  _panUp(t, e) {
    this.screenSpacePanning === !0 ? pe.setFromMatrixColumn(e, 1) : (pe.setFromMatrixColumn(e, 0), pe.crossVectors(this.object.up, pe)), pe.multiplyScalar(t), this._panOffset.add(pe);
  }
  // deltaX and deltaY are in pixels; right and down are positive
  _pan(t, e) {
    const n = this.domElement;
    if (this.object.isPerspectiveCamera) {
      const r = this.object.position;
      pe.copy(r).sub(this.target);
      let s = pe.length();
      s *= Math.tan(this.object.fov / 2 * Math.PI / 180), this._panLeft(2 * t * s / n.clientHeight, this.object.matrix), this._panUp(2 * e * s / n.clientHeight, this.object.matrix);
    } else this.object.isOrthographicCamera ? (this._panLeft(t * (this.object.right - this.object.left) / this.object.zoom / n.clientWidth, this.object.matrix), this._panUp(e * (this.object.top - this.object.bottom) / this.object.zoom / n.clientHeight, this.object.matrix)) : (console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."), this.enablePan = !1);
  }
  _dollyOut(t) {
    this.object.isPerspectiveCamera || this.object.isOrthographicCamera ? this._scale /= t : (console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."), this.enableZoom = !1);
  }
  _dollyIn(t) {
    this.object.isPerspectiveCamera || this.object.isOrthographicCamera ? this._scale *= t : (console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."), this.enableZoom = !1);
  }
  _updateZoomParameters(t, e) {
    if (!this.zoomToCursor)
      return;
    this._performCursorZoom = !0;
    const n = this.domElement.getBoundingClientRect(), r = t - n.left, s = e - n.top, o = n.width, a = n.height;
    this._mouse.x = r / o * 2 - 1, this._mouse.y = -(s / a) * 2 + 1, this._dollyDirection.set(this._mouse.x, this._mouse.y, 1).unproject(this.object).sub(this.object.position).normalize();
  }
  _clampDistance(t) {
    return Math.max(this.minDistance, Math.min(this.maxDistance, t));
  }
  //
  // event callbacks - update the object state
  //
  _handleMouseDownRotate(t) {
    this._rotateStart.set(t.clientX, t.clientY);
  }
  _handleMouseDownDolly(t) {
    this._updateZoomParameters(t.clientX, t.clientX), this._dollyStart.set(t.clientX, t.clientY);
  }
  _handleMouseDownPan(t) {
    this._panStart.set(t.clientX, t.clientY);
  }
  _handleMouseMoveRotate(t) {
    this._rotateEnd.set(t.clientX, t.clientY), this._rotateDelta.subVectors(this._rotateEnd, this._rotateStart).multiplyScalar(this.rotateSpeed);
    const e = this.domElement;
    this._rotateLeft(Pe * this._rotateDelta.x / e.clientHeight), this._rotateUp(Pe * this._rotateDelta.y / e.clientHeight), this._rotateStart.copy(this._rotateEnd), this.update();
  }
  _handleMouseMoveDolly(t) {
    this._dollyEnd.set(t.clientX, t.clientY), this._dollyDelta.subVectors(this._dollyEnd, this._dollyStart), this._dollyDelta.y > 0 ? this._dollyOut(this._getZoomScale(this._dollyDelta.y)) : this._dollyDelta.y < 0 && this._dollyIn(this._getZoomScale(this._dollyDelta.y)), this._dollyStart.copy(this._dollyEnd), this.update();
  }
  _handleMouseMovePan(t) {
    this._panEnd.set(t.clientX, t.clientY), this._panDelta.subVectors(this._panEnd, this._panStart).multiplyScalar(this.panSpeed), this._pan(this._panDelta.x, this._panDelta.y), this._panStart.copy(this._panEnd), this.update();
  }
  _handleMouseWheel(t) {
    this._updateZoomParameters(t.clientX, t.clientY), t.deltaY < 0 ? this._dollyIn(this._getZoomScale(t.deltaY)) : t.deltaY > 0 && this._dollyOut(this._getZoomScale(t.deltaY)), this.update();
  }
  _handleKeyDown(t) {
    let e = !1;
    switch (t.code) {
      case this.keys.UP:
        t.ctrlKey || t.metaKey || t.shiftKey ? this.enableRotate && this._rotateUp(Pe * this.keyRotateSpeed / this.domElement.clientHeight) : this.enablePan && this._pan(0, this.keyPanSpeed), e = !0;
        break;
      case this.keys.BOTTOM:
        t.ctrlKey || t.metaKey || t.shiftKey ? this.enableRotate && this._rotateUp(-Pe * this.keyRotateSpeed / this.domElement.clientHeight) : this.enablePan && this._pan(0, -this.keyPanSpeed), e = !0;
        break;
      case this.keys.LEFT:
        t.ctrlKey || t.metaKey || t.shiftKey ? this.enableRotate && this._rotateLeft(Pe * this.keyRotateSpeed / this.domElement.clientHeight) : this.enablePan && this._pan(this.keyPanSpeed, 0), e = !0;
        break;
      case this.keys.RIGHT:
        t.ctrlKey || t.metaKey || t.shiftKey ? this.enableRotate && this._rotateLeft(-Pe * this.keyRotateSpeed / this.domElement.clientHeight) : this.enablePan && this._pan(-this.keyPanSpeed, 0), e = !0;
        break;
    }
    e && (t.preventDefault(), this.update());
  }
  _handleTouchStartRotate(t) {
    if (this._pointers.length === 1)
      this._rotateStart.set(t.pageX, t.pageY);
    else {
      const e = this._getSecondPointerPosition(t), n = 0.5 * (t.pageX + e.x), r = 0.5 * (t.pageY + e.y);
      this._rotateStart.set(n, r);
    }
  }
  _handleTouchStartPan(t) {
    if (this._pointers.length === 1)
      this._panStart.set(t.pageX, t.pageY);
    else {
      const e = this._getSecondPointerPosition(t), n = 0.5 * (t.pageX + e.x), r = 0.5 * (t.pageY + e.y);
      this._panStart.set(n, r);
    }
  }
  _handleTouchStartDolly(t) {
    const e = this._getSecondPointerPosition(t), n = t.pageX - e.x, r = t.pageY - e.y, s = Math.sqrt(n * n + r * r);
    this._dollyStart.set(0, s);
  }
  _handleTouchStartDollyPan(t) {
    this.enableZoom && this._handleTouchStartDolly(t), this.enablePan && this._handleTouchStartPan(t);
  }
  _handleTouchStartDollyRotate(t) {
    this.enableZoom && this._handleTouchStartDolly(t), this.enableRotate && this._handleTouchStartRotate(t);
  }
  _handleTouchMoveRotate(t) {
    if (this._pointers.length == 1)
      this._rotateEnd.set(t.pageX, t.pageY);
    else {
      const n = this._getSecondPointerPosition(t), r = 0.5 * (t.pageX + n.x), s = 0.5 * (t.pageY + n.y);
      this._rotateEnd.set(r, s);
    }
    this._rotateDelta.subVectors(this._rotateEnd, this._rotateStart).multiplyScalar(this.rotateSpeed);
    const e = this.domElement;
    this._rotateLeft(Pe * this._rotateDelta.x / e.clientHeight), this._rotateUp(Pe * this._rotateDelta.y / e.clientHeight), this._rotateStart.copy(this._rotateEnd);
  }
  _handleTouchMovePan(t) {
    if (this._pointers.length === 1)
      this._panEnd.set(t.pageX, t.pageY);
    else {
      const e = this._getSecondPointerPosition(t), n = 0.5 * (t.pageX + e.x), r = 0.5 * (t.pageY + e.y);
      this._panEnd.set(n, r);
    }
    this._panDelta.subVectors(this._panEnd, this._panStart).multiplyScalar(this.panSpeed), this._pan(this._panDelta.x, this._panDelta.y), this._panStart.copy(this._panEnd);
  }
  _handleTouchMoveDolly(t) {
    const e = this._getSecondPointerPosition(t), n = t.pageX - e.x, r = t.pageY - e.y, s = Math.sqrt(n * n + r * r);
    this._dollyEnd.set(0, s), this._dollyDelta.set(0, Math.pow(this._dollyEnd.y / this._dollyStart.y, this.zoomSpeed)), this._dollyOut(this._dollyDelta.y), this._dollyStart.copy(this._dollyEnd);
    const o = (t.pageX + e.x) * 0.5, a = (t.pageY + e.y) * 0.5;
    this._updateZoomParameters(o, a);
  }
  _handleTouchMoveDollyPan(t) {
    this.enableZoom && this._handleTouchMoveDolly(t), this.enablePan && this._handleTouchMovePan(t);
  }
  _handleTouchMoveDollyRotate(t) {
    this.enableZoom && this._handleTouchMoveDolly(t), this.enableRotate && this._handleTouchMoveRotate(t);
  }
  // pointers
  _addPointer(t) {
    this._pointers.push(t.pointerId);
  }
  _removePointer(t) {
    delete this._pointerPositions[t.pointerId];
    for (let e = 0; e < this._pointers.length; e++)
      if (this._pointers[e] == t.pointerId) {
        this._pointers.splice(e, 1);
        return;
      }
  }
  _isTrackingPointer(t) {
    for (let e = 0; e < this._pointers.length; e++)
      if (this._pointers[e] == t.pointerId) return !0;
    return !1;
  }
  _trackPointer(t) {
    let e = this._pointerPositions[t.pointerId];
    e === void 0 && (e = new ht(), this._pointerPositions[t.pointerId] = e), e.set(t.pageX, t.pageY);
  }
  _getSecondPointerPosition(t) {
    const e = t.pointerId === this._pointers[0] ? this._pointers[1] : this._pointers[0];
    return this._pointerPositions[e];
  }
  //
  _customWheelEvent(t) {
    const e = t.deltaMode, n = {
      clientX: t.clientX,
      clientY: t.clientY,
      deltaY: t.deltaY
    };
    switch (e) {
      case 1:
        n.deltaY *= 16;
        break;
      case 2:
        n.deltaY *= 100;
        break;
    }
    return t.ctrlKey && !this._controlActive && (n.deltaY *= 10), n;
  }
}
function vg(i) {
  this.enabled !== !1 && (this._pointers.length === 0 && (this.domElement.setPointerCapture(i.pointerId), this.domElement.addEventListener("pointermove", this._onPointerMove), this.domElement.addEventListener("pointerup", this._onPointerUp)), !this._isTrackingPointer(i) && (this._addPointer(i), i.pointerType === "touch" ? this._onTouchStart(i) : this._onMouseDown(i)));
}
function xg(i) {
  this.enabled !== !1 && (i.pointerType === "touch" ? this._onTouchMove(i) : this._onMouseMove(i));
}
function Mg(i) {
  switch (this._removePointer(i), this._pointers.length) {
    case 0:
      this.domElement.releasePointerCapture(i.pointerId), this.domElement.removeEventListener("pointermove", this._onPointerMove), this.domElement.removeEventListener("pointerup", this._onPointerUp), this.dispatchEvent(nl), this.state = ie.NONE;
      break;
    case 1:
      const t = this._pointers[0], e = this._pointerPositions[t];
      this._onTouchStart({ pointerId: t, pageX: e.x, pageY: e.y });
      break;
  }
}
function yg(i) {
  let t;
  switch (i.button) {
    case 0:
      t = this.mouseButtons.LEFT;
      break;
    case 1:
      t = this.mouseButtons.MIDDLE;
      break;
    case 2:
      t = this.mouseButtons.RIGHT;
      break;
    default:
      t = -1;
  }
  switch (t) {
    case pi.DOLLY:
      if (this.enableZoom === !1) return;
      this._handleMouseDownDolly(i), this.state = ie.DOLLY;
      break;
    case pi.ROTATE:
      if (i.ctrlKey || i.metaKey || i.shiftKey) {
        if (this.enablePan === !1) return;
        this._handleMouseDownPan(i), this.state = ie.PAN;
      } else {
        if (this.enableRotate === !1) return;
        this._handleMouseDownRotate(i), this.state = ie.ROTATE;
      }
      break;
    case pi.PAN:
      if (i.ctrlKey || i.metaKey || i.shiftKey) {
        if (this.enableRotate === !1) return;
        this._handleMouseDownRotate(i), this.state = ie.ROTATE;
      } else {
        if (this.enablePan === !1) return;
        this._handleMouseDownPan(i), this.state = ie.PAN;
      }
      break;
    default:
      this.state = ie.NONE;
  }
  this.state !== ie.NONE && this.dispatchEvent(Jo);
}
function Sg(i) {
  switch (this.state) {
    case ie.ROTATE:
      if (this.enableRotate === !1) return;
      this._handleMouseMoveRotate(i);
      break;
    case ie.DOLLY:
      if (this.enableZoom === !1) return;
      this._handleMouseMoveDolly(i);
      break;
    case ie.PAN:
      if (this.enablePan === !1) return;
      this._handleMouseMovePan(i);
      break;
  }
}
function Eg(i) {
  this.enabled === !1 || this.enableZoom === !1 || this.state !== ie.NONE || (i.preventDefault(), this.dispatchEvent(Jo), this._handleMouseWheel(this._customWheelEvent(i)), this.dispatchEvent(nl));
}
function bg(i) {
  this.enabled !== !1 && this._handleKeyDown(i);
}
function Tg(i) {
  switch (this._trackPointer(i), this._pointers.length) {
    case 1:
      switch (this.touches.ONE) {
        case hi.ROTATE:
          if (this.enableRotate === !1) return;
          this._handleTouchStartRotate(i), this.state = ie.TOUCH_ROTATE;
          break;
        case hi.PAN:
          if (this.enablePan === !1) return;
          this._handleTouchStartPan(i), this.state = ie.TOUCH_PAN;
          break;
        default:
          this.state = ie.NONE;
      }
      break;
    case 2:
      switch (this.touches.TWO) {
        case hi.DOLLY_PAN:
          if (this.enableZoom === !1 && this.enablePan === !1) return;
          this._handleTouchStartDollyPan(i), this.state = ie.TOUCH_DOLLY_PAN;
          break;
        case hi.DOLLY_ROTATE:
          if (this.enableZoom === !1 && this.enableRotate === !1) return;
          this._handleTouchStartDollyRotate(i), this.state = ie.TOUCH_DOLLY_ROTATE;
          break;
        default:
          this.state = ie.NONE;
      }
      break;
    default:
      this.state = ie.NONE;
  }
  this.state !== ie.NONE && this.dispatchEvent(Jo);
}
function wg(i) {
  switch (this._trackPointer(i), this.state) {
    case ie.TOUCH_ROTATE:
      if (this.enableRotate === !1) return;
      this._handleTouchMoveRotate(i), this.update();
      break;
    case ie.TOUCH_PAN:
      if (this.enablePan === !1) return;
      this._handleTouchMovePan(i), this.update();
      break;
    case ie.TOUCH_DOLLY_PAN:
      if (this.enableZoom === !1 && this.enablePan === !1) return;
      this._handleTouchMoveDollyPan(i), this.update();
      break;
    case ie.TOUCH_DOLLY_ROTATE:
      if (this.enableZoom === !1 && this.enableRotate === !1) return;
      this._handleTouchMoveDollyRotate(i), this.update();
      break;
    default:
      this.state = ie.NONE;
  }
}
function Ag(i) {
  this.enabled !== !1 && i.preventDefault();
}
function Rg(i) {
  i.key === "Control" && (this._controlActive = !0, this.domElement.getRootNode().addEventListener("keyup", this._interceptControlUp, { passive: !0, capture: !0 }));
}
function Cg(i) {
  i.key === "Control" && (this._controlActive = !1, this.domElement.getRootNode().removeEventListener("keyup", this._interceptControlUp, { passive: !0, capture: !0 }));
}
function Pg(i, t, e, n) {
  const r = new Zo(-218, 218, 218, -218, 5, 795);
  r.position.set(-0.84, 0.93, 0.32).normalize().multiplyScalar(400), r.lookAt(0, 0, 0), r.layers.set(4), r.updateMatrixWorld();
  const s = new mn(3072, 3072, {
    depthTexture: new ko(3072, 3072)
  }), o = t.getRenderTarget();
  i.overrideMaterial = new Bo({
    side: Fe,
    colorWrite: !1
  }), t.setRenderTarget(s), t.render(i, r), t.setRenderTarget(o), i.overrideMaterial.dispose(), i.overrideMaterial = null, n.depth = { value: s.depthTexture }, n.sunSpace = {
    value: new $t().multiplyMatrices(
      r.projectionMatrix,
      r.matrixWorldInverse
    )
  };
  const a = [1, 3, 5].includes(e);
  i.children.forEach((p) => {
    p.isLight && p.layers.enable(5);
  });
  const c = new Ne(), l = new mn(512, 320);
  n.mirror = { value: l.texture }, n.mirrorVP = { value: new $t() }, n.hasMirror = { value: !1 };
  const h = new U(), u = new U(), f = new $t();
  return (p) => {
    if (!a || (p.updateMatrixWorld(), n.hasMirror.value = p.position.y < 90 && p.position.y > 0.1, !n.hasMirror.value)) return;
    const g = u.setFromMatrixColumn(p.matrixWorld, 1);
    if (f.equals(p.matrixWorld) && c.aspect === p.aspect)
      return;
    f.copy(p.matrixWorld), c.aspect = p.aspect, c.projectionMatrix.copy(p.projectionMatrix), c.position.copy(p.position), c.position.y *= -1, p.getWorldDirection(h), h.y *= -1, c.up.copy(g), c.up.y *= -1, c.lookAt(h.add(c.position)), c.layers.set(5), c.updateMatrixWorld(), n.mirrorVP.value.multiplyMatrices(
      c.projectionMatrix,
      c.matrixWorldInverse
    );
    const x = t.getRenderTarget();
    t.setRenderTarget(l), t.render(i, c), t.setRenderTarget(x);
  };
}
const $o = `
uniform sampler2D depth,mirror;
uniform mat4 sunSpace,mirrorVP;
uniform bool hasMirror;
float occlusion(vec3 p){
 vec3 uv=(sunSpace*vec4(p,1.)).xyz*.5+.5;
 if(any(greaterThan(abs(uv.xy-.5),vec2(.499))))return 1.;
 float s=0.;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
 float d=texture2D(depth,uv.xy+vec2(i,j)/3072.).r;
 s+=smoothstep(-.00016,.00008,d-uv.z+.00019);
 }
 return .24+.76*s/9.;
}
`, wr = ["#a45234", "#8d4733", "#bb6e46", "#805140", "#a45c3d", "#9b4a2d"], Rs = ["#535961", "#63686b", "#655751", "#67534a"], pc = [
  "#dfc99e",
  "#eee0c4",
  "#d8b381",
  "#dba281",
  "#e7c688",
  "#c7bb9c"
], mc = ["#dbcca9", "#cec2a6", "#eadab6", "#c0ac8d"], gc = {
  Palatinate: {
    walls: pc,
    roofs: [...wr, ...Rs.slice(2)],
    frame: 5,
    cross: 3,
    pitch: 0.94
  },
  Swabia: {
    walls: [...pc, "#e3dbcf", "#b4886f"],
    roofs: wr,
    frame: 11,
    cross: 10,
    pitch: 1.12
  },
  Normandy: {
    walls: mc,
    roofs: [...Rs, ...Rs, ...wr.slice(0, 3)],
    frame: 7,
    cross: 7,
    pitch: 1.05
  },
  Bordelais: {
    walls: mc,
    roofs: [...wr, "#bd8351", "#c48662"],
    frame: 3,
    cross: 4,
    pitch: 0.69
  }
};
function Dg(i, t) {
  const e = gc[i] ?? gc.Palatinate;
  return {
    ...e,
    medieval: t < 1500,
    frame: Math.min(15, e.frame + (t < 1500 ? 2 : 0)),
    bays: t < 1500 ? 2 : 3
  };
}
function Lg(i) {
  const t = document.createElement("canvas");
  t.width = t.height = 1024;
  const e = t.getContext("2d");
  function n(c, l, h, u, f) {
    e.fillStyle = f, e.fillRect(c, l, h, u);
  }
  function r(c, l, h, u, f, p) {
    e.strokeStyle = p, e.lineWidth = f, e.beginPath(), e.moveTo(c, l), e.lineTo(h, u), e.stroke();
  }
  for (let c = 0; c < 16; c++) {
    e.save(), e.translate(c % 4 * 256, Math.floor(c / 4) * 256);
    const l = c * 7 % 16 < i.frame, h = i.walls[c % i.walls.length], u = c % 2 ? "#523321" : "#463328", f = 2 + (c % 3 === 0 ? 1 : 0), p = i.bays + c % 2;
    n(0, 0, 256, 256, h);
    for (let g = 0; g < 164; g += 9)
      for (let x = g % 2 * -12; x < 256; x += 27)
        n(x, g, 26, 8, (x + g) % 5 ? "#fff1c51a" : "#49321313");
    for (let g = 0; g < f; g++) {
      const x = 156 / f, m = 4 + g * x, d = 240 / p;
      n(0, m, 256, l ? 6 : 3, l ? u : "#73594078");
      for (let S = 0; S < p; S++) {
        const y = 8 + S * d, v = y + d / 2;
        l && (n(y - 3, m, 6, x, u), c % 3 !== 1 && r(y, m + 5, y + d * 0.34, m + x - 3, 4, u), c % 3 !== 2 && r(
          y + d,
          m + 6,
          y + d * 0.67,
          m + x - 4,
          4,
          u
        ));
        const A = g === f - 1 && S === c % p, w = A ? 31 : 24, R = x * (A ? 0.77 : 0.52), P = m + x * (A ? 0.24 : 0.23);
        if (n(v - w / 2 - 4, P - 4, w + 8, R + 9, "#8a795f"), n(v - w / 2, P, w, R, A ? "#513323" : "#25262a"), A) {
          for (let b = 1; b <= 4; b++)
            n(v - w / 2 + b * w / 5, P, 1, R, "#382214");
          n(v - w / 2 + 1, P + 3, w - 2, 5, "#30241d"), n(v + w / 4, P + R * 0.56, 3, 3, "#d4ab65");
        }
        if (!A) {
          if (n(v - 1, P, 2, R, "#b79873"), n(v - w / 2, P + R * 0.44, w, 2, "#b79873"), c % 3 === 1)
            for (const b of [-1, 1]) n(v + b * 21 - 5, P, 10, R, "#48554a");
          n(v - w / 2 - 5, P + R + 2, w + 10, 3, "#ddc399");
        }
      }
    }
    n(0, 157, 256, 7, "#655647"), l && (n(245, 0, 6, 164, u), n(0, 203, 256, 5, u), n(126, 165, 5, 80, u)), n(118, 210, 20, 20, "#3e3227"), e.restore();
  }
  const s = document.createElement("canvas");
  s.width = 1024, s.height = 2048;
  const o = s.getContext("2d");
  o.drawImage(t, 0, 0);
  for (let c = 0; c < 16; c++) {
    const l = c % 4 * 256, h = 1024 + Math.floor(c / 4) * 256;
    o.fillStyle = i.roofs[(c * 7 + Math.floor(c / 5)) % i.roofs.length], o.fillRect(l, h, 256, 256);
    for (let u = 0; u < 256; u += 10) {
      o.fillStyle = "#24191250", o.fillRect(l, h + u, 256, 1.8);
      for (let f = u % 4 * 3; f < 256; f += 13)
        o.fillStyle = (f * 3 + u) % 7 < 3 ? "#ffedcd21" : "#1c130a24", o.fillRect(l + f, h + u + 2, Math.min(11, 256 - f), 8);
    }
  }
  const a = new Hr(s);
  return a.colorSpace = we, a;
}
function Ig(i, t, e) {
  const n = [], r = [];
  function s(a, c, l) {
    const h = [
      [5, l],
      [251, l],
      [251, c],
      [5, c]
    ];
    a.length === 3 && (h[2] = [128, c]);
    for (const u of a.length === 3 ? [0, 1, 2] : [0, 1, 2, 0, 2, 3])
      n.push(...a[u]), r.push(h[u][0] / 1024, 1 - h[u][1] / 2048);
  }
  for (const a of [-1, 1]) {
    const c = -a * 0.5, l = a * 0.5;
    s(
      [
        [c, -0.25, l],
        [l, -0.25, l],
        [l, 1, l],
        [c, 1, l]
      ],
      5,
      201
    ), s(
      [
        [l, -0.25, l],
        [l, -0.25, c],
        [l, 1, c],
        [l, 1, l]
      ],
      5,
      201
    );
    const h = l * (1 - i);
    s(
      [
        [c * 1.04, 1 - t * 0.06, l * 1.06],
        [l * 1.04, 1 - t * 0.06, l * 1.06],
        [h, 1 + t, 0],
        [-h, 1 + t, 0]
      ],
      1029,
      1275
    ), s(
      [
        [l, 1, l],
        [l, 1, c],
        [h, 1 + t, 0]
      ],
      i ? 1029 : 168,
      i ? 1275 : 248
    );
  }
  if (e) {
    const c = 1 + t + 0.12, l = 0.049;
    for (const h of [-1, 1]) {
      const u = h * l;
      s(
        [
          [0.25 - u, 1, u],
          [0.25 + u, 1, u],
          [0.25 + u, c, u],
          [0.25 - u, c, u]
        ],
        1035,
        1170
      ), s(
        [
          [0.25 + u, 1, u],
          [0.25 + u, 1, -u],
          [0.25 + u, c, -u],
          [0.25 + u, c, u]
        ],
        1035,
        1170
      );
    }
    s(
      [
        [0.25 - l, c, l],
        [0.25 + l, c, l],
        [0.25 + l, c, -l],
        [0.25 - l, c, -l]
      ],
      1040,
      1170
    );
  }
  const o = new Re();
  return o.setAttribute("position", new fe(n, 3)), o.setAttribute("uv", new fe(r, 2)), o.computeVertexNormals(), o;
}
function Ug(i, t, e, n) {
  const r = t?.structures.filter((l) => l.kind === "townhouse");
  if (!r?.length) return;
  const s = Dg(t.region, t.year), o = [[], [], []];
  for (const l of r) {
    let h = Math.imul(Math.round(l.x * 23), 73856093) ^ Math.imul(Math.round(l.z * 37), 19349663);
    h = (h ^ h >>> 16) >>> 0;
    const u = h % 16 < s.cross ? 1 : (h >>> 6) % 10 < (s.medieval ? 1 : 3) ? 2 : 0;
    o[u].push([l, h]);
  }
  const a = new Oi({ map: Lg(s) });
  a.onBeforeCompile = (l) => {
    l.uniforms.depth = n.depth, l.uniforms.sunSpace = n.sunSpace, l.vertexShader = `attribute vec2 panel;varying vec3 worldPoint;
` + l.vertexShader.replace(
      "#include <uv_vertex>",
      `#include <uv_vertex>
vMapUv+=panel;worldPoint=(instanceMatrix*vec4(position,1.)).xyz;`
    ), l.fragmentShader = $o + `
varying vec3 worldPoint;
` + l.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
     if(cameraPosition.y<0.&&worldPoint.y<.03)discard;
     outgoingLight*=mix(vec3(.58,.62,.72),vec3(1.13,1.08,1.04),occlusion(worldPoint));
     #include <opaque_fragment>`
    );
  };
  const c = new me();
  o.forEach((l, h) => {
    if (!l.length) return;
    const u = Ig(
      h === 2 ? 0.54 : 0,
      s.pitch * [0.46, 0.69, 0.38][h],
      h !== 1
    ), f = new zc(u, a, l.length), p = [];
    l.forEach(([g, x], m) => {
      const d = (x >>> 9) % 16, S = d % 3 === 0 ? 3 : 2;
      p.push(d % 4 / 4, -Math.floor(d / 4) / 8), c.position.set(g.x, e(g.x, g.z), g.z), c.rotation.y = -g.angle + (h === 1 ? Math.PI / 2 : 0), c.scale.set(
        (h === 1 ? g.width : g.length) * (0.87 + 0.04 * (x >>> 18 & 3)),
        0.88 * S + 0.13 * (x >>> 21 & 3),
        (h === 1 ? g.length : g.width) * (0.86 + 0.045 * (x >>> 23 & 3))
      ), c.updateMatrix(), f.setMatrixAt(m, c.matrix), f.setColorAt(
        m,
        new Xt().setScalar(0.8 + 0.055 * (x >>> 26 & 7))
      );
    }), u.setAttribute(
      "panel",
      new Mo(new Float32Array(p), 2)
    ), f.layers.enable(4), f.layers.enable(5), i.add(f);
  });
}
const Ng = { name: "Timber barricade", material: "timber", height: 1.25, width: 0.8, protection: 50, pitch: 0, arc: 75 }, Fg = { name: "Sandbags", material: "earth", height: 1.2, width: 1, protection: 60, pitch: 0, arc: 75 }, Og = { name: "Gabions", material: "earth", height: 1.35, width: 1, protection: 65, pitch: 0, arc: 75 }, Bg = { name: "Earth breastwork", material: "earth", height: 1.35, width: 1.4, protection: 70, pitch: 0, arc: 75 }, zg = { name: "Trench firing lip", material: "earth", height: 1.4, width: 1, protection: 75, pitch: 0, arc: 70 }, kg = { name: "Dry stone wall", material: "stone", height: 1.3, width: 0.8, protection: 65, pitch: 0, arc: 75, boundary: !0 }, Hg = { name: "Palisade with ports", material: "timber", height: 3, width: 0.7, protection: 75, pitch: 2, arc: 40 }, Vg = { name: "Stone parapet", material: "stone", height: 1.45, width: 1, protection: 75, pitch: 0, arc: 70 }, Gg = { name: "Battlement", material: "stone", height: 2.4, width: 1, protection: 80, pitch: 2.5, arc: 55 }, Wg = { name: "Loopholed wall", material: "stone", height: 3.2, width: 1, protection: 90, pitch: 2, arc: 30 }, Xg = { name: "Gun embrasure", material: "earth", height: 2.5, width: 1.6, protection: 80, pitch: 4, arc: 35 }, qg = { name: "Casemate front", material: "stone", height: 3.7, width: 1.6, protection: 90, pitch: 4, arc: 30 }, Yg = { name: "Fortified window", material: "plaster", height: 3.3, width: 0.7, protection: 65, pitch: 3, arc: 50 }, Kg = { name: "Curtain wall", material: "stone", height: 6, width: 2, protection: 100, pitch: 0, arc: 0 }, Zg = { name: "Solid rampart", material: "earth", height: 4, width: 3, protection: 100, pitch: 0, arc: 0 }, jg = { name: "Closed gate", material: "timber", height: 4, width: 1, protection: 100, pitch: 0, arc: 0 }, Jg = { name: "Building wall", material: "plaster", height: 4, width: 0.8, protection: 100, pitch: 0, arc: 0 }, $g = { name: "Stone field wall", material: "stone", height: 0.9144, width: 0.55, protection: 60, pitch: 0, arc: 75, boundary: !0 }, Qg = { name: "Wooden rail fence", material: "timber", height: 1.2192, width: 0.18, protection: 50, pitch: 0, arc: 75, boundary: !0 }, t0 = { name: "Picket fence", material: "timber", height: 0.9144, width: 0.15, protection: 50, pitch: 0, arc: 75, boundary: !0 }, e0 = { name: "Board fence", material: "timber", height: 1.8288, width: 0.18, protection: 55, pitch: 0, arc: 75, boundary: !0 }, n0 = { name: "Portcullis", material: "iron", height: 4, width: 0.5, protection: 100, pitch: 0, arc: 0 }, i0 = { name: "Drawbridge", material: "timber", height: 5, width: 0.6, protection: 100, pitch: 0, arc: 0 }, r0 = { name: "Gatehouse", material: "stone", height: 8, width: 3, protection: 100, pitch: 0, arc: 0 }, s0 = {
  barricade: Ng,
  sandbags: Fg,
  gabion: Og,
  breastwork: Bg,
  trench: zg,
  lowWall: kg,
  palisade: Hg,
  parapet: Vg,
  battlement: Gg,
  loophole: Wg,
  embrasure: Xg,
  casemate: qg,
  window: Yg,
  curtain: Kg,
  rampart: Zg,
  gate: jg,
  facade: Jg,
  fieldWall: $g,
  railFence: Qg,
  picketFence: t0,
  boardFence: e0,
  portcullis: n0,
  drawbridge: i0,
  gatehouse: r0
}, o0 = "January February March April May June July August September October November December".split(
  " "
), il = { meadow: 1, steppe: 0.74, alpine: 0.48, pasture: 0.36 }, rl = {
  winter: [3, 7, 8],
  spring: [4.5, 8, 9],
  late: [5.5, 9, 10],
  fallow: null
}, a0 = (i) => Math.min(1, Math.max(0, i)), je = (i, t, e) => a0((i - t) / (e - t));
function c0(i, t = new URLSearchParams(), e = "") {
  const n = i.geography, r = i.region === "Alpine pass", s = i.region === "Snowfields", a = {
    month: o0.findIndex((c) => e.includes(c)) + 1 || (n?.battle === "agincourt" ? 10 : s ? 1 : 7),
    latitude: n?.latitude ?? (s ? 62 : r ? 46 : 48),
    elevation: n?.centerM ?? (r ? 1450 : 0),
    grass: r ? "alpine" : "meadow",
    crop: "winter",
    ...i.season
  };
  for (const c of ["month", "latitude", "elevation", "grass", "crop"])
    t.has(c) && (a[c] = ["grass", "crop"].includes(c) ? t.get(c) : Number(t.get(c)));
  return l0(a), a;
}
function l0(i) {
  if (!Number.isInteger(i.month) || i.month < 1 || i.month > 12 || !Number.isFinite(i.latitude) || Math.abs(i.latitude) > 90 || !Number.isFinite(i.elevation) || i.elevation < -500 || i.elevation > 9e3 || !Object.hasOwn(il, i.grass) || !Object.hasOwn(rl, i.crop))
    throw Error("Invalid growing season");
}
function h0(i, t = i.elevation) {
  const e = 1 + (i.month - 1 + (i.latitude < 0 ? 6 : 0)) % 12, n = Math.max(0, t), r = Math.abs(i.latitude) + n / 120, s = je(r, 22, 44), o = Math.max(-1.25, Math.min(2.5, (r - 48) / 13)), a = 4 + o, c = 10 - o * 0.72, l = 1 - je(r, 68, 85), h = (1 - s + s * je(e, a - 0.7, a + 1) * (1 - je(e, c - 0.25, c + 1.15))) * l, u = s * je(e, c - 1.6, c) * (1 - je(e, c + 0.3, c + 1.45)), f = je(e, a - 1, a + 2) * (1 - je(e, c + 0.25, c + 2.25)), p = il[i.grass] * (1 - 0.34 * je(n, 300, 2400)) * (1 - s * 0.82 * (1 - f)) * l, g = rl[i.crop];
  let x = 0, m = "Fallow";
  if (g) {
    const [d, S, y] = g.map((w) => w + o), v = je(e, d, S), A = Math.min(y, c + 0.5);
    l < 0.35 || A <= d ? m = "Dormant" : e >= A ? (m = "Stubble", x = 0.12) : v ? (m = v >= 0.92 ? "Ripe" : v > 0.45 ? "Growing" : "Seedling", x = v * l) : (m = i.crop === "winter" ? "Overwintering" : "Seedbed", x = i.crop === "winter" ? 0.1 : 0.02);
  }
  return {
    leaf: h,
    autumn: u,
    grass: p,
    crop: x,
    stage: m,
    dry: Math.max(u, s * (1 - h)),
    reeds: 0.36 + 0.64 * f * s + 0.64 * (1 - s)
  };
}
function u0(i) {
  const t = c0(i), e = /* @__PURE__ */ new Map(), n = (i.geography?.widthM ?? 320) / 320;
  return (r) => {
    const s = Math.round((t.elevation + r * n) / 5) * 5;
    return e.has(s) || e.set(s, h0(t, s)), e.get(s);
  };
}
const f0 = [
  "Rolling farmland",
  "River valley",
  "Alpine pass",
  "Coast",
  "Desert",
  "Wetlands",
  "Snowfields",
  "Fortified town",
  "Woodland",
  "Open sea"
];
function _c(i) {
  let t = 2166136261;
  for (const e of String(i)) t = Math.imul(t ^ e.charCodeAt(0), 16777619);
  return t >>> 0;
}
function sl({ heights: i }, t, e) {
  const n = Math.max(0, Math.min(79.99999, (t + 160) / 4)), r = Math.max(0, Math.min(79.99999, (e + 160) / 4)), s = Math.floor(n) + 81 * Math.floor(r), o = n % 1, a = r % 1;
  return (1 - a) * ((1 - o) * i[s] + o * i[s + 1]) + a * ((1 - o) * i[s + 81] + o * i[s + 82]);
}
function ol(i, t, e) {
  const n = Math.cos(i.angle), r = Math.sin(i.angle);
  return [i.x + n * t - r * e, i.z + r * t + n * e];
}
function al(i, t, e, n) {
  const r = Math.abs(Math.round(t * 11 + n * 13)) % 3, s = [3.35, 4.35, 3.8][r], o = 10188891, a = (u, f, p, g, x, m, d, S = 16777215, y = 0, v = 0) => i(u, t + f, e + p, n + g, x, m, d, 0, y, v, S), c = (...u) => a(14, ...u, o);
  a(16, 0, 0.24, 0, 6.21, 1.52, 5.79), a(
    6,
    0,
    s / 2 + 0.39,
    0,
    6,
    s - 0.78,
    5.6,
    [16772556, 15518881, 14997940][r]
  );
  const l = r === 1 ? 14 : 13;
  for (const u of [-1, 1]) {
    const f = u * 2.85, p = u * 3.06;
    for (const g of [-1, 1]) {
      const x = s - 1.13;
      a(
        14,
        p,
        1 + x / 2,
        g * 1.79,
        0.16,
        Math.hypot(1.62, x),
        0.15,
        o,
        g * Math.atan2(1.62, x)
      );
    }
    a(14, p, s - 1.32, 0, 0.16, 1.09, 1.13, 1381653);
    for (const g of [-1, 0, 1])
      a(14, p * 1.018, s - 1.32, 0.56 * g, 0.18, 1.19, 0.065, 12627342);
    for (const g of [-1, 1])
      a(14, p * 1.024, s - 1.32 + 0.54 * g, 0, 0.22, 0.11, 1.32, 13745043);
    a(14, p, s + 0.72, 0, 0.21, 0.94, 0.62, 1512982);
    for (const g of [-2.93, -1.09, 1.09, 2.93])
      c(g, s / 2, f, 0.17, s, 0.19);
    for (const g of [1, s - 0.14]) c(0, g, f, 6.15, 0.17, 0.22);
    for (const g of [-2.71, -0.92, 0.92, 2.71])
      c(u * 3, s / 2, g, 0.18, s, 0.18);
    for (const g of [1, s - 0.14]) c(u * 3, g, 0, 0.19, 0.16, 5.7);
    for (const g of [-2, 2]) {
      const x = s - 2.1;
      a(14, g, x + 0.6, f, 1.14, 1.26, 0.19, 2301465);
      for (const m of [-0.54, 0, 0.54])
        c(g + m, x + 0.6, f * 1.04, 0.068, 1.27, 0.096);
      for (const m of [0, 0.62, 1.2])
        c(g, x + m, f * 1.04, 1.25, 0.085, 0.12);
      for (const m of [-0.77, 0.77])
        a(
          14,
          g + m,
          x + 0.6,
          f * 1.032,
          0.4,
          1.22,
          0.082,
          r === 2 ? 10661280 : 12755336
        );
    }
    a(14, 0, 1.12, f, 1.4, 2.35, 0.17, 5654328), c(0, 2.31, f, 1.7, 0.21, 0.33);
    for (const g of [-0.71, 0.71]) c(g, 1.15, f, 0.12, 2.3, 0.22);
    a(16, 0, 0.09, f * 1.12, 1.7, 0.24, 0.68);
    for (let g = 0; g < 8; g++)
      c(g * 0.8 - 2.8, s - 0.12, f * 1.08, 0.12, 0.19, 0.55);
    for (let g = 0; g < 14; g++)
      a(
        14,
        u * 2.95,
        s + g * 0.16,
        0,
        0.17,
        0.17,
        5.64 - g * 0.4,
        12160358
      );
    a(
      l,
      0,
      s + 1.01,
      u * 1.7,
      6.95,
      0.22,
      4.41,
      r === 1 ? 11637880 : 12496801,
      u * 0.667
    ), c(0, s - 0.3, u * 3.4, 7, 0.16, 0.17);
  }
  c(0, s + 2.42, 0, 7, 0.21, 0.27);
  const h = r === 2 ? 1.86 : -1.73;
  a(16, h, s + 2.1, 0.99, 0.73, 2.26, 0.72), a(18, h, s + 3.22, 0.99, 0.88, 0.22, 0.87);
}
function Cs(i, t, e) {
  return (n, r, s, o, a, c, l, h = 0, u = 0, f = 0, p, g) => {
    const [x, m] = ol(t, r, o);
    i(
      n,
      x,
      e + s,
      m,
      a,
      c,
      l,
      h - t.angle,
      u,
      f,
      p,
      g
    );
  };
}
function d0(i) {
  i(16, 0, 2.7, 0, 18, 10.6, 9, 0, 0, 0, 15127725);
  for (const n of [-1, 1]) {
    i(13, 0, 10.2, n * 2.48, 19.1, 0.36, 7.15, 0, n * 0.77), i(18, 0, 7.83, n * 4.54, 18.3, 0.42, 0.4);
    for (let r = 0; r < 22; r++)
      i(16, n * 8.95, 8 + r * 0.212, 0, 0.26, 0.23, 9.5 - r * 0.43);
    for (const r of [-7, -3, 1, 5])
      i(18, r, 3, n * 4.55, 0.56, 7, 0.85), i(14, r + 1.6, 4.7, n * 4.52, 1.3, 3.8, 0.12, 0, 0, 0, 2170137), i(16, r + 1.6, 4.7, n * 4.63, 0.12, 3.8, 0.14), i(16, r + 1.6, 5.3, n * 4.63, 1.34, 0.14, 0.15);
    i(14, n * 9.04, 1.7, 0, 0.15, 3.5, 2.4, 0, 0, 0, 6112308);
  }
  i(16, 6.1, 8, 0, 5.8, 20, 5.8);
  for (let n = 0; n < 4; n++) {
    const r = n * Math.PI / 2;
    for (const s of [-0.7, 0.7])
      i(
        14,
        6.1 + Math.cos(r) * 2.92 + Math.sin(r) * s,
        15.4,
        -Math.sin(r) * 2.92 + Math.cos(r) * s,
        0.14,
        2.7,
        0.82,
        r,
        0,
        0,
        2170137
      );
  }
  for (const n of [12.4, 17.8]) i(18, 6.1, n, 0, 6.3, 0.44, 6.3);
  i(13, 6.1, 22.4, 0, 4.85, 9.4, 4.85, Math.PI / 4, 0, 0, 6835520, "cap"), i(14, 6.1, 27.3, 0, 0.14, 2.8, 0.14), i(14, 6.1, 28, 0, 1.3, 0.13, 0.14);
}
function p0(i, t) {
  const e = t.length, n = t.width + 0.8;
  for (let r = 0; r < 4; r++) {
    const s = (r - 1.5) * 9;
    for (let o = 0; o < 28; o++) {
      const a = (o + 0.5) / 28 * 7 - 3.5, c = 3.12 * Math.sqrt(1 - (a / 3.5) ** 2);
      i(16, s + a, (c + 4) / 2, 0, 0.26, 4 - c, n);
    }
    for (const o of [-1, 1])
      for (let a = 0; a < 17; a++) {
        const c = (a + 0.5) * Math.PI / 17;
        i(
          18,
          s + 3.68 * Math.cos(c),
          3.29 * Math.sin(c),
          o * n / 2,
          0.45,
          0.72,
          0.24,
          0,
          0,
          c
        );
      }
  }
  for (const r of [-9, 0, 9]) {
    i(16, r, 1.5, 0, 2, 5, n);
    for (const s of [-1, 1])
      i(18, r, 1.16, s * n / 2, 1.4, 4.3, 1.4, 0.785);
  }
  for (const r of [-1, 1])
    i(16, r * 19.75, 1, 0, 5.5, 6, n), i(16, 0, 4.38, r * (n - 0.4) / 2, e, 0.8, 0.42), i(18, 0, 4.81, r * (n - 0.4) / 2, e, 0.14, 0.53);
  i(4, 0, 4, 0, e, 0.08, t.width);
}
function m0(i, t, e, n) {
  for (const r of i.urban?.structures || []) {
    const s = e(r.x, r.z);
    if (r.kind === "bridge") {
      p0(Cs(t, r, i.urban.water), r);
      continue;
    }
    const o = Cs(t, r, s);
    if (r.kind !== "townhouse") {
      if (r.kind === "church") {
        const a = r.outline ? Math.min(r.scale, 1.3) : r.scale ?? 1, c = r.outline ? r.length / 19.6 : a;
        d0((l, h, u, f, p, g, x, ...m) => o(l, h * c, u * a, f * a, p * c, g * a, x * a, ...m));
      } else if (r.kind === "barn" || r.kind === "barracks") {
        const a = r.kind === "barracks", c = a ? 3.9 : 3, l = r.length;
        o(a ? 16 : 14, 0, c / 2 - 0.4, 0, l, c + 0.8, r.width);
        for (const h of [-1, 1]) {
          o(13, 0, c + 0.84, h * r.width / 4, l + 0.65, 0.28, r.width * 0.66, 0, h * 0.54);
          for (let u = -l / 2 + 1; u < l / 2; u += 2.5) o(14, u, c / 2, h * r.width / 2, 0.22, c, 0.24);
        }
        o(14, 0, 1.3, r.width / 2 + 0.1, a ? 1.6 : 3.1, 2.7, 0.18, 0, 0, 0, 4339241);
      } else
        o(16, 0, -0.8, 0, r.length, 2, r.width), al(
          (a, c, l, h, ...u) => o(a, c - r.x, l, h - r.z, ...u),
          r.x,
          0,
          r.z
        );
      n(r.x, r.z, r.width * 0.7, r.length * 0.55);
    }
  }
  for (const r of i.fortifications || []) {
    if (r.owner || r.open) continue;
    const s = { ...s0[r.kind], ...r }, [o, a] = r.a, c = r.b[0] - o, l = r.b[1] - a, h = Math.hypot(c, l), u = { x: o, z: a, angle: Math.atan2(l, c) }, f = Math.max(1, Math.round(h / (s.pitch || 1.2))), p = h / f, g = s.material === "timber" ? 14 : s.material === "earth" ? 9 : 16, x = r.thickness ?? s.width, m = r.height ?? s.height;
    for (let d = 0; d < f; d++) {
      const S = (d + 0.5) * p, [y, v] = ol(u, S, 0), A = Cs(t, u, e(y, v));
      if (s.boundary && s.material === "timber") {
        const R = (b) => A(14, b, m / 2 - 0.12, 0, 0.14, m + 0.24, x, 0, 0, 0, 7755835);
        R(d * p), d === f - 1 && R(h);
        const P = r.kind === "railFence" ? Math.max(2, Math.round(m / 0.42)) : 2;
        for (let b = 0; b < P; b++)
          A(
            14,
            S,
            m * (0.24 + 0.65 * b / (P - 1)),
            0,
            p + 0.01,
            Math.min(0.11, m * 0.15),
            0.085,
            0,
            0,
            0,
            11702370
          );
        if (r.kind !== "railFence") {
          const b = r.kind === "picketFence", E = Math.ceil(p / 0.19), D = p / E;
          for (let k = 0; k < E; k++) {
            const Y = m * (0.96 + 0.035 * Math.sin((d * E + k) * 3.7));
            A(
              14,
              d * p + (k + 0.5) * D,
              Y / 2,
              0.055,
              D * (b ? 0.69 : 0.98),
              Y,
              0.055,
              0,
              0,
              0,
              k % 2 ? 10846296 : 11701605
            );
          }
        }
        n(y, v, x, 0.65);
        continue;
      }
      const w = s.pitch ? 1.18 : m;
      if (A(g, S, w / 2 - 0.23, 0, p + 0.02, w + 0.46, x), s.pitch) {
        for (const R of [-1, 1])
          A(
            g,
            S + R * p * 0.365,
            (w + m) / 2,
            0,
            p * 0.27 + 0.01,
            m - w,
            x
          );
        m > 2.7 && A(g, S, (m + 2.35) / 2, 0, p + 0.01, m - 2.35, x);
      }
      if (g === 14)
        A(
          14,
          S - p * 0.45,
          m / 2,
          0,
          0.19,
          m + 0.32,
          x + 0.09,
          0,
          0,
          0,
          6899762
        );
      else if (g === 16)
        A(
          18,
          S,
          s.boundary ? w - 0.07 : w,
          0,
          p + 0.02,
          0.14,
          x + 0.16
        );
      else
        for (let R = 0; R < 3; R++)
          A(14, S, 0.29 + R * 0.35, x * 0.52, p + 0.02, 0.28, 0.13);
      n(y, v, x, 0.75);
    }
  }
}
function g0() {
  const i = document.createElement("canvas"), t = 384;
  i.width = t * 4, i.height = t * 2;
  const e = i.getContext("2d");
  let n = 341;
  function r() {
    return n = Math.imul(n, 1664525) + 1013904223 | 0, (n >>> 0) / 4294967296;
  }
  for (let s = 0; s < 2; s++) {
    let a = function(u, f, p, g, x, m, d, S) {
      const y = Math.sin(x) * Math.cos(g), v = Math.sin(x) * Math.sin(g), A = [u + m * y, f - m * Math.cos(x), p + m * v];
      o.push([u, f, p, ...A, d]), S !== 0 && (a(
        ...A,
        g + r() * 0.65 - 0.325,
        x * 0.81 + r() * 0.27 - 0.13,
        m * 0.8,
        d * 0.74,
        S - 1
      ), a(
        ...A,
        g + 1.3 + r() * 3.8,
        0.46 + r() * 0.87,
        m * (0.54 + r() * 0.34),
        d * 0.61,
        S - 1
      ));
    };
    const o = [];
    let c = 0, l = 0.98, h = 0;
    for (let u = 0; u < 16; u++) {
      const f = c + (r() - 0.5) * 0.021, p = l - (u === 0 ? 0.19 : 0.041), g = h + (r() - 0.5) * 0.021;
      o.push([c, l, h, f, p, g, 0.032 - u * 19e-4]), c = f, l = p, h = g;
      const x = (0.135 + r() * 0.039) * (1 - u / 25);
      a(
        c,
        l,
        h,
        u * 2.39,
        0.94 + r() * 0.56,
        x,
        0.014 - u * 7e-4,
        6
      );
    }
    a(c, l, h, 1, 0.08, 0.04, 4e-3, 6);
    for (let u = 0; u < 4; u++) {
      const f = u * Math.PI / 2;
      e.save(), e.translate(t * (u + 0.5), t * s), e.scale(t, t), e.beginPath(), e.rect(-0.49, 0.02, 0.98, 0.98), e.clip(), e.lineCap = "round";
      for (const [p, g, x, m, d, S, y] of o) {
        const v = p * Math.cos(f) + x * Math.sin(f), A = m * Math.cos(f) + S * Math.sin(f);
        e.beginPath(), e.moveTo(v, g), e.quadraticCurveTo(
          0.5 * (v + A) + 0.09 * (d - g),
          0.5 * (g + d) + 0.09 * (v - A),
          A,
          d
        ), e.strokeStyle = y > 0.012 ? "#504037" : "#68584a", e.lineWidth = Math.max(23e-4, y), e.stroke();
      }
      e.restore();
    }
  }
  return new Hr(i);
}
const A0 = [
  "English oak",
  "Field maple",
  "European beech",
  "Silver birch",
  "Common ash",
  "European white elm",
  "Small-leaved linden",
  "European aspen",
  "Black alder",
  "White willow",
  "Scots pine",
  "Norway spruce",
  "Silver fir",
  "European larch",
  "Austrian pine",
  "Atlas cedar"
], wo = { deciduous: 0, coniferous: 11 }, _0 = {
  sparse: [10, 10, 10, 1, 1, 0, 0, 0, 3, 4, 6, 7],
  dense: [11, 11, 11, 1, 1, 2, 2, 2, 0, 4, 5, 6],
  wet: [8, 8, 8, 9, 9, 3, 5, 7, 4],
  alpine: [11, 11, 11, 12, 12, 13, 13, 10, 14],
  dry: [10, 10, 14, 14, 15, 0, 1],
  winter: [11, 11, 11, 12, 12, 10, 14]
};
function fn(i, t, e) {
  let n = i ^ Math.imul(t, 521288629) ^ Math.imul(e, 1597334677);
  return n = Math.imul(n ^ n >>> 16, 2146121005), n = Math.imul(n ^ n >>> 15, 2221713035), ((n ^ n >>> 16) >>> 0) / 4294967296;
}
function di(i, t, e, n) {
  const r = _0[n];
  if (!r) return wo[n] ?? wo.deciduous;
  let s = 1 / 0, o = 1 / 0, a = 0;
  for (let l = Math.floor(t / 22) - 1; l <= Math.floor(t / 22) + 1; l++)
    for (let h = Math.floor(e / 22) - 1; h <= Math.floor(e / 22) + 1; h++) {
      const u = (l + fn(i, l, h)) * 22 - t, f = (h + fn(i + 1, l, h)) * 22 - e, p = u * u + f * f;
      p < s ? (o = s, s = p, a = fn(i + 2, l, h)) : o = Math.min(o, p);
    }
  const c = Math.max(0, 1 - (o - s) / 160);
  return fn(i + 3, t, e) < 0.27 + 0.38 * c && (a = fn(i + 4, t, e)), r[Math.floor(a * r.length)];
}
function v0(i, t, e, n) {
  const r = new Float32Array(103041);
  for (let s = 0; s < 321; s++)
    for (let o = 0; o < 321; o++) {
      const a = i.ground[s][o];
      if (a !== "o" && a !== "f") continue;
      const c = 0.5 + 0.24 * Math.sin(o * 0.107 + Math.sin(s * 0.14) + t) + 0.26 * Math.cos(s * 0.17 - o * 0.09), h = i.forestStyle === "sparse" || i.forestStyle !== "dense" && a === "o" ? 9e-3 + 0.022 * c : 0.04 + 0.105 * c, u = fn(t + 67, o, s);
      u < h && (r[s * 321 + o] = u / h);
    }
  for (let s = 0; s < 321; s++)
    t: for (let o = 0; o < 321; o++) {
      const a = r[s * 321 + o];
      if (!a) continue;
      const c = i.forestStyle === "dense" || i.forestStyle !== "sparse" && i.ground[s][o] === "f", l = c ? 2 : 4;
      let h = !1;
      for (let m = -4; m <= 4; m++)
        for (let d = -4; d <= 4; d++) {
          const S = i.ground[s + m]?.[o + d];
          if (S && ("waev".includes(S) && (h = !0), m * m + d * d <= l * l && r[(s + m) * 321 + o + d] > a))
            continue t;
        }
      const u = o - 160, f = s - 160, p = h ? "wet" : e === 2 ? "alpine" : e === 3 ? "dry" : c ? "dense" : "sparse", g = di(t, u, f, h ? "wet" : i.vegetationMix || p), x = (c ? 8 : 6) + (g >= 10 ? 3 : 0) + fn(t + 40, u, f) * 6;
      n(
        u + fn(t + 11, o, s) * 0.62 - 0.31,
        f + fn(t + 13, o, s) * 0.62 - 0.31,
        x,
        g
      );
    }
}
function x0(i, t, e, n, r) {
  return i === "deciduous" || i === "coniferous" ? wo[i] : i === "sparse" || i === "dense" ? di(t, Math.floor(e), Math.floor(n), i) : r;
}
const vc = {
  g: 0,
  q: 0,
  f: 1,
  o: 0,
  c: 2,
  m: 9,
  s: 3,
  w: 11,
  a: 11,
  r: 7,
  d: 4,
  b: 14,
  v: 11,
  h: 8,
  l: 12,
  t: 3,
  n: 6,
  i: 6,
  p: 5,
  u: 8,
  x: 8,
  e: 11,
  j: 7,
  k: 3,
  y: 1
}, M0 = { w: 1, a: 2, v: 3, i: 4, c: 5, e: 2, m: 6, b: 7, t: 8 }, Qo = `
uniform sampler2D sky;
uniform vec3 mist;
uniform float haze;
vec3 atmosphere(vec3 c,vec3 p){
 float d=distance(cameraPosition,p);
 float high=smoothstep(55.,350.,cameraPosition.y);
 float glow=pow(max(0.,dot(normalize(p-cameraPosition),normalize(vec3(-.84,.22,.32)))),4.);
 vec3 air=mix(mist,vec3(1.,.857,.68),glow*.57);
 return mix(c,air,1.-exp(-pow(d*haze*mix(1.,.24,high),1.52)));
}
vec3 skyColor(vec3 d){
 vec2 uv=vec2(atan(d.z,d.x)*.159155+.5,.5+asin(clamp(d.y,-1.,1.))*.31831);
 vec3 s=texture2D(sky,uv).rgb;
 return mix(mist,s*vec3(1.17,1.21,1.18),smoothstep(-.062,.137,d.y));
}
`, y0 = `
precision highp sampler2DArray;
uniform sampler2DArray tiles;
uniform sampler2D grid,shade,shoreline;
uniform vec4 climate;
${$o}
uniform float region;
varying vec3 pos,N;
${Qo}
float hash2(vec2 p){
 vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
 q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
 vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(hash2(i),hash2(i+vec2(1,0)),u.x),mix(hash2(i+vec2(0,1)),hash2(i+1.),u.x),u.y);
}
vec2 surface(vec2 p){
 return floor(texture2D(grid,(p+160.5)/321.).rg*255.+.5);
}
vec3 layer(vec2 k,vec2 p){
 float i=k.x;
 vec2 uv=p/5.6;
 if(i==5.)uv=mat2(.8,.6,-.6,.8)*(p+.21*noise(p*.24))/13.8;
 if(i==6.)uv=(p+.45*noise(p*.32))/13.;
 if(i==7.||i==12.)uv=(p+pos.y*.62)/8.;
 if(i==4.)uv=vec2(p.x/8.,p.y/12.);
 if(i==14.)uv=vec2(p.y*.51,p.x*.23);
 if(i==8.)uv=p*.35;
 vec3 t=texture(tiles,vec3(uv,i)).rgb;
 if(i==5.||i==6.||i==0.||i==9.||i==12.)
 t=mix(t,texture(tiles,vec3(mat2(.53,.71,-.71,.53)*uv*2.9,i)).rgb,.46);
 if(i==0.)t*=vec3(.99,1.25,1.13);
 if(i==1.)t=mix(t,t.ggg,.44)*vec3(.57,.68,.43);
 if(i==0.)t=mix(t,t.ggg*vec3(1.16,.94,.59),climate.x*.78);
 if(i==1.)t=mix(t,t.ggg*vec3(1.42,.84,.42),max(climate.y,climate.x*.68));
 if(i==2.){
    vec3 grain=mix(vec3(.67,1.17,.54),vec3(1.18,1.05,.72),climate.w);
    t=mix(t.ggg*vec3(.85,.63,.44),t*grain,smoothstep(.03,.7,climate.z));
 }
 if(i==3.)t=t*1.35+.035;
 if(i==4.)t*=vec3(1.55,1.58,1.51);
 if(i==5.)t*=vec3(1.44,1.31,1.16);
 if(i==6.)t=t*vec3(1.06,1.12,1.18)+.08;
 if(i==7.)t=mix(t,t.ggg,.48);
 if(i==14.)t*=1.33;
 if(i==8.)t=mix(t,t.ggg,.62)*1.25;
 if(i==9.)t*=1.33;
 if(i==12.)t=mix(t,t.ggg,.79)*1.36;
 if(k.y==4.)t=t*vec3(.53,.73,.85);
 if(k.y==5.)t*=.94+.06*sin(p.x*8.+p.y*.35);
 if(k.y==8.)t*=.54;
 return t;
}
void main(){
 vec2 p=pos.xz;
 float coast=texture2D(shoreline,vec2(.5,(p.y+160.5)/321.)).r*64.+112.;
 float beach=p.x-coast;
 float border=max(abs(p.x),abs(p.y))-160.;
 float a=noise(p*.035),b=noise(p*.14),c=noise(p*.53),fine=noise(p*2.7);
 vec2 q=p+vec2(c-.5,noise(p*.67)-.5)*.51+vec2(b-.5,a-.5)*.52;
 vec2 base=floor(q),w=smoothstep(.03,.97,fract(q));
 vec2 k=surface(base),l=surface(base+vec2(1,0)),m=surface(base+vec2(0,1)),n=surface(base+1.);
 if(border>0.){
  vec2 outer=vec2(0,0);
  if(region==4.)outer=vec2(5,0);
  if(region==6.)outer=vec2(6,0);
  if(region==9.||(region==3.&&p.x>137.))outer=vec2(11,1);
  if((region==2.||region==6.)&&pos.y>18.)outer=vec2(12,0);
 if(region==4.&&pos.y>24.+a*10.)outer=vec2(12,0);
  k=outer;l=k;m=k;n=k;
 }
 if(region==3.&&p.x>122.){
 k=vec2(5,0);l=k;m=k;n=k;
 }
 vec3 t=layer(k,p);
 if(any(notEqual(k,l))||any(notEqual(k,m))||any(notEqual(k,n)))
 t=mix(mix(t,layer(l,p),w.x),mix(layer(m,p),layer(n,p),w.x),w.y);
 vec3 normal=normalize(N);
 if(region==3.&&p.x>122.){
 beach+=.37*(c-.5)+.21*(fine-.5)+.64*(b-.5)+.58*sin(p.y*.73+b);
 t*=mix(vec3(1.),vec3(.62,.67,.67),smoothstep(-4.,.25,beach+1.6*b));
 }if(normal.y<0.)normal=-normal;
 float sun=dot(normal,normalize(vec3(-.84,.93,.32)));
 float light=.49+.74*max(0.,sun);
 float cloud=noise(p*.014+.14*b);
 float shadow=border<0.?min(texture2D(shade,(p+160.)/320.).r,occlusion(pos)):1.;
 if(k.x==0.||k.x==9.||k.x==5.){
 float breakup=noise(p*1.1+.68*c)*.56+fine*.44;
 t*=.78+.44*breakup;
 }
 if(k.x==4.){
 float track=abs(fract(p.x*.43+b*.12)-.5);
 t*=.89+.14*smoothstep(.0,.11,track)+.06*c;
 }
 if(k.y==6.){
 float groove=sin(p.x*7.8+.27*p.y+noise(p*.22)*1.5);
 t*=1.+.061*groove;
 }
 t*=light*(.67+.29*a+.19*b+.12*c+.08*fine)*(.73+.47*cloud);
 t*=mix(vec3(.24,.34,.47),vec3(1.11,1.045,.942),shadow);
 if(k.x==0.)t*=mix(vec3(.61,.86,.81),vec3(1.13,1.05,.93),smoothstep(.21,.82,a*.65+c*.35));
 if(k.x==5.){
 float ridge=sin(p.x*.92+p.y*.31+a*6.+b*1.12);
 float wind=sin(p.x*15.+p.y*4.+b*7.+c*.81);
 t*=1.+.018*wind+.024*ridge;
 }
 if(k.y==4.){
 vec2 cracks=p*.24+.05*vec2(c,fine);float d1=9.,d2=9.;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
 vec2 cell=floor(cracks)+vec2(i,j);
 float dd=length(cell+vec2(hash2(cell),hash2(cell+5.))-cracks);
 if(dd<d1){d2=d1;d1=dd;}else d2=min(dd,d2);
 }
 t+=.29*(1.-smoothstep(.0,.017,d2-d1))*(.2+.8*b);
 t*=.82+.24*noise(p*.54);
 }
 if(k.x==6.)t=mix(t*.94,vec3(.48,.63,.81),.31*(1.-a));
 if(region==4.&&border>0.&&k.x==12.)t*=vec3(1.67,1.22,.84);
 if(region==2.||region==6.){
 float peak=pos.y+b*17.+c*9.-(1.-normal.y)*105.;
 if(pos.y>32.)t=mix(t,t.ggg*vec3(.7,.82,.97),.53);
 if(region==6.&&border>0.)peak+=34.;
 if(border>0.)peak-=max(0.,pos.y-65.)*.85+(1.-normal.y)*78.;
 if(region==6.&&border>0.&&k.x==6.)peak=120.;
 t=mix(t,vec3(.93,.96,1.)*(.33+.65*light)*(.91+.14*c),smoothstep(54.,78.,peak));
 }
 float water=mix(mix(float(k.x==11.),float(l.x==11.),w.x),mix(float(m.x==11.),float(n.x==11.),w.x),w.y);
 if(region==3.&&p.x>122.)water=smoothstep(-.4,.15,beach);
 if(water>0.||k.y==4.||k.y==6.){
  vec3 eye=normalize(cameraPosition-pos);
  vec2 waves=vec2(noise(p*vec2(1.34,2.02)+a*2.)-.5,noise(p*vec2(2.4,2.1)+b*2.)-.5)*.24;
  float rip=noise(p*vec2(2.84,4.2)+noise(p*.64)*2.);
  vec3 wn=normalize(vec3((fine-.5)*.13+waves.x,.96,(rip-.5)*.21+waves.y));
  vec3 refl=reflect(-eye,wn);
  vec3 pool=mix(vec3(.041,.15,.23),vec3(.14,.55,.57),.22+a*.32+b*.12);
  if(region==5.||region==1.)pool=vec3(.14,.27,.25)*(.76+.4*b);
  float fres=pow(1.-clamp(dot(eye,wn),0.,1.),3.);
  vec3 reflected=skyColor(refl);
 if(hasMirror){
 vec4 proj=mirrorVP*vec4(pos,1.);
 vec2 coord=.5+.5*proj.xy/proj.w;
 float attenuation=1.-smoothstep(20.,95.,length(pos-cameraPosition));
 coord+=vec2(waves.x*.041,(rip-.5)*.028+waves.y*.027)*(.14+.86*attenuation);
 float mask=1.-smoothstep(.442,.499,max(abs(coord.x-.5),abs(coord.y-.5)));
 reflected=mix(reflected,texture2D(mirror,coord).rgb,mask*(.3+.7*attenuation)*smoothstep(0.,2.,cameraPosition.y)*(1.-smoothstep(57.,89.,cameraPosition.y)));
 }
 vec3 sea=mix(pool,reflected,.27+.61*fres);
  sea+=.105*smoothstep(.7,.95,rip);
 float chop=noise(p*vec2(1.8,3.8)+a*4.+b*.53);
 sea*=.90+.18*chop;
 sea+=pow(max(0.,dot(refl,normalize(vec3(-.8,.46,.3)))),180.)*.54;
  sea+=.052*(rip-.5);
 if(region==3.||region==9.){
 float ridge=sin(dot(p,vec2(1.11,.75))+noise(p*.27)*5.7+noise(p*.95)*1.6);
 ridge=.57*ridge+.43*sin(dot(p,vec2(.32,1.81))+6.2*b+3.*c);
 sea*=.99+.09*ridge+.17*(rip-.5);
 sea+=.26*smoothstep(.87,1.26,ridge*.49+rip*.55+fine*.36);
 }
  if(region==9.){
 float swell=sin(p.x*.62+p.y*1.68+noise(p*.23)*6.1+noise(p*.376)*2.6);
 swell=.55*swell+.45*sin(p.x*1.94+p.y*1.19+c*.49+noise(p*.28)*4.);
 sea*=.73+.33*rip+.16*swell;
 sea+=.37*pow(max(0.,dot(refl,normalize(vec3(-.44,.21,-.91)))),135.);
 sea+=.37*smoothstep(.94,1.38,swell*.36+rip*.66+fine*.45);
 }
 // Show the submerged bed at the ford. Reeds and marsh have still,
 // darker water. Interpolate the response at mixed cells.
 vec4 weights=vec4((1.-w.x)*(1.-w.y),w.x*(1.-w.y),(1.-w.x)*w.y,w.x*w.y);
 vec4 type=vec4(k.y,l.y,m.y,n.y);
 float ford=dot(weights,vec4(equal(type,vec4(3.))));
 float bog=dot(weights,vec4(equal(type,vec4(2.))));
 sea=mix(sea,vec3(.17,.24,.135)*(.61+.64*c+.39*b),bog*.58);
 sea=mix(sea,texture(tiles,vec3(p*.32,7.)).rgb*vec3(.9,1.12,1.07),ford*.67);
 sea+=ford*.24*smoothstep(.57,.86,rip);
 sea*=.52+.48*shadow;
  if(region==3.){
 float shore=1.-smoothstep(-1.,15.,beach);
 float surf=sin(beach*1.41+b*3.+c+fine*.35+chop);
 sea=mix(sea,vec3(.18,.58,.61),shore*.62);
 float foam=(1.-smoothstep(-.5,2.4,beach+rip*1.16))+.89*smoothstep(.78,1.22,surf*.47+rip*.66+fine*.31)*shore;
 sea=mix(sea,vec3(.91,.967,.94),min(1.,foam*(.54+.81*chop)));
 }
  t=mix(t,sea,smoothstep(.12,.79,water));
  if(k.y==4.||k.y==6.)t=mix(t,skyColor(refl),k.y==4.?.14+.48*fres:.23*smoothstep(.48,.7,c*.32+b*.68));
 }
 gl_FragColor=vec4(atmosphere(t,pos),1.);
}`;
function S0(i, t) {
  const e = [], n = [], r = t === 9, s = t === 2, o = t === 4, a = 320;
  for (let l = 0; l <= 96; l++) {
    const h = 160 + l * 4.8;
    for (let u = 0; u < a; u++) {
      const f = u % 80 / 40 - 1, p = Math.floor(u / 80), g = [f, 1, -f, -1][p], x = [-1, f, 1, -f][p], m = sl(i, g * 160, x * 160), d = g * h, S = x * h, y = Math.min(1, l / 30), v = (D) => Math.sin((d + S * 0.41) / D) * Math.cos((S - d * 0.34) / D), A = 1 - Math.abs(v(52) + v(24) * 0.39 + v(9) * 0.13);
      let w = m * (1 - y) + y * ((s ? 53 : o ? 11 : 19) * (A + 0.44) + v(15) * 4 + v(5) * 1.6 + v(2));
      const R = Math.min(1, Math.max(0, (h - 180) / 190)), P = Math.pow(
        1 - Math.abs(v(64) + 0.22 * v(23) + 0.09 * v(10)),
        2
      );
      if (s || t === 6) {
        const D = 42 + P * 70 + v(22) * 16 + v(8) * 8 + v(3) * 4;
        w = m * (1 - y) + y * (0.3 * m + 17 * A + 6 * v(11) + 2 * v(4)) + R * D, t === 6 && (w *= 0.82);
      }
      if (o) {
        const D = 1 - Math.abs(Math.sin(0.044 * d + 0.32 * Math.sin(S * 0.06) + v(42)));
        w = m * (1 - y) + y * (D * 6.8 + v(29) * 4.1 + 3) + R * (13 + 34 * P + v(9) * 4 + v(4) * 1.6);
      }
      t === 3 && d < 130 && (w *= Math.min(1, (130 - d) / 56)), (r || t === 3 && d >= 130) && (w = 0), e.push(d, w, S);
      const b = l * a + u, E = l * a + (u + 1) % a;
      l && n.push(b - a, E - a, b, E - a, E, b);
    }
  }
  const c = new Re();
  return c.setAttribute("position", new fe(e, 3)), c.setIndex(n), c.computeVertexNormals(), c;
}
function Ps(i, t, e, n, r, s = !1, o = -1) {
  if (!t.length) return;
  const a = new Su().copy(new qn(1, 1));
  a.instanceCount = t.length;
  const c = new Float32Array(t.length * 8);
  for (let f = 0; f < t.length; f++) c.set(t[f], f * 8);
  t.length = 0;
  const l = new bu(c, 8);
  a.setAttribute("origin", new Ui(l, 3, 0)), a.setAttribute("shape", new Ui(l, 4, 3)), a.setAttribute("tint", new Ui(l, 1, 7));
  const h = new Ge({
    side: Fe,
    // Coverage preserves depth within an instanced stand, without sorting trees.
    alphaToCoverage: r && s,
    defines: r && !s ? { SCREEN_DOOR: 1 } : {},
    uniforms: {
      ...n,
      batch: { value: o },
      leaf: { value: e },
      tree: { value: r }
    },
    vertexShader: `
 attribute vec3 origin;attribute vec4 shape;attribute float tint;
 varying vec2 v,other;varying vec3 pos;varying float tone,blend;
 uniform bool tree;
 void main(){
 vec3 right=vec3(viewMatrix[0][0],0.,viewMatrix[2][0]); if(cameraPosition.y<0.)right=-right;
 vec3 up=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
 float slope=cameraPosition.y<0.?0.:smoothstep(.35,.94,length(up.xz));
 vec3 axis=tree?vec3(0,1,0):mix(vec3(0,1,0),up,slope);
 float dist=distance(cameraPosition,origin);
 float scale=tree?1.:1.-smoothstep(74.,128.,dist);
 pos=origin+(right*position.x*shape.x+(axis*(uv.y-.5)+vec3(0,.46,0))*shape.y)*scale;
 v=(vec2(shape.w<0.?1.-uv.x:uv.x,uv.y)*.978+.011+vec2(mod(shape.z,2.),1.-floor(shape.z/2.)))*.5;
 other=v;blend=0.;
 if(tree){
  float turn=atan(cameraPosition.x-origin.x,cameraPosition.z-origin.z)*.15915494;
  float aspect=fract(turn+shape.w)*4.;
  vec2 texel=uv*.994+.003;
  v=(texel+vec2(floor(aspect),1.-shape.z))*vec2(.25,.5);
  other=(texel+vec2(mod(floor(aspect)+1.,4.),1.-shape.z))*vec2(.25,.5);
  blend=smoothstep(.402,.598,fract(aspect));
 }
 tone=tint*(tree?.82+.24*uv.y:.76+.39*uv.y);
 gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
 }`,
    fragmentShader: `
 ${Qo}
 varying vec2 v,other;varying vec3 pos;varying float tone,blend;
 uniform sampler2D leaf;uniform vec4 climate;uniform float batch;uniform bool tree;uniform float region;
 void main(){
 vec4 c=texture2D(leaf,v,-.72);
 if(tree){
  vec4 alt=texture2D(leaf,other,-.72);
  float alpha=mix(c.a,alt.a,blend);
  c.rgb=mix(c.rgb*c.a,alt.rgb*alt.a,blend)/max(.001,alpha);
  c.a=alpha;
  float value=dot(c.rgb,vec3(.27,.58,.15));
  float lightSide=dot(normalize(cameraPosition.xz-pos.xz+vec2(.0001)),vec2(-.934,.356));
  float side=fract(v.x*4.);
  float rim=abs(side-.5)*1.6;
  float light=clamp(.24+fract(v.y*2.)*.62+.29*lightSide+rim*.16,.04,1.);
  c.rgb=mix(c.rgb,value*vec3(.99,1.1,.71),.21);
  c.rgb=(c.rgb-.23)*1.21+.215;
  c.rgb*=mix(vec3(.63,.74,.87),vec3(1.27,1.24,1.09),light);
  c.rgb+=vec3(.039,.032,.008)*smoothstep(.41,.6,value);
  if(batch<5. || (batch==6. && v.y<.5)){
    vec3 golden=mix(vec3(1.54,.56,.18),vec3(1.64,1.14,.28),smoothstep(.72,1.14,tone));
    c.rgb=mix(c.rgb,dot(c.rgb,vec3(.27,.58,.15))*golden,climate.y*smoothstep(.06,.27,value));
  }
  if(region==6.)c.rgb=mix(c.rgb,vec3(.85,.89,.98),smoothstep(.145,.51,value));
  if(c.a<.32)discard;
 }else{
    if(c.a<.36)discard;
    bool grain=batch==-1. && v.x>.5 && v.y>.5;
    float lum=dot(c.rgb,vec3(.27,.58,.15));
    if(grain)c.rgb=lum*mix(vec3(.64,1.23,.41),vec3(1.44,1.16,.62),climate.w);
    else c.rgb=mix(c.rgb,lum*vec3(1.33,1.06,.68),climate.x*.83);
 }
 // Keep the trunk rooted. Fade close branches instead of shrinking the tree.
 float opacity=1.;
 if(tree){
  float d=distance(cameraPosition,pos);
  opacity=mix(batch==8.?.91:.49,.97,smoothstep(24.,138.,d))*smoothstep(.5,4.,d)*smoothstep(.32,.68,c.a);
 }
 #ifdef SCREEN_DOOR
  float threshold=fract(52.982 * fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
  if(opacity<=threshold) discard;
  opacity=1.;
 #endif
 gl_FragColor=vec4(atmosphere(c.rgb*tone,pos),opacity);
 }`
  }), u = new xe(a, h);
  r && u.layers.enable(5), u.frustumCulled = !1, i.add(u);
}
function E0(i) {
  const t = document.createElement("canvas");
  t.width = t.height = 512;
  const e = t.getContext("2d", { willReadFrequently: !0 }), n = new Uint8Array(16 * 512 * 512 * 4), r = [];
  for (let o = 0; o < 16; o++) {
    e.drawImage(
      i,
      o % 4 * 512,
      Math.floor(o / 4) * 512,
      512,
      512,
      0,
      0,
      512,
      512
    );
    const a = o * 512 * 512 * 4;
    n.set(e.getImageData(0, 0, 512, 512).data, a);
    const c = new Fr(
      n.subarray(a, a + 512 * 512 * 4),
      512,
      512
    );
    c.colorSpace = we, r.push(c);
  }
  const s = new No(n, 512, 512, 16);
  for (const o of [...r, s])
    o.wrapS = o.wrapT = Bi, o.generateMipmaps = !0, o.minFilter = bn, o.magFilter = He, o.anisotropy = 4, o.needsUpdate = !0;
  return { tiles: s, maps: r };
}
function b0(i, t, e, n) {
  const r = f0.indexOf(t.region), s = (h, u) => sl(t, h, u), o = new qn(320, 320, 80, 80).rotateX(-Math.PI / 2);
  for (let h = 0; h < t.heights.length; h++)
    o.attributes.position.setY(h, t.heights[h]);
  o.computeVertexNormals();
  const a = new xe(
    o,
    new Oi({ color: 8685413 })
  );
  i.add(a);
  const c = new vu(), l = Promise.all(
    [
      "tiles.jpg",
      "sky.jpg",
      "plants.webp",
      "biome.webp",
      "stone.jpg",
      "strata.jpg",
      "masonry.jpg",
      ...Array.from({ length: 8 }, (h, u) => "canopy-" + u + ".webp")
    ].map(async (h) => {
      const u = new URL("land/" + h, import.meta.url).href;
      try {
        return await c.loadAsync(u);
      } catch {
        return c.loadAsync(u);
      }
    })
  ).then(([h, u, f, p, g, x, m, ...d]) => {
    const { tiles: S, maps: y } = E0(h.image);
    h.dispose();
    for (const I of [g, x, m])
      I.colorSpace = we, I.wrapS = I.wrapT = Bi, I.anisotropy = 4, y.push(I);
    for (const I of [f, p]) {
      const N = I.image, $ = document.createElement("canvas");
      $.width = N.width, $.height = N.height;
      const K = $.getContext("2d");
      K.drawImage(N, 0, 0);
      const V = K.getImageData(0, 0, N.width, N.height), pt = V.data;
      for (let q = 0; q < pt.length; q += 4) {
        const M = Math.min(pt[q], pt[q + 1], pt[q + 2]);
        if (M > 137 && !(I === p && q < N.width * N.height * 2)) {
          const _ = Math.max(0, (197 - M) / 60);
          pt[q + 3] *= _, pt[q] *= _, pt[q + 1] *= _, pt[q + 2] *= _;
        }
      }
      K.putImageData(V, 0, 0), I.image = $, I.needsUpdate = !0;
    }
    const v = new Uint8Array(321 * 321 * 4), A = document.createElement("canvas");
    A.width = A.height = 2048;
    const w = A.getContext("2d");
    w.fillStyle = "white", w.fillRect(0, 0, 2048, 2048), w.scale(6.4, 6.4), w.translate(160, 160);
    const R = new Hr(A);
    R.flipY = !1;
    const P = new Fr(v, 321, 321);
    P.needsUpdate = !0;
    const b = r === 4 ? [0.94, 0.83, 0.66] : r === 6 ? [0.81, 0.87, 0.94] : [0.76, 0.821, 0.846], E = new Uint8Array(321);
    for (let I = 0; I <= 320; I++) {
      let N = 0;
      for (let $ = -2; $ <= 2; $++)
        N += (3 - Math.abs($)) * (t.ground[Math.max(0, Math.min(320, I + $))].indexOf("w") - 272);
      E[I] = Math.max(0, Math.min(255, N * 255 / 576));
    }
    const D = new Fr(E, 1, 321, zr);
    D.minFilter = D.magFilter = He, D.needsUpdate = !0;
    const k = u0(t), Y = k(0), J = {
      climate: {
        value: new ae(
          Y.dry,
          Y.autumn,
          Y.crop,
          ["Ripe", "Stubble"].includes(Y.stage) ? 1 : 0
        )
      },
      shoreline: { value: D },
      tiles: { value: S },
      sky: { value: u },
      grid: { value: P },
      shade: { value: R },
      region: { value: r },
      mist: { value: b },
      haze: {
        value: r === 9 ? 194e-5 : r === 8 ? 52e-4 : r === 2 || r === 6 ? 31e-4 : 33e-4
      }
    };
    i.fog = new kr(new Xt(...b).convertSRGBToLinear(), 90, 725);
    const tt = new xe(
      new Yo(1220, 48, 32),
      new Ge({
        uniforms: J,
        depthWrite: !1,
        side: Ae,
        vertexShader: "varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}",
        fragmentShader: `${Qo}
 varying vec3 d;void main(){gl_FragColor=vec4(skyColor(normalize(d)),1.);}`
      })
    );
    tt.layers.enable(5), tt.frustumCulled = !1, tt.renderOrder = -5, i.add(tt), a.material.dispose(), a.material = new Ge({
      uniforms: J,
      side: Fe,
      vertexShader: "varying vec3 pos,N;void main(){pos=position;N=normal;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}",
      fragmentShader: y0
    });
    const Q = S0(t, r);
    i.add(new xe(Q, a.material)), a.userData.outskirts = Q;
    let st = _c(t.seed ?? t.title);
    const B = () => (st = Math.imul(st, 1664525) + 1013904223 >>> 0) / 4294967296;
    let ft = 321, _t = -1;
    for (const I of t.ground) {
      const N = I.indexOf("b");
      N !== -1 && (ft = Math.min(ft, N)), _t = Math.max(_t, I.lastIndexOf("b"));
    }
    const St = Array.from({ length: 9 }, () => []), Bt = [], qt = [], Kt = /* @__PURE__ */ new Map(), Wt = new me();
    function G(I, N, $, K, V, pt, q, M = 0, _ = 0, L = 0, W = 16777215, O = "box") {
      if (O === "rock") {
        const dt = Math.max(V, q) > 2.35;
        O = "rock" + Math.abs(Math.floor(N * 19 + K * 13)) % 4, dt && (I = 17, W = 12245474, M = 0.31 + 0.44 * Math.sin(K * 0.33) + M * 0.12, _ *= 0.47, L = L * 0.61 - 0.28);
      }
      const X = I + O;
      Kt.has(X) || Kt.set(X, { tile: I, shape: O, parts: [] }), Wt.position.set(N, $, K), Wt.rotation.set(_, M, L, "YXZ"), Wt.scale.set(V, pt, q), Wt.updateMatrix(), Kt.get(X).parts.push([Wt.matrix.clone(), new Xt(W)]);
    }
    function et(I, N, $, K) {
      w.save(), w.translate(I, N), w.rotate(-0.43), w.scale($ + K * 0.5, $);
      const V = w.createRadialGradient(0, 0, 0.1, 0, 0, 1);
      V.addColorStop(0, "rgba(0,0,0,.87)"), V.addColorStop(0.64, "rgba(0,0,0,.52)"), V.addColorStop(1, "rgba(0,0,0,0)"), w.fillStyle = V, w.fillRect(-1, -1, 2, 2), w.restore();
    }
    const yt = _c("forest:" + st);
    function wt(I, N, $, K, V) {
      const pt = x0(Rt, yt, I, $, V), M = (pt < 10 || pt === 13) && Math.abs(Math.sin(I * 9.67 + $ * 2.37) * 563.7) % 1 >= k(N).leaf, _ = M ? 8 : Math.floor(pt / 2), L = pt % 2;
      M && !d[8] && (d[8] = g0());
      const W = (Math.sin(I * 11.7 + $ * 13.9) * 19237.4 % 1 + 1) % 1, O = K * (0.89 + 0.21 * (W * 151 % 1)), X = 0.84 + 0.24 * (W * 89 % 1);
      if (St[_].push([I, N - 0.025, $, O, K, L, W, X]), Math.max(Math.abs(I), Math.abs($)) > 160) return;
      et(I, $, O * (M ? 0.08 : 0.23), K * (M ? 0.07 : 0.19));
      const dt = d[_].image, at = Math.floor((W + 0.3125) * 4 + 0.5) % 4;
      w.save(), w.translate(I, $), w.transform(0.356, 0.934, -0.904, 0.344, 0, 0), w.globalAlpha = 0.91, w.drawImage(
        dt,
        at * dt.width / 4,
        L * dt.height / 2,
        dt.width / 4,
        dt.height / 2,
        -O / 2,
        -K,
        O,
        K
      ), w.restore();
    }
    const Rt = t.forestStyle;
    v0(
      t,
      yt,
      r,
      (I, N, $, K) => wt(I, s(I, N), N, $, K)
    );
    function Ot(I, N, $, K) {
      const V = s(I, N), pt = k(V);
      $ *= K === 1 ? pt.crop : K === 2 ? pt.reeds : K === 3 ? 0.2 + 0.8 * pt.leaf : K === 7 || K === 0 ? pt.grass : 1, (K >= 4 ? qt : Bt).push([
        I,
        V,
        N,
        $ * (K === 7 ? 2.76 + B() : 1.1 + B() * 0.94),
        $,
        K % 4,
        B() - 0.5,
        K === 7 ? 0.86 + B() * 0.32 : 0.72 + B() * 0.41
      ]);
    }
    function Qt(I, N, $) {
      al(G, I, N, $), et(I, $, 4.6, 2);
    }
    const C = new Uint8Array(321 * 321);
    for (const I of t.urban?.structures || []) {
      if (I.kind !== "townhouse") continue;
      const N = 160 + Math.round(I.x), $ = 160 + Math.round(I.z);
      for (let K = $ - 3; K <= $ + 3; K++) for (let V = N - 3; V <= N + 3; V++) {
        const pt = (N - V) ** 2 + ($ - K) ** 2;
        pt <= 11 && (C[K * 321 + V] = Math.max(C[K * 321 + V], pt <= 5 ? 2 : 1));
      }
    }
    for (let I = 0; I < 321; I++)
      for (let N = 0; N < 321; N++) {
        const $ = t.ground[I][N], K = C[I * 321 + N], V = K && ($ === "g" || $ === "q") ? K === 2 ? "u" : "d" : $, pt = (I * 321 + N) * 4;
        v[pt] = t.urban && V === "b" ? vc.w : vc[V], v[pt + 1] = t.urban && V === "b" ? 1 : M0[V] ?? 0;
        const q = N - 160, M = I - 160, _ = s(q, M), L = B();
        (V === "f" || V === "o") && B() < 0.14 && Ot(q, M, 0.55 + B() * 1.23, 3), r === 2 && V === "l" && L > 0.974 && wt(
          q,
          _,
          M,
          6 + B() * 10,
          di(yt, q, M, "alpine")
        );
        const W = Math.sin(q * 0.31 + Math.sin(M * 0.13) * 2) + Math.cos(M * 0.42 + q * 0.16);
        if (V === "g" || V === "o" || V === "y") {
          if (L < 0.94 + W * 0.39)
            for (let O = 0; O < 3; O++)
              Ot(
                q + B() - 0.5,
                M + B() - 0.5,
                (0.18 + B() * 0.4) * (1 + W * 0.21),
                B() < 0.017 ? 0 : 7
              );
          L < 0.012 && W > 0.6 && Ot(q, M, 0.67 + B() * 0.73, 3);
        }
        if (V === "p" && L < 0.035 && W > 0.35 && (r !== 3 || q < 118) && (Ot(q + B(), M + B(), 0.38 + B() * 0.61, 6), et(q + 0.34, M, 0.57, 0.65)), r === 4 && V === "p" && W > 1.1 && L < 0.21 && Math.cos(q * 0.084) + Math.sin(M * 0.1 + q * 0.017) > 1.43) {
          const O = 0.21 + 1.66 * Math.pow(B(), 2);
          G(
            15,
            q,
            _ - 0.16,
            M,
            O * 1.45,
            O * 0.74,
            O * 1.2,
            L * 45,
            0.14,
            0.1,
            16770765,
            "rock"
          ), et(q + O, M, O * 1.4, O);
        }
        if (r === 3 && q > 115 && q < 151 && W > 1.3 && L < 0.12) {
          const O = (0.32 + B() * 1.34) * (W - 0.82);
          G(
            7,
            q,
            _ - 0.12,
            M,
            O * 1.3,
            O * 0.82,
            O,
            L * 43,
            0.18,
            B(),
            9602937,
            "rock"
          ), et(q, M, O * 1.4, O);
        }
        if ((V === "g" || V === "o") && (r === 1 || r === 5) && L < 0.42 && [-2, 2].some((O) => "wav".includes(t.ground[I + O]?.[N])) && Ot(q + B(), M, 0.42 + B() * 0.94, 2), V === "n" && W > 0.8 && L < 0.011 && ![-3, 3].some(
          (O) => t.ground[I + O]?.[N] === "i" || t.ground[I]?.[N + O] === "i"
        ) && wt(
          q,
          _,
          M,
          5 + B() * 8.3,
          di(yt, q, M, "winter")
        ), V === "r" && L < 0.018 && r === 2 && wt(q, _, M, 5 + B() * 8, 11), V === "q")
          for (let O = 0; O < 4; O++)
            Ot(q + B() - 0.5, M + B() - 0.5, 1.15 + B() * 0.55, 7);
        if (V === "c")
          for (let O = 0; O < 2; O++)
            Ot(q + B() * 0.56, M + B() - 0.5, 0.74 + B() * 0.44, 1);
        if ((V === "a" || V === "e") && (V === "e" || L < 0.15) && Ot(q, M, 0.7 + B() * 1.32, 2), V === "v" && L < 0.14) {
          const O = 0.1 + 0.32 * Math.abs(Math.sin(M * 1.76 + q * 3.1));
          G(
            7,
            q,
            _ - 0.02,
            M,
            O * 1.54,
            O * 0.58,
            O,
            L * 26,
            0.18,
            0.26,
            11446166,
            "rock"
          ), et(q, M, O * 1.4, O);
        }
        if (V === "y") {
          if (L < 0.062) {
            const O = 1.2 + B() * 1.7, X = B() * 6.28;
            G(
              14,
              q,
              _ + 0.25,
              M,
              0.28,
              O,
              0.28,
              X,
              1.53,
              0,
              16764566,
              "log"
            ), G(
              14,
              q + 0.16,
              _ + 0.28,
              M,
              0.07,
              0.45,
              0.07,
              X + 0.6,
              0.82,
              0,
              13287590,
              "log"
            ), et(q, M, 0.69, O);
          }
          B() < 0.061 && Ot(q + B(), M + B(), 0.61 + B(), 3), B() < 0.015 && wt(q, _, M, 6 + B() * 6, 10);
        }
        if (V === "l" && L < 0.024 || V === "r" && L < 0.22 || V === "j" && L < 0.31 || "pgmn".includes(V) && L < 26e-4) {
          const O = (V === "l" ? 4.4 : V === "r" ? 1.1 : V === "j" ? 0.61 : 0.32) * (0.25 + B());
          G(
            7,
            q,
            _,
            M,
            O * (0.76 + B()),
            O * (V === "l" ? 0.42 + B() * 1.67 : 0.34 + B()),
            O,
            B() * 6,
            0.41 * B(),
            B() * 0.32,
            V === "p" ? 16574142 : 14277346,
            "rock"
          ), et(q + 0.18 * O, M, O * 1.42, O * 0.64);
        }
        if (V === "x") {
          if (G(14, q, _ + 2.99, M - 0.726, 1.01, 0.1, 0.082), N % 4 === 0 && G(
            14,
            q,
            _ + 2.18,
            M - 0.71,
            0.14,
            0.64,
            0.06,
            0,
            0,
            0,
            2168848
          ), G(16, q, _ + 1.6, M, 1.01, 3.5, 1.4, 0, 0, 0, 14144974), G(18, q, _ + 0.26, M, 1.01, 0.92, 1.72), G(16, q, _ + 3.26, M, 1.01, 0.21, 1.61), N % 12 === 0) {
            G(16, q, _ + 2.17, M, 3.21, 5.35, 3.2), G(18, q, _ + 4.74, M, 3.54, 0.34, 3.54);
            for (const O of [-1, 0, 1])
              G(16, q + O * 1.31, _ + 5.23, M - 1.42, 0.65, 0.82, 0.62);
            G(14, q, _ + 3.22, M - 1.63, 0.19, 0.95, 0.1, 0, 0, 0, 1382421);
            for (const O of [-1, 1]) {
              G(16, q + O * 1.52, _ + 2.04, M - 0.12, 0.49, 5.2, 3.71);
              for (const X of [-1, 0, 1])
                G(
                  16,
                  q + O * 1.46,
                  _ + 5.23,
                  M + X * 1.24,
                  0.62,
                  0.87,
                  0.61
                );
              for (const X of [-1, 1])
                G(
                  18,
                  q + O * 1.72,
                  _ + 4.32,
                  M + X * 1.1,
                  0.45,
                  0.58,
                  0.38
                );
            }
            if (G(18, q, _ + 0.34, M, 3.93, 1.12, 4.02), G(18, q, _ + 4.68, M, 4, 0.34, 4.06), N % 24 === 0) {
              for (const O of [-1, 1])
                for (const X of [-1, 1])
                  G(
                    14,
                    q + O * 1.41,
                    _ + 5.88,
                    M + X * 1.39,
                    0.19,
                    1.95,
                    0.19
                  );
              G(14, q, _ + 6.65, M, 3.8, 0.22, 3.82), G(
                13,
                q,
                _ + 7.82,
                M,
                3.27,
                2.38,
                3.27,
                Math.PI * 0.25,
                0,
                0,
                12502478,
                "cap"
              ), G(14, q, _ + 9.04, M, 0.18, 0.65, 0.18);
            }
            et(q + 1, M - 0.5, 2.5, 2);
          }
          N % 2 && (G(16, q, _ + 3.74, M, 0.95, 0.9, 1.43), G(18, q, _ + 4.18, M, 1.06, 0.14, 1.57)), N % 6 === 0 && G(18, q, _ + 1.23, M - 0.84, 0.72, 3.08, 0.66), G(18, q, _ + 3.23, M - 0.77, 1.01, 0.22, 0.25), et(q + 0.4, M - 0.2, 1, 1);
        }
        if (V === "s" || V === "k") {
          for (let O = -1; O <= 1; O += 2)
            G(
              14,
              q + O * 0.23,
              _ + 0.77,
              M,
              0.105,
              1.3,
              0.105,
              0,
              0.54,
              O * 0.22,
              12625026,
              "log"
            );
          V === "k" && (G(14, q, _ + 1, M, 1.04, 0.4, 0.35), G(14, q, _ + 0.51, M, 1.04, 0.33, 0.32), G(
            14,
            q,
            _ + 1.3,
            M,
            0.14,
            0.81,
            0.14,
            0,
            0.24,
            0.09,
            13877645,
            "log"
          )), et(q + 0.44, M, 0.38, 1.65);
        }
        if (V === "s" && N % 3 === 0 && G(14, q, _ + 0.71, M - 0.41, 2.95, 0.14, 0.12), V === "t" && t.ground[I + 1]?.[N] !== "t" && (G(14, q, _ + 0.18, M, 1.04, 0.23, 0.26), G(14, q, _ + 0.45, M, 1.03, 0.22, 0.21), N % 2 === 0 && G(14, q, _ + 0.33, M - 0.24, 0.16, 0.9, 0.16), et(q, M, 1, 1)), !t.urban && V === "h" && t.ground[I - 1]?.[N] !== "h" && t.ground[I][N - 1] !== "h" && Qt(q + 4, s(q + 4, M + 4), M + 4), !t.urban && V === "b" && (N === ft || N === _t) && t.ground[I - 1]?.[N] !== "b") {
          let O = 0;
          for (; t.ground[I + O]?.[N] === "b"; ) O++;
          const X = M + O * 0.5 - 0.5;
          G(14, q, _ + 0.94, X, 0.24, 0.21, O + 0.35), G(14, q, _ + 0.32, X, 0.16, 0.15, O + 0.35);
          for (let dt = 0; dt < O; dt += 2)
            G(14, q, _ + 0.46, M + dt, 0.23, 1.43, 0.23), et(q + 0.25, M + dt, 0.3, 1.3);
        }
        if (!t.urban && V === "b" && t.ground[I][N - 1] !== "b") {
          let O = 0;
          for (; t.ground[I][N + O] === "b"; ) O++;
          for (let X = 0; X < O; X += 4) {
            const dt = Math.min(O - X, 4), at = q + X + (dt - 1) / 2;
            for (let Et = -1; Et <= 1; Et++)
              G(
                14,
                at,
                s(at, M) + 0.046,
                M + Et / 3,
                dt - 0.012,
                0.135,
                0.322,
                0,
                0,
                0,
                (I + Et) % 3 === 0 ? 15324865 : 16777215
              );
          }
        }
      }
    for (const I of t.urban?.structures || []) {
      if (!I.outline) continue;
      const N = new Xc(I.outline.map(([M, _]) => new ht(M, -_))), $ = s(I.x, I.z), K = Math.min($, ...I.outline.map(([M, _]) => s(M, _))) - 0.5, V = Math.max($ + Math.min(4, I.length * 0.13), ...I.outline.map(([M, _]) => s(M, _) + 0.5)) - K, pt = new Xo(N, { depth: V, bevelEnabled: !1 }).rotateX(-Math.PI / 2), q = new xe(pt, new Oi({ color: 12758154 }));
      q.position.y = K, q.castShadow = q.receiveShadow = !0, i.add(q);
    }
    Ug(i, t.urban, s, J), m0(t, G, s, et);
    const rt = Q.attributes.position;
    for (let I = 320; I < rt.count; I++) {
      const N = rt.getX(I), $ = rt.getZ(I), K = rt.getY(I);
      r === 6 && B() < 0.27 && K < 32 && wt(
        N,
        K - 1.6,
        $,
        7 + B() * 11,
        di(yt, N, $, "winter")
      ), !([4, 6, 9].includes(r) || r === 3 && N > 88 || r === 2 && K > 65) && B() < 0.21 + 0.15 * Math.sin(N * 0.062 + $ * 0.043) && wt(
        N,
        K - 1.4,
        $,
        6 + B() * 10,
        di(
          yt,
          N,
          $,
          r === 2 ? "alpine" : r === 3 ? "dry" : "dense"
        )
      );
    }
    for (const { tile: I, shape: N, parts: $ } of Kt.values()) {
      const K = N === "cap" ? new Ho(1, 1, 4) : N === "box" ? new Ei() : N === "log" ? new Vr(0.56, 1, 2, 7) : new qo(1, 2);
      if (N.startsWith("rock")) {
        const _ = K.attributes.position;
        for (let L = 0; L < _.count; L++) {
          const W = _.getX(L), O = _.getY(L), X = _.getZ(L), dt = Number(N.at(-1)), at = dt % 2 ? 0.86 : 0.72, Tt = 1 + (0.128 * Math.sin(8 * O + dt) + 0.12 * Math.cos(7 * W + 7 * X + dt) + 0.061 * Math.cos(12 * X + dt)), ot = (vt) => Math.sign(vt) * Math.pow(Math.abs(vt), at);
          _.setXYZ(
            L,
            ot(W) * Tt + O * 0.15,
            Math.min(0.84 + 0.06 * dt, ot(O) * Tt) + W * 0.26 + X * 0.13,
            ot(X) * Tt - O * 0.08
          );
        }
        K.computeVertexNormals();
      }
      const V = new zc(
        K,
        new Oi({
          map: y[I],
          emissive: I === 14 ? 1117705 : 723982
        }),
        $.length
      ), pt = N.startsWith("rock");
      (pt || I === 16 || I === 18) && (V.material.customProgramCacheKey = () => pt ? "bedrock" : "stonework", V.material.onBeforeCompile = (_) => {
        _.vertexShader = `varying vec3 wp;
` + _.vertexShader.replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
wp=(instanceMatrix*vec4(position,1.)).xyz;`
        ), _.fragmentShader = `varying vec3 wp;
` + _.fragmentShader.replace(
          "#include <map_fragment>",
          `
            vec3 weights=abs(normalize(cross(dFdx(wp),dFdy(wp))));
            weights=pow(weights,vec3(5.));weights/=max(.001,dot(weights,vec3(1.)));
            vec3 u=wp/${pt ? "6.8" : "3.1"};
            ${pt ? "u.y+=.32*u.z-.16*u.x+.052*sin(wp.z*.83)+.013*sin(wp.x*3.1);" : ""}
            diffuseColor.rgb*=texture2D(map,u.zy).rgb*weights.x+texture2D(map,u.xz).rgb*weights.y+texture2D(map,u.xy).rgb*weights.z;
            ${pt ? "float bed=sin(wp.y*9.+wp.x*.81+wp.z*.43);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.32,.54,.14))),.54)*(1.46+.14*bed);" : ""}
          `
        );
      });
      const q = V.material.onBeforeCompile.bind(V.material), M = V.material.customProgramCacheKey();
      V.material.customProgramCacheKey = () => M + "-shade", V.material.onBeforeCompile = (_, L) => {
        q(_, L), _.uniforms.depth = J.depth, _.uniforms.sunSpace = J.sunSpace, _.vertexShader = `varying vec3 shadowWorld;
` + _.vertexShader.replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
shadowWorld=(instanceMatrix*vec4(position,1.)).xyz;`
        ), _.fragmentShader = $o + `
varying vec3 shadowWorld;
` + _.fragmentShader.replace(
          "#include <opaque_fragment>",
          `
          if(cameraPosition.y<0.&&shadowWorld.y<.03)discard;
          float shade=occlusion(shadowWorld);
          outgoingLight*=mix(vec3(.53,.61,.73),vec3(1.12,1.08,1.03),shade);
          #include <opaque_fragment>
        `
        );
      }, $.forEach(([_, L], W) => {
        V.setMatrixAt(W, _), V.setColorAt(W, L);
      }), pt && (V.userData.groundRock = !0), V.layers.enable(4), V.layers.enable(5), i.add(V);
    }
    Ps(i, qt, p, J, !1, !1, -2);
    const nt = n.getContext().getContextAttributes()?.antialias;
    St.forEach(
      (I, N) => Ps(i, I, d[N], J, !0, nt, N)
    ), Ps(i, Bt, f, J, !1), i.userData.reflect = Pg(i, n, r, J), e();
  });
  return { field: a, ready: l };
}
const T0 = {
  site: "Site",
  proxy: "Approximate",
  comparison: "Modern only",
  outside: "Outside view",
  review: "Check failed",
  unplaced: "Unplaced"
}, xc = {
  forest: "#69d68e",
  farmland: "#ffd278",
  river: "#63d3ff",
  road: "#eef0ca",
  building: "#ff9175"
};
function Ar(i, t) {
  const e = document.createElement("a");
  return e.textContent = i, e.href = t, e.target = "_blank", e.rel = "noopener", e;
}
function R0(i, t, e, n, r) {
  if (!e || e.version !== n.version) return;
  const s = document.createElement("canvas"), o = s.width = s.height = 2048, a = s.getContext("2d"), c = new Hr(s), l = t.material.uniforms;
  l.historyMap.value = c, l.showHistory.value = !0;
  const h = i.querySelector("#history"), u = h.querySelectorAll("input"), [f, p, g] = u, x = { site: f, proxy: p, comparison: g };
  h.hidden = !1;
  for (const [S, y] of Object.entries(x))
    y.parentElement.hidden = !e.items.some((v) => v.status === S), y.onchange = d;
  e.items.some((S) => ["site", "proxy"].includes(S.status)) || (h.querySelector("p").textContent = "No historical position confirmed in this window.");
  const m = h.querySelector("ol");
  for (const S of e.items) {
    const y = document.createElement("li"), v = document.createElement("b");
    v.textContent = S.label, v.style.color = xc[S.type];
    const A = document.createElement("div");
    if (A.textContent = S.note, y.append(
      v,
      " · " + T0[S.status],
      A,
      Ar("Source", S.source)
    ), S.additionalSource && y.append(" · ", Ar("Additional source", S.additionalSource)), S.checkSource && y.append(
      " · ",
      Ar("Reference offset " + S.offsetM + " m", S.checkSource)
    ), S.ways)
      for (const w of S.ways) {
        const R = e.reference.ways[w];
        y.append(
          " · ",
          Ar(
            "w" + w,
            "https://www.openstreetmap.org/way/" + w + "/history/" + R
          )
        );
      }
    m.append(y);
  }
  h.querySelector("summary").textContent = "Evidence · " + e.items.length + " findings", e.items.some((S) => S.status === "site" || S.status === "proxy") || (h.querySelector("details").open = !0);
  function d() {
    a.clearRect(0, 0, o, o), a.save(), a.translate(o / 2, o / 2), a.scale(o / n.widthM, o / n.widthM), a.lineJoin = "round", a.lineCap = "round";
    for (const S of ["area", "line", "link", "point"])
      e.items.forEach((y, v) => {
        if (!y.paths || S !== y.shape || !x[y.status]?.checked)
          return;
        a.save();
        const A = xc[y.type], w = y.status === "comparison";
        for (const R of y.paths) {
          if (a.beginPath(), S === "point") {
            const [[P, b]] = R;
            a.arc(P, b, 22, 0, Math.PI * 2), a.fillStyle = "#132527", a.fill(), a.strokeStyle = A, a.lineWidth = 4, a.setLineDash(
              w ? [6, 6] : y.status === "proxy" ? [16, 8] : []
            ), a.stroke(), a.fillStyle = A, a.font = "bold 29px sans-serif", a.textAlign = "center", a.textBaseline = "middle", a.fillText(String(v + 1), P, b + 1);
            continue;
          }
          R.forEach(
            ([P, b], E) => E ? a.lineTo(P, b) : a.moveTo(P, b)
          ), S === "area" && (a.fillStyle = A + "74", a.fill()), a.setLineDash(w ? [3, 13] : [22, 12]), a.strokeStyle = "#102527", a.lineWidth = w ? 10 : 14, a.stroke(), a.strokeStyle = A, a.lineWidth = w ? 5 : 8, a.stroke();
        }
        a.restore();
      });
    a.restore(), c.needsUpdate = !0, r();
  }
  d();
}
function C0(i, t, e = {}) {
  const n = new hg({
    canvas: i,
    antialias: !0,
    alpha: !1
  });
  n.setSize(e.width ?? 1120, e.height ?? 1120, !1);
  const r = new Rh(), s = new Ne(
    43,
    (e.width ?? 1120) / (e.height ?? 1120),
    0.15,
    1500
  );
  r.background = new Xt("#acc3c5"), r.fog = new kr("#acc3c5", 490, 730);
  const o = new Ba(16772046, 2.13);
  o.position.set(-84, 93, 32), r.add(o, new xu(13163765, 11835773, 1.62));
  const a = new Ba(12967679, 0.74);
  a.position.set(1, 0.54, -1), r.add(a);
  const c = new _g(s, i);
  c.maxPolarAngle = e.landOnly ? 1.56 : 1.44, c.minDistance = 4, c.maxDistance = 620, c.zoomToCursor = !0;
  const l = () => {
    r.userData.reflect?.(s), n.render(r, s);
  }, h = e.relief ? mg(r, t) : b0(r, t, l, n), { field: u, ready: f } = h, p = ug(u.geometry), g = fg(s, c, p), x = f.then(() => {
    u.userData.outskirts && p.add(u.userData.outskirts);
    for (const d of r.children)
      d.userData.groundRock && p.addRocks(d);
    g(), l();
  }), m = (d) => pg(i, s, c, d);
  return e.landOnly && c.addEventListener("change", l), {
    ...h,
    scene: r,
    field: u,
    ready: x,
    camera: s,
    controls: c,
    draw: l,
    renderer: n,
    bindKeys: m
  };
}
export {
  C0 as createLandscape,
  wo as defaults,
  R0 as historyLayer,
  w0 as inspectElevation,
  A0 as species
};
