import { resolvePageSettings, type PageDocument } from '@landing-studio/core';

export function injectLiveTrackingAndSeo(doc: PageDocument): () => void {
  const injected: HTMLElement[] = [];
  const { tracking } = resolvePageSettings(doc);

  const appendScript = (attrs: Record<string, string>, inlineCode?: string) => {
    const s = document.createElement('script');
    Object.entries(attrs).forEach(([k, v]) => s.setAttribute(k, v));
    if (inlineCode) s.textContent = inlineCode;
    document.head.appendChild(s);
    injected.push(s);
  };

  // JSON-LD Schema
  if (doc.meta.schemaType && doc.meta.schemaType !== 'none') {
    const schema = {
      '@context': 'https://schema.org',
      '@type': doc.meta.schemaType,
      name: doc.meta.title || doc.name,
      description: doc.meta.description || '',
      ...(doc.meta.ogImage ? { image: doc.meta.ogImage } : {}),
    };
    appendScript({ type: 'application/ld+json' }, JSON.stringify(schema));
  }

  // Google Analytics 4
  if (tracking.ga4Id?.trim()) {
    const id = tracking.ga4Id.trim();
    appendScript({ async: 'true', src: `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}` });
    appendScript(
      {},
      `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config',${JSON.stringify(id)});`
    );
  }

  // Google Tag Manager
  if (tracking.gtmId?.trim()) {
    const id = tracking.gtmId.trim();
    appendScript(
      {},
      `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer',${JSON.stringify(id)});`
    );
  }

  // Meta Pixel
  if (tracking.metaPixelId?.trim()) {
    const id = tracking.metaPixelId.trim();
    appendScript(
      {},
      `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init',${JSON.stringify(id)});fbq('track','PageView');`
    );
  }

  // TikTok Pixel
  if (tracking.tiktokPixelId?.trim()) {
    const id = tracking.tiktokPixelId.trim();
    appendScript(
      {},
      `!function(w,d,t){w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=['page','track','identify','instances','debug','on','off','once','ready','alias','group','enableCookie'];ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.load=function(e){var i='https://analytics.tiktok.com/i18n/pixel/events.js';var n=d.createElement('script');n.type='text/javascript';n.async=!0;n.src=i+'?sdkid='+e+'&lib='+t;var a=d.getElementsByTagName('script')[0];a.parentNode.insertBefore(n,a)};ttq.load(${JSON.stringify(id)});ttq.page();}(window,document,'ttq');`
    );
  }

  return () => {
    injected.forEach((el) => el.remove());
  };
}

export function trackLeadConversion(): void {
  const w = window as unknown as Record<string, any>;
  if (typeof w.fbq === 'function') w.fbq('track', 'Lead');
  if (typeof w.gtag === 'function') w.gtag('event', 'generate_lead');
  if (w.ttq && typeof w.ttq.track === 'function') w.ttq.track('SubmitForm');
}
