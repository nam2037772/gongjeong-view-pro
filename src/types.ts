export type ConstructionStage = 
  | 'excavation'   // 터파기
  | 'foundation'   // 기초공사
  | 'underground'  // 지하층 골조
  | 'first_floor'  // 1층 골조
  | 'full_frame'   // 전체 골조
  | 'exterior'     // 외장공사
  | 'interior'     // 내부 마감
  | 'completion'   // 완공

export const STAGE_LABELS: Record<ConstructionStage, string> = {
  excavation: '터파기',
  foundation: '기초공사',
  underground: '지하층 골조',
  first_floor: '1층 골조',
  full_frame: '전체 골조',
  exterior: '외장공사',
  interior: '내부 마감',
  completion: '완공'
}
