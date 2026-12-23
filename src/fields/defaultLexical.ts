import {
  HeadingFeature,
  FixedToolbarFeature,
  BlockquoteFeature,
  OrderedListFeature,
  UnorderedListFeature,
  UploadFeature,
  BoldFeature,
  ItalicFeature,
  LinkFeature,
  ParagraphFeature,
  lexicalEditor,
  UnderlineFeature,
} from '@payloadcms/richtext-lexical'

/**
 * Default rich text editor. Links are external URLs only (`enabledCollections: []`): internal
 * documents have no locale-free URL, so the professor pastes the page address instead.
 */
export const defaultLexical = lexicalEditor({
  features: [
    ParagraphFeature(),
    HeadingFeature({ enabledHeadingSizes: ['h2', 'h3'] }),
    FixedToolbarFeature(),
    BlockquoteFeature(),
    OrderedListFeature(),
    UnorderedListFeature(),
    UploadFeature({ enabledCollections: ['media'] }),
    UnderlineFeature(),
    BoldFeature(),
    ItalicFeature(),
    LinkFeature({ enabledCollections: [] }),
  ],
})
