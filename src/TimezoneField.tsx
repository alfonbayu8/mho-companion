import {useMemo} from 'react'
import type {Lang} from './collectionPresentation'

const common=[['Asia/Jakarta','WIB — Jakarta (UTC+7)'],['Asia/Makassar','WITA — Makassar (UTC+8)'],['Asia/Jayapura','WIT — Jayapura (UTC+9)'],['Asia/Singapore','Singapore (UTC+8)'],['Asia/Bangkok','Bangkok (UTC+7)'],['Asia/Manila','Manila (UTC+8)'],['Asia/Tokyo','Tokyo (UTC+9)'],['UTC','UTC']] as const
export function isSupportedTimezone(value:string){
  if(!value)return false
  try{new Intl.DateTimeFormat('en',{timeZone:value});return true}catch{return false}
}
function availableZones(){
  try{return Intl.supportedValuesOf('timeZone')}catch{return []}
}
export function timezoneChoices(current:string,device:string,zones:readonly string[]=availableZones()){
  const primary=common.filter(([value])=>isSupportedTimezone(value)).map(([value,label])=>({value,label}))
  const known=new Set<string>(primary.map(z=>z.value))
  const other=[...new Set([current,device,...zones])].filter(z=>!known.has(z)&&isSupportedTimezone(z)).sort()
  return {primary,other}
}
export function TimezoneField({value,onChange,L,required=false,disabled=false}:{value:string;onChange:(v:string)=>void;L:Lang;required?:boolean;disabled?:boolean}){
  const device=useMemo(()=>{try{return Intl.DateTimeFormat().resolvedOptions().timeZone}catch{return ''}},[])
  const {primary,other}=useMemo(()=>timezoneChoices(value,device),[value,device])
  return <label>{L('Zona waktu','Time zone')}<select value={value} onChange={e=>onChange(e.target.value)} required={required} disabled={disabled}>
    <option value="">{required?L('Pilih zona waktu','Choose time zone'):L('Belum ditentukan','Not set')}</option>
    <optgroup label={L('Indonesia & pilihan umum','Indonesia & common options')}>{primary.map(z=><option key={z.value} value={z.value}>{z.label}{z.value===device?' · '+L('Perangkat','Device'):''}</option>)}</optgroup>
    {other.length>0&&<optgroup label={L('Zona waktu lain','Other time zones')}>{other.map(z=><option key={z} value={z}>{z.replaceAll('_',' ')}{z===device?' · '+L('Perangkat','Device'):''}</option>)}</optgroup>}
  </select><small className="muted">{L('Pilih zona waktu yang sesuai. Tidak mengubah waktu reset server game.','Choose the appropriate time zone. This does not change the game server reset time.')}</small></label>
}
