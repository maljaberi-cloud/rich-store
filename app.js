(() => {
  'use strict';

  /**
   * Rich Smart-Redirect Configuration
   * - Paste your live App Store & Google Play URLs once published.
   * - Leave empty strings ('') while in TestFlight / pilot mode.
   */
  const CONFIG = {
    appScheme: 'richapp',
    appHost: 'rich.app',
    androidPackage: 'com.mycompany.rich2026818',
    storeRoutePath: 'newstoreeeT',
    iosAppStoreUrl: '',     // e.g. 'https://apps.apple.com/app/idXXXXXXXXXX'
    androidPlayStoreUrl: '', // e.g. 'https://play.google.com/store/apps/details?id=com.mycompany.rich2026818'
    supabaseUrl: 'https://uunpfaeezdebxzbppqrq.supabase.co',
    supabaseAnonKey:
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV1bnBmYWVlemRlYnh6YnBwcXJxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA0Mzk4MDIsImV4cCI6MjA3NjAxNTgwMn0._WvFsmdEravJDJf30XwitnBvwBmB3tU0l9mN9ovhVrA',
  };

  const UUID_PATTERN =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  const els = {
    storeLogo: document.getElementById('store-logo'),
    avatarFallback: document.getElementById('avatar-fallback'),
    verifiedPill: document.getElementById('verified-pill'),
    verifiedLabel: document.getElementById('verified-label'),
    storeTitle: document.getElementById('store-title'),
    storeBio: document.getElementById('store-bio'),
    statusNote: document.getElementById('status-note'),
    openAppBtn: document.getElementById('open-app-btn'),
    copyLinkBtn: document.getElementById('copy-link-btn'),
    copyLinkLabel: document.getElementById('copy-link-label'),
    iosStoreLink: document.getElementById('ios-store-link'),
    androidStoreLink: document.getElementById('android-store-link'),
    comingSoonNote: document.getElementById('coming-soon-note'),
  };

  function extractStoreId() {
    const params = new URLSearchParams(window.location.search);
    const fromQuery = (params.get('id') || params.get('storeId') || '').trim();
    if (UUID_PATTERN.test(fromQuery)) {
      return fromQuery;
    }

    // Also support pretty paths like /s/<uuid> or /store/<uuid>
    const segments = window.location.pathname
      .split('/')
      .map((s) => s.trim())
      .filter(Boolean);
    const lastSegment = segments.at(-1) || '';
    if (UUID_PATTERN.test(lastSegment)) {
      return lastSegment;
    }
    return '';
  }

  function isFallbackBounce() {
    const params = new URLSearchParams(window.location.search);
    return params.get('fallback') === '1';
  }

  function isAndroidDevice() {
    return /Android/i.test(navigator.userAgent);
  }

  function isSafeHttpsUrl(rawUrl) {
    if (!rawUrl || typeof rawUrl !== 'string') return false;
    try {
      const parsed = new URL(rawUrl);
      return parsed.protocol === 'https:';
    } catch {
      return false;
    }
  }

  function buildDeepLink(storeId) {
    if (storeId) {
      const query = new URLSearchParams({ storeId }).toString();
      return `${CONFIG.appScheme}://${CONFIG.appHost}/${CONFIG.storeRoutePath}?${query}`;
    }
    return `${CONFIG.appScheme}://${CONFIG.appHost}/`;
  }

  function buildAndroidIntentLink(storeId) {
    const fallbackUrl = new URL(window.location.href);
    fallbackUrl.searchParams.set('fallback', '1');
    const targetFallback = isSafeHttpsUrl(CONFIG.androidPlayStoreUrl)
      ? CONFIG.androidPlayStoreUrl
      : fallbackUrl.toString();

    const pathAndQuery = storeId
      ? `${CONFIG.storeRoutePath}?${new URLSearchParams({ storeId }).toString()}`
      : '';

    return (
      `intent://${CONFIG.appHost}/${pathAndQuery}` +
      `#Intent;scheme=${CONFIG.appScheme};package=${CONFIG.androidPackage};` +
      `S.browser_fallback_url=${encodeURIComponent(targetFallback)};end`
    );
  }

  function configureDownloadButtons() {
    let hasAnyStoreUrl = false;

    if (isSafeHttpsUrl(CONFIG.iosAppStoreUrl)) {
      els.iosStoreLink.href = CONFIG.iosAppStoreUrl;
      els.iosStoreLink.hidden = false;
      hasAnyStoreUrl = true;
    }

    if (isSafeHttpsUrl(CONFIG.androidPlayStoreUrl)) {
      els.androidStoreLink.href = CONFIG.androidPlayStoreUrl;
      els.androidStoreLink.hidden = false;
      hasAnyStoreUrl = true;
    }

    els.comingSoonNote.hidden = hasAnyStoreUrl;
  }

  function renderStoreLogo(logoUrl, storeName) {
    if (!isSafeHttpsUrl(logoUrl)) return;

    els.storeLogo.alt = storeName ? `شعار متجر ${storeName}` : 'شعار المتجر';
    els.storeLogo.addEventListener(
      'load',
      () => {
        els.storeLogo.hidden = false;
        els.avatarFallback.hidden = true;
      },
      { once: true }
    );
    els.storeLogo.addEventListener(
      'error',
      () => {
        els.storeLogo.hidden = true;
        els.avatarFallback.hidden = false;
      },
      { once: true }
    );
    els.storeLogo.src = logoUrl;
  }

  async function fetchStorePreview(storeId) {
    if (!storeId) {
      els.storeTitle.textContent = 'تطبيق ريتش | سوق سيئون الموثوق';
      els.storeBio.textContent =
        'تسوّق من نخبة متاجر سيئون الموثوقة مع دفع آمن وتوصيل مضمون عبر الطائر السريع.';
      els.statusNote.textContent = 'اضغط على الزر أدناه لفتح التطبيق.';
      return;
    }

    const endpoint = new URL(`${CONFIG.supabaseUrl}/rest/v1/stores`);
    endpoint.searchParams.set('id', `eq.${storeId}`);
    endpoint.searchParams.set('status', 'eq.true');
    endpoint.searchParams.set('select', 'id,store_name,bio,logo_url,city');
    endpoint.searchParams.set('limit', '1');

    try {
      const response = await fetch(endpoint.toString(), {
        method: 'GET',
        headers: {
          apikey: CONFIG.supabaseAnonKey,
          Authorization: `Bearer ${CONFIG.supabaseAnonKey}`,
          Accept: 'application/json',
        },
        signal: AbortSignal.timeout(4500),
      });

      if (!response.ok) return;
      const rows = await response.json();
      const store = Array.isArray(rows) ? rows[0] : null;

      if (!store) {
        els.storeTitle.textContent = 'لم يتم العثور على هذا المتجر';
        els.storeBio.textContent =
          'قد يكون رابط المتجر غير صحيح أو المتجر غير نشط حالياً. يمكنك فتح تطبيق ريتش لتصفح باقي المتاجر.';
        return;
      }

      const safeName = (store.store_name || '').trim() || 'متجر في ريتش';
      const safeBio = (store.bio || '').trim();
      const safeCity = (store.city || '').trim();

      document.title = `${safeName} | ريتش`;
      els.storeTitle.textContent = safeName;
      els.storeBio.textContent =
        safeBio || 'تصفح منتجات المتجر واطلب مباشرة داخل تطبيق ريتش بتوصيل مضمون داخل سيئون.';
      els.verifiedLabel.textContent = safeCity
        ? `متجر معتمد · ${safeCity}`
        : 'متجر معتمد في ريتش';
      els.verifiedPill.hidden = false;

      renderStoreLogo(store.logo_url, safeName);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'TimeoutError') {
        els.storeTitle.textContent = 'افتح المتجر في تطبيق ريتش';
      }
      // Keep default branded fallback text on network error
    }
  }

  function attemptAutoOpen(targetUrl) {
    let appOpened = false;

    const markOpened = () => {
      appOpened = true;
      els.statusNote.textContent = 'تم فتح تطبيق ريتش.';
    };

    document.addEventListener(
      'visibilitychange',
      () => {
        if (document.hidden) markOpened();
      },
      { once: true }
    );
    window.addEventListener('pagehide', markOpened, { once: true });

    window.setTimeout(() => {
      if (!appOpened) {
        window.location.href = targetUrl;
      }
    }, 260);

    window.setTimeout(() => {
      if (!appOpened) {
        els.statusNote.textContent =
          'إذا لم يفتح التطبيق تلقائياً، اضغط على زر «فتح المتجر في تطبيق ريتش» أدناه.';
      }
    }, 1800);
  }

  function bindCopyLink() {
    els.copyLinkBtn.addEventListener('click', async () => {
      const cleanShareUrl = new URL(window.location.href);
      cleanShareUrl.searchParams.delete('fallback');

      try {
        await navigator.clipboard.writeText(cleanShareUrl.toString());
        els.copyLinkLabel.textContent = 'تم نسخ الرابط ✓';
        els.statusNote.textContent = 'تم نسخ رابط المتجر بنجاح.';
        window.setTimeout(() => {
          els.copyLinkLabel.textContent = 'نسخ رابط المتجر';
        }, 2200);
      } catch {
        els.statusNote.textContent = 'يمكنك نسخ الرابط مباشرة من شريط العنوان بالأعلى.';
      }
    });
  }

  function init() {
    const storeId = extractStoreId();
    const deepLink = buildDeepLink(storeId);
    const launchUrl = isAndroidDevice()
      ? buildAndroidIntentLink(storeId)
      : deepLink;

    els.openAppBtn.href = launchUrl;
    if (!storeId) {
      const labelSpan = els.openAppBtn.querySelector('span');
      if (labelSpan) labelSpan.textContent = 'فتح تطبيق ريتش';
    }

    configureDownloadButtons();
    bindCopyLink();
    fetchStorePreview(storeId);

    if (storeId && !isFallbackBounce()) {
      attemptAutoOpen(launchUrl);
    } else if (isFallbackBounce()) {
      els.statusNote.textContent =
        'اضغط على الزر أدناه لفتح التطبيق أو حمّل تطبيق ريتش أولاً.';
    }
  }

  init();
})();
