import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/torneo-tenis/', // cambiá si tu repo se llama distinto
})