// Player checked Forge on 22 Dec 2026 (Season 0), including the Radiant
// Black Diablos unlock. These names are retained as index candidates,
// not declared unreleased/deleted or assigned fabricated recipes.
export const pendingWeaponNames=[
 'Diablos Clubs VI','Diablos Shatterer VI','Huracan Hammer VI','Twin Flames VI',
 'Wyvern Blade "Holly" VI','Radiant Buon Fiore VI','Radiant Diablos Clubs VI',
 'Radiant Diablos Shatterer VI','Radiant Huracan Hammer VI','Radiant Rosen Arrow VI',
 'Radiant Twin Flames VI','Radiant Wyvern Blade "Holly" VI'
] as const
const pending=new Set<string>(pendingWeaponNames)
export const availabilityPending=(gear:{id:string;type:string;name:string})=>gear.type==='weapon'&&gear.id.startsWith('ref:')&&pending.has(gear.name)
