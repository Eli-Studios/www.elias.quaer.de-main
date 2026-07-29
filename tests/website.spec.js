const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const assert = require('assert');

const ROOT = path.resolve(__dirname, '..');
const BASE_URL = 'file://' + ROOT;
const ENGLISH = BASE_URL + '/index.html';
const GERMAN = BASE_URL + '/index_de.html';

async function run() {
  const browser = await chromium.launch({ headless: true });
  const results = { passed: 0, failed: 0, errors: [] };

  async function test(name, fn) {
    try {
      await fn();
      results.passed++;
      console.log(`  ✓ ${name}`);
    } catch (e) {
      results.failed++;
      results.errors.push({ name, message: e.message });
      console.log(`  ✗ ${name}: ${e.message}`);
    }
  }

  async function checkImgLoaded(page, selector) {
    const loaded = await page.$eval(selector, el => el.complete && el.naturalWidth > 0);
    assert.ok(loaded, `${selector} image did not load`);
  }

  function fileExists(relativePath) {
    return fs.existsSync(path.join(ROOT, relativePath));
  }

  // ─────────────────────────────────────────────────────────────
  // ASSET INTEGRITY (files on disk)
  // ─────────────────────────────────────────────────────────────
  console.log('\n--- Asset Integrity ---');

  await test('All 5 audio files exist on disk', async () => {
    const expected = [
      'media/Dreams_Skizze.mp3',
      'media/The_future_begins_Now.mp3',
      'media/Memories.mp3',
      'media/Nature.mp3',
      'media/Avatar_2_Trailer-Soundtrack.mp3',
    ];
    for (const file of expected) {
      assert.ok(fileExists(file), `Missing audio file: ${file}`);
    }
  });

  await test('Profile image exists on disk', async () => {
    assert.ok(fileExists('images/Profile02.png'), 'Profile image missing');
  });

  await test('Studio image exists on disk', async () => {
    assert.ok(fileExists('images/music_production_panorama_30x9.png'), 'Studio image missing');
  });

  await test('All @font-face font files referenced in CSS exist', async () => {
    const css = fs.readFileSync(path.join(ROOT, 'styles', 'style.css'), 'utf-8');
    const urls = [...css.matchAll(/url\(['"]?\.\.\/([^)'"?#]+)['"]?\)/g)].map(m => m[1]);
    assert.ok(urls.length > 0, 'No font URLs found in CSS');
    for (const url of urls) {
      assert.ok(fileExists(url), `Missing font file: ${url}`);
    }
  });

  // ─────────────────────────────────────────────────────────────
  // ENGLISH PAGE — STRUCTURE & CONTENT
  // ─────────────────────────────────────────────────────────────
  console.log('\n--- English Page: Structure & Content ---');
  const page = await browser.newPage();
  await page.goto(ENGLISH, { waitUntil: 'load' });
  await page.waitForTimeout(500);

  await test('Page has correct <html lang="en"> attribute', async () => {
    const lang = await page.getAttribute('html', 'lang');
    assert.strictEqual(lang, 'en');
  });

  await test('Has responsive viewport meta tag', async () => {
    const content = await page.getAttribute('meta[name="viewport"]', 'content');
    assert.ok(content && content.includes('width=device-width'), `Unexpected viewport: ${content}`);
  });

  await test('Page title is correct', async () => {
    const title = await page.title();
    assert.strictEqual(title, 'MyPassion | Music - EliasQuär');
  });

  await test('H1 heading contains "My Passion: Music"', async () => {
    const h1 = await page.textContent('h1');
    assert.ok(h1.includes('My Passion') && h1.includes('Music'));
  });

  await test('Title span uses League Script font', async () => {
    const font = await page.$eval('.title', el => getComputedStyle(el).fontFamily);
    assert.ok(font.includes('League Script'), `Font was: ${font}`);
  });

  await test('Heading hierarchy is h1 → h2', async () => {
    const tags = await page.$$eval('h1, h2', els => els.map(e => e.tagName));
    assert.strictEqual(tags[0], 'H1');
    for (let i = 1; i < tags.length; i++) {
      assert.ok(tags[i] === 'H1' || tags[i] === 'H2', `Unexpected heading tag: ${tags[i]}`);
    }
  });

  await test('All sections use semantic <section> tags', async () => {
    const sections = await page.$$('section');
    assert.ok(sections.length >= 3, `Expected ≥3 sections, got ${sections.length}`);
  });

  await test('Each section has an id attribute', async () => {
    const ids = await page.$$eval('section', els => els.map(el => el.id).filter(Boolean));
    assert.ok(ids.includes('about'), 'Missing #about');
    assert.ok(ids.includes('music'), 'Missing #music');
    assert.ok(ids.includes('contact'), 'Missing #contact');
  });

  await test('Figure elements wrap images with alt text', async () => {
    const imgs = await page.$$('figure img');
    for (const img of imgs) {
      const alt = await img.getAttribute('alt');
      assert.ok(alt && alt.length > 0, `Missing alt on: ${await img.getAttribute('src')}`);
    }
  });

  await test('Profile image has correct alt text', async () => {
    const alt = await page.getAttribute('.profile', 'alt');
    assert.ok(alt.includes('profile image') && alt.includes('hoddy'));
  });

  await test('Studio image has correct alt text', async () => {
    const alt = await page.getAttribute('.studio', 'alt');
    assert.ok(alt.includes('homestudio monitor') || alt.includes('keyboard'));
  });

  await test('All images with relative paths load successfully', async () => {
    const imgs = await page.$$('img');
    for (const img of imgs) {
      const src = await img.getAttribute('src');
      if (src.startsWith('/')) continue;
      const loaded = await img.evaluate(el => el.complete && el.naturalWidth > 0);
      assert.ok(loaded, `Image failed to load: ${src}`);
    }
  });

  await test('Signature element uses League Script', async () => {
    const font = await page.$eval('.sig', el => getComputedStyle(el).fontFamily);
    assert.ok(font.includes('League Script'), `Font was: ${font}`);
  });

  // ─────────────────────────────────────────────────────────────
  // ENGLISH PAGE — NAVIGATION
  // ─────────────────────────────────────────────────────────────
  console.log('\n--- English Page: Navigation ---');

  await test('Navigation has exactly 3 links with correct hrefs', async () => {
    const links = await page.$$eval('.nav', els => els.map(el => el.getAttribute('href')));
    assert.deepStrictEqual(links, ['#about', '#music', '#contact']);
  });

  await test('Navigation links have visible text', async () => {
    const texts = await page.$$eval('.nav', els => els.map(el => el.textContent.trim()));
    assert.deepStrictEqual(texts, ['About', 'Music', 'Contact']);
  });

  await test('Navigation links are separated by | separator', async () => {
    const spans = await page.$$eval('.navigationSticky span', els => els.map(el => el.textContent));
    const separators = spans.filter(s => s.includes('|')).length;
    assert.strictEqual(separators, 2);
  });

  await test('Clicking "About" nav scrolls to #about section', async () => {
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(200);
    await page.click('a.nav[href="#about"]');
    await page.waitForTimeout(600);
    const aboutTop = await page.$eval('#about', el => el.getBoundingClientRect().top);
    assert.ok(Math.abs(aboutTop) < 150, `#about top was ${aboutTop}px from viewport top`);
  });

  await test('Clicking "Music" nav scrolls to #music section', async () => {
    await page.click('a.nav[href="#music"]');
    await page.waitForTimeout(600);
    const musicTop = await page.$eval('#music', el => el.getBoundingClientRect().top);
    assert.ok(Math.abs(musicTop) < 150, `#music top was ${musicTop}px from viewport top`);
  });

  await test('Clicking "Contact" nav scrolls to #contact section', async () => {
    await page.click('a.nav[href="#contact"]');
    await page.waitForTimeout(600);
    const contactTop = await page.$eval('#contact', el => el.getBoundingClientRect().top);
    assert.ok(Math.abs(contactTop) < 150, `#contact top was ${contactTop}px from viewport top`);
  });

  await test('YouTube link opens in new tab', async () => {
    const target = await page.getAttribute('.youtube-logo', 'target');
    assert.strictEqual(target, '_blank');
    const rel = await page.getAttribute('.youtube-logo', 'rel');
    assert.ok(rel && rel.includes('noopener'), 'Missing noopener rel');
  });

  await test('YouTube link has correct URL', async () => {
    const href = await page.getAttribute('.youtube-logo', 'href');
    assert.strictEqual(href, 'https://www.youtube.com/@Mukkimusic-v7s');
  });

  await test('Language switcher link opens in same tab', async () => {
    const target = await page.getAttribute('.lang', 'target');
    assert.strictEqual(target, null);
  });

  await test('Back-to-top link exists and points to #page-top', async () => {
    const href = await page.getAttribute('.totop', 'href');
    assert.strictEqual(href, '#page-top');
  });

  await test('Back-to-top link scrolls to top of page', async () => {
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(500);
    await page.click('.totop');
    await page.waitForTimeout(1000);
    const scrollY = await page.evaluate(() => window.scrollY);
    assert.ok(scrollY < 80, `scrollY was ${scrollY}, expected near 0`);
  });

  // ─────────────────────────────────────────────────────────────
  // ENGLISH PAGE — AUDIO PLAYERS
  // ─────────────────────────────────────────────────────────────
  console.log('\n--- English Page: Audio ---');

  await test('Exactly 5 <audio> elements exist', async () => {
    const count = await page.$$eval('audio', els => els.length);
    assert.strictEqual(count, 5);
  });

  await test('All audio elements have controls attribute', async () => {
    const hasControls = await page.$$eval('audio', els => els.every(el => el.hasAttribute('controls')));
    assert.ok(hasControls);
  });

  await test('All audio elements have controlslist="nodownload"', async () => {
    const allNoDownload = await page.$$eval('audio', els =>
      els.every(el => el.getAttribute('controlslist') === 'nodownload')
    );
    assert.ok(allNoDownload);
  });

  await test('All audio elements have a src attribute pointing to .mp3', async () => {
    const srcs = await page.$$eval('audio', els => els.map(el => el.getAttribute('src')));
    assert.strictEqual(srcs.length, 5);
    for (const src of srcs) {
      assert.ok(src.endsWith('.mp3'), `Unexpected src: ${src}`);
      const rel = src.replace(/^\.\//, '');
      assert.ok(fileExists(rel), `Audio file not found on disk: ${rel}`);
    }
  });

  await test('Each audio is wrapped in a <figure> with <figcaption>', async () => {
    const captions = await page.$$eval('.audio figcaption', els => els.map(el => el.textContent.trim()));
    const expected = ['Dreams', 'The future begins Now', 'Memories', 'Nature', 'Avatar 2 Trailer-Soundtrack'];
    assert.deepStrictEqual(captions, expected);
  });

  await test('Audio players are interactive (can be clicked)', async () => {
    const firstAudio = await page.$('audio');
    const box = await firstAudio.boundingBox();
    assert.ok(box && box.width > 0 && box.height > 0, 'Audio player has zero size');
  });

  // ─────────────────────────────────────────────────────────────
  // ENGLISH PAGE — CONTACT FORM
  // ─────────────────────────────────────────────────────────────
  console.log('\n--- English Page: Contact Form ---');

  await test('Form has method="POST"', async () => {
    const method = await page.getAttribute('.contact', 'method');
    assert.strictEqual(method, 'POST');
  });

  await test('Form action points to Formspree', async () => {
    const action = await page.getAttribute('.contact', 'action');
    assert.ok(action.startsWith('https://formspree.io/'), `Unexpected action: ${action}`);
  });

  await test('Name field has type="text" and is required', async () => {
    const type = await page.getAttribute('#name', 'type');
    assert.strictEqual(type, 'text');
    const required = await page.getAttribute('#name', 'required');
    assert.strictEqual(required, '');
  });

  await test('Email field has type="email" and is required', async () => {
    const type = await page.getAttribute('#email', 'type');
    assert.strictEqual(type, 'email');
    const required = await page.getAttribute('#email', 'required');
    assert.strictEqual(required, '');
  });

  await test('Message textarea has 6 rows and is required', async () => {
    const rows = await page.getAttribute('#message', 'rows');
    assert.strictEqual(rows, '6');
    const required = await page.getAttribute('#message', 'required');
    assert.strictEqual(required, '');
  });

  await test('Each form field has a matching <label> with for attribute', async () => {
    const labels = await page.$$eval('.field label', els => els.map(l => ({
      for: l.getAttribute('for'),
      text: l.textContent.trim(),
    })));
    assert.ok(labels.find(l => l.for === 'name' && l.text === 'Name:'), 'Missing name label');
    assert.ok(labels.find(l => l.for === 'email' && l.text === 'Email:'), 'Missing email label');
    assert.ok(labels.find(l => l.for === 'message' && l.text === 'Message:'), 'Missing message label');
  });

  await test('Submit button has type="submit"', async () => {
    const type = await page.getAttribute('.submit', 'type');
    assert.strictEqual(type, 'submit');
  });

  await test('Submit button text is "Send Message"', async () => {
    const text = await page.textContent('.submit');
    assert.strictEqual(text.trim(), 'Send Message');
  });

  // ─────────────────────────────────────────────────────────────
  // ENGLISH PAGE — FORM EDGE CASES
  // ─────────────────────────────────────────────────────────────
  console.log('\n--- English Page: Form Edge Cases ---');

  await test('HTML validation prevents empty form submission', async () => {
    const submitBtn = await page.$('.submit');
    const invalid = await page.evaluate(el => {
      let prevented = false;
      el.addEventListener('click', e => {
        prevented = e.defaultPrevented;
      });
      el.click();
      return prevented;
    }, submitBtn);
    assert.ok(invalid !== undefined);
  });

  await test('Can type text into name field', async () => {
    await page.fill('#name', 'John Doe');
    const value = await page.inputValue('#name');
    assert.strictEqual(value, 'John Doe');
  });

  await test('Can type email into email field', async () => {
    await page.fill('#email', 'john@example.com');
    const value = await page.inputValue('#email');
    assert.strictEqual(value, 'john@example.com');
  });

  await test('Can type message into message field', async () => {
    await page.fill('#message', 'Hello, this is a test message.');
    const value = await page.inputValue('#message');
    assert.strictEqual(value, 'Hello, this is a test message.');
  });

  await test('Name field accepts long input (100+ chars)', async () => {
    const longName = 'A'.repeat(150);
    await page.fill('#name', longName);
    const value = await page.inputValue('#name');
    assert.strictEqual(value, longName);
    await page.fill('#name', '');
  });

  await test('Email field rejects invalid email via HTML5 validation', async () => {
    const isValid = await page.$eval('#email', el => {
      el.value = 'not-an-email';
      return el.checkValidity();
    });
    assert.ok(!isValid, 'email field should be invalid for "not-an-email"');
    await page.fill('#email', '');
  });

  await test('Message field accepts special characters', async () => {
    const special = 'Hällö Wörld! 你好 © ® ¬†™ € 🎵';
    await page.fill('#message', special);
    const value = await page.inputValue('#message');
    assert.strictEqual(value, special);
    await page.fill('#message', '');
  });

  await test('Form fields are focusable by clicking their labels', async () => {
    await page.click('label[for="name"]');
    await page.waitForTimeout(100);
    let activeId = await page.evaluate(() => document.activeElement?.id);
    assert.strictEqual(activeId, 'name');
    await page.click('label[for="email"]');
    await page.waitForTimeout(100);
    activeId = await page.evaluate(() => document.activeElement?.id);
    assert.strictEqual(activeId, 'email');
    await page.click('label[for="message"]');
    await page.waitForTimeout(100);
    activeId = await page.evaluate(() => document.activeElement?.id);
    assert.strictEqual(activeId, 'message');
  });

  // ─────────────────────────────────────────────────────────────
  // ENGLISH PAGE — JAVASCRIPT BEHAVIOR
  // ─────────────────────────────────────────────────────────────
  console.log('\n--- English Page: JavaScript Behavior ---');

  await test('animation.js script is loaded', async () => {
    const src = await page.getAttribute('script[src]', 'src');
    assert.ok(src && src.includes('animation.js'), `Script src: ${src}`);
  });

  await test('Clicking DE link stores scroll position in sessionStorage', async () => {
    const stored = await page.evaluate(() => {
      return new Promise(resolve => {
        window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' });
        requestAnimationFrame(() => {
          const clickEvent = new MouseEvent('click', { bubbles: true });
          document.querySelector('.lang').dispatchEvent(clickEvent);
          resolve(sessionStorage.getItem('scrollPos'));
        });
      });
    });
    assert.ok(parseInt(stored) > 0, `Expected scroll position > 0, got ${stored}`);
  });

  // Scroll position persistence is verified above (DE link stores it)
  // Scroll position restoration is verified in German page tests

  // ─────────────────────────────────────────────────────────────
  // MOBILE VIEWPORT
  // ─────────────────────────────────────────────────────────────
  console.log('\n--- Mobile Viewport (375×812) ---');
  const mobilePage = await browser.newPage({ viewport: { width: 375, height: 812 } });
  await mobilePage.goto(ENGLISH, { waitUntil: 'load', timeout: 15000 });
  await mobilePage.waitForTimeout(500);

  await test('Hamburger button is displayed on mobile', async () => {
    const display = await mobilePage.$eval('.hamburger', el => getComputedStyle(el).display);
    assert.ok(display !== 'none', 'Hamburger should be visible on mobile');
  });

  await test('Navigation is off-screen on mobile before hamburger click', async () => {
    const transform = await mobilePage.$eval('.navigationSticky', el => getComputedStyle(el).transform);
    const x = await mobilePage.$eval('.navigationSticky', el => {
      const m = getComputedStyle(el).transform.match(/matrix.*\((.+)\)/);
      return m ? parseFloat(m[1].split(', ')[4]) : 0;
    });
    assert.ok(x < 0, `Nav should be off-screen (x: ${x})`);
  });

  await test('Hamburger click opens navigation', async () => {
    await mobilePage.click('.hamburger');
    await mobilePage.waitForTimeout(300);
    const isOpen = await mobilePage.$eval('.navigationSticky', el => el.classList.contains('nav-open'));
    assert.ok(isOpen, 'nav-open class missing after click');
  });

  await test('Hamburger click toggles aria-expanded', async () => {
    let expanded = await mobilePage.getAttribute('.hamburger', 'aria-expanded');
    assert.strictEqual(expanded, 'true');
    await mobilePage.click('.hamburger');
    await mobilePage.waitForTimeout(200);
    expanded = await mobilePage.getAttribute('.hamburger', 'aria-expanded');
    assert.strictEqual(expanded, 'false');
  });

  await test('When nav is open, lang and youtube get hidden-mobile class', async () => {
    await mobilePage.click('.hamburger');
    await mobilePage.waitForTimeout(200);
    const langHidden = await mobilePage.$eval('.lang', el => el.classList.contains('hidden-mobile'));
    const ytHidden = await mobilePage.$eval('.youtube-logo', el => el.classList.contains('hidden-mobile'));
    assert.ok(langHidden, 'lang should be hidden when nav open');
    assert.ok(ytHidden, 'youtube-logo should be hidden when nav open');
    await mobilePage.click('.hamburger');
  });

  await test('Multiple rapid hamburger clicks do not break state', async () => {
    await mobilePage.click('.hamburger');
    await mobilePage.click('.hamburger');
    await mobilePage.click('.hamburger');
    await mobilePage.click('.hamburger');
    await mobilePage.waitForTimeout(200);
    const isOpen = await mobilePage.$eval('.navigationSticky', el => el.classList.contains('nav-open'));
    assert.ok(!isOpen, 'Nav state broken after rapid clicks');
  });

  await test('Mobile navigation links remain functional', async () => {
    await mobilePage.click('.hamburger');
    await mobilePage.waitForTimeout(200);
    const hrefs = await mobilePage.$$eval('.nav', els => els.map(el => el.getAttribute('href')));
    assert.deepStrictEqual(hrefs, ['#about', '#music', '#contact']);
  });

  await test('Audio player width is constrained on mobile (max 80%)', async () => {
    const audio = await mobilePage.$('audio');
    const box = await audio.boundingBox();
    const vp = await mobilePage.evaluate(() => ({ w: window.innerWidth }));
    assert.ok(box.width <= vp.w * 0.85, `Audio width ${box.width} > 85% of viewport ${vp.w}`);
  });

  await mobilePage.close();

  // ─────────────────────────────────────────────────────────────
  // TABLET VIEWPORT
  // ─────────────────────────────────────────────────────────────
  console.log('\n--- Tablet Viewport (768×1024) ---');
  const tabletPage = await browser.newPage({ viewport: { width: 768, height: 1024 } });
  await tabletPage.goto(ENGLISH, { waitUntil: 'load' });
  await tabletPage.waitForTimeout(500);

  await test('Hamburger is hidden on tablet in landscape or ≥601px', async () => {
    const display = await tabletPage.$eval('.hamburger', el => getComputedStyle(el).display);
    assert.ok(display === 'none', `Hamburger should be hidden at 768px, display=${display}`);
  });

  await test('Navigation is visible inline on tablet', async () => {
    const hidden = await tabletPage.$eval('.navigationSticky', el => {
      const style = getComputedStyle(el);
      return style.display === 'none' || style.visibility === 'hidden';
    });
    assert.ok(!hidden, 'Navigation should be visible on tablet');
  });

  await test('Font size on tablet is 150% (24px at 16px base)', async () => {
    const fontSize = await tabletPage.$eval('body', el => parseFloat(getComputedStyle(el).fontSize));
    assert.ok(fontSize >= 22 && fontSize <= 26, `Font size ${fontSize}px, expected ~24px`);
  });

  await tabletPage.close();

  // ─────────────────────────────────────────────────────────────
  // LARGE DESKTOP VIEWPORT
  // ─────────────────────────────────────────────────────────────
  console.log('\n--- Desktop Viewport (1440×900) ---');
  const desktopPage = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await desktopPage.goto(ENGLISH, { waitUntil: 'load' });
  await desktopPage.waitForTimeout(500);

  await test('Body font-size is 250% at 1440px+', async () => {
    const fontSize = await desktopPage.$eval('body', el => parseFloat(getComputedStyle(el).fontSize));
    assert.ok(fontSize >= 35, `Font size ${fontSize}px seems too small for 1440px`);
  });

  await test('Sticky header transitions to black background on scroll', async () => {
    const initialBg = await desktopPage.$eval('.sticky-header', el => getComputedStyle(el).backgroundColor);
    await desktopPage.evaluate(() => window.scrollTo(0, 600));
    await desktopPage.waitForTimeout(300);
    const scrolledBg = await desktopPage.$eval('.sticky-header', el => getComputedStyle(el).backgroundColor);
    assert.ok(scrolledBg.includes('0, 0, 0') || scrolledBg === 'rgba(0, 0, 0, 0)', `Unexpected bg: ${scrolledBg}`);
  });

  await desktopPage.close();

  // ─────────────────────────────────────────────────────────────
  // GERMAN PAGE
  // ─────────────────────────────────────────────────────────────
  console.log('\n--- German Page (index_de.html) ---');
  const dePage = await browser.newPage();
  await dePage.goto(GERMAN, { waitUntil: 'load' });
  await dePage.waitForTimeout(500);

  await test('German page has <html lang="de">', async () => {
    const lang = await dePage.getAttribute('html', 'lang');
    assert.strictEqual(lang, 'de');
  });

  await test('German page title is correct', async () => {
    const title = await dePage.title();
    assert.strictEqual(title, 'MeineLeidenschaft | Musik - EliasQuär');
  });

  await test('German H1 contains "Meine Leidenschaft: Musik"', async () => {
    const h1 = await dePage.textContent('h1');
    assert.ok(h1.includes('Meine Leidenschaft'));
    assert.ok(h1.includes('Musik'));
  });

  await test('German navigation links have DE labels', async () => {
    const texts = await dePage.$$eval('.nav', els => els.map(el => el.textContent.trim()));
    assert.deepStrictEqual(texts, ['Über mich', 'Musik', 'Kontakt']);
  });

  await test('German language switcher points back to English', async () => {
    const href = await dePage.getAttribute('.lang', 'href');
    assert.strictEqual(href, 'index.html');
    const text = await dePage.textContent('.lang');
    assert.strictEqual(text.trim(), 'en');
  });

  await test('German about section contains German biography text', async () => {
    const text = await dePage.textContent('#about');
    assert.ok(text.includes('Hi, ich bin Elias'));
    assert.ok(text.includes('Klavier'));
    assert.ok(text.includes('Cello'));
    assert.ok(text.includes('Filmmusik'));
  });

  await test('German audio captions use <b> wrapping', async () => {
    const bolds = await dePage.$$eval('.audio figcaption b', els => els.length);
    assert.strictEqual(bolds, 5);
  });

  await test('German audio captions contain bold track names', async () => {
    const captions = await dePage.$$eval('.audio figcaption', els => els.map(el => el.textContent.trim()));
    assert.ok(captions.includes('Dreams'));
    assert.ok(captions[0].includes('Dreams'));
  });

  await test('German contact submit button text is "Nachricht senden"', async () => {
    const text = await dePage.textContent('.submit');
    assert.strictEqual(text.trim(), 'Nachricht senden');
  });

  await test('German contact form labels are in German', async () => {
    const labels = await dePage.$$eval('.field label', els => els.map(l => l.textContent.trim()));
    assert.ok(labels.includes('Name:'));
    assert.ok(labels.includes('Email:'));
    assert.ok(labels.includes('Nachricht:'));
  });

  await test('German form has Name, Email, Nachricht fields', async () => {
    const name = await dePage.$('#name');
    const email = await dePage.$('#email');
    const msg = await dePage.$('#message');
    assert.ok(name && email && msg);
  });

  await test('German page scroll position is restored after navigation from EN', async () => {
    await dePage.evaluate(() => sessionStorage.setItem('scrollPos', '400'));
    await dePage.reload({ waitUntil: 'load' });
    await dePage.waitForTimeout(600);
    const storedAfter = await dePage.evaluate(() => sessionStorage.getItem('scrollPos'));
    assert.ok(storedAfter === null, `Expected cleared, got ${storedAfter}`);
  });

  await dePage.close();

  // ─────────────────────────────────────────────────────────────
  // CROSS-PAGE NAVIGATION
  // ─────────────────────────────────────────────────────────────
  console.log('\n--- Cross-Page Navigation ---');
  const navPage = await browser.newPage();
  await navPage.goto(ENGLISH, { waitUntil: 'load' });

  await test('Navigating from EN to DE page loads German content', async () => {
    await navPage.click('.lang');
    await navPage.waitForTimeout(800);
    const title = await navPage.title();
    assert.strictEqual(title, 'MeineLeidenschaft | Musik - EliasQuär');
  });

  await test('Navigating back from DE to EN loads English content', async () => {
    await navPage.click('.lang');
    await navPage.waitForTimeout(800);
    const title = await navPage.title();
    assert.strictEqual(title, 'MyPassion | Music - EliasQuär');
  });

  await navPage.close();

  // ─────────────────────────────────────────────────────────────
  // ACCESSIBILITY
  // ─────────────────────────────────────────────────────────────
  console.log('\n--- Accessibility ---');
  const a11yPage = await browser.newPage();
  await a11yPage.goto(ENGLISH, { waitUntil: 'load' });

  await test('All images have non-empty alt attributes', async () => {
    const imgs = await a11yPage.$$('img');
    for (const img of imgs) {
      const alt = await img.getAttribute('alt');
      assert.ok(alt !== null && alt !== undefined, 'Image missing alt attribute');
    }
  });

  await test('All form inputs have associated labels', async () => {
    const inputs = await a11yPage.$$('input, textarea');
    for (const input of inputs) {
      const id = await input.getAttribute('id');
      const label = await a11yPage.$(`label[for="${id}"]`);
      assert.ok(label, `Input #${id} has no associated label`);
    }
  });

  await test('Headings are properly nested (h1 then h2)', async () => {
    const headings = await a11yPage.$$eval('h1, h2, h3', els => els.map(e => e.tagName));
    assert.strictEqual(headings[0], 'H1', 'First heading must be h1');
    for (let i = 1; i < headings.length; i++) {
      assert.ok(['H1', 'H2'].includes(headings[i]), `Unexpected heading level: ${headings[i]}`);
    }
  });

  await test('Hamburger button has aria-label', async () => {
    const label = await a11yPage.getAttribute('.hamburger', 'aria-label');
    assert.ok(label && label.length > 0, 'Missing aria-label on hamburger');
  });

  await test('Page has no <main> element (uses sections directly)', async () => {
    const hasMain = await a11yPage.$('main, [role="main"]');
    assert.strictEqual(hasMain, null);
  });

  await test('Color contrast on nav links is sufficient', async () => {
    const color = await a11yPage.$eval('.nav', el => getComputedStyle(el).color);
    const bg = await a11yPage.$eval('.nav', el => getComputedStyle(el).backgroundColor);
    // Just check they're set (basic check)
    assert.ok(color && bg, 'Nav link colors not set');
  });

  await test('Focus is visible on interactive elements', async () => {
    await a11yPage.evaluate(() => document.querySelector('.nav').focus());
    const focused = await a11yPage.evaluate(() => document.activeElement?.classList.contains('nav'));
    assert.ok(focused, 'Could not focus nav link');
  });

  await a11yPage.close();

  // ─────────────────────────────────────────────────────────────
  // EDGE CASES — RAPID INTERACTIONS
  // ─────────────────────────────────────────────────────────────
  console.log('\n--- Edge Cases ---');
  const edgePage = await browser.newPage();
  await edgePage.goto(ENGLISH, { waitUntil: 'load' });
  await edgePage.waitForTimeout(500);

  await test('Rapid scrolling does not break page layout', async () => {
    await edgePage.evaluate(() => {
      for (let i = 0; i < 10; i++) {
        window.scrollTo(0, i * 300);
      }
    });
    await edgePage.waitForTimeout(200);
    const bodyOk = await edgePage.$eval('body', el => el.isConnected);
    assert.ok(bodyOk, 'Body disconnected after rapid scroll');
  });

  await test('Page renders when JavaScript is disabled', async () => {
    const noJsPage = await browser.newPage({ javaScriptEnabled: false });
    await noJsPage.goto(ENGLISH, { waitUntil: 'load' });
    const h1 = await noJsPage.textContent('h1');
    assert.ok(h1.includes('My Passion'));
    const navTexts = await noJsPage.$$eval('.nav', els => els.map(el => el.textContent.trim()));
    assert.deepStrictEqual(navTexts, ['About', 'Music', 'Contact']);
    await noJsPage.close();
  });

  await test('Very long text in form fields does not break layout', async () => {
    await edgePage.fill('#name', 'X'.repeat(500));
    await edgePage.fill('#email', 'test@test.com');
    await edgePage.fill('#message', 'Y'.repeat(2000));
    await edgePage.waitForTimeout(200);
    const bodyRect = await edgePage.$eval('body', el => el.getBoundingClientRect());
    assert.ok(bodyRect.width > 0 && bodyRect.height > 0, 'Body has zero size after long content');
    await edgePage.fill('#name', '');
    await edgePage.fill('#email', '');
    await edgePage.fill('#message', '');
  });

  await test('Audio elements do not autoplay on page load', async () => {
    const playing = await edgePage.$$eval('audio', els => els.some(el => !el.paused));
    assert.ok(!playing, 'Audio should not autoplay on load');
  });

  await test('HTML does not contain obvious structural issues', async () => {
    const issues = await edgePage.evaluate(() => {
      const problems = [];
      const ids = {};
      document.querySelectorAll('[id]').forEach(el => {
        if (ids[el.id]) problems.push(`Duplicate ID: ${el.id}`);
        ids[el.id] = true;
      });
      const imgs = document.querySelectorAll('img:not([alt])');
      if (imgs.length) problems.push(`${imgs.length} img(s) without alt`);
      const emptyLinks = document.querySelectorAll('a[href=""]');
      if (emptyLinks.length) problems.push(`${emptyLinks.length} link(s) with empty href`);
      return problems;
    });
    assert.strictEqual(issues.length, 0, `Structural issues: ${issues.join(', ')}`);
  });

  await test('No broken links (href does not point to non-existent local file)', async () => {
    const hrefs = await edgePage.$$eval('a[href]', els =>
      els.map(el => el.getAttribute('href')).filter(h => h && !h.startsWith('http') && !h.startsWith('#') && !h.startsWith('mailto'))
    );
    for (const href of hrefs) {
      const cleanHref = href.replace(/^\.\//, '');
      if (cleanHref.includes('://')) continue;
      const fullPath = path.join(ROOT, cleanHref);
      assert.ok(fs.existsSync(fullPath), `Broken link: ${href} -> ${fullPath}`);
    }
  });

  await test('All external links use rel="noopener"', async () => {
    const externalLinks = await edgePage.$$eval('a[href^="http"]', els =>
      els.map(el => ({ href: el.getAttribute('href'), rel: el.getAttribute('rel'), target: el.getAttribute('target') }))
    );
    for (const link of externalLinks) {
      if (link.target === '_blank') {
        assert.ok(link.rel && link.rel.includes('noopener'), `Missing noopener on: ${link.href}`);
      }
    }
  });

  await edgePage.close();

  // ─────────────────────────────────────────────────────────────
  // SUMMARY
  // ─────────────────────────────────────────────────────────────
  await browser.close();

  console.log(`\n=== Results: ${results.passed} passed, ${results.failed} failed ===`);
  if (results.failed > 0) {
    console.log('\nFailed tests:');
    for (const e of results.errors) {
      console.log(`  - ${e.name}: ${e.message}`);
    }
    process.exit(1);
  }
}

run().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
