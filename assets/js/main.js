// --- Menu mobile ---
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');

menuToggle.addEventListener('click', (e) => {
  e.stopPropagation();
  const isOpen = navLinks.classList.toggle('active');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
});

navLinks.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('active');
    menuToggle.setAttribute('aria-expanded', 'false');
  });
});

document.addEventListener('click', (e) => {
  if (navLinks.classList.contains('active') && !navLinks.contains(e.target) && e.target !== menuToggle) {
    navLinks.classList.remove('active');
    menuToggle.setAttribute('aria-expanded', 'false');
  }
});

window.addEventListener('resize', () => {
  if (window.innerWidth > 1024 && navLinks.classList.contains('active')) {
    navLinks.classList.remove('active');
    menuToggle.setAttribute('aria-expanded', 'false');
  }
});

// --- Catálogo de Produtos: Abas, Seletor de Duração, Preços e Adicionais ---
const PRODUCT_PRICES = {
  'Cabine Fotográfica': { 2: '1.600,00', 3: '1.800,00', 4: '2.000,00' },
  'Totem Fotográfico': { 2: '1.500,00', 3: '1.700,00', 4: '1.900,00' },
  'Espelho Fotográfico': { 2: '1.700,00', 3: '1.900,00', 4: '2.100,00' },
  'Totem sem Revelação': { 2: '1.300,00', 3: '1.400,00', 4: '1.500,00' },
  'Plataforma 360°': { 2: '1.050,00', 3: '1.150,00', 4: '1.250,00' }
};

let globalHours = '3';
const selectedAddons = new Set();

// Abas: Experiências | Itens Adicionais
const catalogTabs = document.querySelectorAll('.catalog-tab');
const catalogPanels = {
  experiencias: document.getElementById('panel-experiencias'),
  adicionais: document.getElementById('panel-adicionais')
};

catalogTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    const targetKey = tab.getAttribute('data-tab');
    catalogTabs.forEach((t) => {
      const isActive = t === tab;
      t.classList.toggle('active', isActive);
      t.setAttribute('aria-selected', String(isActive));
    });
    Object.entries(catalogPanels).forEach(([key, panel]) => {
      if (!panel) return;
      const isActive = key === targetKey;
      panel.hidden = !isActive;
      panel.classList.toggle('active', isActive);
    });
  });
});

function updateCardDuration(card, hours) {
  const price = card.getAttribute(`data-price-${hours}`);
  if (!price) return;

  const valueEl = card.querySelector('.price-value');
  const unitEl = card.querySelector('.price-unit');
  if (valueEl) {
    valueEl.textContent = price;
    valueEl.classList.remove('price-flash');
    void valueEl.offsetWidth;
    valueEl.classList.add('price-flash');
    setTimeout(() => valueEl.classList.remove('price-flash'), 320);
  }
  if (unitEl) {
    unitEl.textContent = `/ ${hours} horas`;
  }
  card.setAttribute('data-selected-hours', hours);

  card.querySelectorAll('.tier-chip').forEach((chip) => {
    chip.classList.toggle('active', chip.getAttribute('data-hours') === String(hours));
  });
}

// Seletor global de duração (atualiza todos os cards)
document.querySelectorAll('.duration-pill').forEach((pill) => {
  pill.addEventListener('click', () => {
    globalHours = pill.getAttribute('data-hours');
    document.querySelectorAll('.duration-pill').forEach((p) => {
      p.classList.toggle('active', p === pill);
    });
    document.querySelectorAll('.product-card[data-product]').forEach((card) => {
      updateCardDuration(card, globalHours);
    });
    const duracaoSelect = document.getElementById('duracao');
    if (duracaoSelect) duracaoSelect.value = globalHours;
  });
});

// Mini seletor individual dentro de cada card
document.querySelectorAll('.product-card[data-product]').forEach((card) => {
  card.setAttribute('data-selected-hours', globalHours);
  card.querySelectorAll('.tier-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      updateCardDuration(card, chip.getAttribute('data-hours'));
    });
  });
});

// Pré-seleção de pacote + duração no formulário
document.querySelectorAll('.select-package').forEach((btn) => {
  btn.addEventListener('click', () => {
    const pkg = btn.getAttribute('data-package');
    const card = btn.closest('.product-card');
    const hours = (card && card.getAttribute('data-selected-hours')) || globalHours;

    const pacoteSelect = document.getElementById('pacote');
    const duracaoSelect = document.getElementById('duracao');
    if (pacoteSelect) pacoteSelect.value = pkg;
    if (duracaoSelect) duracaoSelect.value = hours;

    document.getElementById('contato').scrollIntoView({ behavior: 'smooth' });
  });
});

// Seleção de Itens Adicionais
const addonsSummaryText = document.getElementById('addonsSummaryText');
const formAddonsPreview = document.getElementById('formAddonsPreview');
const formAddonsList = document.getElementById('formAddonsList');
const addonsCountBadge = document.getElementById('addonsCountBadge');
const totalAddonsCount = document.querySelectorAll('.toggle-addon').length;

function syncAddonsUI() {
  const list = Array.from(selectedAddons);
  if (addonsCountBadge) {
    addonsCountBadge.textContent = list.length > 0 ? `${list.length} ✓` : String(totalAddonsCount);
    addonsCountBadge.classList.toggle('has-selection', list.length > 0);
  }
  if (addonsSummaryText) {
    addonsSummaryText.textContent =
      list.length > 0
        ? `Adicionais incluídos no seu orçamento: ${list.join(' + ')}.`
        : 'Selecione os adicionais desejados para incluí-los automaticamente no seu orçamento.';
  }
  if (formAddonsPreview && formAddonsList) {
    if (list.length > 0) {
      formAddonsList.textContent = list.join(', ');
      formAddonsPreview.hidden = false;
    } else {
      formAddonsList.textContent = '';
      formAddonsPreview.hidden = true;
    }
  }
}

document.querySelectorAll('.toggle-addon').forEach((btn) => {
  btn.addEventListener('click', () => {
    const addon = btn.getAttribute('data-addon');
    if (selectedAddons.has(addon)) {
      selectedAddons.delete(addon);
      btn.classList.remove('selected');
      btn.textContent = '+ Incluir no orçamento';
    } else {
      selectedAddons.add(addon);
      btn.classList.add('selected');
      btn.textContent = '✓ Incluído no orçamento';
    }
    syncAddonsUI();
  });
});

// --- Envio do formulário via WhatsApp ---
const WHATSAPP_NUMBER = '5518991976233';

document.getElementById('contactForm').addEventListener('submit', (e) => {
  e.preventDefault();

  const nome = document.getElementById('nome').value.trim();
  const whatsapp = document.getElementById('whatsapp').value.trim();
  const dataEvento = document.getElementById('dataEvento').value;
  const duracao = document.getElementById('duracao') ? document.getElementById('duracao').value : '3';
  const pacote = document.getElementById('pacote').value;
  const mensagem = document.getElementById('mensagem').value.trim();

  const dataFormatada = dataEvento
    ? dataEvento.split('-').reverse().join('/')
    : 'Não informada';

  const valorRef =
    PRODUCT_PRICES[pacote] && PRODUCT_PRICES[pacote][duracao]
      ? ` (R$ ${PRODUCT_PRICES[pacote][duracao]})`
      : '';

  const adicionais = Array.from(selectedAddons);

  const texto = [
    'Olá, Equipe New Photo Cabine! Gostaria de solicitar um orçamento:',
    `• Meu nome é: ${nome}`,
    `• Meu WhatsApp é: ${whatsapp}`,
    `• Meu evento será em: ${dataFormatada}`,
    `• Quero contratar: ${pacote}`,
    `• Duração: ${duracao} horas${valorRef}`,
    adicionais.length > 0 ? `• Itens adicionais: ${adicionais.join(', ')}` : '',
    mensagem ? `• Mais detalhes do meu evento: ${mensagem}` : ''
  ]
    .filter(Boolean)
    .join('\n');

  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(texto)}`;
  window.open(url, '_blank', 'noopener,noreferrer');
  document.getElementById('formSuccess').style.display = 'block';
});

// --- Reprodução automática (desktop + mobile) e controle de som do vídeo na primeira dobra ---
const heroVideo = document.getElementById('heroVideo');
const heroSoundToggle = document.getElementById('heroSoundToggle');

if (heroVideo) {
  // Garante compatibilidade com iOS Safari e Android Chrome para autoplay imediato
  heroVideo.muted = true;
  heroVideo.defaultMuted = true;
  heroVideo.playsInline = true;
  heroVideo.setAttribute('muted', '');
  heroVideo.setAttribute('playsinline', '');
  heroVideo.setAttribute('webkit-playsinline', '');

  const tryAutoplayHero = () => {
    const playPromise = heroVideo.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Fallback caso o modo de economia de energia do celular segure o primeiro play()
        const resumeOnInteraction = () => {
          heroVideo.play().catch(() => {});
        };
        window.addEventListener('touchstart', resumeOnInteraction, { once: true, passive: true });
        window.addEventListener('pointerdown', resumeOnInteraction, { once: true, passive: true });
        window.addEventListener('scroll', resumeOnInteraction, { once: true, passive: true });
      });
    }
  };

  if (heroVideo.readyState >= 2) {
    tryAutoplayHero();
  } else {
    heroVideo.addEventListener('loadedmetadata', tryAutoplayHero, { once: true });
    heroVideo.addEventListener('canplay', tryAutoplayHero, { once: true });
    tryAutoplayHero();
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && heroVideo.paused) {
      heroVideo.play().catch(() => {});
    }
  });
}

if (heroVideo && heroSoundToggle) {
  heroSoundToggle.addEventListener('click', () => {
    heroVideo.muted = !heroVideo.muted;
    const isUnmuted = !heroVideo.muted;
    heroSoundToggle.classList.toggle('unmuted', isUnmuted);
    heroSoundToggle.setAttribute('aria-label', isUnmuted ? 'Silenciar vídeo' : 'Ativar som do vídeo');
    heroSoundToggle.setAttribute('title', isUnmuted ? 'Silenciar' : 'Ativar som');
    if (isUnmuted) {
      heroVideo.play().catch(() => {});
    }
  });
}

// --- Efeito de Flashs de Câmera (Primeira Dobra #inicio e Como Funciona #jornada) ---
function initCameraFlashes({
  sectionId,
  flashesLayerId,
  ambientFlashId,
  highlightSelector,
  flashZones,
  initialDelay = 650,
  minInterval = 1400,
  maxInterval = 3100
}) {
  const section = document.getElementById(sectionId);
  const flashesLayer = document.getElementById(flashesLayerId);
  const ambientFlash = document.getElementById(ambientFlashId);
  const highlightTargets = highlightSelector
    ? Array.from(section ? section.querySelectorAll(highlightSelector) : [])
    : [];

  if (!section || !flashesLayer) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) return;

  let isVisible = false;
  let lastZoneIdx = -1;
  let nextTimer = null;

  const randomBetween = (min, max) => min + Math.random() * (max - min);

  function triggerAmbientGlow(xPct, yPct, shouldHighlight) {
    if (ambientFlash) {
      ambientFlash.style.setProperty('--fx', `${xPct}%`);
      ambientFlash.style.setProperty('--fy', `${yPct}%`);
      ambientFlash.classList.remove('active');
      void ambientFlash.offsetWidth;
      ambientFlash.classList.add('active');
    }

    if (shouldHighlight && highlightTargets.length > 0) {
      const target =
        highlightTargets.length === 1
          ? highlightTargets[0]
          : highlightTargets[Math.min(highlightTargets.length - 1, Math.floor((xPct / 100) * highlightTargets.length))];
      target.classList.add('flash-hit');
      setTimeout(() => target.classList.remove('flash-hit'), 220);
    }
  }

  function spawnFlash(xPct, yPct, options = {}) {
    const size = options.size || randomBetween(170, 310);
    const duration = options.duration || randomBetween(360, 540);
    const peak = options.peak || randomBetween(0.75, 0.98);

    const flashEl = document.createElement('span');
    flashEl.className = 'camera-flash';
    flashEl.style.left = `${xPct}%`;
    flashEl.style.top = `${yPct}%`;
    flashEl.style.setProperty('--size', `${Math.round(size)}px`);
    flashEl.style.setProperty('--duration', `${Math.round(duration)}ms`);
    flashEl.style.setProperty('--peak', peak.toFixed(2));

    flashesLayer.appendChild(flashEl);

    if (options.ambient !== false) {
      const shouldHighlight = highlightTargets.length > 1 || xPct >= 52;
      triggerAmbientGlow(xPct, yPct, shouldHighlight);
    }

    setTimeout(() => {
      flashEl.remove();
    }, duration + 80);
  }

  function fireCameraBurst() {
    if (!isVisible || document.hidden) return;

    let zoneIdx = Math.floor(Math.random() * flashZones.length);
    if (zoneIdx === lastZoneIdx) {
      zoneIdx = (zoneIdx + 1) % flashZones.length;
    }
    lastZoneIdx = zoneIdx;

    const zone = flashZones[zoneIdx];
    const x = randomBetween(zone.xMin, zone.xMax);
    const y = randomBetween(zone.yMin, zone.yMax);

    const isDoubleFlash = Math.random() < 0.38;

    if (isDoubleFlash) {
      // Pré-flash rápido seguido do disparo principal, como em câmeras profissionais
      spawnFlash(x, y, {
        size: randomBetween(130, 190),
        duration: 240,
        peak: 0.65,
        ambient: false
      });

      setTimeout(() => {
        if (!isVisible || document.hidden) return;
        spawnFlash(x + randomBetween(-1.5, 1.5), y + randomBetween(-1.5, 1.5), {
          size: randomBetween(220, 330),
          duration: randomBetween(420, 560),
          peak: randomBetween(0.85, 1.0),
          ambient: true
        });
      }, 145);
    } else {
      spawnFlash(x, y);
    }

    // Ocasionalmente dispara um segundo clique em outro ângulo (efeito evento / tapete vermelho)
    if (Math.random() < 0.28) {
      const otherZone = flashZones[(zoneIdx + 2) % flashZones.length];
      setTimeout(() => {
        if (!isVisible || document.hidden) return;
        spawnFlash(
          randomBetween(otherZone.xMin, otherZone.xMax),
          randomBetween(otherZone.yMin, otherZone.yMax),
          { size: randomBetween(150, 240), duration: 380, peak: 0.78, ambient: false }
        );
      }, randomBetween(240, 460));
    }
  }

  function scheduleNext() {
    clearTimeout(nextTimer);
    nextTimer = setTimeout(() => {
      fireCameraBurst();
      scheduleNext();
    }, randomBetween(minInterval, maxInterval));
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        const nowVisible = entries[0].isIntersecting;
        if (nowVisible && !isVisible) {
          isVisible = true;
          setTimeout(fireCameraBurst, 350);
        } else {
          isVisible = nowVisible;
        }
      },
      { threshold: 0.12 }
    );
    observer.observe(section);
  } else {
    isVisible = true;
  }

  setTimeout(() => {
    if (isVisible) fireCameraBurst();
    scheduleNext();
  }, initialDelay);
}

initCameraFlashes({
  sectionId: 'inicio',
  flashesLayerId: 'heroFlashes',
  ambientFlashId: 'heroAmbientFlash',
  highlightSelector: '.hero-visual',
  flashZones: [
    { xMin: 56, xMax: 94, yMin: 12, yMax: 42 },
    { xMin: 60, xMax: 95, yMin: 52, yMax: 86 },
    { xMin: 6,  xMax: 34, yMin: 12, yMax: 30 },
    { xMin: 38, xMax: 62, yMin: 10, yMax: 28 },
    { xMin: 8,  xMax: 44, yMin: 76, yMax: 92 },
    { xMin: 46, xMax: 66, yMin: 62, yMax: 88 }
  ],
  initialDelay: 650
});

initCameraFlashes({
  sectionId: 'jornada',
  flashesLayerId: 'jornadaFlashes',
  ambientFlashId: 'jornadaAmbientFlash',
  highlightSelector: '.step-card',
  flashZones: [
    { xMin: 8,  xMax: 28, yMin: 18, yMax: 82 },
    { xMin: 30, xMax: 52, yMin: 14, yMax: 86 },
    { xMin: 54, xMax: 74, yMin: 14, yMax: 86 },
    { xMin: 76, xMax: 94, yMin: 18, yMax: 82 },
    { xMin: 16, xMax: 84, yMin: 10, yMax: 28 },
    { xMin: 16, xMax: 84, yMin: 74, yMax: 92 }
  ],
  initialDelay: 900,
  minInterval: 1600,
  maxInterval: 3200
});

// --- Cabine de Fotos Virtual com bloqueio de 1 uso ---
const STORAGE_KEY = 'new_photo_cabine_usada';
const video = document.getElementById('video');
const startCamBtn = document.getElementById('startCamBtn');
const takeStripBtn = document.getElementById('takeStripBtn');
const boothStatus = document.getElementById('boothStatus');
const boothControls = document.getElementById('boothControls');
const lockedCard = document.getElementById('lockedCard');
const resetTestBtn = document.getElementById('resetTestBtn');
const countdownOverlay = document.getElementById('countdownOverlay');
const flashOverlay = document.getElementById('flashOverlay');
const stripCanvas = document.getElementById('stripCanvas');
const ctx = stripCanvas.getContext('2d');
const downloadStripBtn = document.getElementById('downloadStripBtn');

let stream = null;

// Pré-carrega a logo transparente para a tirinha da Cabine Virtual
const stripLogo = new Image();
let stripLogoReady = false;
let stripLogoExportable = false;

stripLogo.onload = () => {
  stripLogoReady = true;
  // Verifica se o canvas permanece exportável (evita bloqueio CORS em file://)
  try {
    const testCanvas = document.createElement('canvas');
    testCanvas.width = 2;
    testCanvas.height = 2;
    const tctx = testCanvas.getContext('2d');
    tctx.drawImage(stripLogo, 0, 0, 2, 2);
    testCanvas.toDataURL('image/png');
    stripLogoExportable = true;
  } catch (e) {
    stripLogoExportable = false;
  }
  drawPlaceholderStrip();
};
stripLogo.src = 'assets/imgs/logo.png';

function drawStripFooter(forExport = false) {
  const canDrawLogo = stripLogoReady && (!forExport || stripLogoExportable);
  if (canDrawLogo) {
    const maxW = 132;
    const maxH = 58;
    const ratio = Math.min(maxW / stripLogo.naturalWidth, maxH / stripLogo.naturalHeight);
    const w = stripLogo.naturalWidth * ratio;
    const h = stripLogo.naturalHeight * ratio;
    ctx.drawImage(stripLogo, (stripCanvas.width - w) / 2, 718, w, h);

    ctx.fillStyle = '#00e5d4';
    ctx.font = '600 11px Plus Jakarta Sans, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('@newphotocabine', 160, 794);
  } else {
    ctx.fillStyle = '#00e5d4';
    ctx.font = '800 18px Montserrat, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('NEW PHOTO CABINE', 160, 755);

    ctx.fillStyle = '#ffffff';
    ctx.font = '500 12px Plus Jakarta Sans, sans-serif';
    ctx.fillText('@newphotocabine', 160, 780);
  }
}

function drawPlaceholderStrip() {
  ctx.fillStyle = '#090d11';
  ctx.fillRect(0, 0, stripCanvas.width, stripCanvas.height);

  ctx.strokeStyle = '#00e5d4';
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, stripCanvas.width - 16, stripCanvas.height - 16);

  for (let i = 0; i < 3; i++) {
    const y = 26 + i * 230;
    ctx.fillStyle = '#11181f';
    ctx.fillRect(22, y, 276, 210);
    ctx.strokeStyle = 'rgba(0,229,212,0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(22, y, 276, 210);

    ctx.fillStyle = '#60707d';
    ctx.font = 'bold 14px Montserrat, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`POSE ${i + 1}`, 160, y + 110);
  }

  drawStripFooter(false);
}

function applyLockState() {
  if (localStorage.getItem(STORAGE_KEY) === 'true') {
    boothControls.style.display = 'none';
    boothStatus.textContent = 'Você já utilizou sua tirinha gratuita nesta visita.';
    lockedCard.style.display = 'block';
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
      video.srcObject = null;
    }
  } else {
    boothControls.style.display = 'flex';
    lockedCard.style.display = 'none';
  }
}

drawPlaceholderStrip();
applyLockState();

startCamBtn.addEventListener('click', async () => {
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
    video.srcObject = stream;
    takeStripBtn.disabled = false;
    boothStatus.textContent = 'Câmera pronta! Clique em "Tirar Tirinha (3 poses)".';
  } catch (err) {
    boothStatus.textContent = 'Não foi possível acessar a câmera. Verifique as permissões do navegador.';
  }
});

function runCountdown(seconds) {
  return new Promise((resolve) => {
    countdownOverlay.style.display = 'flex';
    let current = seconds;
    countdownOverlay.textContent = current;
    const timer = setInterval(() => {
      current--;
      if (current > 0) {
        countdownOverlay.textContent = current;
      } else {
        clearInterval(timer);
        countdownOverlay.style.display = 'none';
        resolve();
      }
    }, 800);
  });
}

function triggerFlash() {
  flashOverlay.style.opacity = '0.9';
  setTimeout(() => {
    flashOverlay.style.opacity = '0';
  }, 140);
}

takeStripBtn.addEventListener('click', async () => {
  if (!stream) return;
  takeStripBtn.disabled = true;
  startCamBtn.disabled = true;

  ctx.fillStyle = '#090d11';
  ctx.fillRect(0, 0, stripCanvas.width, stripCanvas.height);
  ctx.strokeStyle = '#00e5d4';
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, stripCanvas.width - 16, stripCanvas.height - 16);

  for (let i = 0; i < 3; i++) {
    boothStatus.textContent = `Prepare-se para a pose ${i + 1} de 3...`;
    await runCountdown(3);
    triggerFlash();

    const y = 26 + i * 230;
    ctx.save();
    ctx.translate(22 + 276, y);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, 276, 210);
    ctx.restore();

    ctx.strokeStyle = '#00e5d4';
    ctx.lineWidth = 2;
    ctx.strokeRect(22, y, 276, 210);
  }

  drawStripFooter(true);

  downloadStripBtn.href = stripCanvas.toDataURL('image/png');
  downloadStripBtn.style.display = 'inline-flex';

  localStorage.setItem(STORAGE_KEY, 'true');
  applyLockState();
});

resetTestBtn.addEventListener('click', () => {
  localStorage.removeItem(STORAGE_KEY);
  downloadStripBtn.style.display = 'none';
  startCamBtn.disabled = false;
  takeStripBtn.disabled = true;
  boothStatus.textContent = 'Teste reiniciado! Clique em "Ativar Câmera" para tentar novamente.';
  drawPlaceholderStrip();
  applyLockState();
});
