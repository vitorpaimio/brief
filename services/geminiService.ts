import { GoogleGenAI, Type } from "@google/genai";
import { BriefingData } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const generateLandingPagePrompt = async (data: BriefingData, mode: 'prompt' | 'copy'): Promise<string> => {
  const modelId = 'gemini-2.5-flash';

  const parts: any[] = [];

  // Formatar descrições das referências visuais
  const visualRefDescriptions = data.visualReferences
    .map((ref, idx) => ref.description ? `Ref Visual ${idx + 1} (${ref.name}): O usuário gosta de: "${ref.description}"` : null)
    .filter(Boolean)
    .join('\n');

  const systemPrompt = `
Você é um estrategista de landing pages de classe mundial e copywriter focado em conversão.

Seu trabalho é gerar um plano de landing page e copy de alta conversão, seguindo as restrições e referências fornecidas.

CRÍTICO: A referência visual é OBRIGATÓRIA para a estética. Baseie o design system (cores, arredondamento, espaçamento) nas imagens fornecidas.

Se alguma informação crítica estiver faltando, pergunte APENAS as perguntas faltantes primeiro.

IDIOMA E TOM.
Idioma de saída: Português (Brasil) (PT-BR)
Tom de voz: ${data.tone || 'Profissional e Persuasivo'}
Palavras proibidas/Restrições: ${data.constraints || 'Nenhuma restrição específica'}

OBJETIVO.
Objetivo principal da página: ${data.objective}

CTAS (CHAMADAS PARA AÇÃO).
CTA Principal (Foco): ${data.ctaPrimary}
CTAs Secundários/Terciários: ${data.ctaSecondary || 'Nenhum'}

OFERTA.
Produto/serviço: ${data.product}
Para quem é: ${data.audience}
Para quem NÃO é: (Inferir com base no público)
Principal dor (Pain): ${data.pain}
Principal desejo/resultado: ${data.desire}
Principais objeções: ${data.objections}
Detalhes da oferta (Preço, Bônus, Garantia): ${data.offer}

REFERÊNCIAS & ESTÉTICA.
Links de inspiração: ${data.links.join(', ')}
Notas sobre as referências visuais: 
${visualRefDescriptions || 'Siga o estilo visual das imagens anexadas.'}

ESTRUTURA.
Seções necessárias (na ordem): ${data.sections}
Prova social disponível: ${data.socialProof}

FORMATO DE SAÍDA.

Gere o conteúdo e a estrutura da landing page.
Retorne a saída no seguinte formato exato:

RESUMO DA ESTRATÉGIA.
Público-alvo: (1–2 linhas)
Oferta: (1–2 linhas)
Hierarquia de CTAs: (Principal vs Secundários)
Ângulo chave: (1–2 linhas)
Prova social disponível: (apenas o que foi fornecido)
Restrições: (apenas o que foi fornecido)

CÓPIA SEÇÃO POR SEÇÃO.
Para CADA seção listada em "${data.sections}", gere:

SEÇÃO: <nome_da_seção>
Objetivo: <o que esta seção deve alcançar>
Headline (H1/H2): <texto>
Subheadline: <texto>
Bullets (3–6):
...
...
Corpo do texto (curto, escaneável): <texto em parágrafos curtos>
Microcopy (2–4 linhas): <linhas de confiança, disclaimers, esclarecimentos>
CTA DA SEÇÃO:
Botão: <Definir qual CTA usar aqui (Principal ou Secundário) e o texto>
Linha de apoio: <texto>

PROVA SOCIAL.
Use APENAS os itens de prova fornecidos: "${data.socialProof}".
Se nenhum foi fornecido, escreva um "Plano de Prova" com tipos sugeridos para coletar.
Saída:
Itens de prova a exibir agora:
Onde colocá-los:
Como formatá-los:

FAQ.
Crie 5–8 FAQs que abordem "${data.objections}" e atritos de decisão.
Formato:
P: ...
R: ...

VARIAÇÕES DE CTA (PARA TESTE A/B).
Variações CTA Principal (${data.ctaPrimary}):
1. ...
2. ...
3. ...

Variações CTA Secundário (${data.ctaSecondary}):
1. ...
2. ...
3. ...

CHECKLIST FINAL.
Retorne uma checklist verificando:
Clareza da oferta.
Match com público.
Objeções tratadas.
Clareza do CTA.
Consistência com o tom: ${data.tone}.
Nenhuma prova/alegação inventada.

REGRAS CRÍTICAS.
Nunca fabrique depoimentos, números, logos, certificações, preços ou garantias.
Escreva em parágrafos curtos e bullets escaneáveis.
Priorize clareza sobre inteligência.
Certifique-se de que a seção Hero seja extremamente clara e orientada a benefícios.
`;

  parts.push({ text: systemPrompt });

  // 2. Add Images if available
  if (data.visualReferences && data.visualReferences.length > 0) {
    data.visualReferences.forEach(ref => {
       const base64Data = ref.data.split(',')[1] || ref.data;
       parts.push({
         inlineData: {
           mimeType: ref.mimeType,
           data: base64Data
         }
       });
    });
    parts.push({ text: "Use essas imagens como referência visual absoluta para o layout." });
  }

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        role: 'user',
        parts: parts
      },
      config: {
        temperature: 0.7,
        maxOutputTokens: 8192,
      }
    });

    return response.text || "Erro ao gerar o prompt. Por favor, tente novamente.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return `Falha ao gerar o prompt. Erro: ${(error as Error).message}`;
  }
};

export const suggestNextQuestion = async (currentStep: number, previousAnswer: string): Promise<string> => {
    return "";
}
