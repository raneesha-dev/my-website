(() => {
const S0 = window.SITE, C = window.STORE_CONFIG, PR = window.PRODUCTS, NR = window.NR;
const $ = (i) => document.getElementById('g-' + i), id = (i) => document.getElementById(i);
const el = (t, x, p) => { const e = document.createElement(t); e.textContent = x; p.appendChild(e); return e; };
const md = (e, t) => { e.textContent = ''; String(t).split('**').forEach((x, i) => { if (!x) return; if (i % 2) el('strong', x, e); else e.appendChild(document.createTextNode(x)); }); return e; };
const fmt = (n) => `${C.currency} ${Number(n).toLocaleString('en-US')}`;
const wa = (t) => `https://wa.me/${(C.whatsappNumbers && C.whatsappNumbers[0] ? C.whatsappNumbers[0].number : C.whatsappNumber)}?text=${encodeURIComponent(t)}`;
const LG = ['en', 'si', 'ta'], NAMES = ['English', 'සිංහල', 'தமிழ்'];
const L={
en:{dm:'Want our manual guide? Please DM the NaturaChem community.',ol:'Other concern? Type it here',ob:'Check',un:'We could not match this concern. Please message NaturaChem on Instagram so our team can help.',se:'Please see a dermatologist or doctor about this before trying new products.',a:'1. Your skin type',b:'2. Your concern',s:['Oily','Dry','Combination','Sensitive','Normal'],c:['Pimples','Dark spots','Tanning','Dryness'],pl:'I am pregnant, breastfeeding or have allergies',pick:'Choose your skin type and concern to see your products and guide.',prod:'Your products',guide:'Your guide',am:'Morning',pm:'Night',n2:'2 nights a week',warn:'⚠️ Please check with a doctor or pharmacist before using these products.',tips:'**Do a patch test behind the ear first.** Add one new product at a time. Results can take 4 to 12 weeks and vary.',derm:'For painful, deep or spreading skin problems, see a dermatologist.',d:'General skincare information, not medical advice.',u:{cl:'Cleans your skin gently.',se:'Niacinamide helps with oil, pimples and dark marks.',ex:'Helps remove dull, tanned layers. Use 2 nights a week only.',mo:'Keeps skin soft and supports the skin barrier.',su:'Use every morning. Reapply every 2 to 3 hours outdoors.'}},
si:{dm:'අපගේ manual guide එක අවශ්‍යද? කරුණාකර NaturaChem community වෙත DM කරන්න.',ol:'වෙනත් ගැටලුවක්? මෙහි ටයිප් කරන්න',ob:'බලන්න',un:'මෙම ගැටලුව අපට හඳුනාගත නොහැකි විය. උදව් සඳහා Instagram හි NaturaChem වෙත පණිවිඩයක් යවන්න.',se:'අලුත් නිෂ්පාදන භාවිතයට පෙර කරුණාකර සම වේද්‍යවරයෙකු හෝ වෛද්‍යවරයෙකු හමුවන්න.',a:'1. ඔබේ සම් වර්ගය',b:'2. ඔබේ ගැටලුව',s:['තෙල් සහිත','වියළි','මිශ්‍ර','සංවේදී','සාමාන්‍ය'],c:['කුරුලෑ','කළු පැල්ලම්','අව්වෙන් කළු වීම','වියළි බව'],pl:'මම ගර්භණීයි, කිරි දෙනවා, නැතහොත් ඇලර්ජි තිබේ',pick:'ඔබේ නිෂ්පාදන සහ මාර්ගෝපදේශය බැලීමට සම් වර්ගය සහ ගැටලුව තෝරන්න.',prod:'ඔබේ නිෂ්පාදන',guide:'ඔබේ මාර්ගෝපදේශය',am:'උදේ',pm:'රාත්‍රී',n2:'සතියකට රාත්‍රී 2ක්',warn:'⚠️ මෙම නිෂ්පාදන භාවිතයට පෙර වෛද්‍යවරයෙකුගෙන් හෝ ඖෂධවේදියෙකුගෙන් විමසන්න.',tips:'**මුලින්ම කනට පිටුපසින් patch test එකක් කරන්න.** වරකට එක අලුත් නිෂ්පාදනයක් පමණක් එකතු කරන්න. ප්‍රතිඵල සඳහා සති 4-12ක් ගත විය හැකි අතර පුද්ගලයා අනුව වෙනස් වේ.',derm:'වේදනාකාරී, ගැඹුරු හෝ පැතිරෙන ගැටලු සඳහා සම වේද්‍යවරයෙකු හමුවන්න.',d:'මෙය සාමාන්‍ය තොරතුරු මිස වෛද්‍ය උපදෙස් නොවේ.',u:{cl:'සම මෘදුව පිරිසිදු කරයි.',se:'Niacinamide තෙල්, කුරුලෑ සහ කළු පැල්ලම් පාලනයට උදව් කරයි.',ex:'අඳුරු වූ මළ සෛල ඉවත් කිරීමට උදව් කරයි. සතියකට රාත්‍රී 2ක් පමණක්.',mo:'සම මෘදුව තබා ආරක්ෂිත තට්ටුවට උපකාරී වේ.',su:'හැම උදේකම භාවිතා කරන්න. එළියේදී පැය 2-3කට වරක් නැවත ආලේප කරන්න.'}},
ta:{dm:'எங்கள் manual guide வேண்டுமா? NaturaChem community-க்கு DM செய்யுங்கள்.',ol:'வேறு பிரச்சனை? இங்கே தட்டச்சு செய்யுங்கள்',ob:'பார்க்க',un:'இந்தப் பிரச்சனையை எங்களால் பொருத்த முடியவில்லை. உதவிக்கு Instagram-இல் NaturaChem-க்கு செய்தி அனுப்புங்கள்.',se:'புதிய பொருட்களைப் பயன்படுத்தும் முன் தோல் மருத்துவர் அல்லது மருத்துவரைச் சந்தியுங்கள்.',a:'1. உங்கள் சரும வகை',b:'2. உங்கள் பிரச்சனை',s:['எண்ணெய்','வறண்ட','கலவை','உணர்திறன்','சாதாரண'],c:['பருக்கள்','கரும்புள்ளிகள்','வெயிலால் கருமை','வறட்சி'],pl:'நான் கர்ப்பமாக / தாய்ப்பால் கொடுப்பவராக உள்ளேன், அல்லது ஒவ்வாமை உள்ளது',pick:'உங்கள் பொருட்கள் மற்றும் வழிகாட்டியைப் பார்க்க சரும வகை, பிரச்சனையைத் தேர்ந்தெடுங்கள்.',prod:'உங்களுக்கான பொருட்கள்',guide:'உங்கள் வழிகாட்டி',am:'காலை',pm:'இரவு',n2:'வாரத்திற்கு 2 இரவுகள்',warn:'⚠️ இந்தப் பொருட்களைப் பயன்படுத்தும் முன் மருத்துவர் அல்லது மருந்தாளரிடம் கேளுங்கள்.',tips:'**முதலில் காதுக்குப் பின்னால் patch test செய்யுங்கள்.** ஒரே நேரத்தில் ஒரு புதிய பொருளை மட்டும் சேர்க்கவும். முடிவுகள் தெரிய 4-12 வாரங்கள் ஆகலாம், ஒவ்வொருவருக்கும் மாறுபடும்.',derm:'வலி, ஆழமான அல்லது பரவும் பிரச்சனைக்கு தோல் மருத்துவரைச் சந்தியுங்கள்.',d:'இது பொதுவான தகவல், மருத்துவ ஆலோசனை அல்ல.',u:{cl:'சருமத்தை மென்மையாகச் சுத்தம் செய்யும்.',se:'Niacinamide எண்ணெய், பருக்கள், கரும்புள்ளிகளைக் கட்டுப்படுத்த உதவும்.',ex:'கருமையான இறந்த செல்களை நீக்க உதவும். வாரத்திற்கு 2 இரவுகள் மட்டும்.',mo:'சருமத்தை மென்மையாக வைத்து பாதுகாப்பு அடுக்குக்கு உதவும்.',su:'தினமும் காலையில் பயன்படுத்தவும். வெளியே இருந்தால் 2-3 மணிநேரத்திற்கு ஒருமுறை மீண்டும் தடவவும்.'}}};
Object.assign(L.en, { add: 'Add routine to bag', ord: 'Order this routine on WhatsApp', tot: 'Routine total', dm: 'Want a personal routine? Message us on WhatsApp.' });
Object.assign(L.si, { add: 'මෙම රූටීන් බෑගයට එක් කරන්න', ord: 'WhatsApp හරහා මෙම රූටීන් ඇණවුම් කරන්න', tot: 'රූටීන් එකතුව', dm: 'පෞද්ගලික රූටීනයක් අවශ්‍යද? WhatsApp හරහා අපට පණිවිඩයක් එවන්න.' });
Object.assign(L.ta, { add: 'இந்த பராமரிப்பு முறையை பையில் சேர்க்கவும்', ord: 'WhatsApp மூலம் இந்த பராமரிப்பு முறையை ஆர்டர் செய்யுங்கள்', tot: 'மொத்தத் தொகை', dm: 'தனிப்பட்ட பராமரிப்பு முறை வேண்டுமா? WhatsApp-இல் எங்களுக்குச் செய்தி அனுப்புங்கள்.' });
Object.assign(L.en, { gt: 'See your routine', gx: 'Enter your WhatsApp number to unlock your personalised routine. We’ll keep a copy and our team may message you about it.', gl: 'WhatsApp number', gc: 'I am 18 or older, and I agree that NaturaChem may save my WhatsApp number and quiz answers, and message me on WhatsApp about my routine and offers. I can ask to stop at any time.', gb: 'Show my routine', ge: 'Please enter a valid WhatsApp number (for example 077 123 4567).', gk: 'Please tick the box to continue.', gs: 'Saving…', gf: 'We couldn’t save your number right now, but here is your routine.' });
Object.assign(L.si, { gt: 'ඔබේ රූටීනය බලන්න', gx: 'ඔබේ පෞද්ගලික රූටීනය බැලීමට WhatsApp අංකය ඇතුළත් කරන්න. අපි පිටපතක් තබාගන්නා අතර අපගේ කණ්ඩායම ඒ ගැන ඔබට පණිවිඩයක් එවිය හැක.', gl: 'WhatsApp අංකය', gc: 'මම වයස අවුරුදු 18 හෝ ඊට වැඩි අයෙක් වන අතර, මගේ WhatsApp අංකය සහ ප්‍රශ්නාවලියේ පිළිතුරු NaturaChem විසින් සුරැකීමටත්, මගේ රූටීනය සහ දීමනා ගැන WhatsApp හරහා මට පණිවිඩ යැවීමටත් එකඟ වෙමි. ඕනෑම වේලාවක නවත්වන ලෙස ඉල්ලා සිටිය හැක.', gb: 'මගේ රූටීනය පෙන්වන්න', ge: 'කරුණාකර වලංගු WhatsApp අංකයක් ඇතුළත් කරන්න (උදා: 077 123 4567).', gk: 'ඉදිරියට යාමට කරුණාකර කොටුව ටික් කරන්න.', gs: 'සුරකිමින්…', gf: 'දැනට ඔබේ අංකය සුරැකීමට නොහැකි විය, නමුත් ඔබේ රූටීනය මෙන්න.' });
Object.assign(L.ta, { gt: 'உங்கள் பராமரிப்பு முறையைப் பாருங்கள்', gx: 'உங்கள் தனிப்பட்ட பராமரிப்பு முறையைப் பார்க்க WhatsApp எண்ணை உள்ளிடுங்கள். நாங்கள் ஒரு நகலை வைத்திருப்போம்; எங்கள் குழு உங்களுக்குச் செய்தி அனுப்பலாம்.', gl: 'WhatsApp எண்', gc: 'நான் 18 வயதும் அதற்கு மேலும் உள்ளவர், மேலும் எனது WhatsApp எண்ணையும் வினாடி வினா பதில்களையும் NaturaChem சேமிக்கவும், எனது பராமரிப்பு முறை மற்றும் சலுகைகள் பற்றி WhatsApp-இல் செய்தி அனுப்பவும் ஒப்புக்கொள்கிறேன். எப்போது வேண்டுமானாலும் நிறுத்தச் சொல்லலாம்.', gb: 'எனது பராமரிப்பு முறையைக் காட்டு', ge: 'சரியான WhatsApp எண்ணை உள்ளிடுங்கள் (எ.கா. 077 123 4567).', gk: 'தொடர, தயவுசெய்து பெட்டியைத் தேர்ந்தெடுங்கள்.', gs: 'சேமிக்கிறது…', gf: 'இப்போது உங்கள் எண்ணைச் சேமிக்க முடியவில்லை, ஆனால் இதோ உங்கள் பராமரிப்பு முறை.' });
const AB = {
  en: [['Why NaturaChem?', '**Nature inspires. Chemistry explains.** We bring you both.'], ['Is 100% natural always safe?', '**No.** Poison ivy is natural too. Safety depends on the ingredient, the dose and your skin.'], ['What is a chemical?', 'Water. Oxygen. Vitamin C. All matter is chemistry, so **“chemical-free” skincare doesn’t exist.**'], ['Our standard', 'Clear ingredients. Honest claims. **Patch test first. No miracles.**']],
  si: [['ඇයි NaturaChem?', '**ස්වභාවධර්මය ආභාසය දෙයි. රසායන විද්‍යාව පැහැදිලි කරයි.** අපි දෙකම ඔබට ගෙන එමු.'], ['100% ස්වාභාවික දේ සැමවිටම ආරක්ෂිතද?', '**නැහැ.** පොයිසන් අයිවි (poison ivy) ද ස්වාභාවිකයි. ආරක්ෂාව රඳා පවතින්නේ අමුද්‍රව්‍යය, ප්‍රමාණය සහ ඔබේ සම මත ය.'], ['රසායනික ද්‍රව්‍යයක් යනු කුමක්ද?', 'ජලය. ඔක්සිජන්. විටමින් C. සියලුම ද්‍රව්‍ය රසායනයයි, එබැවින් **“රසායන-නිදහස්” සම රැකවරණයක් නැත.**'], ['අපගේ ප්‍රමිතිය', 'පැහැදිලි අමුද්‍රව්‍ය. අවංක ප්‍රකාශ. **මුලින් patch test කරන්න. ආශ්චර්යයන් නැත.**']],
  ta: [['ஏன் NaturaChem?', '**இயற்கை ஊக்கமளிக்கிறது. வேதியியல் விளக்குகிறது.** நாங்கள் இரண்டையும் தருகிறோம்.'], ['100% இயற்கை என்றால் எப்போதும் பாதுகாப்பா?', '**இல்லை.** விஷ ஐவியும் (poison ivy) இயற்கையே. பாதுகாப்பு பொருள், அளவு, உங்கள் சருமத்தைப் பொறுத்தது.'], ['ரசாயனம் என்றால் என்ன?', 'தண்ணீர். ஆக்சிஜன். வைட்டமின் C. எல்லாப் பொருட்களும் வேதியியலே, எனவே **“ரசாயனம் இல்லாத” சருமப் பராமரிப்பு இல்லை.**'], ['எங்கள் தரநிலை', 'தெளிவான பொருட்கள். நேர்மையான கூற்றுகள். **முதலில் patch test. அற்புதங்கள் இல்லை.**']]
};
let lg = 'en', s = -1, c = -1;
const chips = (box, names, sel, fn) => { box.textContent = ''; names.forEach((n, i) => { const b = el('button', n, box); b.type = 'button'; b.setAttribute('aria-pressed', i === sel); b.onclick = () => { fn(i); show(); }; }); };
function pick(s, c, care) {
  const gentle = s === 1 || s === 3 || c === 3;
  const cl = ['cl', s === 0 && c !== 3 ? 'nr-13' : 'nr-12'];
  let t = null; if (!care) { if (c === 2 && !gentle) t = ['ex', 'nr-26']; else if (c !== 3) t = ['se', 'nr-33']; }
  const mo = s === 3 ? ['mo', 'nr-38'] : (gentle || s === 2 || care || (t && t[0] === 'ex')) ? ['mo', 'nr-06'] : null;
  const su = ['su', c === 2 ? 'nr-16' : s === 3 ? 'nr-17' : gentle ? 'nr-03' : s === 0 ? 'nr-02' : 'nr-17'];
  return { cl, t, mo, su };
}
const SERIOUS=/pain|rash|itch|burn|swell|swollen|bleed|cyst|allerg|eczema|psoria|infect|fung|wound|sore|blister|spreading|වේදනා|කැසි|දැවි|ඉදිම|வலி|அரிப்பு|எரிச்ச|வீக்க/i;
const KEYS=[/pimple|acne|breakout|blackhead|oily|කුරුලෑ|තෙල්|பரு|எண்ணெய்/i,/dark ?spot|mark|pigment|blemish|පැල්ලම්|புள்ளி|தழும்பு/i,/\btan(ned|ning)?\b|sun ?burn|අව්ව|வெயில்/i,/\bdry|dryness|flak|වියළි|வறண்ட|வறட்சி/i];
function match(x){return SERIOUS.test(x)?-3:(i=>i<0?-2:i)(KEYS.findIndex(k=>k.test(x)))}
function typed(){const x=$('o').value.trim();if(!x)return;c=match(x);if(/pregnan|breast ?feed|allerg|ගර්භ|கர்ப்ப|ஒவ்வாமை|தாய்ப்பால்/i.test(x))$('pg').checked=true;show()}

  // ---- Quiz: ask for the WhatsApp number before showing results, save it to Supabase ----
  const Q = S0.quiz || {};
  let waNum = "", saveFailed = false;
  try { waNum = localStorage.getItem("nr_quiz_wa") || ""; } catch (e) { /* ignore */ }
  // accepts 077 123 4567, 0771234567, +94771234567, 94771234567 ... returns digits like 94771234567, or "" if invalid
  const normWa = (v) => {
    let d = String(v).replace(/\D/g, "");
    if (d.startsWith("00")) d = d.slice(2);
    if (d.startsWith("0")) d = "94" + d.slice(1); else if (d.length === 9 && d[0] === "7") d = "94" + d;
    return /^[1-9]\d{7,14}$/.test(d) && (!d.startsWith("94") || /^947\d{8}$/.test(d)) ? d : "";
  };
  let lastLeadTs = 0;
  const saveLead = async (row) => {
    const D = S0.database || {};
    if (!D.saveLeads || !C.supabaseUrl) return true;
    if (Date.now() - lastLeadTs < 3000) return false;
    lastLeadTs = Date.now();
    try {
      const res = await fetch(`${C.supabaseUrl.replace(/\/$/, "")}/rest/v1/${D.leadsTable || "quiz_leads"}`, { method: "POST", headers: { ...NR.supabaseHeaders(true), Prefer: "return=minimal" }, body: JSON.stringify(row) });
      return res.ok;
    } catch (e) { return false; }
  };
  function gate(r, u) {
    const f = el("form", "", r); f.className = "g-gate"; f.noValidate = true;
    f.innerHTML = `<h3>${u.gt}</h3><p>${u.gx}</p><label>${u.gl}<input type="tel" inputmode="tel" autocomplete="tel" placeholder="07X XXX XXXX" id="g-wa"></label><input class="g-hp" id="g-hp" tabindex="-1" autocomplete="off" aria-hidden="true"><label class="g-consent"><input type="checkbox" id="g-ok"> <span>${u.gc}</span></label><p class="g-err" id="g-er" role="alert" hidden></p><button type="submit" class="btn btn-primary">${u.gb}</button>`;
    f.onsubmit = async (e) => {
      e.preventDefault();
      const wa = normWa($("wa").value), er = $("er");
      if (!wa) { er.textContent = u.ge; er.hidden = false; $("wa").focus(); return; }
      if (!$("ok").checked) { er.textContent = u.gk; er.hidden = false; return; }
      const btn = f.querySelector("button"); btn.disabled = true; btn.textContent = u.gs;
      const care = $("pg").checked, k = pick(s, c, care);
      let ok = true;
      if (!$("hp").value) ok = await saveLead({ whatsapp: wa, skin_type: L.en.s[s], concern: L.en.c[c], care_flag: care, recommended: [k.cl, k.t, k.mo, k.su].filter(Boolean).map((x) => x[1]), language: lg, consent: true, consent_version: Q.consentVersion || "v1", source: "skin-guide" });
      try { localStorage.setItem("nr_quiz_wa", wa); } catch (e2) { /* ignore */ }
      waNum = wa; saveFailed = !ok; show();
    };
  }
function renderAbout() {
  if (!id('ab-l') || !id('chemQA')) return;
  chips(id('ab-l'), NAMES, LG.indexOf(lg), (i) => (lg = LG[i]));
  const qa = id('chemQA'); qa.textContent = '';
  AB[lg].forEach(([q, a]) => { const d = document.createElement('details'); d.open = true; el('summary', q, d); md(el('p', '', d), a); qa.appendChild(d); });
  const A = C.about || {}, st = id('storyBox'); st.textContent = '';
  const story = (A.story && (A.story[lg] || A.story.en)) || '';
  md(el('p', '', st), story || 'Our story will appear here.').className = story ? '' : 'ph';
  const fg = id('founderGrid'); fg.textContent = '';
  (A.founders || []).forEach((f) => {
    const d = el('div', '', fg); d.className = 'founder' + (f.name ? '' : ' ph');
    if (f.photo && /^(https?:\/\/|assets\/|images\/)/.test(String(f.photo))) { const im = document.createElement('img'); im.src = f.photo; im.alt = f.name || ''; d.appendChild(im); }
    el('h3', f.name || 'Name', d); el('span', (f.role && (f.role[lg] || f.role.en)) || '', d);
    md(el('p', '', d), (f.bio && (f.bio[lg] || f.bio.en)) || 'Short bio goes here.');
  });
}
function show() {
  const u = L[lg], P = (k) => PR.find((p) => p.id === k);
  renderAbout();
  if (!$('l')) return;
  chips($('l'), NAMES, LG.indexOf(lg), (i) => (lg = LG[i]));
  $('h1').textContent = u.a; $('h2').textContent = u.b; $('pl').textContent = u.pl; $('d').textContent = u.d;
  $('dm').textContent = u.dm; $('dm').href = wa('Hello NaturaChem! I’d like help choosing a routine.');
  chips($('s'), u.s, s, (i) => (s = i)); chips($('c'), u.c, c, (i) => (c = i));
  $('ol').textContent = u.ol; $('ob').textContent = u.ob;
  const r = $('r'); r.textContent = '';
  if (c === -3) { md(el('p', '', r), '**' + u.se + '**'); return; }
  if (c === -2) { el('p', u.un, r); return; }
  if (s < 0 || c < 0) { el('p', u.pick, r); return; }
  if (Q.askWhatsApp && !waNum) { gate(r, u); return; }
  const care = $('pg').checked, { cl, t, mo, su } = pick(s, c, care);
  const items = [cl, t, mo, su].filter((x) => x && P(x[1]));
  if (care) md(el('p', '', r), '**' + u.warn + '**');
  if (saveFailed) { el('p', u.gf, r).className = 'ph'; saveFailed = false; }
  el('h3', u.prod, r);
  items.forEach(([k, pid]) => { const p = P(pid), d = el('div', '', r); d.className = 'g-p'; const sg = el('strong', '', d), ln = document.createElement('a'); ln.href = p.url; ln.textContent = p.name; sg.appendChild(ln); sg.appendChild(document.createTextNode(' — ' + fmt(p.price))); el('p', u.u[k], d); });
  const rl = (pre, a) => { const q = el('p', pre, r); a.filter((x) => x && P(x[1])).forEach((x, i) => { if (i) q.appendChild(document.createTextNode(' → ')); const l = document.createElement('a'); l.href = P(x[1]).url; l.textContent = P(x[1]).name; q.appendChild(l); }); };
  const se = t && t[0] === 'se' ? t : null;
  el('h3', u.guide, r);
  rl('☀️ ' + u.am + ': ', [cl, se, mo, su]);
  rl('🌙 ' + u.pm + ': ', [cl, se, mo]);
  if (t && t[0] === 'ex') rl(u.n2 + ': ', [cl, t, mo]);
  md(el('p', '', r), u.tips); md(el('p', '', r), u.derm);
  const total = items.reduce((a, x) => a + P(x[1]).price, 0);
  el('p', u.tot + ': ' + fmt(total), r).className = 'g-total';
  const row = el('div', '', r); row.className = 'g-actions';
  const add = el('button', u.add, row); add.type = 'button'; add.className = 'btn btn-primary';
  add.onclick = () => { items.forEach((x) => NR.addToCart(x[1])); NR.setCartOpen(true); };
  const o = el('a', u.ord, row); o.className = 'btn btn-secondary'; o.target = '_blank'; o.rel = 'noopener';
  o.href = wa(`Hello NaturaChem! I’d like this routine (skin: ${L.en.s[s]}, concern: ${L.en.c[c]}):\n` + items.map((x, i) => `${i + 1}. ${P(x[1]).name} — ${fmt(P(x[1]).price)}`).join('\n') + `\nTotal: ${fmt(total)}` + (care ? '\nNote: pregnancy / breastfeeding / allergies' : ''));
}
function banners() {
  const box = id('slides'), dots = id('dots'), list = C.banners || [], sec = id('bannerSlider');
  let i = 0, timer, x0 = null, moved = false;
  const go = (n) => { i = (n + list.length) % list.length; box.style.transform = `translateX(-${i * 100}%)`; [...dots.children].forEach((d, k) => d.setAttribute('aria-current', k === i)); };
  const stop = () => clearInterval(timer);
  const play = () => { stop(); if (list.length > 1 && !matchMedia('(prefers-reduced-motion: reduce)').matches) timer = setInterval(() => go(i + 1), 5000); };
  list.forEach((b, n) => {
    const p = b.product && PR.find((x) => x.id === b.product), img = b.image || (p && p.image);
    const a = document.createElement('div'); a.className = 'nr-slide';
    if (img) a.style.backgroundImage = `url("${img}")`;
    el('span', b.eyebrow || (p && p.badge) || '', a).className = 'eyebrow'; el('h2', b.title || (p && p.name) || '', a); el('p', b.text || (p && p.description) || '', a);
    box.appendChild(a);
    const d = el('button', '', dots); d.type = 'button'; d.setAttribute('aria-label', 'Slide ' + (n + 1)); d.onclick = () => { go(n); play(); };
  });
  sec.addEventListener('mouseenter', stop); sec.addEventListener('mouseleave', play);
  sec.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; moved = false; stop(); }, { passive: true });
  sec.addEventListener('touchend', (e) => { if (x0 !== null) { const dx = e.changedTouches[0].clientX - x0; moved = Math.abs(dx) > 40; if (moved) go(i + (dx < 0 ? 1 : -1)); } x0 = null; play(); });
  sec.addEventListener('click', (e) => { if (e.target.closest('.nr-dots button')) return; if (moved) { moved = false; return; } go(i + 1); play(); });
  go(0); play();
}
function tiles() {
  const ct = id('concernTiles'), bt = id('brandTiles');
  [['Acne & Oil', 'acne'], ['Dark Spots', 'dark-spots'], ['Tanning', 'tanning'], ['Dryness & Barrier', 'dryness']].forEach(([n, f], k) => {
    const b = el('button', '', ct); b.type = 'button'; b.className = 'tile';
    const im = new Image(); im.alt = ''; im.onerror = () => im.remove(); im.src = `assets/concerns/${f}.jpg`; b.appendChild(im);
    el('span', n, b); b.onclick = () => { c = k; show(); id('guide').scrollIntoView({ behavior: 'smooth' }); };
  });
  [['The Derma Co', 'derma-co'], ['Minimalist', 'minimalist'], ['Plum', 'plum'], ['Cetaphil', 'cetaphil'], ['Deconstruct', 'deconstruct'], ['Chemist at Play', 'chemist-at-play'], ['Lotus', 'lotus'], ['Olay', 'olay'], ['Bare Anatomy', 'bare-anatomy'], ['Plix', 'plix']].forEach(([n, f]) => {
    const b = el('button', '', bt); b.type = 'button'; b.className = 'tile'; b.setAttribute('aria-label', n);
    const im = new Image(); im.alt = n; im.onerror = () => { im.remove(); el('span', n, b); }; im.src = `assets/brands/${f}.png`; b.appendChild(im);
    b.onclick = () => { NR.handleSearchInput(n); NR.setCategory('all'); id('shop').scrollIntoView({ behavior: 'smooth' }); };
  });
}
const frame = id('skinGuide');
window.NRGuide = { setConcern: (k) => frame.contentWindow.postMessage({ concern: k }, '*') };
window.addEventListener('message', (e) => {
  if (e.source !== frame.contentWindow || !e.data) return;
  if (e.data.height) frame.style.height = e.data.height + 'px';
  if (e.data.openProduct) location.hash = '#p-' + encodeURIComponent(e.data.openProduct);
  if (Array.isArray(e.data.addRoutine)) {
    e.data.addRoutine.forEach((pid) => NR.addToCart(pid));
    NR.setCartOpen(true);
  }
});
frame.addEventListener('load', () => frame.contentWindow.postMessage({ ready: true }, '*'));
show();
})();
