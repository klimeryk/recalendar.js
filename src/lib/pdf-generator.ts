import type { ConfigFields } from '~/pdf/config';

export interface PasswordOptions {
  password: string;
  isPasswordEnabledInPreview: boolean;
}

export interface PdfWorkerRequest extends ConfigFields, PasswordOptions {
  isPreview: boolean;
  language: string;
}

export type PdfWorkerResponse = { blob: Blob } | { error: string };

interface PdfGenerationResult {
  blob: Blob;
  duration: number;
}

export function createPdfGenerator() {
  const worker = new Worker(new URL('../worker/pdf.worker.ts', import.meta.url), { type: 'module' });
  let pending: {
    resolve: (result: PdfGenerationResult) => void;
    reject: (error: Error) => void;
    startTime: number;
  } | null = null;

  function takePending() {
    const current = pending;
    pending = null;
    return current;
  }

  worker.onmessage = ({ data }: MessageEvent<PdfWorkerResponse>) => {
    const current = takePending();
    if (!current) {
      return;
    }

    if ('error' in data) {
      current.reject(new Error(data.error));
      return;
    }

    current.resolve({ blob: data.blob, duration: Date.now() - current.startTime });
  };

  worker.onerror = ({ message }) => {
    takePending()?.reject(new Error(message));
  };

  return {
    generate(message: PdfWorkerRequest) {
      return new Promise<PdfGenerationResult>((resolve, reject) => {
        pending = { resolve, reject, startTime: Date.now() };
        worker.postMessage(message);
      });
    },
  };
}
