export interface DiffToken { text: string; type: 'equal' | 'removed' | 'added' }

/** Word by word differences between a text and its correction (longest common subsequence) */
export function diffWords(original: string, corrected: string): DiffToken[] {
  const a = original.split(/(\s+)/)
  const b = corrected.split(/(\s+)/)
  const common = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0))
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      common[i][j] = a[i] === b[j] ? common[i + 1][j + 1] + 1 : Math.max(common[i + 1][j], common[i][j + 1])
    }
  }
  const result: DiffToken[] = []
  let i = 0
  let j = 0
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) { result.push({ text: a[i], type: 'equal' }); i++; j++ }
    else if (j === b.length || (i < a.length && common[i + 1][j] >= common[i][j + 1])) result.push({ text: a[i++], type: 'removed' })
    else result.push({ text: b[j++], type: 'added' })
  }
  return result
}
