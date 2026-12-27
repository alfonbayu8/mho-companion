import {z} from 'zod'

export const widgetIds=['checklist','stock','target','farming','events'] as const
export type WidgetId=typeof widgetIds[number]
export const widgetLayoutSchema=z.array(z.object({id:z.enum(widgetIds),visible:z.boolean()}).strict()).length(widgetIds.length).refine(rows=>new Set(rows.map(row=>row.id)).size===widgetIds.length,'Duplicate widget')
export type WidgetLayout=z.infer<typeof widgetLayoutSchema>
export const defaultWidgets=():WidgetLayout=>widgetIds.map(id=>({id,visible:true}))
export const visibleWidgets=(layout?:WidgetLayout)=> (layout??defaultWidgets()).filter(row=>row.visible).map(row=>row.id)
export function moveWidget(layout:WidgetLayout,index:number,offset:-1|1):WidgetLayout{
 const next=index+offset
 if(index<0||index>=layout.length||next<0||next>=layout.length)return layout
 const result=[...layout];[result[index],result[next]]=[result[next],result[index]]
 return result
}
export const visualQualitySchema=z.enum(['high','balanced','data-saver'])
export type VisualQuality=z.infer<typeof visualQualitySchema>
