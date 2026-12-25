/* What every page shares: small helpers, and the panel that opens under a plain answer. The panel runs the checks, shows
   the technical record, and below that the JSON exactly as published. */
const $ = i => document.getElementById(i);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const buttons = (id, labels, on, pick) => {
  $(id).innerHTML = labels.map((l, i) => `<button type="button" class="vh-button" data-i="${i}" aria-pressed="${on === i}">${l}</button>`).join('');
  $(id).onclick = e => {const b = e.target.closest('button'); if (b) {const i = +b.dataset.i; pick(i); $(id).querySelector(`[data-i="${i}"]`)?.focus()}};
};
const ICON = {current: 'M10 16.5l4.5 4.5L22.5 12', replaced: 'M16 9v7.5l5 3', mismatch: 'M11 11l10 10M21 11L11 21', unknown: 'M11 16h10'};
const result = (kind, title, body) => `<div class="vh-result vh-result-${kind}"><svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="16" cy="16" r="13"${kind === 'unknown' ? ' stroke-dasharray="5.2 5"' : ''}/><path d="${ICON[kind]}"/></svg><h3 class="heading-3">${title}</h3><p>${body}</p></div>`;
const MARK = '<svg viewBox="0 0 72 100" aria-hidden="true"><g transform="translate(10 5.5)"><path fill="#112f49" d="M0 9Q0 0 9 0H44Q52 0 52 9V89L26 71L0 89Z"/><path fill="#009779" d="M0 47L52 20V46L0 74Z"/><path fill="#a7e439" d="M0 47L52 20V31L0 59Z"/></g></svg>';
const sheet = (from, text) => `<div class="vh-document"><div class="vh-sheet" data-theme="light">${MARK}<p class="from">${from}</p><p class="text">${esc(text.trim())}</p></div></div>`;

const RECORDS = (() => {
const row = (ok, t, say, {url, idea, plain} = {}) => `<li class="${ok ? '' : 'no'}"><i>${ok ? '✓' : '✕'}</i><div><b>${esc(t)}${ok || plain ? '' : ': no'}</b><span>${esc(say)}${idea ? ' <span class="vh-tag vh-tag-idea">Proposal</span>' : ''}</span>${url ? `<span class="at">${esc(url.replace('https://', ''))}</span>` : ''}</div></li>`;
const lines = t => t.trim().split('\n').map(l => JSON.parse(l));

// The words on a file's button
const names = async files => {
  const orgs = await STANDINS.orgs(), many = files.filter(f => f.endsWith('doc.jsonl')).length > 1, cap = s => s[0].toUpperCase() + s.slice(1);
  return files.map(url => {
    const [, slug, ...rest] = STANDINS.file(url).split('/'), end = rest.at(-1), who = cap(orgs[slug]?.name.replace('Stand-in ', '') || 'lookalike');
    if (slug === 'copies') return 'The certificate itself';
    if (end === 'municipalities.json') return "The province's list";
    const part = {'did.jsonl': 'identity', 'whois.jsonl': 'statements'}[end];
    return part ? `${who} ${part}` : many ? `${cap(rest[0]).replaceAll('-', ' ')} history` : 'Document history';
  });
};
/* The last layer: the records as published, one file at a time. swap: files whose text was changed on purpose for a check */
const json = async (box, files, swap, alive) => {
  const all = [...new Set(files)], called = await names(all); let f = 0, n = 0;
  const draw = async focus => {
    const url = all[f], text = swap[url] || await STANDINS.raw(url); if (!alive()) return;
    const one = url.endsWith('.json'), entries = one ? [JSON.parse(text)] : lines(text);
    const about = swap[url] ? 'This is the altered file. The last entry says the certificate was renewed, which nobody signed.' : url.includes('/copies/') ? 'This is the signed credential the caregiver carries.' : one ? 'This is one signed list, with no history. Its format is a placeholder.' : 'Each file has one entry per line. Entries are spaced out here so they can be read.';
    box.innerHTML = `<h3>The JSON</h3><p>${about}</p>
      <div class="vh-row">${called.map((t, i) => `<button type="button" class="vh-button" data-f="${i}" aria-pressed="${i === f}">${esc(t)}</button>`).join('')}</div>
      ${entries.length > 1 ? `<div class="vh-row">${entries.map((_, i) => `<button type="button" class="vh-button" data-n="${i}" aria-pressed="${i === n}">Entry ${i + 1}</button>`).join('')}</div>` : ''}
      <p class="at">${esc(url)}</p><pre class="vh-code" tabindex="0" role="region" aria-label="JSON text">${esc(JSON.stringify(entries[n], null, 2))}</pre>
      <div class="vh-row"><button type="button" class="vh-button" data-copy="1">${swap[url] ? 'Copy the altered file' : 'Copy the file as published'}</button><span role="status"></span></div>`;
    if (focus) box.querySelector(focus).focus({preventScroll: true});
    box.onclick = async e => {
      const b = e.target.closest('button'); if (!b) return; e.stopPropagation();
      if (b.dataset.f) {f = +b.dataset.f; n = 0; draw(`[data-f="${f}"]`)}
      else if (b.dataset.n) {n = +b.dataset.n; draw(`[data-n="${n}"]`)}
      else {const s = box.querySelector('[role=status]'); try {await navigator.clipboard.writeText(text); s.textContent = 'Copied'} catch {s.textContent = 'Copying is blocked here'}}
    };
  };
  await draw();
};
const frame = (T, inside, files, swap, me) => {
  const open = T.dataset.json === '1', words = () => T.dataset.json === '1' ? 'Hide the JSON' : 'Show the JSON';
  T.innerHTML = `${inside}<div class="vh-row"><button type="button" class="vh-button more-json" aria-expanded="${open}">${words()}</button></div><div class="json"${open ? '' : ' hidden'}></div>`;
  const b = T.querySelector('.more-json'), box = T.querySelector('.json');
  b.onclick = () => {
    const show = box.hidden; T.dataset.json = show ? '1' : ''; box.hidden = !show; b.textContent = words(); b.setAttribute('aria-expanded', show);
    if (show) b.scrollIntoView({block: 'start', behavior: calm.matches ? 'instant' : 'smooth'});
  };
  return json(box, files, swap, () => T.run === me);
};
const failed = "<p>The records didn't load. Try reloading the page.</p>";
const begin = T => T.run = {};

/* Runs one check and fills the panel T.
   step: {copy, what, via, edit} or {org, by}. done(result) gets the outcome as soon as it's known, or null if it didn't finish. */
const check = async (T, title, step, person, done) => {
  const me = begin(T), list = [], files = [], swap = {}, add = (...a) => {list.push(row(...a)); if (a[3]?.url) files.push(a[3].url)};
  if (step.what === 'caregiver certificate') files.push(`https://vh.jordanforge.ca/stand-ins/copies/${step.copy}.json`);
  const edit = step.edit && (log => {const l = step.edit(log); swap.new = l.map(e => JSON.stringify(e) + '\n').join(''); return l});
  try {
    const r = step.org ? await STANDINS.checkVouch({...step, helper: person}, add) : await STANDINS.checkCopy({...step, edit}, add);
    if (T.run !== me) return;
    if (swap.new) swap[files[0]] = swap.new;
    const weak = VH.sigless() ? "<p>This browser can't check the signatures, so only the fingerprints and links were checked.</p>" : '';
    done?.(r);
    await frame(T, `<h3>The technical record: ${esc(title)}</h3><p><b>${esc(r.title)}.</b> ${esc(r.body)}</p>${weak}<div class="cols"><ul class="checks">${list.join('')}</ul>${r.copy ? sheet(`The copy ${person} has`, r.copy) : '<div></div>'}</div>`, files, swap, me);
  } catch (e) {if (T.run === me) {T.innerHTML = failed; done?.(null)}}
};
const profile = async (T, slug) => {
  const me = begin(T);
  try {
    const o = await STANDINS.profile(slug); if (T.run !== me) return;
    await frame(T, `<h3>The technical record for the ${esc(o.name.toLowerCase())}</h3><p>Its identity is a did:webvh identifier with a history your browser has just checked.</p><dl class="facts"><div><dt>Identity</dt><dd class="at">${esc(o.did)}</dd></div><div><dt>History</dt><dd>${o.ok ? '✓' : '✕'} ${o.entries} entries since ${o.since}, each signed and tied to the one before</dd></div><div><dt>Recognized by</dt><dd>${o.by.map(b => `${b.ok ? '✓' : '✕'} ${esc(b.name)}, for ${esc(b.what.toLowerCase())}`).join('<br>') || 'Nobody. It is a starting point'}</dd></div><div><dt>Publishes</dt><dd>${o.list.map(d => esc(d.title)).join('<br>') || 'Nothing in public'}</dd></div></dl>`,
      [o.url, o.whois, ...o.list.map(d => d.src + '/doc.jsonl')], {}, me);
  } catch (e) {if (T.run === me) T.innerHTML = failed}
};
return {check, profile, stop: begin};
})();
