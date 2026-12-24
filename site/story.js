/* The full stories. Each page has the parts it needs, and this fills them in. */
{
const story = document.body.dataset.story;

/* ---------- each guide is one step in a longer journey ---------- */
const JOURNEY = {
 sam: {name: 'Sam', now: 'Get the suite approved', need: ['Proof Sam owns the home', 'Floor and site plans'], get: 'Building permit', q: 'Who will live there?',
  say: "Sam is sure of this step. What follows depends on Sam's plans, and each document Sam is given along the way opens the next door.",
  ways: [['A long-term tenant', [['Inspections', 'Building permit', 'Final inspection passed'], ['Business licence', 'Final inspection passed', 'Licence to rent long term']], 'Sam welcomes a tenant.'],
   ['Family', [['Inspections', 'Building permit', 'Final inspection passed']], 'No licence needed. A cousin moves in.'],
   ['Short stays', [['Inspections', 'Building permit', 'Final inspection passed']], "Short stays are only for the home you live in yourself. Sam finds that out now, before spending anything."]],
  real: `Simplified from the <a href="https://vancouver.ca/">City of Vancouver</a>'s page on <a href="https://vancouver.ca/home-property-development/creating-a-secondary-suite.aspx">secondary suites</a>.`},
 maya: {name: 'Maya', now: 'Apply for the licence', need: ['A registered business', 'A floor plan stamped with how many people it holds'], get: 'Approval in principle', q: 'What kind of evening?',
  say: 'Two kinds of evening mean two paths. The guide lets Maya look down both before choosing.',
  ways: [['Dinner and a glass of wine', [['Final inspection', 'Approval in principle', 'Food Primary licence']], 'Maya pours the first glass.'],
   ['Dancing or an open mic night', [['Sign-off from the City of Vancouver', '', 'City sign-off'], ['Final inspection', 'Approval in principle', 'Licence that lets guests take part']], 'More steps, known from the start.']],
  real: `A Vancouver restaurant with this same licence <a href="https://globalnews.ca/news/10329719/bc-liquor-laws-dancing-fine/amp">faced a $10,000 fine or a week's suspension</a> after inspectors found people dancing. Simplified from BC's pages on <a href="https://www2.gov.bc.ca/gov/content/employment-business/business/liquor-regulation-licensing/liquor-licence-permits/liquor-resources-information/patron-participation-entertainment">dancing and open mic nights</a> and the <a href="https://www2.gov.bc.ca/gov/content/employment-business/business/liquor-regulation-licensing/liquor-licence-permits/apply-for-liquor-licence-permit/apply-for-a-food-primary-licence">Food Primary licence</a>. BC already offers some business owners a <a href="https://digital.gov.bc.ca/?p=19549">digital business card</a> they can use as proof.`},
 dana: {name: 'Dana', now: 'Ask for an assessment', need: ["Dad's agreement that Dana can arrange home care for him"], get: 'Assessment of what he needs', q: 'What matters most right now?',
  say: "No two families take the same path, and this one will change as Dad's needs do.",
  ways: [['Dad needs help each day', [['Care plan', 'Assessment', 'Agreed care plan'], ['Home support', 'Agreed care plan', 'Help with meals and bathing']], 'Dad stays home.'],
   ['Dana needs a rest', [['Care plan', 'Assessment', 'Agreed care plan'], ['A break for caregivers', 'Agreed care plan', 'Someone to step in']], 'Dana gets a weekend off, and Dad stays home.']],
  real: `Exact wording matters. A bank once turned down one Vancouver daughter's papers because they <a href="https://amp.cbc.ca/lite/story/1.1210222">"weren't explicit enough"</a>. Simplified from <a href="https://vch.ca/en/service/home-health">Vancouver Coastal Health's Home Health</a> page and BC's guide to <a href="https://www2.gov.bc.ca/gov/content/health/accessing-health-care/home-community-care/how-to-arrange-for-care">arranging care</a>. A <a href="https://www.peopleslawschool.ca/standard-representation-agreement/">representation agreement</a> lets someone help with care decisions.`}};
const j = JOURNEY[story]; let way = 0;
$('journey').innerHTML = `<p class="lead">${j.say}</p><div class="fork"><div class="here"><span>${j.name} is here</span><b>${j.now}</b><span>Brings</span><p>${j.need.join('<br>')}</p><span>Gets</span><p><i>${j.get}</i></p></div><div><h3 class="q">${j.q}</h3><div class="vh-row" id="ways"></div><ol id="path" aria-live="polite"></ol></div></div><p class="small">${j.real}</p>`;
const drawWay = () => {
  const [, steps, end] = j.ways[way];
  $('path').innerHTML = steps.map(([t, uses, gives]) => `<li><b>${t}</b><p>${uses ? `Uses <i>${uses}</i> and gives` : 'Goes in with the application and gives'} <i>${gives}</i></p></li>`).join('') + `<li class="goal"><b>${end}</b></li>`;
  buttons('ways', j.ways.map(w => w[0]), way, k => {way = k; drawWay()});
};
drawWay();

/* ---------- Sam: the guide, two lookalikes and the day the rules changed ---------- */
if (story === 'sam') {
  // button, the copy, what it found in plain words. The verdict itself comes from the checks
  const COPIES = [
   ["The City's guide", 'suite', ['This checks out', "The guide names the city, the city lists the guide, and the province lists the city. Sam can start here."]],
   ['A lookalike page', 'suite-lookalike', ["The city doesn't list it", "It uses the city's name and asks for a $450 express fee. The helper sets it aside before Sam pays anyone."]],
   ['A lookalike city', 'suite-city', ["The province doesn't list this city", "This one set up a whole identity, signed its own guide and vouched for itself. It asks for the same $450. Nobody Sam's helper already trusts has heard of it."]]];
  let pick = 0, tech = false;
  const T = $('tech');
  const draw = async () => {
    const [, copy, [title, say]] = COPIES[pick];
    buttons('copies', COPIES.map(c => c[0]), pick, i => {pick = i; draw()});
    RECORDS.check(T, 'guide', {copy, what: 'guide', via: 'province'}, 'Sam', r => {
      const fine = r && (r.kind === 'current') === !pick;
      $('plain').innerHTML = fine ? result(r.kind, title, say) : result('unknown', "The check didn't finish", 'Try reloading the page.');
      $('copy').innerHTML = r ? sheet('The page Sam was shown', r.copy.split('\n\nVerifiable history')[0].replace(/^.*\n.*\n\n/, '')).replace('- A $450 express fee, before you apply', '<mark>- A $450 express fee, before you apply</mark>') : '';
    });
  };
  $('more').onclick = () => {tech = !tech; T.hidden = !tech; $('more').textContent = tech ? 'Hide the technical record' : 'Show the technical record'; $('more').setAttribute('aria-expanded', tech)};
  draw();

  let when = 0;
  const drawWhen = () => {
    buttons('when', ["Sam's, July 2025", "The neighbour's, October 2025"], when, i => {when = i; drawWhen()});
    $('versions').innerHTML = [['Version 1', 'Building By-law 12511', 'Until September 14, 2025'], ['Version 2', 'Building By-law 14343', 'From September 15, 2025']]
      .map(([v, law, d], i) => `<li${i === when ? ' aria-current="true"' : ''}><h3 class="heading-3">${v}: ${law}</h3><p class="small">${d}${i === when ? '. In effect on the day' : ''}</p></li>`).join('');
    $('whenSays').innerHTML = when ? result('current', 'Version 2 applies', "The neighbour applied on October 20, and their helper found the new version. Same City, same guide, a different right answer.")
      : result('current', 'Version 1 applies', "Sam's complete application was in before the change. Sam's helper shows the version from that day, and the City sees the same history.");
  };
  drawWhen();
}

/* ---------- Dana: put the steps in order first ---------- */
if (story === 'dana') {
  const STEPS = ['Says what the goal is', 'Finds the guide and checks it', 'Looks at who stands behind it', 'Sends back one proof'];
  const quick = (id, texts, shown = 4) => $(id).innerHTML = texts.map((t, i) => i < shown ? `<li><h3>${STEPS[i]}</h3><p>${t}</p></li>` : '<li class="empty"><h3>?</h3></li>').join('');
  let placed = 1;
  const ORDER = [3, 1, 2], draw = () => {
    quick('order', ['"I want to help Dad stay at home. What can we get, and how?"', "The guide to Home Health, which includes home support. Genuine and current.", 'Vancouver Coastal Health runs it, and the Province names that health authority in its regulations.', "Dad has agreed that Dana can arrange home care for him, and the proof says just that. His medical history isn't part of it."], placed);
    if (placed > 3) {$('guess').innerHTML = ''; return}
    buttons('guess', ORDER.map(i => STEPS[i]), -1, i => {
      const right = ORDER[i] === placed;
      if (right) placed++;
      $('hint').textContent = placed > 3 ? "That's the pattern. You knew it before we told you." : right ? 'Yes. And then?' : ORDER[i] < placed ? 'That one is done. What comes after it?' : placed === 1 ? 'Soon. First the helper needs something it can rely on.' : 'Nearly. Would you send anything before knowing who is asking?';
      draw();
    });
    [...$('guess').children].forEach((b, i) => {b.removeAttribute('aria-pressed'); b.disabled = ORDER[i] < placed});
  };
  draw();
}
}
