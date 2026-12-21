(function () {
  const STORAGE_KEY = 'doodle_party_config_v1';

  const TEAMS = [
    { id: 0, name: 'Team Sun',  color: '#F59E0B', dark: '#B45309', soft: '#FEF3C7' },
    { id: 1, name: 'Team Star', color: '#38BDF8', dark: '#0284C7', soft: '#E0F2FE' },
    { id: 2, name: 'Team Moon', color: '#A78BFA', dark: '#6D28D9', soft: '#EDE9FE' }
  ];

  const ICONS = {
    home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 L12 3 L21 10.5"/><path d="M5 9.5 V20 H19 V9.5"/></svg>`,
    soundOn: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5 A5 5 0 0 1 15.5 15.5"/><path d="M19 5 A10 10 0 0 1 19 19"/></svg>`,
    soundOff: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>`,
    pause: `<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4.5" height="16" rx="1.8"/><rect x="13.5" y="4" width="4.5" height="16" rx="1.8"/></svg>`,
    play: `<svg viewBox="0 0 24 24" fill="currentColor"><polygon points="6.5 4 20 12 6.5 20 6.5 4"/></svg>`,
    check: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
    star: `<svg viewBox="0 0 24 24" width="20" height="20" fill="#FACC15" stroke="#B45309" stroke-width="1.8" stroke-linejoin="round"><polygon points="12,2 15.1,8.3 22,9.3 17,14.1 18.2,21 12,17.7 5.8,21 7,14.1 2,9.3 8.9,8.3"/></svg>`,
    crown: `<svg viewBox="0 0 48 32" class="podium-crown" xmlns="http://www.w3.org/2000/svg"><polygon points="4,28 8,8 17,18 24,4 31,18 40,8 44,28" fill="#FACC15" stroke="#B45309" stroke-width="2.8" stroke-linejoin="round"/><rect x="4" y="25" width="40" height="5" rx="2.5" fill="#F59E0B" stroke="#B45309" stroke-width="2"/></svg>`
  };

  const RIBBONS = [
    'Grand Champion',
    'Super Artist',
    'Speedy Guesser',
    'Rainbow Star',
    'Creative Hero',
    'Awesome Player'
  ];

  function getAvatarById(id) {
    return window.AVATARS.find((a) => a.id === id) || window.AVATARS[0];
  }

  function getColorById(id) {
    return window.PLAYER_COLORS.find((c) => c.id === id) || window.PLAYER_COLORS[0];
  }

  function defaultPlayers() {
    const colorOrder = ['coral', 'sky', 'mint', 'sunny', 'grape', 'peach'];
    return window.AVATARS.slice(0, 6).map((av, idx) => ({
      id: idx,
      name: av.defaultName,
      avatarId: av.id,
      colorId: colorOrder[idx % colorOrder.length],
      team: idx % 2
    }));
  }

  function loadConfig() {
    const fallback = {
      playerCount: 6,
      mode: 'solo',
      timerSeconds: 90,
      rounds: 2,
      pack: 'all',
      players: defaultPlayers()
    };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.players) || parsed.players.length < 6) return fallback;
      return {
        playerCount: Math.min(6, Math.max(2, Number(parsed.playerCount) || 6)),
        mode: ['solo', 'teams2', 'teams3'].includes(parsed.mode) ? parsed.mode : 'solo',
        timerSeconds: [0, 60, 90, 120].includes(Number(parsed.timerSeconds)) ? Number(parsed.timerSeconds) : 90,
        rounds: [1, 2, 3].includes(Number(parsed.rounds)) ? Number(parsed.rounds) : 2,
        pack: parsed.pack || 'all',
        players: parsed.players.slice(0, 6).map((p, i) => ({
          id: i,
          name: (typeof p.name === 'string' && p.name.trim()) ? p.name.trim().slice(0, 14) : window.AVATARS[i].defaultName,
          avatarId: getAvatarById(p.avatarId).id,
          colorId: getColorById(p.colorId).id,
          team: Number(p.team) || 0
        }))
      };
    } catch (e) {
      return fallback;
    }
  }

  const state = {
    config: loadConfig(),
    screen: 'setup',
    match: null,
    drawingCanvas: null,
    timerHandle: null,
    timerPaused: false,
    secondsLeft: 90,
    guesserModalReason: 'guessed',
    confettiParticles: [],
    confettiAnim: null,
    lastPoppedPlayerIdx: -1
  };

  function saveConfig() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.config));
    } catch (e) {}
  }

  function applyTeamDefaults(mode) {
    if (mode === 'teams2') {
      state.config.players.forEach((p, idx) => { p.team = idx < Math.ceil(state.config.playerCount / 2) ? 0 : 1; });
    } else if (mode === 'teams3') {
      state.config.players.forEach((p, idx) => { p.team = idx % 3; });
    }
  }

  function enforceModeValidity() {
    if (state.config.mode === 'teams3' && state.config.playerCount !== 6) {
      state.config.mode = state.config.playerCount >= 4 ? 'teams2' : 'solo';
      applyTeamDefaults(state.config.mode);
    }
    if (state.config.mode === 'teams2' && state.config.playerCount < 4) {
      state.config.mode = 'solo';
    }
  }

  function $(id) {
    return document.getElementById(id);
  }

  function setAmbientOrbs(c1, c2, c3) {
    const root = document.documentElement;
    root.style.setProperty('--orb-1', c1);
    root.style.setProperty('--orb-2', c2);
    root.style.setProperty('--orb-3', c3);
  }

  function resetAmbientOrbs() {
    setAmbientOrbs('#FFD1DC', '#BFE9FF', '#FFE9A8');
  }

  function setActiveScreen(name) {
    state.screen = name;
    document.querySelectorAll('.screen').forEach((el) => {
      el.classList.toggle('active', el.id === `screen-${name}`);
    });
    if (name === 'setup') {
      resetAmbientOrbs();
      requestAnimationFrame(() => updateAllGliders());
    } else if (name === 'podium') {
      setAmbientOrbs('#FDE68A', '#DDD6FE', '#BAE6FD');
    } else if (name === 'draw') {
      requestAnimationFrame(() => {
        if (state.drawingCanvas) {
          state.drawingCanvas.resize(false);
          state.drawingCanvas.resetBlank();
        }
      });
    }
  }

  function setArtistTheme(player) {
    const color = getColorById(player.colorId);
    const root = document.documentElement;
    root.style.setProperty('--artist-color', color.hex);
    root.style.setProperty('--artist-dark', color.dark);
    root.style.setProperty('--artist-soft', color.soft);
    setAmbientOrbs(color.soft, color.hex + '44', '#FFF3C4');
  }

  function activePlayers() {
    return state.config.players.slice(0, state.config.playerCount).map((p) => ({
      ...p,
      name: (p.name || '').trim() || getAvatarById(p.avatarId).defaultName
    }));
  }

  function updateMuteIcon() {
    $('btn-mute').innerHTML = window.SoundFX.muted ? ICONS.soundOff : ICONS.soundOn;
  }

  // ==================== SLIDING GLIDER PILLS ====================
  function positionGlider(container) {
    if (!container) return;
    const glider = container.querySelector('.glider');
    const active = container.querySelector('.active');
    if (!glider || !active) return;
    const left = active.offsetLeft;
    const width = active.offsetWidth;
    if (width > 0) {
      glider.style.width = width + 'px';
      glider.style.transform = `translateX(${left}px)`;
      glider.style.opacity = '1';
    }
  }

  function updateAllGliders() {
    document.querySelectorAll('.segmented').forEach(positionGlider);
  }

  // ==================== FILL RIPPLE EFFECT ====================
  function spawnFillRipple(x, y, hex) {
    const layer = $('fill-ripple-layer');
    if (!layer) return;
    const ring = document.createElement('div');
    ring.className = 'fill-ripple';
    ring.style.left = x + 'px';
    ring.style.top = y + 'px';
    ring.style.borderColor = hex.toUpperCase() === '#FFFFFF' ? '#94A3B8' : hex;
    layer.appendChild(ring);
    ring.addEventListener('animationend', () => ring.remove());
  }

  // ==================== SETUP RENDERING ====================
  function initStaticUI() {
    $('btn-pass-home').innerHTML = ICONS.home;
    $('btn-peek-home').innerHTML = ICONS.home;
    $('btn-draw-home').innerHTML = ICONS.home;
    $('btn-pause-timer').innerHTML = ICONS.pause;
    updateMuteIcon();

    // Player count pills 2..6 inside sliding glider container
    const countWrap = $('player-count-buttons');
    countWrap.querySelectorAll('.count-pill').forEach((n) => n.remove());
    for (let n = 2; n <= 6; n++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'count-pill';
      btn.dataset.count = String(n);
      btn.textContent = String(n);
      btn.addEventListener('click', () => {
        window.SoundFX.pop();
        state.config.playerCount = n;
        enforceModeValidity();
        if (state.config.mode !== 'solo') {
          applyTeamDefaults(state.config.mode);
        }
        saveConfig();
        renderSetup();
      });
      countWrap.appendChild(btn);
    }

    // Mode buttons
    ['solo', 'teams2', 'teams3'].forEach((mode) => {
      $(`mode-${mode}`).addEventListener('click', () => {
        if ($(`mode-${mode}`).disabled) return;
        window.SoundFX.select();
        state.config.mode = mode;
        applyTeamDefaults(mode);
        saveConfig();
        renderSetup();
      });
    });

    // Timer pills
    document.querySelectorAll('#timer-pills .pill-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.SoundFX.pop();
        state.config.timerSeconds = Number(btn.dataset.timer);
        saveConfig();
        renderSetup();
      });
    });

    // Rounds pills
    document.querySelectorAll('#rounds-pills .pill-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.SoundFX.pop();
        state.config.rounds = Number(btn.dataset.rounds);
        saveConfig();
        renderSetup();
      });
    });

    // Word packs
    const sel = $('pack-select');
    sel.innerHTML = '';
    window.WORD_CATEGORIES.forEach((cat) => {
      const opt = document.createElement('option');
      opt.value = cat.id;
      opt.textContent = cat.label;
      sel.appendChild(opt);
    });
    sel.addEventListener('change', () => {
      window.SoundFX.pop();
      state.config.pack = sel.value;
      saveConfig();
    });

    // Sculpted vertical crayon/marker swatches
    const colorBar = $('color-bar');
    colorBar.innerHTML = '';
    window.DrawingCanvas.PALETTE.forEach((swatch) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'crayon-btn' + (swatch.hex.toUpperCase() === '#FFFFFF' ? ' is-white' : '');
      btn.style.setProperty('--swatch', swatch.hex);
      btn.dataset.hex = swatch.hex;
      btn.title = swatch.name;
      btn.setAttribute('aria-label', swatch.name);
      btn.innerHTML = `<span class="crayon-tip"></span><span class="crayon-body"></span>`;
      btn.addEventListener('click', () => {
        window.SoundFX.pop();
        state.drawingCanvas.setColor(swatch.hex);
      });
      colorBar.appendChild(btn);
    });

    // Initialize upgraded fluid drawing canvas
    state.drawingCanvas = new window.DrawingCanvas($('draw-canvas'), syncToolDock, spawnFillRipple);
    syncToolDock(state.drawingCanvas.getState());

    window.addEventListener('resize', () => {
      requestAnimationFrame(updateAllGliders);
    });
  }

  function renderSetup(skipCardAnimation = false) {
    enforceModeValidity();

    document.querySelectorAll('.count-pill').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.count) === state.config.playerCount);
    });

    const t2 = $('mode-teams2');
    const t3 = $('mode-teams3');
    t2.disabled = state.config.playerCount < 4;
    t3.disabled = state.config.playerCount !== 6;
    ['solo', 'teams2', 'teams3'].forEach((m) => {
      $(`mode-${m}`).classList.toggle('active', state.config.mode === m);
    });

    const modeHint = $('mode-hint');
    if (state.config.mode === 'solo') {
      modeHint.textContent = 'Tap an animal to switch \u2022 Tap the color dot to swap colors';
    } else if (state.config.mode === 'teams2') {
      modeHint.textContent = '2 Teams mode \u2022 Tap a team badge on any card to swap teams';
    } else {
      modeHint.textContent = '3 Teams (2v2v2) \u2022 Tap a team badge on any card to swap teams';
    }

    document.querySelectorAll('#timer-pills .pill-btn').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.timer) === state.config.timerSeconds);
    });
    document.querySelectorAll('#rounds-pills .pill-btn').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.rounds) === state.config.rounds);
    });
    $('turns-summary').textContent = `${state.config.playerCount * state.config.rounds} turns`;
    $('pack-select').value = state.config.pack;

    const grid = $('players-grid');
    grid.innerHTML = '';
    const count = state.config.playerCount;
    const isTeamMode = state.config.mode !== 'solo';
    const maxTeams = state.config.mode === 'teams3' ? 3 : 2;

    for (let i = 0; i < count; i++) {
      const p = state.config.players[i];
      const av = getAvatarById(p.avatarId);
      const col = getColorById(p.colorId);
      const teamIdx = Math.min(maxTeams - 1, Math.max(0, p.team || 0));
      const teamObj = TEAMS[teamIdx];

      const card = document.createElement('div');
      card.className = 'player-card';
      card.style.setProperty('--p-color', col.hex);
      card.style.setProperty('--p-dark', col.dark);
      card.style.setProperty('--p-soft', col.soft);
      card.style.setProperty('--i', String(i));
      if (skipCardAnimation) {
        card.style.animation = 'none';
      }

      const avatarBtn = document.createElement('button');
      avatarBtn.type = 'button';
      avatarBtn.className = 'avatar-btn' + (state.lastPoppedPlayerIdx === i ? ' popped' : '');
      avatarBtn.title = 'Tap to change animal';
      avatarBtn.setAttribute('aria-label', `Change Player ${i + 1} animal`);
      avatarBtn.innerHTML = av.svg;
      avatarBtn.addEventListener('click', () => {
        window.SoundFX.pop();
        const curIdx = window.AVATARS.findIndex((a) => a.id === p.avatarId);
        const nextAv = window.AVATARS[(curIdx + 1) % window.AVATARS.length];
        const prevDefault = window.AVATARS[curIdx] ? window.AVATARS[curIdx].defaultName : '';
        p.avatarId = nextAv.id;
        if (!p.name || p.name === prevDefault) {
          p.name = nextAv.defaultName;
        }
        state.lastPoppedPlayerIdx = i;
        saveConfig();
        renderSetup(true);
        state.lastPoppedPlayerIdx = -1;
      });

      const info = document.createElement('div');
      info.className = 'player-card-info';

      const top = document.createElement('div');
      top.className = 'player-card-top';
      const slot = document.createElement('span');
      slot.className = 'player-slot-label';
      slot.textContent = `Player ${i + 1}`;
      const colBtn = document.createElement('button');
      colBtn.type = 'button';
      colBtn.className = 'color-dot-btn';
      colBtn.title = 'Tap to swap color';
      colBtn.setAttribute('aria-label', `Change Player ${i + 1} color`);
      colBtn.addEventListener('click', () => {
        window.SoundFX.pop();
        const curIdx = window.PLAYER_COLORS.findIndex((c) => c.id === p.colorId);
        const nextCol = window.PLAYER_COLORS[(curIdx + 1) % window.PLAYER_COLORS.length];
        p.colorId = nextCol.id;
        saveConfig();
        renderSetup(true);
      });
      top.appendChild(slot);
      top.appendChild(colBtn);

      const input = document.createElement('input');
      input.type = 'text';
      input.className = 'player-name-input';
      input.maxLength = 14;
      input.value = p.name;
      input.placeholder = av.defaultName;
      input.setAttribute('aria-label', `Player ${i + 1} name`);
      input.addEventListener('input', () => {
        p.name = input.value.slice(0, 14);
        saveConfig();
      });

      const bottom = document.createElement('div');
      bottom.className = 'player-card-bottom';
      const hint = document.createElement('span');
      hint.className = 'tap-hint';
      hint.textContent = `${av.defaultName} \u2022 ${col.name}`;
      bottom.appendChild(hint);

      if (isTeamMode) {
        const tBtn = document.createElement('button');
        tBtn.type = 'button';
        tBtn.className = 'team-badge-btn';
        tBtn.style.setProperty('--team-color', teamObj.color);
        tBtn.textContent = teamObj.name;
        tBtn.addEventListener('click', () => {
          window.SoundFX.pop();
          p.team = (teamIdx + 1) % maxTeams;
          saveConfig();
          renderSetup(true);
        });
        bottom.appendChild(tBtn);
      }

      info.appendChild(top);
      info.appendChild(input);
      info.appendChild(bottom);

      card.appendChild(avatarBtn);
      card.appendChild(info);
      grid.appendChild(card);
    }

    requestAnimationFrame(updateAllGliders);
  }

  // ==================== MATCH LOGIC ====================
  function filteredWordPool() {
    const pack = state.config.pack;
    if (pack === 'all') return window.WORDS.slice();
    if (pack === 'easy') return window.WORDS.filter((w) => w.difficulty === 'easy');
    const byCat = window.WORDS.filter((w) => w.category === pack);
    return byCat.length >= 2 ? byCat : window.WORDS.slice();
  }

  function pickTwoWords() {
    const pool = filteredWordPool();
    let available = pool.filter((w) => !state.match.usedWordIds.has(w.id));
    if (available.length < 2) {
      state.match.usedWordIds.clear();
      available = pool.slice();
    }
    const shuffle = (arr) => arr.slice().sort(() => Math.random() - 0.5);
    const easy = shuffle(available.filter((w) => w.difficulty === 'easy'));
    const fun = shuffle(available.filter((w) => w.difficulty === 'fun'));

    let picked = [];
    if (easy.length > 0 && fun.length > 0) {
      picked = [easy[0], fun[0]];
    } else {
      picked = shuffle(available).slice(0, 2);
    }
    picked.forEach((w) => state.match.usedWordIds.add(w.id));
    return picked;
  }

  function startMatch() {
    window.SoundFX.select();
    clearConfetti();
    const players = activePlayers();
    const mode = state.config.mode;
    const totalTurns = players.length * state.config.rounds;

    const scores = {};
    const artistPts = {};
    const guessPts = {};
    players.forEach((p) => {
      scores[p.id] = 0;
      artistPts[p.id] = 0;
      guessPts[p.id] = 0;
    });

    const teamScores = {};
    if (mode === 'teams2') { teamScores[0] = 0; teamScores[1] = 0; }
    if (mode === 'teams3') { teamScores[0] = 0; teamScores[1] = 0; teamScores[2] = 0; }

    state.match = {
      players,
      mode,
      rounds: state.config.rounds,
      timerSeconds: state.config.timerSeconds,
      totalTurns,
      turnIndex: 0,
      scores,
      artistPts,
      guessPts,
      teamScores,
      usedWordIds: new Set(),
      choices: [],
      selectedWord: null,
      history: [],
      lastEarnedPlayerIds: [],
      lastEarnedTeamIds: []
    };

    showPassScreen();
  }

  function currentArtist() {
    const m = state.match;
    return m.players[m.turnIndex % m.players.length];
  }

  function showPassScreen() {
    stopTimer();
    closeAllModals();
    clearConfetti();
    const m = state.match;
    const artist = currentArtist();
    const roundNum = Math.floor(m.turnIndex / m.players.length) + 1;
    setArtistTheme(artist);

    $('pass-turn-chip').textContent = `Round ${roundNum} of ${m.rounds} \u2022 Turn ${m.turnIndex + 1} of ${m.totalTurns}`;
    $('pass-avatar').innerHTML = getAvatarById(artist.avatarId).svg;
    $('pass-title').textContent = `Pass the tablet to ${artist.name}!`;
    $('btn-pass-ready').textContent = `I'm ${artist.name} \u2014 Show My Word!`;
    setActiveScreen('pass');
  }

  function showPeekScreen() {
    window.SoundFX.select();
    const m = state.match;
    const artist = currentArtist();
    setArtistTheme(artist);
    m.choices = pickTwoWords();
    m.selectedWord = m.choices[0];

    $('peek-mini-avatar').innerHTML = getAvatarById(artist.avatarId).svg;
    $('peek-heading').textContent = `${artist.name}, pick a picture to draw!`;
    renderWordChoices(true);
    setActiveScreen('peek');
  }

  function renderWordChoices(animateFlip = false) {
    const wrap = $('word-choices');
    wrap.innerHTML = '';
    const m = state.match;
    m.choices.forEach((wordObj, idx) => {
      const card = document.createElement('button');
      card.type = 'button';
      const isSel = m.selectedWord && m.selectedWord.id === wordObj.id;
      card.className = 'word-choice-card' + (isSel ? ' selected' : '') + (animateFlip ? ' flip-in' : '');
      if (animateFlip) {
        card.style.animationDelay = `${idx * 70}ms`;
      }
      card.innerHTML = `
        <span class="selected-check" aria-hidden="true">${ICONS.check}</span>
        <span class="word-diff-badge ${wordObj.difficulty}">${wordObj.difficulty === 'easy' ? 'Easy \u2605' : 'Fun \u2605\u2605'}</span>
        <div class="word-choice-art">${wordObj.svg}</div>
        <div class="word-choice-label">${escapeHtml(wordObj.word)}</div>
      `;
      card.addEventListener('click', () => {
        window.SoundFX.pop();
        m.selectedWord = wordObj;
        renderWordChoices(false);
      });
      wrap.appendChild(card);
    });
  }

  function startDrawingTurn() {
    window.SoundFX.select();
    const m = state.match;
    const artist = currentArtist();
    if (!m.selectedWord) m.selectedWord = m.choices[0];
    setArtistTheme(artist);

    $('draw-artist-avatar').innerHTML = getAvatarById(artist.avatarId).svg;
    $('draw-artist-name').textContent = artist.name;
    $('peek-overlay-art').innerHTML = m.selectedWord.svg;
    $('peek-overlay-word').textContent = m.selectedWord.word;
    $('peek-overlay').classList.remove('visible');
    $('paused-banner').classList.remove('visible');

    state.timerPaused = false;
    state.secondsLeft = m.timerSeconds;
    updateTimerUI();
    setActiveScreen('draw');
    startTimer();
  }

  // ==================== TIMER ====================
  function startTimer() {
    stopTimer();
    if (state.match.timerSeconds === 0) return;
    state.timerHandle = setInterval(() => {
      if (state.timerPaused || state.screen !== 'draw') return;
      state.secondsLeft = Math.max(0, state.secondsLeft - 1);
      updateTimerUI();
      if (state.secondsLeft <= 10 && state.secondsLeft > 0) {
        window.SoundFX.urgentTick();
      } else if (state.secondsLeft <= 0) {
        stopTimer();
        window.SoundFX.timeUp();
        openGuesserModal('timeup');
      }
    }, 1000);
  }

  function stopTimer() {
    if (state.timerHandle) {
      clearInterval(state.timerHandle);
      state.timerHandle = null;
    }
  }

  function updateTimerUI() {
    const total = state.match ? state.match.timerSeconds : 0;
    const fill = $('timer-fill');
    const txt = $('timer-text');
    const pauseBtn = $('btn-pause-timer');

    if (total === 0) {
      fill.style.width = '100%';
      fill.className = 'timer-fill';
      txt.textContent = '\u221e';
      txt.className = 'timer-text';
      pauseBtn.disabled = true;
      pauseBtn.innerHTML = ICONS.pause;
      return;
    }

    pauseBtn.disabled = false;
    pauseBtn.innerHTML = state.timerPaused ? ICONS.play : ICONS.pause;
    const pct = Math.max(0, Math.min(100, (state.secondsLeft / total) * 100));
    fill.style.width = pct + '%';
    fill.className = 'timer-fill' + (state.secondsLeft <= 10 ? ' urgent' : pct <= 33 ? ' warn' : '');
    txt.textContent = String(state.secondsLeft);
    txt.className = 'timer-text' + (state.secondsLeft <= 10 ? ' urgent' : '');
  }

  function togglePauseTimer() {
    if (!state.match || state.match.timerSeconds === 0) return;
    window.SoundFX.pop();
    state.timerPaused = !state.timerPaused;
    $('paused-banner').classList.toggle('visible', state.timerPaused);
    updateTimerUI();
  }

  // ==================== TOOL DOCK & CRAYON TRAY SYNC ====================
  function syncToolDock(cs) {
    ['small', 'medium', 'jumbo'].forEach((sz) => {
      $(`tool-size-${sz}`).classList.toggle('active', cs.tool !== 'fill' && cs.brushSizeKey === sz);
    });

    // Dynamically tint the size dots with the active color or rainbow gradient!
    let dotBg = cs.color;
    if (cs.tool === 'rainbow') {
      dotBg = 'conic-gradient(#F43F5E, #FACC15, #10B981, #38BDF8, #8B5CF6, #F43F5E)';
    } else if (cs.tool === 'eraser') {
      dotBg = '#FFFFFF';
    }
    document.querySelectorAll('.size-dot').forEach((d) => {
      d.style.background = dotBg;
    });

    $('tool-marker').classList.toggle('active', cs.tool === 'brush');
    $('tool-glow').classList.toggle('glow-active', cs.tool === 'glow');
    $('tool-rainbow').classList.toggle('rainbow-active', cs.tool === 'rainbow');
    $('tool-fill').classList.toggle('active', cs.tool === 'fill');
    $('tool-eraser').classList.toggle('active', cs.tool === 'eraser');
    $('tool-palm').classList.toggle('palm-on', cs.palmGuard);
    $('tool-undo').disabled = !cs.canUndo;
    $('tool-redo').disabled = !cs.canRedo;

    document.querySelectorAll('#color-bar .crayon-btn').forEach((btn) => {
      btn.classList.toggle(
        'active',
        cs.tool !== 'eraser' && cs.tool !== 'rainbow' && btn.dataset.hex.toLowerCase() === cs.color.toLowerCase()
      );
    });
  }

  // ==================== GUESSER MODAL & SCORING ====================
  function openGuesserModal(reason) {
    state.guesserModalReason = reason;
    state.timerPaused = true;
    updateTimerUI();

    const m = state.match;
    const artist = currentArtist();
    const isTimeUp = reason === 'timeup';

    $('guesser-modal-title').textContent = isTimeUp ? "Time's Up! Did anyone guess it?" : 'Who guessed it?';
    if (m.mode === 'solo') {
      $('guesser-modal-sub').textContent = isTimeUp
        ? 'If someone guessed right at the buzzer, tap them!'
        : `Tap the player who guessed ${artist.name}'s picture! Both earn +1 star.`;
      $('btn-everyone-helped').textContent = 'Everyone Helped! (+1 Artist)';
    } else {
      $('guesser-modal-sub').textContent = 'Tap the team that guessed right!';
      $('btn-everyone-helped').textContent = 'Everyone Helped! (+1 Artist Team)';
    }
    $('btn-guesser-secondary').textContent = isTimeUp ? 'Show Answer (0 pts)' : 'Keep Drawing';

    const grid = $('guesser-grid');
    grid.innerHTML = '';

    if (m.mode === 'solo') {
      let idx = 0;
      m.players.forEach((p) => {
        if (p.id === artist.id) return;
        const col = getColorById(p.colorId);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'guesser-btn';
        btn.style.setProperty('--p-color', col.hex);
        btn.style.setProperty('--p-dark', col.dark);
        btn.style.setProperty('--p-soft', col.soft);
        btn.style.setProperty('--i', String(idx++));
        btn.innerHTML = `<div class="guesser-avatar">${getAvatarById(p.avatarId).svg}</div><span>${escapeHtml(p.name)}</span>`;
        btn.addEventListener('click', () => finishTurn({ type: 'player', guesser: p }));
        grid.appendChild(btn);
      });
    } else {
      const teamCount = m.mode === 'teams3' ? 3 : 2;
      for (let t = 0; t < teamCount; t++) {
        const team = TEAMS[t];
        const members = m.players.filter((p) => p.team === t).map((p) => p.name).join(', ');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'guesser-btn';
        btn.style.setProperty('--p-color', team.color);
        btn.style.setProperty('--p-dark', team.dark);
        btn.style.setProperty('--p-soft', team.soft);
        btn.style.setProperty('--i', String(t));
        btn.innerHTML = `<span style="font-size:1.2rem;">${escapeHtml(team.name)}</span><span style="font-size:0.78rem;color:var(--ink-muted);font-weight:700;font-family:var(--font-ui);">${escapeHtml(members || 'Empty')}</span>`;
        btn.addEventListener('click', () => finishTurn({ type: 'team', teamId: t }));
        grid.appendChild(btn);
      }
    }

    $('modal-guesser').classList.add('open');
  }

  function closeGuesserModal(resume) {
    $('modal-guesser').classList.remove('open');
    if (resume && state.screen === 'draw') {
      state.timerPaused = false;
      $('paused-banner').classList.remove('visible');
      updateTimerUI();
    }
  }

  function finishTurn(outcome) {
    stopTimer();
    $('modal-guesser').classList.remove('open');
    const m = state.match;
    const artist = currentArtist();
    const wordObj = m.selectedWord;
    const thumb = state.drawingCanvas.exportThumbnail(560);

    m.lastEarnedPlayerIds = [];
    m.lastEarnedTeamIds = [];

    let title = 'Great Drawing!';
    let subtitle = `Nobody guessed ${artist.name}'s picture this time.`;
    let guessedLabel = 'No guess';

    if (outcome.type === 'player') {
      window.SoundFX.correct();
      fireConfetti();
      m.scores[artist.id] += 1;
      m.scores[outcome.guesser.id] += 1;
      m.artistPts[artist.id] += 1;
      m.guessPts[outcome.guesser.id] += 1;
      m.lastEarnedPlayerIds = [artist.id, outcome.guesser.id];
      title = 'Woohoo! Nailed It!';
      subtitle = `${outcome.guesser.name} guessed ${artist.name}'s drawing! Both get +1 star!`;
      guessedLabel = outcome.guesser.name;
    } else if (outcome.type === 'team') {
      window.SoundFX.correct();
      fireConfetti();
      const t = TEAMS[outcome.teamId];
      m.teamScores[outcome.teamId] = (m.teamScores[outcome.teamId] || 0) + 1;
      m.artistPts[artist.id] += 1;
      m.lastEarnedTeamIds = [outcome.teamId];
      title = `${t.name} Scores!`;
      subtitle = `${t.name} guessed ${artist.name}'s drawing!`;
      guessedLabel = t.name;
    } else if (outcome.type === 'everyone') {
      window.SoundFX.correct();
      fireConfetti();
      if (m.mode === 'solo') {
        m.scores[artist.id] += 1;
        m.artistPts[artist.id] += 1;
        m.lastEarnedPlayerIds = [artist.id];
        title = 'Teamwork Stars!';
        subtitle = `Everyone helped guess ${artist.name}'s drawing! +1 star to ${artist.name}!`;
      } else {
        const at = TEAMS[artist.team] || TEAMS[0];
        m.teamScores[at.id] = (m.teamScores[at.id] || 0) + 1;
        m.artistPts[artist.id] += 1;
        m.lastEarnedTeamIds = [at.id];
        title = 'Teamwork Stars!';
        subtitle = `Everyone helped guess! +1 star to ${at.name}!`;
      }
      guessedLabel = 'Everyone';
    }

    m.history.push({
      turnNumber: m.turnIndex + 1,
      artistName: artist.name,
      artistAvatarId: artist.avatarId,
      guessedLabel,
      word: wordObj.word,
      thumb
    });

    $('summary-title').textContent = title;
    $('summary-subtitle').textContent = subtitle;
    $('summary-turn-chip').textContent = `Turn ${m.turnIndex + 1} of ${m.totalTurns}`;
    $('summary-drawing-img').src = thumb;
    $('summary-word-svg').innerHTML = wordObj.svg;
    $('summary-word-text').textContent = wordObj.word;

    renderSummaryScoreboard();

    const isLastTurn = m.turnIndex + 1 >= m.totalTurns;
    if (isLastTurn) {
      $('btn-next-turn').textContent = 'See Winners!';
    } else {
      const nextArtist = m.players[(m.turnIndex + 1) % m.players.length];
      $('btn-next-turn').textContent = `Next Turn: ${nextArtist.name}`;
    }

    setActiveScreen('summary');
  }

  function renderSummaryScoreboard() {
    const m = state.match;
    const list = $('summary-score-list');
    list.innerHTML = '';

    if (m.mode === 'solo') {
      $('summary-score-heading').textContent = 'Star Scoreboard';
      const sorted = m.players.slice().sort((a, b) => m.scores[b.id] - m.scores[a.id]);
      sorted.forEach((p, idx) => {
        const col = getColorById(p.colorId);
        const earned = m.lastEarnedPlayerIds.includes(p.id);
        const row = document.createElement('div');
        row.className = 'score-row' + (earned ? ' earned' : '');
        row.style.setProperty('--p-color', col.hex);
        row.style.setProperty('--p-soft', col.soft);
        row.style.setProperty('--i', String(idx));
        row.innerHTML = `
          <span class="score-rank">#${idx + 1}</span>
          <div class="score-avatar">${getAvatarById(p.avatarId).svg}</div>
          <span class="score-name">${escapeHtml(p.name)}</span>
          ${earned ? '<span class="plus-badge">+1</span>' : ''}
          <span class="star-count">${ICONS.star}${m.scores[p.id]}</span>
        `;
        list.appendChild(row);
      });
    } else {
      $('summary-score-heading').textContent = 'Team Scoreboard';
      const teamCount = m.mode === 'teams3' ? 3 : 2;
      const entries = [];
      for (let t = 0; t < teamCount; t++) {
        entries.push({ team: TEAMS[t], score: m.teamScores[t] || 0 });
      }
      entries.sort((a, b) => b.score - a.score);
      entries.forEach((e, idx) => {
        const earned = m.lastEarnedTeamIds.includes(e.team.id);
        const members = m.players.filter((p) => p.team === e.team.id).map((p) => p.name).join(', ');
        const row = document.createElement('div');
        row.className = 'score-row' + (earned ? ' earned' : '');
        row.style.setProperty('--p-color', e.team.color);
        row.style.setProperty('--p-soft', e.team.soft);
        row.style.setProperty('--i', String(idx));
        row.innerHTML = `
          <span class="score-rank">#${idx + 1}</span>
          <div style="flex:1;min-width:0;">
            <div class="score-name">${escapeHtml(e.team.name)}</div>
            <div style="font-size:0.78rem;color:var(--ink-muted);font-weight:700;">${escapeHtml(members)}</div>
          </div>
          ${earned ? '<span class="plus-badge">+1</span>' : ''}
          <span class="star-count">${ICONS.star}${e.score}</span>
        `;
        list.appendChild(row);
      });
    }
  }

  function advanceTurn() {
    window.SoundFX.select();
    const m = state.match;
    m.turnIndex += 1;
    if (m.turnIndex >= m.totalTurns) {
      showPodiumScreen();
    } else {
      showPassScreen();
    }
  }

  // ==================== PODIUM, GALLERY & LIGHTBOX ====================
  function showPodiumScreen() {
    window.SoundFX.fanfare();
    fireConfetti(true);

    const m = state.match;
    const stage = $('podium-stage');
    const ribbonsWrap = $('all-ribbons');
    stage.innerHTML = '';
    ribbonsWrap.innerHTML = '';

    if (m.mode === 'solo') {
      const sorted = m.players.slice().sort((a, b) => (m.scores[b.id] - m.scores[a.id]) || (a.id - b.id));
      const topScore = m.scores[sorted[0].id];
      const winners = sorted.filter((p) => m.scores[p.id] === topScore);
      $('podium-title').textContent = winners.length > 3
        ? `Super Tie! ${winners.length} Champions!`
        : winners.length > 1
          ? `It's a Tie! Yay ${winners.map((w) => w.name).join(' & ')}!`
          : `Hooray for ${winners[0].name}!`;
      $('podium-subtitle').textContent = winners.length > 3
        ? `Tied winners: ${winners.map((w) => w.name).join(', ')}!`
        : `${m.players.length} players finished ${m.rounds} round${m.rounds > 1 ? 's' : ''} of Doodle Party!`;

      const slots = [
        { p: sorted[1], place: 2 },
        { p: sorted[0], place: 1 },
        { p: sorted[2], place: 3 }
      ].filter((s) => s.p);

      slots.forEach(({ p, place }, i) => {
        const col = getColorById(p.colorId);
        const div = document.createElement('div');
        div.className = 'podium-col';
        div.style.setProperty('--p-color', col.hex);
        div.style.setProperty('--p-soft', col.soft);
        div.style.setProperty('--i', String(i));
        div.innerHTML = `
          ${place === 1 ? ICONS.crown : '<div style="height:24px;"></div>'}
          <div class="podium-avatar">${getAvatarById(p.avatarId).svg}</div>
          <div class="podium-name">${escapeHtml(p.name)}</div>
          <div class="podium-block place-${place}">
            <span style="font-size:1.35rem;">#${place}</span>
            <span>${m.scores[p.id]} &#9733;</span>
          </div>
        `;
        stage.appendChild(div);
      });

      const topGuesser = m.players.slice().sort((a, b) => m.guessPts[b.id] - m.guessPts[a.id])[0];
      const topArtist = m.players.slice().sort((a, b) => m.artistPts[b.id] - m.artistPts[a.id])[0];

      sorted.forEach((p, idx) => {
        const col = getColorById(p.colorId);
        let ribbon = RIBBONS[idx % RIBBONS.length];
        if (idx === 0) ribbon = 'Grand Champion';
        else if (topGuesser && p.id === topGuesser.id && m.guessPts[p.id] > 0) ribbon = 'Speedy Guesser';
        else if (topArtist && p.id === topArtist.id && m.artistPts[p.id] > 0) ribbon = 'Super Artist';

        const card = document.createElement('div');
        card.className = 'ribbon-card';
        card.style.setProperty('--p-color', col.hex);
        card.style.setProperty('--p-dark', col.dark);
        card.style.setProperty('--p-soft', col.soft);
        card.style.setProperty('--i', String(idx));
        card.innerHTML = `
          <div class="ribbon-avatar">${getAvatarById(p.avatarId).svg}</div>
          <div class="ribbon-info">
            <div class="ribbon-name">${escapeHtml(p.name)}</div>
            <div class="ribbon-title">${escapeHtml(ribbon)}</div>
          </div>
          <div class="star-count">${ICONS.star}${m.scores[p.id]}</div>
        `;
        ribbonsWrap.appendChild(card);
      });
    } else {
      const teamCount = m.mode === 'teams3' ? 3 : 2;
      const teamList = [];
      for (let t = 0; t < teamCount; t++) {
        teamList.push({ team: TEAMS[t], score: m.teamScores[t] || 0 });
      }
      teamList.sort((a, b) => b.score - a.score);
      $('podium-title').textContent = `Yay ${teamList[0].team.name}!`;
      $('podium-subtitle').textContent = 'Every artist drew amazing pictures!';

      const slots = teamCount === 3
        ? [{ e: teamList[1], place: 2 }, { e: teamList[0], place: 1 }, { e: teamList[2], place: 3 }]
        : [{ e: teamList[0], place: 1 }, { e: teamList[1], place: 2 }];

      slots.forEach(({ e, place }, i) => {
        const div = document.createElement('div');
        div.className = 'podium-col';
        div.style.setProperty('--i', String(i));
        div.innerHTML = `
          ${place === 1 ? ICONS.crown : '<div style="height:24px;"></div>'}
          <div class="podium-name">${escapeHtml(e.team.name)}</div>
          <div class="podium-block place-${place}" style="background:${e.team.color};">
            <span style="font-size:1.35rem;">#${place}</span>
            <span>${e.score} &#9733;</span>
          </div>
        `;
        stage.appendChild(div);
      });

      m.players.forEach((p, idx) => {
        const col = getColorById(p.colorId);
        const card = document.createElement('div');
        card.className = 'ribbon-card';
        card.style.setProperty('--p-color', col.hex);
        card.style.setProperty('--p-dark', col.dark);
        card.style.setProperty('--p-soft', col.soft);
        card.style.setProperty('--i', String(idx));
        card.innerHTML = `
          <div class="ribbon-avatar">${getAvatarById(p.avatarId).svg}</div>
          <div class="ribbon-info">
            <div class="ribbon-name">${escapeHtml(p.name)}</div>
            <div class="ribbon-title">${escapeHtml(TEAMS[p.team].name)} \u2022 ${RIBBONS[idx % RIBBONS.length]}</div>
          </div>
        `;
        ribbonsWrap.appendChild(card);
      });
    }

    setActiveScreen('podium');
  }

  function openGallery() {
    window.SoundFX.pop();
    clearConfetti();
    const grid = $('gallery-grid');
    grid.innerHTML = '';
    (state.match ? state.match.history : []).forEach((item) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'gallery-item';
      card.innerHTML = `
        <div class="gallery-thumb"><img src="${item.thumb}" alt="${escapeHtml(item.word)}" /></div>
        <div class="gallery-word">${escapeHtml(item.word)}</div>
        <div class="gallery-meta">By ${escapeHtml(item.artistName)} &bull; Guessed: ${escapeHtml(item.guessedLabel)}</div>
      `;
      card.addEventListener('click', () => openLightbox(item));
      grid.appendChild(card);
    });
    $('modal-gallery').classList.add('open');
  }

  function openLightbox(item) {
    window.SoundFX.pop();
    $('lightbox-img').src = item.thumb;
    $('lightbox-word').textContent = item.word;
    $('lightbox-meta').textContent = `Drawn by ${item.artistName} \u2022 Guessed by: ${item.guessedLabel}`;
    $('modal-lightbox').classList.add('open');
  }

  // ==================== MULTI-SHAPE CONFETTI ====================
  function clearConfetti() {
    state.confettiParticles = [];
    if (state.confettiAnim) {
      cancelAnimationFrame(state.confettiAnim);
      state.confettiAnim = null;
    }
    const canvas = $('confetti-canvas');
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  function drawMiniStar(ctx, r) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 === 0 ? r : r * 0.45;
      const x = Math.cos(a) * rad;
      const y = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
  }

  function fireConfetti(big = false) {
    const canvas = $('confetti-canvas');
    const ctx = canvas.getContext('2d');
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = w;
    canvas.height = h;

    const colors = ['#F43F5E', '#FACC15', '#10B981', '#38BDF8', '#8B5CF6', '#EC4899', '#FB7A26'];
    const shapes = ['rect', 'rect', 'circle', 'star'];
    const count = big ? 130 : 72;

    for (let i = 0; i < count; i++) {
      state.confettiParticles.push({
        x: w * 0.5 + (Math.random() - 0.5) * w * 0.58,
        y: -24 - Math.random() * 140,
        vx: (Math.random() - 0.5) * 7.5,
        vy: 3.2 + Math.random() * 4.8,
        size: 6 + Math.random() * 7,
        color: colors[i % colors.length],
        shape: shapes[i % shapes.length],
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.22,
        life: 165 + Math.random() * 65
      });
    }

    if (!state.confettiAnim) {
      const tick = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        state.confettiParticles = state.confettiParticles.filter((pt) => pt.life > 0 && pt.y < canvas.height + 40);
        state.confettiParticles.forEach((pt) => {
          pt.x += pt.vx;
          pt.y += pt.vy;
          pt.vy += 0.075;
          pt.vx *= 0.992;
          pt.rot += pt.vrot;
          pt.life -= 1;
          ctx.save();
          ctx.globalAlpha = Math.min(1, pt.life / 40);
          ctx.translate(pt.x, pt.y);
          ctx.rotate(pt.rot);
          ctx.fillStyle = pt.color;
          if (pt.shape === 'circle') {
            ctx.beginPath();
            ctx.arc(0, 0, pt.size * 0.45, 0, Math.PI * 2);
            ctx.fill();
          } else if (pt.shape === 'star') {
            drawMiniStar(ctx, pt.size * 0.65);
          } else {
            ctx.fillRect(-pt.size / 2, -pt.size / 3, pt.size, pt.size * 0.62);
          }
          ctx.restore();
        });
        if (state.confettiParticles.length > 0) {
          state.confettiAnim = requestAnimationFrame(tick);
        } else {
          state.confettiAnim = null;
          ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
      };
      state.confettiAnim = requestAnimationFrame(tick);
    }
  }

  // ==================== MODALS & ANDROID BACK ====================
  function closeAllModals() {
    document.querySelectorAll('.modal-backdrop').forEach((m) => m.classList.remove('open'));
  }

  function requestExitToSetup() {
    window.SoundFX.pop();
    if (state.screen === 'draw') {
      state.timerPaused = true;
      updateTimerUI();
    }
    $('modal-confirm-exit').classList.add('open');
  }

  window.handleAndroidBack = function () {
    if ($('modal-lightbox').classList.contains('open')) {
      $('modal-lightbox').classList.remove('open');
      return true;
    }
    if ($('modal-gallery').classList.contains('open')) {
      $('modal-gallery').classList.remove('open');
      return true;
    }
    if ($('modal-confirm-exit').classList.contains('open')) {
      $('modal-confirm-exit').classList.remove('open');
      if (state.screen === 'draw') {
        state.timerPaused = false;
        $('paused-banner').classList.remove('visible');
        updateTimerUI();
      }
      return true;
    }
    if ($('modal-guesser').classList.contains('open')) {
      if (state.guesserModalReason === 'guessed') {
        closeGuesserModal(true);
      }
      return true;
    }
    if (state.screen !== 'setup') {
      requestExitToSetup();
      return true;
    }
    return false;
  };

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ==================== BIND EVENTS ====================
  function bindEvents() {
    $('btn-mute').addEventListener('click', () => {
      window.SoundFX.toggleMute();
      updateMuteIcon();
    });

    $('btn-start-game').addEventListener('click', startMatch);
    $('btn-pass-ready').addEventListener('click', showPeekScreen);
    $('btn-new-cards').addEventListener('click', () => {
      window.SoundFX.pop();
      state.match.choices = pickTwoWords();
      state.match.selectedWord = state.match.choices[0];
      renderWordChoices(true);
    });
    $('btn-start-draw').addEventListener('click', startDrawingTurn);

    $('btn-pass-home').addEventListener('click', requestExitToSetup);
    $('btn-peek-home').addEventListener('click', requestExitToSetup);
    $('btn-draw-home').addEventListener('click', requestExitToSetup);

    $('btn-exit-cancel').addEventListener('click', () => {
      window.SoundFX.pop();
      $('modal-confirm-exit').classList.remove('open');
      if (state.screen === 'draw') {
        state.timerPaused = false;
        $('paused-banner').classList.remove('visible');
        updateTimerUI();
      }
    });
    $('btn-exit-confirm').addEventListener('click', () => {
      window.SoundFX.pop();
      stopTimer();
      clearConfetti();
      closeAllModals();
      setActiveScreen('setup');
      renderSetup();
    });

    $('btn-pause-timer').addEventListener('click', togglePauseTimer);
    $('btn-resume-timer').addEventListener('click', togglePauseTimer);

    // Hold-to-Peek
    const holdBtn = $('btn-hold-peek');
    const peekOverlay = $('peek-overlay');
    const showPeek = (ev) => {
      ev.preventDefault();
      peekOverlay.classList.add('visible');
    };
    const hidePeek = () => peekOverlay.classList.remove('visible');
    holdBtn.addEventListener('pointerdown', showPeek);
    holdBtn.addEventListener('pointerup', hidePeek);
    holdBtn.addEventListener('pointerleave', hidePeek);
    holdBtn.addEventListener('pointercancel', hidePeek);

    // Guessed It!
    $('btn-guessed-it').addEventListener('click', () => {
      window.SoundFX.pop();
      openGuesserModal('guessed');
    });
    $('btn-everyone-helped').addEventListener('click', () => finishTurn({ type: 'everyone' }));
    $('btn-guesser-secondary').addEventListener('click', () => {
      window.SoundFX.pop();
      if (state.guesserModalReason === 'timeup') {
        finishTurn({ type: 'none' });
      } else {
        closeGuesserModal(true);
      }
    });

    // Studio Tool Dock
    ['small', 'medium', 'jumbo'].forEach((sz) => {
      $(`tool-size-${sz}`).addEventListener('click', () => {
        window.SoundFX.pop();
        if (!['glow', 'rainbow', 'eraser'].includes(state.drawingCanvas.tool)) {
          state.drawingCanvas.setTool('brush');
        }
        state.drawingCanvas.setBrushSize(sz);
      });
    });
    $('tool-marker').addEventListener('click', () => {
      window.SoundFX.pop();
      state.drawingCanvas.setTool('brush');
    });
    $('tool-glow').addEventListener('click', () => {
      window.SoundFX.pop();
      state.drawingCanvas.setTool('glow');
    });
    $('tool-rainbow').addEventListener('click', () => {
      window.SoundFX.pop();
      state.drawingCanvas.setTool('rainbow');
    });
    $('tool-fill').addEventListener('click', () => {
      window.SoundFX.pop();
      state.drawingCanvas.setTool('fill');
    });
    $('tool-eraser').addEventListener('click', () => {
      window.SoundFX.pop();
      state.drawingCanvas.setTool('eraser');
    });
    $('tool-palm').addEventListener('click', () => {
      window.SoundFX.pop();
      state.drawingCanvas.togglePalmGuard();
    });
    $('tool-undo').addEventListener('click', () => {
      window.SoundFX.undo();
      state.drawingCanvas.undo();
    });
    $('tool-redo').addEventListener('click', () => {
      window.SoundFX.pop();
      state.drawingCanvas.redo();
    });
    $('tool-clear').addEventListener('click', () => {
      window.SoundFX.clear();
      state.drawingCanvas.clear();
    });

    // Summary, Podium, Gallery & Lightbox
    $('btn-next-turn').addEventListener('click', advanceTurn);
    $('btn-open-gallery').addEventListener('click', openGallery);
    $('btn-close-gallery').addEventListener('click', () => {
      window.SoundFX.pop();
      $('modal-gallery').classList.remove('open');
    });
    $('btn-close-lightbox').addEventListener('click', () => {
      window.SoundFX.pop();
      $('modal-lightbox').classList.remove('open');
    });
    $('modal-lightbox').addEventListener('click', (ev) => {
      if (ev.target === $('modal-lightbox')) {
        $('modal-lightbox').classList.remove('open');
      }
    });
    $('btn-play-again').addEventListener('click', startMatch);
    $('btn-change-players').addEventListener('click', () => {
      window.SoundFX.pop();
      clearConfetti();
      setActiveScreen('setup');
      renderSetup();
    });
  }

  // ==================== BOOT ====================
  document.addEventListener('DOMContentLoaded', () => {
    initStaticUI();
    bindEvents();
    renderSetup();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => updateAllGliders());
    }
  });
})();
