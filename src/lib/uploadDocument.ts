'use client';

export const MAX_DOC_UPLOAD_BYTES = 20 * 1024 * 1024; // 20 MB
const DIRECT_VERCEL_LIMIT_BYTES = 4 * 1024 * 1024; // 4 MB safe under Vercel 4.5 MB body limit
const MAX_LOCAL_TEXT_CHARS = 12000;

export interface ExtractedDocResult {
  fileName?: string;
  charCount?: number;
  method?: 'text' | 'docx' | 'unpdf' | 'gemini-ocr';
  text?: string;
  error?: string;
}

export async function uploadAndExtractDocument(
  file: File,
  onProgress?: (statusMessage: string) => void
): Promise<ExtractedDocResult> {
  if (file.size === 0) {
    return { error: 'The selected file is empty (0 bytes).' };
  }

  if (file.size > MAX_DOC_UPLOAD_BYTES) {
    return {
      error:
        'File exceeds the 20 MB upload limit. Please compress your file or paste the key sections below.',
    };
  }

  const lower = file.name.toLowerCase();
  const isText =
    lower.endsWith('.txt') || lower.endsWith('.md') || file.type.startsWith('text/');

  // Fast path: read large plain text files locally without network upload
  if (isText && file.size > DIRECT_VERCEL_LIMIT_BYTES) {
    onProgress?.('Reading text file locally...');
    const raw = (await file.text()).replace(/\s+/g, ' ').trim();
    if (!raw) {
      return { error: 'No readable text found in this file.' };
    }
    const text = raw.slice(0, MAX_LOCAL_TEXT_CHARS);
    return {
      fileName: file.name,
      charCount: text.length,
      method: 'text',
      text,
    };
  }

  // Standard path (<= 4 MB): direct multipart POST to /api/exam/extract-doc
  if (file.size <= DIRECT_VERCEL_LIMIT_BYTES) {
    onProgress?.('Reading document (PDF, Word .docx, TXT, or Image with Gemini OCR)...');
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch('/api/exam/extract-doc', {
      method: 'POST',
      body: formData,
    });
    const data = (await res.json()) as ExtractedDocResult;
    if (!res.ok) {
      return { error: data.error || 'Could not extract text. Please paste it below.' };
    }
    return data;
  }

  // Large file path (4 MB – 20 MB): direct-to-Supabase Storage signed upload -> server extract & delete
  const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
  onProgress?.(`Uploading ${sizeMb} MB file securely for parsing...`);

  const urlRes = await fetch('/api/exam/upload-url', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fileName: file.name,
      fileType: file.type,
      fileSize: file.size,
    }),
  });

  const urlData = (await urlRes.json()) as {
    signedUrl?: string;
    storagePath?: string;
    error?: string;
  };

  if (!urlRes.ok || !urlData.signedUrl || !urlData.storagePath) {
    return {
      error: urlData.error || 'Could not initialize large file upload.',
    };
  }

  const putRes = await fetch(urlData.signedUrl, {
    method: 'PUT',
    headers: {
      'Content-Type': file.type || 'application/octet-stream',
    },
    body: file,
  });

  if (!putRes.ok) {
    return {
      error: 'Large file transfer failed. Please check your connection and retry.',
    };
  }

  onProgress?.('Extracting text from large document (with Gemini OCR if scanned)...');

  const extractRes = await fetch('/api/exam/extract-doc', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      storagePath: urlData.storagePath,
      fileName: file.name,
      fileType: file.type,
    }),
  });

  const extractData = (await extractRes.json()) as ExtractedDocResult;
  if (!extractRes.ok) {
    return {
      error: extractData.error || 'Could not extract text from this document.',
    };
  }

  return extractData;
}
