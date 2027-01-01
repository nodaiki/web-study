// 00〜09 の課題は、1 つ前の課題をクリアすると開く（判定はこの端末の進捗だけ）
import { routes } from '../routes.js'

export const FINAL_ID = '/final'

/** ロック中なら「先にクリアする課題のページ」を返す。開いていれば null */
export function lockedBy(id, passed) {
  const tasks = routes.filter((r) => r.checkpoint && r.path !== FINAL_ID)
  const i = tasks.findIndex((r) => r.path === id)
  // 最初の課題と、すでにクリアした課題は、いつでも開ける
  if (i <= 0 || passed.has(id) || passed.has(tasks[i - 1].path)) return null
  return tasks[i - 1]
}
