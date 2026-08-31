// tailwind.config.cjs
module.exports = {
  content: ['./src/**/*.{tsx,ts,js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#1e3a8a', // indigo-900
        secondary: '#3b82f6', // blue-500
        accent: '#f59e0b', // amber-500
        "danger": "#dc2626", // red-600
        "success": "#16a34a", // green-600
        "warning": "#d97706" // orange-600
      },
      spacing: {
        '128': '32rem',
        '144': '36rem'
      },
      borderRadius: {
        'lg': '0.75rem'
      },
      boxShadow: {
        'inner-lg': 'inset 0 2px 4px rgba(0,0,0,0.06)'
      }
    }
  },
  plugins: []
};
