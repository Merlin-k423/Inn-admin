import type { MockMethod } from 'vite-plugin-mock'
import { success, successPage, delay, mockList, Mock } from './utils'

let fileDb = mockList(() => ({
  id: Mock.mock('@id'),
  name: Mock.mock('@ctitle(5, 15)') + Mock.mock('@pick([".docx", ".pdf", ".jpg", ".png", ".xlsx", ".zip"])'),
  size: Mock.mock('@integer(1024, 10485760)'), // bytes
  type: Mock.mock('@pick(["document", "image", "archive", "spreadsheet", "other"])'),
  category: Mock.mock('@pick(["项目资料", "设计稿", "合同", "报表", "其他"])'),
  uploader: Mock.mock('@cname'),
  url: 'https://example.com/files/' + Mock.mock('@guid'),
  createTime: Mock.mock('@datetime("yyyy-MM-dd HH:mm:ss")'),
  updateTime: Mock.mock('@datetime("yyyy-MM-dd HH:mm:ss")'),
}), 30)

function formatSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

const categoryList = ['项目资料', '设计稿', '合同', '报表', '其他']

export default [
  {
    url: '/api/file/list',
    method: 'get',
    response: async ({ query }) => {
      await delay()
      const page = Number(query.page) || 1
      const pageSize = Number(query.pageSize) || 10
      const keyword = (query.keyword || '').toString()
      const category = (query.category || '').toString()

      let filtered = [...fileDb]
      if (keyword) {
        filtered = filtered.filter((f) => f.name.includes(keyword))
      }
      if (category) {
        filtered = filtered.filter((f) => f.category === category)
      }

      const total = filtered.length
      const list = filtered.slice((page - 1) * pageSize, page * pageSize).map((f) => ({
        ...f,
        sizeLabel: formatSize(f.size),
      }))
      return successPage(list, total, page, pageSize)
    },
  },
  {
    url: '/api/file/categories',
    method: 'get',
    response: async () => {
      await delay()
      return success(categoryList.map((name) => ({
        name,
        count: fileDb.filter((f) => f.category === name).length,
      })))
    },
  },
  {
    url: '/api/file/upload',
    method: 'post',
    response: async () => {
      await delay(500)
      const newFile = {
        id: Mock.mock('@id'),
        name: 'new-file' + Mock.mock('@pick([".docx", ".pdf", ".jpg"])'),
        size: Mock.mock('@integer(10240, 5242880)'),
        type: 'document',
        category: '其他',
        uploader: 'admin',
        url: 'https://example.com/files/' + Mock.mock('@guid'),
        createTime: Mock.mock('@datetime("yyyy-MM-dd HH:mm:ss")'),
        updateTime: Mock.mock('@datetime("yyyy-MM-dd HH:mm:ss")'),
      }
      fileDb.unshift(newFile)
      return success({ ...newFile, sizeLabel: formatSize(newFile.size) }, '上传成功')
    },
  },
  {
    url: '/api/file/delete',
    method: 'delete',
    response: async ({ body }) => {
      await delay()
      fileDb = fileDb.filter((f) => f.id !== body.id)
      return success(null, '删除成功')
    },
  },
  {
    url: '/api/file/batch-delete',
    method: 'post',
    response: async ({ body }) => {
      await delay()
      const ids: string[] = body.ids || []
      fileDb = fileDb.filter((f) => !ids.includes(f.id))
      return success(null, `成功删除 ${ids.length} 个文件`)
    },
  },
] as MockMethod[]
