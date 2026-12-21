import dayjs from 'dayjs/esm';
import React from 'react';
import Alert from 'react-bootstrap/Alert';
import Button from 'react-bootstrap/Button';
import ButtonGroup from 'react-bootstrap/ButtonGroup';
import Form from 'react-bootstrap/Form';
import InputGroup from 'react-bootstrap/InputGroup';
import OverlayTrigger from 'react-bootstrap/OverlayTrigger';
import Stack from 'react-bootstrap/Stack';
import Tooltip from 'react-bootstrap/Tooltip';
import { type WithTranslation, withTranslation } from 'react-i18next';

import { ATTACHMENT_ENCRYPTED, ATTACHMENT_OK, ATTACHMENT_WRONG_PASSWORD, getJsonAttachment } from '~/lib/attachments';
import { convertConfigToCurrentVersion, type LegacyConfig } from '~/lib/config-compat';
import type { WithOptionalId } from '~/lib/id-utils';
import { ITINERARY_ITEM, ITINERARY_LINES, ITINERARY_NEW_PAGE, type ItineraryItem } from '~/lib/itinerary-utils';
import { CONFIG_FILE, createPdfConfig, type PdfConfig, type PdfConfigOverrides } from '~/pdf/config';

const STATUS_EMPTY = 'EMPTY';
const STATUS_LOADING = 'LOADING';
const STATUS_ERROR = 'ERROR';
const STATUS_SUCCESS = 'SUCCESS';
const STATUS_PASSWORD_REQUIRED = 'PASSWORD_REQUIRED';
const STATUS_WRONG_PASSWORD = 'WRONG_PASSWORD';

const TEMPLATE_BASIC = 'basic';
const TEMPLATE_ADVANCED = 'advanced';
const TEMPLATE_BLANK = 'blank';
const TEMPLATE_MINIMALISTIC = 'minimalistic';

type Template = typeof TEMPLATE_BASIC | typeof TEMPLATE_ADVANCED | typeof TEMPLATE_BLANK | typeof TEMPLATE_MINIMALISTIC;

type Status =
  | typeof STATUS_EMPTY
  | typeof STATUS_LOADING
  | typeof STATUS_ERROR
  | typeof STATUS_SUCCESS
  | typeof STATUS_PASSWORD_REQUIRED
  | typeof STATUS_WRONG_PASSWORD;

interface ConfigurationSelectorProps extends WithTranslation {
  onConfigChange: (config: PdfConfig, password?: string) => void;
}

interface ConfigurationSelectorState {
  status: Status;
  password: string;
  hasReusedPassword: boolean;
}

class ConfigurationSelector extends React.PureComponent<ConfigurationSelectorProps, ConfigurationSelectorState> {
  state: ConfigurationSelectorState = {
    status: STATUS_EMPTY,
    password: '',
    hasReusedPassword: false,
  };

  pendingFileData: ArrayBuffer | null = null;

  handleTemplateSelect = (event: React.MouseEvent<HTMLElement>) => {
    const { t } = this.props;
    const configOverrides: PdfConfigOverrides = {};
    let dayOfWeek = dayjs.localeData().firstDayOfWeek();

    switch (event.currentTarget.dataset.template) {
      case TEMPLATE_BASIC:
        // The default config
        break;

      case TEMPLATE_ADVANCED:
        configOverrides.dayItineraries = [...Array(7).keys()].map(() => {
          const itinerary = {
            dayOfWeek,
            items: this.generateAdvancedDayItems(dayOfWeek),
            isEnabled: true,
          };
          dayOfWeek = ++dayOfWeek % 7;
          return itinerary;
        });
        configOverrides.weekRetrospectiveItinerary = [
          {
            type: ITINERARY_ITEM,
            value: t('templates.advanced.retrospective.wins', {
              ns: 'config',
            }),
          },
          { type: ITINERARY_LINES, value: 7 },
          {
            type: ITINERARY_ITEM,
            value: t('templates.advanced.retrospective.discoveries', {
              ns: 'config',
            }),
          },
          { type: ITINERARY_LINES, value: 7 },
          {
            type: ITINERARY_ITEM,
            value: t('templates.advanced.retrospective.fails', {
              ns: 'config',
            }),
          },
          { type: ITINERARY_LINES, value: 15 },
        ];
        break;

      case TEMPLATE_BLANK:
        configOverrides.specialDates = [];
        configOverrides.yearNotesItinerary = [];
        configOverrides.habits = [];
        configOverrides.monthItinerary = [];
        configOverrides.todos = [];
        configOverrides.dayItineraries = [...Array(7).keys()].map(() => {
          const itinerary = {
            dayOfWeek,
            items: [],
            isEnabled: true,
          };
          dayOfWeek = ++dayOfWeek % 7;
          return itinerary;
        });
        configOverrides.weekRetrospectiveItinerary = [];
        break;

      case TEMPLATE_MINIMALISTIC:
        configOverrides.specialDates = [];
        configOverrides.isYearNotesEnabled = false;
        configOverrides.yearNotesItinerary = [];
        configOverrides.habits = [];
        configOverrides.isMonthOverviewEnabled = false;
        configOverrides.monthItinerary = [];
        configOverrides.isWeekOverviewEnabled = true;
        configOverrides.todos = [];
        configOverrides.dayItineraries = [...Array(7).keys()].map(() => {
          const itinerary = {
            dayOfWeek,
            items: [],
            isEnabled: false,
          };
          dayOfWeek = ++dayOfWeek % 7;
          return itinerary;
        });
        configOverrides.isWeekRetrospectiveEnabled = false;
        configOverrides.weekRetrospectiveItinerary = [];
        break;

      default:
        return;
    }

    const config = createPdfConfig(configOverrides);

    this.props.onConfigChange(config);
  };

  generateAdvancedDayItems(dayOfWeek: number) {
    const items: WithOptionalId<ItineraryItem>[] = [];
    for (let i = 8; i <= 20; i += 2) {
      items.push({
        type: ITINERARY_ITEM,
        value: i.toString().padStart(2, '0') + ':00',
      });
      items.push({ type: ITINERARY_LINES, value: 2 });
    }

    items.push({ type: ITINERARY_LINES, value: 20 });

    if (dayOfWeek === 1) {
      items.push({ type: ITINERARY_NEW_PAGE, value: '' });
      items.push({
        type: ITINERARY_ITEM,
        value: this.props.t('templates.advanced.day.monday', {
          ns: 'config',
        }),
      });
      items.push({ type: ITINERARY_LINES, value: 50 });
    }

    return items;
  }

  handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    this.setState({
      status: STATUS_LOADING,
      password: '',
      hasReusedPassword: false,
    });

    const reader = new FileReader();
    reader.onload = this.handleFileLoad;

    reader.readAsArrayBuffer(file);
  };

  handleFileLoad = (event: ProgressEvent<FileReader>) => {
    this.pendingFileData = event.target?.result as ArrayBuffer;
    this.loadConfig().catch(() => this.setState({ status: STATUS_ERROR }));
  };

  handlePasswordChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    this.setState({ password: event.target.value });
  };

  handleUnlock = () => {
    this.setState({ status: STATUS_LOADING });
    this.loadConfig(this.state.password).catch(() => this.setState({ status: STATUS_ERROR }));
  };

  handlePasswordKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter') {
      return;
    }

    event.preventDefault();
    this.handleUnlock();
  };

  async loadConfig(password?: string) {
    if (!this.pendingFileData) {
      return;
    }

    const { status, data } = await getJsonAttachment(this.pendingFileData, CONFIG_FILE, password);

    switch (status) {
      case ATTACHMENT_ENCRYPTED:
        this.setState({ status: STATUS_PASSWORD_REQUIRED });
        return;

      case ATTACHMENT_WRONG_PASSWORD:
        this.setState({ status: STATUS_WRONG_PASSWORD });
        return;

      case ATTACHMENT_OK:
        break;

      default:
        this.setState({ status: STATUS_ERROR });
        return;
    }

    this.setState({
      status: STATUS_SUCCESS,
      password: '',
      hasReusedPassword: !!password,
    });

    const newConfig = createPdfConfig(convertConfigToCurrentVersion(data as LegacyConfig));
    this.props.onConfigChange(newConfig, password);
  }

  renderPasswordPrompt(variant: 'warning' | 'danger', message: string) {
    const { t } = this.props;
    return (
      <Alert variant={variant} className="mt-2 mb-0">
        {message}
        <InputGroup className="mt-2">
          <Form.Control
            type="password"
            aria-label={t('configuration.selector.upload.password.label')}
            placeholder={t('configuration.selector.upload.password.label')}
            value={this.state.password}
            onChange={this.handlePasswordChange}
            onKeyDown={this.handlePasswordKeyDown}
          />
          <Button variant="outline-secondary" onClick={this.handleUnlock}>
            {t('configuration.selector.upload.password.unlock')}
          </Button>
        </InputGroup>
      </Alert>
    );
  }

  renderStatusMessage() {
    const { t } = this.props;

    switch (this.state.status) {
      case STATUS_LOADING:
        return (
          <Alert variant="info" className="mt-2 mb-0">
            {t('configuration.selector.upload.loading')}
          </Alert>
        );

      case STATUS_ERROR:
        return (
          <Alert variant="danger" className="mt-2 mb-0">
            {t('configuration.selector.upload.error')}
          </Alert>
        );

      case STATUS_SUCCESS:
        return (
          <Alert variant="success" className="mt-2 mb-0">
            {t('configuration.selector.upload.success')}
            {this.state.hasReusedPassword && ` ${t('configuration.selector.upload.password.reused')}`}
          </Alert>
        );

      case STATUS_PASSWORD_REQUIRED:
        return this.renderPasswordPrompt('warning', t('configuration.selector.upload.password.required'));

      case STATUS_WRONG_PASSWORD:
        return this.renderPasswordPrompt('danger', t('configuration.selector.upload.password.wrong'));

      case STATUS_EMPTY:
      default:
        return null;
    }
  }

  renderButton = ({ template, style }: { template: Template; style: string }) => {
    const { t } = this.props;
    return (
      <OverlayTrigger
        key={template}
        placement="bottom"
        overlay={<Tooltip>{t(`configuration.selector.template.${template}.description`)}</Tooltip>}
      >
        <Button variant={style} data-template={template} onClick={this.handleTemplateSelect}>
          {t(`configuration.selector.template.${template}.label`)}
        </Button>
      </OverlayTrigger>
    );
  };

  render() {
    const { t } = this.props;
    return (
      <Stack>
        <Form.Label>{t('configuration.selector.template.label')}</Form.Label>
        <ButtonGroup aria-label="Config templates">
          {(
            [
              { template: TEMPLATE_BASIC, style: 'info' },
              { template: TEMPLATE_ADVANCED, style: 'primary' },
              { template: TEMPLATE_BLANK, style: 'secondary' },
              { template: TEMPLATE_MINIMALISTIC, style: 'dark' },
            ] as const
          ).map(this.renderButton)}
        </ButtonGroup>
        <Form.Group controlId="configurationFile" className="mt-3">
          <Form.Label>{t('configuration.selector.upload.label')}</Form.Label>
          <Form.Control type="file" accept=".pdf" onChange={this.handleFileChange} />
          {this.renderStatusMessage()}
        </Form.Group>
      </Stack>
    );
  }
}

export default withTranslation(['app', 'config'])(ConfigurationSelector);
