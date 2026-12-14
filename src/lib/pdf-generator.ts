import type { ConfigFields } from '~/pdf/config';

export interface PasswordOptions {
  password: string;
  isPasswordEnabledInPreview: boolean;
}

export interface PdfWorkerRequest extends ConfigFields, PasswordOptions {
  isPreview: boolean;
  language: string;
}

export interface PdfWorkerResponse {
  blob: Blob;
}

interface PdfGenerationResult {
  blob: Blob;
  duration: number;
}

export function createPdfGenerator() {
  const worker = new Worker(new URL('../worker/pdf.worker.ts', import.meta.url), { type: 'module' });
  let pending: { resolve: (result: PdfGenerationResult) => void; startTime: number } | null = null;

  worker.onmessage = ({ data: { blob } }: MessageEvent<PdfWorkerResponse>) => {
    if (!pending) {
      return;
    }

    const { resolve, startTime } = pending;
    pending = null;
    resolve({ blob, duration: Date.now() - startTime });
  };

  return {
    generate(message: PdfWorkerRequest) {
      return new Promise<PdfGenerationResult>((resolve) => {
        pending = { resolve, startTime: Date.now() };
        worker.postMessage(message);
      });
    },
  };
}
