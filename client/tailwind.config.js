export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { mono: ['"Share Tech Mono"', '"Courier New"', 'monospace'] },
      colors: {
        board: { bg: '#0a0a0a', panel: '#111111', border: '#1a1a1a' },
        yellow: '#f5c518',
        'board-green': '#00ff88',
        amber: '#ffaa00',
      },
    },
  },
  plugins: [],
}
