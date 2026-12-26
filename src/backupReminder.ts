import type {Preferences} from './storage'
// In-app reminder, not a background notification or proof of a saved download.
export function backupReminderDue(prefs:Pick<Preferences,'backup_reminder'|'last_workspace_export'>,now:Date){
 const cadence=prefs.backup_reminder??'weekly'
 if(cadence==='off')return false
 const interval={daily:1,weekly:7,monthly:30}[cadence]*86400000
 const last=prefs.last_workspace_export?Date.parse(prefs.last_workspace_export):NaN
 return !Number.isFinite(last)||last>now.getTime()||now.getTime()-last>=interval
}
