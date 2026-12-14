import { Canvas } from '@react-pdf/renderer';
import PropTypes from 'prop-types';
import React from 'react';

class LineRule extends React.PureComponent {
  paint = (painter, availableWidth = 0) => {
    const { color, rule, marks } = this.props.stroke;
    painter.strokeColor(color);
    if (rule) {
      this.paintRule(painter, availableWidth, rule);
    }

    if (marks) {
      this.paintMarks(painter, availableWidth, marks);
    }
  };

  forEachRow(callback) {
    const { count, pitch } = this.props;
    for (let i = 0; i < count; i++) {
      callback(i * pitch);
    }
  }

  paintRule(painter, availableWidth, rule) {
    painter.lineWidth(rule.width);
    this.forEachRow((rowTop) => painter.moveTo(0, rowTop + rule.y).lineTo(availableWidth, rowTop + rule.y));
    painter.stroke();
  }

  paintMarks(painter, availableWidth, marks) {
    const { width, y, offset, spacing, dash, linecap, limit } = marks;
    const lastMark = availableWidth - limit;
    if (lastMark < offset) {
      return;
    }

    const end = offset + Math.floor((lastMark - offset) / spacing) * spacing + dash[0];
    painter
      .lineWidth(width)
      .lineCap(linecap || 'butt')
      .dash(dash);
    this.forEachRow((rowTop) => painter.moveTo(offset, rowTop + y).lineTo(end, rowTop + y));
    painter.stroke();
  }

  render() {
    const { count, pitch, stroke } = this.props;
    if (!stroke) {
      return null;
    }

    return (
      <Canvas
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: stroke.height + (count - 1) * pitch,
        }}
        paint={this.paint}
      />
    );
  }
}

LineRule.defaultProps = {
  count: 1,
  pitch: 0,
};

LineRule.propTypes = {
  count: PropTypes.number,
  pitch: PropTypes.number,
  stroke: PropTypes.object,
};

export default LineRule;
