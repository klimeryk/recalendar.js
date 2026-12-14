interface PdfPreviewProps {
  blobUrl: string;
  title: string;
}

const PdfPreview = ({ blobUrl, title }: PdfPreviewProps) => {
  return <iframe className="w-100 flex-grow-1 min-h-0" title={title} src={blobUrl} />;
};

export default PdfPreview;
