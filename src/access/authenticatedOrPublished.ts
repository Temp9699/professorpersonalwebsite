import type { Access, Where } from 'payload'

export const authenticatedOrPublished: Access = ({ req: { user }, collectionConfig }) => {
  if (user) {
    return true
  }

  if (collectionConfig?.trash)
    return { _status: { equals: 'published' }, deletedAt: { exists: false } } as Where
  return {
    _status: {
      equals: 'published',
    },
  }
}
