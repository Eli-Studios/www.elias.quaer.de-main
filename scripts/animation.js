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