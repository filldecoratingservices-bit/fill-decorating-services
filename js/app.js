/* Fill Decorating Services — Interactive UI & CMS Data Hydration */
(function () {
  'use strict';

  const STAR_SVG =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>';

  const GOOGLE_G_SVG =
    '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">' +
    '<path fill="#4285F4" d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/>' +
    '<path fill="#34A853" d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"/>' +
    '<path fill="#FBBC05" d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 0 0 0 10.76l3.98-3.09z"/>' +
    '<path fill="#EA4335" d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/>' +
    '</svg>';

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  async function fetchJson(path) {
    try {
      const res = await fetch(path, { cache: 'no-cache' });
      if (!res.ok) return null;
      return await res.json();
    } catch (_) {
      return null;
    }
  }

  /* 1. Mobile Navigation Drawer
     ====================================================================== */
  function initMobileNav() {
    const toggle = document.getElementById('menuToggle');
    const drawer = document.getElementById('mobileDrawer');
    if (!toggle || !drawer) return;

    function setOpen(open) {
      toggle.setAttribute('aria-expanded', String(open));
      drawer.classList.toggle('is-open', open);
    }

    toggle.addEventListener('click', () => {
      const isOpen = toggle.getAttribute('aria-expanded') === 'true';
      setOpen(!isOpen);
    });

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setOpen(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  /* 2. Native Google Reviews Carousel
     ====================================================================== */
  async function initReviews() {
    const container = document.getElementById('reviewsMount');
    if (!container) return;

    const data = await fetchJson('/data/reviews.json');
    if (!data || !Array.isArray(data.items) || !data.items.length) return;

    const rating = escapeHtml(data.rating || '5.0');
    const totalCount = escapeHtml(data.totalCount || data.items.length);
    const googleUrl = escapeHtml(data.googleReviewsUrl || 'https://maps.app.goo.gl/2YATxN795cZgjXQq9');

    const cardsHtml = data.items
      .map((item) => {
        const initials = (item.author || '?')
          .split(/\s+/)
          .map((p) => p[0])
          .slice(0, 2)
          .join('')
          .toUpperCase();
        const count = Math.max(1, Math.min(5, Number(item.rating) || 5));
        const stars = STAR_SVG.repeat(count);

        return `
          <article class="review-card">
            <div>
              <div class="review-top">
                <div class="review-author">
                  <span class="review-avatar" aria-hidden="true">${escapeHtml(initials)}</span>
                  <div>
                    <div class="review-name">${escapeHtml(item.author)}</div>
                    <div class="review-date">${escapeHtml(item.date || '')}</div>
                  </div>
                </div>
                <div class="stars-row" aria-label="${count} out of 5 stars">${stars}</div>
              </div>
              <p class="review-text" style="margin-top:0.95rem;">&ldquo;${escapeHtml(item.text)}&rdquo;</p>
            </div>
            <div class="review-source">
              ${GOOGLE_G_SVG}
              <span>Verified Google Review</span>
            </div>
          </article>
        `;
      })
      .join('');

    const dotsHtml = data.items
      .map(
        (_, i) =>
          `<button type="button" class="carousel-dot${i === 0 ? ' is-active' : ''}" data-index="${i}" aria-label="Show review ${i + 1}"></button>`
      )
      .join('');

    container.innerHTML = `
      <div class="container">
        <div class="reviews-header">
          <h2>What Customers Say</h2>
          <div class="reviews-summary">
            <span class="google-pill">
              ${GOOGLE_G_SVG}
              <span>${rating}</span>
              <span class="stars-row" aria-label="${rating} out of 5 stars">${STAR_SVG.repeat(5)}</span>
            </span>
            <span class="reviews-count">Based on ${totalCount} Google reviews</span>
            <a class="btn btn-outline" style="padding:0.45rem 1.05rem;font-size:0.86rem;" href="${googleUrl}" target="_blank" rel="noopener noreferrer">
              Read &amp; Leave a Review
            </a>
          </div>
        </div>
        <div class="reviews-carousel-wrap">
          <div class="reviews-track" id="reviewsTrack" role="region" aria-label="Customer reviews">
            ${cardsHtml}
          </div>
          <div class="reviews-controls">
            <button type="button" class="carousel-btn" id="reviewsPrev" aria-label="Previous review">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
            </button>
            <div class="carousel-dots" id="reviewsDots">${dotsHtml}</div>
            <button type="button" class="carousel-btn" id="reviewsNext" aria-label="Next review">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
            </button>
          </div>
        </div>
      </div>
    `;

    const track = document.getElementById('reviewsTrack');
    const prevBtn = document.getElementById('reviewsPrev');
    const nextBtn = document.getElementById('reviewsNext');
    const dots = Array.from(document.querySelectorAll('#reviewsDots .carousel-dot'));

    function getStepWidth() {
      const firstCard = track.querySelector('.review-card');
      if (!firstCard) return track.clientWidth;
      const gap = parseFloat(getComputedStyle(track).gap) || 20;
      return firstCard.getBoundingClientRect().width + gap;
    }

    function updateDots() {
      const step = getStepWidth();
      const idx = Math.round(track.scrollLeft / step);
      dots.forEach((dot, i) => dot.classList.toggle('is-active', i === idx));
    }

    prevBtn.addEventListener('click', () => {
      const step = getStepWidth();
      if (track.scrollLeft <= 10) {
        track.scrollTo({ left: track.scrollWidth, behavior: 'smooth' });
      } else {
        track.scrollBy({ left: -step, behavior: 'smooth' });
      }
    });

    nextBtn.addEventListener('click', () => {
      const step = getStepWidth();
      if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 10) {
        track.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        track.scrollBy({ left: step, behavior: 'smooth' });
      }
    });

    dots.forEach((dot) => {
      dot.addEventListener('click', () => {
        const idx = Number(dot.dataset.index) || 0;
        track.scrollTo({ left: idx * getStepWidth(), behavior: 'smooth' });
      });
    });

    let scrollTimer;
    track.addEventListener('scroll', () => {
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(updateDots, 60);
    });
  }

  /* 3. Home Page Hydration (Editable Site Settings + Latest 4 Projects)
     ====================================================================== */
  async function initHomePage() {
    const recentGrid = document.getElementById('recentProjectsGrid');
    const approachGrid = document.getElementById('approachGrid');
    if (!recentGrid && !approachGrid) return;

    const [siteData, projectsData] = await Promise.all([
      fetchJson('/data/site.json'),
      fetchJson('/data/projects.json'),
    ]);

    if (siteData && siteData.home) {
      const h = siteData.home;
      const heroEl = document.getElementById('homeHero');
      if (heroEl && h.heroImage) {
        heroEl.style.backgroundImage = `url('${h.heroImage}')`;
      }
      const line1 = document.getElementById('heroLine1');
      const line2 = document.getElementById('heroLine2');
      if (line1 && h.heroTitleLine1) line1.textContent = h.heroTitleLine1;
      if (line2 && h.heroTitleLine2) line2.textContent = h.heroTitleLine2;

      if (approachGrid && Array.isArray(h.approachCards) && h.approachCards.length) {
        approachGrid.innerHTML = h.approachCards
          .map(
            (card) => `
            <article class="approach-card">
              <div class="approach-arch">
                <img src="${escapeHtml(card.image)}" alt="${escapeHtml(card.imageAlt || card.title)}" loading="lazy" />
              </div>
              <h3>${escapeHtml(card.title)}</h3>
              <p>${escapeHtml(card.description)}</p>
              <a class="btn btn-primary" href="${escapeHtml(card.linkHref || '/services.html')}">${escapeHtml(card.linkText || 'Explore')}</a>
            </article>
          `
          )
          .join('');
      }
    }

    if (recentGrid && projectsData && Array.isArray(projectsData.items)) {
      // Feature up to 4 highlighted rooms (flagged "featured": true in CMS), falling back to latest items
      const flagged = projectsData.items.filter((item) => item.featured);
      const rest = projectsData.items.filter((item) => !item.featured);
      const featured = flagged.concat(rest).slice(0, 4);
      recentGrid.innerHTML = featured
        .map(
          (item) => `
          <a class="recent-card" href="/projects.html">
            <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.description || item.title)}" loading="lazy" />
            <span class="recent-card-caption">${escapeHtml(item.title)}</span>
          </a>
        `
        )
        .join('');
    }
  }

  /* 4. About Page Hydration
     ====================================================================== */
  async function initAboutPage() {
    const bioMount = document.getElementById('aboutBio');
    if (!bioMount) return;

    const siteData = await fetchJson('/data/site.json');
    if (!siteData || !siteData.about) return;

    const a = siteData.about;
    const banner = document.getElementById('aboutBanner');
    if (banner && a.bannerImage) banner.style.backgroundImage = `url('${a.bannerImage}')`;

    const portrait = document.getElementById('philPortrait');
    if (portrait && a.portraitImage) {
      portrait.src = a.portraitImage;
      if (a.portraitAlt) portrait.alt = a.portraitAlt;
    }

    if (Array.isArray(a.paragraphs) && a.paragraphs.length) {
      bioMount.innerHTML = a.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('');
    }
  }

  /* 5. Services Page Hydration
     ====================================================================== */
  async function initServicesPage() {
    const mount = document.getElementById('servicesMount');
    if (!mount) return;

    const data = await fetchJson('/data/services.json');
    if (!data || !Array.isArray(data.items) || !data.items.length) return;

    const banner = document.getElementById('servicesBanner');
    if (banner && data.bannerImage) banner.style.backgroundImage = `url('${data.bannerImage}')`;

    mount.innerHTML = data.items
      .map(
        (svc) => `
        <section class="service-band" id="${escapeHtml(svc.id || '')}">
          <div class="container">
            <div class="service-row">
              <div class="service-media">
                <img src="${escapeHtml(svc.image)}" alt="${escapeHtml(svc.imageAlt || svc.title)}" loading="lazy" />
              </div>
              <div class="service-body">
                <h2>${escapeHtml(svc.title)}</h2>
                ${(svc.paragraphs || []).map((p) => `<p>${escapeHtml(p)}</p>`).join('')}
              </div>
            </div>
          </div>
        </section>
      `
      )
      .join('');
  }

  /* 6. Projects Page Gallery + Category Filter + Touch/Keyboard Lightbox
     ====================================================================== */
  async function initProjectsPage() {
    const grid = document.getElementById('projectsGrid');
    const filterBar = document.getElementById('projectsFilters');
    const lightbox = document.getElementById('lightbox');
    if (!grid || !lightbox) return;

    const data = await fetchJson('/data/projects.json');
    if (!data || !Array.isArray(data.items)) return;

    const banner = document.getElementById('projectsBanner');
    if (banner && data.bannerImage) banner.style.backgroundImage = `url('${data.bannerImage}')`;

    const allItems = data.items;
    let activeCategory = 'All';
    let visibleItems = allItems.slice();
    let currentIdx = 0;

    // Build category filter buttons dynamically from CMS items
    const categories = ['All'];
    allItems.forEach((item) => {
      if (item.category && !categories.includes(item.category)) {
        categories.push(item.category);
      }
    });

    function renderFilters() {
      if (!filterBar) return;
      filterBar.innerHTML = categories
        .map((cat) => {
          const count = cat === 'All' ? allItems.length : allItems.filter((i) => i.category === cat).length;
          return `<button type="button" class="filter-btn${cat === activeCategory ? ' is-active' : ''}" data-cat="${escapeHtml(cat)}">${escapeHtml(cat)} (${count})</button>`;
        })
        .join('');

      filterBar.querySelectorAll('.filter-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeCategory = btn.dataset.cat;
          visibleItems =
            activeCategory === 'All'
              ? allItems.slice()
              : allItems.filter((item) => item.category === activeCategory);
          renderFilters();
          renderGrid();
        });
      });
    }

    function renderGrid() {
      grid.innerHTML = visibleItems
        .map(
          (item, i) => `
          <button type="button" class="gallery-card" data-idx="${i}" aria-label="View project photo: ${escapeHtml(item.title)}">
            <div class="gallery-thumb">
              <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.description || item.title)}" loading="lazy" />
              ${item.category ? `<span class="gallery-badge">${escapeHtml(item.category)}</span>` : ''}
            </div>
            <div class="gallery-meta">
              <h3>${escapeHtml(item.title)}</h3>
            </div>
          </button>
        `
        )
        .join('');

      grid.querySelectorAll('.gallery-card').forEach((card) => {
        card.addEventListener('click', () => {
          openLightbox(Number(card.dataset.idx) || 0);
        });
      });
    }

    const lbImg = document.getElementById('lightboxImg');
    const lbTitle = document.getElementById('lightboxTitle');
    const lbDesc = document.getElementById('lightboxDesc');
    const lbCounter = document.getElementById('lightboxCounter');
    const lbClose = document.getElementById('lightboxClose');
    const lbPrev = document.getElementById('lightboxPrev');
    const lbNext = document.getElementById('lightboxNext');

    function showSlide(index) {
      if (!visibleItems.length) return;
      currentIdx = (index + visibleItems.length) % visibleItems.length;
      const item = visibleItems[currentIdx];
      lbImg.src = item.image;
      lbImg.alt = item.description || item.title;
      lbTitle.textContent = item.title || '';
      lbDesc.textContent = item.description || '';
      lbCounter.textContent = `${String(currentIdx + 1).padStart(2, '0')} / ${String(visibleItems.length).padStart(2, '0')}`;
    }

    function openLightbox(index) {
      showSlide(index);
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      lbClose.focus();
    }

    function closeLightbox() {
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }

    lbClose.addEventListener('click', closeLightbox);
    lbPrev.addEventListener('click', () => showSlide(currentIdx - 1));
    lbNext.addEventListener('click', () => showSlide(currentIdx + 1));

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showSlide(currentIdx - 1);
      if (e.key === 'ArrowRight') showSlide(currentIdx + 1);
    });

    // Touch swipe support on mobile
    let touchStartX = 0;
    lightbox.addEventListener(
      'touchstart',
      (e) => {
        touchStartX = e.changedTouches[0].screenX;
      },
      { passive: true }
    );
    lightbox.addEventListener(
      'touchend',
      (e) => {
        const diff = e.changedTouches[0].screenX - touchStartX;
        if (Math.abs(diff) > 45) {
          showSlide(diff > 0 ? currentIdx - 1 : currentIdx + 1);
        }
      },
      { passive: true }
    );

    renderFilters();
    renderGrid();
  }

  /* 7. Contact Form Validation & Web3Forms Submission
     ====================================================================== */
  function initContactForm() {
    const form = document.getElementById('contactForm');
    const status = document.getElementById('formStatus');
    const submitBtn = document.getElementById('formSubmitBtn') || (form && form.querySelector('button[type="submit"]'));
    if (!form || !status) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const name = form.querySelector('#name').value.trim();
      const email = form.querySelector('#email').value.trim();
      const phone = form.querySelector('#phone').value.trim();
      const message = form.querySelector('#message').value.trim();

      if (!name || !email || !message) {
        status.textContent = 'Please fill in your name, email address, and a brief message.';
        status.className = 'form-status is-visible is-error';
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        status.textContent = 'Please enter a valid email address so Phil can reply to you.';
        status.className = 'form-status is-visible is-error';
        return;
      }

      const botcheck = form.querySelector('input[name="botcheck"]');
      if (botcheck && botcheck.checked) {
        return;
      }

      const originalLabel = submitBtn ? submitBtn.textContent : 'Send Message';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';
      }
      status.textContent = '';
      status.className = 'form-status';

      const payload = {
        access_key: form.querySelector('input[name="access_key"]').value,
        subject: form.querySelector('input[name="subject"]').value,
        from_name: form.querySelector('input[name="from_name"]').value,
        replyto: email,
        name,
        email,
        phone: phone || 'Not provided',
        message,
      };

      try {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({}));

        if (res.ok && data.success) {
          form.reset();
          window.location.href = '/thanks.html';
          return;
        }

        status.textContent =
          data.message ||
          'Something went wrong sending your message. Please call 07892 829 223 or email filldecoratingservices@gmail.com.';
        status.className = 'form-status is-visible is-error';
      } catch (_) {
        status.textContent =
          'Network error — please try again, or reach Phil directly on 07892 829 223 or filldecoratingservices@gmail.com.';
        status.className = 'form-status is-visible is-error';
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalLabel;
        }
      }
    });
  }

  /* Boot
     ====================================================================== */
  document.addEventListener('DOMContentLoaded', () => {
    initMobileNav();
    initReviews();
    initHomePage();
    initAboutPage();
    initServicesPage();
    initProjectsPage();
    initContactForm();
  });
})();
