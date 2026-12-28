import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
// Screenshots supplied for personal reference have no recorded redistribution permission.
const excludeUnclearedPortraits:Plugin={
  name:'exclude-uncleared-portraits',
  apply:'build',
  enforce:'pre',
  load(id){
    if(/[/\\]src[/\\](visageReferencePhotos|characterReferencePhotos)\.json$/.test(id))return '{}'
  }
}
// Keep standalone validation and browser-storage runtimes cacheable and app bootstrap small.
export default defineConfig({plugins:[excludeUnclearedPortraits,react()],server:{host:'0.0.0.0',allowedHosts:['terminal.local']},build:{rolldownOptions:{output:{codeSplitting:{groups:[
  {name:'validation',test:/node_modules[\\/]zod[\\/]/},
  {name:'monster-data',test:/[\\/]src[\\/](monsterDrops|monsterStudies)-\d+\.json$/},
  {name:'equipment-data',test:/[\\/]src[\\/]reference(Armor|Weapon|Apex|Gear).*\.json$/},
  {name:'storage-runtime',test:/node_modules[\\/](dexie|dexie-react-hooks)[\\/]/}
]}}}}})
