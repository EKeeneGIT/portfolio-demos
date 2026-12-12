// The app's other pages, rebuilt with fictional data. Everything here runs in the browser.
import { founder, topic, research, interview, beliefs, brief, personas, otherTopics, published, providers } from './content.js';

export const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const head = (eyebrow, title, intro) => `<header class="page-head"><p class="eyebrow">${eyebrow}</p><h1>${title}</h1>${intro ? `<p class="muted">${intro}</p>` : ''}</header>`;
const FORMAT = { linkedin: 'LinkedIn post', newsletter: 'Newsletter' };

export const NAV = [
  ['Write', [['today', 'Today'], ['profile', 'Founder profile']]],
  ['Publish', [['publishing', 'Publishing & results']]],
  ['More', [['personas', 'Personas'], ['creative', 'Creative Studio'], ['memory', 'Memory Vault'], ['activity', 'Agent activity'], ['connections', 'Connections']]],
];

// ---------- Today ----------
export function today(state, next) {
  const [text, label, act] = next;
  return head('Your writing workspace', 'Make your next idea count.', 'Capture what you know. Build an argument. Publish something only you could write.') +
    `<section class="panel"><h2>Where to focus next</h2>
      <article class="focus"><div><p class="eyebrow">Active topic</p><p><strong>${esc(topic.title)}</strong></p><p class="muted small">${esc(text)}</p></div><div class="row-btns"><a class="btn" href="#topic">Open topic</a><button class="btn primary" data-action="next" data-id="${act}">${label}</button></div></article>
      ${otherTopics.map(t => `<article class="focus"><div><p class="eyebrow">${esc(t.stage)}</p><p><strong>${esc(t.title)}</strong></p><p class="muted small">${esc(t.detail)}</p></div><span class="pill pill-off" title="Only the active topic is interactive in this demo.">Preview</span></article>`).join('')}
    </section>
    <div class="grid-2 mt">
      <a class="panel tile" href="#profile"><p class="eyebrow">Founder profile</p><h2>Give your writer a foundation</h2><p class="muted">Audience, voice, stories and beliefs the writer drafts from.</p></a>
      <a class="panel tile" href="#publishing"><p class="eyebrow">Publishing & results</p><h2>Learn from what lands</h2><p class="muted">Log real results after publishing and find follow-up ideas grounded in them.</p></a>
    </div>`;
}

// ---------- Publishing & results ----------
export function publishing(state) {
  const ready = state.drafts.filter(d => d.status === 'approved');
  const r = state.results;
  return head('Publishing & results', 'Put your ideas to work.', 'Plan your release, preview the final text, and record what happens next.') +
    `<div class="grid-2">
      <section class="panel"><h2>Ready to ship</h2>
        ${ready.length ? ready.map(d => `<p>${esc(d.title)} <span class="muted small">· ${FORMAT[d.format]} v${d.version}</span></p>`).join('') : '<p class="muted">Nothing is approved yet. Open a draft in the topic and choose <strong>Approve for publishing</strong>.</p><a class="btn" href="#topic">Open topic</a>'}
      </section>
      <section class="panel"><h2>Schedule an approved piece</h2>
        <form data-form="schedule" class="form">
          <label>Approved draft<select name="draft" ${ready.length ? '' : 'disabled'}>${ready.length ? ready.map(d => `<option value="${d.id}">${esc(d.title)} (${FORMAT[d.format]})</option>`).join('') : '<option>Approve a draft first</option>'}</select></label>
          <label>Channel<select name="channel"><option>LinkedIn</option><option>Buffer</option><option>Manual / newsletter / website</option></select></label>
          <label>Planned release · your local time<input type="datetime-local" name="when" required></label>
          <button class="btn primary" ${ready.length ? '' : 'disabled'}>Add to queue</button>
          <p class="hint">Nothing is sent from this demo. Queued releases are simulated.</p>
        </form>
      </section>
    </div>
    <section class="panel mt"><h2>Your release queue</h2>
      ${state.queue.length ? state.queue.map((q, i) => `<article class="focus"><div><p><strong>${esc(q.title)}</strong></p><p class="muted small">${esc(q.channel)} · ${new Date(q.when).toLocaleString()} · ${q.status}</p></div>${q.status === 'Scheduled (simulated)' ? `<div class="row-btns"><button class="btn small" data-action="mark-published" data-id="${i}">Mark published</button><button class="btn small" data-action="cancel-release" data-id="${i}">Cancel release</button></div>` : ''}</article>`).join('') : '<p class="muted">No releases planned yet.</p>'}
    </section>
    <section class="panel mt"><div class="split"><div><p class="eyebrow">Published · ${esc(published.channel)} · ${esc(published.date)}</p><h2>${esc(published.title)}</h2></div><span class="pill pill-live">Published</span></div>
      <p class="muted">Record what happened so future ideas build on what landed.</p>
      <form data-form="results" class="form inline">
        ${[['impressions', 'Impressions'], ['reactions', 'Reactions'], ['comments', 'Comments'], ['leads', 'Conversations started']].map(([k, l]) => `<label>${l}<input type="number" min="0" name="${k}" value="${esc(r[k])}" placeholder="0"></label>`).join('')}
        <button class="btn">Save results</button>
      </form>
      ${state.resultsSaved ? `<p class="ok small">Results saved for this piece.</p>` : ''}
      <button class="btn primary" data-action="ideas" ${state.busy === 'ideas' ? 'disabled' : ''}>${state.busy === 'ideas' ? 'Finding ideas…' : 'Find follow-up ideas'}</button>
      ${state.ideas ? `<div class="mt">${published.ideas.map(i => `<article class="card"><p><strong>${esc(i.title)}</strong></p><p class="muted small">${esc(i.why)}</p></article>`).join('')}<p class="hint"><em>Prepared ideas for this fictional post.</em></p></div>` : ''}
    </section>`;
}

// ---------- Personas ----------
export function personasPage(state) {
  return head('Persona Manager', 'Reader personas', 'Readers who react to drafts and argue with them in the Readers tab.') +
    `<div class="grid-2">
      <section class="panel"><h2>New persona</h2>
        <form data-form="persona" class="form">
          <label>Name<input name="name" required maxlength="40" placeholder="Facilities manager"></label>
          <label>One-line description<input name="description" required maxlength="120" placeholder="Runs maintenance for 12 commercial buildings"></label>
          <label>How should this persona react?<textarea name="prompt" rows="3" placeholder="Cares about uptime and budgets; distrusts vendor claims."></textarea></label>
          <button class="btn primary">Save persona</button>
        </form>
      </section>
      <section class="panel"><h2>Your personas</h2>
        ${state.customPersonas.length ? state.customPersonas.map((p, i) => `<article class="focus"><div><p><strong>${esc(p.label)}</strong></p><p class="muted small">${esc(p.description)}</p></div><button class="btn small" data-action="delete-persona" data-id="${i}">Delete</button></article>`).join('') : '<p class="muted">None yet. Saved personas appear in the draft\'s Readers tab.</p>'}
        <h2 class="mt">Built-in personas</h2>
        ${personas.map(p => `<article class="focus"><div><p><strong>${esc(p.label)}</strong></p><p class="muted small">${esc(p.description)}</p></div></article>`).join('')}
      </section>
    </div>`;
}

// ---------- Creative Studio ----------
function wrap(text, max) {
  const lines = []; let line = '';
  for (const w of text.split(/\s+/)) { if ((line + ' ' + w).trim().length > max) { lines.push(line.trim()); line = w; } else line += ' ' + w; }
  if (line.trim()) lines.push(line.trim());
  return lines;
}
export function makeAsset(type, draft) {
  const title = draft?.title ?? topic.title;
  const firstSentence = (draft?.body ?? brief.thesis).split(/(?<=[.!?])\s/)[0];
  if (type === 'quote') {
    const lines = wrap(firstSentence, 34);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1080" role="img" aria-label="Quote card"><rect width="1080" height="1080" fill="#f8fafc"/><rect x="60" y="60" width="960" height="960" rx="36" fill="#fff" stroke="#e2e8f0" stroke-width="4"/><text x="120" y="250" font-family="Georgia,serif" font-size="180" fill="#0f172a">“</text>${lines.map((l, i) => `<text x="120" y="${380 + i * 70}" font-family="system-ui,sans-serif" font-size="54" font-weight="700" fill="#0f172a">${esc(l)}</text>`).join('')}<text x="120" y="${470 + lines.length * 70}" font-family="system-ui,sans-serif" font-size="34" fill="#64748b">${esc(founder.name)} · ${esc(founder.company)}</text></svg>`;
  }
  if (type === 'diagram') {
    const tiers = [['Essential', 'Equipment under 8 years', '#dcfce7'], ['Standard', '8 to 15 years', '#fef3c7'], ['Priority', 'Over 15 years or high runtime', '#fee2e2']];
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 627" role="img" aria-label="Three risk tiers"><rect width="1200" height="627" fill="#fff"/><text x="60" y="90" font-family="system-ui,sans-serif" font-size="44" font-weight="800" fill="#0f172a">Three plans, priced by risk</text>${tiers.map(([n, d, c], i) => `<rect x="${60 + i * 370}" y="160" width="340" height="340" rx="24" fill="${c}"/><text x="${90 + i * 370}" y="240" font-family="system-ui,sans-serif" font-size="40" font-weight="800" fill="#0f172a">${n}</text>${wrap(d, 18).map((l, j) => `<text x="${90 + i * 370}" y="${300 + j * 40}" font-family="system-ui,sans-serif" font-size="30" fill="#334155">${esc(l)}</text>`).join('')}<text x="${90 + i * 370}" y="470" font-family="system-ui,sans-serif" font-size="28" fill="#64748b">Risk ${'●'.repeat(i + 1)}${'○'.repeat(2 - i)}</text>`).join('')}<text x="60" y="580" font-family="system-ui,sans-serif" font-size="24" fill="#64748b">${esc(founder.company)} · illustrative tiers</text></svg>`;
  }
  const lines = wrap(title, 26);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 627" role="img" aria-label="Cover image"><rect width="1200" height="627" fill="#0f172a"/><rect x="60" y="60" width="12" height="${lines.length * 76 + 20}" fill="#fcd34d"/>${lines.map((l, i) => `<text x="100" y="${130 + i * 76}" font-family="system-ui,sans-serif" font-size="64" font-weight="800" fill="#fff">${esc(l)}</text>`).join('')}<text x="100" y="560" font-family="system-ui,sans-serif" font-size="30" fill="#cbd5e1">${esc(founder.name)} · ${esc(founder.company)}</text></svg>`;
}
export function creative(state) {
  const drafts = state.drafts.filter(d => d.status !== 'rejected');
  return head('Creative Studio', 'Visual assets', 'Covers, diagrams and quote cards for a piece. Drawn in your browser from the draft; no image AI.') +
    `<div class="grid-2">
      <section class="panel"><form data-form="asset" class="form">
        <label>Asset type<select name="type">${[['cover', 'Cover image'], ['quote', 'Quote card'], ['diagram', 'Tier diagram']].map(([v, l]) => `<option value="${v}" ${state.asset.type === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
        <label>Draft context<select name="draft">${drafts.length ? drafts.map(d => `<option value="${d.id}" ${state.asset.draft === d.id ? 'selected' : ''}>${esc(d.title)} (v${d.version})</option>`).join('') : '<option value="">The topic thesis (no drafts yet)</option>'}</select></label>
        <button class="btn primary">Generate</button>
      </form></section>
      <section class="panel"><h2>Preview</h2>${state.asset.svg ? `<div class="asset">${state.asset.svg}</div><button class="btn" data-action="download-asset">Download SVG</button>` : '<p class="muted">Select an asset type and click Generate.</p>'}</section>
    </div>`;
}

// ---------- Memory Vault ----------
export function documents(state) {
  return [
    ...research.map(r => ({ kind: 'Research', title: r.source, text: r.claim })),
    ...interview.map(i => ({ kind: 'Interview', title: i.q, text: i.a })),
    ...beliefs.map(b => ({ kind: b.core ? 'Core belief' : 'Belief', title: topic.title, text: b.text })),
    { kind: 'Argument', title: 'Approved brief', text: `${brief.thesis} ${brief.evidence}` },
    { kind: 'Founder profile', title: founder.name, text: `${founder.expertise} ${founder.voice}` },
    ...state.drafts.map(d => ({ kind: `Draft v${d.version}`, title: d.title, text: d.body })),
  ];
}
export function memory(state) {
  const q = state.memoryQuery.trim().toLowerCase(), terms = q.split(/\s+/).filter(Boolean);
  const docs = documents(state), hits = terms.length ? docs.filter(d => terms.every(t => (d.title + ' ' + d.text).toLowerCase().includes(t))) : docs;
  const mark = t => { let s = esc(t.length > 260 ? t.slice(0, 257) + '…' : t); for (const term of terms) s = s.replace(new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), m => `<mark>${m}</mark>`); return s; };
  return head('Memory Vault', 'Knowledge base', 'Everything the writer can draw on for this topic. Drafts join as you write them.') +
    `<section class="panel"><form data-form="memory" class="search"><input name="q" aria-label="Search the knowledge base" placeholder="Search, e.g. renewals or 15 years" value="${esc(state.memoryQuery)}"><button class="btn primary">Search</button></form>
      <p class="hint">${terms.length ? `${hits.length} of ${docs.length} documents match` : `${docs.length} documents`}. Keyword search in your browser; the private app also uses semantic search.</p>
      ${hits.map(d => `<article class="row"><span class="eyebrow">${esc(d.kind)}</span><p><strong>${mark(d.title)}</strong></p><p class="small">${mark(d.text)}</p></article>`).join('') || '<p class="muted">No matches.</p>'}
    </section>`;
}

// ---------- Agent activity ----------
export function activity(state) {
  const count = { Researcher: 'Research runs', Interviewer: 'Interview sessions', Writer: 'Drafts written', Editor: 'Drafts scored', Readers: 'Objection runs' };
  const n = a => state.events.filter(e => e.agent === a).length;
  return head('Agent activity', 'Pipeline', 'What each agent has done in this demo session. Actions you take add entries here.') +
    `<div class="agents">${Object.entries(count).map(([a, l]) => `<section class="panel"><p class="eyebrow">${a}</p><p class="big">${n(a)}</p><p class="muted small">${l}</p></section>`).join('')}</div>
    <section class="panel mt"><h2>Activity log</h2>${[...state.events].reverse().map(e => `<article class="row"><span class="eyebrow">${esc(e.agent)} · ${new Date(e.at).toLocaleTimeString()}</span><p>${esc(e.text)}</p></article>`).join('')}</section>`;
}

// ---------- Connections ----------
export function connections() {
  return head('Connections', 'Connections & tokens', 'Generation providers and publishing channels. All are switched off in this demo.') +
    `<section class="panel">${providers.map(p => `<article class="focus"><div><p><strong>${esc(p.name)}</strong></p><p class="muted small">${esc(p.use)}</p></div><span class="pill pill-off">Disabled in demo</span></article>`).join('')}
      <p class="hint">In the private app, keys stay on the local machine, and a saved key does not prove access, credit or model availability.</p></section>`;
}
