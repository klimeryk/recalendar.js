// Copied from react-pdf/blob/@react-pdf/renderer@4.9.2/packages/renderer/src/index.js

import FontStore from '@react-pdf/font';
import layoutWithoutFontStore, {
  type DocumentNode,
  type OnRenderProps,
  type PageLayout,
  type PageMode,
  type SafeDocumentNode,
} from '@react-pdf/layout';
import renderPDF from '@react-pdf/render';
import { createRenderer } from '@react-pdf/renderer';
import PDFDocument from 'pdfkit';
import type { ReactElement } from 'react';

interface Container {
  type: 'ROOT';
  document: DocumentNode | null;
}

declare module '@react-pdf/renderer' {
  function createRenderer(options: { onChange?: () => void }): {
    createContainer: (container: Container) => unknown;
    updateContainer: (element: ReactElement | null, mountNode: unknown, parentComponent: null) => void;
  };
}

interface Attachment {
  src: string;
  options?: PDFKit.Mixins.PDFAttachmentOptions;
}

type PDFDocumentOptions = PDFKit.PDFDocumentOptions & { pageLayout?: PageLayout; pageMode?: PageMode };

const layoutDocument: (document: DocumentNode, fontStore: FontStore) => Promise<SafeDocumentNode> =
  layoutWithoutFontStore;

const fontStore = new FontStore();

class BlobPDFDocument extends PDFDocument {
  declare chunks?: BlobPart[];
  declare blob: Blob;

  push(chunk: BlobPart | null) {
    this.chunks ??= [];
    if (chunk === null) {
      this.blob = new Blob(this.chunks, { type: 'application/pdf' });
    } else {
      this.chunks.push(chunk);
    }
    return true;
  }
}

// We must keep a single renderer instance, otherwise React will complain
let renderer: ReturnType<typeof createRenderer> | undefined;

// The pdf instance acts as an event emitter for DOM usage.
// We only want to trigger an update when PDF content changes
const events: Record<string, (() => void)[]> = {};

const pdf = (initialValue: ReactElement | null, { attachments = [] }: { attachments?: Attachment[] }) => {
  const onChange = () => {
    const listeners = events.change?.slice() || [];
    for (let i = 0; i < listeners.length; i += 1) {
      listeners[i]?.();
    }
  };

  const container: Container = { type: 'ROOT', document: null };
  renderer = renderer || createRenderer({ onChange });
  const pdfRenderer = renderer;
  const mountNode = pdfRenderer.createContainer(container);

  const updateContainer = (doc: ReactElement | null) => {
    pdfRenderer.updateContainer(doc, mountNode, null);
  };

  if (initialValue) {
    updateContainer(initialValue);
  }

  const render = async <T extends PDFKit.PDFDocument>(
    compress: boolean,
    PDFDocumentClass: new (options: PDFDocumentOptions) => T,
  ) => {
    const props = container.document!.props || {};
    const { pdfVersion, language, pageLayout, pageMode } = props;

    const ctx = new PDFDocumentClass({
      compress,
      pdfVersion,
      lang: language,
      displayTitle: true,
      autoFirstPage: false,
      pageLayout,
      pageMode,
    });

    attachments.forEach(({ src, options = {} }) => {
      ctx.file(src, options);
    });

    const layout = await layoutDocument(container.document!, fontStore);

    renderPDF(ctx as unknown as Parameters<typeof renderPDF>[0], layout);
    return ctx;
  };

  const callOnRender = (params: OnRenderProps = {}) => {
    if (container.document!.props.onRender) {
      container.document!.props.onRender(params);
    }
  };

  const toBlob = async () => {
    const { blob } = await render(true, BlobPDFDocument);
    callOnRender({ blob });
    return blob;
  };

  const toBuffer = async () => {
    callOnRender();
    return render(true, PDFDocument);
  };

  const on = (event: string, listener: () => void) => {
    if (!events[event]) {
      events[event] = [];
    }
    events[event].push(listener);
  };

  const removeListener = (event: string, listener: () => void) => {
    if (!events[event]) {
      return;
    }
    const idx = events[event].indexOf(listener);
    if (idx > -1) {
      events[event].splice(idx, 1);
    }
  };

  return {
    on,
    container,
    toBlob,
    toBuffer,
    removeListener,
    updateContainer,
  };
};

const Font = fontStore;

export { Font, pdf };
