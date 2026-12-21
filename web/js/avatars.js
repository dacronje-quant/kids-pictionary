/* The Doodle Party animals. One rig draws every animal, so each has the same
   moods and poses and always looks like it belongs to the same storybook. */
(function () {
  window.PLAYER_COLORS = [
    { id: 'coral',  name: 'Coral',  hex: '#FF6B6B', dark: '#C93A45', soft: '#FFE1DF' },
    { id: 'sky',    name: 'Sky',    hex: '#3FB4F4', dark: '#0B73B3', soft: '#D9F0FF' },
    { id: 'mint',   name: 'Mint',   hex: '#35CB92', dark: '#0B7F58', soft: '#D3F7E5' },
    { id: 'sunny',  name: 'Sunny',  hex: '#FFC02E', dark: '#A86A00', soft: '#FFF0C4' },
    { id: 'grape',  name: 'Grape',  hex: '#9F7BF2', dark: '#6A3FCB', soft: '#EAE1FF' },
    { id: 'peach',  name: 'Peach',  hex: '#FF9142', dark: '#C25510', soft: '#FFE6D0' },
    { id: 'berry',  name: 'Berry',  hex: '#F46BB3', dark: '#BE2B7C', soft: '#FFDDEF' },
    { id: 'teal',   name: 'Teal',   hex: '#27C6BC', dark: '#0B7F7A', soft: '#CDF5F1' }
  ];

  const INK = '#4A2C4D';
  const MOUTH = '#7A2340';
  const PINK = '#FF9DAE';
  const flip = (body) => `<g transform="matrix(-1 0 0 1 240 0)">${body}</g>`;
  const both = (body) => body + flip(body);
  const bare = (body) => `<g stroke="none">${body}</g>`;

  const pinkNose = `<path d="M111 113Q120 108 129 113Q128 121 120 124Q112 121 111 113Z" fill="#FF7F92" stroke-width="4"/>`;
  const darkNose = `<path d="M107 112Q120 103 133 112Q132 123 120 125Q108 123 107 112Z" fill="#4A2C4D" stroke="none"/><ellipse cx="115" cy="112" rx="4" ry="2.4" fill="#fff" stroke="none" opacity=".75"/>`;
  const nostrils = `<g fill="${INK}" stroke="none"><ellipse cx="110" cy="117" rx="3.4" ry="4.4"/><ellipse cx="130" cy="117" rx="3.4" ry="4.4"/></g>`;

  /* back: behind the head. marks: painted on the face. front: over the outline. */
  const SPECIES = {
    cat: {
      name: 'Kitty', color: 'coral', fur: '#FFB04D', light: '#FFF1D6',
      back: both(`<path d="M64 92L60 34Q61 21 73 28L114 58" fill="#FFB04D"/>${bare(`<path d="M74 72L73 45L95 60Z" fill="${PINK}"/>`)}`),
      marks: bare('<path d="M84 137Q90 115 120 118Q150 115 156 137Q146 164 120 164Q94 164 84 137Z" fill="#FFF1D6"/>') +
        '<path d="M120 57V76M103 59L107 74M137 59L133 74" stroke="#E9782F" stroke-width="8"/>',
      front: both('<path d="M66 119L40 115M67 130L43 136" fill="none" stroke-width="4"/>'),
      nose: pinkNose,
      tail: '<path d="M158 246Q212 254 206 200" fill="none" stroke-width="26"/><path d="M158 246Q212 254 206 200" fill="none" stroke="#FFB04D" stroke-width="14"/>'
    },
    dog: {
      name: 'Puppy', color: 'sky', fur: '#EDB981', light: '#FFF3DF',
      marks: bare('<ellipse cx="146" cy="99" rx="23" ry="26" fill="#C98A54"/><ellipse cx="120" cy="136" rx="34" ry="27" fill="#FFF3DF"/>'),
      front: both('<path d="M80 60Q36 50 34 104Q33 150 57 148Q80 140 74 98Q73 78 80 60Z" fill="#A9693E"/>'),
      nose: darkNose,
      tail: '<path d="M160 244Q200 240 202 206" fill="none" stroke-width="26"/><path d="M160 244Q200 240 202 206" fill="none" stroke="#EDB981" stroke-width="14"/>'
    },
    bunny: {
      name: 'Bunny', color: 'berry', fur: '#FFFAF6', light: '#FFFFFF',
      back: both(`<path d="M80 74C52 22 74 -4 92 4C112 14 112 40 108 66" fill="#FFFAF6"/>${bare(`<path d="M86 60C70 28 78 12 89 16C101 22 102 42 100 60" fill="#FFB9C6"/>`)}`),
      nose: pinkNose,
      teeth: true,
      tail: '<circle cx="170" cy="242" r="17" fill="#FFF"/>'
    },
    fox: {
      name: 'Foxy', color: 'sunny', fur: '#FF8B3E', light: '#FFF7EC',
      back: both(`<path d="M62 94L54 30Q55 17 68 25L114 58" fill="#FF8B3E"/>${bare('<path d="M57 50L54 30Q55 17 68 25L84 37Z" fill="#6B3550"/><path d="M70 72L71 50L92 62Z" fill="#FFF7EC"/>')}<path d="M62 94L54 30Q55 17 68 25L114 58" fill="none"/>`),
      marks: bare('<path d="M54 106Q84 106 100 126Q110 138 120 138Q130 138 140 126Q156 106 186 106Q190 164 120 164Q50 164 54 106Z" fill="#FFF7EC"/>'),
      nose: darkNose,
      tail: '<path d="M156 250Q178 262 200 244Q226 218 206 182Q196 204 176 206Q154 212 156 250Z" fill="#FF8B3E"/><path d="M190 200Q202 194 206 182Q222 208 212 228Q202 208 190 200Z" fill="#FFF7EC"/>'
    },
    bear: {
      name: 'Teddy', color: 'grape', fur: '#C08555', light: '#F7DFBE',
      back: both(`<circle cx="69" cy="64" r="24" fill="#C08555"/>${bare('<circle cx="70" cy="66" r="12" fill="#F7C9A0"/>')}`),
      marks: bare('<ellipse cx="120" cy="134" rx="35" ry="28" fill="#F7DFBE"/>'),
      nose: darkNose,
      tail: '<circle cx="166" cy="244" r="13" fill="#C08555"/>'
    },
    dino: {
      name: 'Dino', color: 'peach', fur: '#6DD18B', light: '#D8F7C6',
      back: '<path d="M70 74L62 42L92 54L98 20L120 44L142 20L148 54L178 42L170 74Z" fill="#FFC53D"/>',
      marks: bare('<path d="M78 132Q120 106 162 132Q152 164 120 164Q88 164 78 132Z" fill="#D8F7C6"/><g fill="#45B06C"><circle cx="120" cy="72" r="7"/><circle cx="101" cy="67" r="4.5"/><circle cx="139" cy="67" r="4.5"/></g>'),
      nose: nostrils,
      tail: '<path d="M152 226Q184 238 218 208Q216 256 158 262Z" fill="#6DD18B"/><path d="M178 230L186 212L197 222L206 206L212 214" fill="#FFC53D" stroke-width="5"/>'
    },
    unicorn: {
      name: 'Sparkle', color: 'berry', fur: '#FFFCFF', light: '#FFE3EF',
      back: '<path d="M126 48Q70 24 46 72Q26 112 42 164Q58 184 74 160L88 74Z" fill="#B78BFA"/><path d="M118 50Q80 38 62 80Q50 112 60 148L92 92Z" fill="#FF8FC4" stroke="none"/>' +
        '<path d="M150 66Q158 34 176 36Q186 52 172 84" fill="#FFFCFF"/><path d="M106 56L120 0L134 56Z" fill="#FFD23E"/><path d="M111 40L130 33M115 22L125 18" stroke="#E79A15" stroke-width="5"/>',
      marks: bare('<ellipse cx="120" cy="138" rx="37" ry="25" fill="#FFE3EF"/>') ,
      front: '<path d="M128 50Q94 40 66 84Q104 94 128 50Z" fill="#6FD3F7"/><path d="M126 50Q106 44 86 66" fill="none" stroke="#FFF" stroke-width="5"/>',
      nose: nostrils,
      tail: '<path d="M156 244Q184 262 206 238Q220 214 200 196Q196 224 160 222Z" fill="#B78BFA"/><path d="M164 238Q190 244 202 212" fill="none" stroke="#FF8FC4" stroke-width="8"/>'
    },
    penguin: {
      name: 'Pip', color: 'sky', fur: '#4A5C95', light: '#FFFFFF', feet: '#FFA42E',
      back: '<path d="M112 56Q108 34 124 30Q120 42 134 40Q128 46 130 58Z" fill="#4A5C95"/>',
      marks: bare('<path d="M120 76Q100 58 78 78Q58 104 78 138Q94 164 120 164Q146 164 162 138Q182 104 162 78Q140 58 120 76Z" fill="#FFF"/>'),
      beak: '#FFA42E',
      tail: ''
    },
    owl: {
      name: 'Hoot', color: 'teal', fur: '#B98AE0', light: '#FFF4DC', feet: '#FFB03A',
      back: both('<path d="M62 92L52 36Q82 38 104 58" fill="#B98AE0"/>'),
      marks: '<g fill="#FFF4DC" stroke="#8655B5" stroke-width="5"><circle cx="93" cy="106" r="29"/><circle cx="147" cy="106" r="29"/></g><path d="M108 62L120 78L132 62M112 54L120 64L128 54" fill="none" stroke="#8655B5" stroke-width="6"/>',
      beak: '#FFB03A',
      tail: ''
    },
    frog: {
      name: 'Hoppy', color: 'mint', fur: '#86DB5C', light: '#E4FAC8',
      eyes: [82, 158, 58],
      marks: bare('<path d="M70 132Q120 106 170 132Q156 164 120 164Q84 164 70 132Z" fill="#E4FAC8"/>'),
      front: both('<circle cx="82" cy="58" r="27" fill="#86DB5C"/><circle cx="82" cy="58" r="17" fill="#FFF" stroke-width="4"/>') +
        bare('<path d="M72 82Q120 60 168 82L160 96Q120 78 80 96Z" fill="#86DB5C"/>'),
      nose: '<g fill="#3E8A2B" stroke="none"><circle cx="111" cy="106" r="3.4"/><circle cx="129" cy="106" r="3.4"/></g>',
      wide: true,
      tail: ''
    },
    panda: {
      name: 'Mochi', color: 'mint', fur: '#FFFDFA', light: '#FFFFFF', feet: '#4A3B57', limb: '#4A3B57',
      back: both('<circle cx="68" cy="62" r="24" fill="#4A3B57"/>'),
      marks: both(bare('<ellipse cx="93" cy="107" rx="19" ry="24" transform="rotate(24 93 107)" fill="#4A3B57"/>')),
      nose: darkNose,
      darkEyes: true,
      tail: ''
    },
    lion: {
      name: 'Sunny', color: 'sunny', fur: '#FFCB5E', light: '#FFF3D3',
      back: (() => {
        const dots = Array.from({ length: 13 }, (_, i) => {
          const a = i * Math.PI * 2 / 13 - Math.PI / 2;
          return `<circle cx="${(120 + Math.cos(a) * 70).toFixed(1)}" cy="${(106 + Math.sin(a) * 62).toFixed(1)}" r="22"/>`;
        }).join('');
        return `<g fill="#EF7F2E">${dots}</g><g fill="#EF7F2E" stroke="none">${dots.replace(/r="22"/g, 'r="19"')}<ellipse cx="120" cy="106" rx="70" ry="62"/></g>`;
      })() + both(`<circle cx="76" cy="60" r="16" fill="#FFCB5E"/>`),
      marks: bare('<ellipse cx="120" cy="137" rx="33" ry="26" fill="#FFF3D3"/>'),
      nose: '<path d="M106 111Q120 104 134 111Q132 122 120 126Q108 122 106 111Z" fill="#B4562C" stroke-width="4"/>',
      tail: '<path d="M158 246Q208 256 206 212" fill="none" stroke-width="22"/><path d="M158 246Q208 256 206 212" fill="none" stroke="#FFCB5E" stroke-width="11"/><path d="M206 220Q186 206 200 180Q226 194 206 220Z" fill="#EF7F2E"/>'
    }
  };

  function eyes(sp, mood) {
    const [lx, rx, y] = sp.eyes || [96, 144, 104];
    const ink = sp.darkEyes ? '#FFF' : '#38203A';
    const open = (x, big) => sp.darkEyes
      ? `<g stroke="none"><circle cx="${x}" cy="${y}" r="${big ? 13 : 11}" fill="#FFF"/><circle cx="${x}" cy="${y + 1}" r="${big ? 9.5 : 7.5}" fill="#38203A"/><circle cx="${x + 3}" cy="${y - 3}" r="3.4" fill="#FFF"/></g>`
      : `<g stroke="none"><ellipse cx="${x}" cy="${y}" rx="${big ? 11 : 9}" ry="${big ? 14 : 12}" fill="#38203A"/><circle cx="${x + 3.4}" cy="${y - 4.6}" r="${big ? 5 : 3.9}" fill="#FFF"/><circle cx="${x - 3.4}" cy="${y + 5}" r="${big ? 2.8 : 2}" fill="#FFF"/></g>`;
    const arc = (x, up) => `<path d="M${x - 12} ${y + (up ? 5 : -3)}Q${x} ${y + (up ? -12 : 10)} ${x + 12} ${y + (up ? 5 : -3)}" fill="none" stroke="${ink}" stroke-width="7"/>`;
    switch (mood) {
      case 'joy': return arc(lx, true) + arc(rx, true);
      case 'calm': return arc(lx, false) + arc(rx, false);
      case 'wink': return open(lx) + arc(rx, true);
      case 'excited': return open(lx, true) + open(rx, true);
      default: return open(lx) + open(rx);
    }
  }

  function mouth(sp, mood) {
    const wideOpen = mood === 'joy' || mood === 'excited' || mood === 'wink';
    if (sp.beak) {
      const top = `<path d="M104 121Q120 104 136 121Q128 128 120 134Q112 128 104 121Z" fill="${sp.beak}" stroke-width="5"/>`;
      return wideOpen
        ? `<path d="M109 124Q120 130 131 124Q130 147 120 147Q110 147 109 124Z" fill="${MOUTH}" stroke-width="5"/>${top}` : top;
    }
    if (sp.wide) {
      return wideOpen
        ? `<path d="M80 122Q120 134 160 122Q154 160 120 160Q86 160 80 122Z" fill="${MOUTH}" stroke-width="5"/><path d="M98 151Q120 138 142 151Q132 160 120 160Q108 160 98 151Z" fill="#FF7F96" stroke="none"/>`
        : '<path d="M82 126Q120 156 158 126" fill="none"/>';
    }
    if (!wideOpen) {
      return '<path d="M120 123V129Q111 141 101 131M120 129Q129 141 139 131" fill="none" stroke-width="5"/>';
    }
    return `<path d="M99 128Q120 137 141 128Q140 157 120 157Q100 157 99 128Z" fill="${MOUTH}" stroke-width="5"/>` +
      '<path d="M107 149Q120 139 133 149Q128 157 120 157Q112 157 107 149Z" fill="#FF7F96" stroke="none"/>' +
      (sp.teeth ? '<path d="M112 132H128V141Q120 145 112 141Z" fill="#FFF" stroke-width="3"/><path d="M120 133V142" stroke-width="3"/>' : '');
  }

  function limb(d, sleeve, sp, shirt) {
    return `<path d="${d}" fill="none" stroke-width="31"/><path d="${d}" fill="none" stroke="${sp.limb || sp.fur}" stroke-width="20"/>` +
      `<path d="${sleeve}" fill="none" stroke="${shirt}" stroke-width="20" stroke-linecap="butt"/>`;
  }

  const ARMS = {
    down: ['M86 188Q58 200 62 232', 'M88 187Q74 193 67 203'],
    up: ['M86 190Q48 180 38 134', 'M88 190Q70 186 58 176'],
    hold: ['M86 188Q64 218 98 224', 'M88 187Q77 197 74 206'],
    hide: ['M82 196Q46 168 88 108', 'M86 197Q70 188 66 174']
  };

  function drawAnimal(id, { mood = 'happy', pose = 'down', shirt = null, crown = false, full = false, live = false } = {}) {
    const sp = SPECIES[id] || SPECIES.cat;
    const color = shirt || window.PLAYER_COLORS.find((c) => c.id === sp.color).hex;
    const cheeks = bare(both(`<ellipse cx="74" cy="${sp.wide ? 122 : 128}" rx="12" ry="7.5" fill="#FF7F92" opacity=".55"/>`));
    const head = `<g class="a-head"><g transform="translate(0 ${full ? 9 : 0})">${sp.back || ''}
      <g class="a-face"><ellipse cx="120" cy="108" rx="67" ry="56" fill="${sp.fur}" stroke="none"/>${sp.marks || ''}
      <ellipse cx="120" cy="108" rx="67" ry="56" fill="none"/>${cheeks}${sp.front || ''}
      <g class="a-eyes">${eyes(sp, mood)}</g>${sp.nose || ''}${mouth(sp, mood)}</g>
      ${crown ? '<path d="M82 60L76 18L100 36L120 8L140 36L164 18L158 60Q120 48 82 60Z" fill="#FFD23E"/><g stroke="none"><circle cx="120" cy="40" r="6" fill="#FF5D7A"/><circle cx="96" cy="46" r="4.5" fill="#4FC3F7"/><circle cx="144" cy="46" r="4.5" fill="#4FC3F7"/></g>' : ''}</g></g>`;
    const wrap = (box, body, cls) =>
      `<svg class="animal ${cls}${live ? ' live' : ''}" viewBox="${box}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g stroke="${INK}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;
    if (!full) return wrap(id === 'lion' ? '18 6 204 188' : '24 -4 192 180', head, 'bust');

    const [left, right] = pose === 'wave' ? ['down', 'up'] : [pose, pose];
    const arm = (key, cls) => {
      const body = limb(ARMS[key][0], ARMS[key][1], sp, color);
      return `<g class="${cls}">${cls === 'a-arm-r' ? flip(body) : body}</g>`;
    };
    const arms = arm(left, 'a-arm-l') + arm(right, 'a-arm-r');
    const feet = both(`<path d="M74 266Q74 248 96 248Q116 250 115 266Q114 277 95 277Q74 277 74 266Z" fill="${sp.feet || sp.fur}"/>`);
    const body = `<path d="M84 176Q66 204 76 250Q120 270 164 250Q174 204 156 176Z" fill="${sp.fur}"/>
      <path d="M88 166Q72 178 72 236Q120 254 168 236Q168 178 152 166Q120 184 88 166Z" fill="${color}"/>
      <path d="M120 192L126 205 140 206 129 215 133 229 120 221 107 229 111 215 100 206 114 205Z" fill="#FFF" stroke="none" opacity=".88"/>`;
    return wrap('0 -14 240 300',
      `<g class="a-tail">${sp.tail || ''}</g>${feet}${body}${pose === 'hide' ? head + arms : arms + head}`, 'whole');
  }

  window.drawAnimal = drawAnimal;
  window.AVATARS = Object.entries(SPECIES).map(([id, sp]) => ({
    id, defaultName: sp.name, colorId: sp.color, svg: drawAnimal(id)
  }));
})();
