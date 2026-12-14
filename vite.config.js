import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// API는 프록시 없이 백엔드(8080)로 직접 호출한다 (src/apis/Api.js의 baseURL).
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
})
