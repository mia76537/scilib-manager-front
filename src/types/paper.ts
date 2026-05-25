/**
 * 论文相关类型定义
 */
export interface Paper {
  id: number
  paperName: string
  paperTitle?: string
  paperAuthors?: string
  paperSourcePublications?: string
  paperPublicationYear?: string
  paperDoi?: string
  paperAccessionNumber?: string
  paperCitation?: string
  keyWords?: string[]
  owner?: {
    userId: string
    userName: string
  }
}

export interface UpdatePaperMetadataDTO {
  paperName?: string
  paperTitle?: string
  paperAuthors?: string
  paperSourcePublications?: string
  paperPublicationYear?: string
  paperDoi?: string
  paperAccessionNumber?: string
  keyWords?: string[]
  keyWordsRaw?: string
}
