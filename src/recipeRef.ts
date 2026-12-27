import {z} from 'zod'
export const gearRecipeRefSchema=z.object({id:z.string().min(1).max(160),from:z.number().int().min(0).max(17),to:z.number().int().min(1).max(17),type:z.enum(['weapon','armor'])}).strict()
export type GearRecipeRef=z.infer<typeof gearRecipeRefSchema>
