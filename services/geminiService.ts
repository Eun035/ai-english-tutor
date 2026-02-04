import { GoogleGenAI, Part } from "@google/genai";
import { AppSettings, Message } from "../types";

// Helper to convert base64 to parts
const blobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        // Remove data URL prefix (e.g., "data:audio/wav;base64,")
        const base64String = reader.result.split(',')[1];
        resolve(base64String);
      } else {
        reject(new Error("Failed to convert blob to base64"));
      }
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

export const generateTutorResponse = async (
  currentInput: string | Blob,
  history: Message[],
  settings: AppSettings
): Promise<string> => {
  if (!settings.apiKey) {
    throw new Error("API Key is missing. Please check your settings.");
  }

  const ai = new GoogleGenAI({ apiKey: settings.apiKey });

  // Construct the system instruction based on settings
  const systemInstruction = `
    You are a friendly and encouraging English teacher.
    Current Level: ${settings.level}.
    Current Topic: ${settings.topic}.

    Your Goal: Engage the student in conversation about the topic.

    Instructions:
    1. If the student makes a grammar or vocabulary mistake, you MUST provide a correction in this specific format:
       "💡 Correction: [Corrected Sentence]"
       Followed by a brief explanation if necessary.
    2. Reply naturally to the student's input.
    3. Always end your turn with a relevant follow-up question to keep the conversation going.
    4. Keep your language simple if the level is Beginner.
    5. If the input is audio, transcribe it implicitly by responding to the spoken content.
  `;

  // Convert previous messages to Gemini format
  const formattedHistory = history.map(msg => ({
    role: msg.role === 'model' ? 'model' : 'user',
    parts: [{ text: msg.content }]
  }));

  // Prepare current user content
  let userParts: Part[] = [];

  if (typeof currentInput === 'string') {
    userParts = [{ text: currentInput }];
  } else {
    // Input is Audio Blob
    const base64Audio = await blobToBase64(currentInput);
    userParts = [
      {
        inlineData: {
          mimeType: "audio/wav", 
          data: base64Audio
        }
      },
      { text: "Transcribe and respond to this audio input." }
    ];
  }

  // We use stateless generation to ensure the latest System Instruction (Level/Topic) 
  // is applied even if changed mid-conversation.
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash', // Using 2.5 Flash as per reference for speed/cost
      contents: [
        ...formattedHistory,
        {
          role: 'user',
          parts: userParts
        }
      ],
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
      }
    });

    return response.text || "I'm sorry, I couldn't generate a response.";
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(error.message || "Failed to connect to AI Tutor.");
  }
};