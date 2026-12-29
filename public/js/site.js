// Jivantta Universal website: menu, product panels, product filter, enquiry list and quote form.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const EMAIL = 'jivanttauniversal@gmail.com';

  // Menu (Products menu on computers, full menu on phones)
  const header = $('.hd');
  const menuButtons = $$('[data-menu]');
  const setMenu = (open) => {
    header.classList.toggle('mo', open);
    document.documentElement.classList.toggle('menu-open', open);
    menuButtons.forEach((b) => b.setAttribute('aria-expanded', open));
  };
  menuButtons.forEach((b) => b.addEventListener('click', () => setMenu(!header.classList.contains('mo'))));
  document.addEventListener('click', (e) => {
    if (!header.contains(e.target) || e.target.closest('.hd a')) setMenu(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !header.classList.contains('mo')) return;
    setMenu(false);
    menuButtons.find((b) => b.offsetParent)?.focus();
  });

  // Featured Products panels on the home page
  const panels = $('[data-panels]');
  if (panels) {
    const show = (n) => {
      panels.className = `ac p${n}`;
      $$('[data-panel]', panels).forEach((b) => b.setAttribute('aria-expanded', b.dataset.panel === String(n)));
    };
    $$('[data-panel]', panels).forEach((b) => b.addEventListener('click', () => show(b.dataset.panel)));
    show(0);
  }

  // Enquiry list, remembered on the visitor's own device until the quote request is sent
  const KEY = 'jivantta-enquiry';
  let chosen = [];
  const read = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      chosen = Array.isArray(saved) ? saved.filter((x) => typeof x === 'string').slice(0, 30) : [];
    } catch {
      chosen = [];
    }
  };
  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(chosen));
    } catch {
      /* private browsing */
    }
  };
  const toggle = (name) => {
    chosen = chosen.includes(name) ? chosen.filter((x) => x !== name) : [...chosen, name];
    save();
    draw();
  };
  const row = (name) => {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'rm';
    b.setAttribute('aria-label', `Remove ${name}`);
    b.innerHTML =
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      toggle(name);
    });
    li.append(name, b);
    return li;
  };
  const form = $('[data-quote]');
  function draw() {
    $$('[data-count]').forEach((x) => {
      x.textContent = chosen.length;
    });
    $$('[data-list]').forEach((x) => x.replaceChildren(...chosen.map(row)));
    $$('[data-bar], [data-box]').forEach((x) => {
      x.hidden = !chosen.length;
    });
    $$('.pc[data-name]').forEach((card) => {
      const on = chosen.includes(card.dataset.name);
      card.classList.toggle('on', on);
      $('.ad', card).setAttribute('aria-pressed', on);
    });
    if (form) {
      const box = $('[data-chosen]', form);
      box.hidden = !chosen.length;
      $('ul', box).replaceChildren(...chosen.map(row));
      form.elements.message.required = !chosen.length; // a product list is enough on its own
    }
  }
  $$('.pc[data-name]').forEach((card) => $('.ad', card).addEventListener('click', () => toggle(card.dataset.name)));
  addEventListener('storage', (e) => {
    if (e.key === KEY) {
      read();
      draw();
    }
  });
  addEventListener('pageshow', () => {
    read();
    draw();
  });

  // Portfolio filter; links such as /portfolio#coils-range open one group
  const range = $('[data-range]');
  if (range) {
    const filter = (f) => {
      range.className = `w lay f-${f}`;
      $$('[data-filter]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.filter === f));
    };
    const fromLink = () => {
      const group = location.hash.match(/^#(pipes|structures|coils|others)-range$/)?.[1];
      filter(group || 'all');
      if (group) range.scrollIntoView();
    };
    $$('[data-filter]').forEach((b) =>
      b.addEventListener('click', () => {
        filter(b.dataset.filter);
        if (range.getBoundingClientRect().top < 0) range.scrollIntoView();
      }),
    );
    addEventListener('hashchange', fromLink);
    fromLink();
  }

  // Quote form
  if (form) {
    const status = $('[data-status]', form);
    const button = $('button[type=submit]', form);
    const say = (...parts) =>
      status.replaceChildren(
        ...parts.map((t) => {
          const p = document.createElement('p');
          p.append(...[].concat(t));
          return p;
        }),
      );
    const link = (href, text) => Object.assign(document.createElement('a'), { href, textContent: text });
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (button.disabled) return;
      const data = { ...Object.fromEntries(new FormData(form)), products: chosen };
      button.disabled = true;
      say('Sending...');
      try {
        const res = await fetch('/api/quote', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
          signal: AbortSignal.timeout(20000),
        });
        if (!res.ok || !(await res.json()).ok) throw new Error(`Status ${res.status}`);
        form.reset();
        chosen = [];
        save();
        draw();
        say('Thank you. We have received your enquiry.');
      } catch {
        // Nothing typed is lost: offer the same enquiry as a ready-written email
        const text = [
          chosen.length ? `Products: ${chosen.join(', ')}` : '',
          data.message,
          `Name: ${data.name}`,
          `Email: ${data.email}`,
          `Phone: ${data.phone}`,
        ]
          .filter(Boolean)
          .join('\r\n\r\n');
        say('Sorry, your enquiry could not be sent from this page.', [
          link(`mailto:${EMAIL}?subject=${encodeURIComponent('Quote request')}&body=${encodeURIComponent(text)}`, 'Send it by email'),
          ' or call ',
          link('tel:+919653665551', '+91 9653665551'),
          '.',
        ]);
      }
      button.disabled = false;
    });
  }
  read();
  draw();
})();
