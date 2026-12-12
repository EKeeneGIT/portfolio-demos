// Every person, company, figure and draft here is invented for this demonstration.
export const founder = {
  name: 'Jordan Vale',
  company: 'Brightline Field Services',
  role: 'Founder of a scheduling and service platform for HVAC and plumbing shops',
  audience: 'Owners and operations leads of 5–50 truck residential and light-commercial service shops.',
  expertise: 'Field-service operations, maintenance-plan economics, technician-led selling.',
  beliefs: '- Maintenance plans are the most underpriced product in the trades.\n- Technicians, not marketers, close renewals.\n- Shops should be paid for the risk they carry.',
  voice: 'Plain, specific, operator-to-operator. Numbers over adjectives. Short paragraphs of two to four sentences.',
  avoid: '"move the needle", "synergy", "best-in-class", and "It\'s not X, it\'s Y" constructions.',
};

export const topic = {
  title: 'Price maintenance plans by risk',
  thesis: 'Most service shops sell maintenance plans at one flat price, whatever the age and condition of the equipment. That pricing hides a risk problem: older, heavily used equipment generates most of the unplanned calls while newer equipment subsidizes it. Shops should price plans by risk using signals they already have, such as equipment age, runtime and service history, packaged in a small number of tiers a technician can explain at the door. Done well, low-risk customers pay less and stay longer, high-risk customers pay closer to their cost to serve, and the shop stops absorbing emergency calls it was never paid for.',
};

export const research = [
  { claim: 'Plans on equipment older than 15 years generated 3.1 times as many unplanned calls as plans on newer equipment.', source: 'Brightline plan data, 1,240 plans across 38 shops over 24 months', kind: 'Internal data' },
  { claim: 'Most renewals are decided in the technician\'s visit, not by email.', source: 'Interviews with 12 shop owners', kind: 'Interviews' },
  { claim: 'Customers accept tiered pricing when each tier names what it includes.', source: 'Renewal survey of 410 plan holders', kind: 'Survey' },
];

export const interview = [
  { q: 'What do most shops get wrong about maintenance plans?', a: 'They price them like a subscription when they behave like insurance. Two visits, one fee, done. Nobody looks at what the equipment is going to cost them.' },
  { q: 'What did you see in your own data?', a: 'A small group of old units drives most of the emergency calls. Same price as everyone else. The new-equipment customers are paying for them.' },
  { q: 'What would you tell a shop owner to do on Monday?', a: 'Pull your call log, sort plan customers by equipment age, and look at who is costing you money. Then build three tiers you can explain at the door.' },
];

export const beliefs = [
  { text: 'Flat-fee maintenance plans hide a risk problem.', core: true },
  { text: 'Equipment age, runtime and service history predict most unplanned calls.', core: false },
  { text: 'Low-risk customers are subsidizing high-risk ones today.', core: false },
  { text: 'Technicians close renewals; pricing has to be explainable at the door.', core: false },
  { text: 'Three tiers are enough; more creates confusion.', core: false },
];

export const brief = {
  thesis: 'Price maintenance plans by risk, using equipment age, runtime and service history.',
  reader: 'Owners of 5–50 truck HVAC and plumbing shops who sell flat-fee plans today.',
  evidence: '1,240 plans across 38 shops: equipment over 15 years old drove 3.1x the unplanned calls. Owner interviews on renewals.',
  outline: '1. Flat fees hide risk\n2. Who subsidizes whom\n3. The data\n4. Three tiers a technician can explain\n5. What changes for customers',
};

const OPEN_V1 = `Most service shops price maintenance plans the same way: two visits a year, one flat fee.

Here's the thing.

That fee isn't a pricing decision. It's a bet on risk you never priced.

A 20-year-old rooftop unit and a two-year-old heat pump do not cost the same to keep running.

But they sit on the same plan.

The old unit eats the margin.

The new one pays for it.`;

const BODY_V1 = `Across 1,240 plans at 38 shops using Brightline, plans on equipment older than 15 years generated 3.1 times as many unplanned calls as plans on newer equipment, at the same price.

Price by risk. Age, runtime and service history tell you most of what you need. A three-tier plan built on those signals is easy to explain and easy to sell.

Your best customers will pay less. Your riskiest ones will finally pay what they cost.`;

const MIDDLE = `A 20-year-old rooftop unit and a two-year-old heat pump do not cost the same to keep running, yet they sit on the same plan. The old unit eats the margin and the new one quietly subsidizes it. Customers with newer equipment overpay, and the shop absorbs the emergency calls on the old ones.

Across 1,240 plans at 38 shops using Brightline, plans on equipment older than 15 years generated 3.1 times as many unplanned calls as plans on newer equipment, at the same price.

Price by risk instead. Equipment age, runtime and service history tell you most of what you need to know. A three-tier plan built on those signals is easy for a technician to explain at the door and easy for a customer to understand.

Your lowest-risk customers will pay less and stay longer. Your highest-risk ones will finally pay what they cost to serve.`;

export const drafts = {
  v1: {
    title: 'Your maintenance plan is a bet you never priced',
    body: OPEN_V1 + '\n\n' + BODY_V1,
    scores: { originality: 6, accuracy: 7, voice: 5, pov: 7 },
    notes: 'Strong data point. The opening leans on setup lines; state the point directly and merge the one-line paragraphs.',
  },
  v2: {
    title: 'Flat-fee maintenance plans hide a risk problem',
    body: `Most service shops price maintenance plans the same way: two visits a year, one flat fee, whatever the equipment. That flat fee hides a risk problem.\n\n` + MIDDLE,
    scores: { originality: 7, accuracy: 8, voice: 8, pov: 8 },
    notes: 'Clear argument and a usable number. Consider opening with a concrete shop example.',
  },
  v3: {
    title: 'Flat-fee maintenance plans hide a risk problem',
    body: `Last spring the owner of a 14-truck HVAC shop showed me her emergency-call log. Twelve maintenance customers accounted for almost half of the calls, and every one of them paid the same flat fee as everyone else. That flat fee was hiding a risk problem.\n\n` + MIDDLE,
    scores: { originality: 8, accuracy: 8, voice: 9, pov: 8 },
    notes: 'Ready for your read.',
  },
  newsletter: {
    title: 'Three tiers, priced by risk',
    body: `Last spring the owner of a 14-truck HVAC shop showed me her emergency-call log. Twelve maintenance customers accounted for almost half of the calls, and every one of them paid the same flat fee as everyone else.\n\nThat pattern holds across our data. In 1,240 plans at 38 shops using Brightline, equipment older than 15 years generated 3.1 times as many unplanned calls as newer equipment, at the same price. Customers with newer equipment are quietly paying for the old units.\n\nThe fix is a short set of tiers built on what you already record: equipment age, runtime and service history. Keep it to three, name what each includes, and make sure a technician can explain it at the door in a minute.\n\nThis week, pull your call log and sort plan customers by equipment age. The customers costing you money will be obvious.`,
    scores: { originality: 7, accuracy: 8, voice: 8, pov: 8 },
    notes: 'Adapted from the approved LinkedIn post. No new factual claims.',
  },
};

export const reviewLog = [
  '**Round 1** · Reviewer panel: originality 6, accuracy 7, voice 5, point of view 7.',
  '**Style check** · 3 AI tells: a contrast construction, a stock phrase and a run of one-line paragraphs.',
  'Editor: state the opening point directly, merge the short paragraphs, keep the 1,240-plan figure.',
  '**Round 2** · The writer revised the draft. Style check clean.',
  'Reviewer panel: originality 7, accuracy 8, voice 8, point of view 8.',
  'Editor: ready for the founder\'s read. Saved as version 2.',
];

export const personas = [
  { id: 'skeptic', label: 'Skeptic', description: 'Doubts every number and asks what else could explain it.' },
  { id: 'peer', label: 'Industry peer', description: 'Another shop operator who has tried things like this before.' },
  { id: 'buyer', label: 'Plan customer', description: 'A homeowner deciding whether to renew.' },
  { id: 'investor', label: 'Investor', description: 'Wants to know why this matters at scale.' },
];

// Prepared reactions. Every "original" passage appears in versions 2 and 3.
export const objections = {
  skeptic: {
    verdict: 'Useful data, but I want to know age is the real cause.',
    arguments: ['Older equipment may sit in older buildings with other problems. Age could be standing in for something else.', '3.1 times is a big number. Over what period, and how many calls is that?'],
    suggestions: [{ issue: 'No time window on the key number', original: 'generated 3.1 times as many unplanned calls as plans on newer equipment, at the same price.', replacement: 'generated 3.1 times as many unplanned calls over 24 months as plans on newer equipment, at the same price. [Add: whether the gap holds once building age is accounted for.]', why: 'States the time window from your research and marks the check a skeptic will ask for, without inventing the result.', softens: false }],
  },
  peer: {
    verdict: 'I agree, but renewals are where this gets hard.',
    arguments: ['Customers read a tier change at renewal as a price increase.', 'Technicians have to sell this at the door, and most hate talking price.'],
    suggestions: [{ issue: 'Ignores the renewal conversation', original: 'Your highest-risk ones will finally pay what they cost to serve.', replacement: 'Your highest-risk ones will pay closer to what they cost to serve, after a renewal conversation that shows them why.', why: 'Acknowledges the moment operators worry about.', softens: true }],
  },
  buyer: {
    verdict: '"Priced by risk" sounds like "you\'ll pay more."',
    arguments: ['What do I get on a higher tier besides a higher price?'],
    suggestions: [{ issue: 'Higher tiers offer nothing new', original: 'A three-tier plan built on those signals is easy for a technician to explain at the door and easy for a customer to understand.', replacement: 'A three-tier plan built on those signals is easy for a technician to explain at the door. Higher tiers include what older equipment needs, such as priority scheduling and an extra inspection.', why: 'Gives the customer something for the higher price.', softens: false }],
  },
  investor: {
    verdict: 'Good operator insight. Where is the market angle?',
    arguments: ['Is this one shop\'s pricing tweak or an industry pattern?'],
    suggestions: [{ issue: 'Scale is implied, not stated', original: 'Customers with newer equipment overpay, and the shop absorbs the emergency calls on the old ones.', replacement: 'Customers with newer equipment overpay, and the shop absorbs the emergency calls on the old ones. [Add: how common flat-fee plans are across the shops you work with.]', why: 'Points to the evidence that would make this an industry argument, with a placeholder instead of an invented figure.', softens: false }],
  },
};

export const otherTopics = [
  { title: 'Technicians are your renewal team', stage: 'Published', detail: 'LinkedIn post · published 3 weeks ago' },
  { title: 'Stop discounting the first service call', stage: 'Interview', detail: 'Research done · interview not started' },
];

export const published = {
  title: 'Technicians are your renewal team',
  format: 'LinkedIn post',
  channel: 'LinkedIn',
  date: '3 weeks ago',
  ideas: [
    { title: 'What technicians should say at renewal', why: 'The most-commented question on the post was how to start the conversation. Builds on the belief that technicians close renewals.' },
    { title: 'The renewal call log every shop should keep', why: 'Two readers asked how to track renewals by technician. Practical follow-up grounded in the same data.' },
    { title: 'Why the office should not own renewals', why: 'A contrarian angle on the same belief, aimed at shops that run renewals from the front desk.' },
  ],
};

export const providers = [
  { name: 'Anthropic', use: 'Research, interviews, reviews and reader objections' },
  { name: 'OpenAI', use: 'Optional writer model' },
  { name: 'Buffer', use: 'Scheduling posts to social channels' },
  { name: 'LinkedIn', use: 'Direct publishing' },
];
