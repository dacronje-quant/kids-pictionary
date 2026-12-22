/* Doodle Party game flow.
   Home > Who's playing? > Whose turn? > Pick a picture > Draw > Who guessed it? > Hooray! > Winners > Gallery */
(function () {
  const CONFIG_KEY = 'doodle_party_config_v1'; // Same key as v1.x, so saved names and settings carry over.
  const SEEN_KEY = 'doodle_party_seen_v1';
  const TEAMS = [
    { id: 0, name: 'Team Sun',  color: '#FFC02E', dark: '#A86A00', soft: '#FFF0C4' },
    { id: 1, name: 'Team Star', color: '#3FB4F4', dark: '#0B73B3', soft: '#D9F0FF' },
    { id: 2, name: 'Team Moon', color: '#9F7BF2', dark: '#6A3FCB', soft: '#EAE1FF' }
  ];
  const { AVATARS, PLAYER_COLORS, WORDS, WORD_CATEGORIES, SoundFX, Voice, FX, drawAnimal } = window;
  const $ = (id) => document.getElementById(id);
  const icon = (name, cls = '') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const wait = (ms) => new Promise((done) => setTimeout(done, FX.motion ? ms : 0));
  const escapeHtml = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const avatar = (id) => AVATARS.find((a) => a.id === id) || AVATARS[0];
  const colorOf = (p) => PLAYER_COLORS.find((c) => c.id === p.colorId) || PLAYER_COLORS[0];
  const maxTeams = (mode) => (mode === 'teams3' ? 3 : mode === 'teams2' ? 2 : 0);

  const ROUNDS = [1, 2, 3, 4, 5, 10];

  // ==================== SAVED SETTINGS ====================
  function loadConfig() {
    const fresh = {
      playerCount: 4, quickCount: 2, quickLevel: 1, mode: 'solo', timerSeconds: 0, rounds: 1,
      off: [], level: 0, stars: true,
      players: AVATARS.slice(0, 6).map((a, i) => ({
        id: i, name: a.defaultName, avatarId: a.id, team: i % 2,
        colorId: ['coral', 'sky', 'mint', 'sunny', 'grape', 'peach'][i]
      }))
    };
    let old = null;
    try { old = JSON.parse(localStorage.getItem(CONFIG_KEY)); } catch (e) {}
    if (!old || !Array.isArray(old.players) || old.players.length < 6) return fresh;
    const oneOf = (value, list, fallback) => (list.includes(value) ? value : fallback);
    // v1.x had an "Easy Kids" pack and two packs that have since been split up.
    const moved = { easy: 'all', things: 'home', magic: 'fantasy' }[old.pack] || old.pack;
    // Up to v2.0 one pack was chosen. Now any picture can be switched off. The old Shapes pack is gone and means all.
    const onePack = WORD_CATEGORIES.some((c) => c.id === moved && c.id !== 'all');
    const off = Array.isArray(old.off) ? WORDS.filter((w) => old.off.includes(w.id))
      : onePack ? WORDS.filter((w) => w.category !== moved) : [];
    const mode = oneOf(old.mode, ['solo', 'teams2', 'teams3'], 'solo');
    return {
      playerCount: oneOf(Number(old.playerCount), [2, 3, 4, 5, 6], 6),
      quickCount: oneOf(old.quickCount, [2, 3, 4, 5, 6], 2),
      quickLevel: oneOf(old.quickLevel, [1, 2, 3], 1),
      mode,
      timerSeconds: oneOf(Number(old.timerSeconds), [0, 60, 90, 120], 90),
      rounds: oneOf(Number(old.rounds), ROUNDS, 2),
      off: off.map((w) => w.id),
      level: oneOf(old.level, [0, 1, 2, 3], old.pack === 'easy' ? 1 : 0),
      stars: old.stars !== false,
      players: old.players.slice(0, 6).map((p, i) => ({
        id: i,
        name: typeof p.name === 'string' && p.name.trim() ? p.name.trim().slice(0, 14) : avatar(p.avatarId).defaultName,
        avatarId: avatar(p.avatarId).id,
        colorId: colorOf(p).id,
        team: Number.isInteger(p.team) && p.team >= 0 && p.team < (maxTeams(mode) || 2) ? p.team : 0
      }))
    };
  }

  const cfg = loadConfig();
  function save() {
    try { localStorage.setItem(CONFIG_KEY, JSON.stringify(cfg)); } catch (e) {}
  }

  const state = {
    screen: null, match: null, practice: null, board: null,
    timer: null, paused: false, remainingMs: 0, deadline: 0, seconds: 0, timeUp: false,
    scene: 0, onYes: null, pack: 'animals', peekTimer: null
  };

  // ==================== CLUES ====================
  // Pictures already shown are remembered between games, so none repeats until its set is used up.
  let seen = new Set();
  try { seen = new Set(JSON.parse(localStorage.getItem(SEEN_KEY)) || []); } catch (e) {}

  const FEWEST = 4; // Two cards to choose from, and two more for New pictures.
  const isOn = (w) => !cfg.off.includes(w.id);
  const inPack = (pack) => (pack === 'all' ? WORDS : WORDS.filter((w) => w.category === pack));

  // Switches a whole pack off if all of it is on, and otherwise on.
  function togglePack(pack) {
    const words = inPack(pack);
    const ids = words.map((w) => w.id);
    const allOn = words.every(isOn);
    cfg.off = cfg.off.filter((id) => !ids.includes(id));
    if (allOn) cfg.off.push(...ids);
  }

  function clueSet(level) {
    const chosen = WORDS.filter(isOn);
    const all = chosen.length >= FEWEST ? chosen : WORDS;
    const some = level ? all.filter((w) => w.level === level) : all;
    return some.length >= FEWEST ? some : all;
  }

  function deal(count, level, avoid = []) {
    const pool = clueSet(level);
    const cards = [];
    for (let i = 0; i < count; i++) {
      let left = pool.filter((w) => !seen.has(w.id));
      if (!left.length) {
        pool.forEach((w) => seen.delete(w.id));
        left = pool.filter((w) => !cards.includes(w) && !avoid.includes(w));
      }
      if (count === 2 && !level) {
        // In a mixed set, offer one easier and one trickier picture.
        const mixed = left.filter((w) => (i ? w.level > cards[0].level : w.level === 1));
        if (mixed.length) left = mixed;
      }
      const card = pick(left);
      seen.add(card.id);
      cards.push(card);
    }
    try { localStorage.setItem(SEEN_KEY, JSON.stringify([...seen])); } catch (e) {}
    return cards;
  }

  // ==================== SCREENS ====================
  const SCENES = { home: 'day', players: 'day', setup: 'day', pictures: 'day', pass: 'artist', pick: 'night', draw: 'draw', guess: 'day', cheer: 'gold', podium: 'gold', gallery: 'day' };

  function show(name) {
    const changed = state.screen !== name;
    state.screen = name;
    state.scene += 1; // Anything still animating for the old screen checks this and stops.
    $('app').dataset.scene = SCENES[name];
    $('app').dataset.screen = name;
    hidePeek();
    openMore(false);
    closeModals();
    for (const el of document.querySelectorAll('.screen')) {
      const active = el.id === 'screen-' + name;
      el.classList.toggle('active', active);
      el.inert = !active;
    }
    if (changed) hush();
  }

  // Children often double tap. Ignore touches for a moment while a new screen arrives.
  let hushTimer = null;
  function hush() {
    document.body.classList.add('hush');
    clearTimeout(hushTimer);
    hushTimer = setTimeout(() => document.body.classList.remove('hush'), 420);
  }

  function setTheme(color) {
    const root = document.documentElement.style;
    root.setProperty('--who', color.hex || color.color);
    root.setProperty('--who-dark', color.dark);
    root.setProperty('--who-soft', color.soft);
  }

  function goHome() {
    stopTimer();
    FX.clear();
    Voice.stop();
    state.match = null;
    state.practice = null;
    show('home');
  }

  // ==================== POP-UPS ====================
  function openModal(id) {
    $(id).classList.add('open');
    $('app').inert = true;
    hush();
  }
  function closeModals() {
    document.querySelectorAll('.modal.open').forEach((m) => m.classList.remove('open'));
    $('app').inert = false;
  }
  function dismissModal() {
    closeModals();
    startTimer();
  }

  function ask({ art, title, line = '', no, yes, onYes }) {
    SoundFX.pop();
    interruptDrawing();
    $('ask-art').innerHTML = art;
    $('ask-title').textContent = title;
    $('ask-line').textContent = line;
    $('ask-no').innerHTML = no;
    $('ask-yes').innerHTML = yes;
    state.onYes = onYes;
    openModal('modal-ask');
    Voice.say(title);
  }

  function askToLeave() {
    const m = state.match;
    const done = state.screen === 'podium' || state.screen === 'gallery';
    if (state.practice && !state.board.getState().canUndo) return goHome();
    ask({
      art: m ? face(m.players[m.turn % m.players.length], 'happy') : drawAnimal('cat'),
      title: done || state.practice ? 'All done?' : 'Stop playing?',
      line: state.practice ? 'Going home wipes your drawing.' : done ? 'Going home puts the pictures away.' : 'This game will end.',
      no: state.practice ? `${icon('pencil')}Keep drawing` : done ? `${icon('back')}Not yet` : `${icon('play')}Keep playing`,
      yes: `${icon('home')}Go home`,
      onYes: goHome
    });
  }

  // ==================== ANIMALS ====================
  const shirt = (p) => (state.match && state.match.teams ? TEAMS[p.team].color : colorOf(p).hex);
  const face = (p, mood = 'happy') => drawAnimal(p.avatarId, { mood, shirt: shirt(p) });
  const body = (p, mood, pose, more = {}) => drawAnimal(p.avatarId, { mood, pose, shirt: shirt(p), full: true, live: true, ...more });

  // Give a player the next animal nobody else has.
  function nextAnimal(p) {
    const taken = cfg.players.filter((q) => q !== p).map((q) => q.avatarId);
    const from = AVATARS.findIndex((a) => a.id === p.avatarId);
    for (let i = 1; i <= AVATARS.length; i++) {
      const next = AVATARS[(from + i) % AVATARS.length];
      if (taken.includes(next.id)) continue;
      if (!p.name || p.name === avatar(p.avatarId).defaultName) p.name = next.defaultName;
      p.avatarId = next.id;
      break;
    }
    save();
  }

  function choices(id, list, current, onPick) {
    const wrap = $(id);
    wrap.replaceChildren(...list.map(({ value, html, label, disabled }) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.innerHTML = html;
      b.dataset.value = value;
      b.disabled = !!disabled;
      if (label) b.setAttribute('aria-label', label);
      b.setAttribute('aria-pressed', String(value === current));
      b.addEventListener('click', () => {
        SoundFX.pop();
        onPick(value);
        save();
      });
      return b;
    }));
  }
  const starRow = (n) => icon('star').repeat(n);
  const LEVELS = [
    { value: 1, html: starRow(1), label: 'Easy pictures, ages 4 to 5' },
    { value: 2, html: starRow(2), label: 'Medium pictures, ages 6 to 7' },
    { value: 3, html: starRow(3), label: 'Tricky pictures, ages 8 to 10' }
  ];

  // ==================== HOME ====================
  function buildLogo() {
    const colors = ['#FF5774', '#FFAA1D', '#2FC48D', '#4095FF', '#A178EF', '#F967AD'];
    const tilt = [-8, 5, -5, 4, -7, 6];
    $('party-logo').querySelectorAll('span').forEach((word, i) => {
      word.innerHTML = Array.from(word.textContent, (ch, j) =>
        `<b style="--c:${colors[(j + i * 2) % 6]};--t:${tilt[j]}deg;--i:${j + i * 6}">${ch}</b>`).join('');
    });
  }

  function buildHelp() {
    const sun = WORDS.find((w) => w.id === 'sun').svg;
    const steps = [
      ['Pick a secret picture', `<div class="hs-cards">${WORDS.find((w) => w.id === 'fish').svg}${sun}</div>`],
      ['Draw it', `<svg viewBox="0 0 120 100"><rect x="14" y="8" width="88" height="80" rx="9" fill="#FFF" stroke="#C6D3F2" stroke-width="4"/><g class="hs-draw" fill="none" stroke="#F5A623" stroke-width="5" stroke-linecap="round"><circle cx="56" cy="48" r="17"/><path d="M56 18V23M56 73V78M26 48H31M81 48H86M35 27L39 31M73 65L77 69M35 69L39 65M73 31L77 27"/></g><g transform="translate(66 50) scale(1.5)"><path d="M4 28L6 19 22 3 29 10 13 26Z" fill="#FF6B7E" stroke="#4A2C4D" stroke-width="2.6" stroke-linejoin="round"/></g></svg>`],
      ['Friends guess out loud', `<div class="hs-talk">${drawAnimal('dog', { mood: 'excited' })}<span>${sun}<i>!</i></span></div>`],
      ['Tap Got it! Win stars', `<div class="hs-win"><b>${icon('yes')}</b>${drawAnimal('dog', { mood: 'joy', pose: 'up', full: true })}${icon('star')}${icon('star')}</div>`]
    ];
    $('help-steps').innerHTML = steps.map(([text, art], i) => `<li style="--i:${i}"><div class="hs-art">${art}</div><b>${text}</b></li>`).join('');
  }

  function openHelp() {
    SoundFX.pop();
    openModal('modal-help');
    Voice.say('One player picks a secret picture and draws it. Everyone else guesses out loud. When someone gets it right, tap the green button and win stars!');
  }

  // ==================== WHO'S PLAYING? ====================
  function showPlayers() {
    SoundFX.go();
    // Every animal in a quick game is different, so the children can tell them apart.
    cfg.players.forEach((p, i) => {
      if (cfg.players.findIndex((q) => q.avatarId === p.avatarId) < i) nextAnimal(p);
    });
    renderPlayers();
    show('players');
    Voice.say("Who's playing? Tap a number. Then tap an animal to change it.");
  }

  function renderPlayers(hop = -1) {
    choices('quick-count', [2, 3, 4, 5, 6].map((n) => ({ value: n, html: n, label: n + ' players' })), cfg.quickCount,
      (n) => { cfg.quickCount = n; renderPlayers(); });
    choices('quick-level', LEVELS, cfg.quickLevel, (n) => { cfg.quickLevel = n; renderPlayers(); });
    const cast = $('quick-cast');
    cast.style.setProperty('--n', cfg.quickCount);
    cast.replaceChildren(...cfg.players.slice(0, cfg.quickCount).map((p, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'cast-member' + (hop === i ? ' hop' : '');
      b.style.setProperty('--i', i);
      b.setAttribute('aria-label', `${p.name}. Tap to change the animal`);
      b.innerHTML = `${body(p, hop === i ? 'joy' : 'happy', hop === i ? 'up' : 'wave')}<span class="swap">${icon('shuffle')}</span><b>${escapeHtml(p.name)}</b>`;
      b.addEventListener('click', () => {
        SoundFX.color(i);
        nextAnimal(p);
        renderPlayers(i);
      });
      return b;
    }));
    const s = $('quick-stars');
    s.innerHTML = `${icon(cfg.stars ? 'star' : 'star-off')}<span>${cfg.stars ? 'Stars on' : 'Stars off'}</span>`;
    s.setAttribute('aria-pressed', String(cfg.stars));
  }

  // ==================== GAME SETUP ====================
  function emptyTeam() {
    const n = maxTeams(cfg.mode);
    return TEAMS.slice(0, n).find((t) => !cfg.players.slice(0, cfg.playerCount).some((p) => p.team === t.id));
  }

  function defaultTeams() {
    const n = maxTeams(cfg.mode);
    if (n === 2) cfg.players.forEach((p, i) => { p.team = i < Math.ceil(cfg.playerCount / 2) ? 0 : 1; });
    if (n === 3) cfg.players.forEach((p, i) => { p.team = i % 3; });
  }

  function setPlayerCount(n) {
    cfg.playerCount = cfg.quickCount = n;
    if (cfg.mode === 'teams3' && n < 6) cfg.mode = n >= 4 ? 'teams2' : 'solo';
    if (cfg.mode === 'teams2' && n < 4) cfg.mode = 'solo';
    defaultTeams();
  }

  function renderSetup() {
    const redraw = (key) => (value) => { cfg[key] = value; renderSetup(); };
    choices('setup-count', [2, 3, 4, 5, 6].map((n) => ({ value: n, html: n, label: n + ' players' })), cfg.playerCount,
      (n) => { setPlayerCount(n); renderSetup(); });
    choices('setup-mode', [
      { value: 'solo', html: 'Everyone' },
      { value: 'teams2', html: '2 teams', disabled: cfg.playerCount < 4 },
      { value: 'teams3', html: '3 teams', disabled: cfg.playerCount < 6 }
    ], cfg.mode, (mode) => { cfg.mode = mode; defaultTeams(); renderSetup(); });
    choices('setup-rounds', ROUNDS.map((n) => ({ value: n, html: n })), cfg.rounds, redraw('rounds'));
    choices('setup-timer', [
      { value: 0, html: 'No timer' }, { value: 60, html: '60s' }, { value: 90, html: '90s' }, { value: 120, html: '120s' }
    ], cfg.timerSeconds, redraw('timerSeconds'));
    choices('setup-stars', [
      { value: true, html: `${icon('star')} On`, label: 'Stars on' }, { value: false, html: 'Off', label: 'Stars off' }
    ], cfg.stars, redraw('stars'));
    choices('setup-level', [...LEVELS, { value: 0, html: 'Mix', label: 'A mix of easy and tricky pictures' }], cfg.level, redraw('level'));
    renderPacks('setup-pack', 'all', (pack) => { togglePack(pack); renderSetup(); });
    const chosen = WORDS.filter(isOn).length;
    $('btn-pictures').querySelector('b').textContent = `${chosen} on`;

    const missing = emptyTeam();
    $('btn-start-game').disabled = !!missing;
    $('setup-hint').classList.toggle('warning', !!missing || chosen < FEWEST);
    $('setup-hint').textContent = missing ? `${missing.name} needs a player. Tap a team name to move someone.`
      : chosen < FEWEST ? TOO_FEW
      : maxTeams(cfg.mode) ? 'Tap a team name to move a player.' : 'Tap an animal, a colour or a name to change it.';

    $('players-grid').replaceChildren(...cfg.players.slice(0, cfg.playerCount).map((p, i) => {
      const color = colorOf(p);
      const card = document.createElement('div');
      card.className = 'player-card';
      card.style.cssText = `--who:${color.hex};--who-dark:${color.dark};--who-soft:${color.soft}`;
      const button = (cls, label, html, run) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = cls;
        b.setAttribute('aria-label', label);
        b.innerHTML = html;
        b.addEventListener('click', () => { SoundFX.color(i); run(); save(); renderSetup(); });
        return b;
      };
      const name = document.createElement('input');
      Object.assign(name, { type: 'text', maxLength: 14, value: p.name, placeholder: avatar(p.avatarId).defaultName, autocomplete: 'off', spellcheck: false, enterKeyHint: 'done' });
      name.setAttribute('aria-label', `Player ${i + 1} name`);
      name.addEventListener('input', () => { p.name = name.value.slice(0, 14); save(); });
      name.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') name.blur(); });
      // Lift the card clear of the on-screen keyboard.
      name.addEventListener('focus', () => {
        const lift = card.offsetTop + card.offsetHeight / 2 - $('screen-setup').clientHeight * 0.14;
        $('players-grid').style.transform = `translateY(${-Math.max(0, lift)}px)`;
        $('screen-setup').classList.add('typing');
      });
      name.addEventListener('blur', () => {
        $('players-grid').style.transform = '';
        $('screen-setup').classList.remove('typing');
        if (!name.value.trim()) { p.name = name.value = avatar(p.avatarId).defaultName; save(); }
      });
      card.append(
        button('player-face', `Player ${i + 1}, ${avatar(p.avatarId).defaultName}. Tap to change the animal`,
          drawAnimal(p.avatarId) + `<span class="swap">${icon('shuffle')}</span>`, () => nextAnimal(p)),
        name,
        button('player-color', `Player ${i + 1} colour`, '', () => {
          p.colorId = PLAYER_COLORS[(PLAYER_COLORS.indexOf(color) + 1) % PLAYER_COLORS.length].id;
        })
      );
      if (maxTeams(cfg.mode)) {
        const team = TEAMS[p.team];
        const badge = button('player-team', `Player ${i + 1}, ${team.name}. Tap to change team`, team.name,
          () => { p.team = (p.team + 1) % maxTeams(cfg.mode); });
        badge.style.cssText = `--team:${team.color};--team-dark:${team.dark}`;
        card.append(badge);
      }
      return card;
    }));
    renderSwitches();
  }

  // ==================== CHOOSE PICTURES ====================
  const TOO_FEW = `Choose at least ${FEWEST} pictures, or the game uses them all.`;
  const COVERS = { all: 'smiley', animals: 'cat', dinos: 'trex', food: 'icecream', vehicles: 'car', nature: 'flower', home: 'house', ocean: 'whale', space: 'rocket', fantasy: 'dragon', sports: 'ball', actions: 'running' };

  function tile(html, on, label, onTap) {
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = html;
    b.setAttribute('aria-pressed', on);
    b.setAttribute('aria-label', label);
    b.addEventListener('click', () => { SoundFX.pop(); onTap(b); save(); });
    return b;
  }

  // One tile for each pack: all on, some on ("mixed") or off.
  function renderPacks(id, first, onTap) {
    $(id).replaceChildren(...WORD_CATEGORIES.filter((c) => first === 'all' || c.id !== 'all').map((c) => {
      const words = inPack(c.id);
      const on = words.filter(isOn).length;
      const b = tile(`${WORDS.find((w) => w.id === COVERS[c.id]).svg}<span>${c.label}</span><i class="tick">${icon('yes')}</i>`,
        on === words.length ? 'true' : on ? 'mixed' : 'false', `${c.label}, ${on} of ${words.length} pictures on`, () => onTap(c.id));
      b.dataset.value = c.id;
      return b;
    }));
  }

  function renderPictures() {
    renderPacks('picture-tabs', null, (pack) => {
      state.pack = pack;
      renderPictures();
      $('picture-grid').scrollTop = 0;
    });
    const words = inPack(state.pack);
    document.querySelectorAll('#picture-tabs button').forEach((b) => {
      if (b.dataset.value === state.pack) b.setAttribute('aria-current', 'true');
    });
    $('picture-grid').replaceChildren(...words.map((w) => {
      const b = tile(`${w.svg}<span>${w.word}</span><i class="tick">${icon('yes')}</i>`, String(isOn(w)), w.word, () => {
        cfg.off = isOn(w) ? [...cfg.off, w.id] : cfg.off.filter((id) => id !== w.id);
        renderPictures();
      });
      b.dataset.id = w.id;
      return b;
    }));
    const chosen = WORDS.filter(isOn).length;
    const all = words.every(isOn);
    $('pictures-count').textContent = chosen < FEWEST ? TOO_FEW : `${chosen} of ${WORDS.length} pictures on`;
    $('pictures-count').classList.toggle('warning', chosen < FEWEST);
    $('btn-pack-all').textContent = `${all ? 'Turn off' : 'Turn on'} all ${WORD_CATEGORIES.find((c) => c.id === state.pack).label}`;
  }

  function showSetup() {
    SoundFX.pop();
    renderSetup();
    show('setup');
  }

  function renderSwitches() {
    document.querySelectorAll('[data-sound]').forEach((b) => {
      b.setAttribute('aria-pressed', String(!SoundFX.muted));
      b.setAttribute('aria-label', SoundFX.muted ? 'Sound is off' : 'Sound is on');
      const art = `<use href="#i-${SoundFX.muted ? 'mute' : 'sound'}"/>`;
      if (b.classList.contains('switch')) b.querySelector('svg').innerHTML = art;
      else b.innerHTML = `<svg aria-hidden="true">${art}</svg>`;
    });
    $('switch-voice').hidden = !Voice.available;
    $('switch-voice').setAttribute('aria-pressed', String(Voice.enabled));
    $('switch-motion').setAttribute('aria-pressed', String(FX.motion));
  }

  // ==================== A GAME ====================
  function startMatch(quick) {
    if (!quick && emptyTeam()) return;
    SoundFX.go();
    FX.clear();
    const teams = quick ? 0 : maxTeams(cfg.mode);
    const players = cfg.players.slice(0, quick ? cfg.quickCount : cfg.playerCount)
      .map((p) => ({ ...p, name: p.name.trim() || avatar(p.avatarId).defaultName }));
    const rounds = quick ? 1 : cfg.rounds;
    const zero = () => Object.fromEntries(players.map((p) => [p.id, 0]));
    state.practice = null;
    state.match = {
      quick, players, teams, rounds, stars: cfg.stars,
      level: quick ? cfg.quickLevel : cfg.level,
      timerSeconds: quick ? 0 : cfg.timerSeconds,
      totalTurns: players.length * rounds,
      turn: 0, scores: zero(), artistStars: zero(), guessStars: zero(),
      teamScores: Object.fromEntries(TEAMS.slice(0, teams).map((t) => [t.id, 0])),
      choices: [], word: null, history: [], outcome: null
    };
    showTurn();
  }

  const artist = () => state.match.players[state.match.turn % state.match.players.length];

  function showTurn() {
    stopTimer();
    FX.clear();
    const m = state.match;
    const who = artist();
    setTheme(m.teams ? TEAMS[who.team] : colorOf(who));
    const seat = m.turn % m.players.length;
    const round = Math.floor(m.turn / m.players.length);
    // Little faces show who has drawn, whose turn it is and who comes next.
    document.querySelector('.progress').innerHTML =
      m.players.map((p, i) => `<span class="${i < seat ? 'done' : i === seat ? 'now' : ''}">${face(p, i < seat ? 'joy' : 'happy')}${i < seat ? `<i>${icon('yes')}</i>` : ''}</span>`).join('') +
      // A few rounds are dots to count. More than that is a number.
      (m.rounds > 3 ? `<em aria-label="Round ${round + 1} of ${m.rounds}">${round + 1}/${m.rounds}</em>` : m.rounds > 1 ? `<em>${Array.from({ length: m.rounds }, (_, i) => `<i class="${i <= round ? 'on' : ''}"></i>`).join('')}</em>` : '');
    $('pass-artist').innerHTML = body(who, 'excited', 'wave');
    $('pass-title').innerHTML = `<span>${escapeHtml(who.name)}'s turn!</span>`;
    // Everyone else covers their eyes.
    const others = m.players.filter((p) => p !== who);
    const half = Math.ceil(others.length / 2);
    const peeker = (p) => body(p, 'calm', 'hide');
    $('pass-left').innerHTML = others.slice(0, half).map(peeker).join('');
    $('pass-right').innerHTML = others.slice(half).map(peeker).join('');
    show('pass');
    SoundFX.turn();
    Voice.say(`${who.name}'s turn! Everyone else, cover your eyes!`);
  }

  function skipTurn() {
    const who = artist();
    ask({
      art: face(who, 'calm'), title: `Skip ${who.name}'s turn?`,
      no: `${icon('play')}Play`, yes: `${icon('skip')}Skip`, onYes: nextTurn
    });
  }

  function showPick() {
    SoundFX.select();
    const m = state.match;
    $('pick-artist').innerHTML = face(artist(), 'wink');
    m.choices = deal(2, m.level);
    renderCards();
    show('pick');
    Voice.say('Shh! Pick a secret picture to draw.');
  }

  function renderCards() {
    const m = state.match;
    $('word-choices').replaceChildren(...m.choices.map((w, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'word-card';
      b.style.setProperty('--i', i);
      b.innerHTML = `${w.svg}<b>${escapeHtml(w.word)}</b>${m.level ? '' : `<span class="word-level">${starRow(w.level)}</span>`}`;
      b.addEventListener('click', async () => {
        if (b.parentElement.classList.contains('chosen')) return;
        b.parentElement.classList.add('chosen');
        b.classList.add('picked');
        SoundFX.select();
        m.word = w;
        const scene = state.scene;
        await wait(420);
        if (scene === state.scene) startDrawing();
      });
      return b;
    }));
    $('word-choices').classList.remove('chosen');
  }

  function startDrawing() {
    const m = state.match;
    const who = artist();
    $('screen-draw').classList.remove('practice');
    $('screen-draw').classList.toggle('timed', m.timerSeconds > 0);
    $('draw-artist').innerHTML = `${face(who)}<b>${escapeHtml(who.name)}</b>`;
    $('peek-card').innerHTML = `<div>${m.word.svg}</div><b>${escapeHtml(m.word.word)}</b>`;
    setGuide(false);
    state.timeUp = false;
    state.remainingMs = m.timerSeconds * 1000;
    state.seconds = m.timerSeconds;
    setPaused(false);
    show('draw');
    state.board.resetBlank();
    startTimer();
    Voice.say('Draw your picture! Friends, guess out loud!');
  }

  // ==================== FREE DRAW ====================
  function startPractice() {
    SoundFX.go();
    state.match = null;
    state.practice = { guide: null };
    $('screen-draw').classList.add('practice');
    $('screen-draw').classList.remove('timed');
    $('draw-artist').innerHTML = `${drawAnimal('cat', { mood: 'wink' })}<b>Free Draw</b>`;
    setGuide(false);
    setPaused(false);
    show('draw');
    state.board.resetBlank();
    Voice.say('Draw anything you like!');
  }

  function setGuide(on) {
    $('trace-guide').hidden = !on;
    $('screen-draw').classList.toggle('tracing', on);
    $('btn-guide').setAttribute('aria-pressed', String(on));
    $('btn-guide').querySelector('span').textContent = on ? 'Hide' : 'Trace a picture';
  }

  function newGuide() {
    const [w] = deal(1, 0);
    state.practice.guide = w;
    $('trace-guide').innerHTML = w.svg;
    $('trace-guide').dataset.word = w.word;
    setGuide(true);
  }

  // ==================== TIMER ====================
  function startTimer() {
    const m = state.match;
    if (state.timer !== null || state.paused || !m?.timerSeconds || state.screen !== 'draw' || document.querySelector('.modal.open')) return;
    state.deadline = performance.now() + state.remainingMs;
    const tick = () => {
      state.remainingMs = Math.max(0, state.deadline - performance.now());
      const seconds = Math.ceil(state.remainingMs / 1000);
      if (seconds !== state.seconds) {
        state.seconds = seconds;
        if (seconds > 0 && seconds <= 5) SoundFX.tick();
      }
      renderTimer();
      if (!seconds) {
        state.timer = null;
        SoundFX.timeUp();
        showGuess(true);
        return;
      }
      state.timer = setTimeout(tick, state.remainingMs - (seconds - 1) * 1000);
    };
    tick();
  }

  function stopTimer() {
    if (state.timer === null) return;
    clearTimeout(state.timer);
    state.timer = null;
    state.remainingMs = Math.max(0, state.deadline - performance.now());
  }

  function renderTimer() {
    const total = state.match?.timerSeconds || 1;
    $('timer-fill').style.transform = `scaleX(${state.seconds / total})`;
    $('timer').classList.toggle('soon', state.seconds <= 10);
    $('timer-text').textContent = state.seconds;
  }

  function interruptDrawing() {
    hidePeek();
    state.board.finishStroke();
    stopTimer();
  }

  function setPaused(on) {
    state.paused = on;
    $('paused').classList.toggle('open', on);
    if (on) interruptDrawing();
    else startTimer();
    renderTimer();
  }

  // Android can put the app in the background without a pointer-up event.
  window.pauseDoodleParty = () => {
    Voice.stop();
    if (state.screen !== 'draw') return;
    interruptDrawing();
    if (state.match?.timerSeconds && state.seconds > 0) setPaused(true);
  };

  // ==================== SECRET PEEK ====================
  // Hold to look, or tap for a two second peek. It always hides itself again.
  function showPeek(ev) {
    ev.preventDefault();
    if (!state.match || state.paused) return;
    clearTimeout(state.peekTimer);
    state.peekAt = performance.now();
    $('peek-card').classList.add('open');
    state.peekTimer = setTimeout(hidePeek, 6000);
  }
  function endPeek() {
    if (!$('peek-card').classList.contains('open')) return;
    clearTimeout(state.peekTimer);
    const held = performance.now() - state.peekAt;
    state.peekTimer = setTimeout(hidePeek, held > 450 ? 0 : 2000);
  }
  function hidePeek() {
    clearTimeout(state.peekTimer);
    $('peek-card').classList.remove('open');
  }

  // ==================== WHO GUESSED IT? ====================
  function showGuess(timeUp = false) {
    const m = state.match;
    const who = artist();
    interruptDrawing();
    state.timeUp = timeUp;
    $('guess-title').textContent = timeUp ? "Time's up! Did anyone guess it?" : 'Who guessed it?';
    $('btn-keep-drawing').hidden = timeUp;
    const guessers = m.players.filter((p) => p !== who);
    $('btn-everyone').hidden = !m.teams && guessers.length < 2;
    const grid = $('guess-grid');
    grid.classList.remove('chosen');
    grid.dataset.count = m.teams || guessers.length;
    const card = (theme, html, label, outcome, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'guess-card';
      b.style.cssText = `--who:${theme.hex || theme.color};--who-dark:${theme.dark};--who-soft:${theme.soft};--i:${i}`;
      b.innerHTML = html;
      b.setAttribute('aria-label', label);
      b.addEventListener('click', () => choose(b, outcome));
      return b;
    };
    grid.replaceChildren(...(m.teams
      ? TEAMS.slice(0, m.teams).map((t, i) => card(t, `<div class="huddle">${m.players.filter((p) => p.team === t.id).map((p) => face(p, 'excited')).join('')}</div><b>${t.name}</b>`, t.name, { type: 'team', team: t.id }, i))
      : guessers.map((p, i) => card(colorOf(p), `${body(p, 'excited', 'wave')}<b>${escapeHtml(p.name)}</b>`, p.name, { type: 'player', id: p.id }, i))));
    show('guess');
    Voice.say(timeUp ? "Time's up! Did anyone guess it?" : 'Who guessed it?');
  }

  async function choose(button, outcome) {
    const grid = $('guess-grid');
    if (grid.classList.contains('chosen')) return;
    grid.classList.add('chosen');
    button.classList.add('picked');
    button.setAttribute('aria-pressed', 'true');
    SoundFX.select();
    const scene = state.scene;
    await wait(750);
    if (scene === state.scene) finishTurn(outcome);
  }

  function keepDrawing() {
    SoundFX.pop();
    show('draw');
    startTimer();
  }

  // ==================== STARS ====================
  // Who earns a star for each outcome. Nobody ever loses one.
  function award(outcome, amount) {
    const m = state.match;
    if (!m.stars) return;
    const who = artist();
    if (outcome.type === 'none') return;
    if (m.teams) {
      m.teamScores[outcome.type === 'team' ? outcome.team : who.team] += amount;
      return;
    }
    m.scores[who.id] += amount;
    m.artistStars[who.id] += amount;
    if (outcome.type === 'player') {
      m.scores[outcome.id] += amount;
      m.guessStars[outcome.id] += amount;
    }
  }

  function finishTurn(outcome) {
    const m = state.match;
    if (state.screen !== 'guess' || !m) return;
    award(outcome, 1);
    m.outcome = outcome;
    const who = artist();
    const guesser = outcome.type === 'player' ? m.players.find((p) => p.id === outcome.id).name
      : outcome.type === 'team' ? TEAMS[outcome.team].name : outcome.type === 'everyone' ? 'everyone' : '';
    m.history[m.turn] = { artist: who, word: m.word, guesser, image: state.board.exportPicture() };
    showCheer();
  }

  // Tapped the wrong animal? Take the stars back and choose again.
  function fixTurn() {
    SoundFX.undo();
    FX.clear();
    const m = state.match;
    award(m.outcome, -1);
    m.outcome = null;
    delete m.history[m.turn];
    showGuess(state.timeUp);
  }

  const starCount = (key, n) => `<span class="star-count" data-count="${key}">${icon('star')}<b>${n}</b></span>`;

  function renderScoreboard(el, earned, late) {
    const m = state.match;
    el.hidden = !m.stars;
    el.style.setProperty('--n', m.teams || m.players.length);
    const now = m.turn % m.players.length;
    el.innerHTML = m.teams
      ? TEAMS.slice(0, m.teams).map((t) => `<div class="score" style="--who:${t.color};--who-soft:${t.soft};--who-dark:${t.dark}"><div class="huddle">${m.players.filter((p) => p.team === t.id).map((p) => face(p)).join('')}</div>
          ${starCount('t' + t.id, m.teamScores[t.id] - (late && earned.includes('t' + t.id) ? 1 : 0))}</div>`).join('')
      : m.players.map((p, i) => `<div class="score${i === now ? ' now' : ''}" style="--who:${colorOf(p).hex};--who-soft:${colorOf(p).soft};--who-dark:${colorOf(p).dark}">${face(p, earned.includes('p' + p.id) ? 'joy' : 'happy')}<em>${escapeHtml(p.name)}</em>
          ${starCount('p' + p.id, m.scores[p.id] - (late && earned.includes('p' + p.id) ? 1 : 0))}</div>`).join('');
  }

  async function showCheer() {
    const m = state.match;
    const who = artist();
    const { outcome, word } = m;
    const { image, guesser } = m.history[m.turn];
    const happy = outcome.type !== 'none';
    const late = FX.motion && m.stars && happy; // Counts go up when the flying stars land.
    const earned = !happy || !m.stars ? []
      : m.teams ? ['t' + (outcome.type === 'team' ? outcome.team : who.team)]
        : ['p' + who.id, ...(outcome.type === 'player' ? ['p' + outcome.id] : [])];
    const count = (key) => {
      const total = key[0] === 't' ? m.teamScores[key.slice(1)] : m.scores[key.slice(1)];
      return starCount(key, total - (late ? 1 : 0));
    };

    $('cheer-title').textContent = happy ? pick(['Hooray!', 'Woohoo!', 'You did it!', 'Amazing!']) : pick(['Lovely drawing!', 'Super drawing!', 'Nice picture!']);
    $('cheer-line').textContent = outcome.type === 'everyone' ? 'Everyone helped!' : happy ? `${guesser} guessed it!` : `Well done, ${who.name}!`;
    $('cheer-drawing').src = image;
    $('cheer-answer').innerHTML = word.svg;
    $('cheer-word').textContent = word.word;

    const artistKey = 'p' + who.id;
    $('cheer-artist').innerHTML = `${body(who, happy ? 'joy' : 'wink', happy ? 'up' : 'wave')}<b>${escapeHtml(who.name)}</b>${earned.includes(artistKey) ? count(artistKey) : ''}`;
    const right = $('cheer-guesser');
    if (outcome.type === 'player') {
      const p = m.players.find((q) => q.id === outcome.id);
      right.innerHTML = `${body(p, 'joy', 'up')}<b>${escapeHtml(p.name)}</b>${m.stars ? count('p' + p.id) : ''}`;
    } else {
      const team = m.teams && happy ? TEAMS[outcome.type === 'team' ? outcome.team : who.team] : null;
      const crowd = team ? m.players.filter((p) => p.team === team.id && p !== who) : m.players.filter((p) => p !== who);
      right.innerHTML = `<div class="crowd" data-count="${crowd.length}">${crowd.map((p) => body(p, happy ? 'joy' : 'happy', happy ? 'up' : 'down')).join('')}</div>` +
        (team ? `<b>${team.name}</b>${m.stars ? count('t' + team.id) : ''}` : '');
    }
    renderScoreboard($('scoreboard'), earned, late);

    const last = m.turn + 1 >= m.totalTurns;
    const next = m.players[(m.turn + 1) % m.players.length];
    $('btn-next').innerHTML = !last ? `<span class="next-face">${face(next, 'excited')}</span>Next${icon('arrow')}`
      : m.stars ? `${icon('trophy')}Winners!` : `${icon('gallery')}Our pictures`;
    $('btn-next').setAttribute('aria-label', last ? (m.stars ? 'See the winners' : 'See our pictures') : `Next turn, ${next.name}`);
    show('cheer');

    if (!happy) {
      SoundFX.gentle();
      Voice.say(`Lovely drawing, ${who.name}! It was: ${word.word}.`);
      return;
    }
    SoundFX.correct();
    FX.confetti();
    Voice.say(`Hooray! It was: ${word.word}! ${outcome.type === 'everyone' ? 'Everyone helped!' : guesser + ' guessed it!'}`);
    if (!late) return;
    const scene = state.scene;
    await wait(750);
    earned.forEach(async (key, i) => {
      if (scene !== state.scene) return;
      const target = $('screen-cheer').querySelector(`.cheer-side [data-count="${key}"]`) || $('scoreboard').querySelector(`[data-count="${key}"]`);
      await FX.flyStar(document.querySelector('.art-frame'), target, i * 420);
      if (scene !== state.scene) return;
      SoundFX.star(i);
      const total = key[0] === 't' ? m.teamScores[key.slice(1)] : m.scores[key.slice(1)];
      $('screen-cheer').querySelectorAll(`[data-count="${key}"]`).forEach((el) => {
        el.querySelector('b').textContent = total;
        el.classList.add('plus');
      });
    });
  }

  function nextTurn() {
    const m = state.match;
    m.turn += 1;
    m.outcome = null;
    if (m.turn < m.totalTurns) return showTurn();
    if (m.stars) showPodium();
    else {
      SoundFX.fanfare();
      showGallery();
      FX.confetti(true);
    }
  }

  // ==================== WINNERS ====================
  // Equal stars share a place: 3, 3, 1 stars is 1st, 1st, 3rd.
  function standings(scores) {
    const list = Object.entries(scores).map(([id, stars]) => ({ id: Number(id), stars })).sort((a, b) => b.stars - a.stars);
    list.forEach((e, i) => { e.place = i && list[i - 1].stars === e.stars ? list[i - 1].place : i + 1; });
    return list;
  }

  // Best in the middle, then left, then right.
  const centreOut = (list) => list.reduce((row, e, i) => (i % 2 ? [e, ...row] : [...row, e]), []);

  function ribbon(m, p, place) {
    const best = (pts) => pts[p.id] > 0 && pts[p.id] === Math.max(...Object.values(pts));
    if (place === 1) return 'Champion';
    if (best(m.guessStars)) return 'Super Guesser';
    if (best(m.artistStars)) return 'Super Artist';
    return ['Rainbow Star', 'Creative Hero', 'Brilliant Doodler', 'Party Star', 'Colour Wizard', 'Happy Artist'][p.id];
  }

  async function showPodium(again = false) {
    const m = state.match;
    const table = standings(m.teams ? m.teamScores : m.scores);
    const winners = table.filter((e) => e.place === 1);
    const nameOf = (e) => (m.teams ? TEAMS[e.id].name : m.players[e.id].name);
    const names = winners.map(nameOf);
    $('podium-title').textContent = winners.length === table.length ? 'Everybody wins!'
      : winners.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)} win!` : `${names[0]} wins!`;

    const onStage = centreOut(table.filter((e) => e.place <= 3));
    const podium = $('podium');
    podium.style.setProperty('--n', onStage.length);
    podium.innerHTML = onStage.map((e) => {
      const theme = m.teams ? TEAMS[e.id] : colorOf(m.players[e.id]);
      const cast = m.teams ? m.players.filter((p) => p.team === e.id) : [m.players[e.id]];
      const art = cast.map((p) => body(p, e.place === 1 ? 'joy' : 'excited', e.place === 1 ? 'up' : 'wave', { crown: e.place === 1 })).join('');
      return `<div class="step place-${e.place}${m.teams ? ' squad' : ''}" style="--who:${theme.hex || theme.color};--who-dark:${theme.dark};--who-soft:${theme.soft}">
        <div class="step-cast" data-count="${cast.length}">${art}</div>
        <div class="step-block"><i>${e.place}</i>${starCount('w' + e.id, e.stars)}<b>${escapeHtml(nameOf(e))}</b>${m.teams ? '' : `<small>${ribbon(m, m.players[e.id], e.place)}</small>`}</div></div>`;
    }).join('');
    // Everyone else cheers from the grass with a ribbon of their own.
    $('podium-friends').innerHTML = table.filter((e) => e.place > 3).map((e) => {
      const p = m.players[e.id];
      return `<div class="friend" style="--who:${colorOf(p).hex};--who-dark:${colorOf(p).dark}">${body(p, 'joy', 'up')}<span><b>${escapeHtml(p.name)}</b><small>${ribbon(m, p, e.place)}</small>${starCount('w' + p.id, e.stars)}</span></div>`;
    }).join('');
    podium.classList.toggle('risen', again || !FX.motion);
    show('podium');
    if (again) return;

    const scene = state.scene;
    if (FX.motion) {
      const places = [...new Set(onStage.map((e) => e.place))].sort((a, b) => b - a);
      for (const [i, place] of places.entries()) {
        await wait(i ? 800 : 500);
        if (scene !== state.scene) return;
        podium.querySelectorAll('.place-' + place).forEach((el) => el.classList.add('up'));
        SoundFX.rise(i);
      }
      await wait(650);
      if (scene !== state.scene) return;
    }
    SoundFX.fanfare();
    FX.confetti(true);
    Voice.say(`${$('podium-title').textContent} Well done, everybody!`);
  }

  // ==================== GALLERY ====================
  function showGallery() {
    const m = state.match;
    const pictures = m.history.filter(Boolean);
    const grid = $('gallery');
    grid.dataset.count = pictures.length;
    grid.replaceChildren(...pictures.map((h, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'hang';
      b.style.setProperty('--i', i);
      b.innerHTML = `<div><img src="${h.image}" alt="${escapeHtml(h.word.word)} by ${escapeHtml(h.artist.name)}" loading="lazy" decoding="async" /><span>${face(h.artist)}<b>${escapeHtml(h.word.word)}</b></span></div>`;
      b.addEventListener('click', () => openPicture(h));
      return b;
    }));
    if (!pictures.length) grid.innerHTML = '<p class="no-pictures">No pictures this time. Play again?</p>';
    $('btn-winners').hidden = !m.stars;
    show('gallery');
  }

  function openPicture(h) {
    SoundFX.pop();
    $('picture-img').src = h.image;
    $('picture-img').alt = `${h.word.word} by ${h.artist.name}`;
    $('picture-artist').innerHTML = face(h.artist, 'joy');
    $('picture-word').textContent = h.word.word;
    $('picture-line').textContent = `Drawn by ${h.artist.name}${h.guesser ? `. Guessed by ${h.guesser}` : ''}`;
    openModal('modal-picture');
    Voice.say(`${h.word.word}, by ${h.artist.name}`);
  }

  // ==================== DRAWING TOOLS ====================
  function buildCrayons() {
    $('crayons').replaceChildren(...window.DrawingCanvas.PALETTE.map((c, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'crayon';
      b.dataset.hex = c.hex;
      b.style.setProperty('--c', c.hex);
      b.setAttribute('aria-label', c.name);
      b.innerHTML = '<svg viewBox="0 0 130 44" preserveAspectRatio="none" aria-hidden="true"><path d="M4 22Q4 17 9 15L36 5V39L9 29Q4 27 4 22Z" class="tip"/><path d="M36 3H140V41H36Z" class="wax"/><path d="M52 3V41M62 3V41" class="band"/><path d="M42 10H128" class="shine"/></svg>';
      b.addEventListener('click', () => {
        SoundFX.color(i);
        state.board.setColor(c.hex);
      });
      return b;
    }));
  }

  function openMore(open) {
    $('screen-draw').classList.toggle('more', open);
    $('tool-more').setAttribute('aria-expanded', String(open));
  }

  function syncTools(s) {
    $('screen-draw').style.setProperty('--ink-now', s.color);
    document.querySelectorAll('[data-tool]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tool === s.tool)));
    $('tool-size').dataset.size = s.brushSizeKey;
    $('tool-size').setAttribute('aria-label', `Line size: ${{ small: 'thin', medium: 'medium', jumbo: 'thick' }[s.brushSizeKey]}`);
    $('tool-more').classList.toggle('using', s.tool === 'glow' || s.penOnly);
    $('tool-pen').setAttribute('aria-pressed', String(s.penOnly));
    $('tool-undo').disabled = !s.canUndo;
    $('tool-redo').disabled = !s.canRedo;
    document.querySelectorAll('.crayon').forEach((b) =>
      b.setAttribute('aria-pressed', String(b.dataset.hex === s.color && s.tool !== 'eraser' && s.tool !== 'rainbow')));
  }

  function askToClear() {
    openMore(false);
    if (!state.board.getState().canUndo) return;
    ask({
      art: icon('trash'), title: 'Wipe the whole page?',
      no: `${icon('pencil')}Keep it`, yes: `${icon('trash')}Wipe it`,
      onYes: () => {
        SoundFX.swish();
        dismissModal();
        state.board.clear();
      }
    });
  }

  // ==================== ANDROID BACK ====================
  // Returns true when the game used the Back press itself.
  window.handleAndroidBack = () => {
    if (document.querySelector('.modal.open')) {
      dismissModal();
      return true;
    }
    if ($('screen-draw').classList.contains('more')) {
      openMore(false);
      return true;
    }
    switch (state.screen) {
      case 'home': return false;
      case 'players':
      case 'setup': goHome(); break;
      case 'pictures': showSetup(); break;
      case 'guess': if (!state.timeUp) keepDrawing(); break;
      case 'cheer': fixTurn(); break;
      case 'gallery': if (state.match.stars) showPodium(true); else askToLeave(); break;
      default: askToLeave();
    }
    return true;
  };

  // ==================== START ====================
  function on(id, run) { $(id).addEventListener('click', run); }

  function bind() {
    on('home-play', showPlayers);
    on('home-free', startPractice);
    on('home-setup', showSetup);
    on('btn-pictures', () => { SoundFX.pop(); renderPictures(); show('pictures'); });
    on('btn-pictures-back', showSetup);
    on('btn-pack-all', () => { SoundFX.pop(); togglePack(state.pack); save(); renderPictures(); });
    on('home-help', openHelp);
    on('btn-quick', () => startMatch(true));
    on('quick-stars', () => { cfg.stars = !cfg.stars; save(); if (cfg.stars) SoundFX.star(); else SoundFX.pop(); renderPlayers(); });
    on('btn-start-game', () => startMatch(false));
    document.querySelectorAll('[data-go-home]').forEach((b) => b.addEventListener('click', () => { SoundFX.pop(); goHome(); }));
    document.querySelectorAll('[data-exit], [data-finish]').forEach((b) => b.addEventListener('click', askToLeave));
    document.querySelectorAll('[data-again]').forEach((b) => b.addEventListener('click', () => startMatch(state.match.quick)));
    document.querySelectorAll('[data-sound]').forEach((b) => b.addEventListener('click', () => { SoundFX.toggleMute(); renderSwitches(); }));
    on('switch-voice', () => { Voice.setEnabled(!Voice.enabled); SoundFX.pop(); renderSwitches(); Voice.say('Hello! I will help you play.'); });
    on('switch-motion', () => { FX.setMotion(!FX.motion); SoundFX.pop(); renderSwitches(); });

    on('btn-skip', skipTurn);
    on('btn-pass-ready', showPick);
    on('btn-new-cards', () => {
      SoundFX.swish();
      const m = state.match;
      m.choices = deal(2, m.level, m.choices);
      renderCards();
    });

    on('btn-draw-home', askToLeave);
    on('btn-got-it', () => { SoundFX.select(); showGuess(); });
    on('btn-pause', () => { SoundFX.pop(); setPaused(!state.paused); });
    on('btn-resume', () => { SoundFX.pop(); setPaused(false); });
    on('btn-guide', () => {
      SoundFX.pop();
      if (!state.practice.guide) newGuide();
      else setGuide($('trace-guide').hidden);
    });
    on('btn-new-guide', () => { SoundFX.swish(); newGuide(); });
    const peek = $('btn-peek');
    peek.addEventListener('pointerdown', showPeek);
    for (const type of ['pointerup', 'pointerleave', 'pointercancel']) peek.addEventListener(type, endPeek);
    peek.addEventListener('contextmenu', (ev) => ev.preventDefault());

    document.querySelectorAll('[data-tool]').forEach((b) => b.addEventListener('click', () => {
      SoundFX.pop();
      state.board.setTool(b.dataset.tool);
      openMore(false);
    }));
    on('tool-size', () => {
      SoundFX.pop();
      const sizes = ['small', 'medium', 'jumbo'];
      state.board.setBrushSize(sizes[(sizes.indexOf(state.board.brushSizeKey) + 1) % 3]);
    });
    on('tool-undo', () => { SoundFX.undo(); state.board.undo(); });
    on('tool-redo', () => { SoundFX.pop(); state.board.redo(); });
    on('tool-pen', () => { SoundFX.pop(); state.board.togglePenOnly(); openMore(false); });
    on('tool-clear', askToClear);
    on('tool-more', () => { SoundFX.pop(); openMore(!$('screen-draw').classList.contains('more')); });
    on('tool-dismiss', () => openMore(false));

    on('btn-keep-drawing', keepDrawing);
    on('btn-everyone', () => finishTurn({ type: 'everyone' }));
    on('btn-nobody', () => finishTurn({ type: 'none' }));
    on('btn-fix', fixTurn);
    on('btn-next', () => { SoundFX.select(); nextTurn(); });
    on('btn-gallery', () => { SoundFX.pop(); FX.clear(); showGallery(); });
    on('btn-winners', () => { SoundFX.pop(); showPodium(true); });

    document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => { SoundFX.pop(); Voice.stop(); dismissModal(); }));
    on('ask-yes', () => { const run = state.onYes; state.onYes = null; if (run) run(); });
    document.querySelectorAll('.modal').forEach((m) => m.addEventListener('click', (ev) => { if (ev.target === m) dismissModal(); }));

    document.addEventListener('visibilitychange', () => { if (document.hidden) window.pauseDoodleParty(); });
    window.addEventListener('blur', () => window.pauseDoodleParty());
    // The tablet voice can take a moment to load after the game does.
    window.onDoodleVoiceReady = renderSwitches;
  }

  document.addEventListener('DOMContentLoaded', () => {
    FX.apply();
    buildLogo();
    buildHelp();
    buildCrayons();
    state.board = new window.DrawingCanvas($('draw-canvas'), syncTools, (x, y, color) => FX.sparkle(x, y, color));
    bind();
    renderSwitches();
    show('home');
    const ready = document.fonts ? document.fonts.ready : Promise.resolve();
    Promise.all([ready, wait(700)]).then(() => {
      state.board.fit();
      document.body.classList.add('loaded');
      setTimeout(() => $('loader').remove(), 600);
    });
  });
})();
