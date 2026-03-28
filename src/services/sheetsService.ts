// Google Sheets v4 API Service
// Assumes OAuth 2.0 Access Token is available via the Google Auth flow for writing data.
// API Keys can only be used for reading public sheets.

import { env } from '../config/env';

const SHEET_ID = env.GOOGLE_SHEET_ID || '';
const API_KEY = env.GOOGLE_SHEETS_API_KEY || '';

export interface LoanApplicant {
  id: string; // generated UUID or timestamp
  name: string;
  email: string;
  documentType: string;
  maskedId: string;
  loanStatus: string;
  submittedAt: string;
}

/**
 * Appends a new applicant row to the connected Google Sheet.
 * Note: Writing to a sheet requires an OAuth Access Token, usually obtained securely via a backend, 
 * but for this frontend hackathon implementation, we pass an 'accessToken' if available. 
 * If not available, we simulate network delay and return success.
 */
export const submitApplicantToSheet = async (applicant: LoanApplicant, accessToken?: string): Promise<boolean> => {
  if (!SHEET_ID || !accessToken) {
    console.warn("Missing Sheet ID or Access Token. Mocking sheet submission request...");
    // Simulate network delay
    await new Promise(res => setTimeout(res, 1000));
    return true; // Mock success
  }

  try {
    const range = 'Sheet1!A:G'; 
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values/${range}:append?valueInputOption=USER_ENTERED`;
    
    const payload = {
      values: [
        [
          applicant.id,
          applicant.name,
          applicant.email,
          applicant.documentType,
          applicant.maskedId,
          applicant.loanStatus,
          applicant.submittedAt
        ]
      ]
    };

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
        throw new Error(`Sheets API responded with ${response.status}`);
    }

    return true;
  } catch (error) {
    console.error("Error submitting to Google Sheets:", error);
    throw error;
  }
};

/**
 * Fetches the list of applicants directly from the Google Sheet.
 * This can be done with just the API_KEY if the sheet is public, otherwise requires accessToken.
 */
export const fetchApplicantsFromSheet = async (accessToken?: string): Promise<LoanApplicant[]> => {
  if (!SHEET_ID || (!API_KEY && !accessToken)) {
      console.warn("Missing Sheet credentials. Returning mock data.");
      return [
          {
              id: "1234-abcd",
              name: "Priya Sharma",
              email: "priya@example.com",
              documentType: "PAN",
              maskedId: "BXPXXXXX12C",
              loanStatus: "PRE_APPROVED",
              submittedAt: new Date().toISOString()
          },
          {
              id: "5678-efgh",
              name: "Rahul Verma",
              email: "rahul@example.com",
              documentType: "AADHAR",
              maskedId: "XXXX-XXXX-9912",
              loanStatus: "MEETING_SCHEDULED",
              submittedAt: new Date(Date.now() - 86400000).toISOString()
          }
      ];
  }

  try {
     const range = 'Sheet1!A:G';
     
     // Prioritize OAuth access token for private sheets; fall back to API key for public sheets
     let url: string;
     const headers: Record<string, string> = {
         'Content-Type': 'application/json'
     };
     
     if (accessToken) {
         // Use Bearer token — works for both private and public sheets
         url = `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values/${range}`;
         headers['Authorization'] = `Bearer ${accessToken}`;
     } else {
         // API key only — only works if sheet is shared publicly
         url = `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values/${range}?key=${API_KEY}`;
     }

     const response = await fetch(url, { headers });
     
     if (!response.ok) {
         throw new Error(`Sheets API responded with ${response.status}`);
     }

     const data = await response.json();
     if (!data.values || data.values.length === 0) {
         return [];
     }

     // Assume Row 1 is headers.
     const rows = data.values.slice(1);
     return rows.map((row: string[]) => ({
         id: row[0] || '',
         name: row[1] || '',
         email: row[2] || '',
         documentType: row[3] || '',
         maskedId: row[4] || '',
         loanStatus: row[5] || '',
         submittedAt: row[6] || ''
     }));
  } catch (error) {
     console.error("Error fetching applicants:", error);
     return [];
  }
};
