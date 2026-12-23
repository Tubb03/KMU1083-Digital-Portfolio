/* ==========================================================================
   KMU1083 Digital Portfolio — Interactive Behavior
   ========================================================================== */

(function () {
  'use strict';

  /* 1. Reading Progress & Scroll-Spy Navigation */
  const progressFill = document.getElementById('reading-progress');
  const tocLinks = Array.from(document.querySelectorAll('.toc-link'));
  const mobileSelect = document.getElementById('mobile-toc-select');
  const sections = Array.from(document.querySelectorAll('.portfolio-section'));

  function updateReadingProgress() {
    if (!progressFill) return;
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
    progressFill.style.width = pct.toFixed(1) + '%';
  }

  window.addEventListener('scroll', updateReadingProgress, { passive: true });
  updateReadingProgress();

  if ('IntersectionObserver' in window && sections.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          const id = visible[0].target.id;
          tocLinks.forEach((link) => {
            const match = link.getAttribute('href') === '#' + id;
            link.classList.toggle('is-active', match);
          });
          if (mobileSelect && mobileSelect.value !== '#' + id) {
            mobileSelect.value = '#' + id;
          }
        }
      },
      { rootMargin: '-18% 0px -65% 0px', threshold: [0, 0.25, 0.5] }
    );
    sections.forEach((sec) => observer.observe(sec));
  }

  if (mobileSelect) {
    mobileSelect.addEventListener('change', (e) => {
      const target = document.querySelector(e.target.value);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }

  /* 2. Print / Export PDF Button */
  const printBtn = document.getElementById('print-pdf-btn');
  if (printBtn) {
    printBtn.addEventListener('click', () => window.print());
  }

  /* 3. Interactive GST Causal Pathway Nodes */
  const pathwayNodes = Array.from(document.querySelectorAll('.pathway-node'));
  const pathwayDetail = document.getElementById('pathway-detail');

  pathwayNodes.forEach((node) => {
    node.addEventListener('click', () => {
      pathwayNodes.forEach((n) => {
        n.classList.remove('is-selected');
        n.setAttribute('aria-pressed', 'false');
      });
      node.classList.add('is-selected');
      node.setAttribute('aria-pressed', 'true');
      if (pathwayDetail) {
        const title = node.dataset.title || '';
        const detail = node.dataset.detail || '';
        pathwayDetail.innerHTML = '<strong>' + title + ':</strong> ' + detail;
      }
    });
  });

  /* 4. Interactive Bilingual Judgment Excerpts */
  const caseTabBtns = Array.from(document.querySelectorAll('[data-excerpt-tab]'));
  const excerptPanels = Array.from(document.querySelectorAll('.excerpt-panel'));
  const langBtns = Array.from(document.querySelectorAll('[data-lang-mode]'));

  caseTabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.excerptTab;
      caseTabBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      excerptPanels.forEach((panel) => {
        panel.hidden = panel.id !== targetId;
      });
    });
  });

  langBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.langMode;
      langBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      document.querySelectorAll('.excerpt-grid').forEach((grid) => {
        grid.classList.remove('mode-bilingual', 'mode-bm', 'mode-en');
        grid.classList.add('mode-' + mode);
      });
    });
  });

  /* 5. Oral Summary: 4-Slide Cue Deck */
  const slideBtns = Array.from(document.querySelectorAll('.slide-cue-btn'));
  const slidePreview = document.getElementById('slide-preview-card');

  function activateSlide(index) {
    slideBtns.forEach((btn, i) => {
      const isMatch = i === index;
      btn.classList.toggle('is-active', isMatch);
      btn.setAttribute('aria-selected', String(isMatch));
      if (isMatch && slidePreview) {
        const heading = btn.dataset.slideHeading || '';
        const bullets = (btn.dataset.slideBullets || '').split('|').filter(Boolean);
        const listHtml = bullets.map((b) => '<li>' + b + '</li>').join('');
        slidePreview.innerHTML = '<h4>' + heading + '</h4><ul>' + listHtml + '</ul>';
      }
    });
  }

  slideBtns.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      activateSlide(idx);
    });
  });
})();
