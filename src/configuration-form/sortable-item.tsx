import React from 'react';
import Button from 'react-bootstrap/Button';
import FormControl from 'react-bootstrap/FormControl';
import InputGroup from 'react-bootstrap/InputGroup';
import { useTranslation } from 'react-i18next';

import type { ListItem } from '~/pdf/config';
import DragHandle, { useSortableRow } from './drag-handle';
import type { ListHandlers } from './types';

interface SortableItemProps extends Pick<ListHandlers<ListItem>, 'onChange' | 'onRemove'> {
  id: string;
  value: string;
}

function SortableItem({ id, value, onChange, onRemove }: SortableItemProps) {
  const { t } = useTranslation('app');
  const { attributes, listeners, setNodeRef, style } = useSortableRow(id);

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
        <DragHandle attributes={attributes} listeners={listeners} />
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
