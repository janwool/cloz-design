<template>
  <div class="materials-container">
    <el-card>
      <div class="toolbar" style="margin-bottom: 20px;">
        <el-button type="primary" icon="Plus" @click="handleAdd">上传材质</el-button>
        <el-input v-model="queryParams.search" placeholder="材质名称" style="width: 200px; margin-left: 10px" @keyup.enter="fetchData" />
      </div>
      
      <el-table :data="tableData" style="width: 100%" v-loading="loading">
        <el-table-column prop="_id" label="ID" width="220" />
        <el-table-column prop="name" label="材质名称" min-width="150" />
        <el-table-column prop="type" label="类型" width="120">
          <template #default="scope">
            <el-tag size="small">{{ scope.row.type }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="previewUrl" label="预览" width="100">
          <template #default="scope">
            <el-image :src="scope.row.previewUrl" style="width: 40px; height: 40px; border-radius: 4px">
              <template #error><div class="image-slot"><el-icon><Picture /></el-icon></div></template>
            </el-image>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="scope">
            <el-button link type="primary" size="small" @click="handleEdit(scope.row)">编辑</el-button>
            <el-popconfirm title="确认删除该材质？" @confirm="handleDelete(scope.row)">
              <template #reference><el-button link type="danger" size="small">删除</el-button></template>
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
import { materialApi } from '@/api';
import { ElMessage } from 'element-plus';

const loading = ref(false);
const tableData = ref<any[]>([]);
const total = ref(0);
const queryParams = reactive({ page: 1, limit: 10, search: '' });

const fetchData = async () => {
  loading.value = true;
  try {
    const res: any = await materialApi.getList(queryParams);
    tableData.value = res.materials || res.data || [];
    total.value = res.total || 0;
  } catch (err) {
    tableData.value = [
      { _id: 'mat_001', name: 'Cotton White', type: 'Fabric', previewUrl: '' },
      { _id: 'mat_002', name: 'Polished Steel', type: 'Metal', previewUrl: '' }
    ];
    total.value = 2;
  } finally {
    loading.value = false;
  }
};

const handleAdd = () => ElMessage.info('功能开发中...');
const handleEdit = (row: any) => ElMessage.info(`编辑: ${row.name}`);
const handleDelete = async (row: any) => {
  try {
    await materialApi.delete(row._id);
    ElMessage.success('材质已删除');
    fetchData();
  } catch (err) {}
};

onMounted(fetchData);
</script>
