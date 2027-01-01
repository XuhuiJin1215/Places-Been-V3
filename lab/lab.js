/* Design lab (temporary): a bar for trying palettes, fonts and text sizes. Choices are remembered in this browser.
   Changing the palette reloads the page, because map colours are set when the map is created. */
(function () {
  const get = k => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };
  const set = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch (e) {} };
  const FONTS = { '': 'Palatino and system sans (current)', sourceserif: 'Source Serif and Source Sans', fraunces: 'Fraunces and Inter', archivo: 'Archivo and Source Sans',
    grotesk: 'Space Grotesk and Inter', inter: 'Inter', jost: 'Jost', barlow: 'Barlow Semi Condensed' };
  const SIZES = { '': 'Normal', large: 'Large', larger: 'Larger' };
  const PAL = window.LAB_PALETTES || { atlas: 'Atlas (current)' };
  const root = document.documentElement;
  const apply = () => { root.className = root.className.replace(/\b[fs]-\w+/g, '').trim(); if (get('pb-lab-font')) root.classList.add('f-' + get('pb-lab-font')); if (get('pb-lab-size')) root.classList.add('s-' + get('pb-lab-size')); };
  apply();
  const sel = (label, opts, cur, on) => { const l = document.createElement('label'); l.append(label + ' '); const s = document.createElement('select');
    Object.keys(opts).forEach(k => { const o = document.createElement('option'); o.value = k; o.textContent = opts[k]; if (k === cur) o.selected = true; s.append(o); });
    s.onchange = () => on(s.value); l.append(s); return l; };
  const bar = document.createElement('div'); bar.id = 'lab'; if (get('pb-lab-min')) bar.className = 'min';
  const title = document.createElement('b'); title.textContent = 'Design lab'; bar.append(title);
  bar.append(sel('Colours', PAL, get('pb-lab-palette') || 'atlas', v => { set('pb-lab-palette', v === 'atlas' ? '' : v); location.reload(); }));
  bar.append(sel('Font', FONTS, get('pb-lab-font'), v => { set('pb-lab-font', v); apply(); window.dispatchEvent(new Event('resize')); }));
  bar.append(sel('Text size', SIZES, get('pb-lab-size'), v => { set('pb-lab-size', v); apply(); window.dispatchEvent(new Event('resize')); }));
  const reset = document.createElement('button'); reset.className = 'reset'; reset.textContent = 'Reset';
  reset.onclick = () => { ['pb-lab-palette', 'pb-lab-font', 'pb-lab-size'].forEach(k => set(k, '')); location.reload(); }; bar.append(reset);
  const min = document.createElement('button'); min.textContent = get('pb-lab-min') ? 'Show' : 'Hide';
  min.onclick = () => { const m = bar.classList.toggle('min'); set('pb-lab-min', m ? '1' : ''); min.textContent = m ? 'Show' : 'Hide'; }; bar.append(min);
  document.addEventListener('DOMContentLoaded', () => document.body.append(bar));
})();
