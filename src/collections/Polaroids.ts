import type { Access, CollectionConfig } from 'payload'

export const wallSubmission: Access = ({ req }) =>
  req.user?.collection === 'admins' || req.context?.wallSubmission === true

export const Polaroids: CollectionConfig = {
  slug: 'polaroids',
  admin: { defaultColumns: ['photo', 'caption', 'createdAt'] },
  access: {
    read: () => true,
    create: wallSubmission,
    update: ({ req }) => req.user?.collection === 'admins',
    delete: ({ req }) => req.user?.collection === 'admins',
  },
  fields: [
    { name: 'photo', type: 'upload', relationTo: 'media', required: true },
    { name: 'caption', type: 'text', maxLength: 140 },
  ],
}
