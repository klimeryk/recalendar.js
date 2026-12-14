import { Page, StyleSheet, View } from '@react-pdf/renderer';
import React from 'react';
import { type WithTranslation, withTranslation } from 'react-i18next';

import { getWeekNumber } from '~/lib/date';
import { getPageSizeInPoints } from '~/lib/device-utils';
import Header from '~/pdf/components/header';
import Itinerary from '~/pdf/components/itinerary';
import MiniCalendar, { HIGHLIGHT_WEEK } from '~/pdf/components/mini-calendar';
import { weekRetrospectiveLink } from '~/pdf/lib/links';
import { content, pageStyle } from '~/pdf/styles';
import type { PdfPageProps } from '~/pdf/types';
import { splitItemsByPages } from '~/pdf/utils';

type WeekRetrospectivePageProps = WithTranslation<'pdf'> & PdfPageProps;

class WeekRetrospectivePage extends React.Component<WeekRetrospectivePageProps> {
  styles = StyleSheet.create({ content, page: pageStyle(this.props.config) });

  getNameOfWeek() {
    const { date } = this.props;
    const beginningOfWeek = date.startOf('week').format('DD MMMM');
    const endOfWeek = date.endOf('week').format('DD MMMM');
    return `${beginningOfWeek} - ${endOfWeek}`;
  }

  render() {
    const { t, date, config } = this.props;
    const itemsByPage = splitItemsByPages(config.weekRetrospectiveItinerary);
    return (
      <>
        <Page id={weekRetrospectiveLink(date, config)} size={getPageSizeInPoints(config)} wrap={false}>
          <View style={this.styles.page}>
            <Header
              isLeftHanded={config.isLeftHanded}
              title={t('page.retrospective.title')}
              titleSize={15}
              subtitle={this.getNameOfWeek()}
              subtitleSize={18}
              number={getWeekNumber(date).toString()}
              previousLink={weekRetrospectiveLink(date.subtract(1, 'week'), config)}
              nextLink={weekRetrospectiveLink(date.add(1, 'week'), config)}
              calendar={<MiniCalendar date={date} highlightMode={HIGHLIGHT_WEEK} config={config} />}
            />
            <View style={this.styles.content}>
              <Itinerary date={date} items={itemsByPage[0]} config={config} />
            </View>
          </View>
        </Page>
        {itemsByPage.slice(1).map((items, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: static pagination, never reordered
          <Page key={index} size={getPageSizeInPoints(config)} wrap={false}>
            <View style={this.styles.page}>
              <Itinerary date={date} items={items} config={config} />
            </View>
          </Page>
        ))}
      </>
    );
  }
}

export default withTranslation('pdf')(WeekRetrospectivePage);
