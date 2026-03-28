import { GoogleGenerativeAI } from '@google/generative-ai';
import { env } from '../config/env';

const apiKey = env.GEMINI_API_KEY || '';
const genAI = new GoogleGenerativeAI(apiKey);

// Cache model instances to avoid recreating them on each call
const modelCache = new Map<string, ReturnType<typeof genAI.getGenerativeModel>>();

const getCachedModel = (modelName: string) => {
  if (!modelCache.has(modelName)) {
    modelCache.set(modelName, genAI.getGenerativeModel({ model: modelName }));
  }
  return modelCache.get(modelName)!;
};

/**
 * Checks if the provided base64 image (selfie) has good lighting and clearly shows a face.
 * Simulates the "Nano Banana API" requirement.
 */
export const checkSelfieLighting = async (base64Image: string): Promise<{ passed: boolean; reason: string }> => {
  if (!apiKey) {
    console.warn('Gemini API key missing. Mocking success.');
    return { passed: true, reason: 'Mock passed: Lighting is good.' };
  }

  try {
    const model = getCachedModel('gemini-2.5-flash');
    
    // Clean base64 string if it contains the data uri prefix ('data:image/jpeg;base64,...')
    const base64Data = base64Image.split(',')[1] || base64Image;

    const prompt = `Analyze this selfie image. 
    1. Is the lighting adequate (not too dark, not washed out)?
    2. Is the face clearly visible?
    Respond strictly in JSON format: {"passed": boolean, "reason": "string explanation"}`;

    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          data: base64Data,
          mimeType: "image/jpeg"
        }
      }
    ]);
    
    const text = result.response.text();
    // Use a simple regex to cleanly extract JSON even if model adds markdown formatting
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    
    return { passed: false, reason: 'Failed to parse Gemini response.' };
  } catch (error) {
    console.error("Error evaluating selfie:", error);
    return { passed: false, reason: 'Error communicating with Gemini AI.' };
  }
};

/**
 * Extracts and masks Personally Identifiable Information (PII) like PAN or Aadhar numbers from an image.
 */
export const extractAndMaskDocument = async (base64Image: string): Promise<{
  name: string;
  documentType: 'PAN' | 'AADHAR' | 'UNKNOWN';
  maskedId: string;
  dob?: string;
  address?: string;
}> => {
  if (!apiKey) {
    console.warn('Gemini API key missing. Returning mock document extraction.');
    return {
      name: 'John Doe (Mock)',
      documentType: 'PAN',
      maskedId: 'XXXXX1234X',
      dob: '01/01/1990',
      address: '123 Fake Street, Mock City, India'
    };
  }

  try {
    const model = getCachedModel('gemini-2.5-pro');
    const base64Data = base64Image.split(',')[1] || base64Image;

    const prompt = `Analyze this Indian identity document (PAN card or Aadhar card).
    Extract the person's name, the document type (PAN or AADHAR), the ID number, the Date of Birth (dob), and Address (address) if visible.
    You MUST mask the middle characters of the ID number (e.g., if PAN is 'ABCDE1234F', mask it as 'ABCXX1**4F' or similar).
    Respond strictly in JSON format: {"name": "string", "documentType": "PAN" | "AADHAR" | "UNKNOWN", "maskedId": "string", "dob": "string", "address": "string"}`;

    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          data: base64Data,
          mimeType: "image/jpeg"
        }
      }
    ]);
    
    const text = result.response.text();
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }

    return { name: 'Unknown', documentType: 'UNKNOWN', maskedId: 'Error', dob: '', address: '' };
  } catch (error) {
    console.error("Error processing document:", error);
    return { name: 'Error', documentType: 'UNKNOWN', maskedId: 'Error processing ID', dob: '', address: '' };
  }
};

/**
 * Summarizes a complex agreement into simple terms (English).
 * Translation will be handled separately via Google Cloud.
 */
export const explainAgreement = async (agreementText: string): Promise<string> => {
   if (!apiKey) {
       return `[Mock]: The agreement states that you authorize auto-debits via Google Pay for the loan repayment.`;
   }
   
   try {
       const model = getCachedModel('gemini-2.5-flash');
       const prompt = `You are a helpful loan agent. Read the following strict legal agreement:
       "${agreementText}"
       
       Provide a very brief 3-sentence summary explaining exactly what the user is agreeing to (repaying the loan, auto-debiting via Google Pay, etc). 
       Write exactly in English. Do not translate.`;
       
       const result = await model.generateContent(prompt);
       return result.response.text();
   } catch (error) {
       console.error("Failed to explain agreement:", error);
       return "Failed to generate explanation.";
   }
};
