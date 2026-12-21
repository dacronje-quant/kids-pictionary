(function () {
  window.WORD_CATEGORIES = [
    { id: 'all',     label: 'All Packs' },
    { id: 'easy',    label: 'Easy Kids' },
    { id: 'ocean',   label: 'Under the Sea' },
    { id: 'animals', label: 'Animals' },
    { id: 'food',    label: 'Yummies' },
    { id: 'nature',  label: 'Nature' },
    { id: 'things',  label: 'Things' },
    { id: 'magic',   label: 'Magic & Fun' }
  ];

  const S = (body, bg = '#FFFBEB') =>
    `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="120" height="120" rx="18" fill="${bg}"/>${body}</svg>`;

  window.WORDS = [
    // ==================== UNDER THE SEA (12) ====================
    {
      id: 'whale', word: 'Whale', category: 'ocean', difficulty: 'easy',
      svg: S(`<g stroke="#17456D" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
        <path d="M47 36Q46 14 34 19M49 34Q58 10 65 20" stroke="#38BDF8" fill="none"/>
        <path d="M80 69Q94 70 94 53Q78 50 81 35Q94 33 98 43Q103 32 113 34Q117 49 103 54Q101 95 55 99Q11 100 11 68A35 33 0 0 1 80 69Z" fill="#60A5FA"/>
        <path d="M15 82Q47 94 66 81Q95 83 101 66Q97 96 55 99Q26 99 15 82Z" fill="#E0F2FE"/>
        <path d="M48 74Q51 97 74 84" fill="#3B82F6"/><path d="M18 74Q24 80 31 74" fill="none"/>
        <circle cx="36" cy="64" r="3.5" fill="#17456D"/></g>`, '#E0F7FF')
    },
    {
      id: 'starfish', word: 'Starfish', category: 'ocean', difficulty: 'easy',
      svg: S(`<path d="M48 41Q60 -19 72 41Q136 39 84 70Q108 127 60 90Q12 127 36 70Q-16 39 48 41Z" fill="#FB923C" stroke="#9A3412" stroke-width="4" stroke-linejoin="round"/>
        <g fill="#FFDE89"><circle cx="60" cy="32" r="4"/><circle cx="60" cy="43" r="3"/><circle cx="31" cy="53" r="4"/><circle cx="89" cy="53" r="4"/><circle cx="43" cy="86" r="4"/><circle cx="77" cy="86" r="4"/></g>
        <circle cx="49" cy="59" r="4" fill="#652A19"/><circle cx="71" cy="59" r="4" fill="#652A19"/>
        <path d="M52 70Q60 79 68 70" fill="none" stroke="#652A19" stroke-width="3.5" stroke-linecap="round"/>`, '#CCFBF1')
    },
    {
      id: 'jellyfish', word: 'Jellyfish', category: 'ocean', difficulty: 'easy',
      svg: S(`<g fill="none" stroke-linecap="round" stroke-width="6">
        <path d="M36 60C16 72 50 83 30 97M68 60C48 75 82 84 62 104" stroke="#A855F7"/>
        <path d="M52 60C34 77 68 86 48 102M84 60C68 75 99 82 83 96" stroke="#EC4899"/></g>
        <path d="M18 58C18 -2 102 -2 102 58Q91 74 81 58Q70 74 60 58Q49 74 39 58Q28 74 18 58Z" stroke="#86198F" stroke-width="3.5" fill="#F9A8D4"/>
        <path d="M31 38Q35 29 47 26" stroke="#FFF" stroke-width="6" stroke-linecap="round" fill="none"/>
        <g fill="#581C87"><circle cx="46" cy="43" r="4"/><circle cx="74" cy="43" r="4"/></g>
        <path d="M54 48Q60 56 66 48" stroke="#581C87" stroke-width="3.5" stroke-linecap="round" fill="none"/>`, '#F5F3FF')
    },
    {
      id: 'shell', word: 'Seashell', category: 'ocean', difficulty: 'easy',
      svg: S(`<g stroke="#BE496E" stroke-width="3.5" stroke-linejoin="round">
        <rect x="37" y="84" width="46" height="16" rx="7" fill="#FDA4AF"/>
        <path d="M48 93L14 61Q3 42 23 39Q22 19 43 27Q60 7 77 27Q98 19 97 39Q117 42 106 61L72 93Z" fill="#FBCFE8"/>
        <path d="M23 39L51 88M43 27L57 88M77 27L63 88M97 39L69 88" fill="none" stroke="#E87996" stroke-linecap="round"/></g>`, '#FFF7ED')
    },
    {
      id: 'anchor', word: 'Anchor', category: 'ocean', difficulty: 'easy',
      svg: S(`<g fill="none" stroke="#254E80" stroke-width="9" stroke-linecap="round">
        <circle cx="60" cy="24" r="11"/><path d="M60 35V99M36 48H84M21 68Q26 91 60 99Q94 91 99 68"/></g>
        <path d="M10 78L17 54L37 71ZM83 71L103 54L110 78Z" fill="#254E80" stroke="#254E80" stroke-width="4" stroke-linejoin="round"/>`, '#DBEAFE')
    },
    {
      id: 'pufferfish', word: 'Pufferfish', category: 'ocean', difficulty: 'easy',
      svg: S(`<g stroke="#92400E" stroke-width="3" stroke-linejoin="round">
        <path d="M82 60L108 42V78Z" fill="#F97316"/>
        <path d="M17 51L9 39L25 38L24 21L39 27L47 11L57 23L72 12L74 29L92 25L88 43L102 51L91 62L101 76L85 80L86 97L70 92L62 108L49 97L35 105L32 89L14 91L20 74L7 65Z" fill="#FCD34D"/>
        <path d="M67 55Q96 60 67 72Z" fill="#FB923C"/>
        <circle cx="39" cy="51" r="11" fill="#FFF"/><circle cx="35" cy="52" r="4" fill="#422006"/>
        <ellipse cx="21" cy="65" rx="10" ry="6" fill="#FB923C"/></g>
        <g fill="#D97706"><circle cx="55" cy="37" r="4"/><circle cx="67" cy="42" r="3"/><circle cx="38" cy="78" r="4"/><circle cx="56" cy="83" r="3"/></g>`, '#ECFEFF')
    },
    {
      id: 'crab', word: 'Crab', category: 'ocean', difficulty: 'fun',
      svg: S(`<g fill="none" stroke="#B91C1C" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
        <path d="M37 68L16 60L9 77M35 74L18 77L16 91M40 79L28 89V99M83 68L104 60L111 77M85 74L102 77L104 91M80 79L92 89V99M31 65L21 42M89 65L99 42"/>
        <path d="M14 18L21 32L34 23C45 51 11 57 9 35Q8 26 14 18ZM106 18L99 32L86 23C75 51 109 57 111 35Q112 26 106 18Z" fill="#F87171" stroke-width="3.5"/>
        <ellipse cx="60" cy="65" rx="34" ry="23" fill="#F87171" stroke-width="3.5"/>
        <circle cx="46" cy="42" r="10" fill="#FFF" stroke-width="3"/><circle cx="74" cy="42" r="10" fill="#FFF" stroke-width="3"/>
        <path d="M50 65Q60 78 70 65" stroke="#7F1D1D" stroke-width="3.5"/></g>
        <circle cx="48" cy="42" r="4"/><circle cx="72" cy="42" r="4"/>`, '#FFF7ED')
    },
    {
      id: 'octopus', word: 'Octopus', category: 'ocean', difficulty: 'fun',
      svg: S(`<g fill="none" stroke-linecap="round">
        <path d="M42 62Q25 83 12 66M78 62Q95 83 108 66M42 66Q32 103 15 86M78 66Q88 103 105 86M47 72Q49 104 30 101M73 72Q71 104 90 101M56 76L51 106M64 76L69 106" stroke="#7E22CE" stroke-width="10"/>
        <ellipse cx="60" cy="46" rx="35" ry="34" fill="#C084FC" stroke="#6B21A8" stroke-width="3.5"/>
        <path d="M37 34Q40 26 49 24" stroke="#F3E8FF" stroke-width="6"/>
        <path d="M52 55Q60 65 68 55" stroke="#4C1D95" stroke-width="4"/></g>
        <circle cx="46" cy="44" r="5" fill="#4C1D95"/><circle cx="74" cy="44" r="5" fill="#4C1D95"/>`, '#E0F2FE')
    },
    {
      id: 'submarine', word: 'Submarine', category: 'ocean', difficulty: 'fun',
      svg: S(`<g stroke="#92400E" stroke-width="3.5" stroke-linejoin="round">
        <path d="M49 40V21Q49 14 56 14H73V24H60V40" fill="#FBBF24"/>
        <rect x="38" y="35" width="34" height="16" rx="6" fill="#FB923C"/>
        <path d="M30 70L8 51V90Z" fill="#F97316"/>
        <rect x="21" y="46" width="90" height="48" rx="24" fill="#FDE047"/>
        <g fill="#7DD3FC"><circle cx="44" cy="69" r="8"/><circle cx="66" cy="69" r="8"/><circle cx="88" cy="69" r="8"/></g></g>
        <g fill="none" stroke="#38BDF8" stroke-width="3"><circle cx="91" cy="33" r="4"/><circle cx="101" cy="18" r="7"/></g>`, '#E0F2FE')
    },
    {
      id: 'lighthouse', word: 'Lighthouse', category: 'ocean', difficulty: 'fun',
      svg: S(`<path d="M52 30L8 14V46ZM68 30L112 14V46Z" fill="#FDE047"/>
        <g stroke="#334155" stroke-width="3.5" stroke-linejoin="round">
        <path d="M47 40L37 101H83L73 40Z" fill="white"/>
        <path d="M44 55L76 55L79 70H41ZM39 84H81L83 101H37Z" fill="#F43F5E" stroke="none"/>
        <rect x="46" y="22" width="28" height="17" fill="#FACC15"/>
        <path d="M39 22L60 7L81 22ZM39 39H81V46H39Z" fill="#E11D48"/>
        <path d="M54 101V90Q60 81 66 90V101Z" fill="#475569"/></g>
        <path d="M11 103Q23 93 35 103T59 103T83 103T107 103" fill="none" stroke="#0EA5E9" stroke-width="6" stroke-linecap="round"/>`, '#F0F9FF')
    },
    {
      id: 'dolphin', word: 'Dolphin', category: 'ocean', difficulty: 'fun',
      svg: S(`<path d="M20 56Q21 33 48 31Q59 14 76 17Q66 23 66 34Q98 44 95 79Q108 77 112 91Q102 87 93 91Q85 104 71 100Q74 88 84 82Q76 62 59 62Q59 73 46 78L43 62Q11 76 7 65Q6 60 20 56Z" fill="#60A5FA" stroke="#1E3A8A" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M24 63Q45 44 72 61L59 60L43 60Z" fill="#DBEAFE"/>
        <circle cx="32" cy="48" r="4" fill="#172554"/>
        <path d="M10 92Q20 82 30 92T50 92" fill="none" stroke="#2DD4BF" stroke-width="5" stroke-linecap="round"/>`, '#ECFEFF')
    },
    {
      id: 'sandcastle', word: 'Sandcastle', category: 'ocean', difficulty: 'fun',
      svg: S(`<ellipse cx="60" cy="98" rx="55" ry="11" fill="#FDE68A"/>
        <g stroke="#92400E" stroke-width="3.5" stroke-linejoin="round">
        <path d="M58 42V10L85 19L58 28" fill="#FB7185"/>
        <path d="M37 94L41 39H51V47H67V39H77L82 94Z" fill="#FDE68A"/>
        <path d="M13 98L17 59H28V67H38V59H48L46 98ZM74 98L72 59H82V67H92V59H103L107 98Z" fill="#FBBF24"/>
        <path d="M51 98V82Q60 70 69 82V98" fill="#B45309"/></g>
        <g fill="#92400E"><rect x="55" y="54" width="9" height="13" rx="4"/><circle cx="30" cy="81" r="4"/><circle cx="90" cy="81" r="4"/></g>`, '#E0F2FE')
    },

    // ==================== ANIMALS (16) ====================
    {
      id: 'cat', word: 'Cat', category: 'animals', difficulty: 'easy',
      svg: S(`<path d="M32 52 L26 22 L50 38 Z" fill="#FFB86C" stroke="#5A3921" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M88 52 L94 22 L70 38 Z" fill="#FFB86C" stroke="#5A3921" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M35 46 L31 30 L45 39 Z" fill="#FF9EB5"/><path d="M85 46 L89 30 L75 39 Z" fill="#FF9EB5"/>
        <ellipse cx="60" cy="64" rx="34" ry="29" fill="#FFD19B" stroke="#5A3921" stroke-width="3.5"/>
        <circle cx="47" cy="60" r="4.5" fill="#3B2416"/><circle cx="73" cy="60" r="4.5" fill="#3B2416"/>
        <path d="M55 68 L65 68 L60 74 Z" fill="#FF6B8B"/>
        <path d="M60 74 Q54 81 49 77 M60 74 Q66 81 71 77" fill="none" stroke="#5A3921" stroke-width="3" stroke-linecap="round"/>
        <path d="M18 65 L35 67 M18 73 L35 72 M102 65 L85 67 M102 73 L85 72" stroke="#5A3921" stroke-width="2.5" stroke-linecap="round"/>`, '#FFF0E6')
    },
    {
      id: 'dog', word: 'Dog', category: 'animals', difficulty: 'easy',
      svg: S(`<ellipse cx="26" cy="62" rx="12" ry="24" transform="rotate(14 26 62)" fill="#9E6B43" stroke="#4D2F18" stroke-width="3.5"/>
        <ellipse cx="94" cy="62" rx="12" ry="24" transform="rotate(-14 94 62)" fill="#9E6B43" stroke="#4D2F18" stroke-width="3.5"/>
        <ellipse cx="60" cy="60" rx="32" ry="30" fill="#D4A373" stroke="#4D2F18" stroke-width="3.5"/>
        <ellipse cx="60" cy="72" rx="18" ry="14" fill="#FAEDCD"/>
        <circle cx="47" cy="54" r="5" fill="#2D1B10"/><circle cx="73" cy="54" r="5" fill="#2D1B10"/>
        <ellipse cx="60" cy="65" rx="7" ry="5" fill="#3B2416"/>
        <path d="M60 70 L60 76 Q53 81 49 77 M60 76 Q67 81 71 77" fill="none" stroke="#4D2F18" stroke-width="3" stroke-linecap="round"/>
        <path d="M55 77 Q60 90 65 77 Z" fill="#FF7A99" stroke="#4D2F18" stroke-width="2"/>`, '#FEF3C7')
    },
    {
      id: 'fish', word: 'Fish', category: 'animals', difficulty: 'easy',
      svg: S(`<path d="M80 60 L106 38 L106 82 Z" fill="#FB923C" stroke="#9A3412" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M46 37 Q56 18 72 37 Z" fill="#FBBF24" stroke="#9A3412" stroke-width="3"/>
        <ellipse cx="52" cy="60" rx="35" ry="24" fill="#38BDF8" stroke="#075985" stroke-width="3.5"/>
        <path d="M60 40 Q52 60 60 80 M72 44 Q66 60 72 76" fill="none" stroke="#0284C7" stroke-width="3" stroke-linecap="round"/>
        <circle cx="32" cy="55" r="5.5" fill="#FFF" stroke="#075985" stroke-width="2.5"/><circle cx="31" cy="55" r="2.8" fill="#0F172A"/>
        <path d="M18 66 Q24 70 30 66" fill="none" stroke="#075985" stroke-width="3" stroke-linecap="round"/>
        <circle cx="24" cy="30" r="5" fill="#BAE6FD" stroke="#0284C7" stroke-width="2"/><circle cx="15" cy="20" r="3.5" fill="#BAE6FD" stroke="#0284C7" stroke-width="2"/>`, '#E0F2FE')
    },
    {
      id: 'bird', word: 'Bird', category: 'animals', difficulty: 'easy',
      svg: S(`<path d="M74 68 L104 54 L94 74 Z" fill="#38BDF8" stroke="#075985" stroke-width="3" stroke-linejoin="round"/>
        <path d="M44 82 L44 98 M37 98 L49 98 M64 82 L64 98 M58 98 L70 98" stroke="#D97706" stroke-width="3.5" stroke-linecap="round"/>
        <ellipse cx="56" cy="62" rx="30" ry="24" fill="#60A5FA" stroke="#1E3A8A" stroke-width="3.5"/>
        <path d="M42 63 Q60 52 72 68 Q56 80 42 63 Z" fill="#93C5FD" stroke="#1E3A8A" stroke-width="3"/>
        <path d="M27 54 L10 60 L28 66 Z" fill="#FBBF24" stroke="#92400E" stroke-width="3" stroke-linejoin="round"/>
        <circle cx="38" cy="51" r="4.5" fill="#0F172A"/><circle cx="39.5" cy="49.5" r="1.6" fill="#FFF"/>
        <path d="M52 38 Q56 26 62 36" fill="none" stroke="#1E3A8A" stroke-width="3.5" stroke-linecap="round"/>`, '#EFF6FF')
    },
    {
      id: 'frog', word: 'Frog', category: 'animals', difficulty: 'easy',
      svg: S(`<circle cx="38" cy="38" r="14" fill="#4ADE80" stroke="#166534" stroke-width="3.5"/>
        <circle cx="82" cy="38" r="14" fill="#4ADE80" stroke="#166534" stroke-width="3.5"/>
        <ellipse cx="60" cy="66" rx="38" ry="28" fill="#4ADE80" stroke="#166534" stroke-width="3.5"/>
        <ellipse cx="60" cy="77" rx="25" ry="13" fill="#DCFCE7"/>
        <circle cx="38" cy="37" r="7" fill="#FFF"/><circle cx="38" cy="37" r="4" fill="#14532D"/>
        <circle cx="82" cy="37" r="7" fill="#FFF"/><circle cx="82" cy="37" r="4" fill="#14532D"/>
        <path d="M40 67 Q60 84 80 67" fill="none" stroke="#166534" stroke-width="3.5" stroke-linecap="round"/>
        <circle cx="28" cy="65" r="5" fill="#FDA4AF" opacity="0.75"/><circle cx="92" cy="65" r="5" fill="#FDA4AF" opacity="0.75"/>`, '#ECFDF5')
    },
    {
      id: 'bunny', word: 'Bunny', category: 'animals', difficulty: 'easy',
      svg: S(`<ellipse cx="44" cy="30" rx="10" ry="22" transform="rotate(-10 44 30)" fill="#FFF" stroke="#6D435A" stroke-width="3.5"/>
        <ellipse cx="44" cy="32" rx="5" ry="14" transform="rotate(-10 44 32)" fill="#FBCFE8"/>
        <ellipse cx="76" cy="30" rx="10" ry="22" transform="rotate(10 76 30)" fill="#FFF" stroke="#6D435A" stroke-width="3.5"/>
        <ellipse cx="76" cy="32" rx="5" ry="14" transform="rotate(10 76 32)" fill="#FBCFE8"/>
        <ellipse cx="60" cy="71" rx="33" ry="28" fill="#FFF" stroke="#6D435A" stroke-width="3.5"/>
        <circle cx="46" cy="66" r="4.5" fill="#3B2430"/><circle cx="74" cy="66" r="4.5" fill="#3B2430"/>
        <ellipse cx="60" cy="74" rx="5" ry="3.5" fill="#F472B6"/>
        <path d="M60 77.5 Q54 84 50 80 M60 77.5 Q66 84 70 80" fill="none" stroke="#6D435A" stroke-width="3" stroke-linecap="round"/>
        <rect x="55" y="81" width="10" height="8" rx="2" fill="#FFF" stroke="#6D435A" stroke-width="2"/><line x1="60" y1="81" x2="60" y2="89" stroke="#6D435A" stroke-width="2"/>`, '#FDF2F8')
    },
    {
      id: 'bee', word: 'Bee', category: 'animals', difficulty: 'easy',
      svg: S(`<ellipse cx="46" cy="34" rx="15" ry="19" transform="rotate(-25 46 34)" fill="#E0F2FE" stroke="#0369A1" stroke-width="3"/>
        <ellipse cx="74" cy="34" rx="15" ry="19" transform="rotate(25 74 34)" fill="#E0F2FE" stroke="#0369A1" stroke-width="3"/>
        <path d="M92 66 L106 66 L92 73 Z" fill="#1F2937"/>
        <ellipse cx="60" cy="66" rx="34" ry="24" fill="#FACC15" stroke="#1F2937" stroke-width="3.5"/>
        <path d="M52 43 L52 89 M68 43 L68 89 M82 48 L82 84" stroke="#1F2937" stroke-width="8" stroke-linecap="round"/>
        <circle cx="38" cy="61" r="4.5" fill="#1F2937"/><circle cx="39.5" cy="59.5" r="1.5" fill="#FFF"/>
        <path d="M30 72 Q36 77 42 73" fill="none" stroke="#1F2937" stroke-width="3" stroke-linecap="round"/>
        <path d="M32 45 Q24 32 18 35 M40 42 Q37 28 31 28" fill="none" stroke="#1F2937" stroke-width="3" stroke-linecap="round"/>`, '#FEFCE8')
    },
    {
      id: 'butterfly', word: 'Butterfly', category: 'animals', difficulty: 'easy',
      svg: S(`<ellipse cx="35" cy="44" rx="22" ry="20" transform="rotate(-18 35 44)" fill="#F472B6" stroke="#831843" stroke-width="3.5"/>
        <ellipse cx="85" cy="44" rx="22" ry="20" transform="rotate(18 85 44)" fill="#F472B6" stroke="#831843" stroke-width="3.5"/>
        <ellipse cx="39" cy="78" rx="17" ry="16" transform="rotate(15 39 78)" fill="#A78BFA" stroke="#4C1D95" stroke-width="3.5"/>
        <ellipse cx="81" cy="78" rx="17" ry="16" transform="rotate(-15 81 78)" fill="#A78BFA" stroke="#4C1D95" stroke-width="3.5"/>
        <circle cx="32" cy="42" r="7" fill="#FDE047"/><circle cx="88" cy="42" r="7" fill="#FDE047"/>
        <circle cx="38" cy="79" r="5" fill="#67E8F9"/><circle cx="82" cy="79" r="5" fill="#67E8F9"/>
        <ellipse cx="60" cy="60" rx="7" ry="28" fill="#1F2937"/>
        <circle cx="60" cy="30" r="8" fill="#1F2937"/>
        <path d="M56 24 Q46 10 38 15 M64 24 Q74 10 82 15" fill="none" stroke="#1F2937" stroke-width="3" stroke-linecap="round"/>`, '#FDF4FF')
    },
    {
      id: 'snail', word: 'Snail', category: 'animals', difficulty: 'easy',
      svg: S(`<path d="M22 86 Q20 72 34 72 L96 72 Q105 72 103 86 Q100 94 60 94 Q24 94 22 86 Z" fill="#FDE68A" stroke="#78350F" stroke-width="3.5"/>
        <circle cx="52" cy="56" r="26" fill="#FB923C" stroke="#7C2D12" stroke-width="3.5"/>
        <path d="M52 56 m-16 0 a16 16 0 1 0 32 0 a12 12 0 1 0 -24 0 a7 7 0 1 0 14 0" fill="none" stroke="#7C2D12" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M90 73 L96 46 M98 73 L106 49" stroke="#78350F" stroke-width="3.5" stroke-linecap="round"/>
        <circle cx="96" cy="45" r="5" fill="#FFF" stroke="#78350F" stroke-width="2.5"/><circle cx="96" cy="45" r="2.2" fill="#0F172A"/>
        <circle cx="106" cy="48" r="5" fill="#FFF" stroke="#78350F" stroke-width="2.5"/><circle cx="106" cy="48" r="2.2" fill="#0F172A"/>`, '#FFF7ED')
    },
    {
      id: 'turtle', word: 'Turtle', category: 'animals', difficulty: 'easy',
      svg: S(`<ellipse cx="28" cy="84" rx="10" ry="8" fill="#4ADE80" stroke="#14532D" stroke-width="3"/>
        <ellipse cx="72" cy="84" rx="10" ry="8" fill="#4ADE80" stroke="#14532D" stroke-width="3"/>
        <circle cx="94" cy="64" r="14" fill="#4ADE80" stroke="#14532D" stroke-width="3.5"/>
        <circle cx="98" cy="60" r="3" fill="#14532D"/><path d="M92 70 Q98 74 103 69" fill="none" stroke="#14532D" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M16 74 Q16 32 52 32 Q88 32 88 74 Z" fill="#15803D" stroke="#14532D" stroke-width="3.5"/>
        <path d="M36 42 L52 38 L68 42 L68 62 L52 68 L36 62 Z" fill="#22C55E" stroke="#14532D" stroke-width="2.5"/>
        <rect x="14" y="70" width="74" height="10" rx="5" fill="#FBBF24" stroke="#78350F" stroke-width="3"/>`, '#ECFDF5')
    },
    {
      id: 'duck', word: 'Duck', category: 'animals', difficulty: 'easy',
      svg: S(`<ellipse cx="56" cy="74" rx="34" ry="22" fill="#FACC15" stroke="#854D0E" stroke-width="3.5"/>
        <circle cx="44" cy="40" r="20" fill="#FACC15" stroke="#854D0E" stroke-width="3.5"/>
        <path d="M26 42 L8 46 Q12 56 29 52 Z" fill="#F97316" stroke="#9A3412" stroke-width="3" stroke-linejoin="round"/>
        <circle cx="38" cy="36" r="4" fill="#1F2937"/><circle cx="39" cy="34.8" r="1.4" fill="#FFF"/>
        <path d="M46 72 Q68 64 78 78 Q58 88 46 72 Z" fill="#FDE047" stroke="#854D0E" stroke-width="3"/>
        <path d="M16 96 Q38 88 60 96 Q82 88 104 96" fill="none" stroke="#38BDF8" stroke-width="4" stroke-linecap="round"/>`, '#FEFCE8')
    },
    {
      id: 'pig', word: 'Pig', category: 'animals', difficulty: 'easy',
      svg: S(`<path d="M28 48 L22 22 L46 36 Z" fill="#F9A8D4" stroke="#831843" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M92 48 L98 22 L74 36 Z" fill="#F9A8D4" stroke="#831843" stroke-width="3.5" stroke-linejoin="round"/>
        <ellipse cx="60" cy="64" rx="35" ry="30" fill="#FBCFE8" stroke="#831843" stroke-width="3.5"/>
        <circle cx="45" cy="54" r="4.5" fill="#1F2937"/><circle cx="75" cy="54" r="4.5" fill="#1F2937"/>
        <ellipse cx="60" cy="72" rx="16" ry="12" fill="#F472B6" stroke="#831843" stroke-width="3"/>
        <ellipse cx="54" cy="72" rx="3.2" ry="5" fill="#831843"/><ellipse cx="66" cy="72" rx="3.2" ry="5" fill="#831843"/>`, '#FDF2F8')
    },
    {
      id: 'elephant', word: 'Elephant', category: 'animals', difficulty: 'fun',
      svg: S(`<ellipse cx="26" cy="54" rx="20" ry="25" fill="#94A3B8" stroke="#334155" stroke-width="3.5"/>
        <ellipse cx="26" cy="56" rx="11" ry="16" fill="#FBCFE8"/>
        <ellipse cx="94" cy="54" rx="20" ry="25" fill="#94A3B8" stroke="#334155" stroke-width="3.5"/>
        <ellipse cx="94" cy="56" rx="11" ry="16" fill="#FBCFE8"/>
        <ellipse cx="60" cy="52" rx="28" ry="27" fill="#CBD5E1" stroke="#334155" stroke-width="3.5"/>
        <path d="M51 66 Q50 96 64 98 Q74 98 73 88 Q66 89 65 82 Q66 72 68 66 Z" fill="#CBD5E1" stroke="#334155" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M46 72 L36 86 L50 76" fill="#FFF" stroke="#334155" stroke-width="2"/>
        <path d="M74 72 L84 86 L70 76" fill="#FFF" stroke="#334155" stroke-width="2"/>
        <circle cx="48" cy="49" r="4.5" fill="#0F172A"/><circle cx="72" cy="49" r="4.5" fill="#0F172A"/>`, '#F1F5F9')
    },
    {
      id: 'lion', word: 'Lion', category: 'animals', difficulty: 'fun',
      svg: S(`<path d="M60 12 L69 22 L83 18 L86 32 L100 38 L94 52 L102 64 L90 73 L91 88 L76 88 L68 100 L60 91 L52 100 L44 88 L29 88 L30 73 L18 64 L26 52 L20 38 L34 32 L37 18 L51 22 Z" fill="#F59E0B" stroke="#78350F" stroke-width="3" stroke-linejoin="round"/>
        <ellipse cx="60" cy="60" rx="26" ry="24" fill="#FDE68A" stroke="#78350F" stroke-width="3.5"/>
        <circle cx="50" cy="56" r="4" fill="#451A03"/><circle cx="70" cy="56" r="4" fill="#451A03"/>
        <path d="M54 64 L66 64 L60 70 Z" fill="#78350F"/>
        <path d="M60 70 Q54 76 49 72 M60 70 Q66 76 71 72" fill="none" stroke="#78350F" stroke-width="3" stroke-linecap="round"/>`, '#FEF3C7')
    },
    {
      id: 'shark', word: 'Shark', category: 'animals', difficulty: 'fun',
      svg: S(`<path d="M52 44 L66 16 L76 46 Z" fill="#64748B" stroke="#1E293B" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M90 62 L110 42 L106 62 L112 80 Z" fill="#64748B" stroke="#1E293B" stroke-width="3" stroke-linejoin="round"/>
        <path d="M12 66 Q30 40 72 44 Q92 50 96 64 Q80 84 44 84 Q18 82 12 66 Z" fill="#94A3B8" stroke="#1E293B" stroke-width="3.5"/>
        <path d="M16 68 Q40 82 86 72 Q62 84 40 83 Q22 81 16 68 Z" fill="#F8FAFC"/>
        <path d="M22 69 L30 76 L34 69 L40 76 L46 69" fill="#FFF" stroke="#1E293B" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="34" cy="56" r="4" fill="#0F172A"/>
        <path d="M56 54 L54 68 M62 54 L60 68 M68 55 L66 67" stroke="#334155" stroke-width="2.5" stroke-linecap="round"/>`, '#E0F2FE')
    },
    {
      id: 'giraffe', word: 'Giraffe', category: 'animals', difficulty: 'fun',
      svg: S(`<rect x="52" y="42" width="18" height="62" rx="8" fill="#FACC15" stroke="#78350F" stroke-width="3.5"/>
        <circle cx="58" cy="60" r="4" fill="#B45309"/><circle cx="65" cy="74" r="5" fill="#B45309"/><circle cx="57" cy="89" r="4" fill="#B45309"/>
        <path d="M48 30 L42 14 M70 30 L76 14" stroke="#78350F" stroke-width="3.5" stroke-linecap="round"/>
        <circle cx="42" cy="14" r="4" fill="#B45309"/><circle cx="76" cy="14" r="4" fill="#B45309"/>
        <ellipse cx="38" cy="36" rx="10" ry="6" transform="rotate(-25 38 36)" fill="#FACC15" stroke="#78350F" stroke-width="3"/>
        <ellipse cx="82" cy="36" rx="10" ry="6" transform="rotate(25 82 36)" fill="#FACC15" stroke="#78350F" stroke-width="3"/>
        <ellipse cx="60" cy="40" rx="22" ry="18" fill="#FDE047" stroke="#78350F" stroke-width="3.5"/>
        <ellipse cx="60" cy="48" rx="13" ry="8" fill="#FEF9C3"/>
        <circle cx="52" cy="36" r="3.5" fill="#451A03"/><circle cx="68" cy="36" r="3.5" fill="#451A03"/>
        <circle cx="56" cy="48" r="2" fill="#78350F"/><circle cx="64" cy="48" r="2" fill="#78350F"/>`, '#FEFCE8')
    },

    // ==================== FOOD / YUMMIES (14) ====================
    {
      id: 'apple', word: 'Apple', category: 'food', difficulty: 'easy',
      svg: S(`<path d="M60 32 Q60 16 68 14" fill="none" stroke="#78350F" stroke-width="5" stroke-linecap="round"/>
        <path d="M64 26 Q82 14 88 28 Q74 36 64 26 Z" fill="#22C55E" stroke="#14532D" stroke-width="3"/>
        <path d="M60 38 C40 24 20 42 24 68 C27 90 45 102 60 94 C75 102 93 90 96 68 C100 42 80 24 60 38 Z" fill="#EF4444" stroke="#7F1D1D" stroke-width="3.5"/>
        <ellipse cx="42" cy="54" rx="7" ry="12" transform="rotate(20 42 54)" fill="#FCA5A5" opacity="0.65"/>`, '#FEF2F2')
    },
    {
      id: 'banana', word: 'Banana', category: 'food', difficulty: 'easy',
      svg: S(`<path d="M74 22 L84 18 L86 28 Q98 62 72 86 Q44 108 18 88 Q44 84 62 64 Q76 46 74 22 Z" fill="#FACC15" stroke="#854D0E" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M22 87 Q48 80 68 58" fill="none" stroke="#EAB308" stroke-width="3" stroke-linecap="round"/>
        <path d="M74 22 L84 18 L86 26 L75 29 Z" fill="#78350F"/>`, '#FEFCE8')
    },
    {
      id: 'pizza', word: 'Pizza', category: 'food', difficulty: 'easy',
      svg: S(`<path d="M18 32 Q60 10 102 32 L60 104 Z" fill="#FBBF24" stroke="#92400E" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M15 32 Q60 6 105 32 L98 44 Q60 22 22 44 Z" fill="#D97706" stroke="#78350F" stroke-width="3.5" stroke-linejoin="round"/>
        <circle cx="48" cy="52" r="8" fill="#EF4444" stroke="#991B1B" stroke-width="2.5"/>
        <circle cx="72" cy="56" r="8" fill="#EF4444" stroke="#991B1B" stroke-width="2.5"/>
        <circle cx="60" cy="77" r="7.5" fill="#EF4444" stroke="#991B1B" stroke-width="2.5"/>
        <circle cx="40" cy="39" r="3" fill="#22C55E"/><circle cx="79" cy="40" r="3" fill="#22C55E"/>`, '#FFF7ED')
    },
    {
      id: 'icecream', word: 'Ice Cream', category: 'food', difficulty: 'easy',
      svg: S(`<path d="M40 58 L80 58 L60 106 Z" fill="#E6A96B" stroke="#78350F" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M46 70 L74 70 M51 82 L69 82 M56 94 L64 94" stroke="#B45309" stroke-width="2.5"/>
        <circle cx="60" cy="33" r="19" fill="#F472B6" stroke="#831843" stroke-width="3.5"/>
        <circle cx="44" cy="52" r="17" fill="#FEF3C7" stroke="#92400E" stroke-width="3.5"/>
        <circle cx="76" cy="52" r="17" fill="#A7F3D0" stroke="#065F46" stroke-width="3.5"/>
        <circle cx="60" cy="14" r="6" fill="#EF4444" stroke="#7F1D1D" stroke-width="2"/>`, '#FDF2F8')
    },
    {
      id: 'cupcake', word: 'Cupcake', category: 'food', difficulty: 'easy',
      svg: S(`<path d="M30 62 L90 62 L80 102 L40 102 Z" fill="#38BDF8" stroke="#075985" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M44 62 L48 102 M60 62 L60 102 M76 62 L72 102" stroke="#0284C7" stroke-width="3"/>
        <path d="M24 62 Q22 44 40 44 Q42 26 60 26 Q78 26 80 44 Q98 44 96 62 Z" fill="#F472B6" stroke="#831843" stroke-width="3.5" stroke-linejoin="round"/>
        <circle cx="60" cy="20" r="8" fill="#EF4444" stroke="#7F1D1D" stroke-width="2.5"/>
        <line x1="42" y1="50" x2="48" y2="46" stroke="#FDE047" stroke-width="3.5" stroke-linecap="round"/>
        <line x1="72" y1="50" x2="78" y2="46" stroke="#67E8F9" stroke-width="3.5" stroke-linecap="round"/>`, '#FDF2F8')
    },
    {
      id: 'cookie', word: 'Cookie', category: 'food', difficulty: 'easy',
      svg: S(`<circle cx="60" cy="60" r="40" fill="#D99B52" stroke="#78350F" stroke-width="4"/>
        <circle cx="44" cy="44" r="6" fill="#451A03"/><circle cx="72" cy="40" r="5" fill="#451A03"/>
        <circle cx="60" cy="62" r="7" fill="#451A03"/><circle cx="38" cy="72" r="5.5" fill="#451A03"/>
        <circle cx="78" cy="72" r="6" fill="#451A03"/><circle cx="54" cy="84" r="4.5" fill="#451A03"/>`, '#FFFBEB')
    },
    {
      id: 'donut', word: 'Donut', category: 'food', difficulty: 'easy',
      svg: S(`<circle cx="60" cy="60" r="42" fill="#E6A96B" stroke="#78350F" stroke-width="3.5"/>
        <path d="M20 56 Q20 20 60 20 Q100 20 100 56 Q96 68 85 60 Q75 74 62 63 Q49 75 38 61 Q26 70 20 56 Z" fill="#F472B6" stroke="#9D174D" stroke-width="3"/>
        <circle cx="60" cy="60" r="15" fill="#FFFBEB" stroke="#78350F" stroke-width="3.5"/>
        <rect x="38" y="34" width="10" height="4" rx="2" transform="rotate(-25 38 34)" fill="#FDE047"/>
        <rect x="70" y="32" width="10" height="4" rx="2" transform="rotate(20 70 32)" fill="#38BDF8"/>
        <rect x="55" y="27" width="10" height="4" rx="2" fill="#4ADE80"/>`, '#FDF2F8')
    },
    {
      id: 'strawberry', word: 'Strawberry', category: 'food', difficulty: 'easy',
      svg: S(`<path d="M60 32 C32 28 24 52 38 78 C48 96 56 102 60 102 C64 102 72 96 82 78 C96 52 88 28 60 32 Z" fill="#EF4444" stroke="#7F1D1D" stroke-width="3.5"/>
        <path d="M36 32 L50 38 L60 22 L70 38 L84 32 L76 45 L60 40 L44 45 Z" fill="#22C55E" stroke="#14532D" stroke-width="2.5" stroke-linejoin="round"/>
        <circle cx="48" cy="56" r="2.5" fill="#FEF08A"/><circle cx="72" cy="56" r="2.5" fill="#FEF08A"/>
        <circle cx="60" cy="66" r="2.5" fill="#FEF08A"/><circle cx="52" cy="80" r="2.5" fill="#FEF08A"/>
        <circle cx="68" cy="80" r="2.5" fill="#FEF08A"/><circle cx="60" cy="91" r="2.2" fill="#FEF08A"/>`, '#FEF2F2')
    },
    {
      id: 'watermelon', word: 'Watermelon', category: 'food', difficulty: 'easy',
      svg: S(`<path d="M16 42 Q60 106 104 42 Z" fill="#22C55E" stroke="#14532D" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M23 43 Q60 95 97 43 Z" fill="#DCFCE7"/>
        <path d="M26 42 Q60 88 94 42 Z" fill="#F43F5E"/>
        <ellipse cx="46" cy="54" rx="2.5" ry="4" fill="#1F2937"/><ellipse cx="60" cy="58" rx="2.5" ry="4" fill="#1F2937"/>
        <ellipse cx="74" cy="54" rx="2.5" ry="4" fill="#1F2937"/><ellipse cx="53" cy="68" rx="2.5" ry="4" fill="#1F2937"/>
        <ellipse cx="67" cy="68" rx="2.5" ry="4" fill="#1F2937"/>`, '#F0FDF4')
    },
    {
      id: 'carrot', word: 'Carrot', category: 'food', difficulty: 'easy',
      svg: S(`<path d="M76 42 Q88 18 98 24 Q94 36 82 44 M78 38 Q92 26 104 38 Q90 48 80 46 M72 38 Q72 16 84 16 Q84 30 76 40" fill="#22C55E" stroke="#14532D" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M68 34 L86 52 L24 98 Q18 100 20 92 Z" fill="#F97316" stroke="#9A3412" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M58 46 L68 56 M44 60 L53 69 M34 74 L40 80" stroke="#C2410C" stroke-width="3" stroke-linecap="round"/>`, '#FFF7ED')
    },
    {
      id: 'cake', word: 'Birthday Cake', category: 'food', difficulty: 'fun',
      svg: S(`<rect x="56" y="26" width="8" height="22" rx="2" fill="#38BDF8" stroke="#075985" stroke-width="2.5"/>
        <path d="M60 10 Q66 20 60 25 Q54 20 60 10 Z" fill="#FACC15" stroke="#EA580C" stroke-width="2"/>
        <rect x="24" y="48" width="72" height="24" rx="8" fill="#F472B6" stroke="#831843" stroke-width="3.5"/>
        <rect x="18" y="72" width="84" height="30" rx="8" fill="#FDE68A" stroke="#78350F" stroke-width="3.5"/>
        <path d="M24 62 Q34 72 44 62 Q54 72 64 62 Q74 72 84 62 Q92 68 96 62" fill="none" stroke="#FFF" stroke-width="5" stroke-linecap="round"/>
        <rect x="12" y="99" width="96" height="7" rx="3.5" fill="#CBD5E1" stroke="#475569" stroke-width="2.5"/>`, '#FDF2F8')
    },
    {
      id: 'hamburger', word: 'Burger', category: 'food', difficulty: 'fun',
      svg: S(`<path d="M20 52 Q20 22 60 22 Q100 22 100 52 Z" fill="#E6A96B" stroke="#78350F" stroke-width="3.5"/>
        <circle cx="44" cy="36" r="2.2" fill="#FEF3C7"/><circle cx="62" cy="32" r="2.2" fill="#FEF3C7"/><circle cx="78" cy="38" r="2.2" fill="#FEF3C7"/>
        <path d="M18 56 Q28 66 38 56 Q48 66 58 56 Q68 66 78 56 Q88 66 102 56" fill="none" stroke="#22C55E" stroke-width="8" stroke-linecap="round"/>
        <rect x="20" y="62" width="80" height="10" rx="4" fill="#FACC15" stroke="#92400E" stroke-width="2.5"/>
        <rect x="19" y="71" width="82" height="14" rx="7" fill="#78350F" stroke="#451A03" stroke-width="3"/>
        <path d="M22 85 L98 85 Q98 99 84 99 L36 99 Q22 99 22 85 Z" fill="#E6A96B" stroke="#78350F" stroke-width="3.5"/>`, '#FFFBEB')
    },
    {
      id: 'lollipop', word: 'Lollipop', category: 'food', difficulty: 'easy',
      svg: S(`<rect x="56" y="64" width="8" height="44" rx="4" fill="#FFF" stroke="#94A3B8" stroke-width="2.5"/>
        <circle cx="60" cy="44" r="30" fill="#F472B6" stroke="#831843" stroke-width="3.5"/>
        <path d="M60 44 m-20 0 a20 20 0 1 0 40 0 a14 14 0 1 0 -28 0 a8 8 0 1 0 16 0" fill="none" stroke="#FEF08A" stroke-width="5" stroke-linecap="round"/>`, '#FDF4FF')
    },
    {
      id: 'popcorn', word: 'Popcorn', category: 'food', difficulty: 'fun',
      svg: S(`<circle cx="38" cy="40" r="13" fill="#FEF9C3" stroke="#CA8A04" stroke-width="3"/>
        <circle cx="60" cy="30" r="14" fill="#FEF9C3" stroke="#CA8A04" stroke-width="3"/>
        <circle cx="80" cy="40" r="13" fill="#FEF9C3" stroke="#CA8A04" stroke-width="3"/>
        <circle cx="50" cy="46" r="12" fill="#FEF08A" stroke="#CA8A04" stroke-width="2.5"/>
        <circle cx="70" cy="46" r="12" fill="#FEF08A" stroke="#CA8A04" stroke-width="2.5"/>
        <path d="M26 52 L94 52 L84 104 L36 104 Z" fill="#FFFFFF" stroke="#991B1B" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M40 52 L46 104 L56 104 L54 52 Z M66 52 L64 104 L74 104 L80 52 Z" fill="#EF4444"/>`, '#FEF2F2')
    },

    // ==================== NATURE (14) ====================
    {
      id: 'sun', word: 'Sun', category: 'nature', difficulty: 'easy',
      svg: S(`<g stroke="#F59E0B" stroke-width="6" stroke-linecap="round">
          <line x1="60" y1="10" x2="60" y2="23"/><line x1="60" y1="97" x2="60" y2="110"/>
          <line x1="10" y1="60" x2="23" y2="60"/><line x1="97" y1="60" x2="110" y2="60"/>
          <line x1="25" y1="25" x2="34" y2="34"/><line x1="86" y1="86" x2="95" y2="95"/>
          <line x1="95" y1="25" x2="86" y2="34"/><line x1="34" y1="86" x2="25" y2="95"/>
        </g>
        <circle cx="60" cy="60" r="29" fill="#FDE047" stroke="#D97706" stroke-width="4"/>
        <circle cx="50" cy="56" r="3.8" fill="#78350F"/><circle cx="70" cy="56" r="3.8" fill="#78350F"/>
        <path d="M48 67 Q60 77 72 67" fill="none" stroke="#78350F" stroke-width="3.5" stroke-linecap="round"/>`, '#FEFCE8')
    },
    {
      id: 'moon', word: 'Moon', category: 'nature', difficulty: 'easy',
      svg: S(`<path d="M74 20 A40 40 0 1 0 98 84 A32 32 0 1 1 74 20 Z" fill="#FDE047" stroke="#D97706" stroke-width="3.5" stroke-linejoin="round"/>
        <polygon points="88,28 91,36 99,36 92,41 95,49 88,44 81,49 84,41 77,36 85,36" fill="#FFF"/>
        <circle cx="96" cy="60" r="3" fill="#FFF"/>`, '#1E293B')
    },
    {
      id: 'star', word: 'Star', category: 'nature', difficulty: 'easy',
      svg: S(`<polygon points="60,12 73,44 107,46 81,69 89,102 60,84 31,102 39,69 13,46 47,44" fill="#FACC15" stroke="#B45309" stroke-width="4" stroke-linejoin="round"/>
        <circle cx="51" cy="56" r="3.8" fill="#78350F"/><circle cx="69" cy="56" r="3.8" fill="#78350F"/>
        <path d="M51 67 Q60 74 69 67" fill="none" stroke="#78350F" stroke-width="3" stroke-linecap="round"/>`, '#FEFCE8')
    },
    {
      id: 'cloud', word: 'Cloud', category: 'nature', difficulty: 'easy',
      svg: S(`<path d="M28 84 Q12 84 12 68 Q12 52 28 52 Q32 30 56 30 Q78 30 84 48 Q108 48 108 66 Q108 84 90 84 Z" fill="#FFFFFF" stroke="#0284C7" stroke-width="4" stroke-linejoin="round"/>
        <circle cx="46" cy="62" r="4" fill="#0F172A"/><circle cx="72" cy="62" r="4" fill="#0F172A"/>
        <path d="M51 71 Q59 77 67 71" fill="none" stroke="#0F172A" stroke-width="3" stroke-linecap="round"/>`, '#E0F2FE')
    },
    {
      id: 'rainbow', word: 'Rainbow', category: 'nature', difficulty: 'easy',
      svg: S(`<path d="M12 88 A48 48 0 0 1 108 88" fill="none" stroke="#EF4444" stroke-width="9" stroke-linecap="round"/>
        <path d="M21 88 A39 39 0 0 1 99 88" fill="none" stroke="#F97316" stroke-width="9"/>
        <path d="M30 88 A30 30 0 0 1 90 88" fill="none" stroke="#FACC15" stroke-width="9"/>
        <path d="M39 88 A21 21 0 0 1 81 88" fill="none" stroke="#22C55E" stroke-width="9"/>
        <path d="M48 88 A12 12 0 0 1 72 88" fill="none" stroke="#3B82F6" stroke-width="9"/>
        <circle cx="18" cy="88" r="10" fill="#FFF" stroke="#93C5FD" stroke-width="2.5"/>
        <circle cx="102" cy="88" r="10" fill="#FFF" stroke="#93C5FD" stroke-width="2.5"/>`, '#E0F2FE')
    },
    {
      id: 'tree', word: 'Tree', category: 'nature', difficulty: 'easy',
      svg: S(`<rect x="50" y="64" width="20" height="42" rx="4" fill="#92400E" stroke="#451A03" stroke-width="3.5"/>
        <circle cx="60" cy="36" r="24" fill="#22C55E" stroke="#14532D" stroke-width="3.5"/>
        <circle cx="38" cy="54" r="21" fill="#4ADE80" stroke="#14532D" stroke-width="3.5"/>
        <circle cx="82" cy="54" r="21" fill="#4ADE80" stroke="#14532D" stroke-width="3.5"/>
        <circle cx="60" cy="50" r="22" fill="#4ADE80"/>
        <circle cx="48" cy="40" r="5" fill="#EF4444"/><circle cx="74" cy="48" r="5" fill="#EF4444"/><circle cx="58" cy="60" r="5" fill="#EF4444"/>`, '#F0FDF4')
    },
    {
      id: 'flower', word: 'Flower', category: 'nature', difficulty: 'easy',
      svg: S(`<line x1="60" y1="60" x2="60" y2="108" stroke="#16A34A" stroke-width="7" stroke-linecap="round"/>
        <path d="M60 92 Q36 80 34 94 Q48 102 60 92 Z" fill="#22C55E" stroke="#14532D" stroke-width="2.5"/>
        <circle cx="60" cy="24" r="14" fill="#F472B6" stroke="#9D174D" stroke-width="3"/>
        <circle cx="82" cy="38" r="14" fill="#F472B6" stroke="#9D174D" stroke-width="3"/>
        <circle cx="74" cy="63" r="14" fill="#F472B6" stroke="#9D174D" stroke-width="3"/>
        <circle cx="46" cy="63" r="14" fill="#F472B6" stroke="#9D174D" stroke-width="3"/>
        <circle cx="38" cy="38" r="14" fill="#F472B6" stroke="#9D174D" stroke-width="3"/>
        <circle cx="60" cy="46" r="15" fill="#FDE047" stroke="#B45309" stroke-width="3"/>`, '#FDF2F8')
    },
    {
      id: 'mushroom', word: 'Mushroom', category: 'nature', difficulty: 'easy',
      svg: S(`<rect x="44" y="60" width="32" height="42" rx="12" fill="#FEF3C7" stroke="#78350F" stroke-width="3.5"/>
        <path d="M16 64 Q18 18 60 18 Q102 18 104 64 Z" fill="#EF4444" stroke="#7F1D1D" stroke-width="3.5" stroke-linejoin="round"/>
        <circle cx="42" cy="44" r="8" fill="#FFF"/><circle cx="66" cy="32" r="9" fill="#FFF"/><circle cx="84" cy="49" r="7" fill="#FFF"/>`, '#FEF2F2')
    },
    {
      id: 'leaf', word: 'Leaf', category: 'nature', difficulty: 'easy',
      svg: S(`<path d="M26 94 Q20 34 92 22 Q94 84 34 90 Z" fill="#4ADE80" stroke="#14532D" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M18 102 L78 38" stroke="#14532D" stroke-width="4" stroke-linecap="round"/>
        <path d="M46 72 L42 52 M46 72 L66 74 M62 56 L58 38 M62 56 L78 58" stroke="#166534" stroke-width="3" stroke-linecap="round"/>`, '#F0FDF4')
    },
    {
      id: 'raindrop', word: 'Rain', category: 'nature', difficulty: 'fun',
      svg: S(`<path d="M28 56 Q16 56 16 44 Q16 32 30 32 Q36 16 58 16 Q78 16 84 32 Q104 32 104 45 Q104 56 90 56 Z" fill="#94A3B8" stroke="#334155" stroke-width="3.5"/>
        <g fill="#38BDF8" stroke="#0369A1" stroke-width="2.5">
          <path d="M36 68 Q44 82 36 86 Q28 82 36 68 Z"/>
          <path d="M60 72 Q68 86 60 90 Q52 86 60 72 Z"/>
          <path d="M84 68 Q92 82 84 86 Q76 82 84 68 Z"/>
          <path d="M48 92 Q54 102 48 105 Q42 102 48 92 Z"/>
          <path d="M72 92 Q78 102 72 105 Q66 102 72 92 Z"/>
        </g>`, '#E0F2FE')
    },
    {
      id: 'volcano', word: 'Volcano', category: 'nature', difficulty: 'fun',
      svg: S(`<path d="M12 102 L46 42 L74 42 L108 102 Z" fill="#78716C" stroke="#292524" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M46 42 L74 42 L68 58 L60 49 L52 60 Z" fill="#EF4444" stroke="#991B1B" stroke-width="2.5"/>
        <path d="M56 42 Q40 16 26 24 M64 42 Q76 14 96 22 M60 40 L60 14" fill="none" stroke="#F97316" stroke-width="6" stroke-linecap="round"/>
        <circle cx="28" cy="24" r="5" fill="#FACC15"/><circle cx="94" cy="22" r="5" fill="#FACC15"/><circle cx="60" cy="14" r="6" fill="#FACC15"/>`, '#FFF7ED')
    },
    {
      id: 'cactus', word: 'Cactus', category: 'nature', difficulty: 'fun',
      svg: S(`<rect x="48" y="22" width="24" height="66" rx="12" fill="#22C55E" stroke="#14532D" stroke-width="3.5"/>
        <path d="M48 56 L30 56 Q24 56 24 46 L24 38" fill="none" stroke="#14532D" stroke-width="18" stroke-linecap="round"/>
        <path d="M48 56 L30 56 Q24 56 24 46 L24 38" fill="none" stroke="#22C55E" stroke-width="11" stroke-linecap="round"/>
        <path d="M72 48 L90 48 Q96 48 96 38 L96 30" fill="none" stroke="#14532D" stroke-width="18" stroke-linecap="round"/>
        <path d="M72 48 L90 48 Q96 48 96 38 L96 30" fill="none" stroke="#22C55E" stroke-width="11" stroke-linecap="round"/>
        <path d="M36 84 L84 84 L78 106 L42 106 Z" fill="#EA580C" stroke="#7C2D12" stroke-width="3.5" stroke-linejoin="round"/>`, '#FEF3C7')
    },
    {
      id: 'lightning', word: 'Lightning', category: 'nature', difficulty: 'fun',
      svg: S(`<polygon points="68,10 26,64 56,64 46,110 94,50 62,50" fill="#FACC15" stroke="#B45309" stroke-width="4" stroke-linejoin="round"/>`, '#1E293B')
    },
    {
      id: 'mountain', word: 'Mountain', category: 'nature', difficulty: 'fun',
      svg: S(`<polygon points="10,100 56,22 102,100" fill="#64748B" stroke="#1E293B" stroke-width="3.5" stroke-linejoin="round"/>
        <polygon points="44,100 78,42 112,100" fill="#94A3B8" stroke="#1E293B" stroke-width="3.5" stroke-linejoin="round"/>
        <polygon points="56,22 42,46 52,42 58,50 64,41 70,46" fill="#FFFFFF" stroke="#1E293B" stroke-width="2" stroke-linejoin="round"/>
        <polygon points="78,42 68,60 76,56 82,62 88,59" fill="#FFFFFF" stroke="#1E293B" stroke-width="2" stroke-linejoin="round"/>`, '#E0F2FE')
    },

    // ==================== THINGS (16) ====================
    {
      id: 'house', word: 'House', category: 'things', difficulty: 'easy',
      svg: S(`<polygon points="16,56 60,18 104,56" fill="#EF4444" stroke="#7F1D1D" stroke-width="3.5" stroke-linejoin="round"/>
        <rect x="26" y="54" width="68" height="50" rx="3" fill="#FEF3C7" stroke="#78350F" stroke-width="3.5"/>
        <rect x="50" y="72" width="20" height="32" rx="3" fill="#92400E" stroke="#451A03" stroke-width="3"/>
        <circle cx="65" cy="88" r="2.5" fill="#FDE047"/>
        <rect x="33" y="64" width="13" height="13" rx="2" fill="#38BDF8" stroke="#075985" stroke-width="2.5"/>
        <rect x="74" y="64" width="13" height="13" rx="2" fill="#38BDF8" stroke="#075985" stroke-width="2.5"/>`, '#E0F2FE')
    },
    {
      id: 'car', word: 'Car', category: 'things', difficulty: 'easy',
      svg: S(`<path d="M24 66 L36 38 L82 38 L96 66 Z" fill="#EF4444" stroke="#7F1D1D" stroke-width="3.5" stroke-linejoin="round"/>
        <rect x="12" y="62" width="96" height="24" rx="10" fill="#EF4444" stroke="#7F1D1D" stroke-width="3.5"/>
        <path d="M36 45 L56 45 L56 60 L30 60 Z M62 45 L79 45 L87 60 L62 60 Z" fill="#BAE6FD" stroke="#075985" stroke-width="2.5" stroke-linejoin="round"/>
        <circle cx="34" cy="86" r="13" fill="#1F2937"/><circle cx="34" cy="86" r="6" fill="#E2E8F0"/>
        <circle cx="86" cy="86" r="13" fill="#1F2937"/><circle cx="86" cy="86" r="6" fill="#E2E8F0"/>`, '#FEF2F2')
    },
    {
      id: 'boat', word: 'Boat', category: 'things', difficulty: 'easy',
      svg: S(`<line x1="60" y1="20" x2="60" y2="70" stroke="#78350F" stroke-width="5" stroke-linecap="round"/>
        <polygon points="60,22 94,64 60,64" fill="#FFFFFF" stroke="#1E3A8A" stroke-width="3" stroke-linejoin="round"/>
        <polygon points="56,30 30,64 56,64" fill="#FDE047" stroke="#92400E" stroke-width="3" stroke-linejoin="round"/>
        <path d="M16 68 L104 68 L88 94 L32 94 Z" fill="#EF4444" stroke="#7F1D1D" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M10 98 Q30 88 50 98 Q70 88 90 98 Q102 92 110 98" fill="none" stroke="#0284C7" stroke-width="4" stroke-linecap="round"/>`, '#E0F2FE')
    },
    {
      id: 'balloon', word: 'Balloon', category: 'things', difficulty: 'easy',
      svg: S(`<path d="M60 76 Q52 90 64 100 Q58 106 54 110" fill="none" stroke="#64748B" stroke-width="3" stroke-linecap="round"/>
        <polygon points="55,75 65,75 60,68" fill="#DC2626"/>
        <ellipse cx="60" cy="42" rx="28" ry="32" fill="#EF4444" stroke="#7F1D1D" stroke-width="3.5"/>
        <ellipse cx="48" cy="30" rx="6" ry="12" transform="rotate(24 48 30)" fill="#FCA5A5" opacity="0.8"/>`, '#FEF2F2')
    },
    {
      id: 'heart', word: 'Heart', category: 'things', difficulty: 'easy',
      svg: S(`<path d="M60 100 C20 74 12 46 28 28 C42 14 56 24 60 36 C64 24 78 14 92 28 C108 46 100 74 60 100 Z" fill="#F43F5E" stroke="#881337" stroke-width="4" stroke-linejoin="round"/>
        <ellipse cx="40" cy="40" rx="6" ry="10" transform="rotate(32 40 40)" fill="#FDA4AF" opacity="0.7"/>`, '#FFF1F2')
    },
    {
      id: 'umbrella', word: 'Umbrella', category: 'things', difficulty: 'easy',
      svg: S(`<path d="M60 22 L60 92 Q60 104 48 104 Q38 104 38 94" fill="none" stroke="#78350F" stroke-width="5" stroke-linecap="round"/>
        <path d="M12 60 Q14 18 60 18 Q106 18 108 60 Q96 52 84 60 Q72 52 60 60 Q48 52 36 60 Q24 52 12 60 Z" fill="#38BDF8" stroke="#075985" stroke-width="3.5" stroke-linejoin="round"/>
        <line x1="60" y1="18" x2="60" y2="10" stroke="#075985" stroke-width="4" stroke-linecap="round"/>`, '#E0F2FE')
    },
    {
      id: 'ball', word: 'Soccer Ball', category: 'things', difficulty: 'easy',
      svg: S(`<circle cx="60" cy="60" r="42" fill="#FFFFFF" stroke="#1F2937" stroke-width="4"/>
        <polygon points="60,40 76,52 70,71 50,71 44,52" fill="#1F2937"/>
        <path d="M60 40 L60 18 M76 52 L98 46 M70 71 L86 92 M50 71 L34 92 M44 52 L22 46" stroke="#1F2937" stroke-width="3.5"/>`, '#F0FDF4')
    },
    {
      id: 'bicycle', word: 'Bicycle', category: 'things', difficulty: 'fun',
      svg: S(`<circle cx="30" cy="78" r="20" fill="none" stroke="#1F2937" stroke-width="5"/>
        <circle cx="90" cy="78" r="20" fill="none" stroke="#1F2937" stroke-width="5"/>
        <path d="M30 78 L52 46 L82 46 L90 78 M52 46 L58 78 L30 78 M58 78 L82 46" fill="none" stroke="#EF4444" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
        <line x1="42" y1="44" x2="60" y2="44" stroke="#1F2937" stroke-width="6" stroke-linecap="round"/>
        <path d="M82 46 L78 34 L94 34" fill="none" stroke="#1F2937" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`, '#EFF6FF')
    },
    {
      id: 'kite', word: 'Kite', category: 'things', difficulty: 'easy',
      svg: S(`<path d="M60 88 Q48 100 66 108" fill="none" stroke="#64748B" stroke-width="3" stroke-linecap="round"/>
        <polygon points="60,14 94,48 60,88 26,48" fill="#F472B6" stroke="#831843" stroke-width="3.5" stroke-linejoin="round"/>
        <polygon points="60,14 94,48 60,48" fill="#FDE047"/>
        <polygon points="26,48 60,48 60,88" fill="#38BDF8"/>
        <line x1="60" y1="14" x2="60" y2="88" stroke="#831843" stroke-width="3"/>
        <line x1="26" y1="48" x2="94" y2="48" stroke="#831843" stroke-width="3"/>
        <polygon points="50,96 60,101 50,106" fill="#22C55E"/>`, '#E0F2FE')
    },
    {
      id: 'glasses', word: 'Glasses', category: 'things', difficulty: 'easy',
      svg: S(`<rect x="14" y="42" width="38" height="34" rx="12" fill="#BAE6FD" stroke="#1E293B" stroke-width="5"/>
        <rect x="68" y="42" width="38" height="34" rx="12" fill="#BAE6FD" stroke="#1E293B" stroke-width="5"/>
        <path d="M52 54 Q60 44 68 54" fill="none" stroke="#1E293B" stroke-width="5" stroke-linecap="round"/>
        <path d="M14 50 L6 46 M106 50 L114 46" stroke="#1E293B" stroke-width="5" stroke-linecap="round"/>`, '#F1F5F9')
    },
    {
      id: 'hat', word: 'Hat', category: 'things', difficulty: 'easy',
      svg: S(`<path d="M30 74 L36 32 Q60 22 84 32 L90 74 Z" fill="#F59E0B" stroke="#78350F" stroke-width="3.5" stroke-linejoin="round"/>
        <rect x="33" y="60" width="54" height="12" fill="#EF4444" stroke="#7F1D1D" stroke-width="2.5"/>
        <ellipse cx="60" cy="78" rx="46" ry="12" fill="#FBBF24" stroke="#78350F" stroke-width="3.5"/>`, '#FFFBEB')
    },
    {
      id: 'book', word: 'Book', category: 'things', difficulty: 'easy',
      svg: S(`<path d="M14 30 Q36 22 60 32 Q84 22 106 30 L106 94 Q84 86 60 96 Q36 86 14 94 Z" fill="#FFFFFF" stroke="#1E3A8A" stroke-width="4" stroke-linejoin="round"/>
        <line x1="60" y1="32" x2="60" y2="96" stroke="#1E3A8A" stroke-width="3.5"/>
        <path d="M26 48 L48 48 M26 60 L48 60 M26 72 L44 72 M72 48 L94 48 M72 60 L94 60 M72 72 L90 72" stroke="#93C5FD" stroke-width="4" stroke-linecap="round"/>`, '#EFF6FF')
    },
    {
      id: 'train', word: 'Train', category: 'things', difficulty: 'fun',
      svg: S(`<circle cx="34" cy="24" r="9" fill="#CBD5E1"/><circle cx="52" cy="18" r="12" fill="#E2E8F0"/>
        <rect x="26" y="34" width="14" height="22" rx="3" fill="#334155" stroke="#0F172A" stroke-width="3"/>
        <rect x="64" y="36" width="38" height="48" rx="6" fill="#EF4444" stroke="#7F1D1D" stroke-width="3.5"/>
        <rect x="18" y="54" width="52" height="30" rx="6" fill="#3B82F6" stroke="#1E3A8A" stroke-width="3.5"/>
        <rect x="74" y="46" width="18" height="16" rx="3" fill="#BAE6FD" stroke="#075985" stroke-width="2.5"/>
        <circle cx="36" cy="88" r="12" fill="#FACC15" stroke="#78350F" stroke-width="3.5"/>
        <circle cx="80" cy="88" r="14" fill="#FACC15" stroke="#78350F" stroke-width="3.5"/>`, '#EFF6FF')
    },
    {
      id: 'umbrella_clock', word: 'Clock', category: 'things', difficulty: 'fun',
      svg: S(`<circle cx="30" cy="28" r="12" fill="#F43F5E" stroke="#881337" stroke-width="3"/>
        <circle cx="90" cy="28" r="12" fill="#F43F5E" stroke="#881337" stroke-width="3"/>
        <circle cx="60" cy="64" r="38" fill="#FFFFFF" stroke="#1E293B" stroke-width="5"/>
        <line x1="60" y1="64" x2="60" y2="40" stroke="#1E293B" stroke-width="5" stroke-linecap="round"/>
        <line x1="60" y1="64" x2="78" y2="68" stroke="#EF4444" stroke-width="4.5" stroke-linecap="round"/>
        <circle cx="60" cy="64" r="5" fill="#1E293B"/>`, '#FFF1F2')
    },
    {
      id: 'airplane', word: 'Airplane', category: 'things', difficulty: 'fun',
      svg: S(`<polygon points="48,56 72,18 82,18 68,56" fill="#38BDF8" stroke="#075985" stroke-width="3" stroke-linejoin="round"/>
        <polygon points="48,66 72,102 82,102 68,66" fill="#38BDF8" stroke="#075985" stroke-width="3" stroke-linejoin="round"/>
        <path d="M16 60 Q16 48 34 48 L92 48 Q106 48 106 60 Q106 72 92 72 L34 72 Q16 72 16 60 Z" fill="#FFFFFF" stroke="#075985" stroke-width="3.5"/>
        <polygon points="90,48 104,30 112,30 100,52" fill="#EF4444" stroke="#7F1D1D" stroke-width="3" stroke-linejoin="round"/>
        <circle cx="42" cy="58" r="4" fill="#38BDF8"/><circle cx="58" cy="58" r="4" fill="#38BDF8"/><circle cx="74" cy="58" r="4" fill="#38BDF8"/>`, '#E0F2FE')
    },
    {
      id: 'guitar', word: 'Guitar', category: 'things', difficulty: 'fun',
      svg: S(`<line x1="56" y1="56" x2="96" y2="16" stroke="#78350F" stroke-width="11" stroke-linecap="round"/>
        <rect x="88" y="10" width="16" height="16" rx="4" transform="rotate(45 96 18)" fill="#92400E" stroke="#451A03" stroke-width="2.5"/>
        <circle cx="38" cy="80" r="24" fill="#F59E0B" stroke="#78350F" stroke-width="3.5"/>
        <circle cx="55" cy="63" r="18" fill="#F59E0B" stroke="#78350F" stroke-width="3.5"/>
        <circle cx="50" cy="68" r="9" fill="#451A03" stroke="#78350F" stroke-width="2"/>
        <rect x="29" y="84" width="16" height="6" rx="2" transform="rotate(-45 37 87)" fill="#451A03"/>`, '#FEF3C7')
    },

    // ==================== MAGIC & FUN (12) ====================
    {
      id: 'rocket', word: 'Rocket', category: 'magic', difficulty: 'fun',
      svg: S(`<polygon points="46,78 28,96 46,94" fill="#EF4444" stroke="#7F1D1D" stroke-width="3" stroke-linejoin="round"/>
        <polygon points="74,78 92,96 74,94" fill="#EF4444" stroke="#7F1D1D" stroke-width="3" stroke-linejoin="round"/>
        <path d="M52 88 Q60 112 68 88 Z" fill="#FACC15" stroke="#EA580C" stroke-width="3"/>
        <path d="M44 86 L44 48 Q44 20 60 12 Q76 20 76 48 L76 86 Z" fill="#F8FAFC" stroke="#1E293B" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M46 34 Q60 14 74 34 Z" fill="#EF4444"/>
        <circle cx="60" cy="54" r="11" fill="#38BDF8" stroke="#075985" stroke-width="3.5"/>`, '#1E1B4B')
    },
    {
      id: 'crown', word: 'Crown', category: 'magic', difficulty: 'easy',
      svg: S(`<polygon points="16,86 24,34 46,56 60,24 74,56 96,34 104,86" fill="#FACC15" stroke="#B45309" stroke-width="4" stroke-linejoin="round"/>
        <rect x="16" y="80" width="88" height="14" rx="4" fill="#F59E0B" stroke="#B45309" stroke-width="3.5"/>
        <circle cx="60" cy="68" r="6" fill="#EF4444"/><circle cx="36" cy="70" r="5" fill="#38BDF8"/><circle cx="84" cy="70" r="5" fill="#22C55E"/>`, '#FEFCE8')
    },
    {
      id: 'rainbow_unicorn', word: 'Unicorn', category: 'magic', difficulty: 'fun',
      svg: S(`<polygon points="60,12 68,40 52,40" fill="#FDE047" stroke="#B45309" stroke-width="3" stroke-linejoin="round"/>
        <path d="M36 52 L30 28 L50 42 Z" fill="#FFF" stroke="#6D28D9" stroke-width="3" stroke-linejoin="round"/>
        <path d="M84 52 L90 28 L70 42 Z" fill="#FFF" stroke="#6D28D9" stroke-width="3" stroke-linejoin="round"/>
        <ellipse cx="60" cy="68" rx="30" ry="27" fill="#FFFFFF" stroke="#6D28D9" stroke-width="3.5"/>
        <path d="M38 44 Q52 34 66 42 Q54 52 36 52 Z" fill="#F472B6"/>
        <path d="M56 42 Q72 34 84 44 Q72 52 56 48 Z" fill="#38BDF8"/>
        <circle cx="48" cy="65" r="4.5" fill="#3B0764"/><circle cx="72" cy="65" r="4.5" fill="#3B0764"/>
        <ellipse cx="60" cy="78" rx="14" ry="9" fill="#FCE7F3"/>`, '#F5F3FF')
    },
    {
      id: 'robot', word: 'Robot', category: 'magic', difficulty: 'fun',
      svg: S(`<line x1="60" y1="12" x2="60" y2="28" stroke="#475569" stroke-width="4.5"/>
        <circle cx="60" cy="12" r="7" fill="#EF4444" stroke="#7F1D1D" stroke-width="2.5"/>
        <rect x="26" y="28" width="68" height="52" rx="12" fill="#94A3B8" stroke="#1E293B" stroke-width="3.5"/>
        <rect x="38" y="42" width="16" height="14" rx="4" fill="#38BDF8" stroke="#075985" stroke-width="2.5"/>
        <rect x="66" y="42" width="16" height="14" rx="4" fill="#38BDF8" stroke="#075985" stroke-width="2.5"/>
        <rect x="44" y="64" width="32" height="8" rx="3" fill="#FDE047" stroke="#1E293B" stroke-width="2.5"/>
        <rect x="40" y="84" width="40" height="22" rx="6" fill="#64748B" stroke="#1E293B" stroke-width="3.5"/>`, '#F1F5F9')
    },
    {
      id: 'snowman', word: 'Snowman', category: 'magic', difficulty: 'easy',
      svg: S(`<circle cx="60" cy="84" r="24" fill="#FFFFFF" stroke="#0369A1" stroke-width="3.5"/>
        <circle cx="60" cy="48" r="18" fill="#FFFFFF" stroke="#0369A1" stroke-width="3.5"/>
        <rect x="42" y="26" width="36" height="6" rx="2" fill="#1E293B"/><rect x="48" y="10" width="24" height="18" rx="2" fill="#1E293B"/>
        <polygon points="60,48 80,53 60,56" fill="#F97316"/>
        <circle cx="53" cy="43" r="3" fill="#0F172A"/><circle cx="66" cy="43" r="3" fill="#0F172A"/>
        <path d="M44 63 L76 63 L72 72 L48 72 Z" fill="#EF4444" stroke="#7F1D1D" stroke-width="2"/>
        <circle cx="60" cy="81" r="3.5" fill="#1E293B"/><circle cx="60" cy="92" r="3.5" fill="#1E293B"/>`, '#E0F2FE')
    },
    {
      id: 'castle', word: 'Castle', category: 'magic', difficulty: 'fun',
      svg: S(`<rect x="18" y="42" width="20" height="62" fill="#CBD5E1" stroke="#334155" stroke-width="3"/>
        <polygon points="14,44 28,16 42,44" fill="#F472B6" stroke="#831843" stroke-width="3" stroke-linejoin="round"/>
        <rect x="82" y="42" width="20" height="62" fill="#CBD5E1" stroke="#334155" stroke-width="3"/>
        <polygon points="78,44 92,16 106,44" fill="#F472B6" stroke="#831843" stroke-width="3" stroke-linejoin="round"/>
        <rect x="38" y="54" width="44" height="50" fill="#E2E8F0" stroke="#334155" stroke-width="3"/>
        <rect x="38" y="46" width="10" height="10" fill="#E2E8F0" stroke="#334155" stroke-width="2.5"/>
        <rect x="55" y="46" width="10" height="10" fill="#E2E8F0" stroke="#334155" stroke-width="2.5"/>
        <rect x="72" y="46" width="10" height="10" fill="#E2E8F0" stroke="#334155" stroke-width="2.5"/>
        <path d="M50 104 L50 82 Q60 68 70 82 L70 104 Z" fill="#78350F" stroke="#451A03" stroke-width="3"/>`, '#F5F3FF')
    },
    {
      id: 'dino', word: 'Dinosaur', category: 'magic', difficulty: 'fun',
      svg: S(`<path d="M22 86 L34 62 L54 58 L54 28 L88 28 Q98 28 98 40 Q98 52 84 52 L68 52 L68 82 L74 102 L60 102 L58 88 L46 88 L44 102 L32 102 Z" fill="#4ADE80" stroke="#14532D" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M54 36 L44 40 L54 46 M54 48 L44 52 L54 58 M42 60 L34 54 L36 66" fill="#FACC15" stroke="#14532D" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="80" cy="36" r="3.8" fill="#14532D"/>
        <path d="M84 46 L94 46" stroke="#14532D" stroke-width="2.5" stroke-linecap="round"/>`, '#ECFDF5')
    },
    {
      id: 'ghost', word: 'Ghost', category: 'magic', difficulty: 'easy',
      svg: S(`<path d="M28 96 L28 54 Q28 18 60 18 Q92 18 92 54 L92 96 Q82 84 74 96 Q66 84 60 96 Q52 84 44 96 Q36 84 28 96 Z" fill="#FFFFFF" stroke="#475569" stroke-width="3.5" stroke-linejoin="round"/>
        <circle cx="47" cy="54" r="6" fill="#1E293B"/><circle cx="73" cy="54" r="6" fill="#1E293B"/>
        <ellipse cx="60" cy="70" rx="7" ry="9" fill="#1E293B"/>`, '#312E81')
    },
    {
      id: 'magic_wand', word: 'Magic Wand', category: 'magic', difficulty: 'fun',
      svg: S(`<line x1="22" y1="98" x2="78" y2="42" stroke="#7C3AED" stroke-width="11" stroke-linecap="round"/>
        <line x1="22" y1="98" x2="40" y2="80" stroke="#F8FAFC" stroke-width="11" stroke-linecap="round"/>
        <polygon points="82,16 88,32 105,33 91,44 96,60 82,50 68,60 73,44 59,33 76,32" fill="#FDE047" stroke="#B45309" stroke-width="3" stroke-linejoin="round"/>
        <circle cx="42" cy="34" r="4" fill="#F472B6"/><circle cx="96" cy="74" r="4" fill="#38BDF8"/>`, '#F5F3FF')
    },
    {
      id: 'treasure', word: 'Treasure', category: 'magic', difficulty: 'fun',
      svg: S(`<path d="M22 54 L98 54 L92 32 Q60 18 28 32 Z" fill="#B45309" stroke="#451A03" stroke-width="3.5" stroke-linejoin="round"/>
        <rect x="22" y="54" width="76" height="44" rx="5" fill="#92400E" stroke="#451A03" stroke-width="3.5"/>
        <rect x="22" y="54" width="76" height="8" fill="#FACC15" stroke="#451A03" stroke-width="2.5"/>
        <rect x="52" y="50" width="16" height="22" rx="4" fill="#FACC15" stroke="#451A03" stroke-width="3"/>
        <circle cx="60" cy="60" r="3.5" fill="#451A03"/>
        <circle cx="40" cy="48" r="5" fill="#FDE047"/><circle cx="80" cy="48" r="5" fill="#FDE047"/>`, '#FEF3C7')
    },
    {
      id: 'gift', word: 'Present', category: 'magic', difficulty: 'easy',
      svg: S(`<path d="M60 36 Q42 14 34 26 Q32 36 60 36 Z M60 36 Q78 14 86 26 Q88 36 60 36 Z" fill="#F43F5E" stroke="#881337" stroke-width="3" stroke-linejoin="round"/>
        <rect x="22" y="50" width="76" height="52" rx="5" fill="#38BDF8" stroke="#075985" stroke-width="3.5"/>
        <rect x="18" y="36" width="84" height="18" rx="4" fill="#60A5FA" stroke="#075985" stroke-width="3.5"/>
        <rect x="52" y="36" width="16" height="66" fill="#F43F5E" stroke="#881337" stroke-width="2.5"/>`, '#E0F2FE')
    },
    {
      id: 'smiley', word: 'Smiling Face', category: 'magic', difficulty: 'easy',
      svg: S(`<circle cx="60" cy="60" r="42" fill="#FDE047" stroke="#B45309" stroke-width="4"/>
        <circle cx="44" cy="50" r="5.5" fill="#78350F"/><circle cx="76" cy="50" r="5.5" fill="#78350F"/>
        <path d="M36 68 Q60 92 84 68" fill="none" stroke="#78350F" stroke-width="5" stroke-linecap="round"/>
        <ellipse cx="32" cy="64" rx="6" ry="3.5" fill="#FB923C" opacity="0.6"/><ellipse cx="88" cy="64" rx="6" ry="3.5" fill="#FB923C" opacity="0.6"/>`, '#FEFCE8')
    }
  ];
})();
