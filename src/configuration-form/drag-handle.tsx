import type { DraggableAttributes, DraggableSyntheticListeners } from '@dnd-kit/core';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import Button from 'react-bootstrap/Button';
import { useTranslation } from 'react-i18next';

interface DragHandleProps {
  attributes: DraggableAttributes;
  listeners: DraggableSyntheticListeners;
}

export function useSortableRow(id: string) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id });
  return {
    attributes,
    listeners,
    setNodeRef,
    style: {
      transform: CSS.Transform.toString(transform),
      transition,
    },
  };
}

export default function DragHandle({ attributes, listeners }: DragHandleProps) {
  const { t } = useTranslation('app');
  const label = t('configuration.items-list.button.reorder');

  return (
    <Button className="grab-handle" variant="link" aria-label={label} title={label} {...attributes} {...listeners}>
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
  );
}
