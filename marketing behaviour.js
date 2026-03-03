(() => {
'use strict';

// ═════════════════════════════════════════
// STATE
// ═════════════════════════════════════════
let MODE    = localStorage.getItem('d9_mode')    || 'normal';
let streak  = parseInt(localStorage.getItem('d9_streak') || '0');
let history = JSON.parse(localStorage.getItem('d9_history') || '[]');
let conv    = JSON.parse(localStorage.getItem('d9_conv')    || '{"meets":0,"props":0,"close":0}');
let daily   = JSON.parse(localStorage.getItem('d9_daily')   || '{}');
let reviews = JSON.parse(localStorage.getItem('d9_reviews') || '[]');

const METRICS = [
  {id:'li',    icon:'💼', name:'LinkedIn Posts',             base:2,  weight:20},
  {id:'ig',    icon:'📸', name:'Instagram / Reels',          base:2,  weight:20},
  {id:'calls', icon:'📞', name:'Client Relationship Calls',  base:5,  weight:30},
  {id:'refs',  icon:'🤝', name:'Referral Asks',              base:2,  weight:20},
  {id:'part',  icon:'🏢', name:'Partner Outreach (CA/Doc)',  base:1,  weight:10},
];

const DAILY_TASKS = [
  {id:'dc',  icon:'📞', name:'1+ Call'},
  {id:'dp',  icon:'✍',  name:'1+ Post'},
  {id:'dr',  icon:'🤝', name:'Referral Ask'},
  {id:'dpa', icon:'🏢', name:'Partner Touch'},
];

// ═════════════════════════════════════════
// SEASONAL DATA
// ═════════════════════════════════════════
const SEASONS = [
  {
    month:0, name:'January', type:'TAX SEASON START', typeCol:'var(--r)', icon:'🚨',
    opp:'Tax-saving season opens. Salaried clients start panicking about 80C.',
    txt:'January is when every salaried person starts calculating their tax liability. They are anxious, they have money to deploy, and they are looking for someone to tell them what to do. This is your highest-urgency month for ELSS and health insurance calls.',
    script:'"Mr. Sharma, February is almost here and most people I speak to are realising they have not completed their 80C. If you want, I can do a quick review of where you stand — takes 15 minutes and could save you ₹46,800 in tax." Send this message to every salaried client today.',
    col:'var(--r)', bg:'rgba(255,51,85,.06)'
  },
  {
    month:1, name:'February', type:'PEAK TAX SPRINT', typeCol:'var(--r)', icon:'🔥',
    opp:'Final sprint before March 31. Maximum urgency for ELSS, PPF, health cover.',
    txt:'This is the single highest-conversion month of the year for tax-linked products. Every call you make in February has a warmer reception than any other time. Clients who ignored you in October will answer in February. Use this window completely.',
    script:'"Only [X] days to March 31. If you haven\'t done your tax-saving investments yet, let\'s fix that this week. I can set up an ELSS SIP today — takes 10 minutes." Send this to your entire contact list. Response rates in February are 4× higher than average.',
    col:'var(--r)', bg:'rgba(255,51,85,.06)'
  },
  {
    month:2, name:'March', type:'CLOSE EVERYTHING', typeCol:'var(--r)', icon:'⏰',
    opp:'Financial year end. Every deal on the table must close. New conversations too.',
    txt:'March 31 is a hard deadline that creates urgency you cannot manufacture any other time. Close every open proposal. Make every pending call. Send reminders. Be relentless — your clients will thank you when they get their tax certificate.',
    script:'"This is your last chance before March 31. If we don\'t act by [date], you will miss the tax benefit this year. Can we do this in the next 48 hours?" This is the one month where urgency is completely legitimate.',
    col:'var(--r)', bg:'rgba(255,51,85,.06)'
  },
  {
    month:3, name:'April', type:'SALARY HIKE SEASON', typeCol:'var(--g)', icon:'💰',
    opp:'Appraisal results arrive. Salary hikes mean fresh investment capacity.',
    txt:'April is when your salaried clients get their appraisals. A ₹10,000/month hike means ₹1.2 lakh/year of new investable surplus they don\'t know what to do with. This is the best time to increase SIP amounts. Contact every salaried client this month.',
    script:'"Congratulations on your appraisal! Many of my clients use their hike to top up their SIP — so it doesn\'t even touch the lifestyle. If you got a raise, we should talk about how to put it to work before it gets absorbed. 15 minutes?"',
    col:'var(--g)', bg:'var(--g1)'
  },
  {
    month:4, name:'May', type:'SUMMER PLANNING', typeCol:'var(--b)', icon:'☀️',
    opp:'School fee season + vacation spending. Life insurance and education fund conversations.',
    txt:'May is school admission and fee payment season. Parents are thinking about money. This opens conversations about children\'s education planning and life insurance — the two most underpenetrated products among young parents in India.',
    script:'"How are the school fees going this year? I have been helping a few clients set up an education fund so these fees don\'t feel like shocks every May. Takes about 20 minutes to set up. Want me to show you how it works?"',
    col:'var(--b)', bg:'var(--b1)'
  },
  {
    month:5, name:'June', type:'QUARTER 1 REVIEW', typeCol:'var(--b)', icon:'📊',
    opp:'Review existing clients. Top up SIPs. New financial year goals.',
    txt:'June is your annual review month. Every existing client deserves a portfolio review conversation. This strengthens relationships, surfaces new investment capacity, and generates referrals. A reviewed client is 3× more likely to refer than an ignored one.',
    script:'"It\'s been about 3 months into the new financial year. I like to check in with clients to make sure their portfolio is still aligned with their goals. Can we do a quick 20-minute review this week?"',
    col:'var(--b)', bg:'var(--b1)'
  },
  {
    month:6, name:'July', type:'MONSOON MOMENTUM', typeCol:'var(--p)', icon:'🌧️',
    opp:'Mid-year check-ins. Home loan borrowers thinking about prepayment vs SIP.',
    txt:'July is when many clients with home loans receive bonus payouts and face the classic dilemma: prepay the loan or invest? This conversation is a lead generation goldmine — it positions you as a strategic advisor, not just a product seller.',
    script:'"A lot of my clients with home loans ask me every July: should I prepay the loan or continue the SIP? I have done this analysis for a few people recently. If you want, I can run the numbers for your situation — it is a genuinely interesting calculation."',
    col:'var(--p)', bg:'var(--p1)'
  },
  {
    month:7, name:'August', type:'INDEPENDENCE MONTH', typeCol:'var(--p)', icon:'🇮🇳',
    opp:'NRI engagement peak. Diaspora remittances. Patriotic investor content performs well.',
    txt:'August sees the highest NRI engagement on Indian financial content. Use Independence Day as a trigger to post about investing in India, NRI investment options, and building a financial legacy. NRI referrals from existing clients are high-value and underexplored.',
    script:'Content idea: "What does financial independence actually look like for an Indian family? It\'s not just FD returns — it\'s having a plan for health, education, and retirement all at once. Here\'s what I tell my clients..." This type of post reaches NRI audiences organically.',
    col:'var(--p)', bg:'var(--p1)'
  },
  {
    month:8, name:'September', type:'FESTIVE PRE-SEASON', typeCol:'var(--o)', icon:'✨',
    opp:'Pre-festive spending psychology. Insurance and investment decisions before Navratri/Diwali.',
    txt:'September is when people start thinking about big purchases before the festive season. This creates anxiety about cash flow that you can address directly. Also, many people take on loans for festive purchases — perfect moment for term insurance conversations.',
    script:'"Before the festive season spending starts, I like to check in with clients about one thing: is your family\'s financial protection updated? A lot of people buy a new phone in October but forget to update their term cover. 10-minute check-in?"',
    col:'var(--o)', bg:'var(--o1)'
  },
  {
    month:9, name:'October', type:'FESTIVE SEASON', typeCol:'var(--y)', icon:'🪔',
    opp:'Diwali = bonuses, gifts, new investments. Auspicious investment start.',
    txt:'Diwali is the single most culturally significant moment to start a new investment. Many Indians consider starting an SIP or policy during Diwali as auspicious. Bonus payouts arrive. Gifting investment-related products to family is growing. This is your gratitude month — reach every client.',
    script:'"This Diwali, instead of sending sweets, I am helping a few of my clients start a small SIP for their parents or kids as a gift. It is a different kind of Diwali gift — one that grows. Would you like to do something like this for your family?"',
    col:'var(--y)', bg:'var(--y1)'
  },
  {
    month:10, name:'November', type:'WEDDING SEASON', typeCol:'var(--g)', icon:'💍',
    opp:'Wedding season = life insurance, term plans, new household formation.',
    txt:'November through February is peak wedding season in India. Every newly married couple needs a financial plan. Every parent who just funded a wedding is thinking about their own retirement. Both are lead opportunities. The wedding itself is not the moment — the three months after are.',
    script:'"Congratulations on [son/daughter]\'s wedding! A lot of my clients find the months after a wedding are actually the best time to sit down and review the family\'s overall financial plan — because the household structure has changed. Would you be open to a quick conversation?"',
    col:'var(--g)', bg:'var(--g1)'
  },
  {
    month:11, name:'December', type:'YEAR-END REVIEW', typeCol:'var(--b)', icon:'📝',
    opp:'Portfolio reviews. New year goal-setting. Reflection creates action.',
    txt:'December is reflection month. Everyone is thinking about what they did and did not do this year. This is a perfect moment to offer annual portfolio reviews, discuss goals for next year, and plant the seed for January\'s tax-saving conversations. The review call in December becomes the ELSS call in January.',
    script:'"As we close the year, I like to do a quick annual review with my clients — how the portfolio has done, whether the goals have shifted, and what we should focus on in the new year. Can we do 30 minutes before December 31?"',
    col:'var(--b)', bg:'var(--b1)'
  },
];

// ═════════════════════════════════════════
// CONTENT IDEAS (52 weeks)
// ═════════════════════════════════════════
const CONTENT = [
  // MF
  {tag:'mf', tagCol:'var(--g)',  idea:'The ₹500 SIP that changed how I think about wealth',     hook:'Start with a story of a small SIP that grew. Show the actual math. End with: "The amount doesn\'t matter. The habit does."'},
  {tag:'mf', tagCol:'var(--g)',  idea:'Why your FD is losing you money (the real math)',         hook:'Compare FD rate vs inflation. Show purchasing power erosion. Not alarmist — just math.'},
  {tag:'mf', tagCol:'var(--g)',  idea:'3 questions to ask before choosing any mutual fund',      hook:'Education content. Positions you as advisor, not salesperson.'},
  {tag:'mf', tagCol:'var(--g)',  idea:'What happens to your SIP when markets crash?',            hook:'This is the fear post. Address it directly with historical data.'},
  {tag:'mf', tagCol:'var(--g)',  idea:'The ₹10,000/month investor vs the ₹1 lakh lump sum investor — who wins?', hook:'Run a real calculation. The answer is nuanced. That is the point.'},
  {tag:'mf', tagCol:'var(--g)',  idea:'Why I tell clients to stop watching their portfolio value daily', hook:'Behavioral finance. Very shareable.'},
  {tag:'mf', tagCol:'var(--g)',  idea:'The SIP step-up rule that most investors ignore',         hook:'Increasing SIP by 10% per year = dramatic difference at year 20.'},
  {tag:'mf', tagCol:'var(--g)',  idea:'Index funds vs active funds — the honest answer',         hook:'No bias. Give the actual trade-offs. Clients respect honesty.'},
  {tag:'mf', tagCol:'var(--g)',  idea:'What I learned from a client who stopped their SIP in 2020', hook:'Story of someone who stopped during COVID crash and missed the recovery.'},
  {tag:'mf', tagCol:'var(--g)',  idea:'How to build a ₹1 crore retirement corpus on a ₹30k salary', hook:'Use a calculator. Show it is possible. Specific numbers build trust.'},
  {tag:'mf', tagCol:'var(--g)',  idea:'The one mistake that costs Indian investors ₹10 lakh over 20 years', hook:'Withdrawing during volatility. The compounding cost is the story.'},
  {tag:'mf', tagCol:'var(--g)',  idea:'Gold vs Gold ETF vs Gold MF — what actually makes sense in 2025', hook:'Educational. Positions you as up-to-date.'},
  // INSURANCE
  {tag:'ins', tagCol:'var(--r)', idea:'The real cost of not having term insurance at 30',        hook:'Use a real scenario. ₹50 lakh cover costs ₹600/month. What does not having it cost?'},
  {tag:'ins', tagCol:'var(--r)', idea:'Why health insurance from your employer is not enough',   hook:'Job change, company wind-down, gaps in corporate cover. Very relatable.'},
  {tag:'ins', tagCol:'var(--r)', idea:'The claim settlement ratio — what it really means and which ones to avoid', hook:'Education. Very shareable in WhatsApp groups.'},
  {tag:'ins', tagCol:'var(--r)', idea:'How I helped a family avoid financial ruin with a ₹700/month decision', hook:'Case study (anonymized). Term insurance story. Emotional but factual.'},
  {tag:'ins', tagCol:'var(--r)', idea:'3 things your health insurance policy does not cover (most people find out too late)', hook:'Practical. Valuable. Builds credibility.'},
  {tag:'ins', tagCol:'var(--r)', idea:'Critical illness vs term insurance — when do you need both?', hook:'A lot of confusion here. Clear it up. Lead with the client question.'},
  {tag:'ins', tagCol:'var(--r)', idea:'The waiting period trap in health insurance',             hook:'Most people buy cover when healthy and claim when sick — without knowing waiting periods. Educational and urgent.'},
  {tag:'ins', tagCol:'var(--r)', idea:'What happens to your insurance if you miss one premium?', hook:'Lapse rules are confusing. Explain clearly. Very shareable.'},
  // TAX/PLANNING
  {tag:'tax', tagCol:'var(--y)', idea:'The 80C myth: you have ₹1.5 lakh to save but are you using it right?', hook:'Most people default to bad options. Show better ones.'},
  {tag:'tax', tagCol:'var(--y)', idea:'New tax regime vs old — the honest calculator',           hook:'No sales angle. Just math for different income levels.'},
  {tag:'tax', tagCol:'var(--y)', idea:'3 tax mistakes educated Indians make every year',         hook:'Ego-safe framing: "even well-informed people miss these."'},
  {tag:'tax', tagCol:'var(--y)', idea:'Section 80D deep dive — most people leave money on the table', hook:'Health insurance premium + preventive check-up. Most miss ₹5000 deduction.'},
  {tag:'tax', tagCol:'var(--y)', idea:'How a ₹5 lakh emergency fund protects your investments', hook:'Emergency funds prevent panic redemptions. Connect the dots.'},
  {tag:'tax', tagCol:'var(--y)', idea:'The financial plan Indian parents never make for their kids', hook:'Education fund, first job advice, insurance at 25. Opens parent conversations.'},
  {tag:'tax', tagCol:'var(--y)', idea:'HRA, home loan, and rent — how to optimise when you have all three', hook:'Common urban situation. Extremely practical. Will get comments and DMs.'},
  {tag:'tax', tagCol:'var(--y)', idea:'Why most Indian families are one medical emergency away from financial stress', hook:'Data point: 70% of Indian health expenses are out-of-pocket. This leads to insurance conversations naturally.'},
  // BEHAVIOR
  {tag:'beh', tagCol:'var(--p)', idea:'Why smart people make bad investment decisions',          hook:'Behavioral bias. FOMO, loss aversion. Relatable, shareable.'},
  {tag:'beh', tagCol:'var(--p)', idea:'The client who called me when markets crashed — and what I told them', hook:'Story post. Positions you as a calm, rational advisor.'},
  {tag:'beh', tagCol:'var(--p)', idea:'Your neighbour\'s investment advice vs your own financial plan', hook:'The herd mentality post. Gentle, not condescending.'},
  {tag:'beh', tagCol:'var(--p)', idea:'What I have learned about money from 100 client conversations', hook:'Synthesis post. Builds authority and trust simultaneously.'},
  {tag:'beh', tagCol:'var(--p)', idea:'Why couples fight about money — and how to stop',         hook:'Extremely shareable. Reaches both partners. Opens household financial planning conversations.'},
  {tag:'beh', tagCol:'var(--p)', idea:'The difference between financial information and financial advice', hook:'Positioning post. Why working with an advisor is different from reading articles.'},
  {tag:'beh', tagCol:'var(--p)', idea:'The investor who did nothing — and outperformed everyone', hook:'Buy-and-hold story with data. Anti-panic. Very shareable.'},
  {tag:'beh', tagCol:'var(--p)', idea:'3 questions I ask every new client that change how they think about money', hook:'Process reveal. Shows depth. Invites people to imagine being your client.'},
];

// ═════════════════════════════════════════
// LIFE EVENTS
// ═════════════════════════════════════════
const LIFE_EVENTS = [
  {
    icon:'🎓', title:'New Job / First Job',
    txt:'The first salary is an emotional moment. Young earners often spend impulsively in the first 6 months. The MFD who reaches them first and helps them start a ₹2,000 SIP earns a client for 40 years. LinkedIn is where first-job announcements happen.',
    script:'"Congratulations on starting your career! One thing I tell every young professional: the first SIP you start, even a tiny one, will be the best financial decision of your life — simply because of how early it starts compounding. Can I spend 10 minutes showing you the math?"'
  },
  {
    icon:'💍', title:'Marriage / Engagement',
    txt:'Newly married couples need life insurance, health insurance as a family floater, joint financial planning, and in many cases their first real investment conversation. The window is the 3–6 months after the wedding, when the dust has settled.',
    script:'"Congratulations again on the wedding! As you both settle in, one thing that really helps couples avoid financial stress later is a simple joint financial plan — knowing who is covered, what is invested, and what happens if something unexpected occurs. Would the two of you be open to a 30-minute conversation?"'
  },
  {
    icon:'👶', title:'New Baby',
    txt:'A new baby triggers three conversations simultaneously: life insurance upgrade (their income is now irreplaceable), health insurance expansion, and the start of an education fund. Parents in this phase are highly motivated and will listen.',
    script:'"Congratulations! A baby changes everything — including what \'financial security\' means. Most new parents I speak to realise they have not updated their life cover since the baby came. It is a 15-minute review that brings enormous peace of mind. Shall we do it this week?"'
  },
  {
    icon:'🏠', title:'Home Purchase',
    txt:'A home purchase means a large EMI, reduced disposable income, and often cancelled SIPs. This is when clients make financial mistakes. The advisor who stays in touch during this phase — and helps them maintain a minimum SIP — prevents a 5-year setback.',
    script:'"Congratulations on the new home! One thing I see hurt people financially after buying a house is stopping their SIP to manage the EMI. I\'d love to help you structure this so the SIP continues — even at a reduced amount. Can we look at the numbers together?"'
  },
  {
    icon:'📈', title:'Salary Hike / Promotion',
    txt:'A ₹15,000/month hike is ₹1.8 lakh/year. If not directed, it disappears into lifestyle inflation within 6 months. The MFD who calls within 2 weeks of an appraisal and helps increase the SIP captures this surplus permanently.',
    script:'"I heard you got a great appraisal — that is fantastic! I have a simple rule I recommend to clients: direct at least half of any salary hike into investments before the lifestyle adjusts. If we do it now, you won\'t even miss it. Want me to set it up?"'
  },
  {
    icon:'🏥', title:'Health Scare / Hospitalization',
    txt:'When someone in the family has a health event, the entire family becomes acutely aware of their lack of cover. This is a sensitive moment but also a genuine one. Reaching out with support — not a sales pitch — builds immense trust.',
    script:'"I heard about [family member]\'s health situation and wanted to check in. I am not calling to discuss policies right now — just to see if there is anything I can help with. When things settle, I would love to review your family\'s health cover together, just so you have full clarity."'
  },
  {
    icon:'✈️', title:'NRI Return / Settlement',
    txt:'An NRI returning to India needs to restructure their entire financial life: NRE accounts, international funds, currency risk, DTAA compliance, and fresh Indian investments. This is a complex, high-value conversation that most generalist advisors avoid.',
    script:'"Welcome back to India! Returning NRIs have some unique financial decisions to make in the first year — especially around restructuring NRE accounts and deciding what to do with foreign assets. I have helped a couple of clients through this recently. Would it help to have a conversation?"'
  },
  {
    icon:'👴', title:'Retirement Planning Wake-Up (Age 45+)',
    txt:'At age 45–50, many professionals suddenly realize retirement is only 10–15 years away and their savings are inadequate. This fear is the entry point. Offer a retirement corpus calculation — it creates urgency without any selling needed.',
    script:'"I run a quick retirement readiness check for clients in their 40s — just to show where they stand and whether the current savings rate is on track. No commitment, just clarity. Most people find it either reassuring or a wake-up call — both are useful. Want me to run yours?"'
  },
  {
    icon:'💸', title:'Inheritance / Large Windfall',
    txt:'An inheritance or bonus of ₹10–50 lakh creates decision paralysis. People sit on it in a savings account for months. The advisor who offers a clear, calm deployment plan earns trust and a long-term client.',
    script:'"When clients suddenly receive a large sum, the biggest risk is either making a rushed decision or doing nothing while it earns 3% in a savings account. I would love to help you think through a phased deployment plan — this is actually a great problem to have, if done right."'
  },
  {
    icon:'📉', title:'Market Crash / Financial Fear',
    txt:'When markets fall 10–20%, your phone should be ringing with client calls. But it is also the moment to reach prospects. People in fear mode are looking for a calm voice. Be that voice. This is when long-term client relationships are built.',
    script:'"I wanted to reach out because markets have been turbulent and a lot of people are anxious. If you are worried about your portfolio — or don\'t have one yet but are wondering if now is a good time to start — I would be happy to share how I am thinking about this for my clients."'
  },
];

// ═════════════════════════════════════════
// INIT & RENDER
// ═════════════════════════════════════════
function init() {
  document.getElementById('notes').value  = localStorage.getItem('d9_notes')  || '';
  document.getElementById('aum').value    = localStorage.getItem('d9_aum')    || '0';

  const now = new Date();
  const days=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  document.getElementById('topdate').innerHTML =
    `${days[now.getDay()]}<br>${now.toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}`;

  const focus = [
    '🔁 Sunday — Review day. Open the Review tab. Answer the 4 questions honestly. Then reset.',
    '✍ Monday — Content day. Write one LinkedIn post before noon. Then make 2 calls. In that order.',
    '👁 Tuesday — Engagement day. Comment on 10 posts with real insight. Your name needs to appear in people\'s feeds.',
    '📞 Wednesday — Call day. 3 relationship calls. No agenda needed. Just reconnect with real people.',
    '🤝 Thursday — Referral day. One ask. Use the script. Do it before you check social media today.',
    '🏢 Friday — Partner day. One CA, one doctor, one builder contact. Build the B2B channel.',
    '📋 Saturday — Audit day. Follow up all open proposals. Note what you avoided. Prep for Sunday.',
  ];
  document.getElementById('tf-txt').innerText = focus[now.getDay()];

  renderSeasonal();
  setMode(MODE, false);
  buildMetrics();
  restoreVals();
  restoreConv();
  buildDailyTrigger();
  buildSeasonalPage();
  buildContentPage();
  buildLifeEventsPage();
  renderReviews();
  calc();
  renderHistory();
  checkForcedConstraint();
}

// ═════════════════════════════════════════
// SEASONAL RENDER
// ═════════════════════════════════════════
function renderSeasonal() {
  const m = new Date().getMonth();
  const s = SEASONS[m];
  const bar = document.getElementById('sea-bar');
  bar.classList.add('show');
  bar.style.background = s.bg;
  bar.style.borderColor = s.col + '40';
  document.getElementById('sea-icon').innerText  = s.icon;
  document.getElementById('sea-title').innerText = `${s.name}: ${s.type}`;
  document.getElementById('sea-title').style.color = s.col;
  document.getElementById('sea-txt').innerText   = s.txt;
  const sc = document.getElementById('sea-script');
  sc.innerText  = s.script;
  sc.style.background = s.col + '15';
  sc.style.borderLeft = `3px solid ${s.col}`;
  sc.style.color = 'var(--t1)';
}

function buildSeasonalPage() {
  const m = new Date().getMonth();
  document.getElementById('month-grid').innerHTML = SEASONS.map((s,i) =>
    `<div class="month-card ${i===m?'current':''}">
      <div class="mc-head">
        <div class="mc-name">${s.icon} ${s.name}</div>
        <div class="mc-type" style="background:${s.col}20;color:${s.col}">${s.type}</div>
      </div>
      <div class="mc-opp" style="color:${s.col}">${s.opp}</div>
      <div class="mc-txt">${s.txt}</div>
      <div class="mc-script" style="background:${s.col}12;border-left:3px solid ${s.col}">${s.script}</div>
    </div>`
  ).join('');
}

// ═════════════════════════════════════════
// CONTENT PAGE
// ═════════════════════════════════════════
let contentFilter = 'all';
function buildContentPage() { renderContent(); }

function filterContent(tag, btn) {
  contentFilter = tag;
  document.querySelectorAll('#content-filter .btn').forEach(b => b.classList.remove('bg'));
  btn.classList.add('bg');
  renderContent();
}

function renderContent() {
  const w = Math.ceil((new Date() - new Date(new Date().getFullYear(),0,1)) / 604800000);
  const filtered = CONTENT.filter(c => contentFilter==='all' || c.tag===contentFilter);
  document.getElementById('content-ideas').innerHTML = filtered.map((c,i) => {
    const wk = (w + i - 1) % 52 + 1;
    return `<div class="idea-week">
      <div class="iw-head">
        <div class="iw-wk">Week ${wk}</div>
        <div class="iw-tag" style="background:${c.tagCol}15;color:${c.tagCol}">${c.tag.toUpperCase()}</div>
      </div>
      <div class="iw-idea">${c.idea}</div>
      <div class="iw-hook">${c.hook}</div>
    </div>`;
  }).join('');
}

// ═════════════════════════════════════════
// LIFE EVENTS PAGE
// ═════════════════════════════════════════
function buildLifeEventsPage() {
  document.getElementById('life-events-list').innerHTML = LIFE_EVENTS.map(e =>
    `<div class="le-card">
      <div class="le-head">
        <div class="le-icon">${e.icon}</div>
        <div class="le-title">${e.title}</div>
      </div>
      <div class="le-txt">${e.txt}</div>
      <div class="le-script">${e.script}</div>
    </div>`
  ).join('');
}

// ═════════════════════════════════════════
// TABS
// ═════════════════════════════════════════
function switchTab(id, el) {
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.getElementById('tab-'+id).classList.add('active');
  el.classList.add('active');
}

// ═════════════════════════════════════════
// MODE
// ═════════════════════════════════════════
function setMode(m, doCalc=true) {
  MODE = m;
  localStorage.setItem('d9_mode', m);
  ['normal','power','survival'].forEach(n => {
    document.getElementById('m-'+n).className = 'mp' + (n===m?' on-'+n:'');
  });
  document.getElementById('ban-s').classList.toggle('show', m==='survival');
  buildMetrics(); restoreVals();
  if (doCalc) calc();
}
function mult() { return MODE==='power'?1.5:1; }

// ═════════════════════════════════════════
// DAILY TRIGGER
// ═════════════════════════════════════════
function buildDailyTrigger() {
  const today = new Date().toDateString();
  if (daily._date !== today) { daily = {_date:today}; localStorage.setItem('d9_daily',JSON.stringify(daily)); }
  document.getElementById('dtg').innerHTML = DAILY_TASKS.map(t => {
    const st = daily[t.id]||'none';
    const cls = st==='done'?'done':st==='miss'?'miss':'';
    const stxt = st==='done'?'✓ Done':st==='miss'?'✗ Skip':'Tap';
    return `<div class="dt ${cls}" onclick="toggleDaily('${t.id}',this)">
      <div class="dt-icon">${t.icon}</div>
      <div class="dt-name">${t.name}</div>
      <div class="dt-st" id="dts-${t.id}">${stxt}</div>
    </div>`;
  }).join('');
  updateDtBadge();
}

function toggleDaily(id, el) {
  const cur = daily[id]||'none';
  const nxt = cur==='none'?'done':cur==='done'?'miss':'none';
  daily[id] = nxt; daily._date = new Date().toDateString();
  localStorage.setItem('d9_daily',JSON.stringify(daily));
  el.className = 'dt '+(nxt==='done'?'done':nxt==='miss'?'miss':'');
  document.getElementById('dts-'+id).innerText = nxt==='done'?'✓ Done':nxt==='miss'?'✗ Skip':'Tap';
  updateDtBadge();
}

function updateDtBadge() {
  const done = DAILY_TASKS.filter(t=>daily[t.id]==='done').length;
  const b = document.getElementById('dt-badge');
  b.innerText=`${done} / ${DAILY_TASKS.length}`;
  b.className='bdg '+(done===4?'bg':done>=2?'by':'br');
  const n=document.getElementById('dt-note');
  if(done===4){n.innerText='✅ All daily minimums hit. Now push the weekly targets.';n.style.color='var(--g)';}
  else{n.innerText=`${4-done} remaining today. Tap each when done.`;n.style.color='var(--t3)';}
}

// ═════════════════════════════════════════
// BUILD METRICS
// ═════════════════════════════════════════
function buildMetrics() {
  const m=mult();
  document.getElementById('metrics-wrap').innerHTML = METRICS.map(x=>{
    const t=Math.ceil(x.base*m);
    return `<div class="mrow" id="mrow-${x.id}">
      <div class="micon">${x.icon}</div>
      <div class="minfo">
        <div class="mname">${x.name}<span class="tg">Target: ${t}</span><span class="zbdg">⚠ ZERO</span></div>
        <div class="mbar-w"><div class="mbar" id="mb-${x.id}" style="width:0%"></div></div>
      </div>
      <div class="mctrl">
        <button class="adj" onclick="adj('${x.id}',-1)">−</button>
        <div class="mval" id="mv-${x.id}">0</div>
        <button class="adj" onclick="adj('${x.id}',1)">+</button>
        <div class="mtgt" id="mt-${x.id}">/${t}</div>
      </div>
    </div>`;
  }).join('');
}

function adj(id,d){
  const el=document.getElementById('mv-'+id);
  let v=parseInt(el.innerText)+d; if(v<0)v=0;
  el.innerText=v; localStorage.setItem('d9_v_'+id,v); calc();
}
function gv(id){const e=document.getElementById('mv-'+id);return e?parseInt(e.innerText)||0:0;}
function restoreVals(){METRICS.forEach(m=>{const el=document.getElementById('mv-'+m.id);if(el)el.innerText=localStorage.getItem('d9_v_'+m.id)||'0';});}
function saveAum(){localStorage.setItem('d9_aum',document.getElementById('aum').value);}

// ═════════════════════════════════════════
// CONVERSION
// ═════════════════════════════════════════
function adjConv(key,d){
  conv[key]=Math.max(0,(conv[key]||0)+d);
  document.getElementById('cv-'+key).innerText=conv[key];
  localStorage.setItem('d9_conv',JSON.stringify(conv));
  calc();
}
function restoreConv(){Object.keys(conv).forEach(k=>{const el=document.getElementById('cv-'+k);if(el)el.innerText=conv[k]||0;});}

// ═════════════════════════════════════════
// MAIN CALC
// ═════════════════════════════════════════
function calc(){
  const m=mult();
  METRICS.forEach(x=>localStorage.setItem('d9_v_'+x.id,gv(x.id)));
  const v={}; METRICS.forEach(x=>v[x.id]=gv(x.id));
  const aum=parseInt(document.getElementById('aum').value)||0;

  const liigT=(2+2)*m;
  const cP=Math.min(v.li+v.ig,liigT)/liigT*100;
  const caP=Math.min(v.calls,5*m)/(5*m)*100;
  const rP=Math.min(v.refs,2*m)/(2*m)*100;
  const pP=Math.min(v.part,1*m)/(1*m)*100;
  let total=Math.round(cP*0.4+caP*0.3+rP*0.2+pP*0.1);
  if(v.refs===0&&v.part===0&&total>65)total=65;

  animScore(total);

  const ss=document.getElementById('score-lbl');
  const col=total>=80?'var(--g)':total>=60?'var(--y)':'var(--r)';
  document.getElementById('score-big').style.color=col;
  if(total>=90){ss.innerText='AGGRESSIVE GROWTH';ss.style.color='var(--g)';}
  else if(total>=75){ss.innerText='HEALTHY PIPELINE';ss.style.color='var(--g)';}
  else if(total>=60){ss.innerText='DRIFT STARTING';ss.style.color='var(--y)';}
  else{ss.innerText='SELF-SABOTAGE';ss.style.color='var(--r)';}

  let done=0;
  const zw=['calls','refs','part'];
  METRICS.forEach(x=>{
    const t=Math.ceil(x.base*m),val=v[x.id],pct=Math.min((val/t)*100,100);
    if(val>=t)done++;
    const bar=document.getElementById('mb-'+x.id);
    const tgt=document.getElementById('mt-'+x.id);
    const row=document.getElementById('mrow-'+x.id);
    if(bar){bar.style.width=pct+'%';bar.style.background=pct>=100?'var(--b)':pct>=60?'var(--g)':pct>=30?'var(--y)':'var(--r)';}
    if(tgt)tgt.innerText='/'+t;
    if(row){row.className='mrow';if(val>=t)row.classList.add('thit');else if(zw.includes(x.id)&&val===0)row.classList.add('zwarn');}
  });
  const db=document.getElementById('done-bdg');
  db.innerText=`${done} / ${METRICS.length}`;db.className='bdg '+(done===METRICS.length?'bg':done>=3?'by':'br');

  const mom=(v.li+v.ig)*2+v.calls+v.refs*3+v.part*4;
  document.getElementById('mom-big').innerText=mom;
  const rb=document.getElementById('risk-bdg');
  if(mom>=20){rb.innerText='LOW RISK';rb.className='bdg bg';}
  else if(mom>=12){rb.innerText='MODERATE RISK';rb.className='bdg by';}
  else{rb.innerText='HIGH RISK';rb.className='bdg br';}

  document.getElementById('streak-big').innerText=streak;
  const subs=[[0,'No streak yet. Start this week.'],[1,'1 week. Build on it.'],[3,'Momentum building. Don\'t break it.'],[6,'Strong consistency.'],[12,'Elite. Rare.']];
  const sm=subs.reduce((a,b)=>streak>=b[0]?b:a);
  document.getElementById('streak-sub').innerText=sm[1];

  // Conversion
  const meets=conv.meets||0,props=conv.props||0,close=conv.close||0;
  const rate=meets>0?Math.round((close/meets)*100):null;
  const rEl=document.getElementById('cv-rate'),fEl=document.getElementById('cv-fun'),ci=document.getElementById('cv-insight');
  if(rate!==null){
    rEl.innerText=rate+'%';
    rEl.style.color=rate>=25?'var(--g)':rate>=15?'var(--y)':'var(--r)';
    fEl.innerHTML=`${meets} meetings<br>→ ${props} proposals<br>→ ${close} closed`;
    if(v.calls>=3&&rate<15){
      ci.style.display='block';ci.style.background='var(--r1)';ci.style.borderLeft='3px solid var(--r)';ci.style.color='var(--t1)';ci.style.borderRadius='7px';ci.style.padding='14px';
      ci.innerHTML=`<strong style="color:var(--r)">⚠ Messaging Issue — not a volume problem.</strong><br><br>
        You are making calls but not converting. The problem is almost never effort — it is how you open.<br><br>
        <strong>Most MFDs say:</strong> <em style="color:var(--t3)">"I handle mutual funds and insurance."</em><br>
        <strong>Top MFDs say:</strong> <em>"I help families figure out what happens to their money if something happens to them."</em><br><br>
        Review your first 3 minutes of every meeting. Are you leading with their fear or your product?`;
    } else if(rate>=25){
      ci.style.display='block';ci.style.background='var(--g1)';ci.style.borderLeft='3px solid var(--g)';ci.style.color='var(--t1)';ci.style.borderRadius='7px';ci.style.padding='14px';
      ci.innerHTML=`<strong style="color:var(--g)">Strong conversion rate.</strong> Now increase <em>meeting volume</em> — your closing ability is above average. The only lever left is more conversations at the top of the funnel.`;
    } else ci.style.display='none';
  } else {
    rEl.innerText='—';rEl.style.color='var(--t3)';fEl.innerHTML='Enter data';ci.style.display='none';
  }

  updateArchetype(v,aum);
  updatePredictor(total);
  updateLagWarning();
  renderAlerts(v,aum,total,cP,caP);
  window._score=total;
}

// ═════════════════════════════════════════
// PIPELINE PREDICTOR
// ═════════════════════════════════════════
function updatePredictor(score) {
  const box = document.getElementById('predictor');
  const tag = document.getElementById('pred-tag');
  const verd = document.getElementById('pred-verdict');
  const txt = document.getElementById('pred-txt');
  const days = document.getElementById('pred-days');

  const last3 = history.slice(-3).map(w=>w.score);
  const avgRecent = last3.length ? last3.reduce((a,b)=>a+b,0)/last3.length : score;
  const effective = last3.length ? (avgRecent*0.6+score*0.4) : score;

  let dryDays, verdict, tagTxt, borderCol;
  if(effective>=80){dryDays=90;verdict='Pipeline is well-fed';tagTxt='HEALTHY';borderCol='var(--g)';}
  else if(effective>=65){dryDays=45;verdict='Pipeline needs attention';tagTxt='CAUTION';borderCol='var(--y)';}
  else if(effective>=50){dryDays=21;verdict='Dry spell forming';tagTxt='WARNING';borderCol='var(--o)';}
  else{dryDays=10;verdict='Pipeline drying now';tagTxt='CRITICAL';borderCol='var(--r)';}

  box.style.borderColor=borderCol+'40';box.style.background=borderCol+'08';
  tag.innerText=tagTxt;tag.style.color=borderCol;
  verd.innerText=verdict;verd.style.color=borderCol;
  days.innerText=dryDays+'+';days.style.color=borderCol;

  const lag = Math.round(30 - ((effective/100)*30));
  txt.innerHTML = `At your current execution rate, your lead tracker will start feeling this in approximately <strong style="color:${borderCol}">${lag} days.</strong> What you do this week shows up as conversations next month. The lag is always 3–4 weeks.`;
}

// ═════════════════════════════════════════
// LAG WARNING
// ═════════════════════════════════════════
function updateLagWarning() {
  const box=document.getElementById('lag-box');
  if(history.length<3){box.classList.remove('show');return;}
  const last3=history.slice(-3);
  const was_strong=last3[0].score>=75;
  const now_dropping=last3[last3.length-1].score<65;
  if(was_strong&&now_dropping){
    box.classList.add('show');
    box.style.background='var(--o1)';box.style.borderColor='rgba(255,122,48,.3)';
    document.getElementById('lag-title').style.color='var(--o)';
    document.getElementById('lag-title').innerText='⏱ Pipeline Lag Warning';
    document.getElementById('lag-txt').innerHTML=`You had strong weeks earlier but execution has dropped recently. <strong style="color:var(--t1)">Your lead tracker will feel this drop in 3–4 weeks.</strong> Prospects currently in your pipeline were seeded by your earlier effort. When they close, there will be nothing behind them unless you re-ignite distribution now.`;
  } else box.classList.remove('show');
}

// ═════════════════════════════════════════
// ARCHETYPE
// ═════════════════════════════════════════
function updateArchetype(v,aum){
  const types=[
    {check:()=>v.li+v.ig>=3&&v.calls<=1,name:'The Avoidant Extrovert',col:'var(--y)',
     desc:'You love being visible online but avoid the phone. Social media is your comfort zone because it carries zero rejection risk. You get likes, not leads. Visibility without conversation is personal branding with no revenue attached.',
     fix:'<strong>Rule this week:</strong> Zero posts until 2 calls are done each morning. The feed can wait. Your pipeline cannot.'},
    {check:()=>v.calls>=3&&v.refs<=0,name:'The Afraid-to-Ask Advisor',col:'var(--r)',
     desc:'Excellent at relationship maintenance, terrible at leverage. You serve clients faithfully but never unlock their network. Fear of being "salesy" is quietly costing you 40–50% of your potential AUM every single year. Your clients trust you — they will refer if you ask. They will not refer if you wait.',
     fix:'<strong>Script:</strong> "Mr. Sharma, you mentioned your brother-in-law has money sitting idle. Would you be okay if I had a 15-minute call with him?" One sentence. That is the entire referral process.'},
    {check:()=>v.part<=0&&history.length>=3,name:'The Short-Term Thinker',col:'var(--y)',
     desc:'You are working the retail lane while the B2B highway is empty. CAs, doctors, and real estate agents are multipliers — one warm introduction from them beats 20 cold calls. You have avoided this channel systematically, which means your pipeline has no compounding engine and will always require new individual effort.',
     fix:'<strong>This week:</strong> Text one CA you already know: "Happy to help with any clients who need investment clarity. No commitment, just value." That is the entire first step.'},
    {check:()=>{const a=parseInt(document.getElementById('aum').value)||0;return a>0&&(v.li+v.ig+v.calls+v.refs+v.part)<4;},name:'The Lucky Phase Rider',col:'var(--r)',
     desc:'AUM came in this week but your distribution score is weak. You are confusing a referral from an existing relationship with a working lead generation system. One is stored goodwill. The other is a business. Stored goodwill depletes. Systems compound. The dry spell will arrive — the only question is whether your pipeline will be ready.',
     fix:'<strong>Build now</strong> while you have revenue and breathing room. The worst time to build a pipeline is when you need leads desperately. That time always comes.'},
    {check:()=>v.calls>=3&&v.li+v.ig>=3&&v.refs>=1&&v.part>=1,name:'The Full Spectrum Operator',col:'var(--g)',
     desc:'Executing across all four channels: content building visibility, calls building relationships, referrals creating leverage, partnerships creating scale. This is what a repeatable, compounding lead machine looks like. Most MFDs never build this. You have.',
     fix:'<strong>Now go deeper.</strong> Are your posts generating DMs? Are calls creating referral opportunities? Are partner relationships producing introductions? Quality and depth from here — not more volume.'},
    {check:()=>v.li+v.ig<=0&&v.calls<=1&&v.refs<=0,name:'The Invisible Advisor',col:'var(--r)',
     desc:'No one knows you exist this week. No posts, no calls, no asks. In a relationship-driven profession, invisibility is the #1 business killer. Your best competitor is not smarter — they are simply more present. Clients and prospects buy from people they remember.',
     fix:'<strong>Right now:</strong> Open LinkedIn. Write one sentence about a financial mistake families make. Post it. Then call one client. That is your entire job today. Everything else can wait until these two things are done.'},
  ];
  const match=types.find(t=>t.check())||{name:'Pattern Emerging',col:'var(--t3)',desc:'Keep logging your weekly data. Your archetype will emerge clearly after 3–4 entries. Every advisor has a dominant pattern — yours will surface as data builds.',fix:null};
  document.getElementById('arch-box').style.borderLeftColor=match.col;
  const nm=document.getElementById('arch-name');nm.innerText=match.name;nm.style.color=match.col;
  document.getElementById('arch-desc').innerText=match.desc;
  const fx=document.getElementById('arch-fix');
  if(match.fix){fx.style.display='block';fx.style.background=match.col+'15';fx.style.borderLeft=`3px solid ${match.col}`;fx.innerHTML=match.fix;}
  else fx.style.display='none';
}

// ═════════════════════════════════════════
// ALERTS
// ═════════════════════════════════════════
function renderAlerts(v,aum,score,cP,caP){
  const day=new Date().getDay();
  let alerts=[];
  if(v.calls===0)alerts.push({s:'warn',msg:'Zero calls this week.',fix:'Calls are your #1 revenue activity. One conversation today is worth 10 posts. Pick up the phone.'});
  if(v.refs===0)alerts.push({s:'warn',msg:'Zero referral asks this week.',fix:'Your clients will refer you if you ask. They will not volunteer it. One ask: "Do you know someone who\'d benefit from a financial review?" is all it takes.'});
  if(v.part===0)alerts.push({s:'warn',msg:'Zero partner outreach this week.',fix:'Text one CA: "Happy to collaborate on any client who needs investment help." That\'s it. The B2B channel starts with one message.'});
  if(day>=3&&(v.li+v.ig)<1)alerts.push({s:'warn',msg:'Mid-week, no content posted yet.',fix:'Write about one financial mistake Indian families make. 3 lines. Post it before you open Instagram.'});
  if(day>=5&&v.refs<1)alerts.push({s:'crit',msg:'End of week: still zero referral asks.',fix:'One day left. This is the highest-leverage 2 minutes of your week. Ask one person today.'});
  if(day>=3&&v.li===0&&v.ig===0&&v.calls===0&&v.refs===0)alerts.push({s:'crit',msg:'MID-WEEK: Zero execution across all channels.',fix:'Close this app. Call one person right now. Everything else can wait.'});
  if(aum>0&&score<60)alerts.push({s:'warn',msg:'AUM came in despite weak distribution.',fix:'This is stored goodwill paying out — not your system working. Build the system now or you will keep riding luck cycles.'});
  if(v.refs===0&&v.part===0&&(cP+caP)>60)alerts.push({s:'crit',msg:'Score capped at 65%: no referrals, no partner outreach.',fix:'Content + calls keep you visible. Referrals + partners make you scalable. You cannot grow past ₹10cr AUM on retail effort alone.'});
  if(MODE==='survival'&&score<60)alerts.push({s:'crit',msg:'Survival Mode: below 60%.',fix:'3 calls. 1 post. 1 referral ask. That is the entire survival protocol. Do it before tomorrow.'});
  if(score>=80&&v.refs>=1&&v.part>=1)alerts.push({s:'ok',msg:'Strong execution across all channels. Lock this week and maintain the standard.',fix:null});

  const body=document.getElementById('alerts-body');
  const cnt=document.getElementById('alert-cnt');
  const crits=alerts.filter(a=>a.s==='crit').length;
  if(crits>0){cnt.style.display='inline-block';cnt.innerText=crits+' Critical';cnt.className='bdg br';}
  else cnt.style.display='none';

  if(!alerts.length){body.innerHTML=`<div class="aitem"><span class="asev so">CLEAR</span><div class="abody"><div class="amsg">No alerts. System running clean.</div></div></div>`;return;}
  body.innerHTML=alerts.map(a=>`<div class="aitem"><span class="asev s${a.s}">${a.s.toUpperCase()}</span><div class="abody"><div class="amsg">${a.msg}</div>${a.fix?`<span class="afix">▶ ${a.fix}</span>`:''}</div></div>`).join('');
}

// ═════════════════════════════════════════
// HISTORY
// ═════════════════════════════════════════
function renderHistory(){
  const last5=history.slice(-5),last4=history.slice(-4);
  const rows=document.getElementById('hist-rows');
  if(!last4.length){rows.innerHTML='<div style="font-size:.88rem;color:var(--t3);padding:8px 0">No weeks locked yet.</div>';['roll-avg','trend-arrow','vol-val','best-val'].forEach(id=>document.getElementById(id).innerText='—');return;}

  const sc4=last4.map(w=>w.score);
  const avg=Math.round(sc4.reduce((a,b)=>a+b,0)/sc4.length);
  const ae=document.getElementById('roll-avg');ae.innerText=avg+'%';ae.style.color=avg>=75?'var(--g)':avg>=60?'var(--y)':'var(--r)';

  const ta=document.getElementById('trend-arrow');
  if(sc4.length>=2){const d=sc4[sc4.length-1]-sc4[sc4.length-2];if(d>5){ta.innerText='↑';ta.style.color='var(--g)';}else if(d<-5){ta.innerText='↓';ta.style.color='var(--r)';}else{ta.innerText='→';ta.style.color='var(--y)';}}

  if(history.length>=3){
    const sc5=history.slice(-5).map(w=>w.score);
    const mean=sc5.reduce((a,b)=>a+b,0)/sc5.length;
    const sd=Math.round(Math.sqrt(sc5.reduce((a,b)=>a+Math.pow(b-mean,2),0)/sc5.length));
    const ve=document.getElementById('vol-val');ve.innerText='σ'+sd;ve.style.color=sd<=10?'var(--g)':sd<=20?'var(--y)':'var(--r)';
    const vb=document.getElementById('vol-box');vb.style.display='block';vb.style.borderRadius='7px';vb.style.padding='12px 14px';
    if(sd<=10){vb.style.background='var(--g1)';vb.style.borderLeft='3px solid var(--g)';vb.style.color='var(--t1)';vb.innerHTML=`<strong style="color:var(--g)">Low volatility — σ${sd}.</strong> You are consistent. This is the most underrated trait in this profession. A 72% every week builds more AUM than a 90% followed by a 50%. Consistency is the strategy.`;}
    else if(sd<=20){vb.style.background='var(--y1)';vb.style.borderLeft='3px solid var(--y)';vb.style.color='var(--t1)';vb.innerHTML=`<strong style="color:var(--y)">Moderate volatility — σ${sd}.</strong> Your execution is uneven. Strong weeks followed by quiet weeks creates stop-start pipeline dynamics — leads arrive in clusters then dry up. Your goal: a reliable floor, not an occasional peak.`;}
    else{vb.style.background='var(--r1)';vb.style.borderLeft='3px solid var(--r)';vb.style.color='var(--t1)';vb.innerHTML=`<strong style="color:var(--r)">High volatility — σ${sd}.</strong> Your results are chaotic. Clients sense this unpredictability — advisors who run hot and cold don't get referrals. Pick a minimum score (even 60%) and hold it every single week. Boring consistency builds businesses.`;}
  }

  document.getElementById('best-val').innerText=Math.max(...history.map(w=>w.score))+'%';
  checkConsecutive();

  rows.innerHTML=[...last5].reverse().map(w=>{
    const c=w.score>=80?'var(--g)':w.score>=60?'var(--y)':'var(--r)';
    return `<div class="histrow"><div class="hdate">${w.date}</div><div class="hbw"><div class="hb" style="width:${w.score}%;background:${c}"></div></div><div class="hsc" style="color:${c}">${w.score}%</div><div class="hfl">${w.score>=80?'🔥':w.score>=60?'✓':'✗'}</div></div>`;
  }).join('');
  drawChart(history.slice(-8));
}

function checkConsecutive(){
  const box=document.getElementById('consec-box');const msgs=[];
  if(history.length>=3&&history.slice(-3).every(w=>w.score<65))msgs.push(`<strong style="color:var(--t1)">3 consecutive weeks below 65%.</strong> A pattern has formed. This is not a motivation problem — it is a structural one. Review: are your targets realistic? Is something blocking your time? Do you need an accountability partner?`);
  if(history.length>=2&&history.slice(-2).every(w=>w.score<60))msgs.push(`<strong style="color:var(--t1)">2 weeks below 60%.</strong> Forced Constraint Protocol auto-triggered. Minimum standards escalated this week.`);
  if(msgs.length){box.classList.add('show');box.innerHTML='⚠ CONSECUTIVE PATTERN<br><br>'+msgs.join('<br><br>');}
  else box.classList.remove('show');
}

function checkForcedConstraint(){
  if(history.length>=2&&history.slice(-2).every(w=>w.score<60))document.getElementById('ban-f').classList.add('show');
  else document.getElementById('ban-f').classList.remove('show');
}

// ═════════════════════════════════════════
// CHART
// ═════════════════════════════════════════
function drawChart(weeks){
  const canvas=document.getElementById('chart');
  if(!canvas||weeks.length<2)return;
  const ctx=canvas.getContext('2d'),dpr=window.devicePixelRatio||1;
  const W0=canvas.parentElement.getBoundingClientRect().width;
  canvas.width=W0*dpr;canvas.height=90*dpr;ctx.scale(dpr,dpr);
  const W=W0,H=90,p=14,sc=weeks.map(w=>w.score),xs=(W-p*2)/(sc.length-1);
  [60,80].forEach(line=>{
    const y=H-p-(line/100)*(H-p*2);
    ctx.strokeStyle=line===80?'rgba(0,232,122,.1)':'rgba(255,187,0,.08)';
    ctx.lineWidth=1;ctx.setLineDash([3,6]);ctx.beginPath();ctx.moveTo(p,y);ctx.lineTo(W-p,y);ctx.stroke();ctx.setLineDash([]);
    ctx.fillStyle='rgba(255,255,255,.25)';ctx.font='8px JetBrains Mono';ctx.fillText(line+'%',3,y+3);
  });
  const g2=ctx.createLinearGradient(0,0,0,H);g2.addColorStop(0,'rgba(0,232,122,.14)');g2.addColorStop(1,'rgba(0,232,122,0)');
  ctx.beginPath();sc.forEach((s,i)=>{const x=p+i*xs,y=H-p-(s/100)*(H-p*2);i===0?ctx.moveTo(x,y):ctx.lineTo(x,y);});
  ctx.lineTo(p+(sc.length-1)*xs,H-p);ctx.lineTo(p,H-p);ctx.closePath();ctx.fillStyle=g2;ctx.fill();
  ctx.beginPath();ctx.strokeStyle='#00e87a';ctx.lineWidth=2;sc.forEach((s,i)=>{const x=p+i*xs,y=H-p-(s/100)*(H-p*2);i===0?ctx.moveTo(x,y):ctx.lineTo(x,y);});ctx.stroke();
  sc.forEach((s,i)=>{
    const x=p+i*xs,y=H-p-(s/100)*(H-p*2);
    ctx.beginPath();ctx.arc(x,y,4,0,Math.PI*2);ctx.fillStyle=s>=80?'#00e87a':s>=60?'#ffbb00':'#ff3355';ctx.fill();
    ctx.fillStyle='rgba(255,255,255,.6)';ctx.font='700 9px JetBrains Mono';ctx.textAlign='center';ctx.fillText(s+'%',x,y-8);
  });
}

// ═════════════════════════════════════════
// SCORE ANIMATION
// ═════════════════════════════════════════
let _sc=0,_sRAF;
function animScore(target){
  cancelAnimationFrame(_sRAF);const s0=_sc,t0=performance.now(),dur=700;
  function step(now){const p=Math.min((now-t0)/dur,1),e=1-Math.pow(1-p,3);_sc=Math.round(s0+(target-s0)*e);
    const el=document.getElementById('score-big');if(el)el.innerHTML=`${_sc}<span style="font-size:1.8rem;color:var(--t3)">%</span>`;
    if(p<1)_sRAF=requestAnimationFrame(step);else _sc=target;}
  requestAnimationFrame(step);
}

// ═════════════════════════════════════════
// CLOSE WEEK GATE
// ═════════════════════════════════════════
function tryCloseWeek(){
  const score=window._score||0;
  if(score<70){document.getElementById('reflect-gate').classList.add('show');}
  else{doCloseWeek(score,null,null);}
}

function completeReflection(){
  const r=document.getElementById('gate-reason').value.trim();
  const a=document.getElementById('gate-action').value.trim();
  const warn=document.getElementById('reflect-warn');
  if(r.length<15||a.length<15){warn.classList.add('show');warn.innerText='Please answer both questions with at least a sentence. This reflection is for you, not for show.';return;}
  warn.classList.remove('show');
  const score=window._score||0;
  doCloseWeek(score,r,a);
  document.getElementById('reflect-gate').classList.remove('show');
  document.getElementById('gate-reason').value='';
  document.getElementById('gate-action').value='';
}

function doCloseWeek(score,reason,action){
  history.push({date:new Date().toLocaleDateString('en-IN',{day:'numeric',month:'short'}),score});
  localStorage.setItem('d9_history',JSON.stringify(history));
  streak=score>=80?streak+1:0;
  localStorage.setItem('d9_streak',streak);

  if(reason){
    reviews.push({date:new Date().toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}),score,q1:'',q2:reason,q3:'',q4:action});
    localStorage.setItem('d9_reviews',JSON.stringify(reviews));
  }

  renderHistory();renderReviews();calc();checkForcedConstraint();

  if(history.length>=3&&history.slice(-3).every(w=>w.score<60))
    setTimeout(()=>alert('SYSTEM DIAGNOSTIC\n\n3 consecutive weeks below 60%.\n\nThis is structural. Review:\n1. Are targets realistic?\n2. What is blocking your time?\n3. Do you need an accountability partner?\n\nFix the structure.'),200);

  const msg=score>=80?`Week locked at ${score}%.\n\nStreak: ${streak} weeks. Consistency is the strategy. See you Monday.`:score>=60?`Week locked at ${score}%.\n\nDecent. What was the one thing that would have pushed this to 80%? Answer that before Monday.`:`Week locked at ${score}%.\n\nYour reflection has been saved. The honest answer is the only one that creates change.`;
  alert(msg);
}

// ═════════════════════════════════════════
// REVIEWS
// ═════════════════════════════════════════
function saveReview(){
  const q1=document.getElementById('rev-q1').value.trim();
  const q2=document.getElementById('rev-q2').value.trim();
  const q3=document.getElementById('rev-q3').value.trim();
  const q4=document.getElementById('rev-q4').value.trim();
  if(!q1&&!q2&&!q3&&!q4){alert('Please answer at least one question.');return;}
  reviews.push({date:new Date().toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}),score:window._score||0,q1,q2,q3,q4});
  localStorage.setItem('d9_reviews',JSON.stringify(reviews));
  ['rev-q1','rev-q2','rev-q3','rev-q4'].forEach(id=>document.getElementById(id).value='');
  renderReviews();
  alert('Review saved. This is how patterns get broken.');
}

function renderReviews(){
  const box=document.getElementById('past-reviews');
  const last3=reviews.slice(-3).reverse();
  if(!last3.length){box.innerHTML='';return;}
  box.innerHTML=last3.map(r=>`
    <div class="card" style="margin-bottom:12px;border-color:var(--ln2)">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
        <div style="font-size:.9rem;font-weight:700;color:var(--t2)">${r.date}</div>
        <span class="bdg ${r.score>=80?'bg':r.score>=60?'by':'br'}">${r.score}%</span>
      </div>
      ${r.q1?`<div style="margin-bottom:10px"><div style="font-size:.72rem;color:var(--t3);font-family:var(--mono);letter-spacing:1px;margin-bottom:4px">HONEST SCORE ASSESSMENT</div><div style="font-size:.88rem;color:var(--t2);line-height:1.6">${r.q1}</div></div>`:''}
      ${r.q2?`<div style="margin-bottom:10px"><div style="font-size:.72rem;color:var(--t3);font-family:var(--mono);letter-spacing:1px;margin-bottom:4px">WHAT I AVOIDED</div><div style="font-size:.88rem;color:var(--t2);line-height:1.6">${r.q2}</div></div>`:''}
      ${r.q3?`<div style="margin-bottom:10px"><div style="font-size:.72rem;color:var(--t3);font-family:var(--mono);letter-spacing:1px;margin-bottom:4px">WHO I SHOULD HAVE CALLED</div><div style="font-size:.88rem;color:var(--t2);line-height:1.6">${r.q3}</div></div>`:''}
      ${r.q4?`<div><div style="font-size:.72rem;color:var(--t3);font-family:var(--mono);letter-spacing:1px;margin-bottom:4px">COMMITMENT FOR NEXT WEEK</div><div style="font-size:.88rem;color:var(--g);line-height:1.6;font-weight:600">${r.q4}</div></div>`:''}
    </div>`).join('');
}

// ═════════════════════════════════════════
// EXPORT & RESET
// ═════════════════════════════════════════
function exportSummary(){
  const v={}; METRICS.forEach(m=>v[m.id]=gv(m.id));
  const aum=parseInt(document.getElementById('aum').value)||0;
  const rate=conv.meets>0?Math.round((conv.close/conv.meets)*100)+'%':'—';
  const now=new Date();
  const lines=[`📊 WEEKLY DISTRIBUTION SUMMARY`,`${now.toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}`,`Mode: ${MODE.toUpperCase()} | Streak: ${streak} weeks`,``,`SCORE: ${window._score||0}%`,``,`LinkedIn: ${v.li}  Instagram: ${v.ig}  Calls: ${v.calls}`,`Referrals: ${v.refs}  Partners: ${v.part}`,`AUM Added: ₹${aum.toLocaleString('en-IN')}`,``,`CONVERSION: ${conv.meets} meetings → ${conv.props} proposals → ${conv.close} closed (${rate})`,``,`Partner Notes: ${document.getElementById('notes').value||'—'}`,];
  const txt=lines.join('\n');
  navigator.clipboard.writeText(txt).then(()=>alert('Copied!')).catch(()=>{const ta=document.createElement('textarea');ta.value=txt;document.body.appendChild(ta);ta.select();document.execCommand('copy');document.body.removeChild(ta);alert('Copied!');});
}

function startNewWeek(){
  if(!confirm('Reset inputs for new week? History and reviews are preserved.'))return;
  METRICS.forEach(m=>{const el=document.getElementById('mv-'+m.id);if(el)el.innerText='0';localStorage.removeItem('d9_v_'+m.id);});
  document.getElementById('aum').value='0';localStorage.removeItem('d9_aum');
  conv={meets:0,props:0,close:0};localStorage.setItem('d9_conv',JSON.stringify(conv));
  ['cv-meets','cv-props','cv-close'].forEach(id=>{const el=document.getElementById(id);if(el)el.innerText='0';});
  document.getElementById('ban-f').classList.remove('show');
  setMode('normal');calc();
}

function saveNotes(){localStorage.setItem('d9_notes',document.getElementById('notes').value);}

// ═════════════════════════════════════════
// DATA MANAGEMENT
// ═════════════════════════════════════════
function getAllData() {
  return {
    version: 'DAS_v9',
    exportDate: new Date().toISOString(),
    mode: MODE,
    streak: streak,
    history: history,
    conv: conv,
    reviews: reviews,
    notes: localStorage.getItem('d9_notes') || '',
    aum: localStorage.getItem('d9_aum') || '0',
    metrics: Object.fromEntries(
      METRICS.map(m => [m.id, localStorage.getItem('d9_v_'+m.id)||'0'])
    ),
  };
}

function updateDataStatus() {
  const el = document.getElementById('data-status');
  if (!el) return;
  const dataSize = JSON.stringify(getAllData()).length;
  el.innerHTML = `
    📅 Weeks locked: <strong style="color:var(--g)">${history.length}</strong><br>
    🔥 Current streak: <strong style="color:var(--y)">${streak} weeks</strong><br>
    📝 Reviews saved: <strong style="color:var(--b)">${reviews.length}</strong><br>
    💾 Data size: <strong style="color:var(--t1)">${(dataSize/1024).toFixed(1)} KB</strong><br>
    🕐 Last export: <strong style="color:var(--t2)">${localStorage.getItem('d9_lastExport') || 'Never'}</strong>
  `;
  const bs = document.getElementById('backup-summary');
  if (bs) {
    bs.innerHTML = `
      ✅ ${history.length} weeks of history<br>
      ✅ ${streak}-week streak<br>
      ✅ ${reviews.length} weekly reviews<br>
      ✅ All metric values and notes<br>
      ✅ Mode and settings
    `;
  }
}

function downloadBackup() {
  const data = getAllData();
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], {type: 'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const dateStr = new Date().toISOString().split('T')[0];
  a.href = url;
  a.download = `DAS_backup_${dateStr}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  const ts = new Date().toLocaleDateString('en-IN', {day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
  localStorage.setItem('d9_lastExport', ts);
  updateDataStatus();
  alert(`✅ Backup downloaded!\n\nFile: DAS_backup_${dateStr}.json\n\nSave this to Google Drive or WhatsApp it to yourself. This file contains all your data and can restore everything on any device.`);
}

function copyDataText() {
  const json = JSON.stringify(getAllData(), null, 2);
  navigator.clipboard.writeText(json)
    .then(() => alert('✅ Data copied to clipboard!\n\nPaste it into Notes, Gmail, or any text file to keep a backup.'))
    .catch(() => {
      const ta = document.createElement('textarea');
      ta.value = json; document.body.appendChild(ta); ta.select();
      document.execCommand('copy'); document.body.removeChild(ta);
      alert('✅ Data copied to clipboard!');
    });
}

function restoreFromFile(input) {
  const file = input.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(e) {
    processRestore(e.target.result, 'file');
  };
  reader.readAsText(file);
}

function restoreFromText() {
  const txt = document.getElementById('paste-restore').value.trim();
  if (!txt) { alert('Please paste your backup data first.'); return; }
  processRestore(txt, 'paste');
}

function processRestore(jsonStr, source) {
  const statusEl = document.getElementById(source === 'file' ? 'restore-status' : 'paste-status');
  try {
    const data = JSON.parse(jsonStr);
    if (!data.version || !data.version.startsWith('DAS')) {
      throw new Error('This does not look like a valid DAS backup file.');
    }
    if (!confirm(`Restore backup from ${data.exportDate ? new Date(data.exportDate).toLocaleDateString('en-IN') : 'unknown date'}?\n\nThis will replace your current data.\n\nWeeks in backup: ${(data.history||[]).length}\nStreak in backup: ${data.streak||0}`)) return;

    // Restore everything
    if (data.mode)    localStorage.setItem('d9_mode', data.mode);
    if (data.streak !== undefined) localStorage.setItem('d9_streak', data.streak);
    if (data.history) localStorage.setItem('d9_history', JSON.stringify(data.history));
    if (data.conv)    localStorage.setItem('d9_conv', JSON.stringify(data.conv));
    if (data.reviews) localStorage.setItem('d9_reviews', JSON.stringify(data.reviews));
    if (data.notes)   localStorage.setItem('d9_notes', data.notes);
    if (data.aum)     localStorage.setItem('d9_aum', data.aum);
    if (data.metrics) {
      Object.entries(data.metrics).forEach(([k,v]) => localStorage.setItem('d9_v_'+k, v));
    }

    statusEl.style.display = 'block';
    statusEl.style.background = 'var(--g1)';
    statusEl.style.borderLeft = '3px solid var(--g)';
    statusEl.style.color = 'var(--t1)';
    statusEl.innerHTML = `<strong style="color:var(--g)">✅ Restore successful!</strong><br>${(data.history||[]).length} weeks, ${data.streak||0}-week streak restored. Reloading app...`;

    setTimeout(() => { location.reload(); }, 1500);
  } catch(err) {
    statusEl.style.display = 'block';
    statusEl.style.background = 'var(--r1)';
    statusEl.style.borderLeft = '3px solid var(--r)';
    statusEl.style.color = 'var(--t1)';
    statusEl.innerHTML = `<strong style="color:var(--r)">❌ Restore failed:</strong> ${err.message}`;
  }
}

function clearAllData() {
  if (!confirm('Are you absolutely sure? This will DELETE all your history, streak, reviews, and settings.\n\nThis CANNOT be undone.\n\nType OK to confirm.')) return;
  const keys = ['d9_mode','d9_streak','d9_history','d9_conv','d9_reviews','d9_notes','d9_aum','d9_daily','d9_lastExport'];
  keys.forEach(k => localStorage.removeItem(k));
  METRICS.forEach(m => localStorage.removeItem('d9_v_'+m.id));
  alert('All data cleared. Reloading...');
  location.reload();
}

// Auto-remind to backup every Sunday
function checkBackupReminder() {
  const day = new Date().getDay();
  const lastExport = localStorage.getItem('d9_lastExport');
  if (day === 0 && !lastExport) {
    const el = document.getElementById('alerts-body');
    if (el) {
      const reminder = `<div class="aitem"><span class="asev si">INFO</span><div class="abody"><div class="amsg">💾 Sunday reminder: Back up your data.</div><span class="afix">▶ Go to the "Save Data" tab and click "Download Backup File". Takes 10 seconds. Protects all your history.</span></div></div>`;
      el.innerHTML = reminder + el.innerHTML;
    }
  }
}

init();
window.addEventListener('resize',()=>drawChart(history.slice(-8)));
// Update data panel when opened
document.querySelectorAll('.tab').forEach(t=>{
  if(t.getAttribute('onclick')&&t.getAttribute('onclick').includes('data')){
    t.addEventListener('click',()=>setTimeout(updateDataStatus,50));
  }
});
checkBackupReminder();

Object.assign(window, {
  adjConv,
  calc,
  clearAllData,
  completeReflection,
  copyDataText,
  downloadBackup,
  exportSummary,
  filterContent,
  restoreFromFile,
  restoreFromText,
  saveAum,
  saveNotes,
  saveReview,
  setMode,
  startNewWeek,
  switchTab,
  tryCloseWeek
});
})();
