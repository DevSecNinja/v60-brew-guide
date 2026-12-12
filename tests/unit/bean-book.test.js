const fs = require('fs');
const path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');
const { confirmPreparation } = require('../helpers/brew-journey');

const html = fs.readFileSync(path.resolve(__dirname, '../../index.html'), 'utf8');

describe('Bean Book integration', () => {
  let dom, win, doc, now, errors;
  const get = id => doc.getElementById(id);
  const params = href => Object.fromEntries(new URL(href).searchParams);
  const type = (id, value) => {
    get(id).value = value;
    get(id).dispatchEvent(new win.Event('input', { bubbles: true }));
  };
  const finishBrew = () => {
    get('startDelay').value = '0';
    get('startDelay').dispatchEvent(new win.Event('change'));
    win.selectRecipeByWater(250);
    confirmPreparation(win);
    get('btnFocusAction').click();
    now += 195 * 1000;
    win.tickBrew();
    get('btnFocusAction').click();
  };

  function create({ url = 'http://localhost', storage = {} } = {}) {
    if (dom) dom.window.close();
    now = 1000000;
    const windowErrors = [];
    errors = windowErrors;
    const virtualConsole = new VirtualConsole();
    virtualConsole.on('jsdomError', error => windowErrors.push(error.message));
    dom = new JSDOM(html, {
      url, runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole,
      beforeParse(window) {
        window.Date.now = () => now;
        window.scrollTo = () => {};
        window.confirm = () => true;
        Object.entries(storage).forEach(([key, value]) => window.localStorage.setItem(key, value));
      }
    });
    win = dom.window;
    doc = win.document;
    win.playCompletionSound = jest.fn();
    win.playHapticFeedback = jest.fn();
    win.requestWakeLock = jest.fn(() => Promise.resolve(false));
  }

  beforeEach(() => create());

  afterEach(() => {
    expect(errors).toEqual([]);
    dom.window.close();
    dom = null;
  });

  describe('buildBeanReviewUrl', () => {
    test('targets the Bean Review form with the exact V60 option and a 1:N ratio', () => {
      const url = new URL(win.buildBeanReviewUrl({ ratio: 16.666 }));
      expect(url.origin + url.pathname).toBe('https://github.com/DevSecNinja/brew-book/issues/new');
      expect(params(url.href)).toEqual({
        template: 'bean-review.yml', brew_method: 'V60 / Pour-over', brew_ratio: '1:16.7'
      });
    });

    test('adds bean name and grind setting with the grind source the form needs', () => {
      expect(params(win.buildBeanReviewUrl({ ratio: 16, beans: '  Ethiopia Guji ', grind: 'K6 80 clicks' }))).toEqual({
        template: 'bean-review.yml', brew_method: 'V60 / Pour-over', brew_ratio: '1:16.0',
        name: 'Ethiopia Guji', grind_source: 'Ground by me', grind_setting: 'K6 80 clicks'
      });
    });

    test('omits empty text, never prefills fields the guide does not know', () => {
      const values = params(win.buildBeanReviewUrl({ ratio: Number.NaN, beans: '   ', grind: '\n\t' }));
      expect(values).toEqual({ template: 'bean-review.yml', brew_method: 'V60 / Pour-over' });
    });

    test('encodes reserved characters and strips control characters', () => {
      const href = win.buildBeanReviewUrl({ ratio: 15, beans: 'Café & Co #1 <b>=</b>', grind: 'a\u0000b\u007fc\td\ne' });
      expect(href).not.toMatch(/[<>\s]/);
      expect(new URL(href).hash).toBe('');
      expect(params(href)).toMatchObject({ name: 'Café & Co #1 <b>=</b>', grind_setting: 'abc d e' });
    });

    test('caps text at the guide input limit without splitting characters', () => {
      const name = params(win.buildBeanReviewUrl({ beans: '☕'.repeat(130) })).name;
      expect(Array.from(name)).toHaveLength(120);
      expect(name).toBe('☕'.repeat(120));
    });
  });

  test('step 6 offers a log link that follows the result form', () => {
    finishBrew();
    const link = get('beanBookLogLink');
    expect(get('brewResult').hidden).toBe(false);
    expect(link.target).toBe('_blank');
    expect(link.rel).toBe('noopener');
    expect(params(link.href)).toMatchObject({ brew_method: 'V60 / Pour-over', brew_ratio: '1:16.7' });

    type('resultCoffee', '15');
    type('resultWater', '240');
    type('resultBeans', 'Kenya AA');
    type('resultGrind', 'Comandante 24');
    expect(params(link.href)).toMatchObject({
      brew_ratio: '1:16.0', name: 'Kenya AA', grind_source: 'Ground by me', grind_setting: 'Comandante 24'
    });

    type('resultWater', '0');
    expect(params(link.href).brew_ratio).toBe('1:16.7');
  });

  test('saved brews keep a log link in history', () => {
    finishBrew();
    type('resultWater', '252.3');
    type('resultGrind', 'K6 80 clicks');
    get('brewResultForm').dispatchEvent(new win.Event('submit', { cancelable: true }));
    const link = doc.querySelector('#brewHistory a.bean-book-link');
    expect(link).not.toBeNull();
    expect(link.target).toBe('_blank');
    expect(params(link.href)).toMatchObject({
      brew_method: 'V60 / Pour-over', brew_ratio: '1:16.8', grind_source: 'Ground by me', grind_setting: 'K6 80 clicks'
    });
  });

  test('history text cannot inject markup through the log link', () => {
    const entry = {
      id: 'x', completedAt: now, setup: { scale: 'generic', mode: 'manual', timer: 'app', delay: '0' },
      coffee: 15, water: 250, seconds: 190, timeSource: 'app', temperature: null, kettleFill: 500,
      beans: '"><img src=x onerror=alert(1)>', grind: '', taste: '', scaleNotes: '',
      recipe: { water: 250, ratio: 16.7 }
    };
    win.localStorage.setItem('v60_history', JSON.stringify([entry]));
    win.renderBrewHistory();
    expect(doc.querySelector('#brewHistory img')).toBeNull();
    expect(params(doc.querySelector('#brewHistory a.bean-book-link').href).name).toBe(entry.beans);
  });

  test('footer links to Bean Book', () => {
    const link = get('beanBookFooterLink');
    expect(link.href).toBe('https://coffee.ravensberg.org/');
    expect(link.target).toBe('_blank');
    expect(link.rel).toBe('noopener');
  });

  describe('recipe links from Bean Book', () => {
    const open = (search, storage) => create({ url: 'http://localhost/' + search, storage });
    const note = () => get('beanBookContext');
    const search = () => Object.fromEntries(new win.URLSearchParams(win.location.search));

    test('applies the ratio and shows the bean as text', () => {
      open('?ratio=1%3A16&bean=Kenya+AA&roaster=Friedhats');
      expect(get('ratioSlider').value).toBe('16');
      expect(note().hidden).toBe(false);
      expect(note().textContent.replace(/\s+/g, ' ')).toContain('Recipe from Bean Book: Kenya AA by Friedhats');
      expect(search()).toEqual({ ratio: '1:16.0', bean: 'Kenya AA', roaster: 'Friedhats' });
    });

    test('accepts a plain ratio and a bean without roaster', () => {
      open('?ratio=15.5&bean=Gesha');
      expect(get('ratioSlider').value).toBe('15.5');
      expect(get('beanBookContextBean').textContent).toBe('Gesha');
      expect(get('beanBookContextRoaster').textContent).toBe('');
    });

    test.each(['1:13.9', '1:18.1', '16.25', '1:16,5', 'abc', '1:99'])('ignores ratio %s with a notice', ratio => {
      open('?ratio=' + encodeURIComponent(ratio) + '&bean=Kenya');
      expect(get('ratioSlider').value).toBe('16.7');
      expect(get('companionMessage').textContent).toBe('The shared ratio is invalid; using 1:16.7.');
      expect(note().hidden).toBe(false);
    });

    test('renders markup, bidi overrides and zero-width characters as clean text', () => {
      open('?bean=' + encodeURIComponent('<img src=x onerror=alert(1)>\u202Eevil\u200B') + '&roaster=' + encodeURIComponent('<b>R</b>'));
      expect(note().querySelector('img, b')).toBeNull();
      expect(get('beanBookContextBean').textContent).toBe('<img src=x onerror=alert(1)>evil');
      expect(get('beanBookContextRoaster').textContent).toBe(' by <b>R</b>');
    });

    test('caps bean and roaster at 80 characters and ignores empty or roaster-only context', () => {
      open('?bean=' + 'b'.repeat(90) + '&roaster=' + 'r'.repeat(90));
      expect(get('beanBookContextBean').textContent).toHaveLength(80);
      expect(get('beanBookContextRoaster').textContent).toBe(' by ' + 'r'.repeat(80));
      open('?bean=%20%0A%E2%80%8B&roaster=Friedhats');
      expect(note().hidden).toBe(true);
      expect(search()).toEqual({});
      open('?bean=%C2%9B%C2%85&roaster=Friedhats');
      expect(note().hidden).toBe(true);
      open('?bean=Kenya%C2%9BAA%00%09Kenya');
      expect(get('beanBookContextBean').textContent).toBe('KenyaAA Kenya');
    });

    test('Clear removes the note and the parameters', () => {
      open('?ratio=1%3A16&bean=Kenya&roaster=Friedhats&utm=x');
      expect(search()).toEqual({ ratio: '1:16.0', bean: 'Kenya', roaster: 'Friedhats' });
      get('btnClearBeanBookContext').click();
      expect(note().hidden).toBe(true);
      expect(search()).toEqual({ ratio: '1:16.0' });
    });

    test('a linked ratio wins over the restored last brew and keeps its water', () => {
      const lastBrew = JSON.stringify({ recipe: { water: 300, ratio: 16.7, basis: 'water' }, ratio: 16.7, completedAt: 1 });
      open('?ratio=1%3A15.5', { v60_last_brew: lastBrew });
      expect(get('ratioSlider').value).toBe('15.5');
      expect(search()).toEqual({ ratio: '1:15.5', water: '300' });
      open('', { v60_last_brew: lastBrew });
      expect(get('ratioSlider').value).toBe('16.7');
      expect(search()).toEqual({ water: '300' });
    });

    test('the bean carries into step 6 and the log link', () => {
      open('?ratio=1%3A16&bean=Kenya+AA&roaster=Friedhats');
      finishBrew();
      expect(get('resultBeans').value).toBe('Kenya AA');
      expect(params(get('beanBookLogLink').href)).toMatchObject({ name: 'Kenya AA', brew_ratio: '1:16.0' });
    });
  });

  describe('bean picker', () => {
    const summary = beans => ({ version: 1, generatedAt: '2026-12-12T12:00:00Z', beans });
    const kenya = {
      slug: 'friedhats-kenya-aa', name: 'Kenya AA', roaster: 'Friedhats', rating: 4.25, ratio: 16,
      grinder: 'Kingrinder K6', grindSetting: '80 clicks', grindSize: 'Medium',
      url: 'https://coffee.ravensberg.org/beans/friedhats-kenya-aa/'
    };
    const guji = { slug: 'april-guji', name: 'Guji', roaster: 'April Coffee', rating: 3.5, grindSize: 'Medium-Fine', url: 'https://coffee.ravensberg.org/beans/april-guji/' };
    const respond = (body, { ok = true, status = 200 } = {}) => jest.fn(() => Promise.resolve({
      ok, status, text: () => Promise.resolve(typeof body === 'string' ? body : JSON.stringify(body))
    }));
    const flush = () => new Promise(resolve => setTimeout(resolve, 20));
    const openPicker = async () => {
      get('beanPicker').open = true;
      await flush();
      await flush();
    };
    const pick = slug => {
      get('beanPickerSelect').value = slug;
      get('beanPickerSelect').dispatchEvent(new win.Event('change'));
    };
    const visible = id => !get(id).hidden;

    describe('parseBeanBookSummary', () => {
      test('keeps valid fields and sorts by roaster then name', () => {
        const beans = win.parseBeanBookSummary(summary([kenya, guji]));
        expect(beans.map(bean => bean.slug)).toEqual(['april-guji', 'friedhats-kenya-aa']);
        expect(beans[1]).toEqual({
          slug: 'friedhats-kenya-aa', name: 'Kenya AA', roaster: 'Friedhats', rating: 4.25, ratio: 16,
          grinder: 'Kingrinder K6', grindSetting: '80 clicks', grindSize: 'Medium',
          url: 'https://coffee.ravensberg.org/beans/friedhats-kenya-aa/'
        });
      });

      test.each([null, [], {}, { version: 2, beans: [] }, { version: 1 }, { version: 1, beans: {} }])('rejects %p', data => {
        expect(win.parseBeanBookSummary(data)).toBeNull();
      });

      test('skips invalid beans and drops invalid optional fields', () => {
        const beans = win.parseBeanBookSummary(summary([
          kenya, { ...kenya }, { ...guji, slug: '../x' }, { ...guji, slug: 'no-name', name: ' \u200B' },
          { ...guji, slug: 'low', rating: 0.5 }, { ...guji, slug: 'text-rating', rating: '4' },
          { slug: 'odd', name: '<b>Odd</b>\u202E', roaster: null, rating: 5, ratio: 13.9, grinder: 7,
            grindSetting: '', grindSize: 'Unknown', url: 'https://coffee.ravensberg.org.evil.example/x' },
          { slug: 'precise', name: 'Precise', rating: 2, ratio: 16.25, url: 'javascript:alert(1)' },
          { slug: 'port', name: 'Port', rating: 3, url: 'https://coffee.ravensberg.org:8443/beans/port/' },
          { slug: 'http', name: 'Http', rating: 3, url: 'http://coffee.ravensberg.org/beans/http/' },
          { slug: 'blob', name: 'Blob', rating: 3, url: 'blob:https://coffee.ravensberg.org/00000000-0000-4000-8000-000000000000' }
        ]));
        expect(beans.map(bean => bean.slug)).toEqual(['odd', 'blob', 'http', 'port', 'precise', 'friedhats-kenya-aa']);
        expect(beans.filter(bean => bean.url).map(bean => bean.slug)).toEqual(['friedhats-kenya-aa']);
        expect(beans.find(bean => bean.slug === 'odd')).toEqual({ slug: 'odd', name: '<b>Odd</b>', roaster: '', rating: 5 });
        expect(beans.find(bean => bean.slug === 'precise')).toEqual({ slug: 'precise', name: 'Precise', roaster: '', rating: 2 });
      });

      test('uses at most 500 beans', () => {
        const many = Array.from({ length: 600 }, (_, i) => ({ slug: 'b' + i, name: 'Bean ' + i, rating: 3 }));
        expect(win.parseBeanBookSummary(summary(many))).toHaveLength(500);
      });
    });

    test('loads only when opened, then shows and applies a bean', async () => {
      win.fetch = respond(summary([kenya, guji]));
      expect(win.fetch).not.toHaveBeenCalled();
      await openPicker();
      expect(win.fetch).toHaveBeenCalledTimes(1);
      expect(win.fetch.mock.calls[0][0]).toBe('https://coffee.ravensberg.org/api/v60-beans.json');
      expect(win.fetch.mock.calls[0][1]).toMatchObject({ credentials: 'omit', referrerPolicy: 'no-referrer' });
      expect(Array.from(get('beanPickerSelect').options, option => option.textContent))
        .toEqual(['Choose a bean', 'April Coffee: Guji', 'Friedhats: Kenya AA']);

      win.selectRecipeByWater(300);
      pick('friedhats-kenya-aa');
      expect(get('beanPickerRating').textContent).toBe('4.25 / 5');
      expect(get('beanPickerRatio').textContent).toBe('1:16.0');
      expect(get('beanPickerGrind').textContent).toBe('Kingrinder K6, 80 clicks (Medium)');
      expect(get('beanPickerLink').href).toBe(kenya.url);
      expect(get('btnApplyBeanRatio').textContent).toBe('Use 1:16.0');

      get('btnApplyBeanRatio').click();
      expect(get('ratioSlider').value).toBe('16');
      expect(get('beanBookContextBean').textContent).toBe('Kenya AA');
      expect(Object.fromEntries(new win.URLSearchParams(win.location.search)))
        .toEqual({ ratio: '1:16.0', water: '300', bean: 'Kenya AA', roaster: 'Friedhats' });

      get('beanPicker').open = false;
      await flush();
      await openPicker();
      expect(win.fetch).toHaveBeenCalledTimes(1);
    });

    test('a bean without a ratio shows its grind but nothing to apply', async () => {
      win.fetch = respond(summary([guji]));
      await openPicker();
      pick('april-guji');
      expect(visible('beanPickerDetails')).toBe(true);
      expect(visible('beanPickerRatioRow')).toBe(false);
      expect(get('beanPickerGrind').textContent).toBe('Medium-Fine');
      expect(visible('btnApplyBeanRatio')).toBe(false);
    });

    test('renders untrusted names as text', async () => {
      win.fetch = respond(summary([{ ...kenya, name: '<img src=x onerror=alert(1)>', roaster: '<b>R</b>' }]));
      await openPicker();
      expect(doc.querySelector('#beanPicker img, #beanPicker b')).toBeNull();
      expect(get('beanPickerSelect').options[1].textContent).toBe('<b>R</b>: <img src=x onerror=alert(1)>');
    });

    test('saves the last good list and uses it when Bean Book fails', async () => {
      win.fetch = respond(summary([kenya]));
      await openPicker();
      const saved = JSON.parse(win.localStorage.getItem('v60_bean_book_summary'));
      expect(saved).toEqual({ fetchedAt: now, beans: [expect.objectContaining({ slug: 'friedhats-kenya-aa' })] });

      const storage = { v60_bean_book_summary: JSON.stringify(saved) };
      for (const failure of [
        jest.fn(() => Promise.reject(new TypeError('Failed to fetch'))),
        respond('', { ok: false, status: 503 }),
        respond('not json'),
        respond({ version: 2, beans: [] }),
        respond('x'.repeat(256 * 1024 + 1))
      ]) {
        create({ storage });
        win.fetch = failure;
        win.console.warn = jest.fn();
        await openPicker();
        expect(get('beanPickerStatus').textContent).toMatch(/^Bean Book could not be reached\. Showing beans saved on /);
        expect(get('beanPickerSelect').options).toHaveLength(2);
        expect(JSON.parse(win.localStorage.getItem('v60_bean_book_summary'))).toEqual(saved);
        expect(get('storageWarning').hidden).toBe(true);
      }
    });

    test('without a saved list a failure leaves the guide working', async () => {
      create({ storage: { v60_bean_book_summary: '{broken' } });
      win.fetch = jest.fn(() => Promise.reject(new TypeError('Failed to fetch')));
      win.console.warn = jest.fn();
      await openPicker();
      expect(get('beanPickerStatus').textContent).toBe('Bean Book could not be loaded. The guide works as usual without it.');
      expect(visible('beanPickerBody')).toBe(false);
      expect(get('storageWarning').hidden).toBe(true);
      win.fetch = respond(summary([kenya]));
      get('beanPicker').open = false;
      await flush();
      await openPicker();
      expect(win.fetch).toHaveBeenCalledTimes(1);
      expect(get('beanPickerSelect').options).toHaveLength(2);
    });

    test('applying is locked while a brew awaits its result', async () => {
      win.fetch = respond(summary([{ ...kenya, ratio: 15 }]));
      finishBrew();
      await openPicker();
      pick('friedhats-kenya-aa');
      expect(get('btnApplyBeanRatio').disabled).toBe(true);
      win.applyPickedBean();
      expect(get('ratioSlider').value).toBe('16.7');
    });
  });
});
