import {handleAdminApi,type AdminEnv} from '../../../../src/adminServer'
import {bundledReferenceCatalog} from '../../../../src/referenceCatalog'
export const onRequest=(context:{request:Request;env:AdminEnv})=>handleAdminApi(context.request,context.env,bundledReferenceCatalog)
