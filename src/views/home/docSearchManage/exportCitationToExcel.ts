import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'

/**
 * 格式化导出工具
 * @param jsonData 你的 JSON 数据 (包含 criteria 和 items)
 * @param fileName 文件名
 */
export const exportCitationToExcel = async (
  jsonData: any,
  fileName: string = '查收查引申请单.xlsx',
) => {
  const workbook = new ExcelJS.Workbook()
  const worksheet = workbook.addWorksheet('申请详情')

  // --- 1. 定义通用样式 ---
  const titleStyle: Partial<ExcelJS.Style> = {
    font: { name: '微软雅黑', size: 16, bold: true, color: { argb: 'FFFFFFFF' } },
    fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF409EFF' } }, // Element Plus 主色
    alignment: { horizontal: 'center', vertical: 'middle' },
  }

  const headerStyle: Partial<ExcelJS.Style> = {
    font: { name: '微软雅黑', bold: true },
    fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF5F7FA' } },
    border: {
      top: { style: 'thin' },
      left: { style: 'thin' },
      bottom: { style: 'thin' },
      right: { style: 'thin' },
    },
    alignment: { horizontal: 'center' },
  }

  const borderStyle: Partial<ExcelJS.Border> = {
    top: { style: 'thin' },
    left: { style: 'thin' },
    bottom: { style: 'thin' },
    right: { style: 'thin' },
  }

  // --- 2. 设置列宽 ---
  worksheet.columns = [
    { width: 10 }, // 序号
    { width: 30 }, // 作者/标题
    { width: 30 }, // 刊名
    { width: 15 }, // 年份/卷期
    { width: 20 }, // 检索号
    { width: 25 }, // 备注
  ]

  // --- 3. 写入大标题 ---
  worksheet.mergeCells('A1:F1')
  const titleRow = worksheet.getRow(1)
  titleRow.value = '查收查引申请详细报告'
  titleRow.height = 40
  titleRow.eachCell((cell) => (cell.style = titleStyle))

  // --- 4. 写入检索标准 (多选展示) ---
  worksheet.mergeCells('A2:F2')
  worksheet.getRow(2).value = '【 选定检索标准 】'
  worksheet.getRow(2).font = { bold: true }

  // 过滤出值为 true 的标准
  const selectedCriteria = Object.entries(jsonData.criteria)
    .filter(([_, value]) => value === true)
    .map(([key]) => key.replace('Idx', '').replace('Cits', '引用').toUpperCase())

  worksheet.mergeCells('A3:F4')
  const criteriaCell = worksheet.getCell('A3')
  criteriaCell.value = selectedCriteria.length > 0 ? selectedCriteria.join('、 ') : '未勾选特定标准'
  criteriaCell.alignment = { wrapText: true, vertical: 'middle' }
  criteriaCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFFBE6' } } // 浅黄背景

  // --- 5. 写入论文列表表头 ---
  const headerRowNumber = 6
  const headers = ['序号', '论文标题 & 作者', '发表刊物', '年/卷/期/页', '入藏号', '备注']
  const headerRow = worksheet.getRow(headerRowNumber)
  headerRow.values = headers
  headerRow.eachCell((cell) => (cell.style = headerStyle))

  // --- 6. 填充论文数据 ---
  jsonData.items.forEach((item: any, index: number) => {
    const row = worksheet.addRow([
      index + 1,
      `${item.title}\n作者: ${item.authors}`,
      item.sourcePublications,
      `${item.publicationYear || ''} Vol.${item.volume || ''} (No.${item.issue || ''}) P.${item.page || ''}`,
      item.accessionNumber,
      item.remark,
    ])

    // 设置自动换行和边框
    row.eachCell((cell) => {
      cell.alignment = { wrapText: true, vertical: 'middle' }
      cell.border = borderStyle
    })

    // 隔行变色 (Zebra Stripe)
    if (index % 2 !== 0) {
      row.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF9FAFB' } }
    }
  })

  // --- 7. 导出文件 ---
  const buffer = await workbook.xlsx.writeBuffer()
  saveAs(new Blob([buffer]), fileName)
}
