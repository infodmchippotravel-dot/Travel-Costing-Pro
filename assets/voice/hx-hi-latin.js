/* Hippo Travel — English words inside Hindi text, written in Hindi letters only for speaking, so the Hindi voice keeps a Hindi accent
   (it read them in an English accent, and the answer sounded "English"). The text on the screen does not change.
   1) a list of the words the Help chat uses, 2) short capital words letter by letter (PDF → पी डी एफ). Other words stay as they are. */
(function (root) {
  'use strict';
  var W = {
    'phuket': 'फुकेत', 'krabi': 'क्राबी', 'pattaya': 'पटाया', 'bangkok': 'बैंकॉक', 'phi': 'फी', 'chiang': 'चियांग', 'mai': 'माई', 'rai': 'राय', 'koh': 'को', 'samui': 'समुई',
    'hua': 'हुआ', 'hin': 'हिन', 'chang': 'चांग', 'ayutthaya': 'अयुत्थाया', 'kanchanaburi': 'कंचनाबुरी', 'thailand': 'थाईलैंड', 'thai': 'थाई', 'suvarnabhumi': 'सुवर्णभूमि',
    'don': 'डॉन', 'mueang': 'मुआंग', 'kota': 'कोटा', 'rajasthan': 'राजस्थान', 'bhimganj': 'भीमगंज', 'mandi': 'मंडी', 'haat': 'हाट', 'rd': 'रोड', 'india': 'इंडिया',
    'hotel': 'होटल', 'hotels': 'होटल्स', 'tour': 'टूर', 'tours': 'टूर्स', 'city': 'सिटी', 'park': 'पार्क', 'car': 'कार', 'van': 'वैन', 'add': 'ऐड', 'save': 'सेव', 'saved': 'सेव्ड',
    'lunch': 'लंच', 'dinner': 'डिनर', 'breakfast': 'ब्रेकफ़ास्ट', 'meal': 'मील', 'meals': 'मील्स', 'airport': 'एयरपोर्ट', 'night': 'नाइट', 'nights': 'नाइट्स', 'day': 'डे', 'days': 'डेज़',
    'check': 'चेक', 'transfer': 'ट्रांसफ़र', 'transfers': 'ट्रांसफ़र्स', 'number': 'नंबर', 'admin': 'एडमिन', 'island': 'आइलैंड', 'boat': 'बोट', 'show': 'शो', 'speed': 'स्पीड',
    'costing': 'कॉस्टिंग', 'costings': 'कॉस्टिंग्स', 'itinerary': 'आइटिनरेरी', 'tiger': 'टाइगर', 'world': 'वर्ल्ड', 'cruise': 'क्रूज़', 'details': 'डिटेल्स', 'child': 'चाइल्ड',
    'children': 'चिल्ड्रन', 'adult': 'एडल्ट', 'adults': 'एडल्ट्स', 'kids': 'किड्स', 'download': 'डाउनलोड', 'background': 'बैकग्राउंड', 'graphics': 'ग्राफ़िक्स', 'email': 'ईमेल',
    'e-mail': 'ई-मेल', 'login': 'लॉगिन', 'logout': 'लॉगआउट', 'temple': 'टेम्पल', 'sea': 'सी', 'life': 'लाइफ़', 'error': 'एरर', 'create': 'क्रिएट', 'ticket': 'टिकट', 'tickets': 'टिकट्स',
    'rates': 'रेट्स', 'rate': 'रेट', 'client': 'क्लाइंट', 'entry': 'एंट्री', 'drafts': 'ड्राफ़्ट्स', 'draft': 'ड्राफ़्ट', 'vouchers': 'वाउचर्स', 'voucher': 'वाउचर', 'shop': 'शॉप',
    'no': 'नंबर', 'james': 'जेम्स', 'bond': 'बॉन्ड', 'dolphin': 'डॉल्फ़िन', 'atv': 'ए टी वी', 'ride': 'राइड', 'long': 'लॉन्ग', 'national': 'नेशनल', 'marine': 'मरीन',
    'village': 'विलेज', 'floating': 'फ़्लोटिंग', 'market': 'मार्केट', 'two': 'टू', 'fish': 'फ़िश', 'refund': 'रिफ़ंड', 'tourists': 'टूरिस्ट्स', 'tourist': 'टूरिस्ट', 'sheet': 'शीट',
    'choose': 'चूज़', 'website': 'वेबसाइट', 'plan': 'प्लान', 'trips': 'ट्रिप्स', 'trip': 'ट्रिप', 'dark': 'डार्क', 'mode': 'मोड', 'items': 'आइटम्स', 'item': 'आइटम', 'other': 'अदर',
    'complete': 'कम्प्लीट', 'user': 'यूज़र', 'settings': 'सेटिंग्स', 'devices': 'डिवाइसेज़', 'forgot': 'फ़ॉरगॉट', 'password': 'पासवर्ड', 'send': 'सेंड', 'reset': 'रीसेट',
    'link': 'लिंक', 'plus': 'प्लस', 'info': 'इन्फ़ो', 'big': 'बिग', 'carnival': 'कार्निवल', 'magical': 'मैजिकल', 'hanuman': 'हनुमान', 'tail': 'टेल', 'drop': 'ड्रॉप',
    'coral': 'कोरल', 'alcazar': 'अल्काज़ार', 'nong': 'नोंग', 'nooch': 'नूच', 'sanctuary': 'सैंक्चुअरी', 'party': 'पार्टी', 'safari': 'सफ़ारी', 'golden': 'गोल्डन', 'chao': 'चाओ',
    'phraya': 'फ्राया', 'dream': 'ड्रीम', 'snow': 'स्नो', 'town': 'टाउन', 'ocean': 'ओशन', 'madame': 'मैडम', 'tussaud': 'तुसॉ', 'tussauds': 'तुसॉ', 'space': 'स्पेस', 'time': 'टाइम',
    'digital': 'डिजिटल', 'arrival': 'अराइवल', 'card': 'कार्ड', 'refresh': 'रिफ़्रेश', 'flight': 'फ़्लाइट', 'flights': 'फ़्लाइट्स', 'upload': 'अपलोड', 'confirmation': 'कन्फ़र्मेशन',
    'company': 'कंपनी', 'text': 'टेक्स्ट', 'custom': 'कस्टम', 'change': 'चेंज', 'type': 'टाइप', 'edit': 'एडिट', 'delete': 'डिलीट', 'help': 'हेल्प', 'contact': 'कॉन्टैक्ट',
    'mountain': 'माउंटेन', 'highest': 'हाइएस्ट', 'superrich': 'सुपररिच', 'esim': 'ई-सिम', 'sim': 'सिम', 'meat': 'मीट', 'sauce': 'सॉस', 'next': 'नेक्स्ट', 'print': 'प्रिंट',
    'pdf': 'पी डी एफ', 'quotation': 'कोटेशन', 'rahul': 'राहुल', 'sharma': 'शर्मा', 'hippo': 'हिप्पो', 'travel': 'ट्रैवल', 'assistant': 'असिस्टेंट', 'chat': 'चैट', 'voice': 'वॉइस',
    'pickup': 'पिकअप', 'drop-off': 'ड्रॉप-ऑफ़', 'private': 'प्राइवेट', 'shared': 'शेयर्ड', 'sic': 'शेयर्ड', 'pvt': 'प्राइवेट', 'beach': 'बीच', 'resort': 'रिज़ॉर्ट', 'room': 'रूम',
    'rooms': 'रूम्स', 'double': 'डबल', 'single': 'सिंगल', 'triple': 'ट्रिपल', 'sharing': 'शेयरिंग', 'total': 'टोटल', 'per': 'पर', 'person': 'पर्सन', 'package': 'पैकेज',
    'visa': 'वीज़ा', 'passport': 'पासपोर्ट', 'baht': 'बाट', 'rupees': 'रुपये', 'sunday': 'संडे', 'monday': 'मंडे', 'online': 'ऑनलाइन', 'offline': 'ऑफ़लाइन', 'ok': 'ओके', 'okay': 'ओके',
    'yes': 'यस', 'mall': 'मॉल', 'station': 'स्टेशन', 'pier': 'पियर', 'terminal': 'टर्मिनल', 'suv': 'एस यू वी', 'karo': 'करो', 'ka': 'का', 'kaise': 'कैसे', 'kare': 'करें', 'bhi': 'भी',
    'kholo': 'खोलो', 'aane': 'आने', 'wale': 'वाले', 'big buddha': 'बिग बुद्धा', 'buddha': 'बुद्धा', 'wat': 'वाट', 'chalong': 'चलोंग', 'karon': 'करोन', 'patong': 'पटोंग', 'bangla': 'बांगला',
  };
  /* small joining words: kept short in Hindi */
  var SMALL = { 'or': 'या', 'and': 'और', 'with': 'विद', 'by': 'बाय', 'as': 'ऐज़', 'the': 'द', 'of': 'ऑफ़', 'for': 'फ़ॉर', 'to': 'टू', 'at': 'ऐट', 'on': 'ऑन', 'in': 'इन', 'a': 'अ', 'an': 'एन', 'my': 'माई', 'own': 'ओन', 'only': 'ओनली' };
  var L = { A: 'ए', B: 'बी', C: 'सी', D: 'डी', E: 'ई', F: 'एफ़', G: 'जी', H: 'एच', I: 'आई', J: 'जे', K: 'के', L: 'एल', M: 'एम', N: 'एन', O: 'ओ', P: 'पी', Q: 'क्यू', R: 'आर', S: 'एस', T: 'टी', U: 'यू', V: 'वी', W: 'डब्ल्यू', X: 'एक्स', Y: 'वाई', Z: 'ज़ेड' };
  /* sound rules for other words (close enough for a Hindi voice) */
  var VOW = { a: ['अ', ''], e: ['ए', 'े'], i: ['इ', 'ि'], o: ['ओ', 'ो'], u: ['उ', 'ु'], aa: ['आ', 'ा'], ee: ['ई', 'ी'], ea: ['ई', 'ी'], oo: ['ऊ', 'ू'], ai: ['ए', 'े'], ay: ['ए', 'े'], au: ['ऑ', 'ॉ'], aw: ['ऑ', 'ॉ'], ou: ['आउ', 'ाउ'], ow: ['आउ', 'ाउ'], oa: ['ओ', 'ो'], ie: ['ई', 'ी'], ei: ['ई', 'ी'], ey: ['ए', 'े'], oi: ['ऑय', 'ॉय'], oy: ['ऑय', 'ॉय'] };
  var CON = { sh: 'श', ch: 'च', th: 'थ', ph: 'फ़', kh: 'ख', gh: 'ग', ck: 'क', ng: 'ंग', qu: 'क्व', b: 'ब', c: 'क', d: 'ड', f: 'फ़', g: 'ग', h: 'ह', j: 'ज', k: 'क', l: 'ल', m: 'म', n: 'न', p: 'प', q: 'क', r: 'र', s: 'स', t: 'ट', v: 'व', w: 'व', x: 'क्स', y: 'य', z: 'ज़' };
  function rules(w) {
    w = w.toLowerCase().replace(/[^a-z]/g, '');
    if (!w) return '';
    w = w.replace(/tion$/, '\u0001').replace(/ture$/, '\u0002').replace(/([^aeiou])e$/, '$1');
    var out = '', i = 0, prevC = false;
    while (i < w.length) {
      var ch = w[i], two = w.substr(i, 2);
      if (ch === '\u0001') { out += (prevC ? '्' : '') + 'शन'; prevC = false; i++; continue; }
      if (ch === '\u0002') { out += (prevC ? '्' : '') + 'चर'; prevC = false; i++; continue; }
      var v = VOW[two] ? two : (VOW[ch] && !(ch === 'y' && i === 0) ? ch : null);
      if (ch === 'y' && i > 0 && i === w.length - 1) v = 'ee';
      if (v) { var m = VOW[v]; out += prevC ? m[1] : m[0]; if (prevC && v === 'a') out += 'ा'.slice(0, 0); prevC = false; i += (v.length === 2 && VOW[two] ? 2 : 1); continue; }
      var c = CON[two] ? two : ch, d = CON[c];
      if (c === 'c' && /[eiy]/.test(w[i + 1] || '')) d = 'स';
      if (c === 'g' && /[eiy]/.test(w[i + 1] || '')) d = 'ज';
      if (!d) { i++; continue; }
      if (prevC && d !== 'ंग') out += '्';
      out += d; prevC = d !== 'ंग'; i += c.length;
    }
    return out;
  }
  function word(w) {
    var low = w.toLowerCase().replace(/\.$/, '');
    if (W[low]) return W[low];
    if (SMALL[low]) return SMALL[low];
    if (/^[A-Z]{2,5}$/.test(w)) return w.split('').map(function (c) { return L[c] || c; }).join(' ');   /* PDF, SUV, MBK, BTS */
    if (/-/.test(w) && w.split('-').every(function (x) { var y = x.toLowerCase(); return W[y] || SMALL[y]; })) return w.split('-').map(word).join(' ');
    return w;   /* a word not in the list stays as it is (sound rules spelled long words badly) */
  }
  function hindi(t) {
    t = String(t || '');
    /* two-word names first */
    t = t.replace(/\bBig Buddha\b/gi, 'बिग बुद्धा').replace(/\bPhi Phi\b/gi, 'फी फी').replace(/\bChiang Mai\b/gi, 'चियांग माई').replace(/\bKoh Samui\b/gi, 'को समुई');
    return t.replace(/[A-Za-z][A-Za-z'-]*\.?/g, function (w) { var end = /\.$/.test(w) && !/^[A-Z]{2,5}\.$/.test(w) ? '.' : ''; return word(w.replace(/\.$/, '')) + end; });
  }
  var api = { hindi: hindi, word: word, rules: rules };
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.HxHiLatin = api;
})(typeof self !== 'undefined' ? self : this);
