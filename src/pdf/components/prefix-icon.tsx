import { Circle, Path, Rect, Svg } from '@react-pdf/renderer';
import React from 'react';

import {
  getPrefixIcon,
  type IconTag,
  ITINERARY_PREFIX_ICON_ATTRIBUTES,
  ITINERARY_PREFIX_VIEW_BOX,
} from '~/lib/itinerary-prefixes';
import type { Style } from '~/pdf/styles';

const ELEMENTS: Record<IconTag, React.ElementType> = {
  circle: Circle,
  path: Path,
  rect: Rect,
};

interface PrefixIconProps {
  color: string;
  prefix?: string;
  size: number;
  style?: Style;
}

class PrefixIcon extends React.PureComponent<PrefixIconProps> {
  render() {
    const { prefix, size, color, style } = this.props;
    const nodes = getPrefixIcon(prefix);
    if (!nodes) {
      return null;
    }

    return (
      <Svg width={size} height={size} viewBox={ITINERARY_PREFIX_VIEW_BOX} style={style}>
        {nodes.map(([tag, attributes], index) =>
          React.createElement(ELEMENTS[tag], {
            key: index,
            stroke: color,
            ...ITINERARY_PREFIX_ICON_ATTRIBUTES,
            ...attributes,
          }),
        )}
      </Svg>
    );
  }
}

export default PrefixIcon;
