import {z} from 'zod'
export const gearRecipeRefSchema=z.object({id:z.string().min(1).max(160),from:z.number().int().min(0).max(17),to:z.number().int().min(1).max(17),type:z.enum(['weapon','armor'])}).strict()
export type GearRecipeRef=z.infer<typeof gearRecipeRefSchema>
const range=(min:number,max:number)=>z.number().int().min(min).max(max)
const endpoint=z.object({level:range(1,80),ascended:z.boolean()}).strict()
export const progressionRecipeRefSchema=z.discriminatedUnion('kind',[
 z.object({kind:z.literal('apex'),name:z.string().max(100),current:range(0,17),target:range(9,17),awakened:range(0,5),desiredAwakening:range(0,5),locks:range(0,4),rolls:range(0,99)}).strict(),
 z.object({kind:z.literal('character'),name:z.string().max(100),from:endpoint,to:endpoint}).strict(),
 z.object({kind:z.literal('buddy'),name:z.string().max(100),from:endpoint,to:endpoint,mode:z.enum(['Dewberry','Primeberry','Deluxeberry'])}).strict()
])
export type ProgressionRecipeRef=z.infer<typeof progressionRecipeRefSchema>
