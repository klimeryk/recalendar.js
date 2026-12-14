import { Link, Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import type { Dayjs } from 'dayjs/esm';
import React from 'react';
import { type WithTranslation, withTranslation } from 'react-i18next';

import { getWeekNumber } from '~/lib/date';
import { getPageSizeInPoints } from '~/lib/device-utils';
import { findByDate, HOLIDAY_DAY_TYPE, DATE_FORMAT as SPECIAL_DATES_DATE_FORMAT } from '~/lib/special-dates-utils';
import Header from '~/pdf/components/header';
import MiniCalendar, { HIGHLIGHT_WEEK } from '~/pdf/components/mini-calendar';
import { dayPageLink, weekOverviewLink } from '~/pdf/lib/links';
import { content, pageStyle } from '~/pdf/styles';
import type { PdfPageProps } from '~/pdf/types';

type WeekOverviewPageProps = WithTranslation<'pdf'> & PdfPageProps;

class WeekOverviewPage extends React.Component<WeekOverviewPageProps> {
  styles = StyleSheet.create({
    days: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      flexGrow: 1,
      paddingTop: 1,
      paddingLeft: 1,
    },
    day: {
      width: '33.5%',
      height: '33.5%',
      border: '1 solid black',
      flexDirection: 'column',
      marginTop: -1,
      marginLeft: -1,
      padding: 5,
      textDecoration: 'none',
      color: 'black',
    },
    dayDate: {
      flexDirection: 'row',
      flexGrow: 1,
      marginBottom: 2,
    },
    dayOfWeek: {
      fontSize: 12,
      fontWeight: 'bold',
    },
    shortDate: {
      fontSize: 12,
      textTransform: 'uppercase',
      marginLeft: 'auto',
    },
    todos: {
      width: '66.6%',
      height: '33.5%',
      flexDirection: 'column',
      padding: 5,
    },
    todo: {
      fontSize: 10,
    },
    specialItem: {
      fontSize: 10,
    },
    content,
    page: pageStyle(this.props.config),
  });

  getNameOfWeek() {
    const { date } = this.props;
    const beginningOfWeek = date.startOf('week').format('DD MMMM');
    const endOfWeek = date.endOf('week').format('DD MMMM');
    return `${beginningOfWeek} - ${endOfWeek}`;
  }

  renderDays() {
    const { date } = this.props;
    let currentDate = date.startOf('week');
    const endOfWeek = date.endOf('week');
    const days: React.ReactElement[] = [];
    while (currentDate.isBefore(endOfWeek)) {
      days.push(this.renderDay(currentDate));
      currentDate = currentDate.add(1, 'day');
    }

    days.push(this.renderTodos());

    return days;
  }

  renderDay(day: Dayjs) {
    const { config } = this.props;
    const isEnabled = config.dayItineraries[day.weekday()]?.isEnabled;
    const specialDateKey = day.format(SPECIAL_DATES_DATE_FORMAT);
    const specialItems = config.specialDates.filter(findByDate(specialDateKey));
    const dayContent = (
      <View style={{ flexDirection: 'column' }}>
        <View style={this.styles.dayDate}>
          <Text style={this.styles.dayOfWeek}>{day.format('dddd')}</Text>
          <Text style={this.styles.shortDate}>{day.format('DD MMM')}</Text>
        </View>
        {specialItems.map(({ id, type, value }) => (
          <Text
            key={id}
            style={[this.styles.specialItem, { fontWeight: type === HOLIDAY_DAY_TYPE ? 'bold' : 'normal' }]}
          >
            » {value}
          </Text>
        ))}
      </View>
    );

    if (!isEnabled) {
      return (
        <View key={day.unix()} style={this.styles.day}>
          {dayContent}
        </View>
      );
    }

    return (
      <Link key={day.unix()} style={this.styles.day} src={'#' + dayPageLink(day, config)}>
        {dayContent}
      </Link>
    );
  }

  renderTodos() {
    return (
      <View key={'todos'} style={this.styles.todos}>
        {this.props.config.todos.map(({ id, value }) => (
          <Text key={id} style={this.styles.todo}>
            {value}
          </Text>
        ))}
      </View>
    );
  }

  render() {
    const { t, date, config } = this.props;
    return (
      <Page id={weekOverviewLink(date, config)} size={getPageSizeInPoints(config)} wrap={false}>
        <View style={this.styles.page}>
          <Header
            isLeftHanded={config.isLeftHanded}
            title={t('page.week.title')}
            subtitle={this.getNameOfWeek()}
            number={getWeekNumber(date).toString()}
            previousLink={weekOverviewLink(date.subtract(1, 'week'), config)}
            nextLink={weekOverviewLink(date.add(1, 'week'), config)}
            calendar={<MiniCalendar date={date} highlightMode={HIGHLIGHT_WEEK} config={config} />}
          />
          <View style={this.styles.days}>{this.renderDays()}</View>
        </View>
      </Page>
    );
  }
}

export default withTranslation('pdf')(WeekOverviewPage);
