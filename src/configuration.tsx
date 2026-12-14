import dayjs from 'dayjs/esm';
import i18n, { changeLanguage } from 'i18next';
import React from 'react';
import Accordion from 'react-bootstrap/Accordion';
import Button from 'react-bootstrap/Button';
import Col from 'react-bootstrap/Col';
import Container from 'react-bootstrap/Container';
import Form from 'react-bootstrap/Form';
import Row from 'react-bootstrap/Row';
import Spinner from 'react-bootstrap/Spinner';
import Stack from 'react-bootstrap/Stack';
import { type WithTranslation, withTranslation } from 'react-i18next';

import PdfProgress from '~/components/pdf-progress';
import PreviewColumn from '~/components/preview-column';
import CalendarSettings from '~/configuration-form/calendar-settings';
import ConfigurationSelector from '~/configuration-form/configuration-selector';
import DayItineraries from '~/configuration-form/day-itineraries';
import DeviceSettings from '~/configuration-form/device-settings';
import ItemsList from '~/configuration-form/items-list';
import ItineraryAccordionItem from '~/configuration-form/itinerary-accordion-item';
import LineSettings from '~/configuration-form/line-settings';
import PasswordSettings from '~/configuration-form/password-settings';
import SpecialDates from '~/configuration-form/special-dates';
import ToggleSection from '~/configuration-form/toggle-section';
import type { DayItineraryHandlers, FieldChangeHandler, ListHandlers, ToggleHandler } from '~/configuration-form/types';
import { CUSTOM, getPageProperties, getSidebarOffset } from '~/lib/device-utils';
import { downloadBlob } from '~/lib/download';
import type { Identified } from '~/lib/id-utils';
import type { ItineraryItem } from '~/lib/itinerary-utils';
import { addItem, cloneItems, moveItem, removeItem, updateItem } from '~/lib/list-utils';
import { createPdfGenerator, type PasswordOptions, type PdfWorkerRequest } from '~/lib/pdf-generator';
import { isHorizontalSidebar, SIDEBAR_LEFT, SIDEBAR_RIGHT } from '~/lib/sidebar-utils';
import type { SpecialDate } from '~/lib/special-dates-utils';
import {
  byDayOfWeek,
  type ConfigFields,
  type DayItinerary,
  type ListField,
  type ListItem,
  type PdfConfig,
  pickConfigFields,
} from '~/pdf/config';

import 'bootstrap/dist/css/bootstrap.min.css';
import '~/theme.css';
import './app.css';

type ToggleField =
  | 'isYearNotesEnabled'
  | 'isMonthOverviewEnabled'
  | 'isWeekOverviewEnabled'
  | 'isWeekRetrospectiveEnabled';

interface ConfigurationProps extends WithTranslation {
  initialState: PdfConfig;
}

interface ConfigurationState extends ConfigFields, PasswordOptions {
  isGeneratingPdf: boolean;
  isGeneratingPreview: boolean;
  blobUrl: string | null;
  lastPreviewTime: number;
  lastFullTime: number | null;
}

class Configuration extends React.PureComponent<ConfigurationProps, ConfigurationState> {
  state: ConfigurationState = {
    isGeneratingPdf: false,
    isGeneratingPreview: false,
    blobUrl: null,
    lastPreviewTime: 10000,
    lastFullTime: null,
    password: '',
    isPasswordEnabledInPreview: true,
    ...pickConfigFields(this.props.initialState),
  };

  pdfGenerator: ReturnType<typeof createPdfGenerator>;
  listHandlers: { [F in ListField]: ListHandlers<ConfigFields[F][number]> };
  dayItineraryHandlers: DayItineraryHandlers[];
  toggleHandlers: Record<ToggleField, ToggleHandler>;

  constructor(props: ConfigurationProps) {
    super(props);

    this.pdfGenerator = createPdfGenerator();

    this.listHandlers = {
      habits: this.createListHandlers<ListItem>((update) => this.setState((prev) => ({ habits: update(prev.habits) }))),
      todos: this.createListHandlers<ListItem>((update) => this.setState((prev) => ({ todos: update(prev.todos) }))),
      yearNotesItinerary: this.createListHandlers<ItineraryItem>((update) =>
        this.setState((prev) => ({ yearNotesItinerary: update(prev.yearNotesItinerary) })),
      ),
      monthItinerary: this.createListHandlers<ItineraryItem>((update) =>
        this.setState((prev) => ({ monthItinerary: update(prev.monthItinerary) })),
      ),
      weekRetrospectiveItinerary: this.createListHandlers<ItineraryItem>((update) =>
        this.setState((prev) => ({ weekRetrospectiveItinerary: update(prev.weekRetrospectiveItinerary) })),
      ),
      specialDates: this.createListHandlers<SpecialDate>((update) =>
        this.setState((prev) => ({ specialDates: update(prev.specialDates) })),
      ),
    };
    this.dayItineraryHandlers = [...Array(7).keys()].map((index) => ({
      ...this.createListHandlers<ItineraryItem>((update) =>
        this.updateDayItinerary(index, (day) => ({ ...day, items: update(day.items) })),
      ),
      onCopy: () => this.copyDayItinerary(index),
      onToggle: (isEnabled) => this.updateDayItinerary(index, (day) => ({ ...day, isEnabled })),
    }));
    this.toggleHandlers = {
      isYearNotesEnabled: (isYearNotesEnabled) => this.setState({ isYearNotesEnabled }),
      isMonthOverviewEnabled: (isMonthOverviewEnabled) => this.setState({ isMonthOverviewEnabled }),
      isWeekOverviewEnabled: (isWeekOverviewEnabled) => this.setState({ isWeekOverviewEnabled }),
      isWeekRetrospectiveEnabled: (isWeekRetrospectiveEnabled) => this.setState({ isWeekRetrospectiveEnabled }),
    };
  }

  componentDidMount() {
    i18n.on('languageChanged', this.handleLanguageChange);
  }

  componentWillUnmount() {
    i18n.off('languageChanged', this.handleLanguageChange);
  }

  componentDidUpdate(_prevProps: ConfigurationProps, prevState: ConfigurationState) {
    if (prevState.blobUrl && prevState.blobUrl !== this.state.blobUrl) {
      // Each refresh generates a new blob - and it will be kept in the memory
      // until the window is refreshed/unloaded. To keep memory consumption low
      // lets explicitly release the stale blob.
      // See https://developer.mozilla.org/en-US/docs/Web/API/URL/revokeObjectURL
      URL.revokeObjectURL(prevState.blobUrl);
    }
  }

  createListHandlers<T extends Identified>(update: (updater: (items: T[]) => T[]) => void): ListHandlers<T> {
    return {
      onAdd: (item) => update((items) => addItem(items, item)),
      onChange: (id, changes) => update((items) => updateItem(items, id, changes)),
      onMove: (oldId, newId) => update((items) => moveItem(items, oldId, newId)),
      onRemove: (id) => update((items) => removeItem(items, id)),
    };
  }

  updateDayItinerary(index: number, updater: (day: DayItinerary) => DayItinerary) {
    this.setState((prev) => ({
      dayItineraries: prev.dayItineraries.map((day, dayIndex) => (dayIndex === index ? updater(day) : day)),
    }));
  }

  copyDayItinerary(sourceIndex: number) {
    this.setState((prev) => {
      const source = prev.dayItineraries[sourceIndex];
      if (!source) {
        return null;
      }
      return {
        dayItineraries: prev.dayItineraries.map((day, index) =>
          index === sourceIndex ? day : { ...day, isEnabled: source.isEnabled, items: cloneItems(source.items) },
        ),
      };
    });
  }

  handleConfigChange = (newConfig: PdfConfig, password?: string) => {
    this.setState((prev) => ({ ...pickConfigFields(newConfig), password: password || prev.password }));
    changeLanguage(newConfig.language);
  };

  handleLanguageChange = () => {
    dayjs.updateLocale(i18n.language, {
      weekStart: this.state.firstDayOfWeek,
    });
  };

  handleFieldChange: FieldChangeHandler = (event) => {
    let targetId = event.target.id;

    let value: unknown =
      event.target.type !== 'checkbox' ? event.target.value : (event.target as HTMLInputElement).checked;
    if (event.target.type === 'number' || event.target.dataset.type === 'number') {
      value = Number(value);
    }

    if (targetId === 'resolutionX' || targetId === 'resolutionY') {
      value = targetId === 'resolutionX' ? [value, this.state.pageSize[1]] : [this.state.pageSize[0], value];
      targetId = 'pageSize';
    }

    this.setState({ [targetId]: value } as Pick<ConfigurationState, keyof ConfigFields>);

    switch (event.target.id) {
      case 'firstDayOfWeek':
        this.handleFirstDayOfWeekChange(value as number);
        break;

      case 'device':
        this.handleDeviceChange(value as string);
        break;

      case 'isLeftHanded':
        this.handleLeftHandedChange(value as boolean);
        break;
    }
  };

  handleDeviceChange = (device: string) => {
    if (device === CUSTOM) {
      return;
    }

    const { dpi, pageSize } = getPageProperties(device);
    this.setState({ dpi, pageSize });
    if (this.isSidebarEnabled()) {
      this.setState({ sidebarOffset: getSidebarOffset(device) });
    }
  };

  handleLeftHandedChange = (isLeftHanded: boolean) => {
    if (!isHorizontalSidebar(this.state.sidebarPosition)) {
      return;
    }

    this.setState({
      sidebarPosition: isLeftHanded ? SIDEBAR_RIGHT : SIDEBAR_LEFT,
    });
  };

  handleSidebarToggle: ToggleHandler = (checked) => {
    if (!checked) {
      this.setState({ sidebarOffset: 0 });
      return;
    }

    this.setState((prev) => ({
      sidebarOffset: getSidebarOffset(prev.device),
      sidebarPosition: prev.isLeftHanded ? SIDEBAR_RIGHT : SIDEBAR_LEFT,
    }));
  };

  isSidebarEnabled() {
    return this.state.sidebarOffset > 0;
  }

  handleFirstDayOfWeekChange = (newFirstDayOfWeek: number) => {
    dayjs.updateLocale(i18n.language, {
      weekStart: newFirstDayOfWeek,
    });

    const newFirstDayOfWeekIndex = this.state.dayItineraries.findIndex(byDayOfWeek(newFirstDayOfWeek));
    if (newFirstDayOfWeekIndex === -1) {
      return;
    }

    const dayItinerariesReordered = [
      ...this.state.dayItineraries.slice(newFirstDayOfWeekIndex),
      ...this.state.dayItineraries.slice(0, newFirstDayOfWeekIndex),
    ];

    this.setState({ dayItineraries: dayItinerariesReordered });
  };

  handleWeekendChange = (dayOfWeek: number, checked: boolean) => {
    const newWeekendDays = [...this.state.weekendDays];
    const indexInArray = newWeekendDays.indexOf(dayOfWeek);
    if (checked) {
      if (indexInArray === -1) {
        newWeekendDays.push(dayOfWeek);
      }
    } else if (indexInArray !== -1) {
      newWeekendDays.splice(indexInArray, 1);
    }

    this.setState({ weekendDays: newWeekendDays });
  };

  getWorkerMessage(isPreview: boolean): PdfWorkerRequest {
    return {
      isPreview,
      language: i18n.language,
      password: this.state.password,
      isPasswordEnabledInPreview: this.state.isPasswordEnabledInPreview,
      ...pickConfigFields(this.state),
    };
  }

  handlePreview = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    this.setState({ isGeneratingPreview: true });

    const { blob, duration } = await this.pdfGenerator.generate(this.getWorkerMessage(true));
    this.setState({
      blobUrl: URL.createObjectURL(blob),
      isGeneratingPreview: false,
      lastPreviewTime: duration,
    });
  };

  handleDownload = async () => {
    this.setState({ isGeneratingPdf: true });

    const { blob, duration } = await this.pdfGenerator.generate(this.getWorkerMessage(false));
    this.setState({ isGeneratingPdf: false, lastFullTime: duration });
    downloadBlob(blob, 'recalendar.pdf');
  };

  renderConfigurationForm() {
    const { t } = this.props;
    const { isGeneratingPdf, isGeneratingPreview } = this.state;
    return (
      <Form onSubmit={this.handlePreview}>
        <Accordion defaultActiveKey="start" className="my-3">
          <Accordion.Item eventKey="start">
            <Accordion.Header>{t('configuration.selector.label')}</Accordion.Header>
            <Accordion.Body>
              <ConfigurationSelector onConfigChange={this.handleConfigChange} />
            </Accordion.Body>
          </Accordion.Item>
          <Accordion.Item eventKey="general">
            <Accordion.Header>{t('configuration.general.label')}</Accordion.Header>
            <Accordion.Body>
              <DeviceSettings
                device={this.state.device}
                dpi={this.state.dpi}
                pageSize={this.state.pageSize}
                fontFamily={this.state.fontFamily}
                isLeftHanded={this.state.isLeftHanded}
                sidebarPosition={this.state.sidebarPosition}
                sidebarOffset={this.state.sidebarOffset}
                onChange={this.handleFieldChange}
                onSidebarToggle={this.handleSidebarToggle}
              />
              <CalendarSettings
                year={this.state.year}
                month={this.state.month}
                firstDayOfWeek={this.state.firstDayOfWeek}
                monthCount={this.state.monthCount}
                weekendDays={this.state.weekendDays}
                onChange={this.handleFieldChange}
                onWeekendChange={this.handleWeekendChange}
              />
              <LineSettings
                lineStyle={this.state.lineStyle}
                lineHeightPixels={this.state.lineHeightPixels}
                lineSpacingPixels={this.state.lineSpacingPixels}
                lineOpacity={this.state.lineOpacity}
                onChange={this.handleFieldChange}
              />
              <PasswordSettings
                password={this.state.password}
                isPasswordEnabledInPreview={this.state.isPasswordEnabledInPreview}
                onChange={this.handleFieldChange}
              />
            </Accordion.Body>
          </Accordion.Item>
          <SpecialDates
            year={this.state.year}
            month={this.state.month}
            monthCount={this.state.monthCount}
            items={this.state.specialDates}
            onAdd={this.listHandlers.specialDates.onAdd}
            onRemove={this.listHandlers.specialDates.onRemove}
          />
          <ToggleSection
            id="isYearNotesEnabled"
            title={t('configuration.year.notes.title')}
            description={t('configuration.year.notes.description')}
            toggledOn={this.state.isYearNotesEnabled}
            onToggle={this.toggleHandlers.isYearNotesEnabled}
            defaultActiveKey="yearNotesItinerary"
          >
            <ItineraryAccordionItem
              eventKey="yearNotesItinerary"
              title={t('configuration.year.notes.itinerary.title')}
              itinerary={this.state.yearNotesItinerary}
              {...this.listHandlers.yearNotesItinerary}
            />
          </ToggleSection>
          <ToggleSection
            id="isMonthOverviewEnabled"
            title={t('configuration.month.title')}
            description={t('configuration.month.description')}
            toggledOn={this.state.isMonthOverviewEnabled}
            onToggle={this.toggleHandlers.isMonthOverviewEnabled}
            defaultActiveKey="habits"
          >
            <ItemsList
              eventKey="habits"
              title={t('configuration.month.habits.title')}
              items={this.state.habits}
              {...this.listHandlers.habits}
            />
            <ItineraryAccordionItem
              eventKey="monthItinerary"
              title={t('configuration.month.itinerary.title')}
              itinerary={this.state.monthItinerary}
              {...this.listHandlers.monthItinerary}
            />
          </ToggleSection>
          <ToggleSection
            id="isWeekOverviewEnabled"
            title={t('configuration.week.title')}
            description={t('configuration.week.description')}
            toggledOn={this.state.isWeekOverviewEnabled}
            onToggle={this.toggleHandlers.isWeekOverviewEnabled}
            defaultActiveKey="todos"
          >
            <ItemsList
              eventKey="todos"
              title={t('configuration.week.todos.title')}
              items={this.state.todos}
              {...this.listHandlers.todos}
            />
          </ToggleSection>
          <DayItineraries
            firstDayOfWeek={this.state.firstDayOfWeek}
            dayItineraries={this.state.dayItineraries}
            handlers={this.dayItineraryHandlers}
          />
          <ToggleSection
            id="isWeekRetrospectiveEnabled"
            title={t('configuration.week.retrospective.title')}
            description={t('configuration.week.retrospective.description')}
            toggledOn={this.state.isWeekRetrospectiveEnabled}
            onToggle={this.toggleHandlers.isWeekRetrospectiveEnabled}
            defaultActiveKey="weekRetrospectiveItinerary"
          >
            <ItineraryAccordionItem
              eventKey="weekRetrospectiveItinerary"
              title={t('configuration.week.retrospective.itinerary.title')}
              itinerary={this.state.weekRetrospectiveItinerary}
              {...this.listHandlers.weekRetrospectiveItinerary}
            />
          </ToggleSection>
        </Accordion>
        <Stack direction="vertical" gap={2} className="pt-3 position-sticky bg-body refresh-button">
          <Button variant="primary" className="w-100" disabled={isGeneratingPreview || isGeneratingPdf} type="submit">
            {isGeneratingPreview ? (
              <>
                <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" className="me-1" />
                {t('configuration.button.generating')}
              </>
            ) : (
              t('configuration.button.refresh')
            )}
          </Button>
          {isGeneratingPreview && <PdfProgress expectedTime={this.state.lastPreviewTime} />}
          <Form.Text className="text-muted pb-3">{t('configuration.generation-description')}</Form.Text>
        </Stack>
      </Form>
    );
  }

  render() {
    return (
      <Container className="d-flex flex-column flex-grow-1 min-h-0" fluid>
        <Row className="flex-lg-grow-1 flex-lg-nowrap min-h-0">
          <Col xs={12} lg={6} className="settings-column">
            {this.renderConfigurationForm()}
          </Col>
          <Col xs={12} lg={6} className="d-lg-flex flex-lg-column py-3">
            <PreviewColumn
              blobUrl={this.state.blobUrl}
              expectedTime={this.state.lastFullTime || this.state.monthCount * this.state.lastPreviewTime}
              isGeneratingPdf={this.state.isGeneratingPdf}
              isGeneratingPreview={this.state.isGeneratingPreview}
              onDownload={this.handleDownload}
            />
          </Col>
        </Row>
      </Container>
    );
  }
}

export default withTranslation(['app'])(Configuration);
