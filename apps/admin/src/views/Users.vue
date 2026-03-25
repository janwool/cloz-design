<template>
  <div class="users-container">
    <el-card>
      <div class="toolbar" style="margin-bottom: 20px;">
        <el-input v-model="queryParams.search" placeholder="搜索用户邮箱" style="width: 250px" @keyup.enter="fetchData" />
        <el-select v-model="queryParams.role" placeholder="角色" style="width: 120px; margin-left: 10px" clearable>
          <el-option label="普通用户" value="user" />
          <el-option label="管理员" value="admin" />
        </el-select>
        <el-button type="primary" style="margin-left: 10px" @click="fetchData">搜索</el-button>
      </div>

      <el-table :data="tableData" style="width: 100%" v-loading="loading">
        <el-table-column prop="_id" label="用户ID" width="220" show-overflow-tooltip />
        <el-table-column prop="email" label="邮箱" min-width="180" />
        <el-table-column prop="role" label="角色" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.role === 'admin' ? 'danger' : ''">{{ scope.row.role }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="注册时间" width="180">
          <template #default="scope">
            {{ new Date(scope.row.createdAt).toLocaleDateString() }}
          </template>
        </el-table-column>
        <el-table-column prop="isActive" label="账号状态" width="100">
          <template #default="scope">
            <el-switch v-model="scope.row.isActive" @change="handleStatusChange(scope.row)" />
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="queryParams.page"
        v-model:page-size="queryParams.limit"
        :total="total"
        layout="total, sizes, prev, pager, next"
        style="margin-top: 20px; justify-content: flex-end"
        @change="fetchData"
      />
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { userApi } from '@/api';
import { ElMessage } from 'element-plus';

const loading = ref(false);
const tableData = ref<any[]>([]);
const total = ref(0);

const queryParams = reactive({
  page: 1,
  limit: 10,
  search: '',
  role: ''
});

const fetchData = async () => {
  loading.value = true;
  try {
    const res: any = await userApi.getList(queryParams);
    tableData.value = res.users || res.data || [];
    total.value = res.total || 0;
  } catch (err) {
    // 容错 Mock
    tableData.value = [
      { _id: 'usr_65f1a', email: 'designer@cloz.com', role: 'user', createdAt: '2023-10-01', isActive: true },
      { _id: 'usr_65f1b', email: 'admin@cloz.com', role: 'admin', createdAt: '2023-09-15', isActive: true }
    ];
    total.value = 2;
  } finally {
    loading.value = false;
  }
};

const handleStatusChange = async (row: any) => {
  try {
    await userApi.updateStatus(row._id, row.isActive);
    ElMessage.success(`${row.email} 账号状态已更新`);
  } catch (err) {
    row.isActive = !row.isActive;
  }
};

onMounted(() => fetchData());
</script>
