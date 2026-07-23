import { useState } from "react";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import { Testimonial } from "../types";
import testimonial1 from "../assets/images/testimonial-1.svg";
import testimonial2 from "../assets/images/testimonial-2.svg";
import testimonial3 from "../assets/images/testimonial-3.svg";

interface TestimonialsProps {
  sectionLabel?: string;
  title?: string;
  subtitle?: string;
  badges?: string[];
  items?: Testimonial[];
}

export default function Testimonials({ sectionLabel, title, subtitle, badges, items }: TestimonialsProps) {
  const testimonials: Testimonial[] = items && items.length > 0 ? items : [
    {
      id: "1",
      quote: "A DevFunil aumentou nossos agendamentos em 37% e reduziu as faltas em mais da metade. Hoje nossa agenda de especialidades está sempre cheia e sob controle!",
      author: "Dra. Juliana Mendes",
      role: "Odontopediatria",
      clinic: "Clínica Integrar",
      image: testimonial1,
    },
    {
      id: "2",
      quote: "O atendimento automático faz toda a diferença para o paciente digital moderno. Ser respondido na hora transmite total credibilidade e profissionalismo.",
      author: "Dr. Carlos Alberto",
      role: "Diretor Clínico",
      clinic: "Clínica Oral Prime",
      image: testimonial2,
    },
    {
      id: "3",
      quote: "Recuperamos mais de 60% dos pacientes que não compareciam ou desmarcavam em cima da hora. DevFunil virou uma ferramenta de gestão indispensável para nós.",
      author: "Dra. Fernanda Lima",
      role: "Dermatologista",
      clinic: "Clínica Renovar",
      image: testimonial3,
    },
  ];

  const [currentIndex, setCurrentIndex] = useState(0);

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev === 0 ? testimonials.length - 1 : prev - 1));
  };

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev === testimonials.length - 1 ? 0 : prev + 1));
  };

  return (
    <section id="depoimentos" className="bg-[#FAFBFD] py-12 sm:py-20 border-b border-gray-100">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Title */}
        <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-20">
          <p className="text-xs font-bold text-brand-green uppercase tracking-widest">
            {sectionLabel || "PROVA SOCIAL"}
          </p>
          <h2 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl leading-tight">
            {title || "Clínicas estão transformando o WhatsApp em uma ferramenta de crescimento."}
          </h2>
          <p className="mt-4 text-base text-gray-500 leading-relaxed font-semibold">
            {subtitle || "Enquanto algumas clínicas ainda tentam organizar tudo manualmente, outras já utilizam automação para atender melhor, responder mais rápido e aumentar resultados."}
          </p>
          
          {/* Highlight badges row */}
          <div className="mt-8 flex flex-wrap justify-center gap-3.5">
            {(badges || ["✔ Mais eficiência", "✔ Mais organização", "✔ Mais pacientes", "✔ Mais crescimento"]).map((badge, idx) => (
              <span key={idx} className="rounded-full bg-emerald-100 text-emerald-800 px-4 py-1.5 text-xs font-bold shadow-xs">
                {badge}
              </span>
            ))}
          </div>

          <div className="mt-6 h-1 w-16 bg-brand-green/20 mx-auto rounded-full" />
        </div>

        {/* Carousel Wrapper */}
        <div className="relative mx-auto max-w-4xl px-4 sm:px-12">
          
          {/* Active Testimonial Card */}
          <div className="relative overflow-hidden rounded-3xl border border-gray-100 bg-white p-8 sm:p-12 shadow-xl shadow-gray-200/40">
            <Quote className="absolute top-6 right-8 h-12 w-12 text-emerald-100 fill-current" />
            
            <div className="flex flex-col md:flex-row items-center gap-8 md:gap-10">
              
              {/* Doctor Portrait Avatar */}
              <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl ring-4 ring-emerald-50">
                <img
                  src={testimonials[currentIndex].image}
                  alt={testimonials[currentIndex].author}
                  className="h-full w-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>

              {/* Quote details */}
              <div className="flex-1 text-center md:text-left">
                <blockquote className="text-base sm:text-lg font-medium leading-relaxed text-gray-750 font-sans italic">
                  "{testimonials[currentIndex].quote}"
                </blockquote>
                
                <div className="mt-6">
                  <cite className="not-italic font-display text-base font-extrabold text-gray-950">
                    {testimonials[currentIndex].author}
                  </cite>
                  <p className="text-xs font-semibold text-brand-green mt-0.5">
                    {testimonials[currentIndex].role} — {testimonials[currentIndex].clinic}
                  </p>
                </div>
              </div>

            </div>
          </div>

          {/* Navigation Controls */}
          <div className="absolute top-1/2 -translate-y-1/2 left-0 sm:-left-4 z-10">
            <button
              onClick={prevSlide}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-gray-150 bg-white text-gray-600 shadow-md transition-all duration-200 hover:bg-emerald-50 hover:text-brand-green active:scale-95"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          </div>
          
          <div className="absolute top-1/2 -translate-y-1/2 right-0 sm:-right-4 z-10">
            <button
              onClick={nextSlide}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-gray-150 bg-white text-gray-600 shadow-md transition-all duration-200 hover:bg-emerald-50 hover:text-brand-green active:scale-95"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          {/* Indicators Dots */}
          <div className="mt-8 flex justify-center gap-2">
            {testimonials.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                className={`h-2.5 rounded-full transition-all duration-300 ${
                  idx === currentIndex ? "w-8 bg-brand-green" : "w-2.5 bg-gray-200 hover:bg-gray-350"
                }`}
              />
            ))}
          </div>

        </div>

      </div>
    </section>
  );
}
