// Hosted publication slot is validated at build and again before use. Keep
// this dependency separate from referenceCatalog (large derived game data).
import released from './adminPublishedCatalog.json'
import {checkedPublic} from './adminPublication'
import type {Catalog} from './catalog'
export function readReleasedCalendar():Catalog|null{
 return released===null?null:checkedPublic(released)
}
