import * as React from "react";

// Eventos padrão do Meta/Facebook Pixel (mais os "personalizados" via trackCustom).
export const FB_STANDARD_EVENTS = [
  "PageView",
  "ViewContent",
  "Lead",
  "CompleteRegistration",
  "Contact",
  "InitiateCheckout",
  "AddToCart",
  "Purchase",
  "Subscribe",
  "Schedule",
  "SubmitApplication",
] as const;

declare global {
  interface Window {
    fbq?: any;
    _fbq?: any;
  }
}

// Injeta o script base do Pixel uma única vez.
function ensureBasePixel() {
  if (window.fbq) return;
  /* eslint-disable */
  (function (f: any, b, e, v, n?: any, t?: any, s?: any) {
    if (f.fbq) return;
    n = f.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    };
    if (!f._fbq) f._fbq = n;
    n.push = n;
    n.loaded = true;
    n.version = "2.0";
    n.queue = [];
    t = b.createElement(e);
    t.async = true;
    t.src = v;
    s = b.getElementsByTagName(e)[0];
    s.parentNode.insertBefore(t, s);
  })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
  /* eslint-enable */
}

// Inicializa um Pixel e dispara PageView + (opcionalmente) o evento escolhido.
// Renderize <FacebookPixel pixelId="..." event="Lead" /> na página.
export function FacebookPixel({ pixelId, event }: { pixelId?: string; event?: string }) {
  React.useEffect(() => {
    const id = (pixelId || "").trim();
    if (!id) return;
    ensureBasePixel();
    const fbq = window.fbq;
    fbq("init", id);
    fbq("track", "PageView");
    const ev = (event || "").trim();
    if (ev && ev !== "PageView") {
      if ((FB_STANDARD_EVENTS as readonly string[]).includes(ev)) fbq("track", ev);
      else fbq("trackCustom", ev);
    }
  }, [pixelId, event]);
  return null;
}
