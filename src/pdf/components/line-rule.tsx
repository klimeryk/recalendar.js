import { Canvas } from '@react-pdf/renderer';
import React from 'react';

import type { LineMarks, LineRuleSegment, LineStroke } from '~/lib/line-styles';

interface Painter {
  strokeColor: (color: string) => Painter;
  lineWidth: (width: number) => Painter;
  lineCap: (lineCap: string) => Painter;
  dash: (dash: number[]) => Painter;
  moveTo: (x: number, y: number) => Painter;
  lineTo: (x: number, y: number) => Painter;
  stroke: () => Painter;
}

interface LineRuleProps {
  count: number;
  pitch: number;
  stroke: LineStroke | null;
}

class LineRule extends React.PureComponent<LineRuleProps> {
  static defaultProps = {
    count: 1,
    pitch: 0,
  };

  paint = (painter: Painter, availableWidth = 0) => {
    if (!this.props.stroke) {
      return null;
    }

    const { color, rule, marks } = this.props.stroke;
    painter.strokeColor(color);
    if (rule) {
      this.paintRule(painter, availableWidth, rule);
    }

    if (marks) {
      this.paintMarks(painter, availableWidth, marks);
    }

    return null;
  };

  forEachRow(callback: (rowTop: number) => void) {
    const { count, pitch } = this.props;
    for (let i = 0; i < count; i++) {
      callback(i * pitch);
    }
  }

  paintRule(painter: Painter, availableWidth: number, rule: LineRuleSegment) {
    painter.lineWidth(rule.width);
    this.forEachRow((rowTop) => painter.moveTo(0, rowTop + rule.y).lineTo(availableWidth, rowTop + rule.y));
    painter.stroke();
  }

  paintMarks(painter: Painter, availableWidth: number, marks: LineMarks) {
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

export default LineRule;
