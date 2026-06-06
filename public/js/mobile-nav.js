/**
 * Mobile Navigation for McPDF Pro Modern Design
 * Add this script at the end of your pages or include as separate file
 */

document.addEventListener('DOMContentLoaded', function() {
  // Create mobile navigation elements if they don't exist
  initializeMobileNav();
  
  // Get elements
  const mobileToggle = document.querySelector('.modern-mobile-toggle');
  const overlay = document.querySelector('.modern-nav-overlay');
  const drawer = document.querySelector('.modern-nav-drawer');
  const closeBtn = document.querySelector('.modern-nav-drawer-close');
  const body = document.body;
  
  // Open menu
  if (mobileToggle) {
    mobileToggle.addEventListener('click', function() {
      overlay.classList.add('active');
      drawer.classList.add('active');
      body.classList.add('menu-open');
    });
  }
  
  // Close menu function
  function closeMenu() {
    overlay.classList.remove('active');
    drawer.classList.remove('active');
    body.classList.remove('menu-open');
  }
  
  // Close on overlay click
  if (overlay) {
    overlay.addEventListener('click', closeMenu);
  }
  
  // Close on close button click
  if (closeBtn) {
    closeBtn.addEventListener('click', closeMenu);
  }
  
  // Close on link click
  const drawerLinks = document.querySelectorAll('.modern-nav-drawer-link');
  drawerLinks.forEach(link => {
    link.addEventListener('click', closeMenu);
  });
  
  // Close on escape key
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
      closeMenu();
    }
  });
});

function initializeMobileNav() {
  // Check if mobile nav already exists
  if (document.querySelector('.modern-nav-drawer')) {
    return;
  }
  
  // Get navigation links from desktop nav
  const desktopNav = document.querySelector('.modern-nav-links');
  if (!desktopNav) return;
  
  const links = Array.from(desktopNav.children);
  
  // Create mobile toggle button
  const mobileToggle = document.createElement('button');
  mobileToggle.className = 'modern-mobile-toggle';
  mobileToggle.innerHTML = '<i class="fas fa-bars"></i>';
  mobileToggle.setAttribute('aria-label', 'Menu');
  
  // Add toggle button to nav
  const nav = document.querySelector('.modern-nav');
  if (nav) {
    nav.appendChild(mobileToggle);
  }
  
  // Create overlay
  const overlay = document.createElement('div');
  overlay.className = 'modern-nav-overlay';
  document.body.appendChild(overlay);
  
  // Create drawer
  const drawer = document.createElement('div');
  drawer.className = 'modern-nav-drawer';
  
  // Create drawer header
  const drawerHeader = document.createElement('div');
  drawerHeader.className = 'modern-nav-drawer-header';
  drawerHeader.innerHTML = `
    <div class="modern-logo">
      <img src="/images/mcpdf-pro-mark.svg" alt="McPDF Pro" style="width: 32px; height: 32px;">
      <span style="font-weight: 700; font-size: 18px;">McPDF Pro</span>
    </div>
    <button class="modern-nav-drawer-close" aria-label="Close menu">
      <i class="fas fa-times"></i>
    </button>
  `;
  drawer.appendChild(drawerHeader);
  
  // Create drawer links container
  const drawerLinks = document.createElement('div');
  drawerLinks.className = 'modern-nav-drawer-links';
  
  // Copy links to drawer (excluding buttons)
  links.forEach(item => {
    const link = item.querySelector('a');
    if (link) {
      const drawerLink = document.createElement('a');
      drawerLink.href = link.href;
      drawerLink.textContent = link.textContent;
      
      // Check if it's a button-styled link
      if (link.classList.contains('modern-btn')) {
        drawerLink.className = 'modern-btn';
      } else {
        drawerLink.className = 'modern-nav-drawer-link';
      }
      
      drawerLinks.appendChild(drawerLink);
    }
  });
  
  drawer.appendChild(drawerLinks);
  document.body.appendChild(drawer);
}

// Export for use in modules if needed
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { initializeMobileNav };
}
