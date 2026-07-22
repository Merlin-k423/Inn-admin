<template>
  <div class="file-container">
    <div class="page-header">
      <div class="title-section">
        <el-icon :size="24" color="#409eff">
          <FolderOpened />
        </el-icon>
        <h2 class="page-title">文件管理</h2>
      </div>
      <div class="action-section">
        <el-button type="primary" @click="uploadVisible = true">
          <el-icon><Upload /></el-icon>
          上传文件
        </el-button>
        <el-button
          type="danger"
          :disabled="selectedIds.length === 0"
          @click="handleBatchDelete"
        >
          <el-icon><Delete /></el-icon>
          批量删除 ({{ selectedIds.length }})
        </el-button>
      </div>
    </div>

    <div class="stats-card">
      <div
        v-for="item in typeCards"
        :key="item.key"
        :class="['stat-item', { active: query.type === item.value }]"
        @click="filterByType(item.value)"
      >
        <div class="stat-icon" :style="{ backgroundColor: item.color }">
          <el-icon :size="24" :color="'#fff'">
            <component :is="item.icon" />
          </el-icon>
        </div>
        <div class="stat-info">
          <span class="stat-count">{{ item.count }}</span>
          <span class="stat-label">{{ item.label }}</span>
        </div>
      </div>
    </div>

    <el-card shadow="hover" class="search-card">
      <el-form :model="query" inline>
        <el-form-item label="文件类型">
          <el-select v-model="query.type" placeholder="全部类型" clearable>
            <el-option label="图片" value="image" />
            <el-option label="文档" value="document" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="fetchFiles">查询</el-button>
          <el-button @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="hover" class="table-card">
      <el-table
        :data="fileList"
        v-loading="loading"
        @selection-change="handleSelectionChange"
        style="width: 100%"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="name" label="文件名" min-width="200">
          <template #default="scope">
            <div class="file-name">
              <el-icon :size="20" :color="getTypeColor(scope.row.type)">
                <component :is="getTypeIcon(scope.row.type)" />
              </el-icon>
              <span>{{ scope.row.name }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="type" label="类型" width="100">
          <template #default="scope">
            <el-tag :type="getTypeTag(scope.row.type)" size="small">
              {{ getTypeLabel(scope.row.type) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="size" label="大小" width="120">
          <template #default="scope">
            {{ formatSize(scope.row.size) }}
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="上传时间" width="180" />
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="scope">
            <el-button type="primary" size="small" @click="handlePreview(scope.row)">预览</el-button>
            <el-button type="danger" size="small" @click="handleDelete(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="query.page"
          v-model:page-size="query.pageSize"
          :total="total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="fetchFiles"
          @current-change="fetchFiles"
        />
      </div>
    </el-card>

    <el-dialog title="上传文件" v-model="uploadVisible" width="500px">
      <el-upload
        class="upload-demo"
        :action="uploadUrl"
        :headers="{ Authorization: 'Bearer ' + localStorage.getItem('token') }"
        :multiple="true"
        :on-success="handleUploadSuccess"
        :on-error="handleUploadError"
        :on-progress="handleUploadProgress"
        :before-upload="beforeUpload"
        accept=".jpg,.jpeg,.png,.pdf,.doc,.docx,.xls,.xlsx"
        drag
      >
        <el-icon :size="48" color="#409eff"><UploadFilled /></el-icon>
        <div class="el-upload__text">
          将文件拖到此处，或<em>点击上传</em>
        </div>
        <template #tip>
          <div class="el-upload__tip">
            支持 jpg、png、pdf、doc、docx、xls、xlsx 格式，单文件不超过 5MB
          </div>
        </template>
      </el-upload>
    </el-dialog>

    <el-dialog title="文件预览" v-model="previewVisible" width="600px">
      <div v-if="previewData" class="preview-content">
        <div v-if="isImage(previewData.type)" class="preview-image">
          <img :src="previewUrl" alt="预览" />
        </div>
        <div v-else class="preview-info">
          <el-descriptions :column="2" border>
            <el-descriptions-item label="文件名">{{ previewData.name }}</el-descriptions-item>
            <el-descriptions-item label="类型">{{ getTypeLabel(previewData.type) }}</el-descriptions-item>
            <el-descriptions-item label="大小">{{ formatSize(previewData.size) }}</el-descriptions-item>
            <el-descriptions-item label="上传时间">{{ previewData.createTime }}</el-descriptions-item>
          </el-descriptions>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { FolderOpened, Upload, Delete, UploadFilled, CreditCard, Check } from '@element-plus/icons-vue'
import request from '@/utils/request'
import type { FileItem, FileQuery, FileType, FileTypeCount } from '@/types/file'

const loading = ref(false)
const fileList = ref<FileItem[]>([])
const total = ref(0)
const selectedIds = ref<string[]>([])
const uploadVisible = ref(false)
const previewVisible = ref(false)
const previewData = ref<FileItem | null>(null)
const previewUrl = ref('')

const query = reactive<FileQuery>({
  page: 1,
  pageSize: 10,
})

const statusCount = ref<FileTypeCount>({ image: 0, document: 0, other: 0 })

const typeCards = computed(() => [
  { key: 'all', label: '全部', count: total.value, icon: FolderOpened, color: '#909399', value: undefined as FileType | undefined },
  { key: 'image', label: '图片', count: statusCount.value.image, icon: CreditCard, color: '#409eff', value: 'image' },
  { key: 'document', label: '文档', count: statusCount.value.document, icon: Check, color: '#67c23a', value: 'document' },
  { key: 'other', label: '其他', count: statusCount.value.other, icon: Check, color: '#e6a23c', value: 'other' },
])

const uploadUrl = '/file/upload'

async function fetchFiles() {
  loading.value = true
  try {
    const res = await request.get('/file/list', { params: query })
    fileList.value = res.data.list
    total.value = res.data.total
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

async function fetchTypeCount() {
  try {
    const res = await request.get('/file/type-count')
    statusCount.value = res.data
  } catch (error) {
    console.error(error)
  }
}

function filterByType(type: FileType | undefined) {
  query.type = type
  query.page = 1
  fetchFiles()
}

function resetQuery() {
  Object.assign(query, { page: 1, pageSize: 10, type: undefined })
  fetchFiles()
}

function handleSelectionChange(rows: FileItem[]) {
  selectedIds.value = rows.map((row) => row.id)
}

async function handleDelete(row: FileItem) {
  try {
    await ElMessageBox.confirm(`确定删除文件 "${row.name}" 吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    })
    await request.delete('/file/delete', { data: { id: row.id } })
    ElMessage.success('删除成功')
    fetchFiles()
    fetchTypeCount()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

async function handleBatchDelete() {
  try {
    await ElMessageBox.confirm(`确定删除选中的 ${selectedIds.value.length} 个文件吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    })
    await request.post('/file/batch-delete', { ids: selectedIds.value })
    ElMessage.success(`成功删除 ${selectedIds.value.length} 个文件`)
    selectedIds.value = []
    fetchFiles()
    fetchTypeCount()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('批量删除失败')
    }
  }
}

function handleUploadSuccess(response: any) {
  if (response.code === 200) {
    ElMessage.success('上传成功')
    fetchFiles()
    fetchTypeCount()
  } else {
    ElMessage.error(response.message || '上传失败')
  }
}

function handleUploadError(error: any) {
  ElMessage.error('上传失败')
  console.error(error)
}

function handleUploadProgress(event: any) {
  console.log('Upload progress:', Math.round((event.loaded / event.total) * 100) + '%')
}

function beforeUpload(file: File) {
  const isLt5M = file.size / 1024 / 1024 < 5
  if (!isLt5M) {
    ElMessage.error('单文件大小不能超过 5MB')
    return false
  }
  return true
}

function handlePreview(row: FileItem) {
  previewData.value = row
  if (isImage(row.type)) {
    previewUrl.value = `https://picsum.photos/seed/${row.id}/600/400`
  }
  previewVisible.value = true
}

function isImage(type: FileType): boolean {
  return type === 'image'
}

function formatSize(bytes: number): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

function getTypeLabel(type: FileType): string {
  const map: Record<FileType, string> = { image: '图片', document: '文档', other: '其他' }
  return map[type] || '未知'
}

function getTypeTag(type: FileType): string {
  const map: Record<FileType, string> = { image: 'primary', document: 'success', other: 'warning' }
  return map[type] || 'info'
}

function getTypeColor(type: FileType): string {
  const map: Record<FileType, string> = { image: '#409eff', document: '#67c23a', other: '#e6a23c' }
  return map[type] || '#909399'
}

function getTypeIcon(type: FileType) {
  const map: Record<FileType, any> = { image: CreditCard, document: Check, other: Check }
  return map[type] || Check
}

onMounted(() => {
  fetchFiles()
  fetchTypeCount()
})
</script>

<style scoped lang="scss">
.file-container {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;

  .title-section {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .page-title {
    margin: 0;
    font-size: 20px;
    font-weight: 600;
    color: #303133;
  }

  .action-section {
    display: flex;
    gap: 12px;
  }
}

.stats-card {
  display: flex;
  gap: 16px;
  margin-bottom: 20px;

  .stat-item {
    flex: 1;
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 20px;
    background: #fff;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.3s;
    border: 2px solid transparent;

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    }

    &.active {
      border-color: #409eff;
      background: #ecf5ff;
    }

    .stat-icon {
      width: 48px;
      height: 48px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .stat-info {
      display: flex;
      flex-direction: column;
      gap: 4px;

      .stat-count {
        font-size: 24px;
        font-weight: 600;
        color: #303133;
      }

      .stat-label {
        font-size: 14px;
        color: #909399;
      }
    }
  }
}

.search-card {
  margin-bottom: 20px;
}

.table-card {
  .pagination-wrapper {
    display: flex;
    justify-content: flex-end;
    margin-top: 20px;
  }

  .file-name {
    display: flex;
    align-items: center;
    gap: 8px;
  }
}

.preview-content {
  .preview-image {
    display: flex;
    justify-content: center;
    padding: 20px;

    img {
      max-width: 100%;
      max-height: 400px;
      border-radius: 8px;
    }
  }

  .preview-info {
    padding: 10px;
  }
}

.upload-demo {
  width: 100%;
}
</style>