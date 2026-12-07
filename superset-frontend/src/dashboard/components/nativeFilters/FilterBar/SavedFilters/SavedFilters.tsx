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

import { useEffect, useId, useRef, useState } from 'react';
import type { DataMaskStateWithId } from '@superset-ui/core';
import { PRESET_LIMIT } from './library';
import { useFilterLibrary } from './useFilterLibrary';
import { Action, Body, Sheet, SheetHeader, Tabs, Toolbar, Trigger } from './styles';
import type {
  FilterDefinition,
  FilterPreset,
  FilterSnapshot,
  Page,
} from './types';
import HistoryList from './HistoryList';
import Preferences from './Preferences';
import PresetEditor from './PresetEditor';
import PresetList from './PresetList';
import SnapshotDetails from './SnapshotDetails';

interface Props {
  userId: number;
  dashboardId: number;
  definitions: FilterDefinition[];
  applied: DataMaskStateWithId;
}

type Screen =
  | { kind: 'list' }
  | { kind: 'editor'; snapshot: FilterSnapshot; preset?: FilterPreset }
  | { kind: 'preview'; snapshot: FilterSnapshot; preset?: FilterPreset }
  | { kind: 'confirm'; action: 'remove' | 'replace'; preset: FilterPreset };

const pageNames: Record<Page, string> = {
  presets: 'Наборы',
  history: 'История',
  settings: 'Настройки',
};

export default function SavedFilters(props: Props) {
  const controller = useFilterLibrary(props);
  const { current, library } = controller;
  const dialog = useRef<HTMLDialogElement>(null);
  const headingId = useId();
  const [page, setPage] = useState<Page>('presets');
  const [screen, setScreen] = useState<Screen>({ kind: 'list' });
  const [opened, setOpened] = useState(false);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (opened && !element.open) element.showModal();
    if (!opened && element.open) element.close();
  }, [opened]);

  const back = () => setScreen({ kind: 'list' });

  const create = (snapshot: FilterSnapshot) => {
    if (library.presets.length >= PRESET_LIMIT) {
      controller.setNotice('Освободите место для нового набора');
      return;
    }
    setScreen({ kind: 'editor', snapshot });
  };

  const apply = (snapshot: FilterSnapshot, preset?: FilterPreset) => {
    controller.apply(snapshot, preset);
    setOpened(false);
    back();
  };

  const confirm = () => {
    if (screen.kind !== 'confirm') return;
    if (screen.action === 'remove') {
      controller.remove(screen.preset.id);
    } else {
      controller.replace(screen.preset.id);
    }
    back();
  };

  return (
    <>
      <Trigger type="button" onClick={() => setOpened(true)}>
        Сохранёные фильтры
      </Trigger>
      <Sheet
        ref={dialog}
        aria-labelledby={headingId}
        onClose={() => {
          setOpened(false);
          back();
        }}
      >
        <SheetHeader>
          <h2 id={headingId}>Наборы фильтров</h2>
          <Action type="button" onClick={() => setOpened(false)}>Закрыть</Action>
        </SheetHeader>
        <Tabs aria-label="Разделы наборов фильтров">
          {(Object.keys(pageNames) as Page[]).map(item => (
            <button
              key={item}
              type="button"
              aria-current={page === item ? 'page' : undefined}
              onClick={() => {
                setPage(item);
                back();
                controller.setNotice('');
              }}
            >
              {pageNames[item]}
            </button>
          ))}
        </Tabs>
        <Body>
          {controller.storageFailed && (
            <p role="alert">Не удалось сохранить изменения в браузере.</p>
          )}
          {controller.notice && <p role="status">{controller.notice}</p>}
          {screen.kind === 'editor' && (
            <PresetEditor
              presets={library.presets}
              editing={screen.preset}
              snapshot={screen.snapshot}
              onSave={draft => {
                controller.save(draft, screen.snapshot, screen.preset?.id);
                setPage('presets');
                back();
              }}
              onCancel={back}
            />
          )}
          {screen.kind === 'preview' && (
            <SnapshotDetails
              selected={screen.snapshot}
              current={current}
              definitions={props.definitions}
              onBack={back}
              onApply={() => apply(screen.snapshot, screen.preset)}
            />
          )}
          {screen.kind === 'confirm' && (
            <>
              <h3>
                {screen.action === 'remove'
                  ? 'Удалить набор «' + screen.preset.title + '»?'
                  : 'Заменить значения в наборе «' + screen.preset.title + '»?'}
              </h3>
              <p>
                {screen.action === 'remove'
                  ? 'Применённые на дашборде фильтры сохранятся.'
                  : 'Название, описание и закрепление набора сохранятся.'}
              </p>
              <Toolbar>
                <Action onClick={confirm} data-primary="true">
                  {screen.action === 'remove' ? 'Удалить' : 'Заменить'}
                </Action>
                <Action onClick={back}>Отмена</Action>
              </Toolbar>
            </>
          )}
          {screen.kind === 'list' && page === 'presets' && (
            <PresetList
              presets={library.presets}
              onCreate={() => create(current)}
              onEdit={preset => setScreen({ kind: 'editor', snapshot: preset.snapshot, preset })}
              onReview={preset => setScreen({ kind: 'preview', snapshot: preset.snapshot, preset })}
              onApply={preset => apply(preset.snapshot, preset)}
              onPin={preset => controller.update({ type: 'pin', id: preset.id })}
              onReplace={preset => setScreen({ kind: 'confirm', action: 'replace', preset })}
              onRemove={preset => setScreen({ kind: 'confirm', action: 'remove', preset })}
            />
          )}
          {screen.kind === 'list' && page === 'history' && (
            <HistoryList
              entries={library.history}
              onApply={entry => apply(entry.snapshot)}
              onPreview={entry => setScreen({ kind: 'preview', snapshot: entry.snapshot })}
              onSave={entry => create(entry.snapshot)}
              onDelete={entry => controller.update({ type: 'delete-history', id: entry.id })}
              onClear={() => controller.update({ type: 'clear-history' })}
            />
          )}
          {screen.kind === 'list' && page === 'settings' && (
            <Preferences
              library={library}
              onRemember={enabled => controller.update({ type: 'remember', enabled })}
              onForget={() => controller.update({ type: 'forget-last' })}
              onRestore={() => {
                if (library.lastApplied) apply(library.lastApplied);
              }}
            />
          )}
        </Body>
      </Sheet>
    </>
  );
}
