'use strict';
/* Catalog of everything a player can collect. Shared by all worlds: one wardrobe, one house. */
BB.items = (function () {
  const wear = [];
  const addW = (cat, list) => list.forEach(a => wear.push({ cat, id: a[0], en: a[1], he: a[2], icon: a[3], start: a[4] === true, rare: a[4] === 'rare' }));

  addW('hair', [
    ['h_long', 'Long hair', 'שיער ארוך', '💁‍♀️', true], ['h_pony', 'Ponytail', 'קוקו', '🎀', true], ['h_short', 'Short hair', 'שיער קצר', '💇‍♀️', true],
    ['h_highpony', 'High ponytail', 'קוקו גבוה', '⬆️'], ['h_buns', 'Space buns', 'שני גולגולים', '🍡'], ['h_braids', 'Braids', 'צמות', '🥨'],
    ['h_bob', 'Bob', 'קארה', '💫'], ['h_curly', 'Curly', 'מתולתל', '🌀'], ['h_pigtails', 'Pigtails', 'שתי קוקיות', '✌️']]);
  addW('hairColor', [
    ['hc_brown', 'Brown', 'חום', '🟤', true], ['hc_black', 'Black', 'שחור', '⚫', true], ['hc_blond', 'Blond', 'בלונד', '🟡', true], ['hc_ginger', 'Ginger', 'ג׳ינג׳י', '🟠', true],
    ['hc_pink', 'Pink', 'ורוד', '🩷'], ['hc_purple', 'Purple', 'סגול', '🟣'], ['hc_blue', 'Blue', 'כחול', '🔵'], ['hc_mint', 'Mint', 'מנטה', '🟢'],
    ['hc_red', 'Red', 'אדום', '🔴'], ['hc_silver', 'Silver', 'כסוף', '⚪'], ['hc_ombre', 'Ombre', 'אומברה', '🌅'], ['hc_rainbow', 'Rainbow', 'קשת', '🌈']]);
  addW('top', [
    ['t_tee', 'Shirt', 'חולצה', '👕', true], ['t_tank', 'Tank top', 'גופייה', '🎽', true], ['t_hoodie', 'Hoodie', 'קפוצ׳ון', '🧥'],
    ['t_jersey', 'Sports jersey', 'חולצת ספורט', '⚽'], ['t_varsity', 'Varsity jacket', 'ג׳קט קולג׳', '🏈'], ['t_denim', 'Denim jacket', 'ג׳קט ג׳ינס', '🧵'],
    ['t_sweater', 'Sweater', 'סוודר', '🧶'], ['t_coat', 'Coat', 'מעיל', '🧥'], ['t_dress', 'Dress', 'שמלה', '👗']]);
  addW('bottom', [
    ['b_jeans', 'Pants', 'מכנסיים', '👖', true], ['b_shorts', 'Shorts', 'מכנסיים קצרים', '🩳', true], ['b_joggers', 'Joggers', 'מכנסי טרנינג', '🏃‍♀️'],
    ['b_skirt', 'Skirt', 'חצאית', '💃'], ['b_cargo', 'Cargo pants', 'מכנסי דגמ״ח', '🪖'], ['b_leggings', 'Leggings', 'טייץ', '🧘‍♀️'], ['b_wide', 'Wide pants', 'מכנסיים רחבים', '🌬️']]);
  addW('shoes', [
    ['s_sneakers', 'Shoes', 'נעלי ספורט', '👟', true], ['s_hightops', 'High-tops', 'נעליים גבוהות', '🏀'], ['s_chunky', 'Chunky sneakers', 'סניקרס עבות', '🧱'],
    ['s_boots', 'Boots', 'מגפיים', '🥾'], ['s_skates', 'Roller skates', 'גלגיליות', '🛼'], ['s_socks', 'Socks & slides', 'גרביים וכפכפים', '🧦']]);
  addW('head', [
    ['hd_none', 'Nothing', 'בלי', '🚫', true], ['hd_cap', 'Cap', 'כובע מצחייה', '🧢'], ['hd_backcap', 'Backwards cap', 'כובע הפוך', '🔄'],
    ['hd_beanie', 'Beanie', 'כובע גרב', '🧶'], ['hd_bucket', 'Bucket hat', 'כובע טמבל', '🪣'], ['hd_sunhat', 'Hat', 'כובע', '👒'],
    ['hd_phones', 'Headphones', 'אוזניות', '🎧'], ['hd_catphones', 'Cat headphones', 'אוזניות חתול', '🐱'], ['hd_band', 'Sweatband', 'סרט ספורט', '🎾'],
    ['hd_bandana', 'Bandana', 'בנדנה', '🧣'], ['hd_clips', 'Star clips', 'סיכות כוכב', '⭐'], ['hd_goldphones', 'Gold headphones', 'אוזניות זהב', '✨', 'rare']]);
  addW('face', [
    ['fc_none', 'Nothing', 'בלי', '🚫', true], ['fc_sun', 'Sunglasses', 'משקפי שמש', '🕶️'], ['fc_heart', 'Heart shades', 'משקפי לב', '💗'],
    ['fc_round', 'Round glasses', 'משקפיים עגולים', '👓'], ['fc_sport', 'Sport shades', 'משקפי ספורט', '🥽'], ['fc_freckles', 'Freckles', 'נמשים', '🤎'], ['fc_stars', 'Star stickers', 'מדבקות כוכבים', '🌟']]);
  addW('back', [
    ['bk_none', 'Nothing', 'בלי', '🚫', true], ['bk_bag', 'Bag', 'תיק', '🎒'], ['bk_mini', 'Mini bag', 'תיק קטן', '👜'], ['bk_skate', 'Skateboard', 'סקייטבורד', '🛹'],
    ['bk_guitar', 'Guitar', 'גיטרה', '🎸'], ['bk_jetpack', 'Jetpack', 'תרמיל רקטה', '🚀'], ['bk_wings', 'Neon wings', 'כנפי ניאון', '🪽', 'rare']]);
  addW('hand', [
    ['hn_none', 'Nothing', 'בלי', '🚫', true], ['hn_phone', 'Phone', 'טלפון', '📱'], ['hn_boba', 'Bubble tea', 'באבל טי', '🧋'], ['hn_ball', 'Basketball', 'כדורסל', '🏀'],
    ['hn_mic', 'Microphone', 'מיקרופון', '🎤'], ['hn_icecream', 'Ice cream', 'גלידה', '🍦'], ['hn_umbrella', 'Umbrella', 'מטרייה', '☂️'], ['hn_juice', 'Juice', 'מיץ', '🧃']]);
  addW('pattern', [
    ['p_plain', 'Plain', 'חלק', '⬜', true], ['p_stripes', 'Stripes', 'פסים', '〰️'], ['p_dots', 'Dots', 'נקודות', '⚪'], ['p_stars', 'Stars', 'כוכבים', '⭐'],
    ['p_hearts', 'Hearts', 'לבבות', '💕'], ['p_checker', 'Checkers', 'משבצות', '🏁'], ['p_camo', 'Camo', 'הסוואה', '🌿'], ['p_tiedye', 'Tie-dye', 'טאי-דאי', '🌀'],
    ['p_leopard', 'Leopard', 'מנומר', '🐆'], ['p_zebra', 'Zebra', 'זברה', '🦓'], ['p_lightning', 'Lightning', 'ברקים', '⚡'], ['p_flames', 'Flames', 'להבות', '🔥'],
    ['p_paws', 'Paws', 'כפות', '🐾'], ['p_galaxy', 'Galaxy', 'גלקסיה', '🌌', 'rare']]);
  addW('pet', [
    ['pet_none', 'No pet', 'בלי', '🚫', true], ['pet_cat', 'Kitten', 'חתלתולה', '🐱', 'rare'], ['pet_dog', 'Puppy', 'כלבלב', '🐶', 'rare'],
    ['pet_fox', 'Fox', 'שועל', '🦊', 'rare'], ['pet_panda', 'Panda', 'פנדה', '🐼', 'rare']]);
  addW('emote', [
    ['em_wave', 'Wave', 'נפנוף', '👋', true], ['em_dance', 'Dance', 'ריקוד', '💃'], ['em_spin', 'Spin', 'סיבוב', '🌀'], ['em_jump', 'Super jump', 'קפיצת על', '🤸‍♀️'],
    ['em_clap', 'Clap', 'מחיאות כפיים', '👏'], ['em_hearts', 'Hearts', 'לבבות', '💖'], ['em_cheer', 'Cheer', 'הידד', '🙌']]);

  const furn = [];
  [
    ['f_bed', 'Bed', 'מיטה', '🛏️', 'floor', 2, 3, 'sleep', true], ['f_canopy', 'Canopy bed', 'מיטת אפריון', '🏰', 'floor', 2, 3, 'sleep'], ['f_loft', 'Loft bed', 'מיטת גלריה', '🪜', 'floor', 2, 3, 'sleep'],
    ['f_beanbag', 'Beanbag', 'פוף', '🟣', 'floor', 1, 1, 'sit'], ['f_sofa', 'Sofa', 'ספה', '🛋️', 'floor', 3, 1, 'sit'], ['f_gamechair', 'Gaming chair', 'כיסא גיימינג', '🎮', 'floor', 1, 1, 'sit'], ['f_eggchair', 'Egg chair', 'כיסא ביצה', '🥚', 'floor', 1, 1, 'sit'],
    ['f_desk', 'Desk', 'שולחן כתיבה', '💻', 'floor', 2, 1, 'table'], ['f_vanity', 'Vanity', 'שולחן איפור', '🪞', 'floor', 2, 1, 'table'], ['f_books', 'Bookshelf', 'כוננית ספרים', '📚', 'floor', 2, 1, 'table'],
    ['f_closet', 'Closet', 'ארון בגדים', '🚪', 'floor', 2, 1, 'table'], ['f_box', 'Box', 'קופסה', '📦', 'floor', 1, 1, 'table'],
    ['f_lamp', 'Lamp', 'מנורה', '💡', 'floor', 1, 1, 'light', true], ['f_lava', 'Lava lamp', 'מנורת לבה', '🌋', 'floor', 1, 1, 'light'], ['f_moon', 'Moon lamp', 'מנורת ירח', '🌙', 'floor', 1, 1, 'light'], ['f_ring', 'Ring light', 'טבעת תאורה', '⭕', 'floor', 1, 1, 'light'],
    ['f_rug', 'Round rug', 'שטיח עגול', '🟡', 'rug', 3, 3, 'rug', true], ['f_rugfluffy', 'Fluffy rug', 'שטיח פרוותי', '☁️', 'rug', 3, 3, 'rug'], ['f_rugcheck', 'Checker rug', 'שטיח משבצות', '🏁', 'rug', 3, 3, 'rug'], ['f_mat', 'Mat', 'שטיחון', '🧘‍♀️', 'rug', 2, 1, 'rug'],
    ['f_plant', 'Plant', 'עציץ', '🪴', 'floor', 1, 1, 'fun'], ['f_cactus', 'Cactus', 'קקטוס', '🌵', 'floor', 1, 1, 'fun'], ['f_tv', 'TV & games', 'טלוויזיה', '📺', 'floor', 2, 1, 'fun'],
    ['f_piano', 'Keyboard', 'קלידים', '🎹', 'floor', 2, 1, 'fun'], ['f_hoop', 'Basketball hoop', 'סל כדורסל', '🏀', 'floor', 1, 1, 'fun'], ['f_fish', 'Fish tank', 'אקווריום', '🐠', 'floor', 2, 1, 'fun'], ['f_punch', 'Punching bag', 'שק אגרוף', '🥊', 'floor', 1, 1, 'fun'],
    ['f_poster', 'Poster', 'פוסטר', '🖼️', 'wall', 2, 1.4, 'wall'], ['f_clock', 'Clock', 'שעון', '🕒', 'wall', 1, 1, 'wall'], ['f_mirror', 'Mirror', 'מראה', '🪞', 'wall', 1, 1.6, 'wall'],
    ['f_neon', 'Neon heart', 'ניאון לב', '💗', 'wall', 1, 1, 'wall'], ['f_fairy', 'Fairy lights', 'שרשרת אורות', '✨', 'wall', 3, 0.6, 'wall'], ['f_shelf', 'Wall shelf', 'מדף', '🪵', 'wall', 2, 0.8, 'wall'],
    ['f_disco', 'Disco ball', 'כדור דיסקו', '🪩', 'floor', 1, 1, 'fun', 'rare'], ['f_trophy', 'Trophy', 'גביע', '🏆', 'floor', 1, 1, 'fun', 'rare']
  ].forEach(a => furn.push({ cat: 'furn', id: a[0], en: a[1], he: a[2], icon: a[3], place: a[4], w: a[5], d: a[6], group: a[7], start: a[8] === true, rare: a[8] === 'rare' }));

  const all = wear.concat(furn);
  const byId = {}; all.forEach(i => { byId[i.id] = i; });

  const hairHex = {
    hc_brown: ['#6b4226'], hc_black: ['#2b2220'], hc_blond: ['#f3c766'], hc_ginger: ['#d2692f'], hc_pink: ['#ff79b8'], hc_purple: ['#9a6bff'],
    hc_blue: ['#47a6ff'], hc_mint: ['#4fdcbc'], hc_red: ['#e83a4f'], hc_silver: ['#dfe3ec'], hc_ombre: ['#7a4cff', '#ff7ab8'],
    hc_rainbow: ['#ff5a5a', '#ffb03a', '#ffe14d', '#4fd17a', '#46a8ff', '#9a6bff']
  };

  return {
    wear, furn, all, byId, hairHex,
    skins: ['#ffe3cc', '#f7d2b6', '#e8b48f', '#c98a5e', '#9a6240', '#6b4127'],
    eyes: ['#3a2a22', '#2b4d8a', '#2f7a4f', '#6b3fa0', '#1d1d1d'],
    colors: ['#ff5fa2', '#ff4d5e', '#ff8a3d', '#ffd43b', '#2fc766', '#14c4ad', '#38b6ff', '#4d7dff', '#7b5cff', '#c56bff', '#ffffff', '#2d2250', '#8a8a99', '#b5835a', '#ffb3d1', '#a8f0d8', '#6fa8dc', '#e3d5b8'],
    wallColors: ['#ffd6e7', '#ffe9b3', '#cdeeff', '#d9ccff', '#c9f5df', '#ffffff', '#ffcfb8', '#b8f2ff', '#ff9ccf', '#7b5cff', '#2d2250', '#14c4ad', '#ffd43b', '#ff8a3d', '#e6e6ee', '#a8e063'],
    floors: [['wood', 'עץ בהיר'], ['wooddark', 'עץ כהה'], ['tiles', 'אריחים'], ['pink', 'שטיח ורוד'], ['mint', 'שטיח מנטה'], ['lilac', 'שטיח סגול'], ['sky', 'שטיח תכלת'], ['marble', 'שיש']],
    wallPatterns: ['p_plain', 'p_stripes', 'p_dots', 'p_stars', 'p_hearts', 'p_checker'],
    milestones: [
      { d: 2, id: 'pet_cat' }, { d: 3, id: 'p_galaxy' }, { d: 4, id: 'pet_dog' }, { d: 5, id: 'hd_goldphones' }, { d: 6, id: 'f_disco' },
      { d: 7, id: 'bk_wings' }, { d: 8, id: 'pet_fox' }, { d: 10, id: 'pet_panda' }, { d: 12, id: 'f_trophy' }],
    wearCats: [
      ['hair', '💇‍♀️', 'תסרוקת'], ['hairColor', '🎨', 'צבע שיער'], ['skin', '🙂', 'עור ועיניים'], ['top', '👕', 'חולצות'], ['bottom', '👖', 'מכנסיים'],
      ['shoes', '👟', 'נעליים'], ['head', '🧢', 'ראש'], ['face', '🕶️', 'פנים'], ['back', '🎒', 'גב'], ['hand', '📱', 'ביד'], ['pattern', '🌀', 'הדפסים'], ['pet', '🐾', 'חיות'], ['emote', '💃', 'תנועות']],
    furnGroups: [['all', '✨', 'הכל'], ['sleep', '🛏️', 'מיטות'], ['sit', '🛋️', 'ישיבה'], ['table', '📚', 'רהיטים'], ['light', '💡', 'תאורה'], ['rug', '🟡', 'שטיחים'], ['fun', '🎮', 'כיף'], ['wall', '🖼️', 'על הקיר']],
    defaultOutfit: () => ({
      skin: '#f7d2b6', eyes: '#3a2a22', hair: 'h_pony', hairColor: 'hc_brown',
      top: 't_tee', topColor: '#ff5fa2', topPattern: 'p_plain', topAccent: '#ffffff',
      bottom: 'b_jeans', bottomColor: '#4d7dff', bottomPattern: 'p_plain', bottomAccent: '#ffffff',
      shoes: 's_sneakers', shoesColor: '#ffffff', head: 'hd_none', headColor: '#ffd43b', face: 'fc_none',
      back: 'bk_none', backColor: '#7b5cff', hand: 'hn_none', pet: 'pet_none'
    }),
    owns(id) { const it = byId[id]; return !!it && (it.start || !!BB.S().owned[id]); },
    /* gifts: pick a category that still has locked items, then an item in it */
    grantRandom(kind) {
      const S = BB.S();
      const free = list => list.filter(i => !i.start && !i.rare && !S.owned[i.id]);
      let pool = free(kind === 'furn' ? furn : wear);
      if (!pool.length) pool = free(kind === 'furn' ? wear : furn);
      if (!pool.length) return null;
      const cats = {}; pool.forEach(i => { const k = i.cat === 'furn' ? i.group : i.cat; (cats[k] = cats[k] || []).push(i); });
      const keys = Object.keys(cats);
      const it = BB.util.pick(cats[BB.util.pick(keys)]);
      S.owned[it.id] = true; S.fresh[it.id] = true;
      return it;
    },
    grant(id) { const S = BB.S(); if (!byId[id]) return null; S.owned[id] = true; S.fresh[id] = true; return byId[id]; },
    counts() {
      const S = BB.S(); const own = i => i.start || S.owned[i.id];
      return { wear: wear.filter(own).length, wearAll: wear.length, furn: furn.filter(own).length, furnAll: furn.length };
    }
  };
})();
