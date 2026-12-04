/* ==========================================================================
   Tandem · data.js — demo data for "Saeng Coffee Co." (fictional)
   ========================================================================== */
(function () {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const pick = (a) => a[Math.floor(rnd() * a.length)];

  const sites = [
    { id: 'ari', name: 'Ari Roastery', short: 'Ari', hue: 'indigo', open: '06:30', close: '18:00', kind: 'Roastery · open 06:30–18:00' },
    { id: 'tlr', name: 'Thonglor', short: 'Thonglor', hue: 'teal', open: '07:00', close: '20:00', kind: 'Café · open 07:00–20:00' },
    { id: 'slm', name: 'Silom Kiosk', short: 'Silom', hue: 'rose', open: '06:00', close: '15:00', kind: 'Kiosk · open 06:00–15:00' },
    { id: 'rvs', name: 'Riverside', short: 'Riverside', hue: 'amber', open: '08:00', close: '21:00', kind: 'Café & bar · open 08:00–21:00' },
    { id: 'nmn', name: 'Nimman, Chiang Mai', short: 'Nimman', hue: 'violet', open: '07:30', close: '18:30', kind: 'Café · open 07:30–18:30' },
    { id: 'bkh', name: 'Bakehouse', short: 'Bakehouse', hue: 'green', open: '04:00', close: '13:00', kind: 'Bakery · open 04:00–13:00' },
  ];

  const P = [
    ['Nattapong Srisuk', 'Founder & MD', 'ari', 'Full-time'], ['Pimchanok Wong', 'People & Ops lead', 'ari', 'Full-time'],
    ['Kittipat Chai', 'Finance', 'ari', 'Full-time'], ['Siriporn Kaew', 'Head roaster', 'ari', 'Full-time'],
    ['Thanawat Boon', 'Roaster', 'ari', 'Full-time'], ['Mali Rattana', 'Barista', 'ari', 'Part-time'],
    ['Arthit Phan', 'Shop lead', 'tlr', 'Full-time'], ['Kanya Somboon', 'Barista', 'tlr', 'Full-time'],
    ['Pakorn Lee', 'Barista', 'tlr', 'Part-time'], ['Ploy Chanthra', 'Counter', 'tlr', 'Weekend'],
    ['Jirayu Tan', 'Kitchen', 'tlr', 'Full-time'], ['Waranya Dee', 'Shop lead', 'slm', 'Full-time'],
    ['Somchai Meesuk', 'Barista', 'slm', 'Part-time'], ['Nicha Prasert', 'Counter', 'slm', 'Weekend'],
    ['Tanakorn Ruang', 'Shop lead', 'rvs', 'Full-time'], ['Benjamas Ong', 'Bartender', 'rvs', 'Full-time'],
    ['Chanon Sri', 'Barista', 'rvs', 'Part-time'], ['Lalita Yu', 'Kitchen', 'rvs', 'Full-time'],
    ['Krit Nakorn', 'Counter', 'rvs', 'Weekend'], ['Ratchanee Inthra', 'Shop lead', 'nmn', 'Full-time'],
    ['Phuwadol Kham', 'Barista', 'nmn', 'Full-time'], ['Sasithorn Lim', 'Barista', 'nmn', 'Part-time'],
    ['Wichai Thong', 'Counter', 'nmn', 'Weekend'], ['Anchalee Fah', 'Head baker', 'bkh', 'Full-time'],
    ['Patcharin Moon', 'Pastry chef', 'bkh', 'Full-time'], ['Nopparat Chen', 'Baker', 'bkh', 'Full-time'],
    ['Sorawit Pong', 'Baker', 'bkh', 'Part-time'], ['Duangjai Sukk', 'Apprentice baker', 'bkh', 'Full-time'],
    ['Teerapat Wan', 'Delivery driver', 'bkh', 'Part-time'], ['Orn Saelee', 'Kitchen porter', 'bkh', 'Part-time'],
    ['Jintana Rak', 'Barista', 'tlr', 'Part-time'], ['Ekkachai Bun', 'Barista', 'slm', 'Full-time'],
  ];
  const tones = ['indigo', 'teal', 'rose', 'amber', 'violet', 'green', 'slate', 'sky'];
  const people = P.map(([name, role, site, type], i) => {
    const ini = name.split(' ').map((w) => w[0]).join('');
    const weekH = type === 'Full-time' ? 40 : type === 'Part-time' ? 22 : 14;
    return {
      id: 'p' + i, name, first: name.split(' ')[0], ini, role, site, type, tone: tones[i % tones.length],
      years: 1 + Math.floor(rnd() * 7), weekH, doneH: Math.round(weekH * (0.35 + rnd() * 0.25) * 10) / 10,
      rate: Math.round((role.includes('lead') || role.includes('Head') ? 150 : role.includes('Founder') ? 320 : role.includes('Finance') || role.includes('Ops') ? 260 : 95) * (0.9 + rnd() * 0.25)),
      status: i === 9 ? 'off' : i === 21 ? 'leave' : 'active',
      email: name.toLowerCase().split(' ')[0] + '@saeng.coffee', phone: '08' + Math.floor(10000000 + rnd() * 89999999),
      birthday: `${1 + Math.floor(rnd() * 27)} ${pick(['Jan', 'Mar', 'May', 'Jul', 'Sep', 'Nov', 'Dec'])}`,
    };
  });
  const byId = Object.fromEntries(people.map((p) => [p.id, p]));
  const me = people[1];

  /* --- today's shifts (Day view / Today gantt) --- */
  const shifts = []; let sid = 0;
  sites.forEach((s) => {
    const staff = people.filter((p) => p.site === s.id && p.status === 'active').slice(0, 5);
    const o = +s.open.slice(0, 2), c = +s.close.slice(0, 2);
    staff.forEach((p, k) => {
      const from = o + (k % 3) * 1.5, len = p.type === 'Full-time' ? 8 : 6;
      shifts.push({ id: 's' + sid++, who: p.id, site: s.id, day: 3, from, to: Math.min(c, from + len), role: p.role });
    });
    if (s.id === 'tlr' || s.id === 'rvs') shifts.push({ id: 's' + sid++, who: null, site: s.id, day: 3, from: o + 4, to: Math.min(c, o + 10), role: 'Barista', note: 'Open — needs cover' });
  });
  const sick = shifts.find((x) => x.site === 'slm' && x.who); if (sick) sick.sick = true;

  /* --- week shifts (Mon..Sun) --- */
  const week = [];
  people.forEach((p, i) => {
    const days = p.type === 'Full-time' ? [0, 1, 2, 3, 4] : p.type === 'Part-time' ? [1, 3, 5] : [5, 6];
    days.forEach((d) => week.push({ id: `w${i}_${d}`, who: p.id, site: p.site, day: (d + (i % 2)) % 7, from: 7 + (i % 3), to: 7 + (i % 3) + (p.type === 'Full-time' ? 8 : 6) }));
  });
  week.push({ id: 'wopen1', who: null, site: 'tlr', day: 4, from: 12, to: 18 }, { id: 'wopen2', who: null, site: 'rvs', day: 5, from: 15, to: 21 });

  const leave = [
    { id: 'l1', who: 'p7', type: 'Holiday', from: 'Mon 10', to: 'Wed 12 Nov', days: 3, note: 'Family trip to Khao Yai', when: 'Yesterday 19:42', impact: 3, status: 'open' },
    { id: 'l2', who: 'p24', type: 'Holiday', from: 'Sun 16', to: 'Fri 21 Nov', days: 5, note: 'Loy Krathong at home', when: '2 hours ago', impact: 0, status: 'open' },
    { id: 'l3', who: 'p20', type: 'Training', from: 'Tue 11 Nov', to: '', days: 1, note: 'Latte art course, Ekkamai', when: 'Mon 10:12', impact: 0, status: 'open' },
    { id: 'l4', who: 'p16', type: 'Holiday', from: 'Sun 23', to: 'Thu 27 Nov', days: 4, note: 'Wedding in Udon', when: 'Yesterday 08:30', impact: 1, status: 'open' },
  ];
  const away = [['p8', 2, 4, 'Holiday'], ['p13', 0, 1, 'Sick'], ['p7', 7, 9, 'Holiday'], ['p20', 8, 8, 'Training'], ['p24', 13, 18, 'Holiday'], ['p21', 0, 27, 'Parental'], ['p16', 20, 24, 'Holiday', true]];

  /* --- hiring --- */
  const stages = [['applied', 'Applied'], ['screen', 'Phone screen'], ['trial', 'Trial shift'], ['offer', 'Offer'], ['hired', 'Hired']];
  const CN = ['Kamol Jai', 'Rin Sakda', 'Tida Pong', 'Max Chen', 'Fon Arun', 'Bow Kanok', 'Nut Wira', 'Pim Daeng', 'Golf Sunan', 'Ice Malee', 'Oat Prem', 'Mint Suda', 'Beam Chai', 'Nam Ploy'];
  const candidates = CN.map((name, i) => ({ id: 'c' + i, name, ini: name.split(' ').map((w) => w[0]).join(''), tone: tones[(i + 3) % 8], role: pick(['Barista', 'Night baker', 'Weekend counter', 'Pastry chef', 'Delivery driver']), site: pick(sites).id, stage: stages[[0, 0, 0, 0, 1, 1, 1, 2, 2, 2, 3, 3, 0, 1][i]][0], stars: 2 + Math.floor(rnd() * 4), source: pick(['Website', 'Referral', 'Instagram', 'JobsDB', 'Walk-in']), when: pick(['Mon 10:00', 'Tue 14:30', 'Thu 9 Nov', 'Fri 11:00']) }));
  const openings = [
    { id: 'o1', role: 'Night baker', site: 'bkh', type: 'Full-time', desc: 'Sourdough, croissant and laminated doughs. 02:00 starts, four nights a week.', pay: '฿18,000–21,000 / mo', posted: '17 Oct', status: 'Open', funnel: [6, 3, 2, 1, 0], owner: 'p23' },
    { id: 'o2', role: 'Barista', site: 'tlr', type: 'Part-time', desc: 'Our busiest bar. Opening rota, latte art a must, Thai & English.', pay: '฿95 / h + tips', posted: '24 Oct', status: 'Open', funnel: [8, 4, 2, 1, 0], owner: 'p6' },
    { id: 'o3', role: 'Weekend counter', site: 'nmn', type: 'Weekend', desc: 'Saturday & Sunday 08:00–16:00. Students welcome.', pay: '฿85 / h', posted: '26 Oct', status: 'Open', funnel: [5, 2, 1, 0, 0], owner: 'p19' },
    { id: 'o4', role: 'Pastry chef', site: 'bkh', type: 'Full-time', desc: 'Lead the viennoiserie bench and the seasonal menu.', pay: '฿28,000–33,000 / mo', posted: '10 Oct', status: 'Open', funnel: [4, 2, 1, 1, 0], owner: 'p23' },
    { id: 'o5', role: 'Delivery driver', site: 'bkh', type: 'Part-time', desc: 'Early runs from the Bakehouse to every shop. Own motorbike licence.', pay: '฿90 / h', posted: '25 Sep', status: 'Paused', funnel: [3, 1, 0, 0, 0], owner: 'p1' },
    { id: 'o6', role: 'Bar back', site: 'rvs', type: 'Part-time', desc: 'Evenings at Riverside. Glassware, ice, restock.', pay: '฿80 / h', posted: '3 Sep', status: 'Filled', funnel: [7, 3, 2, 1, 1], owner: 'p14' },
  ];
  const interviews = [
    { id: 'i1', cand: 'c4', day: 0, time: '11:00', dur: '30 min', kind: 'Phone', what: 'Phone screen', with: ['p23'] },
    { id: 'i2', cand: 'c7', day: 0, time: '14:30', dur: '3 h', kind: 'Trial', what: 'Trial shift', with: ['p6', 'p7'] },
    { id: 'i3', cand: 'c8', day: 1, time: '03:00', dur: '4 h', kind: 'Trial', what: 'Trial shift', with: ['p23'] },
    { id: 'i4', cand: 'c10', day: 1, time: '10:30', dur: '45 min', kind: 'In person', what: 'In person', with: ['p23', 'p24'] },
    { id: 'i5', cand: 'c5', day: 1, time: '16:00', dur: '30 min', kind: 'Phone', what: 'Phone screen', with: ['p19'] },
    { id: 'i6', cand: 'c9', day: 3, time: '09:00', dur: '3 h', kind: 'Trial', what: 'Trial shift', with: ['p14'] },
    { id: 'i7', cand: 'c11', day: 5, time: '13:00', dur: '45 min', kind: 'In person', what: 'Offer chat', with: ['p0'] },
  ];

  /* --- pay --- */
  const payslips = people.map((p) => {
    const salaried = p.type === 'Full-time' && p.rate > 140;
    const gross = salaried ? Math.round(p.rate * 173) : Math.round(p.rate * p.weekH * 4.3);
    const tax = Math.round(gross * (gross > 40000 ? 0.07 : 0.02)); const sso = Math.min(750, Math.round(gross * 0.05));
    return { who: p.id, salaried, hours: salaried ? null : Math.round(p.weekH * 4.3), gross, tax, sso, pvd: Math.round(gross * 0.03), net: gross - tax - sso - Math.round(gross * 0.03) };
  });
  const bands = [
    ['Counter', 80, 95, 88], ['Barista', 85, 115, 98], ['Kitchen porter', 75, 90, 82], ['Delivery driver', 85, 100, 92],
    ['Kitchen', 90, 120, 105], ['Baker', 95, 130, 112], ['Bartender', 95, 130, 115], ['Pastry chef', 130, 170, 150], ['Shop lead', 140, 180, 160],
  ].map(([role, min, max, market]) => ({ role, min, max, market, rates: people.filter((p) => p.role === role).map((p) => p.rate) }));
  const benefits = [
    { id: 'b1', icon: 'piggy', name: 'Provident fund', blurb: 'You put in 3%, Saeng matches 3%. Vested after a year.', taken: 28, points: ['Joins automatically after probation', 'Change your rate every January', 'Managed by a licensed fund'], meter: 0.82 },
    { id: 'b2', icon: 'coffee', name: 'Shift drink & 50% off', blurb: 'A drink every shift and half price on everything else.', taken: 32, points: ['Any drink from the bar', 'Half price for one guest', 'Beans at cost'] },
    { id: 'b3', icon: 'heart', name: 'Health insurance', blurb: 'OPD & IPD cover on top of social security after 6 months.', taken: 24, points: ['OPD ฿1,500 per visit', 'IPD room ฿3,000 / night', 'Dental ฿3,000 a year'] },
    { id: 'b4', icon: 'book', name: 'Learning budget', blurb: '฿6,000 a year for courses: coffee, pastry, English, first aid.', taken: 12, points: ['Q-grader and SCA courses count', 'Paid time to attend', 'Share what you learn at huddle'] },
    { id: 'b5', icon: 'bike', name: 'Travel allowance', blurb: '฿1,000 a month toward BTS, MRT or motorbike taxis.', taken: 19, points: ['Paid with salary', 'Night-shift taxi home covered'] },
  ];

  /* --- reviews / goals / kudos --- */
  const reviews = Object.fromEntries(people.map((p, i) => [p.id, i === 0 ? 4 : [0, 1, 2, 3, 4, 2, 1, 0, 3][i % 9]]));
  const goals = [
    { id: 'g1', kind: 'Bakehouse', title: 'Six new Songkran bakes ready by 1 Mar', f: 0.66, due: '1 Mar', owner: 'p24' },
    { id: 'g2', kind: 'Shop', title: 'Thonglor breaks even by week 12', f: 0.48, due: '27 Nov', owner: 'p6' },
    { id: 'g3', kind: 'Bakehouse', title: 'Cut bakehouse waste below 4%', f: 0.71, due: '31 Dec', owner: 'p23' },
    { id: 'g4', kind: 'Group', title: 'Every shop lead first-aid trained', f: 0.6, due: '15 Dec', owner: 'p1' },
    { id: 'g5', kind: 'Group', title: 'Food hygiene cert for all new starters', f: 0.5, due: '17 Nov', owner: 'p1', behind: true },
    { id: 'g6', kind: 'Personal', title: 'Latte art: rosetta every time', f: 0.35, due: '4 Dec', owner: 'p20' },
    { id: 'g7', kind: 'Shop', title: 'Riverside brunch covers +15%', f: 0.82, due: '31 Dec', owner: 'p14' },
    { id: 'g8', kind: 'Personal', title: 'Run a laminating shift on my own', f: 0.9, due: '20 Nov', owner: 'p27' },
  ];
  const kudos = [
    { id: 'k1', to: 'p5', from: 'p3', tag: 'Above & beyond', text: 'Covered the 06:30 open alone when the alarm went. Every order still left on time.', claps: 11, when: '3 days ago', tone: 'amber' },
    { id: 'k2', to: 'p15', from: 'p14', tag: 'Craft', text: 'Saturday night: 140 covers, zero sent back. The bar ran like clockwork.', claps: 14, when: 'Sun 18:05', tone: 'teal' },
    { id: 'k3', to: 'p25', from: 'p23', tag: 'Safety first', text: 'Spotted the walk-in fridge running warm before opening and saved the whole cream delivery.', claps: 6, when: 'Thu 07:58', tone: 'rose' },
    { id: 'k4', to: 'p21', from: 'p19', tag: 'Team player', text: 'Trained two new starters on the grinder in her first month and made it fun.', claps: 7, when: 'Mon 12:10', tone: 'plain' },
    { id: 'k5', to: 'p19', from: 'p1', tag: 'Leadership', text: 'Rebuilt the Nimman rota in an hour after two sick calls.', claps: 9, when: 'Sat 12:40', tone: 'plain' },
  ];

  /* --- kit --- */
  const kinds = ['Laptop', 'Tablet', 'Phone', 'Card reader', 'Keys', 'Knife roll', 'Uniform', 'Motorbike'];
  const kit = Array.from({ length: 22 }, (_, i) => {
    const kind = kinds[i % kinds.length]; const s = sites[i % 6].id; const holder = people.filter((p) => p.site === s)[i % 3];
    return { id: 'K-' + (101 + i), kind, name: { Laptop: 'MacBook Air 13"', Tablet: 'iPad 10th gen', Phone: 'Galaxy A35', 'Card reader': 'EDC terminal', Keys: 'Shop keys + fob', 'Knife roll': 'Knife roll (6)', Uniform: 'Apron + polo ×3', Motorbike: 'Honda Wave 110' }[kind], serial: (kind.slice(0, 2).toUpperCase()) + (4000 + i * 37), who: i % 7 === 6 ? null : holder?.id, site: s, since: `${1 + (i * 3) % 27} ${pick(['Jan', 'Apr', 'Jun', 'Aug', 'Oct'])} 202${3 + (i % 3)}`, cond: i % 5 === 3 ? 'Worn' : i % 11 === 7 ? 'Repair' : 'Good', value: { Laptop: 38900, Tablet: 12900, Phone: 9990, 'Card reader': 7500, Keys: 900, 'Knife roll': 4200, Uniform: 1800, Motorbike: 46500 }[kind] };
  });
  const kitReq = [
    { id: 'r1', who: 'p28', what: 'Uniform & apron', why: 'First week at Bakehouse — size M polo, long apron.', t: 'Yesterday 17:20', status: 'open' },
    { id: 'r2', who: 'p22', what: 'POS login + card reader training', why: 'Needs her own PIN before Saturday.', t: 'Yesterday 11:20', status: 'open' },
    { id: 'r3', who: 'p12', what: 'Replacement iPad', why: 'Silom screen cracked — using a phone at the counter.', t: 'Mon 09:12', status: 'open' },
    { id: 'r4', who: 'p25', what: 'Knife roll', why: 'Old one torn.', t: '26 Oct', status: 'done' },
  ];

  /* --- tools --- */
  const apps = [
    { id: 'pos', name: 'Bean POS', blurb: 'Tills, tips and sales in every shop.', icon: 'card', seats: 30, used: 25, cost: 2900, on: true, sync: '14 min ago', tone: 'amber' },
    { id: 'chat', name: 'Huddle', blurb: 'Team chat and shift swaps.', icon: 'chat', seats: 40, used: 37, cost: 0, on: true, sync: '2 min ago', tone: 'rose' },
    { id: 'recipe', name: 'Proofbook', blurb: 'Recipes, batch sheets and allergens.', icon: 'book', seats: 14, used: 10, cost: 1450, on: true, sync: '6 h ago', tone: 'indigo' },
    { id: 'stock', name: 'Pantry', blurb: 'Stock counts and supplier orders.', icon: 'box', seats: 12, used: 8, cost: 1990, on: true, sync: '1 h ago', tone: 'teal' },
    { id: 'books', name: 'Ledgerly', blurb: 'Accounts, VAT and the bank feed.', icon: 'piggy', seats: 3, used: 3, cost: 1200, on: true, sync: 'Yesterday', tone: 'green' },
    { id: 'temp', name: 'SafeTemp', blurb: 'Fridge sensors and HACCP logs.', icon: 'thermo', seats: 6, used: 6, cost: 890, on: true, sync: '5 min ago', tone: 'sky' },
    { id: 'drop', name: 'Dropzone', blurb: 'Delivery partner orders in one place.', icon: 'bike', seats: 6, used: 0, cost: 0, on: false, sync: 'Off', tone: 'slate' },
  ];
  const access = Object.fromEntries(people.slice(0, 22).map((p, i) => [p.id, apps.map((a, k) => (k === 1 ? true : (i * 7 + k * 3) % 5 < 2 + (k % 2)))]));

  const notices = [
    { id: 'n1', icon: 'alert', tone: 'bad', title: 'Somchai called in sick', body: 'Silom 06:00 shift is open. The cover list is ready.', t: '4 min ago', unread: true },
    { id: 'n2', icon: 'plane', tone: 'warn', title: 'Kanya asked for 3 days off', body: '10–12 November for a family trip.', t: '1 h ago', unread: true },
    { id: 'n3', icon: 'wallet', tone: 'warn', title: 'October pay run is ready to review', body: '32 payslips · approve by Thursday so it lands on Friday.', t: '2 h ago', unread: true },
    { id: 'n4', icon: 'user', tone: 'good', title: 'Teerapat started on Monday', body: 'Three of eight onboarding steps left.', t: 'Yesterday 18:04' },
    { id: 'n5', icon: 'mail', tone: 'plain', title: 'Mint hasn’t replied to her offer', body: 'Pastry chef offer sent 3 days ago.', t: 'Mon' },
  ];
  const faqs = [
    ['Rota', 'How do I cover a sick call?', 'Open the rota on that day. The shift is already open (striped bar). Drag it onto someone’s row, or click it and pick from “Best fit” — people at that shop who are free and under their weekly hours.'],
    ['Rota', 'Can people swap shifts themselves?', 'Yes, in Huddle. Swaps inside the same role go straight through; anything else waits for a shop lead.'],
    ['Rota', 'Why is a shop header red?', 'Red cells in the coverage strip mean fewer people on the floor than the shop needs at that hour.'],
    ['Time off', 'What happens to shifts when I approve leave?', 'Their shifts that day turn into open shifts and the shop lead gets a ping to fill them.'],
    ['Pay', 'When do people get paid?', 'Last working day of the month. Approve the run by the Thursday before.'],
    ['Pay', 'Who can approve the pay run?', 'Owners and Finance. People & Ops can review but not send to the bank.'],
    ['Hiring', 'How do trial shifts work?', 'Book them from the candidate card. Trials are paid at the role’s band minimum.'],
    ['Kit', 'Someone left — how do I get their kit back?', 'Open their profile, Kit section, and press Return on each item.'],
  ];
  const onboarding = [
    { who: 'p28', role: 'Delivery driver', site: 'bkh', start: 'Started 27 Oct', buddy: 'p26', done: [1, 1, 1, 0, 1, 0, 0, 0] },
    { who: 'p31', role: 'Barista', site: 'slm', start: 'Started 1 Nov', buddy: 'p11', done: [1, 1, 1, 1, 1, 1, 0, 0] },
    { who: 'p30', role: 'Barista', site: 'tlr', start: 'Starts Mon 10 Nov', buddy: 'p7', done: [1, 1, 0, 0, 0, 0, 0, 0] },
    { who: 'p29', role: 'Kitchen porter', site: 'bkh', start: 'Started 20 Oct', buddy: 'p25', done: [1, 1, 1, 1, 1, 1, 1, 0] },
  ];
  const obSteps = ['Contract signed', 'ID & work permit', 'Bank & tax details', 'Food hygiene cert', 'Uniform & kit', 'POS login', 'Buddy shift', 'First check-in'];

  window.DB = {
    company: 'Saeng Coffee Co.', sites, people, byId, me, shifts, week, leave, away, stages, candidates, openings, interviews,
    payrun: { month: 'October 2026', step: 1, payAt: null }, payslips, bands, benefits, reviews, goals, kudos, kinds, kit, kitReq, apps, access,
    notices, faqs, onboarding, obSteps,
    roles: [['Owner', 'Nattapong', [1, 1, 1, 1, 1, 1, 1]], ['People & Ops', 'Pimchanok', [1, 1, 1, 1, 0, 1, 1]], ['Finance', 'Kittipat', [1, 0, 0, 1, 1, 0, 0]], ['Shop lead', 'Arthit, Waranya, Tanakorn, Ratchanee', [1, 1, 1, 0, 0, 1, 1]], ['Team member', 'Everyone else', [0, 0, 0, 0, 0, 0, 0]]],
    perms: [['eye', 'See every rota'], ['edit', 'Edit shifts'], ['check', 'Approve time off'], ['wallet', 'See pay'], ['send', 'Send payroll'], ['user', 'Hire'], ['box', 'Issue kit']],
    alerts: [['Someone calls in sick', 'Straight away, with the open shift ready to fill', true], ['Shift swaps need my OK', 'Otherwise swaps inside the same role just happen', true], ['Email', 'A copy of every alert to pimchanok@saeng.coffee', true], ['Push on my phone', 'Through the Tandem app', true], ['LINE message', 'Only for sick calls before 07:00', false]],
    clock: { mode: 'on', since: Date.now() - 52 * 60000, worked: 52 / 60, brk: 0 },
    site: (id) => sites.find((s) => s.id === id), p: (id) => byId[id],
  };
})();
