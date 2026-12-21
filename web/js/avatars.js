(function () {
  window.PLAYER_COLORS = [
    { id: 'coral',  name: 'Coral',  hex: '#FF6B6B', dark: '#D64545', soft: '#FFE8E8' },
    { id: 'sky',    name: 'Sky',    hex: '#38BDF8', dark: '#0284C7', soft: '#E0F2FE' },
    { id: 'mint',   name: 'Mint',   hex: '#34D399', dark: '#059669', soft: '#D1FAE5' },
    { id: 'sunny',  name: 'Sunny',  hex: '#FBBF24', dark: '#D97706', soft: '#FEF3C7' },
    { id: 'grape',  name: 'Grape',  hex: '#A78BFA', dark: '#7C3AED', soft: '#EDE9FE' },
    { id: 'peach',  name: 'Peach',  hex: '#FB923C', dark: '#EA580C', soft: '#FFEDD5' },
    { id: 'berry',  name: 'Berry',  hex: '#F472B6', dark: '#DB2777', soft: '#FCE7F3' },
    { id: 'teal',   name: 'Teal',   hex: '#2DD4BF', dark: '#0D9488', soft: '#CCFBF1' }
  ];

  window.AVATARS = [
    {
      id: 'cat',
      defaultName: 'Kitty',
      colorId: 'coral',
      svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M22 46 L16 18 L40 31 Z" fill="#FFB86C" stroke="#5A3921" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M78 46 L84 18 L60 31 Z" fill="#FFB86C" stroke="#5A3921" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M25 40 L21 24 L35 32 Z" fill="#FF9EB5"/>
        <path d="M75 40 L79 24 L65 32 Z" fill="#FF9EB5"/>
        <ellipse cx="50" cy="56" rx="31" ry="27" fill="#FFD19B" stroke="#5A3921" stroke-width="3.5"/>
        <path d="M44 30 L47 41 M50 29 L50 40 M56 30 L53 41" stroke="#D97B30" stroke-width="3.5" stroke-linecap="round"/>
        <circle cx="38" cy="54" r="4.5" fill="#3B2416"/><circle cx="39.5" cy="52.3" r="1.6" fill="#FFF"/>
        <circle cx="62" cy="54" r="4.5" fill="#3B2416"/><circle cx="63.5" cy="52.3" r="1.6" fill="#FFF"/>
        <ellipse cx="29" cy="63" rx="6" ry="3.5" fill="#FF9EB5" opacity="0.7"/>
        <ellipse cx="71" cy="63" rx="6" ry="3.5" fill="#FF9EB5" opacity="0.7"/>
        <path d="M45 61 L55 61 L50 67 Z" fill="#FF6B8B" stroke="#5A3921" stroke-width="2" stroke-linejoin="round"/>
        <path d="M50 67 Q45 73 41 69 M50 67 Q55 73 59 69" fill="none" stroke="#5A3921" stroke-width="3" stroke-linecap="round"/>
        <path d="M12 58 L27 60 M13 66 L27 64 M88 58 L73 60 M87 66 L73 64" stroke="#5A3921" stroke-width="2.5" stroke-linecap="round"/>
      </svg>`
    },
    {
      id: 'dog',
      defaultName: 'Puppy',
      colorId: 'sky',
      svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <ellipse cx="20" cy="53" rx="11" ry="20" transform="rotate(14 20 53)" fill="#9E6B43" stroke="#4D2F18" stroke-width="3.5"/>
        <ellipse cx="80" cy="53" rx="11" ry="20" transform="rotate(-14 80 53)" fill="#9E6B43" stroke="#4D2F18" stroke-width="3.5"/>
        <ellipse cx="50" cy="55" rx="30" ry="28" fill="#D4A373" stroke="#4D2F18" stroke-width="3.5"/>
        <ellipse cx="50" cy="65" rx="17" ry="13" fill="#FAEDCD"/>
        <circle cx="38" cy="49" r="4.8" fill="#2D1B10"/><circle cx="39.5" cy="47.2" r="1.7" fill="#FFF"/>
        <circle cx="62" cy="49" r="4.8" fill="#2D1B10"/><circle cx="63.5" cy="47.2" r="1.7" fill="#FFF"/>
        <ellipse cx="62" cy="42" rx="11" ry="9" fill="#9E6B43" opacity="0.35"/>
        <ellipse cx="50" cy="59" rx="6.5" ry="4.5" fill="#3B2416"/>
        <ellipse cx="48" cy="57.5" rx="2" ry="1" fill="#FFF" opacity="0.7"/>
        <path d="M50 63.5 L50 68 Q43 73 40 69 M50 68 Q57 73 60 69" fill="none" stroke="#4D2F18" stroke-width="3" stroke-linecap="round"/>
        <path d="M46 70 Q50 80 54 70 Z" fill="#FF7A99" stroke="#4D2F18" stroke-width="2" stroke-linejoin="round"/>
      </svg>`
    },
    {
      id: 'bunny',
      defaultName: 'Bunny',
      colorId: 'berry',
      svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <ellipse cx="36" cy="24" rx="9" ry="20" transform="rotate(-10 36 24)" fill="#FFF5F7" stroke="#6D435A" stroke-width="3.5"/>
        <ellipse cx="36" cy="26" rx="4.8" ry="13" transform="rotate(-10 36 26)" fill="#FFB3C6"/>
        <ellipse cx="64" cy="24" rx="9" ry="20" transform="rotate(10 64 24)" fill="#FFF5F7" stroke="#6D435A" stroke-width="3.5"/>
        <ellipse cx="64" cy="26" rx="4.8" ry="13" transform="rotate(10 64 26)" fill="#FFB3C6"/>
        <ellipse cx="50" cy="60" rx="30" ry="26" fill="#FFF5F7" stroke="#6D435A" stroke-width="3.5"/>
        <circle cx="38" cy="56" r="4.5" fill="#3B2430"/><circle cx="39.5" cy="54.2" r="1.6" fill="#FFF"/>
        <circle cx="62" cy="56" r="4.5" fill="#3B2430"/><circle cx="63.5" cy="54.2" r="1.6" fill="#FFF"/>
        <ellipse cx="28" cy="64" rx="6.5" ry="4" fill="#FFB3C6" opacity="0.8"/>
        <ellipse cx="72" cy="64" rx="6.5" ry="4" fill="#FFB3C6" opacity="0.8"/>
        <ellipse cx="50" cy="63" rx="4.5" ry="3.2" fill="#FF7597"/>
        <path d="M50 66.2 Q45 72 42 68 M50 66.2 Q55 72 58 68" fill="none" stroke="#6D435A" stroke-width="2.8" stroke-linecap="round"/>
        <rect x="46.5" y="70" width="3.5" height="5" rx="1" fill="#FFF" stroke="#6D435A" stroke-width="1.5"/>
        <rect x="50" y="70" width="3.5" height="5" rx="1" fill="#FFF" stroke="#6D435A" stroke-width="1.5"/>
      </svg>`
    },
    {
      id: 'fox',
      defaultName: 'Foxy',
      colorId: 'peach',
      svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M19 52 L16 17 L44 33 Z" fill="#F97316" stroke="#6B2C0A" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M81 52 L84 17 L56 33 Z" fill="#F97316" stroke="#6B2C0A" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M22 42 L20 25 L36 34 Z" fill="#FFF4E6"/>
        <path d="M78 42 L80 25 L64 34 Z" fill="#FFF4E6"/>
        <path d="M18 54 Q22 30 50 30 Q78 30 82 54 Q76 76 50 83 Q24 76 18 54 Z" fill="#F97316" stroke="#6B2C0A" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M19 55 Q34 54 44 68 L50 82 Q24 76 19 55 Z" fill="#FFF7ED"/>
        <path d="M81 55 Q66 54 56 68 L50 82 Q76 76 81 55 Z" fill="#FFF7ED"/>
        <circle cx="37" cy="51" r="4.5" fill="#2F180A"/><circle cx="38.5" cy="49.3" r="1.6" fill="#FFF"/>
        <circle cx="63" cy="51" r="4.5" fill="#2F180A"/><circle cx="64.5" cy="49.3" r="1.6" fill="#FFF"/>
        <ellipse cx="50" cy="70" rx="5.5" ry="4" fill="#2F180A"/>
        <path d="M44 76 Q50 80 56 76" fill="none" stroke="#6B2C0A" stroke-width="2.5" stroke-linecap="round"/>
      </svg>`
    },
    {
      id: 'bear',
      defaultName: 'Teddy',
      colorId: 'sunny',
      svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <circle cx="24" cy="29" r="13" fill="#B57A4A" stroke="#533219" stroke-width="3.5"/>
        <circle cx="24" cy="29" r="7" fill="#E8C39E"/>
        <circle cx="76" cy="29" r="13" fill="#B57A4A" stroke="#533219" stroke-width="3.5"/>
        <circle cx="76" cy="29" r="7" fill="#E8C39E"/>
        <ellipse cx="50" cy="57" rx="32" ry="28" fill="#B57A4A" stroke="#533219" stroke-width="3.5"/>
        <ellipse cx="50" cy="65" rx="15" ry="12" fill="#F2D7B6"/>
        <circle cx="37" cy="51" r="4.5" fill="#2E1A0C"/><circle cx="38.5" cy="49.3" r="1.5" fill="#FFF"/>
        <circle cx="63" cy="51" r="4.5" fill="#2E1A0C"/><circle cx="64.5" cy="49.3" r="1.5" fill="#FFF"/>
        <ellipse cx="26" cy="60" rx="5.5" ry="3.2" fill="#F29CB0" opacity="0.65"/>
        <ellipse cx="74" cy="60" rx="5.5" ry="3.2" fill="#F29CB0" opacity="0.65"/>
        <ellipse cx="50" cy="61" rx="5.8" ry="4" fill="#3B2416"/>
        <path d="M50 65 L50 69 Q45 73 42 70 M50 69 Q55 73 58 70" fill="none" stroke="#533219" stroke-width="2.8" stroke-linecap="round"/>
      </svg>`
    },
    {
      id: 'dino',
      defaultName: 'Dino',
      colorId: 'mint',
      svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M40 28 L46 13 L53 26 L60 15 L66 30" fill="#FBBF24" stroke="#1F5137" stroke-width="3.2" stroke-linejoin="round"/>
        <ellipse cx="50" cy="56" rx="31" ry="27" fill="#4ADE80" stroke="#1F5137" stroke-width="3.5"/>
        <circle cx="29" cy="44" r="4.5" fill="#22C55E"/>
        <circle cx="72" cy="48" r="5.5" fill="#22C55E"/>
        <ellipse cx="50" cy="67" rx="22" ry="12" fill="#DCFCE7"/>
        <circle cx="38" cy="50" r="4.8" fill="#153826"/><circle cx="39.5" cy="48.2" r="1.7" fill="#FFF"/>
        <circle cx="62" cy="50" r="4.8" fill="#153826"/><circle cx="63.5" cy="48.2" r="1.7" fill="#FFF"/>
        <circle cx="44" cy="62" r="2" fill="#1F5137"/>
        <circle cx="56" cy="62" r="2" fill="#1F5137"/>
        <path d="M35 69 Q50 79 65 69" fill="none" stroke="#1F5137" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M42 73 L45 70 L48 74 M52 74 L55 70 L58 73" fill="#FFF" stroke="#1F5137" stroke-width="1.4" stroke-linejoin="round"/>
      </svg>`
    },
    {
      id: 'unicorn',
      defaultName: 'Sparkle',
      colorId: 'grape',
      svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M50 8 L58 34 L42 34 Z" fill="#FCD34D" stroke="#6D28D9" stroke-width="3" stroke-linejoin="round"/>
        <path d="M45 26 L55 23 M47 18 L54 16" stroke="#F59E0B" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M26 42 L20 22 L38 33 Z" fill="#FFFFFF" stroke="#6D28D9" stroke-width="3" stroke-linejoin="round"/>
        <path d="M74 42 L80 22 L62 33 Z" fill="#FFFFFF" stroke="#6D28D9" stroke-width="3" stroke-linejoin="round"/>
        <ellipse cx="50" cy="59" rx="29" ry="26" fill="#FFFFFF" stroke="#6D28D9" stroke-width="3.5"/>
        <path d="M30 37 Q41 28 53 35 Q43 44 29 44 Z" fill="#F472B6"/>
        <path d="M45 34 Q59 26 70 36 Q60 44 45 41 Z" fill="#38BDF8"/>
        <path d="M36 33 Q47 26 57 33 Q50 38 36 37 Z" fill="#A78BFA"/>
        <circle cx="38" cy="56" r="4.5" fill="#3B0764"/><circle cx="39.5" cy="54.2" r="1.7" fill="#FFF"/>
        <circle cx="62" cy="56" r="4.5" fill="#3B0764"/><circle cx="63.5" cy="54.2" r="1.7" fill="#FFF"/>
        <ellipse cx="29" cy="64" rx="6" ry="3.6" fill="#F9A8D4" opacity="0.8"/>
        <ellipse cx="71" cy="64" rx="6" ry="3.6" fill="#F9A8D4" opacity="0.8"/>
        <ellipse cx="50" cy="68" rx="13" ry="9" fill="#FCE7F3"/>
        <circle cx="45" cy="67" r="1.8" fill="#831843"/>
        <circle cx="55" cy="67" r="1.8" fill="#831843"/>
        <path d="M45 73 Q50 76 55 73" fill="none" stroke="#831843" stroke-width="2.4" stroke-linecap="round"/>
      </svg>`
    },
    {
      id: 'penguin',
      defaultName: 'Pip',
      colorId: 'teal',
      svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <ellipse cx="50" cy="55" rx="30" ry="32" fill="#334155" stroke="#0F172A" stroke-width="3.5"/>
        <path d="M27 56 Q27 36 42 36 Q48 36 50 42 Q52 36 58 36 Q73 36 73 56 Q73 82 50 83 Q27 82 27 56 Z" fill="#FFFFFF"/>
        <circle cx="38" cy="50" r="4.8" fill="#0F172A"/><circle cx="39.5" cy="48.2" r="1.7" fill="#FFF"/>
        <circle cx="62" cy="50" r="4.8" fill="#0F172A"/><circle cx="63.5" cy="48.2" r="1.7" fill="#FFF"/>
        <ellipse cx="29" cy="59" rx="5.5" ry="3.2" fill="#FDA4AF" opacity="0.8"/>
        <ellipse cx="71" cy="59" rx="5.5" ry="3.2" fill="#FDA4AF" opacity="0.8"/>
        <path d="M41 58 Q50 53 59 58 L50 69 Z" fill="#F59E0B" stroke="#92400E" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M43 24 Q50 17 57 24" fill="none" stroke="#38BDF8" stroke-width="4" stroke-linecap="round"/>
      </svg>`
    },
    {
      id: 'owl',
      defaultName: 'Hoot',
      colorId: 'grape',
      svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M21 36 L18 17 L39 28 Z" fill="#8B5CF6" stroke="#3B0764" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M79 36 L82 17 L61 28 Z" fill="#8B5CF6" stroke="#3B0764" stroke-width="3.5" stroke-linejoin="round"/>
        <ellipse cx="50" cy="56" rx="31" ry="29" fill="#A78BFA" stroke="#3B0764" stroke-width="3.5"/>
        <circle cx="36" cy="50" r="14" fill="#FFF7ED" stroke="#3B0764" stroke-width="3"/>
        <circle cx="64" cy="50" r="14" fill="#FFF7ED" stroke="#3B0764" stroke-width="3"/>
        <circle cx="37" cy="50" r="5.5" fill="#1E1B4B"/><circle cx="39" cy="48" r="2" fill="#FFF"/>
        <circle cx="63" cy="50" r="5.5" fill="#1E1B4B"/><circle cx="65" cy="48" r="2" fill="#FFF"/>
        <path d="M44 57 L56 57 L50 69 Z" fill="#FBBF24" stroke="#92400E" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M38 74 Q44 79 50 74 Q56 79 62 74" fill="none" stroke="#EDE9FE" stroke-width="3" stroke-linecap="round"/>
      </svg>`
    },
    {
      id: 'frog',
      defaultName: 'Hoppy',
      colorId: 'mint',
      svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <circle cx="31" cy="34" r="13" fill="#4ADE80" stroke="#166534" stroke-width="3.5"/>
        <circle cx="69" cy="34" r="13" fill="#4ADE80" stroke="#166534" stroke-width="3.5"/>
        <ellipse cx="50" cy="59" rx="33" ry="25" fill="#4ADE80" stroke="#166534" stroke-width="3.5"/>
        <ellipse cx="50" cy="67" rx="22" ry="12" fill="#DCFCE7"/>
        <circle cx="31" cy="33" r="6.5" fill="#FFF"/><circle cx="31" cy="33" r="3.8" fill="#14532D"/><circle cx="32.5" cy="31.5" r="1.4" fill="#FFF"/>
        <circle cx="69" cy="33" r="6.5" fill="#FFF"/><circle cx="69" cy="33" r="3.8" fill="#14532D"/><circle cx="70.5" cy="31.5" r="1.4" fill="#FFF"/>
        <ellipse cx="26" cy="58" rx="6" ry="3.5" fill="#FF9EB5" opacity="0.8"/>
        <ellipse cx="74" cy="58" rx="6" ry="3.5" fill="#FF9EB5" opacity="0.8"/>
        <path d="M34 62 Q50 75 66 62" fill="none" stroke="#166534" stroke-width="3.2" stroke-linecap="round"/>
      </svg>`
    },
    {
      id: 'panda',
      defaultName: 'Mochi',
      colorId: 'sky',
      svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <circle cx="24" cy="29" r="13" fill="#1E293B"/>
        <circle cx="76" cy="29" r="13" fill="#1E293B"/>
        <ellipse cx="50" cy="56" rx="32" ry="28" fill="#FFFFFF" stroke="#1E293B" stroke-width="3.5"/>
        <ellipse cx="36" cy="52" rx="10" ry="12" transform="rotate(18 36 52)" fill="#1E293B"/>
        <ellipse cx="64" cy="52" rx="10" ry="12" transform="rotate(-18 64 52)" fill="#1E293B"/>
        <circle cx="37" cy="51" r="4.2" fill="#FFF"/><circle cx="37.5" cy="51" r="2.2" fill="#0F172A"/>
        <circle cx="63" cy="51" r="4.2" fill="#FFF"/><circle cx="62.5" cy="51" r="2.2" fill="#0F172A"/>
        <ellipse cx="26" cy="64" rx="5.5" ry="3.2" fill="#FDA4AF" opacity="0.8"/>
        <ellipse cx="74" cy="64" rx="5.5" ry="3.2" fill="#FDA4AF" opacity="0.8"/>
        <ellipse cx="50" cy="62" rx="5.5" ry="3.8" fill="#1E293B"/>
        <path d="M50 65.8 L50 69 Q45 73 42 70 M50 69 Q55 73 58 70" fill="none" stroke="#1E293B" stroke-width="2.8" stroke-linecap="round"/>
      </svg>`
    },
    {
      id: 'lion',
      defaultName: 'Sunny',
      colorId: 'sunny',
      svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M50 10 L59 19 L72 15 L75 28 L88 33 L82 46 L90 57 L79 65 L80 79 L67 79 L59 90 L50 82 L41 90 L33 79 L20 79 L21 65 L10 57 L18 46 L12 33 L25 28 L28 15 L41 19 Z" fill="#F59E0B" stroke="#78350F" stroke-width="3" stroke-linejoin="round"/>
        <circle cx="32" cy="36" r="8" fill="#FCD34D" stroke="#78350F" stroke-width="2.5"/>
        <circle cx="68" cy="36" r="8" fill="#FCD34D" stroke="#78350F" stroke-width="2.5"/>
        <ellipse cx="50" cy="54" rx="24" ry="22" fill="#FDE68A" stroke="#78350F" stroke-width="3"/>
        <circle cx="41" cy="50" r="3.8" fill="#451A03"/><circle cx="42.2" cy="48.5" r="1.4" fill="#FFF"/>
        <circle cx="59" cy="50" r="3.8" fill="#451A03"/><circle cx="60.2" cy="48.5" r="1.4" fill="#FFF"/>
        <path d="M45 57 L55 57 L50 63 Z" fill="#78350F"/>
        <path d="M50 63 Q45 69 41 65 M50 63 Q55 69 59 65" fill="none" stroke="#78350F" stroke-width="2.8" stroke-linecap="round"/>
      </svg>`
    }
  ];
})();
