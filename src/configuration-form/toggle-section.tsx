import Accordion from 'react-bootstrap/Accordion';

import type { WithTranslation } from 'react-i18next';

import ToggleAccordionItem, { type ToggleAccordionItemProps } from './toggle-accordion-item';

interface ToggleSectionProps extends Omit<ToggleAccordionItemProps, keyof WithTranslation> {
  defaultActiveKey: string;
  description: string;
}

function ToggleSection({
  children,
  defaultActiveKey,
  description,
  id,
  onToggle,
  title,
  toggledOn,
}: ToggleSectionProps) {
  return (
    <ToggleAccordionItem id={id} title={title} onToggle={onToggle} toggledOn={toggledOn}>
      <p className="mb-0">{description}</p>
      <Accordion className="mt-3" defaultActiveKey={defaultActiveKey}>
        {children}
      </Accordion>
    </ToggleAccordionItem>
  );
}

export default ToggleSection;
