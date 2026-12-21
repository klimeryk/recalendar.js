import type { ReactNode } from 'react';
import Accordion from 'react-bootstrap/Accordion';
import Badge from 'react-bootstrap/Badge';
import Stack from 'react-bootstrap/Stack';
import ToggleButton from 'react-bootstrap/ToggleButton';
import { type WithTranslation, withTranslation } from 'react-i18next';

import type { ToggleHandler } from './types';

export interface ToggleAccordionItemProps extends WithTranslation {
  children: ReactNode;
  id: string;
  onToggle: ToggleHandler;
  title: string;
  toggledOn: boolean;
}

function ToggleAccordionItem({ children, id, onToggle, t, title, toggledOn }: ToggleAccordionItemProps) {
  const label = toggledOn ? t('configuration.toggle-form.enabled') : t('configuration.toggle-form.disabled');
  return (
    <Accordion.Item eventKey={id}>
      <Accordion.Header>
        <Stack direction="horizontal" className="w-100">
          {title}
          <Badge bg={toggledOn ? 'success' : 'secondary'} className="ms-auto me-3">
            {label}
          </Badge>
        </Stack>
      </Accordion.Header>
      <Accordion.Body>
        <Stack>
          <ToggleButton
            className="mb-1"
            id={id}
            value={id}
            type="checkbox"
            variant={toggledOn ? 'outline-success' : 'outline-secondary'}
            checked={toggledOn}
            onChange={(event) => onToggle(event.currentTarget.checked)}
          >
            {label}
          </ToggleButton>
          {children}
        </Stack>
      </Accordion.Body>
    </Accordion.Item>
  );
}

export default withTranslation('app')(ToggleAccordionItem);
