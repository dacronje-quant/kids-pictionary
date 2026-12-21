(function () {
  const PALETTE = [
    { name: 'Berry Red', hex: '#F43F5E' },
    { name: 'Tangerine', hex: '#FB7A26' },
    { name: 'Sunbeam',   hex: '#FACC15' },
    { name: 'Lime',      hex: '#84CC16' },
    { name: 'Emerald',   hex: '#10B981' },
    { name: 'Aqua Sky',  hex: '#38BDF8' },
    { name: 'Cobalt',    hex: '#3B82F6' },
    { name: 'Violet',    hex: '#8B5CF6' },
    { name: 'Bubblegum', hex: '#EC4899' },
    { name: 'Cocoa',     hex: '#8B5A2B' },
    { name: 'Ink',       hex: '#1E2433' },
    { name: 'Chalk',     hex: '#FFFFFF' }
  ];

  const BRUSH_SIZES = {
    small: 6,
    medium: 14,
    jumbo: 28
  };

  function hexToRgbaBytes(hex) {
    const clean = hex.replace('#', '');
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16),
      255
    ];
  }

  function hexToRgb(hex) {
    const clean = hex.replace('#', '');
    return {
      r: parseInt(clean.slice(0, 2), 16),
      g: parseInt(clean.slice(2, 4), 16),
      b: parseInt(clean.slice(4, 6), 16)
    };
  }

  class DrawingCanvas {
    constructor(canvasEl, onStateChange, onFillRipple) {
      this.canvas = canvasEl;
      this.ctx = canvasEl.getContext('2d', { willReadFrequently: true });
      this.onStateChange = onStateChange || (() => {});
      this.onFillRipple = onFillRipple || (() => {});

      this.tool = 'brush'; // 'brush' | 'glow' | 'rainbow' | 'fill' | 'eraser'
      this.color = '#1E2433';
      this.brushSizeKey = 'medium';
      this.palmGuard = false;

      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.cssWidth = 0;
      this.cssHeight = 0;

      this.drawing = false;
      this.activePointerId = null;
      this.lastPoint = null;
      this.lastMid = null;
      this.smoothWidth = BRUSH_SIZES.medium;
      this.hue = 0;
      this.strokeCount = 0;
      this.strokePoints = [];
      this.strokeBaseCanvas = null;
      this.undoStack = [];
      this.redoStack = [];
      this.maxUndo = 30;
      this.historyBudget = 64 * 1024 * 1024;
      this.previousPixels = null;
      this.pendingTempErase = false;

      this.bindEvents();
      this.resize(false);
    }

    static get PALETTE() {
      return PALETTE;
    }

    static get BRUSH_SIZES() {
      return BRUSH_SIZES;
    }

    bindEvents() {
      this.handlePointerDown = this.onPointerDown.bind(this);
      this.handlePointerMove = this.onPointerMove.bind(this);
      this.handlePointerUp = this.onPointerUp.bind(this);

      this.canvas.addEventListener('pointerdown', this.handlePointerDown);
      window.addEventListener('pointermove', this.handlePointerMove);
      window.addEventListener('pointerup', this.handlePointerUp);
      window.addEventListener('pointercancel', this.handlePointerUp);
      this.canvas.addEventListener('lostpointercapture', this.handlePointerUp);
      this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

      if (window.ResizeObserver) {
        this.ro = new ResizeObserver(() => this.resize(true));
        this.ro.observe(this.canvas.parentElement || this.canvas);
      }
      window.addEventListener('resize', () => this.resize(true));
    }

    resize(preserveContent = true) {
      const parent = this.canvas.parentElement;
      if (!parent) return;
      // Layout size is independent of the screen transition's CSS transform.
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      if (w < 20 || h < 20) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (w === this.cssWidth && h === this.cssHeight && dpr === this.dpr) return;

      this.finishStroke();
      this.previousPixels = null;
      let snapshot = null;
      if (preserveContent && this.canvas.width > 0 && this.canvas.height > 0 && this.cssWidth > 0) {
        snapshot = document.createElement('canvas');
        snapshot.width = this.canvas.width;
        snapshot.height = this.canvas.height;
        snapshot.getContext('2d').drawImage(this.canvas, 0, 0);
      }

      this.cssWidth = w;
      this.cssHeight = h;
      this.dpr = dpr;
      this.canvas.width = Math.max(1, Math.round(w * dpr));
      this.canvas.height = Math.max(1, Math.round(h * dpr));
      this.canvas.style.width = w + 'px';
      this.canvas.style.height = h + 'px';

      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.ctx.fillStyle = '#FFFFFF';
      this.ctx.fillRect(0, 0, w, h);

      if (snapshot) {
        this.ctx.drawImage(snapshot, 0, 0, w, h);
        this.undoStack = [];
        this.redoStack = [];
      }
      this.emitState();
    }

    resetBlank() {
      this.finishStroke();
      this.previousPixels = null;
      this.tool = 'brush';
      this.color = '#1E2433';
      this.brushSizeKey = 'medium';
      this.palmGuard = false;
      this.undoStack = [];
      this.redoStack = [];
      this.strokeCount = 0;
      this.hue = 0;
      if (this.cssWidth < 20 || this.cssHeight < 20) {
        this.resize(false);
      } else {
        this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.fillRect(0, 0, this.cssWidth, this.cssHeight);
      }
      this.emitState();
    }

    setTool(tool) {
      this.finishStroke();
      this.tool = tool;
      this.emitState();
    }

    setColor(hex) {
      this.finishStroke();
      this.color = hex;
      if (this.tool === 'eraser' || this.tool === 'rainbow') {
        this.tool = 'brush';
      }
      this.emitState();
    }

    setBrushSize(key) {
      this.finishStroke();
      if (BRUSH_SIZES[key]) {
        this.brushSizeKey = key;
        if (this.tool === 'fill') this.tool = 'brush';
        this.smoothWidth = BRUSH_SIZES[key];
        this.emitState();
      }
    }

    setPalmGuard(enabled) {
      this.palmGuard = !!enabled;
      this.emitState();
    }

    togglePalmGuard() {
      this.finishStroke();
      this.palmGuard = !this.palmGuard;
      this.emitState();
      return this.palmGuard;
    }

    beginChange() {
      if (!this.previousPixels) {
        this.previousPixels = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
      }
    }

    commitChange() {
      // Only retain the affected rectangle. Thirty full Tab S9 frames cost over 300 MiB.
      const { width, height } = this.canvas;
      const before = this.previousPixels;
      const after = this.ctx.getImageData(0, 0, width, height);
      this.previousPixels = after;
      const oldPixels = new Uint32Array(before.data.buffer);
      const newPixels = new Uint32Array(after.data.buffer);
      let left = width, top = height, right = -1, bottom = -1;
      for (let y = 0; y < height; y++) {
        const row = y * width;
        let x = 0;
        while (x < width && oldPixels[row + x] === newPixels[row + x]) x++;
        if (x === width) continue;
        left = Math.min(left, x);
        top = Math.min(top, y);
        bottom = y;
        x = width - 1;
        while (x > right && oldPixels[row + x] === newPixels[row + x]) x--;
        right = Math.max(right, x);
      }
      if (right < 0) return; // An unchanged fill or clear must not discard redo.

      const w = right - left + 1, h = bottom - top + 1;
      let pixels = before;
      if (w !== width || h !== height) {
        pixels = this.ctx.createImageData(w, h);
        const patch = new Uint32Array(pixels.data.buffer);
        for (let y = 0; y < h; y++) {
          const i = (top + y) * width + left;
          patch.set(oldPixels.subarray(i, i + w), y * w);
        }
      }
      this.redoStack = [];
      this.undoStack.push({ left, top, pixels });
      let bytes = this.undoStack.reduce((sum, entry) => sum + entry.pixels.data.byteLength, 0);
      while (this.undoStack.length > 1 &&
             (bytes > this.historyBudget || this.undoStack.length > this.maxUndo)) {
        bytes -= this.undoStack.shift().pixels.data.byteLength;
      }
      this.emitState();
    }

    swapChange(source, target) {
      if (!source.length) return false;
      const { left, top, pixels } = source.pop();
      const current = this.ctx.getImageData(left, top, pixels.width, pixels.height);
      target.push({ left, top, pixels: current });
      this.ctx.putImageData(pixels, left, top);
      this.previousPixels = null;
      this.emitState();
      return true;
    }

    undo() {
      this.finishStroke();
      return this.swapChange(this.undoStack, this.redoStack);
    }

    redo() {
      this.finishStroke();
      return this.swapChange(this.redoStack, this.undoStack);
    }

    clear() {
      this.finishStroke();
      this.beginChange();
      this.ctx.fillStyle = '#FFFFFF';
      this.ctx.fillRect(0, 0, this.cssWidth, this.cssHeight);
      this.strokeCount = 0;
      this.commitChange();
    }

    getCanvasPoint(ev) {
      const rect = this.canvas.getBoundingClientRect();
      return {
        x: (ev.clientX - rect.left) * this.cssWidth / rect.width,
        y: (ev.clientY - rect.top) * this.cssHeight / rect.height,
        pressure: typeof ev.pressure === 'number' ? ev.pressure : 0.5,
        pointerType: ev.pointerType || 'mouse',
        time: ev.timeStamp || performance.now()
      };
    }

    computeTargetWidth(pt, dist, dt, isEraser) {
      const base = BRUSH_SIZES[this.brushSizeKey] || BRUSH_SIZES.medium;
      if (isEraser) {
        return base * 2.2 + 12;
      }
      if (pt.pointerType === 'pen' && pt.pressure > 0) {
        return Math.max(2.5, base * (0.45 + pt.pressure * 1.15));
      }
      // Subtle fluid velocity taper for finger/mouse markers
      if (dt > 0 && dist > 0) {
        const velocity = dist / Math.max(1, dt);
        const factor = Math.max(0.76, Math.min(1.08, 1.06 - velocity * 0.14));
        return base * factor;
      }
      return base;
    }

    isPenSideOrEraser(ev) {
      return ev.pointerType === 'pen' && ((ev.buttons & 34) !== 0 || ev.button === 5 || ev.button === 2);
    }

    onPointerDown(ev) {
      if (this.drawing) return;
      if (this.palmGuard && ev.pointerType === 'touch') return;
      if (ev.pointerType === 'mouse' && ev.button !== 0) return;

      ev.preventDefault();
      if (this.cssWidth < 20 || this.cssHeight < 20) this.resize(false);

      this.pendingTempErase = this.isPenSideOrEraser(ev);
      const effectiveTool = this.pendingTempErase ? 'eraser' : this.tool;
      const pt = this.getCanvasPoint(ev);

      this.beginChange();

      if (effectiveTool === 'fill') {
        this.floodFill(Math.floor(pt.x * this.dpr), Math.floor(pt.y * this.dpr), this.color);
        this.onFillRipple(pt.x, pt.y, this.color);
        this.strokeCount += 1;
        this.commitChange();
        return;
      }

      this.drawing = true;
      this.activePointerId = ev.pointerId;
      this.lastPoint = pt;
      this.lastMid = pt;
      this.smoothWidth = this.computeTargetWidth(pt, 0, 0, effectiveTool === 'eraser');
      this.strokePoints = [pt];

      if (effectiveTool === 'glow') {
        const base = document.createElement('canvas');
        base.width = this.canvas.width;
        base.height = this.canvas.height;
        base.getContext('2d').drawImage(this.canvas, 0, 0);
        this.strokeBaseCanvas = base;
      } else {
        this.strokeBaseCanvas = null;
      }

      try {
        this.canvas.setPointerCapture(ev.pointerId);
      } catch (e) {}

      this.drawDot(pt, effectiveTool);
      this.strokeCount += 1;
    }

    onPointerMove(ev) {
      if (!this.drawing || ev.pointerId !== this.activePointerId) return;
      ev.preventDefault();

      const effectiveTool = (this.pendingTempErase || this.isPenSideOrEraser(ev)) ? 'eraser' : this.tool;
      const events = typeof ev.getCoalescedEvents === 'function' ? ev.getCoalescedEvents() : [ev];
      const list = events && events.length > 0 ? events : [ev];

      if (effectiveTool === 'glow' && this.strokeBaseCanvas) {
        for (let i = 0; i < list.length; i++) {
          const pt = this.getCanvasPoint(list[i]);
          const prev = this.strokePoints[this.strokePoints.length - 1];
          if (!prev || Math.hypot(pt.x - prev.x, pt.y - prev.y) >= 1.5) {
            this.strokePoints.push(pt);
          }
        }
        this.renderSeamlessGlowStroke();
        return;
      }

      for (let i = 0; i < list.length; i++) {
        const pt = this.getCanvasPoint(list[i]);
        this.drawSegment(pt, effectiveTool);
      }
    }

    onPointerUp(ev) {
      if (!this.drawing || ev.pointerId !== this.activePointerId) return;
      this.finishStroke(ev.type === 'pointerup' ? this.getCanvasPoint(ev) : null);
    }

    finishStroke(end = null) {
      if (!this.drawing) return;
      const pointerId = this.activePointerId;
      const tool = this.pendingTempErase ? 'eraser' : this.tool;
      if (tool === 'glow' && this.strokeBaseCanvas) {
        const last = this.strokePoints[this.strokePoints.length - 1];
        if (end && Math.hypot(end.x - last.x, end.y - last.y) > 0.7) {
          this.strokePoints.push(end);
          this.renderSeamlessGlowStroke();
        }
      } else {
        // Quadratic smoothing lags by half a segment. Finish at the actual pen tip.
        if (end) this.drawSegment(end, tool);
        this.drawSegment(this.lastPoint, tool, true);
      }
      this.drawing = false;
      this.activePointerId = null;
      this.lastPoint = null;
      this.lastMid = null;
      this.strokePoints = [];
      this.strokeBaseCanvas = null;
      this.pendingTempErase = false;
      try {
        this.canvas.releasePointerCapture(pointerId);
      } catch (e) {}
      this.commitChange();
    }

    renderSeamlessGlowStroke() {
      const ctx = this.ctx;
      const pts = this.strokePoints;
      if (!this.strokeBaseCanvas || pts.length === 0) return;

      const glowColor = this.color.toUpperCase() === '#FFFFFF' ? '#38BDF8' : this.color;
      const { r, g, b } = hexToRgb(glowColor);
      const w = BRUSH_SIZES[this.brushSizeKey] || BRUSH_SIZES.medium;

      // Restore clean base layer so glow alpha never double-stacks along the stroke
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      ctx.drawImage(this.strokeBaseCanvas, 0, 0);
      ctx.restore();

      const tracePath = () => {
        ctx.beginPath();
        if (pts.length === 1) {
          ctx.moveTo(pts[0].x, pts[0].y);
          ctx.lineTo(pts[0].x + 0.1, pts[0].y + 0.1);
        } else {
          ctx.moveTo(pts[0].x, pts[0].y);
          for (let i = 1; i < pts.length - 1; i++) {
            const mx = (pts[i].x + pts[i + 1].x) / 2;
            const my = (pts[i].y + pts[i + 1].y) / 2;
            ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
          }
          const last = pts[pts.length - 1];
          ctx.lineTo(last.x, last.y);
        }
      };

      ctx.save();
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Pass 1: wide silky translucent halo with real soft shadow bloom
      ctx.shadowColor = `rgba(${r}, ${g}, ${b}, 0.72)`;
      ctx.shadowBlur = Math.max(12, w * 1.1);
      ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.30)`;
      ctx.lineWidth = w * 1.75;
      tracePath();
      ctx.stroke();

      // Pass 2: rich saturated neon body
      ctx.shadowBlur = Math.max(6, w * 0.45);
      ctx.strokeStyle = glowColor;
      ctx.lineWidth = w * 0.95;
      tracePath();
      ctx.stroke();

      // Pass 3: crisp unbroken glowing white center core
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = Math.max(2.4, w * 0.38);
      tracePath();
      ctx.stroke();

      ctx.restore();
    }

    drawDot(pt, effectiveTool) {
      if (effectiveTool === 'glow' && this.strokeBaseCanvas) {
        this.renderSeamlessGlowStroke();
        return;
      }
      const ctx = this.ctx;
      const isEraser = effectiveTool === 'eraser';
      const w = this.smoothWidth;

      ctx.save();
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      let strokeColor = isEraser ? '#FFFFFF' : this.color;
      if (effectiveTool === 'rainbow') {
        strokeColor = `hsl(${Math.round(this.hue) % 360}, 92%, 54%)`;
        this.hue = (this.hue + 2) % 360;
      }
      ctx.fillStyle = strokeColor;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, w / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    drawSegment(pt, effectiveTool, finish = false) {
      const ctx = this.ctx;
      const prev = this.lastPoint;
      const midPrev = this.lastMid;
      if (!prev || !midPrev) {
        this.lastPoint = pt;
        this.lastMid = pt;
        return;
      }

      const dx = pt.x - prev.x;
      const dy = pt.y - prev.y;
      const dist = Math.hypot(dx, dy);
      if (finish ? Math.hypot(prev.x - midPrev.x, prev.y - midPrev.y) < 0.1 : dist < 0.7) return;

      const dt = Math.max(1, pt.time - prev.time);
      const mid = { x: (prev.x + pt.x) / 2, y: (prev.y + pt.y) / 2 };
      const isEraser = effectiveTool === 'eraser';
      const targetW = this.computeTargetWidth(pt, dist, dt, isEraser);
      this.smoothWidth = this.smoothWidth * 0.62 + targetW * 0.38;
      const w = this.smoothWidth;

      ctx.save();
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (effectiveTool === 'rainbow') {
        // Sub-step along the quadratic Bézier curve for a silky liquid rainbow ribbon!
        const estLen = Math.hypot(mid.x - midPrev.x, mid.y - midPrev.y) + dist * 0.25;
        const steps = Math.max(2, Math.ceil(estLen / 3));
        const r = w / 2;
        for (let i = 1; i <= steps; i++) {
          const t = i / steps;
          const inv = 1 - t;
          const x = inv * inv * midPrev.x + 2 * inv * t * prev.x + t * t * mid.x;
          const y = inv * inv * midPrev.y + 2 * inv * t * prev.y + t * t * mid.y;
          this.hue = (this.hue + 1.05) % 360;
          ctx.fillStyle = `hsl(${this.hue.toFixed(1)}, 92%, 55%)`;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        ctx.lineWidth = w;
        ctx.strokeStyle = isEraser ? '#FFFFFF' : this.color;
        ctx.beginPath();
        ctx.moveTo(midPrev.x, midPrev.y);
        ctx.quadraticCurveTo(prev.x, prev.y, mid.x, mid.y);
        ctx.stroke();
      }

      ctx.restore();
      this.lastPoint = pt;
      this.lastMid = mid;
    }

    floodFill(startX, startY, fillHex) {
      const width = this.canvas.width;
      const height = this.canvas.height;
      if (startX < 0 || startY < 0 || startX >= width || startY >= height) return;

      const img = this.ctx.getImageData(0, 0, width, height);
      const data = img.data;
      const [fr, fg, fb, fa] = hexToRgbaBytes(fillHex);

      const startIdx = (startY * width + startX) * 4;
      const tr = data[startIdx];
      const tg = data[startIdx + 1];
      const tb = data[startIdx + 2];
      const ta = data[startIdx + 3];

      if (Math.abs(tr - fr) <= 2 && Math.abs(tg - fg) <= 2 && Math.abs(tb - fb) <= 2 && Math.abs(ta - fa) <= 2) {
        return;
      }

      const tolerance = 38;
      const visited = new Uint8Array(width * height);

      const matches = (pIdx) => {
        const i = pIdx * 4;
        return (
          Math.abs(data[i] - tr) <= tolerance &&
          Math.abs(data[i + 1] - tg) <= tolerance &&
          Math.abs(data[i + 2] - tb) <= tolerance &&
          Math.abs(data[i + 3] - ta) <= tolerance
        );
      };

      const stack = [startX, startY];
      while (stack.length > 0) {
        const y = stack.pop();
        let x = stack.pop();
        let pIdx = y * width + x;
        if (visited[pIdx] || !matches(pIdx)) continue;

        while (x > 0 && !visited[pIdx - 1] && matches(pIdx - 1)) {
          x--;
          pIdx--;
        }

        let spanUp = false;
        let spanDown = false;
        while (x < width && !visited[pIdx] && matches(pIdx)) {
          visited[pIdx] = 1;
          const i = pIdx * 4;
          data[i] = fr;
          data[i + 1] = fg;
          data[i + 2] = fb;
          data[i + 3] = fa;

          if (y > 0) {
            const upIdx = pIdx - width;
            if (!visited[upIdx] && matches(upIdx)) {
              if (!spanUp) {
                stack.push(x, y - 1);
                spanUp = true;
              }
            } else {
              spanUp = false;
            }
          }

          if (y < height - 1) {
            const downIdx = pIdx + width;
            if (!visited[downIdx] && matches(downIdx)) {
              if (!spanDown) {
                stack.push(x, y + 1);
                spanDown = true;
              }
            } else {
              spanDown = false;
            }
          }

          x++;
          pIdx++;
        }
      }

      this.ctx.putImageData(img, 0, 0);
    }

    exportThumbnail(maxW = 540) {
      if (this.canvas.width === 0 || this.canvas.height === 0) return '';
      const scale = Math.min(1, maxW / Math.max(1, this.cssWidth || this.canvas.width));
      const tw = Math.max(1, Math.round((this.cssWidth || this.canvas.width) * scale));
      const th = Math.max(1, Math.round((this.cssHeight || this.canvas.height) * scale));
      const out = document.createElement('canvas');
      out.width = tw;
      out.height = th;
      const octx = out.getContext('2d');
      octx.fillStyle = '#FFFFFF';
      octx.fillRect(0, 0, tw, th);
      octx.drawImage(this.canvas, 0, 0, tw, th);
      return out.toDataURL('image/png');
    }

    getState() {
      return {
        tool: this.tool,
        color: this.color,
        brushSizeKey: this.brushSizeKey,
        palmGuard: this.palmGuard,
        canUndo: this.undoStack.length > 0,
        canRedo: this.redoStack.length > 0,
        strokeCount: this.strokeCount
      };
    }

    emitState() {
      this.onStateChange(this.getState());
    }
  }

  window.DrawingCanvas = DrawingCanvas;
})();
