// ScrollSpy functionality for sidebar links
const sections = document.querySelectorAll('section');
const navLinks = document.querySelectorAll('.sidebar-nav a');

const observerOptions = {
    root: null,
    rootMargin: '-20% 0px -70% 0px',
    threshold: 0
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href').substring(1) === entry.target.id) {
                    link.classList.add('active');
                }
            });
        }
    });
}, observerOptions);

sections.forEach(section => {
    observer.observe(section);
});

// Theme functionality (System default)
const themeBtn = document.getElementById('theme-toggle');
const iconSun = document.querySelector('.icon-sun');
const iconMoon = document.querySelector('.icon-moon');
const iconSystem = document.querySelector('.icon-system');

const themes = ['system', 'light', 'dark'];
let currentThemeIndex = 0; // default is system

function applyTheme(theme) {
    if (theme === 'system') {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        document.documentElement.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
    } else {
        document.documentElement.setAttribute('data-theme', theme);
    }

    // Update icons
    if (iconSun && iconMoon && iconSystem) {
        iconSun.style.display = theme === 'light' ? 'block' : 'none';
        iconMoon.style.display = theme === 'dark' ? 'block' : 'none';
        iconSystem.style.display = theme === 'system' ? 'block' : 'none';
    }
}

// Check saved theme
const savedTheme = localStorage.getItem('theme');
if (savedTheme && themes.includes(savedTheme)) {
    currentThemeIndex = themes.indexOf(savedTheme);
}
applyTheme(themes[currentThemeIndex]);

if (themeBtn) {
    themeBtn.addEventListener('click', (e) => {
        e.preventDefault();
        currentThemeIndex = (currentThemeIndex + 1) % themes.length;
        const newTheme = themes[currentThemeIndex];
        localStorage.setItem('theme', newTheme);
        applyTheme(newTheme);
    });
}

// Listen for system theme changes
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if (themes[currentThemeIndex] === 'system') {
        applyTheme('system');
    }
});

// Intersection Observer for fade-in animations
const fadeElements = document.querySelectorAll('.fade-in');

const appearOptions = {
    threshold: 0.15,
    rootMargin: "0px 0px -50px 0px"
};

const appearOnScroll = new IntersectionObserver(function (entries, observer) {
    entries.forEach(entry => {
        if (!entry.isIntersecting) {
            return;
        } else {
            entry.target.classList.add('appear');
            observer.unobserve(entry.target);
        }
    });
}, appearOptions);

fadeElements.forEach(el => appearOnScroll.observe(el));

// Company tooltip toggles (separate from company website links)
const companyTooltipTriggers = document.querySelectorAll('.company-tooltip-trigger[data-tooltip]');

function closeCompanyTooltips(exceptTrigger = null) {
    companyTooltipTriggers.forEach(trigger => {
        if (trigger !== exceptTrigger) {
            trigger.classList.remove('is-open');
            trigger.setAttribute('aria-expanded', 'false');
        }
    });
}

companyTooltipTriggers.forEach(trigger => {
    trigger.addEventListener('click', (event) => {
        event.stopPropagation();
        const isOpen = trigger.classList.contains('is-open');
        closeCompanyTooltips(trigger);
        trigger.classList.toggle('is-open', !isOpen);
        trigger.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
    });
});

document.addEventListener('click', () => closeCompanyTooltips());
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        closeCompanyTooltips();
    }
});
window.addEventListener('scroll', () => closeCompanyTooltips(), { passive: true });
