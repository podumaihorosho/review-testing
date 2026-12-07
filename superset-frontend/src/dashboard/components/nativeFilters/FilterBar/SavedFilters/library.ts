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

import { sameSelection, summarizeSnapshot } from './snapshot';
import type {
  FilterLibrary,
  FilterPreset,
  FilterSnapshot,
  PresetDraft,
} from './types';

export const PRESET_LIMIT = 25;
export const HISTORY_LIMIT = 12;

export function emptyLibrary(dashboardId: number): FilterLibrary {
  return {
    version: 1,
    dashboardId,
    remember: false,
    presets: [],
    lastApplied: null,
    history: [],
  };
}

export type LibraryAction =
  | { type: 'load'; library: FilterLibrary }
  | { type: 'create'; id: string; draft: PresetDraft; snapshot: FilterSnapshot; at: number }
  | { type: 'edit'; id: string; draft: PresetDraft; at: number }
  | { type: 'replace'; id: string; snapshot: FilterSnapshot; at: number }
  | { type: 'remove'; id: string }
  | { type: 'pin'; id: string }
  | { type: 'use'; id: string; at: number }
  | { type: 'remember'; enabled: boolean }
  | { type: 'record'; id: string; snapshot: FilterSnapshot }
  | { type: 'forget-last' }
  | { type: 'clear-history' }
  | { type: 'delete-history'; id: string };

function editPreset(
  state: FilterLibrary,
  id: string,
  update: (preset: FilterPreset) => FilterPreset,
): FilterLibrary {
  const found = state.presets.findIndex(item => item.id === id);
  if (found === -1) return state;
  const presets = state.presets.slice();
  presets[found] = update(presets[found]);
  return { ...state, presets };
}

export function reduceLibrary(
  state: FilterLibrary,
  action: LibraryAction,
): FilterLibrary {
  switch (action.type) {
    case 'load':
      return action.library;
    case 'create': {
      if (state.presets.length >= PRESET_LIMIT) return state;
      const preset: FilterPreset = {
        id: action.id,
        title: action.draft.title.trim(),
        description: action.draft.description.trim(),
        pinned: action.draft.pinned,
        snapshot: action.snapshot,
        createdAt: action.at,
        updatedAt: action.at,
        appliedAt: null,
      };
      return { ...state, presets: [...state.presets, preset] };
    }
    case 'edit':
      return editPreset(state, action.id, preset => ({
        ...preset,
        title: action.draft.title.trim(),
        description: action.draft.description.trim(),
        pinned: action.draft.pinned,
        updatedAt: action.at,
      }));
    case 'replace':
      return editPreset(state, action.id, preset => ({
        ...preset,
        snapshot: action.snapshot,
        updatedAt: action.at,
      }));
    case 'remove':
      return {
        ...state,
        presets: state.presets.filter(item => item.id !== action.id),
      };
    case 'pin':
      return editPreset(state, action.id, preset => ({
        ...preset,
        pinned: !preset.pinned,
      }));
    case 'use':
      return editPreset(state, action.id, preset => ({
        ...preset,
        appliedAt: action.at,
      }));
    case 'remember':
      return { ...state, remember: action.enabled };
    case 'record': {
      if (!action.snapshot.values.length) return state;
      if (state.lastApplied && sameSelection(state.lastApplied, action.snapshot)) {
        return state;
      }
      const entry = {
        id: action.id,
        capturedAt: action.snapshot.capturedAt,
        title: summarizeSnapshot(action.snapshot),
        snapshot: action.snapshot,
      };
      return {
        ...state,
        lastApplied: action.snapshot,
        history: [entry, ...state.history].slice(0, HISTORY_LIMIT),
      };
    }
    case 'forget-last':
      return { ...state, lastApplied: null };
    case 'clear-history':
      return { ...state, history: [] };
    case 'delete-history':
      return {
        ...state,
        history: state.history.filter(entry => entry.id !== action.id),
      };
    default:
      return state;
  }
}

export function validateDraft(
  draft: PresetDraft,
  presets: FilterPreset[],
  editingId?: string,
) {
  const title = draft.title.trim();
  if (!title) return 'Введите название набора';
  if (title.length > 80) return 'Максимум 80 символов';
  if (draft.description.length > 400) return 'Сократите описание до 400 символов';
  const duplicate = presets.some(
    preset =>
      preset.id !== editingId &&
      preset.title.toLocaleLowerCase() === title.toLocaleLowerCase(),
  );
  return duplicate ? 'Набор с таким названием уже существует' : '';
}

export type PresetOrder = 'updated' | 'name' | 'used';

export function findPresets(
  presets: FilterPreset[],
  search: string,
  order: PresetOrder,
): FilterPreset[] {
  const needle = search.trim().toLocaleLowerCase();
  const result = presets.filter(preset =>
    [preset.title, preset.description, ...preset.snapshot.values.map(v => v.name)]
      .join(' ')
      .toLocaleLowerCase()
      .includes(needle),
  );
  return result.sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    if (order === 'name') return a.title.localeCompare(b.title, 'ru');
    if (order === 'used') return (b.appliedAt || 0) - (a.appliedAt || 0);
    return b.updatedAt - a.updatedAt;
  });
}
