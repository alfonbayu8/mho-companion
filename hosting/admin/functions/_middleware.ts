import {protectAdminAsset,type AdminEnv} from '../../../src/adminServer'
export const onRequest=(context:{request:Request;env:AdminEnv;next:()=>Promise<Response>})=>
 new URL(context.request.url).pathname.startsWith('/api/')?context.next():protectAdminAsset(context.request,context.env,()=>context.next())
