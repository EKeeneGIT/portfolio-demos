import { founder, topic, research, interview, beliefs, brief, drafts as prepared, reviewLog, personas, objections } from './content.js';
import { checkVoice, initial, makeDraft, pieces, current, words, saveEdit, restore, applyEdit } from './model.js';
import { NAV, today, publishing, personasPage, creative, makeAsset, memory, activity, connections } from './pages.js';

let state = initial();
let ui = { thesis: false, mode: 'read', editTitle: '', editBody: '', confirming: false, busy: '', streamText: '', note: '' };
const $ = id => document.getElementById(id);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const FORMAT = { linkedin: 'LinkedIn post', newsletter: 'Newsletter' };
const STATUS = { draft: ['Draft', 'pill-wait'], in_review: ['In review', 'pill-wait'], approved: ['Approved', 'pill-ok'], rejected: ['Set aside', 'pill-off'], published: ['Published', 'pill-live'] };
const route = () => location.hash.slice(1) || 'today';
const log = (agent, text) => state.events.push({ agent, text, at: new Date().toISOString() });
const paras = body => body.split(/\n\s*\n/).map(p => `<p>${esc(p.trim())}</p>`).join('');
const pill = s => `<span class="pill ${STATUS[s][1]}">${STATUS[s][0]}</span>`;

function say(msg) { $('feedback').textContent = msg; }

// ---------- Topic header ----------
function steps() {
  const live = pieces(state).filter(g => g[0].status !== 'rejected');
  const approved = live.filter(g => g[0].status === 'approved' || g[0].status === 'published').length;
  return [
    ['research', 'Research', 'done', `${research.length} sources`],
    ['interview', 'Interview', 'done', '1 session'],
    ['beliefs', 'Beliefs', 'done', `${beliefs.length} · 1 core`],
    ['argument', 'Argument', state.argumentApproved ? 'done' : 'attention', state.argumentApproved ? 'Approved' : 'Not approved'],
    ['drafts', 'Drafts', approved ? 'done' : live.length ? 'attention' : 'todo', live.length ? `${live.length} piece${live.length > 1 ? 's' : ''} · ${approved} approved` : 'None yet'],
  ];
}
function next() {
  const live = pieces(state).map(g => g[0]).filter(d => d.status !== 'rejected');
  if (!state.argumentApproved) return ['Approve your argument so the writer can draft from it.', 'Review argument', 'tab:argument'];
  const ok = live.find(d => d.status === 'approved');
  if (ok) return [`"${ok.title}" is approved and ready to schedule.`, 'Open Publishing', 'publishing'];
  if (!live.length) return ['Your argument is approved. Write the first piece.', 'Write a draft', 'tab:drafts'];
  const best = [...live].sort((a, b) => checkVoice(a.body, a.format).length - checkVoice(b.body, b.format).length || b.version - a.version)[0];
  const clean = !checkVoice(best.body, best.format).length;
  return [`Read and approve "${best.title}"${clean ? '. It passes the style check.' : '. The style check found AI tells; try a full review.'}`, 'Open it', 'open:' + best.id];
}
function header() {
  const [text, label, act] = next();
  return `<header class="panel topic-head">
    <p class="eyebrow">Topic</p><h1>${esc(topic.title)}</h1>
    <p class="thesis ${ui.thesis ? 'open' : ''}">${esc(topic.thesis)}</p>
    <button class="link" data-action="thesis">${ui.thesis ? 'Hide thesis' : 'Full thesis'}</button>
    <div class="steps" role="tablist" aria-label="Topic steps">${steps().map(([id, label, tone, detail]) =>
      `<button role="tab" aria-selected="${state.tab === id}" class="step ${tone} ${state.tab === id ? 'on' : ''}" data-action="tab" data-id="${id}"><strong><span aria-hidden="true">${tone === 'done' ? '✓' : tone === 'attention' ? '!' : '○'}</span> ${label}</strong><small>${detail}</small></button>`).join('')}</div>
    <div class="next"><p><strong>Next:</strong> ${esc(text)}</p><button class="btn primary" data-action="next" data-id="${act}">${label}</button></div>
  </header>`;
}

// ---------- Simple steps ----------
const tabViews = {
  research: () => `<section class="panel"><h2>Research brief</h2><p class="muted">Source-linked claims gathered for this topic. Fictional sources.</p>${research.map(r => `<article class="row"><span class="eyebrow">${esc(r.kind)}</span><p>${esc(r.claim)}</p><small class="muted">${esc(r.source)}</small></article>`).join('')}</section>`,
  interview: () => `<section class="panel"><h2>Interview</h2><p class="muted">The founder answers questions; beliefs are extracted from the answers.</p>${interview.map(i => `<article class="row"><p><strong>${esc(i.q)}</strong></p><p>${esc(i.a)}</p></article>`).join('')}</section>`,
  beliefs: () => `<section class="panel"><h2>Beliefs</h2><p class="muted">One core belief anchors the argument; the rest support it.</p><ul class="beliefs">${beliefs.map(b => `<li>${b.core ? '<span class="pill pill-ok">Core</span> ' : ''}${esc(b.text)}</li>`).join('')}</ul></section>`,
  argument: () => `<section class="panel"><div class="split"><div><p class="eyebrow">Direction before drafting</p><h2>What are you really arguing?</h2></div>${state.argumentApproved ? '<span class="pill pill-ok">Approved direction</span>' : '<span class="pill pill-wait">Needs your approval</span>'}</div>
    <p class="muted">Built from the research, interview and beliefs. The writer can't draft until the founder approves this.</p>
    ${Object.entries({ Thesis: brief.thesis, Reader: brief.reader, Evidence: brief.evidence, Outline: brief.outline }).map(([k, v]) => `<div class="field"><span>${k}</span><p>${esc(v).replace(/\n/g, '<br>')}</p></div>`).join('')}
    ${state.argumentApproved ? '<button class="btn" data-action="tab" data-id="drafts">Go to drafts</button>' : '<button class="btn primary" data-action="approve-argument">Approve direction</button>'}</section>`,
};

// ---------- Drafts studio ----------
function piecesColumn() {
  const groups = pieces(state), live = groups.filter(g => g[0].status !== 'rejected'), aside = groups.filter(g => g[0].status === 'rejected');
  const sel = current(state);
  const item = g => {
    const d = g[0], on = sel && sel.piece === d.piece;
    return `<div class="piece ${on ? 'on' : ''}"><button data-action="open" data-id="${d.id}" ${on ? 'aria-current="true"' : ''}><strong>${esc(d.title)}</strong><small>${pill(d.status)} ${FORMAT[d.format]}${g.length > 1 ? ` · ${g.length} versions` : ''}</small></button>
      ${on && g.length > 1 ? `<div class="chips">${g.map(v => `<button class="chip ${v.id === sel.id ? 'on' : ''}" aria-pressed="${v.id === sel.id}" data-action="open" data-id="${v.id}">v${v.version}</button>`).join('')}</div>` : ''}</div>`;
  };
  const written = state.drafts.some(d => d.key === 'v1');
  return `<aside class="panel col-pieces" aria-label="Pieces">
    <p class="eyebrow">New piece</p>
    <select aria-label="Format for the new piece" disabled><option>LinkedIn post</option></select>
    <button class="btn primary wide" data-action="write" ${!state.argumentApproved || written || ui.busy ? 'disabled' : ''}>${ui.busy === 'write' ? 'Writing…' : 'Write draft'}</button>
    ${!state.argumentApproved ? '<button class="link" data-action="tab" data-id="argument">Approve your argument first →</button>' : written ? '<small class="muted">This demo has one prepared first draft. Revise it, or adapt it once approved.</small>' : ''}
    ${groups.length ? `<p class="eyebrow mt">Pieces · ${live.length}</p>${live.map(item).join('')}${aside.length ? `<details ${aside.some(g => g.some(v => v.id === state.selected)) ? 'open' : ''}><summary class="eyebrow">Set aside · ${aside.length}</summary>${aside.map(item).join('')}</details>` : ''}` : ''}
  </aside>`;
}

function editor(d) {
  const issuesLive = ui.mode === 'edit' ? checkVoice(ui.editBody, d.format) : null;
  const dirty = ui.mode === 'edit' && (ui.editBody !== d.body || ui.editTitle !== d.title);
  const canApprove = (d.status === 'draft' || d.status === 'in_review') && !dirty;
  return `<section class="panel col-draft" aria-label="Draft">
    <div class="bar"><p class="meta">${pill(d.status)} ${FORMAT[d.format]} · v${d.version} · ${words(ui.mode === 'edit' ? ui.editBody : d.body)} words · ${dirty ? '<strong class="warn">Unsaved changes</strong>' : 'Saved'}</p>
      <div class="actions"><div class="toggle" role="group" aria-label="View">${['read', 'edit'].map(m => `<button aria-pressed="${ui.mode === m}" data-action="mode" data-id="${m}">${m === 'read' ? 'Read' : 'Edit'}</button>`).join('')}</div>
      ${dirty ? '<button class="btn primary small" data-action="save">Save</button><button class="btn small" data-action="discard">Discard</button>' : ''}
      <button class="btn small" data-action="copy">Copy</button>
      ${d.status !== 'rejected' && !dirty ? '<button class="btn small" data-action="set-aside">Set aside</button>' : ''}</div></div>
    ${d.status === 'rejected' ? '<div class="banner grey"><p>This piece is set aside.</p><button class="btn small" data-action="restore-piece">Restore to drafts</button></div>' : ''}
    ${canApprove && d.status !== 'rejected' ? (ui.confirming
      ? `<div class="banner green"><p><strong>Approve "${esc(d.title)}"?</strong> You stand behind every claim in it. Editing it later clears the approval.</p><div><button class="btn primary small" data-action="approve">Yes, approve</button> <button class="btn small" data-action="confirm-cancel">Not yet</button></div></div>`
      : '<div class="banner green"><p>Happy with it? Approve it to schedule it.</p><button class="btn primary small" data-action="confirm">Approve for publishing</button></div>') : ''}
    ${d.status === 'approved' ? '<div class="banner green"><p><strong>Approved and ready to publish.</strong></p><button class="btn primary small" data-action="next" data-id="publishing">Schedule in Publishing →</button></div>' : ''}
    ${ui.mode === 'edit'
      ? `<input class="title-input" aria-label="Title" data-bind="editTitle" value="${esc(ui.editTitle)}"><textarea aria-label="Draft text" data-bind="editBody" rows="18">${esc(ui.editBody)}</textarea>
         <p class="live-check ${issuesLive.length ? 'warn' : 'ok'}">${issuesLive.length ? `Style check: ${issuesLive.length} AI tell${issuesLive.length > 1 ? 's' : ''} in your edit · ${esc(issuesLive.map(i => i.message).join(' · '))}` : '✓ Style check clean as you type. Try adding "Here\'s the thing." or "move the needle".'}</p>`
      : `<h2 class="draft-title">${esc(d.title)}</h2><div class="prose">${paras(d.body)}</div>`}
  </section>`;
}

function reviewTool(d) {
  const issues = checkVoice(d.body, d.format);
  const s = d.scores;
  return `<div class="tool">
    <div class="two-btn"><button class="btn" data-action="quick-score" ${ui.busy ? 'disabled' : ''}>${ui.busy === 'score' ? 'Scoring…' : 'Quick score'}</button><button class="btn primary" data-action="full-review" ${ui.busy ? 'disabled' : ''}>${ui.busy === 'review' ? 'Reviewing…' : 'Full review'}</button></div>
    <p class="hint">Full review runs a reviewer panel and editor, and may revise the draft to fix what they find. <em>Prepared example.</em></p>
    ${state.reviewLog.length ? `<details open class="log"><summary>${ui.busy === 'review' ? 'Review in progress' : 'Last review'}</summary>${state.reviewLog.map(l => `<p>${esc(l).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')}</p>`).join('')}</details>` : ''}
    ${s ? `<div class="scores">${[['Originality', s.originality], ['Accuracy', s.accuracy], ['Voice', s.voice], ['POV', s.pov]].map(([k, v]) => `<div><strong>${v}</strong><small>${k}</small></div>`).join('')}</div>` : ''}
    ${issues.length ? `<div class="banner amber block"><p class="small-title">Style check · ${issues.length} AI tell${issues.length > 1 ? 's' : ''}</p><ul>${issues.map(i => `<li>${esc(i.message)}: <q>${esc(i.excerpt)}</q></li>`).join('')}</ul><small>This check is deterministic and runs live in your browser.</small></div>` : '<p class="ok">✓ Style check clean</p>'}
    ${d.notes ? `<div><p class="small-title">Editor notes</p><p>${esc(d.notes)}</p></div>` : ''}
  </div>`;
}

function readersTool(d) {
  const res = state.objections;
  return `<div class="tool">
    <p class="hint">Pick up to four readers. Each says what they'd argue and which edits would answer them. Edits never invent evidence; they leave a placeholder.</p>
    <div class="pills" role="group" aria-label="Readers">${[...personas, ...state.customPersonas].map(p => `<button class="pill-btn ${state.chosen.includes(p.id) ? 'on' : ''}" aria-pressed="${state.chosen.includes(p.id)}" title="${esc(p.description)}" data-action="persona" data-id="${p.id}">${esc(p.label)}</button>`).join('')}</div>
    <button class="btn primary wide" data-action="objections" ${ui.busy || !state.chosen.length ? 'disabled' : ''}>${ui.busy === 'objections' ? `Reading as ${state.chosen.length} reader${state.chosen.length > 1 ? 's' : ''}…` : 'Find objections and fixes'}</button>
    <p class="hint"><em>Prepared reactions for this fictional draft.</em></p>
    ${res ? res.map(id => { const o = objections[id], p = [...personas, ...state.customPersonas].find(x => x.id === id); if (!o) return `<article class="card"><p class="eyebrow">${esc(p?.label ?? 'Persona')}</p><p class="muted small">In this demo, reactions are prepared only for the built-in readers. In the private app, your persona's description and instructions shape its reaction.</p></article>`; return `<article class="card"><p class="eyebrow">${esc(p.label)}</p><p><strong>${esc(o.verdict)}</strong></p>
      <p class="small-title">Their arguments</p><ul>${o.arguments.map(a => `<li>${esc(a)}</li>`).join('')}</ul>
      ${o.suggestions.map((s, i) => { const k = id + i, h = state.handled[k]; return `<div class="fix"><p><strong>${esc(s.issue)}</strong>${s.softens ? ' <span class="pill pill-wait" title="This edit hedges your position.">Softens your point</span>' : ''}</p><p class="muted"><del>${esc(s.original)}</del></p><p>${esc(s.replacement)}</p><p class="muted small">${esc(s.why)}</p>
        ${h ? `<p class="muted small">${h === 'used' ? 'Applied and saved as an edit. The previous text is in History.' : h === 'stale' ? 'That passage has changed, so this edit no longer fits.' : 'Skipped.'}</p>` : `<div class="row-btns"><button class="btn small" data-action="use-fix" data-id="${id}" data-i="${i}">Use this</button><button class="btn small" data-action="skip-fix" data-id="${k}">Skip</button></div>`}</div>`; }).join('')}</article>`; }).join('') : ''}
  </div>`;
}

function reviseTool(d) {
  const shareable = d.status === 'approved';
  return `<div class="tool">
    <p class="small-title">Ask the writer for a new version</p>
    <textarea aria-label="What should the writer change" rows="3" data-bind="note" placeholder="Open with a real shop example">${esc(ui.note)}</textarea>
    <button class="btn wide" data-action="revise" ${ui.busy ? 'disabled' : ''}>${ui.busy === 'revise' ? 'Writing…' : 'Send to the writer'}</button>
    <p class="hint">Creates a new version of this piece, and the note is remembered for future drafts. <em>In this demo the writer returns a prepared revision of version 2.</em></p>
    <p class="small-title mt">Adapt for another channel</p>
    <div class="row-btns"><select aria-label="Channel" disabled><option>Newsletter</option></select><button class="btn" data-action="adapt" ${!shareable || ui.busy || state.drafts.some(x => x.key === 'newsletter') ? 'disabled' : ''}>Adapt</button></div>
    <p class="hint">${shareable ? 'Adaptations start from approved work and add no new claims.' : 'Approve this piece first; adaptations start from approved work.'}</p>
  </div>`;
}

function historyTool(d) {
  const group = pieces(state).find(g => g.some(v => v.id === d.id)) || [d];
  return `<div class="tool">
    ${group.length > 1 ? `<p class="small-title">Versions of this piece</p>${group.map(v => `<button class="version ${v.id === d.id ? 'on' : ''}" data-action="open" data-id="${v.id}">v${v.version} · ${STATUS[v.status][0]}${v.key === 'v1' ? ' · first draft' : v.key === 'v2' ? ' · after review' : v.key === 'v3' ? ' · after your note' : ''}</button>`).join('')}` : ''}
    <p class="small-title mt">Earlier text of v${d.version}</p>
    ${d.history.length ? d.history.map((h, i) => `<details class="card"><summary>${esc(h.reason)} · ${new Date(h.at).toLocaleTimeString()}</summary><pre>${esc(h.body)}</pre><button class="btn small" data-action="restore" data-id="${i}">Restore this text</button></details>`).join('') : '<p class="hint">No earlier edits yet. Edit and save the draft, or use a reader\'s edit, and the previous text appears here.</p>'}
  </div>`;
}

function studio() {
  const d = current(state);
  let middle, right = '';
  if (ui.busy === 'write' || ui.busy === 'revise-stream') middle = `<section class="panel col-draft" aria-live="polite"><p class="eyebrow">Writing…</p><div class="prose streaming">${paras(ui.streamText)}</div></section>`;
  else if (!d) middle = `<section class="panel col-draft empty"><p>${state.argumentApproved ? 'Write the first piece. The writer uses the research, interview and approved argument.' : 'Approve the argument, then write the first piece.'}</p></section>`;
  else {
    middle = editor(d);
    const tools = { review: reviewTool, readers: readersTool, revise: reviseTool, history: historyTool };
    right = `<aside class="panel col-tools" aria-label="Tools"><div class="tabs" role="tablist" aria-label="Draft tools">${[['review', 'Review'], ['readers', 'Readers'], ['revise', 'Revise'], ['history', 'History']].map(([id, l]) => `<button role="tab" aria-selected="${state.tool === id}" data-action="tool" data-id="${id}">${l}</button>`).join('')}</div>${tools[state.tool](d)}</aside>`;
  }
  return `<div class="studio">${piecesColumn()}${middle}${right}</div>`;
}

// ---------- Other pages ----------
const pages = {
  today: () => today(state, next()),
  publishing: () => publishing(state),
  personas: () => personasPage(state),
  creative: () => creative(state),
  memory: () => memory(state),
  activity: () => activity(state),
  connections: () => connections(),
  profile: () => `<section class="panel narrow"><p class="eyebrow">Fictional founder</p><h1>${esc(founder.name)}</h1><p class="muted">${esc(founder.role)} · ${esc(founder.company)}</p>
    ${[['Audience', founder.audience], ['Expertise', founder.expertise], ['Beliefs', founder.beliefs], ['Voice', founder.voice], ['Avoid', founder.avoid]].map(([k, v]) => `<div class="field"><span>${k}</span><p>${esc(v).replace(/\n/g, '<br>')}</p></div>`).join('')}
    <p class="hint">The writer drafts in this voice, and the style check flags quoted phrases from the avoid list.</p></section>`,
  about: () => `<section class="panel narrow"><p class="eyebrow">About this demo</p><h1>Opinion OS</h1>
    <p>Opinion OS is a private writing workspace I built to turn research, interviews and a founder's own beliefs into published points of view, with the founder approving every step.</p>
    <h2>What's real here</h2><ul><li>The workflow, review gates and drafting workspace mirror the private application.</li><li>The style check runs the same deterministic rules in your browser, including on your own edits.</li><li>Edits keep earlier text in history; editing an approved piece clears its approval.</li></ul>
    <h2>What's prepared</h2><ul><li>The founder, company, data, sources and drafts are invented.</li><li>Writing, reviews, scores and reader objections are prepared examples. No live AI, accounts or external services are connected.</li><li>Publishing is simulated: releases can be queued and marked published, but nothing is sent.</li><li>Creative assets are drawn in your browser from templates; Memory Vault search and the agent activity log are live for this session.</li></ul>
    <p><a href="https://github.com/EKeeneGIT/EKeeneGIT/blob/main/case-studies/opinion-os.md">Read the case study</a> · <a href="../">All demos</a></p></section>`,
};

// ---------- Render ----------
function render(msg = '') {
  const r = route();
  const link = (id, l) => `<a href="#${id}" ${r === id ? 'aria-current="page"' : ''}>${l}</a>`;
  const links = NAV.map(([g, items]) => `<p class="nav-group">${g}</p>${items.map(([id, l]) => link(id, l)).join('')}`).join('') +
    `<p class="nav-group">Topics</p>${link('topic', esc(topic.title))}<p class="nav-group">Demo</p>${link('about', 'About this demo')}`;
  document.querySelectorAll('nav[aria-label$="navigation"]').forEach(n => (n.innerHTML = links));
  $('view').innerHTML = pages[r] ? pages[r]() : header() + (state.tab === 'drafts' ? studio() : tabViews[state.tab]());
  $('view').className = state.tab === 'drafts' && !pages[r] ? 'wide-view' : '';
  if (msg) say(msg);
}

// ---------- Actions ----------
async function stream(text) {
  const parts = text.split(/(\s+)/);
  ui.streamText = '';
  for (let i = 0; i < parts.length; i += 6) { ui.streamText += parts.slice(i, i + 6).join(''); render(); await sleep(40); }
}
function select(id) { state.selected = id; state.objections = null; state.handled = {}; ui.mode = 'read'; ui.confirming = false; }
function addVersion(key, piece, version, format) { const d = makeDraft(key, piece, version, format); state.drafts.push(d); return d; }

const actions = {
  thesis: () => { ui.thesis = !ui.thesis; },
  tab: id => { state.tab = id; window.scrollTo(0, 0); },
  tool: id => { state.tool = id; },
  next: id => {
    if (id === 'publishing') { location.hash = 'publishing'; return; }
    const [kind, val] = id.split(':');
    if (kind === 'tab') state.tab = val;
    if (kind === 'open') { state.tab = 'drafts'; select(Number(val)); }
    if (route() !== 'topic') location.hash = 'topic';
  },
  'approve-argument': () => { state.argumentApproved = true; log('Founder', 'Approved the argument.'); say('Direction approved. The writer can now draft from it.'); },
  open: id => select(Number(id)),
  write: async () => {
    ui.busy = 'write'; state.tab = 'drafts';
    await stream(prepared.v1.body);
    const d = addVersion('v1', 1, 1); select(d.id); ui.busy = ''; state.tool = 'review';
    log('Writer', 'Wrote a first LinkedIn draft (v1) from the approved argument.');
    render('First draft saved. The style check flagged AI tells; open Review to see them.');
  },
  mode: m => { const d = current(state); ui.mode = m; if (m === 'edit') { ui.editTitle = d.title; ui.editBody = d.body; } },
  save: () => { const d = current(state); if (saveEdit(d, ui.editTitle.trim() || d.title, ui.editBody)) { ui.mode = 'read'; say('Saved. The previous text is in History, and scores and approval were cleared.'); } },
  discard: () => { ui.mode = 'read'; say('Edits discarded.'); },
  copy: async () => { try { await navigator.clipboard.writeText(current(state).body); say('Copied.'); } catch { say('Couldn\'t reach the clipboard.'); } },
  'set-aside': () => { const g = pieces(state).find(g => g.some(v => v.id === state.selected)); g[0].status = 'rejected'; say('Set aside. It\'s at the bottom of your pieces if you want it back.'); },
  'restore-piece': () => { const g = pieces(state).find(g => g.some(v => v.id === state.selected)); g[0].status = 'draft'; say('Back in your drafts.'); },
  confirm: () => { ui.confirming = true; },
  'confirm-cancel': () => { ui.confirming = false; },
  approve: () => { current(state).status = 'approved'; log('Founder', `Approved "${current(state).title}".`); ui.confirming = false; say('Approved.'); },
  'quick-score': async () => {
    const d = current(state); ui.busy = 'score'; render(); await sleep(700);
    d.scores = { ...prepared[d.key].scores }; d.notes = prepared[d.key].notes; ui.busy = ''; log('Editor', `Scored v${d.version}.`); render('Scored.');
  },
  'full-review': async () => {
    const d = current(state);
    if (d.key !== 'v1') { say('In this demo, the full review is prepared for the first draft (version 1).'); return; }
    if (state.drafts.some(x => x.key === 'v2')) { say('This draft was already reviewed; version 2 holds the result.'); return; }
    ui.busy = 'review'; state.reviewLog = [];
    for (const line of reviewLog) { state.reviewLog.push(line); render(); await sleep(650); }
    d.scores = { ...prepared.v1.scores }; d.notes = prepared.v1.notes;
    const v2 = addVersion('v2', d.piece, 2); v2.status = 'in_review'; v2.scores = { ...prepared.v2.scores }; v2.notes = prepared.v2.notes;
    ui.busy = ''; select(v2.id); log('Editor', 'Full review of v1: two rounds; the writer fixed 3 AI tells. Saved v2.'); render('Version 2 saved after review. The style check is clean.');
  },
  persona: id => { state.chosen = state.chosen.includes(id) ? state.chosen.filter(x => x !== id) : state.chosen.length >= 4 ? state.chosen : [...state.chosen, id]; },
  objections: async () => {
    ui.busy = 'objections'; state.objections = null; state.handled = {}; render(); await sleep(1400);
    ui.busy = ''; state.objections = [...state.chosen]; log('Readers', `${state.chosen.length} reader${state.chosen.length > 1 ? 's' : ''} argued with v${current(state).version}.`); render(current(state).key === 'v1' ? 'These reactions were prepared for the reviewed version; some edits may not fit version 1.' : 'Readers responded.');
  },
  'use-fix': (id, el) => {
    const d = current(state), s = objections[id].suggestions[Number(el.dataset.i)], k = id + el.dataset.i;
    const body = applyEdit(d.body, s.original, s.replacement);
    if (body == null) { state.handled[k] = 'stale'; return; }
    saveEdit(d, d.title, body); state.handled[k] = 'used';
    (d.fixes ||= []).push(s);
  },
  'skip-fix': k => { state.handled[k] = 'skipped'; },
  revise: async () => {
    const d = current(state);
    if (state.drafts.some(x => x.key === 'v3')) { say('This demo has one prepared revision, already saved as version 3.'); return; }
    if (d.key !== 'v2') { say('In this demo, the prepared revision starts from version 2. Run a full review on version 1 first.'); return; }
    ui.busy = 'revise-stream'; await stream(prepared.v3.body);
    const v3 = addVersion('v3', d.piece, 3);
    // Reader edits accepted on version 2 carry into the revision.
    for (const f of d.fixes || []) v3.body = applyEdit(v3.body, f.original, f.replacement) ?? v3.body;
    ui.busy = ''; ui.note = ''; select(v3.id); log('Writer', 'Revised v2 from your note. Saved v3.'); render('Version 3 saved.');
  },
  adapt: async () => {
    ui.busy = 'write'; await stream(prepared.newsletter.body);
    const n = addVersion('newsletter', 99, 1, 'newsletter'); ui.busy = ''; log('Writer', 'Adapted the approved post into a newsletter.'); select(n.id); render('Newsletter draft created from the approved post.');
  },
  'mark-published': i => { const q = state.queue[Number(i)]; q.status = 'Published (simulated)'; const d = state.drafts.find(x => x.id === q.draft); if (d) d.status = 'published'; log('Founder', `Marked "${q.title}" published.`); say('Marked as published. Nothing was actually posted.'); },
  'cancel-release': i => { state.queue.splice(Number(i), 1); say('Release cancelled.'); },
  ideas: async () => { state.busy = 'ideas'; render(); await sleep(1200); state.busy = ''; state.ideas = true; render('Follow-up ideas ready.'); },
  'delete-persona': i => { const [p] = state.customPersonas.splice(Number(i), 1); state.chosen = state.chosen.filter(x => x !== p.id); say('Persona deleted.'); },
  'download-asset': () => {
    const url = URL.createObjectURL(new Blob([state.asset.svg], { type: 'image/svg+xml' }));
    const link = Object.assign(document.createElement('a'), { href: url, download: `opinion-os-${state.asset.type}.svg` });
    document.body.appendChild(link); link.click(); link.remove(); URL.revokeObjectURL(url);
  },
  restore: i => { restore(current(state), Number(i)); say('Earlier text restored. The replaced text is kept in History.'); },
};

$('view').addEventListener('click', async e => {
  const b = e.target.closest('[data-action]');
  if (!b || b.disabled) return;
  const result = actions[b.dataset.action]?.(b.dataset.id, b);
  render();
  if (result instanceof Promise) await result;
});
$('view').addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target, d = Object.fromEntries(new FormData(f));
  if (f.dataset.form === 'schedule') {
    const draft = state.drafts.find(x => x.id === Number(d.draft));
    if (!draft) return;
    state.queue.push({ draft: draft.id, title: draft.title, channel: d.channel, when: d.when, status: 'Scheduled (simulated)' });
    render('Added to the queue. Nothing is sent from this demo.');
  } else if (f.dataset.form === 'results') {
    state.results = { impressions: d.impressions, reactions: d.reactions, comments: d.comments, leads: d.leads }; state.resultsSaved = true; render('Results saved.');
  } else if (f.dataset.form === 'persona') {
    const label = d.name.trim(), description = d.description.trim();
    if (!label || !description) return;
    state.customPersonas.push({ id: 'custom-' + Date.now(), label, description, prompt: d.prompt });
    render(`Saved "${label}". It now appears in the draft's Readers tab.`);
  } else if (f.dataset.form === 'asset') {
    const draft = state.drafts.find(x => x.id === Number(d.draft)) || null;
    state.asset = { type: d.type, draft: draft?.id ?? null, svg: makeAsset(d.type, draft) };
    render('Asset generated.');
  } else if (f.dataset.form === 'memory') {
    state.memoryQuery = d.q; render();
  }
});
$('view').addEventListener('input', e => {
  const key = e.target.dataset.bind;
  if (!key) return;
  ui[key] = e.target.value;
  if (key === 'note') return;
  // Update the live style check and save state without re-rendering the field being typed in.
  const pos = [e.target.selectionStart, e.target.selectionEnd], top = e.target.scrollTop, y = window.scrollY;
  render();
  const el = document.querySelector(`[data-bind="${key}"]`);
  el.focus({ preventScroll: true }); el.setSelectionRange(...pos); el.scrollTop = top; window.scrollTo(0, y);
});
window.addEventListener('hashchange', () => { say(''); render(); $('mobile-nav').hidden = true; $('menu').setAttribute('aria-expanded', 'false'); $('menu').textContent = 'Open navigation'; $('main-content').focus(); window.scrollTo(0, 0); });
$('menu').addEventListener('click', () => { const open = $('mobile-nav').hidden; $('mobile-nav').hidden = !open; $('menu').setAttribute('aria-expanded', String(open)); $('menu').textContent = open ? 'Close navigation' : 'Open navigation'; });
$('reset').addEventListener('click', () => { state = initial(); ui = { thesis: false, mode: 'read', editTitle: '', editBody: '', confirming: false, busy: '', streamText: '', note: '' }; location.hash = 'today'; render('Demo reset.'); });
render();
