/**
 * Shrived Dhone Portfolio Script
 * Handles contact email draft generation, clipboard fallback, and logo preview dialog/animation.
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
  directEmailEl.addEventListener('click', function (e) {
    e.preventDefault();
    this.href = `mailto:${CONTACT_EMAIL}`;
    this.textContent = CONTACT_EMAIL;
    window.location.href = `mailto:${CONTACT_EMAIL}`;
  });
  directEmailEl.addEventListener('mouseenter', function () {
    this.href = `mailto:${CONTACT_EMAIL}`;
    this.textContent = CONTACT_EMAIL;
  });
}

// ---------------------------------------------------------------------------
// 2. Contact Form Handler (Opens email draft + Clipboard Fallback)
// ---------------------------------------------------------------------------
const inquiryForm = document.getElementById('inquiry');
if (inquiryForm) {
  inquiryForm.addEventListener('submit', function (event) {
    event.preventDefault();
    const status = document.getElementById('status');
    const copyBtn = document.getElementById('copy-draft-btn');

    if (!CONTACT_EMAIL) {
      status.textContent = 'This is a portfolio preview. An email destination has not been configured, so your inquiry has not been sent.';
      return;
    }

    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const brief = document.getElementById('brief').value.trim();
    const body = `Name: ${name}\nReply email: ${email}\n\nProject brief:\n${brief}`;

    const subject = encodeURIComponent(`Design project inquiry from ${name}`);
    const mailtoUrl = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${encodeURIComponent(body)}`;

    try {
      window.location.href = mailtoUrl;
      status.textContent = 'Opening your email client with the draft... If your email app does not open automatically, click the button below to copy your message and send it directly to ' + CONTACT_EMAIL;
    } catch (err) {
      status.textContent = 'Could not launch email app. Use the button below to copy your inquiry and email ' + CONTACT_EMAIL + ' directly.';
    }

    // Enable clipboard copy fallback
    if (copyBtn) {
      copyBtn.style.display = 'inline-flex';
      copyBtn.onclick = function () {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(body).then(() => {
            copyBtn.textContent = 'Message copied to clipboard! ✓';
            setTimeout(() => { copyBtn.textContent = 'Copy message to clipboard'; }, 3000);
          });
        } else {
          const ta = document.createElement('textarea');
          ta.value = body;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
          copyBtn.textContent = 'Message copied to clipboard! ✓';
          setTimeout(() => { copyBtn.textContent = 'Copy message to clipboard'; }, 3000);
        }
      };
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
// 4. Logo Modal Dialog
// ---------------------------------------------------------------------------
const dialog = document.getElementById('logo-dialog');

if (dialog) {
  document.querySelectorAll('.logo-thumb').forEach((button) => {
    button.addEventListener('click', () => {
      const image = button.querySelector('img');
      const large = document.getElementById('dialog-image');
      const dialogTitle = document.getElementById('dialog-title');
      const cardTitle = button.closest('article').querySelector('h3');

      large.src = image.id === 'logo-art' ? logoStill : image.src;
      large.alt = image.alt;
      if (cardTitle) {
        dialogTitle.textContent = cardTitle.textContent;
      }
      dialog.showModal();
    });
  });

  const closeBtn = dialog.querySelector('.dialog-close');
  if (closeBtn) {
    closeBtn.addEventListener('click', () => dialog.close());
  }

  // Close when clicking the backdrop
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
