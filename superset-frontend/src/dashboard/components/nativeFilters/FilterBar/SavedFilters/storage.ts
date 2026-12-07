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

import { emptyLibrary, HISTORY_LIMIT, PRESET_LIMIT } from './library';
import type {
  FilterLibrary,
  FilterPreset,
  FilterSnapshot,
  HistoryEntry,
  SavedValue,
} from './types';

const PREFIX = 'superset.dashboard.saved-filters.v1';

export function storageKey(userId: number, dashboardId: number): string {
  return [PREFIX, userId, dashboardId].join(':');
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isValue(input: unknown): input is SavedValue {
  return (
    isRecord(input) &&
    typeof input.id === 'string' &&
    typeof input.name === 'string' &&
    typeof input.kind === 'string' &&
    typeof input.label === 'string' &&
    isRecord(input.mask) &&
    input.id === input.mask.id
  );
}

function isSnapshot(value: unknown, dashboardId: number): value is FilterSnapshot {
  return (
    isRecord(value) &&
    value.dashboardId === dashboardId &&
    typeof value.capturedAt === 'number' &&
    Array.isArray(value.values) &&
    value.values.every(isValue)
  );
}

function isPreset(value: unknown, dashboardId: number): value is FilterPreset {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    typeof value.description === 'string' &&
    typeof value.pinned === 'boolean' &&
    typeof value.createdAt === 'number' &&
    typeof value.updatedAt === 'number' &&
    (value.appliedAt === null || typeof value.appliedAt === 'number') &&
    isSnapshot(value.snapshot, dashboardId)
  );
}

function isHistory(value: unknown, dashboardId: number): value is HistoryEntry {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    typeof value.capturedAt === 'number' &&
    isSnapshot(value.snapshot, dashboardId)
  );
}

export function readLibrary(
  storage: Pick<Storage, 'getItem'>,
  userId: number,
  dashboardId: number,
): FilterLibrary {
  const initial = emptyLibrary(dashboardId);
  try {
    const raw = storage.getItem(storageKey(userId, dashboardId));
    if (!raw) return initial;
    const data: unknown = JSON.parse(raw);
    if (!isRecord(data) || data.version !== 1 || data.dashboardId !== dashboardId) {
      return initial;
    }
    return {
      ...initial,
      remember: data.remember === true,
      lastApplied: isSnapshot(data.lastApplied, dashboardId) ? data.lastApplied : null,
      presets: Array.isArray(data.presets)
        ? data.presets.filter(item => isPreset(item, dashboardId)).slice(0, PRESET_LIMIT)
        : [],
      history: Array.isArray(data.history)
        ? data.history.filter(item => isHistory(item, dashboardId)).slice(0, HISTORY_LIMIT)
        : [],
    };
  } catch {
    return initial;
  }
}

export function writeLibrary(
  storage: Pick<Storage, 'setItem'>,
  userId: number,
  library: FilterLibrary,
): boolean {
  try {
    storage.setItem(
      storageKey(userId, library.dashboardId),
      JSON.stringify(library),
    );
    return true;
  } catch {
    return false;
  }
}

export function exportPresetIndex(library: FilterLibrary): string {
  const columns = ['Название', 'Описание', 'Фильтров', 'Последнее применение'];
  function quote(value: string): string {
    return '"' + value.replace(/"/g, '""') + '"';
  }
  const rows = library.presets.map(preset => [
    preset.title,
    preset.description,
    String(preset.snapshot.values.length),
    preset.appliedAt ? new Date(preset.appliedAt).toISOString() : '',
  ]);
  return [columns, ...rows].map(row => row.map(quote).join(',')).join('\n');
}
