import type { CapacitorConfig } from '@capacitor/cli';

const appId = process.env.FLYIN_BUNDLE_ID;
if (!appId || !/^[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$/.test(appId)) {
  throw new Error('Set FLYIN_BUNDLE_ID to the registered Apple bundle identifier.');
}
const config: CapacitorConfig = {
  appId,
  appName: 'Flyin Over It',
  webDir: 'www',
  backgroundColor: '#071621',
  ios: { contentInset: 'never', backgroundColor: '#071621', scrollEnabled: false },
};
export default config;
