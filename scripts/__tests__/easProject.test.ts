import type { ConfigContext, ExpoConfig } from 'expo/config';

import configureApp from '../../app.config';
import appConfig from '../../app.json';

jest.mock('tsx/cjs', () => ({}));

const originalEnv = process.env;
afterEach(() => {
  process.env = originalEnv;
});

function productionConfig(expo: ExpoConfig) {
  process.env = { ...originalEnv, PROFILE: 'production' };
  delete process.env.EXPO_PUBLIC_STORYBOOK_ENABLED;
  return configureApp({ config: expo } as unknown as ConfigContext);
}

test('a checkout without its own EAS project fetches no updates and links no EAS reporters', () => {
  const config = productionConfig(appConfig.expo as unknown as ExpoConfig);

  expect(config.updates?.url).toBeUndefined();
  expect(config.updates?.enabled).toBe(false);
  expect(config.extra?.reporting.services).toMatchObject({ observe: false, insights: false });
});

test('a checkout linked to its own EAS project receives its updates and EAS reporting', () => {
  const linked = {
    ...appConfig.expo,
    updates: { ...appConfig.expo.updates, url: 'https://u.expo.dev/own-project' },
    extra: {
      ...appConfig.expo.extra,
      eas: { ...appConfig.expo.extra.eas, projectId: 'own-project' },
    },
  } as unknown as ExpoConfig;
  const config = productionConfig(linked);

  expect(config.updates).toMatchObject({ url: 'https://u.expo.dev/own-project', enabled: true });
  expect(config.extra?.reporting.services).toMatchObject({ observe: true, insights: true });
});
