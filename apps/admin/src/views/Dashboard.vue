<template>
  <div class="dashboard">
    <el-row :gutter="20">
      <el-col :span="6" v-for="stat in stats" :key="stat.title">
        <el-card shadow="hover" v-loading="loading">
          <template #header>
            <div class="card-header">
              <span>{{ stat.title }}</span>
            </div>
          </template>
          <div class="stat-value">{{ stat.value }}</div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { dashboardApi } from '@/api';
import { ElMessage } from 'element-plus';

const loading = ref(false);
const stats = ref([
  { title: '总注册用户', value: '0', key: 'totalUsers' },
  { title: '活跃项目数', value: '0', key: 'activeProjects' },
  { title: '总模板数', value: '0', key: 'totalTemplates' },
  { title: '今日导出次数', value: '0', key: 'todayExports' }
]);

const fetchStats = async () => {
  loading.value = true;
  try {
    const data: any = await dashboardApi.getStats();
    if (data) {
      stats.value.forEach(stat => {
        if (data[stat.key] !== undefined) stat.value = data[stat.key];
      });
    }
  } catch (err) {
    // 降级使用 Mock 数据（开发过渡用）
    stats.value[0].value = '12,345';
    stats.value[1].value = '4,567';
    stats.value[2].value = '856';
    stats.value[3].value = '320';
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  fetchStats();
});
</script>

<style scoped>
.dashboard {
  padding: 20px;
}
.card-header {
  font-weight: bold;
}
.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #409EFF;
}
</style>
