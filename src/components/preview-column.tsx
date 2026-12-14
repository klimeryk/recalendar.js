import React from 'react';
import Card from 'react-bootstrap/Card';
import { type WithTranslation, withTranslation } from 'react-i18next';

import PdfPreviewCard, { type PreviewProps } from '~/components/pdf-preview-card';

type PreviewColumnProps = WithTranslation & PreviewProps;

class PreviewColumn extends React.PureComponent<PreviewColumnProps> {
  render() {
    const { blobUrl, expectedTime, isGeneratingPdf, isGeneratingPreview, onDownload, t } = this.props;
    return (
      <Card className="preview-card flex-lg-grow-1 min-h-0">
        <Card.Header>
          {t('preview.title')} <small className="text-muted">{t('preview.subtitle')}</small>
        </Card.Header>
        <Card.Body className="pb-0 d-flex flex-column min-h-0">
          <PdfPreviewCard
            blobUrl={blobUrl}
            expectedTime={expectedTime}
            isGeneratingPdf={isGeneratingPdf}
            isGeneratingPreview={isGeneratingPreview}
            onDownload={onDownload}
          />
        </Card.Body>
      </Card>
    );
  }
}

export default withTranslation('app')(PreviewColumn);
