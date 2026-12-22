import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Relative base, so the built site works from any folder.
export default defineConfig({ base: './', plugins: [react()] })
