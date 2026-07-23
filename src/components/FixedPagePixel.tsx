import * as React from "react";
import { FacebookPixel } from "@/components/FacebookPixel";
import { getFixedPixel, PixelSettings } from "@/lib/fixedPages";

// Carrega as configurações de Pixel de uma página fixa (via API pública) e
// monta o <FacebookPixel>. Basta usar <FixedPagePixel route="vsl-oficial" />
// no topo do componente da página.
export function FixedPagePixel({ route }: { route: string }) {
  const [s, setS] = React.useState<PixelSettings | null>(null);
  React.useEffect(() => {
    let alive = true;
    getFixedPixel(route).then((r) => alive && setS(r));
    return () => {
      alive = false;
    };
  }, [route]);
  if (!s?.pixelId) return null;
  return <FacebookPixel pixelId={s.pixelId} event={s.pixelEvent} />;
}
