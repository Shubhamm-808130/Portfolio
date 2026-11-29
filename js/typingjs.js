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
  const modalVideoPairs = [
    { modalId: 'videoModal', videoId: 'demoVideo' },
    { modalId: 'auraTypeVideoModal', videoId: 'auraTypeVideo' },
    { modalId: 'varanasiWebsiteModal', videoId: 'varanasiWebsiteVideo' },
    { modalId: 'varanasiAdminModal', videoId: 'varanasiAdminVideo' }
  ];

  modalVideoPairs.forEach(({ modalId, videoId }) => {
    const modalEl = document.getElementById(modalId);
    if (modalEl) {
      modalEl.addEventListener('hidden.bs.modal', () => {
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
        if (window.innerWidth <= 768) {
          projectStage.style.height = `${Math.min(maxCardHeight, window.innerHeight - 170)}px`;
        } else {
          projectStage.style.height = `${maxCardHeight}px`;
        }
      }
    };

    const updateProjectStage = () => {
      scrollRafPending = false;
      const stickyTop = 80;
      const runwayRect = projectRunway.getBoundingClientRect();
      const maxScroll = Math.max(1, projectRunway.offsetHeight - projectStickyWrapper.offsetHeight);
      const scrolled = Math.min(maxScroll, Math.max(0, stickyTop - runwayRect.top));
      const progress = scrolled / maxScroll; // 0.0 to 1.0 across all projects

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

        if (index < activeSegment) {
          // Already passed cards stay hidden behind
          card.style.opacity = '0';
          card.style.transform = 'scale(0.92) translateY(-24px)';
          card.style.pointerEvents = 'none';
        } else if (index === activeSegment) {
          // Current active card (fades & scales back as next card rises inside the frame)
          const opacity = 1 - t;
          const scale = 1 - t * 0.08;
          const translateY = -t * 24;
          card.style.opacity = opacity.toFixed(3);
          card.style.transform = `scale(${scale.toFixed(3)}) translateY(${translateY.toFixed(1)}px)`;
          card.style.pointerEvents = t > 0.5 ? 'none' : 'auto';
        } else if (index === activeSegment + 1) {
          // Next incoming card rises up inside the exact same card box
          const translateY = (1 - t) * 100;
          card.style.opacity = t.toFixed(3);
          card.style.transform = `translateY(${translateY.toFixed(1)}%)`;
          card.style.pointerEvents = t > 0.5 ? 'auto' : 'none';
        } else {
          // Upcoming cards wait below inside overflow: hidden
          card.style.opacity = '0';
          card.style.transform = 'translateY(100%)';
          card.style.pointerEvents = 'none';
        }
      });
    };

    const onScrollOrResize = () => {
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
        expStage.style.height = `${Math.min(maxH, window.innerHeight - 135)}px`;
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
        const stickyTop = 85;
        const runwayRect = certRunway.getBoundingClientRect();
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

    // Also keep click & swipe working seamlessly
    certDialBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = parseInt(btn.getAttribute('data-cert-target'), 10);
        if (!isNaN(target)) updateCoverflow(target);
      });
    });

    certCards.forEach((card, idx) => {
      card.addEventListener('click', (e) => {
        if (idx !== activeCertIndex) {
          e.preventDefault();
          updateCoverflow(idx);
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
          updateCoverflow(dx < 0 ? activeCertIndex + 1 : activeCertIndex - 1);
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
      window.scrollTo({ top: 0, behavior: 'smooth' });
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
});
