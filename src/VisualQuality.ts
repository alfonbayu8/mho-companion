import {createContext,useContext} from 'react'
import type {VisualQuality} from './dashboardPreferences'
export const QualityContext=createContext<VisualQuality>('high')
export const useVisualQuality=()=>useContext(QualityContext)
