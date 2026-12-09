// `::: pull` ... `:::` and `::: note` ... `:::` blocks, the markdown-it-container syntax the posts use
// (remark-directive needs `:::name` with no space, so it can't read these).
//   ::: pull  -> <blockquote class="pull">
//   ::: note  -> <aside class="note">
// The fences may sit inside the first/last paragraph (no blank line) or on their own lines.
import type { Root, RootContent, Paragraph, Text, Blockquote } from 'mdast'
import type { Plugin } from 'unified'

const TAGS: Record<string, { tag: string; className: string }> = {
  pull: { tag: 'blockquote', className: 'pull' },
  note: { tag: 'aside', className: 'note' },
}
const OPEN = /^:::[ \t]*([a-z]+)[ \t]*(?:\r?\n|$)/
const CLOSE = /(?:^|\r?\n):::[ \t]*$/

const firstText = (p: Paragraph): Text | undefined => (p.children[0]?.type === 'text' ? p.children[0] : undefined)
const lastText = (p: Paragraph): Text | undefined => {
  const c = p.children[p.children.length - 1]
  return c?.type === 'text' ? c : undefined
}
const isEmpty = (p: Paragraph) => p.children.every(c => c.type === 'text' && !c.value.trim())

function trimBreak(p: Paragraph) {
  // drop a soft line break left at the edge after stripping a fence
  const f = firstText(p); if (f) f.value = f.value.replace(/^\r?\n/, '')
  const l = lastText(p); if (l) l.value = l.value.replace(/\r?\n$/, '')
}

export const remarkContainers: Plugin<[], Root> = () => tree => {
  const out: RootContent[] = []
  const kids = tree.children
  for (let i = 0; i < kids.length; i++) {
    const node = kids[i]!
    const t = node.type === 'paragraph' ? firstText(node) : undefined
    const m = t && OPEN.exec(t.value)
    if (!node || node.type !== 'paragraph' || !t || !m || !TAGS[m[1]!]) { out.push(node); continue }
    const spec = TAGS[m[1]!]!
    t.value = t.value.slice(m[0].length)
    const inner: RootContent[] = []
    let j = i, closed = false
    for (; j < kids.length; j++) {
      const n = kids[j]!
      if (n.type === 'paragraph') {
        const l = lastText(n)
        if (l && CLOSE.test(l.value)) { l.value = l.value.replace(CLOSE, ''); closed = true }
        trimBreak(n)
        if (!isEmpty(n)) inner.push(n)
      } else inner.push(n)
      if (closed) break
    }
    if (!closed) { // unterminated: leave the markdown as it was written
      t.value = m[0] + t.value; out.push(node); continue
    }
    // an mdast blockquote holds block content; hName/hProperties turn it into the real element
    const box: Blockquote = { type: 'blockquote', children: inner as Blockquote['children'], data: { hName: spec.tag, hProperties: { className: [spec.className] } } }
    out.push(box)
    i = j
  }
  tree.children = out
}
