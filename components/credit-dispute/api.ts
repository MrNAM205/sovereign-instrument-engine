
import { GenerativePart } from '@google/generative-ai';

export const fileToGenerativePart = (file: File): Promise<GenerativePart> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      if (!dataUrl) {
        reject(new Error("File is empty or could not be read."));
        return;
      }
      const [header, base64Data] = dataUrl.split(',');
      const mimeType = header.match(/:(.*?);/)?.[1];
      if (!mimeType || !base64Data) {
        reject(new Error("Invalid file format."));
        return;
      }
      resolve({
        inlineData: {
          data: base64Data,
          mimeType: mimeType,
        },
      });
    };
    reader.onerror = () => {
      reject(new Error("Failed to read the file."));
    };
    reader.readAsDataURL(file);
  });
};

export const analyzeCreditReport = async (file: File, prompt: string) => {
  const filePart = await fileToGenerativePart(file);
  const response = await fetch('/api/analyze', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      file: filePart,
      prompt: prompt,
    }),
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  return response.body?.getReader();
};

export const generateAffidavit = async (file: File, analysis: string, prompt: string) => {
  const filePart = await fileToGenerativePart(file);
  const response = await fetch('/api/generate-affidavit', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      file: filePart,
      analysis: analysis,
      prompt: prompt,
    }),
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  return response.body?.getReader();
};

export const generateEscalation = async (analysis: string, prompt: string) => {
  const response = await fetch('/api/generate-affidavit', { // Reusing the same API endpoint
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      analysis: analysis, // Sending original affidavit as context
      prompt: prompt,
    }),
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  return response.body?.getReader();
};

export const generateCompletionAffidavit = async (analysis: string, prompt: string) => {
  const response = await fetch('/api/generate-affidavit', { // Reusing the same API endpoint
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, analysis: analysis }), // Send original affidavit for context
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  return response.body?.getReader();
};

