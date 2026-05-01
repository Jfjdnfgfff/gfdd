function () {
  const KEY = 'siteCustomizer';
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }

  /* Strip responsive suffix: image-p-500.jpg → base key for matching */
  function stripResponsive(url) {
    return url.replace(/-p-\d+(\.(?:png|jpg|jpeg|webp|avif|svg))/, '$1');
  }

  function applyFonts(s) {
    const fonts = [];
    if (s.bodyFont) fonts.push(s.bodyFont.replace(/ /g, '+') + ':wght@300;400;500;600;700');
    if (s.headingFont && s.headingFont !== s.bodyFont)
      fonts.push(s.headingFont.replace(/ /g, '+') + ':wght@600;700;800;900');
    if (fonts.length) {
      const l = document.createElement('link');
      l.rel = 'stylesheet';
      l.href = 'https://fonts.googleapis.com/css2?family=' + fonts.join('&family=') + '&display=swap';
      document.head.appendChild(l);
    }
    let css = '';
    if (s.bodyFont) css += `body,p,span,div,a,li,td,input,button,select,textarea{font-family:'${s.bodyFont}',sans-serif!important}`;
    if (s.headingFont) css += `h1,h2,h3,h4,h5,h6,[class*="heading"]{font-family:'${s.headingFont}',sans-serif!important}`;
    if (s.fontSize) css += `body{font-size:${s.fontSize}px!important}`;
    if (s.bodyColor) css += `body,p,span,li{color:${s.bodyColor}!important}`;
    if (s.headingColor) css += `h1,h2,h3,h4,h5,h6{color:${s.headingColor}!important}`;
    if (css) { const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); }
  }

  function applyImages(s) {
    if (!s.images || !Object.keys(s.images).length) return;
    const rep = s.images;

    function run() {
      document.querySelectorAll('img[src]').forEach(img => {
        const cleanSrc = stripResponsive(img.src);
        Object.keys(rep).forEach(orig => {
          if (rep[orig] && (img.src.includes(orig) || cleanSrc.includes(orig))) {
            img.src = rep[orig];
            img.srcset = '';
          }
        });
      });
    }
    run();
    new MutationObserver(run).observe(document.body, { childList: true, subtree: true });
  }

  function applyTexts(s) {
    if (!s.texts || !Object.keys(s.texts).length) return;
    const map = s.texts;
    function walk() {
      const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = tw.nextNode())) {
        const t = node.textContent.trim();
        if (map[t]) node.textContent = node.textContent.replace(t, map[t]);
      }
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', walk);
    else walk();
  }

  const s = load();
  if (!Object.keys(s).length) return;
  applyFonts(s);
  applyImages(s);
  applyTexts(s);
})();
