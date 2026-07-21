import Mock from 'mockjs'

/** Generate a list of mock items */
export function mockList<T>(generator: () => T, count: number): T[] {
  return Array.from({ length: count }, () => generator())
}

/** Simulate network delay (ms) */
export function delay(ms = 300): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/** Wrap response */
export function success<T>(data: T, message = '操作成功') {
  return { code: 200, message, data }
}

/** Wrap paginated response */
export function successPage<T>(
  list: T[],
  total: number,
  page: number,
  pageSize: number,
) {
  return {
    code: 200,
    message: '获取成功',
    data: { list, total, page, pageSize },
  }
}

/** Wrap error response */
export function fail(message = '请求失败', code = 500) {
  return { code, message, data: null }
}

// Re-export Mock for convenience
export { Mock }
