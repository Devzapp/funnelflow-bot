import { useState, useEffect, useRef } from "react";
import { Play, Pause, Volume2, Maximize2, CheckCircle2, MessageSquare } from "lucide-react";
import logoDevzapp from "@/assets/logo_devzapp.png";

interface VlsOficialProps {
  onCtaClick: () => void;
}

// Declare fbq and Panda for TypeScript
declare global {
  interface Window {
    fbq: any;
    YT: any;
    onYouTubeIframeAPIReady: () => void;
    PandaPlayer: any;
  }
}

// VIDEO CONFIGURATION - Change here to switch between YouTube and Panda
const VIDEO_CONFIG = {
  type: 'youtube', // 'youtube' or 'panda'
  youtube: {
    videoId: 'Eq7q6H48drE'
  },
  panda: {
    videoId: 'ec587ba0-358b-40a9-bbe5-9f613aab8237',
    embedUrl: 'https://player-vz-c33bb70f-656.tv.pandavideo.com.br/embed/?v=ec587ba0-358b-40a9-bbe5-9f613aab8237'
  }
};

export default function VlsOficial({ onCtaClick }: VlsOficialProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const playerRef = useRef<any>(null);
  const pageViewTrackedRef = useRef(false);
  const pandaListenersAttached = useRef(false);
  const trackingRef = useRef({
    play: false,
    percent25: false,
    percent50: false,
    percent75: false,
    percent100: false
  });

  const handleWhatsAppClick = () => {
    const phoneNumber = '5511969695803';
    const message = 'Quero saber mais sobre o Coexistência da Devzapp';
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  // Facebook Pixel - PageView on mount (only once)
  useEffect(() => {
    // Wait a bit for fbq to be available
    const timer = setTimeout(() => {
      if (typeof window !== 'undefined' && window.fbq && !pageViewTrackedRef.current) {
        pageViewTrackedRef.current = true;
        window.fbq('trackCustom', 'PageView_VSL_Oficial_Coex');
        console.log('✅ Facebook Pixel: PageView_VSL_Oficial_Coex');
      } else {
        console.log('⚠️ Facebook Pixel não disponível');
      }
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  // Load Video Player (YouTube or Panda)
  useEffect(() => {
    if (VIDEO_CONFIG.type === 'youtube') {
      loadYouTubePlayer();
    } else if (VIDEO_CONFIG.type === 'panda') {
      setupPandaTracking();
    }

    return () => {
      if (playerRef.current && playerRef.current.destroy) {
        playerRef.current.destroy();
      }
    };
  }, []);

  // Setup Panda Video tracking using Panda's library
  const setupPandaTracking = () => {
    console.log('✅ Configurando tracking do Panda Video');
    
    // Load Panda Player library
    const script = document.createElement('script');
    script.src = 'https://player.pandavideo.com.br/api.v2.js';
    script.async = true;
    script.onload = () => {
      console.log('✅ Panda Player API carregada, window.PandaPlayer:', window.PandaPlayer);
      initializePandaPlayer();
    };
    script.onerror = () => {
      console.error('❌ Erro ao carregar Panda Player API');
    };
    document.head.appendChild(script);
  };

  const initializePandaPlayer = () => {
    console.log('🔍 Procurando iframe do Panda...');
    let attempts = 0;
    
    // Wait for iframe to be available
    const checkIframe = setInterval(() => {
      attempts++;
      const iframe = document.getElementById('panda-player') as HTMLIFrameElement;
      console.log(`🔍 Tentativa ${attempts}: iframe encontrado?`, !!iframe, 'PandaPlayer disponível?', !!window.PandaPlayer);
      
      if (iframe && window.PandaPlayer) {
        clearInterval(checkIframe);
        console.log('✅ Iframe e PandaPlayer encontrados, inicializando...');
        
        try {
          const player = new window.PandaPlayer('panda-player', {
            onReady: () => {
              console.log('✅ Panda Player pronto');
            },
            onPlay: () => {
              console.log('▶️ Play iniciado');
              if (!trackingRef.current.play) {
                trackingRef.current.play = true;
                setIsPlaying(true);
                if (window.fbq) {
                  window.fbq('trackCustom', 'VSL_OFICIAL_COEX_PLAY');
                  console.log('✅ Facebook Pixel: VSL_OFICIAL_COEX_PLAY');
                }
              }
            },
            onPause: () => {
              console.log('⏸️ Pausado');
              setIsPlaying(false);
            },
            onTimeUpdate: (currentTime: number, duration: number) => {
              const percentWatched = (currentTime / duration) * 100;
              
              if (percentWatched >= 25 && !trackingRef.current.percent25) {
                trackingRef.current.percent25 = true;
                if (window.fbq) {
                  window.fbq('trackCustom', 'VSL_OFICIAL_COEX_25');
                  console.log('✅ Facebook Pixel: VSL_OFICIAL_COEX_25 (25% assistido)');
                }
              }
              
              if (percentWatched >= 50 && !trackingRef.current.percent50) {
                trackingRef.current.percent50 = true;
                if (window.fbq) {
                  window.fbq('trackCustom', 'VSL_OFICIAL_COEX_50');
                  console.log('✅ Facebook Pixel: VSL_OFICIAL_COEX_50 (50% assistido)');
                }
              }
              
              if (percentWatched >= 75 && !trackingRef.current.percent75) {
                trackingRef.current.percent75 = true;
                if (window.fbq) {
                  window.fbq('trackCustom', 'VSL_OFICIAL_COEX_75');
                  console.log('✅ Facebook Pixel: VSL_OFICIAL_COEX_75 (75% assistido)');
                }
              }
              
              if (percentWatched >= 99 && !trackingRef.current.percent100) {
                trackingRef.current.percent100 = true;
                if (window.fbq) {
                  window.fbq('trackCustom', 'VSL_OFICIAL_COEX_100');
                  console.log('✅ Facebook Pixel: VSL_OFICIAL_COEX_100 (100% assistido)');
                }
              }
            },
            onEnd: () => {
              console.log('🏁 Vídeo terminou');
              setIsPlaying(false);
              if (!trackingRef.current.percent100) {
                trackingRef.current.percent100 = true;
                if (window.fbq) {
                  window.fbq('trackCustom', 'VSL_OFICIAL_COEX_100');
                  console.log('✅ Facebook Pixel: VSL_OFICIAL_COEX_100 (Vídeo terminou)');
                }
              }
            }
          });
          
          playerRef.current = player;
        } catch (error) {
          console.error('❌ Erro ao inicializar Panda Player:', error);
        }
      }
    }, 100);
    
    // Clear interval after 10 seconds if not found
    setTimeout(() => clearInterval(checkIframe), 10000);
  };

  const loadYouTubePlayer = () => {
    // Check if API is already loaded
    if (window.YT && window.YT.Player) {
      initializeYouTubePlayer();
      return;
    }

    // Load YouTube IFrame API if not already loaded
    if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      const firstScriptTag = document.getElementsByTagName('script')[0];
      firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);
    }

    // Initialize player when API is ready
    window.onYouTubeIframeAPIReady = () => {
      console.log('✅ YouTube API carregada');
      initializeYouTubePlayer();
    };
  };

  const initializeYouTubePlayer = () => {
    try {
      playerRef.current = new window.YT.Player('video-player', {
        events: {
          onReady: (event: any) => {
            console.log('✅ Player do YouTube pronto');
          },
          onStateChange: onYouTubeStateChange,
        },
      });
    } catch (error) {
      console.error('❌ Erro ao inicializar YouTube player:', error);
    }
  };


  // Track video progress (only for YouTube)
  useEffect(() => {
    if (VIDEO_CONFIG.type !== 'youtube') return;
    
    const checkProgress = () => {
      try {
        let currentTime = 0;
        let duration = 0;

        if (playerRef.current && typeof playerRef.current.getCurrentTime === 'function') {
          currentTime = playerRef.current.getCurrentTime();
          duration = playerRef.current.getDuration();
        }
          
        if (duration > 0) {
          const percentWatched = (currentTime / duration) * 100;
          
          // Track 25% - dispara se passou de 25%, mesmo que tenha pulado
          if (percentWatched >= 25 && !trackingRef.current.percent25) {
            trackingRef.current.percent25 = true;
            if (window.fbq) {
              window.fbq('trackCustom', 'VSL_OFICIAL_COEX_25');
              console.log('✅ Facebook Pixel: VSL_OFICIAL_COEX_25 (25% assistido)');
            }
          }
          
          // Track 50%
          if (percentWatched >= 50 && !trackingRef.current.percent50) {
            trackingRef.current.percent50 = true;
            if (window.fbq) {
              window.fbq('trackCustom', 'VSL_OFICIAL_COEX_50');
              console.log('✅ Facebook Pixel: VSL_OFICIAL_COEX_50 (50% assistido)');
            }
          }
          
          // Track 75%
          if (percentWatched >= 75 && !trackingRef.current.percent75) {
            trackingRef.current.percent75 = true;
            if (window.fbq) {
              window.fbq('trackCustom', 'VSL_OFICIAL_COEX_75');
              console.log('✅ Facebook Pixel: VSL_OFICIAL_COEX_75 (75% assistido)');
            }
          }
          
          // Track 100%
          if (percentWatched >= 99 && !trackingRef.current.percent100) {
            trackingRef.current.percent100 = true;
            if (window.fbq) {
              window.fbq('trackCustom', 'VSL_OFICIAL_COEX_100');
              console.log('✅ Facebook Pixel: VSL_OFICIAL_COEX_100 (100% assistido)');
            }
          }
        }
      } catch (error) {
        // Silently fail - player may not be ready yet
      }
    };

    // Check every 500ms for more responsive tracking
    const interval = setInterval(checkProgress, 500);

    return () => clearInterval(interval);
  }, []);

  // Handle YouTube player state changes
  const onYouTubeStateChange = (event: any) => {
    console.log('🎬 Estado do player mudou:', event.data);
    
    // YT.PlayerState.PLAYING = 1
    if (event.data === 1) {
      setIsPlaying(true);
      // Track play only once
      if (!trackingRef.current.play) {
        trackingRef.current.play = true;
        if (window.fbq) {
          window.fbq('trackCustom', 'VSL_OFICIAL_COEX_PLAY');
          console.log('✅ Facebook Pixel: VSL_OFICIAL_COEX_PLAY (Play iniciado)');
        }
      }
    }
    // YT.PlayerState.PAUSED = 2
    else if (event.data === 2) {
      setIsPlaying(false);
      console.log('⏸️ Vídeo pausado');
    }
    // YT.PlayerState.ENDED = 0
    else if (event.data === 0) {
      setIsPlaying(false);
      console.log('🏁 Vídeo terminou');
      // Ensure 100% is tracked when video ends
      if (!trackingRef.current.percent100) {
        trackingRef.current.percent100 = true;
        if (window.fbq) {
          window.fbq('trackCustom', 'VSL_OFICIAL_COEX_100');
          console.log('✅ Facebook Pixel: VSL_OFICIAL_COEX_100 (Vídeo terminou)');
        }
      }
    }
  };

  // SEO Meta Tags
  useEffect(() => {
    document.title = "Coexistência API Oficial WhatsApp | DevZapp - Gerencie Grupos e Disparos no Mesmo Número";
    
    let metaDescription = document.querySelector('meta[name="description"]') as HTMLMetaElement;
    if (!metaDescription) {
      metaDescription = document.createElement('meta');
      metaDescription.setAttribute('name', 'description');
      document.head.appendChild(metaDescription);
    }
    metaDescription.setAttribute('content', 'Descubra a Coexistência da API Oficial do WhatsApp: gerencie grupos e faça disparos com o mesmo número, sem risco de bloqueio. Solução certificada Meta para lançamentos seguros.');

    let metaKeywords = document.querySelector('meta[name="keywords"]') as HTMLMetaElement;
    if (!metaKeywords) {
      metaKeywords = document.createElement('meta');
      metaKeywords.setAttribute('name', 'keywords');
      document.head.appendChild(metaKeywords);
    }
    metaKeywords.setAttribute('content', 'coexistência api whatsapp, api oficial whatsapp, whatsapp business api, gerenciar grupos whatsapp, disparos whatsapp, mesmo número whatsapp, api meta whatsapp, lançamentos whatsapp, evitar bloqueio whatsapp');

    let ogTitle = document.querySelector('meta[property="og:title"]') as HTMLMetaElement;
    if (!ogTitle) {
      ogTitle = document.createElement('meta');
      ogTitle.setAttribute('property', 'og:title');
      document.head.appendChild(ogTitle);
    }
    ogTitle.setAttribute('content', 'Coexistência API Oficial WhatsApp | DevZapp');

    let ogDescription = document.querySelector('meta[property="og:description"]') as HTMLMetaElement;
    if (!ogDescription) {
      ogDescription = document.createElement('meta');
      ogDescription.setAttribute('property', 'og:description');
      document.head.appendChild(ogDescription);
    }
    ogDescription.setAttribute('content', 'Gerencie grupos e faça disparos com o mesmo número usando a API Oficial do WhatsApp. Coexistência certificada Meta para lançamentos seguros.');

    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', window.location.origin + '/vsl-oficial');

    return () => {
      document.title = 'DevZapp';
    };
  }, []);


  return (
    <div className="relative min-h-screen bg-gradient-to-br from-[#275D39] via-[#193D24] to-[#102714] text-white overflow-hidden">
      {/* Premium background effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-[#21D081]/10 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-[#21D081]/5 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      {/* Subtle grid pattern */}
      <div 
        className="fixed inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(rgba(242,237,230,0.15) 1px, transparent 1px)',
          backgroundSize: '24px 24px'
        }}
      />

      {/* Vignette effect */}
      <div 
        className="fixed inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(0,0,0,0) 0%, rgba(4,12,7,0.4) 100%)'
        }}
      />

      {/* Content */}
      <div className="relative z-10">
        {/* Header */}
        <header className="sticky top-0 z-50 backdrop-blur-xl bg-[#102714]/80 border-b border-white/5">
          <div className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16 sm:h-20">
              <div className="flex items-center">
                <img
                  src={logoDevzapp}
                  alt="DevZapp Logo"
                  className="w-auto object-contain h-[120px] sm:h-[180px] lg:h-[250px]"
                />
              </div>
              
              <div className="hidden md:flex items-center gap-3">
                <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#21D081]/10 border border-[#21D081]/20">
                  <CheckCircle2 className="w-4 h-4 text-[#21D081]" />
                  <span className="text-sm font-semibold text-[#21D081]">API Oficial do WhatsApp</span>
                </div>
                <div className="px-4 py-2 rounded-full bg-white/5 border border-white/10">
                  <span className="text-sm font-medium text-[#F2EDE6]">∞ Meta</span>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Hero Section */}
        <section className="pt-8 sm:pt-12 pb-12 sm:pb-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-[1180px] mx-auto">
            <div className="text-center max-w-4xl mx-auto space-y-4 sm:space-y-6">
              {/* Main Headline - mantendo copy original */}
              <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black leading-[1.15] tracking-tight text-[#F2EDE6] px-2">
                Você que faz lançamento,
                <span className="block mt-2 bg-gradient-to-r from-[#21D081] via-[#15A867] to-[#21D081] bg-clip-text text-transparent" style={{ textShadow: '0 0 40px rgba(33,208,129,0.3)' }}>
                  gerencie seus grupos com o mesmo número da API Oficial e menos risco de bloqueio.
                </span>
              </h1>

              {/* Subheadline - mantendo copy original */}
              <p className="text-sm sm:text-base md:text-lg text-[#F2EDE6]/70 max-w-3xl mx-auto leading-relaxed px-2">
                Assista ao vídeo abaixo e descubra como a Coexistência permite usar a API Oficial do WhatsApp mantendo seu WhatsApp Business, o gerenciamento dos seus grupos e o mesmo número que você já usa hoje.
              </p>
            </div>

            {/* Video Player - YouTube Embed */}
            <div className="mt-8 sm:mt-10 max-w-5xl mx-auto">
              <div
                className="relative rounded-2xl sm:rounded-3xl overflow-hidden border border-white/10 shadow-2xl"
                style={{
                  background: 'linear-gradient(160deg, #193D24, #102714)',
                  boxShadow: '0 40px 90px -30px rgba(0,0,0,0.6), 0 0 0 1px rgba(33,208,129,0.1), 0 0 80px -20px rgba(33,208,129,0.25)'
                }}
              >
                {/* Video Container */}
                <div className="relative aspect-video bg-[#102714]">
                  {/* Video Caption */}
                  <div className="hidden sm:flex absolute top-6 left-6 items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-full bg-[#102714]/80 backdrop-blur-md border border-white/10 z-10">
                    <span className="relative flex h-1.5 w-1.5 sm:h-2 sm:w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#21D081] opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-1.5 w-1.5 sm:h-2 sm:w-2 bg-[#21D081]"></span>
                    </span>
                    <span className="text-[10px] sm:text-xs font-bold text-[#F2EDE6]/70 uppercase tracking-wider font-mono">AULA ESTRATÉGICA · DEVZAPP</span>
                  </div>

                  {/* Video Player - YouTube or Panda */}
                  {VIDEO_CONFIG.type === 'youtube' ? (
                    <iframe
                      id="video-player"
                      className="absolute inset-0 w-full h-full"
                      src={`https://www.youtube.com/embed/${VIDEO_CONFIG.youtube.videoId}?enablejsapi=1&rel=0&modestbranding=1&autohide=1&showinfo=0`}
                      title="Aula Estratégica DevZapp"
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <iframe
                      id="panda-player"
                      className="absolute inset-0 w-full h-full"
                      src={VIDEO_CONFIG.panda.embedUrl}
                      title="Aula Estratégica DevZapp"
                      style={{ border: 'none' }}
                      allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture"
                      allowFullScreen
                    />
                  )}
                </div>
              </div>

              {/* CTA Button - mantendo copy original */}
              <div className="mt-8 sm:mt-12 text-center px-4">
                <button
                  onClick={handleWhatsAppClick}
                  className="group inline-flex items-center justify-center gap-2 sm:gap-3 px-6 sm:px-8 py-4 sm:py-5 rounded-xl sm:rounded-2xl font-bold text-base sm:text-lg text-[#102714] transition-all hover:scale-105 shadow-2xl relative overflow-hidden cursor-pointer w-full sm:w-auto"
                  style={{
                    background: 'linear-gradient(135deg, #21D081, #15A867)',
                    boxShadow: '0 0 0 1px rgba(33,208,129,0.4), 0 20px 40px -12px rgba(33,208,129,0.6), 0 0 50px -10px rgba(33,208,129,0.4)'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.boxShadow = '0 0 0 1px rgba(33,208,129,0.5), 0 24px 48px -12px rgba(33,208,129,0.7), 0 0 60px -8px rgba(33,208,129,0.5)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.boxShadow = '0 0 0 1px rgba(33,208,129,0.4), 0 20px 40px -12px rgba(33,208,129,0.6), 0 0 50px -10px rgba(33,208,129,0.4)';
                  }}
                >
                  <MessageSquare className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span>Falar com um consultor</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Divider */}
        <div className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        </div>

        {/* Pain Points Section - mantendo copy original */}
        <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-transparent to-[#F2EDE6]/5">
          <div className="max-w-[1180px] mx-auto">
            <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
              <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black mb-4 sm:mb-6 text-[#F2EDE6] leading-tight px-2">
                Se você trabalha com lançamentos, provavelmente já viveu isso:
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-6">
              {[
                {
                  icon: (
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <circle cx="12" cy="12" r="10"/>
                      <path d="M4.93 4.93l14.14 14.14"/>
                    </svg>
                  ),
                  text: "Ter o número banido no meio do lançamento"
                },
                {
                  icon: (
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M22 2L11 13"/>
                      <path d="M22 2l-7 20-4-9-9-4 20-7z"/>
                    </svg>
                  ),
                  text: "Ficar com receio de fazer disparos e perder o número"
                },
                {
                  icon: (
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M23 6l-9.5 9.5-5-5L1 18"/>
                      <path d="M17 6h6v6"/>
                    </svg>
                  ),
                  text: "Receio de aumentar o volume de mensagens"
                },
                {
                  icon: (
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>
                    </svg>
                  ),
                  text: "Insegurança na hora de escalar"
                },
                {
                  icon: (
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <rect x="3" y="3" width="7" height="7" rx="1.5"/>
                      <rect x="14" y="3" width="7" height="7" rx="1.5"/>
                      <rect x="3" y="14" width="7" height="7" rx="1.5"/>
                      <rect x="14" y="14" width="7" height="7" rx="1.5"/>
                    </svg>
                  ),
                  text: "Ter que usar várias plataformas — uma para os grupos, outra para o disparo pela API oficial"
                }
              ].map((pain, idx) => (
                <div
                  key={idx}
                  className="group relative p-5 sm:p-6 rounded-xl sm:rounded-2xl bg-gradient-to-br from-[#193D24]/80 to-[#102714]/80 backdrop-blur-sm border border-white/10 hover:border-[#FF6B52]/30 transition-all hover:-translate-y-2 hover:shadow-xl hover:shadow-[#FF6B52]/10"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-[#FF6B52]/5 to-[#FF6B52]/0 rounded-xl sm:rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
                  
                  <div className="relative">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-lg sm:rounded-xl bg-[#FF6B52]/20 border border-[#FF6B52]/30 flex items-center justify-center mx-auto mb-4 sm:mb-5 text-[#FF6B52] group-hover:scale-110 transition-transform">
                      {pain.icon}
                    </div>
                    <p className="text-xs sm:text-sm font-semibold text-[#F2EDE6] leading-snug text-center">
                      {pain.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA Section - mantendo copy original */}
        <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8">
          <div className="max-w-5xl mx-auto">
            <div 
              className="relative rounded-2xl sm:rounded-3xl overflow-hidden border border-white/10"
              style={{
                background: 'linear-gradient(135deg, #193D24, #102714)',
                boxShadow: '0 0 0 1px rgba(33,208,129,0.08), 0 30px 70px -30px rgba(0,0,0,0.6), 0 0 60px -20px rgba(33,208,129,0.2)'
              }}
            >
              {/* Glow effect */}
              <div className="absolute top-0 right-0 w-96 h-96 bg-[#21D081]/10 rounded-full blur-[120px]" />
              
              <div className="relative p-6 sm:p-8 md:p-12 lg:p-16">
                <div className="flex flex-col lg:flex-row items-center lg:items-center gap-6 sm:gap-8 lg:gap-12">
                  {/* Left side - Icon and Text */}
                  <div className="flex items-start gap-3 sm:gap-5 flex-1 w-full">
                    <div className="flex-shrink-0 hidden sm:flex w-12 h-12 rounded-xl bg-[#21D081]/10 border border-[#21D081]/20 flex items-center justify-center">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-[#21D081] sm:w-[22px] sm:h-[22px]">
                        <rect x="5" y="11" width="14" height="9" rx="2"/>
                        <path d="M8 11V8a4 4 0 118 0v3"/>
                      </svg>
                    </div>
                    
                    <div className="flex-1 text-center sm:text-left">
                      <h2 className="text-lg sm:text-2xl md:text-3xl font-black leading-tight text-[#F2EDE6]">
                        Antes do seu próximo lançamento, vale a pena entender como operar com mais segurança e menos riscos.
                      </h2>
                    </div>
                  </div>

                  {/* Right side - CTA */}
                  <div className="flex-shrink-0 w-full lg:w-auto flex flex-col items-center lg:items-end gap-3 mt-2 lg:mt-0">
                    <button
                      onClick={handleWhatsAppClick}
                      className="w-full lg:w-auto inline-flex items-center justify-center gap-2 sm:gap-3 px-6 sm:px-8 py-4 sm:py-5 rounded-xl sm:rounded-2xl font-bold text-base sm:text-lg text-[#102714] transition-all hover:scale-105 shadow-2xl cursor-pointer"
                      style={{
                        background: 'linear-gradient(135deg, #21D081, #15A867)',
                        boxShadow: '0 0 0 1px rgba(33,208,129,0.4), 0 20px 40px -12px rgba(33,208,129,0.6), 0 0 50px -10px rgba(33,208,129,0.4)'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.boxShadow = '0 0 0 1px rgba(33,208,129,0.5), 0 24px 48px -12px rgba(33,208,129,0.7), 0 0 60px -8px rgba(33,208,129,0.5)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.boxShadow = '0 0 0 1px rgba(33,208,129,0.4), 0 20px 40px -12px rgba(33,208,129,0.6), 0 0 50px -10px rgba(33,208,129,0.4)';
                      }}
                    >
                      <MessageSquare className="w-4 h-4 sm:w-5 sm:h-5" />
                      <span>Falar com um consultor</span>
                    </button>
                    <p className="text-xs text-[#F2EDE6]/50 text-center lg:text-right max-w-xs leading-relaxed px-2">
                      Sem compromisso · Sem apresentação comercial · Apenas conhecimento estratégico
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-white/5 py-8 sm:py-12 px-4 sm:px-6 lg:px-8 bg-[#102714]/50 backdrop-blur-xl">
          <div className="max-w-[1180px] mx-auto">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 sm:gap-6">
              <div className="flex items-center">
                <img
                  src={logoDevzapp}
                  alt="DevZapp Logo"
                  className="w-auto object-contain h-[120px] sm:h-[180px] lg:h-[250px]"
                />
              </div>
              
              <div className="text-xs sm:text-sm text-[#F2EDE6]/50 text-center">
                API Oficial do WhatsApp · ∞ Meta
              </div>
              
              <div className="flex items-center gap-2 text-xs sm:text-sm text-[#F2EDE6]/50 text-center md:text-left px-4 md:px-0">
                <CheckCircle2 className="w-3 h-3 sm:w-4 sm:h-4 text-[#21D081] flex-shrink-0" />
                <span>Segurança, estabilidade e escala para quem leva o WhatsApp a sério.</span>
              </div>
            </div>
          </div>
        </footer>
      </div>

      {/* Custom animations */}
      <style>{`
        @keyframes scan {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(400%); }
        }
        
        @keyframes ring {
          0% { width: 80px; height: 80px; opacity: 0.6; }
          100% { width: 320px; height: 320px; opacity: 0; }
        }
        
        .animate-scan {
          animation: scan 8s linear infinite;
        }
        
        .animate-ring {
          animation: ring 3s ease-out infinite;
        }
        
        @media (prefers-reduced-motion: reduce) {
          .animate-scan,
          .animate-ring,
          .animate-pulse,
          .animate-ping {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}
