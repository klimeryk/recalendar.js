import React from 'react';
import { type WithTranslation, withTranslation } from 'react-i18next';

import Configuration from '~/configuration';
import Navigation from '~/navigation';
import { createPdfConfig, type PdfConfig } from '~/pdf/config';

interface LoaderState {
  config?: PdfConfig;
}

class Loader extends React.Component<WithTranslation, LoaderState> {
  state: LoaderState = {};

  componentDidMount() {
    this.setState({ config: createPdfConfig() });
  }

  render() {
    if (!this.state.config) {
      return null;
    }

    return (
      <>
        <Navigation />
        <Configuration initialState={this.state.config} />
      </>
    );
  }
}

export default withTranslation(['app', 'config'])(Loader);
