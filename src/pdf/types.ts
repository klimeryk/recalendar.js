import type { Dayjs } from 'dayjs/esm';

import type { PdfConfig } from '~/pdf/config';

export interface PdfPageProps {
  config: PdfConfig;
  date: Dayjs;
}
