// Contact form handling (Web3Forms integration)
const contactForm = document.getElementById('contactForm');

if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const submitBtn = document.getElementById('submitBtn');
    const formStatus = document.getElementById('formStatus');
    const formData = new FormData(contactForm);
    const payload = Object.fromEntries(formData.entries());

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';
    }
    if (formStatus) {
      formStatus.style.display = 'none';
    }

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const result = await response.json();

      if (response.ok && result.success) {
        if (formStatus) {
          formStatus.textContent = 'Thank you! Your message has been sent successfully.';
          formStatus.style.color = '#4ade80';
          formStatus.style.display = 'block';
        }
        contactForm.reset();
      } else {
        throw new Error(result.message || 'Something went wrong. Please try again.');
      }
    } catch (error) {
      if (formStatus) {
        formStatus.textContent = 'Failed to send message. Please try again later.';
        formStatus.style.color = '#f87171';
        formStatus.style.display = 'block';
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Send Message';
      }
    }
  });
}

// Stop video playback when any demo modal is closed
document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lenis smooth scroll with safe fallback when offline
  let lenis = null;
  if (typeof Lenis !== 'undefined') {
    lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.2
    });

    const lenisRaf = (time) => {
      lenis.raf(time);
      requestAnimationFrame(lenisRaf);
    };
    requestAnimationFrame(lenisRaf);
  }

  /** Smoothly scroll to a numeric Y offset or DOM element via Lenis (or native fallback). */
  const smoothScrollTo = (target, offset = 0) => {
    if (lenis) {
      lenis.scrollTo(target, { offset });
    } else if (typeof target === 'number') {
      window.scrollTo({ top: target, behavior: 'smooth' });
    } else if (target instanceof Element) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Route in-page anchor links through Lenis and close mobile navbar collapse if open
  const navCollapseEl = document.getElementById('menu');
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#') {
        if (href === '#') {
          e.preventDefault();
          smoothScrollTo(0);
        }
        return;
      }
      const targetEl = document.querySelector(href);
      if (!targetEl) return;
      e.preventDefault();
      smoothScrollTo(targetEl);
      if (navCollapseEl && navCollapseEl.classList.contains('show') && typeof bootstrap !== 'undefined') {
        const bsCollapse = bootstrap.Collapse.getInstance(navCollapseEl);
        if (bsCollapse) bsCollapse.hide();
      }
    });
  });

  const modalVideoPairs = [
    { modalId: 'videoModal', videoId: 'demoVideo' },
    { modalId: 'auraTypeVideoModal', videoId: 'auraTypeVideo' },
    { modalId: 'varanasiWebsiteModal', videoId: 'varanasiWebsiteVideo' },
    { modalId: 'varanasiAdminModal', videoId: 'varanasiAdminVideo' }
  ];

  modalVideoPairs.forEach(({ modalId, videoId }) => {
    const modalEl = document.getElementById(modalId);
    if (modalEl) {
      modalEl.addEventListener('show.bs.modal', () => {
        if (lenis) lenis.stop();
      });
      modalEl.addEventListener('hidden.bs.modal', () => {
        if (lenis) lenis.start();
        const video = document.getElementById(videoId);
        if (video) {
          video.pause();
          video.currentTime = 0; // Reset video position to start
        }
      });
    }
  });

  // Interactive skills background watermark and ambient center glow effect
  const skillsSection = document.getElementById('skills');
  const skills = document.querySelectorAll('#skills .skill');
  const glowCenter = document.getElementById('skillsGlowCenter');
  
  if (skillsSection && skills.length > 0) {
    // Create watermark element dynamically if it doesn't exist
    let watermark = skillsSection.querySelector('.skills-bg-watermark');
    if (!watermark) {
      watermark = document.createElement('div');
      watermark.className = 'skills-bg-watermark';
      skillsSection.appendChild(watermark);
    }
    
    // Add event listeners for hover and hold interactions
    skills.forEach(skill => {
      const iconClass = skill.getAttribute('data-icon');
      const glowColor = skill.getAttribute('data-glow');
      
      const activateEffect = () => {
        // Immediately clean up any previous flying giant logos to prevent overlaps when switching quickly
        const existingFlyingLogos = skillsSection.querySelectorAll('.flying-giant-logo');
        existingFlyingLogos.forEach(el => el.remove());

        // Ensure no other skill remains in active-icon state
        skills.forEach(s => {
          if (s !== skill) {
            s.classList.remove('active-icon');
            s.style.removeProperty('min-width');
          }
        });

        // Lock the current badge width dynamically to prevent resize flicker
        const currentWidth = skill.offsetWidth;
        skill.style.minWidth = `${currentWidth}px`;

        // Toggle text to icon on the badge itself
        skill.classList.add('active-icon');

        // Pause floating background logos
        skillsSection.classList.add('skills-active-state');
        
        // Show giant watermark (letters spaced out evenly, logo sitting behind center, 90% visible)
        const fullName = skill.getAttribute('data-full-name');
        const skillTextEl = skill.querySelector('.skill-text');
        const text = (fullName || (skillTextEl ? skillTextEl.textContent.trim() : skill.textContent.trim())).toUpperCase();
        const len = text.length;
        
        let fontSize = '8vw';
        if (len <= 3) {
          fontSize = '16vw';
        } else if (len <= 5) {
          fontSize = '13vw';
        } else if (len <= 7) {
          fontSize = '10vw';
        } else if (len > 15) {
          fontSize = '4.2vw';
        } else if (len > 10) {
          fontSize = '6vw';
        }

        // Render words and letters cleanly (supports multi-word stacking on mobile)
        const words = text.split(' ');
        if (words.length > 1) {
          watermark.classList.add('multi-word');
          let wordsHTML = '';
          words.forEach(word => {
            let wordLettersHTML = '';
            for (let i = 0; i < word.length; i++) {
              wordLettersHTML += `<span class="watermark-letter" style="font-size: ${fontSize};">${word[i]}</span>`;
            }
            wordsHTML += `<div class="watermark-word">${wordLettersHTML}</div>`;
          });
          watermark.innerHTML = wordsHTML;
        } else {
          watermark.classList.remove('multi-word');
          let lettersHTML = '';
          for (let i = 0; i < len; i++) {
            lettersHTML += `<span class="watermark-letter" style="font-size: ${fontSize};">${text[i]}</span>`;
          }
          watermark.innerHTML = lettersHTML;
        }
        watermark.style.setProperty('--watermark-color', glowColor);
        watermark.classList.add('active');
        
        // Activate center ambient glow color (radiating to sides)
        if (glowCenter) {
          glowCenter.style.setProperty('--glow-color', glowColor);
          glowCenter.style.opacity = '0.85'; // High visibility glow radiating from center
        }

        // Cinematic flying giant logo from badge to center
        const rect = skill.getBoundingClientRect();
        const parentRect = skillsSection.getBoundingClientRect();
        const startX = rect.left - parentRect.left + rect.width / 2;
        const startY = rect.top - parentRect.top + rect.height / 2;
        
        const flyingLogo = document.createElement('div');
        flyingLogo.className = 'flying-giant-logo';
        flyingLogo.style.setProperty('--start-x', `${startX}px`);
        flyingLogo.style.setProperty('--start-y', `${startY}px`);
        flyingLogo.style.setProperty('--brand-color', glowColor);
        flyingLogo.innerHTML = `<i class="${iconClass}"></i>`;
        skillsSection.appendChild(flyingLogo);
        
        // Auto-remove after animation finishes (under 2 sec)
        setTimeout(() => {
          flyingLogo.remove();
        }, 2000);
      };
      
      const deactivateEffect = () => {
        // Toggle icon back to text on the badge itself and release width lock
        skill.classList.remove('active-icon');
        skill.style.removeProperty('min-width');

        // Resume floating background logos
        skillsSection.classList.remove('skills-active-state');
        watermark.classList.remove('active');
        
        // Instantly remove the flying giant logo when hover/tap ends so it does not linger in center
        const existingFlyingLogos = skillsSection.querySelectorAll('.flying-giant-logo');
        existingFlyingLogos.forEach(el => el.remove());
        
        // Revert ambient glow to invisible
        if (glowCenter) {
          glowCenter.style.removeProperty('--glow-color');
          glowCenter.style.opacity = '0'; // Completely invisible by default
        }
      };
      
      // Desktop mouse events
      skill.addEventListener('mouseenter', activateEffect);
      skill.addEventListener('mouseleave', deactivateEffect);
      
      // Touch/Hold events
      skill.addEventListener('mousedown', activateEffect);
      skill.addEventListener('mouseup', deactivateEffect);
      skill.addEventListener('touchstart', (e) => {
        activateEffect();
      }, { passive: true });
      skill.addEventListener('touchend', deactivateEffect, { passive: true });
    });

    // Floating logos physics bounce engine
    const floatingLogos = document.querySelectorAll('#skills .floating-logo');
    const logoData = [];
    
    const initLogos = () => {
      const containerWidth = skillsSection.clientWidth;
      const containerHeight = skillsSection.clientHeight;
      
      floatingLogos.forEach((logo, index) => {
        const size = 64; // Appx size of logo (font-size is 64px)
        
        // Setup initial position randomly inside boundaries
        const x = Math.random() * (containerWidth - size);
        const y = Math.random() * (containerHeight - size);
        
        // Velocity vectors (pixels per frame)
        const vx = (Math.random() * 0.4 + 0.2) * (Math.random() < 0.5 ? -1 : 1);
        const vy = (Math.random() * 0.4 + 0.2) * (Math.random() < 0.5 ? -1 : 1);
        
        logoData[index] = {
          element: logo,
          x: x,
          y: y,
          vx: vx,
          vy: vy,
          size: size
        };
        
        logo.style.position = 'absolute';
        logo.style.left = '0';
        logo.style.top = '0';
        logo.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      });
    };
    
    initLogos();

    // Interactive kick/bounce when mouse touches or user taps a floating logo
    floatingLogos.forEach((logo, index) => {
      const kickLogo = () => {
        const data = logoData[index];
        if (!data) return;
        const angle = Math.random() * Math.PI * 2;
        const speed = 4.5 + Math.random() * 3.5;
        data.vx = Math.cos(angle) * speed;
        data.vy = Math.sin(angle) * speed;
      };

      logo.addEventListener('mouseenter', kickLogo);
      logo.addEventListener('click', kickLogo);
      logo.addEventListener('touchstart', kickLogo, { passive: true });
    });
    
    window.addEventListener('resize', () => {
      initLogos();
    });
    
    const updatePhysics = () => {
      if (!skillsSection.classList.contains('skills-active-state')) {
        const containerWidth = skillsSection.clientWidth;
        const containerHeight = skillsSection.clientHeight;
        
        logoData.forEach(logo => {
          // Smoothly damp high-speed bursts back to gentle floating drift
          const currentSpeed = Math.hypot(logo.vx, logo.vy);
          if (currentSpeed > 0.75) {
            logo.vx *= 0.975;
            logo.vy *= 0.975;
          }

          logo.x += logo.vx;
          logo.y += logo.vy;
          
          // Collision logic with left & right borders
          if (logo.x <= 0) {
            logo.x = 0;
            logo.vx *= -1;
          } else if (logo.x >= containerWidth - logo.size) {
            logo.x = containerWidth - logo.size;
            logo.vx *= -1;
          }
          
          // Collision logic with top & bottom borders
          if (logo.y <= 0) {
            logo.y = 0;
            logo.vy *= -1;
          } else if (logo.y >= containerHeight - logo.size) {
            logo.y = containerHeight - logo.size;
            logo.vy *= -1;
          }
          
          logo.element.style.transform = `translate3d(${logo.x}px, ${logo.y}px, 0)`;
        });
      }
      requestAnimationFrame(updatePhysics);
    };
    
    updatePhysics();
  }

  // Typewriter effect for Hero Subtitle (Looping through multiple skills)
  const typewriterElement = document.getElementById('typewriter');
  if (typewriterElement) {
    const phrases = [
      "AI-Assisted Web & Software Developer",
      "Full Stack PHP & MySQL Developer",
      "Node.js & Express Developer",
      "Responsive UI/UX Designer",
      "JavaScript Specialist",
      "Web Application Creator"
    ];
    
    typewriterElement.innerHTML = "";
    
    // Create text container and blinking cursor element
    const textSpan = document.createElement('span');
    const cursorSpan = document.createElement('span');
    cursorSpan.className = 'typewriter-cursor';
    cursorSpan.innerHTML = '|';
    typewriterElement.appendChild(textSpan);
    typewriterElement.appendChild(cursorSpan);
    
    let phraseIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    
    const type = () => {
      const currentPhrase = phrases[phraseIndex];
      
      if (isDeleting) {
        textSpan.innerHTML = currentPhrase.substring(0, charIndex - 1);
        charIndex--;
      } else {
        textSpan.innerHTML = currentPhrase.substring(0, charIndex + 1);
        charIndex++;
      }
      
      let typingSpeed = isDeleting ? 40 : 80; // Deletion is faster than typing
      
      if (!isDeleting && charIndex === currentPhrase.length) {
        typingSpeed = 2000; // Hold word on screen for 2s
        isDeleting = true;
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length; // Cycle phrases
        typingSpeed = 500; // Small delay before next word starts typing
      }
      
      setTimeout(type, typingSpeed);
    };
    
    setTimeout(type, 500); // Initial delay before animation starts
  }

  // Scroll-driven single-stage sticky card transitions for Projects
  const projectRunway = document.querySelector('.projects-tree-container');
  const projectStickyWrapper = document.querySelector('.projects-sticky-wrapper');
  const projectStage = document.querySelector('.projects-sticky-stage');
  const projectCards = document.querySelectorAll('.projects-sticky-stage .project-tree-item');

  if (projectRunway && projectStickyWrapper && projectStage && projectCards.length > 0) {
    const totalCards = projectCards.length;
    const transitions = totalCards - 1;
    let scrollRafPending = false;

    const easeInOut = (t) => t * t * (3 - 2 * t);

    // Match stage height to the tallest card (Project 4) natural height without inner scrollbar
    const syncStageHeight = () => {
      let maxCardHeight = 0;
      projectCards.forEach((card) => {
        const prevHeight = card.style.height;
        const prevBottom = card.style.bottom;
        card.style.bottom = 'auto';
        card.style.height = 'auto';
        const h = card.offsetHeight;
        if (h > maxCardHeight) maxCardHeight = h;
        card.style.bottom = prevBottom;
        card.style.height = prevHeight;
      });
      if (maxCardHeight > 0) {
        if (window.innerWidth <= 576) {
          projectStage.style.height = `${Math.min(maxCardHeight, window.innerHeight - 150)}px`;
        } else if (window.innerWidth <= 768) {
          projectStage.style.height = `${Math.min(maxCardHeight, window.innerHeight - 165)}px`;
        } else if (window.innerWidth <= 1024) {
          projectStage.style.height = `${Math.min(maxCardHeight, window.innerHeight - 180)}px`;
        } else {
          projectStage.style.height = `${Math.max(420, Math.min(maxCardHeight, window.innerHeight - 210))}px`;
        }
      }
    };

    let lastPageScrollAt = 0;

    // Only allow inner card scroll when settled at sticky position, cursor is over details, and user paused screen scroll
    projectCards.forEach((card) => {
      card.addEventListener('wheel', (e) => {
        const isSettledAndScrollable =
          card.style.overflowY === 'auto' &&
          card.scrollHeight > card.clientHeight + 2 &&
          Boolean(e.target.closest('.project-tree-branches')) &&
          performance.now() - lastPageScrollAt > 250;

        if (!isSettledAndScrollable) {
          card.removeAttribute('data-lenis-prevent');
          return;
        }
        const atTop = card.scrollTop <= 1;
        const atBottom = card.scrollTop + card.clientHeight >= card.scrollHeight - 1;
        if ((e.deltaY > 0 && !atBottom) || (e.deltaY < 0 && !atTop)) {
          card.setAttribute('data-lenis-prevent', '');
        } else {
          card.removeAttribute('data-lenis-prevent');
        }
      }, { capture: true, passive: true });
    });

    const updateProjectStage = () => {
      scrollRafPending = false;
      const stickyTop = 80;
      const runwayRect = projectRunway.getBoundingClientRect();
      const maxScroll = Math.max(1, projectRunway.offsetHeight - projectStickyWrapper.offsetHeight);
      const scrolled = Math.min(maxScroll, Math.max(0, stickyTop - runwayRect.top));
      const progress = scrolled / maxScroll; // 0.0 to 1.0 across all projects
      const isStageStuck = runwayRect.top <= stickyTop + 4 && runwayRect.top >= stickyTop - maxScroll - 4;

      if (transitions <= 0) return;

      const segmentLen = 1 / transitions;
      const activeSegment = Math.min(transitions - 1, Math.floor(progress / segmentLen));
      const localP = Math.min(1, Math.max(0, (progress - activeSegment * segmentLen) / segmentLen));

      // First 35% of each segment is a calm dwell zone so small scrolls don't jump cards
      const dwellRatio = 0.35;
      const rawT = localP <= dwellRatio ? 0 : (localP - dwellRatio) / (1 - dwellRatio);
      const t = easeInOut(Math.min(1, Math.max(0, rawT)));

      projectCards.forEach((card, index) => {
        card.style.zIndex = index + 1;
        let cardOpacity = 0;

        if (index < activeSegment) {
          // Already passed cards stay hidden behind
          card.style.opacity = '0';
          card.style.transform = 'scale(0.92) translateY(-24px)';
          card.style.pointerEvents = 'none';
        } else if (index === activeSegment) {
          // Current active card (fades & scales back as next card rises inside the frame)
          cardOpacity = 1 - t;
          const scale = 1 - t * 0.08;
          const translateY = -t * 24;
          card.style.opacity = cardOpacity.toFixed(3);
          card.style.transform = `scale(${scale.toFixed(3)}) translateY(${translateY.toFixed(1)}px)`;
          card.style.pointerEvents = t > 0.5 ? 'none' : 'auto';
        } else if (index === activeSegment + 1) {
          // Next incoming card rises up inside the exact same card box
          cardOpacity = t;
          const translateY = (1 - t) * 100;
          card.style.opacity = cardOpacity.toFixed(3);
          card.style.transform = `translateY(${translateY.toFixed(1)}%)`;
          card.style.pointerEvents = t > 0.5 ? 'auto' : 'none';
        } else {
          // Upcoming cards wait below inside overflow: hidden
          card.style.opacity = '0';
          card.style.transform = 'translateY(100%)';
          card.style.pointerEvents = 'none';
        }

        const allowInnerScroll = isStageStuck && cardOpacity >= 0.98;
        card.style.overflowY = allowInnerScroll ? 'auto' : 'hidden';
        if (cardOpacity <= 0.02 && card.scrollTop !== 0) {
          card.scrollTop = 0;
        }
      });
    };

    const onScrollOrResize = () => {
      lastPageScrollAt = performance.now();
      if (!scrollRafPending) {
        scrollRafPending = true;
        requestAnimationFrame(updateProjectStage);
      }
    };

    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', () => {
      syncStageHeight();
      onScrollOrResize();
    }, { passive: true });
    syncStageHeight();
    updateProjectStage();
  }

  // Active Navbar Underline ScrollSpy + Vivo Floating Left Sidebar
  const mainNavbar = document.querySelector('.navbar');
  const navLinks = document.querySelectorAll('.navbar-nav .nav-link');
  const vivoSideNav = document.getElementById('vivoSideNav');
  const vivoNavItems = document.querySelectorAll('.vivo-nav-item');
  const aboutSection = document.getElementById('about');

  const spySections = Array.from(navLinks)
    .map(link => {
      const id = link.getAttribute('href');
      return id && id.startsWith('#') ? { id, link, el: document.querySelector(id) } : null;
    })
    .filter(item => item && item.el);

  const updateActiveNavLink = () => {
    const scrollMarker = window.innerHeight * 0.35;
    let activeId = null;

    spySections.forEach(({ id, el }) => {
      const rect = el.getBoundingClientRect();
      if (rect.top <= scrollMarker) {
        activeId = id;
      }
    });

    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 20) {
      activeId = spySections[spySections.length - 1]?.id || activeId;
    }

    navLinks.forEach(l => {
      l.classList.toggle('active', l.getAttribute('href') === activeId);
    });

    // Vivo Side Nav: appear at the exact moment About gets highlighted in header, then hide top header
    if (vivoSideNav && aboutSection) {
      const aboutRect = aboutSection.getBoundingClientRect();
      const hasReachedAbout = activeId !== null;
      vivoSideNav.classList.toggle('is-visible', hasReachedAbout);

      if (mainNavbar) {
        mainNavbar.classList.toggle('navbar-hidden', hasReachedAbout);
      }

      const isPastAbout = aboutRect.bottom <= window.innerHeight * 0.25;
      vivoSideNav.classList.toggle('is-collapsed', isPastAbout);

      vivoNavItems.forEach(item => {
        item.classList.toggle('active', item.getAttribute('data-section') === activeId);
      });
    }
  };

  let navRafPending = false;
  window.addEventListener('scroll', () => {
    if (!navRafPending) {
      navRafPending = true;
      requestAnimationFrame(() => {
        navRafPending = false;
        updateActiveNavLink();
      });
    }
  }, { passive: true });
  updateActiveNavLink();

  // Scroll-Driven Book Page-Flip Animation for Experience Section
  const expRunway = document.querySelector('.experience-book-runway');
  const expSticky = document.querySelector('.experience-sticky-wrapper');
  const expStage = document.querySelector('.experience-book-stage');
  const expPage1 = document.querySelector('.exp-page-1');
  const expPage2 = document.querySelector('.exp-page-2');
  const expSliderThumb = document.querySelector('.exp-scroll-slider-thumb');

  if (expRunway && expSticky && expStage && expPage1 && expPage2) {
    let expRafPending = false;
    const easeInOut = (t) => t * t * (3 - 2 * t);

    const syncExpHeight = () => {
      expPage1.style.bottom = 'auto';
      expPage2.style.bottom = 'auto';
      expPage1.style.height = 'auto';
      expPage2.style.height = 'auto';
      const maxH = Math.max(expPage1.offsetHeight, expPage2.offsetHeight);
      expPage1.style.bottom = '';
      expPage2.style.bottom = '';
      expPage1.style.height = '100%';
      expPage2.style.height = '100%';
      if (maxH > 0) {
        if (window.innerWidth <= 576) {
          expStage.style.height = `${Math.min(maxH, window.innerHeight - 120)}px`;
        } else if (window.innerWidth <= 1024) {
          expStage.style.height = `${Math.min(maxH, window.innerHeight - 130)}px`;
        } else {
          expStage.style.height = `${Math.min(maxH, window.innerHeight - 135)}px`;
        }
      }
    };

    const updateExpBook = () => {
      expRafPending = false;
      const stickyTop = 90;
      const runwayRect = expRunway.getBoundingClientRect();
      const maxScroll = Math.max(1, expRunway.offsetHeight - expSticky.offsetHeight);
      const scrolled = Math.min(maxScroll, Math.max(0, stickyTop - runwayRect.top));
      const progress = scrolled / maxScroll; // 0 to 1

      // Dwell on Page 1 (0..0.25), flip page (0.25..0.80), dwell on Page 2 (0.80..1.0)
      const rawT = progress <= 0.25 ? 0 : progress >= 0.8 ? 1 : (progress - 0.25) / 0.55;
      const t = easeInOut(rawT);

      // Page 1 flips open/away to the left like turning a book page
      expPage1.style.zIndex = '2';
      expPage1.style.transform = `rotateY(${(-t * 115).toFixed(2)}deg)`;
      expPage1.style.opacity = Math.max(0, 1 - t * 1.25).toFixed(3);
      expPage1.style.pointerEvents = t > 0.45 ? 'none' : 'auto';

      // Page 2 sits cleanly underneath in the center and comes into full focus
      expPage2.style.zIndex = '1';
      expPage2.style.transform = `scale(${(0.94 + t * 0.06).toFixed(3)}) translateX(${((1 - t) * 18).toFixed(1)}px)`;
      expPage2.style.opacity = Math.min(1, 0.2 + t * 0.8).toFixed(3);
      expPage2.style.pointerEvents = t > 0.45 ? 'auto' : 'none';

      // Sync iQOO-style bottom pill slider thumb (left half -> right half)
      if (expSliderThumb) {
        expSliderThumb.style.transform = `translateX(${(t * 100).toFixed(2)}%)`;
      }
    };

    const onExpScroll = () => {
      if (!expRafPending) {
        expRafPending = true;
        requestAnimationFrame(updateExpBook);
      }
    };

    window.addEventListener('scroll', onExpScroll, { passive: true });
    window.addEventListener('resize', () => {
      syncExpHeight();
      onExpScroll();
    }, { passive: true });

    syncExpHeight();
    updateExpBook();
  }

  // Certificates 3D Coverflow & Camera-Dial Ruler (Scroll-Driven, iQOO 15R Style)
  const certRunway = document.querySelector('.cert-scroll-runway');
  const certSticky = document.querySelector('.cert-sticky-wrapper');
  const certCards = document.querySelectorAll('.cert-coverflow-card');
  const certDialLabels = document.getElementById('certDialLabels');
  const certDialBtns = document.querySelectorAll('.cert-dial-btn');
  const certDialTicks = document.getElementById('certDialTicks');
  const certStage = document.querySelector('.cert-coverflow-stage');

  if (certCards.length > 0 && certDialBtns.length > 0) {
    const totalCerts = certCards.length;
    let activeCertIndex = -1;
    let isCertManual = false;

    // Generate ruler tick marks
    if (certDialTicks) {
      const totalTicks = 55;
      let ticksHTML = '';
      for (let i = 0; i < totalTicks; i++) {
        ticksHTML += `<span class="cert-tick ${i % 5 === 0 ? 'major' : ''}"></span>`;
      }
      certDialTicks.innerHTML = ticksHTML;
    }

    const updateCoverflow = (newIndex) => {
      const normalized = ((newIndex % totalCerts) + totalCerts) % totalCerts;
      if (normalized === activeCertIndex) return;
      activeCertIndex = normalized;

      certCards.forEach((card, idx) => {
        card.classList.remove('is-center', 'is-left', 'is-right', 'is-back');
        const diff = (idx - activeCertIndex + totalCerts) % totalCerts;
        if (diff === 0) {
          card.classList.add('is-center');
        } else if (diff === 1) {
          card.classList.add('is-right');
        } else if (diff === totalCerts - 1) {
          card.classList.add('is-left');
        } else {
          card.classList.add('is-back');
        }
      });

      certDialBtns.forEach((btn, idx) => {
        btn.classList.toggle('active', idx === activeCertIndex);
      });

      // Center the active certificate's name directly under the center card & above the red needle
      if (certDialLabels && certDialBtns[activeCertIndex]) {
        const activeBtn = certDialBtns[activeCertIndex];
        const btnCenter = activeBtn.offsetLeft + activeBtn.offsetWidth / 2;
        certDialLabels.style.transform = `translateX(${-btnCenter}px)`;
      }

      // Slide ruler ticks cleanly under the fixed center red needle
      if (certDialTicks) {
        const stepPx = 48; // 5 ticks per certificate step
        const centerOffset = -(certDialTicks.scrollWidth / 2) + (1.5 - activeCertIndex) * stepPx;
        certDialTicks.style.transform = `translateX(${centerOffset}px)`;
      }
    };

    // Scroll-driven switching through all certificates
    if (certRunway && certSticky) {
      let certRafPending = false;

      const updateCertOnScroll = () => {
        certRafPending = false;
        const runwayRect = certRunway.getBoundingClientRect();

        // Re-enable scroll-driven mode only once the section is completely below viewport (no layout jump)
        if (isCertManual) {
          if (runwayRect.top > window.innerHeight) {
            isCertManual = false;
            certRunway.style.height = '';
          } else {
            return;
          }
        }

        const stickyTop = 85;
        const maxScroll = Math.max(1, certRunway.offsetHeight - certSticky.offsetHeight);
        const scrolled = Math.min(maxScroll, Math.max(0, stickyTop - runwayRect.top));
        const progress = scrolled / maxScroll; // 0 to 1
        const targetIndex = Math.min(totalCerts - 1, Math.floor(progress * totalCerts));
        updateCoverflow(targetIndex);
      };

      const onCertScroll = () => {
        if (!certRafPending) {
          certRafPending = true;
          requestAnimationFrame(updateCertOnScroll);
        }
      };

      window.addEventListener('scroll', onCertScroll, { passive: true });
      window.addEventListener('resize', () => {
        const current = activeCertIndex;
        activeCertIndex = -1;
        updateCoverflow(current < 0 ? 0 : current);
      }, { passive: true });
    }

    /** Switch certificate manually and release sticky runway so subsequent scroll moves down the page. */
    const selectCertManually = (targetIndex) => {
      updateCoverflow(targetIndex);
      if (isCertManual || !certRunway || !certSticky) return;

      const prevStickyTop = certSticky.getBoundingClientRect().top;
      isCertManual = true;
      certRunway.style.height = 'auto';
      const newStickyTop = certSticky.getBoundingClientRect().top;
      const delta = newStickyTop - prevStickyTop;
      if (Math.abs(delta) > 1) {
        const nextY = Math.max(0, window.scrollY + delta);
        window.scrollTo(0, nextY);
        if (lenis) lenis.scrollTo(nextY, { immediate: true });
      }
    };

    // Also keep click & swipe working seamlessly
    certDialBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = parseInt(btn.getAttribute('data-cert-target'), 10);
        if (!isNaN(target)) selectCertManually(target);
      });
    });

    certCards.forEach((card, idx) => {
      card.addEventListener('click', (e) => {
        if (idx !== activeCertIndex) {
          e.preventDefault();
          selectCertManually(idx);
        }
      });
    });

    if (certStage) {
      let touchStartX = 0;
      certStage.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].clientX;
      }, { passive: true });
      certStage.addEventListener('touchend', (e) => {
        const dx = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(dx) > 40) {
          selectCertManually(dx < 0 ? activeCertIndex + 1 : activeCertIndex - 1);
        }
      }, { passive: true });
    }

    updateCoverflow(0);
  }

  // Live Count-Up Animation for Stats Section (4+, 10+, 100%)
  const statsSection = document.getElementById('statsSection');
  const statCounters = document.querySelectorAll('.stat-counter');

  if (statsSection && statCounters.length > 0) {
    const animateCounters = () => {
      const duration = 1200;
      const startTime = performance.now();

      const step = (now) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / duration);
        const eased = 1 - Math.pow(1 - progress, 3); // Smooth ease-out

        statCounters.forEach((el) => {
          const target = parseInt(el.getAttribute('data-target'), 10) || 0;
          const suffix = el.getAttribute('data-suffix') || '';
          const currentVal = Math.round(eased * target);
          el.textContent = `${currentVal}${suffix}`;
        });

        if (progress < 1) {
          requestAnimationFrame(step);
        }
      };

      requestAnimationFrame(step);
    };

    const statsObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounters();
        } else {
          statCounters.forEach((el) => {
            const suffix = el.getAttribute('data-suffix') || '';
            el.textContent = `0${suffix}`;
          });
        }
      });
    }, { threshold: 0.35 });

    statsObserver.observe(statsSection);
  }

  // Floating Scroll-to-Top Button
  const scrollToTopBtn = document.getElementById('scrollToTopBtn');
  if (scrollToTopBtn) {
    let topBtnRaf = false;
    const toggleScrollTopBtn = () => {
      topBtnRaf = false;
      scrollToTopBtn.classList.toggle('is-visible', window.scrollY > 300);
    };

    window.addEventListener('scroll', () => {
      if (!topBtnRaf) {
        topBtnRaf = true;
        requestAnimationFrame(toggleScrollTopBtn);
      }
    }, { passive: true });

    scrollToTopBtn.addEventListener('click', () => {
      smoothScrollTo(0);
    });

    toggleScrollTopBtn();
  }

  // Education Showcase Auto-Playing & Interactive Sliding Pill Tabs
  const eduSection = document.getElementById('education');
  const eduSlides = document.querySelectorAll('.edu-slide');
  const eduTabBtns = document.querySelectorAll('.edu-tab-btn');
  const eduTabIndicator = document.getElementById('eduTabIndicator');
  const eduShowcase = document.querySelector('.edu-showcase-wrapper');

  if (eduSlides.length > 0 && eduTabBtns.length > 0 && eduTabIndicator) {
    let activeEduIndex = 0;
    let eduAutoTimer = null;
    let isEduVisible = false;

    const syncEduIndicator = (btn) => {
      if (!btn) return;
      eduTabIndicator.style.width = `${btn.offsetWidth}px`;
      eduTabIndicator.style.transform = `translateX(${btn.offsetLeft}px)`;
    };

    const setEduSlide = (index) => {
      activeEduIndex = ((index % eduSlides.length) + eduSlides.length) % eduSlides.length;

      eduSlides.forEach((slide, idx) => {
        slide.classList.toggle('active', idx === activeEduIndex);
      });

      eduTabBtns.forEach((btn, idx) => {
        const isActive = idx === activeEduIndex;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
        if (isActive) syncEduIndicator(btn);
      });
    };

    const startEduAutoPlay = () => {
      stopEduAutoPlay();
      if (!isEduVisible) return;
      eduAutoTimer = setInterval(() => {
        setEduSlide(activeEduIndex + 1);
      }, 3200);
    };

    const stopEduAutoPlay = () => {
      if (eduAutoTimer) {
        clearInterval(eduAutoTimer);
        eduAutoTimer = null;
      }
    };

    eduTabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = parseInt(btn.getAttribute('data-edu-target'), 10);
        if (!isNaN(target)) {
          setEduSlide(target);
          startEduAutoPlay();
        }
      });
    });

    if (eduShowcase) {
      eduShowcase.addEventListener('mouseenter', stopEduAutoPlay);
      eduShowcase.addEventListener('mouseleave', startEduAutoPlay);
    }

    if (eduSection) {
      const eduObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          isEduVisible = entry.isIntersecting;
          if (isEduVisible) {
            syncEduIndicator(eduTabBtns[activeEduIndex]);
            startEduAutoPlay();
          } else {
            stopEduAutoPlay();
          }
        });
      }, { threshold: 0.3 });

      eduObserver.observe(eduSection);
    }

    window.addEventListener('resize', () => {
      syncEduIndicator(eduTabBtns[activeEduIndex]);
    }, { passive: true });

    setEduSlide(0);
  }

  // Hero Theater Curtain Reveal + Automatic Swipe-Up Cue
  const heroRunway = document.getElementById('heroTheaterRunway');
  const heroCurtain = document.getElementById('heroCurtain');
  const heroBehind = document.getElementById('heroBehindSection');
  const curtainCue = document.getElementById('curtainRevealCue');

  if (heroRunway && heroCurtain && heroBehind) {
    let curtainRafPending = false;
    let resetGameToIntro = null;

    const getCurtainMaxScroll = () => Math.max(1, heroRunway.offsetHeight - window.innerHeight);

    const updateHeroCurtain = () => {
      curtainRafPending = false;
      const maxScroll = getCurtainMaxScroll();
      const scrolled = Math.min(maxScroll, Math.max(0, -heroRunway.getBoundingClientRect().top));
      const rawProgress = scrolled / maxScroll;

      // Curtain lifts smoothly across the first 70% of runway, then dwells on behind section for remaining 30%
      const liftT = Math.min(1, rawProgress / 0.7);
      const easedLift = liftT * liftT * (3 - 2 * liftT);

      heroCurtain.style.transform = `translateY(${(-easedLift * 100).toFixed(2)}%)`;
      heroCurtain.style.pointerEvents = easedLift > 0.85 ? 'none' : 'auto';

      // Subtle scale & brightness reveal on the behind section
      const behindScale = 0.94 + easedLift * 0.06;
      const behindOpacity = 0.35 + easedLift * 0.65;
      heroBehind.style.transform = `scale(${behindScale.toFixed(3)})`;
      heroBehind.style.opacity = behindOpacity.toFixed(3);

      // Hide swipe cue immediately once user scrolls
      if (scrolled > 30 && curtainCue) {
        curtainCue.classList.remove('is-visible');
      }

      // Auto-reset game back to Start button when scrolling back up to main Hero section
      if (easedLift < 0.08 && resetGameToIntro) {
        resetGameToIntro();
      }
    };

    window.addEventListener('scroll', () => {
      if (!curtainRafPending) {
        curtainRafPending = true;
        requestAnimationFrame(updateHeroCurtain);
      }
    }, { passive: true });

    // Show swipe-up cue at 3 seconds for 5 seconds only, then auto-hide
    setTimeout(() => {
      if (window.scrollY < 30) {
        if (curtainCue) curtainCue.classList.add('is-visible');
        heroCurtain.classList.add('curtain-peek');
        heroCurtain.addEventListener('animationend', () => {
          heroCurtain.classList.remove('curtain-peek');
        }, { once: true });

        setTimeout(() => {
          if (curtainCue) curtainCue.classList.remove('is-visible');
        }, 5000);
      }
    }, 3000);

    // Loose Rope Pendulum Physics on Behind Section Boxes (active only before Start Game)
    let isWebGameActive = false;
    let stopAllRopes = () => {};
    const ropeNodes = heroBehind.querySelectorAll('[data-rope-dir]');
    if (ropeNodes.length > 0) {
      const ropeStates = Array.from(ropeNodes).map((node) => ({
        node,
        group: node.dataset.ropeDir,
        angle: 0,
        velocity: 0
      }));
      let ropeRafId = null;

      stopAllRopes = () => {
        if (ropeRafId) {
          cancelAnimationFrame(ropeRafId);
          ropeRafId = null;
        }
        ropeStates.forEach((state) => {
          state.angle = 0;
          state.velocity = 0;
          state.node.style.transform = '';
        });
      };

      const stepRopePhysics = () => {
        if (isWebGameActive) {
          stopAllRopes();
          return;
        }
        let anyMoving = false;
        ropeStates.forEach((state) => {
          if (Math.abs(state.angle) > 0.02 || Math.abs(state.velocity) > 0.02) {
            const springForce = -0.065 * state.angle;
            state.velocity = (state.velocity + springForce) * 0.92;
            state.angle += state.velocity;
            state.node.style.transform = `rotate(${state.angle.toFixed(2)}deg)`;
            anyMoving = true;
          } else if (state.angle !== 0 || state.velocity !== 0) {
            state.angle = 0;
            state.velocity = 0;
            state.node.style.transform = '';
          }
        });
        ropeRafId = anyMoving ? requestAnimationFrame(stepRopePhysics) : null;
      };

      const kickRope = (index, strength = 4.2) => {
        if (isWebGameActive) return;
        const state = ropeStates[index];
        if (!state) return;
        const dir = Math.random() < 0.5 ? -1 : 1;
        state.velocity += dir * (strength + Math.random() * 1.8);
        if (!ropeRafId) ropeRafId = requestAnimationFrame(stepRopePhysics);
      };

      ropeStates.forEach((state, idx) => {
        const box = state.node.querySelector('.rope-box');
        if (box) {
          box.addEventListener('mouseenter', () => kickRope(idx, 3.8));
          box.addEventListener('click', () => kickRope(idx, 5.2));
          box.addEventListener('touchstart', () => kickRope(idx, 4.5), { passive: true });
        }
      });
    }

    // Spider-Web Skill Matcher Game (Option A: Smart Auto-Check)
    const webCanvas = document.getElementById('webGameCanvas');
    const bgSpiderweb = document.getElementById('behindSpiderweb');
    const webIntro = document.getElementById('webGameIntro');
    const webStartBtn = document.getElementById('webGameStartBtn');
    const webStageWrap = document.getElementById('webGameStageWrap');
    const webHub = document.getElementById('webGameHub');
    const webOops = document.getElementById('webGameOops');
    const webBadge = document.getElementById('webGameBadge');
    const webStatus = document.getElementById('webGameStatus');
    const webSubStatus = document.getElementById('webGameSubStatus');
    const webChips = document.getElementById('webGameChips');
    const webResetBtn = document.getElementById('webGameResetBtn');
    const webActionNote = document.getElementById('webGameActionNote');

    if (webCanvas && webHub && webStatus && webSubStatus && webChips) {
      const WEB_PROJECTS = [
        {
          num: 1,
          index: 0,
          title: 'Laddoo E-Commerce Website',
          skills: ['PHP (OOP)', 'MySQL', 'JS (ES6+)', 'Bootstrap 5', 'HTML5', 'CSS3', 'Gemini AI API', 'India Post API', 'UPI QR API', 'SMTP API', 'GPS API', 'PHPMailer', 'Chart.js', 'Cropper.js']
        },
        {
          num: 2,
          index: 1,
          title: 'Focus Aura Digital Studio',
          skills: ['JS (ES6+)', 'HTML5', 'CSS3', 'Tailwind CSS', 'Supabase', 'Vercel API', 'Chart.js', 'Lenis.js', 'UPI QR API', 'Google Maps', 'LocalStorage']
        },
        {
          num: 3,
          index: 2,
          title: 'Varanasi Tour & Travel Website',
          skills: ['Node.js', 'Express.js', 'EJS', 'SQLite', 'JS (ES6+)', 'Bootstrap 5', 'HTML5', 'CSS3', 'Sharp', 'Multer', 'Chart.js', 'GeoIP-Lite', 'Google Maps', 'GPS API', 'WhatsApp API', 'BCrypt', 'Helmet']
        },
        {
          num: 4,
          index: 3,
          title: 'MediBill Pro',
          skills: ['Electron.js', 'React.js', 'TypeScript', 'Node.js', 'Express.js', 'SQLite', 'HTML5', 'CSS3', 'JWT API']
        },
        {
          num: 5,
          index: 4,
          title: 'AuraType Typing Master',
          skills: ['Electron.js', 'Node.js', 'JS (ES6+)', 'HTML5', 'CSS3', 'Electron-Builder', 'LocalStorage']
        }
      ];

      const skillBoxes = Array.from(heroBehind.querySelectorAll('.rope-box'));
      const boxBySkill = new Map();
      skillBoxes.forEach((box) => {
        boxBySkill.set(box.textContent.trim(), box);
      });

      let gameStarted = false;
      let connectedSkills = [];
      let matchedProject = null;
      let dragState = null;
      let shootingStrands = [];
      let shootRafId = null;

      const bgSpokes = bgSpiderweb ? Array.from(bgSpiderweb.querySelectorAll('.bg-web-spoke')) : [];
      const bgRings = bgSpiderweb ? Array.from(bgSpiderweb.querySelectorAll('.bg-web-ring')) : [];
      [...bgSpokes, ...bgRings].forEach((el) => {
        if (typeof el.getTotalLength === 'function') {
          const len = el.getTotalLength();
          el.dataset.webLen = len;
          el.style.strokeDasharray = `${len}`;
          el.style.strokeDashoffset = `${len}`;
        }
      });

      const updateBackgroundSpiderWeb = (progress) => {
        if (!bgSpiderweb) return;
        const p = Math.max(0, Math.min(1, progress));
        bgSpiderweb.style.opacity = (p * 0.15).toFixed(3);

        const spokeP = Math.min(1, p / 0.45);
        bgSpokes.forEach((spoke, idx) => {
          const len = parseFloat(spoke.dataset.webLen) || 0;
          const threshold = (idx / Math.max(1, bgSpokes.length)) * 0.4;
          const local = Math.max(0, Math.min(1, (spokeP - threshold) / (1 - threshold)));
          spoke.style.strokeDashoffset = `${(len * (1 - local)).toFixed(1)}`;
        });

        bgRings.forEach((ring, idx) => {
          const len = parseFloat(ring.dataset.webLen) || 0;
          const start = 0.18 + (idx / Math.max(1, bgRings.length)) * 0.55;
          const local = Math.max(0, Math.min(1, (p - start) / (1 - start)));
          ring.style.strokeDashoffset = `${(len * (1 - local)).toFixed(1)}`;
        });
      };

      const createSvgEl = (tag, attrs) => {
        const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
        Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
        return el;
      };

      const getLocalPoint = (clientX, clientY) => {
        const rect = heroBehind.getBoundingClientRect();
        return { x: clientX - rect.left, y: clientY - rect.top };
      };

      const getBoxCenter = (box) => {
        const rect = box.getBoundingClientRect();
        return getLocalPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
      };

      const getHubCenter = () => {
        const rect = webHub.getBoundingClientRect();
        return getLocalPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
      };

      const getRectEdgePoint = (el, towardPt) => {
        const r = el.getBoundingClientRect();
        const b = heroBehind.getBoundingClientRect();
        const cx = r.left - b.left + r.width / 2;
        const cy = r.top - b.top + r.height / 2;
        const dx = towardPt.x - cx;
        const dy = towardPt.y - cy;
        if (dx === 0 && dy === 0) return { x: cx, y: cy };
        const hw = r.width / 2;
        const hh = r.height / 2;
        const scaleX = dx !== 0 ? hw / Math.abs(dx) : Infinity;
        const scaleY = dy !== 0 ? hh / Math.abs(dy) : Infinity;
        const t = Math.min(scaleX, scaleY);
        return { x: cx + dx * t, y: cy + dy * t };
      };

      const isPointerInHub = (clientX, clientY) => {
        const rect = webHub.getBoundingClientRect();
        const pad = 26;
        return (
          clientX >= rect.left - pad &&
          clientX <= rect.right + pad &&
          clientY >= rect.top - pad &&
          clientY <= rect.bottom + pad
        );
      };

      const drawWebStrand = (p1, p2, isLive) => {
        const mx = (p1.x + p2.x) / 2;
        const my = (p1.y + p2.y) / 2;
        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        const sag = Math.min(28, Math.hypot(dx, dy) * 0.08);
        const cx = mx;
        const cy = my + sag;

        const mainPath = createSvgEl('path', {
          d: `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`,
          class: isLive ? 'web-strand-live' : 'web-strand-locked'
        });
        webCanvas.appendChild(mainPath);

        webCanvas.appendChild(createSvgEl('circle', {
          cx: p1.x.toFixed(1),
          cy: p1.y.toFixed(1),
          r: isLive ? '4' : '3.2',
          class: 'web-anchor-dot'
        }));

        webCanvas.appendChild(createSvgEl('circle', {
          cx: p2.x.toFixed(1),
          cy: p2.y.toFixed(1),
          r: isLive ? '5' : '3.6',
          class: 'web-anchor-dot'
        }));
      };

      const renderWebStrands = () => {
        webCanvas.innerHTML = '';
        if (!gameStarted) return;
        const hubCenter = getHubCenter();

        connectedSkills.forEach((skill) => {
          const box = boxBySkill.get(skill);
          if (box) {
            const boxCenter = getBoxCenter(box);
            const startPt = getRectEdgePoint(box, hubCenter);
            const endPt = getRectEdgePoint(webHub, boxCenter);
            drawWebStrand(startPt, endPt, false);
          }
        });

        if (dragState && dragState.active) {
          const curPt = getLocalPoint(dragState.clientX, dragState.clientY);
          const startPt = getRectEdgePoint(dragState.box, curPt);
          drawWebStrand(startPt, curPt, true);
        }

        const now = performance.now();
        shootingStrands.forEach((shot) => {
          const boxCenter = getBoxCenter(shot.box);
          const startPt = getRectEdgePoint(shot.box, hubCenter);
          const endPt = getRectEdgePoint(webHub, boxCenter);
          const rawT = Math.min(1, (now - shot.startTime) / shot.duration);
          const easedT = 1 - Math.pow(1 - rawT, 3);
          const curPt = {
            x: startPt.x + (endPt.x - startPt.x) * easedT,
            y: startPt.y + (endPt.y - startPt.y) * easedT
          };
          drawWebStrand(startPt, curPt, true);
        });
      };

      const stepShootAnim = () => {
        const now = performance.now();
        let newlyConnected = false;
        const remaining = [];

        shootingStrands.forEach((shot) => {
          if (now - shot.startTime >= shot.duration) {
            if (!connectedSkills.includes(shot.skill)) {
              connectedSkills.push(shot.skill);
              newlyConnected = true;
            }
          } else {
            remaining.push(shot);
          }
        });

        shootingStrands = remaining;
        if (newlyConnected) evaluateWebMatch();
        renderWebStrands();

        if (shootingStrands.length > 0) {
          shootRafId = requestAnimationFrame(stepShootAnim);
        } else {
          shootRafId = null;
        }
      };

      const shootSkillWeb = (box, skill) => {
        if (!gameStarted || connectedSkills.includes(skill)) return;
        if (shootingStrands.some((s) => s.skill === skill)) return;
        shootingStrands.push({
          box,
          skill,
          startTime: performance.now(),
          duration: 240
        });
        if (!shootRafId) {
          shootRafId = requestAnimationFrame(stepShootAnim);
        }
      };

      const scrollToMatchedProject = () => {
        if (!matchedProject) return;
        const projectRunway = document.querySelector('.projects-tree-container');
        const projectStickyWrapper = document.querySelector('.projects-sticky-wrapper');
        const projectCards = document.querySelectorAll('.projects-sticky-stage .project-tree-item');

        if (projectRunway && projectStickyWrapper && projectCards.length > 1) {
          const transitions = projectCards.length - 1;
          const stickyTop = 80;
          const runwayDocTop = projectRunway.getBoundingClientRect().top + window.scrollY;
          const maxScroll = Math.max(1, projectRunway.offsetHeight - projectStickyWrapper.offsetHeight);
          const targetProgress = matchedProject.index === transitions
            ? 1
            : (matchedProject.index + 0.05) / transitions;
          const targetScrollY = (runwayDocTop - stickyTop) + targetProgress * maxScroll;
          smoothScrollTo(targetScrollY);
        } else {
          const projectsSection = document.getElementById('projects');
          if (projectsSection) smoothScrollTo(projectsSection);
        }
      };

      const evaluateWebMatch = () => {
        webHub.classList.remove('is-try-again', 'is-matched');
        matchedProject = null;
        if (webOops) webOops.hidden = true;
        if (webActionNote) webActionNote.hidden = true;
        if (webResetBtn) webResetBtn.hidden = connectedSkills.length === 0;

        skillBoxes.forEach((box) => {
          const name = box.textContent.trim();
          box.classList.toggle('is-web-connected', connectedSkills.includes(name));
        });

        // Render connected skill chips
        webChips.innerHTML = '';
        connectedSkills.forEach((skill) => {
          const chip = document.createElement('span');
          chip.className = 'web-chip';
          chip.textContent = skill;

          const removeBtn = document.createElement('button');
          removeBtn.type = 'button';
          removeBtn.className = 'web-chip-remove';
          removeBtn.setAttribute('aria-label', `Remove ${skill}`);
          removeBtn.innerHTML = '&times;';
          removeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            connectedSkills = connectedSkills.filter((s) => s !== skill);
            evaluateWebMatch();
            renderWebStrands();
          });

          chip.appendChild(removeBtn);
          webChips.appendChild(chip);
        });

        if (connectedSkills.length === 0) {
          if (webBadge) webBadge.textContent = 'WEB HUB';
          webStatus.textContent = 'Pull & Connect Skills Here';
          webSubStatus.textContent = 'Drag any hanging skill box to weave a spider web into this hub.';
          updateBackgroundSpiderWeb(0);
          return;
        }

        const candidates = WEB_PROJECTS.filter((proj) =>
          connectedSkills.every((skill) => proj.skills.includes(skill))
        );

        if (candidates.length === 0) {
          void webHub.offsetWidth;
          webHub.classList.add('is-try-again');
          if (webBadge) webBadge.textContent = 'NO MATCH';
          webStatus.textContent = 'Try Again';
          webSubStatus.textContent = 'These connected skills do not belong to any single project together.';
          updateBackgroundSpiderWeb(0);
          if (webOops) {
            webOops.hidden = false;
            webOops.style.animation = 'none';
            void webOops.offsetWidth;
            webOops.style.animation = '';
          }
          return;
        }

        const exactMatch = candidates.find((proj) => proj.skills.length === connectedSkills.length);
        if (exactMatch) {
          matchedProject = exactMatch;
          webHub.classList.add('is-matched');
          if (webBadge) webBadge.textContent = `PROJECT ${exactMatch.num}`;
          webStatus.textContent = `Project ${exactMatch.num}: ${exactMatch.title}`;
          webSubStatus.textContent = `All ${exactMatch.skills.length} main skills matched!`;
          if (webActionNote) webActionNote.hidden = false;
          updateBackgroundSpiderWeb(1);
          return;
        }

        const minTargetLen = Math.min(...candidates.map((proj) => proj.skills.length));
        updateBackgroundSpiderWeb(Math.min(0.92, connectedSkills.length / Math.max(1, minTargetLen)));
        if (webBadge) webBadge.textContent = `${connectedSkills.length} CONNECTED`;
        webStatus.textContent = `${connectedSkills.length} Skill${connectedSkills.length > 1 ? 's' : ''} Woven`;
        webSubStatus.textContent = `Keep pulling! ${candidates.length} project${candidates.length > 1 ? 's' : ''} still possible.`;
      };

      const resetWebGame = (e) => {
        if (e) e.stopPropagation();
        shootingStrands = [];
        connectedSkills = [];
        evaluateWebMatch();
        renderWebStrands();
      };

      resetGameToIntro = () => {
        if (!gameStarted && connectedSkills.length === 0) return;
        gameStarted = false;
        isWebGameActive = false;
        dragState = null;
        shootingStrands = [];
        connectedSkills = [];
        if (webStageWrap) webStageWrap.hidden = true;
        if (webIntro) webIntro.hidden = false;
        evaluateWebMatch();
        renderWebStrands();
      };

      if (webStartBtn) {
        webStartBtn.addEventListener('click', () => {
          gameStarted = true;
          isWebGameActive = true;
          stopAllRopes();
          if (webIntro) webIntro.hidden = true;
          if (webStageWrap) webStageWrap.hidden = false;
          evaluateWebMatch();
          renderWebStrands();
        });
      }

      if (webResetBtn) {
        webResetBtn.addEventListener('click', resetWebGame);
      }

      webHub.addEventListener('click', () => {
        if (matchedProject) scrollToMatchedProject();
      });

      if (webActionNote) {
        webActionNote.addEventListener('click', scrollToMatchedProject);
      }

      skillBoxes.forEach((box) => {
        let lastTapTime = 0;

        box.addEventListener('pointerdown', (e) => {
          if (!gameStarted) return;
          if (e.button !== 0 && e.pointerType === 'mouse') return;
          dragState = {
            box,
            skill: box.textContent.trim(),
            pointerId: e.pointerId,
            startX: e.clientX,
            startY: e.clientY,
            clientX: e.clientX,
            clientY: e.clientY,
            active: false
          };
          box.setPointerCapture(e.pointerId);
        });

        box.addEventListener('pointermove', (e) => {
          if (!dragState || dragState.box !== box || dragState.pointerId !== e.pointerId) return;
          dragState.clientX = e.clientX;
          dragState.clientY = e.clientY;

          if (!dragState.active && Math.hypot(e.clientX - dragState.startX, e.clientY - dragState.startY) > 6) {
            dragState.active = true;
            box.classList.add('is-web-dragging');
          }

          if (dragState.active) {
            webHub.classList.toggle('is-drop-active', isPointerInHub(e.clientX, e.clientY));
            renderWebStrands();
          }
        });

        const endDrag = (e) => {
          if (!dragState || dragState.box !== box || dragState.pointerId !== e.pointerId) return;
          const wasActive = dragState.active;
          const skill = dragState.skill;
          const droppedInHub = wasActive && isPointerInHub(e.clientX, e.clientY);

          box.classList.remove('is-web-dragging');
          webHub.classList.remove('is-drop-active');
          dragState = null;

          if (droppedInHub && !connectedSkills.includes(skill)) {
            connectedSkills.push(skill);
            evaluateWebMatch();
          } else if (!wasActive && e.type === 'pointerup') {
            const now = performance.now();
            if (now - lastTapTime < 340) {
              lastTapTime = 0;
              shootSkillWeb(box, skill);
            } else {
              lastTapTime = now;
            }
          }
          renderWebStrands();
        };

        box.addEventListener('pointerup', endDrag);
        box.addEventListener('pointercancel', endDrag);
      });

      window.addEventListener('resize', renderWebStrands, { passive: true });
      evaluateWebMatch();
    }

    // Clicking/tapping or swiping up on the cue lifts the curtain smoothly
    if (curtainCue) {
      curtainCue.addEventListener('click', () => {
        const targetScroll = getCurtainMaxScroll() * 0.72;
        smoothScrollTo(targetScroll);
      });
    }

    // Touch swipe-up gesture on Hero Curtain directly lifts the curtain
    let heroTouchStartY = 0;
    heroCurtain.addEventListener('touchstart', (e) => {
      heroTouchStartY = e.changedTouches[0].clientY;
    }, { passive: true });
    heroCurtain.addEventListener('touchend', (e) => {
      const dy = heroTouchStartY - e.changedTouches[0].clientY;
      if (dy > 45 && window.scrollY < 40) {
        const targetScroll = getCurtainMaxScroll() * 0.72;
        smoothScrollTo(targetScroll);
      }
    }, { passive: true });

    // Main Hero Section Spider-Web (10% opacity, forms on double-tap on profile photo, returns to native place 3s after move)
    const heroSpiderweb = document.getElementById('heroSpiderweb');
    const heroProfileImg = document.getElementById('heroProfileImg');
    if (heroSpiderweb && heroProfileImg) {
      const SPOKE_COUNT = 12;
      const RING_FRACTIONS = [0.22, 0.40, 0.58, 0.76, 0.94];
      let webAttached = false;
      let webFormProgress = 0;
      let webFormRaf = null;
      let offsetX = 0;
      let offsetY = 0;
      let profileDrag = null;
      let returnHomeTimer = null;
      let returnHomeRaf = null;

      const globalSectionSpiderweb = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      globalSectionSpiderweb.setAttribute('class', 'global-section-spiderweb');
      globalSectionSpiderweb.setAttribute('aria-hidden', 'true');
      document.body.insertBefore(globalSectionSpiderweb, document.body.firstChild);

      const makeSvg = (tag, attrs) => {
        const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
        Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
        return el;
      };

      const renderWebIntoSvg = (svgEl, cx, cy, restCx, restCy, width, height, startR, showDots, progress) => {
        if (!webAttached || width === 0 || height === 0) {
          svgEl.innerHTML = '';
          return;
        }
        const maxRadius = Math.hypot(width, height) * 0.68;
        svgEl.setAttribute('viewBox', `0 0 ${width} ${height}`);
        svgEl.innerHTML = '';

        const outerAnchors = [];
        for (let i = 0; i < SPOKE_COUNT; i++) {
          const angle = (i / SPOKE_COUNT) * Math.PI * 2 - Math.PI / 2;
          outerAnchors.push({
            angle,
            x: restCx + Math.cos(angle) * maxRadius,
            y: restCy + Math.sin(angle) * maxRadius
          });
        }

        const spokeGlobalP = Math.min(1, progress / 0.52);
        const innerPoints = [];
        outerAnchors.forEach((anchor, idx) => {
          const dx = anchor.x - cx;
          const dy = anchor.y - cy;
          const dist = Math.max(1, Math.hypot(dx, dy));
          const ux = dx / dist;
          const uy = dy / dist;

          const startX = cx + ux * startR;
          const startY = cy + uy * startR;
          innerPoints.push({ x: startX, y: startY, ux, uy, dist });

          const spokeDelay = (idx / SPOKE_COUNT) * 0.28;
          const localSpokeP = Math.max(0, Math.min(1, (spokeGlobalP - spokeDelay) / (1 - spokeDelay)));
          const line = makeSvg('line', {
            x1: startX.toFixed(1),
            y1: startY.toFixed(1),
            x2: anchor.x.toFixed(1),
            y2: anchor.y.toFixed(1),
            class: 'hero-web-line'
          });
          if (localSpokeP < 1) {
            const len = Math.max(1, dist - startR);
            line.style.strokeDasharray = `${len}`;
            line.style.strokeDashoffset = `${(len * (1 - localSpokeP)).toFixed(1)}`;
          }
          svgEl.appendChild(line);

          if (showDots && localSpokeP > 0.05) {
            svgEl.appendChild(makeSvg('circle', {
              cx: startX.toFixed(1),
              cy: startY.toFixed(1),
              r: '3.2',
              class: 'hero-web-dot'
            }));
          }
        });

        RING_FRACTIONS.forEach((frac, rIdx) => {
          const ringStart = 0.28 + (rIdx / RING_FRACTIONS.length) * 0.52;
          const ringP = Math.max(0, Math.min(1, (progress - ringStart) / (1 - ringStart)));
          if (ringP <= 0) return;

          const pts = outerAnchors.map((anchor, idx) => {
            const inner = innerPoints[idx];
            const minR = startR + 18;
            const targetDist = minR + (inner.dist - minR) * frac;
            return {
              x: cx + inner.ux * targetDist,
              y: cy + inner.uy * targetDist
            };
          });

          let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
          for (let i = 0; i < pts.length; i++) {
            const pA = pts[i];
            const pB = pts[(i + 1) % pts.length];
            const mx = (pA.x + pB.x) / 2;
            const my = (pA.y + pB.y) / 2;
            const qx = mx + (cx - mx) * 0.14;
            const qy = my + (cy - my) * 0.14;
            d += ` Q ${qx.toFixed(1)} ${qy.toFixed(1)} ${pB.x.toFixed(1)} ${pB.y.toFixed(1)}`;
          }
          d += ' Z';

          const pathEl = makeSvg('path', {
            d,
            class: 'hero-web-line'
          });
          svgEl.appendChild(pathEl);
          if (ringP < 1 && typeof pathEl.getTotalLength === 'function') {
            const len = pathEl.getTotalLength();
            pathEl.style.strokeDasharray = `${len}`;
            pathEl.style.strokeDashoffset = `${(len * (1 - ringP)).toFixed(1)}`;
          }
        });
      };

      const renderHeroSpiderWeb = () => {
        if (!webAttached) {
          heroSpiderweb.innerHTML = '';
          globalSectionSpiderweb.innerHTML = '';
          return;
        }
        const cRect = heroCurtain.getBoundingClientRect();
        const pRect = heroProfileImg.getBoundingClientRect();
        if (cRect.width > 0 && cRect.height > 0 && pRect.width > 0) {
          const cx = pRect.left - cRect.left + pRect.width / 2;
          const cy = pRect.top - cRect.top + pRect.height / 2;
          renderWebIntoSvg(
            heroSpiderweb,
            cx,
            cy,
            cx - offsetX,
            cy - offsetY,
            cRect.width,
            cRect.height,
            pRect.width / 2,
            true,
            webFormProgress
          );
        }

        const vw = window.innerWidth;
        const vh = window.innerHeight;
        renderWebIntoSvg(
          globalSectionSpiderweb,
          vw / 2,
          vh / 2,
          vw / 2,
          vh / 2,
          vw,
          vh,
          0,
          false,
          webFormProgress
        );
      };

      const heroTextStates = Array.from(
        heroCurtain.querySelectorAll('.col-lg-6 h1, .col-lg-6 h3, .col-lg-6 p, .col-lg-6 a')
      ).map((el) => {
        el.style.transition = 'transform 0.22s cubic-bezier(0.22, 1, 0.36, 1)';
        return { el, tx: 0, ty: 0 };
      });

      const displaceHeroText = () => {
        if (offsetX === 0 && offsetY === 0) {
          heroTextStates.forEach((item) => {
            if (item.tx !== 0 || item.ty !== 0) {
              item.tx = 0;
              item.ty = 0;
              item.el.style.transform = '';
            }
          });
          return;
        }

        const pRect = heroProfileImg.getBoundingClientRect();
        const px = pRect.left + pRect.width / 2;
        const py = pRect.top + pRect.height / 2;
        const influenceR = pRect.width / 2 + 75;

        heroTextStates.forEach((item) => {
          const r = item.el.getBoundingClientRect();
          const restLeft = r.left - item.tx;
          const restRight = r.right - item.tx;
          const restTop = r.top - item.ty;
          const restBottom = r.bottom - item.ty;
          const restCx = (restLeft + restRight) / 2;
          const restCy = (restTop + restBottom) / 2;

          const nearX = Math.max(restLeft, Math.min(restRight, px));
          const nearY = Math.max(restTop, Math.min(restBottom, py));
          const dist = Math.hypot(nearX - px, nearY - py);

          if (dist < influenceR) {
            const push = (influenceR - dist) * 0.92;
            const dirX = restCx - px;
            const dirY = restCy - py;
            const dirLen = Math.max(1, Math.hypot(dirX, dirY));
            item.tx = (dirX / dirLen) * push;
            item.ty = (dirY / dirLen) * push;
            item.el.style.transform = `translate(${item.tx.toFixed(1)}px, ${item.ty.toFixed(1)}px)`;
          } else if (item.tx !== 0 || item.ty !== 0) {
            item.tx = 0;
            item.ty = 0;
            item.el.style.transform = '';
          }
        });
      };

      const cancelReturnHome = () => {
        if (returnHomeTimer) {
          clearTimeout(returnHomeTimer);
          returnHomeTimer = null;
        }
        if (returnHomeRaf) {
          cancelAnimationFrame(returnHomeRaf);
          returnHomeRaf = null;
        }
      };

      const scheduleReturnHome = () => {
        cancelReturnHome();
        if (offsetX === 0 && offsetY === 0) return;
        returnHomeTimer = setTimeout(() => {
          const startX = offsetX;
          const startY = offsetY;
          const startTime = performance.now();
          const duration = 480;

          const stepReturn = (now) => {
            const rawT = Math.min(1, (now - startTime) / duration);
            const easedT = 1 - Math.pow(1 - rawT, 3);
            offsetX = startX * (1 - easedT);
            offsetY = startY * (1 - easedT);
            heroProfileImg.style.transform =
              rawT >= 1 ? '' : `translate(${offsetX.toFixed(1)}px, ${offsetY.toFixed(1)}px)`;
            if (rawT >= 1) {
              offsetX = 0;
              offsetY = 0;
              returnHomeRaf = null;
            } else {
              returnHomeRaf = requestAnimationFrame(stepReturn);
            }
            renderHeroSpiderWeb();
            displaceHeroText();
          };

          returnHomeRaf = requestAnimationFrame(stepReturn);
        }, 3000);
      };

      let singleTapTimer = null;
      let isDetaching = false;

      const detachWebFromProfile = () => {
        if (!webAttached || isDetaching) return;
        isDetaching = true;
        cancelReturnHome();
        if (webFormRaf) {
          cancelAnimationFrame(webFormRaf);
          webFormRaf = null;
        }
        heroProfileImg.classList.remove('is-web-moving');

        const startP = webFormProgress;
        const startX = offsetX;
        const startY = offsetY;
        const startTime = performance.now();
        const unformDuration = 1450;

        const stepUnform = (now) => {
          const rawT = Math.min(1, (now - startTime) / unformDuration);
          const easedT = Math.pow(rawT, 1.4);
          webFormProgress = startP * (1 - easedT);

          if (startX !== 0 || startY !== 0) {
            offsetX = startX * (1 - easedT);
            offsetY = startY * (1 - easedT);
            heroProfileImg.style.transform =
              rawT >= 1 ? '' : `translate(${offsetX.toFixed(1)}px, ${offsetY.toFixed(1)}px)`;
            displaceHeroText();
          }

          renderHeroSpiderWeb();

          if (rawT < 1) {
            webFormRaf = requestAnimationFrame(stepUnform);
          } else {
            webFormRaf = null;
            isDetaching = false;
            webAttached = false;
            webFormProgress = 0;
            offsetX = 0;
            offsetY = 0;
            heroProfileImg.style.transform = '';
            heroProfileImg.classList.remove('is-web-attached', 'is-web-moving');
            heroSpiderweb.classList.remove('is-visible');
            heroSpiderweb.innerHTML = '';
            globalSectionSpiderweb.classList.remove('is-visible');
            globalSectionSpiderweb.innerHTML = '';
            displaceHeroText();
          }
        };

        webFormRaf = requestAnimationFrame(stepUnform);
      };

      const attachWebToProfile = () => {
        if (webAttached || isDetaching) return;
        webAttached = true;
        webFormProgress = 0;
        heroProfileImg.classList.add('is-web-attached');
        heroSpiderweb.classList.add('is-visible');
        globalSectionSpiderweb.classList.add('is-visible');

        const startTime = performance.now();
        const formDuration = 2150;
        const stepForm = (now) => {
          const rawT = Math.min(1, (now - startTime) / formDuration);
          webFormProgress = 1 - Math.pow(1 - rawT, 2.2);
          renderHeroSpiderWeb();
          if (rawT < 1) {
            webFormRaf = requestAnimationFrame(stepForm);
          } else {
            webFormProgress = 1;
            webFormRaf = null;
          }
        };
        webFormRaf = requestAnimationFrame(stepForm);
      };

      heroProfileImg.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        cancelReturnHome();
        profileDrag = {
          pointerId: e.pointerId,
          startX: e.clientX,
          startY: e.clientY,
          baseOffsetX: offsetX,
          baseOffsetY: offsetY,
          moved: false
        };
        if (webAttached) {
          heroProfileImg.setPointerCapture(e.pointerId);
        }
      });

      heroProfileImg.addEventListener('pointermove', (e) => {
        if (!profileDrag || profileDrag.pointerId !== e.pointerId || !webAttached) return;
        const dx = e.clientX - profileDrag.startX;
        const dy = e.clientY - profileDrag.startY;
        if (!profileDrag.moved && Math.hypot(dx, dy) > 4) {
          profileDrag.moved = true;
          heroProfileImg.classList.add('is-web-moving');
        }
        if (profileDrag.moved) {
          const cRect = heroCurtain.getBoundingClientRect();
          const pW = heroProfileImg.offsetWidth;
          const pH = heroProfileImg.offsetHeight;
          const restLeft = heroProfileImg.getBoundingClientRect().left - offsetX;
          const restTop = heroProfileImg.getBoundingClientRect().top - offsetY;

          const minX = cRect.left + 12 - restLeft;
          const maxX = cRect.right - pW - 12 - restLeft;
          const minY = cRect.top + 80 - restTop;
          const maxY = cRect.bottom - pH - 12 - restTop;

          offsetX = Math.max(minX, Math.min(maxX, profileDrag.baseOffsetX + dx));
          offsetY = Math.max(minY, Math.min(maxY, profileDrag.baseOffsetY + dy));

          heroProfileImg.style.transform = `translate(${offsetX.toFixed(1)}px, ${offsetY.toFixed(1)}px)`;
          renderHeroSpiderWeb();
          displaceHeroText();
        }
      });

      const endProfileDrag = (e) => {
        if (!profileDrag || profileDrag.pointerId !== e.pointerId) return;
        const wasMoved = profileDrag.moved;
        profileDrag = null;
        heroProfileImg.classList.remove('is-web-moving');

        if (wasMoved && webAttached) {
          scheduleReturnHome();
        } else if (!wasMoved && e.type === 'pointerup') {
          if (singleTapTimer) {
            clearTimeout(singleTapTimer);
            singleTapTimer = null;
            if (webAttached) {
              detachWebFromProfile();
            }
          } else {
            singleTapTimer = setTimeout(() => {
              singleTapTimer = null;
              if (!webAttached) {
                attachWebToProfile();
              }
            }, 260);
          }
        }
      };

      heroProfileImg.addEventListener('pointerup', endProfileDrag);
      heroProfileImg.addEventListener('pointercancel', endProfileDrag);
      window.addEventListener('resize', renderHeroSpiderWeb, { passive: true });
    }

    updateHeroCurtain();
  }

  // Contact Cards: Scroll-Driven Faded Bottom-to-Top Rise (Vivo X300 Style, Preserving Card Colors)
  const contactRow = document.querySelector('#contact .row');
  const contactCards = document.querySelectorAll('#contact .card-custom');
  if (contactRow && contactCards.length > 0) {
    let contactRafPending = false;

    const updateContactReveal = () => {
      contactRafPending = false;
      const rect = contactRow.getBoundingClientRect();
      const startY = window.innerHeight * 0.64;
      const endY = window.innerHeight * 0.24;
      let rawP = (startY - rect.top) / Math.max(1, startY - endY);

      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        rawP = 1;
      }

      const p = Math.max(0, Math.min(1, rawP));
      const eased = 1 - Math.pow(1 - p, 2.2);
      const translateY = (1 - eased) * 140;
      const scale = 0.92 + eased * 0.08;

      contactCards.forEach((card) => {
        card.style.opacity = eased.toFixed(3);
        card.style.transform = `translateY(${translateY.toFixed(1)}px) scale(${scale.toFixed(3)})`;
      });
    };

    const onContactScroll = () => {
      if (!contactRafPending) {
        contactRafPending = true;
        requestAnimationFrame(updateContactReveal);
      }
    };

    window.addEventListener('scroll', onContactScroll, { passive: true });
    window.addEventListener('resize', onContactScroll, { passive: true });
    updateContactReveal();
  }
});
