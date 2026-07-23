export interface Testimonial {
  id: string;
  quote: string;
  author: string;
  role: string;
  clinic: string;
  image: string;
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

export interface StepItem {
  number: number;
  title: string;
  subtitle: string;
  icon: string;
}

export interface FeatureHighlightItem {
  title: string;
  subtitle: string;
  badge: string;
  status: string;
}

export interface DifferentialItem {
  title: string;
  description: string;
  icon: string;
}

export interface ResultsSection {
  section_label: string;
  title: string;
  subtitle: string;
  ups_title: string;
  ups_subtitle: string;
  ups: string[];
  downs_title: string;
  downs_subtitle: string;
  downs: string[];
  note: string;
}

export interface PricingSection {
  section_label: string;
  title: string;
  subtitle: string;
  description: string;
  badges: string[];
  comparison_left_label: string;
  comparison_right_label: string;
  comparison_rows: Array<{ sem: string; com: string }>;
  plan_label: string;
  plan_name: string;
  plan_description: string;
  plan_price: string;
  plan_price_suffix: string;
  plan_badge: string;
  plan_features: string[];
  trial_label: string;
  trial_note: string;
  cta_label: string;
  cta_url: string;
  included_label: string;
  included_title: string;
  included_subtitle: string;
  included_items: string[];
  guarantee_title: string;
  guarantee_text: string;
}

export interface PainPointItem {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export interface BenefitItem {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export interface DynamicPage {
  id: string;
  slug: string;
  niche: string;
  target_audience: string;
  prompt: string;
  created_at: string;

  // SEO Fields
  seo_title?: string;
  seo_description?: string;
  og_title?: string;
  og_description?: string;
  og_image?: string;
  canonical_url?: string;
  
  // Landing Page Copy
  landing_title: string;
  landing_subtitle: string;
  landing_cta: string;
  landing_tag: string;
  pain_points_section_label: string;
  pain_points_title: string;
  pain_points_subtitle: string;
  benefits_section_label: string;
  benefits_title: string;
  benefits_subtitle: string;
  landing_pain_points: Array<{ title: string; description: string; icon: string }>;
  landing_benefits: Array<{ title: string; description: string; icon: string }>;
  
  // Quiz Configuration
  quiz_title: string;
  quiz_subtitle: string;
  quiz_questions: Array<{
    id: number;
    text: string;
    subtitle: string;
    options: Array<{ text: string; score: number; feedback: string }>;
  }>;
  
  // Custom Automations (displayed in results)
  automations: Array<{
    title: string;
    description: string;
    script: string;
    icon: string;
  }>;

  // How It Works Section
  how_it_works: {
    section_label: string;
    title: string;
    subtitle: string;
    steps: StepItem[];
  };

  // Features Highlights Section
  features_highlights: {
    section_label: string;
    title: string;
    lead: string;
    description: string;
    bullets: string[];
    list_label: string;
    items: FeatureHighlightItem[];
    summary_label: string;
    summary_value: string;
  };

  // Differentials Section
  differentials: {
    section_label: string;
    title: string;
    subtitle: string;
    items: DifferentialItem[];
  };

  // Results Section
  results: ResultsSection;

  // Pricing Section
  pricing: PricingSection;

  // Testimonials Section
  testimonials: {
    section_label: string;
    title: string;
    subtitle: string;
    badges: string[];
    items: Testimonial[];
  };

  // FAQ Section
  faq: {
    section_label: string;
    title: string;
    items: FAQItem[];
    cta_label: string;
  };

  // Dashboard Showcase Section
  dashboard_showcase: {
    section_label: string;
    title: string;
    description: string;
    bullets: string[];
  };

  // Footer Section
  footer: {
    title: string;
    subtitle: string;
    cta_label: string;
    note: string;
    social_text: string;
    copyright: string;
  };
}
