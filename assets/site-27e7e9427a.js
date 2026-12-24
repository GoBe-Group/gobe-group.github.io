'use strict';

const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const mobile = matchMedia('(max-width: 800px)');
const calm = matchMedia('(prefers-reduced-motion: reduce)');

// Type an element's words a letter at a time, as the trailer's captions do. The
// letters keep their places from the start, so nothing on the page moves, and a
// screen reader is given the whole line at once.
let typist = 0;
async function type(el, speed = 42) {
  if (calm.matches) return;
  const run = el.dataset.run = ++typist;
  const full = document.createElement('span');
  full.className = 'read';
  full.textContent = el.textContent.replace(/\s+/g, ' ').trim();
  const shown = document.createElement('span');
  shown.setAttribute('aria-hidden', 'true');
  shown.append(...el.childNodes);
  const letters = [];
  const texts = document.createTreeWalker(shown, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (texts.nextNode()) if (!texts.currentNode.parentElement.closest('.gobe')) nodes.push(texts.currentNode);
  nodes.forEach(node => {
    const line = document.createDocumentFragment();
    node.data.split(/(\s+)/).forEach(part => {
      if (!part.trim()) { if (part) line.append(' '); return; }
      const word = document.createElement('span');
      word.className = 'word';
      for (const letter of part) {
        const box = document.createElement('span');
        box.className = 'ch';
        box.textContent = letter;
        letters.push(box);
        word.append(box);
      }
      line.append(word);
    });
    node.replaceWith(line);
  });
  el.replaceChildren(full, shown);
  el.classList.remove('typed');
  el.classList.add('typing');
  let last;
  for (const letter of letters) {
    if (Number(el.dataset.run) !== run) return;
    last?.classList.remove('now');
    letter.classList.add('on', 'now');
    last = letter;
    await new Promise(done => setTimeout(done, speed));
  }
  el.classList.add('typed');
  await new Promise(done => setTimeout(done, 700));
  if (Number(el.dataset.run) !== run) return;
  last?.classList.remove('now');
}

function captions() {
  if (calm.matches || !('IntersectionObserver' in window)) return;
  const seen = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    seen.unobserve(entry.target);
    type(entry.target);
  }), {rootMargin:'0px 0px -12% 0px', threshold:.4});
  // Leave alone anything already on screen: it has been read.
  all('main h2.cap').forEach(title => { if (title.getBoundingClientRect().top > innerHeight) seen.observe(title); });
}

function navigation() {
  const button = one('.menu');
  const menu = one('#nav');
  function toggle(expanded = false) {
    button.hidden = !mobile.matches;
    button.setAttribute('aria-expanded', expanded);
    button.textContent = expanded ? 'Close' : 'Menu';
    menu.hidden = mobile.matches && !expanded;
  }
  toggle();
  mobile.addEventListener('change', () => toggle());
  button.addEventListener('click', () => toggle(menu.hidden));
  menu.addEventListener('click', () => toggle());
  document.addEventListener('click', event => {
    if (mobile.matches && (!event.target.closest('header') || event.target.closest('.papers'))) toggle();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && mobile.matches && !menu.hidden) {
      toggle();
      button.focus();
    }
  });
}

// Keep a visitor’s wallpaper in this tab only. No account or network request.
function wallpapers() {
  const picker = one('.papers');
  const paints = all('.papers button');
  function setPaper(button) {
    const paper = button.dataset.paper;
    document.body.dataset.paper = paper;
    picker.dataset.paper = paper;
    paints.forEach(option => option.setAttribute('aria-pressed', option === button));
    try { sessionStorage.setItem('gobe-paper', paper); } catch {}
  }
  let previous;
  try { previous = sessionStorage.getItem('gobe-paper'); } catch {}
  setPaper(paints.find(option => option.dataset.paper === previous) || paints[0]);
  picker.hidden = false;
  paints.forEach(button => button.addEventListener('click', () => setPaper(button)));
  document.addEventListener('click', event => {
    if (!picker.contains(event.target)) picker.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && picker.open) {
      picker.open = false;
      picker.querySelector('summary').focus();
    }
  });

}

function choices(selector, change) {
  const buttons = all(selector);
  buttons.forEach((button, index) => button.addEventListener('click', () => {
    buttons.forEach(other => other.setAttribute('aria-pressed', button === other));
    change(index, button);
  }));
}

// These small examples run entirely on this page. Reopening one keeps your picks.
function demo() {
  const apps = [
    { title:'Dinner club', style:'dinner', ask:'find a night we can all do dinner',
      labels:['Thursday','Friday','Saturday'], counts:[2,4,3], hint:'Pick a day' },
    { title:'5-a-side', style:'match', ask:'sort our team for saturday',
      labels:['Goalkeeper','Defender','Striker'], counts:[1,2,2], hint:'Choose a position' },
    { title:'Star night', style:'space', ask:'make a list for stargazing',
      labels:['Telescope','Blankets','Hot chocolate'], hint:'What can you bring?' },
  ];
  const picks = [new Set(),new Set(),new Set()];
  let started = false;
  function show(index) {
    const app = apps[index];
    const pick = picks[index];
    one('.card').className = 'card ' + app.style;
    one('.card strong').textContent = app.title;
    one('#ask').textContent = app.ask;
    if (started) type(one('#ask'), 26);
    started = true;
    all('.cast div').forEach((people,i) => { people.hidden = i !== index; });
    one('.card img').src = all('.tray img')[index].src;
    const rows = app.labels.map((label,i) => {
      const row = document.createElement('button');
      row.append(label,document.createElement('span'));
      row.onclick = () => {
        if (pick.has(i)) pick.delete(i);
        else {
          if (index !== 2) pick.clear();
          pick.add(i);
        }
        paint();
      };
      return row;
    });
    function paint() {
      rows.forEach((row, i) => {
        const active = pick.has(i);
        row.setAttribute('aria-pressed', active);
        if (index === 0) row.lastChild.textContent = (active ? '✓ ' : '') + (app.counts[i] + Number(active)) + ' free';
        if (index === 1) row.lastChild.textContent = active ? '✓ You' : app.counts[i] + ' open';
        if (index === 2) row.lastChild.textContent = active ? '✓ Me' : '+';
      });
      one('#result').textContent = !pick.size ? app.hint
        : index === 2 ? pick.size + ' of 3 covered'
        : 'Your pick: ' + app.labels[Array.from(pick)[0]];
    }
    one('.options').replaceChildren(...rows);
    paint();
  }
  choices('.tray button', show);
  show(0);

  choices('.steps button', index => {
    all('.shots .phone').forEach((shot,i) => {
      shot.setAttribute('aria-hidden', i !== index);
      shot.dataset.position = (i - index + 3) % 3;
    });
  });
  choices('.themes button', index => {
    one('.page').className = 'phone page ' + ['blue','gingham','aero','holo'][index];
  });
  const notes = ['learning to skate without the wall','trying to score with my left foot','looking for Saturn from the balcony','ranking every film we saw this year'];
  choices('.stickers button', (index,button) => {
    one('.favourite').src = button.querySelector('img').src;
    one('#status').textContent = notes[index];
  });
  choices('.collection button', (_,button) => {
    one('#prompt').textContent = button.dataset.prompt;
    type(one('#prompt'), 20);
    one('#draft').href = 'https://app.gobeapp.co.uk/?idea=' + encodeURIComponent(button.dataset.idea);
  });
}

function help() {
  const input = one('.search input');
  const status = one('#matches');
  const clear = one('#clear');
  const sections = all('.questions section');
  const questions = all('.questions details');
  const normalise = text => text.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const searchable = questions.map(question => ({
    title: normalise(question.querySelector('summary').textContent),
    full: normalise([question.closest('section').querySelector('h2').textContent,
      question.textContent, question.dataset.keywords || ''].join(' ')),
  }));
  function filter() {
    const query = normalise(input.value);
    const words = query.split(' ');
    // Prefer a direct title match, then fall back to keywords and answer text.
    const inTitle = query.length > 3 && searchable.some(item => item.title.includes(query));
    let count = 0;
    questions.forEach((question, i) => {
      const {title, full} = searchable[i];
      question.hidden = inTitle ? !title.includes(query) : !words.every(word => full.includes(word));
      if (!question.hidden) count++;
    });
    sections.forEach(section => { section.hidden = !section.querySelector('details:not([hidden])'); });
    clear.hidden = status.hidden = !query;
    status.textContent = !count ? 'No matches. Try another word or email us.'
      : count === 1 ? '1 question found' : count + ' questions found';
  }
  function reset() {
    input.value = '';
    filter();
  }
  one('.search').hidden = false;
  input.addEventListener('input', filter);
  clear.onclick = () => { reset(); input.focus(); };
  function reveal() {
    const target = document.getElementById(location.hash.slice(1));
    if (target && target.closest('.questions')) {
      reset();
      if (target.tagName === 'DETAILS') target.open = true;
      target.scrollIntoView({block:'start'});
    }
  }
  one('.help-body nav').addEventListener('click', reset);
  window.addEventListener('hashchange', reveal);
  reveal();
}

function reading() {
  const index = one('.index details');
  const links = all('.chapters a');
  const chapters = all('article section');
  const narrow = matchMedia('(max-width: 900px)');
  function resize() { index.open = !narrow.matches; }
  resize();
  narrow.addEventListener('change', resize);
  links.forEach(link => link.addEventListener('click', () => {
    if (narrow.matches) index.open = false;
  }));
  index.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      index.open = false;
      index.querySelector('summary').focus();
    }
  });
  let selected = -1, queued = false;
  function update() {
    queued = false;
    let active = 0;
    for (let i = 0; i < chapters.length; i++) {
      if (chapters[i].getBoundingClientRect().top <= 120) active = i;
      else break;
    }
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) active = links.length - 1;
    if (active === selected) return;
    links[selected]?.removeAttribute('aria-current');
    selected = active;
    const link = links[active];
    link.setAttribute('aria-current','location');
    const container = link.parentElement;
    if (narrow.matches || !index.open || container.matches(':hover, :focus-within')) return;
    const position = link.getBoundingClientRect().top - container.getBoundingClientRect().top;
    if (position < 0 || position + link.offsetHeight > container.clientHeight) {
      container.scrollTop += position - container.clientHeight / 3;
    }
  }
  function queue() {
    if (!queued) { queued = true; requestAnimationFrame(update); }
  }
  window.addEventListener('scroll',queue,{passive:true});
  window.addEventListener('resize',queue);
  update();
}

navigation();
wallpapers();
captions();
if (one('.demo')) demo();
if (one('.questions')) help();
if (one('.reading')) reading();
