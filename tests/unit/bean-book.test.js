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

  beforeEach(() => {
    now = 1000000;
    errors = [];
    const virtualConsole = new VirtualConsole();
    virtualConsole.on('jsdomError', error => errors.push(error.message));
    dom = new JSDOM(html, {
      url: 'http://localhost', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole,
      beforeParse(window) {
        window.Date.now = () => now;
        window.scrollTo = () => {};
        window.confirm = () => true;
      }
    });
    win = dom.window;
    doc = win.document;
    win.playCompletionSound = jest.fn();
    win.playHapticFeedback = jest.fn();
    win.requestWakeLock = jest.fn(() => Promise.resolve(false));
  });

  afterEach(() => {
    expect(errors).toEqual([]);
    dom.window.close();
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
      const href = win.buildBeanReviewUrl({ ratio: 15, beans: 'Café & Co #1 <b>=</b>', grind: 'a\u0000b\u007fc' });
      expect(href).not.toMatch(/[<>\s]/);
      expect(new URL(href).hash).toBe('');
      expect(params(href)).toMatchObject({ name: 'Café & Co #1 <b>=</b>', grind_setting: 'a b c' });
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
});
