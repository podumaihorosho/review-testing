/**
 * Licensed to the Apache Software Foundation (ASF) under one
 * or more contributor license agreements.  See the NOTICE file
 * distributed with this work for additional information
 * regarding copyright ownership.  The ASF licenses this file
 * to you under the Apache License, Version 2.0 (the
 * "License"); you may not use this file except in compliance
 * with the License.  You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing,
 * software distributed under the License is distributed on an
 * "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
 * KIND, either express or implied.  See the License for the
 * specific language governing permissions and limitations
 * under the License.
 */

import type { DataMaskStateWithId, DataMaskWithId } from '@superset-ui/core';
import { cloneDeep, isEqual } from 'lodash';
import type {
  ComparisonRow,
  Difference,
  FilterDefinition,
  FilterSnapshot,
  SavedValue,
} from './types';

function labelFor(mask: DataMaskWithId): string {
  const state = mask.filterState;
  if (typeof state?.label === 'string' && state.label.trim()) {
    return state.label;
  }
  const value = state?.value;
  if (Array.isArray(value)) {
    return value.filter(item => item != null).map(String).join(', ');
  }
  if (typeof value === 'string' || typeof value === 'number') {
    return String(value);
  }
  if (typeof value === 'boolean') {
    return value ? 'Да' : 'Нет';
  }
  return '';
}

function hasValue(mask: DataMaskWithId): boolean {
  const value = mask.filterState?.value;
  if (Array.isArray(value)) {
    return value.some(item => item !== null && item !== undefined);
  }
  if (value !== undefined && value !== null && value !== '') {
    return true;
  }
  return Boolean(Object.keys(mask.extraFormData || {}).length);
}

export function captureFilters(
  dashboardId: number,
  definitions: FilterDefinition[],
  masks: DataMaskStateWithId,
  capturedAt = Date.now(),
): FilterSnapshot {
  const values: SavedValue[] = [];
  for (const filter of definitions) {
    const mask = masks[filter.id];
    if (!mask || !hasValue(mask)) continue;
    values.push({
      id: filter.id,
      name: filter.name,
      kind: filter.filterType,
      label: labelFor(mask),
      mask: cloneDeep(mask),
    });
  }
  return { dashboardId, capturedAt, values };
}

export function sameSelection(left: FilterSnapshot, right: FilterSnapshot) {
  if (left.dashboardId !== right.dashboardId) return false;
  if (left.values.length !== right.values.length) return false;
  return left.values.every(value => {
    const match = right.values.find(other => other.id === value.id);
    return Boolean(match && isEqual(match.mask, value.mask));
  });
}

function statusFor(before?: SavedValue, after?: SavedValue): Difference {
  if (!before) return 'added';
  if (!after) return 'removed';
  return isEqual(before.mask, after.mask) ? 'unchanged' : 'changed';
}

export function compareSnapshots(
  current: FilterSnapshot,
  selected: FilterSnapshot,
): ComparisonRow[] {
  const before = new Map(current.values.map(value => [value.id, value]));
  const after = new Map(selected.values.map(value => [value.id, value]));
  const ids = new Set([...before.keys(), ...after.keys()]);
  return Array.from(ids).map(id => {
    const first = before.get(id);
    const next = after.get(id);
    return {
      id,
      name: next?.name || first?.name || id,
      before: first?.label || '—',
      after: next?.label || '—',
      difference: statusFor(first, next),
    };
  });
}

export function restoreMasks(
  snapshot: FilterSnapshot,
  definitions: FilterDefinition[],
): DataMaskStateWithId {
  const saved = new Map(snapshot.values.map(value => [value.id, value]));
  const restored: DataMaskStateWithId = {};
  for (const definition of definitions) {
    const value = saved.get(definition.id);
    if (value && value.kind === definition.filterType) {
      restored[definition.id] = cloneDeep(value.mask);
    } else {
      restored[definition.id] = {
        id: definition.id,
        filterState: { value: undefined },
        extraFormData: {},
      };
    }
  }
  return restored;
}

export function unavailableValues(
  snapshot: FilterSnapshot,
  definitions: FilterDefinition[],
): SavedValue[] {
  return snapshot.values.filter(value => {
    const filter = definitions.find(candidate => candidate.id === value.id);
    return !filter || filter.filterType !== value.kind;
  });
}

export function summarizeSnapshot(snapshot: FilterSnapshot): string {
  if (snapshot.values.length === 0) return 'Фильтры не выбраны';
  const first = snapshot.values.slice(0, 3).map(item => item.name);
  if (snapshot.values.length > first.length) {
    first.push('ещё ' + (snapshot.values.length - first.length));
  }
  return first.join(', ');
}
