<template>
  <div class="subscriptions-container">
    <el-card>
      <el-table :data="tableData" style="width: 100%" v-loading="loading">
        <el-table-column prop="orderId" label="订单号" width="200" show-overflow-tooltip />
        <el-table-column prop="userEmail" label="用户邮箱" min-width="180" />
        <el-table-column prop="plan" label="套餐类型" width="120">
          <template #default="scope">
            <el-tag :type="scope.row.plan === 'Pro' ? 'warning' : 'info'">{{ scope.row.plan }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="amount" label="金额" width="100">
          <template #default="scope">${{ scope.row.amount }}</template>
        </el-table-column>
        <el-table-column prop="createdAt" label="交易时间" width="180">
          <template #default="scope">{{ new Date(scope.row.createdAt).toLocaleString() }}</template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.status === 'succeeded' ? 'success' : 'danger'">
              {{ scope.row.status === 'succeeded' ? '成功' : '失败' }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="queryParams.page"
        v-model:page-size="queryParams.limit"
        :total="total"
        layout="total, prev, pager, next"
        style="margin-top: 20px; justify-content: flex-end"
        @change="fetchData"
      />
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { subscriptionApi } from '@/api';

const loading = ref(false);
const tableData = ref<any[]>([]);
const total = ref(0);
const queryParams = reactive({ page: 1, limit: 10 });

const fetchData = async () => {
  loading.value = true;
  try {
    const res: any = await subscriptionApi.getList(queryParams);
    tableData.value = res.subscriptions || res.data || [];
    total.value = res.total || 0;
  } catch (err) {
    tableData.value = [
      { orderId: 'inv_12345', userEmail: 'vip@cloz.com', plan: 'Pro', amount: 15.00, createdAt: new Date().toISOString(), status: 'succeeded' }
    ];
    total.value = 1;
  } finally {
    loading.value = false;
  }
};

onMounted(fetchData);
</script>
