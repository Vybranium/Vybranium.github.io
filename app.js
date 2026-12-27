(() => {
  'use strict';

  /* ---------- Mobile Menu ---------- */
  const menuToggle = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');

  const closeMobileMenu = () => {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute('aria-expanded', 'false');
    mobileMenu.hidden = true;
  };

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!isOpen));
      mobileMenu.hidden = isOpen;
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMobileMenu);
    });
  }

  /* ---------- Toast ---------- */
  const toastEl = document.getElementById('toast');
  const toastText = document.getElementById('toast-text');
  let toastTimer = null;

  const showToast = (message) => {
    if (!toastEl || !toastText) return;
    toastText.textContent = message;
    toastEl.hidden = false;
    requestAnimationFrame(() => toastEl.classList.add('is-visible'));

    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
      setTimeout(() => {
        if (!toastEl.classList.contains('is-visible')) {
          toastEl.hidden = true;
        }
      }, 260);
    }, 2600);
  };

  /* ---------- Interactive Live Preview Modal ---------- */
  const modal = document.getElementById('preview-modal');
  const modalTitle = document.getElementById('preview-modal-title');
  const modalUrl = document.getElementById('preview-modal-url');
  const modalExternal = document.getElementById('preview-modal-external');
  const modalCloseBtn = document.getElementById('preview-modal-close');
  const previewStage = document.getElementById('preview-stage');
  const previewFrameWrap = document.getElementById('preview-frame-wrap');
  const previewIframe = document.getElementById('preview-iframe');
  const previewLoading = document.getElementById('preview-loading');
  const viewportButtons = document.querySelectorAll('.viewport-btn');

  let lastFocused = null;

  const setViewportMode = (mode) => {
    const isMobile = mode === 'mobile';
    previewFrameWrap.classList.toggle('is-mobile', isMobile);
    previewFrameWrap.classList.toggle('is-desktop', !isMobile);
    previewStage.classList.toggle('is-mobile-stage', isMobile);

    viewportButtons.forEach((btn) => {
      const active = btn.dataset.mode === mode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  };

  const openPreview = (url, title, subtitle) => {
    if (!modal || !previewIframe) return;
    lastFocused = document.activeElement;

    modalTitle.textContent = title;
    modalUrl.textContent = subtitle || url;
    modalExternal.href = url;

    setViewportMode('desktop');
    previewLoading.classList.remove('is-hidden');
    previewIframe.src = url;

    modal.hidden = false;
    document.body.classList.add('modal-open');
    closeMobileMenu();

    requestAnimationFrame(() => {
      modalCloseBtn?.focus();
    });
  };

  const closePreview = () => {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove('modal-open');
    previewIframe.src = 'about:blank';
    previewLoading.classList.remove('is-hidden');

    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  };

  if (previewIframe) {
    previewIframe.addEventListener('load', () => {
      if (previewIframe.src && previewIframe.src !== 'about:blank') {
        previewLoading.classList.add('is-hidden');
      }
    });
  }

  document.querySelectorAll('.js-open-preview').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const { previewUrl, previewTitle, previewSubtitle } = trigger.dataset;
      if (previewUrl) {
        openPreview(previewUrl, previewTitle || 'Демо-сайт', previewSubtitle || previewUrl);
      }
    });
  });

  viewportButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      setViewportMode(btn.dataset.mode);
    });
  });

  modal?.querySelectorAll('[data-close-modal]').forEach((el) => {
    el.addEventListener('click', closePreview);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && !modal.hidden) {
      closePreview();
    }
  });

  /* ---------- Brief Message Builder ---------- */
  const chips = document.querySelectorAll('.chip[data-task]');
  const ideaInput = document.getElementById('brief-idea');
  const previewEl = document.getElementById('brief-preview');
  const copyBtn = document.getElementById('copy-brief-btn');
  const sendTelegramBtn = document.getElementById('send-telegram-btn');

  let selectedTask = 'Сайт / лендинг';

  const buildMessage = () => {
    const idea = (ideaInput?.value || '').trim();
    const lines = [
      'Привет, Юсуф!',
      `Интересует: ${selectedTask}.`
    ];
    if (idea) {
      lines.push(`Задача: ${idea}`);
    }
    lines.push('Подскажи, пожалуйста, по срокам и стоимости.');
    return lines.join('\n');
  };

  const renderBrief = () => {
    const msg = buildMessage();
    if (previewEl) {
      previewEl.textContent = msg;
    }
    if (sendTelegramBtn) {
      sendTelegramBtn.href = `https://t.me/aeerendil?text=${encodeURIComponent(msg)}`;
    }
  };

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      selectedTask = chip.dataset.task || 'Сайт / лендинг';
      chips.forEach((c) => {
        const active = c === chip;
        c.classList.toggle('is-active', active);
        c.setAttribute('aria-pressed', String(active));
      });
      renderBrief();
    });
  });

  ideaInput?.addEventListener('input', renderBrief);

  const fallbackCopy = (text) => {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (_) {
      ok = false;
    }
    textarea.remove();
    return ok;
  };

  copyBtn?.addEventListener('click', async () => {
    const text = buildMessage();
    let copied = false;

    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        copied = true;
      } catch (_) {
        copied = fallbackCopy(text);
      }
    } else {
      copied = fallbackCopy(text);
    }

    if (copied) {
      showToast('Сообщение скопировано — можно отправить в ЛС');
    } else {
      showToast('Не удалось скопировать — выделите текст вручную');
    }
  });

  renderBrief();

  /* ---------- Scroll Reveal (progressive enhancement) ---------- */
  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reveals = document.querySelectorAll('.reveal');

  if (!prefersReduced && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove('is-pending');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    reveals.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.96) {
        el.classList.add('is-pending');
        observer.observe(el);
      }
    });
  }
})();
