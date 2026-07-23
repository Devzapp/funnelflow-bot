import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import PagesList from "./pages/admin/PagesList";
import PageDesigner from "./pages/admin/PageDesigner";
import Leads from "./pages/admin/Leads";
import Users from "./pages/admin/Users";
import PublicPage from "./pages/PublicPage";
import VslOficial from "./pages/VslOficial";
import ClinicasHome from "./pages/ClinicasHome";
import ClinicasAiPage from "./pages/ClinicasAiPage";
import Diagnostico from "./pages/Diagnostico";
import { AdminGate } from "./components/AdminGate";
import AdminLayout from "./components/AdminLayout";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          {/* Área admin — protegida por AdminGate. Lista e Leads usam o layout com nav. */}
          <Route
            path="/admin"
            element={
              <AdminGate>
                <AdminLayout />
              </AdminGate>
            }
          >
            <Route index element={<PagesList />} />
            <Route path="pages" element={<PagesList />} />
            <Route path="leads" element={<Leads />} />
            <Route path="users" element={<Users />} />
          </Route>
          {/* Construtor em tela cheia (também protegido, sem a nav do layout). */}
          <Route
            path="/admin/pages/:id"
            element={
              <AdminGate>
                <PageDesigner />
              </AdminGate>
            }
          />
          {/* Página pública — /p/:slug (compatibilidade) e /:slug (URL curta). */}
          <Route path="/p/:slug" element={<PublicPage />} />
          {/* Páginas fixas trazidas do projeto anterior (mesmos endereços) */}
          <Route path="/vsl-oficial" element={<VslOficial />} />
          <Route path="/clinicas-ai" element={<ClinicasAiPage />} />
          <Route path="/clinicas" element={<ClinicasHome />} />
          <Route path="/diagnostico" element={<Diagnostico />} />
          {/* URL curta: paginas.devzapp.com.br/{slug}. As rotas fixas acima têm
              prioridade (o React Router ranqueia por especificidade), então
              /:slug só pega o que sobra. Slugs reservados são bloqueados na
              criação (ver reservedSlug no backend). */}
          <Route path="/:slug" element={<PublicPage />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
