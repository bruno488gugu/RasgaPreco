import { GoogleGenAI } from "@google/genai";
import { Product } from "../types";

// Note: In a real production app, this call would likely go through a backend proxy 
// to keep the key secure, but for this client-side demo, we use env.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generatePromoText = async (product: Product, daysRemaining: number): Promise<string> => {
  try {
    const model = 'gemini-2.5-flash';
    
    let urgencyContext = "";
    if (daysRemaining < 0) urgencyContext = "O produto já venceu, crie um aviso de descarte consciente ou promoção relâmpago extrema se permitido.";
    else if (daysRemaining <= 2) urgencyContext = "URGÊNCIA MÁXIMA! O produto vence em breve. Preço de custo.";
    else urgencyContext = "Promoção para queima de estoque antes do vencimento.";

    const prompt = `
      Atue como um especialista em marketing de varejo para o aplicativo "RASGA PREÇO".
      Crie um texto curto, chamativo e engraçado para WhatsApp/Instagram.
      
      Produto: ${product.name}
      Quantidade disponível: ${product.quantity} ${product.unitType}
      Dias para vencer: ${daysRemaining}
      Contexto: ${urgencyContext}
      
      Use emojis. O texto deve ser em Português do Brasil.
      Não inclua hashtags genéricas, foque na venda local.
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
    });

    return response.text || "Não foi possível gerar a promoção.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Erro ao conectar com a IA. Verifique sua chave de API.";
  }
};