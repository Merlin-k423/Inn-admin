<template>
  <div class="order-page">
    <!-- Status Cards -->
    <section class="order-status-cards">
      <div
        v-for="item in statusCards"
        :key="item.key"
        class="order-status-card"
        :class="{ active: query.status === item.value }"
        @click="filterByStatus(item.value)"
      >
        <el-icon :size="24" :color="item.color">
          <component :is="item.icon" />
        </el-icon>
        <div>
          <div class="order-status-card-count">{{ item.count }}</div>
          <div class="order-status-card-label">{{ item.label }}</div>
        </div>
      </div>
    </section>

    <!-- Search Form -->
    <el-card class="order-search" shadow="never">
      <el-form :model="query" inline>
        <el-form-item label="订单号/客户">
          <el-input
            v-model="query.keyword"
            placeholder="请输入订单号或客户名称"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="订单状态">
          <el-select v-model="query.status" placeholder="全部" clearable style="width: 140px">
            <el-option label="待付款" :value="0" />
            <el-option label="已付款" :value="1" />
            <el-option label="已发货" :value="2" />
            <el-option label="已完成" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- Table -->
    <el-card shadow="never">
      <el-table :data="orderList" v-loading="loading" stripe>
        <el-table-column prop="orderNo" label="订单号" min-width="200" />
        <el-table-column prop="customerName" label="客户名称" min-width="120" />
        <el-table-column prop="amount" label="订单金额" min-width="120">
          <template #default="{ row }">
            <span class="order-amount">¥{{ row.amount.toLocaleString() }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="订单状态" min-width="120">
          <template #default="{ row }">
            <el-tag :type="statusType(row.status)" size="small">
              {{ statusLabel(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" min-width="175" />
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="openDetail(row)">
              详情
            </el-button>
            <el-button link type="warning" size="small" @click="openStatusUpdate(row)">
              状态
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- Pagination -->
      <div class="order-pagination">
        <el-pagination
          v-model:page="query.page"
          v-model:page-size="query.pageSize"
          :total="total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next"
          @change="fetchOrders"
        />
      </div>
    </el-card>

    <!-- Detail Dialog -->
    <el-dialog
      v-model="detailVisible"
      title="订单详情"
      width="520px"
      :close-on-click-modal="false"
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="订单号">{{ detailData?.orderNo }}</el-descriptions-item>
        <el-descriptions-item label="客户名称">{{ detailData?.customerName }}</el-descriptions-item>
        <el-descriptions-item label="订单金额">
          <span class="order-amount">¥{{ detailData?.amount?.toLocaleString() }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="订单状态">
          <el-tag :type="statusType(detailData?.status || 0)" size="small">
            {{ statusLabel(detailData?.status || 0) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间" :span="2">{{ detailData?.createTime }}</el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- Status Update Dialog -->
    <el-dialog
      v-model="statusDialogVisible"
      :title="`更新订单状态 - ${updatingOrder?.orderNo}`"
      width="420px"
      :close-on-click-modal="false"
    >
      <el-form :model="statusForm" label-width="80px">
        <el-form-item label="当前状态">
          <el-tag :type="statusType(updatingOrder?.status || 0)" size="small">
            {{ statusLabel(updatingOrder?.status || 0) }}
          </el-tag>
        </el-form-item>
        <el-form-item label="目标状态" prop="status">
          <el-select v-model="statusForm.status" placeholder="请选择状态" style="width: 100%">
            <el-option v-for="s in statusOptions" :key="s.value" :label="s.label" :value="s.value" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="statusDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleStatusUpdate">
          确认更新
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { Clock, CreditCard, Van, Check } from '@element-plus/icons-vue'
import request from '@/utils/request'
import type { Order, OrderQuery, OrderStatus, OrderStatusCount } from '@/types/order'

const loading = ref(false)
const submitting = ref(false)
const orderList = ref<Order[]>([])
const total = ref(0)
const statusCount = ref<OrderStatusCount>({ pending: 0, paid: 0, shipped: 0, completed: 0 })

const query = reactive<OrderQuery>({
  page: 1,
  pageSize: 10,
  keyword: '',
})

const detailVisible = ref(false)
const detailData = ref<Order | null>(null)

const statusDialogVisible = ref(false)
const updatingOrder = ref<Order | null>(null)
const statusForm = reactive({ status: 0 })
const formRef = ref<FormInstance>()

const statusOptions = [
  { value: 0, label: '待付款' },
  { value: 1, label: '已付款' },
  { value: 2, label: '已发货' },
  { value: 3, label: '已完成' },
]

const statusCards = computed(() => [
  { key: 'all', label: '全部', count: total.value, icon: Clock, color: '#909399', value: undefined },
  { key: 'pending', label: '待付款', count: statusCount.value.pending, icon: Clock, color: '#e6a23c', value: 0 },
  { key: 'paid', label: '已付款', count: statusCount.value.paid, icon: CreditCard, color: '#409eff', value: 1 },
  { key: 'shipped', label: '已发货', count: statusCount.value.shipped, icon: Van, color: '#67c23a', value: 2 },
  { key: 'completed', label: '已完成', count: statusCount.value.completed, icon: Check, color: '#909399', value: 3 },
])

async function fetchOrders() {
  loading.value = true
  try {
    const res = await request.get('/order/list', { params: query })
    orderList.value = res.data.list
    total.value = res.data.total
  } finally {
    loading.value = false
  }
}

async function fetchStatusCount() {
  try {
    const res = await request.get('/order/status-count')
    statusCount.value = res.data
    total.value = res.data.pending + res.data.paid + res.data.shipped + res.data.completed
  } catch {}
}

function handleSearch() {
  query.page = 1
  fetchOrders()
}

function handleReset() {
  query.keyword = ''
  query.status = undefined
  query.page = 1
  fetchOrders()
}

function filterByStatus(status?: number) {
  query.status = status
  query.page = 1
  fetchOrders()
}

function openDetail(row: Order) {
  detailData.value = row
  detailVisible.value = true
}

function openStatusUpdate(row: Order) {
  updatingOrder.value = row
  statusForm.status = row.status
  statusDialogVisible.value = true
}

async function handleStatusUpdate() {
  if (!updatingOrder.value) return
  if (statusForm.status === updatingOrder.value.status) {
    ElMessage.warning('状态未发生变化')
    return
  }

  submitting.value = true
  try {
    await request.put('/order/update-status', { id: updatingOrder.value.id, status: statusForm.status })
    ElMessage.success('状态更新成功')
    statusDialogVisible.value = false
    fetchOrders()
    fetchStatusCount()
  } finally {
    submitting.value = false
  }
}

function statusType(status: OrderStatus) {
  const map: Record<OrderStatus, string> = { 0: 'warning', 1: 'primary', 2: 'success', 3: 'info' }
  return map[status] || 'info'
}

function statusLabel(status: OrderStatus) {
  const map: Record<OrderStatus, string> = { 0: '待付款', 1: '已付款', 2: '已发货', 3: '已完成' }
  return map[status] || '未知'
}

onMounted(() => {
  fetchOrders()
  fetchStatusCount()
})
</script>

<style scoped lang="scss">
.order-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.order-status-cards {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 16px;
}

.order-status-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background: #fff;
  border-radius: $border-radius;
  cursor: pointer;
  transition: all 0.3s;
  border: 1px solid transparent;

  &:hover {
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
    border-color: rgba(64, 158, 255, 0.3);
  }

  &.active {
    border-color: #409eff;
    background: rgba(64, 158, 255, 0.05);
  }

  &-count {
    font-size: 20px;
    font-weight: 600;
    color: #303133;
  }

  &-label {
    font-size: 13px;
    color: #909399;
    margin-top: 2px;
  }
}

.order-search {
  .el-card__body {
    padding-bottom: 0;
  }
}

.order-amount {
  font-weight: 600;
  color: #e6a23c;
}

.order-pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}
</style>
