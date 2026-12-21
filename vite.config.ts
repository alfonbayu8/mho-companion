import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// Keep standalone validation and browser-storage runtimes cacheable and app bootstrap small.
export default defineConfig({plugins:[react()],server:{host:'0.0.0.0',allowedHosts:['terminal.local']},build:{rolldownOptions:{output:{codeSplitting:{groups:[
  {name:'validation',test:/node_modules[\\/]zod[\\/]/},
  {name:'storage-runtime',test:/node_modules[\\/](dexie|dexie-react-hooks)[\\/]/}
]}}}}})
