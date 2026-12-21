// Deterministic contrast guard for the opaque surface palette.
// This is not a complete accessibility or screenshot test.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const css=readFileSync(new URL('../src/visual.css',import.meta.url),'utf8')
const blocks=[...css.matchAll(/:root(?:\[data-theme=light\])?\s*\{([^}]+)\}/g)]
assert.equal(blocks.length,2)
const parse=block=>Object.fromEntries([...block.matchAll(/--([\w-]+):\s*(#[a-f\d]{6})\s*;/gi)].map(m=>[m[1],m[2]]))
const luminance=hex=>{
 assert.match(hex,/^#[a-f\d]{6}$/i)
 const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
 return rgb.reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0)
}
const ratio=(a,b)=>{const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
const foregrounds=['text','muted','accent','amber','danger','tone-home','tone-hunter','tone-planner','tone-database','tone-settings','tone-currency','tone-material','tone-item','tone-event']
const surfaces=['panel','surface-low','raised','shell']
for(const [i,block] of blocks.entries()){
 const tokens={...parse(blocks[0][1]),...parse(block[1])}
 const checks=foregrounds.flatMap(f=>surfaces.map(s=>[f,s]))
 checks.push(['on-accent','accent'],['accent','accent-soft'],['muted','accent-soft'],['text','accent-soft'])
 const ratios=checks.map(([f,s])=>({pair:f+' / '+s,ratio:ratio(tokens[f],tokens[s])}))
 for(const entry of ratios)assert.ok(entry.ratio>=4.5,`${i?'Light':'Dark'} ${entry.pair}: ${entry.ratio.toFixed(2)} below 4.5`)
 const worst=ratios.sort((a,b)=>a.ratio-b.ratio)[0]
 console.log(`${i?'Light':'Dark'} palette: ${checks.length} opaque surface pairs passed; minimum ${worst.ratio.toFixed(2)}:1 (${worst.pair}).`)
}
// Header art and navigation glyphs introduce no new remote assets or fetch.
assert.ok(!/url\(\s*["']?https?:/i.test(css))
console.log('Visual tokens passed. Photo overlays and real-device layout still require visual testing.')
