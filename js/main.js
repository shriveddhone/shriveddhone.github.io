/**
 * Shrived Dhone Portfolio Script (shriworkplace.dev)
 * Handles Light/Dark theme toggle, active nav pill tracking,
 * contact email draft & FormSubmit AJAX, animated logo toggle, and logo modal.
 */

// ---------------------------------------------------------------------------
// 1. Light / Dark Theme Toggle (dilum.dev style)
// ---------------------------------------------------------------------------
(function initTheme() {
  const root = document.documentElement;
  const toggleBtn = document.getElementById('theme-toggle');
  const sunIcon = document.getElementById('icon-sun');
  const moonIcon = document.getElementById('icon-moon');

  const saved = localStorage.getItem('theme');
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const initial = saved || (prefersDark ? 'dark' : 'light');

  function applyTheme(theme) {
    if (theme === 'dark') {
      root.setAttribute('data-theme', 'dark');
      if (sunIcon) sunIcon.style.display = 'block';
      if (moonIcon) moonIcon.style.display = 'none';
      if (toggleBtn) toggleBtn.setAttribute('aria-label', 'Switch to light theme');
    } else {
      root.removeAttribute('data-theme');
      if (sunIcon) sunIcon.style.display = 'none';
      if (moonIcon) moonIcon.style.display = 'block';
      if (toggleBtn) toggleBtn.setAttribute('aria-label', 'Switch to dark theme');
    }
  }

  applyTheme(initial);

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      localStorage.setItem('theme', next);
      applyTheme(next);
    });
  }
})();

// ---------------------------------------------------------------------------
// 2. Active Pill Nav Highlighting on Scroll
// ---------------------------------------------------------------------------
(function initScrollSpy() {
  const navLinks = Array.from(document.querySelectorAll('.pill-nav a[href^="#"]'));
  if (!navLinks.length || !('IntersectionObserver' in window)) return;

  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  const setActive = (id) => {
    navLinks.forEach((link) => {
      const match = link.getAttribute('href') === `#${id}`;
      link.classList.toggle('is-active', match);
    });
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActive(entry.target.id);
        }
      });
    },
    { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
  );

  sections.forEach((sec) => observer.observe(sec));
})();

// ---------------------------------------------------------------------------
// 3. Obfuscated Contact Email Configuration (Anti-Scraping Protection)
// ---------------------------------------------------------------------------
const _u = 'shrived.work';
const _d = 'gmail.com';
const CONTACT_EMAIL = `${_u}@${_d}`;

const directEmailEl = document.getElementById('direct-email-link');
if (directEmailEl) {
  const revealEmail = () => {
    directEmailEl.href = `mailto:${CONTACT_EMAIL}`;
    directEmailEl.textContent = CONTACT_EMAIL;
  };
  directEmailEl.addEventListener('click', function (e) {
    e.preventDefault();
    revealEmail();
    window.location.href = `mailto:${CONTACT_EMAIL}`;
  });
  directEmailEl.addEventListener('mouseenter', revealEmail);
  directEmailEl.addEventListener('focus', revealEmail);
}

// ---------------------------------------------------------------------------
// 4. Contact Form Handler (Direct Web Submission via FormSubmit + Fallback)
// ---------------------------------------------------------------------------
function copyTextWithFallback(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(text).catch(() => legacyCopy(text));
  }
  return legacyCopy(text);
}

function legacyCopy(text) {
  return new Promise((resolve, reject) => {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      if (ok) resolve();
      else reject(new Error('Copy command failed'));
    } catch (err) {
      document.body.removeChild(ta);
      reject(err);
    }
  });
}

const inquiryForm = document.getElementById('inquiry');
const submitBtn = document.getElementById('submit-btn');
if (inquiryForm) {
  inquiryForm.addEventListener('submit', async function (event) {
    event.preventDefault();
    const status = document.getElementById('status');
    const fallbackActions = document.getElementById('fallback-actions');
    const mailtoFallbackBtn = document.getElementById('mailto-fallback-btn');
    const copyBtn = document.getElementById('copy-draft-btn');

    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const brief = document.getElementById('brief').value.trim();
    const body = `Name: ${name}\nReply email: ${email}\n\nProject brief:\n${brief}`;

    const honey = inquiryForm.querySelector('input[name="_honey"]');
    if (honey && honey.value) return;

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending message...';
    }
    if (fallbackActions) fallbackActions.style.display = 'none';
    if (status) {
      status.textContent = 'Sending your inquiry...';
      status.style.color = 'var(--color-text)';
    }

    try {
      const response = await fetch(`https://formsubmit.co/ajax/${CONTACT_EMAIL}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          name: name,
          email: email,
          message: brief,
          _replyto: email,
          _subject: `New Portfolio Project Inquiry from ${name}`
        })
      });

      const rawText = await response.text();
      let result = {};
      try {
        result = rawText ? JSON.parse(rawText) : {};
      } catch (_) {
        throw new Error('Unexpected server response.');
      }

      if (response.ok && (result.success === 'true' || result.success === true)) {
        if (status) {
          status.textContent = 'Thank you! Your inquiry has been sent. I will reply within 2 business days.';
          status.style.color = 'var(--color-success)';
        }
        inquiryForm.reset();
        if (fallbackActions) fallbackActions.style.display = 'none';
      } else {
        throw new Error(result.message || 'Submission failed');
      }
    } catch (err) {
      const msg = (err && err.message) ? err.message : '';
      const needsActivation = /activat/i.test(msg);

      if (status) {
        status.style.color = 'var(--color-accent)';
        status.textContent = needsActivation
          ? 'The web form is awaiting one-time activation in the recipient inbox. Please use the email or copy buttons below in the meantime.'
          : 'Direct web submission could not be completed. Use the buttons below to send via your email app or copy your message.';
      }

      const subject = encodeURIComponent(`Design project inquiry from ${name}`);
      const mailtoUrl = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${encodeURIComponent(body)}`;

      if (mailtoFallbackBtn) mailtoFallbackBtn.href = mailtoUrl;
      if (copyBtn) {
        copyBtn.onclick = function () {
          copyTextWithFallback(body)
            .then(() => {
              copyBtn.textContent = 'Copied to clipboard! ✓';
              setTimeout(() => { copyBtn.textContent = 'Copy my message'; }, 3000);
            })
            .catch(() => {
              copyBtn.textContent = 'Please copy manually';
              setTimeout(() => { copyBtn.textContent = 'Copy my message'; }, 3000);
            });
        };
      }
      if (fallbackActions) fallbackActions.style.display = 'flex';
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = 'Send project inquiry <span class="arrow-badge" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M7 7h10v10"/></svg></span>';
      }
    }
  });
}

// ---------------------------------------------------------------------------
// 5. Animated Logo Toggle
// ---------------------------------------------------------------------------
const logoStill = 'images/portfolio-logo.png';
const logoMotion = 'images/portfolio-logo-animated.gif';
const logoToggle = document.getElementById('logo-toggle');

if (logoToggle) {
  logoToggle.addEventListener('click', function () {
    const isPlaying = this.getAttribute('aria-pressed') !== 'true';
    const logoArt = document.getElementById('logo-art');
    if (logoArt) {
      logoArt.src = isPlaying ? logoMotion : logoStill;
    }
    this.setAttribute('aria-pressed', String(isPlaying));
    this.textContent = isPlaying ? 'Stop animation' : 'Play animation';
  });
}

// ---------------------------------------------------------------------------
// 6. Dynamic Logo Modal Dialog
// ---------------------------------------------------------------------------
const dialog = document.getElementById('logo-dialog');

if (dialog) {
  document.querySelectorAll('.logo-thumb-btn').forEach((button) => {
    button.addEventListener('click', () => {
      const image = button.querySelector('img');
      const large = document.getElementById('dialog-image');
      const dialogTitle = document.getElementById('dialog-title');
      const card = button.closest('article');
      const cardTitle = card ? card.querySelector('h3') : null;

      if (large && image) {
        large.src = image.id === 'logo-art' ? logoStill : image.src;
        large.alt = image.alt;
      }
      if (dialogTitle && cardTitle) {
        dialogTitle.textContent = cardTitle.textContent.trim();
      }
      dialog.showModal();
    });
  });

  const closeBtn = dialog.querySelector('.dialog-close');
  if (closeBtn) {
    closeBtn.addEventListener('click', () => dialog.close());
  }

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) {
      const r = dialog.getBoundingClientRect();
      if (
        event.clientX < r.left ||
        event.clientX > r.right ||
        event.clientY < r.top ||
        event.clientY > r.bottom
      ) {
        dialog.close();
      }
    }
  });
}

// ---------------------------------------------------------------------------
// 7. Scaled Live Website Iframe Previews & Interactive Modal
// ---------------------------------------------------------------------------
(function initLivePreviews() {
  const boxes = document.querySelectorAll('.live-preview-box');

  function scaleFrames() {
    boxes.forEach((box) => {
      const frame = box.querySelector('.live-frame');
      if (!frame) return;
      const scale = box.clientWidth / 1280;
      frame.style.transform = `scale(${scale})`;
    });
  }

  if (boxes.length) {
    scaleFrames();
    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(scaleFrames);
      boxes.forEach((box) => ro.observe(box));
    } else {
      window.addEventListener('resize', scaleFrames);
    }
  }

  const liveDialog = document.getElementById('live-dialog');
  if (!liveDialog) return;

  const liveFrame = document.getElementById('live-dialog-frame');
  const liveTitle = document.getElementById('live-dialog-title');
  const liveUrlLabel = document.getElementById('live-dialog-url');
  const liveExt = document.getElementById('live-dialog-ext');
  const liveClose = liveDialog.querySelector('.live-dialog-close');

  document.querySelectorAll('.live-expand-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const url = btn.getAttribute('data-preview-url');
      const title = btn.getAttribute('data-preview-title') || 'Live Site Preview';
      if (liveTitle) liveTitle.textContent = title;
      if (liveUrlLabel) liveUrlLabel.textContent = url || '';
      if (liveExt && url) liveExt.href = url;
      if (liveFrame && url) liveFrame.src = url;
      liveDialog.showModal();
    });
  });

  const closeLiveModal = () => {
    liveDialog.close();
    if (liveFrame) liveFrame.src = 'about:blank';
  };

  if (liveClose) liveClose.addEventListener('click', closeLiveModal);

  liveDialog.addEventListener('click', (event) => {
    if (event.target === liveDialog) {
      const r = liveDialog.getBoundingClientRect();
      if (
        event.clientX < r.left ||
        event.clientX > r.right ||
        event.clientY < r.top ||
        event.clientY > r.bottom
      ) {
        closeLiveModal();
      }
    }
  });
})();
