import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  ChevronRight, 
  ChevronLeft, 
  CheckCircle, 
  AlertTriangle, 
  TrendingDown, 
  Sparkles, 
  Zap, 
  Activity,
  DollarSign,
  User,
  Phone,
  Mail,
  Lock,
  MessageSquare,
  Clock,
  ArrowRight,
  Workflow
} from "lucide-react";
import { saveDiagnosisLead } from "../lib/supabase";
import logoDevfunil from "../assets/images/logo-devzapp.svg";

interface Option {
  text: string;
  score: number; // impact on leakage (0 = great, 3 = critical)
  feedback: string;
}

interface Question {
  id: number;
  text: string;
  subtitle: string;
  options: Option[];
}

interface ClinicaDiagnosticoProps {
  onCtaClick: () => void;
  onNavigateHome: () => void;
  customQuestions?: any[];
  customTitle?: string;
  customSubtitle?: string;
  customAutomations?: any[];
  slug?: string;
  niche?: string;
  seoTitle?: string;
  seoDescription?: string;
}

export default function ClinicaDiagnostico({ 
  onCtaClick, 
  onNavigateHome,
  customQuestions,
  customTitle,
  customSubtitle,
  customAutomations,
  slug,
  niche,
  seoTitle,
  seoDescription
}: ClinicaDiagnosticoProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  
  // Lead info state
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [isSubmittingLead, setIsSubmittingLead] = useState(false);
  const [showContactForm, setShowContactForm] = useState(false);
  
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisText, setAnalysisText] = useState("");
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    const resolvedTitle = seoTitle || customTitle || `Diagnóstico ${niche || "DevZapp"}`;
    const resolvedDescription = seoDescription || customSubtitle || "Diagnóstico personalizado para melhorar seu funil de WhatsApp.";

    document.title = resolvedTitle;

    let descriptionMeta = document.querySelector('meta[name="description"]') as HTMLMetaElement | null;
    if (!descriptionMeta) {
      descriptionMeta = document.createElement("meta");
      descriptionMeta.setAttribute("name", "description");
      document.head.appendChild(descriptionMeta);
    }
    descriptionMeta.setAttribute("content", resolvedDescription);
  }, [seoTitle, seoDescription, customTitle, customSubtitle, niche]);

  // Determine if this is a health-focused niche to adjust vocabulary
  const nicheLower = (niche || slug || "").toLowerCase() || (customTitle || "").toLowerCase();
  const isHealth = !nicheLower ? true : (
    nicheLower.includes("clin") || 
    nicheLower.includes("odont") || 
    nicheLower.includes("dent") || 
    nicheLower.includes("psic") || 
    nicheLower.includes("nutr") || 
    nicheLower.includes("derm") || 
    nicheLower.includes("saud") || 
    nicheLower.includes("estet") || 
    nicheLower.includes("fisi") || 
    nicheLower.includes("medic") ||
    nicheLower.includes("terap") ||
    nicheLower.includes("pediatr") ||
    nicheLower.includes("doctor") ||
    nicheLower.includes("médic")
  );

  const termClinica = isHealth ? "sua clínica" : "seu negócio";
  const termClinicaCapital = isHealth ? "Clínica" : "Negócio";
  const termPaciente = isHealth ? "paciente" : "cliente";
  const termPacientes = isHealth ? "pacientes" : "clientes";
  const termPacientesCapital = isHealth ? "Pacientes" : "Clientes";
  const termConsultorio = isHealth ? "consultório" : "escritório/negócio";
  const termMedico = isHealth ? "médico" : "atendente";
  const termFemininoClinico = isHealth ? "clínica" : "comercial";
  const termClinicoCapital = isHealth ? "Clínico" : "Comercial";

  const prepDaClinica = isHealth ? "da sua clínica" : "do seu negócio";
  const prepNaClinica = isHealth ? "na sua clínica" : "no seu negócio";
  const prepAClinica = isHealth ? "à sua clínica" : "ao seu negócio";
  const prepParaAClinica = isHealth ? "para a sua clínica" : "para o seu negócio";

  const defaultQuestions: Question[] = [
    {
      id: 1,
      text: "Qual é a especialidade ou principal nicho da sua clínica?",
      subtitle: "Isso ajuda a calibrar a estimativa de volume médio de pacientes.",
      options: [
        { text: "Odontologia / Ortodontia", score: 1, feedback: "Fluxo alto de agendamentos e retornos constantes." },
        { text: "Estética / Dermatologia / Cirurgia Plástica", score: 2, feedback: "Alto valor de lead (LTV), necessita de resposta imediata." },
        { text: "Psicologia / Nutrição / Terapias", score: 1, feedback: "Necessidade alta de recorrência e redução de faltas." },
        { text: "Medicina Geral / Clínicas Multidisciplinares", score: 2, feedback: "Grande volume diário que sobrecarrega a recepção física." },
        { text: "Outros nichos de saúde", score: 1, feedback: "Atendimento focado em conversão e retenção." }
      ]
    },
    {
      id: 2,
      text: "Como é realizado o primeiro contato com os pacientes interessados?",
      subtitle: "O canal de entrada determina a velocidade de resposta necessária.",
      options: [
        { text: "Uma atendente responde individualmente e de forma manual no WhatsApp", score: 3, feedback: "Gargalo físico imediato. Respostas demoradas geram desistência silenciosa em minutos." },
        { text: "Temos um robô simples (chatbot), mas que não agenda ou direciona bem", score: 2, feedback: "Robôs frios e que travam aumentam a taxa de rejeição do paciente." },
        { text: "Quase não recebemos contatos no WhatsApp, dependemos mais de site ou telefone", score: 1, feedback: "Potencial subaproveitado. Atualmente 90% dos pacientes preferem agendar por texto." },
        { text: "Usamos uma plataforma integrada moderna que atende múltiplos profissionais", score: 0, feedback: "Excelente. Estrutura madura de atendimento." }
      ]
    },
    {
      id: 3,
      text: "Qual é o maior gargalo perceptível no atendimento atual via WhatsApp?",
      subtitle: "Identifique onde você sente que mais perde oportunidades.",
      options: [
        { text: "Demora na primeira resposta (pacientes desistem e mandam mensagem para o concorrente)", score: 3, feedback: "A velocidade é o fator #1 para agendar. Quem responde em menos de 5 min fecha 80% mais." },
        { text: "Falta de follow-up ativo (esquecemos de chamar quem pediu informações mas sumiu)", score: 3, feedback: "O dinheiro está no acompanhamento. 60% das vendas exigem pelo menos 4 contatos adicionais." },
        { text: "Pacientes perguntam preço / se aceita convênio e somem quando respondemos", score: 2, feedback: "Falta de funil e roteiro adaptativo automatizado para elevar a percepção de valor." },
        { text: "O processo de agendamento é manual e toma muito tempo de conversação", score: 2, feedback: "Perda de produtividade da equipe com burocracia básica que deveria ser self-service." }
      ]
    },
    {
      id: 4,
      text: "Em média, de cada 10 novos contatos no WhatsApp, quantos agendam e comparecem?",
      subtitle: "Este dado define sua taxa de eficiência comercial atual.",
      options: [
        { text: "Menos de 2 contatos (Taxa de conversão inferior a 20%)", score: 3, feedback: "Conversão muito baixa. Altíssimo vazamento de receita em campanhas e anúncios pagos." },
        { text: "Entre 2 e 4 contatos (Taxa de conversão de 20% a 40%)", score: 2, feedback: "Média de mercado para clínicas desestruturadas. Há enorme margem para dobrar o faturamento." },
        { text: "Entre 5 e 7 contatos (Taxa de conversão de 50% a 70%)", score: 1, feedback: "Bom desempenho. Mas ainda há espaço para fidelização e lógicas de remarketing ativo." },
        { text: "8 ou mais contatos (Taxa de conversão excepcional)", score: 0, feedback: "Excelente performance comercial. O foco deve ser automação operacional e escala." }
      ]
    },
    {
      id: 5,
      text: "Sua clínica realiza campanhas ativas para recuperar faltas e agendar retornos?",
      subtitle: "Atendimento ativo de repatriação gera receita imediata sem custo de anúncio.",
      options: [
        { text: "Nunca fazemos por falta de tempo, listas de controle ou ferramenta adequada", score: 3, feedback: "Sua base de pacientes antigos é uma mina de ouro inexplorada, gerando perda silenciosa de LTV." },
        { text: "Raramente enviamos mensagens em datas festivas de forma manual", score: 2, feedback: "Contatos esporádicos e sem estratégia comercial têm baixíssima eficácia de conversão." },
        { text: "Fazemos campanhas ocasionais de forma manual exportando planilhas", score: 2, feedback: "Esforço manual massivo e inconsistente. Difícil de manter a longo prazo sob rotina corrida." },
        { text: "Sim, temos um sistema automatizado que gerencia os alertas de retorno", score: 0, feedback: "Parabéns! Essa é a engrenagem definitiva para manter a agenda sempre ocupada." }
      ]
    },
    {
      id: 6,
      text: "Quantos profissionais atendem na sua clínica atualmente?",
      subtitle: "Isso dimensiona a escala física dos seus gargalos de organização.",
      options: [
        { text: "Apenas 1 profissional (Atendimento individual)", score: 1, feedback: "Tempo limitado. Automatizar o WhatsApp é vital para focar 100% no paciente físico." },
        { text: "De 2 a 5 profissionais de saúde", score: 2, feedback: "Coordenação crítica. Centralizar agendas e evitar conflitos de horários vira desafio." },
        { text: "De 6 a 15 profissionais de saúde", score: 3, feedback: "Estrutura robusta. A automação evita o caos administrativo e reduz equipe de recepção." },
        { text: "Mais de 15 profissionais (Estrutura de grande porte)", score: 3, feedback: "Escala massiva. Perda de 5% em eficiência representa centenas de milhares de reais ao ano." }
      ]
    }
  ];

  const questions: Question[] = (customQuestions || defaultQuestions) as Question[];

  const handleSelectOption = (optionIndex: number) => {
    const updatedAnswers = [...answers];
    updatedAnswers[currentStep] = optionIndex;
    setAnswers(updatedAnswers);

    // Auto-advance with visual cue delay (350ms)
    setTimeout(() => {
      if (currentStep < questions.length - 1) {
        setCurrentStep(currentStep + 1);
      } else {
        setShowContactForm(true);
      }
    }, 350);
  };

  const handlePrev = () => {
    if (showContactForm) {
      setShowContactForm(false);
    } else if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const executeLeadSubmissionAndAnalysis = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !email.trim()) return;

    setIsSubmittingLead(true);

    try {
      // Calculate output metrics to save to Supabase
      const totalScore = answers.reduce((acc, currentVal, idx) => {
        const option = questions[idx].options[currentVal];
        return acc + (option ? option.score : 0);
      }, 0);

      const calculatedData = calculateResultMetrics();

      const leadPayload = {
        name,
        phone,
        email,
        specialty: questions[0].options[answers[0] || 0]?.text || "Não especificado",
        score: totalScore,
        lost_revenue: calculatedData.estimatedLostRevenue,
        answers: answers.reduce((acc, selectedOptIndex, questionIndex) => {
          acc[`q_${questions[questionIndex].id}_${questions[questionIndex].text}`] = 
            questions[questionIndex].options[selectedOptIndex]?.text || "";
          return acc;
        }, {} as Record<string, string>),
        origin_page: window.location.href
      };

      // Save to Supabase (with fallback to localStorage)
      await saveDiagnosisLead(leadPayload);
    } catch (err) {
      console.error("Erro interno ao enviar lead para o banco:", err);
    }

    setIsSubmittingLead(false);
    setIsAnalyzing(true);
    triggerAnalysisSimulation();
  };

  const triggerAnalysisSimulation = () => {
    const stepsText = [
      "Iniciando varredura de dados dos pacientes...",
      "Processando padrões de atraso na primeira resposta...",
      "Calculando receita perdida estimada com leads frios...",
      "Cruzando dados com métricas de conversão e tamanho de equipe...",
      "Gerando diagnóstico estratégico personalizado..."
    ];

    let currentAnalysisIndex = 0;
    setAnalysisText(stepsText[0]);

    const interval = setInterval(() => {
      currentAnalysisIndex++;
      if (currentAnalysisIndex < stepsText.length) {
        setAnalysisText(stepsText[currentAnalysisIndex]);
      } else {
        clearInterval(interval);
        setIsAnalyzing(false);
        setShowResults(true);
      }
    }, 1000);
  };

  // Diagnostic calculations
  const calculateResultMetrics = () => {
    // Total max potential points based on selected option scores
    const totalScore = answers.reduce((acc, currentVal, index) => {
      const option = questions[index]?.options[currentVal];
      return acc + (option ? option.score : 0);
    }, 0);

    // Calculate maximum available score of this quiz dynamically instead of hardcoding 15
    const maxPotentialScore = questions.reduce((acc, q) => {
      const maxScoreForQ = q.options && q.options.length > 0
        ? Math.max(...q.options.map(o => o.score || 0))
        : 3;
      return acc + maxScoreForQ;
    }, 0) || 15;

    // Health index: 100% down to 20%
    const healthPercentage = Math.max(20, Math.round(100 - (totalScore / maxPotentialScore) * 80));

    // Dynamic lost revenue calculations by checking the intent of each question
    let specialtyIndex = 0;
    let clinicSizeIndex = 0;
    let closingIndex = 0;

    questions.forEach((q, index) => {
      const qTextLower = q.text.toLowerCase();
      const ansIdx = answers[index];
      if (ansIdx === undefined) return;

      if (qTextLower.includes("especialidade") || qTextLower.includes("nicho") || qTextLower.includes("área") || qTextLower.includes("ramo") || qTextLower.includes("principal")) {
        specialtyIndex = ansIdx;
      } else if (qTextLower.includes("equipe") || qTextLower.includes("profissionais") || qTextLower.includes("atendem") || qTextLower.includes("tamanho") || qTextLower.includes("funcionários") || qTextLower.includes("atendentes")) {
        clinicSizeIndex = ansIdx;
      } else if (qTextLower.includes("quantos agendam") || qTextLower.includes("conversão") || qTextLower.includes("fecham") || qTextLower.includes("fechamento") || qTextLower.includes("compara") || qTextLower.includes("quantidade de contato")) {
        closingIndex = ansIdx;
      }
    });

    // Smart fallbacks if some values are missing for dynamic generated pages (questions < 6)
    if (questions.length < 6) {
      if (clinicSizeIndex === 0) clinicSizeIndex = 1; // Default medium volume leads
      if (closingIndex === 0) closingIndex = 1; // Default moderate closing
    }

    // Determine custom ticket based on Niche
    const nicheText = (niche || slug || "").toLowerCase() || (customTitle || "").toLowerCase();
    let baseTicket = 250;
    if (nicheText.includes("odonto") || nicheText.includes("dente") || nicheText.includes("dent")) {
      baseTicket = 300;
    } else if (nicheText.includes("estet") || nicheText.includes("derm") || nicheText.includes("plastic") || nicheText.includes("cirurg")) {
      baseTicket = 500;
    } else if (nicheText.includes("psic") || nicheText.includes("terap") || nicheText.includes("mental")) {
      baseTicket = 200;
    } else if (nicheText.includes("nutr") || nicheText.includes("diet") || nicheText.includes("emagrece")) {
      baseTicket = 250;
    } else if (nicheText.includes("advog") || nicheText.includes("direit") || nicheText.includes("jurid")) {
      baseTicket = 500;
    } else if (nicheText.includes("imobil") || nicheText.includes("corret") || nicheText.includes("casa")) {
      baseTicket = 1000;
    } else if (nicheText.includes("agenc") || nicheText.includes("marketing") || nicheText.includes("softw")) {
      baseTicket = 600;
    }

    // Default specialized health clinical quiz multiplier
    if (questions.length >= 6 && specialtyIndex === 1) {
      baseTicket = 450;
    }
    
    let avgLeadsPerMonth = 150;
    if (clinicSizeIndex === 1) avgLeadsPerMonth = 400;
    if (clinicSizeIndex === 2) avgLeadsPerMonth = 950;
    if (clinicSizeIndex === 3) avgLeadsPerMonth = 1800;

    let closingProgress = 0.4; // Average closed ratio out of 10
    if (closingIndex === 0) closingProgress = 0.15;
    if (closingIndex === 1) closingProgress = 0.30;
    if (closingIndex === 2) closingProgress = 0.60;
    if (closingIndex === 3) closingProgress = 0.85;

    // Estimate lost leads
    const targetClosing = 0.75; // Optimal closing with DevZapp
    const lostLeadsRate = Math.max(0, targetClosing - closingProgress);
    const lostPatients = Math.round(avgLeadsPerMonth * lostLeadsRate);
    const estimatedLostRevenue = lostPatients * baseTicket;

    let alertLevel: "CRITICO" | "MODERADO" | "OTIMO" = "MODERADO";
    let alertColor = "text-yellow-600 bg-yellow-50 border-yellow-200";
    let alertText = "Risco Moderado: Há gargalos visíveis impedindo sua aceleração.";

    if (healthPercentage < 55) {
      alertLevel = "CRITICO";
      alertColor = "text-red-600 bg-red-50 border-red-200";
      alertText = `Alerta Vermelho: Perda crítica de ${termPacientes} ocorrendo de forma contínua no WhatsApp.`;
    } else if (healthPercentage >= 80) {
      alertLevel = "OTIMO";
      alertColor = "text-emerald-600 bg-emerald-50 border-emerald-200";
      alertText = "Excelente: Sua operação está madura, mas podemos escalar e automatizar rotinas repetitivas.";
    }

    // Capture actionable feedbacks
    const actionableFeedbacks: string[] = [];
    answers.forEach((ansIdx, qIdx) => {
      const option = questions[qIdx].options[ansIdx];
      if (option && option.score >= 2) {
        actionableFeedbacks.push(option.feedback);
      }
    });

    if (actionableFeedbacks.length === 0) {
      actionableFeedbacks.push("Sua operação é altamente estruturada. O foco atual deve ser otimização de campanhas de remarketing automatizado em massa e melhorias nos tempos de aprovação médica.");
    }

    return {
      healthPercentage,
      estimatedLostRevenue,
      lostPatients,
      alertLevel,
      alertColor,
      alertText,
      feedbacks: actionableFeedbacks.slice(0, 3)
    };
  };

  const metrics = showResults ? calculateResultMetrics() : null;
  const whatsappPhone = "5511969695803";
  const whatsappMessage = `Olá tenho uma ${slug || niche || "clínica"} e quero saber mais sobre o DevFunil`;
  const whatsappHref = `https://wa.me/${whatsappPhone}?text=${encodeURIComponent(whatsappMessage)}`;

  return (
    <div className="relative min-h-screen bg-slate-50/60 pb-20 pt-10 font-sans">
      {/* Background patterns */}
      <div className="absolute top-0 right-0 -z-10 h-[500px] w-full bg-gradient-to-b from-emerald-50/50 via-white to-transparent" />
      
      {/* Container header simplified */}
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="flex items-center justify-between border-b border-gray-100 pb-6 mb-10">
          <div className="flex items-center gap-2 cursor-pointer" onClick={onNavigateHome}>
            <div className="flex h-10 items-center justify-center rounded-xl bg-slate-900 px-3.5 py-2 shadow-sm">
              <img
                src={logoDevfunil}
                alt="DevFunil Logo"
                className="h-5 sm:h-6 w-auto object-contain"
              />
            </div>
          </div>
          <button 
            onClick={onNavigateHome}
            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs sm:text-sm font-semibold text-gray-600 transition shadow-sm hover:bg-gray-50 active:scale-95"
          >
            <ChevronLeft className="h-4 w-4" />
            Voltar ao site
          </button>
        </div>

        <AnimatePresence mode="wait">
          {!isAnalyzing && !showResults && !showContactForm && (
            <motion.div
              key="quiz-screen"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
            >
              <div className="text-center mb-8 max-w-2xl mx-auto">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-800 mb-3">
                  <Activity className="h-3.5 w-3.5" />
                  Diagnóstico {termClinicoCapital} de WhatsApp
                </span>
                <h1 className="font-display text-2.5xl sm:text-3.5xl font-extrabold tracking-tight text-gray-900">
                  {customTitle || `Verifique os Gargalos do Atendimento em ${niche || "Clínicas"}`}
                </h1>
                <p className="mt-3 text-sm sm:text-base text-gray-400 leading-relaxed">
                  {customSubtitle || "Responda de forma rápida. Selecione a opção correspondente para ir automaticamente para a próxima pergunta."}
                </p>
              </div>

              {/* Progress Bar */}
              <div className="mb-8 rounded-2xl bg-white p-5 border border-gray-100 shadow-sm animate-fade-in">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs sm:text-sm font-bold text-gray-800">
                    Questão {currentStep + 1} de {questions.length}
                  </span>
                  <span className="text-xs sm:text-sm font-extrabold text-emerald-600">
                    {Math.round((currentStep / questions.length) * 100)}% Concluído
                  </span>
                </div>
                <div className="h-3 w-full rounded-full bg-gray-100 overflow-hidden">
                  <motion.div 
                    className="h-full bg-brand-green" 
                    initial={{ width: 0 }}
                    animate={{ width: `${(currentStep / questions.length) * 100}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              </div>

              {/* Question Card */}
              <div className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-xl shadow-slate-100/50 mb-6">
                <p className="text-xs font-semibold text-emerald-600 uppercase tracking-widest mb-2 flex items-center gap-1">
                  <Sparkles className="h-3.5 w-3.5" /> Questão {questions[currentStep].id}
                </p>
                <h2 className="font-display text-lg sm:text-xl font-bold text-gray-900 mb-1 leading-snug">
                  {questions[currentStep].text}
                </h2>
                <p className="text-sm text-gray-400 mb-6 font-medium">
                  {questions[currentStep].subtitle}
                </p>

                <div className="space-y-3">
                  {questions[currentStep].options.map((opt, idx) => {
                    const isSelected = answers[currentStep] === idx;
                    return (
                      <button
                        key={idx}
                        onClick={() => handleSelectOption(idx)}
                        className={`w-full text-left p-4.5 rounded-2xl border text-sm sm:text-base transition-all duration-300 flex items-start gap-4 relative overflow-hidden ${
                          isSelected 
                            ? "border-emerald-500 bg-emerald-50/30 text-emerald-950 font-semibold ring-2 ring-emerald-50/60" 
                            : "border-gray-100 hover:border-gray-200 bg-white text-gray-700 hover:bg-gray-50/50"
                        }`}
                      >
                        <div className={`mt-0.5 flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-full border transition-all ${
                          isSelected 
                            ? "border-brand-green bg-brand-green text-white" 
                            : "border-gray-300 text-transparent"
                        }`}>
                          <CheckCircle className="h-4 w-4" />
                        </div>
                        <span className="flex-1 leading-snug">{opt.text}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Navigation back buttons */}
              <div className="flex items-center justify-between">
                <button
                  onClick={handlePrev}
                  disabled={currentStep === 0}
                  className={`inline-flex items-center gap-1.5 rounded-2xl px-5 py-3 font-semibold text-sm transition-all shadow-sm ${
                    currentStep === 0 
                      ? "text-gray-300 bg-gray-50 cursor-not-allowed border border-gray-100" 
                      : "text-gray-600 bg-white border border-gray-200 hover:bg-gray-50 active:scale-95"
                  }`}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Voltar
                </button>
                <span className="text-xs text-gray-400 font-medium">A seleção avança automaticamente</span>
              </div>
            </motion.div>
          )}

          {/* Contact capture screen */}
          {!isAnalyzing && !showResults && showContactForm && (
            <motion.div
              key="contact-screen"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.3 }}
              className="max-w-xl mx-auto"
            >
              <div className="text-center mb-8">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-800 mb-3">
                  <Lock className="h-3.5 w-3.5" />
                  Ambiente Seguro
                </span>
                <h2 className="font-display text-2.5xl font-extrabold text-slate-800 tracking-tight">
                  Quase Pronto!
                </h2>
                <p className="text-sm text-gray-400 mt-2 leading-relaxed">
                  Para processarmos o diagnóstico detalhado e o cálculo de receita perdida {prepDaClinica}, insira seus dados abaixo:
                </p>
              </div>

              <form onSubmit={executeLeadSubmissionAndAnalysis} className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-xl shadow-slate-100">
                <div className="space-y-4 mb-6">
                  
                  {/* Name Input */}
                  <div>
                    <label htmlFor="name-input" className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                      Seu Nome Completo
                    </label>
                    <div className="relative">
                      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-gray-400">
                        <User className="h-5 w-5" />
                      </div>
                      <input
                        id="name-input"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder={isHealth ? "Ex: Dra. Ana Silva" : "Ex: Ana Silva"}
                        className="w-full rounded-2xl border border-gray-200 bg-white py-3.5 pl-11 pr-4 text-sm text-slate-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-medium"
                      />
                    </div>
                  </div>

                  {/* Phone Input */}
                  <div>
                    <label htmlFor="phone-input" className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                      Seu WhatsApp (com DDD)
                    </label>
                    <div className="relative">
                      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-gray-400">
                        <Phone className="h-5 w-5" />
                      </div>
                      <input
                        id="phone-input"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="Ex: (11) 99999-9999"
                        className="w-full rounded-2xl border border-gray-200 bg-white py-3.5 pl-11 pr-4 text-sm text-slate-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-medium"
                      />
                    </div>
                  </div>

                  {/* Email Input */}
                  <div>
                    <label htmlFor="email-input" className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                      Seu E-mail Profissional
                    </label>
                    <div className="relative">
                      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-gray-400">
                        <Mail className="h-5 w-5" />
                      </div>
                      <input
                        id="email-input"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={isHealth ? "Ex: ana.silva@clinic.com.br" : "Ex: ana.silva@empresa.com.br"}
                        className="w-full rounded-2xl border border-gray-200 bg-white py-3.5 pl-11 pr-4 text-sm text-slate-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-medium"
                      />
                    </div>
                  </div>

                </div>

                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={handlePrev}
                    className="inline-flex items-center justify-center gap-1 rounded-2xl border border-gray-100 bg-white px-4 py-3.5 font-semibold text-sm text-gray-600 shadow-sm hover:bg-gray-50 active:scale-95 transition"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Perguntas
                  </button>

                  <button
                    type="submit"
                    disabled={isSubmittingLead || !name.trim() || !phone.trim() || !email.trim()}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-brand-green px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-brand-green/20 hover:bg-brand-green-dark hover:scale-102 active:scale-98 transition disabled:bg-emerald-300 disabled:pointer-events-none"
                  >
                    {isSubmittingLead ? "Salvando informações..." : "Calcular Diagnóstico"}
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </form>

              <p className="text-center text-[11px] text-gray-400 mt-4 leading-relaxed max-w-sm mx-auto">
                Ao clicar em "Calcular Diagnóstico" você receberá as dicas baseadas no seu preenchimento. Respeitamos suas informações e não fazemos spam.
              </p>
            </motion.div>
          )}

          {isAnalyzing && (
            <motion.div
              key="analyzing-screen"
              className="flex flex-col items-center justify-center bg-white rounded-3xl border border-gray-100 p-8 sm:p-14 shadow-xl text-center min-h-[460px]"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
            >
              <div className="relative mb-8 h-20 w-20 flex items-center justify-center">
                <div className="absolute inset-0 rounded-full border-4 border-emerald-100" />
                <div className="absolute inset-0 rounded-full border-4 border-brand-green border-t-transparent animate-spin" />
                <Zap className="h-8 w-8 text-brand-green animate-bounce" />
              </div>
              <h2 className="font-display text-2xl font-bold text-slate-800 mb-3">
                Processando Respostas
              </h2>
              <p className="text-gray-400 font-mono text-xs mb-10 max-w-md uppercase tracking-wider">
                {analysisText}
              </p>
              <div className="w-full max-w-sm bg-gray-100 h-2 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-brand-green bg-gradient-to-r from-emerald-400 to-emerald-600"
                  initial={{ width: 0 }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 5 }}
                />
              </div>
            </motion.div>
          )}

          {showResults && metrics && (
            <motion.div
              key="results-screen"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="max-w-3xl mx-auto"
            >
              {/* Header and Badge */}
              <div className="text-center mb-10">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-green/10 px-4 py-1 text-xs font-black uppercase tracking-wider text-emerald-800 mb-3">
                  <CheckCircle className="h-3.5 w-3.5 text-brand-green" />
                  Diagnóstico Concluído de {name}
                </span>
                <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
                  Sua Análise Comercial
                </h1>
                <p className="mt-2 text-sm sm:text-base text-gray-500">
                  Estes são os números de eficiência estimada do funil de WhatsApp {prepDaClinica} baseados em suas respostas.
                </p>
              </div>

              {/* Bento Grid Results cards */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mb-8">
                
                {/* Score Widget */}
                <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-xl col-span-1 md:col-span-12 lg:col-span-5 flex flex-col justify-between items-center text-center relative overflow-hidden">
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                    Score de Saúde
                  </span>
                  
                  <div className="relative my-6 h-36 w-36 flex items-center justify-center">
                    {/* SVG Radial Progress */}
                    <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 100 100">
                      <circle
                        cx="50"
                        cy="50"
                        r="42"
                        className="stroke-gray-100 fill-none"
                        strokeWidth="8"
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r="42"
                        className="stroke-brand-green fill-none transition-all duration-1000"
                        strokeWidth="8"
                        strokeDasharray={263.89}
                        strokeDashoffset={263.89 - (263.89 * metrics.healthPercentage) / 100}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="flex flex-col items-center">
                      <span className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
                        {metrics.healthPercentage}%
                      </span>
                    </div>
                  </div>

                  <span className="text-xs font-semibold px-3 py-1 rounded-full text-slate-700 bg-slate-100">
                    Nível da Operação
                  </span>
                </div>

                {/* Bleeding metric widget */}
                <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-2xl col-span-1 md:col-span-12 lg:col-span-7 flex flex-col justify-between relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-8 opacity-5 animate-pulse">
                    <DollarSign className="h-44 w-44" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest flex items-center gap-1.5 mb-2">
                      <TrendingDown className="h-4 w-4" /> Desperdício Financeiro Estimado
                    </span>
                    <h3 className="font-display text-2.5xl sm:text-3.5xl font-black text-rose-400 tracking-tight line-clamp-1">
                      R$ {metrics.estimatedLostRevenue.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1 uppercase font-bold tracking-wider">
                      Prejuízo mensal estimado por falhas no fluxo
                    </p>
                  </div>

                  <div className="border-t border-slate-800/80 pt-4 mt-6">
                    <div className="flex justify-between items-center text-sm font-medium">
                      <span className="text-slate-400">{termPacientesCapital} perdidos/mês:</span>
                      <span className="text-emerald-400 font-extrabold text-base flex items-center gap-1">
                        ~{metrics.lostPatients} contatos
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      *Estimativa gerada em cima do volume médio e probabilidade de perda de leads que aguardam mais de 10 min por resposta.
                    </p>
                  </div>
                </div>

              </div>

              {/* Status Alert Banner */}
              <div className={`p-5 rounded-2xl border ${metrics.alertColor} flex items-start gap-4 mb-8 shadow-sm`}>
                <AlertTriangle className="h-6 w-6 shrink-0 mt-0.5 animate-bounce" />
                <div>
                  <h4 className="font-bold text-sm sm:text-base">Mapeamento {termClinicoCapital}</h4>
                  <p className="text-xs sm:text-sm opacity-90 mt-0.5 leading-snug">{metrics.alertText}</p>
                </div>
              </div>

              {/* Actionable points based on diagnostic answers */}
              <div className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-xl shadow-slate-100/50 mb-8">
                <h3 className="font-display text-lg font-bold text-slate-900 mb-5 flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-emerald-500" />
                  Plano de Ação de 3 Pontos Recomendados
                </h3>
                <div className="space-y-4">
                  {metrics.feedbacks.map((f, i) => (
                    <div key={i} className="flex gap-4 p-4 rounded-xl bg-slate-50/50 border border-slate-100/60 transition hover:bg-slate-50">
                      <div className="flex h-7.5 w-7.5 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-brand-green font-bold text-sm">
                        {i + 1}
                      </div>
                      <p className="text-xs sm:text-sm text-gray-600 leading-relaxed font-medium">
                        {f}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* DevZapp Exclusive Clinic Automation Section */}
              <div className="bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-2xl mb-8 relative overflow-hidden border border-slate-800">
                <div className="absolute top-0 right-0 -translate-y-12 translate-x-12 w-64 h-64 rounded-full bg-emerald-500/5 blur-[80px]" />
                
                <div className="relative mb-6">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-black text-emerald-400 uppercase tracking-widest border border-emerald-500/20 mb-3">
                    <Workflow className="h-3.5 w-3.5" />
                    Potencializado pela DevZapp
                  </span>
                  <h3 className="font-display text-xl sm:text-2xl font-black text-white tracking-tight">
                    Como a DevZapp estanca seus vazamentos de faturamento?
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-400 mt-2 leading-relaxed">
                    Mais do que apenas disparar mensagens, a nossa tecnologia cria um ecossistema inteligente de relacionamento que tira sua recepção do modo manual e coloca seus resultados no piloto automático.
                  </p>
                </div>

                {/* Grid of Automation Actions available inside DevZapp */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4.5">
                  {(customAutomations || [
                    {
                      title: "Triagem & Boas-Vindas 10s",
                      description: "Responda instantaneamente a quem te chamou no WhatsApp vindo de anúncios. O bot humanizado capta a especialidade procurada e já direciona os horários ideais sem atrasos de recepção física.",
                      script: "Olá, [Nome]! Que bom te ver por aqui. Gostaria de agendar para Ortodontia ou Estética Facial? Digite 1 ou 2...",
                      icon: "MessageSquare"
                    },
                    {
                      title: "Follow-up Ativo Inteligente",
                      description: "Quem pediu preço ou horário e sumiu não cai no esquecimento. DevZapp agenda lembretes de acompanhamento educados após 2h, 24h ou 48h para reaquecer e fechar o agendamento.",
                      script: "Olá, [Nome]! Ficou alguma dúvida sobre o tratamento preventivo que conversamos ontem? Consegui segurar aquela vaga...",
                      icon: "Clock"
                    },
                    {
                      title: "Alerta de Confirmação & Faltas",
                      description: "Dispare confirmações 24h antes por botões. Paciente confirmou? O status no prontuário atualiza sozinho. Paciente cancelou? O robô oferece horários vagos e reduz o no-show para menos de 5%.",
                      script: "Lembrete de Consulta: Olá, [Nome]. Amanhã às 14:00 temos seu horário reservado. Responda 1 p/ CONFIRMAR ou 2 p/ REAGENDAR",
                      icon: "Zap"
                    },
                    {
                      title: "Recuperação de Inativos (LTV)",
                      description: "Ative pacientes sumidos de forma cirúrgica. Nosso sistema dispara avisos de retorno em massa a cada 6 meses, engajando novamente que já conhece e confia no seu trabalho sem custo com anúncios.",
                      script: "Oi [Nome], já faz 6 meses da sua última limpeza preventiva. Que tal reservarmos 30 min esta semana para ver se está tudo bem?",
                      icon: "Activity"
                    }
                  ]).map((aut: any, idx: number) => {
                    let IconComponent = MessageSquare;
                    if (aut.icon === "Clock") IconComponent = Clock;
                    else if (aut.icon === "Zap") IconComponent = Zap;
                    else if (aut.icon === "Activity") IconComponent = Activity;
                    else if (aut.icon === "CheckCircle") IconComponent = CheckCircle;

                    return (
                      <div key={idx} className="bg-slate-900/60 border border-slate-800.5 rounded-2xl p-4.5 transition hover:bg-slate-900/80">
                        <div className="flex items-center gap-2.5 mb-2.5">
                          <div className="h-8.5 w-8.5 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 shrink-0">
                            <IconComponent className="h-4.5 w-4.5" />
                          </div>
                          <h4 className="text-sm font-extrabold text-slate-200">{aut.title}</h4>
                        </div>
                        <p className="text-xs text-slate-400 leading-relaxed">
                          {aut.description}
                        </p>
                        <div className="mt-3 bg-slate-950/90 border border-slate-800/50 p-2.5 rounded-xl text-[11px] font-mono text-slate-500">
                          <span className="text-emerald-400 font-bold block mb-1">💬 Script de Automação:</span>
                          &quot;{aut.script}&quot;
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Additional highlights */}
                <div className="mt-6 border-t border-slate-800/70 pt-5 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-slate-400 font-medium">
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Integração nativa com {isHealth ? "prontuários" : "sistemas de CRM e Vendas"} via API e Webhooks</span>
                  </div>
                  <div>
                    <span>Disparos com simulação de digitação em tempo real</span>
                  </div>
                </div>

              </div>

              {/* Action Call for custom integration with visual highlight */}
              <div className="rounded-3xl bg-brand-green p-8 text-white shadow-2xl shadow-brand-green/30 relative overflow-hidden text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-6">
                <div className="space-y-2">
                  <h3 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight">
                    Pronto para estancar o vazamento?
                  </h3>
                  <p className="text-xs sm:text-sm text-emerald-50 leading-relaxed max-w-md">
                    Com o DevZapp, você pode recuperar até 64% desses {termPacientes} do diagnóstico com automações responsivas de WhatsApp, relatórios e controle de filas em tempo real.
                  </p>
                </div>
                
                <button
                  onClick={onCtaClick}
                  className="group relative inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-6 py-4.5 text-sm sm:text-base font-bold text-white shadow-xl transition-all duration-300 hover:scale-103 hover:bg-black hover:shadow-black/20 active:scale-98 shrink-0 w-full sm:w-auto justify-center"
                >
                  <svg
                    className="h-5 w-5 fill-current text-brand-green transition-transform group-hover:rotate-12"
                    viewBox="0 0 24 24"
                  >
                    <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.513 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.717-1.458L0 24zm6.59-4.846c1.6.95 3.1 1.45 4.8 1.45 5.3 0 9.6-4.3 9.6-9.6 0-5.3-4.3-9.6-9.6-9.6-5.3 0-9.6 4.3-9.6 9.6 0 1.9.5 3.8 1.5 5.4l-.9 3.2 3.3-.9z" />
                  </svg>
                  Quero ver funcionando agora
                </button>
              </div>

              {/* WhatsApp CTA */}
              <div className="mt-6 rounded-3xl border border-emerald-100 bg-white p-6 sm:p-8 shadow-xl text-center">
                <div className="mx-auto max-w-xl">
                  <p className="text-xs sm:text-sm font-semibold uppercase tracking-widest text-emerald-600 mb-2">
                    Atendimento imediato
                  </p>
                  <h3 className="font-display text-lg sm:text-2xl font-extrabold text-slate-900 mb-2">
                    Fale com nosso time no WhatsApp agora
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 mb-5">
                    Envie uma mensagem direta para receber o plano ideal para {termClinica}.
                  </p>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-6 py-3.5 text-sm sm:text-base font-bold text-white shadow-lg shadow-emerald-600/30 transition-all hover:scale-103 hover:bg-emerald-700 active:scale-98"
                  >
                    <MessageSquare className="h-5 w-5" />
                    Chamar no WhatsApp
                  </a>
                </div>
              </div>

              {/* Reset Quiz / Back to home buttons */}
              <div className="mt-8 flex flex-col sm:flex-row justify-center items-center gap-4">
                <button
                  onClick={() => {
                    setCurrentStep(0);
                    setAnswers([]);
                    setShowResults(false);
                    setShowContactForm(false);
                    setName("");
                    setPhone("");
                    setEmail("");
                  }}
                  className="text-xs font-bold text-emerald-600 hover:text-emerald-700 transition"
                >
                  Refazer o Quiz
                </button>
                <span className="text-gray-300 hidden sm:inline">|</span>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/80 px-4 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100"
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  Falar com o Time Comercial
                </a>
                <span className="text-gray-300 hidden sm:inline">|</span>
                <button
                  onClick={onNavigateHome}
                  className="text-xs font-bold text-gray-500 hover:text-gray-700 transition"
                >
                  Sair do Diagnóstico
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
