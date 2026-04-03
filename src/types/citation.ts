//@/types/citation.ts
//查收查引请求接口
// 1. 定义每一个具体的文献项 (对应 JSON 中的 items 数组元素)
export interface CitationItem {
  authors: string
  title: string
  sourcePublications: string
  publicationYear: string
  volume: string
  issue: string
  page: string
  accessionNumber: string
  remark: string
}

// 2. 定义审核/检索的标准项 (对应 JSON 中的 criteria 对象)
export interface CitationCriteria {
  ssciIdx: boolean
  scieIdx: boolean
  ahciIdx: boolean
  cpcisIdx: boolean
  cpciSshIdx: boolean
  eiCompendexIdx: boolean
  cnkiIdx: boolean
  wosCits: boolean
  ssciCits: boolean
  scieCits: boolean
  cnkiCits: boolean
  wosRefs: boolean
  ssciRefs: boolean
  scieRefs: boolean
  cnkiRefs: boolean
  woscNsc: boolean
  ssciNsc: boolean
  scieNsc: boolean
  cnkiNsc: boolean
  esiHotTopics: boolean
  esiHighlyCited: boolean
  casJournalRanking: boolean
  jreJournalRanking: boolean
  jreImpactFactor: boolean
  cscdJournalSource: boolean
  cssciJournalSource: boolean
  cssciExtendedSource: boolean
  pekingUniversityCoreJournals: boolean
}

// 3. 定义整体的请求对象 (对应整个 JSON 结构)
export interface CreateCitationRequestDTO {
  criteria: CitationCriteria
  items: CitationItem[]
}
