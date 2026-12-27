import {db,type Profile} from './storage'
import {defaultWidgets,moveWidget,type WidgetId} from './dashboardPreferences'
import {LocalError,useBusy} from './LocalUI'
import type {Lang} from './dashboard'
const labels:Record<WidgetId,[string,string]>={
 checklist:['Aktivitas','Activities'],stock:['Persediaan','Supplies'],target:['Target upgrade','Upgrade target'],farming:['Farming','Farming'],events:['Event & Notice','Event & Notice']
}
export function DashboardSettings({profile,L}:{profile:Profile;L:Lang}){
 const op=useBusy(),layout=profile.dashboard_widgets??defaultWidgets()
 return <section className="panel dashboard-settings"><h2>{L('Widget Dashboard','Dashboard widgets')}</h2><p>{L('Pengaturan hanya untuk profil ini. Sembunyikan atau urutkan widget tanpa menghapus data.','Settings apply only to this profile. Hide or reorder widgets without deleting data.')}</p>
 <ol>{layout.map((row,i)=><li key={row.id}><label className="check-label"><input type="checkbox" checked={row.visible} disabled={op.busy} onChange={e=>{const visible=e.target.checked;void op.run(()=>db.setDashboardWidgets(profile.id,layout.map(r=>r.id===row.id?{...r,visible}:r)))}}/>{L(...labels[row.id])}</label><div className="actions"><button disabled={op.busy||i===0} aria-label={L('Naikkan ','Move up ')+L(...labels[row.id])} onClick={()=>void op.run(()=>db.setDashboardWidgets(profile.id,moveWidget(layout,i,-1)))}>↑</button><button disabled={op.busy||i===layout.length-1} aria-label={L('Turunkan ','Move down ')+L(...labels[row.id])} onClick={()=>void op.run(()=>db.setDashboardWidgets(profile.id,moveWidget(layout,i,1)))}>↓</button></div></li>)}</ol>
 <button disabled={op.busy} onClick={()=>void op.run(()=>db.setDashboardWidgets(profile.id,defaultWidgets()))}>{L('Pulihkan default','Restore defaults')}</button>{op.error&&<LocalError L={L}/>}</section>
}
