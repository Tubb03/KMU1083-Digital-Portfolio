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

  /* 5. Oral Summary: Local Media Upload / Drag-and-Drop + Synced Script & Slide Cue Deck */
  const dropzone = document.getElementById('media-dropzone');
  const fileInput = document.getElementById('media-file-input');
  const playerWrap = document.getElementById('media-player-wrap');
  const mediaContainer = document.getElementById('media-element-container');
  const mediaFileName = document.getElementById('media-file-name');
  const mediaClearBtn = document.getElementById('media-clear-btn');

  const slideBtns = Array.from(document.querySelectorAll('.slide-cue-btn'));
  const slidePreview = document.getElementById('slide-preview-card');
  const scriptSegments = Array.from(document.querySelectorAll('.script-segment'));
  const scriptToggleBtn = document.getElementById('script-toggle-btn');
  const scriptSegmentsWrap = document.getElementById('script-segments');

  let activeMediaEl = null;
  let activeObjectUrl = null;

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

  function highlightScriptByTime(seconds) {
    scriptSegments.forEach((seg, idx) => {
      const start = parseFloat(seg.dataset.start || '0');
      const end = parseFloat(seg.dataset.end || '999');
      const inRange = seconds >= start && seconds < end;
      seg.classList.toggle('is-active', inRange);
      if (inRange) {
        activateSlide(idx);
      }
    });
  }

  function clearMedia() {
    if (activeObjectUrl) {
      URL.revokeObjectURL(activeObjectUrl);
      activeObjectUrl = null;
    }
    activeMediaEl = null;
    if (mediaContainer) mediaContainer.innerHTML = '';
    if (playerWrap) playerWrap.classList.remove('is-loaded');
    if (dropzone) dropzone.hidden = false;
    if (fileInput) fileInput.value = '';
  }

  function loadMediaFile(file) {
    if (!file) return;
    clearMedia();
    const isAudio = file.type.startsWith('audio/');
    const url = URL.createObjectURL(file);
    activeObjectUrl = url;

    const el = document.createElement(isAudio ? 'audio' : 'video');
    el.controls = true;
    el.preload = 'metadata';
    el.src = url;
    el.addEventListener('timeupdate', () => {
      highlightScriptByTime(el.currentTime);
    });

    activeMediaEl = el;
    if (mediaContainer) mediaContainer.appendChild(el);
    if (mediaFileName) {
      const mb = (file.size / (1024 * 1024)).toFixed(2);
      mediaFileName.textContent = file.name + ' (' + mb + ' MB)';
    }
    if (dropzone) dropzone.hidden = true;
    if (playerWrap) playerWrap.classList.add('is-loaded');
  }

  if (dropzone && fileInput) {
    dropzone.addEventListener('click', () => fileInput.click());
    dropzone.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        fileInput.click();
      }
    });
    dropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropzone.classList.add('is-dragover');
    });
    dropzone.addEventListener('dragleave', () => {
      dropzone.classList.remove('is-dragover');
    });
    dropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropzone.classList.remove('is-dragover');
      if (e.dataTransfer && e.dataTransfer.files.length > 0) {
        loadMediaFile(e.dataTransfer.files[0]);
      }
    });
    fileInput.addEventListener('change', () => {
      if (fileInput.files && fileInput.files.length > 0) {
        loadMediaFile(fileInput.files[0]);
      }
    });
  }

  if (mediaClearBtn) {
    mediaClearBtn.addEventListener('click', clearMedia);
  }

  slideBtns.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      activateSlide(idx);
      const start = parseFloat(btn.dataset.start || '0');
      if (activeMediaEl) {
        activeMediaEl.currentTime = start;
      }
    });
  });

  scriptSegments.forEach((seg, idx) => {
    seg.addEventListener('click', () => {
      scriptSegments.forEach((s) => s.classList.remove('is-active'));
      seg.classList.add('is-active');
      activateSlide(idx);
      const start = parseFloat(seg.dataset.start || '0');
      if (activeMediaEl) {
        activeMediaEl.currentTime = start;
        activeMediaEl.play().catch(() => {});
      }
    });
  });

  if (scriptToggleBtn && scriptSegmentsWrap) {
    scriptToggleBtn.addEventListener('click', () => {
      const isHidden = scriptSegmentsWrap.hidden;
      scriptSegmentsWrap.hidden = !isHidden;
      scriptToggleBtn.textContent = isHidden ? 'Collapse Script' : 'Expand Script';
      scriptToggleBtn.setAttribute('aria-expanded', String(isHidden));
    });
  }
})();
