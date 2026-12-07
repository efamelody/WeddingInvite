import type { Access, CollectionConfig, FieldAccess } from 'payload'

const isPayloadAdmin: Access = ({ req }) => req.user?.collection === 'admins'

const guestSubmission: Access = ({ req }) =>
  req.user?.collection === 'admins' || req.context?.rsvpSubmission === true

const privateField: FieldAccess = ({ req }) =>
  req.user?.collection === 'admins' || req.context?.rsvpSubmission === true

export const RSVPs: CollectionConfig = {
  slug: 'rsvps',
  admin: {
    defaultColumns: ['name', 'status', 'pax', 'session', 'createdAt'],
    useAsTitle: 'name',
  },
  access: {
    create: guestSubmission,
    delete: isPayloadAdmin,
    read: guestSubmission,
    readVersions: guestSubmission,
    update: guestSubmission,
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      maxLength: 80,
      index: true,
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'pending',
      options: [
        { label: 'Attending', value: 'attending' },
        { label: 'Unable to attend', value: 'unable' },
        { label: 'No answer yet', value: 'pending' },
      ],
    },
    {
      name: 'pax',
      type: 'number',
      required: true,
      defaultValue: 1,
      min: 1,
      max: 10,
      access: { read: privateField },
    },
    {
      name: 'session',
      type: 'select',
      required: true,
      defaultValue: '11:00 AM',
      options: [
        { label: '11:00 AM', value: '11:00 AM' },
        { label: '1:00 PM', value: '1:00 PM' },
      ],
      access: { read: privateField },
    },
    {
      name: 'wish',
      type: 'textarea',
      maxLength: 350,
    },
    {
      name: 'avatar',
      type: 'group',
      required: true,
      validate: (value) => {
        const avatar = value as { wardrobe?: string; outfit?: number } | null | undefined
        if (avatar?.wardrobe === 'men' && typeof avatar.outfit === 'number' && avatar.outfit > 3) {
          return 'Men’s outfits are limited to the 4 available designs.'
        }
        return true
      },
      fields: [
        {
          name: 'wardrobe',
          type: 'select',
          required: true,
          options: [
            { label: 'Women', value: 'women' },
            { label: 'Men', value: 'men' },
          ],
        },
        { name: 'body', type: 'number', required: true, min: 0, max: 4 },
        { name: 'outfit', type: 'number', required: true, min: 0, max: 6 },
        { name: 'face', type: 'number', required: true, min: 0, max: 2 },
        { name: 'hair', type: 'number', required: true, min: 0, max: 5 },
        { name: 'accessory', type: 'number', required: true, min: 0, max: 3 },
        {
          name: 'outfitColor',
          type: 'select',
          required: true,
          defaultValue: 'original',
          options: [
            { label: 'Original', value: 'original' },
            { label: 'Sage', value: 'Sage' },
            { label: 'Dusty rose', value: 'Dusty rose' },
            { label: 'Lilac', value: 'Lilac' },
            { label: 'Peach', value: 'Peach' },
            { label: 'Teal', value: 'Teal' },
            { label: 'Midnight', value: 'Midnight' },
          ],
        },
      ],
    },
    {
      name: 'editToken',
      type: 'text',
      admin: { hidden: true },
      access: {
        create: privateField,
        read: privateField,
        update: privateField,
      },
    },
  ],
}
