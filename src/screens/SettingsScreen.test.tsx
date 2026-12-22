import { act, cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StrictMode } from 'react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { services } from '../app/services';
import { ToastProvider } from '../components/Toast';
import { listTranslations } from '../content/translations';
import { SETTINGS_PAGES } from '../domain/settings';
import type { TranslationId } from '../domain/types';
import { DEFAULT_PREFERENCES } from '../storage/preferencesStore';
import { SettingsPageScreen, SettingsScreen, TranslationSetting } from './SettingsScreen';

function renderAt(...entries: string[]) {
  const router = createMemoryRouter(
    [
      { path: '/', element: <h1>Today</h1> },
      { path: '/profile', element: <h1>Your profile</h1> },
      { path: '/settings', element: <SettingsScreen /> },
      { path: '/settings/:page', element: <SettingsPageScreen /> },
    ],
    { initialEntries: entries },
  );
  render(
    <StrictMode>
      <ToastProvider>
        <RouterProvider router={router} />
      </ToastProvider>
    </StrictMode>,
  );
  return { router, user: userEvent.setup() };
}

const title = (name: string) => screen.findByRole('heading', { level: 1, name });
const back = () => screen.getByRole('button', { name: 'Back' });

beforeEach(() => act(() => services.preferences.repository.commit({ ...DEFAULT_PREFERENCES, focusTopics: [] })));

describe('Settings, the menu', () => {
  it('has a row for every page, each opening it', async () => {
    const { user } = renderAt('/settings');
    const links = within(screen.getByRole('navigation', { name: 'Settings' })).getAllByRole('link');
    expect(links.map((l) => l.getAttribute('href')).sort()).toEqual(SETTINGS_PAGES.map((p) => `/settings/${p}`).sort());

    await user.click(screen.getByRole('link', { name: /^Privacy/ }));
    const heading = await title('Privacy');
    await waitFor(() => expect(heading).toHaveFocus());
    await user.click(back());
    await title('Settings & privacy');
    await waitFor(() => expect(screen.getByRole('link', { name: /^Privacy/ })).toHaveFocus());
  });

  it('says how things are set now', () => {
    act(() => services.preferences.update({ theme: 'dark', readingSize: 'large', dailyGoal: 'full', startingDifficulty: 1, startingDifficultySetAt: new Date().toISOString() }));
    renderAt('/settings');
    expect(screen.getByRole('link', { name: /^Appearance & reading/ })).toHaveTextContent('Dark, large text');
    expect(screen.getByRole('link', { name: /^Your daily practice/ })).toHaveTextContent('Full goal, 30 XP a day');
    expect(screen.getByRole('link', { name: /^Reminders/ })).toHaveTextContent('Daily notification off');
    expect(screen.getByRole('link', { name: /^Your level/ })).toHaveTextContent('Gentle lessons');
    expect(screen.getByRole('link', { name: /^Premium/ })).toHaveTextContent('Free plan');
  });
});

describe('when this browser keeps nothing', () => {
  const real = services.storageIsPersistent;
  beforeEach(() => void (services.storageIsPersistent = false));
  afterEach(() => void (services.storageIsPersistent = real));

  it('says so once on the menu and on every page with something to keep, however it was opened', async () => {
    for (const page of SETTINGS_PAGES) {
      renderAt(`/settings/${page}`);
      await screen.findByRole('heading', { level: 1 });
      expect(screen.queryAllByRole('alert'), page).toHaveLength(page === 'privacy' || page === 'about' ? 0 : 1);
      cleanup();
    }
    renderAt('/settings');
    expect(screen.getAllByRole('alert')).toHaveLength(1);
  });
});

describe('links to one setting', () => {
  it('open the page once, with the menu behind it and then where the link was', async () => {
    const { router, user } = renderAt('/profile', '/settings');
    await act(() => router.navigate('/profile'));
    await act(() => router.navigate('/settings#reminders'));
    await title('Reminders');
    expect(router.state.location.pathname).toBe('/settings/reminders');
    await user.click(back());
    await title('Settings & privacy');
    expect(router.state.location.hash).toBe('');
    await user.click(back());
    await title('Your profile');
  });

  it('opened directly, go back to the menu, Profile and no further round', async () => {
    const { router, user } = renderAt('/settings#premium');
    await title('Premium');
    await user.click(back());
    await title('Settings & privacy');
    await user.click(back());
    await title('Your profile');
    expect(router.state.historyAction).toBe('REPLACE');
  });

  it('a page’s own address goes back to the menu, then Profile', async () => {
    const { user } = renderAt('/settings/data');
    await title('Your data');
    await user.click(back());
    await title('Settings & privacy');
    await user.click(back());
    await title('Your profile');
  });

  it('an address that names no page shows the menu', async () => {
    const { router } = renderAt('/settings/nope');
    await title('Settings & privacy');
    await waitFor(() => expect(router.state.location.pathname).toBe('/settings'));
  });
});

describe('the Bible translation', () => {
  const web = listTranslations()[0]!;

  it('is a line of text while there is only one', () => {
    renderAt('/settings/appearance');
    expect(screen.getByText('World English Bible (WEB)')).toBeInTheDocument();
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
  });

  it('is a menu once there is a choice', async () => {
    const onChange = vi.fn();
    const other = { ...web, id: 'other' as TranslationId, name: 'Another Bible', abbreviation: 'AB' };
    render(<TranslationSetting translations={[web, other]} value="web" onChange={onChange} />);
    const select = screen.getByRole('combobox', { name: 'Bible translation' });
    expect(select).toBeEnabled();
    await userEvent.selectOptions(select, 'Another Bible (AB)');
    expect(onChange).toHaveBeenCalledWith('other');
  });
});
