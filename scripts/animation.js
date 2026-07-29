document.querySelector('.lang').addEventListener('click', () => {
    sessionStorage.setItem('scrollPos', window.scrollY);
});
window.addEventListener('load', () => {
    const pos = sessionStorage.getItem('scrollPos');
    if (pos) {
        window.scrollTo({ top: parseInt(pos), behavior: 'smooth' });
        sessionStorage.removeItem('scrollPos');
    }
});

// Hamburger menu toggle
const hamburger = document.querySelector('.hamburger');
const nav = document.querySelector('.navigationSticky');
const lang = document.querySelector('.lang');
const youtube = document.querySelector('.youtube-logo');
const header = document.querySelector('.sticky-header');

if (hamburger) {
    hamburger.addEventListener('click', () => {
        const isOpen = hamburger.classList.toggle('active');
        nav.classList.toggle('nav-open');
        hamburger.setAttribute('aria-expanded', isOpen);

        if (isOpen) {
            lang.classList.add('hidden-mobile');
            youtube.classList.add('hidden-mobile');
            const next = header.nextElementSibling;
            if (next) next.style.marginTop = nav.scrollHeight + 'px';
        } else {
            lang.classList.remove('hidden-mobile');
            youtube.classList.remove('hidden-mobile');
            const next = header.nextElementSibling;
            if (next) next.style.marginTop = '';
        }
    });
}

// Scroll-based header collapse on mobile
window.addEventListener('scroll', () => {
  const isMobile = window.innerWidth <= 600;
  const header = document.querySelector('.sticky-header');

  if (isMobile && window.scrollY > 50) {
    if (!header.classList.contains('scrolled-down')) {
      header.classList.add('scrolled-down');
      if (hamburger && hamburger.classList.contains('active')) {
        hamburger.classList.remove('active');
        nav.classList.remove('nav-open');
        hamburger.setAttribute('aria-expanded', 'false');
        lang.classList.remove('hidden-mobile');
        youtube.classList.remove('hidden-mobile');
      }
    }
  } else if (header.classList.contains('scrolled-down')) {
    header.classList.remove('scrolled-down');
  }
});