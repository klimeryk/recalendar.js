import { Page, StyleSheet, View } from '@react-pdf/renderer';
import React from 'react';

import { getPageSizeInPoints } from '~/lib/device-utils';
import type { ItineraryItem } from '~/lib/itinerary-utils';
import { findByDate, DATE_FORMAT as SPECIAL_DATES_DATE_FORMAT } from '~/lib/special-dates-utils';
import Header from '~/pdf/components/header';
import Itinerary from '~/pdf/components/itinerary';
import MiniCalendar from '~/pdf/components/mini-calendar';
import { dayPageLink, monthOverviewLink, nextDayPageLink, previousDayPageLink } from '~/pdf/lib/links';
import { content, pageStyle } from '~/pdf/styles';
import type { PdfPageProps } from '~/pdf/types';
import { splitItemsByPages } from '~/pdf/utils';

class DayPage extends React.Component<PdfPageProps> {
  styles = StyleSheet.create({ content, page: pageStyle(this.props.config) });

  renderExtraItems = (items: ItineraryItem[], index: number) => (
    <Page key={index} size={getPageSizeInPoints(this.props.config)} wrap={false}>
      <View style={this.styles.page}>
        <Itinerary date={this.props.date} items={items} config={this.props.config} />
      </View>
    </Page>
  );

  render() {
    const { date, config } = this.props;
    const dayItinerary = config.dayItineraries[date.weekday()];
    if (!dayItinerary?.isEnabled) {
      return null;
    }
    const itemsByPage = splitItemsByPages(dayItinerary.items);

    const specialDateKey = this.props.date.format(SPECIAL_DATES_DATE_FORMAT);
    const specialItems = this.props.config.specialDates.filter(findByDate(specialDateKey));
    return (
      <>
        <Page id={dayPageLink(date, config)} size={getPageSizeInPoints(config)} wrap={false}>
          <View style={this.styles.page}>
            <Header
              isLeftHanded={config.isLeftHanded}
              title={date.format('MMMM')}
              titleLink={'#' + monthOverviewLink(date, config)}
              subtitle={date.format('dddd')}
              number={date.format('DD')}
              previousLink={previousDayPageLink(date, config)}
              nextLink={nextDayPageLink(date, config)}
              calendar={<MiniCalendar date={date} config={config} />}
              specialItems={specialItems}
            />
            <View style={this.styles.content}>
              <Itinerary date={date} items={itemsByPage[0]} config={config} />
            </View>
          </View>
        </Page>
        {itemsByPage.slice(1).map(this.renderExtraItems)}
      </>
    );
  }
}

export default DayPage;
