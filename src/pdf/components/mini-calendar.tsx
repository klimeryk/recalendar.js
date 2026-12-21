import { Link, StyleSheet, Text, View } from '@react-pdf/renderer';
import type { Dayjs } from 'dayjs/esm';
import React from 'react';
import { type WithTranslation, withTranslation } from 'react-i18next';

import { getWeekdays, getWeekendDays, getWeekNumber } from '~/lib/date';
import { findByDate, isEvent, isHoliday, DATE_FORMAT as SPECIAL_DATES_DATE_FORMAT } from '~/lib/special-dates-utils';
import {
  dayPageLink,
  monthOverviewLink,
  weekOverviewLink,
  weekRetrospectiveLink,
  yearOverviewLink,
} from '~/pdf/lib/links';
import type { Style } from '~/pdf/styles';
import type { PdfPageProps } from '~/pdf/types';
import { isInCalendarRange, isRenderedMonth } from '~/pdf/utils';

export const MINI_CALENDAR_WIDTH = 145;

export const HIGHLIGHT_WEEK = 'HIGHLIGHT_WEEK';
export const HIGHLIGHT_DAY = 'HIGHLIGHT_DAY';
export const HIGHLIGHT_NONE = 'HIGHLIGHT_NONE';

type HighlightMode = typeof HIGHLIGHT_WEEK | typeof HIGHLIGHT_DAY | typeof HIGHLIGHT_NONE;

interface MiniCalendarProps extends WithTranslation<'pdf'>, PdfPageProps {
  highlightMode: HighlightMode;
  showArrows: boolean;
}

class MiniCalendar extends React.Component<MiniCalendarProps> {
  static defaultProps: Pick<MiniCalendarProps, 'highlightMode' | 'showArrows'> = {
    highlightMode: HIGHLIGHT_DAY,
    showArrows: true,
  };

  styles = StyleSheet.create({
    body: {
      fontSize: 10,
      width: MINI_CALENDAR_WIDTH,
    },
    week: {
      display: 'flex',
      flexDirection: 'row',
    },
    currentWeek: {
      backgroundColor: '#CCC',
    },
    day: {
      flexGrow: 1,
      flexShrink: 1,
      width: 14,
      textDecoration: 'none',
      color: 'black',
      fontWeight: 'normal',
      textAlign: 'center',
      padding: 2,
    },
    header: {
      flexDirection: 'row',
    },
    monthArrow: {
      flexBasis: 20,
      flexGrow: 0,
      textAlign: 'center',
      padding: '2 5',
      textDecoration: 'none',
      color: '#AAA',
      fontSize: 12,
      fontWeight: 'bold',
    },
    hiddenArrow: {
      opacity: 0,
    },
    monthName: {
      textTransform: 'uppercase',
      padding: '2 5',
      textDecoration: 'none',
      color: '#888',
      fontSize: 12,
      fontWeight: 'bold',
    },
    pushLeft: {
      marginLeft: 'auto',
    },
    pushRight: {
      marginRight: 'auto',
    },
    currentDay: {
      backgroundColor: '#CCC',
    },
    weekendDay: {
      fontWeight: 1000,
    },
    eventDay: {
      padding: 1,
      border: '1px solid #555',
    },
    unlinkedEventDay: {
      paddingTop: 2,
      paddingBottom: 0,
    },
    otherMonthDay: {
      color: '#999',
    },
    noPageDay: {
      color: '#AAA',
      fontStyle: 'italic',
    },
    weekNumber: {
      color: '#999',
      padding: 1,
      borderRight: '1 solid black',
      fontSize: 10,
      justifyContent: 'center',
      width: 20,
    },
    weekRetrospective: {
      color: '#999',
      padding: 1,
      borderLeft: '1 solid black',
      paddingTop: 2,
    },
    weekdayName: {
      fontWeight: 'bold',
      color: 'black',
      padding: 1,
      borderBottom: '1 solid black',
      fontSize: 9,
    },
  });

  renderMonthArrow(date: Dayjs, symbol: string, pushStyle: Style) {
    const { monthArrow, hiddenArrow } = this.styles;
    const { config, showArrows } = this.props;
    const link = showArrows && isRenderedMonth(date, config) && monthOverviewLink(date, config);
    if (!link) {
      return <Text style={[monthArrow, pushStyle, hiddenArrow]}>{symbol}</Text>;
    }

    return (
      <Link src={'#' + link} style={[monthArrow, pushStyle]}>
        {symbol}
      </Link>
    );
  }

  renderMonthName() {
    const { monthName, pushLeft, pushRight, header } = this.styles;
    const { config, date } = this.props;

    return (
      <View style={header}>
        {this.renderMonthArrow(date.subtract(1, 'month'), '<', pushLeft)}
        <Link src={'#' + monthOverviewLink(date, config)} style={monthName}>
          {date.format('MMM')}
        </Link>
        <Link src={'#' + yearOverviewLink()} style={monthName}>
          {date.format('YYYY')}
        </Link>
        {this.renderMonthArrow(date.add(1, 'month'), '>', pushRight)}
      </View>
    );
  }

  renderWeekdayNames() {
    const { t } = this.props;
    const { day, week } = this.styles;
    const weekdays = getWeekdays(this.props.config.firstDayOfWeek);
    const daysOfTheWeek = weekdays.map((dayOfTheWeek) => (
      <Text key={dayOfTheWeek.index} style={[day, this.styles.weekdayName]}>
        {dayOfTheWeek.min}
      </Text>
    ));

    return (
      <View style={week}>
        <Text style={[day, this.styles.weekNumber, this.styles.weekdayName, { paddingTop: 1 }]}>
          {t('calendar.header.week-number')}
        </Text>
        {daysOfTheWeek}
        {this.props.config.isWeekRetrospectiveEnabled && (
          <Text style={[day, this.styles.weekRetrospective, this.styles.weekdayName, { paddingTop: 1 }]}>
            {t('calendar.header.retrospective')}
          </Text>
        )}
      </View>
    );
  }

  renderMonth() {
    let currentWeek = this.props.date.startOf('month').startOf('week');
    const endDate = this.props.date.endOf('month');
    const weekRows: React.ReactElement[] = [];
    while (currentWeek.isBefore(endDate)) {
      weekRows.push(this.renderWeek(currentWeek));
      currentWeek = currentWeek.add(1, 'week');
    }

    return <>{weekRows}</>;
  }

  renderWeek(week: Dayjs) {
    const { config, t } = this.props;
    const { day } = this.styles;
    const days: React.ReactElement[] = [];
    const weekendDays = getWeekendDays(config.weekendDays, config.firstDayOfWeek);
    const weekNumber = getWeekNumber(week);

    for (let i = 0; i < 7; i++) {
      const currentDay = week.add(i, 'days');
      const dayStyles: Style[] = [day];

      if (this.props.highlightMode === HIGHLIGHT_DAY && currentDay.isSame(this.props.date, 'day')) {
        dayStyles.push(this.styles.currentDay);
      }

      if (weekendDays.includes(currentDay.day())) {
        dayStyles.push(this.styles.weekendDay);
      }

      if (currentDay.month() !== this.props.date.month()) {
        dayStyles.push(this.styles.otherMonthDay);
      }

      if (!isInCalendarRange(currentDay, config)) {
        dayStyles.push(this.styles.noPageDay);
      }

      const dayLink = dayPageLink(currentDay, config);
      const specialDateKey = currentDay.format(SPECIAL_DATES_DATE_FORMAT);
      const specialDatesToday = config.specialDates.filter(findByDate(specialDateKey));
      if (specialDatesToday.length > 0) {
        if (specialDatesToday.some(isEvent)) {
          dayStyles.push(this.styles.eventDay);
          if (!dayLink) {
            dayStyles.push(this.styles.unlinkedEventDay);
          }
        }

        if (specialDatesToday.some(isHoliday)) {
          dayStyles.push(this.styles.weekendDay);
        }
      }

      if (dayLink) {
        days.push(
          <Link key={i} src={'#' + dayLink} style={dayStyles}>
            {currentDay.date()}
          </Link>,
        );
      } else {
        days.push(
          <Text key={i} style={dayStyles}>
            {currentDay.date()}
          </Text>,
        );
      }
    }

    const weekStyles: Style[] = [this.styles.week];
    if (this.props.highlightMode === HIGHLIGHT_WEEK && weekNumber === getWeekNumber(this.props.date)) {
      weekStyles.push(this.styles.currentWeek);
    }
    const weekNumberStyles: Style[] = [day, this.styles.weekNumber];
    if (!isInCalendarRange(week, config)) {
      weekNumberStyles.push(this.styles.noPageDay);
    }

    const weekLink = weekOverviewLink(week, config);
    const retrospectiveLink = weekRetrospectiveLink(week, config);
    return (
      <View key={weekNumber} style={weekStyles}>
        {weekLink ? (
          <Link src={'#' + weekLink} style={weekNumberStyles}>
            {weekNumber}
          </Link>
        ) : (
          <Text style={weekNumberStyles}>{weekNumber}</Text>
        )}
        {days}
        {config.isWeekRetrospectiveEnabled &&
          (retrospectiveLink ? (
            <Link src={'#' + retrospectiveLink} style={[day, this.styles.weekRetrospective]}>
              {t('calendar.body.retrospective')}
            </Link>
          ) : (
            <Text style={[day, this.styles.weekRetrospective]} />
          ))}
      </View>
    );
  }

  render() {
    return (
      <View style={this.styles.body}>
        {this.renderMonthName()}
        {this.renderWeekdayNames()}
        {this.renderMonth()}
      </View>
    );
  }
}

export default withTranslation('pdf')(MiniCalendar);
