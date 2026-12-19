document.addEventListener('DOMContentLoaded', () => {
    const title = document.querySelector('[data-scroll-on-load]');
    if (!title || window.location.hash) {
        return;
    }

    // leave the browser's own scroll restoration alone on reload / back / forward
    const navigation = performance.getEntriesByType('navigation')[0];
    if (navigation && navigation.type !== 'navigate') {
        return;
    }

    const jump = () => title.scrollIntoView({behavior: 'smooth', block: 'start'});

    jump();

    // images above the title (the logo) may still change the layout; slide again only if we ended up off target
    window.addEventListener('load', () => {
        const margin = parseFloat(getComputedStyle(title).scrollMarginTop) || 0;
        if (Math.abs(title.getBoundingClientRect().top - margin) > 2) {
            jump();
        }
    }, {once: true});
});
