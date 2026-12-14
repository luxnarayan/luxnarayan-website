/* StoryMining try-it: "Is there a story here?"
   The same moment as the app's guest mode (Pass the phone). Someone tells one memory and sees, on the spot,
   the verdict, their own story drawn as a curve, the classic shape it matches and 3 questions to make it stronger.
   Nothing is saved.

   Mount: <div class="smt" data-smt data-endpoint="https://app.storymining.life/api/try" data-cta="#app"></div>
   With no endpoint (or when it's unreachable) it runs in demo mode: real-looking examples people can tap.
   Used on storymining.life and luxnarayan.com. Keep both copies identical. */
(function(){
  var SHAPES = {
    'Man in a Hole': ['things get worse before they get better.', 'M0,14 C25,14 30,38 50,38 C70,38 75,6 100,6'],
    'Boy Meets Girl': ['something good arrives, is lost, then found again.', 'M0,22 C15,22 20,6 35,6 C50,6 50,34 65,34 C80,34 85,6 100,6'],
    'Cinderella': ['a rise, a fall, then a bigger rise.', 'M0,34 C15,34 20,14 35,14 C45,14 50,34 60,34 C80,34 85,4 100,4'],
    'Icarus': ['things rise, then fall, and don’t recover.', 'M0,30 C25,30 35,6 50,6 C65,6 75,36 100,36'],
    'Oedipus': ['a fall, a false recovery, then a fall again.', 'M0,8 C15,8 20,30 35,30 C45,30 50,16 60,16 C75,16 85,38 100,38'],
    'From Bad to Worse': ['a steady slide with no real turn.', 'M0,8 C40,12 60,26 100,38'],
    'Which Way is Up': ['it could honestly be read either way.', 'M0,21 C12,14 22,28 34,21 C46,14 56,28 68,21 C80,14 90,26 100,21'],
    'Creation Story': ['a steady climb with no real dip.', 'M0,36 C40,32 60,18 100,4']
  };
  var FAMOUS = {
    'Man in a Hole': ['Apollo 13', 'The Martian', 'Finding Nemo', 'Chak De! India'],
    'Boy Meets Girl': ['Notting Hill', 'Toy Story', 'Shrek', 'Dilwale Dulhania Le Jayenge'],
    'Cinderella': ['Cinderella', 'Rocky', 'The Lion King', 'Dangal'],
    'Icarus': ['The Wolf of Wall Street', 'Breaking Bad', 'Scarface', 'Scam 1992'],
    'Oedipus': ['Titanic', 'Squid Game', 'Romeo and Juliet', 'Devdas'],
    'From Bad to Worse': ['Joker', 'Requiem for a Dream', 'Uncut Gems', 'Badlapur'],
    'Which Way is Up': ['Inception', 'Life of Pi', 'Shutter Island', 'Andhadhun'],
    'Creation Story': ['The Social Network', 'The Founder', 'every training montage in Rocky', 'Guru']
  };
  var GEM = {
    'Man in a Hole': ['#D9473F', 'Ruby'], 'Boy Meets Girl': ['#E874A6', 'Rose quartz'], 'Cinderella': ['#3E72D9', 'Sapphire'],
    'Icarus': ['#F0A531', 'Topaz'], 'Oedipus': ['#8B5BD8', 'Amethyst'], 'From Bad to Worse': ['#4B4F57', 'Onyx'],
    'Which Way is Up': ['#3FB9B4', 'Opal'], 'Creation Story': ['#2E9B5E', 'Emerald']
  };
  var BLK = {
    name: ['N', 'Name', '#F5A623', 'a name you wore'], place: ['P', 'Place', '#2E9B4E', 'where you were'],
    animal: ['A', 'Animal', '#7B5BD6', 'body, brain and breath'], thing: ['T', 'Thing', '#E63E34', 'what you made or did']
  };
  var CUE = {
    name: 'Take on new names, in society and life.', place: 'Explore new places, near and far.',
    animal: 'You’re an animal, physically and mentally.', thing: 'Make and do new things, easy and hard.'
  };
  var QS = [
    ['name', 'What did people call you as a kid, and how did you earn it?'],
    ['place', 'Where did you feel completely out of place?'],
    ['animal', 'When were you more scared than you let anyone see?'],
    ['thing', 'What’s an object you’ve kept for years? Why that one?'],
    ['name', 'When were you the new kid, the new hire, or the outsider?'],
    ['place', 'Describe a room you can still walk through in your head.'],
    ['animal', 'When did you push your body further than you thought it could go?'],
    ['thing', 'What did you make or fix with your own hands?'],
    ['name', 'When did you first get called something new: boss, captain, mum, dad?'],
    ['place', 'Where were you when news reached you that changed things?'],
    ['animal', 'When did your nerves get the better of you?'],
    ['thing', 'What game, toy or gadget took over a whole year of your life?'],
    ['name', 'What role did you take on that nobody asked you to?'],
    ['place', 'Where did you go when you needed to be alone?'],
    ['animal', 'What’s a meal you still remember, and who was at the table?'],
    ['thing', 'What’s something you lost that you still think about?']
  ];
  // Examples for demo mode. Made up for illustration, labelled as examples on screen.
  var EXAMPLES = [
    { label: 'Moving at nine',
      text: 'We moved to a new city when I was nine.',
      res: { v: 'more', full: false, shape: 'Man in a Hole', q: 'What was the first thing that felt different about the new city?',
        coach: [
          { block: 'place', q: 'What did you see on your first walk in the new city?', adds: 'gives it a place to start' },
          { block: 'name', q: 'Were you the new kid at school? What happened on the first day?', adds: 'gives it a moment' },
          { block: 'animal', q: 'What did you miss most in those first weeks?', adds: 'shows what was at stake' }
        ] } },
    { label: 'Boarding school',
      text: 'First day at boarding school, aged 11. My dad dropped me at the gate and drove off before I could say bye. I cried in the bathroom that night. By the end of term I was the one showing the new kids around.',
      res: { v: 'story', full: false, why: 'You have a clear low point and a real change by the end.',
        beats: [{ at: 'Dropped at the gate', feel: -1 }, { at: 'Dad drives off', feel: -2 }, { at: 'Crying in the bathroom', feel: -3 }, { at: 'Showing new kids around', feel: 2 }],
        turn: 'It turns when the kid crying alone becomes the one the new kids look to.',
        coach: [
          { block: 'animal', q: 'When you cried in the bathroom, what did you most want right then?', adds: 'your feeling is the heart of it' },
          { block: 'name', q: 'When did you first feel like one of the old kids, and not the new one?', adds: 'shows the moment you changed' },
          { block: 'place', q: 'What did the bathroom look and sound like that night?', adds: 'puts the listener in the room' }
        ] } },
    { label: 'Burnt biryani',
      text: 'My in-laws were coming over for the first time and I spent all morning on a biryani. I took a call, forgot the stove, and the whole house smelt of burning. We quietly ordered from the restaurant down the road and served it in our own dishes. My mother-in-law loved it and asked me for the recipe.',
      res: { v: 'story', full: true, why: 'You have a setting, a disaster, a cover-up and a twist at the end.',
        beats: [{ at: 'All morning on a biryani', feel: 1 }, { at: 'The house smells of burning', feel: -2 }, { at: 'Ordering in secret', feel: -1 }, { at: 'She asks for the recipe', feel: 2 }],
        turn: 'It turns when your cover-up works a little too well and she asks for the recipe.',
        land: 'Pause before the recipe line. Let the room get there just before you do.',
        coach: [
          { block: 'animal', q: 'When she asked for the recipe, what did your face do?', adds: 'your reaction is the laugh' },
          { block: 'thing', q: 'What did you say when she asked? Your exact words.', adds: 'real words make it land' },
          { block: 'place', q: 'Where did you hide the restaurant boxes?', adds: 'a detail people will remember' }
        ] } }
  ];

  function el(t, c, x){ var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function btn(c, x, f){ var b = el('button', c, x); b.type = 'button'; b.onclick = f; return b; }
  var GEM_SVG = '<svg viewBox="12 6 86 84" aria-hidden="true"><path d="M26 40 L39 24 H71 L84 40 L55 80 Z" fill="#E9B949"/><path d="M26 40 H84 L55 80 Z" fill="#C9962B"/><path d="M39 24 L46 40 H64 L71 24 Z" fill="#FFE08A"/><path d="M46 40 L55 80 L64 40 Z" fill="#B8862A"/><path d="M26 40 L39 24 H71 L84 40 L55 80 Z M26 40 H84" fill="none" stroke="#7A5A16" stroke-width="3" stroke-linejoin="round"/></svg>';
  function gemSvg(color, off){
    var c = off ? 'none' : color, st = off ? 'currentColor' : 'rgba(0,0,0,.28)';
    return '<svg viewBox="0 0 40 36" aria-hidden="true" class="smt-gem' + (off ? ' off' : '') + '"><path d="M8 4h24l7 10-19 21L1 14Z" fill="' + c + '" stroke="' + st + '" stroke-width="1.4" stroke-linejoin="round"' + (off ? ' stroke-dasharray="3 2.5"' : '') + '/>'
      + (off ? '' : '<path d="M1 14h38M8 4l6 10 6-10 6 10 6-10M14 14l6 21 6-21" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="1.1" stroke-linejoin="round"/><path d="M9 6l4 6H4Z" fill="rgba(255,255,255,.55)"/>') + '</svg>';
  }
  function block(k){ var b = el('span', 'smt-blk', BLK[k][0]); b.style.background = BLK[k][2]; return b; }
  // Vonnegut's method: good times up, bad times down. The shape is read off the moments by fixed rules (same as the app).
  function beatsShape(beats){
    if (!beats || beats.length < 3) return '';
    var v = beats.map(function(b){ return b.feel; }), hi = Math.max.apply(null, v), lo = Math.min.apply(null, v);
    if (hi - lo < 2) return 'Which Way is Up';
    var runs = [];
    for (var i = 1; i < v.length; i++){ var d = v[i] - v[i - 1]; if (!d) continue; var sg = d > 0 ? '+' : '-';
      if (runs.length && runs[runs.length - 1].s === sg) runs[runs.length - 1].to = v[i]; else runs.push({ s: sg, from: v[i - 1], to: v[i] }); }
    var pat = runs.map(function(r){ return r.s; }).join(''), first = v[0], last = v[v.length - 1];
    if (pat === '+') return 'Creation Story'; if (pat === '-') return 'From Bad to Worse';
    if (pat === '-+') return 'Man in a Hole'; if (pat === '+-') return 'Icarus';
    if (pat === '+-+') return last > runs[0].to ? 'Cinderella' : 'Boy Meets Girl';
    if (pat === '-+-') return 'Oedipus';
    if (pat.charAt(pat.length - 1) === '+') return v.indexOf(lo) > 0 && last >= first ? 'Man in a Hole' : 'Cinderella';
    return v.indexOf(hi) > 0 && hi > first ? 'Icarus' : 'Oedipus';
  }
  function matchShape(x){
    var t = String(x || '').toLowerCase().replace(/\(.*$/, '').replace(/[:–—-].*$/, '').replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim();
    var keys = Object.keys(SHAPES);
    for (var i = 0; i < keys.length; i++){ if (keys[i].toLowerCase() === t || t.indexOf(keys[i].toLowerCase()) === 0) return keys[i]; }
    return '';
  }
  function role(beats, i){
    var v = beats.map(function(b){ return b.feel; }), hi = Math.max.apply(null, v), lo = Math.min.apply(null, v);
    if (i === 0) return 'Where it starts'; if (i === v.length - 1) return 'Where it ends';
    if (v[i] === lo && lo < v[0]) return 'The low point'; if (v[i] === hi && hi > v[0]) return 'The high point';
    return v[i] > v[i - 1] ? 'Things look up' : 'Things get worse';
  }
  function curve(box, beats){
    var n = beats.length, W = 320, H = 150, pad = 22;
    var pts = beats.map(function(b, i){ return [pad + i * (W - 2 * pad) / (n - 1), H / 2 - b.feel * (H / 2 - 20) / 3]; });
    var d = 'M' + pts[0][0].toFixed(1) + ',' + pts[0][1].toFixed(1);
    for (var i = 0; i < n - 1; i++){
      var p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)];
      d += ' C' + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + ',' + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + ' ' + (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + ',' + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + ' ' + p2[0].toFixed(1) + ',' + p2[1].toFixed(1);
    }
    var wrap = el('div', 'smt-curve');
    var lab = el('p', 'smt-role', '');
    var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Your story drawn as a curve"><text x="4" y="12" class="smt-ax">good times</text><text x="4" y="' + (H - 4) + '" class="smt-ax">bad times</text>'
      + '<line x1="0" y1="' + H / 2 + '" x2="' + W + '" y2="' + H / 2 + '" class="smt-mid"/><path d="' + d + '" class="smt-line" pathLength="1"/>';
    pts.forEach(function(p, i){ svg += '<g class="smt-dot" data-i="' + i + '" tabindex="0"><circle cx="' + p[0] + '" cy="' + p[1] + '" r="11"/><text x="' + p[0] + '" y="' + (p[1] + 4) + '">' + (i + 1) + '</text></g>'; });
    wrap.innerHTML = svg + '</svg>';
    wrap.insertBefore(lab, wrap.firstChild);
    var ol = el('ol', 'smt-beats');
    beats.forEach(function(b, i){ var li = el('li', b.feel < 0 ? 'down' : '', b.at); li.dataset.i = i; ol.appendChild(li); });
    function pick(i){
      lab.textContent = (i + 1) + ' · ' + role(beats, i);
      wrap.querySelectorAll('.smt-dot').forEach(function(g){ g.classList.toggle('on', +g.dataset.i === i); });
      ol.querySelectorAll('li').forEach(function(li){ li.classList.toggle('on', +li.dataset.i === i); });
    }
    wrap.addEventListener('click', function(e){ var g = e.target.closest('.smt-dot'); if (g) pick(+g.dataset.i); });
    ol.addEventListener('click', function(e){ var li = e.target.closest('li'); if (li) pick(+li.dataset.i); });
    var v = beats.map(function(b){ return b.feel; }), lo = v.indexOf(Math.min.apply(null, v));
    pick(lo > 0 && lo < n - 1 ? lo : Math.floor(n / 2));
    box.appendChild(wrap); box.appendChild(ol);
  }
  function shapeCard(box, shape, maybe){
    var c = el('div', 'smt-shape');
    c.innerHTML = '<svg viewBox="0 0 100 42" aria-hidden="true"><line x1="0" y1="21" x2="100" y2="21" class="smt-mid"/><path d="' + SHAPES[shape][1] + '" class="smt-line"/></svg>';
    var t = el('div'); t.appendChild(el('small', '', maybe ? 'Told in full, it could become' : 'The classic shape it matches'));
    t.appendChild(el('b', '', shape)); t.appendChild(el('span', '', SHAPES[shape][0])); c.appendChild(t);
    box.appendChild(c);
    var f = FAMOUS[shape]; box.appendChild(el('p', 'smt-same', 'Same shape as ' + f.slice(0, -1).join(', ') + ' and ' + f[f.length - 1] + '.'));
    var strip = el('div', 'smt-strip'); strip.appendChild(el('p', 'smt-strip-h', 'One of 8 classic story shapes. Each one is a gem in the app.'));
    var g = el('div', 'smt-strip-g');
    Object.keys(SHAPES).forEach(function(k){
      var it = el('div', 'smt-strip-it' + (k === shape ? ' on' : ''));
      it.innerHTML = gemSvg(GEM[k][0], k !== shape) + '<span>' + k + '</span>';
      g.appendChild(it);
    });
    strip.appendChild(g); box.appendChild(strip);
  }

  function mount(root){
    var endpoint = root.getAttribute('data-endpoint') || '';
    var cta = root.getAttribute('data-cta') || 'https://storymining.life/#app';
    var ctaLabel = root.getAttribute('data-cta-label') || 'The free app is coming soon. Get it first ›';
    var S = { text: '', q: null, qi: Math.floor(Math.random() * QS.length), res: null, busy: false, note: '', example: null, coach: null };
    if (!endpoint){ S.example = EXAMPLES[0]; S.text = EXAMPLES[0].text; S.res = EXAMPLES[0].res; }
    function render(){
      root.textContent = '';
      if (S.res) return result();
      var card = el('div', 'smt-card');
      card.appendChild(el('p', 'smt-h', S.q ? '' : 'Tell me about one moment from your life.'));
      if (S.q){
        var qb = el('div', 'smt-q'); qb.style.setProperty('--k', BLK[S.q[0]][2]);
        var top = el('div', 'smt-q-top'); top.appendChild(block(S.q[0])); top.appendChild(el('span', '', BLK[S.q[0]][1] + ' · ' + BLK[S.q[0]][3])); qb.appendChild(top);
        qb.appendChild(el('p', 'smt-q-t', S.q[1]));
        qb.appendChild(el('p', 'smt-q-cue', 'From the book Name, Place, Animal, Thing: ' + CUE[S.q[0]]));
        var row = el('div', 'smt-q-row');
        row.appendChild(btn('smt-pill', '↻ Ask me another', function(){ S.qi = (S.qi + 1) % QS.length; S.q = QS[S.qi]; render(); }));
        row.appendChild(btn('smt-link', 'I’ll tell my own instead', function(){ S.q = null; render(); }));
        qb.appendChild(row); card.appendChild(qb);
      } else {
        card.appendChild(btn('smt-pill', 'Nothing in mind? Ask me a question', function(){ S.q = QS[S.qi]; render(); }));
      }
      if (S.coach){ var cl = el('div', 'smt-coach smt-coach-top'); cl.appendChild(el('p', 'smt-k', 'Answer one or two of these, then ask again')); coachList(cl, S.coach); card.appendChild(cl); }
      var ta = el('textarea', 'smt-ta'); ta.rows = 4; ta.maxLength = 4000; ta.value = S.text;
      ta.placeholder = 'Half a sentence is fine. “The day we moved to Dubai…”';
      ta.setAttribute('aria-label', 'Your memory');
      ta.oninput = function(){ S.text = ta.value; ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight, 360) + 'px'; };
      card.appendChild(ta);
      var go = btn('smt-go', S.busy ? 'Reading it…' : 'Is there a story here?', ask);
      go.disabled = S.busy; card.appendChild(go);
      if (S.busy) card.appendChild(el('p', 'smt-busy', 'Charting your moments, finding the shape…'));
      if (S.note) card.appendChild(el('p', 'smt-note', S.note));
      var ex = el('div', 'smt-ex'); ex.appendChild(el('span', '', endpoint ? 'Or see an example:' : 'See it work on an example:'));
      EXAMPLES.forEach(function(x){ ex.appendChild(btn('smt-chip', x.label, function(){ S.text = x.text; S.example = x; S.res = x.res; S.note = ''; render(); })); });
      card.appendChild(ex);
      card.appendChild(el('p', 'smt-fine', 'Nothing you type here is saved.'));
      root.appendChild(card);
    }
    async function ask(){
      var t = S.text.trim();
      if (t.length < 12){ S.note = 'Tell it a little more: a sentence or two about one moment.'; render(); return; }
      if (!endpoint){ S.note = 'The live reader opens with the app. Until then, tap an example below to see what it does with a memory.'; render(); return; }
      S.busy = true; S.note = ''; render();
      try{
        var r = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: t }) });
        var d = await r.json().catch(function(){ return {}; });
        if (r.status === 429) throw new Error('busy');
        if (!r.ok || !d || !d.verdict) throw new Error('bad');
        var v = d.verdict === 'full' || d.verdict === 'story' ? d.verdict : 'more';
        S.res = { v: v === 'more' ? 'more' : 'story', full: v === 'full', why: d.why || '', beats: v !== 'more' ? (d.beats || []).slice(0, 6) : [],
          shape: d.shape || '', turn: d.turn || '', land: d.land || '', q: d.q || '', coach: (d.coach || []).slice(0, 3) };
        S.example = null;
      }catch(e){
        S.note = e && e.message === 'busy' ? 'Lots of people are trying this right now. Give it a minute and ask again, or tap an example below.' : 'StoryMining couldn’t read that one just now. Try again in a moment, or tap an example below.';
      }
      S.busy = false; render();
    }
    function coachList(box, coach){
      var ol = el('ol', 'smt-coach-l');
      coach.forEach(function(c, i){
        var li = el('li'); var k = BLK[c.block];
        if (k) li.appendChild(block(c.block)); else li.appendChild(el('span', 'smt-num', String(i + 1)));
        var t = el('div'); t.appendChild(el('p', 'smt-coach-q', c.q));
        if (k || c.adds){ var a = el('p', 'smt-coach-a'); if (k){ var kk = el('b', '', k[1] + ' · '); kk.style.color = k[2]; a.appendChild(kk); } a.appendChild(document.createTextNode(c.adds || '')); t.appendChild(a); }
        li.appendChild(t); ol.appendChild(li);
      });
      box.appendChild(ol);
    }
    function result(){
      var r = S.res, card = el('div', 'smt-card smt-res' + (endpoint ? '' : ' smt-compact') + (r.v === 'story' ? '' : ' smt-notyet'));
      if (!endpoint){
        var tabs = el('div', 'smt-tabs'); tabs.appendChild(el('span', 'smt-exlab', 'Example'));
        EXAMPLES.forEach(function(x){ var b = btn('smt-chip' + (x === S.example ? ' on' : ''), x.label, function(){ S.text = x.text; S.example = x; S.res = x.res; render(); }); tabs.appendChild(b); });
        card.appendChild(tabs);
        card.appendChild(el('p', 'smt-said', '“' + S.text + '”'));
      } else {
        if (S.example) card.appendChild(el('p', 'smt-exlab', 'Example'));
        var told = el('details', 'smt-told'); told.appendChild(el('summary', '', 'What you said')); told.appendChild(el('p', '', S.text)); card.appendChild(told);
      }
      var shape = r.v === 'story' ? (beatsShape(r.beats) || matchShape(r.shape)) : matchShape(r.shape);
      var verdict = el('div', 'smt-verdict' + (r.v === 'story' ? ' yes' : ''));
      if (r.v === 'story'){ var g = el('span', 'smt-gold'); g.innerHTML = GEM_SVG; g.appendChild(document.createTextNode(r.full ? 'This is already a story' : 'There’s a story here')); verdict.appendChild(g); }
      else verdict.appendChild(el('span', 'smt-dig', '⛏ Not yet. One more detail could open it up.'));
      if (r.why) verdict.appendChild(el('p', 'smt-why', r.why));
      card.appendChild(verdict);
      if (r.v === 'story' && r.beats && r.beats.length >= 3){ card.appendChild(el('p', 'smt-k', 'Your story’s shape')); curve(card, r.beats); }
      if (shape && (endpoint || r.v === 'story')) shapeCard(card, shape, r.v !== 'story');
      if (r.turn) card.appendChild(el('p', 'smt-turn', r.turn));
      if (r.land){ var ld = el('p', 'smt-turn'); ld.appendChild(el('b', '', 'To make it land: ')); ld.appendChild(document.createTextNode(r.land)); card.appendChild(ld); }
      if (r.coach && r.coach.length){
        var cb = el('div', 'smt-coach'); cb.appendChild(el('p', 'smt-k', !endpoint ? (r.v === 'story' ? 'One question to make it stronger' : 'Answer one of these to open it up') : r.v === 'story' ? 'To make it stronger, answer these' : 'Answer one of these to open it up'));
        coachList(cb, r.coach); card.appendChild(cb);
      }
      var next = el('div', 'smt-next');
      if (endpoint && !S.example) next.appendChild(btn('smt-go', 'Add the details and ask again', function(){ S.coach = r.coach; S.res = null; render(); setTimeout(function(){ var t = root.querySelector('.smt-ta'); if (t){ t.focus(); t.setSelectionRange(t.value.length, t.value.length); } }, 30); }));
      if (endpoint) next.appendChild(btn('smt-link', 'Try another moment', function(){ S.res = null; S.text = ''; S.coach = null; S.example = null; S.q = null; render(); }));
      card.appendChild(next);
      var c = el('a', 'smt-cta'); c.href = cta;
      c.appendChild(el('b', '', 'Find the rest of your stories.')); c.appendChild(el('span', '', ctaLabel));
      card.appendChild(c);
      if (!endpoint && S.minH) card.style.minHeight = S.minH + 'px';
      root.appendChild(card);
      var line = root.querySelector('.smt-curve .smt-line'); if (line){ line.style.strokeDasharray = '1'; line.style.strokeDashoffset = '1'; requestAnimationFrame(function(){ line.style.transition = 'stroke-dashoffset 1.2s ease'; line.style.strokeDashoffset = '0'; }); }
      if (endpoint && root.getBoundingClientRect().top < 0) root.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    render();
    // Sample mode: hold the card at the tallest example's height so the page doesn't jump between tabs
    function fit(){
      if (endpoint) return;
      var keep = S.example, h = 0; S.minH = 0;
      EXAMPLES.forEach(function(x){ S.example = x; S.text = x.text; S.res = x.res; render(); var c = root.querySelector('.smt-card'); if (c) h = Math.max(h, c.offsetHeight); });
      S.minH = h; S.example = keep; S.text = keep.text; S.res = keep.res; render();
    }
    if (!endpoint){ fit(); var rt; addEventListener('resize', function(){ clearTimeout(rt); rt = setTimeout(fit, 150); }); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit); }
  }
  function init(){ document.querySelectorAll('[data-smt]').forEach(mount); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
