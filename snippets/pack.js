(() => {
  'use strict';
  const zh = document.documentElement.lang === 'zh-Hans';
  const el = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const cards = all('article');
  const filters = all('[data-filter]');
  const input = el('input[type="search"]');
  const toast = el('.toast');
  const dialog = el('dialog');
  const manual = el('textarea');
  const locale = el('#locale');
  const other = locale.getAttribute('href');
  const canonical = el('link[rel="canonical"]').href;
  let filter = 'all', timer;
  const normalize = text => text.toLowerCase().normalize('NFKC');
  const keywords = {git:'git commands 命令',prompts:'ai prompts 提示词',markdown:'markdown md'};
  const content = cards.map(card => normalize(keywords[card.dataset.type] + ' ' + ['.label','h3','pre','.note']
    .map(key => card.querySelector(key)?.textContent || '').join(' ')));

  function search() {
    const terms = normalize(input.value).trim().split(/\s+/);
    let n = 0;
    for (const btn of filters) btn.setAttribute('aria-pressed', String(btn.dataset.filter === filter));
    cards.forEach((card, i) => {
      card.hidden = (filter !== 'all' && filter !== card.dataset.type) || !terms.every(w => content[i].includes(w));
      if (!card.hidden) n++;
    });
    el('.empty').hidden = n > 0;
    el('#count').textContent = zh ? n + ' 条片段' : n + (n === 1 ? ' snippet' : ' snippets');
  }
  const reset = () => { input.value = ''; filter = 'all'; search(); };
  filters.forEach(btn => btn.addEventListener('click', () => { filter = btn.dataset.filter; search(); }));
  input.addEventListener('input', search);
  el('#reset').addEventListener('click', () => { reset(); input.focus(); });
  document.addEventListener('keydown', event => {
    if (event.ctrlKey || event.metaKey || event.altKey || dialog.open || event.isComposing) return;
    if (event.key === '/' && event.target !== input) {
      event.preventDefault();
      input.focus();
    }
    if (event.key === 'Escape' && event.target === input) {
      event.preventDefault();
      reset();
      input.blur();
    }
  });
  function expand(btn, open) {
    btn.setAttribute('aria-expanded', String(open));
    btn.closest('article').classList.toggle('open', open);
    btn.firstChild.nodeValue = open ? (zh ? '收起' : 'Show less') : (zh ? '展开全文' : 'Show full text');
  }
  all('.more').forEach(btn => btn.addEventListener('click', () => expand(btn, btn.getAttribute('aria-expanded') !== 'true')));
  function navigate() {
    const target = document.getElementById(location.hash.slice(1));
    locale.href = other + (target ? location.hash : '');
    if (target?.matches('article')) {
      if (target.hidden) reset();
      const btn = target.querySelector('.more');
      if (btn) expand(btn, true);
      target.scrollIntoView({block:'center'});
    }
    if (target?.matches('section#import')) target.querySelector('details').open = true;
  }
  window.addEventListener('hashchange', navigate);
  all('.sample[href],.how').forEach(a => a.addEventListener('click', () => {
    if (a.hash === location.hash) navigate();
  }));
  function notify(msg) {
    clearTimeout(timer);
    toast.hidden = false;
    toast.textContent = msg;
    timer = setTimeout(() => { toast.hidden = true; }, 2000);
  }
  all('.copy,.permalink').forEach(btn => btn.addEventListener('click', async () => {
    const isLink = btn.classList.contains('permalink');
    const card = isLink ? btn.closest('article') : document.getElementById(btn.dataset.copy);
    const value = isLink ? canonical + '#' + card.id : card.querySelector('pre').textContent;
    try {
      await navigator.clipboard.writeText(value);
      notify(isLink ? (zh ? '已复制片段链接' : 'Link copied') :
        (zh ? '已复制 · ' : 'Copied · ') + card.querySelector('h3').textContent);
      btn.classList.add('done');
      setTimeout(() => btn.classList.remove('done'), 1400);
    } catch {
      if (typeof dialog.showModal !== 'function') {
        window.prompt(el('#manual-title').textContent, value);
        return;
      }
      manual.value = value;
      if (!dialog.open) dialog.showModal();
      manual.focus();
      manual.select();
    }
  }));
  all('.download').forEach(link => link.addEventListener('click', () => {
    el('details').open = true;
    notify(zh ? '在片盘的齿轮菜单中选择「导入备份…」' : 'In PianPan, choose Import Backup… from the gear menu.');
  }));
  document.documentElement.classList.add('js');
  search();
  navigate();
})();
