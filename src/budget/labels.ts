import type { Problem } from './ledger'

export type Language = 'zh' | 'en' | 'ja'
const zh = {
  name: '学生项目预算', heading: '这个月还够用吗？', source: '示例账单', restore: '回到示例',
  open: '打开 CSV', limit: '本月预算 (USD)', month: '账单月份', through: '统计到哪天',
  local: '仅在本机计算', template: '下载示例 CSV', language: '语言', close: '收起',
  today: '已花费', leftover: '剩余预算', over: '已经超出', expected: '预计月末花费',
  perDay: '接下来每天可用', days: '剩余天数', ended: '本月已结束', calls: '请求数',
  high: '按目前进度，月底可能超出预算', low: '按目前进度，月底预计还剩',
  even: '按目前进度，月底刚好用完预算。', trend: '累计花费', actual: '实际', estimate: '推算',
  budget: '预算', breakdown: '钱花在哪了？', model: '模型', share: '占比', cost: '费用',
  none: '统计日之前没有记录。请调整日期。', more: '显示全部模型', loading: '正在读取…',
  notes: '怎样换成自己的账单？',
  instructions: '在用量页导出一个月的 CSV，点「打开 CSV」直接读取。也可以下载示例，把日期、模型、请求次数、美元费用换成自己的数据。每行记一天里一个模型的用量。',
  format: '支持 UTF-8 文件，最多 8 MiB、5 万行。原始用量表按 Billed Cost 记账，每行算一次请求。日期沿用文件里的年月日。切换月份或统计日可以重新计算。',
  formula: '从月初算到所选日期，缺少记录的天数按零计算。月末推算用日均花费乘以当月天数。每日可用金额取剩余预算除以余下天数，向下保留八位小数。顶部按美分向下取整。',
  kept: '仍显示上一份账单。', line: '出错行', day: '日', dayCost: '查看每天的累计金额', cumulative: '累计金额',
  previous: '上一页', next: '下一页', file: '导入的账单', onTrack: '预计结余', risk: '预计超出',
  emptyBudget: '请输入非负数字，小数最多八位。'
}
const en: typeof zh = {
  name: 'Student project budget', heading: 'Will this month’s budget last?', source: 'Sample data',
  restore: 'Reset to sample', open: 'Open CSV', limit: 'Monthly budget (USD)', month: 'Month',
  through: 'Include through', local: 'Calculated locally', template: 'Download sample CSV',
  language:'Language', close:'Show less', today: 'Spent so far', leftover: 'Remaining', over: 'Over budget',
  expected: 'Month-end estimate', perDay: 'Available per day', days: 'Days left', ended: 'Month complete',
  calls: 'Requests', high: 'At this pace you’ll go over budget by', low: 'Estimated balance at month end',
  even: 'At this pace the budget will last exactly to month end.', trend: 'Cumulative spend',
  actual: 'Spent', estimate: 'Estimate', budget: 'Budget', breakdown: 'Spend by model', model: 'Model',
  share: 'Share', cost: 'Cost', none: 'No usage by this date. Try a later day.',
  more: 'All models', loading:'Reading…', notes:'How do I use my own data?',
  instructions: 'Export a month of usage from the dashboard, then choose Open CSV. Or download the sample and fill in one row per day and model, with request count and total cost in USD.',
  format: 'Use UTF-8 CSV, up to 8 MiB and 50,000 rows. Dashboard exports use Billed Cost and one request per row. Dates follow the calendar day in the file.',
  formula: 'The estimate multiplies average daily spend from the first day through the selected date by the month length. Missing days count as zero. The daily allowance divides the remaining budget by days left, rounded down to eight decimal places. The summary rounds down to cents.',
  kept: 'Your previous data is still here.', line:'Line', day:'Day', dayCost:'Daily totals', cumulative:'Cumulative',
  previous:'Previous', next:'Next', file:'Imported data', onTrack:'Projected surplus', risk:'Projected overage',
  emptyBudget:'Enter a nonnegative amount with up to eight decimal places.'
}
const ja: typeof zh = {
  name:'学生プロジェクトの予算', heading:'今月の予算は足りそう？', source:'サンプル',
  restore:'サンプルに戻す', open:'CSV を開く', limit:'月の予算 (USD)', month:'対象月', through:'集計日',
  local:'端末内で計算', template:'サンプル CSV', language:'言語', close:'折りたたむ', today:'利用額',
  leftover:'残りの予算', over:'超過額', expected:'月末の予想額', perDay:'残りの1日あたりの予算',
  days:'残り日数', ended:'月末です', calls:'リクエスト数', high:'このままでは月末に予算を超える見込みです。超過額',
  low:'このままなら月末に予算が残る見込みです。残額', even:'今のペースで月末に予算を使い切ります。',
  trend:'累計利用額', actual:'実績', estimate:'予測', budget:'予算', breakdown:'モデル別の内訳',
  model:'モデル', share:'割合', cost:'金額', none:'この日までの記録はありません。集計日を変更してください。',
  more:'すべてのモデル', loading:'読み込み中…', notes:'自分のデータで試すには？',
  instructions:'利用状況の画面から1か月分の CSV を書き出して開きます。サンプルを使う場合は、日付、モデル名、リクエスト数、費用（米ドル）を日付とモデルごとに1行ずつ入力します。',
  format:'UTF-8 形式で 8 MiB、5 万行までです。利用明細の Billed Cost を使い、1行を1リクエストとして数えます。日付はファイルの表記に従います。',
  formula:'月初から集計日までの平均費用に月の日数を掛けて月末の金額を予測します。記録のない日はゼロとします。1日あたりの予算は残額を残り日数で割り、小数第9位以下を切り捨てます。上部の金額はセント未満を切り捨てています。',
  kept:'直前の明細を表示しています。', line:'エラー行', day:'日',dayCost:'日別の累計を見る', cumulative:'累計',
  previous:'前へ', next:'次へ', file:'読み込んだ明細', onTrack:'予想残額', risk:'予想超過額',
  emptyBudget:'0 以上、小数点以下8桁までの金額を入力してください。'
}

export const labels = { zh, en, ja }
export const problems: Record<Language, Record<Problem,string>> = {
  zh: { empty:'没找到用量记录。', columns:'检查每一行的列数和表头，可参考示例 CSV。', quotes:'请检查引号是否成对。', date:'请填写有效日期，例如 2026-04-15。', amount:'美元费用必须是非负数字，小数最多八位。', model:'请填写 1 至 150 个字符的单行模型名。', requests:'请求次数应为非负整数，最多 15 位。', size:'文件或单元格过大。请按月份拆分，保留四列汇总。', read:'请打开 UTF-8 编码的 CSV 文件。' },
  en: { empty:'No usage rows found.',columns:'Check the header and column count against the sample.',quotes:'Check paired quotes.', date:'Use a valid date such as 2026-04-15.', amount:'Use nonnegative USD amounts with up to eight decimal places.', model:'Use a single-line model name of 1–150 characters.', requests:'Use a nonnegative integer with at most 15 digits.',size:'File or field too large. Split by month or use the four summary columns.',read:'Open a UTF-8 CSV file.' },
  ja: { empty:'利用記録がありません。',columns:'見出しと列数をサンプルで確認してください。',quotes:'引用符を確認してください。',date:'2026-04-15 のように日付を入力してください。', amount:'費用は0以上、小数点以下8桁までです。',model:'モデル名は1行で1〜150文字にしてください。',requests:'リクエスト数は0以上の整数で15桁までです。',size:'ファイルまたはセルが大きすぎます。月別に分割してください。',read:'UTF-8 の CSV を開いてください。' }
}
