import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'social-preview',
      transformIndexHtml(html) {
        const host = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL
        return host ? html.replace('content="/og.png"', `content="https://${host}/og.png"`) : html
      },
    },
  ],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'three-core', test: /three\.core\.js/ },
            { name: 'webgl', test: /three\.module\.js/ },
            { name: 'fiber', test: /@react-three[\\/]fiber/ },
            { name: 'motion', test: /[\\/](gsap|lenis)[\\/]/ },
          ],
        },
      },
    },
  },
})
