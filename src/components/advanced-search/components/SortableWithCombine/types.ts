import type { UniqueIdentifier } from '@dnd-kit/core';
import type { MutableRefObject } from 'react';

import { QueryValue } from '../../types';

export interface Value extends Partial<QueryValue> {
  term: QueryValue['term'];
}

export interface TreeItem {
  id: UniqueIdentifier;
  value: Value;
  children: TreeItem[];
  collapsed?: boolean;
}

export interface FlattenedItem extends TreeItem {
  parentId: UniqueIdentifier | null;
  index: number;
  depth: number;
}

export type TreeItems = TreeItem[];

export type SensorContext = MutableRefObject<{
  items: FlattenedItem[];
  offset: number;
}>;
