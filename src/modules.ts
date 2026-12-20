export type Group='home'|'hunter'|'planner'|'database'|'settings'
export type Art='forest'|'hunter'|'weapon'|'material'|'monster'|'journal'|'collection-cover'|'armory-cover'|'loadout-cover'|'archive-cover'|'supply-cover'|'forge-cover'|'agenda-cover'|'market-cover'|'expedition'
export type Module={id:string;path:string;group:Group;label:string;en:string;desc:[string,string];art:Art;ready:boolean}
export const modules:Module[]=[
{id:'M01',path:'/',group:'home',label:'Dashboard',en:'Dashboard',desc:['Ringkasan profil dan saldo','Profile and balance summary'],art:'forest',ready:true},
{id:'M02',path:'/hunter/account',group:'hunter',label:'Profil',en:'Account',desc:['Buat dan ganti profil lokal','Create and switch local profiles'],art:'hunter',ready:true},
{id:'M03',path:'/resources',group:'home',label:'Resource',en:'Resources',desc:['Mata uang, material, dan item','Resource balances and transactions'],art:'supply-cover',ready:true},
{id:'M04',path:'/inventory',group:'home',label:'Inventory',en:'Inventory',desc:['Material dan item dari ledger yang sama','Item stock from the same ledger'],art:'supply-cover',ready:true},
{id:'M05',path:'/hunter/characters',group:'hunter',label:'Karakter',en:'Characters',desc:['Koleksi karakter','Character collection'],art:'collection-cover',ready:true},
{id:'M06',path:'/hunter/weapons',group:'hunter',label:'Senjata',en:'Weapons',desc:['Senjata milik dan target','Owned and planned weapons'],art:'armory-cover',ready:true},
{id:'M07',path:'/hunter/visage',group:'hunter',label:'Visage & Buddy',en:'Visage & Buddy',desc:['Koleksi pendamping','Companion collection'],art:'monster',ready:true},
{id:'M08',path:'/hunter/equipment',group:'hunter',label:'Equipment',en:'Equipment',desc:['Gear dan slot','Gear and slots'],art:'weapon',ready:true},
{id:'M09',path:'/hunter/builds',group:'hunter',label:'Build Planner',en:'Build Planner',desc:['Susun loadout','Plan loadouts'],art:'loadout-cover',ready:true},
{id:'M10',path:'/planner/upgrades',group:'planner',label:'Upgrade Planner',en:'Upgrade Planner',desc:['Kebutuhan dan kekurangan bahan','Upgrade costs and deficits'],art:'forge-cover',ready:true},
{id:'M11',path:'/planner/farming',group:'planner',label:'Farming Planner',en:'Farming Planner',desc:['Target farming','Farming targets'],art:'expedition',ready:true},
{id:'M12',path:'/planner/tasks',group:'planner',label:'Daily & Weekly',en:'Daily & Weekly',desc:['Checklist dan reset','Checklists and reset'],art:'agenda-cover',ready:true},
{id:'M13',path:'/planner/events',group:'planner',label:'Event',en:'Events',desc:['Jadwal dan reward','Schedule and rewards'],art:'agenda-cover',ready:true},
{id:'M14',path:'/planner/shops',group:'planner',label:'Shop',en:'Shops',desc:['Rencana belanja','Purchase plans'],art:'market-cover',ready:true},
{id:'M15',path:'/database',group:'database',label:'Game Database',en:'Game Database',desc:['Katalog dengan sumber','Source-backed catalog'],art:'archive-cover',ready:true},
{id:'M16',path:'/database/map',group:'database',label:'Peta',en:'Map',desc:['Lokasi berburu','Hunting locations'],art:'forest',ready:true},
{id:'M17',path:'/analytics',group:'home',label:'Analytics',en:'Analytics',desc:['Riwayat dan progres','History and progress'],art:'journal',ready:true},
{id:'M18',path:'/settings',group:'settings',label:'Settings',en:'Settings',desc:['Preferensi, backup dan restore','Preferences, backup and restore'],art:'journal',ready:true},
]
export const tabs:{group:Group;path:string;label:string;icon:string}[]=[{group:'home',path:'/',label:'Home',icon:'⌂'},{group:'hunter',path:'/hunter',label:'Hunter',icon:'⚔'},{group:'planner',path:'/planner',label:'Planner',icon:'◷'},{group:'database',path:'/database',label:'Database',icon:'▤'},{group:'settings',path:'/settings',label:'Settings',icon:'⚙'}]
export function groupFor(path:string):Group {
  return modules.find(m=>m.path===path)?.group??(path.startsWith('/hunter')?'hunter':path.startsWith('/planner')?'planner':path.startsWith('/database')?'database':'home')
}
