import React from 'react';
import Accordion from 'react-bootstrap/Accordion';
import Button from 'react-bootstrap/Button';
import Stack from 'react-bootstrap/Stack';
import { useTranslation } from 'react-i18next';

import type { ListItem } from '~/pdf/config';
import SortableItem from './sortable-item';
import SortableList from './sortable-list';
import type { ListHandlers } from './types';

interface ItemsListProps extends ListHandlers<ListItem> {
  eventKey: string;
  items: ListItem[];
  title: string;
}

function ItemsList({ eventKey, items, title, onAdd, onChange, onMove, onRemove }: ItemsListProps) {
  const { t } = useTranslation('app');

  function renderItem({ id, value }: ListItem) {
    return <SortableItem key={id} id={id} value={value} onChange={onChange} onRemove={onRemove} />;
  }

  return (
    <Accordion.Item eventKey={eventKey}>
      <Accordion.Header>{title}</Accordion.Header>
      <Accordion.Body>
        <SortableList
          items={items}
          onMove={onMove}
          renderItem={renderItem}
          emptyMessage={t('configuration.items-list.empty')}
        />
        <Stack direction="horizontal" className="mt-3">
          <Button variant="outline-secondary" onClick={() => onAdd({ value: '' })}>
            {t('configuration.items-list.button.item')}
          </Button>
        </Stack>
      </Accordion.Body>
    </Accordion.Item>
  );
}

export default React.memo(ItemsList);
