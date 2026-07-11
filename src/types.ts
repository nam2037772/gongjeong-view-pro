export type ConstructionStage = 'foundation' | 'frame' | 'finishing' | 'completion'

export const STAGE_LABELS: Record<ConstructionStage, string> = {
  foundation: '기초 공사',
  frame: '골조 공사',
  finishing: '마감 공사',
  completion: '완공'
}

export const NEXT_STAGE_LABELS: Record<ConstructionStage, string> = {
  foundation: '골조 공사',
  frame: '마감 공사',
  finishing: '완공',
  completion: '완공 완료'
}

export type RenderPreset = 'sketch' | 'white-mass' | 'concept'

export interface ProjectData {
  projectName: string
  targetDate: string
  currentStage: ConstructionStage
  preset: RenderPreset
  planImage: string | null
  elevationImage: string | null
  sectionImage: string | null
}
