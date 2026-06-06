const navMenu = document.getElementById('nav-menu');
const hamburgerBtn = document.getElementById('toggle-menu');
const mobileOverlay = document.querySelector('.mobile-menu-overlay');
const mainMenuLinks = document.querySelectorAll('.nav-menu > li > a');
const dropdownItems = document.querySelectorAll('.nav-menu > li.has-dropdown');
const dropdownCloseButtons = document.querySelectorAll('.dropdown-close');
const MOBILE_BREAKPOINT = 992; // width in px where hamburger behavior starts

const closeMobileMenu = () => {
	if (!navMenu) return;
	navMenu.classList.remove('show');
	hamburgerBtn?.classList.remove('open');
	hamburgerBtn?.setAttribute('aria-expanded', 'false');
	if (mobileOverlay) {
		mobileOverlay.style.display = 'none';
		mobileOverlay.classList.remove('show');
	}
};

const openMobileMenu = () => {
	if (!navMenu) return;
	navMenu.classList.add('show');
	hamburgerBtn?.classList.add('open');
	hamburgerBtn?.setAttribute('aria-expanded', 'true');
	if (mobileOverlay) {
		mobileOverlay.style.display = 'block';
		mobileOverlay.classList.add('show');
	}
};

if (hamburgerBtn && navMenu) {
	hamburgerBtn.addEventListener('click', () => {
		if (window.innerWidth > MOBILE_BREAKPOINT) return;
		if (navMenu.classList.contains('show')) {
			closeMobileMenu();
		} else {
			openMobileMenu();
		}
	});
}

mainMenuLinks.forEach(link => {
	link.addEventListener('click', () => {
		if (window.innerWidth <= MOBILE_BREAKPOINT && link.closest('.has-dropdown')) return;
		if (window.innerWidth <= MOBILE_BREAKPOINT) closeMobileMenu();
	});
});

dropdownItems.forEach(item => {
	const toggle = item.querySelector('.tools-toggle');
	if (!toggle) return;

	toggle.addEventListener('click', event => {
		if (window.innerWidth > MOBILE_BREAKPOINT) return;
		event.preventDefault();
		item.classList.toggle('active');
	});
});

dropdownCloseButtons.forEach(button => {
	button.addEventListener('click', () => {
		button.closest('.has-dropdown')?.classList.remove('active');
	});
});

if (mobileOverlay) {
	mobileOverlay.addEventListener('click', closeMobileMenu);
}

document.addEventListener('click', event => {
	if (!navMenu || !hamburgerBtn) return;
	if (window.innerWidth <= MOBILE_BREAKPOINT) {
		if (!navMenu.contains(event.target) && !hamburgerBtn.contains(event.target)) {
			if (navMenu.classList.contains('show')) {
				closeMobileMenu();
			}
		}
	}
});

if (window.innerWidth <= MOBILE_BREAKPOINT) {
	navMenu?.classList.remove('show');
	hamburgerBtn?.classList.remove('open');
	hamburgerBtn?.setAttribute('aria-expanded', 'false');
	if (mobileOverlay) {
		mobileOverlay.style.display = 'none';
		mobileOverlay.classList.remove('show');
	}
}

// Close mobile menu when resizing back to desktop and ensure state sync
window.addEventListener('resize', () => {
	if (!navMenu || !hamburgerBtn) return;
	if (window.innerWidth > MOBILE_BREAKPOINT) {
		navMenu.classList.remove('show');
		dropdownItems.forEach(item => item.classList.remove('active'));
		hamburgerBtn.classList.remove('open');
		hamburgerBtn.setAttribute('aria-expanded', 'false');
		if (mobileOverlay) {
			mobileOverlay.style.display = 'none';
			mobileOverlay.classList.remove('show');
		}
	}
});

