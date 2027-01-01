// 感想の整え方と数え方。画面とサーバー（worker）で同じものを使う
export const COMMENT_MAX = 500

// 改行を \n にそろえて、前後の空白を除く
export const cleanComment = (text) => text.replace(/\r\n?/g, '\n').replaceAll('\u0000', '').trim()

// 絵文字も 1 文字と数える（コードポイント単位。家族の絵文字のような組み合わせ絵文字は、複数文字になる）
export const commentLength = (text) => [...cleanComment(text)].length
