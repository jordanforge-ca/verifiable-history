/* "How it's done": the guide checker and the question of which version applied on a day. */
{
const GUIDE = 'https://vh.jordanforge.ca/stand-ins/city/suite/doc.jsonl';
const alter = log => {const l = VH.clone(log); l[1].state.notes = 'Approved by the mayor'; return l};
// button, the copy, the outcome to expect, and what it means. The outcome itself comes from the checks
const CASES = [
 ['Current guide', {copy: 'suite'}, 'current', 'Genuine, current and vouched for', 'The guide and the city point to each other. The province lists the city and vouches for it.'],
 ["Sam's copy from July", {copy: 'suite-july'}, 'replaced', 'Genuine, and since replaced', 'This is the version Sam relied on in July 2025. It was replaced on September 15, and it is still the right one for an application made before then.'],
 ['Lookalike page', {copy: 'suite-lookalike'}, 'mismatch', "The city doesn't list it", 'It names the city as its publisher, and its own history is flawless. Without the link back from the city, it would have looked fine.'],
 ['Lookalike city', {copy: 'suite-city'}, 'mismatch', "The province doesn't list it", "This one made a whole identity, signed its own guide and vouched for itself. Everything agrees, except that it isn't on the province's list."],
 ['Altered history', {copy: 'suite', edit: alter}, 'mismatch', 'Someone rewrote the past', 'One line in the second entry was changed. It no longer matches its fingerprint or its signature.']];
let pick = 0;
const draw = () => {
  const [, step, kind, title, say] = CASES[pick];
  buttons('cases', CASES.map(c => c[0]), pick, i => {pick = i; draw()});
  RECORDS.check($('tech'), 'guide', {...step, what: 'guide', via: 'province'}, 'Sam', r => {
    $('verdict').innerHTML = !r ? result('unknown', "The check didn't finish", 'Try reloading the page.') : r.kind === kind ? result(kind, title, say) : result(r.kind, 'Something unexpected happened', 'The result of the checks is shown below.');
  });
};
draw();

STANDINS.log(GUIDE).then(log => {
  const DAYS = ['2025-07-08', '2025-10-20'], local = t => new Date(t).toLocaleDateString('sv-SE', {timeZone: 'America/Vancouver'});
  const all = log.filter(e => e.state.status === 'published');
  const drawDay = day => {
    buttons('days', ['July 8, 2025', 'October 20, 2025'], DAYS.indexOf(day), i => drawDay(DAYS[i]));
    $('day').value = day;
    // Published entries dated on or before that day, by Vancouver's clock
    const e = all.filter(e => local(e.versionTime) <= day).at(-1), next = e && all[all.indexOf(e) + 1];
    $('daySays').innerHTML = !e ? result('unknown', 'Nothing published yet', `The first version is dated ${STANDINS.day(all[0].versionTime)}.`)
      : result('current', `Version ${e.state.version} was in effect`, `${esc(e.state.notes)}, ${STANDINS.day(e.versionTime)}. ${next ? `Replaced on ${STANDINS.day(next.versionTime)}.` : 'Nothing newer in the record.'}`);
  };
  $('day').onchange = e => {if (e.target.value) drawDay(e.target.value)};
  drawDay(DAYS[0]);
}).catch(() => {$('daySays').innerHTML = result('unknown', "The guide's history didn't load", 'Try reloading the page.')});
}
