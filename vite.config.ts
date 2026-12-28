import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import admin from './admin/plugin.ts'

// https://vite.dev/config/
export default defineConfig({
  plugins: [admin(), react()],
})
