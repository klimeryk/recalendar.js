// Copied from react-pdf/blob/@react-pdf/renderer@4.9.2/packages/renderer/src/index.js

import FontStore from '@react-pdf/font';
import layoutDocument from '@react-pdf/layout';
import renderPDF from '@react-pdf/render';
import { createRenderer } from '@react-pdf/renderer';
import PDFDocument from 'pdfkit';

const fontStore = new FontStore();

class BlobPDFDocument extends PDFDocument {
  push(chunk) {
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
let renderer;

// The pdf instance acts as an event emitter for DOM usage.
// We only want to trigger an update when PDF content changes
const events = {};

const pdf = (initialValue, { attachments = [] }) => {
  const onChange = () => {
    const listeners = events.change?.slice() || [];
    for (let i = 0; i < listeners.length; i += 1) {
      listeners[i]();
    }
  };

  const container = { type: 'ROOT', document: null };
  renderer = renderer || createRenderer({ onChange });
  const mountNode = renderer.createContainer(container);

  const updateContainer = (doc) => {
    renderer.updateContainer(doc, mountNode, null);
  };

  if (initialValue) {
    updateContainer(initialValue);
  }

  const render = async (compress = true, PDFDocumentClass = PDFDocument) => {
    const props = container.document.props || {};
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

    const layout = await layoutDocument(container.document, fontStore);

    return renderPDF(ctx, layout);
  };

  const callOnRender = (params = {}) => {
    if (container.document.props.onRender) {
      container.document.props.onRender(params);
    }
  };

  const toBlob = async () => {
    const { blob } = await render(true, BlobPDFDocument);
    callOnRender({ blob });
    return blob;
  };

  const toBuffer = async () => {
    callOnRender();
    return render();
  };

  const on = (event, listener) => {
    if (!events[event]) {
      events[event] = [];
    }
    events[event].push(listener);
  };

  const removeListener = (event, listener) => {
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
