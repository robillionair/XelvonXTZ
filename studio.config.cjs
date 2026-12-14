module.exports={content:["./public/index.html"],...{
      darkMode: 'class',
      theme: {
        extend: {
          colors: {
            obsidian: {
              void: '#000000',
              deep: '#050506',
              carbon: '#0A0A0C',
              surface: '#111114',
              border: 'rgba(255, 255, 255, 0.08)',
              borderHover: 'rgba(214, 203, 182, 0.35)',
              platinum: '#D6CBB6',
              platinumSubtle: 'rgba(214, 203, 182, 0.15)',
              silver: '#9CA3AF',
              alabaster: '#F4F4F6'
            }
          },
          fontFamily: {
            cinzel: ['"Cinzel"', 'serif'],
            headline: ['"Cormorant Garamond"', 'Georgia', 'serif'],
            sans: ['"Plus Jakarta Sans"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
            mono: ['"JetBrains Mono"', 'monospace']
          }
        }
      }
    }}