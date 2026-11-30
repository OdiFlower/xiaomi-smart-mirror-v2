/* ===================================================================
   XIAOMI SMART AI MIRROR - INTERACTIVE JAVASCRIPT ENGINE (v2)
   Unified English UI, Perimeter Smart-Mirror HUD, Campaign 3 Checkout
   & GA4 Full-Funnel dataLayer Event Telemetry
   =================================================================== */

window.dataLayer = window.dataLayer || [];

function trackGA4Event(eventName, params = {}) {
  window.dataLayer.push({
    event: eventName,
    timestamp: new Date().toISOString(),
    ...params
  });
}

function formatVND(amount) {
  return amount.toLocaleString('en-US') + ' VND';
}

document.addEventListener('DOMContentLoaded', () => {
  // 1. Mobile Navigation Drawer Toggle
  const mobileBtn = document.querySelector('.mobile-menu-btn');
  const navLinks = document.querySelector('.nav-links');

  if (mobileBtn && navLinks) {
    mobileBtn.addEventListener('click', () => {
      navLinks.classList.toggle('active');
      mobileBtn.innerHTML = navLinks.classList.contains('active') ? '✕' : '☰';
    });
  }

  // ===================================================================
  // 2. 3D HERO ROTATING STAGE CAROUSEL + PERIMETER SMART-MIRROR HUD
  //    Widgets sit cleanly along left/right edges so the center stays open
  // ===================================================================
  const heroStage = document.getElementById('hero-3d-stage');
  const stageBgImage = document.getElementById('stage-bg-image');
  const glassUiHeaderTitle = document.getElementById('glass-header-title');
  const glassUiBody = document.getElementById('glass-ui-body');
  const glassFooterLeft = document.getElementById('glass-footer-left');
  const heroPaginationBar = document.getElementById('hero-pagination-bar');
  const prevBtn = document.getElementById('hero-prev-btn');
  const nextBtn = document.getElementById('hero-next-btn');
  const editionChips = document.querySelectorAll('.edition-chip[data-edition]');

  const editionsData = [
    {
      id: 0,
      name: 'Glacial Silver',
      image: 'assets/mirrors-lineup-silver.jpg',
      header: 'AI Try-On',
      bodyHtml: `
        <div class="hud-col hud-col-left">
          <div class="hud-chip">
            <span class="hud-kicker">Style Match</span>
            <strong>Office Chic</strong>
            <span class="hud-sub">98% Weather Fit</span>
          </div>
          <div class="hud-chip subtle">
            <span>Schedule • 10:00</span>
            <strong>Team Pitch</strong>
          </div>
        </div>
        <div class="hud-center-clear" aria-hidden="true"></div>
        <div class="hud-col hud-col-right">
          <div class="hud-tryon-dock">
            <span class="hud-kicker">Wardrobe</span>
            <div class="tryon-item active" title="Ivory Silk Shirt">👚</div>
            <div class="tryon-item" title="Tailored Blazer">🧥</div>
            <div class="tryon-item" title="Beige Trench">🥼</div>
          </div>
        </div>
      `,
      footerLeft: '♪ Good Days • SZA'
    },
    {
      id: 1,
      name: 'Luxury Rose Gold',
      image: 'assets/mirrors-lineup-rosegold.jpg',
      header: 'AI Skin Scan',
      bodyHtml: `
        <div class="hud-col hud-col-left">
          <div class="hud-chip skin-chip">
            <span class="hud-kicker">Hydration</span>
            <strong class="metric-good">72% Optimal</strong>
          </div>
          <div class="hud-chip skin-chip">
            <span class="hud-kicker">Oil / Pores</span>
            <strong>18% • Clear</strong>
          </div>
        </div>
        <div class="hud-center-clear" aria-hidden="true"></div>
        <div class="hud-col hud-col-right">
          <div class="hud-chip skin-score-card">
            <span class="hud-kicker">Skin Score</span>
            <strong class="score-big">96</strong>
            <span class="hud-sub">Tip: HA Serum</span>
          </div>
        </div>
      `,
      footerLeft: 'Morning Routine • 4 Steps'
    },
    {
      id: 2,
      name: 'Obsidian Titanium',
      image: 'assets/mirrors-lineup-titanium.jpg',
      header: 'Mijia Home',
      bodyHtml: `
        <div class="hud-col hud-col-left">
          <div class="hud-chip home-chip">
            <span class="hud-kicker">Bedroom</span>
            <strong>24°C • AQI 12</strong>
          </div>
          <div class="hud-chip home-chip">
            <span class="hud-kicker">Aroma Sync</span>
            <strong>Citrus Mist</strong>
          </div>
        </div>
        <div class="hud-center-clear" aria-hidden="true"></div>
        <div class="hud-col hud-col-right">
          <div class="hud-chip home-chip">
            <span class="hud-kicker">Smart Lamp</span>
            <strong>80% Warm</strong>
          </div>
          <div class="hud-chip home-chip">
            <span class="hud-kicker">AC Mode</span>
            <strong>Eco Quiet</strong>
          </div>
        </div>
      `,
      footerLeft: '♪ Morning Acoustic Jazz'
    }
  ];

  let currentEditionIndex = 0;
  let isRotating = false;

  function renderEditionHUD(index) {
    const data = editionsData[index];
    if (!data) return;
    if (stageBgImage) stageBgImage.src = data.image;
    if (glassUiHeaderTitle) glassUiHeaderTitle.textContent = data.header;
    if (glassUiBody) glassUiBody.innerHTML = data.bodyHtml;
    if (glassFooterLeft) glassFooterLeft.textContent = data.footerLeft;
  }

  function updateEdition(index) {
    if (isRotating || index === currentEditionIndex) return;
    isRotating = true;

    if (heroStage) heroStage.classList.add('rotating');

    if (typeof window.rotateMirrorToEdition === 'function') {
      window.rotateMirrorToEdition(index);
    }

    trackGA4Event('3d_mirror_rotate', {
      edition_index: index,
      edition_name: editionsData[index]?.name || ''
    });

    setTimeout(() => {
      currentEditionIndex = index;
      renderEditionHUD(currentEditionIndex);

      editionChips.forEach(chip => {
        chip.classList.toggle('active', parseInt(chip.dataset.edition, 10) === currentEditionIndex);
      });

      if (heroPaginationBar) {
        heroPaginationBar.style.marginLeft = `${currentEditionIndex * 33.3}%`;
      }

      setTimeout(() => {
        if (heroStage) heroStage.classList.remove('rotating');
        isRotating = false;
      }, 150);
    }, 260);
  }

  window.onMirrorRotated = function (index, isFinal) {
    editionChips.forEach(chip => {
      chip.classList.toggle('active', parseInt(chip.dataset.edition, 10) === index);
    });
    if (heroPaginationBar) {
      heroPaginationBar.style.marginLeft = `${index * 33.3}%`;
    }
    if (isFinal && index !== currentEditionIndex) {
      currentEditionIndex = index;
      renderEditionHUD(currentEditionIndex);
      trackGA4Event('3d_mirror_rotate', {
        edition_index: index,
        edition_name: editionsData[index]?.name || '',
        source: 'drag'
      });
    }
  };

  if (glassUiBody && editionsData[0]) {
    renderEditionHUD(0);
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      const newIndex = (currentEditionIndex - 1 + editionsData.length) % editionsData.length;
      updateEdition(newIndex);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      const newIndex = (currentEditionIndex + 1) % editionsData.length;
      updateEdition(newIndex);
    });
  }

  editionChips.forEach(chip => {
    chip.addEventListener('click', () => {
      const index = parseInt(chip.dataset.edition, 10);
      updateEdition(index);
    });
  });

  if (heroStage) {
    heroStage.addEventListener('click', () => {
      if (window.__mirrorWasDragged) return;
      const newIndex = (currentEditionIndex + 1) % editionsData.length;
      updateEdition(newIndex);
    });
  }

  // ===================================================================
  // 3. INTERACTIVE 5-FEATURE EXPLORER ON HOMEPAGE (100% ENGLISH + GA4)
  // ===================================================================
  const featureButtons = document.querySelectorAll('.mode-tab-btn[data-feature]');
  const featureImg = document.getElementById('feature-dynamic-image');
  const featureTag = document.getElementById('feature-dynamic-tag');
  const featureTitle = document.getElementById('feature-dynamic-title');
  const featureDesc = document.getElementById('feature-dynamic-desc');
  const featureSpecs = document.getElementById('feature-dynamic-specs');

  const featuresData = {
    tryon: {
      tag: 'Feature 1 • Virtual Wardrobe',
      title: 'AI Virtual Try-On: Instant Outfit Styling',
      desc: "Preview complete outfits directly on the mirror using intelligent AI simulation without changing clothes. Mix and match tops, blazers, and accessories tailored to today's weather and schedule.",
      specs: [
        'Real-time virtual outfit preview directly on the mirror',
        'Instant mix-and-match across saved wardrobe styles',
        'Smart styling matched to occasion and local weather',
        'Standalone on-device AI — no separate app needed'
      ],
      image: 'assets/hero-lifestyle.jpg',
      gaEvent: 'tryon_mode_select'
    },
    skin: {
      tag: 'Feature 2 • Skin Health Diagnostic',
      title: 'AI Skin Analysis: Daily Clinical Skin Health Tracking',
      desc: 'Analyze your skin condition every morning with built-in optical sensors: track hydration, oil balance, pore clarity, and early breakout signs alongside real-time local humidity data.',
      specs: [
        'Measures moisture, oil levels, pores, and early breakouts',
        'Adapts daily skincare routines to weather and humidity',
        'Logs skin barrier progress over weeks and months',
        'Recommends targeted morning and evening skincare steps'
      ],
      image: 'assets/skin-analysis.jpg',
      gaEvent: 'skin_scan_demo'
    },
    music: {
      tag: 'Feature 3 • Audio & Wellness',
      title: 'AI Mood & Music: Soundtracks Matched to Your Vibe',
      desc: 'Automatically curates morning audio playlists based on your mood, weather, and time of day. Control Spotify and Apple Music completely hands-free via dual stereo speakers.',
      specs: [
        'Mood- and weather-aware playlist curation',
        'Hands-free voice playback and volume control',
        'Native Spotify and Apple Music integration',
        'Warm, balanced dual stereo acoustic tuning'
      ],
      image: 'assets/hero-lifestyle.jpg',
      gaEvent: 'tryon_mode_select'
    },
    smarthome: {
      tag: 'Feature 4 • Mijia Ecosystem',
      title: 'Xiaomi Smart Home Sync: Ambient Room Control',
      desc: 'Connects seamlessly with the Xiaomi Mijia ecosystem. Adjust bedroom lighting, air conditioning, and your aroma dispenser by voice while checking live temperature and schedules.',
      specs: [
        'Voice control for Mijia lamps, AC, and aroma diffusers',
        'Live indoor air quality, weather, and humidity dashboard',
        'Instant morning wake-up and evening wind-down scenes',
        'Auto-wake motion sensor as you approach your vanity'
      ],
      image: 'assets/feature-overview.png',
      gaEvent: 'tryon_mode_select'
    },
    assistant: {
      tag: 'Feature 5 • Personal Companion',
      title: 'AI Personal Assistant: Your Proactive Morning Guide',
      desc: 'An intelligent companion right on your vanity desk. Recognizes natural voice commands, announces upcoming meetings and classes, and learns your styling and self-care preferences.',
      specs: [
        'Hands-free natural voice recognition and replies',
        'Smart reminders for work, classes, and appointments',
        'Personalized daily outfit and skincare coaching',
        'Learns your morning habits over time'
      ],
      image: 'assets/tabletop-lifestyle.jpg',
      gaEvent: 'tryon_mode_select'
    }
  };

  if (featureButtons.length > 0 && featureImg) {
    featureButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        featureButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const key = btn.getAttribute('data-feature');
        const data = featuresData[key];

        if (data) {
          trackGA4Event(data.gaEvent, { feature_tab: key });
          featureImg.style.opacity = '0';
          setTimeout(() => {
            featureImg.src = data.image;
            featureTag.textContent = data.tag;
            featureTitle.textContent = data.title;
            featureDesc.textContent = data.desc;
            featureSpecs.innerHTML = data.specs.map(s => `<li>✓ ${s}</li>`).join('');
            featureImg.style.opacity = '1';
          }, 180);
        }
      });
    });
  }

  // ===================================================================
  // 4. CAMPAIGN 3 PRE-ORDER COUNTDOWN, O2O VOUCHER & CHECKOUT (product.html)
  // ===================================================================
  const cdDays = document.getElementById('cd-days');
  if (cdDays) {
    const endTime = Date.now() + (13 * 86400 + 18 * 3600 + 42 * 60) * 1000;
    const tickCountdown = () => {
      const diff = Math.max(0, endTime - Date.now());
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      document.getElementById('cd-days').textContent = String(d).padStart(2, '0');
      document.getElementById('cd-hours').textContent = String(h).padStart(2, '0');
      document.getElementById('cd-mins').textContent = String(m).padStart(2, '0');
      document.getElementById('cd-secs').textContent = String(s).padStart(2, '0');
    };
    tickCountdown();
    setInterval(tickCountdown, 1000);
  }

  let selectedFinish = 'Glacial Silver';
  let voucherDiscount = 0;

  const finishChips = document.querySelectorAll('#pricing-finish-chips .edition-chip');
  finishChips.forEach(chip => {
    chip.addEventListener('click', () => {
      finishChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      selectedFinish = chip.dataset.finish || 'Glacial Silver';
    });
  });

  const voucherInput = document.getElementById('voucher-input');
  const applyVoucherBtn = document.getElementById('apply-voucher-btn');
  const voucherFeedback = document.getElementById('voucher-feedback');
  const priceTier1 = document.getElementById('price-tier-1');
  const priceTier2 = document.getElementById('price-tier-2');

  if (applyVoucherBtn && voucherInput) {
    applyVoucherBtn.addEventListener('click', () => {
      const code = voucherInput.value.trim().toUpperCase();
      if (code === 'TAPTOGLOW300' || code === 'VINCOM300') {
        voucherDiscount = 300000;
        if (priceTier1) priceTier1.textContent = formatVND(4990000 - voucherDiscount);
        if (priceTier2) priceTier2.textContent = formatVND(5890000 - voucherDiscount);
        voucherFeedback.innerHTML = '✓ <strong>300,000 VND</strong> Vincom Pop-Up QR voucher applied!';
        voucherFeedback.style.color = '#1B7A43';
      } else {
        voucherDiscount = 0;
        if (priceTier1) priceTier1.textContent = formatVND(4990000);
        if (priceTier2) priceTier2.textContent = formatVND(5890000);
        voucherFeedback.innerHTML = 'Invalid code. Try <strong>TAPTOGLOW300</strong> from our Vincom Pop-Up Lounge.';
        voucherFeedback.style.color = '#C62828';
      }
    });
  }

  const preorderForms = document.querySelectorAll('.preorder-form');
  preorderForms.forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const bundle = form.dataset.bundle;
      const basePrice = parseInt(form.dataset.price, 10);
      const finalPrice = basePrice - voucherDiscount;
      const checkedRadio = form.querySelector('input[type="radio"]:checked');
      const payMode = checkedRadio ? checkedRadio.value : 'deposit';
      const chargeNow = payMode === 'deposit' ? 500000 : finalPrice;
      const btn = form.querySelector('button[type="submit"]');
      const originalText = btn.innerHTML;

      trackGA4Event('add_to_cart', { item_name: bundle, finish: selectedFinish, value: finalPrice, currency: 'VND' });
      trackGA4Event('initiate_checkout', { payment_mode: payMode, charge_now: chargeNow, currency: 'VND' });

      btn.innerHTML = 'Processing Reservation...';
      btn.disabled = true;

      setTimeout(() => {
        trackGA4Event('purchase', {
          item_name: bundle,
          finish: selectedFinish,
          payment_mode: payMode,
          value: chargeNow,
          voucher_applied: voucherDiscount > 0,
          currency: 'VND'
        });
        btn.innerHTML = `✓ Reserved (${selectedFinish} • ${formatVND(chargeNow)})`;
        btn.style.background = '#2E7D32';
        setTimeout(() => {
          btn.innerHTML = originalText;
          btn.style.background = '';
          btn.disabled = false;
        }, 3800);
      }, 900);
    });
  });

  // ===================================================================
  // 5. BLOG TOPIC FILTERING (blog.html)
  // ===================================================================
  const blogFilterBtns = document.querySelectorAll('[data-blog-filter]');
  const blogCards = document.querySelectorAll('.blog-card[data-category]');

  if (blogFilterBtns.length > 0 && blogCards.length > 0) {
    blogFilterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        blogFilterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.dataset.blogFilter;
        blogCards.forEach(card => {
          const match = filter === 'all' || card.dataset.category === filter;
          card.style.display = match ? '' : 'none';
        });
      });
    });
  }

  // ===================================================================
  // 6. FLOATING AI CHATBOT WIDGET (100% ENGLISH)
  // ===================================================================
  const chatTrigger = document.querySelector('.chatbot-trigger');
  const chatModal = document.querySelector('.chat-modal');
  const chatClose = document.querySelector('.chat-close-btn');
  const chatSend = document.querySelector('.chat-send');
  const chatInput = document.querySelector('.chat-input');
  const chatBody = document.querySelector('.chat-body');

  if (chatTrigger && chatModal) {
    chatTrigger.addEventListener('click', () => {
      chatModal.style.display = chatModal.style.display === 'flex' ? 'none' : 'flex';
      if (chatModal.style.display === 'flex' && chatInput) {
        chatInput.focus();
      }
    });

    if (chatClose) {
      chatClose.addEventListener('click', () => {
        chatModal.style.display = 'none';
      });
    }

    const sendMsg = () => {
      const text = chatInput.value.trim();
      if (!text) return;

      const userBubble = document.createElement('div');
      userBubble.className = 'chat-bubble bubble-user';
      userBubble.textContent = text;
      chatBody.appendChild(userBubble);
      chatInput.value = '';
      chatBody.scrollTop = chatBody.scrollHeight;

      setTimeout(() => {
        const botBubble = document.createElement('div');
        botBubble.className = 'chat-bubble bubble-bot';

        const lower = text.toLowerCase();
        if (lower.includes('try on') || lower.includes('outfit') || lower.includes('clothes')) {
          botBubble.textContent = 'AI Virtual Try-On maps your upper body right on the mirror so you can preview outfits and mix & match styles matched to local weather — with no separate phone app needed.';
        } else if (lower.includes('skin') || lower.includes('moisture') || lower.includes('pore')) {
          botBubble.textContent = 'AI Skin Analysis scans hydration, oil balance, pores, and early breakout signs every morning, then adapts your skincare routine to local humidity.';
        } else if (lower.includes('voucher') || lower.includes('pop-up') || lower.includes('vincom')) {
          botBubble.textContent = 'Visit our Vincom Center Metropolis (Hanoi) or Landmark 81 (HCMC) Pop-Up Lounges for a free trial and scan the on-glass QR code for a 300,000 VND voucher (code TAPTOGLOW300, valid 48 hours)!';
        } else if (lower.includes('price') || lower.includes('cost') || lower.includes('bundle') || lower.includes('installment')) {
          botBubble.textContent = 'The Early-Bird Glow Bundle is 4,990,000 VND (15% off 5,890,000 VND MSRP) with a free Xiaomi InFace Cleansing Brush and 24-month 1-to-1 warranty. You can reserve with a 500,000 VND deposit via MoMo, ZaloPay, VietQR, or 0% Fundiin/Kredivo installments.';
        } else {
          botBubble.textContent = 'Hi! I can help with AI Virtual Try-On, skin analysis, our 4,990,000 VND Early-Bird Glow Bundle, Mijia smart home sync, or booking a Vincom Pop-Up trial slot.';
        }

        chatBody.appendChild(botBubble);
        chatBody.scrollTop = chatBody.scrollHeight;
      }, 600);
    };

    if (chatSend && chatInput) {
      chatSend.addEventListener('click', sendMsg);
      chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendMsg();
      });
    }
  }

  // ===================================================================
  // 7. INTERACTIVE FORMS (RSVP, NEWSLETTER, CONTACT — 100% ENGLISH)
  // ===================================================================
  const forms = document.querySelectorAll('form[data-interactive="true"]');
  forms.forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = form.querySelector('button[type="submit"]');
      const originalText = btn.innerHTML;
      btn.innerHTML = 'Submitting...';
      btn.disabled = true;

      setTimeout(() => {
        btn.innerHTML = 'Confirmed! ✓ Check your email';
        btn.style.background = '#2E7D32';
        setTimeout(() => {
          form.reset();
          btn.innerHTML = originalText;
          btn.style.background = '';
          btn.disabled = false;
        }, 3000);
      }, 900);
    });
  });
});
