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

import { useId, useState } from 'react';
import { validateDraft } from './library';
import { summarizeSnapshot } from './snapshot';
import { Action, Fields, Toolbar } from './styles';
import type {
  FilterPreset,
  FilterSnapshot,
  PresetDraft,
} from './types';

interface EditorProps {
  presets: FilterPreset[];
  editing?: FilterPreset;
  snapshot: FilterSnapshot;
  onSave: (draft: PresetDraft) => void;
  onCancel: () => void;
}

export default function PresetEditor({
  presets,
  editing,
  snapshot,
  onSave,
  onCancel,
}: EditorProps) {
  const titleId = useId();
  const [title, setTitle] = useState(editing?.title || '');
  const [description, setDescription] = useState(editing?.description || '');
  const [pinned, setPinned] = useState(editing?.pinned || false);
  const [submitted, setSubmitted] = useState(false);
  const draft = { title, description, pinned };
  const error = validateDraft(draft, presets, editing?.id);

  return (
    <form
      onSubmit={event => {
        event.preventDefault();
        setSubmitted(true);
        if (!error) onSave(draft);
      }}
    >
      <Fields>
        <h3>{editing ? 'Редактирование набора' : 'Сохранить набор фильтров'}</h3>
        <p>{summarizeSnapshot(snapshot)}</p>
        <label htmlFor={titleId}>
          Название
          <input
            id={titleId}
            type="text"
            value={title}
            autoFocus
            maxLength={80}
            onChange={event => setTitle(event.target.value)}
            aria-invalid={submitted && Boolean(error)}
            placeholder="Например, продажи за прошлый месяц"
          />
        </label>
        <label>
          Описание
          <textarea
            value={description}
            rows={3}
            maxLength={400}
            onChange={event => setDescription(event.target.value)}
            placeholder="Когда использовать этот набор?"
          />
        </label>
        <label>
          <input
            type="checkbox"
            checked={pinned}
            onChange={event => setPinned(event.target.checked)}
          />
          Закрепить в начале списка
        </label>
        {submitted && error && <p role="alert">{error}</p>}
        <Toolbar>
          <Action type="submit" data-primary="true">Сохранить</Action>
          <Action type="button" onClick={onCancel}>Отмена</Action>
        </Toolbar>
      </Fields>
    </form>
  );
}
