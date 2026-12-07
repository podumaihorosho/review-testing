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

import { useId, useMemo, useState } from 'react';
import { findPresets, PRESET_LIMIT, PresetOrder } from './library';
import { summarizeSnapshot } from './snapshot';
import { Action, Fields, Rows, Toolbar } from './styles';
import type { FilterPreset } from './types';

interface ListProps {
  presets: FilterPreset[];
  onCreate: () => void;
  onEdit: (preset: FilterPreset) => void;
  onReview: (preset: FilterPreset) => void;
  onApply: (preset: FilterPreset) => void;
  onPin: (preset: FilterPreset) => void;
  onReplace: (preset: FilterPreset) => void;
  onRemove: (preset: FilterPreset) => void;
}

export default function PresetList({
  presets,
  onCreate,
  onEdit,
  onReview,
  onApply,
  onPin,
  onReplace,
  onRemove,
}: ListProps) {
  const searchId = useId();
  const [search, setSearch] = useState('');
  const [order, setOrder] = useState<PresetOrder>('updated');
  const [expanded, setExpanded] = useState<string | null>(null);
  const filtered = useMemo(
    () => findPresets(presets, search, order),
    [presets, search, order],
  );
  return (
    <>
      <Toolbar>
        <Action
          data-primary="true"
          disabled={presets.length >= PRESET_LIMIT}
          onClick={onCreate}
        >
          Запомнить текущие фильтры
        </Action>
        <span>{presets.length} из {PRESET_LIMIT}</span>
      </Toolbar>
      {presets.length > 0 && (
        <Fields>
          <label htmlFor={searchId}>
            Поиск
            <input
              id={searchId}
              value={search}
              type="text"
              onChange={event => setSearch(event.target.value)}
              placeholder="По названию, описанию или фильтру"
            />
          </label>
          <label>
            Порядок наборов
            <select
              value={order}
              onChange={event => setOrder(event.target.value as PresetOrder)}
            >
              <option value="updated">Недавно изменённые</option>
              <option value="used">Недавно применённые</option>
              <option value="name">По названию</option>
            </select>
          </label>
        </Fields>
      )}
      {filtered.length === 0 && (
        <p>
          {search
            ? 'По этому запросу ничего не найдено.'
            : 'Пока нет сохранёных наборов. Выберите значения и сохраните первый набор.'}
        </p>
      )}
      <Rows>
        {filtered.map(preset => (
          <li key={preset.id}>
            <Toolbar>
              <strong>{preset.title}</strong>
              {preset.pinned && <span>Закреплён</span>}
            </Toolbar>
            {preset.description && <p>{preset.description}</p>}
            <p>{summarizeSnapshot(preset.snapshot)}</p>
            <Toolbar>
              <Action onClick={() => onApply(preset)}>Применить</Action>
              <Action onClick={() => onReview(preset)}>Сравнить</Action>
              <Action
                aria-expanded={expanded === preset.id}
                onClick={() => setExpanded(expanded === preset.id ? null : preset.id)}
              >
                Действия
              </Action>
            </Toolbar>
            {expanded === preset.id && (
              <>
                <p>
                  Изменён {new Date(preset.updatedAt).toLocaleString('ru-RU')}
                </p>
                <Toolbar>
                  <Action onClick={() => onEdit(preset)}>Редактировать</Action>
                  <Action onClick={() => onPin(preset)}>
                    {preset.pinned ? 'Открепить' : 'Закрепить'}
                  </Action>
                  <Action onClick={() => onReplace(preset)}>
                    Заменить текущими фильтрами
                  </Action>
                  <Action onClick={() => onRemove(preset)}>Удалить</Action>
                </Toolbar>
              </>
            )}
          </li>
        ))}
      </Rows>
    </>
  );
}
