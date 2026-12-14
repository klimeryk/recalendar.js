import { Link, StyleSheet, Text, View } from '@react-pdf/renderer';
import React from 'react';

import type { SpecialDate } from '~/lib/special-dates-utils';
import { defineStyles } from '~/pdf/styles';

interface HeaderProps {
  id?: string;
  calendar: React.ReactNode;
  isLeftHanded: boolean;
  number: string;
  specialItems?: SpecialDate[];
  subtitle: string;
  subtitleSize: number;
  title: string;
  titleLink?: string;
  titleSize: number;
  previousLink: string;
  nextLink: string;
}

function createStyles({
  isLeftHanded,
  subtitleSize,
  titleSize,
}: Pick<HeaderProps, 'isLeftHanded' | 'subtitleSize' | 'titleSize'>) {
  const stylesObject = defineStyles({
    header: {
      flexGrow: 0,
      flexDirection: 'row',
    },
    meta: {
      flexGrow: 1,
      flexDirection: 'column',
      borderRight: '1 solid black',
    },
    dateMain: {
      flexDirection: 'row',
      marginLeft: 'auto',
    },
    dateInfo: {
      flex: 1,
      flexDirection: 'row',
      paddingRight: 5,
    },
    subtitle: {
      marginLeft: 'auto',
      textTransform: 'uppercase',
      textAlign: 'right',
      margin: '0 5',
      fontSize: subtitleSize,
      flex: 1,
    },
    title: {
      textTransform: 'uppercase',
      textDecoration: 'none',
      justifyContent: 'center',
      textAlign: 'right',
      color: 'black',
      padding: '10 5',
      fontSize: titleSize,
      maxWidth: 165,
    },
    arrow: {
      color: '#AAA',
      textDecoration: 'none',
      justifyContent: 'center',
      padding: '10 5',
      fontSize: 20,
    },
    hiddenArrow: {
      opacity: 0,
    },
    dayNumber: {
      fontSize: 55,
      fontWeight: 'bold',
      marginBottom: -5,
    },
    specialItems: {
      flexDirection: 'column',
      width: 130,
    },
    specialItem: {
      fontSize: 10,
      marginLeft: 5,
      fontStyle: 'italic',
    },
  });

  if (isLeftHanded) {
    stylesObject.header.flexDirection = 'row-reverse';

    stylesObject.meta.borderLeft = stylesObject.meta.borderRight;
    stylesObject.meta.borderRight = 'none';

    delete stylesObject.dateMain.marginLeft;
    delete stylesObject.subtitle.marginLeft;

    stylesObject.dateInfo.flexDirection = 'row-reverse';
    stylesObject.subtitle.textAlign = 'left';
  }

  return StyleSheet.create(stylesObject);
}

class Header extends React.PureComponent<HeaderProps> {
  static defaultProps = {
    titleSize: 20,
    subtitleSize: 20,
  };

  styles = createStyles(this.props);

  renderSpecialItems() {
    if (!this.props.specialItems) {
      return null;
    }

    return (
      <View style={this.styles.specialItems}>
        {this.props.specialItems.map(({ id, value }) => (
          <Text key={id} style={this.styles.specialItem}>
            » {value}
          </Text>
        ))}
      </View>
    );
  }

  renderArrow(link: string, symbol: string) {
    if (!link) {
      return <Text style={[this.styles.arrow, this.styles.hiddenArrow]}>{symbol}</Text>;
    }

    return (
      <Link src={'#' + link} style={this.styles.arrow}>
        {symbol}
      </Link>
    );
  }

  render() {
    const { calendar, id, nextLink, number, previousLink, subtitle, title, titleLink } = this.props;

    return (
      <View id={id} style={this.styles.header}>
        <View style={this.styles.meta}>
          <View style={this.styles.dateMain}>
            <Link src={titleLink} style={this.styles.title}>
              {title}
            </Link>
            {this.renderArrow(previousLink, '«')}
            <Text style={this.styles.dayNumber}>{number}</Text>
            {this.renderArrow(nextLink, '»')}
          </View>
          <View style={this.styles.dateInfo}>
            {this.renderSpecialItems()}
            <Text style={this.styles.subtitle}>{subtitle}</Text>
          </View>
        </View>
        {calendar}
      </View>
    );
  }
}

export default Header;
