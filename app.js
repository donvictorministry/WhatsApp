(function () {
  const canvas = document.getElementById('cardCanvas');
  const ctx = canvas.getContext('2d');

  const state = {
    fitMode: 'blur',
    uploadedImage: null
  };

  // WhatsApp glyph (same inline paths used by the header icon)
  const WA_BUBBLE = new Path2D('M12 2C6.48 2 2 6.48 2 12c0 1.82.49 3.53 1.35 5L2 22l5.13-1.33C8.55 21.51 10.22 22 12 22c5.52 0 10-4.48 10-10S17.52 2 12 2z');
  const WA_HANDSET = new Path2D('M16.6 14.2c-.2-.1-1.3-.6-1.5-.7-.2-.1-.4-.1-.5.1-.2.2-.6.7-.7.9-.1.1-.3.2-.5.1-1.3-.6-2.2-1.2-3.1-2.7-.2-.3.2-.3.6-1.1.1-.2 0-.3 0-.5-.1-.1-.5-1.3-.7-1.7-.2-.4-.4-.4-.5-.4h-.5c-.2 0-.5.1-.7.3-.7.7-1.1 1.7-1.1 2.7 0 1.6 1.2 3.1 1.3 3.3.2.2 2.3 3.6 5.7 4.9 2.1.8 2.9.9 3.9.7.6-.1 1.3-.6 1.5-1.1.2-.5.2-1 .1-1.1-.1-.1-.2-.2-.4-.3z');

  const imageFileInput = document.getElementById('imageFileInput');
  const pickImageBtn = document.getElementById('pickImageBtn');
  const waUrlInput = document.getElementById('waUrlInput');
  const cardTitleInput = document.getElementById('cardTitleInput');
  const cardDescInput = document.getElementById('cardDescInput');
  const slugInput = document.getElementById('slugInput');
  const liveUrlPreview = document.getElementById('liveUrlPreview');

  let toastTimer = null;
  function showToast(message) {
    const bar = document.getElementById('toastBar');
    const msg = document.getElementById('toastMsg');
    msg.textContent = message;
    bar.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => bar.classList.remove('show'), 3200);
  }

  function sanitizeSlug(raw) {
    return (raw || '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9-_]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
  }

  // The app itself lives on your GitHub Pages site, so the clean link
  // is built from the address this app is running on.
  function getBaseSiteUrl() {
    if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
      const folder = window.location.pathname.replace(/[^\/]*$/, '').replace(/\/+$/, '');
      return window.location.origin + folder;
    }
    return 'https://yourdomain.com';
  }

  function getTargetCleanUrl() {
    return getBaseSiteUrl() + '/' + sanitizeSlug(slugInput.value);
  }

  function updateUrlPreview() {
    liveUrlPreview.textContent = getTargetCleanUrl();
  }

  function drawWhatsAppMark(cx, cy) {
    const s = 6;
    ctx.save();
    ctx.translate(cx - 12 * s, cy - 12 * s);
    ctx.scale(s, s);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill(WA_BUBBLE);
    ctx.fillStyle = '#128C7E';
    ctx.fill(WA_HANDSET);
    ctx.restore();
  }

  function renderCanvas() {
    const W = 1200;
    const H = 630;
    ctx.clearRect(0, 0, W, H);

    if (!state.uploadedImage) {
      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, '#075E54');
      grad.addColorStop(0.55, '#128C7E');
      grad.addColorStop(1, '#25D366');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.beginPath();
      ctx.arc(1060, 110, 210, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(130, 540, 180, 0, Math.PI * 2);
      ctx.fill();

      drawWhatsAppMark(600, 210);

      const headline = (cardTitleInput.value || 'Tap Here to Join Our WhatsApp Group').slice(0, 52);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 50px Roboto, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(headline, 600, 382);

      ctx.fillStyle = '#0F172A';
      const pillW = 540;
      const pillH = 92;
      const pillX = (W - pillW) / 2;
      const pillY = 455;
      ctx.beginPath();
      ctx.roundRect(pillX, pillY, pillW, pillH, 46);
      ctx.fill();

      ctx.fillStyle = '#25D366';
      ctx.beginPath();
      ctx.arc(pillX + 58, pillY + pillH / 2, 14, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 36px Roboto, sans-serif';
      ctx.fillText('JOIN WHATSAPP GROUP', 622, pillY + pillH / 2 + 2);
      return;
    }

    const img = state.uploadedImage;
    const imgRatio = img.width / img.height;
    const canvasRatio = W / H;

    if (state.fitMode === 'cover') {
      let drawW = W;
      let drawH = H;
      if (imgRatio > canvasRatio) {
        drawH = H;
        drawW = H * imgRatio;
      } else {
        drawW = W;
        drawH = W / imgRatio;
      }
      ctx.drawImage(img, (W - drawW) / 2, (H - drawH) / 2, drawW, drawH);
    } else {
      if (state.fitMode === 'blur') {
        ctx.save();
        ctx.filter = 'blur(34px) brightness(0.62)';
        let bgW = W;
        let bgH = H;
        if (imgRatio > canvasRatio) {
          bgH = H;
          bgW = H * imgRatio;
        } else {
          bgW = W;
          bgH = W / imgRatio;
        }
        ctx.drawImage(img, (W - bgW) / 2 - 40, (H - bgH) / 2 - 40, bgW + 80, bgH + 80);
        ctx.restore();
      } else {
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(0, 0, W, H);
      }

      let fitW = W;
      let fitH = H;
      if (imgRatio > canvasRatio) {
        fitW = W;
        fitH = W / imgRatio;
      } else {
        fitH = H;
        fitW = H * imgRatio;
      }
      ctx.drawImage(img, (W - fitW) / 2, (H - fitH) / 2, fitW, fitH);
    }
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function buildStaticRedirectHtml() {
    const dest = (waUrlInput.value || '').trim() || 'https://chat.whatsapp.com/';
    const title = (cardTitleInput.value || 'Tap Here to Join Our WhatsApp Group').trim();
    const desc = (cardDescInput.value || 'Instant entry - Official WhatsApp Community').trim();
    const pageUrl = getTargetCleanUrl();
    const cacheBust = Date.now().toString(36);
    const imageUrl = pageUrl + '.jpg?v=' + cacheBust;

    return [
      '<!DOCTYPE html>',
      '<html lang="en">',
      '<head>',
      '  <meta charset="UTF-8" />',
      '  <meta name="viewport" content="width=device-width, initial-scale=1.0" />',
      '  <title>' + escapeHtml(title) + '</title>',
      '  <meta property="og:type" content="website" />',
      '  <meta property="og:url" content="' + escapeHtml(pageUrl) + '" />',
      '  <meta property="og:title" content="' + escapeHtml(title) + '" />',
      '  <meta property="og:description" content="' + escapeHtml(desc) + '" />',
      '  <meta property="og:image" content="' + escapeHtml(imageUrl) + '" />',
      '  <meta property="og:image:secure_url" content="' + escapeHtml(imageUrl) + '" />',
      '  <meta property="og:image:type" content="image/jpeg" />',
      '  <meta property="og:image:width" content="1200" />',
      '  <meta property="og:image:height" content="630" />',
      '  <meta name="twitter:card" content="summary_large_image" />',
      '  <meta name="twitter:title" content="' + escapeHtml(title) + '" />',
      '  <meta name="twitter:description" content="' + escapeHtml(desc) + '" />',
      '  <meta name="twitter:image" content="' + escapeHtml(imageUrl) + '" />',
      '  <meta http-equiv="refresh" content="0;url=' + escapeHtml(dest) + '" />',
      '  <script>window.location.replace(' + JSON.stringify(dest) + ');<\/script>',
      '</head>',
      '<body style="margin:0;width:100dvw;height:100dvh;display:flex;align-items:center;justify-content:center;background:#075E54;color:#FFFFFF;font-family:sans-serif;font-size:20px;padding:20px;text-align:center;">',
      '  <a href="' + escapeHtml(dest) + '" style="display:inline-flex;align-items:center;gap:10px;color:#FFFFFF;font-weight:700;text-decoration:none;background:#128C7E;padding:18px 28px;border-radius:999px;">',
      '    <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M12 2C6.48 2 2 6.48 2 12c0 1.82.49 3.53 1.35 5L2 22l5.13-1.33C8.55 21.51 10.22 22 12 22c5.52 0 10-4.48 10-10S17.52 2 12 2z" fill="#25D366"/><path d="M16.6 14.2c-.2-.1-1.3-.6-1.5-.7-.2-.1-.4-.1-.5.1-.2.2-.6.7-.7.9-.1.1-.3.2-.5.1-1.3-.6-2.2-1.2-3.1-2.7-.2-.3.2-.3.6-1.1.1-.2 0-.3 0-.5-.1-.1-.5-1.3-.7-1.7-.2-.4-.4-.4-.5-.4h-.5c-.2 0-.5.1-.7.3-.7.7-1.1 1.7-1.1 2.7 0 1.6 1.2 3.1 1.3 3.3.2.2 2.3 3.6 5.7 4.9 2.1.8 2.9.9 3.9.7.6-.1 1.3-.6 1.5-1.1.2-.5.2-1 .1-1.1-.1-.1-.2-.2-.4-.3z" fill="#FFFFFF"/></svg>',
      '    <span>Opening WhatsApp Group... Tap here if not redirected</span>',
      '  </a>',
      '</body>',
      '</html>'
    ].join('\n');
  }

  function openModal(id) {
    if (id === 'previewModal') {
      syncFacebookPreview();
    }
    const modal = document.getElementById(id);
    if (modal) {
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
    }
  }

  function closeModal(id) {
    const modal = document.getElementById(id);
    if (modal) {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
    }
  }

  function syncFacebookPreview() {
    renderCanvas();
    document.getElementById('fbPreviewImg').src = canvas.toDataURL('image/jpeg', 0.92);
    try {
      const host = new URL(getBaseSiteUrl()).hostname.toUpperCase();
      document.getElementById('fbPreviewDomain').textContent = host;
    } catch (e) {
      document.getElementById('fbPreviewDomain').textContent = 'YOURDOMAIN.COM';
    }
    document.getElementById('fbPreviewTitle').textContent =
      cardTitleInput.value.trim() || 'Tap Here to Join Our WhatsApp Group';
    document.getElementById('fbPreviewDesc').textContent =
      cardDescInput.value.trim() || 'Instant entry - Official WhatsApp Community';
  }

  function openPublishModal() {
    const dest = waUrlInput.value.trim();
    if (!dest || dest === 'https://chat.whatsapp.com/') {
      closeModal('previewModal');
      showToast('Paste your full WhatsApp group link first');
      waUrlInput.focus();
      return;
    }

    const slug = sanitizeSlug(slugInput.value);
    if (!slug) {
      closeModal('previewModal');
      showToast('Type your link name first');
      slugInput.focus();
      return;
    }
    slugInput.value = slug;
    updateUrlPreview();

    document.getElementById('finalCleanUrlText').textContent = getTargetCleanUrl();
    document.getElementById('dlJpgLabel').textContent = 'Download ' + slug + '.jpg';
    document.getElementById('dlHtmlLabel').textContent = 'Download ' + slug + '.html';

    closeModal('previewModal');
    openModal('publishModal');
  }

  function downloadBlob(blob, filename) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  }

  pickImageBtn.addEventListener('click', () => imageFileInput.click());
  canvas.addEventListener('click', () => imageFileInput.click());

  imageFileInput.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        state.uploadedImage = img;
        renderCanvas();
        showToast('Flyer fitted to 1200x630');
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  });

  document.querySelectorAll('.mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.mode-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.fitMode = btn.getAttribute('data-fit');
      renderCanvas();
    });
  });

  cardTitleInput.addEventListener('input', () => {
    if (!state.uploadedImage) renderCanvas();
  });

  slugInput.addEventListener('input', updateUrlPreview);

  document.getElementById('openPreviewBtn').addEventListener('click', () => openModal('previewModal'));
  document.getElementById('bottomPreviewBtn').addEventListener('click', () => openModal('previewModal'));
  document.getElementById('openPublishModalBtn').addEventListener('click', openPublishModal);
  document.getElementById('previewToPublishBtn').addEventListener('click', openPublishModal);

  document.querySelectorAll('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(btn.getAttribute('data-close')));
  });

  document.getElementById('fbSimulatedCard').addEventListener('click', (e) => {
    e.preventDefault();
    showToast('Redirects straight to: ' + waUrlInput.value.trim());
  });

  document.getElementById('copyCleanUrlBtn').addEventListener('click', async () => {
    const url = document.getElementById('finalCleanUrlText').textContent || getTargetCleanUrl();
    try {
      await navigator.clipboard.writeText(url);
      showToast('Clean link copied to clipboard');
    } catch (e) {
      showToast('Link ready: ' + url);
    }
  });

  document.getElementById('shareToFbBtn').addEventListener('click', () => {
    const url = document.getElementById('finalCleanUrlText').textContent || getTargetCleanUrl();
    const fbShare = 'https://m.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url);
    window.open(fbShare, '_blank', 'noopener');
  });

  document.getElementById('downloadCardJpgBtn').addEventListener('click', () => {
    renderCanvas();
    canvas.toBlob((blob) => {
      if (!blob) return;
      const name = sanitizeSlug(slugInput.value) + '.jpg';
      downloadBlob(blob, name);
      showToast('Downloaded ' + name);
    }, 'image/jpeg', 0.92);
  });

  document.getElementById('downloadRedirectHtmlBtn').addEventListener('click', () => {
    const blob = new Blob([buildStaticRedirectHtml()], { type: 'text/html;charset=utf-8' });
    const name = sanitizeSlug(slugInput.value) + '.html';
    downloadBlob(blob, name);
    showToast('Downloaded ' + name);
  });

  if ('serviceWorker' in navigator && (window.location.protocol === 'http:' || window.location.protocol === 'https:')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    });
  }

  updateUrlPreview();
  renderCanvas();
})();
