// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { api } from '@tx5dr/core';
import { BUILTIN_CALLSIGN_MODEL } from '@tx5dr/contracts';
import { CallsignAiSettings } from '../CallsignAiSettings';

vi.mock('../../../store/authStore', () => ({ useHasMinRole: () => true }));
vi.mock('react-i18next', () => {
  const translate = (key: string) => key;
  return { useTranslation: () => ({ t: translate }) };
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it('enables the built-in classifier without asking for an external model, URL or key', async () => {
  const settings = {
    skipFreeText: true, freeTextMode: 'smart',
    enabled: false, provider: 'builtin', model: BUILTIN_CALLSIGN_MODEL, endpoint: '', apiKeyConfigured: false,
  } as const;
  vi.spyOn(api, 'getCallsignAiSettings').mockResolvedValue(settings);
  const save = vi.spyOn(api, 'updateCallsignAiSettings').mockResolvedValue({ ...settings, enabled: true });
  await act(async () => { render(<CallsignAiSettings />); });
  expect(screen.getByText(BUILTIN_CALLSIGN_MODEL)).toBeTruthy();
  expect(screen.queryByLabelText('callsignAi.endpoint')).toBeNull();
  expect(screen.queryByLabelText('callsignAi.apiKey')).toBeNull();
  expect(screen.getByText('callsignAi.freeTextMode')).toBeTruthy();
  fireEvent.click(screen.getByRole('switch', { name: 'callsignAi.skipFreeText' }));
  expect(screen.queryByText('callsignAi.freeTextMode')).toBeNull();
  fireEvent.click(screen.getByRole('switch', { name: 'callsignAi.enabled' }));
  await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'callsignAi.save' })); });
  expect(save).toHaveBeenCalledWith({ provider: 'builtin', enabled: true, skipFreeText: false, freeTextMode: 'smart' });
});
