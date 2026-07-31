import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import fs from "fs";
import { componentTagger } from "lovable-tagger";

const PUBLIC_DIR = path.resolve(__dirname, "public");

// As páginas em HTML puro (public/*.html) atendem na URL sem extensão. Em
// produção quem faz isso é o nginx (try_files $uri.html + 301 do .html). O dev
// server do Vite não conhece essa regra: sem este plugin, /devgrupos cairia no
// SPA e só /devgrupos.html funcionaria — ou seja, dev e produção divergiriam
// justamente na rota que a gente quer testar.
function htmlCleanUrls() {
  // Resolve dentro de public/ e recusa qualquer coisa que escape da pasta.
  const publicFile = (rel: string): string | null => {
    const file = path.resolve(PUBLIC_DIR, rel);
    if (file !== PUBLIC_DIR && !file.startsWith(PUBLIC_DIR + path.sep)) return null;
    return fs.existsSync(file) && fs.statSync(file).isFile() ? file : null;
  };

  return {
    name: "html-clean-urls",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const [urlPath] = (req.url || "/").split("?");

        // /devgrupos.html -> 301 /devgrupos (mesmo 301 do nginx).
        if (urlPath.endsWith(".html") && urlPath !== "/index.html") {
          if (publicFile(urlPath.slice(1))) {
            res.writeHead(301, { Location: urlPath.slice(0, -".html".length) });
            return res.end();
          }
        }

        // /devgrupos -> serve public/devgrupos.html.
        if (urlPath !== "/" && !path.extname(urlPath)) {
          const file = publicFile(urlPath.slice(1) + ".html");
          if (file) {
            res.setHeader("Content-Type", "text/html; charset=utf-8");
            return res.end(fs.readFileSync(file));
          }
        }

        next();
      });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [
    htmlCleanUrls(),
    react(),
    mode === 'development' &&
    componentTagger(),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
