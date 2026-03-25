<template>
  <div class="settings-container">
    <el-row :gutter="20">
      <el-col :span="12">
        <el-card>
          <template #header><div class="card-header"><span>平台运营配置</span></div></template>
          <el-form label-width="120px" :model="settings">
            <el-form-item label="全站公告">
              <el-input v-model="settings.announcement" type="textarea" :rows="3" placeholder="在全站顶部显示的滚动条内容" />
            </el-form-item>
            <el-form-item label="维护模式">
              <el-switch v-model="settings.maintenanceMode" active-text="开启" inactive-text="关闭" />
            </el-form-item>
            <el-form-item label="注册开关">
              <el-switch v-model="settings.allowRegistration" active-text="允许" inactive-text="禁止" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleSave">保存全局配置</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header><div class="card-header"><span>3D 引擎灰度配置</span></div></template>
          <el-form label-width="120px">
            <el-form-item label="PBR 渲染增强">
              <el-switch v-model="featureFlags.pbrEnhanced" />
            </el-form-item>
            <el-form-item label="AI 自动贴图">
              <el-switch v-model="featureFlags.aiTexturing" />
            </el-form-item>
            <el-form-item>
              <el-button type="success" @click="handleSave">更新灰度开关</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { reactive } from 'vue';
import { ElMessage } from 'element-plus';

const settings = reactive({
  announcement: '欢迎来到 Cloz Design 3D 创作平台！',
  maintenanceMode: false,
  allowRegistration: true
});

const featureFlags = reactive({
  pbrEnhanced: true,
  aiTexturing: false
});

const handleSave = () => {
  ElMessage.success('配置已成功应用至全站');
};
</script>
