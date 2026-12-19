document.addEventListener('DOMContentLoaded', () => {
    const root = document.querySelector('[data-scroll-arrows]');
    const targets = Array.from(document.querySelectorAll('[data-scroll-target]'));
    if (!root || targets.length === 0) {
        return;
    }

    const up = root.querySelector('[data-scroll-direction="-1"]');
    const down = root.querySelector('[data-scroll-direction="1"]');
    const tolerance = 2; // px, absorbs sub-pixel positions after a smooth scroll
    const idleDelay = 120; // ms without scroll events = the slide has finished (or was stopped by the user)

    // Index of the target a slide is heading to (-1 = top of the page), null when nothing is sliding.
    let pending = null;
    let idleTimer = null;

    // distance from the top of the viewport to where the target will rest after scrolling to it
    const offset = (el) => el.getBoundingClientRect().top - (parseFloat(getComputedStyle(el).scrollMarginTop) || 0);
    const atBottom = () => window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;

    // position based lookups, used when nothing is sliding
    const next = () => (atBottom() ? undefined : targets.find((el) => offset(el) > tolerance));
    const previous = () => targets.slice().reverse().find((el) => offset(el) < -tolerance);

    const update = () => {
        // disabled on the first / last title or image, not only at the very top / bottom of the page
        up.disabled = pending !== null ? pending <= 0 : !previous();
        down.disabled = pending !== null ? pending >= targets.length - 1 : !next();
    };

    const settle = () => {
        pending = null;
        update();
    };

    const armIdleTimer = () => {
        clearTimeout(idleTimer);
        idleTimer = setTimeout(settle, idleDelay);
    };

    const goTo = (index) => {
        pending = index;

        if (index < 0) {
            window.scrollTo({top: 0, behavior: 'smooth'});
        } else {
            targets[index].scrollIntoView({behavior: 'smooth', block: 'start'});
        }

        armIdleTimer();
        update();
    };

    // both return true when the move was made, false when there was nowhere to go
    const goUp = () => {
        if (pending !== null) {
            goTo(Math.max(pending - 1, -1));
            return true;
        }

        const target = previous();
        if (target) {
            goTo(targets.indexOf(target));
            return true;
        }

        if (window.scrollY > tolerance) {
            goTo(-1);
            return true;
        }

        return false;
    };

    const goDown = () => {
        let index;

        if (pending !== null) {
            index = pending + 1;
        } else {
            const target = next();
            index = target ? targets.indexOf(target) : targets.length;
        }

        if (index >= targets.length) {
            return false;
        }

        goTo(index);
        return true;
    };

    up.addEventListener('click', goUp);
    down.addEventListener('click', goDown);

    // Page Up / Page Down do the same as the arrows. When there is nowhere to go (e.g. below the
    // last title) the browser's own scrolling is left alone, so the footer stays reachable.
    document.addEventListener('keydown', (event) => {
        if (event.key !== 'PageUp' && event.key !== 'PageDown') {
            // the user scrolls by other means: the browser cancels the slide, so forget it
            if (pending !== null) {
                settle();
            }

            return;
        }

        const field = event.target.closest && event.target.closest('input, textarea, select, [contenteditable]');
        const lightbox = document.querySelector('#baguetteBox-overlay.visible');
        if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || field || lightbox) {
            return;
        }

        if (event.key === 'PageUp' ? goUp() : goDown()) {
            event.preventDefault();
        }
    });

    // wheel / touch scrolling stops a slide in progress as well
    ['wheel', 'touchstart'].forEach((name) => window.addEventListener(name, () => {
        if (pending !== null) {
            settle();
        }
    }, {passive: true}));

    let queued = false;
    const onScroll = () => {
        if (pending !== null) {
            armIdleTimer(); // still moving
            return;
        }

        if (!queued) {
            queued = true;
            requestAnimationFrame(() => {
                queued = false;
                update();
            });
        }
    };

    window.addEventListener('scroll', onScroll, {passive: true});
    window.addEventListener('resize', onScroll);
    window.addEventListener('load', onScroll); // images change the layout

    root.classList.add('is-active');
    update();
});
