import { GoogleGenAI } from "@google/genai";

const getClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("API_KEY is not defined in the environment.");
  }
  return new GoogleGenAI({ apiKey });
};

export interface ScrapeResult {
  answer: string;
  sources: Array<{ title: string; uri: string }>;
}

export const analyzeUrlWithGemini = async (url: string, question: string): Promise<ScrapeResult> => {
  try {
    const ai = getClient();
    
    // We use Gemini 2.5 Flash with Google Search grounding to simulate the "Scrape + Analyze" workflow.
    // This effectively allows the model to "read" the website via search index and answer the question.
    const modelId = 'gemini-2.5-flash';
    
    const prompt = `
      I need you to answer a question about a specific website.
      
      Website URL: ${url}
      User Question: ${question}
      
      Please perform the following:
      1. Search for the content of the provided URL to understand its current content.
      2. Answer the user's question specifically based on the information found on that website.
      3. If the website is not accessible or the information is not found, state that clearly.
      
      Format the response as a clear, concise answer.
    `;

    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }], // Enable grounding to "scrape" knowledge
        systemInstruction: "You are an intelligent web scraping assistant. Your job is to extract specific information from websites to answer user queries.",
      },
    });

    const answer = response.text || "No response generated.";
    
    // Extract sources from grounding metadata if available
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const sources = groundingChunks
      .filter((chunk: any) => chunk.web?.uri && chunk.web?.title)
      .map((chunk: any) => ({
        title: chunk.web.title,
        uri: chunk.web.uri
      }));

    // Deduplicate sources
    const uniqueSources = sources.filter((v, i, a) => a.findIndex(t => (t.uri === v.uri)) === i);

    return {
      answer,
      sources: uniqueSources,
    };

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};