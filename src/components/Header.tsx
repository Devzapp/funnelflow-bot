import { MessageSquare, PhoneCall } from "lucide-react";
import logoDevfunil from "../assets/images/logo-devzapp.svg";

interface HeaderProps {
  onCtaClick: () => void;
}

export default function Header({ onCtaClick }: HeaderProps) {
  return (
    <header className="md:sticky md:top-0 md:z-50 w-full border-b border-gray-100 bg-white/95 backdrop-blur-md py-4 md:py-0">
      <div className="mx-auto flex flex-col md:flex-row md:h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8 gap-4 md:gap-0">
        
        {/* Logo Section */}
        <div className="sticky top-0 z-50 w-full flex justify-center bg-white/95 backdrop-blur-md py-2 md:static md:w-auto md:bg-transparent md:py-0">
          <div className="flex items-center gap-2.5 mb-6 md:mb-0">
          <div className="flex h-12.5 items-center justify-center rounded-2xl bg-slate-900 px-4 py-2.5 shadow-sm">
            <img
              src={logoDevfunil}
              alt="DevFunil Logo"
              className="h-7 sm:h-8 w-auto object-contain"
            />
          </div>
          </div>
        </div>

        {/* Navigation - Stacked vertically/wrap on mobile, horizontal with gap on desktop */}
        <nav className="flex flex-wrap items-center justify-center gap-y-3 gap-x-5 lg:gap-6 xl:gap-8 mx-6 lg:mx-10 xl:mx-16 mt-6 md:mt-0">
          <a
            href="#solucoes"
            className="text-sm font-medium text-gray-600 transition-colors hover:text-brand-green"
          >
            Soluções
          </a>
          <a
            href="#funcionamento"
            className="text-sm font-medium text-gray-600 transition-colors hover:text-brand-green"
          >
            Funcionalidades
          </a>
          <a
            href="#planos"
            className="text-sm font-medium text-gray-600 transition-colors hover:text-brand-green"
          >
            Planos
          </a>

          <a
            href="#depoimentos"
            className="text-sm font-medium text-gray-600 transition-colors hover:text-brand-green"
          >
            Depoimentos
          </a>
          <a
            href="#faq"
            className="text-sm font-medium text-gray-600 transition-colors hover:text-brand-green"
          >
            FAQ
          </a>
        </nav>

        {/* CTA Button removed per request */}
      </div>
    </header>
  );
}
