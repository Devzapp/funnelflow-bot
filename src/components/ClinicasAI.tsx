import React, { useState, useEffect, useRef } from "react";
import { 
  CheckCircle2, 
  MessageSquare, 
  Clock, 
  ShieldCheck, 
  TrendingUp, 
  Users, 
  AlertCircle, 
  Calendar, 
  ArrowRight, 
  Menu, 
  X, 
  ChevronDown, 
  ChevronUp, 
  Star, 
  FileText, 
  BarChart3, 
  PhoneCall, 
  Send, 
  Activity,
  UserCheck,
  Building,
  Check,
  BadgeAlert,
  Globe
} from "lucide-react";

// Types for WhatsApp Mockup Chat
interface ChatMessage {
  id: number;
  sender: 'paciente' | 'bot';
  text: string;
  time: string;
}

const chatFlow: ChatMessage[] = [
  {
    id: 1,
    sender: 'paciente',
    text: "Olá! Gostaria de agendar uma consulta com o dermatologista.",
    time: "09:15"
  },
  {
    id: 2,
    sender: 'bot',
    text: "Olá! Claro. Temos estes horários disponíveis esta semana:\n\n1️⃣ Quinta-feira às 14:00\n2️⃣ Sexta-feira às 10:30\n\nPor favor, digite o número da sua opção.",
    time: "09:15"
  },
  {
    id: 3,
    sender: 'paciente',
    text: "Opção 2",
    time: "09:16"
  },
  {
    id: 4,
    sender: 'bot',
    text: "Agendamento Confirmado! 📅\n\nSexta-feira às 10:30 com a Dra. Carla Mendes.\n\nSeu agendamento foi registrado e o lembrete será enviado no dia anterior!",
    time: "09:16"
  },
  {
    id: 5,
    sender: 'paciente',
    text: "Não sabia que era tão fácil! Muito obrigado! 🙌",
    time: "09:16"
  }
];

// Types for Interactive Demonstrative Section
interface DemoMessage {
  sender: 'paciente' | 'bot' | 'system' | 'atendente';
  senderName?: string;
  text?: string;
  time: string;
  file?: {
    name: string;
    size: string;
    type: 'pdf' | 'doc';
  };
  buttons?: string[];
  quickReplies?: string[];
}

interface DemoTemplate {
  id: 'agendamento' | 'entrega' | 'multiatendimento' | 'pos-procedimento' | 'cancelados';
  menuLabel: string;
  menuSub: string;
  title: string;
  badge: string;
  description: string;
  benefits: string[];
  phoneHeader: {
    name: string;
    status: string;
    avatar: string;
  };
  messages: DemoMessage[];
}

const DEMO_TEMPLATES: DemoTemplate[] = [
  {
    id: 'agendamento',
    menuLabel: 'Agendamento de Consulta',
    menuSub: 'Automático 24h por dia',
    title: 'Agendamento Inteligente Automatizado',
    badge: 'Automação de Agenda',
    description: 'Permita que seus pacientes agendem, remarquem ou cancelem consultas diretamente pelo WhatsApp, a qualquer hora do dia ou da noite, sem sobrecarregar a recepção.',
    benefits: [
      'Funciona 24 horas por dia, 7 dias por semana',
      'Integração imediata com a agenda dos profissionais',
      'Confirmação instantânea com dados do agendamento'
    ],
    phoneHeader: {
      name: 'OralCare Assistente',
      status: 'Online · Automação Devzapp',
      avatar: '/src/assets/images/professional_doctor_portrait_1782405765965.jpg'
    },
    messages: [
      { sender: 'paciente', text: 'Olá! Gostaria de agendar uma consulta com o dentista.', time: '14:20' },
      { sender: 'bot', text: 'Olá! Sou o assistente virtual da Clínica OralCare. 🦷 Que bom ter você aqui! Por favor, escolha qual especialidade deseja agendar:', time: '14:20', buttons: ['Implante', 'Ortodontia', 'Limpeza / Rotina'] },
      { sender: 'paciente', text: 'Limpeza / Rotina', time: '14:21' },
      { sender: 'bot', text: 'Perfeito! Selecione o melhor dia para você:', time: '14:21', quickReplies: ['Quinta-feira, 27/06', 'Sexta-feira, 28/06'] },
      { sender: 'paciente', text: 'Quinta-feira, 27/06', time: '14:21' },
      { sender: 'bot', text: 'Excelente! Temos estes horários livres para Quinta-feira (27/06). Qual prefere?', time: '14:22', buttons: ['09:30', '14:15', '16:00'] },
      { sender: 'paciente', text: '14:15', time: '14:22' },
      { sender: 'bot', text: '✅ *Agendado com sucesso!*\n\n👤 *Paciente:* Ana Carolina Silva\n📅 *Data:* Quinta-feira, 27 de Junho\n⏰ *Horário:* 14:15\n📍 *Local:* Av. Paulista, 1000 - Cj 42\n\nEnviaremos um lembrete automático de confirmação na véspera. Até breve! 👋', time: '14:22' }
    ]
  },
  {
    id: 'entrega',
    menuLabel: 'Entrega de Resultados',
    menuSub: 'Envio seguro e criptografado',
    title: 'Envio de Exames 100% no padrão LGPD',
    badge: 'Segurança Jurídica',
    description: 'Esqueça o envio inseguro por e-mail ou WhatsApp pessoal. Entregue laudos, receitas e exames de forma automatizada, protegida e em total conformidade jurídica.',
    benefits: [
      'Validação de identidade do paciente por ano de nascimento',
      'Arquivos PDF oficiais protegidos e criptografados',
      'Redução do custo de impressão e entrega física'
    ],
    phoneHeader: {
      name: 'LabCheck Central',
      status: 'Online · Canal Verificado',
      avatar: '/src/assets/images/female_dermatologist_portrait_1782405805940.jpg'
    },
    messages: [
      { sender: 'bot', text: 'Olá, Guilherme! O laudo dos seus exames laboratoriais realizados ontem já ficou pronto de forma segura. 🔬', time: '11:05' },
      { sender: 'bot', text: '🔒 Por segurança e conformidade à LGPD, para baixar o documento, por favor responda informando o seu *ano de nascimento* com 4 dígitos (Exemplo: 1988).', time: '11:05' },
      { sender: 'paciente', text: '1994', time: '11:06' },
      { sender: 'bot', text: '✅ Identidade confirmada com sucesso! Segue abaixo o seu laudo em formato PDF oficial criptografado:', time: '11:06' },
      { sender: 'bot', time: '11:06', file: { name: 'Laudo_Exames_Guilherme_1994.pdf', size: '1.2 MB · PDF Oficial', type: 'pdf' } },
      { sender: 'bot', text: 'Deseja falar com a nossa recepção para agendar o retorno médico para avaliação dos resultados?', time: '11:07', buttons: ['Agendar Retorno', 'Dúvidas sobre o Laudo'] }
    ]
  },
  {
    id: 'multiatendimento',
    menuLabel: 'Chat Multiatendimento',
    menuSub: 'Toda a equipe no mesmo número',
    title: 'Canal Único com Triagem Inteligente',
    badge: 'Atendimento em Equipe',
    description: 'Suas recepcionistas, administradores e médicos usam uma única conta oficial do WhatsApp Business. Chega de múltiplos chips ou perder mensagens importantes.',
    benefits: [
      'Fila de atendimento organizada por ordem de chegada',
      'Transferência transparente entre setores da clínica',
      'Histórico completo centralizado para auditoria'
    ],
    phoneHeader: {
      name: 'Clínica MedZapp',
      status: 'Online · Equipe Multiatendimento',
      avatar: '/src/assets/images/male_dentist_portrait_1782405793099.jpg'
    },
    messages: [
      { sender: 'paciente', text: 'Olá, preciso falar com o financeiro sobre a parcela do meu tratamento.', time: '10:30' },
      { sender: 'bot', text: 'Olá! Para que eu possa te encaminhar para a pessoa certa, escolha o setor desejado:', time: '10:30', buttons: ['Recepção / Agendamentos', 'Financeiro / Acordos', 'Falar com Dr. Henrique'] },
      { sender: 'paciente', text: 'Financeiro / Acordos', time: '10:31' },
      { sender: 'bot', text: 'Transferindo para o setor Financeiro... Por favor, aguarde um momento.', time: '10:31' },
      { sender: 'system', text: '📣 Setor Financeiro ativado. Atendente Mariana entrou na conversa.', time: '10:32' },
      { sender: 'atendente', senderName: 'Mariana · Setor Financeiro', text: 'Olá, tudo bem? Sou a Mariana do setor financeiro. Já localizei seu contrato da clínica aqui no sistema. Podemos parcelar em até 6x sem juros no cartão ou emitir um novo PIX. Qual prefere?', time: '10:32', buttons: ['Parcelar no Cartão', 'Gerar PIX'] }
    ]
  },
  {
    id: 'pos-procedimento',
    menuLabel: 'Cuidado Pós-Procedimento',
    menuSub: 'Orientações e acompanhamento',
    title: 'Acompanhamento Clínico Humanizado',
    badge: 'Pós-Procedimento',
    description: 'Mostre atenção excepcional enviando orientações de recuperação, receitas e cartilhas de autocuidado de forma automatizada logo após a cirurgia ou consulta.',
    benefits: [
      'Envio imediato ou programado pós-alta do paciente',
      'Instruções claras de dosagem e horários de medicamentos',
      'Botão de emergência conectado direto com o plantão'
    ],
    phoneHeader: {
      name: 'Clínica OralCare',
      status: 'Online · Suporte Pós-Procedimento',
      avatar: '/src/assets/images/female_dermatologist_portrait_1782405805940.jpg'
    },
    messages: [
      { sender: 'bot', text: 'Olá, Carolina! 🌸 Passando para saber como você está se sentindo após o seu procedimento cirúrgico de hoje (Implante Dentário). Esperamos que esteja confortável.', time: '17:45' },
      { sender: 'bot', text: 'Para garantir uma recuperação rápida, segura e sem dores, preparamos um guia prático com os cuidados essenciais (alimentação, repouso e horários dos remédios) para os seus primeiros 3 dias.', time: '17:45' },
      { sender: 'bot', time: '17:46', file: { name: 'Manual_Pos_Cirurgico_Implante.pdf', size: '840 KB · Guia do Paciente', type: 'pdf' } },
      { sender: 'bot', text: '⏰ *Lembrete:* Sua primeira dose do analgésico prescrito deve ser tomada às 18:00.', time: '17:46' },
      { sender: 'bot', text: 'Se apresentar qualquer desconforto incomum, clique no botão abaixo para chamar nosso plantão de enfermagem imediatamente.', time: '17:47', buttons: ['Falar com Enfermagem 🚨', 'Estou me sentindo bem'] }
    ]
  },
  {
    id: 'cancelados',
    menuLabel: 'Resgate de Cancelados',
    menuSub: 'Reagendamento automático 24h',
    title: 'Resgate de Consultas Desmarcadas de Última Hora',
    badge: 'Retenção & Reagendamento',
    description: 'Quando o paciente pede o cancelamento da em cima da hora, entendemos a situação, acolhe o imprevisto e já oferece novos dias e horários para realizar o reagendamento imediato, mantendo a sua agenda cheia.',
    benefits: [
      'Reconhecimento imediato de mensagens de cancelamento',
      'Acolhimento humanizado com oferta rápida de novas datas',
      'Evita janelas vazias na agenda dos profissionais da clínica'
    ],
    phoneHeader: {
      name: 'Central OralCare',
      status: 'Online · Assistente Devzapp',
      avatar: '/src/assets/images/male_dentist_portrait_1782405793099.jpg'
    },
    messages: [
      { sender: 'bot', text: 'Olá, Carlos! Tudo bem? Passando para confirmar sua consulta de rotina hoje às 15:30. Podemos confirmar sua presença? Respondendo *SIM* ou *NÃO*.', time: '09:00' },
      { sender: 'paciente', text: 'Olá, infelizmente surgiu um imprevisto de última hora no trabalho e não vou conseguir ir hoje.', time: '09:12' },
      { sender: 'bot', text: 'Poxa, entendo perfeitamente, Carlos! Imprevistos acontecem e não se preocupe com isso. 😊\n\nPara que você não interrompa seu tratamento, gostaria de remarcar para outro dia? Já separei as opções mais próximas para você:', time: '09:13', buttons: ['Amanhã às 10:00', 'Amanhã às 15:30', 'Ver outros dias'] },
      { sender: 'paciente', text: 'Amanhã às 15:30 seria excelente', time: '09:14' },
      { sender: 'bot', text: '✅ *Perfeito, Carlos! Reagendado com sucesso!*\n\n📅 *Nova Data:* Amanhã (Sexta-feira)\n⏰ *Horário:* 15:30\n📍 *Local:* Av. Paulista, 1000 - Cj 42\n\nSua vaga de hoje foi liberada para outro paciente. Muito obrigado por nos avisar! Até amanhã! 👋', time: '09:15' }
    ]
  }
];

export default function ClinicasAI() {
  // Mobile menu state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // Interactive Demonstrative Active Tab
  const [activeDemoTab, setActiveDemoTab] = useState<'agendamento' | 'entrega' | 'multiatendimento' | 'pos-procedimento' | 'cancelados'>('agendamento');

  // Interactive WhatsApp Simulation states
  const [visibleMessages, setVisibleMessages] = useState<ChatMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [typingSender, setTypingSender] = useState<'paciente' | 'bot'>('paciente');
  const [chatCycle, setChatCycle] = useState(0);

  // Accordion active index
  const [faqOpenIndex, setFaqOpenIndex] = useState<number | null>(null);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    nome: "",
    clinica: "",
    especialidade: "",
    whatsapp: "",
    dorPrincipal: "",
    cargo: ""
  });
  const [formSubmitted, setFormSubmitted] = useState(false);

  // Phone number mask helper
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, "");
    if (value.length > 11) value = value.slice(0, 11);
    
    // Mask format: (XX) XXXXX-XXXX
    if (value.length > 6) {
      value = `(${value.slice(0, 2)}) ${value.slice(2, 7)}-${value.slice(7)}`;
    } else if (value.length > 2) {
      value = `(${value.slice(0, 2)}) ${value.slice(2)}`;
    } else if (value.length > 0) {
      value = `(${value}`;
    }
    setFormData({ ...formData, whatsapp: value });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nome || !formData.clinica || !formData.whatsapp || !formData.cargo) {
      alert("Por favor, preencha os campos obrigatórios (Nome, Clínica, Cargo e WhatsApp).");
      return;
    }
    
    // Create WhatsApp custom API redirect link
    const formattedPhone = "5511982223456"; // Real consultant contact phone
    const messageText = `Olá! Meu nome é ${formData.nome} (${formData.cargo}) da clínica ${formData.clinica} (${formData.especialidade || 'Geral'}). Tenho interesse na Devzapp! Meu principal problema hoje é: ${formData.dorPrincipal || 'Atendimento desorganizado'}.`;
    const whatsappLink = `https://wa.me/${formattedPhone}?text=${encodeURIComponent(messageText)}`;
    
    setFormSubmitted(true);
    
    // Auto redirect after a short transition
    setTimeout(() => {
      window.open(whatsappLink, "_blank");
      setModalOpen(false);
      setFormSubmitted(false);
      setFormData({ nome: "", clinica: "", especialidade: "", whatsapp: "", dorPrincipal: "", cargo: "" });
    }, 1500);
  };

  // Chat animation loop
  useEffect(() => {
    let timer: NodeJS.Timeout;
    setVisibleMessages([]);
    
    const runChatStep = (step: number) => {
      if (step >= chatFlow.length) {
        // Complete cycle, wait and restart
        timer = setTimeout(() => {
          setChatCycle(prev => prev + 1);
        }, 5000);
        return;
      }

      const nextMsg = chatFlow[step];
      // Show typing indicator
      setIsTyping(true);
      setTypingSender(nextMsg.sender);

      timer = setTimeout(() => {
        setIsTyping(false);
        setVisibleMessages(prev => [...prev, nextMsg]);
        
        // Wait before initiating next typing
        timer = setTimeout(() => {
          runChatStep(step + 1);
        }, 2200);
      }, 1400); // Typing speed
    };

    runChatStep(0);

    return () => clearTimeout(timer);
  }, [chatCycle]);

  // SEO Configuration
  useEffect(() => {
    // Set page title
    document.title = "WhatsApp para Clínicas | Automação Inteligente com IA | Devzapp";
    
    // Set meta description
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Automatize o WhatsApp da sua clínica com IA. Reduza 70% do no-show, atendimento 24/7, envio seguro de exames (LGPD). API Oficial WhatsApp Business para clínicas e consultórios.');
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = 'Automatize o WhatsApp da sua clínica com IA. Reduza 70% do no-show, atendimento 24/7, envio seguro de exames (LGPD). API Oficial WhatsApp Business para clínicas e consultórios.';
      document.head.appendChild(meta);
    }

    // Set meta keywords
    const metaKeywords = document.querySelector('meta[name="keywords"]');
    if (metaKeywords) {
      metaKeywords.setAttribute('content', 'whatsapp para clínicas, automação whatsapp clínica, chatbot clínica, agendamento automático, redução no-show, whatsapp business clínica, IA para clínicas, atendimento automatizado saúde, LGPD clínicas, envio de exames whatsapp');
    } else {
      const meta = document.createElement('meta');
      meta.name = 'keywords';
      meta.content = 'whatsapp para clínicas, automação whatsapp clínica, chatbot clínica, agendamento automático, redução no-show, whatsapp business clínica, IA para clínicas, atendimento automatizado saúde, LGPD clínicas, envio de exames whatsapp';
      document.head.appendChild(meta);
    }

    // Open Graph tags for social sharing
    const setOgTag = (property: string, content: string) => {
      let tag = document.querySelector(`meta[property="${property}"]`);
      if (tag) {
        tag.setAttribute('content', content);
      } else {
        tag = document.createElement('meta');
        tag.setAttribute('property', property);
        tag.setAttribute('content', content);
        document.head.appendChild(tag);
      }
    };

    setOgTag('og:title', 'WhatsApp para Clínicas | Automação Inteligente com IA | Devzapp');
    setOgTag('og:description', 'Automatize o WhatsApp da sua clínica com IA. Reduza 70% do no-show, atendimento 24/7, envio seguro de exames (LGPD). API Oficial WhatsApp Business.');
    setOgTag('og:type', 'website');
    setOgTag('og:url', window.location.href);
    
    // Twitter Card tags
    const setTwitterTag = (name: string, content: string) => {
      let tag = document.querySelector(`meta[name="${name}"]`);
      if (tag) {
        tag.setAttribute('content', content);
      } else {
        tag = document.createElement('meta');
        tag.setAttribute('name', name);
        tag.setAttribute('content', content);
        document.head.appendChild(tag);
      }
    };

    setTwitterTag('twitter:card', 'summary_large_image');
    setTwitterTag('twitter:title', 'WhatsApp para Clínicas | Automação Inteligente com IA');
    setTwitterTag('twitter:description', 'Automatize o WhatsApp da sua clínica com IA. Reduza 70% do no-show, atendimento 24/7, envio seguro de exames (LGPD).');

    // Canonical URL
    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
    if (canonical) {
      canonical.href = window.location.href;
    } else {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      canonical.href = window.location.href;
      document.head.appendChild(canonical);
    }

    // Cleanup function to restore default title when component unmounts
    return () => {
      document.title = 'Devzapp - Automação Inteligente para Clínicas';
    };
  }, []);

  const toggleFaq = (index: number) => {
    setFaqOpenIndex(faqOpenIndex === index ? null : index);
  };

  return (
    <div className="min-h-screen bg-brand-light font-sans text-brand-text selection:bg-brand-medium selection:text-white antialiased">
      
      {/* NAVBAR */}
      <nav className="fixed top-0 left-0 right-0 h-18 bg-brand-dark border-b border-white/5 z-50 flex items-center justify-between px-6 sm:px-12 backdrop-blur-md">
        <a href="#hero" className="flex items-center gap-1 group">
          <span className="font-sans font-extrabold text-xl sm:text-2xl tracking-tight text-[#EBE9E4] transition-opacity group-hover:opacity-90">
            dev
          </span>
          <svg 
            className="h-5.5 w-5.5 sm:h-6.5 sm:w-6.5 shrink-0 transition-transform group-hover:scale-105 duration-300" 
            viewBox="0 0 100 100" 
            fill="none" 
            xmlns="http://www.w3.org/2000/svg"
          >
            <path 
              d="M30 32h40L42 50h16L30 68h40L48 50H32z" 
              fill="#14CF7B" 
            />
          </svg>
          <span className="font-sans font-extrabold text-xl sm:text-2xl tracking-tight text-[#EBE9E4] transition-opacity group-hover:opacity-90">
            app.
          </span>
        </a>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-x-1 lg:gap-x-2 bg-white/5 border border-white/10 px-3 py-1.5 rounded-full backdrop-blur-md">
          <a href="#como-funciona" className="text-white/80 hover:text-white hover:bg-white/10 transition-all duration-300 px-3.5 py-1.5 rounded-full text-xs lg:text-sm font-medium">
            Como Funciona
          </a>
          <a href="#funcionalidades" className="text-white/80 hover:text-white hover:bg-white/10 transition-all duration-300 px-3.5 py-1.5 rounded-full text-xs lg:text-sm font-medium">
            Funcionalidades
          </a>
          <a href="#diferencial" className="text-white/80 hover:text-white hover:bg-white/10 transition-all duration-300 px-3.5 py-1.5 rounded-full text-xs lg:text-sm font-medium">
            Diferenciais
          </a>
          <a href="#depoimentos" className="text-white/80 hover:text-white hover:bg-white/10 transition-all duration-300 px-3.5 py-1.5 rounded-full text-xs lg:text-sm font-medium">
            Quem Usa
          </a>
          <a href="#planos" className="text-white/80 hover:text-white hover:bg-white/10 transition-all duration-300 px-3.5 py-1.5 rounded-full text-xs lg:text-sm font-medium">
            Planos
          </a>
          <a href="#duvidas" className="text-white/80 hover:text-white hover:bg-white/10 transition-all duration-300 px-3.5 py-1.5 rounded-full text-xs lg:text-sm font-medium">
            FAQ
          </a>
        </div>

        <div className="hidden md:block">
          <button 
            onClick={() => setModalOpen(true)}
            className="cta-button bg-brand-orange text-white font-semibold px-5 py-2.5 rounded-lg text-sm flex items-center gap-2 cursor-pointer shadow-md"
          >
            Falar com consultor <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {/* Mobile menu toggle */}
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden text-white/90 focus:outline-none p-1.5 rounded-lg hover:bg-white/5 cursor-pointer"
          aria-label="Menu"
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>

        {/* Mobile Dropdown */}
        {mobileMenuOpen && (
          <div className="absolute top-18 left-0 right-0 bg-brand-dark border-b border-white/5 px-6 py-6 flex flex-col space-y-4 shadow-xl md:hidden animate-in fade-in slide-in-from-top-2 duration-200">
            <a 
              href="#como-funciona" 
              onClick={() => setMobileMenuOpen(false)}
              className="text-white/80 hover:text-white text-base py-1 font-medium border-b border-white/5"
            >
              Como funciona
            </a>
            <a 
              href="#funcionalidades" 
              onClick={() => setMobileMenuOpen(false)}
              className="text-white/80 hover:text-white text-base py-1 font-medium border-b border-white/5"
            >
              Funcionalidades
            </a>
            <a 
              href="#diferencial" 
              onClick={() => setMobileMenuOpen(false)}
              className="text-white/80 hover:text-white text-base py-1 font-medium border-b border-white/5"
            >
              Por que Devzapp
            </a>
            <a 
              href="#depoimentos" 
              onClick={() => setMobileMenuOpen(false)}
              className="text-white/80 hover:text-white text-base py-1 font-medium border-b border-white/5"
            >
              Quem usa
            </a>
            <a 
              href="#planos" 
              onClick={() => setMobileMenuOpen(false)}
              className="text-white/80 hover:text-white text-base py-1 font-medium border-b border-white/5"
            >
              Planos
            </a>
            <a 
              href="#duvidas" 
              onClick={() => setMobileMenuOpen(false)}
              className="text-white/80 hover:text-white text-base py-1 font-medium border-b border-white/5"
            >
              Perguntas
            </a>
            <button 
              onClick={() => {
                setMobileMenuOpen(false);
                setModalOpen(true);
              }}
              className="w-full bg-brand-orange text-white font-semibold py-3 px-4 rounded-lg flex items-center justify-center gap-2 shadow-lg cursor-pointer"
            >
              Falar com consultor <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </nav>

      {/* SEÇÃO 1 - HERO */}
      <section id="hero" className="relative pt-24 pb-12 md:pt-36 md:pb-24 px-5 sm:px-12 max-w-7xl mx-4 lg:mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center bg-medical-cross rounded-2xl md:rounded-3xl mt-4 border border-brand-medium/5">
        
        {/* Decorative ambient background glows */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-brand-medium/5 rounded-full blur-3xl pointer-events-none -z-10" />
        <div className="absolute top-1/2 right-10 w-96 h-96 bg-brand-whatsapp/5 rounded-full blur-3xl pointer-events-none -z-10" />

        {/* Content Column */}
        <div className="lg:col-span-7 flex flex-col items-start space-y-6">
          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-medium/10 border border-brand-medium/20 text-brand-medium text-xs sm:text-sm font-semibold tracking-wide uppercase">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-whatsapp opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-whatsapp"></span>
            </span>
            <Activity className="h-3.5 w-3.5 text-brand-medium animate-pulse" /> Especializado em saúde
          </span>

          <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl text-brand-dark leading-[1.12] tracking-tight">
            Sua clínica não pode perder paciente por falta de resposta
          </h1>

          <p className="text-brand-muted text-base sm:text-lg lg:text-xl leading-relaxed max-w-2xl font-normal">
            A Devzapp transforma o caos do WhatsApp com etapas personalizadas, automações e acompanhamento em tempo real para que sua equipe saiba exatamente quem atender, quando agir e qual o próximo passo de cada paciente.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full sm:w-auto pt-2">
            <button 
              onClick={() => setModalOpen(true)}
              className="cta-button bg-brand-orange text-white font-bold px-8 py-4 rounded-xl text-center cursor-pointer shadow-lg hover:shadow-brand-orange/20 flex items-center justify-center gap-2 text-base transition-all"
            >
              Quero ver uma demo
            </button>
            <a 
              href="#como-funciona" 
              className="bg-white hover:bg-gray-50 text-brand-dark border border-gray-200/80 font-semibold px-8 py-4 rounded-xl text-center transition-all flex items-center justify-center gap-2 text-base shadow-xs"
            >
              Como funciona <span className="animate-bounce">↓</span>
            </a>
          </div>

          {/* Sutil trust markers */}
          <div className="pt-6 border-t border-brand-muted/10 w-full flex flex-wrap gap-x-6 gap-y-2 text-xs sm:text-sm text-brand-muted">
            <span className="flex items-center gap-1.5">
              <Check className="h-4 w-4 text-brand-whatsapp" /> Implantação em até 48h
            </span>
            <span className="flex items-center gap-1.5">
              <Check className="h-4 w-4 text-brand-whatsapp" /> 100% Adequado à LGPD
            </span>
            <span className="flex items-center gap-1.5">
              <Check className="h-4 w-4 text-brand-whatsapp" /> API Oficial WhatsApp
            </span>
          </div>
        </div>

        {/* Mockup Column */}
        <div className="lg:col-span-5 w-full flex justify-center relative">
          
          {/* Floating Clinician Card */}
          <div className="absolute -left-6 -bottom-4 hidden lg:flex bg-white rounded-2xl p-3.5 shadow-2xl border border-[#1A7F5A]/15 items-center gap-3.5 max-w-[240px] z-20 hover:scale-[1.03] transition-all duration-300">
            <div className="relative shrink-0">
              <img 
                src="/assets/images/professional_doctor_portrait_1782405765965.jpg" 
                alt="Dra. Camila Soares" 
                className="h-14 w-14 rounded-xl object-cover object-center border border-gray-100"
                referrerPolicy="no-referrer"
              />
              <span className="absolute -bottom-1 -right-1 block h-4 w-4 rounded-full bg-brand-whatsapp ring-2 ring-white flex items-center justify-center">
                <Check className="h-2.5 w-2.5 text-white stroke-[3.5px]" />
              </span>
            </div>
            <div className="text-left">
              <p className="text-xs font-bold text-brand-dark leading-tight">Dra. Camila Soares</p>
              <p className="text-[10px] text-brand-muted leading-tight mt-0.5">Dentista & Gestora</p>
              <div className="flex items-center gap-1 mt-1.5 bg-brand-medium/5 px-1.5 py-0.5 rounded-md w-fit">
                <Activity className="h-2.5 w-2.5 text-brand-medium" />
                <span className="text-[9px] text-brand-medium font-bold">Agenda Otimizada</span>
              </div>
            </div>
          </div>

          <div className="w-full max-w-[380px] bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden relative transition-all duration-300">
            
            {/* Phone notch & status bar mock */}
            <div className="bg-emerald-950 px-5 pt-3.5 pb-2 text-[10px] text-white/70 flex justify-between items-center font-mono">
              <span>09:16</span>
              <div className="w-16 h-4 bg-black rounded-b-xl absolute top-0 left-1/2 -translate-x-1/2" />
              <div className="flex items-center space-x-1">
                <span>5G</span>
                <div className="w-4 h-2.5 border border-white/60 rounded-sm relative flex items-center p-0.5">
                  <div className="h-full w-full bg-white rounded-2xs" />
                </div>
              </div>
            </div>

            {/* Chat Header */}
            <div className="bg-brand-dark text-white p-4 flex items-center justify-between border-b border-white/10">
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <div className="h-10 w-10 rounded-full bg-brand-medium flex items-center justify-center text-white font-display font-bold text-sm">
                    DZ
                  </div>
                  <span className="absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full bg-brand-whatsapp ring-2 ring-brand-dark" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm leading-tight">Devzapp Clínica</h3>
                  <p className="text-brand-whatsapp text-[11px] font-medium tracking-wide flex items-center gap-1">
                    <span className="inline-block h-1.5 w-1.5 rounded-full bg-brand-whatsapp animate-pulse" />
                    Online · Automação Ativa
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-3 text-white/80">
                <div className="p-2 rounded-full hover:bg-white/5 cursor-pointer">
                  <PhoneCall className="h-4 w-4 text-brand-whatsapp" />
                </div>
                <div className="h-4 w-px bg-white/10" />
                <span className="text-[10px] bg-emerald-900/40 text-brand-whatsapp px-2 py-0.5 rounded-full border border-brand-whatsapp/20 font-semibold tracking-wide">
                  API
                </span>
              </div>
            </div>

            {/* Chat Body (Interactive simulator) */}
            <div className="h-[380px] bg-[#efeae2] p-4 overflow-y-auto flex flex-col space-y-3.5 relative scrollbar-thin">
              {/* WhatsApp background pattern opacity mimic */}
              <div 
                className="absolute inset-0 opacity-4 pointer-events-none" 
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 80 80'%3E%3Cg fill='%23000000' fill-opacity='0.4'%3E%3Cpath d='M50 50c0-5.523 4.477-10 10-10s10 4.477 10 10-4.477 10-10 10c0 5.523-4.477 10-10 10s-10-4.477-10-10 4.477-10 10-10zM10 10c0-5.523 4.477-10 10-10s10 4.477 10 10-4.477 10-10 10c0 5.523-4.477 10-10 10S0 25.523 0 20s4.477-10 10-10zm10 8c4.418 0 8-3.582 8-8s-3.582-8-8-8-8 3.582-8 8 3.582 8 8 8zm40 40c4.418 0 8-3.582 8-8s-3.582-8-8-8-8 3.582-8 8 3.582 8 8 8z'/%3E%3C/g%3E%3C/svg%3E")`
                }}
              />

              {/* Day Stamp */}
              <div className="relative z-10 self-center bg-white/90 backdrop-blur-xs text-brand-muted text-[10px] font-semibold px-2.5 py-0.5 rounded-md shadow-xs uppercase tracking-wider">
                Hoje
              </div>

              {/* Message List */}
              {visibleMessages.map((msg) => {
                const isBot = msg.sender === 'bot';
                return (
                  <div
                    key={msg.id}
                    className={`relative z-10 max-w-[85%] rounded-2xl p-3 text-xs shadow-xs animate-in fade-in duration-300 slide-in-from-bottom-1 ${
                      isBot
                        ? "self-start bg-white text-brand-dark rounded-tl-none border border-gray-100"
                        : "self-end bg-[#d9fdd3] text-brand-dark rounded-tr-none"
                    }`}
                  >
                    {/* Tail mimic */}
                    {isBot ? (
                      <div className="absolute top-0 left-[-4px] w-2 h-2 bg-white rotate-45 border-l border-t border-gray-100" />
                    ) : (
                      <div className="absolute top-0 right-[-4px] w-2 h-2 bg-[#d9fdd3] rotate-45" />
                    )}
                    
                    {/* Message content with newlines handled */}
                    <div className="whitespace-pre-line leading-relaxed font-normal">
                      {msg.text}
                    </div>
                    
                    <div className="text-right text-[9px] text-brand-muted/70 mt-1 flex items-center justify-end gap-1 font-mono">
                      {msg.time}
                      {!isBot && (
                        <span className="text-[#53bdeb] font-semibold">✓✓</span>
                      )}
                    </div>
                  </div>
                );
              })}

              {/* Simulated typing indicator */}
              {isTyping && (
                <div
                  className={`relative z-10 max-w-[70%] rounded-2xl p-3 text-xs shadow-xs animate-in fade-in duration-200 ${
                    typingSender === 'bot'
                      ? "self-start bg-white text-brand-dark rounded-tl-none border border-gray-100"
                      : "self-end bg-[#d9fdd3] text-brand-dark rounded-tr-none"
                  }`}
                >
                  <div className="flex items-center space-x-1.5 px-1 py-0.5">
                    <span className="text-[10px] text-brand-muted mr-1">digitando</span>
                    <div className="w-1.5 h-1.5 bg-brand-muted rounded-full dot-1"></div>
                    <div className="w-1.5 h-1.5 bg-brand-muted rounded-full dot-2"></div>
                    <div className="w-1.5 h-1.5 bg-brand-muted rounded-full dot-3"></div>
                  </div>
                </div>
              )}
            </div>

            {/* Chat Footer Mock */}
            <div className="bg-[#f0f2f5] p-2.5 flex items-center space-x-2 border-t border-gray-200">
              <div className="flex-1 bg-white rounded-full px-4 py-2 flex items-center text-xs text-gray-400 justify-between shadow-xs">
                <span>Mensagem</span>
                <div className="flex items-center space-x-2 text-gray-400">
                  <span className="text-base">📎</span>
                  <span className="text-base">📷</span>
                </div>
              </div>
              <div className="h-9 w-9 rounded-full bg-brand-medium flex items-center justify-center text-white cursor-pointer shadow-xs">
                <Send className="h-4 w-4" />
              </div>
            </div>

            {/* Simulator restart button overlay */}
            <div className="absolute bottom-16 right-4 z-20">
              <button 
                onClick={() => setChatCycle(prev => prev + 1)}
                className="bg-brand-orange text-white text-[11px] font-bold px-3 py-1.5 rounded-full shadow-lg flex items-center gap-1 border border-white/10 hover:bg-brand-orange/90 transition-colors cursor-pointer"
              >
                🔄 Reiniciar fluxo
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SEÇÃO 2 - BARRA DE DADOS */}
      <section className="bg-brand-dark text-white py-10 sm:py-16 border-t border-b border-white/5 relative overflow-hidden bg-medical-cross-dark">
        {/* Subtle dynamic background lines */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-0 left-0 w-full h-full bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:40px_40px]" />
        </div>
        
        <div className="max-w-7xl mx-auto px-5 sm:px-12 relative z-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12 text-center sm:text-left">
            
            <div className="space-y-2 border-b sm:border-b-0 sm:border-r border-white/10 pb-6 sm:pb-0 pr-0 sm:pr-6">
              <div className="font-display font-extrabold text-4xl sm:text-5xl text-brand-whatsapp flex items-center justify-center sm:justify-start gap-1">
                79%
              </div>
              <p className="text-white/80 text-sm sm:text-base leading-relaxed">
                das clínicas já usam WhatsApp como canal principal de atendimento.
              </p>
            </div>

            <div className="space-y-2 border-b sm:border-b-0 sm:border-r border-white/10 pb-6 sm:pb-0 pr-0 sm:pr-6">
              <div className="font-display font-extrabold text-4xl sm:text-5xl text-[#ff4f38] flex items-center justify-center sm:justify-start gap-1">
                31%
              </div>
              <p className="text-white/80 text-sm sm:text-base leading-relaxed">
                têm mais de 11% de no-show (faltas) todo mês, o que representa prejuízo operacional e perda direta de faturamento.
              </p>
            </div>

            <div className="space-y-2 border-b sm:border-b-0 sm:border-r border-white/10 pb-6 sm:pb-0 pr-0 sm:pr-6">
              <div className="font-display font-extrabold text-4xl sm:text-5xl text-brand-whatsapp flex items-center justify-center sm:justify-start gap-1">
                3x
              </div>
              <p className="text-white/80 text-sm sm:text-base leading-relaxed">
                mais agendamentos concluídos com atendimento automatizado e imediato.
              </p>
            </div>

            <div className="space-y-2">
              <div className="font-display font-extrabold text-4xl sm:text-5xl text-brand-whatsapp flex items-center justify-center sm:justify-start gap-1">
                R$ 0
              </div>
              <p className="text-white/80 text-sm sm:text-base leading-relaxed">
                em multa LGPD para quem usa canais oficiais, seguros e 100% rastreáveis.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* SEÇÃO 3 - DORES -> SOLUÇÕES */}
      <section id="como-funciona" className="py-14 md:py-28 px-5 sm:px-12 bg-[#F1F3F0] relative">
        <div className="max-w-7xl mx-auto">
          
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <span className="text-xs sm:text-sm font-bold text-brand-medium tracking-widest uppercase bg-brand-medium/5 px-3 py-1.5 rounded-md border border-brand-medium/10">
              O problema que sua clínica já conhece
            </span>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-brand-dark tracking-tight leading-tight pt-2">
              O WhatsApp virou uma bagunça que custa dinheiro todo dia
            </h2>
            <p className="text-brand-muted text-base sm:text-lg">
              Cada dor abaixo é uma consulta perdida, uma recepcionista esgotada ou uma multa esperando acontecer.
            </p>
          </div>

          {/* Cards 3x2 Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            
            {/* Card 1 */}
            <div className="interactive-card bg-white rounded-2xl p-5 sm:p-6 border border-[#1A7F5A]/10 shadow-xs flex flex-col justify-between h-full">
              <div className="space-y-4">
                <div className="flex items-center space-x-3 text-brand-dark">
                  <div className="p-2 rounded-xl bg-brand-medium/10 text-brand-medium">
                    <Users className="h-5 w-5" />
                  </div>
                  <h3 className="font-display font-bold text-lg">Recepcionista sobrecarregada</h3>
                </div>
                
                {/* Pain Section */}
                <div className="bg-red-50/70 rounded-xl p-3.5 border border-red-100/50 space-y-1">
                  <span className="text-[10px] font-bold text-red-600 tracking-wider uppercase flex items-center gap-1">
                    <BadgeAlert className="h-3.5 w-3.5" /> O Caos Atual:
                  </span>
                  <p className="text-brand-muted text-xs sm:text-sm leading-relaxed">
                    WhatsApp, telefone, recepção presencial: tudo acontece ao mesmo tempo e sem prioridade, fazendo com que mensagens se percam no meio do caos.
                  </p>
                </div>

                {/* Solution Section */}
                <div className="bg-emerald-50/70 rounded-xl p-3.5 border border-emerald-100/50 space-y-1">
                  <span className="text-[10px] font-bold text-brand-medium tracking-wider uppercase flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5 text-brand-whatsapp" /> Com a Devzapp:
                  </span>
                  <p className="text-brand-dark/95 text-xs sm:text-sm leading-relaxed font-medium">
                    Bot filtra, prioriza e resolve o básico automaticamente. Recepcionista foca no que realmente importa.
                  </p>
                </div>
              </div>
            </div>

            {/* Card 2 */}
            <div className="interactive-card bg-white rounded-2xl p-5 sm:p-6 border border-[#1A7F5A]/10 shadow-xs flex flex-col justify-between h-full">
              <div className="space-y-4">
                <div className="flex items-center space-x-3 text-brand-dark">
                  <div className="p-2 rounded-xl bg-brand-medium/10 text-brand-medium">
                    <Calendar className="h-5 w-5" />
                  </div>
                  <h3 className="font-display font-bold text-lg">No-show e agenda vazia</h3>
                </div>
                
                {/* Pain Section */}
                <div className="bg-red-50/70 rounded-xl p-3.5 border border-red-100/50 space-y-1">
                  <span className="text-[10px] font-bold text-red-600 tracking-wider uppercase flex items-center gap-1">
                    <BadgeAlert className="h-3.5 w-3.5" /> O Caos Atual:
                  </span>
                  <p className="text-brand-muted text-xs sm:text-sm leading-relaxed">
                    Lembretes esquecidos e pacientes que somem. Uma em cada dez consultas não acontece, gerando custos de estrutura sem faturamento.
                  </p>
                </div>

                {/* Solution Section */}
                <div className="bg-emerald-50/70 rounded-xl p-3.5 border border-emerald-100/50 space-y-1">
                  <span className="text-[10px] font-bold text-brand-medium tracking-wider uppercase flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5 text-brand-whatsapp" /> Com a Devzapp:
                  </span>
                  <p className="text-brand-dark/95 text-xs sm:text-sm leading-relaxed font-medium">
                    Lembretes automáticos integrados no WhatsApp reduzem as faltas e no-show em até 60% logo no primeiro mês.
                  </p>
                </div>
              </div>
            </div>

            {/* Card 3 */}
            <div className="interactive-card bg-white rounded-2xl p-5 sm:p-6 border border-[#1A7F5A]/10 shadow-xs flex flex-col justify-between h-full">
              <div className="space-y-4">
                <div className="flex items-center space-x-3 text-brand-dark">
                  <div className="p-2 rounded-xl bg-brand-medium/10 text-brand-medium">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <h3 className="font-display font-bold text-lg">Laudo por WhatsApp pessoal</h3>
                </div>
                
                {/* Pain Section */}
                <div className="bg-red-50/70 rounded-xl p-3.5 border border-red-100/50 space-y-1">
                  <span className="text-[10px] font-bold text-red-600 tracking-wider uppercase flex items-center gap-1">
                    <BadgeAlert className="h-3.5 w-3.5" /> O Caos Atual:
                  </span>
                  <p className="text-brand-muted text-xs sm:text-sm leading-relaxed">
                    Exames e diagnósticos trafegando por celular particular de funcionários. Violação séria de confidencialidade médica e LGPD.
                  </p>
                </div>

                {/* Solution Section */}
                <div className="bg-emerald-50/70 rounded-xl p-3.5 border border-emerald-100/50 space-y-1">
                  <span className="text-[10px] font-bold text-brand-medium tracking-wider uppercase flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5 text-brand-whatsapp" /> Com a Devzapp:
                  </span>
                  <p className="text-brand-dark/95 text-xs sm:text-sm leading-relaxed font-medium">
                    Canal oficial rastreável, com criptografia, histórico seguro e total conformidade com a legislação de proteção de dados.
                  </p>
                </div>
              </div>
            </div>

            {/* Card 4 */}
            <div className="interactive-card bg-white rounded-2xl p-5 sm:p-6 border border-[#1A7F5A]/10 shadow-xs flex flex-col justify-between h-full">
              <div className="space-y-4">
                <div className="flex items-center space-x-3 text-brand-dark">
                  <div className="p-2 rounded-xl bg-brand-medium/10 text-brand-medium">
                    <BarChart3 className="h-5 w-5" />
                  </div>
                  <h3 className="font-display font-bold text-lg">Sem dados, sem controle</h3>
                </div>
                
                {/* Pain Section */}
                <div className="bg-red-50/70 rounded-xl p-3.5 border border-red-100/50 space-y-1">
                  <span className="text-[10px] font-bold text-red-600 tracking-wider uppercase flex items-center gap-1">
                    <BadgeAlert className="h-3.5 w-3.5" /> O Caos Atual:
                  </span>
                  <p className="text-brand-muted text-xs sm:text-sm leading-relaxed">
                    Quantos pacientes chegam pelo WhatsApp? Qual o tempo médio de resposta? Ninguém sabe. É gestão de clínica às cegas.
                  </p>
                </div>

                {/* Solution Section */}
                <div className="bg-emerald-50/70 rounded-xl p-3.5 border border-emerald-100/50 space-y-1">
                  <span className="text-[10px] font-bold text-brand-medium tracking-wider uppercase flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5 text-brand-whatsapp" /> Com a Devzapp:
                  </span>
                  <p className="text-brand-dark/95 text-xs sm:text-sm leading-relaxed font-medium">
                    Dashboard analítico amigável com métricas de tempo de resposta, volume de contatos e produtividade da recepção.
                  </p>
                </div>
              </div>
            </div>

            {/* Card 5 */}
            <div className="interactive-card bg-white rounded-2xl p-5 sm:p-6 border border-[#1A7F5A]/10 shadow-xs flex flex-col justify-between h-full">
              <div className="space-y-4">
                <div className="flex items-center space-x-3 text-brand-dark">
                  <div className="p-2 rounded-xl bg-brand-medium/10 text-brand-medium">
                    <Clock className="h-5 w-5" />
                  </div>
                  <h3 className="font-display font-bold text-lg">Médico respondendo às 22h</h3>
                </div>
                
                {/* Pain Section */}
                <div className="bg-red-50/70 rounded-xl p-3.5 border border-red-100/50 space-y-1">
                  <span className="text-[10px] font-bold text-red-600 tracking-wider uppercase flex items-center gap-1">
                    <BadgeAlert className="h-3.5 w-3.5" /> O Caos Atual:
                  </span>
                  <p className="text-brand-muted text-xs sm:text-sm leading-relaxed">
                    Paciente manda mensagem fora do horário. Médico se sente obrigado a responder. Fronteira entre o pessoal e o profissional some.
                  </p>
                </div>

                {/* Solution Section */}
                <div className="bg-emerald-50/70 rounded-xl p-3.5 border border-emerald-100/50 space-y-1">
                  <span className="text-[10px] font-bold text-brand-medium tracking-wider uppercase flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5 text-brand-whatsapp" /> Com a Devzapp:
                  </span>
                  <p className="text-brand-dark/95 text-xs sm:text-sm leading-relaxed font-medium">
                    Horário de atendimento configurável com respostas automáticas e triagem inteligente fora do expediente. Descanso garantido.
                  </p>
                </div>
              </div>
            </div>

            {/* Card 6 */}
            <div className="interactive-card bg-white rounded-2xl p-5 sm:p-6 border border-[#1A7F5A]/10 shadow-xs flex flex-col justify-between h-full">
              <div className="space-y-4">
                <div className="flex items-center space-x-3 text-brand-dark">
                  <div className="p-2 rounded-xl bg-brand-medium/10 text-brand-medium">
                    <PhoneCall className="h-5 w-5" />
                  </div>
                  <h3 className="font-display font-bold text-lg">Número pessoal de funcionários</h3>
                </div>
                
                {/* Pain Section */}
                <div className="bg-red-50/70 rounded-xl p-3.5 border border-red-100/50 space-y-1">
                  <span className="text-[10px] font-bold text-red-600 tracking-wider uppercase flex items-center gap-1">
                    <BadgeAlert className="h-3.5 w-3.5" /> O Caos Atual:
                  </span>
                  <p className="text-brand-muted text-xs sm:text-sm leading-relaxed">
                    Quando o funcionário sai, o paciente vai junto. Histórico de conversas perdido. Clínica recomeça do zero a cada troca.
                  </p>
                </div>

                {/* Solution Section */}
                <div className="bg-emerald-50/70 rounded-xl p-3.5 border border-emerald-100/50 space-y-1">
                  <span className="text-[10px] font-bold text-brand-medium tracking-wider uppercase flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5 text-brand-whatsapp" /> Com a Devzapp:
                  </span>
                  <p className="text-brand-dark/95 text-xs sm:text-sm leading-relaxed font-medium">
                    Número oficial único e fixo da clínica com múltiplos atendentes simultâneos na mesma conta de forma profissional.
                  </p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* SEÇÃO 3.5 - DEMONSTRATIVO INTERATIVO (DOBRA 4) */}
      <section id="demonstrativo" className="py-16 md:py-28 px-4 sm:px-12 bg-white border-t border-b border-gray-100 relative overflow-hidden">
        {/* Decorative background elements */}
        <div className="absolute top-20 right-10 w-80 h-80 bg-brand-medium/5 rounded-full blur-3xl pointer-events-none -z-10" />
        <div className="absolute bottom-20 left-10 w-80 h-80 bg-brand-whatsapp/5 rounded-full blur-3xl pointer-events-none -z-10" />
        
        <div className="max-w-7xl mx-auto">
          
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-14">
            <span className="text-xs sm:text-sm font-bold text-brand-medium tracking-widest uppercase bg-brand-medium/5 px-3 py-1.5 rounded-md border border-brand-medium/10">
              Demonstrativo Interativo
            </span>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-brand-dark tracking-tight leading-tight pt-2">
              Escolha uma simulação e veja como funciona na prática
            </h2>
            <p className="text-brand-muted text-base sm:text-lg">
              Clique nos botões abaixo para alternar os templates e ver a experiência exata do seu paciente e da sua equipe pelo WhatsApp oficial.
            </p>
          </div>

          {/* Horizontal Selection Menu on Top */}
          <div className="flex overflow-x-auto pb-4 pt-1 px-4 -mx-4 sm:-mx-6 md:mx-0 md:px-0 md:grid md:grid-cols-3 lg:grid-cols-5 gap-3.5 max-w-6xl mx-auto mb-14 relative z-10 scrollbar-none snap-x snap-mandatory">
            {DEMO_TEMPLATES.map((tpl) => {
              const isActive = activeDemoTab === tpl.id;
              return (
                <button
                  key={tpl.id}
                  onClick={() => setActiveDemoTab(tpl.id)}
                  className={`text-left p-4 rounded-2xl border transition-all duration-300 flex items-center gap-3.5 cursor-pointer relative group shrink-0 snap-start w-[240px] md:w-auto md:min-w-0 md:shrink-0 ${
                    isActive 
                      ? 'bg-brand-medium/5 border-brand-medium shadow-sm' 
                      : 'bg-[#F8FAF7] border-gray-200/60 text-brand-dark hover:bg-white hover:border-brand-medium/30 hover:shadow-xs'
                  }`}
                >
                  {/* Selected Top Indicator Bar */}
                  {isActive && (
                    <div className="absolute top-0 left-0 right-0 h-1 bg-brand-medium rounded-t-2xl" />
                  )}
                  
                  {/* Icon */}
                  <div className={`p-2 rounded-xl shrink-0 transition-transform group-hover:scale-105 duration-300 ${
                    isActive ? 'bg-brand-medium text-white shadow-md shadow-brand-medium/10' : 'bg-gray-200/50 text-brand-dark/60'
                  }`}>
                    {tpl.id === 'agendamento' && <Calendar className="h-4.5 w-4.5" />}
                    {tpl.id === 'entrega' && <FileText className="h-4.5 w-4.5" />}
                    {tpl.id === 'multiatendimento' && <Users className="h-4.5 w-4.5" />}
                    {tpl.id === 'pos-procedimento' && <Activity className="h-4.5 w-4.5" />}
                    {tpl.id === 'cancelados' && <BadgeAlert className="h-4.5 w-4.5" />}
                  </div>
                  
                  <div className="min-w-0">
                    <p className={`font-bold text-xs sm:text-sm truncate ${isActive ? 'text-brand-medium' : 'text-brand-dark'}`}>
                      {tpl.menuLabel}
                    </p>
                    <p className="text-[10px] text-brand-muted mt-0.5 font-normal truncate">
                      {tpl.menuSub}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* LADO ESQUERDO: DETALHE DO TEMPLATE SELECIONADO (DESCRIÇÃO E BENEFÍCIOS) */}
            <div className="lg:col-span-5 flex flex-col justify-center space-y-6">
              {(() => {
                const tpl = DEMO_TEMPLATES.find(t => t.id === activeDemoTab) || DEMO_TEMPLATES[0];
                return (
                  <div className="space-y-6">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] sm:text-xs font-bold text-brand-medium tracking-wider uppercase bg-brand-medium/10 px-3 py-1.5 rounded-md">
                        {tpl.badge}
                      </span>
                    </div>
                    <h3 className="font-display font-extrabold text-2xl sm:text-3xl text-brand-dark leading-tight">
                      {tpl.title}
                    </h3>
                    <p className="text-brand-muted text-sm sm:text-base leading-relaxed">
                      {tpl.description}
                    </p>
                    
                    <div className="space-y-3.5 pt-6 border-t border-gray-200/60">
                      {tpl.benefits.map((benefit, i) => (
                        <div key={i} className="flex items-start gap-3 text-sm text-brand-dark font-medium">
                          <span className="flex h-5 w-5 rounded-full bg-brand-whatsapp/10 items-center justify-center shrink-0 mt-0.5">
                            <Check className="h-3 w-3 text-brand-whatsapp" />
                          </span>
                          <span>{benefit}</span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-4">
                      <button 
                        onClick={() => setModalOpen(true)}
                        className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-brand-medium hover:text-brand-dark transition-colors cursor-pointer"
                      >
                        Quero essa automação na minha clínica
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* LADO DIREITO: SIMULADOR DE WHATSAPP OFICIAL */}
            <div className="lg:col-span-7 flex flex-col justify-center items-center w-full">
              {(() => {
                const tpl = DEMO_TEMPLATES.find(t => t.id === activeDemoTab) || DEMO_TEMPLATES[0];
                return (
                  <div className="w-full max-w-[450px] bg-white rounded-3xl shadow-2xl border border-gray-200/80 overflow-hidden relative flex flex-col h-[480px] sm:h-[580px]">
                    
                    {/* Header do WhatsApp */}
                    <div className="bg-brand-dark text-white px-4 py-3.5 flex items-center justify-between shrink-0">
                      <div className="flex items-center gap-3 min-w-0">
                        {/* Avatar */}
                        <div className="relative shrink-0">
                          <img 
                            src={tpl.phoneHeader.avatar} 
                            alt={tpl.phoneHeader.name} 
                            className="h-10 w-10 rounded-full object-cover border border-white/20"
                            referrerPolicy="no-referrer"
                          />
                          <span className="absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full bg-brand-whatsapp ring-2 ring-brand-dark" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold leading-tight truncate">{tpl.phoneHeader.name}</p>
                          <p className="text-[10px] text-brand-whatsapp leading-none mt-1 flex items-center gap-1 font-semibold truncate">
                            <span className="inline-block h-1.5 w-1.5 rounded-full bg-brand-whatsapp animate-pulse shrink-0" />
                            {tpl.phoneHeader.status}
                          </p>
                        </div>
                      </div>
                      
                      {/* WhatsApp Header Icons */}
                      <div className="flex items-center gap-2 sm:gap-3 text-white/95 shrink-0">
                        <PhoneCall className="h-4 w-4 opacity-90 cursor-pointer hover:opacity-100 transition-opacity hidden sm:block" />
                        <Activity className="h-4 w-4 opacity-90 cursor-pointer hover:opacity-100 transition-opacity hidden sm:block" />
                        <div className="h-6 w-[1px] bg-white/10 mx-0.5 hidden sm:block" />
                        <span className="text-[9px] font-bold bg-emerald-900/40 text-brand-whatsapp px-2.5 py-0.5 rounded-full border border-brand-whatsapp/20 uppercase tracking-wide whitespace-nowrap">
                          API Oficial
                        </span>
                      </div>
                    </div>

                    {/* Chat Background & Bubbles Area */}
                    <div className="flex-1 bg-[#efeae2] overflow-y-auto p-4 space-y-3.5 relative">
                      
                      {/* WhatsApp background pattern opacity mimic */}
                      <div 
                        className="absolute inset-0 opacity-4 pointer-events-none" 
                        style={{
                          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 80 80'%3E%3Cg fill='%23000000' fill-opacity='0.4'%3E%3Cpath d='M50 50c0-5.523 4.477-10 10-10s10 4.477 10 10-4.477 10-10 10c0 5.523-4.477 10-10 10s-10-4.477-10-10 4.477-10 10-10zM10 10c0-5.523 4.477-10 10-10s10 4.477 10 10-4.477 10-10 10c0 5.523-4.477 10-10 10S0 25.523 0 20s4.477-10 10-10zm10 8c4.418 0 8-3.582 8-8s-3.582-8-8-8-8 3.582-8 8 3.582 8 8 8zm40 40c4.418 0 8-3.582 8-8s-3.582-8-8-8-8 3.582-8 8 3.582 8 8 8z'/%3E%3C/g%3E%3C/svg%3E")`
                        }}
                      />

                      {/* Encryption Banner */}
                      <div className="relative z-10 bg-white/90 backdrop-blur-xs text-brand-dark/70 text-[10px] text-center p-2.5 rounded-xl max-w-[85%] mx-auto shadow-2xs border border-gray-200/30 leading-normal">
                        🔒 As mensagens são protegidas por criptografia e atendem 100% aos padrões de segurança de dados e à LGPD de saúde.
                      </div>

                      {/* Day Stamp */}
                      <div className="relative z-10 self-center bg-white/90 backdrop-blur-xs text-brand-muted text-[10px] font-semibold px-2.5 py-0.5 rounded-md shadow-2xs uppercase tracking-wider mx-auto w-fit">
                        Hoje
                      </div>

                      {tpl.messages.map((msg, index) => {
                        const isPatient = msg.sender === 'paciente';
                        const isSystem = msg.sender === 'system';
                        const isAtendente = msg.sender === 'atendente';
                        
                        if (isSystem) {
                          return (
                            <div key={index} className="relative z-10 text-center my-4 max-w-[90%] mx-auto">
                              <span className="inline-block bg-[#D1E7DD] text-[#0F5132] text-[10px] font-semibold px-3 py-1 rounded-md border border-[#BADBCC]">
                                {msg.text}
                              </span>
                            </div>
                          );
                        }

                        return (
                          <div key={index} className={`relative z-10 flex flex-col ${isPatient ? 'items-end' : 'items-start'} space-y-1 w-full`}>
                            {/* Sender Name for Multi-agent or non-patients */}
                            {isAtendente && msg.senderName && (
                              <span className="text-[10px] text-brand-dark/60 font-semibold pl-1.5 font-sans">
                                {msg.senderName}
                              </span>
                            )}
                            
                            <div className={`relative max-w-[85%] rounded-2xl p-3 text-xs sm:text-sm shadow-2xs ${
                              isPatient 
                                ? 'bg-[#d9fdd3] text-brand-dark rounded-tr-none self-end' 
                                : 'bg-white text-brand-dark rounded-tl-none self-start'
                            }`}>
                              
                              {/* Bubble Tail */}
                              {isPatient ? (
                                <div className="absolute top-0 right-[-4px] w-2 h-2 bg-[#d9fdd3] rotate-45" />
                              ) : (
                                <div className="absolute top-0 left-[-4px] w-2 h-2 bg-white rotate-45 border-l border-t border-gray-100" />
                              )}

                              {/* Message Text */}
                              {msg.text && (
                                <p className="text-xs sm:text-sm leading-relaxed whitespace-pre-line font-normal relative z-10">
                                  {msg.text.split('*').map((part, idx) => {
                                    if (idx % 2 !== 0) {
                                      return <strong key={idx} className="font-extrabold text-brand-dark">{part}</strong>;
                                    }
                                    return part;
                                  })}
                                </p>
                              )}

                              {/* Document/File Bubble */}
                              {msg.file && (
                                <div className="bg-[#F0F2F5] hover:bg-gray-100 transition-colors p-3 rounded-xl flex items-center justify-between border border-gray-200 mt-1 cursor-pointer max-w-full relative z-10 gap-3">
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    <div className="p-2 bg-red-100 text-red-600 rounded-lg shrink-0">
                                      <FileText className="h-5 w-5" />
                                    </div>
                                    <div className="text-left min-w-0">
                                      <p className="text-xs font-bold text-brand-dark truncate">{msg.file.name}</p>
                                      <p className="text-[10px] text-brand-muted mt-0.5">{msg.file.size}</p>
                                    </div>
                                  </div>
                                  <div className="h-7 w-7 rounded-full bg-white flex items-center justify-center text-brand-medium shadow-xs border border-gray-100 shrink-0">
                                    <Check className="h-4 w-4 stroke-[2.5px]" />
                                  </div>
                                </div>
                              )}

                              {/* Time stamp */}
                              <div className="text-right text-[9px] text-brand-muted mt-1 leading-none relative z-10">
                                {msg.time}
                              </div>
                            </div>

                            {/* Menu Buttons inside WhatsApp conversation */}
                            {!isPatient && msg.buttons && (
                              <div className="flex flex-col gap-1.5 w-full max-w-[85%] pt-1 pl-1">
                                {msg.buttons.map((btn, btnIdx) => (
                                  <button 
                                    key={btnIdx} 
                                    className="w-full bg-white hover:bg-gray-50 text-[#007AFF] font-bold text-xs sm:text-sm py-2 px-3 rounded-xl border border-gray-200/80 shadow-2xs text-center transition-colors cursor-pointer"
                                  >
                                    {btn}
                                  </button>
                                ))}
                              </div>
                            )}

                            {/* Quick Replies inside WhatsApp conversation */}
                            {!isPatient && msg.quickReplies && (
                              <div className="flex flex-wrap gap-1.5 pt-1 pl-1 max-w-[90%]">
                                {msg.quickReplies.map((qr, qrIdx) => (
                                  <span 
                                    key={qrIdx} 
                                    className="bg-brand-medium/10 text-brand-medium border border-brand-medium/20 px-2.5 py-1 rounded-full text-[10px] sm:text-xs font-bold cursor-pointer hover:bg-brand-medium/20 transition-colors"
                                  >
                                    {qr}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* WhatsApp Footer/Input Area */}
                    <div className="bg-[#F0F0F0] px-4 py-3 flex items-center gap-3 shrink-0 border-t border-gray-200">
                      <div className="flex-1 bg-white rounded-full px-4 py-2 flex items-center justify-between border border-gray-200 shadow-2xs">
                        <span className="text-xs text-brand-muted font-normal">Digite uma mensagem...</span>
                        <div className="flex items-center gap-2 text-brand-muted/70">
                          <FileText className="h-4 w-4 cursor-pointer hover:text-brand-dark transition-colors" />
                          <Activity className="h-4 w-4 cursor-pointer hover:text-brand-dark transition-colors" />
                        </div>
                      </div>
                      <button className="h-9 w-9 rounded-full bg-brand-dark text-white flex items-center justify-center shrink-0 shadow-xs hover:bg-[#128C7E] transition-colors cursor-pointer">
                        <Send className="h-4 w-4 rotate-45 translate-x-[-1px] translate-y-[1px]" />
                      </button>
                    </div>

                  </div>
                );
              })()}
            </div>

          </div>

        </div>
      </section>

      {/* SEÇÃO 4 - FUNCIONALIDADES */}
      <section id="funcionalidades" className="py-14 md:py-28 px-5 sm:px-12 bg-white">
        <div className="max-w-7xl mx-auto">
          
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <span className="text-xs sm:text-sm font-bold text-brand-medium tracking-widest uppercase bg-brand-medium/5 px-3 py-1.5 rounded-md border border-brand-medium/10">
              O que a Devzapp faz
            </span>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-brand-dark tracking-tight leading-tight pt-2">
              Tudo que sua clínica precisa no WhatsApp, num só lugar
            </h2>
            <p className="text-brand-muted text-base sm:text-lg">
              Sem complicação, sem precisar de TI. Configura em horas e começa a funcionar no mesmo dia.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            
            {/* Funcionalidade 1 */}
            <div className="interactive-card bg-brand-light p-5 sm:p-8 rounded-2xl border-t-2 border-t-brand-medium/40 border-l border-r border-b border-gray-200/60 relative overflow-hidden group">
              <div className="absolute top-0 right-0 h-24 w-24 bg-brand-medium/5 rounded-bl-full transition-transform duration-300 group-hover:scale-110" />
              <div className="flex items-center justify-between mb-4">
                <div className="text-brand-medium font-display font-extrabold text-4xl opacity-50">01</div>
                <div className="p-2 rounded-lg bg-brand-medium/10 text-brand-medium">
                  <Users className="h-5 w-5" />
                </div>
              </div>
              <h3 className="font-display font-bold text-xl text-brand-dark mb-3">Multiatendimento real</h3>
              <p className="text-brand-muted text-sm sm:text-base leading-relaxed">
                Toda a equipe atende pelo mesmo número oficial da clínica. Sem celular pessoal, sem perda de histórico quando alguém sai da equipe.
              </p>
            </div>

            {/* Funcionalidade 2 */}
            <div className="interactive-card bg-brand-light p-5 sm:p-8 rounded-2xl border-t-2 border-t-brand-medium/40 border-l border-r border-b border-gray-200/60 relative overflow-hidden group">
              <div className="absolute top-0 right-0 h-24 w-24 bg-brand-medium/5 rounded-bl-full transition-transform duration-300 group-hover:scale-110" />
              <div className="flex items-center justify-between mb-4">
                <div className="text-brand-medium font-display font-extrabold text-4xl opacity-50">02</div>
                <div className="p-2 rounded-lg bg-brand-medium/10 text-brand-medium">
                  <Calendar className="h-5 w-5" />
                </div>
              </div>
              <h3 className="font-display font-bold text-xl text-brand-dark mb-3">Atendimento 24/7</h3>
              <p className="text-brand-muted text-sm sm:text-base leading-relaxed">
                Paciente agenda, remarca e cancela a qualquer hora, sem precisar de recepcionista. A agenda se atualiza automaticamente em tempo real.
              </p>
            </div>

            {/* Funcionalidade 3 */}
            <div className="interactive-card bg-brand-light p-5 sm:p-8 rounded-2xl border-t-2 border-t-brand-medium/40 border-l border-r border-b border-gray-200/60 relative overflow-hidden group">
              <div className="absolute top-0 right-0 h-24 w-24 bg-brand-medium/5 rounded-bl-full transition-transform duration-300 group-hover:scale-110" />
              <div className="flex items-center justify-between mb-4">
                <div className="text-brand-medium font-display font-extrabold text-4xl opacity-50">03</div>
                <div className="p-2 rounded-lg bg-brand-medium/10 text-brand-medium">
                  <Clock className="h-5 w-5" />
                </div>
              </div>
              <h3 className="font-display font-bold text-xl text-brand-dark mb-3">Lembretes automáticos</h3>
              <p className="text-brand-muted text-sm sm:text-base leading-relaxed">
                WhatsApp enviado no dia anterior e no dia da consulta. Reduz absurdamente o no-show, aumenta pontualidade e melhora a experiência.
              </p>
            </div>

            {/* Funcionalidade 4 */}
            <div className="interactive-card bg-brand-light p-5 sm:p-8 rounded-2xl border-t-2 border-t-brand-medium/40 border-l border-r border-b border-gray-200/60 relative overflow-hidden group">
              <div className="absolute top-0 right-0 h-24 w-24 bg-brand-medium/5 rounded-bl-full transition-transform duration-300 group-hover:scale-110" />
              <div className="flex items-center justify-between mb-4">
                <div className="text-brand-medium font-display font-extrabold text-4xl opacity-50">04</div>
                <div className="p-2 rounded-lg bg-brand-medium/10 text-brand-medium">
                  <FileText className="h-5 w-5" />
                </div>
              </div>
              <h3 className="font-display font-bold text-xl text-brand-dark mb-3">Envio seguro de exames</h3>
              <p className="text-brand-muted text-sm sm:text-base leading-relaxed">
                Laudos e resultados enviados pelo canal oficial, com confirmação de entrega e histórico criptografado, em conformidade total com a LGPD.
              </p>
            </div>

            {/* Funcionalidade 5 */}
            <div className="interactive-card bg-brand-light p-5 sm:p-8 rounded-2xl border-t-2 border-t-brand-medium/40 border-l border-r border-b border-gray-200/60 relative overflow-hidden group">
              <div className="absolute top-0 right-0 h-24 w-24 bg-brand-medium/5 rounded-bl-full transition-transform duration-300 group-hover:scale-110" />
              <div className="flex items-center justify-between mb-4">
                <div className="text-brand-medium font-display font-extrabold text-4xl opacity-50">05</div>
                <div className="p-2 rounded-lg bg-brand-medium/10 text-brand-medium">
                  <Activity className="h-5 w-5" />
                </div>
              </div>
              <h3 className="font-display font-bold text-xl text-brand-dark mb-3">Organização inteligente</h3>
              <p className="text-brand-muted text-sm sm:text-base leading-relaxed mb-4">
                Crie setores organizados dentro do mesmo WhatsApp, como Triagem, Agendamento, Financeiro, Consulta e Pós Procedimento e garanta que sua equipe atenda de forma organizada
              </p>
              
              <div className="flex flex-wrap gap-1.5 pt-3 border-t border-gray-150 mt-4">
                <span className="inline-flex items-center text-[9px] sm:text-xs font-bold px-2 py-0.5 bg-blue-50 text-blue-700 rounded-lg border border-blue-200 uppercase tracking-wider">
                  ⚡ Triagem
                </span>
                <span className="inline-flex items-center text-[9px] sm:text-xs font-bold px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded-lg border border-emerald-200 uppercase tracking-wider">
                  📅 Agendamento
                </span>
                <span className="inline-flex items-center text-[9px] sm:text-xs font-bold px-2 py-0.5 bg-amber-50 text-amber-700 rounded-lg border border-amber-200 uppercase tracking-wider">
                  💵 Financeiro
                </span>
                <span className="inline-flex items-center text-[9px] sm:text-xs font-bold px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded-lg border border-indigo-200 uppercase tracking-wider">
                  🩺 Consulta
                </span>
                <span className="inline-flex items-center text-[9px] sm:text-xs font-bold px-2 py-0.5 bg-rose-50 text-rose-700 rounded-lg border border-rose-200 uppercase tracking-wider">
                  ✨ Pós Procedimento
                </span>
              </div>
            </div>

            {/* Funcionalidade 6 */}
            <div className="interactive-card bg-brand-light p-5 sm:p-8 rounded-2xl border-t-2 border-t-brand-medium/40 border-l border-r border-b border-gray-200/60 relative overflow-hidden group">
              <div className="absolute top-0 right-0 h-24 w-24 bg-brand-medium/5 rounded-bl-full transition-transform duration-300 group-hover:scale-110" />
              <div className="flex items-center justify-between mb-4">
                <div className="text-brand-medium font-display font-extrabold text-4xl opacity-50">06</div>
                <div className="p-2 rounded-lg bg-brand-medium/10 text-brand-medium">
                  <BarChart3 className="h-5 w-5" />
                </div>
              </div>
              <h3 className="font-display font-bold text-xl text-brand-dark mb-3">Relatórios de atendimento</h3>
              <p className="text-brand-muted text-sm sm:text-base leading-relaxed">
                Veja quantos contatos entraram por dia, quantas consultas marcada, satifsfação dos pacientes e outras métricas que ajude a ter uma gestão inteligente
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* SEÇÃO 5 - COMO COMEÇAR (TIMELINE) */}
      <section className="py-14 md:py-28 px-5 sm:px-12 bg-brand-light border-t border-b border-gray-200/50">
        <div className="max-w-7xl mx-auto">
          
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <span className="text-xs sm:text-sm font-bold text-brand-medium tracking-widest uppercase bg-brand-medium/5 px-3 py-1.5 rounded-md border border-brand-medium/10">
              Como começar
            </span>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-brand-dark tracking-tight leading-tight pt-2">
              Do caos ao controle em 4 passos simples
            </h2>
            <p className="text-brand-muted text-base sm:text-lg">
              Nosso time de consultores cuida de tudo, desde a configuração inicial até o treinamento prático, sem que você precise se preocupar com a parte técnica.
            </p>
          </div>

          {/* Timeline Layout */}
          <div className="relative mt-8">
            
            {/* Desktop timeline connecting line */}
            <div className="hidden lg:block absolute top-1/2 left-4 right-4 h-1 bg-brand-medium/10 -translate-y-12" />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative z-10">
              
              {/* Step 1 */}
              <div className="bg-white rounded-2xl p-5 sm:p-6 border border-gray-100 shadow-xs relative">
                <div className="h-12 w-12 rounded-xl bg-brand-dark text-brand-whatsapp font-display font-extrabold text-lg flex items-center justify-center mb-5 shadow-md">
                  01
                </div>
                <h3 className="font-display font-bold text-lg text-brand-dark mb-2.5">Diagnóstico gratuito</h3>
                <p className="text-brand-muted text-xs sm:text-sm leading-relaxed">
                  Um consultor analisa como sua clínica usa o WhatsApp hoje, onde estão os gargalos e onde você está perdendo pacientes.
                </p>
              </div>

              {/* Step 2 */}
              <div className="bg-white rounded-2xl p-5 sm:p-6 border border-gray-100 shadow-xs relative">
                <div className="h-12 w-12 rounded-xl bg-brand-dark text-brand-whatsapp font-display font-extrabold text-lg flex items-center justify-center mb-5 shadow-md">
                  02
                </div>
                <h3 className="font-display font-bold text-lg text-brand-dark mb-2.5">Configuração personalizada</h3>
                <p className="text-brand-muted text-xs sm:text-sm leading-relaxed">
                  Montamos o fluxo completo do bot com a linguagem, especialidades médicas, serviços e o fluxo específico da sua clínica.
                </p>
              </div>

              {/* Step 3 */}
              <div className="bg-white rounded-2xl p-5 sm:p-6 border border-gray-100 shadow-xs relative">
                <div className="h-12 w-12 rounded-xl bg-brand-dark text-brand-whatsapp font-display font-extrabold text-lg flex items-center justify-center mb-5 shadow-md">
                  03
                </div>
                <h3 className="font-display font-bold text-lg text-brand-dark mb-2.5">Treinamento da equipe</h3>
                <p className="text-brand-muted text-xs sm:text-sm leading-relaxed">
                  Suas recepcionistas aprendem a usar no mesmo dia, sem qualquer complicação.
                </p>
              </div>

              {/* Step 4 */}
              <div className="bg-white rounded-2xl p-5 sm:p-6 border border-gray-100 shadow-xs relative">
                <div className="h-12 w-12 rounded-xl bg-brand-dark text-brand-whatsapp font-display font-extrabold text-lg flex items-center justify-center mb-5 shadow-md">
                  04
                </div>
                <h3 className="font-display font-bold text-lg text-brand-dark mb-2.5">Suporte contínuo</h3>
                <p className="text-brand-muted text-xs sm:text-sm leading-relaxed">
                  Grupo de contato exclusivo no WhatsApp com consultores de suporte Devzapp. Ajuda e ajustes rápidos sempre que você precisar.
                </p>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* SEÇÃO 6 - DIFERENCIAL (Verde Escuro) */}
      <section id="diferencial" className="py-14 md:py-28 px-5 sm:px-12 bg-brand-dark text-white relative overflow-hidden">
        
        {/* Subtle decorative elements */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-brand-medium/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-brand-whatsapp/5 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto relative z-10">
          
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <span className="text-xs sm:text-sm font-bold text-brand-whatsapp tracking-widest uppercase bg-brand-medium/30 px-3 py-1.5 rounded-md border border-brand-whatsapp/20">
              Por que a Devzapp
            </span>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-white tracking-tight leading-tight pt-2">
              Não somos apenas mais um chatbot. Somos parceiros da sua operação clínica.
            </h2>
            <p className="text-white/80 text-base sm:text-lg">
              Plataformas genéricas oferecem apenas ferramentas cruas. A Devzapp oferece uma verdadeira parceria humana aliada à tecnologia focada em saúde.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            
            {/* Diferencial 2 */}
            <div className="bg-white/5 rounded-2xl p-5 sm:p-8 border border-white/10 hover:border-brand-whatsapp/30 transition-all duration-300">
              <div className="p-2.5 rounded-xl bg-brand-whatsapp/10 text-brand-whatsapp w-fit mb-4">
                <MessageSquare className="h-6 w-6" />
              </div>
              <h3 className="font-display font-bold text-lg sm:text-xl text-white mb-2.5">Suporte com consultores reais</h3>
              <p className="text-white/70 text-xs sm:text-sm leading-relaxed">
                Grupo exclusivo com nossa equipe no WhatsApp. Tire dúvidas, peça alterações ou relate problemas com resposta humana em minutos, sem tickets frios.
              </p>
            </div>

            {/* Diferencial 3 */}
            <div className="bg-white/5 rounded-2xl p-5 sm:p-8 border border-white/10 hover:border-brand-whatsapp/30 transition-all duration-300">
              <div className="p-2.5 rounded-xl bg-brand-whatsapp/10 text-brand-whatsapp w-fit mb-4">
                <TrendingUp className="h-6 w-6" />
              </div>
              <h3 className="font-display font-bold text-lg sm:text-xl text-white mb-2.5">Preço acessível e transparente</h3>
              <p className="text-white/70 text-xs sm:text-sm leading-relaxed">
                Mensalidade fixa e transparente, sem surpresas nem cobranças abusivas.
              </p>
            </div>

            {/* Diferencial 4 */}
            <div className="bg-white/5 rounded-2xl p-5 sm:p-8 border border-white/10 hover:border-brand-whatsapp/30 transition-all duration-300">
              <div className="p-2.5 rounded-xl bg-brand-whatsapp/10 text-brand-whatsapp w-fit mb-4">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h3 className="font-display font-bold text-lg sm:text-xl text-white mb-2.5">Seguro e em conformidade LGPD</h3>
              <p className="text-white/70 text-xs sm:text-sm leading-relaxed">
                Segurança total com a API oficial do WhatsApp Business. Registro auditável, canais criptografados e máxima conformidade jurídica de saúde.
              </p>
            </div>

            {/* Diferencial 5 */}
            <div className="bg-white/5 rounded-2xl p-5 sm:p-8 border border-white/10 hover:border-brand-whatsapp/30 transition-all duration-300">
              <div className="p-2.5 rounded-xl bg-brand-whatsapp/10 text-brand-whatsapp w-fit mb-4">
                <Clock className="h-6 w-6" />
              </div>
              <h3 className="font-display font-bold text-lg sm:text-xl text-white mb-2.5">Vai ao ar extremamente rápido</h3>
              <p className="text-white/70 text-xs sm:text-sm leading-relaxed">
                Processo ágil onde a maioria das clínicas começa a rodar a plataforma em até 48 horas. Zero dependência de equipes internas de TI ou servidores.
              </p>
            </div>

            {/* Diferencial 6 */}
            <div className="bg-white/5 rounded-2xl p-5 sm:p-8 border border-white/10 hover:border-brand-whatsapp/30 transition-all duration-300">
              <div className="p-2.5 rounded-xl bg-brand-whatsapp/10 text-brand-whatsapp w-fit mb-4">
                <Users className="h-6 w-6" />
              </div>
              <h3 className="font-display font-bold text-lg sm:text-xl text-white mb-2.5">Pronto para crescer com você</h3>
              <p className="text-white/70 text-xs sm:text-sm leading-relaxed">
                Da estrutura para consultório solo a redes médicas com dezenas de médicos e unidades integradas. Ajustamos o plano sem troca de tecnologia.
              </p>
            </div>

            {/* Diferencial 7 */}
            <div className="bg-white/5 rounded-2xl p-5 sm:p-8 border border-white/10 hover:border-brand-whatsapp/30 transition-all duration-300">
              <div className="p-2.5 rounded-xl bg-brand-whatsapp/10 text-brand-whatsapp w-fit mb-4">
                <Globe className="h-6 w-6" />
              </div>
              <h3 className="font-display font-bold text-lg sm:text-xl text-white mb-2.5">Presença Global</h3>
              <p className="text-white/70 text-xs sm:text-sm leading-relaxed">
                <span className="block font-semibold text-white/90 mb-1">Conexão sem fronteiras em mais de 58 países</span>
                Estamos presentes em mais de 58 países, ajudando clínicas e consultórios a otimizarem sua rotina, e melhorando o faturamento do seu consultório.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* SEÇÃO 7 - DEPOIMENTOS */}
      <section id="depoimentos" className="py-14 md:py-28 px-5 sm:px-12 bg-[#F1F3F0]">
        <div className="max-w-7xl mx-auto">
          
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <span className="text-xs sm:text-sm font-bold text-brand-medium tracking-widest uppercase bg-brand-medium/5 px-3 py-1.5 rounded-md border border-brand-medium/10">
              Quem já usa
            </span>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-brand-dark tracking-tight leading-tight pt-2">
              Clínicas que pararam de perder paciente por falta de resposta
            </h2>
            <p className="text-brand-muted text-base sm:text-lg">
              Veja o impacto real na rotina de clínicas e laboratórios que escolheram a automação da Devzapp.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Depoimento 1 */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-8 border border-gray-100 shadow-xs flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex text-[#ffb000]">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4.5 w-4.5 fill-current" />
                  ))}
                </div>
                <p className="text-brand-dark/90 text-sm sm:text-base leading-relaxed font-normal italic">
                  "Antes eu ficava respondendo paciente às 23h no meu celular pessoal. Hoje o bot resolve 80% dos agendamentos sozinho e eu só entro quando precisa de um atendimento mais próximo. A recepção respira aliviada."
                </p>
              </div>
              <div className="pt-6 border-t border-gray-100 flex items-center space-x-3.5">
                <img 
                  src="/assets/images/female_dermatologist_portrait_1782405805940.jpg" 
                  alt="Dra. Carla Mendes" 
                  className="h-10 w-10 rounded-full object-cover object-center border border-gray-100 shadow-xs"
                  referrerPolicy="no-referrer"
                />
                <div>
                  <h4 className="font-bold text-sm text-brand-dark">Dra. Carla Mendes</h4>
                  <p className="text-brand-muted text-[11px] font-medium">Clínica de Dermatologia · São Paulo</p>
                </div>
              </div>
            </div>

            {/* Depoimento 2 */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-8 border border-gray-100 shadow-xs flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex text-[#ffb000]">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4.5 w-4.5 fill-current" />
                  ))}
                </div>
                <p className="text-brand-dark/90 text-sm sm:text-base leading-relaxed font-normal italic">
                  "Reduzimos o no-show em quase metade no primeiro mês. O lembrete automático no dia anterior fez toda a diferença. E o suporte da Devzapp é excelente, eles respondem mais rápido que minha própria equipe."
                </p>
              </div>
              <div className="pt-6 border-t border-gray-100 flex items-center space-x-3.5">
                <img 
                  src="/assets/images/male_dentist_portrait_1782405793099.jpg" 
                  alt="Roberto Silva" 
                  className="h-10 w-10 rounded-full object-cover object-center border border-gray-100 shadow-xs"
                  referrerPolicy="no-referrer"
                />
                <div>
                  <h4 className="font-bold text-sm text-brand-dark">Roberto Silva</h4>
                  <p className="text-brand-muted text-[11px] font-medium">Gestor · Clínica Odontológica (5 unid.)</p>
                </div>
              </div>
            </div>

            {/* Depoimento 3 */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-8 border border-gray-100 shadow-xs flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex text-[#ffb000]">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4.5 w-4.5 fill-current" />
                  ))}
                </div>
                <p className="text-brand-dark/90 text-sm sm:text-base leading-relaxed font-normal italic">
                  "Quando soube que enviar laudo pelo WhatsApp pessoal violava a LGPD, fiquei em pânico. A Devzapp resolveu isso e ainda organizou todo o atendimento. Hoje me sinto segura, tanto jurídica quanto operacionalmente."
                </p>
              </div>
              <div className="pt-6 border-t border-gray-100 flex items-center space-x-3.5">
                <img 
                  src="/assets/images/professional_doctor_portrait_1782405765965.jpg" 
                  alt="Dra. Ana Lima" 
                  className="h-10 w-10 rounded-full object-cover object-center border border-gray-100 shadow-xs"
                  referrerPolicy="no-referrer"
                />
                <div>
                  <h4 className="font-bold text-sm text-brand-dark">Dra. Ana Lima</h4>
                  <p className="text-brand-muted text-[11px] font-medium">Diretora · Laboratório de Análises Clínicas</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* SEÇÃO 7.5 - PLANOS E PREÇOS */}
      <section id="planos" className="py-14 md:py-28 px-5 sm:px-12 bg-[#F8FAF7] border-t border-b border-gray-200/50 relative overflow-hidden">
        {/* Decorative background glows */}
        <div className="absolute top-1/3 left-0 w-72 h-72 bg-brand-medium/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/3 right-0 w-72 h-72 bg-brand-whatsapp/5 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto relative z-10">
          
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-14">
            <span className="text-xs sm:text-sm font-bold text-brand-medium tracking-widest uppercase bg-brand-medium/10 px-3.5 py-1.5 rounded-md border border-brand-medium/20">
              Projeto Customizado
            </span>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl text-brand-dark tracking-tight leading-tight pt-2">
              Solução sob medida para a sua clínica
            </h2>
            <p className="text-brand-muted text-sm sm:text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
              Não acreditamos em modelos prontos e engessados. Criamos fluxos inteligentes, integrações e automações de acordo com a realidade e escala do seu negócio.
            </p>
          </div>

          {/* Centered, Premium Custom Plan Card */}
          <div className="max-w-5xl mx-auto bg-gradient-to-b from-[#0F1D17] to-[#050A07] text-white rounded-3xl border border-[#14CF7B]/30 shadow-2xl shadow-brand-whatsapp/5 relative overflow-hidden p-5 sm:p-10 md:p-12 hover:border-[#14CF7B]/50 transition-all duration-500 group">
            
            {/* Ambient indicator glow inside card */}
            <div className="absolute -top-12 -right-12 w-64 h-64 bg-[#14CF7B]/10 rounded-full blur-3xl pointer-events-none group-hover:bg-[#14CF7B]/15 transition-all duration-500" />
            <div className="absolute -bottom-12 -left-12 w-64 h-64 bg-[#14CF7B]/5 rounded-full blur-3xl pointer-events-none" />
            
            <div className="relative z-10 space-y-10">
              
              {/* Card Header */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-white/10">
                <div className="space-y-3 max-w-2xl">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] sm:text-xs font-extrabold text-[#14CF7B] tracking-widest uppercase bg-[#14CF7B]/10 px-3.5 py-1.5 rounded-lg border border-[#14CF7B]/20">
                      Clínicas & Redes de Atendimento
                    </span>
                  </div>
                  <h3 className="font-display font-extrabold text-3xl sm:text-4xl text-white tracking-tight">Plano Sob Medida</h3>
                  <p className="text-white/70 text-sm leading-relaxed">
                    Desenvolvemos fluxos personalizados, integrações de APIs com seu sistema de prontuário, múltiplos atendentes dentro do mesmo whastapp e relatórios inteligentes.
                  </p>
                </div>
                
                {/* Investment Badge Panel */}
                <div className="shrink-0 bg-white/[0.03] backdrop-blur-md border border-white/10 rounded-2xl p-4 sm:p-6 md:text-right shadow-xl relative overflow-hidden group-hover:border-[#14CF7B]/30 transition-all duration-300">
                  <div className="absolute top-0 right-0 w-20 h-20 bg-[#14CF7B]/5 rounded-full blur-xl pointer-events-none" />
                  <span className="block text-[10px] font-bold text-[#14CF7B] tracking-widest uppercase mb-1">Investimento</span>
                  <p className="font-display font-black text-3xl text-white tracking-tight">Sob Consulta</p>
                  <p className="text-[11px] text-white/50 font-medium mt-1">Conforme número de acessos e escopo</p>
                </div>
              </div>

              {/* Bento Grid Features Layout with High Contrast */}
              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#14CF7B] animate-pulse" />
                  <p className="text-xs sm:text-sm font-bold text-[#14CF7B] tracking-widest uppercase">Escopo completo incluído no projeto</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  
                  {/* Column 1 - Infraestrutura de Elite */}
                  <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5 sm:p-6 hover:border-[#14CF7B]/20 hover:bg-white/[0.04] transition-all duration-300 flex flex-col justify-between group/bento">
                    <div>
                      <div className="flex items-center gap-3 mb-5">
                        <div className="h-9 w-9 rounded-xl bg-[#14CF7B]/10 border border-[#14CF7B]/20 flex items-center justify-center text-[#14CF7B]">
                          <Users className="h-5 w-5" />
                        </div>
                        <h4 className="font-display font-bold text-base text-white">Canais & Equipe</h4>
                      </div>
                      
                      <div className="space-y-4">
                        <div className="flex items-start gap-2.5 text-xs sm:text-sm">
                          <Check className="h-4.5 w-4.5 text-[#14CF7B] shrink-0 mt-0.5" />
                          <span className="text-white/80">Múltiplos setores dentro do mesmo WhatsApp</span>
                        </div>
                        <div className="flex items-start gap-2.5 text-xs sm:text-sm">
                          <Check className="h-4.5 w-4.5 text-[#14CF7B] shrink-0 mt-0.5" />
                          <span className="text-white/80">Direcioemnto para cada setor mantendo o historico da conversa</span>
                        </div>
                        <div className="flex items-start gap-2.5 text-xs sm:text-sm">
                          <Check className="h-4.5 w-4.5 text-[#14CF7B] shrink-0 mt-0.5" />
                          <span className="text-white/80">Lembretes para o atendente de agendamento de novas consultas ou cobrança</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Column 2 - Integrações Clínicas */}
                  <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5 sm:p-6 hover:border-[#14CF7B]/20 hover:bg-white/[0.04] transition-all duration-300 flex flex-col justify-between group/bento">
                    <div>
                      <div className="flex items-center gap-3 mb-5">
                        <div className="h-9 w-9 rounded-xl bg-[#14CF7B]/10 border border-[#14CF7B]/20 flex items-center justify-center text-[#14CF7B]">
                          <Activity className="h-5 w-5" />
                        </div>
                        <h4 className="font-display font-bold text-base text-white">Integração & Fluxos</h4>
                      </div>
                      
                      <div className="space-y-4">
                        <div className="flex items-start gap-2.5 text-xs sm:text-sm">
                          <Check className="h-4.5 w-4.5 text-[#14CF7B] shrink-0 mt-0.5" />
                          <span className="text-white/80">Integração com o seu sistema</span>
                        </div>
                        <div className="flex items-start gap-2.5 text-xs sm:text-sm">
                          <Check className="h-4.5 w-4.5 text-[#14CF7B] shrink-0 mt-0.5" />
                          <span className="text-white/80">Agendamento e Lembretes das consultas</span>
                        </div>
                        <div className="flex items-start gap-2.5 text-xs sm:text-sm">
                          <Check className="h-4.5 w-4.5 text-[#14CF7B] shrink-0 mt-0.5" />
                          <span className="text-white/80">Envio de Resultados de Exames no padrão LGPD</span>
                        </div>
                        <div className="flex items-start gap-2.5 text-xs sm:text-sm">
                          <Check className="h-4.5 w-4.5 text-[#14CF7B] shrink-0 mt-0.5" />
                          <span className="text-white/80">Envio de Manual de Cuidados pós-procedimento</span>
                        </div>
                        <div className="flex items-start gap-2.5 text-xs sm:text-sm">
                          <Check className="h-4.5 w-4.5 text-[#14CF7B] shrink-0 mt-0.5" />
                          <span className="text-white/80">Envio de feedback pós procedimento</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Column 3 - Sucesso & Suporte VIP */}
                  <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5 sm:p-6 hover:border-[#14CF7B]/20 hover:bg-white/[0.04] transition-all duration-300 flex flex-col justify-between group/bento">
                    <div>
                      <div className="flex items-center gap-3 mb-5">
                        <div className="h-9 w-9 rounded-xl bg-[#14CF7B]/10 border border-[#14CF7B]/20 flex items-center justify-center text-[#14CF7B]">
                          <UserCheck className="h-5 w-5" />
                        </div>
                        <h4 className="font-display font-bold text-base text-white">Serviços & Sucesso</h4>
                      </div>
                      
                      <div className="space-y-4">
                        <div className="flex items-start gap-2.5 text-xs sm:text-sm">
                          <Check className="h-4.5 w-4.5 text-[#14CF7B] shrink-0 mt-0.5" />
                          <span className="text-white/80">Implantação profissional dedicada</span>
                        </div>
                        <div className="flex items-start gap-2.5 text-xs sm:text-sm">
                          <Check className="h-4.5 w-4.5 text-[#14CF7B] shrink-0 mt-0.5" />
                          <span className="text-white/80">Treinamento ao vivo para toda a equipe</span>
                        </div>
                        <div className="flex items-start gap-2.5 text-xs sm:text-sm">
                          <Check className="h-4.5 w-4.5 text-[#14CF7B] shrink-0 mt-0.5" />
                          <div>
                            <span className="text-white/80">GRUPO VIP EXCLUSIVO </span>
                            <span className="text-white/80 font-medium">com nosso especialistas</span>
                          </div>
                        </div>
                        <div className="flex items-start gap-2.5 text-xs sm:text-sm">
                          <Check className="h-4.5 w-4.5 text-[#14CF7B] shrink-0 mt-0.5" />
                          <span className="text-white/80">Acesso a estratégias práticas para sua clinicas consultorio</span>
                        </div>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
 
              {/* Card Action */}
              <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-full bg-[#14CF7B]/10 border border-[#14CF7B]/20 flex items-center justify-center text-[#14CF7B] shrink-0 animate-pulse">
                    <Check className="h-6 w-6 stroke-[2.5px]" />
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-white">Diagnostico estratégico prévio incluso</p>
                    <p className="text-xs text-white/60">Analisamos sua operação detalhadamente antes de propor a solução ideal</p>
                  </div>
                </div>
 
                <button 
                  onClick={() => setModalOpen(true)}
                  className="w-full sm:w-auto text-center py-4 px-10 rounded-xl font-bold text-sm bg-brand-orange hover:bg-[#e65c00] text-white shadow-lg shadow-brand-orange/30 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 cursor-pointer uppercase tracking-wider"
                >
                  Falar com um Especialista
                </button>
              </div>
 
            </div>
          </div>

        </div>
      </section>

      {/* SEÇÃO 7.8 - GARANTIA DE 7 DIAS */}
      <section className="py-14 md:py-28 px-5 sm:px-12 bg-white border-b border-gray-200/50">
        <div className="max-w-4xl mx-auto bg-gradient-to-br from-[#F9FBF8] via-white to-[#F3F7F2] rounded-2xl sm:rounded-3xl border border-brand-medium/30 p-5 sm:p-12 md:p-14 relative overflow-hidden shadow-2xl shadow-brand-medium/5">
          
          {/* Subtle background glow/circle patterns */}
          <div className="absolute -top-12 -left-12 w-48 h-48 bg-brand-medium/5 rounded-full pointer-events-none" />
          <div className="absolute -bottom-12 -right-12 w-48 h-48 bg-brand-whatsapp/5 rounded-full pointer-events-none" />
          
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center relative z-10">
            
            {/* Seal / Icon Column (Elegant Warranty Seal) */}
            <div className="md:col-span-5 flex flex-col items-center justify-center text-center">
              <div className="relative group">
                {/* Outer decorative pulsing halo */}
                <div className="absolute -inset-2 rounded-full bg-brand-medium/5 animate-pulse opacity-75 blur-xl" />
                
                {/* Premium User Provided Devzapp Guarantee Seal */}
                <div className="relative w-44 h-44 sm:w-64 sm:h-64 lg:w-72 lg:h-72 flex items-center justify-center overflow-hidden">
                  <img 
                    src="https://minis3.tekcode.store/buckets3/tiago/ChatGPT%20Image%2025%20de%20jun.%20de%202026%2C%2015_59_45.png"
                    alt="Selo de 7 dias de Garantia Incondicional Devzapp"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain scale-100 group-hover:scale-105 duration-500 transition-transform drop-shadow-2xl"
                  />
                </div>
              </div>
              
              <div className="mt-5">
                <span className="text-[11px] font-extrabold text-[#0D9E5D] uppercase tracking-widest bg-brand-medium/5 px-4 py-1.5 rounded-full border border-brand-medium/15">
                  Satisfação ou Reembolso
                </span>
              </div>
            </div>

            {/* Content Column */}
            <div className="md:col-span-7 space-y-6 text-center md:text-left">
              <div className="space-y-3">
                <span className="text-xs font-bold text-brand-medium tracking-wider uppercase">Selo de 7 dias de Garantia Incondicional Devzapp</span>
                <h3 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl text-brand-dark tracking-tight leading-tight">
                  Garantia Incondicional de 7 Dias
                </h3>
              </div>
              
              <p className="text-brand-muted text-sm sm:text-base leading-relaxed">
                Queremos que você tome essa decisão com total segurança e tranquilidade. Use a <strong className="text-brand-dark font-semibold">Devzapp</strong> na rotina da sua clínica por até 7 dias. Se por qualquer motivo você ou sua equipe de recepcionistas acharem que a automação e os fluxos inteligentes não são o que esperavam, nós devolvemos 100% do seu dinheiro.
              </p>

              <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-6 gap-y-3 pt-6 border-t border-gray-200/60">
                <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-brand-dark">
                  <div className="h-5 w-5 rounded-full bg-brand-whatsapp/10 flex items-center justify-center text-brand-whatsapp shrink-0">
                    <Check className="h-3.5 w-3.5 stroke-[3px]" />
                  </div>
                  <span>Reembolso Integral</span>
                </div>
                <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-brand-dark">
                  <div className="h-5 w-5 rounded-full bg-brand-whatsapp/10 flex items-center justify-center text-brand-whatsapp shrink-0">
                    <Check className="h-3.5 w-3.5 stroke-[3px]" />
                  </div>
                  <span>Sem multas ou fidelidade</span>
                </div>
                <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-brand-dark">
                  <div className="h-5 w-5 rounded-full bg-brand-whatsapp/10 flex items-center justify-center text-brand-whatsapp shrink-0">
                    <Check className="h-3.5 w-3.5 stroke-[3px]" />
                  </div>
                  <span>Suporte Humano Dedicado</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>
      <section id="duvidas" className="py-14 md:py-28 px-5 sm:px-12 bg-white">
        <div className="max-w-4xl mx-auto">
          
          <div className="text-center space-y-4 mb-16">
            <span className="text-xs sm:text-sm font-bold text-brand-medium tracking-widest uppercase bg-brand-medium/5 px-3 py-1.5 rounded-md border border-brand-medium/10">
              Dúvidas comuns
            </span>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-brand-dark tracking-tight leading-tight pt-2">
              Respondendo o que você ainda não perguntou
            </h2>
            <p className="text-brand-muted text-sm sm:text-base">
              Esclareça suas principais dúvidas sobre o funcionamento, implantação técnica e segurança do sistema.
            </p>
          </div>

          {/* Expandable Accordions */}
          <div className="space-y-4">
            
            {[
              {
                q: "Minha equipe não é técnica. Vão conseguir usar?",
                a: "Sim. A interface de atendimento para as secretárias e recepcionistas é extremamente limpa, intuitiva e tão simples quanto o próprio WhatsApp Web. Além disso, nosso time treina sua equipe de forma detalhada até estarem 100% seguras, com o processo de capacitação já fazendo parte do escopo Devzapp."
              },
              {
                q: "Preciso trocar meu número de WhatsApp atual?",
                a: "Não necessariamente. Na grande maioria dos casos, migramos com segurança o número telefônico oficial que sua clínica já utiliza para a plataforma da API do WhatsApp Business sem que você perca nenhum contato ou histórico operacional existente."
              },
              {
                q: "E se o paciente quiser falar com uma pessoa de verdade?",
                a: "O bot transfere de forma imediata o atendimento para uma recepcionista humana com apenas um clique. Todo o histórico de conversa com o bot vai junto na tela de atendimento, permitindo que a recepcionista entenda a necessidade do paciente sem que ele tenha que repetir tudo."
              },
              {
                q: "Como fica a questão técnica em relação à LGPD?",
                a: "A segurança é prioridade absoluta. A Devzapp opera em total conformidade jurídica utilizando a API Oficial do WhatsApp Business hospedada em servidores seguros. O canal é criptografado, rastreável e auditável, eliminando o tráfego inseguro de exames e dados de saúde por aparelhos celulares particulares de funcionários."
              },
              {
                q: "Funciona para um consultório com médico solo ou apenas clínicas de grande porte?",
                a: "Funciona perfeitamente para ambos os cenários. Um médico em consultório solo ganha produtividade e tempo de volta ao automatizar confirmações e agendamentos básicos. Já uma rede ou clínica com múltiplos médicos ganha escala de atendimento unificado, métricas de gestão e controle centralizado."
              },
              {
                q: "Quanto tempo leva para implementar e começar a rodar?",
                a: "A maioria das clínicas e consultórios médicos começa a operar na plataforma em um intervalo de 24 a 48 horas úteis após o diagnóstico. Cenários mais complexos (como múltiplas unidades de laboratório ou integrações profundas com ERPs de terceiros) podem levar de 3 a 7 dias."
              }
            ].map((faq, index) => {
              const isOpen = faqOpenIndex === index;
              return (
                <div 
                  key={index}
                  className="border border-gray-200/80 rounded-2xl overflow-hidden transition-all duration-300"
                >
                  <button
                    onClick={() => toggleFaq(index)}
                    className="w-full text-left px-4.5 py-4 bg-brand-light flex items-center justify-between font-bold text-sm sm:text-base text-brand-dark focus:outline-none cursor-pointer hover:bg-gray-100/50"
                  >
                    <span>{faq.q}</span>
                    {isOpen ? (
                      <ChevronUp className="h-5 w-5 text-brand-medium flex-shrink-0" />
                    ) : (
                      <ChevronDown className="h-5 w-5 text-brand-muted flex-shrink-0" />
                    )}
                  </button>
                  
                  {isOpen && (
                    <div className="px-4.5 py-4 bg-white text-xs sm:text-sm text-brand-muted leading-relaxed border-t border-gray-100 animate-in fade-in slide-in-from-top-1 duration-200">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}

          </div>
        </div>
      </section>

      {/* SEÇÃO 9 - CTA FINAL (Fundo verde degradê) */}
      <section className="py-14 md:py-28 px-5 sm:px-12 relative overflow-hidden">
        
        {/* Background gradient from deep dark green to lighter forest green */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#052118] via-[#0D3D2E] to-[#135c42]" />
        
        {/* Light sparkles mimicking connection node */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-whatsapp rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-brand-orange rounded-full blur-3xl" />
        </div>

        <div className="max-w-4xl mx-auto text-center relative z-10 space-y-8 text-white">
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl leading-tight tracking-tight">
            Pronto para parar de perder paciente por falta de resposta?
          </h2>
          <p className="text-white/80 text-base sm:text-lg lg:text-xl max-w-2xl mx-auto leading-relaxed">
            Fale com um consultor Devzapp agora mesmo. Sem enrolação ou pitch comercial agressivo: apenas uma conversa real sobre as necessidades de atendimento da sua clínica.
          </p>

          <div className="flex flex-col items-center space-y-4 pt-4">
            <button 
              onClick={() => setModalOpen(true)}
              className="cta-whatsapp bg-[#25D366] hover:bg-[#20ba59] text-brand-dark font-display font-extrabold text-base sm:text-lg px-8 py-4.5 rounded-2xl flex items-center gap-3 transition-all duration-200 shadow-xl cursor-pointer"
            >
              <MessageSquare className="h-5.5 w-5.5 fill-current" /> Falar com um consultor agora
            </button>
            
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-white/60 text-xs sm:text-sm font-medium">
              <span className="flex items-center gap-1.5">🔒 Sem compromisso</span>
              <span>•</span>
              <span className="flex items-center gap-1.5">🟢 Diagnóstico gratuito</span>
              <span>•</span>
              <span className="flex items-center gap-1.5">⚡ Resposta em minutos</span>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#05110B] text-white/70 py-10 px-5 sm:px-12 border-t border-white/5">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-col items-center md:items-start space-y-2">
            <a href="#hero" className="flex items-center gap-1 group">
              <span className="font-sans font-extrabold text-lg sm:text-xl tracking-tight text-[#EBE9E4] transition-opacity group-hover:opacity-90">
                dev
              </span>
              <svg 
                className="h-5 w-5 sm:h-5.5 sm:w-5.5 shrink-0 transition-transform group-hover:scale-105 duration-300" 
                viewBox="0 0 100 100" 
                fill="none" 
                xmlns="http://www.w3.org/2000/svg"
              >
                <path 
                  d="M30 32h40L42 50h16L30 68h40L48 50H32z" 
                  fill="#14CF7B" 
                />
              </svg>
              <span className="font-sans font-extrabold text-lg sm:text-xl tracking-tight text-[#EBE9E4] transition-opacity group-hover:opacity-90">
                app.
              </span>
            </a>
            <p className="text-xs text-white/50">
              © 2025 Devzapp · Atendimento inteligente para a área da saúde.
            </p>
          </div>

          <div className="flex flex-col items-center md:items-end space-y-2 text-center md:text-right">
            <span className="text-xs font-semibold text-brand-whatsapp tracking-wider bg-emerald-950/60 px-3 py-1 rounded-full border border-emerald-900/40">
              API Oficial WhatsApp Business
            </span>
            <span className="text-[11px] text-white/40 block">
              🔒 Totalmente em conformidade com as normas e exigências da LGPD.
            </span>
          </div>
        </div>
      </footer>

      {/* DEMO / DIAGNOSTIC MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 bg-brand-dark/80 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl sm:rounded-3xl max-w-lg w-full p-5 sm:p-8 shadow-2xl relative border border-gray-100 animate-in zoom-in-95 duration-200 my-auto max-h-[90vh] overflow-y-auto">
            
            <button 
              onClick={() => {
                setModalOpen(false);
                setFormSubmitted(false);
              }}
              className="absolute top-5 right-5 text-brand-muted hover:text-brand-dark p-1.5 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
              aria-label="Fechar"
            >
              <X className="h-5 w-5" />
            </button>

            {!formSubmitted ? (
              <div className="space-y-6">
                <div>
                  <h3 className="font-display font-extrabold text-xl sm:text-2xl text-brand-dark">
                    Agende seu Diagnóstico Gratuito
                  </h3>
                  <p className="text-brand-muted text-xs sm:text-sm mt-1">
                    Insira seus dados abaixo. Nosso consultor avaliará os fluxos da sua clínica e agendará a demonstração no seu WhatsApp.
                  </p>
                </div>

                <form onSubmit={handleFormSubmit} className="space-y-4">
                  <div>
                    <label htmlFor="nome" className="block text-xs font-bold uppercase tracking-wider text-brand-dark mb-1">
                      Seu Nome Completo *
                    </label>
                    <input 
                      type="text" 
                      id="nome"
                      name="nome"
                      required
                      value={formData.nome}
                      onChange={handleInputChange}
                      placeholder="Ex: Dr. Paulo Mendes" 
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-medium/50 focus:border-brand-medium"
                    />
                  </div>

                  <div>
                    <label htmlFor="cargo" className="block text-xs font-bold uppercase tracking-wider text-brand-dark mb-1">
                      Qual o seu cargo? *
                    </label>
                    <select 
                      id="cargo"
                      name="cargo"
                      required
                      value={formData.cargo}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-medium/50 focus:border-brand-medium text-brand-dark"
                    >
                      <option value="">Selecione seu cargo...</option>
                      <option value="Médico(a) / Dentista">Médico(a) / Dentista / Profissional de Saúde</option>
                      <option value="Gestor(a) / Administrador(a)">Gestor(a) / Administrador(a)</option>
                      <option value="Recepcionista / Secretária(o)">Recepcionista / Secretária(o)</option>
                      <option value="Sócio(a) / Proprietário(a)">Sócio(a) / Proprietário(a)</option>
                      <option value="Outro">Outro</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="clinica" className="block text-xs font-bold uppercase tracking-wider text-brand-dark mb-1">
                        Nome da Clínica *
                      </label>
                      <input 
                        type="text" 
                        id="clinica"
                        name="clinica"
                        required
                        value={formData.clinica}
                        onChange={handleInputChange}
                        placeholder="Ex: Clínica Dermatológica Luz" 
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-medium/50 focus:border-brand-medium"
                      />
                    </div>
                    <div>
                      <label htmlFor="especialidade" className="block text-xs font-bold uppercase tracking-wider text-brand-dark mb-1">
                        Especialidade
                      </label>
                      <input 
                        type="text" 
                        id="especialidade"
                        name="especialidade"
                        value={formData.especialidade}
                        onChange={handleInputChange}
                        placeholder="Ex: Dermatologia, Odonto..." 
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-medium/50 focus:border-brand-medium"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="whatsapp" className="block text-xs font-bold uppercase tracking-wider text-brand-dark mb-1">
                      WhatsApp para Contato *
                    </label>
                    <input 
                      type="tel" 
                      id="whatsapp"
                      name="whatsapp"
                      required
                      value={formData.whatsapp}
                      onChange={handlePhoneChange}
                      placeholder="(11) 99999-9999" 
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-medium/50 focus:border-brand-medium font-mono"
                    />
                  </div>

                  <div>
                    <label htmlFor="dorPrincipal" className="block text-xs font-bold uppercase tracking-wider text-brand-dark mb-1">
                      Qual o maior desafio no WhatsApp hoje?
                    </label>
                    <select 
                      id="dorPrincipal"
                      name="dorPrincipal"
                      value={formData.dorPrincipal}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-medium/50 focus:border-brand-medium"
                    >
                      <option value="">Selecione uma opção...</option>
                      <option value="Recepcionista sobrecarregada / demora no retorno">Recepcionista sobrecarregada / lentidão no retorno</option>
                      <option value="No-show e esquecimento de consultas">No-show alto e esquecimento de consultas</option>
                      <option value="Insegurança em relação à LGPD / envio de exames">Insegurança em relação à LGPD / envio de exames</option>
                      <option value="Vários celulares pessoais na mão da equipe">Vários celulares pessoais na mão da equipe</option>
                      <option value="Outro problema / todos acima">Outro / Todos acima</option>
                    </select>
                  </div>

                  <button 
                    type="submit"
                    className="w-full mt-2 bg-brand-orange text-white text-sm font-bold py-4 rounded-xl shadow-lg hover:bg-brand-orange/90 transition-colors cursor-pointer flex items-center justify-center gap-2"
                  >
                    Confirmar e Falar no WhatsApp <ArrowRight className="h-4.5 w-4.5" />
                  </button>
                </form>
              </div>
            ) : (
              <div className="py-12 text-center space-y-4">
                <div className="h-16 w-16 bg-brand-whatsapp/10 text-brand-whatsapp rounded-full flex items-center justify-center mx-auto shadow-md">
                  <CheckCircle2 className="h-10 w-10" />
                </div>
                <h3 className="font-display font-extrabold text-2xl text-brand-dark">
                  Dados enviados com sucesso!
                </h3>
                <p className="text-brand-muted text-sm max-w-sm mx-auto">
                  Estamos abrindo uma conversa direta com nosso consultor especializado no seu WhatsApp para fornecer o diagnóstico gratuito...
                </p>
                <div className="flex items-center justify-center space-x-2 text-xs text-brand-muted pt-2 font-medium">
                  <span className="inline-block h-2 w-2 rounded-full bg-brand-whatsapp animate-ping" />
                  <span>Redirecionando em instantes...</span>
                </div>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
