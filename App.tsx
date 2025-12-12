import React, { useState, useRef, useEffect } from 'react';
import { 
  Plus, 
  History, 
  Settings, 
  Layout, 
  Send, 
  Image as ImageIcon, 
  Paperclip, 
  Link as LinkIcon, 
  ArrowRight,
  Sparkles,
  Copy,
  Download,
  ChevronLeft,
  RefreshCw,
  FileText,
  CheckCircle2,
  AlertCircle,
  Lightbulb,
  Loader2
} from 'lucide-react';
import * as Icons from 'lucide-react';
import { Project, ProjectStatus, Message, MessageRole, WizardStep, BriefingData, Attachment } from './types';
import { QUICK_START_CARDS, WIZARD_STEPS, DEFAULT_SECTIONS } from './constants';
import { generateLandingPagePrompt } from './services/geminiService';

// --- Helper Components ---

const SidebarItem = ({ icon: Icon, label, active, onClick }: { icon: any, label?: string, active?: boolean, onClick: () => void }) => (
  <button 
    onClick={onClick}
    className={`p-3 rounded-xl transition-all duration-200 group relative flex items-center justify-center ${active ? 'bg-gray-900 text-white shadow-lg' : 'text-gray-400 hover:bg-gray-200 hover:text-gray-900'}`}
  >
    <Icon size={24} strokeWidth={2} />
    {label && (
      <span className="absolute left-14 bg-gray-800 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 pointer-events-none">
        {label}
      </span>
    )}
  </button>
);

const QuickStartCard = ({ title, description, iconName, onClick }: { title: string, description: string, iconName: string, onClick: () => void }) => {
  // @ts-ignore
  const Icon = Icons[iconName] || Icons.Layout;
  return (
    <button 
      onClick={onClick}
      className="flex flex-col items-start text-left p-4 bg-white border border-gray-100 rounded-2xl shadow-sm hover:shadow-md hover:border-blue-200 hover:-translate-y-1 transition-all duration-300 w-full group h-full min-h-[130px]"
    >
      <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mb-3 group-hover:bg-blue-600 group-hover:text-white transition-colors">
        <Icon size={20} />
      </div>
      <h3 className="font-bold text-gray-900 text-sm mb-1 line-clamp-1">{title}</h3>
      <p className="text-gray-500 text-xs leading-relaxed line-clamp-3">{description}</p>
    </button>
  );
};

const MessageBubble = ({ message }: { message: Message }) => {
  const isUser = message.role === MessageRole.USER;
  const isThinking = message.isThinking;
  
  if (isThinking) {
      return (
        <div className="flex w-full mb-6 justify-start animate-fade-in-up">
             <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex-shrink-0 flex items-center justify-center text-white mr-3 mt-1 shadow-md">
                <Sparkles size={14} />
             </div>
             <div className="bg-white border border-gray-100 p-4 rounded-2xl rounded-tl-sm shadow-sm flex items-center gap-2">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
             </div>
        </div>
      )
  }

  return (
    <div className={`flex w-full mb-6 ${isUser ? 'justify-end' : 'justify-start'} animate-fade-in-up`}>
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex-shrink-0 flex items-center justify-center text-white mr-3 mt-1 shadow-md">
          <Sparkles size={14} />
        </div>
      )}
      <div className={`max-w-[80%] md:max-w-[70%] flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
        <div 
          className={`p-4 rounded-2xl text-sm md:text-base leading-relaxed shadow-sm ${
            isUser 
              ? 'bg-gray-900 text-white rounded-tr-sm' 
              : 'bg-white border border-gray-100 text-gray-700 rounded-tl-sm'
          }`}
          dangerouslySetInnerHTML={{ __html: message.content.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br/>') }}
        >
        </div>

        {/* Attachments Display */}
        {message.attachments && message.attachments.length > 0 && (
          <div className="flex flex-col gap-2 mt-2">
            {message.attachments.map(att => (
              <div key={att.id} className="flex gap-3 bg-white p-2 rounded-xl border border-gray-100 shadow-sm max-w-xs">
                <div className="relative overflow-hidden rounded-lg w-16 h-16 bg-gray-50 flex-shrink-0">
                  {att.type === 'image' ? (
                    <img src={att.data} alt="attachment" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      <FileText size={20} />
                    </div>
                  )}
                </div>
                {att.description && (
                     <div className="flex-1 flex items-center">
                         <p className="text-xs text-gray-500 italic border-l-2 border-gray-200 pl-2">
                            "{att.description}"
                         </p>
                     </div>
                )}
              </div>
            ))}
          </div>
        )}
        
        <span className="text-xs text-gray-400 mt-1 px-1">
          {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
    </div>
  );
};

// --- Main Application ---

const App = () => {
  // --- State ---
  const [view, setView] = useState<'home' | 'project'>('home');
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [inputText, setInputText] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // --- Helpers ---
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [activeProject?.messages, view, isThinking]);

  const createProject = (initialObjective: string = '') => {
    const newProject: Project = {
      id: crypto.randomUUID(),
      name: initialObjective ? `Landing: ${initialObjective.slice(0, 20)}...` : 'Nova Landing Page',
      status: ProjectStatus.NEW,
      briefing: {
        objective: initialObjective,
        product: '',
        audience: '',
        pain: '',
        desire: '',
        objections: '',
        offer: '',
        ctaPrimary: '',
        ctaSecondary: '',
        tone: '',
        sections: '',
        socialProof: '',
        constraints: '',
        visualReferences: [],
        links: []
      },
      messages: [],
      currentStep: initialObjective ? WizardStep.PRODUCT : WizardStep.OBJECTIVE,
      mode: 'prompt',
      createdAt: Date.now()
    };

    // Add initial bot message
    const firstStep = WIZARD_STEPS.find(s => s.step === newProject.currentStep);
    if (firstStep) {
      newProject.messages.push({
        id: crypto.randomUUID(),
        role: MessageRole.AGENT,
        content: firstStep.question,
        timestamp: Date.now()
      });
    }

    setProjects(prev => [newProject, ...prev]);
    setActiveProject(newProject);
    setView('project');
  };

  const handleSendMessage = async () => {
    if ((!inputText.trim() && attachments.length === 0) || !activeProject) return;

    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: MessageRole.USER,
      content: inputText,
      attachments: [...attachments],
      timestamp: Date.now()
    };

    // Update Project State with User Message
    const updatedProject = { ...activeProject };
    updatedProject.messages = [...updatedProject.messages, userMsg];
    setActiveProject(updatedProject);
    setProjects(projects.map(p => p.id === updatedProject.id ? updatedProject : p));
    
    setInputText('');
    setAttachments([]);
    
    // START THINKING STATE
    setIsThinking(true);

    // Store Answer in Briefing Data
    const currentStepDef = WIZARD_STEPS.find(s => s.step === updatedProject.currentStep);
    
    if (currentStepDef) {
        // @ts-ignore
        updatedProject.briefing[currentStepDef.field] = userMsg.content;
        
        // Handle visual refs if attached
        if (userMsg.attachments && userMsg.attachments.length > 0) {
            updatedProject.briefing.visualReferences = [
                ...updatedProject.briefing.visualReferences, 
                ...userMsg.attachments
            ];
        }
    }

    // Determine Next Step
    let nextStepIndex = updatedProject.currentStep + 1;
    
    // Auto-fill defaults if applicable
    if (currentStepDef?.step === WizardStep.SECTIONS && userMsg.content.toLowerCase().includes('padrão')) {
        updatedProject.briefing.sections = DEFAULT_SECTIONS;
    }

    updatedProject.currentStep = nextStepIndex;

    // Simulate AI Delay (Thinking)
    setTimeout(() => {
        setIsThinking(false);

        // Check if wizard is done
        if (nextStepIndex >= WIZARD_STEPS.length) {
            updatedProject.status = ProjectStatus.READY_TO_GENERATE;
            updatedProject.messages.push({
                id: crypto.randomUUID(),
                role: MessageRole.AGENT,
                content: "Ótimo! Tenho tudo o que preciso. Revise suas referências visuais e clique em 'Gerar Prompt' quando estiver pronto. Lembre-se: A referência visual é obrigatória para um bom resultado.",
                timestamp: Date.now()
            });
        } else {
            // Queue next question
            const nextStepDef = WIZARD_STEPS.find(s => s.step === nextStepIndex);
            if (nextStepDef) {
                updatedProject.messages.push({
                    id: crypto.randomUUID(),
                    role: MessageRole.AGENT,
                    content: nextStepDef.question,
                    timestamp: Date.now()
                });
            }
        }
        
        // Update state with agent message
        setProjects(projects.map(p => p.id === updatedProject.id ? updatedProject : p));
        setActiveProject(updatedProject);

    }, 1200); // 1.2s thinking delay
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        const newAttachment: Attachment = {
          id: crypto.randomUUID(),
          type: file.type.startsWith('image') ? 'image' : 'file',
          name: file.name,
          data: reader.result as string,
          mimeType: file.type,
          description: '' // Init empty description
        };
        setAttachments(prev => [...prev, newAttachment]);
      };
      reader.readAsDataURL(file);
    }
  };

  const updateAttachmentDescription = (id: string, text: string) => {
      setAttachments(prev => prev.map(att => att.id === id ? { ...att, description: text } : att));
  };

  const generatePrompt = async () => {
    if (!activeProject) return;
    
    // VALIDATION: Mandatory Visual Reference
    if (activeProject.briefing.visualReferences.length === 0) {
        alert("Atenção: Você precisa enviar pelo menos uma referência visual (screenshot ou imagem) para que a IA possa criar o design. Use o clipe para anexar.");
        return;
    }

    setIsGenerating(true);
    
    const result = await generateLandingPagePrompt(activeProject.briefing, activeProject.mode);
    
    const updatedProject = { 
        ...activeProject, 
        status: ProjectStatus.COMPLETED,
        generatedPrompt: result 
    };
    
    setProjects(projects.map(p => p.id === updatedProject.id ? updatedProject : p));
    setActiveProject(updatedProject);
    setIsGenerating(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // --- Render Functions ---

  const renderHome = () => (
    <div className="flex-1 overflow-y-auto p-4 md:p-8 lg:p-12">
      <div className="max-w-5xl mx-auto space-y-12">
        {/* Header */}
        <div className="text-center space-y-4 pt-8">
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-gray-900">
            Olá, Criador. <br className="md:hidden"/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
              Vamos criar sua landing page.
            </span>
          </h1>
          <p className="text-gray-500 text-lg md:text-xl max-w-2xl mx-auto">
            Escolha um modelo rápido abaixo ou descreva sua visão para gerar um prompt pronto para produção.
          </p>
        </div>

        {/* Quick Start Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {QUICK_START_CARDS.map(card => (
            <QuickStartCard 
              key={card.id}
              title={card.title}
              description={card.description}
              iconName={card.icon}
              onClick={() => createProject(card.initialObjective)}
            />
          ))}
        </div>

        {/* Home Composer */}
        <div className="relative max-w-3xl mx-auto">
          <div className="bg-white p-2 rounded-[2rem] shadow-xl border border-gray-100 flex flex-col md:flex-row items-center gap-2 transition-all focus-within:ring-2 focus-within:ring-blue-100 focus-within:border-blue-300">
            <div className="flex-1 w-full md:w-auto">
              <input 
                type="text" 
                placeholder="Descreva sua ideia de landing page em uma frase..."
                className="w-full h-14 px-6 rounded-3xl outline-none text-gray-700 placeholder-gray-400 text-lg bg-transparent"
                onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                        createProject(e.currentTarget.value);
                    }
                }}
              />
            </div>
            <button className="bg-gray-900 text-white p-4 rounded-full hover:scale-105 active:scale-95 transition-transform flex-shrink-0 shadow-lg">
                <ArrowRight size={24} />
            </button>
          </div>
          <p className="text-center text-xs text-gray-400 mt-4">Pressione Enter para começar do zero</p>
        </div>
      </div>
    </div>
  );

  const renderProjectInterface = () => {
    if (!activeProject) return null;

    const isCompleted = activeProject.status === ProjectStatus.COMPLETED;
    const isReady = activeProject.status === ProjectStatus.READY_TO_GENERATE || activeProject.currentStep >= WIZARD_STEPS.length;
    const currentStepInfo = WIZARD_STEPS.find(s => s.step === activeProject.currentStep);
    
    // Check if we are missing mandatory visual references
    const hasVisuals = activeProject.briefing.visualReferences.length > 0;
    const canGenerate = isReady && hasVisuals;

    return (
      <div className="flex-1 flex flex-col h-full bg-gray-50/50 relative">
        {/* Header */}
        <div className="h-16 border-b border-gray-200 bg-white/80 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <button onClick={() => setView('home')} className="p-2 hover:bg-gray-100 rounded-lg text-gray-500">
              <ChevronLeft size={20} />
            </button>
            <div>
              <h2 className="font-semibold text-gray-900 text-sm md:text-base truncate max-w-[200px]">{activeProject.name}</h2>
              <p className="text-xs text-green-600 font-medium flex items-center gap-1">
                 <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                 {isCompleted ? 'Gerado' : 'Briefing em andamento'}
              </p>
            </div>
          </div>
          
          {!isCompleted && (
            <div className="flex items-center gap-2 bg-gray-100 rounded-full p-1 px-1">
                <button 
                  onClick={() => setActiveProject({...activeProject, mode: 'prompt'})}
                  className={`px-3 py-1.5 text-xs font-medium rounded-full transition-all ${activeProject.mode === 'prompt' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-900'}`}
                >
                  Prompt Final
                </button>
                <button 
                  onClick={() => setActiveProject({...activeProject, mode: 'copy'})}
                  className={`px-3 py-1.5 text-xs font-medium rounded-full transition-all ${activeProject.mode === 'copy' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-900'}`}
                >
                  Apenas Copy
                </button>
            </div>
          )}
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar">
          <div className="max-w-3xl mx-auto pb-32">
            
            {/* Render Result if Completed */}
            {isCompleted ? (
               <div className="space-y-6 animate-fade-in-up">
                 <div className="bg-green-50 border border-green-100 p-4 rounded-xl flex items-center gap-3 text-green-800">
                    <CheckCircle2 size={24} />
                    <div>
                        <p className="font-semibold">Prompt Gerado com Sucesso!</p>
                        <p className="text-sm opacity-80">Copie o texto abaixo e cole no Lovable, Bolt, v0 ou seu construtor preferido.</p>
                    </div>
                 </div>

                 <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="bg-gray-50 p-3 border-b border-gray-200 flex justify-between items-center">
                        <span className="text-xs font-mono text-gray-500 uppercase tracking-wider">Saída</span>
                        <div className="flex gap-2">
                             <button 
                                onClick={() => navigator.clipboard.writeText(activeProject.generatedPrompt || "")}
                                className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-200 hover:bg-gray-50 rounded-lg text-xs font-medium text-gray-700 transition-colors"
                             >
                                <Copy size={14} /> Copiar
                             </button>
                             <button className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-200 hover:bg-gray-50 rounded-lg text-xs font-medium text-gray-700 transition-colors">
                                <Download size={14} /> Exportar
                             </button>
                        </div>
                    </div>
                    <pre className="p-6 whitespace-pre-wrap font-mono text-sm text-gray-800 leading-relaxed overflow-x-auto bg-white">
                        {activeProject.generatedPrompt}
                    </pre>
                 </div>

                 <button 
                    onClick={() => setActiveProject({...activeProject, status: ProjectStatus.READY_TO_GENERATE})}
                    className="w-full py-4 rounded-xl text-gray-500 hover:bg-gray-100 transition-colors text-sm font-medium flex items-center justify-center gap-2"
                 >
                    <RefreshCw size={16} /> Regenerar com ajustes
                 </button>
               </div> 
            ) : (
                // Render Chat
                <div className="space-y-6">
                    {activeProject.messages.map(msg => (
                        <MessageBubble key={msg.id} message={msg} />
                    ))}
                    {isThinking && (
                         <div className="flex w-full mb-6 justify-start animate-fade-in-up">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex-shrink-0 flex items-center justify-center text-white mr-3 mt-1 shadow-md">
                                <Sparkles size={14} />
                            </div>
                            <div className="bg-white border border-gray-100 p-4 rounded-2xl rounded-tl-sm shadow-sm flex items-center gap-1">
                                <span className="text-xs font-medium text-gray-500 mr-2">Pensando</span>
                                <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></div>
                                <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-75"></div>
                                <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-150"></div>
                            </div>
                         </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>
            )}
            
          </div>
        </div>

        {/* Input Area (Sticky Bottom) */}
        {!isCompleted && (
        <div className="bg-white border-t border-gray-200 p-4 pb-8 md:pb-8 sticky bottom-0 z-20">
          <div className="max-w-3xl mx-auto space-y-4">
            
            {/* Context/Hints/Warnings */}
            {isReady && !isGenerating && (
                 <div className="flex flex-col items-center gap-2 animate-bounce-subtle">
                    {!hasVisuals && (
                        <div className="text-xs text-amber-600 bg-amber-50 px-3 py-1 rounded-full border border-amber-100 flex items-center gap-1">
                            <AlertCircle size={12} />
                            Adicione uma referência visual (screenshot) para gerar
                        </div>
                    )}
                    <button 
                        onClick={generatePrompt}
                        disabled={!canGenerate}
                        className={`px-8 py-3 rounded-full font-semibold shadow-lg transform transition-all flex items-center gap-2 ${canGenerate ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-blue-200 hover:shadow-blue-300 hover:-translate-y-0.5' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}
                    >
                        <Sparkles size={18} />
                        Gerar {activeProject.mode === 'prompt' ? 'Prompt' : 'Copy'}
                    </button>
                 </div>
            )}

            {isGenerating && (
                 <div className="flex flex-col items-center justify-center py-4 space-y-3">
                    <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
                    <p className="text-sm text-gray-500 animate-pulse">Analisando referências & criando estratégia...</p>
                 </div>
            )}
            
            {!isGenerating && !isReady && (
                <div className="relative bg-gray-50 rounded-2xl border border-gray-200 focus-within:ring-2 focus-within:ring-blue-100 focus-within:border-blue-300 transition-all shadow-sm">
                
                {/* Visual Tip */}
                {currentStepInfo?.tip && (
                    <div className="absolute -top-7 left-2 flex items-center gap-1.5 text-xs text-indigo-600 font-medium bg-indigo-50 px-2 py-1 rounded-t-lg border-t border-x border-indigo-100 shadow-sm z-10">
                        <Lightbulb size={12} /> Dica: {currentStepInfo.tip}
                    </div>
                )}

                {/* Suggestions / Chips */}
                {/* @ts-ignore */}
                {currentStepInfo?.suggestions && currentStepInfo.suggestions.length > 0 && (
                    <div className="flex gap-2 p-2 px-3 border-b border-gray-100 overflow-x-auto bg-white rounded-t-2xl custom-scrollbar-hide">
                        {/* @ts-ignore */}
                        {currentStepInfo.suggestions.map((suggestion: string, idx: number) => (
                            <button
                                key={idx}
                                onClick={() => setInputText(suggestion)}
                                className="whitespace-nowrap px-3 py-1.5 bg-gray-100 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 border border-transparent rounded-full text-xs font-medium text-gray-600 transition-all flex-shrink-0"
                            >
                                {suggestion}
                            </button>
                        ))}
                    </div>
                )}

                {attachments.length > 0 && (
                    <div className="flex gap-3 p-3 border-b border-gray-100 overflow-x-auto bg-white rounded-t-2xl custom-scrollbar-hide">
                    {attachments.map(att => (
                        <div key={att.id} className="relative flex-shrink-0 w-64 bg-white border border-gray-200 rounded-xl p-3 shadow-sm flex flex-col gap-3 group hover:border-blue-200 transition-all">
                             
                             <div className="flex items-start justify-between">
                                <div className="flex items-center gap-2">
                                    <div className="w-10 h-10 rounded-lg bg-gray-100 overflow-hidden border border-gray-200 flex-shrink-0">
                                        <img src={att.data} className="w-full h-full object-cover" />
                                    </div>
                                    <div className="flex flex-col min-w-0">
                                        <span className="text-xs font-medium text-gray-700 truncate max-w-[140px]">{att.name}</span>
                                        <span className="text-[10px] text-gray-400 uppercase tracking-wider">{att.type}</span>
                                    </div>
                                </div>
                                <button 
                                    onClick={() => setAttachments(prev => prev.filter(p => p.id !== att.id))}
                                    className="text-gray-300 hover:text-red-500 transition-colors"
                                >
                                    <Plus size={16} className="rotate-45" />
                                </button>
                             </div>

                             <div className="relative">
                                 <textarea 
                                    placeholder="O que você gosta aqui? (ex: Cores, layout minimalista...)"
                                    value={att.description || ''}
                                    onChange={(e) => updateAttachmentDescription(att.id, e.target.value)}
                                    className="w-full text-xs bg-gray-50 border border-gray-100 rounded-lg p-2.5 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-100 focus:border-blue-200 resize-none min-h-[60px] transition-all placeholder:text-gray-400 text-gray-600"
                                 />
                                 <div className="absolute bottom-2 right-2 pointer-events-none opacity-50">
                                     <Sparkles size={10} className="text-blue-400" />
                                 </div>
                             </div>
                        </div>
                    ))}
                    </div>
                )}
                
                <textarea
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyDown={handleKeyPress}
                    placeholder={currentStepInfo?.placeholder || "Digite sua resposta..."}
                    className="w-full bg-transparent p-4 min-h-[60px] max-h-[160px] outline-none resize-none text-gray-800 placeholder-gray-400"
                    rows={1}
                />
                
                <div className="flex items-center justify-between p-2 px-3">
                    <div className="flex items-center gap-1">
                    <button 
                        onClick={() => fileInputRef.current?.click()}
                        className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors group relative"
                        title="Upload Screenshot/Asset"
                    >
                        <ImageIcon size={20} />
                        {activeProject.briefing.visualReferences.length === 0 && (
                            <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                        )}
                    </button>
                    <input 
                        type="file" 
                        ref={fileInputRef} 
                        className="hidden" 
                        accept="image/*"
                        onChange={handleFileUpload}
                    />
                    <button className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Adicionar Link (Em breve)">
                        <LinkIcon size={20} />
                    </button>
                    </div>
                    
                    <div className="flex items-center gap-3">
                        <span className="text-xs text-gray-400 hidden md:inline">{inputText.length} chars</span>
                        <button 
                        onClick={handleSendMessage}
                        disabled={!inputText.trim() && attachments.length === 0}
                        className={`p-2 rounded-xl transition-all ${
                            (inputText.trim() || attachments.length > 0)
                            ? 'bg-gray-900 text-white shadow-md hover:bg-gray-800' 
                            : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                        }`}
                        >
                        <Send size={18} />
                        </button>
                    </div>
                </div>
                </div>
            )}
            
            {/* Progress Bar */}
            {!isCompleted && activeProject.currentStep < WIZARD_STEPS.length && (
                <div className="flex items-center gap-3 text-xs text-gray-400 px-2">
                    <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div 
                           className="h-full bg-blue-500 rounded-full transition-all duration-500" 
                           style={{ width: `${(activeProject.currentStep / WIZARD_STEPS.length) * 100}%` }}
                        ></div>
                    </div>
                    <span>{activeProject.currentStep} / {WIZARD_STEPS.length}</span>
                </div>
            )}

          </div>
        </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex h-screen bg-gray-100 font-sans text-gray-900 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-20 bg-white border-r border-gray-200 flex flex-col items-center py-6 gap-6 z-30">
        <div className="w-10 h-10 bg-gray-900 rounded-xl flex items-center justify-center text-white mb-6">
            <span className="font-bold text-lg tracking-tighter">B.</span>
        </div>
        
        <nav className="flex-1 flex flex-col gap-4 w-full px-3">
          <SidebarItem icon={Plus} label="Novo Projeto" active={false} onClick={() => setView('home')} />
          <SidebarItem icon={Layout} label="Projetos" active={view === 'project'} onClick={() => { if(activeProject) setView('project'); else setView('home'); }} />
          <SidebarItem icon={History} label="Histórico" active={false} onClick={() => {}} />
        </nav>

        <div className="w-full px-3 flex flex-col gap-4">
           <SidebarItem icon={Settings} label="Configurações" onClick={() => {}} />
           <div className="w-8 h-8 rounded-full bg-gray-200 overflow-hidden mx-auto mt-2 border border-gray-300">
             <img src="https://picsum.photos/100/100" alt="Profile" className="w-full h-full object-cover opacity-80" />
           </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col relative h-full">
         {/* Container */}
         <div className="flex-1 bg-gray-100 p-4 md:p-6 h-full overflow-hidden">
            <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-200/60 h-full w-full max-w-[1600px] mx-auto overflow-hidden flex flex-col relative">
                {view === 'home' ? renderHome() : renderProjectInterface()}
            </div>
         </div>
      </main>

      {/* Tailwind & Style Injections for Animations */}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: rgba(0,0,0,0.1);
          border-radius: 20px;
        }
        .custom-scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .custom-scrollbar-hide {
            -ms-overflow-style: none;
            scrollbar-width: none;
        }
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up {
          animation: fade-in-up 0.5s ease-out forwards;
        }
        @keyframes bounce-subtle {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }
        .animate-bounce-subtle {
            animation: bounce-subtle 2s infinite ease-in-out;
        }
      `}</style>
    </div>
  );
};

export default App;
