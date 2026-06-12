//@/types/citation.ts
// 查收查引请求接口 — 对齐后端 com.scimanager.core.model.dto.citationrequesdto 下的 DTO

/**
 * 1. 文献条目（创建请求时的 items 数组元素）
 * 对齐后端 CitationItemDTO.java
 * 注：创建时无需传 id，id 由后端自增生成（Long 类型）
 */
export interface CitationItem {
  authors: string // 作者
  title: string // 论文标题
  sourcePublications: string // 来源出版物
  publicationYear: string // 出版年
  doi: string // DOI 号
  accessionNumber: string // 入藏号
  remark: string // 备注
}

/**
 * 2. 检索指标（创建请求时的 criteria 对象）
 * 对齐后端 CitationCriteriaDTO.java — 全部为 boolean，true=需要检索该项
 */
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

/**
 * 3. 创建请求的整体 DTO（POST /api/citation-requests 入参）
 * 对齐后端 CreateCitationRequestDTO.java
 * userId 由后端从 RequestAttribute 获取，前端无需传递
 */
export interface CreateCitationRequestDTO {
  criteria: CitationCriteria
  items: CitationItem[]
}

/**
 * 4. 检索结果条目（详情返回的每篇论文的检索结果）
 * 对齐后端 CitationResultDTO.java
 */
export interface CitationResult {
  criteriaKey: string // 指标键，如 "wosCits"、"cnkiCits"
  value: number // 检索到的数值（Integer → number）
  specificAccessionNumber: string // 入藏号（可选，可能为空字符串）
}

/**
 * 5. 详情中的文献条目（含 id + 检索结果）
 * 对齐后端 CitationItemDTO.java（提交的 item 不包含 results，详情返回的包含）
 */
export interface CitationItemDetail {
  id: number // 主键，后端 Long 自增（接收时为 number，作 JS 对象键时为 string）
  authors: string
  title: string
  sourcePublications: string
  publicationYear: string
  doi: string
  accessionNumber: string
  remark: string
  results: CitationResult[] // 已录入的检索结果（可能为空数组）
}

/**
 * 6. 详情返回整体结构（GET /api/citation-requests/serial/{sn} 的返回值）
 * 对齐后端 CitationRequestDetailDTO.java（继承 CitationRequestSummaryDTO）
 */
export interface CitationRequestDetail {
  serialNumber: string // 流水号，32 位唯一字符串
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' // 状态枚举，后端 RequestStatus
  createTime: string // 申请时间（LocalDateTime → ISO 字符串）
  updateTime: string // 最后更新时间
  requesterId: string // 申请人 userId
  citationCriteria: CitationCriteria
  citationItems: CitationItemDetail[]
}

/**
 * 7. 列表摘要（GET /api/citation-requests 返回的每项数据结构）
 * 对齐后端 CitationRequestSummaryDTO.java
 */
export interface CitationRequestSummary {
  serialNumber: string // 流水号
  requesterId: string // 申请人 userId
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' // 状态枚举
  createTime: string // 申请时间
  updateTime?: string // 最后更新时间
}

/**
 * 8. 提交检索结果的入参 payload（POST /api/citation-requests/serial/{sn}/results）
 * 对齐后端 CitationResultSubmitDTO.java
 */
export interface CitationResultSubmitData {
  serialNumber: string // 流水号
  results: CitationResultSubmitEntry[]
}

/** 提交结果中的单条记录，对齐后端 CitationResultSubmitDTO.ItemResultEntry */
export interface CitationResultSubmitEntry {
  itemId: number // CitationItem 的 id（后端 Long）
  criteriaKey: string // 指标键
  value: number // 检索数值（后端 Integer）
  specificAccessionNumber: string // 入藏号
}
