import { drafts, founder } from './content.js';

// ---- Style check: the same deterministic rules as the private application. ----
const LONG_FORM = new Set(['blog', 'newsletter']);
const STOCK = ['in conclusion', "in today's", "it's important to note", 'game-changer', 'game changer', 'delve', 'let that sink in', "here's the thing", 'the truth is', 'in a world where', 'buckle up', 'unlock the power', 'ever-evolving', 'fast-paced world', 'a testament to'];
const clean = s => s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"');
const clip = s => (s.length > 140 ? s.slice(0, 137).trimEnd() + '…' : s).replace(/\s+/g, ' ').trim();
const paragraphs = b => b.replace(/^(#{1,6}\s.*)$/gm, '\n$1\n').split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
const isProse = p => !/^(#|[-*+]\s|\d+[.)]\s|>|\||---)/.test(p);
const sentences = t => t.replace(/\s+/g, ' ').split(/(?<=[.!?])\s+(?=["'(\[]?[A-Z0-9])/).map(s => s.trim()).filter(Boolean);
const NEG = /\b(?:isn't|is not|wasn't|was not|aren't|are not|doesn't|don't|not about|not just|not only|not because)\b/i;
const POS_START = /^(?:it's|it is|this is|that's|that is|they're|they are|it was|because|the real|instead)\b/i;
const SAME = /\b(?:isn't|is not|wasn't|aren't|not)\b[^.!?\n]{1,80}?(?:,|;|:|—|–| - )\s*(?:but\s+)?(?:it's|it is|this is|that's|they're|it was)\b/i;

export function checkVoice(body, format, avoid = founder.avoid) {
  if (!body.trim()) return [];
  const text = clean(body), lower = text.toLowerCase(), issues = [];
  for (const p of STOCK) if (lower.includes(p)) issues.push({ message: `Stock AI phrase "${p}"`, excerpt: p });
  for (const m of clean(avoid).matchAll(/"([^"\n]{2,80})"/g)) {
    const p = m[1].trim();
    if (!/\b[XY]\b/.test(p) && lower.includes(p.toLowerCase())) issues.push({ message: `On the avoid list: "${p}"`, excerpt: p });
  }
  const paras = paragraphs(text).filter(isProse);
  for (const p of paras) {
    const s = sentences(p);
    for (let i = 0; i < s.length; i++) {
      if (SAME.test(s[i])) issues.push({ message: '"It\'s not X, it\'s Y" construction', excerpt: clip(s[i]) });
      else if (i + 1 < s.length && NEG.test(s[i]) && POS_START.test(s[i + 1]) && !NEG.test(s[i + 1]) && s[i].split(' ').length <= 18)
        issues.push({ message: '"It\'s not X, it\'s Y" construction', excerpt: clip(s[i] + ' ' + s[i + 1]) });
    }
  }
  if (paras.length >= 4) {
    const single = paras.map(p => sentences(p).length === 1 && p.split(/\s+/).length < 30);
    const limit = LONG_FORM.has(format) ? 3 : 4;
    let run = 0, worst = 0, at = 0;
    single.forEach((one, i) => { run = one ? run + 1 : 0; if (run > worst) { worst = run; at = i; } });
    const count = single.filter(Boolean).length;
    if (worst >= limit || (LONG_FORM.has(format) && count / paras.length > 0.35)) {
      const start = at - worst + 1;
      issues.push({ message: `${count} of ${paras.length} paragraphs are a single sentence` + (worst >= limit ? `, including ${worst} in a row` : ''), excerpt: clip(paras.slice(Math.max(0, start), start + 3).join(' / ')) });
    }
  }
  return issues;
}

// ---- Demo state: kept in page memory and reset on reload. ----
let nextId = 1;
const now = () => new Date().toISOString();
export function makeDraft(key, piece, version, format = 'linkedin') {
  const d = drafts[key];
  return { id: nextId++, key, piece, version, format, title: d.title, body: d.body, status: 'draft', scores: null, notes: null, created: now(), history: [] };
}

export function initial() {
  nextId = 1;
  const at = new Date().toISOString();
  return {
    argumentApproved: false, drafts: [], selected: null, tab: 'argument', tool: 'review', reviewLog: [], objections: null, chosen: ['skeptic', 'peer'], handled: {},
    queue: [], results: { impressions: '', reactions: '', comments: '', leads: '' }, resultsSaved: false, ideas: false, busy: '',
    customPersonas: [], asset: { type: 'cover', draft: null, svg: null }, memoryQuery: '',
    events: [
      { agent: 'Researcher', text: 'Gathered 3 sources for "Price maintenance plans by risk".', at },
      { agent: 'Interviewer', text: 'Interview with 3 answers; extracted 5 beliefs, 1 core.', at },
    ],
  };
}

export const pieces = state => {
  const groups = new Map();
  for (const d of state.drafts) groups.set(d.piece, [...(groups.get(d.piece) || []), d]);
  return [...groups.values()].map(g => g.sort((a, b) => b.version - a.version)).sort((a, b) => b[0].id - a[0].id);
};
export const current = state => state.drafts.find(d => d.id === state.selected) || null;
export const words = body => body.trim().split(/\s+/).filter(Boolean).length;

// Saving an edit keeps the old text in history, clears scores and approval, as in the private app.
export function saveEdit(draft, title, body) {
  if (title === draft.title && body === draft.body) return false;
  draft.history.unshift({ title: draft.title, body: draft.body, at: now(), reason: 'Edited' });
  Object.assign(draft, { title, body, status: 'draft', scores: null });
  return true;
}
export function restore(draft, index) {
  const h = draft.history[index];
  draft.history.unshift({ title: draft.title, body: draft.body, at: now(), reason: 'Replaced by a restore' });
  Object.assign(draft, { title: h.title, body: h.body, status: 'draft', scores: null });
}
export function applyEdit(body, original, replacement) {
  return body.includes(original) ? body.replace(original, replacement) : null;
}
