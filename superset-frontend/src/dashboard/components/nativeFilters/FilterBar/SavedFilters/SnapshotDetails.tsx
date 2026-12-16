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
import { compareSnapshots, unavailableValues } from './snapshot';
import type { Difference, FilterDefinition, FilterSnapshot } from './types';
import { Action, DetailTable, Fields, Toolbar } from './styles';

const differenceText: Record<Difference, string> = {
  added: 'Будет добавлен',
  changed: 'Изменится',
  removed: 'Будет сброшен',
  unchanged: 'Совпадает',
};

interface Props {
  current: FilterSnapshot;
  selected: FilterSnapshot;
  definitions: FilterDefinition[];
  onApply: () => void;
  onBack: () => void;
}

export default function SnapshotDetails({
  current,
  selected,
  definitions,
  onApply,
  onBack,
}: Props) {
  const [onlyChanges, setOnlyChanges] = useState(true);
  const rows = useMemo(
    () => compareSnapshots(current, selected),
    [current, selected],
  );
  const missing = unavailableValues(selected, definitions);
  const changed = rows.filter(row => row.difference !== 'unchanged');
  const visible = onlyChanges ? changed : rows;
  return (
    <>
      <Toolbar>
        <Action onClick={onBack}>Назад</Action>
        <h3>Сравнение с текущими фильтрами</h3>
      </Toolbar>
      <Fields>
        <label>
          <input
            type="checkbox"
            checked={onlyChanges}
            onChange={event => setOnlyChanges(event.target.checked)}
          />
          Только изменения ({changed.length})
        </label>
      </Fields>
      {missing.length > 0 && (
        <div role="status">
          <strong>Недоступные фильтры</strong>
          <p>
            Эти фильтры удалены или поменяли тип. Их значения будут пропущены.
          </p>
          <ul>
            {missing.map(item => (
              <li key={item.id}>{item.name}</li>
            ))}
          </ul>
        </div>
      )}
      {visible.length > 0 ? (
        <DetailTable>
          <caption>Значения до и после применения набора</caption>
          <thead>
            <tr>
              <th scope="col">Фильтр</th>
              <th scope="col">Сейчас</th>
              <th scope="col">В наборе</th>
              <th scope="col">Изменение</th>
            </tr>
          </thead>
          <tbody>
            {visible.map(row => (
              <tr key={row.id}>
                <th scope="row">{row.name}</th>
                <td>{row.before}</td>
                <td>{row.after}</td>
                <td>{differenceText[row.difference]}</td>
              </tr>
            ))}
          </tbody>
        </DetailTable>
      ) : (
        <p>Все значения совпадают с текущим состоянием.</p>
      )}
      <Toolbar>
        <Action data-primary="true" onClick={onApply}>
          Применить этот набор
        </Action>
        <Action onClick={onBack}>Отмена</Action>
      </Toolbar>
    </>
  );
}
