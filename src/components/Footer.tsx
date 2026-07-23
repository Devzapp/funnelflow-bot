import { MessageSquare } from "lucide-react";
import logoDevfunil from "../assets/images/logo-devzapp.svg";
import avatar1 from "../assets/images/avatar-1.svg";
import avatar2 from "../assets/images/avatar-2.svg";
import avatar3 from "../assets/images/avatar-3.svg";

interface FooterProps {
  onCtaClick: () => void;
  title?: string;
  subtitle?: string;
  ctaLabel?: string;
  note?: string;
  socialText?: string;
  copyright?: string;
  showImage?: boolean;
}

export default function Footer({
  onCtaClick,
  title,
  subtitle,
  ctaLabel,
  note,
  socialText,
  copyright,
  showImage = true
}: FooterProps) {
  // Use the generated image path from image-generation skill
  const medicalProfessionalsImage = "/src/assets/images/medical_professionals_1780250604458.png";

  return (
    <footer className="relative overflow-hidden bg-gradient-to-b from-white to-emerald-50/50 py-12 sm:py-20">
      
      {/* Background elements */}
      <div className="absolute bottom-0 left-0 -z-10 h-72 w-72 rounded-full bg-brand-green/3 blur-3xl" />
      
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Call to Action Container Card with Doctors image */}
        <div className="relative overflow-hidden rounded-[32px] bg-slate-900 px-6 py-12 text-white shadow-2xl sm:px-12 sm:py-16 md:p-16 lg:px-20 lg:py-20">
          
          {/* Subtle starry background or mesh overlay */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(16,185,129,0.12),transparent_60%)]" />

          <div className="relative z-10 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
            
            {/* Left/Middle Content block */}
            <div className="flex flex-col items-center text-center lg:col-span-7 lg:items-start lg:text-left">
              
              {/* Pulsating logo bubble */}
              <div className="flex h-14 w-auto items-center justify-start rounded-2xl bg-white/10 px-4 py-2 text-white shadow-xl">
                <img
                  src={logoDevfunil}
                  alt="DevFunil Logo"
                  className="h-10 w-auto object-contain"
                />
              </div>

              {/* Card Headline */}
              <h2 className="mt-8 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-[2.65rem] leading-[1.1]">
                {title || "Quantos pacientes sua clínica perdeu hoje sem perceber?"}
              </h2>

              {/* Card Description */}
              <p className="mt-5 text-sm sm:text-base leading-relaxed text-gray-400 font-medium max-w-xl">
                {subtitle || "Descubra como automatizar atendimentos, recuperar oportunidades e transformar seu WhatsApp em uma ferramenta de crescimento para sua clínica."}
              </p>

              {/* Large CTA Button */}
              <div className="mt-9 w-full sm:w-auto">
                <button
                  onClick={onCtaClick}
                  className="group relative flex w-full sm:w-auto items-center justify-center gap-3 rounded-2xl bg-brand-green px-8 py-4.5 text-base sm:text-lg font-bold text-white shadow-xl shadow-brand-green/30 transition-all duration-300 hover:bg-brand-green-dark hover:-translate-y-0.5 hover:shadow-brand-green/40 leading-none"
                >
                  <svg
                    className="h-5.5 w-5.5 fill-current text-white transition-transform group-hover:rotate-12"
                    viewBox="0 0 24 24"
                  >
                    <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.513 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.717-1.458L0 24zm6.59-4.846c1.6.95 3.1 1.45 4.8 1.45 5.3 0 9.6-4.3 9.6-9.6 0-5.3-4.3-9.6-9.6-9.6-5.3 0-9.6 4.3-9.6 9.6 0 1.9.5 3.8 1.5 5.4l-.9 3.2 3.3-.9z" />
                  </svg>
                  {ctaLabel || "Quero uma demonstração"}
                </button>
                <p className="mt-4 text-xs text-gray-400 font-medium leading-relaxed max-w-md">
                  {note || "Veja na prática como clínicas estão reduzindo faltas, recuperando pacientes e aumentando agendamentos utilizando o DevFunil."}
                </p>
              </div>

              {/* Bottom Social Proof badge */}
              <div className="mt-6 flex items-center gap-3">
                <div className="flex -space-x-2">
                  <img
                    className="h-7 w-7 rounded-full ring-2 ring-slate-900"
                    src={avatar1}
                    alt="Clínica"
                  />
                  <img
                    className="h-7 w-7 rounded-full ring-2 ring-slate-900"
                    src={avatar2}
                    alt="Médico"
                  />
                  <img
                    className="h-7 w-7 rounded-full ring-2 ring-slate-900"
                    src={avatar3}
                    alt="Médica"
                  />
                </div>
                <span className="text-xs font-semibold text-gray-400">
                  <strong className="text-white">{(socialText || "+1.500 clínicas já recomendam").split(" ")[0]}</strong>{" "}
                  {(socialText || "+1.500 clínicas já recomendam").split(" ").slice(1).join(" ")}
                </span>
              </div>

            </div>

            {/* Right block: Blended generated images of medical professionals */}
            {showImage && (
              <div className="relative flex justify-center lg:col-span-5">
                <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-slate-950 p-2 shadow-2xl">
                  
                  {/* Visual green radial decorative circles behind doctors */}
                  <div className="absolute -bottom-10 -right-10 h-36 w-36 rounded-full bg-brand-green/20 blur-xl" />
                  
                  {/* Generated Asset Rendering */}
                  <img
                    src={medicalProfessionalsImage}
                    alt="Profissionais de Saúde Sorrindo"
                    className="rounded-xl w-full max-w-[325px] h-auto object-cover grayscale-0 filter transition-transform duration-500 hover:scale-103"
                    referrerPolicy="no-referrer"
                  />
                </div>
              </div>
            )}

          </div>

        </div>

        {/* Footer legalities branding footer row */}
        <div className="mt-16 flex flex-col items-center justify-between gap-6 border-t border-gray-100 pt-8 sm:flex-row text-center sm:text-left">
          
          <div className="flex items-center gap-2">
            <div className="flex h-9 items-center justify-center rounded-lg bg-slate-900 px-3.5 py-1.5 shadow-sm">
                <img
                  src={logoDevfunil}
                  alt="DevFunil Logo"
                  className="h-5 w-auto object-contain"
                />
            </div>
            <span className="text-gray-300">|</span>
            <p className="text-xs text-gray-400 font-medium">
              © {new Date().getFullYear()} {copyright || "Soluções para Clínicas LTDA. Todos os direitos reservados."}
            </p>
          </div>

          <div className="flex items-center gap-6 text-xs font-medium text-gray-400">
            <a href="#solucoes" className="hover:text-brand-green transition-colors">Termos de Uso</a>
            <a href="#solucoes" className="hover:text-brand-green transition-colors">Políticas de Privacidade</a>
          </div>

        </div>

      </div>
    </footer>
  );
}
