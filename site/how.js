/* "How it's done": the certificate checker, and whether a certificate was good on a given day. */
{
const LOG = 'https://vh.jordanforge.ca/stand-ins/coffee-certifier/coffee-hillside/doc.jsonl';
// Someone hides the withdrawal by rewriting the last entry
const hide = log => {const l = VH.clone(log), e = l.at(-1).state; e.status = 'published'; e.notes = 'Renewed by the certifier'; return l};
const COFFEE = {what: 'certificate', via: 'plant-health'};
// button, whose copy, the check, the outcome to expect, and what it means. The outcome itself comes from the checks
const CASES = [
 ['In force', 'Maya', {...COFFEE, copy: 'maya'}, 'current', 'Genuine, current and vouched for', "The certificate and the certifier point to each other, and Costa Rica's plant health service recognizes the certifier."],
 ['Withdrawn', 'Maya', {...COFFEE, copy: 'maya-wrong'}, 'replaced', 'Genuine, and since withdrawn', 'The certifier did issue it in March, and withdrew it in October. The copy in Maya\'s hands looks the same as before.'],
 ['Withdrawal hidden', 'Maya', {...COFFEE, copy: 'maya-wrong', edit: hide}, 'mismatch', 'Someone rewrote the past', 'The last entry was changed to say "renewed". It no longer matches its fingerprint or its signature.'],
 ['Borrowed name', 'Sam', {what: 'certificate', copy: 'sam-wrong'}, 'mismatch', "The lab doesn't list it", 'It names a real lab as its publisher, and its own history is flawless. Without the link back from the lab, it would have looked fine.'],
 ['Changed number', 'Amina', {what: 'certificate', copy: 'amina-wrong'}, 'mismatch', 'This copy was changed', 'The lab tested a smaller fridge. Someone changed the model number on this copy, so its words no longer match the record.']];
let pick = 0;
const draw = () => {
  const [, person, step, kind, title, say] = CASES[pick];
  buttons('cases', CASES.map(c => c[0]), pick, i => {pick = i; draw()});
  RECORDS.check($('tech'), `${person}'s certificate`, step, person, r => {
    $('verdict').innerHTML = !r ? result('unknown', "The check didn't finish", 'Try reloading the page.') : r.kind === kind ? result(kind, title, say) : result(r.kind, 'Something unexpected happened', 'The result of the checks is shown below.');
  });
};
draw();

STANDINS.log(LOG).then(log => {
  const DAYS = ['2026-04-15', '2026-10-20'], local = t => new Date(t).toLocaleDateString('sv-SE', {timeZone: 'America/Vancouver'});
  const all = log.filter(e => e.state.status !== 'draft'), last = all.at(-1);
  const drawDay = day => {
    buttons('days', ['April 15, 2026', 'October 20, 2026'], DAYS.indexOf(day), i => drawDay(DAYS[i]));
    $('day').value = day;
    // Entries dated on or before that day, by Vancouver's clock
    const e = all.filter(e => local(e.versionTime) <= day).at(-1);
    $('daySays').innerHTML = !e ? result('unknown', 'Not issued yet', `The certificate is dated ${STANDINS.day(all[0].versionTime)}.`)
      : e.state.status === 'withdrawn' ? result('replaced', 'It had been withdrawn', `The certifier withdrew it on ${STANDINS.day(e.versionTime)}.`)
      : result('current', 'It was in force', `The certifier issued it on ${STANDINS.day(e.versionTime)}, and didn't withdraw it until ${STANDINS.day(last.versionTime)}.`);
  };
  $('day').onchange = e => {if (e.target.value) drawDay(e.target.value)};
  drawDay(DAYS[0]);
}).catch(() => {$('daySays').innerHTML = result('unknown', "The certificate's history didn't load", 'Try reloading the page.')});
}
