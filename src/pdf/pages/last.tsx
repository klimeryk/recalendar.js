import { Link, Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import React from 'react';
import { Trans, type WithTranslation, withTranslation } from 'react-i18next';

import { getPageSizeInPoints } from '~/lib/device-utils';
import type { PdfConfig } from '~/pdf/config';
import { pageStyle } from '~/pdf/styles';

interface LastPageProps extends WithTranslation<'pdf'> {
  config: PdfConfig;
}

class LastPage extends React.Component<LastPageProps> {
  styles = StyleSheet.create({
    center: {
      flexDirection: 'column',
      height: '100%',
      padding: '0 10',
    },
    title: {
      marginTop: 'auto',
      fontSize: 15,
      textAlign: 'center',
    },
    subtitle: {
      fontSize: 10,
      textAlign: 'center',
      marginBottom: 20,
    },
    page: pageStyle(this.props.config),
  });

  render() {
    const { config, t } = this.props;
    return (
      <Page size={getPageSizeInPoints(config)} wrap={false}>
        <View style={this.styles.page}>
          <View style={this.styles.center}>
            <Text style={this.styles.title}>
              <Trans
                t={t}
                i18nKey="page.last.title"
                components={{
                  recalendar: <Link src="https://recalendar.me" />,
                }}
              />
            </Text>
            <Text style={this.styles.subtitle}>{t('page.last.subtitle')}</Text>
          </View>
        </View>
      </Page>
    );
  }
}

export default withTranslation('pdf')(LastPage);
