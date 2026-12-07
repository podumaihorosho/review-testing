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

import type { DataMaskWithId, Filter } from '@superset-ui/core';

export type FilterDefinition = Pick<Filter, 'id' | 'name' | 'filterType'>;

export interface SavedValue {
  id: string;
  name: string;
  kind: string;
  label: string;
  mask: DataMaskWithId;
}

export interface FilterSnapshot {
  dashboardId: number;
  capturedAt: number;
  values: SavedValue[];
}

export interface FilterPreset {
  id: string;
  title: string;
  description: string;
  pinned: boolean;
  createdAt: number;
  updatedAt: number;
  appliedAt: number | null;
  snapshot: FilterSnapshot;
}

export interface HistoryEntry {
  id: string;
  capturedAt: number;
  title: string;
  snapshot: FilterSnapshot;
}

export interface FilterLibrary {
  version: 1;
  dashboardId: number;
  remember: boolean;
  lastApplied: FilterSnapshot | null;
  presets: FilterPreset[];
  history: HistoryEntry[];
}

export type Difference = 'added' | 'removed' | 'changed' | 'unchanged';

export interface ComparisonRow {
  id: string;
  name: string;
  before: string;
  after: string;
  difference: Difference;
}

export interface PresetDraft {
  title: string;
  description: string;
  pinned: boolean;
}

export type Page = 'presets' | 'history' | 'settings';

export type Selection =
  | { kind: 'preset'; id: string }
  | { kind: 'history'; id: string }
  | { kind: 'current' };
