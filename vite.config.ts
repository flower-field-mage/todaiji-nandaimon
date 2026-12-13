import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// 相对路径 base，构建结果可直接离线打开或放在任意静态目录下
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 2000,
  },
});
