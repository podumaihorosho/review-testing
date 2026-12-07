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

const PRESET_PARAM = 'filter_preset';
const NATIVE_FILTER_PARAMS = [
  'native_filters',
  'native_filters_key',
  'permalink_key',
];

export function presetFromSearch(search: string): string | null {
  return new URLSearchParams(search).get(PRESET_PARAM);
}

export function hasExplicitFilters(search: string): boolean {
  const params = new URLSearchParams(search);
  return NATIVE_FILTER_PARAMS.some(name => params.has(name));
}

export function searchWithPreset(search: string, presetId: string | null) {
  const params = new URLSearchParams(search);
  if (presetId) {
    params.set(PRESET_PARAM, presetId);
  } else {
    params.delete(PRESET_PARAM);
  }
  const next = params.toString();
  return next ? '?' + next : '';
}
