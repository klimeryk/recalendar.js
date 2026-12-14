import React from 'react';
import ProgressBar from 'react-bootstrap/ProgressBar';

const UPDATE_INTERVAL = 700;

interface PdfProgressProps {
  expectedTime: number;
}

interface PdfProgressState {
  elapsedTime: number;
}

class PdfProgress extends React.Component<PdfProgressProps, PdfProgressState> {
  state: PdfProgressState = {
    elapsedTime: 0,
  };

  intervalId?: ReturnType<typeof setInterval>;

  componentDidMount() {
    this.intervalId = setInterval(this.updateProgress, UPDATE_INTERVAL);
  }

  componentWillUnmount() {
    clearInterval(this.intervalId);
  }

  updateProgress = () => {
    this.setState({ elapsedTime: this.state.elapsedTime + UPDATE_INTERVAL });
  };

  render() {
    const progress = 100 * (this.state.elapsedTime / this.props.expectedTime);
    return <ProgressBar animated now={progress} />;
  }
}

export default PdfProgress;
