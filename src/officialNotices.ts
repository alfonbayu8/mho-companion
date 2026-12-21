// Editorial snapshots of official MHO website notices. No mirroring artwork
// or full announcement text. Dates of publication are date-only; do not
// manufacture an offset. Maintenance UTC is cross-referenced separately.
import type {Lang} from './collectionPresentation'
export type NoticeKind='maintenance'|'update'|'announcement'|'guide'
export type Notice={id:string;title:string;kind:NoticeKind;published:string;url:string;art:string;summary:[string,string];details?:[string,string][];start?:string;end?:string;corroboration?:string}
export const officialNewsUrl='https://monsterhunteroutlanders.com/en/news.html'
export const noticeReviewed='2026-12-21'
export const officialNotices:readonly Notice[]=[
 {id:'s1-maintenance',title:'Molten Sun & Spark of Blue Version Update Notice',kind:'maintenance',published:'2026-12-18',url:'https://monsterhunteroutlanders.com/detail.html?content_id=7dce1eeca9910a4b10a8487a05fa7b71b488&father_content_id=7dce1eeca9910a4b10a8487a05fa7b71b488',art:'forge-cover',start:'2026-12-22T19:00:00Z',end:'2026-12-23T02:00:00Z',corroboration:'https://www.teapawt.net/mho_english',summary:['Pembaruan versi untuk Season 1. Jadwal maintenance yang dilaporkan mencakup semua server.','Version update for Season 1. The reported maintenance window affects all servers.'],details:[['Game tidak dapat diakses selama maintenance. Waktu selesai merupakan estimasi dan dapat berubah.','The game is unavailable during maintenance. The end time is an estimate and may change.'],['Kompensasi yang dilaporkan: 300 Rutacoin. Rilis Season 1 dijadwalkan 24 Desember 20:00 UTC (25 Desember 03:00 WIB).','Reported compensation: 300 Rutacoin. Season 1 is scheduled for Dec 24, 20:00 UTC (Dec 25, 03:00 WIB).']]},
 {id:'s1-intel',title:'S1 First Half Season Update Intel',kind:'update',published:'2026-12-18',url:'https://monsterhunteroutlanders.com/detail.html?content_id=4973687caed52a4545a8c67a2219c7e6a4ad&father_content_id=4973687caed52a4545a8c67a2219c7e6a4ad',art:'expedition',summary:['Pratinjau pembaruan paruh pertama Season 1. Buka pengumuman resmi untuk detail lengkap.','Preview of the first half of Season 1. Open the official announcement for full details.']},
 {id:'stylia',title:'Skill Overview: Stylia',kind:'guide',published:'2026-12-07',url:'https://monsterhunteroutlanders.com/en/news--skill-overview-stylia-mobile.html',art:'armory-cover',summary:['Informasi resmi mengenai skill Stylia. Lihat materi panduan di situs resmi.','Official overview of Stylia’s skills. View the guide on the official site.']},
 {id:'creation-winners',title:'Content Creation Event Round 2 — Winners List',kind:'announcement',published:'2026-12-04',url:'https://monsterhunteroutlanders.com/en/news-rally-adventurers-content-creation-event-round-2-winners-list.html',art:'collection-cover',summary:['Pengumuman pemenang putaran kedua event komunitas kreator. Daftar pemenang berada di halaman resmi.','Winners announcement for the second community creator event. See the official page for the winner list.']},
 {id:'fair-play',title:'Fair Play Penalty Notice',kind:'announcement',published:'2026-12-04',url:'https://monsterhunteroutlanders.com/en/news-security-operations-penalty-list-announcement2026102920261130.html',art:'journal',summary:['Pemberitahuan penindakan Fair Play untuk periode 29 Oktober–30 November 2026.','Fair Play enforcement notice for October 29–November 30, 2026.']},
 {id:'update-1127',title:'Update Notice (2026/11/27)',kind:'update',published:'2026-11-27',url:'https://monsterhunteroutlanders.com/en/news-update-notice1127.html',art:'journal',summary:['Catatan pembaruan versi 27 November. Baca pengumuman asli untuk daftar perubahan.','November 27 version update. Read the original notice for the change list.']}
]
export type NoticeState='upcoming'|'active'|'ended'|'published'
export function noticeState(n:Notice,at:Date):NoticeState{
 if(!n.start||!n.end)return 'published'
 const t=at.getTime()
 return t<Date.parse(n.start)?'upcoming':t<Date.parse(n.end)?'active':'ended'
}
export const noticeDeadline=(n:Notice,at:Date)=>noticeState(n,at)==='upcoming'?n.start??null:noticeState(n,at)==='active'?n.end??null:null
export const noticeKindLabel=(n:Notice,L:Lang)=>n.kind==='maintenance'?'Maintenance':n.kind==='update'?L('Pembaruan','Update'):n.kind==='guide'?L('Panduan','Guide'):L('Pengumuman','Announcement')
export function nextMaintenance(at:Date){return officialNotices.filter(n=>n.kind==='maintenance'&&['upcoming','active'].includes(noticeState(n,at))).sort((a,b)=>Date.parse(a.start!)-Date.parse(b.start!))[0]}
