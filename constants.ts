import { QuickStartCard, WizardStep } from "./types";
import { DollarSign, Magnet, Phone, Wand2, GraduationCap } from "lucide-react";

export const QUICK_START_CARDS: QuickStartCard[] = [
  {
    id: 'sales',
    title: 'Página de Vendas',
    description: 'Oferta direta otimizada para conversão.',
    icon: 'DollarSign',
    initialObjective: 'Vender um produto ou serviço diretamente'
  },
  {
    id: 'infoproduct',
    title: 'Infoproduto',
    description: 'Venda de cursos, ebooks e mentorias.',
    icon: 'GraduationCap',
    initialObjective: 'Vender um infoproduto (curso online, ebook, mentoria)'
  },
  {
    id: 'lead',
    title: 'Captura de Leads',
    description: 'Página de alta conversão para iscas digitais.',
    icon: 'Magnet',
    initialObjective: 'Capturar emails com uma isca digital (ebook, aula, etc)'
  },
  {
    id: 'booking',
    title: 'Agendamento',
    description: 'Landing page para serviços high-ticket.',
    icon: 'Phone',
    initialObjective: 'Fazer potenciais clientes agendarem uma reunião/call'
  },
  {
    id: 'optimize',
    title: 'Otimizar Existente',
    description: 'Refinar copy e estrutura de uma página atual.',
    icon: 'Wand2',
    initialObjective: 'Melhorar a taxa de conversão de uma landing page existente'
  }
];

export const WIZARD_STEPS = [
  { 
    step: WizardStep.OBJECTIVE, 
    question: "Oi! Vamos criar uma estrutura de alta conversão para você. Para começar com o pé direito: **Qual é o objetivo número 1 desta página?**", 
    placeholder: "ex: Vender meu ebook, Agendar consultoria...", 
    field: 'objective',
    tip: "O que você quer que o usuário faça ao final?",
    suggestions: ["Vender um Curso", "Capturar Leads (Email)", "Agendar Demo", "Vender Consultoria", "Vender SaaS"]
  },
  { 
    step: WizardStep.PRODUCT, 
    question: "Entendi. Agora me conte: **O que exatamente você está oferecendo?** Tente resumir em uma frase simples.", 
    placeholder: "ex: Um método de emagrecimento sem dietas malucas...", 
    field: 'product',
    tip: "Foque na 'coisa' em si. Não precisa vender ainda.",
    suggestions: ["Curso Online de Marketing", "Software de Gestão", "Mentoria de Carreira", "Ebook de Receitas", "Serviço de Design"]
  },
  { 
    step: WizardStep.AUDIENCE, 
    question: "Perfeito. Para quem vamos escrever? **Quem é o seu cliente dos sonhos?**", 
    placeholder: "ex: Mães de primeira viagem, Donos de pequenas empresas...", 
    field: 'audience',
    tip: "Seja específico. 'Todo mundo' não converte ninguém.",
    suggestions: ["Empreendedores", "Estudantes Universitários", "Gerentes de RH", "Pais e Mães", "Freelancers"]
  },
  { 
    step: WizardStep.PAIN, 
    question: "Vamos entrar na mente deles. **Qual é a dor ou frustração que tira o sono desse público hoje?**", 
    placeholder: "ex: Não conseguem escalar as vendas, sentem falta de tempo...", 
    field: 'pain',
    tip: "Sem dor, não há cura (venda). Toque na ferida.",
    suggestions: ["Falta de tempo", "Perdendo dinheiro", "Frustração com ferramentas atuais", "Medo de falhar", "Complexidade técnica"]
  },
  { 
    step: WizardStep.DESIRE, 
    question: "E o oposto? **Qual é o 'Céu' que eles desejam alcançar** ao usar sua solução?", 
    placeholder: "ex: Ter liberdade financeira, automatizar processos...", 
    field: 'desire',
    tip: "Venda a transformação, não o veículo.",
    suggestions: ["Liberdade Financeira", "Economia de Tempo", "Reconhecimento Profissional", "Segurança e Paz", "Mais Vendas"]
  },
  { 
    step: WizardStep.OBJECTIONS, 
    question: "Interessante. Agora, seja o advogado do diabo: **O que faria eles dizerem 'NÃO' para você?** (Cite 3 objeções)", 
    placeholder: "ex: Preço alto, 'não tenho tempo', desconfiança...", 
    field: 'objections',
    tip: "Se não matarmos as objeções, elas matam a venda.",
    suggestions: ["'Muito caro'", "'Não tenho tempo'", "'Será que funciona pra mim?'", "'Não confio na garantia'", "'Difícil de usar'"]
  },
  { 
    step: WizardStep.OFFER, 
    question: "Hora da oferta. **Qual é o preço, a garantia e algum bônus especial?**", 
    placeholder: "ex: R$ 97, 7 dias de garantia, Bônus: Comunidade VIP...", 
    field: 'offer',
    tip: "Uma oferta irresistível remove o risco das costas do cliente.",
    suggestions: ["Garantia de 30 dias", "Acesso Vitalício", "Bônus Exclusivo", "Desconto de Lançamento", "Frete Grátis"]
  },
  { 
    step: WizardStep.CTA_PRIMARY, 
    question: "Vamos aos botões. **O que deve estar escrito no botão principal (CTA)?**", 
    placeholder: "ex: Quero Garantir Minha Vaga, Começar Agora...", 
    field: 'ctaPrimary',
    tip: "Use verbos de ação. Evite 'Enviar' ou 'Clique aqui'.",
    suggestions: ["Quero Me Inscrever", "Agendar Sessão Grátis", "Baixar Ebook Agora", "Começar Teste Grátis", "Comprar com Desconto"]
  },
  { 
    step: WizardStep.CTA_SECONDARY, 
    question: "Teremos algum botão secundário? (Para quem não está pronto para comprar agora)", 
    placeholder: "ex: Falar no WhatsApp, Ver Planos...", 
    field: 'ctaSecondary',
    tip: "Se não tiver, apenas digite 'Não'.",
    suggestions: ["Falar com Consultor", "Ver todos os planos", "Ler a Ementa", "Entrar na Lista de Espera", "Não, apenas um CTA"]
  },
  { 
    step: WizardStep.TONE, 
    question: "Quase lá. **Qual tom de voz** sua marca deve usar nessa página?", 
    placeholder: "ex: Autoritário e Direto, Amigável e Leve...", 
    field: 'tone',
    tip: "Como a marca falaria se fosse uma pessoa?",
    suggestions: ["Profissional e Sério", "Divertido e Despojado", "Minimalista e Premium", "Urgente e Agressivo", "Empático e Acolhedor"]
  },
  { 
    step: WizardStep.SECTIONS, 
    question: "Estrutura: **Quais seções você faz questão de ter?** (Ou digite 'Padrão' para eu sugerir a ideal)", 
    placeholder: "ex: Hero, Depoimentos, FAQ, Quem Sou Eu...", 
    field: 'sections',
    tip: "A estrutura Padrão geralmente cobre: Promessa, Problema, Solução, Prova e Oferta.",
    suggestions: ["Padrão (Recomendado)", "Foco em Vídeo VSL", "Minimalista (Poucas dobras)", "Foco em Conteúdo/Blog", "Storytelling Longo"]
  },
  { 
    step: WizardStep.SOCIAL_PROOF, 
    question: "Prova Social é rei. **O que você tem para mostrar que isso funciona?**", 
    placeholder: "ex: Prints de alunos, Logos de empresas, Selos...", 
    field: 'socialProof',
    tip: "Números, logos e rostos humanos geram confiança imediata.",
    suggestions: ["Depoimentos em Texto", "Prints de WhatsApp", "Vídeos de Clientes", "Logos de Parceiros", "Números de Impacto"]
  },
  { 
    step: WizardStep.CONSTRAINTS, 
    question: "Por fim: **Existe algo que eu NÃO deva dizer ou prometer?** (Restrições)", 
    placeholder: "ex: Não prometer dinheiro fácil, evitar gírias...", 
    field: 'constraints',
    tip: "Segurança de marca e compliance.",
    suggestions: ["Nenhuma restrição", "Evitar promessas de renda", "Linguagem formal apenas", "Não citar concorrentes", "Evitar agressividade"]
  },
];

export const DEFAULT_SECTIONS = "Hero (Promessa + CTA), Problema/Agitação, Solução/Benefícios (com subseção de Benefícios Detalhados), Como Funciona (Passo a Passo Visual), Prova Social/Depoimentos, Preço/Oferta (Tabela Comparativa se houver), Garantia, FAQ (Perguntas Frequentes), CTA Final (Última chamada)";
