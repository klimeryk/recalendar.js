import i18n, { changeLanguage } from 'i18next';
import React from 'react';
import Container from 'react-bootstrap/Container';
import Form from 'react-bootstrap/Form';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import Stack from 'react-bootstrap/Stack';
import { type WithTranslation, withTranslation } from 'react-i18next';

import { type FullLocale, getFullySupportedLocales, getPartiallySupportedLocales } from '~/config/i18n';
import { CONFIGURATOR_PATH, FAQ_PATH, FEATURES_PATH, HOME_PATH } from '~/lib/paths';

interface NavigationState {
  language: string;
}

class Navigation extends React.Component<WithTranslation, NavigationState> {
  state: NavigationState = {
    language: i18n.language,
  };

  componentDidMount() {
    i18n.on('languageChanged', this.handleLanguageChange);
  }

  componentWillUnmount() {
    i18n.off('languageChanged', this.handleLanguageChange);
  }

  handleLanguageSelection = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const newLanguage = event.target.value;
    changeLanguage(newLanguage);
  };

  handleLanguageChange = (newLanguage: string) => {
    this.setState({ language: newLanguage });
  };

  renderLanguageOption = (language: FullLocale) => {
    return (
      <option key={language} value={language}>
        {this.props.t(`language.${language}`)}
      </option>
    );
  };

  renderPartialLanguageOption = ({ key, name }: { key: string; name: string }) => {
    return (
      <option key={key} value={key}>
        {name}
      </option>
    );
  };

  render() {
    const { t } = this.props;
    return (
      <Navbar bg="body-tertiary" expand="md">
        <Container fluid>
          <Navbar.Brand href={HOME_PATH}>ReCalendar</Navbar.Brand>
          <Navbar.Toggle aria-controls="basic-navbar-nav" />
          <Navbar.Collapse id="basic-navbar-nav">
            <Nav className="me-auto" variant="pills">
              <Nav.Item>
                <Nav.Link href={HOME_PATH}>{t('navigation.home')}</Nav.Link>
              </Nav.Item>
              <Nav.Item>
                <Nav.Link href={CONFIGURATOR_PATH} active>
                  {t('navigation.configuration')}
                </Nav.Link>
              </Nav.Item>
              <Nav.Item>
                <Nav.Link href={FEATURES_PATH}>{t('navigation.features')}</Nav.Link>
              </Nav.Item>
              <Nav.Item>
                <Nav.Link href={FAQ_PATH}>{t('navigation.faq')}</Nav.Link>
              </Nav.Item>
            </Nav>
            <Stack direction="horizontal">
              <Form.Label column className="me-3 mt-0" htmlFor="languagePicker">
                {t('language.label')}
              </Form.Label>
              <Form.Select
                aria-label={t('language.label')}
                className="language-select"
                value={this.state.language}
                onChange={this.handleLanguageSelection}
              >
                <optgroup label={t('language.full')}>
                  {getFullySupportedLocales().map(this.renderLanguageOption)}
                </optgroup>
                <optgroup label={t('language.partial')}>
                  {getPartiallySupportedLocales().map(this.renderPartialLanguageOption)}
                </optgroup>
              </Form.Select>
            </Stack>
          </Navbar.Collapse>
        </Container>
      </Navbar>
    );
  }
}

export default withTranslation(['app'])(Navigation);
