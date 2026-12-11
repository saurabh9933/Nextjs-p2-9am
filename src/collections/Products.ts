import type { Access, CollectionConfig, Where } from 'payload'

const isAdminOrSeller: Access = ({ req: { user } }) =>
  user?.role === 'admin' || user?.role === 'seller'

const isAdminOrOwner: Access = ({ req: { user } }) => {
  if (!user) return false
  if (user.role === 'admin') return true
  if (user.role === 'seller') {
    return { seller: { equals: user.id } }
  }
  return false
}

const readProducts: Access = ({ req: { user } }): boolean | Where => {
  if (user?.role === 'admin') return true
  if (user?.role === 'seller') {
    const query: Where = {
      or: [{ status: { equals: 'active' } }, { seller: { equals: user.id } }],
    }
    return query
  }
  return { status: { equals: 'active' } }
}

export const Products: CollectionConfig = {
  slug: 'products',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'price', 'stock', 'status', 'seller'],
  },
  access: {
    read: readProducts,
    create: isAdminOrSeller,
    update: isAdminOrOwner,
    delete: isAdminOrOwner,
  },
  hooks: {
    beforeChange: [
      ({ data, req, operation }) => {
        if (operation === 'create' && req.user?.role === 'seller') {
          data.seller = req.user.id
        }
        return data
      },
    ],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
    },
    {
      name: 'description',
      type: 'richText',
    },
    {
      type: 'row',
      fields: [
        {
          name: 'price',
          type: 'number',
          required: true,
          min: 0,
        },
        {
          name: 'discountPrice',
          type: 'number',
          min: 0,
        },
        {
          name: 'stock',
          type: 'number',
          required: true,
          defaultValue: 0,
          min: 0,
        },
        {
          name: 'lowStockThreshold',
          type: 'number',
          defaultValue: 5,
          min: 0,
        },
      ],
    },
    {
      name: 'sku',
      type: 'text',
      unique: true,
      index: true,
    },
    {
      name: 'images',
      type: 'array',
      fields: [
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          required: true,
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'category',
          type: 'relationship',
          relationTo: 'categories',
          required: true,
        },
        {
          name: 'brand',
          type: 'relationship',
          relationTo: 'brands',
        },
        {
          name: 'tags',
          type: 'relationship',
          relationTo: 'tags',
          hasMany: true,
        },
      ],
    },
    {
      name: 'seller',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      index: true,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'draft',
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'Active', value: 'active' },
        { label: 'Archived', value: 'archived' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'variants',
      type: 'array',
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'sku', type: 'text' },
        { name: 'price', type: 'number', min: 0 },
        { name: 'stock', type: 'number', defaultValue: 0, min: 0 },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'ratingAverage',
          type: 'number',
          defaultValue: 0,
          min: 0,
          max: 5,
          admin: { readOnly: true },
        },
        {
          name: 'reviewCount',
          type: 'number',
          defaultValue: 0,
          min: 0,
          admin: { readOnly: true },
        },
      ],
    },
  ],
}
