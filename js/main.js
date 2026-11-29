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
// 2. Contact Form Handler (Direct Web Submission via FormSubmit + Fallback)
// ---------------------------------------------------------------------------
const inquiryForm = document.getElementById('inquiry');
const submitBtn = document.getElementById('submit-btn');
if (inquiryForm) {
  inquiryForm.addEventListener('submit', async function (event) {
    event.preventDefault();
    const status = document.getElementById('status');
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
    status.textContent = 'Sending your inquiry directly to Shrived...';
    status.style.color = '';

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
          _subject: `New Portfolio Project Inquiry from ${name}`
        })
      });

      const result = await response.json();

      if (response.ok && (result.success === 'true' || result.success === true)) {
        status.textContent = 'Thank you! Your inquiry has been sent successfully. I will get back to you within 2 business days.';
        status.style.color = '#2e7d32';
        inquiryForm.reset();
        if (copyBtn) copyBtn.style.display = 'none';
      } else {
        throw new Error(result.message || 'Submission failed');
      }
    } catch (err) {
      status.textContent = 'Web submission could not connect. Opening email draft... Or click below to copy your message.';
      status.style.color = '';
      const subject = encodeURIComponent(`Design project inquiry from ${name}`);
      window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${encodeURIComponent(body)}`;

      if (copyBtn) {
        copyBtn.style.display = 'inline-flex';
        copyBtn.onclick = function () {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(body).then(() => {
              copyBtn.textContent = 'Message copied to clipboard! ✓';
              setTimeout(() => { copyBtn.textContent = 'Copy my message'; }, 3000);
            });
          }
        };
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
