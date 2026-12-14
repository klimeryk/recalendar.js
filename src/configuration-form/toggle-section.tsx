import Accordion from 'react-bootstrap/Accordion';

import ToggleAccordionItem from './toggle-accordion-item';
import type { ToggleHandler } from './types';

interface ToggleSectionProps {
  children: React.ReactNode;
  defaultActiveKey: string;
  description: string;
  id: string;
  onToggle: ToggleHandler;
  title: string;
  toggledOn: boolean;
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
