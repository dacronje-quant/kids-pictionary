/* The drawing board.
   Two canvases: the visible page, and `base`, the page as of the last finished stroke.
   Each stroke tracks the rectangle it touched, so undo and pen-up only ever copy
   that rectangle instead of reading back the whole tablet screen. */
(function () {
  const PALETTE = [
    { name: 'Red',        hex: '#F43F4E' },
    { name: 'Orange',     hex: '#FB7A26' },
    { name: 'Yellow',     hex: '#FFD21F' },
    { name: 'Light green', hex: '#8ED63A' },
    { name: 'Green',      hex: '#14A86B' },
    { name: 'Light blue', hex: '#45C1F7' },
    { name: 'Blue',       hex: '#3566E8' },
    { name: 'Purple',     hex: '#8B55E8' },
    { name: 'Pink',       hex: '#FF6DB4' },
    { name: 'Brown',      hex: '#8B5A2B' },
    { name: 'Black',      hex: '#1E2433' },
    { name: 'White',      hex: '#FFFFFF' }
  ];
  const BRUSH_SIZES = { small: 7, medium: 15, jumbo: 30 };
  const PEN_MEMORY_MS = 1200;

  const newLayer = (w, h) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  };
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

  class DrawingCanvas {
    constructor(canvas, onStateChange, onFillRipple) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d', { alpha: false });
      this.onStateChange = onStateChange || (() => {});
      this.onFillRipple = onFillRipple || (() => {});
      this.tool = 'brush'; // brush | rainbow | glow | fill | eraser
      this.color = '#1E2433';
      this.brushSizeKey = 'medium';
      this.penOnly = false;
      this.cssWidth = 0;
      this.cssHeight = 0;
      this.dpr = 1;
      this.drawing = false;
      this.pointerId = null;
      this.lastPenAt = -Infinity;
      this.hue = 0;
      this.undoStack = [];
      this.redoStack = [];
      this.maxUndo = 40;
      this.historyBudget = 64 * 1024 * 1024;
      this.bindEvents();
      this.newPage();
    }

    static get PALETTE() { return PALETTE; }
    static get BRUSH_SIZES() { return BRUSH_SIZES; }

    bindEvents() {
      const c = this.canvas;
      c.addEventListener('pointerdown', (ev) => this.onPointerDown(ev));
      window.addEventListener('pointermove', (ev) => this.onPointerMove(ev));
      window.addEventListener('pointerup', (ev) => this.onPointerUp(ev));
      window.addEventListener('pointercancel', (ev) => this.onPointerCancel(ev));
      c.addEventListener('contextmenu', (ev) => ev.preventDefault());
      c.addEventListener('touchstart', (ev) => ev.preventDefault(), { passive: false });
      const refit = () => this.fit();
      if (window.ResizeObserver) new ResizeObserver(refit).observe(c.parentElement);
      window.addEventListener('resize', refit);
    }

    get isEmpty() { return !this.undoStack.length && !this.redoStack.length && !this.drawing; }

    /* A drawing keeps its own page size. If the window changes shape, the page is
       scaled to fit, so nothing is stretched, blurred or lost, and undo still works. */
    fit() {
      const stage = this.canvas.parentElement;
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      if (w < 20 || h < 20) return;
      if (this.isEmpty && (w !== this.cssWidth || h !== this.cssHeight)) this.newPage();
      if (!this.cssWidth) return;
      const scale = Math.min(w / this.cssWidth, h / this.cssHeight);
      const dw = this.cssWidth * scale;
      const dh = this.cssHeight * scale;
      Object.assign(this.canvas.style, {
        width: dw + 'px', height: dh + 'px', left: (w - dw) / 2 + 'px', top: (h - dh) / 2 + 'px'
      });
    }

    newPage() {
      this.drawing = false;
      this.pointerId = null;
      this.undoStack = [];
      this.redoStack = [];
      const stage = this.canvas.parentElement;
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      if (w >= 20 && h >= 20) {
        this.dpr = Math.min(window.devicePixelRatio || 1, 2);
        this.cssWidth = w;
        this.cssHeight = h;
        const pw = Math.round(w * this.dpr);
        const ph = Math.round(h * this.dpr);
        if (this.canvas.width !== pw || this.canvas.height !== ph || !this.base) {
          this.canvas.width = pw;
          this.canvas.height = ph;
          this.base = newLayer(pw, ph);
          this.baseCtx = this.base.getContext('2d', { alpha: false });
          this.glow = null;
        }
        Object.assign(this.canvas.style, { width: w + 'px', height: h + 'px', left: 0, top: 0 });
      }
      this.whiten(this.ctx);
      if (this.baseCtx) this.whiten(this.baseCtx);
      this.dirty = null;
      this.emitState();
    }

    whiten(ctx) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    }

    resetBlank() {
      this.tool = 'brush';
      this.color = '#1E2433';
      this.brushSizeKey = 'medium';
      this.penOnly = false;
      this.hue = 0;
      this.newPage();
    }

    setTool(tool) {
      this.finishStroke();
      this.tool = tool;
      this.emitState();
    }

    setColor(hex) {
      this.finishStroke();
      this.color = hex;
      if (this.tool === 'eraser' || this.tool === 'rainbow') this.tool = 'brush';
      this.emitState();
    }

    setBrushSize(key) {
      if (!BRUSH_SIZES[key]) return;
      this.finishStroke();
      this.brushSizeKey = key;
      if (this.tool === 'fill') this.tool = 'brush';
      this.emitState();
    }

    togglePenOnly() {
      this.finishStroke();
      this.penOnly = !this.penOnly;
      this.emitState();
      return this.penOnly;
    }

    // ---------- history ----------
    touch(x0, y0, x1, y1, pad) {
      const d = this.dpr;
      const box = [Math.floor((x0 - pad) * d) - 2, Math.floor((y0 - pad) * d) - 2,
        Math.ceil((x1 + pad) * d) + 2, Math.ceil((y1 + pad) * d) + 2];
      this.dirty = this.dirty
        ? [Math.min(this.dirty[0], box[0]), Math.min(this.dirty[1], box[1]),
          Math.max(this.dirty[2], box[2]), Math.max(this.dirty[3], box[3])]
        : box;
    }

    clipped(box) {
      const x = Math.max(0, box[0]);
      const y = Math.max(0, box[1]);
      return { x, y, w: Math.min(this.canvas.width, box[2]) - x, h: Math.min(this.canvas.height, box[3]) - y };
    }

    copy(source, { x, y, w, h }) {
      const patch = newLayer(w, h);
      patch.getContext('2d', { alpha: false }).drawImage(source, x, y, w, h, 0, 0, w, h);
      return { x, y, w, h, patch };
    }

    commit() {
      const box = this.dirty && this.clipped(this.dirty);
      this.dirty = null;
      if (!box || box.w <= 0 || box.h <= 0) return;
      this.undoStack.push(this.copy(this.base, box));
      this.redoStack = [];
      this.baseCtx.drawImage(this.canvas, box.x, box.y, box.w, box.h, box.x, box.y, box.w, box.h);
      const size = (e) => e.w * e.h * 4;
      let bytes = this.undoStack.reduce((sum, e) => sum + size(e), 0);
      while (this.undoStack.length > 1 && (bytes > this.historyBudget || this.undoStack.length > this.maxUndo)) {
        bytes -= size(this.undoStack.shift());
      }
      this.emitState();
    }

    swap(from, to) {
      this.finishStroke();
      const entry = from.pop();
      if (!entry) return false;
      to.push(this.copy(this.base, entry));
      for (const ctx of [this.ctx, this.baseCtx]) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.drawImage(entry.patch, entry.x, entry.y);
      }
      this.emitState();
      return true;
    }

    undo() { return this.swap(this.undoStack, this.redoStack); }
    redo() { return this.swap(this.redoStack, this.undoStack); }

    get isBlank() {
      const px = new Uint32Array(this.baseCtx.getImageData(0, 0, this.base.width, this.base.height).data.buffer);
      return px.every((v) => v === 0xFFFFFFFF);
    }

    clear() {
      this.finishStroke();
      if (this.isBlank) return; // Nothing to clear, so keep redo.
      this.whiten(this.ctx);
      this.dirty = [0, 0, this.canvas.width, this.canvas.height];
      this.commit();
    }

    // ---------- input ----------
    point(ev) {
      const r = this.canvas.getBoundingClientRect();
      return {
        x: (ev.clientX - r.left) * this.cssWidth / r.width,
        y: (ev.clientY - r.top) * this.cssHeight / r.height,
        pressure: typeof ev.pressure === 'number' ? ev.pressure : 0.5,
        pen: ev.pointerType === 'pen',
        time: ev.timeStamp || performance.now()
      };
    }

    // The S Pen side button works as a quick eraser.
    penErasing(ev) {
      return ev.pointerType === 'pen' && ((ev.buttons & 34) !== 0 || ev.button === 5 || ev.button === 2);
    }

    /* Palm rejection. While an S Pen is in use, resting fingers and palms are ignored.
       Pen only mode ignores every finger. */
    isPalm(ev) {
      if (ev.pointerType !== 'touch') return false;
      return this.penOnly || performance.now() - this.lastPenAt < PEN_MEMORY_MS;
    }

    onPointerDown(ev) {
      if (ev.pointerType === 'mouse' && ev.button !== 0) return;
      if (ev.pointerType === 'pen') this.lastPenAt = performance.now();
      if (this.isPalm(ev)) return;
      if (this.drawing) {
        // A palm often lands just before the pen. Drop its mark and follow the pen.
        if (ev.pointerType !== 'pen' || this.pointerType === 'pen') return;
        this.cancelStroke();
      }
      ev.preventDefault();
      if (this.cssWidth < 20) this.newPage();
      if (this.cssWidth < 20) return;

      const pt = this.point(ev);
      this.activeTool = this.penErasing(ev) ? 'eraser' : this.tool;
      if (this.activeTool === 'fill') {
        if (this.floodFill(pt)) {
          this.onFillRipple(ev.clientX, ev.clientY, this.color);
          this.commit();
        }
        return;
      }
      this.drawing = true;
      this.pointerId = ev.pointerId;
      this.pointerType = ev.pointerType;
      this.startedAt = performance.now();
      this.last = this.mid = pt;
      this.width = this.targetWidth(pt, 0, 0);
      this.dirty = null;
      if (this.activeTool === 'glow') this.startGlow();
      try { this.canvas.setPointerCapture(ev.pointerId); } catch (e) {}
      this.dot(pt);
      this.emitState();
    }

    onPointerMove(ev) {
      if (ev.pointerType === 'pen') this.lastPenAt = performance.now(); // Hovering counts too.
      if (!this.drawing || ev.pointerId !== this.pointerId) return;
      ev.preventDefault();
      const list = ev.getCoalescedEvents ? ev.getCoalescedEvents() : [];
      for (const e of list.length ? list : [ev]) this.segment(this.point(e));
      if (this.activeTool === 'glow') this.paintGlow();
    }

    onPointerUp(ev) {
      if (this.drawing && ev.pointerId === this.pointerId) this.finishStroke(this.point(ev));
    }

    onPointerCancel(ev) {
      if (!this.drawing || ev.pointerId !== this.pointerId) return;
      // Android cancels a touch when it turns out to be a palm. Leave no mark behind.
      if (ev.pointerType === 'touch' && (this.isPalm(ev) || performance.now() - this.startedAt < 250)) this.cancelStroke();
      else this.finishStroke();
    }

    cancelStroke() {
      if (!this.drawing) return;
      this.drawing = false;
      const box = this.dirty && this.clipped(this.dirty);
      this.dirty = null;
      if (!box || box.w <= 0 || box.h <= 0) return;
      this.ctx.setTransform(1, 0, 0, 1, 0, 0);
      this.ctx.drawImage(this.base, box.x, box.y, box.w, box.h, box.x, box.y, box.w, box.h);
    }

    finishStroke(end = null) {
      if (!this.drawing) return;
      // The curve trails half a step behind the pen. Finish exactly at the tip.
      if (end) this.segment(end);
      this.segment(this.last, true);
      if (this.activeTool === 'glow') this.paintGlow();
      this.drawing = false;
      try { this.canvas.releasePointerCapture(this.pointerId); } catch (e) {}
      this.pointerId = null;
      this.commit();
    }

    // ---------- painting ----------
    targetWidth(pt, dist, dt) {
      const size = BRUSH_SIZES[this.brushSizeKey];
      if (this.activeTool === 'eraser') return size * 2.2 + 14;
      if (pt.pen && pt.pressure > 0) return Math.max(2.5, size * (0.35 + pt.pressure * 1.3));
      if (dt > 0 && dist > 0) return size * Math.max(0.78, Math.min(1.08, 1.06 - (dist / dt) * 0.14));
      return size;
    }

    // Where a stroke is painted: straight on the page, or on the three glow layers.
    targets() {
      if (this.activeTool === 'glow') return this.glow.layers.map((l) => [l.ctx, l.scale, l.color, this.dpr / l.shrink]);
      return [[this.ctx, 1, this.activeTool === 'eraser' ? '#FFFFFF' : this.color, this.dpr]];
    }

    nextHue(step) {
      this.hue = (this.hue + step) % 360;
      return `hsl(${this.hue.toFixed(1)} 92% 55%)`;
    }

    dot(pt) {
      this.touch(pt.x, pt.y, pt.x, pt.y, this.width * 2);
      for (const [ctx, scale, color, zoom] of this.targets()) {
        ctx.setTransform(zoom, 0, 0, zoom, 0, 0);
        ctx.fillStyle = this.activeTool === 'rainbow' ? this.nextHue(2) : color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, this.width * scale / 2, 0, Math.PI * 2);
        ctx.fill();
      }
      if (this.activeTool === 'glow') this.paintGlow();
    }

    segment(pt, finish = false) {
      const { last, mid } = this;
      const dist = Math.hypot(pt.x - last.x, pt.y - last.y);
      if (finish ? Math.hypot(last.x - mid.x, last.y - mid.y) < 0.1 : dist < 0.7) return;
      const target = this.targetWidth(pt, dist, Math.max(1, pt.time - last.time));
      this.width = this.width * 0.62 + target * 0.38;
      const next = finish ? last : { x: (last.x + pt.x) / 2, y: (last.y + pt.y) / 2 };
      this.touch(Math.min(mid.x, last.x, next.x), Math.min(mid.y, last.y, next.y),
        Math.max(mid.x, last.x, next.x), Math.max(mid.y, last.y, next.y), this.width * 2);

      if (this.activeTool === 'rainbow') {
        const ctx = this.ctx;
        ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
        const steps = Math.max(2, Math.ceil((Math.hypot(next.x - mid.x, next.y - mid.y) + dist * 0.25) / 3));
        for (let i = 1; i <= steps; i++) {
          const t = i / steps;
          const u = 1 - t;
          ctx.fillStyle = this.nextHue(1.05);
          ctx.beginPath();
          ctx.arc(u * u * mid.x + 2 * u * t * last.x + t * t * next.x,
            u * u * mid.y + 2 * u * t * last.y + t * t * next.y, this.width / 2, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        for (const [ctx, scale, color, zoom] of this.targets()) {
          ctx.setTransform(zoom, 0, 0, zoom, 0, 0);
          ctx.lineCap = ctx.lineJoin = 'round';
          ctx.lineWidth = this.width * scale;
          ctx.strokeStyle = color;
          ctx.beginPath();
          ctx.moveTo(mid.x, mid.y);
          ctx.quadraticCurveTo(last.x, last.y, next.x, next.y);
          ctx.stroke();
        }
      }
      this.last = pt;
      this.mid = next;
    }

    /* Glow: each layer is painted solid and blended once, so the light never
       doubles up where a line crosses itself, however long the stroke gets. */
    startGlow() {
      const { width, height } = this.canvas;
      const hue = this.color.toUpperCase() === '#FFFFFF' ? '#45C1F7' : this.color;
      if (!this.glow) {
        this.glow = {
          // The soft halo needs no detail, so it is painted at a quarter size.
          layers: [[3.3, 0.07, 4], [2.85, 0.08, 4], [2.4, 0.1, 4], [2, 0.13, 4], [1.65, 0.17, 4], [1.35, 0.24, 4], [0.95, 1, 1], [0.36, 1, 1]]
            .map(([scale, alpha, shrink]) => ({
              ctx: newLayer(Math.ceil(width / shrink), Math.ceil(height / shrink)).getContext('2d'), scale, alpha, shrink
            }))
        };
      }
      this.glow.layers.forEach((l, i, all) => {
        l.ctx.setTransform(1, 0, 0, 1, 0, 0);
        l.ctx.clearRect(0, 0, l.ctx.canvas.width, l.ctx.canvas.height);
        l.color = i === all.length - 1 ? '#FFFFFF' : hue;
      });
    }

    paintGlow() {
      const { x, y, w, h } = this.clipped(this.dirty);
      if (w <= 0 || h <= 0) return;
      const ctx = this.ctx;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(this.base, x, y, w, h, x, y, w, h);
      for (const l of this.glow.layers) {
        ctx.globalAlpha = l.alpha;
        ctx.drawImage(l.ctx.canvas, x / l.shrink, y / l.shrink, w / l.shrink, h / l.shrink, x, y, w, h);
      }
      ctx.globalAlpha = 1;
    }

    floodFill(pt) {
      const { width, height } = this.canvas;
      const sx = Math.floor(pt.x * this.dpr);
      const sy = Math.floor(pt.y * this.dpr);
      if (sx < 0 || sy < 0 || sx >= width || sy >= height) return false;
      const img = this.ctx.getImageData(0, 0, width, height);
      const px = new Uint32Array(img.data.buffer);
      const start = px[sy * width + sx];
      const [fr, fg, fb] = rgb(this.color);
      const paint = (255 << 24 | fb << 16 | fg << 8 | fr) >>> 0;
      if (start === paint) return false;
      const r0 = start & 255, g0 = start >> 8 & 255, b0 = start >> 16 & 255;
      const TOL = 72; // Generous, so soft line edges are covered too.
      const seen = new Uint8Array(width * height);
      const open = (i) => {
        if (seen[i]) return false;
        const v = px[i];
        return v === start || (Math.abs((v & 255) - r0) <= TOL && Math.abs((v >> 8 & 255) - g0) <= TOL &&
          Math.abs((v >> 16 & 255) - b0) <= TOL);
      };
      let left = sx, right = sx, top = sy, bottom = sy;
      const stack = [sy * width + sx];
      while (stack.length) {
        let i = stack.pop();
        if (!open(i)) continue;
        const row = i - i % width;
        while (i > row && open(i - 1)) i--;
        const y = row / width;
        const x0 = i - row;
        let up = false, down = false;
        for (; i < row + width && open(i); i++) {
          seen[i] = 1;
          if (y > 0) {
            const o = open(i - width);
            if (o && !up) stack.push(i - width);
            up = o;
          }
          if (y < height - 1) {
            const o = open(i + width);
            if (o && !down) stack.push(i + width);
            down = o;
          }
        }
        left = Math.min(left, x0);
        right = Math.max(right, i - row - 1);
        top = Math.min(top, y);
        bottom = Math.max(bottom, y);
      }
      // Grow by one pixel so no pale rim is left beside the outline.
      left = Math.max(0, left - 1);
      top = Math.max(0, top - 1);
      right = Math.min(width - 1, right + 1);
      bottom = Math.min(height - 1, bottom + 1);
      for (let y = top; y <= bottom; y++) {
        for (let x = left; x <= right; x++) {
          const i = y * width + x;
          if (seen[i] || (x > 0 && seen[i - 1]) || (x < width - 1 && seen[i + 1]) ||
              (y > 0 && seen[i - width]) || (y < height - 1 && seen[i + width])) px[i] = paint;
        }
      }
      this.ctx.putImageData(img, 0, 0, left, top, right - left + 1, bottom - top + 1);
      this.dirty = [left, top, right + 1, bottom + 1];
      return true;
    }

    exportPicture(maxW = 1000) {
      this.finishStroke();
      const scale = Math.min(1, maxW / this.canvas.width);
      const out = newLayer(Math.round(this.canvas.width * scale), Math.round(this.canvas.height * scale));
      const ctx = out.getContext('2d', { alpha: false });
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(this.canvas, 0, 0, out.width, out.height);
      return out.toDataURL('image/png');
    }

    getState() {
      return {
        tool: this.tool, color: this.color, brushSizeKey: this.brushSizeKey, penOnly: this.penOnly,
        canUndo: this.undoStack.length > 0, canRedo: this.redoStack.length > 0
      };
    }

    emitState() { this.onStateChange(this.getState()); }
  }

  window.DrawingCanvas = DrawingCanvas;
})();
