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

  // Small pen doodles in the corners of the six player cards.
  const DOODLES = [
    'M8 33 Q40 1 48 26 T79 24 M91 11 L94 20 104 23 94 27 90 37 87 27 77 23 87 20Z',
    'M4 37 Q40 47 39 28 C38 15 17 25 31 34 Q40 41 60 22 M57 16 102 4 74 39 70 24Z M70 24 102 4',
    'M5 36 Q24 12 37 31 T67 25 M74 32 C47 12 74 2 79 18 C94 0 109 17 74 32Z',
    'M8 35 Q10 6 43 13 T56 28 Q38 18 71 18 M90 2 74 22 85 22 79 39 101 15 88 15Z',
    'M9 30 Q25 12 38 28 Q49 39 64 25 M83 16 C66 1 60 25 76 23 C58 42 90 42 85 27 C105 40 108 15 91 19 C103 2 79 1 83 16Z',
    'M8 29 C19 7 49 40 58 19 M66 29 Q80 1 101 23 M69 34 Q80 11 100 28 M74 37 Q82 21 96 33'
  ];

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
      quickCount: 2,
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
        quickCount: [2, 3, 4, 5, 6].includes(parsed.quickCount) ? parsed.quickCount : 2,
        playerCount: Math.min(6, Math.max(2, Number(parsed.playerCount) || 6)),
        mode: ['solo', 'teams2', 'teams3'].includes(parsed.mode) ? parsed.mode : 'solo',
        timerSeconds: [0, 60, 90, 120].includes(Number(parsed.timerSeconds)) ? Number(parsed.timerSeconds) : 90,
        rounds: [1, 2, 3].includes(Number(parsed.rounds)) ? Number(parsed.rounds) : 2,
        pack: window.WORD_CATEGORIES.some(c => c.id === parsed.pack) ? parsed.pack : 'all',
        players: parsed.players.slice(0, 6).map((p, i) => ({
          id: i,
          name: (typeof p.name === 'string' && p.name.trim()) ? p.name.trim().slice(0, 14) : window.AVATARS[i].defaultName,
          avatarId: getAvatarById(p.avatarId).id,
          colorId: getColorById(p.colorId).id,
          team: Number.isInteger(p.team) && p.team >= 0 && p.team < (parsed.mode === 'teams3' ? 3 : 2) ? p.team : 0
        }))
      };
    } catch (e) {
      return fallback;
    }
  }

  const state = {
    config: loadConfig(),
    screen: 'home',
    match: null,
    practice: null,
    drawingCanvas: null,
    timerHandle: null,
    timerPaused: false,
    remainingMs: 0,
    deadline: 0,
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

  function setActiveScreen(name, { keepDrawing = false } = {}) {
    state.screen = name;
    const simple = !!(state.match?.quick || state.practice?.simple);
    $('app').classList.toggle('story', name === 'home' || (simple && name !== 'setup'));
    $('app').classList.toggle('quick', !!state.match?.quick && name !== 'home' && name !== 'setup');
    closeTools();
    document.querySelectorAll('.screen').forEach((el) => {
      const active = el.id === `screen-${name}`;
      el.classList.toggle('active', active);
      el.inert = !active;
    });
    if (name === 'setup' || name === 'home') {
      state.match = null;
      state.practice = null;
      resetAmbientOrbs();
      requestAnimationFrame(() => updateAllGliders());
    } else if (name === 'podium') {
      setAmbientOrbs('#FDE68A', '#DDD6FE', '#BAE6FD');
    } else if (name === 'draw' && !keepDrawing) {
      state.drawingCanvas.resize(false);
      state.drawingCanvas.resetBlank();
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

  function activePlayers(count) {
    return state.config.players.slice(0, count).map((p) => ({
      ...p,
      name: (p.name || '').trim() || getAvatarById(p.avatarId).defaultName
    }));
  }

  function updateMuteIcon() {
    for (const id of ['btn-mute', 'home-mute']) {
      $(id).setAttribute('aria-pressed', String(window.SoundFX.muted));
      $(id).innerHTML = window.SoundFX.muted ? ICONS.soundOff : ICONS.soundOn;
    }
  }

  function symbol(name) {
    return `<svg class="action-icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  }

  function selectCount() {
    for (const button of $('quick-count').children) {
      button.setAttribute('aria-pressed', String(Number(button.textContent) === state.config.quickCount));
    }
  }

  function initHome() {
    const colors = ['#FF5774', '#FFAA1D', '#36C594', '#4E97FF', '#A178EF', '#F967AD'];
    const angles = [-8, 5, -5, 4, -7, 6];
    $('party-logo').querySelectorAll('span').forEach((word, i) => {
      word.innerHTML = Array.from(word.textContent, (letter, j) =>
        `<b style="color:${colors[(j + i * 2) % colors.length]};transform:rotate(${angles[j]}deg)">${letter}</b>`
      ).join('');
    });
    for (let count = 2; count <= 6; count++) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = count;
      button.setAttribute('aria-label', count + ' players');
      button.addEventListener('click', () => {
        window.SoundFX.pop();
        state.config.quickCount = count;
        saveConfig();
        selectCount();
      });
      $('quick-count').appendChild(button);
    }
    selectCount();
    $('setup-home').innerHTML = ICONS.home;
    $('showcase-home').insertAdjacentHTML('afterbegin', ICONS.home);
    $('help-pick').innerHTML = window.WORDS.find(w => w.id === 'sun').svg;
  }

  function returnToMenu() {
    const home = state.match?.quick || state.practice?.simple || state.screen === 'setup';
    stopTimer();
    clearConfetti();
    closeAllModals();
    setActiveScreen(home ? 'home' : 'setup');
    if (!home) renderSetup();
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
    initHome();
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
    const missingTeam = emptyTeam();
    $('btn-start-game').disabled = !!missingTeam;
    modeHint.classList.toggle('warning', !!missingTeam);
    if (missingTeam) {
      modeHint.textContent = `Tap a team badge to add a player to ${missingTeam.name}.`;
    } else if (state.config.mode === 'solo') {
      modeHint.textContent = 'Tap an animal or color to change it. Tap a name to edit.';
    } else {
      modeHint.textContent = 'Tap a team badge to change teams. Each team needs a player.';
    }

    document.querySelectorAll('#timer-pills .pill-btn').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.timer) === state.config.timerSeconds);
    });
    document.querySelectorAll('#rounds-pills .pill-btn').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.rounds) === state.config.rounds);
    });
    $('turns-summary').textContent = `${state.config.playerCount * state.config.rounds} turns`;
    $('pack-select').value = state.config.pack;
    document.querySelectorAll('.segmented button').forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.classList.contains('active')));
    });

    const grid = $('players-grid');
    grid.innerHTML = '';
    const count = state.config.playerCount;
    grid.dataset.count = String(count);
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
        tBtn.setAttribute('aria-label', 'Player ' + (i + 1) + ', ' + teamObj.name + '. Tap to change team.');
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

      card.innerHTML = `<svg class="card-doodle" viewBox="0 0 110 46" aria-hidden="true">
        <path d="${DOODLES[i]}" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`;
      card.appendChild(avatarBtn);
      card.appendChild(info);
      grid.appendChild(card);
    }

    requestAnimationFrame(updateAllGliders);
  }

  // ==================== MATCH LOGIC ====================
  function filteredWordPool(pack) {
    if (pack === 'all') return window.WORDS.slice();
    if (pack === 'easy') return window.WORDS.filter((w) => w.difficulty === 'easy');
    const byCat = window.WORDS.filter((w) => w.category === pack);
    return byCat.length >= 2 ? byCat : window.WORDS.slice();
  }

  function emptyTeam() {
    const { mode, players, playerCount } = state.config;
    if (mode === 'solo') return null;
    return TEAMS.slice(0, mode === 'teams3' ? 3 : 2)
      .find(team => !players.slice(0, playerCount).some(p => p.team === team.id));
  }

  // Finish each pack before recycling it, even when an odd card is left.
  function dealCards(deck, count) {
    const pool = filteredWordPool(deck.quick ? 'easy' : state.config.pack);
    const picked = [];
    for (let i = 0; i < count; i++) {
      let available = pool.filter(w => !deck.usedWordIds.has(w.id));
      if (!available.length) {
        deck.usedWordIds.clear();
        available = pool.filter(w => !picked.includes(w));
      }
      const fresh = available.filter(w => !deck.choices.includes(w));
      if (fresh.length) available = fresh;
      if (count === 2) {
        const preferred = available.filter(w => i === 0
          ? w.difficulty === 'easy' : w.difficulty !== picked[0].difficulty);
        if (preferred.length) available = preferred;
      }
      const word = available[Math.floor(Math.random() * available.length)];
      deck.usedWordIds.add(word.id);
      picked.push(word);
    }
    deck.choices = picked;
    deck.selectedWord = picked[0];
  }

  function setGuideVisible(visible) {
    $('trace-guide').hidden = !visible;
    $('btn-guide').textContent = visible ? 'Hide Guide' : 'Show Guide';
    $('btn-guide').setAttribute('aria-pressed', String(visible));
  }

  function nextGuide() {
    dealCards(state.practice, 1);
    const picture = state.practice.selectedWord;
    $('trace-guide').innerHTML = picture.svg;
    $('draw-artist-name').textContent = picture.word;
    $('draw-artist-avatar').innerHTML = picture.svg;
    setGuideVisible(true);
  }

  function startPractice() {
    window.SoundFX.select();
    state.practice = { simple: state.screen === 'home', usedWordIds: new Set(), choices: [] };
    $('screen-draw').classList.add('practice');
    $('paused-banner').classList.remove('visible');
    $('peek-overlay').classList.remove('visible');
    nextGuide();
    setActiveScreen('draw');
  }

  function startMatch(quick = false) {
    if (!quick && emptyTeam()) return;
    window.SoundFX.select();
    clearConfetti();
    const players = activePlayers(quick ? state.config.quickCount : state.config.playerCount);
    const mode = quick ? 'solo' : state.config.mode;
    const rounds = quick ? 1 : state.config.rounds;
    const totalTurns = players.length * rounds;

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
      quick,
      rounds,
      timerSeconds: quick ? 0 : state.config.timerSeconds,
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

    $('pass-turn-chip').textContent = m.quick
      ? `Turn ${m.turnIndex + 1} of ${m.totalTurns}`
      : `Round ${roundNum} of ${m.rounds} • Turn ${m.turnIndex + 1} of ${m.totalTurns}`;
    $('pass-avatar').innerHTML = getAvatarById(artist.avatarId).svg;
    $('pass-title').textContent = m.quick ? `${artist.name}'s turn!` : `Pass the tablet to ${artist.name}!`;
    $('btn-pass-ready').innerHTML = `I'm ready! ${symbol('arrow')}`;
    setActiveScreen('pass');
  }

  function showPeekScreen() {
    window.SoundFX.select();
    const m = state.match;
    const artist = currentArtist();
    setArtistTheme(artist);
    dealCards(m, 2);

    $('peek-mini-avatar').innerHTML = getAvatarById(artist.avatarId).svg;
    $('peek-heading').textContent = m.quick ? 'Tap a picture to draw!' : `${artist.name}, pick a picture to draw!`;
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
      const isSel = !m.quick && m.selectedWord && m.selectedWord.id === wordObj.id;
      if (!m.quick) card.setAttribute('aria-pressed', String(isSel));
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
        m.selectedWord = wordObj;
        if (m.quick) {
          startDrawingTurn();
        } else {
          window.SoundFX.pop();
          renderWordChoices(false);
        }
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

    $('screen-draw').classList.remove('practice');
    setGuideVisible(false);
    $('draw-artist-avatar').innerHTML = getAvatarById(artist.avatarId).svg;
    $('draw-artist-name').textContent = artist.name;
    $('btn-guessed-it').querySelector('span').textContent = m.quick ? 'Done!' : 'Guessed it!';
    $('peek-overlay-art').innerHTML = m.selectedWord.svg;
    $('peek-overlay-word').textContent = m.selectedWord.word;
    $('peek-overlay').classList.remove('visible');
    $('paused-banner').classList.remove('visible');

    state.timerPaused = false;
    state.remainingMs = m.timerSeconds * 1000;
    state.secondsLeft = m.timerSeconds;
    updateTimerUI();
    setActiveScreen('draw');
    startTimer();
  }

  // ==================== TIMER ====================
  function startTimer() {
    if (state.timerHandle !== null || state.timerPaused || !state.match ||
        !state.match.timerSeconds || state.screen !== 'draw' ||
        document.querySelector('.modal-backdrop.open')) return;
    state.deadline = performance.now() + state.remainingMs;
    function tick() {
      state.remainingMs = Math.max(0, state.deadline - performance.now());
      const seconds = Math.ceil(state.remainingMs / 1000);
      if (seconds !== state.secondsLeft) {
        state.secondsLeft = seconds;
        updateTimerUI();
        if (seconds > 0 && seconds <= 10) window.SoundFX.urgentTick();
      }
      if (!seconds) {
        state.timerHandle = null;
        window.SoundFX.timeUp();
        openGuesserModal('timeup');
        return;
      }
      state.timerHandle = setTimeout(tick, state.remainingMs - (seconds - 1) * 1000);
    }
    tick();
  }

  function stopTimer() {
    if (state.timerHandle !== null) {
      clearTimeout(state.timerHandle);
      state.timerHandle = null;
      state.remainingMs = Math.max(0, state.deadline - performance.now());
    }
  }

  function interruptDrawing() {
    $('peek-overlay').classList.remove('visible');
    state.drawingCanvas.finishStroke();
    stopTimer();
  }

  function setPaused(paused) {
    state.timerPaused = paused;
    $('paused-banner').classList.toggle('visible', paused);
    if (paused) interruptDrawing();
    else startTimer();
    updateTimerUI();
  }

  // Android can suspend the WebView without delivering a pointer-up event.
  window.pauseDoodleParty = function () {
    if (state.screen !== 'draw') return;
    interruptDrawing();
    if (state.match?.timerSeconds && state.secondsLeft > 0) setPaused(true);
  };

  function updateTimerUI() {
    const total = state.match ? state.match.timerSeconds : 0;
    const fill = $('timer-fill');
    const txt = $('timer-text');
    const pauseBtn = $('btn-pause-timer');
    pauseBtn.title = state.timerPaused ? 'Resume Timer' : 'Pause Timer';
    pauseBtn.setAttribute('aria-label', pauseBtn.title);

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
    setPaused(!state.timerPaused);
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
    $('tool-palm').setAttribute('aria-pressed', String(cs.palmGuard));
    for (const btn of document.querySelectorAll('.tool-dock .tool-btn:not(#tool-more, #tool-palm, #tool-undo, #tool-redo, #tool-clear)')) {
      btn.setAttribute('aria-pressed', String(btn.matches('.active, .glow-active, .rainbow-active')));
    }
    $('tool-more').classList.toggle('active', ['glow', 'fill'].includes(cs.tool));
    $('tool-undo').disabled = !cs.canUndo;
    $('tool-redo').disabled = !cs.canRedo;

    document.querySelectorAll('#color-bar .crayon-btn').forEach((btn) => {
      btn.classList.toggle(
        'active',
        cs.tool !== 'eraser' && cs.tool !== 'rainbow' && btn.dataset.hex.toLowerCase() === cs.color.toLowerCase()
      );
      btn.setAttribute('aria-pressed', String(btn.classList.contains('active')));
    });
  }

  // ==================== GUESSER MODAL & SCORING ====================
  function openGuesserModal(reason) {
    state.guesserModalReason = reason;
    interruptDrawing();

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
    $('btn-no-guess').textContent = isTimeUp ? 'Show Answer (0 stars)' : 'No Guess (0 stars)';
    $('btn-guesser-secondary').hidden = isTimeUp;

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

  function closeGuesserModal() {
    $('modal-guesser').classList.remove('open');
    startTimer();
  }

  function finishTurn(outcome) {
    if (state.screen !== 'draw' || !state.match) return;
    if (!state.match.quick && !$('modal-guesser').classList.contains('open')) return;
    interruptDrawing();
    $('modal-guesser').classList.remove('open');
    const m = state.match;
    const artist = currentArtist();
    const wordObj = m.selectedWord;
    const thumb = state.drawingCanvas.exportThumbnail(560);

    m.lastEarnedPlayerIds = [];
    m.lastEarnedTeamIds = [];

    let title = 'Great Drawing!';
    let subtitle = `Nobody guessed ${artist.name}'s picture this time.`;
    let guessedLabel = '';

    if (m.quick) {
      title = `${artist.name} drew a picture!`;
      subtitle = '';
      window.SoundFX.correct();
      fireConfetti();
    } else if (outcome.type === 'player') {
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

    // A child can reopen the picture and finish the same turn again.
    m.history[m.turnIndex] = {
      turnNumber: m.turnIndex + 1,
      artistName: artist.name,
      artistAvatarId: artist.avatarId,
      guessedLabel,
      word: wordObj.word,
      thumb
    };

    $('summary-title').textContent = title;
    $('summary-subtitle').textContent = subtitle;
    $('summary-turn-chip').textContent = `Turn ${m.turnIndex + 1} of ${m.totalTurns}`;
    $('summary-drawing-img').src = thumb;
    $('summary-word-svg').innerHTML = wordObj.svg;
    $('summary-word-text').textContent = wordObj.word;

    if (!m.quick) renderSummaryScoreboard();

    const isLastTurn = m.turnIndex + 1 >= m.totalTurns;
    if (m.quick) {
      const next = m.players[m.turnIndex + 1];
      $('btn-next-turn').innerHTML = isLastTurn
        ? `${symbol('star')} Our pictures`
        : `<span class="next-friend">${getAvatarById(next.avatarId).svg}</span>Next up, ${escapeHtml(next.name)}! ${symbol('arrow')}`;
    } else if (isLastTurn) {
      $('btn-next-turn').textContent = 'See Winners!';
    } else {
      const nextArtist = m.players[(m.turnIndex + 1) % m.players.length];
      $('btn-next-turn').textContent = `Next Turn: ${nextArtist.name}`;
    }

    setActiveScreen('summary');
  }

  function standings(scores) {
    const entries = Object.entries(scores).map(([id, score]) => ({ id: Number(id), score }));
    entries.sort((a, b) => b.score - a.score);
    entries.forEach((entry, i) => {
      const previous = entries[i - 1];
      entry.place = previous?.score === entry.score ? previous.place : i + 1;
    });
    return entries;
  }

  function podiumEntries(entries) {
    const podium = entries.filter(e => e.place <= 3);
    // Put a single winner at center when there are three podium columns.
    if (podium.length === 3 && podium[1].place > 1) {
      return [podium[1], podium[0], podium[2]];
    }
    return podium;
  }

  function renderSummaryScoreboard() {
    const m = state.match;
    const list = $('summary-score-list');
    list.innerHTML = '';

    if (m.mode === 'solo') {
      $('summary-score-heading').textContent = 'Star Scoreboard';
      standings(m.scores).forEach(({ id, place }, idx) => {
        const p = m.players[id];
        const col = getColorById(p.colorId);
        const earned = m.lastEarnedPlayerIds.includes(p.id);
        const row = document.createElement('div');
        row.className = 'score-row' + (earned ? ' earned' : '');
        row.style.setProperty('--p-color', col.hex);
        row.style.setProperty('--p-soft', col.soft);
        row.style.setProperty('--i', String(idx));
        row.innerHTML = `
          <span class="score-rank">#${place}</span>
          <div class="score-avatar">${getAvatarById(p.avatarId).svg}</div>
          <span class="score-name">${escapeHtml(p.name)}</span>
          ${earned ? '<span class="plus-badge">+1</span>' : ''}
          <span class="star-count">${ICONS.star}${m.scores[p.id]}</span>
        `;
        list.appendChild(row);
      });
    } else {
      $('summary-score-heading').textContent = 'Team Scoreboard';
      standings(m.teamScores).forEach(({ id, score, place }, idx) => {
        const e = { team: TEAMS[id], score };
        const earned = m.lastEarnedTeamIds.includes(e.team.id);
        const members = m.players.filter((p) => p.team === e.team.id).map((p) => p.name).join(', ');
        const row = document.createElement('div');
        row.className = 'score-row' + (earned ? ' earned' : '');
        row.style.setProperty('--p-color', e.team.color);
        row.style.setProperty('--p-soft', e.team.soft);
        row.style.setProperty('--i', String(idx));
        row.innerHTML = `
          <span class="score-rank">#${place}</span>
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
      if (m.quick) {
        window.SoundFX.fanfare();
        fillGallery($('showcase-grid'));
        setActiveScreen('showcase');
        fireConfetti(true);
      } else {
        showPodiumScreen();
      }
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
      const sorted = standings(m.scores);
      const winners = sorted.filter(e => e.place === 1).map(e => m.players[e.id]);
      $('podium-title').textContent = winners.length > 3
        ? `Super Tie! ${winners.length} Champions!`
        : winners.length > 1
          ? `It's a Tie! Yay ${winners.map((w) => w.name).join(' & ')}!`
          : `Hooray for ${winners[0].name}!`;
      $('podium-subtitle').textContent = winners.length > 3
        ? `Tied winners: ${winners.map((w) => w.name).join(', ')}!`
        : `${m.players.length} players finished ${m.rounds} round${m.rounds > 1 ? 's' : ''} of Doodle Party!`;

      podiumEntries(sorted).forEach(({ id, place }, i) => {
        const p = m.players[id];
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

      sorted.forEach(({ id, place }, idx) => {
        const p = m.players[id];
        const col = getColorById(p.colorId);
        let ribbon = RIBBONS[idx % RIBBONS.length];
        if (place === 1) ribbon = 'Grand Champion';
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
      const teamList = standings(m.teamScores);
      const winners = teamList.filter(e => e.place === 1).map(e => TEAMS[e.id].name);
      $('podium-title').textContent = winners.length > 1
        ? `It's a Tie! ${winners.join(' & ')}!`
        : `Yay ${winners[0]}!`;
      $('podium-subtitle').textContent = 'Every artist drew amazing pictures!';

      podiumEntries(teamList).forEach(({ id, place, score }, i) => {
        const team = TEAMS[id];
        const div = document.createElement('div');
        div.className = 'podium-col';
        div.style.setProperty('--i', String(i));
        div.innerHTML = `
          ${place === 1 ? ICONS.crown : '<div style="height:24px;"></div>'}
          <div class="podium-name">${escapeHtml(team.name)}</div>
          <div class="podium-block place-${place}" style="background:${team.color};">
            <span style="font-size:1.35rem;">#${place}</span>
            <span>${score} &#9733;</span>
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
            <div class="ribbon-title">${escapeHtml(TEAMS[p.team].name)} \u2022 ${m.teamScores[p.team] === teamList[0].score ? 'Champion' : 'Super Artist'}</div>
          </div>
        `;
        ribbonsWrap.appendChild(card);
      });
    }

    stage.classList.toggle('crowded', stage.childElementCount > 3);
    stage.classList.toggle('teams', m.mode !== 'solo');
    setActiveScreen('podium');
  }

  function openGallery() {
    window.SoundFX.pop();
    clearConfetti();
    fillGallery($('gallery-grid'));
    $('modal-gallery').classList.add('open');
  }

  function fillGallery(grid) {
    grid.innerHTML = '';
    state.match.history.forEach((item) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'gallery-item';
      const avatar = state.match.quick
        ? `<span class="gallery-avatar" aria-hidden="true">${getAvatarById(item.artistAvatarId).svg}</span>` : 'By ';
      card.innerHTML = `
        <div class="gallery-thumb"><img src="${item.thumb}" alt="${escapeHtml(item.word)}" /></div>
        <div class="gallery-word">${escapeHtml(item.word)}</div>
        <div class="gallery-meta">${avatar}${escapeHtml(item.artistName)}${item.guessedLabel ? ' • Guessed by ' + escapeHtml(item.guessedLabel) : ''}</div>
      `;
      card.addEventListener('click', () => openLightbox(item));
      grid.appendChild(card);
    });
  }

  function openLightbox(item) {
    window.SoundFX.pop();
    $('lightbox-img').src = item.thumb;
    $('lightbox-word').textContent = item.word;
    $('lightbox-meta').textContent = `Drawn by ${item.artistName}` +
      (item.guessedLabel ? ` • Guessed by ${item.guessedLabel}` : '');
    $('btn-close-lightbox').textContent = state.match.quick ? 'All pictures' : 'Back to Gallery';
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
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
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
  function keepDrawing() {
    if (!state.match?.quick || state.screen !== 'summary') return;
    clearConfetti();
    setActiveScreen('draw', { keepDrawing: true });
  }

  function closeTools() {
    $('tool-more').setAttribute('aria-expanded', 'false');
    $('screen-draw').classList.remove('tools-open');
  }

  function closeAllModals() {
    document.querySelectorAll('.modal-backdrop').forEach((m) => m.classList.remove('open'));
  }

  function requestExitToSetup() {
    window.SoundFX.pop();
    if (state.screen === 'draw') interruptDrawing();
    const home = state.match?.quick || state.practice?.simple;
    $('exit-modal-title').textContent = home ? 'Go home?' : 'Go back to Setup?';
    $('btn-exit-confirm').textContent = home ? 'Go home' : 'Back to Setup';
    $('exit-message').textContent = state.match?.quick ? 'This will clear your pictures.' : state.practice
      ? 'Leaving Free Draw will clear your picture.'
      : 'The current game scores will be cleared.';
    $('modal-confirm-exit').classList.add('open');
  }

  window.handleAndroidBack = function () {
    if ($('modal-help').classList.contains('open')) {
      $('modal-help').classList.remove('open');
      return true;
    }
    if ($('screen-draw').classList.contains('tools-open')) {
      closeTools();
      return true;
    }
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
      startTimer();
      return true;
    }
    if ($('modal-guesser').classList.contains('open')) {
      if (state.guesserModalReason === 'guessed') {
        closeGuesserModal();
      }
      return true;
    }
    if (state.screen === 'summary' && state.match?.quick) {
      keepDrawing();
      return true;
    }
    if (state.screen === 'setup') {
      returnToMenu();
      return true;
    }
    if (state.screen !== 'home') {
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
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) window.pauseDoodleParty();
    });
    window.addEventListener('blur', window.pauseDoodleParty);
    for (const id of ['btn-mute', 'home-mute']) {
      $(id).addEventListener('click', () => {
        window.SoundFX.toggleMute();
        updateMuteIcon();
      });
    }
    $('home-options').addEventListener('click', () => {
      window.SoundFX.pop();
      setActiveScreen('setup');
      renderSetup();
    });
    $('setup-home').addEventListener('click', returnToMenu);
    $('home-help').addEventListener('click', () => {
      window.SoundFX.pop();
      $('modal-help').classList.add('open');
    });
    $('help-close').addEventListener('click', () => $('modal-help').classList.remove('open'));
    for (const id of ['btn-quick', 'quick-again']) {
      $(id).addEventListener('click', () => startMatch(true));
    }
    $('btn-keep-drawing').addEventListener('click', keepDrawing);
    $('showcase-home').addEventListener('click', returnToMenu);
    $('home-free').addEventListener('click', startPractice);
    $('tool-more').addEventListener('click', () => {
      window.SoundFX.pop();
      const open = $('screen-draw').classList.toggle('tools-open');
      $('tool-more').setAttribute('aria-expanded', String(open));
    });
    $('tool-dismiss').addEventListener('click', closeTools);
    document.querySelector('.tool-dock').addEventListener('click', ev => {
      if (ev.target.closest('button:not(#tool-more)')) closeTools();
    });
    $('btn-free-draw').addEventListener('click', startPractice);
    $('btn-guide').addEventListener('click', () => {
      window.SoundFX.pop();
      setGuideVisible($('trace-guide').hidden);
    });
    $('btn-new-guide').addEventListener('click', () => {
      window.SoundFX.pop();
      nextGuide();
    });
    $('btn-start-game').addEventListener('click', () => startMatch());
    $('btn-pass-ready').addEventListener('click', showPeekScreen);
    $('btn-new-cards').addEventListener('click', () => {
      window.SoundFX.pop();
      dealCards(state.match, 2);
      renderWordChoices(true);
    });
    $('btn-start-draw').addEventListener('click', startDrawingTurn);

    $('btn-pass-home').addEventListener('click', requestExitToSetup);
    $('btn-peek-home').addEventListener('click', requestExitToSetup);
    $('btn-draw-home').addEventListener('click', requestExitToSetup);

    $('btn-exit-cancel').addEventListener('click', () => {
      window.SoundFX.pop();
      $('modal-confirm-exit').classList.remove('open');
      startTimer();
    });
    $('btn-exit-confirm').addEventListener('click', () => {
      window.SoundFX.pop();
      returnToMenu();
    });

    $('btn-pause-timer').addEventListener('click', togglePauseTimer);
    $('btn-resume-timer').addEventListener('click', togglePauseTimer);

    // Hold-to-Peek
    const holdBtn = $('btn-hold-peek');
    const peekOverlay = $('peek-overlay');
    const showPeek = (ev) => {
      ev.preventDefault();
      if (!state.timerPaused && state.match) peekOverlay.classList.add('visible');
    };
    const hidePeek = () => peekOverlay.classList.remove('visible');
    holdBtn.addEventListener('pointerdown', showPeek);
    holdBtn.addEventListener('pointerup', hidePeek);
    holdBtn.addEventListener('pointerleave', hidePeek);
    holdBtn.addEventListener('pointercancel', hidePeek);
    holdBtn.addEventListener('lostpointercapture', hidePeek);

    // Guessed It!
    $('btn-guessed-it').addEventListener('click', () => {
      window.SoundFX.pop();
      if (state.match?.quick) finishTurn({ type: 'picture' });
      else openGuesserModal('guessed');
    });
    $('btn-everyone-helped').addEventListener('click', () => finishTurn({ type: 'everyone' }));
    $('btn-no-guess').addEventListener('click', () => finishTurn({ type: 'none' }));
    $('btn-guesser-secondary').addEventListener('click', () => {
      window.SoundFX.pop();
      closeGuesserModal();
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
    $('btn-play-again').addEventListener('click', () => startMatch());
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
    setActiveScreen('home');
    renderSetup();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => updateAllGliders());
    }
  });
})();
