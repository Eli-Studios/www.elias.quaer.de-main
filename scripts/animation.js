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