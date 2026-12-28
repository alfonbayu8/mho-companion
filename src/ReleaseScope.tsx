import type {Lang} from './collectionPresentation'

// Scope freeze: a local-first companion, not a complete/live game database.
export function ReleaseScope({L}:{L:Lang}){
 return <section className="panel"><h2>{L('Tentang versi ini','About this version')}</h2>
  <p>{L('Versi pertama berfokus pada 18 modul pendamping lokal. Ini bukan aplikasi resmi atau database game lengkap dan tidak terhubung ke akun game.','The first version focuses on 18 local companion modules. It is not an official app or a complete game database and does not connect to your game account.')}</p>
  <ul>
   <li>{L('Data yang belum diketahui dan referensi komunitas tetap ditandai; periksa biaya dan aturan di game sebelum digunakan.','Unknown values and community references stay labelled; check costs and rules in the game before using them.')}</li>
   <li>{L('Foto referensi resmi tanpa izin distribusi tidak disertakan dalam build. Foto Visage yang diimpor sendiri tetap lokal.','Reference photos without redistribution clearance are not bundled. Visage photos you import yourself remain local.')}</li>
   <li>{L('Sinkronisasi cloud tidak termasuk versi pertama. Gunakan backup ZIP untuk memindahkan profil.','Cloud sync is outside the first version. Use ZIP backups to move profiles.')}</li>
  </ul>
  {import.meta.env.PROD&&<a href="/third-party-notices.txt" target="_blank" rel="noopener noreferrer">{L('Lisensi pustaka pihak ketiga','Third-party library licenses')}</a>}
 </section>
}
