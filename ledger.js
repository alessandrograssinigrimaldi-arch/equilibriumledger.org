document.querySelectorAll('[data-rail]').forEach(controls => {
  const rail = document.getElementById(controls.dataset.rail);
  const [back, forward] = controls.querySelectorAll('button');
  const update = () => {
    controls.hidden = rail.scrollWidth <= rail.clientWidth + 2;
    back.disabled = rail.scrollLeft < 2;
    forward.disabled = rail.scrollWidth - rail.clientWidth - rail.scrollLeft < 3;
  };
  [back, forward].forEach((button,i) => button.addEventListener('click', () => {
    const width = rail.firstElementChild.getBoundingClientRect().width + parseFloat(getComputedStyle(rail).columnGap);
    rail.scrollBy({left:(i?1:-1)*width,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }));
  rail.addEventListener('scroll', update, {passive:true});
  new ResizeObserver(update).observe(rail);
  update();
});
const tau = document.getElementById('tau');
if (tau) {
  const graph = document.getElementById('graph');
  const change = () => {
    const t = Number(tau.value), y = day => 174-148*Math.exp(-day/t);
    const line = Array.from({length:121},(_,i)=>(i?'L':'M')+(42+i*2.96).toFixed(2)+' '+y(i/4).toFixed(2)).join(' ');
    graph.innerHTML = '<g fill="none" stroke="#bba975" opacity=".5"><path d="M42 26V174H400M42 100H400M42 26H400"/></g><path fill="#e8ca77" fill-opacity=".2" d="'+line+' L397.2 174H42Z"/><path d="'+line+'" stroke="#ffde82" stroke-width="3" fill="none"/><g fill="#ffedbc" font-family="system-ui" font-size="13"><text x="7" y="32">100</text><text x="15" y="104">50</text><text x="26" y="178">0</text><text x="39" y="198">0</text><text x="193" y="198">15 days</text><text x="348" y="198">30 days</text></g>';
    document.getElementById('tau-out').textContent=t+' days';
    document.getElementById('burden').textContent=Math.round(100*t*(1-Math.exp(-30/t)));
  };
  tau.addEventListener('input',change);change();
  const weights=[.3,.3,.2,.2];
  const score=()=>{let total=0;weights.forEach((weight,i)=>{const value=Number(document.getElementById('adi-'+i).value);document.getElementById('out-'+i).textContent=value.toFixed(1);total+=value*weight;});document.getElementById('adi-total').textContent=total.toFixed(2);};
  weights.forEach((_,i)=>document.getElementById('adi-'+i).addEventListener('input',score));score();
}
if (document.getElementById('records')) {
const search = document.getElementById('search');
const source = document.getElementById('source');
const catalogue = document.getElementById('records');
const entries = Array.from(catalogue.children);
const normalise = value => value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’']/g, '');
const keywords = entries.map(entry => normalise(entry.textContent + ' ' + (entry.dataset.keywords || '')));
const previous = document.getElementById('previous');
const next = document.getElementById('next');
const count = document.getElementById('count');
const pageSize = 12;
let page = 0;
function display() {
  const terms = normalise(search.value.trim()).split(/\s+/);
  const matches = entries.filter((entry, index) =>
    (!source.value || entry.dataset.kind === source.value) &&
    terms.every(term => keywords[index].includes(term))
  );
  const from = page * pageSize;
  const visible = new Set(matches.slice(from, from + pageSize));
  entries.forEach(entry => { entry.hidden = !visible.has(entry); });
  count.textContent = matches.length ? 'Showing ' + (from + 1) + ' to ' + Math.min(from + pageSize, matches.length) + ' of ' + matches.length + ' records' : 'No matching records. Try another title or clear the filters.';
  previous.disabled = page === 0;
  next.disabled = from + pageSize >= matches.length;
  document.getElementById('pages').hidden = matches.length <= pageSize;
}
function filter() { page = 0; display(); }
search.addEventListener('input', filter);
source.addEventListener('change', filter);
document.getElementById('clear').addEventListener('click', () => { search.value = ''; source.value = ''; filter(); search.focus(); });
function turn(step) { page += step; display(); count.focus(); }
previous.addEventListener('click', () => turn(-1));
next.addEventListener('click', () => turn(1));
catalogue.addEventListener('click', async event => {
  const button = event.target.closest('button.copy');
  if (!button) return;
  const message = document.getElementById('copy-status');
  try {
    await navigator.clipboard.writeText(button.dataset.citation);
    message.textContent = 'Citation copied for ' + button.closest('li').querySelector('.name').textContent + '.';
  } catch {
    window.prompt('Select and copy this citation', button.dataset.citation);
  }
});
document.querySelectorAll('.requires-js').forEach(element => { element.hidden = false; });
display();
}
if (document.querySelector('.hero')) {
 const destinations={publications:'publications.html#catalogue',reading:'publications.html#reading',framework:'theory.html',profiles:'founder.html#profiles',philpapers:'founder.html#profiles',contact:'collaborate.html',giulia:'collaborate.html#giulia',podcast:'collaborate.html#podcast',manuscripts:'publications.html#manuscripts',featured:'#focus'};
 const target=destinations[location.hash.slice(1)];if(target)location.replace(target);
}
