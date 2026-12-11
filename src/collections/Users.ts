import type { Access, CollectionConfig } from 'payload'

const isAdmin: Access = ({ req: { user } }) => user?.role === 'admin'

const isAdminOrSelf: Access = ({ req: { user } }) => {
  if (!user) return false
  if (user.role === 'admin') return true
  return { id: { equals: user.id } }
}

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'name', 'role'],
  },
  auth: true,
  access: {
    create: () => true,
    read: isAdminOrSelf,
    update: isAdminOrSelf,
    delete: isAdmin,
  },
  hooks: {
    beforeChange: [
      ({ data, req, operation }) => {
        // Prevent non-admins from assigning themselves admin role or approving their own store
        if (req.user?.role !== 'admin') {
          if (operation === 'create' && data.role === 'admin') {
            data.role = 'buyer'
          }
          if (operation === 'update') {
            delete data.role
            if (data.storeDetails) {
              delete data.storeDetails.isApproved
              delete data.storeDetails.commissionRate
            }
          }
        }
        return data
      },
    ],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'buyer',
      saveToJWT: true,
      options: [
        { label: 'Admin', value: 'admin' },
        { label: 'Seller', value: 'seller' },
        { label: 'Buyer', value: 'buyer' },
      ],
    },
    {
      name: 'phone',
      type: 'text',
    },
    {
      name: 'addresses',
      type: 'array',
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'street', type: 'text', required: true },
        { name: 'city', type: 'text', required: true },
        { name: 'state', type: 'text', required: true },
        { name: 'postalCode', type: 'text', required: true },
        { name: 'country', type: 'text', required: true },
        { name: 'isDefault', type: 'checkbox', defaultValue: false },
      ],
    },
    {
      name: 'wishlist',
      type: 'relationship',
      relationTo: 'products',
      hasMany: true,
    },
    {
      name: 'recentlyViewed',
      type: 'relationship',
      relationTo: 'products',
      hasMany: true,
    },
    {
      name: 'storeDetails',
      type: 'group',
      admin: {
        condition: (data) => data?.role === 'seller',
      },
      fields: [
        { name: 'storeName', type: 'text' },
        { name: 'storeSlug', type: 'text', unique: true, index: true },
        { name: 'logo', type: 'upload', relationTo: 'media' },
        { name: 'banner', type: 'upload', relationTo: 'media' },
        { name: 'bio', type: 'textarea' },
        { name: 'isApproved', type: 'checkbox', defaultValue: false },
        { name: 'commissionRate', type: 'number', defaultValue: 10, min: 0, max: 100 },
      ],
    },
  ],
  versions: false,
}
