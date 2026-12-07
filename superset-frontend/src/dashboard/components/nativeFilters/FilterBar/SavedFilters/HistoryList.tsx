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

import { useMemo, useState } from 'react';
import { Action, Rows, Toolbar } from './styles';
import type { HistoryEntry } from './types';

interface Props {
  entries: HistoryEntry[];
  onApply: (entry: HistoryEntry) => void;
  onPreview: (entry: HistoryEntry) => void;
  onSave: (entry: HistoryEntry) => void;
  onDelete: (entry: HistoryEntry) => void;
  onClear: () => void;
}

function displayDay(timestamp: number): string {
  return new Intl.DateTimeFormat('ru-RU', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(timestamp));
}

export default function HistoryList({
  entries,
  onApply,
  onPreview,
  onSave,
  onDelete,
  onClear,
}: Props) {
  const [confirmClear, setConfirmClear] = useState(false);
  const groups = useMemo(() => {
    const grouped = new Map<string, HistoryEntry[]>();
    entries.forEach(entry => {
      const day = displayDay(entry.capturedAt);
      const rows = grouped.get(day) || [];
      rows.push(entry);
      grouped.set(day, rows);
    });
    return Array.from(grouped);
  }, [entries]);
  if (entries.length === 0) {
    return (
      <>
        <h3>История применений пуста</h3>
        <p>После применения фильтров здесь появятся последние значения.</p>
      </>
    );
  }
  return (
    <>
      <Toolbar>
        <h3>Последние изменения фильтров</h3>
        <Action onClick={() => setConfirmClear(true)}>Очистить историю</Action>
      </Toolbar>
      {confirmClear && (
        <div>
          <p>Удалить все записи истории? Именованные наборы сохранятся.</p>
          <Toolbar>
            <Action
              onClick={() => {
                onClear();
                setConfirmClear(false);
              }}
            >
              Удалить записи
            </Action>
            <Action onClick={() => setConfirmClear(false)}>Отмена</Action>
          </Toolbar>
        </div>
      )}
      {groups.map(([day, group]) => (
        <section key={day}>
          <h4>{day}</h4>
          <Rows>
            {group.map(entry => (
              <li key={entry.id}>
                <strong>{entry.title}</strong>
                <time dateTime={new Date(entry.capturedAt).toISOString()}>
                  {new Date(entry.capturedAt).toLocaleTimeString('ru-RU')}
                </time>
                <Toolbar>
                  <Action onClick={() => onApply(entry)}>Восстановить</Action>
                  <Action onClick={() => onPreview(entry)}>Сравнить</Action>
                  <Action onClick={() => onSave(entry)}>В наборы</Action>
                  <Action onClick={() => onDelete(entry)}>Удалить</Action>
                </Toolbar>
              </li>
            ))}
          </Rows>
        </section>
      ))}
    </>
  );
}
