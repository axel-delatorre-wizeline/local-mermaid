module.exports = {
  appId: 'com.localtools.mermaid-editor',
  productName: 'Local Mermaid',
  directories: {
    output: 'release',
  },
  files: [
    'dist/**',
    'electron/**',
    'package.json',
  ],
  asar: true,
  mac: {
    target: 'dmg',
    category: 'public.app-category.developer-tools',
  },
  win: {
    target: 'nsis',
  },
  linux: {
    target: 'AppImage',
  },
}
