/* Speak Gym engine: training content + speech analysis (pure functions, no DOM). */
(function (root) {
'use strict';

// ---------------- Skills ----------------
const SKILLS = {
  articulation: { name: 'Articulation', icon: '👄', color: '#f472b6', blurb: 'Crisp consonants, clean words' },
  fluency:      { name: 'Fluency',      icon: '🚫', color: '#fb923c', blurb: 'No ums, likes or restarts' },
  structure:    { name: 'Structure',    icon: '🧱', color: '#facc15', blurb: 'Point first, then prove it' },
  precision:    { name: 'Precision',    icon: '🎯', color: '#4ade80', blurb: 'Exact words, fewer of them' },
  delivery:     { name: 'Authority',    icon: '🎙️', color: '#38bdf8', blurb: 'Pace, pitch, falling endings' },
  automaticity: { name: 'Spontaneity',  icon: '⚡', color: '#a78bfa', blurb: 'Great answers with no prep' }
};

// ---------------- Content ----------------
const TWISTERS = [
  // tier 1
  ['Red lorry, yellow lorry', 'Unique New York', 'Toy boat, toy boat, toy boat', 'Fresh French fried fish', 'Truly rural', 'Eleven benevolent elephants', 'Specific Pacific', 'She sells sea shells'],
  // tier 2
  ['Six sticky skeletons', 'Which witch is which', 'Irish wristwatch, Swiss wristwatch', 'Good blood, bad blood', 'A proper copper coffee pot', 'Thin sticks, thick bricks', 'Particularly, specifically, statistically', 'February library hierarchy'],
  // tier 3
  ['Fred fed Ted bread and Ted fed Fred bread', 'I saw Susie sitting in a shoeshine shop', 'How can a clam cram in a clean cream can', 'Lesser leather never weathered wetter weather better', 'Our regularly scheduled schedule is rarely irregular', 'The phenomenon of anonymity is a prerogative'],
  // tier 4
  ['Statistically, the specific particulars are particularly peculiar', 'Betty Botter bought some butter, but she said the butter is bitter', 'If two witches would watch two watches, which witch would watch which watch', 'Thirty three thousand thoughtful thinkers thought thoroughly', 'The cumulative results deteriorated particularly rapidly in February'],
  // tier 5
  ['Peter Piper picked a peck of pickled peppers, a peck of pickled peppers Peter Piper picked', 'Clearly, the critical question is not whether we can, but whether we should, and how quickly we can prove it', 'A skunk sat on a stump and thunk the stump stunk, but the stump thunk the skunk stunk', 'Specifically, the entrepreneurial strategy was statistically significant and particularly persuasive']
];

const TOPICS = [
  'Your ideal weekend', 'Why small businesses should use video', 'The best decision you have ever made', 'Explain what you do for a living to a ten-year-old',
  'A skill everyone should learn', 'Your morning routine', 'What makes a great leader', 'Describe the town you grew up in',
  'How AI will change small businesses', 'A film or book that changed your mind', 'How to win a customer’s trust', 'What you would do with an extra hour every day',
  'How social media ads work', 'The best meal you have ever had', 'Why consistency beats talent', 'A mistake that taught you something',
  'Your dream holiday', 'How to handle rejection', 'What makes a great sales call', 'Your perfect working day',
  'Should everyone start a business?', 'Your biggest goal for next year', 'The most useful app on your phone', 'What you would teach at a school',
  'How to run a great meeting', 'Explain the rules of a sport you like', 'Why first impressions matter', 'City life versus the countryside',
  'The best advice you have been given', 'How you would spend ten thousand pounds', 'What makes a podcast worth listening to', 'The habit that has helped you most',
  'Why people buy from people', 'Describe a great customer experience', 'How to stay focused', 'What success means to you'
];

const HOTSEAT = [
  'Tell me about yourself in thirty seconds.', 'What does your company actually do?', 'Why should I hire you over a cheaper agency?',
  'A client says the ads are not working. Respond.', 'What is your biggest weakness?', 'Pitch your service to a roofer who has never run ads.',
  'Explain your pricing.', 'What did you get done this week?', 'Why did you start your business?', 'A lead says “I need to think about it.” Reply.',
  'Give feedback to someone who missed a deadline.', 'What is one thing you would change about your industry?', 'How do you handle a difficult client?',
  'Describe a win you are proud of.', 'Where do you see yourself in five years?', 'Convince me to try something new.', 'What is your view on working from home?',
  'Explain simply how Facebook decides who sees an ad.', 'Introduce yourself at a networking event.', 'Ask a happy client for a referral.',
  'Tell me about a time you failed.', 'What would your best friend say about you?', 'Summarise your last week in three points.',
  'Turn down a request politely but firmly.', 'What makes you different?', 'Open a podcast episode as the host.', 'Thank a client and ask for a review.',
  'What is the one thing I should remember from this conversation?', 'A prospect says your price is too high. Respond.', 'Explain what a good lead looks like.'
];
const CURVEBALLS = ['Give a specific example.', 'Now say it in one sentence.', 'Add a number.', 'Finish with a clear ask.', 'Why does that matter?', 'What is the one takeaway?'];

const OPINIONS = [
  'Should small businesses post on social media every day?', 'Is it better to be liked or respected at work?', 'Should phones be banned in schools?',
  'What is the most important skill in sales?', 'Is working from home better than the office?', 'Should you ever work for free?',
  'Will AI replace marketers?', 'What makes a business trustworthy?', 'Is talent or effort more important?', 'Should you reply to every bad review publicly?',
  'Is it better to specialise or serve everyone?', 'What is the best way to learn a new skill?', 'Should you always answer the phone to unknown numbers?',
  'Is a degree still worth it?', 'Should businesses show their prices online?', 'Is it better to be first or to be best?', 'Do you need to love your job?',
  'Should you tell a client bad news straight away?'
];

const FRAMEWORKS = {
  PREP: { name: 'PREP', steps: [
    { k: 'point', label: 'Point', hint: 'State your answer in the first sentence.', auto: 'start' },
    { k: 'reason', label: 'Reason', hint: '“because…”', re: /\b(because|the reason|that's why|thats why|since|due to|this is why|the main reason)\b/ },
    { k: 'example', label: 'Example', hint: '“for example…”', re: /\b(for example|for instance|take|when i|last (week|month|year)|recently|one time|imagine|a client|such as|e\.?g)\b/ },
    { k: 'point2', label: 'Point again', hint: 'Land it: “so…”, “that’s why…”', re: /\b(so|that's why|thats why|which is why|in short|bottom line|ultimately|to sum up|overall|in summary|the point is|in a nutshell)\b/, late: true }
  ]},
  PSB: { name: 'Problem → Solution → Benefit', steps: [
    { k: 'problem', label: 'Problem', hint: 'Name the pain.', re: /\b(problem|issue|challenge|struggle|pain|trouble|the risk|frustrat\w*|waste|losing|lose)\b/ },
    { k: 'solution', label: 'Solution', hint: 'What fixes it.', re: /\b(solution|fix|answer|what we do|instead|the way to|we can|you can|by (using|doing|getting)|the key is|we built|we use)\b/ },
    { k: 'benefit', label: 'Benefit', hint: 'What they get.', re: /\b(means|result|so that|benefit|which means|you get|saves?|gain|more|less|faster|cheaper|peace of mind)\b/, late: true }
  ]},
  PPF: { name: 'Past → Present → Future', steps: [
    { k: 'past', label: 'Past', hint: 'How it was.', re: /\b(used to|before|in the past|years ago|previously|originally|back then|last year|when i started)\b/ },
    { k: 'present', label: 'Present', hint: 'How it is now.', re: /\b(now|today|currently|at the moment|these days|right now|this year)\b/ },
    { k: 'future', label: 'Future', hint: 'Where it’s going.', re: /\b(will|going to|next|in (the )?future|tomorrow|plan|by next|soon|over the next)\b/, late: true }
  ]},
  WSN: { name: 'What → So what → Now what', steps: [
    { k: 'what', label: 'What', hint: 'The fact.', auto: 'start' },
    { k: 'sowhat', label: 'So what', hint: 'Why it matters.', re: /\b(matters?|means|important|so what|the impact|because|which means|crucial|key)\b/ },
    { k: 'nowwhat', label: 'Now what', hint: 'The action.', re: /\b(next|should|need to|let's|lets|action|step|recommend|my advice|we'll|i'll|going to)\b/, late: true }
  ]}
};

const CUTIT = [
  { long: 'At this point in time, we are not currently in a position to be able to offer a discount.', budget: 4, best: 'We can’t offer a discount.', keys: [['discount'], ["can't", 'cannot', 'can not', 'unable', 'no ', 'not']] },
  { long: 'I just wanted to reach out and touch base to see whether you have had a chance to look over the proposal I sent.', budget: 6, best: 'Have you read my proposal yet?', keys: [['proposal', 'quote', 'offer'], ['read', 'look', 'seen', 'review', 'chance', 'thoughts', 'check']] },
  { long: 'The reason why we are having this meeting today is basically to discuss the budget for next year.', budget: 6, best: 'Today we’re setting next year’s budget.', keys: [['budget'], ['next', 'year', '2027'], ['discuss', 'agree', 'review', 'plan', 'set', 'decide', 'meeting', 'today']] },
  { long: 'In my personal opinion, I really think that the new website design is a lot better than the old one.', budget: 5, best: 'The new website is better.', keys: [['website', 'site', 'design'], ['better', 'improved', 'improvement', 'stronger', 'beats']] },
  { long: 'Due to the fact that it was raining heavily, the roofing team were unable to complete the job on that day.', budget: 7, best: 'Heavy rain stopped the roof job.', keys: [['rain', 'weather', 'storm'], ['roof', 'job', 'team', 'work'], ['delayed', "couldn't", 'could not', 'unable', 'finish', 'postponed', 'stopped', "didn't", 'halted', 'paused']] },
  { long: 'What I am trying to say is that if we do not respond to leads quickly, we will probably end up losing them to competitors.', budget: 7, best: 'Slow replies lose leads to competitors.', keys: [['lead', 'customer', 'enquir', 'prospect'], ['fast', 'quick', 'respond', 'reply', 'speed', 'minute', 'slow'], ['lose', 'losing', 'lost', 'competitor']] },
  { long: 'It goes without saying that customer reviews are absolutely essential for building trust with new clients.', budget: 4, best: 'Reviews build trust.', keys: [['review'], ['trust', 'credib', 'confidence']] },
  { long: 'I was wondering if it would at all be possible for you to send over the invoice at some point this week.', budget: 6, best: 'Please send the invoice this week.', keys: [['invoice', 'bill'], ['send', 'email'], ['week', 'friday', 'by ']] },
  { long: 'Basically, the main thing that you really need to know is that the price includes everything, with no hidden extras.', budget: 5, best: 'The price includes everything.', keys: [['price', 'cost', 'quote'], ['includes', 'everything', 'all-in', 'all in', 'inclusive', 'no hidden', 'no extras']] },
  { long: 'We have made the decision to go ahead and move forward with the second option that you put forward.', budget: 4, best: 'We’re choosing option two.', keys: [['second', 'option two', 'option 2', 'two', 'b'], ['go', 'choos', 'chose', 'going', 'proceed', 'picked', 'decided', 'taking', 'want']] },
  { long: 'There are a number of different reasons why our ads are performing well, but the most important reason is the video quality.', budget: 6, best: 'Our ads work because of video quality.', keys: [['ad'], ['video'], ['quality', 'good', 'strong', 'work', 'perform', 'because']] },
  { long: 'Please do not hesitate to get in touch with me if you happen to have any further questions about anything at all.', budget: 4, best: 'Any questions, call me.', keys: [['question'], ['call', 'contact', 'ask', 'message', 'email', 'touch', 'ring', 'text']] },
  { long: 'In order to make sure that we hit our target, we are going to need to double the number of calls we make each day.', budget: 7, best: 'To hit target, double daily calls.', keys: [['double', 'twice', '2x', 'two times'], ['call'], ['target', 'goal', 'hit']] },
  { long: 'I am not entirely sure, but I think it might possibly be the case that the client has decided not to proceed.', budget: 4, best: 'The client has pulled out.', keys: [['client', 'customer'], ['not', "won't", 'declined', 'dropped', 'no ', 'pulled', 'out', 'cancel', 'walked']] },
  { long: 'The thing is, at the end of the day, what customers really care about is whether you turn up on time and do a good job.', budget: 7, best: 'Customers want punctual, quality work.', keys: [['customer', 'client', 'people'], ['on time', 'time', 'punctual', 'reliable', 'turn up', 'show up'], ['good', 'quality', 'work', 'job', 'well']] },
  { long: 'So what we are basically going to do is go through each of the steps one by one so that everybody understands the process.', budget: 6, best: 'Let’s walk through each step.', keys: [['step', 'process'], ['through', 'walk', 'explain', 'go', 'each', 'cover']] }
];

const SHARP = [
  { weak: 'very important', strong: ['crucial', 'vital', 'essential', 'critical', 'key', 'paramount', 'imperative'] },
  { weak: 'very good', strong: ['excellent', 'outstanding', 'superb', 'exceptional', 'impressive', 'brilliant', 'first-class', 'first class'] },
  { weak: 'very bad', strong: ['terrible', 'awful', 'dreadful', 'unacceptable', 'abysmal', 'appalling'] },
  { weak: 'very big', strong: ['huge', 'enormous', 'massive', 'vast', 'substantial', 'significant', 'immense'] },
  { weak: 'very small', strong: ['tiny', 'minor', 'minimal', 'slight', 'negligible', 'marginal'] },
  { weak: 'very fast', strong: ['rapid', 'swift', 'immediate', 'instant', 'rapidly', 'swiftly'] },
  { weak: 'very tired', strong: ['exhausted', 'drained', 'shattered', 'fatigued', 'worn out'] },
  { weak: 'a lot of', strong: ['many', 'plenty', 'numerous', 'countless', 'abundant', 'several', 'dozens'] },
  { weak: 'very clear', strong: ['obvious', 'evident', 'unmistakable', 'explicit', 'transparent', 'crystal'] },
  { weak: 'get better', strong: ['improve', 'improving', 'improved', 'strengthen', 'progress', 'refine'] },
  { weak: 'look into', strong: ['investigate', 'examine', 'analyse', 'analyze', 'review', 'explore', 'assess'] },
  { weak: 'think about', strong: ['consider', 'evaluate', 'weigh', 'reflect', 'contemplate'] },
  { weak: 'find out', strong: ['discover', 'determine', 'establish', 'identify', 'uncover', 'learn'] },
  { weak: 'make sure', strong: ['ensure', 'guarantee', 'confirm', 'verify'] },
  { weak: 'set up', strong: ['establish', 'launch', 'build', 'arrange', 'create', 'configure', 'install'] },
  { weak: 'go up', strong: ['increase', 'rise', 'rose', 'grow', 'grew', 'climb', 'surge', 'soar'] },
  { weak: 'go down', strong: ['decrease', 'decline', 'fall', 'fell', 'drop', 'shrink', 'plummet'] },
  { weak: 'very happy', strong: ['delighted', 'thrilled', 'pleased', 'ecstatic', 'overjoyed'] },
  { weak: 'very hard', strong: ['difficult', 'challenging', 'demanding', 'tough', 'gruelling', 'grueling'] },
  { weak: 'a bit worried', strong: ['concerned', 'uneasy', 'apprehensive', 'anxious'] },
  { weak: 'very sure', strong: ['certain', 'confident', 'convinced', 'positive', 'adamant'] },
  { weak: 'deal with', strong: ['handle', 'manage', 'resolve', 'address', 'tackle'] },
  { weak: 'put off', strong: ['postpone', 'delay', 'defer', 'reschedule'] },
  { weak: 'very cheap', strong: ['affordable', 'inexpensive', 'economical', 'low-cost', 'low cost', 'competitive', 'budget'] },
  { weak: 'very interesting', strong: ['fascinating', 'compelling', 'intriguing', 'captivating', 'gripping'] },
  { weak: 'talk about', strong: ['discuss', 'address', 'explain', 'outline', 'cover', 'present'] },
  { weak: 'show', strong: ['demonstrate', 'prove', 'illustrate', 'reveal', 'highlight'] },
  { weak: 'said no', strong: ['declined', 'refused', 'rejected', 'turned down'] },
  { weak: 'very old', strong: ['ancient', 'outdated', 'dated', 'obsolete', 'antique'] },
  { weak: 'very angry', strong: ['furious', 'livid', 'irate', 'outraged', 'fuming'] },
  { weak: 'stuff', strong: ['materials', 'equipment', 'details', 'items', 'belongings', 'tasks', 'issues', 'features'] },
  { weak: 'really want', strong: ['eager', 'determined', 'keen', 'intend', 'committed', 'desperate'] }
];

const COMMANDS = [
  'We will have this finished by Friday.', 'The price is four thousand pounds.', 'I recommend we go with option two.',
  'This roof will last for twenty years.', 'Your leads will be called within five minutes.', 'I need your decision by tomorrow.',
  'Here is exactly what happens next.', 'That does not work for us.', 'My answer is no.', 'I am confident this will double your enquiries.',
  'Let me be clear about one thing.', 'The results speak for themselves.', 'We start on Monday.', 'I disagree, and here is why.',
  'This is the most important decision you will make this year.', 'We do one thing, and we do it better than anyone.',
  'The deadline is not moving.', 'You will see results in thirty days.', 'I will take full responsibility.', 'Let us get this done.'
];

const PACE = [
  'Most people think confidence comes first. / It does not. / Confidence comes from preparation, / from repetition, / and from doing the thing before you feel ready.',
  'Here is what we found. / Leads that hear back quickly / are far more likely to book. / So we built a system / that replies in under a minute.',
  'Slow down. / Breathe. / Let the important words land. / A pause is not a weakness. / It is where your listener catches up.',
  'Every great speaker does three things. / They make one point. / They prove it with an example. / And they finish by repeating it.',
  'Your customers do not buy roofing. / They buy a dry home, / a safe family, / and one less thing to worry about.',
  'Let me give you the short version. / We tested twelve ads. / Two of them worked. / We doubled down on those two, / and the cost per lead fell by half.',
  'The first rule of clear speech is simple. / Know your point / before you open your mouth. / Everything else is detail.',
  'Silence is powerful. / When you ask a question, / stop talking. / Wait. / The next person to speak / usually reveals the most.',
  'Nobody remembers everything you say. / They remember how clearly you said it, / and whether you sounded like you meant it.'
];

const MISSIONS = {
  fluency: ['In your next three conversations, swap every “um” for a silent breath. Notice the urge, pause, carry on.',
            'When you feel a filler coming on your next call, I will close my mouth and pause for one beat instead.',
            'Record one 60-second voice note today with zero fillers. Re-record until it is clean.'],
  structure: ['Before your next call, write your one-sentence point down. Say it in the first fifteen seconds.',
              'Answer the next question anyone asks you with PREP: Point, Reason, Example, Point.',
              'In your next message or meeting, lead with the conclusion, then the detail.'],
  precision: ['Use today’s power word in a real conversation: “{word}”.',
              'Send one message today that is half the length of your first draft.',
              'Catch yourself saying “very” today and swap it for one precise word.'],
  delivery: ['End every statement in your next meeting on a falling tone. No question-mark endings.',
             'On your next call, speak 10% slower than feels natural and pause after every number.',
             'Say your next important sentence, then stop. Hold the silence for two seconds.'],
  articulation: ['Read one paragraph aloud tonight, over-pronouncing every consonant.',
                 'Before your first call tomorrow, do sixty seconds of tongue twisters.',
                 'Finish the last word of every sentence today. No swallowed endings.'],
  automaticity: ['Speak first in your next meeting or group chat call. First ten seconds, no prep.',
                 'Send a 60-second voice note instead of a text explaining today’s priorities. No re-records.',
                 'Say yes to the next chance to speak up today, even a small one.']
};

const COACH = {
  fillers: 'Awareness first, then a replacement: when you feel a filler coming, close your mouth and pause for one beat. Silence sounds confident; “um” sounds unsure.',
  hes: 'Finish the sentence, then breathe in through your nose before the next one. You can’t say “um” while you’re inhaling.',
  reps: 'Restarts come from starting before you know your first words. Decide the first five words, then go.',
  stalls: 'Long stalls mean you’re searching mid-sentence. Use a bridge you control: state the point, then add “because…”.',
  fast: 'You’re rushing. Pause at every full stop and after any number or key word. Fast talkers sound nervous; measured ones sound in charge.',
  slow: 'A touch slow. Keep the pauses, but speed up the words between them.',
  monotone: 'Your pitch was flat. Lift the key word in each sentence, then drop your voice at the end.',
  uptalk: 'Too many sentences ended going UP, which makes statements sound like questions. Land the last word down, like setting a cup on a table.',
  trail: 'Your volume faded at the ends of sentences. Keep breath for the last word; it’s often the important one.',
  hedges: 'Hedges weaken you. Delete “I think”, “just”, “maybe”, “kind of” and say the thought itself.',
  weak: 'Swap vague words (very, really, stuff, things, nice) for one precise word.',
  starter: 'You opened with a warm-up word (“so”, “well”, “um”). Start with your point.',
  structure: 'Use a frame: Point → Reason → Example → Point. Saying “because” and “for example” out loud forces structure.',
  concise: 'Cut words that don’t change the meaning: “at this point in time” → “now”. Say the verb, skip the build-up.'
};

// ---------------- Text utils ----------------
function tokens(text) {
  const raw = String(text || '').split(/\s+/).filter(Boolean);
  const out = [];
  for (const r of raw) {
    const n = r.toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9'£%-]/g, '').replace(/^[-']+|[-']+$/g, '');
    if (n) out.push({ o: r, w: n, t: [] });
  }
  return out;
}
function norm(text) { return tokens(text).map(t => t.w).join(' '); }

const SINGLE_FILLERS = new Set(['um', 'umm', 'ummm', 'uh', 'uhh', 'uhm', 'er', 'erm', 'err', 'ah', 'ahh', 'hmm', 'mm', 'basically', 'literally', 'actually', 'innit', 'whatever']);
const PHRASE_FILLERS = ['you know what i mean', 'at the end of the day', 'if that makes sense', 'to be honest', 'you know', 'i mean', 'sort of', 'kind of', 'you see', 'or whatever', 'and stuff', 'or something', 'so yeah', 'and yeah', 'and that', 'know what i mean'];
const LIKE_OK_PREV = new Set(['would', "i'd", "you'd", "we'd", "they'd", "he'd", "she'd", 'feel', 'feels', 'felt', 'look', 'looks', 'looked', 'sound', 'sounds', 'sounded', 'seem', 'seems', 'something', 'anything', 'nothing', 'more', 'much', 'i', 'you', 'we', 'they', "don't", "didn't", 'do', 'does', 'did', 'things', 'people', 'stuff', 'just', 'really', 'not', 'he', 'she', 'it', 'businesses', 'companies', 'tools', 'apps', 'sites', 'places', "doesn't", 'who', 'also', 'still', 'to', 'exactly', 'anyone', 'someone', 'nobody', 'everyone']);
const HEDGES = ['i think', 'i guess', 'i suppose', 'i feel like', 'i would say', "i'd say", "i'm not sure", 'a little bit', 'a bit', 'maybe', 'probably', 'perhaps', 'hopefully', 'possibly', 'just', 'might', 'somewhat', 'fairly'];
const WEAKS = ['a lot', 'very', 'really', 'stuff', 'things', 'thing', 'nice', 'good', 'bad', 'lots', 'pretty', 'quite', 'loads', 'awesome', 'amazing'];
const STOP = new Set('the a an and or but so to of in on at for with is are was were be been it that this i you we they he she my your our their me us them as if then than there here what when where which who how do does did have has had not no yes can will would could should just very really from by about into out up down over all any some one two'.split(' '));

function matchPhraseAt(ws, i, phrase) {
  const p = phrase.split(' ');
  for (let k = 0; k < p.length; k++) if (ws[i + k] !== p[k]) return 0;
  return p.length;
}

// Tag every token: filler / hedge / weak / rep / starter
function tagText(text) {
  const tk = tokens(text);
  const ws = tk.map(t => t.w);
  const fillers = {}, hedges = {}, weaks = {};
  let fillerCount = 0, hedgeCount = 0, weakCount = 0, repCount = 0;
  const add = (o, k) => { o[k] = (o[k] || 0) + 1; };
  for (let i = 0; i < ws.length; i++) {
    let len = 0, hit = null;
    for (const p of PHRASE_FILLERS) { len = matchPhraseAt(ws, i, p); if (len) { hit = p; break; } }
    if (!hit && SINGLE_FILLERS.has(ws[i])) { hit = ws[i].replace(/^(umm+|uhm)$/, 'um').replace(/^uhh$/, 'uh').replace(/^err$/, 'er'); len = 1; }
    if (!hit && ws[i] === 'like') {
      const prev = ws[i - 1];
      if (!(prev && LIKE_OK_PREV.has(prev))) { hit = 'like'; len = 1; }
    }
    if (hit) { add(fillers, hit); fillerCount++; for (let k = 0; k < len; k++) tk[i + k].t.push('filler'); i += len - 1; continue; }
  }
  for (let i = 0; i < ws.length; i++) {
    if (tk[i].t.includes('filler')) continue;
    for (const p of HEDGES) { const len = matchPhraseAt(ws, i, p); if (len) { add(hedges, p); hedgeCount++; for (let k = 0; k < len; k++) tk[i + k].t.push('hedge'); i += len - 1; break; } }
  }
  for (let i = 0; i < ws.length; i++) {
    if (tk[i].t.length) continue;
    for (const p of WEAKS) { const len = matchPhraseAt(ws, i, p); if (len) { add(weaks, p); weakCount++; for (let k = 0; k < len; k++) tk[i + k].t.push('weak'); i += len - 1; break; } }
  }
  // repetitions: immediate word repeats and repeated bigrams ("i went i went")
  const repEx = [];
  for (let i = 1; i < ws.length; i++) {
    if (ws[i] === ws[i - 1] && !['very', 'no', 'bye', 'ha', 'that', 'had'].includes(ws[i]) && !tk[i].t.includes('filler')) {
      repCount++; tk[i].t.push('rep'); repEx.push(ws[i] + ' ' + ws[i]);
    } else if (i >= 3 && ws[i] === ws[i - 2] && ws[i - 1] === ws[i - 3] && ws[i] !== ws[i - 1]) {
      repCount++; tk[i].t.push('rep'); tk[i - 1].t.push('rep'); repEx.push(ws[i - 1] + ' ' + ws[i] + '…');
    }
  }
  // starter
  let starter = null;
  if (ws.length && ['so', 'well', 'um', 'uh', 'erm', 'er', 'okay', 'ok', 'right', 'yeah', 'basically'].includes(ws[0])) { starter = ws[0]; tk[0].t.push('starter'); }
  // overused content words
  const cnt = {};
  ws.forEach((w, i) => { if (!STOP.has(w) && w.length > 3 && !tk[i].t.includes('filler')) cnt[w] = (cnt[w] || 0) + 1; });
  const content = Object.values(cnt).reduce((a, b) => a + b, 0) || 1;
  const overused = Object.entries(cnt).filter(([w, c]) => c >= 4 && c / content > 0.06).sort((a, b) => b[1] - a[1]).slice(0, 3);
  return { tk, ws, fillers, hedges, weaks, fillerCount, hedgeCount, weakCount, repCount, repEx, starter, overused };
}

// Moving-average type-token ratio (lexical diversity)
function mattr(ws, win = 25) {
  const w = ws.filter(x => !SINGLE_FILLERS.has(x));
  if (w.length < 5) return null;
  if (w.length <= win) return new Set(w).size / w.length;
  let sum = 0, n = 0;
  for (let i = 0; i + win <= w.length; i++) { sum += new Set(w.slice(i, i + win)).size / win; n++; }
  return sum / n;
}

// LCS-based word alignment (articulation accuracy)
function align(target, said) {
  const a = tokens(target).map(t => t.w.replace(/'/g, '')), b = tokens(said).map(t => t.w.replace(/'/g, ''));
  const n = a.length, m = b.length;
  const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--)
    dp[i][j] = a[i] === b[j] || sim(a[i], b[j]) ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const hit = new Array(n).fill(false);
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j] || sim(a[i], b[j])) { hit[i] = true; i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) i++; else j++;
  }
  return { acc: n ? dp[0][0] / n : 0, hit, words: tokens(target).map(t => t.o) };
}
function sim(x, y) { // tolerate plural / small recogniser spelling slips
  if (!x || !y) return false;
  if (x.replace(/s$/, '') === y.replace(/s$/, '')) return true;
  if (x.length > 5 && y.length > 5 && lev(x, y) <= 1) return true;
  return false;
}
function lev(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

// ---------------- Audio analysis (frames: {t, db, hz, v}) ----------------
function audioStats(frames, hesTimes) {
  if (!frames || frames.length < 20) return null;
  const voicedIdx = frames.map((f, i) => f.v ? i : -1).filter(i => i >= 0);
  if (voicedIdx.length < 10) return { speechDur: 0, noVoice: true };
  const first = frames[voicedIdx[0]].t, last = frames[voicedIdx[voicedIdx.length - 1]].t;
  // gaps (unvoiced runs) between first and last voiced frame
  const gaps = []; let gs = null;
  for (const f of frames) {
    if (f.t < first || f.t > last) continue;
    if (!f.v) { if (gs === null) gs = f.t; }
    else if (gs !== null) { gaps.push({ s: gs, e: f.t, d: f.t - gs }); gs = null; }
  }
  const pauses = gaps.filter(g => g.d >= 0.3);
  const stalls = gaps.filter(g => g.d >= 2.5);
  const speechDur = Math.max(0.5, last - first);
  // pitch variation in semitones around median
  const hz = frames.filter(f => f.v && f.hz > 0).map(f => f.hz).sort((a, b) => a - b);
  let pitchSt = null, med = null;
  if (hz.length > 15) {
    med = hz[Math.floor(hz.length / 2)];
    const st = hz.map(h => 12 * Math.log2(h / med)).filter(s => Math.abs(s) < 12);
    const mean = st.reduce((a, b) => a + b, 0) / st.length;
    pitchSt = Math.sqrt(st.reduce((a, b) => a + (b - mean) ** 2, 0) / st.length);
  }
  // phrase endings: rising vs falling contour before each pause >= 0.45s (and the final phrase)
  let rises = 0, falls = 0, endings = 0, trails = 0, phrases = 0, lastDir = null;
  const ends = gaps.filter(g => g.d >= 0.45).map(g => g.s).concat([last + 0.001]);
  let phraseStart = first;
  for (const endT of ends) {
    const ph = frames.filter(f => f.v && f.t >= phraseStart && f.t < endT);
    if (ph.length >= 10 && med) {
      const pz = ph.filter(f => f.hz > 0);
      const tail = pz.filter(f => f.t >= endT - 0.2), body = pz.filter(f => f.t < endT - 0.2 && f.t >= endT - 0.7);
      if (tail.length >= 2 && body.length >= 3) {
        const st = a => a.reduce((s, f) => s + 12 * Math.log2(f.hz / med), 0) / a.length;
        const diff = st(tail) - st(body);
        endings++; if (diff > 1.5) { rises++; lastDir = 'rise'; } else if (diff < -0.5) { falls++; lastDir = 'fall'; } else lastDir = 'flat';
      }
      const q = Math.max(2, Math.floor(ph.length / 4));
      const headDb = ph.slice(0, ph.length - q).reduce((s, f) => s + f.db, 0) / (ph.length - q);
      const tailDb = ph.slice(-q).reduce((s, f) => s + f.db, 0) / q;
      phrases++; if (headDb - tailDb > 7) trails++;
    }
    const nextGap = gaps.find(g => g.s === endT);
    phraseStart = nextGap ? nextGap.e : endT;
  }
  const vdb = frames.filter(f => f.v).map(f => f.db);
  const meanDb = vdb.reduce((a, b) => a + b, 0) / vdb.length;
  return {
    speechDur, pauses: pauses.length, stalls: stalls.length, pitchSt, medHz: med,
    endings, rises, falls, lastDir, uptalk: endings >= 2 ? rises / endings : null,
    trail: phrases >= 2 ? trails / phrases : null, meanDb, hes: (hesTimes || []).length
  };
}

// ---------------- Full analysis + scores ----------------
const clamp = (x, a = 0, b = 100) => Math.max(a, Math.min(b, x));

function analyze(text, durSec, frames, hesTimes, conf) {
  const tg = tagText(text);
  const au = audioStats(frames, hesTimes);
  const nWords = tg.ws.filter((w, i) => !tg.tk[i].t.includes('filler')).length;
  let speechDur = au && au.speechDur > 2 ? au.speechDur : durSec;
  speechDur = Math.max(speechDur, 1);
  const mins = Math.max(durSec, 1) / 60;
  const sMins = Math.max(durSec, 30) / 60; // scoring floor so one slip in a short clip isn't fatal
  const wpm = nWords ? Math.round(nWords / (speechDur / 60)) : 0;
  const hes = au ? au.hes : 0;
  const fpm = (tg.fillerCount + hes) / mins;
  const repPm = tg.repCount / sMins;
  const stallPm = au ? au.stalls / sMins : 0;
  const fpmS = (tg.fillerCount + hes) / sMins;
  const div = mattr(tg.ws);
  const weakRatio = nWords ? (tg.hedgeCount + tg.weakCount) / nWords : 0;

  const s = {};
  s.fluency = nWords >= 3 ? clamp(Math.round(100 - fpmS * 8 - repPm * 5 - stallPm * 10)) : null;
  s.precision = nWords >= 8 ? clamp(Math.round(72 + ((div ?? 0.8) - 0.8) * 220 - weakRatio * 260 - tg.overused.length * 5)) : null;
  // delivery
  const parts = [];
  if (nWords >= 8) parts.push([clamp(100 - Math.max(0, Math.abs(wpm - 150) - 20) * 1.6), 1]);
  if (au && au.pitchSt != null) {
    const p = au.pitchSt;
    parts.push([p < 1 ? 30 : p < 2 ? 30 + (p - 1) * 70 : p <= 5.5 ? 100 : clamp(100 - (p - 5.5) * 12), 1]);
  }
  if (au && au.uptalk != null) parts.push([clamp(100 - au.uptalk * 140), 1.2]);
  if (au && au.trail != null) parts.push([clamp(100 - au.trail * 90), 0.6]);
  s.delivery = parts.length ? Math.round(parts.reduce((a, [v, w]) => a + v * w, 0) / parts.reduce((a, [, w]) => a + w, 0)) : null;
  s.articulation = conf && conf > 0.05 ? clamp(Math.round((conf - 0.55) * 230)) : null;
  const vals = [s.fluency, s.precision, s.delivery].filter(v => v != null);
  s.overall = vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0;

  return { text, tg, au, nWords, wpm, durSec, speechDur, fpm, hes, repPm, div, weakRatio, scores: s };
}

function topList(o, n = 3) { return Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => `“${k}” ×${v}`).join(', '); }

// Coach notes: most important issues first + at least one win
function coachNotes(a, opts = {}) {
  const notes = [], wins = [];
  const tg = a.tg, au = a.au;
  if (a.nWords < 3) return [{ kind: 'bad', title: 'I didn’t catch enough words', tip: 'Check the mic is allowed and speak up a little. Try again.' }];
  const f = tg.fillerCount;
  if (f > 0 && a.fpm >= 1) notes.push({ sev: a.fpm * 3, kind: 'bad', title: `${f} filler${f > 1 ? 's' : ''}: ${topList(tg.fillers)}`, tip: COACH.fillers });
  if (a.hes >= 1) notes.push({ sev: a.hes / Math.max(a.durSec / 60, 0.5) * 3, kind: 'bad', title: `~${a.hes} “um/uh” sound${a.hes > 1 ? 's' : ''} (heard in your voice)`, tip: COACH.hes });
  if (tg.repCount >= 1) notes.push({ sev: tg.repCount * 2.5, kind: 'bad', title: `${tg.repCount} restart${tg.repCount > 1 ? 's' : ''}/repeat${tg.repCount > 1 ? 's' : ''} (${tg.repEx.slice(0, 2).join(', ')})`, tip: COACH.reps });
  if (au && au.stalls >= 1) notes.push({ sev: au.stalls * 3, kind: 'bad', title: `${au.stalls} long stall${au.stalls > 1 ? 's' : ''} (2.5s+)`, tip: COACH.stalls });
  if (a.nWords >= 12 && a.wpm > 175) notes.push({ sev: (a.wpm - 175) / 4, kind: 'bad', title: `Fast: ${a.wpm} words/min (aim 135–165)`, tip: COACH.fast });
  if (a.nWords >= 12 && a.wpm < 115 && !opts.noSlow) notes.push({ sev: (115 - a.wpm) / 6, kind: 'warn', title: `Slow: ${a.wpm} words/min (aim 135–165)`, tip: COACH.slow });
  if (au && au.pitchSt != null && au.pitchSt < 1.8) notes.push({ sev: (1.8 - au.pitchSt) * 8, kind: 'bad', title: `Monotone: pitch range ${au.pitchSt.toFixed(1)} semitones`, tip: COACH.monotone });
  if (au && au.uptalk != null && au.uptalk > 0.3) notes.push({ sev: au.uptalk * 12, kind: 'bad', title: `${Math.round(au.uptalk * 100)}% of sentences ended rising (uptalk)`, tip: COACH.uptalk });
  if (au && au.trail != null && au.trail > 0.35) notes.push({ sev: au.trail * 8, kind: 'warn', title: `Volume faded at ${Math.round(au.trail * 100)}% of sentence ends`, tip: COACH.trail });
  if (tg.hedgeCount >= 2) notes.push({ sev: tg.hedgeCount * 1.5, kind: 'warn', title: `Hedges: ${topList(tg.hedges)}`, tip: COACH.hedges });
  if (tg.weakCount >= 2) notes.push({ sev: tg.weakCount, kind: 'warn', title: `Vague words: ${topList(tg.weaks)}`, tip: COACH.weak });
  if (tg.overused.length) notes.push({ sev: 3, kind: 'warn', title: `Overused: ${tg.overused.map(([w, c]) => `“${w}” ×${c}`).join(', ')}`, tip: 'Find a second way to say it, or cut the repeat.' });
  if (tg.starter && opts.startMatters) notes.push({ sev: 4, kind: 'warn', title: `Opened with “${tg.starter}”`, tip: COACH.starter });
  // wins
  if (a.fpm < 1 && a.nWords >= 15) wins.push({ kind: 'good', title: f + a.hes === 0 ? 'Zero fillers. Clean.' : 'Nearly filler-free.', tip: 'This is the standard. Keep the pauses where the ums used to be.' });
  if (a.nWords >= 12 && a.wpm >= 130 && a.wpm <= 170) wins.push({ kind: 'good', title: `Good pace: ${a.wpm} words/min`, tip: 'Calm, easy to follow, sounds in control.' });
  if (au && au.uptalk != null && au.uptalk <= 0.15 && au.endings >= 2) wins.push({ kind: 'good', title: 'Statements landed with a falling tone', tip: 'That’s the sound of certainty.' });
  if (au && au.pitchSt != null && au.pitchSt >= 2.2 && au.pitchSt <= 5.5) wins.push({ kind: 'good', title: 'Lively, varied pitch', tip: 'Engaging to listen to.' });
  if (a.div != null && a.div > 0.86 && a.nWords >= 20) wins.push({ kind: 'good', title: 'Rich, varied vocabulary', tip: 'Precise words, few repeats.' });
  notes.sort((x, y) => y.sev - x.sev);
  const out = notes.slice(0, 3);
  if (wins.length) out.push(wins[0]);
  if (!out.length) out.push({ kind: 'good', title: 'Solid. Nothing major to fix.', tip: 'Next level will push you harder.' });
  return out;
}

// ---------------- Progression ----------------
const TITLES = ['Rookie', 'Apprentice', 'Talker', 'Speaker', 'Clear Speaker', 'Communicator', 'Presenter', 'Persuader', 'Commander', 'Keynote', 'Orator', 'Statesman', 'Icon', 'Master', 'Legend'];
function playerLevel(xp) { const l = Math.floor(Math.sqrt(xp / 60)) + 1; return { lvl: l, cur: 60 * (l - 1) ** 2, next: 60 * l ** 2, title: TITLES[Math.min(TITLES.length - 1, l - 1)] }; }
function stars(score) { return score >= 90 ? 3 : score >= 75 ? 2 : score >= 60 ? 1 : 0; }
// Adaptive difficulty: step up after a strong round, down after two weak ones
function adapt(g, score) {
  const before = g.lvl;
  if (score >= 80) { g.lvl = Math.min(10, g.lvl + 1); g.low = 0; }
  else if (score < 45) { g.low = (g.low || 0) + 1; if (g.low >= 2 && g.lvl > 1) { g.lvl--; g.low = 0; } }
  else g.low = 0;
  return g.lvl - before;
}
function emaSkill(old, score, w = 1) { if (score == null) return old; if (old == null) return Math.round(score); return Math.round(old + 0.25 * w * (score - old)); }
// Leitner spaced repetition for SHARP cards
const LEITNER_DAYS = [0, 1, 3, 7, 16, 35];

const API = { SKILLS, TWISTERS, TOPICS, HOTSEAT, CURVEBALLS, OPINIONS, FRAMEWORKS, CUTIT, SHARP, COMMANDS, PACE, MISSIONS, COACH,
  tokens, norm, tagText, mattr, align, audioStats, analyze, coachNotes, playerLevel, stars, adapt, emaSkill, LEITNER_DAYS, clamp, TITLES };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.SG = API;
})(typeof window !== 'undefined' ? window : globalThis);
