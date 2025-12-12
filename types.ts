export enum ProjectStatus {
  NEW = 'NEW',
  IN_PROGRESS = 'IN_PROGRESS',
  READY_TO_GENERATE = 'READY_TO_GENERATE',
  COMPLETED = 'COMPLETED'
}

export enum MessageRole {
  USER = 'user',
  AGENT = 'agent',
  SYSTEM = 'system'
}

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  attachments?: Attachment[];
  timestamp: number;
  isThinking?: boolean;
}

export interface Attachment {
  id: string;
  type: 'image' | 'file';
  name: string;
  data: string; // Base64
  mimeType: string;
  description?: string; // "What do you like about this?"
}

export enum WizardStep {
  OBJECTIVE = 0,
  PRODUCT = 1,
  AUDIENCE = 2,
  PAIN = 3,
  DESIRE = 4,
  OBJECTIONS = 5,
  OFFER = 6,
  CTA_PRIMARY = 7,
  CTA_SECONDARY = 8,
  TONE = 9,
  SECTIONS = 10,
  SOCIAL_PROOF = 11,
  CONSTRAINTS = 12
}

export interface BriefingData {
  objective: string;
  product: string;
  audience: string;
  pain: string;
  desire: string;
  objections: string;
  offer: string;
  ctaPrimary: string;
  ctaSecondary: string;
  tone: string;
  sections: string;
  socialProof: string;
  constraints: string;
  visualReferences: Attachment[];
  links: string[];
}

export interface Project {
  id: string;
  name: string;
  status: ProjectStatus;
  briefing: BriefingData;
  messages: Message[];
  currentStep: WizardStep;
  generatedPrompt?: string;
  generatedCopy?: string;
  mode: 'prompt' | 'copy';
  createdAt: number;
}

export interface QuickStartCard {
  id: string;
  title: string;
  description: string;
  icon: string;
  initialObjective: string;
}
