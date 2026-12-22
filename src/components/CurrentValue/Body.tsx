'use client'

import { useEffect } from 'react'
import { useConfig, useDocumentInfo, useField, useLocale } from '@payloadcms/ui'
import { createClientFeature } from '@payloadcms/richtext-lexical/client'
import { $getRoot, $isParagraphNode, HISTORY_MERGE_TAG } from '@payloadcms/richtext-lexical/lexical'
import { useLexicalComposerContext } from '@payloadcms/richtext-lexical/lexical/react/LexicalComposerContext'
import type { WebsitePage } from '@/payload-types'

function InheritedBody() {
  const [editor] = useLexicalComposerContext()
  const { id } = useDocumentInfo()
  const { code } = useLocale()
  const { config } = useConfig()
  const { value } = useField<WebsitePage['body']>({ path: 'body' })

  useEffect(() => {
    if (code !== 'th' || !id || value) return
    const controller = new AbortController()
    const url = `${config.routes.api}/website-pages/${id}?locale=th&fallback-locale=en&draft=true&depth=0`
    void fetch(url, { signal: controller.signal })
      .then(async (response) =>
        response.ok ? ((await response.json()) as WebsitePage).body : null,
      )
      .then((body) => {
        if (controller.signal.aborted || !body?.root.children.length) return
        const empty = editor.getEditorState().read(() => {
          const root = $getRoot()
          const child = root.getFirstChild()
          return (
            !child || (root.getChildrenSize() === 1 && $isParagraphNode(child) && child.isEmpty())
          )
        })
        if (empty) {
          // Lexical's change listener ignores this tag. A later edit writes the Thai field normally.
          editor.setEditorState(editor.parseEditorState(JSON.stringify(body)), {
            tag: HISTORY_MERGE_TAG,
          })
        }
      })
      .catch(() => {})
    return () => controller.abort()
  }, [code, config.routes.api, editor, id, value])

  return null
}

export const inheritedBodyClient = createClientFeature({
  plugins: [{ Component: InheritedBody, position: 'normal' }],
})
