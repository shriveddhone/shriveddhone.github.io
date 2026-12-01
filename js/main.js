/**
 * Shrived Dhone Portfolio Script (shriworkplace.dev)
 * Handles contact email draft generation, FormSubmit AJAX, clipboard fallback,
 * animated logo toggle, and dynamic logo preview modal.
 */

// ---------------------------------------------------------------------------
// 1. Obfuscated Contact Email Configuration (Anti-Scraping Protection)
// ---------------------------------------------------------------------------
const _u = 'shrived.work';
const _d = 'gmail.com';
const CONTACT_EMAIL = `${_u}@${_d}`;

// Populate direct email link dynamically so raw spambots cannot harvest it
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
// 2. Contact Form Handler (Direct Web Submission via FormSubmit + Fallback)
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

    // Anti-bot honeypot check
    const honey = inquiryForm.querySelector('input[name="_honey"]');
    if (honey && honey.value) return;

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending message...';
    }
    if (fallbackActions) fallbackActions.style.display = 'none';
    if (status) {
      status.textContent = 'Sending your inquiry...';
      status.style.color = '#eee0dc';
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
          status.style.color = '#b8e6c1';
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
        status.style.color = '#ffd599';
        status.textContent = needsActivation
          ? 'The web form is awaiting one-time activation in the recipient inbox. Please use the email or copy buttons below in the meantime.'
          : 'Direct web submission could not be completed. Use the buttons below to send via your email app or copy your message.';
      }

      const subject = encodeURIComponent(`Design project inquiry from ${name}`);
      const mailtoUrl = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${encodeURIComponent(body)}`;

      if (mailtoFallbackBtn) {
        mailtoFallbackBtn.href = mailtoUrl;
      }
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
      if (fallbackActions) {
        fallbackActions.style.display = 'flex';
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = 'Send project inquiry <span aria-hidden="true">↗</span>';
      }
    }
  });
}

// ---------------------------------------------------------------------------
// 3. Animated Logo Toggle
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
    this.textContent = isPlaying ? 'Stop logo animation' : 'Play logo animation';
  });
}

// ---------------------------------------------------------------------------
// 4. Dynamic Logo Modal Dialog
// ---------------------------------------------------------------------------
const dialog = document.getElementById('logo-dialog');

if (dialog) {
  document.querySelectorAll('.logo-thumb').forEach((button) => {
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

  // Close when clicking the backdrop outside the dialog box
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
