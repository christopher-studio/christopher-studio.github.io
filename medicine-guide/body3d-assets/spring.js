/* ============================================================
   Layer Library / motion / spring.js
   ばね・慣性・イージングの基礎部品。
   CSS キーフレームの寄せ集めではなく、rAF ループの中で毎フレーム
   積分して値を出すための物理プリミティブ集。

   読み込み: script タグで読み込んだあと window.LayerSpring として使う
   検証済みの所在: 『太古決戦 アンキィ覚醒』作り直し (2026-12-24)
   ============================================================ */
(function (global) {
  'use strict';

  /* 質点ばね。半陰的オイラー積分＋サブステップで大きな dt でも暴れない。
     stiffness/damping/mass を持ち、target へ追従する。速度が連続するので
     「フォロースルー」「行き過ぎて戻る」といった生きた動きが自然に出る。 */
  class Spring {
    constructor(value, opts) {
      opts = opts || {};
      this.x = value || 0;
      this.v = 0;
      this.target = this.x;
      this.k = opts.stiffness != null ? opts.stiffness : 90;
      this.c = opts.damping != null ? opts.damping : 14;
      this.m = opts.mass != null ? opts.mass : 1;
    }
    set(target) { this.target = target; }
    kick(v) { this.v += v; }
    jump(value) { this.x = value; this.v = 0; this.target = value; }
    update(dt) {
      dt = Math.min(dt, 1 / 20);
      const steps = Math.max(1, Math.ceil(dt / 0.004));
      const h = dt / steps;
      for (let i = 0; i < steps; i++) {
        const f = -this.k * (this.x - this.target) - this.c * this.v;
        this.v += (f / this.m) * h;
        this.x += this.v * h;
      }
      return this.x;
    }
    get settled() {
      return Math.abs(this.x - this.target) < 0.0015 && Math.abs(this.v) < 0.0015;
    }
  }

  /* フレームレート非依存の指数平滑（lambda が大きいほど速く追従）。 */
  function damp(current, target, lambda, dt) {
    return current + (target - current) * (1 - Math.exp(-lambda * dt));
  }

  /* 滑らかな「さまよい」: 無理数比のサイン合成で、ループ感のない
     ゆっくりしたランダム風ドリフトを作る。振幅 1 に正規化済み。 */
  class Wander {
    constructor(seed) {
      this.p1 = (seed || 0) * 1.7 + 0.3;
      this.p2 = (seed || 0) * 2.9 + 1.9;
      this.p3 = (seed || 0) * 4.3 + 4.1;
    }
    value(t) {
      return (
        Math.sin(t * 0.43 + this.p1) * 0.52 +
        Math.sin(t * 0.71 + this.p2) * 0.31 +
        Math.sin(t * 1.13 + this.p3) * 0.17
      );
    }
  }

  const Ease = {
    linear: k => k,
    outCubic: k => 1 - Math.pow(1 - k, 3),
    outQuart: k => 1 - Math.pow(1 - k, 4),
    outQuint: k => 1 - Math.pow(1 - k, 5),
    inOutCubic: k => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2),
    outBack: (k, s) => { s = s == null ? 1.4 : s; const u = k - 1; return 1 + (s + 1) * u * u * u + s * u * u; },
    outElastic: (k, amp, per) => {
      amp = amp == null ? 1 : amp; per = per == null ? 0.42 : per;
      if (k === 0 || k === 1) return k;
      const s = per / (2 * Math.PI) * Math.asin(1 / amp);
      return amp * Math.pow(2, -10 * k) * Math.sin((k - s) * (2 * Math.PI) / per) + 1;
    },
  };

  global.LayerSpring = { Spring, damp, Wander, Ease };
})(window);
