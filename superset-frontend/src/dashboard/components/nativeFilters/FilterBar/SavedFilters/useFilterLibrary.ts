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

import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useHistory } from 'react-router-dom';
import type { DataMaskStateWithId } from '@superset-ui/core';
import { updateDataMask } from 'src/dataMask/actions';
import { reduceLibrary } from './library';
import { hasExplicitFilters, presetFromSearch, searchWithPreset } from './route';
import { captureFilters, restoreMasks, sameSelection } from './snapshot';
import { readLibrary, storageKey, writeLibrary } from './storage';
import type {
  FilterDefinition,
  FilterPreset,
  FilterSnapshot,
  PresetDraft,
} from './types';

interface Options {
  dashboardId: number;
  userId: number;
  definitions: FilterDefinition[];
  applied: DataMaskStateWithId;
}

export function useFilterLibrary({
  dashboardId,
  userId,
  definitions,
  applied,
}: Options) {
  const dispatch = useDispatch();
  const history = useHistory();
  const [library, update] = useReducer(
    reduceLibrary,
    dashboardId,
    id => readLibrary(window.localStorage, userId, id),
  );
  const [notice, setNotice] = useState('');
  const [storageFailed, setStorageFailed] = useState(false);
  const initialized = useRef(false);
  const skippedSnapshot = useRef<FilterSnapshot | null>(null);
  const current = useMemo(
    () => captureFilters(dashboardId, definitions, applied),
    [applied, dashboardId, definitions],
  );

  const apply = useCallback(
    (snapshot: FilterSnapshot, preset?: FilterPreset) => {
      if (snapshot.dashboardId !== dashboardId) return;
      const changes = restoreMasks(snapshot, definitions);
      Object.entries(changes).forEach(([id, mask]) => {
        dispatch(updateDataMask(id, mask));
      });

      const location = history.location;
      const next = searchWithPreset(location.search, preset?.id || null);
      if (next !== location.search) {
        history.replace({ ...location, search: next });
      }

      if (preset) {
        update({ type: 'use', id: preset.id, at: Date.now() });
        setNotice('Набор «' + preset.title + '» применён');
      } else {
        setNotice('Предыдущие значения восстановлены');
      }
    },
    [dashboardId, definitions, dispatch, history],
  );

  useEffect(() => {
    if (initialized.current || !definitions.length) return;
    initialized.current = true;
    const search = history.location.search;
    const requested = presetFromSearch(search);
    const preset = library.presets.find(item => item.id === requested);
    if (preset) {
      skippedSnapshot.current = current;
      apply(preset.snapshot, preset);
    } else if (requested) {
      setNotice('Этот набор фильтров не сохранён в данном браузере');
    } else if (!hasExplicitFilters(search) && library.remember && library.lastApplied) {
      skippedSnapshot.current = current;
      apply(library.lastApplied);
    }
  }, [apply, current, definitions.length, history, library]);

  useEffect(() => {
    if (!initialized.current) return;
    if (skippedSnapshot.current) {
      if (sameSelection(skippedSnapshot.current, current)) return;
      skippedSnapshot.current = null;
    }
    update({ type: 'record', id: crypto.randomUUID(), snapshot: current });
  }, [current]);

  useEffect(() => {
    setStorageFailed(!writeLibrary(window.localStorage, userId, library));
  }, [library, userId]);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== storageKey(userId, dashboardId)) return;
      update({
        type: 'load',
        library: readLibrary(window.localStorage, userId, dashboardId),
      });
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [dashboardId, userId]);

  const save = (draft: PresetDraft, snapshot: FilterSnapshot, editing?: string) => {
    if (editing) {
      update({ type: 'edit', id: editing, draft, at: Date.now() });
      setNotice('Изменения сохранины');
      return editing;
    }
    const id = crypto.randomUUID();
    update({ type: 'create', id, draft, snapshot, at: Date.now() });
    setNotice('Набор фильтров сохранён');
    return id;
  };

  const remove = (id: string) => {
    update({ type: 'remove', id });
    const location = history.location;
    if (presetFromSearch(location.search) === id) {
      history.replace({
        ...location,
        search: searchWithPreset(location.search, null),
      });
    }
    setNotice('Набор удалён');
  };

  const replace = (id: string) => {
    update({ type: 'replace', id, snapshot: current, at: Date.now() });
    setNotice('Значения в наборе обновлены');
  };

  return {
    apply,
    current,
    library,
    notice,
    remove,
    replace,
    save,
    setNotice,
    storageFailed,
    update,
  };
}

export type FilterLibraryController = ReturnType<typeof useFilterLibrary>;
