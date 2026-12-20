import {z} from 'zod'
import {parseCatalog,type Catalog} from './catalog'
import {canonicalCatalog} from './catalogUpdate'

// Local transport envelope, not a signature or a claim of source authenticity.
// Canonical payload includes only the catalog, not player/storage data.
const MAX_RAW=5*1024*1024,MAX_ENVELOPE=6*1024*1024
const envelopeSchema=z.object({
 format:z.literal('mho-catalog-release'),release_schema_version:z.literal(1),
 dataset_version:z.string().min(1).max(160),created_at:z.string().datetime(),
 integrity:z.object({algorithm:z.literal('SHA-256'),canonicalization:z.literal('sorted-json-v1'),digest:z.string().regex(/^[a-f0-9]{64}$/),bytes:z.number().int().min(1).max(MAX_RAW)}).strict(),
 catalog:z.unknown()
}).strict()
type Envelope=z.infer<typeof envelopeSchema>
export type ReleaseInfo=Omit<Envelope,'catalog'>
export async function payloadIntegrity(catalog:Catalog){
 const bytes=new TextEncoder().encode(canonicalCatalog(catalog))
 if(bytes.length>MAX_RAW)throw Error('CATALOG_TOO_LARGE')
 if(!globalThis.crypto?.subtle)throw Error('CHECKSUM_UNAVAILABLE')
 const sha=await crypto.subtle.digest('SHA-256',bytes)
 return {algorithm:'SHA-256' as const,canonicalization:'sorted-json-v1' as const,digest:Array.from(new Uint8Array(sha),n=>n.toString(16).padStart(2,'0')).join(''),bytes:bytes.length}
}
export async function createRelease(c:Catalog,created_at=new Date().toISOString()){
 const catalog=parseCatalog(JSON.stringify(c))
 const integrity=await payloadIntegrity(catalog)
 const release=envelopeSchema.parse({format:'mho-catalog-release',release_schema_version:1,dataset_version:catalog.dataset_version,created_at,integrity,catalog})
 const text=JSON.stringify(release)
 if(new Blob([text]).size>MAX_ENVELOPE)throw Error('RELEASE_TOO_LARGE')
 return text
}
export async function parseCatalogFile(raw:string):Promise<{catalog:Catalog;release:ReleaseInfo|null}>{
 if(new Blob([raw]).size>MAX_ENVELOPE)throw Error('RELEASE_TOO_LARGE')
 const json:unknown=JSON.parse(raw)
 if(!json||typeof json!=='object'||!('format' in json))return {catalog:parseCatalog(raw),release:null}
 const envelope=envelopeSchema.parse(json)
 const {catalog:payload,...release}=envelope
 const catalog=parseCatalog(JSON.stringify(payload))
 const integrity=await payloadIntegrity(catalog)
 if(catalog.dataset_version!==release.dataset_version||integrity.digest!==release.integrity.digest||integrity.bytes!==release.integrity.bytes)throw Error('RELEASE_CHECKSUM_MISMATCH')
 return {catalog,release}
}
