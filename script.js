/* =============================================
   TEXOFLEX – script.js
   Handles:
   1. Sticky header (show/hide on scroll)
   2. Hero image carousel with thumbnails
   3. Image zoom-on-hover (follow cursor)
   4. FAQ accordion
   5. Manufacturing process tabs
   6. Product variant tabs
   7. Hamburger / mobile nav
   ============================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* =============================================
     1. STICKY HEADER – hide on scroll down, show on scroll up
     ============================================= */
  const header = document.getElementById('siteHeader');
  let lastScrollY = window.scrollY;
  let ticking = false;

  const handleScroll = () => {
    const currentY = window.scrollY;

    if (currentY > lastScrollY && currentY > 80) {
      // Scrolling down — hide header
      header.classList.add('header-hidden');
    } else {
      // Scrolling up — show header
      header.classList.remove('header-hidden');
    }

    // Add shadow when scrolled
    if (currentY > 10) {
      header.classList.add('header-scrolled');
    } else {
      header.classList.remove('header-scrolled');
    }

    lastScrollY = currentY;
    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(handleScroll);
      ticking = true;
    }
  }, { passive: true });


  /* =============================================
     2. HERO CAROUSEL – slide switching with thumbnails
     ============================================= */
  const slides   = document.querySelectorAll('.carousel-slide');
  const thumbs   = document.querySelectorAll('.thumb');
  let currentIdx = 0;
  let autoTimer  = null;

  /**
   * Go to a specific slide index
   * @param {number} idx
   */
  const goToSlide = (idx) => {
    slides[currentIdx].classList.remove('active');
    thumbs[currentIdx].classList.remove('active');
    currentIdx = (idx + slides.length) % slides.length;
    slides[currentIdx].classList.add('active');
    thumbs[currentIdx].classList.add('active');
  };

  // Thumbnail click
  thumbs.forEach((thumb) => {
    thumb.addEventListener('click', () => {
      const idx = parseInt(thumb.dataset.index, 10);
      clearInterval(autoTimer);
      goToSlide(idx);
      startAutoPlay();
    });
  });

  // Auto-advance every 5 seconds
  const startAutoPlay = () => {
    autoTimer = setInterval(() => {
      goToSlide(currentIdx + 1);
    }, 5000);
  };

  startAutoPlay();


  /* =============================================
     3. IMAGE ZOOM-ON-HOVER (follow cursor)
     - Activates on each .zoom-wrapper element
     ============================================= */
  const ZOOM_SCALE = 2.2;

  document.querySelectorAll('.zoom-wrapper').forEach((wrapper) => {
    const img = wrapper.querySelector('.zoom-img');

    wrapper.addEventListener('mousemove', (e) => {
      const rect = wrapper.getBoundingClientRect();
      // Cursor position as percentage within the element
      const xPct = ((e.clientX - rect.left) / rect.width)  * 100;
      const yPct = ((e.clientY - rect.top)  / rect.height) * 100;

      img.style.transformOrigin = `${xPct}% ${yPct}%`;
      img.style.transform = `scale(${ZOOM_SCALE})`;
    });

    wrapper.addEventListener('mouseleave', () => {
      img.style.transform = 'scale(1)';
      img.style.transformOrigin = 'center center';
    });
  });


  /* =============================================
     4. FAQ ACCORDION
     ============================================= */
  document.querySelectorAll('.faq-question').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item   = btn.closest('.faq-item');
      const answer = item.querySelector('.faq-answer');
      const isOpen = btn.getAttribute('aria-expanded') === 'true';

      // Close all others
      document.querySelectorAll('.faq-question').forEach((otherBtn) => {
        if (otherBtn !== btn) {
          otherBtn.setAttribute('aria-expanded', 'false');
          const otherAnswer = otherBtn.closest('.faq-item').querySelector('.faq-answer');
          if (otherAnswer) otherAnswer.classList.remove('open');
        }
      });

      // Toggle current
      if (isOpen) {
        btn.setAttribute('aria-expanded', 'false');
        answer.classList.remove('open');
      } else {
        btn.setAttribute('aria-expanded', 'true');
        answer.classList.add('open');
      }
    });
  });


  /* =============================================
     5. MANUFACTURING PROCESS TABS
     ============================================= */
  const mfgTabs   = document.querySelectorAll('.mfg-tab');
  const mfgPanels = document.querySelectorAll('.mfg-panel');

  mfgTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;

      // Update active tab
      mfgTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      // Show matching panel
      mfgPanels.forEach((panel) => {
        if (panel.id === `tab-${target}`) {
          panel.classList.add('active');
        } else {
          panel.classList.remove('active');
        }
      });
    });
  });


  /* =============================================
     6. PRODUCT VARIANT TABS (hero section)
     ============================================= */
  document.querySelectorAll('.tab-item').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.tab-item').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      // In a real implementation you'd swap product content here
    });
  });


  /* =============================================
     7. HAMBURGER / MOBILE NAV TOGGLE
     ============================================= */
  const hamburger = document.getElementById('hamburger');
  const mobileNav = document.getElementById('mobileNav');

  hamburger.addEventListener('click', () => {
    const isOpen = mobileNav.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', isOpen.toString());

    // Animate hamburger to X
    const spans = hamburger.querySelectorAll('span');
    if (isOpen) {
      spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
      spans[1].style.opacity   = '0';
      spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
    } else {
      spans[0].style.transform = '';
      spans[1].style.opacity   = '';
      spans[2].style.transform = '';
    }
  });

  // Close mobile nav when clicking outside
  document.addEventListener('click', (e) => {
    if (!hamburger.contains(e.target) && !mobileNav.contains(e.target)) {
      mobileNav.classList.remove('open');
      hamburger.querySelectorAll('span').forEach(s => {
        s.style.transform = '';
        s.style.opacity   = '';
      });
    }
  });


  /* =============================================
     8. SMOOTH SCROLL-IN ANIMATION
     (fade + slide-up on section enter)
     ============================================= */
  const animateSections = document.querySelectorAll(
    '.feature-card, .app-card, .testimonial-card, .portfolio-card, .resource-item'
  );

  // Set initial hidden state
  animateSections.forEach((el) => {
    el.style.opacity   = '0';
    el.style.transform = 'translateY(24px)';
    el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          // Stagger delay based on sibling index
          const siblings = Array.from(entry.target.parentElement.children);
          const idx = siblings.indexOf(entry.target);
          entry.target.style.transitionDelay = `${idx * 80}ms`;
          entry.target.style.opacity   = '1';
          entry.target.style.transform = 'translateY(0)';
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  animateSections.forEach((el) => observer.observe(el));

});
