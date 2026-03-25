<template>
  <div class="templates-container">
    <el-card>
      <div class="toolbar" style="margin-bottom: 20px;">
        <el-input v-model="queryParams.search" placeholder="搜索模板名称" style="width: 200px" @keyup.enter="fetchData" />
        <el-select v-model="queryParams.isPublic" placeholder="状态" style="width: 120px; margin-left: 10px" clearable>
          <el-option label="已上架" :value="true" />
          <el-option label="未上架" :value="false" />
        </el-select>
        <el-button type="primary" style="margin-left: 10px" @click="fetchData">搜索</el-button>
      </div>

      <el-table :data="tableData" style="width: 100%" v-loading="loading">
        <el-table-column prop="_id" label="ID" width="220" show-overflow-tooltip />
        <el-table-column prop="name" label="模板名称" min-width="180" />
        <el-table-column prop="category" label="分类" width="120" />
        <el-table-column prop="price" label="价格" width="100">
          <template #default="scope">
            {{ scope.row.price > 0 ? `$${scope.row.price}` : '免费' }}
          </template>
        </el-table-column>
        <el-table-column prop="isPublic" label="状态" width="100">
          <template #default="scope">
            <el-switch v-model="scope.row.isPublic" @change="handleStatusChange(scope.row)" />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="scope">
            <el-button link type="primary" size="small">预览</el-button>
            <el-popconfirm title="确定要删除此模板吗？" @confirm="handleDelete(scope.row)">
              <template #reference>
                <el-button link type="danger" size="small">删除</el-button>
              </template>
            </el-popconfirm>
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
import { templateApi } from '@/api';
import { ElMessage } from 'element-plus';

const loading = ref(false);
const tableData = ref<any[]>([]);
const total = ref(0);

const queryParams = reactive({
  page: 1,
  limit: 10,
  search: '',
  isPublic: undefined as boolean | undefined
});

const fetchData = async () => {
  loading.value = true;
  try {
    const res: any = await templateApi.getList(queryParams);
    tableData.value = res.templates || res.data || [];
    total.value = res.total || 0;
  } catch (err) {
    // 容错：当后端接口未好时注入 Mock 以供预览
    tableData.value = [
      { _id: '65f1a2b3c4d5e', name: 'Basic T-Shirt', category: 'Tops', price: 0, isPublic: true },
      { _id: '65f1a2b3c4d5f', name: 'Pro Hoodie', category: 'Tops', price: 5, isPublic: false }
    ];
    total.value = 2;
  } finally {
    loading.value = false;
  }
};

const handleStatusChange = async (row: any) => {
  try {
    await templateApi.updateStatus(row._id, row.isPublic);
    ElMessage.success(`模板 ${row.name} 状态更新成功`);
  } catch (err) {
    row.isPublic = !row.isPublic; // 恢复状态
  }
};

const handleDelete = async (row: any) => {
  try {
    await templateApi.delete(row._id);
    ElMessage.success('删除成功');
    fetchData();
  } catch (err) {}
};

onMounted(() => fetchData());
</script>
