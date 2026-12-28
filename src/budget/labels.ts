import type { Problem } from './ledger'

export type Language = 'zh' | 'en' | 'ja'
const zh = {
  name: '学生项目预算', heading: '月度预算试算', source: '示例账单', restore: '回到示例',
  open: '打开 CSV', limit: '本月预算 (USD)', month: '账单月份', through: '统计截止日',
  local: '本机计算', template: '下载示例 CSV', language: '语言',
  today: '已花费', leftover: '剩余预算', over: '已超出', expected: '预计月末花费',
  perDay: '每日可用', ended: '本月已结束', calls: '请求数',
  high: '预计月末超出', low: '预计月末结余', even: '预计月末正好用完预算',
  trend: '累计花费', actual: '实际', estimate: '推算', budget: '预算',
  breakdown: '各模型费用', model: '模型', share: '占比', cost: '费用',
  none: '截至所选日期没有记录，请调整截止日。', loading: '正在读取…',
  notes: '账单格式与计算依据',
  format: 'UTF-8 CSV，最多 8 MiB、5 万行。费用单位为美元。用量明细取 Billed Cost 列，每行计一次请求，日期以文件为准。',
  formula: '累计花费除以已过天数，再乘以当月天数，得到月末推算。缺记录的日期按零计算。每日可用金额为剩余预算除以剩余天数，向下保留八位小数，摘要向下取到美分。',
  kept: '账单未替换。', line: '出错行', day: '日', dayCost: '每日明细', cumulative: '累计金额',
  previous: '上一页', next: '下一页', file: '导入账单',
  emptyBudget: '预算须为非负金额，整数最多 12 位，小数最多 8 位。'
}
export type BudgetLabels = typeof zh
const en: BudgetLabels = {
  name: 'Student project budget', heading: 'Monthly budget forecast', source: 'Sample data',
  restore: 'Reset to sample', open: 'Open CSV', limit: 'Monthly budget (USD)', month: 'Month',
  through: 'Include through', local: 'Calculated locally', template: 'Download sample CSV',
  language: 'Language', today: 'Spent so far', leftover: 'Remaining', over: 'Over budget',
  expected: 'Month-end estimate', perDay: 'Available per day', ended: 'Month complete',
  calls: 'Requests', high: 'Projected overage', low: 'Estimated balance at month end',
  even: 'Projected spend matches budget.', trend: 'Cumulative spend',
  actual: 'Spent', estimate: 'Estimate', budget: 'Budget', breakdown: 'Spend by model', model: 'Model',
  share: 'Share', cost: 'Cost', none: 'No usage by this date. Choose a later day.',
  loading: 'Reading…', notes: 'CSV format and calculations',
  format: 'UTF-8 CSV, up to 8 MiB and 50,000 rows. Costs are in USD. Usage exports count one request per row and use Billed Cost and the date in the file.',
  formula: 'The estimate multiplies average daily spend through the selected date by the number of days in the month. Missing days count as zero. The daily allowance divides the remaining budget by days left and rounds down to eight decimal places. The summary rounds this down to cents.',
  kept: 'Data unchanged.', line: 'Line', day: 'Day', dayCost: 'Daily totals', cumulative: 'Cumulative',
  previous: 'Previous', next: 'Next', file: 'Imported data',
  emptyBudget: 'Use a nonnegative amount with at most 12 whole digits and 8 decimal places.'
}
const ja: BudgetLabels = {
  name: '学生プロジェクト予算', heading: '今月の予算と見通し', source: 'サンプル',
  restore: 'サンプルに戻す', open: 'CSV を開く', limit: '月の予算 (USD)', month: '対象月', through: '集計日',
  local: '端末内で計算', template: 'サンプル CSV を保存', language: '言語', today: '利用額',
  leftover: '残りの予算', over: '超過額', expected: '月末の予想額', perDay: '1日あたりの予算',
  ended: '月末です', calls: 'リクエスト数', high: '月末の予想超過額',
  low: '月末の予想残額', even: '月末の予想額と予算は同じです。',
  trend: '累計利用額', actual: '実績', estimate: '予測', budget: '予算', breakdown: 'モデル別の内訳',
  model: 'モデル', share: '割合', cost: '金額', none: 'この日までの記録はありません。集計日を変更してください。',
  loading: '読み込み中…', notes: 'CSV 形式と計算方法',
  format: 'UTF-8 CSV、最大 8 MiB、5 万行。金額は米ドルです。利用明細では Billed Cost と記載の日付を使い、1行を1リクエストとして数えます。',
  formula: '月初から集計日までの1日あたりの平均費用に月の日数を掛けて月末の金額を予測します。記録のない日はゼロとします。1日あたりの予算は残額を残り日数で割り、小数第9位以下を切り捨てます。上部ではセント未満を切り捨てます。',
  kept: '明細は変更されていません。', line: 'エラー行', day: '日', dayCost: '日別明細', cumulative: '累計',
  previous: '前へ', next: '次へ', file: '読み込んだ明細',
  emptyBudget: '0 以上、整数部は12桁、小数部は8桁までの金額を入力してください。'
}

export const labels = { zh, en, ja }
export const problems: Record<Language, Record<Problem, string>> = {
  zh: {
    empty: '没有用量记录，请另选文件。', columns: '请按示例核对表头和列数。', quotes: '请检查引号是否成对。',
    date: '日期无效，请使用 2026-04-15 这样的日期。', amount: '费用应为非负美元金额，整数最多 12 位，小数最多 8 位。',
    model: '请填写 1 至 150 个字符的单行模型名。', requests: '请求次数应为非负整数，最多 15 位。',
    size: '文件或单元格过大，请按月份拆分或使用四列汇总。', read: '请打开 UTF-8 编码的 CSV 文件。'
  },
  en: {
    empty: 'No usage rows found. Choose another file.', columns: 'Check the header and column count against the sample.',
    quotes: 'Check paired quotes.', date: 'Use a valid date such as 2026-04-15.',
    amount: 'Use a nonnegative USD amount with at most 12 whole digits and 8 decimal places.',
    model: 'Use a single-line model name of 1–150 characters.', requests: 'Use a nonnegative integer with at most 15 digits.',
    size: 'File or field too large. Split by month or use the four summary columns.', read: 'Open a UTF-8 CSV file.'
  },
  ja: {
    empty: '利用記録がありません。別のファイルを選択してください。', columns: '見出しと列数をサンプルで確認してください。',
    quotes: '引用符を確認してください。', date: '2026-04-15 のように日付を入力してください。',
    amount: '費用は0以上、整数部は12桁、小数部は8桁までです。', model: 'モデル名は1行で1〜150文字にしてください。',
    requests: 'リクエスト数は0以上の整数で15桁までです。', size: 'ファイルまたはセルが大きすぎます。月別に分割してください。',
    read: 'UTF-8 の CSV を開いてください。'
  }
}
