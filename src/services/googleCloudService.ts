// Google Cloud Platform API integrations for Translation and Text-to-Speech

const CLOUD_API_KEY = import.meta.env.VITE_GOOGLE_CLOUD_API_KEY || '';

export const translateText = async (text: string, targetLanguage: string): Promise<string> => {
   if (!CLOUD_API_KEY) {
       console.warn("Missing Google Cloud API Key for Translation. Returning original text.");
       return `[${targetLanguage.toUpperCase()} Mock Translation] ${text}`;
   }

   try {
       const url = `https://translation.googleapis.com/language/translate/v2?key=${CLOUD_API_KEY}`;
       const response = await fetch(url, {
           method: 'POST',
           headers: { 'Content-Type': 'application/json' },
           body: JSON.stringify({
               q: [text],
               target: targetLanguage
           })
       });

       const data = await response.json();
       if (!response.ok) throw new Error(data.error?.message || 'Failed to translate');
       
       return data.data.translations[0].translatedText;
   } catch (error) {
       console.error("Translation error:", error);
       return "Translation temporarily unavailable.";
   }
};

export const synthesizeSpeech = async (text: string, languageCode: string): Promise<string> => {
   if (!CLOUD_API_KEY) {
      console.warn("Missing GCP API Key for TTS. Mocking audio synthesis completion.");
      return "mock_audio_base64_string";
   }

   try {
       const url = `https://texttospeech.googleapis.com/v1/text:synthesize?key=${CLOUD_API_KEY}`;
       const response = await fetch(url, {
           method: 'POST',
           headers: { 'Content-Type': 'application/json' },
           body: JSON.stringify({
               input: { text },
               voice: { languageCode, name: `${languageCode}-Standard-A` }, // Defaults to standard voices for broad availability
               audioConfig: { audioEncoding: 'MP3' }
           })
       });

       const data = await response.json();
       if (!response.ok) throw new Error(data.error?.message || 'Failed to synthesize speech');
       
       return data.audioContent; // This is a base64 encoded string of MP3 audio
   } catch (error) {
       console.error("TTS error:", error);
       throw error;
   }
};
