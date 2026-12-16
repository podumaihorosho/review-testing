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

import { styled } from '@apache-superset/core/theme';

export const Trigger = styled.button`
  align-self: center;
  margin: 4px 8px;
  padding: 4px 8px;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: ${({ theme }) => theme.colorPrimary};
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid currentColor;
    outline-offset: 2px;
  }
`;

export const Sheet = styled.dialog`
  width: min(720px, calc(100vw - 24px));
  max-height: calc(100vh - 48px);
  padding: 0;
  overflow: auto;
  border: 1px solid ${({ theme }) => theme.colorBorder};
  border-radius: 10px;
  background: ${({ theme }) => theme.colorBgContainer};
  color: ${({ theme }) => theme.colorText};

  &::backdrop {
    background: rgba(17, 24, 39, 0.44);
  }
`;

export const SheetHeader = styled.header`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 24px;
  padding: 18px 20px;
  border-bottom: 1px solid ${({ theme }) => theme.colorBorder};

  h2 {
    margin: 0;
    font-size: 19px;
  }
`;

export const Body = styled.div`
  display: grid;
  gap: 16px;
  padding: 16px 20px 20px;

  h3, h4, p {
    margin: 0;
  }
  input[type='text'], textarea, select {
    width: 100%;
    padding: 7px;
    border: 1px solid ${({ theme }) => theme.colorBorder};
    border-radius: 4px;
    background: ${({ theme }) => theme.colorBgContainer};
    color: inherit;
    font: inherit;
  }
  textarea {
    resize: vertical;
  }
`;

export const Toolbar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
`;

export const Tabs = styled.nav`
  display: flex;
  gap: 4px;
  padding-inline: 16px;
  border-bottom: 1px solid ${({ theme }) => theme.colorBorder};

  button {
    padding: 10px 8px;
    background: transparent;
    border: 0;
    border-bottom: 2px solid transparent;
    cursor: pointer;
    color: inherit;
  }
  button[aria-current='page'] {
    border-color: ${({ theme }) => theme.colorPrimary};
    color: ${({ theme }) => theme.colorPrimary};
  }
`;

export const Rows = styled.ul`
  display: grid;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;

  > li {
    display: grid;
    gap: 6px;
    padding: 12px;
    border: 1px solid ${({ theme }) => theme.colorBorder};
    border-radius: 6px;
  }
`;

export const Action = styled.button`
  padding: 5px 10px;
  border: 1px solid ${({ theme }) => theme.colorBorder};
  border-radius: 4px;
  background: ${({ theme }) => theme.colorBgContainer};
  color: inherit;
  cursor: pointer;

  &:disabled {
    opacity: 0.5;
    cursor: default;
  }
  &[data-primary='true'] {
    background: ${({ theme }) => theme.colorPrimary};
    border-color: ${({ theme }) => theme.colorPrimary};
    color: white;
  }
`;

export const Fields = styled.div`
  display: grid;
  gap: 12px;
  label {
    display: grid;
    gap: 4px;
  }
  label:has(input[type='checkbox']) {
    display: flex;
    align-items: center;
    gap: 8px;
  }
`;

export const DetailTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  th, td {
    padding: 6px 8px;
    overflow-wrap: anywhere;
    text-align: left;
    vertical-align: top;
    border-bottom: 1px solid ${({ theme }) => theme.colorBorder};
  }
  th {
    color: ${({ theme }) => theme.colorTextSecondary};
  }
`;
