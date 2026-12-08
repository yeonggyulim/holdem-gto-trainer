import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages 배포 경로: https://yeonggyulim.github.io/holdem-gto-trainer/
export default defineConfig({
  base: '/holdem-gto-trainer/',
  plugins: [react()],
})
