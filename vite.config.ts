import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/mehran-mehboob-barat-walima-invitation/' : '/',
  plugins: [react()],
}));
