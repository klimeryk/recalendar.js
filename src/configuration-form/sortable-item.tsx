import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import React from 'react';
import Button from 'react-bootstrap/Button';
import FormControl from 'react-bootstrap/FormControl';
import InputGroup from 'react-bootstrap/InputGroup';
import { useTranslation } from 'react-i18next';

import type { ListItem } from '~/pdf/config';
import type { ListHandlers } from './types';

interface SortableItemProps extends Pick<ListHandlers<ListItem>, 'onChange' | 'onRemove'> {
  id: string;
  value: string;
}

function SortableItem({ id, value, onChange, onRemove }: SortableItemProps) {
  const { t } = useTranslation('app');
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const reorderLabel = t('configuration.items-list.button.reorder');

  function renderRemoveButton() {
    return (
      <Button variant="outline-danger" onClick={() => onRemove(id)}>
        {t('configuration.items-list.button.remove')}
      </Button>
    );
  }

  return (
    <div ref={setNodeRef} style={style}>
      <InputGroup>
        <Button
          className="grab-handle"
          variant="link"
          aria-label={reorderLabel}
          title={reorderLabel}
          {...attributes}
          {...listeners}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            width="16"
            height="16"
            fill="currentColor"
            className="bi bi-grip-vertical"
            viewBox="0 0 16 16"
          >
            <path d="M7 2a1 1 0 1 1-2 0 1 1 0 0 1 2 0zm3 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0zM7 5a1 1 0 1 1-2 0 1 1 0 0 1 2 0zm3 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0zM7 8a1 1 0 1 1-2 0 1 1 0 0 1 2 0zm3 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0zm-3 3a1 1 0 1 1-2 0 1 1 0 0 1 2 0zm3 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0zm-3 3a1 1 0 1 1-2 0 1 1 0 0 1 2 0zm3 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0z" />
          </svg>
        </Button>
        <FormControl
          placeholder={t('configuration.items-list.placeholder')}
          value={value}
          onChange={(event) => onChange(id, { value: event.target.value })}
          required
        />
        {renderRemoveButton()}
      </InputGroup>
    </div>
  );
}

export default React.memo(SortableItem);
