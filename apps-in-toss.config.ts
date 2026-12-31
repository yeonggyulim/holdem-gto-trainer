import { defineConfig } from '@apps-in-toss/web-framework/config'
export default defineConfig({
  appName: 'haruhankan-holdem-gto',
  permissions: [],
  navigationBar: { withBackButton: true, withHomeButton: false, withTitle: false, theme: 'light' },
  webView: { pullToRefreshEnabled: false, bounces: false },
  webBundleDir: 'dist',
})
