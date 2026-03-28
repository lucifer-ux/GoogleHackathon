import { describe, it, expect, vi } from 'vitest';
import { extractAndMaskDocument, checkSelfieLighting, explainAgreement } from '../services/geminiService';
vi.mock('@google/generative-ai', () => {
  const mockGenerateContent = vi.fn();
  class GoogleGenerativeAI {
    getGenerativeModel() {
      return { generateContent: mockGenerateContent };
    }
  }
  return {
    GoogleGenerativeAI,
    __mockGenerateContent: mockGenerateContent,
  };
});

describe('Gemini Multimodal Services', () => {
  it('1. Documents: Fallbacks to manual input requirement if it fails to detect PAN or Aadhar strictly', async () => {
    const { __mockGenerateContent } = await import('@google/generative-ai') as any;
    
    // Simulate Gemini failing to parse a blurry image
    __mockGenerateContent.mockResolvedValueOnce({
      response: { 
        text: () => JSON.stringify({ documentType: 'UNKNOWN', maskedId: '' }) 
      }
    });

    const extraction = await extractAndMaskDocument('data:image/jpeg;base64,blurryimage123');
    expect(extraction.documentType).toBe('UNKNOWN');
    expect(extraction.name).toBeUndefined();
  });

  it('2. Documents: Successfully extracts and masks Aadhar PII data from a clear image', async () => {
    const { __mockGenerateContent } = await import('@google/generative-ai') as any;
    
    // Simulate successful JSON extraction block coming from Gemini 2.5 Pro
    __mockGenerateContent.mockResolvedValueOnce({
      response: { 
        text: () => JSON.stringify({
          documentType: "AADHAR",
          name: "Arun Kumar",
          maskedId: "XXXX-XXXX-9999",
          dob: "12/03/1992"
        })
      }
    });

    const extraction = await extractAndMaskDocument('data:image/jpeg;base64,clear_aadhar');
    expect(extraction.documentType).toBe('AADHAR');
    expect(extraction.name).toBe('Arun Kumar');
    
    // Verification of the AI's masking
    expect(extraction.maskedId).toContain('XXXX');
  });

  it('3. Selfie Quality: Detects poor lighting to prevent downstream manual rejection delays', async () => {
    const { __mockGenerateContent } = await import('@google/generative-ai') as any;
    
    __mockGenerateContent.mockResolvedValueOnce({
      response: { 
        text: () => JSON.stringify({ passed: false, reason: "The image is too dark to clearly identify the applicant's face." }) 
      }
    });

    const check = await checkSelfieLighting('data:image/jpeg;base64,dark_selfie');
    expect(check.passed).toBe(false);
    expect(check.reason).toContain('too dark');
  });

  it('4. Agreements: Summarizes heavily legal text into simple, readable chunks for the borrower', async () => {
    const { __mockGenerateContent } = await import('@google/generative-ai') as any;
    
    __mockGenerateContent.mockResolvedValueOnce({
      response: { 
        text: () => "You agree to pay the money back. The bank can automatically deduct it from your account." 
      }
    });

    const summary = await explainAgreement("Legal text regarding loan 1.a...");
    expect(summary).toContain("You agree to pay");
  });
});
