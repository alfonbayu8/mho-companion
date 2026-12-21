// Dedicated HTTPS player origin, no ads, no private source tree.
import {cp,rm,copyFile,readFile,readdir} from 'node:fs/promises'
await rm('dist-web-app',{recursive:true,force:true})
await cp('dist','dist-web-app',{recursive:true})
await copyFile('hosting/app/_headers','dist-web-app/_headers')
const files=await readdir('dist-web-app',{recursive:true})
if(files.some(p=>/private-reference|DEMO_PROFILE|dist-studio|backup|ads\.txt/i.test(p)))throw Error('PRIVATE_DATA_IN_BUILD')
const headers=await readFile('dist-web-app/_headers','utf8')
if(!headers.includes("script-src 'self';")||!headers.includes("connect-src 'self';")||!headers.includes('X-Robots-Tag: noindex, nofollow'))throw Error('APP_ORIGIN_POLICY')
console.log('Dedicated app website artifact ready. Deploy only dist-web-app to its own origin.')
