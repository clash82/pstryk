function initSlideshow(root) {
    const slides = Array.from(root.querySelectorAll('.slideshow-slide'));
    if (slides.length < 2) {
        return;
    }

    const interval = parseInt(root.dataset.interval, 10) || 2000;
    let current = 0;
    let timer = null;

    const show = (index) => {
        slides[current].classList.remove('is-active');
        slides[current].setAttribute('aria-hidden', 'true');
        slides[current].tabIndex = -1;

        current = index;

        slides[current].classList.add('is-active');
        slides[current].removeAttribute('aria-hidden');
        slides[current].removeAttribute('tabindex');
    };

    const start = () => {
        if (timer === null) {
            timer = setInterval(() => show((current + 1) % slides.length), interval);
        }
    };

    const stop = () => {
        clearInterval(timer);
        timer = null;
    };

    // don't animate in background tabs
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));

    start();
}

document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-slideshow]').forEach(initSlideshow);
});
