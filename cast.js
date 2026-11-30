/* cast.js — Half-Circle Cast Timing Dial (Hold to Sweep, Release to Cast) */

const CAST_BANDS = [
  { id: "green",  label: "PERFECT!", biteWaitMult: 0.45, valueMult: 1.25, color: "#52b788" },
  { id: "yellow", label: "Crisp",    biteWaitMult: 0.75, valueMult: 1.08, color: "#f6bd60" },
  { id: "orange", label: "Wobbly",   biteWaitMult: 1.05, valueMult: 0.96, color: "#f4a261" },
  { id: "red",    label: "Sloppy",   biteWaitMult: 1.35, valueMult: 0.82, color: "#e56b6f" }
];

class CastDial {
  constructor(canvas, onCastRelease) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.onCastRelease = onCastRelease;

    this.isCharging = false;
    this.sweepPhase = 0; // 0..1 along the half-circle arc
    this.sweepDir = 1;
    this.lastResult = null;
    this.lastResultTime = 0;
    this._dirty = true;
    this._hadResult = false;
  }

  markDirty() {
    this._dirty = true;
  }

getGreenHalfWidthDeg() {
    const pole = typeof getEquippedPole === "function" ? getEquippedPole() : null;
    if (pole && typeof pole.greenWidth === "number") {
      return Math.max(8, Math.min(28, pole.greenWidth * 90));
    }
    return 14;
  }

  getSweepSpeed() {
    const pole = typeof getEquippedPole === "function" ? getEquippedPole() : null;
    if (pole && typeof pole.sweepSpeed === "number") {
      return pole.sweepSpeed;
    }
    return 0.85;
  }
  startCharge() {
    if (this.isCharging) return;
    this.isCharging = true;
    this.sweepPhase = 0;
    this.sweepDir = 1;
    this._dirty = true;
  }

  releaseCharge() {
    if (!this.isCharging) return null;
    this.isCharging = false;
    const band = this.evaluateCurrentBand();
    const quality = this.getCurrentQuality();
    this.lastResult = band;
    this.lastQuality = quality;
    this.lastResultTime = performance.now();
    this._dirty = true;
    if (typeof this.onCastRelease === "function") {
      this.onCastRelease(band, quality);
    }
    return band;
  }

  /** 0..1 — how close the needle is to dead-center. Drives cast distance. */
  getCurrentQuality() {
    const dist = Math.abs(this.sweepPhase - 0.5);
    return Math.max(0, Math.min(1, 1 - dist / 0.5));
  }

  cancelCharge() {
    this.isCharging = false;
    this._dirty = true;
  }

  /**
   * Maps sweepPhase (0..1 left-to-right across top semicircle) to angle/band.
   * Green sliver sits dead-center (phase ~ 0.50), yellow flanks it, orange & red sit on outer edges.
   */
  evaluateCurrentBand() {
    const distFromCenter = Math.abs(this.sweepPhase - 0.5); // 0.0 at center, 0.5 at edges
    const greenHalfSpan = (this.getGreenHalfWidthDeg() / 180) * 0.5;
    const yellowHalfSpan = Math.min(0.32, greenHalfSpan + 0.11);
    const orangeHalfSpan = Math.min(0.43, yellowHalfSpan + 0.10);

    if (distFromCenter <= greenHalfSpan) return CAST_BANDS[0];  // green = fastest cast/bite
    if (distFromCenter <= yellowHalfSpan) return CAST_BANDS[1]; // yellow
    if (distFromCenter <= orangeHalfSpan) return CAST_BANDS[2]; // orange
    return CAST_BANDS[3];                                       // red = sloppy
  }

  update(dtSec, nowMs) {
    if (this.isCharging) {
      const speed = this.getSweepSpeed();
      this.sweepPhase += this.sweepDir * speed * dtSec;
      if (this.sweepPhase >= 1) {
        this.sweepPhase = 1;
        this.sweepDir = -1;
      } else if (this.sweepPhase <= 0) {
        this.sweepPhase = 0;
        this.sweepDir = 1;
      }
    }

    const showResult = Boolean(this.lastResult && nowMs - this.lastResultTime < 900);
    if (this.isCharging || showResult || this._hadResult || this._dirty) {
      this._hadResult = showResult;
      this._dirty = false;
      this.draw(nowMs);
    }
  }

  draw(nowMs) {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    ctx.clearRect(0, 0, w, h);

    const cx = w * 0.5;
    const cy = h - 10;
    const radius = Math.min(cx - 14, cy - 12);
    const lineW = 14;

    const greenHalf = (this.getGreenHalfWidthDeg() / 180) * Math.PI;
    const yellowHalf = Math.min(Math.PI * 0.34, greenHalf + 0.34);
    const orangeHalf = Math.min(Math.PI * 0.45, yellowHalf + 0.30);
    const midAngle = -Math.PI * 0.5; // straight up (12 o'clock on top half-circle)

    const drawArcSegment = (startAng, endAng, color) => {
      ctx.beginPath();
      ctx.arc(cx, cy, radius, startAng, endAng);
      ctx.strokeStyle = color;
      ctx.lineWidth = lineW;
      ctx.lineCap = "butt";
      ctx.stroke();
    };

    // Base red arc from PI to 2*PI (top semicircle)
    drawArcSegment(Math.PI, Math.PI * 2, CAST_BANDS[3].color);
    // Orange bands
    drawArcSegment(midAngle - orangeHalf, midAngle + orangeHalf, CAST_BANDS[2].color);
    // Yellow bands
    drawArcSegment(midAngle - yellowHalf, midAngle + yellowHalf, CAST_BANDS[1].color);
    // Green sliver at top center
    drawArcSegment(midAngle - greenHalf, midAngle + greenHalf, CAST_BANDS[0].color);

    // Needle angle: phase 0 -> PI (left), phase 0.5 -> -PI/2 (top), phase 1 -> 0/2*PI (right)
    const needleAngle = Math.PI + this.sweepPhase * Math.PI;
    const nx = cx + Math.cos(needleAngle) * (radius + 6);
    const ny = cy + Math.sin(needleAngle) * (radius + 6);

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(nx, ny);
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.6;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, Math.PI * 2);
    ctx.fillStyle = "#f2f7fb";
    ctx.fill();

    // Brief callout on release
    if (this.lastResult && nowMs - this.lastResultTime < 900) {
      ctx.font = "700 12px sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = this.lastResult.color;
      ctx.fillText(this.lastResult.label, cx, 15);
    }
  }
}