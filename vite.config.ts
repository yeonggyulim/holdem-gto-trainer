import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Apps-in-Toss bundle: assets are relative to the SDK-managed WebView root.
export default defineConfig({ base: './', plugins: [react()] })
