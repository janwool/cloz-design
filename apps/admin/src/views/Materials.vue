<template>
  <div class="materials-container">
    <el-card>
      <div class="toolbar">
        <el-button type="primary" icon="Plus" @click="handleAdd">上传材质</el-button>
        <div class="toolbar-actions">
          <el-input v-model="queryParams.search" placeholder="材质名称" style="width: 200px" @keyup.enter="fetchData" />
          <el-button @click="fetchData">搜索</el-button>
        </div>
      </div>
      
      <el-table :data="tableData" style="width: 100%" v-loading="loading">
        <el-table-column prop="_id" label="ID" width="220" />
        <el-table-column prop="name" label="材质名称" min-width="150" />
        <el-table-column prop="type" label="类型" width="120">
          <template #default="scope">
            <el-tag size="small">{{ scope.row.type }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="thumbnail" label="预览" width="100">
          <template #default="scope">
            <el-image :src="scope.row.thumbnail" style="width: 40px; height: 40px; border-radius: 4px">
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

    <el-dialog
      v-model="showDialog"
      :title="editingId ? '编辑材质' : '新增材质'"
      width="820px"
      :close-on-click-modal="false"
      destroy-on-close
    >
      <el-form :model="form" label-width="110px" label-position="left">
        <el-tabs v-model="activeTab">
          <el-tab-pane label="基本信息" name="basic">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="材质名称" required>
                  <el-input v-model="form.name" placeholder="请输入材质名称" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="材质类型" required>
                  <el-select v-model="form.type" style="width: 100%">
                    <el-option v-for="type in materialTypes" :key="type" :label="type" :value="type" />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>

            <el-form-item label="材质描述">
              <el-input v-model="form.description" type="textarea" :rows="3" placeholder="请输入材质描述" />
            </el-form-item>

            <el-row :gutter="20">
              <el-col :span="8">
                <el-form-item label="启用状态">
                  <el-switch v-model="form.isActive" />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="Pro 材质">
                  <el-switch v-model="form.isPro" />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="排序">
                  <el-input-number v-model="form.sortOrder" :min="0" style="width: 100%" />
                </el-form-item>
              </el-col>
            </el-row>

            <el-form-item label="标签">
              <el-select v-model="form.tags" multiple allow-create filterable style="width: 100%">
                <el-option v-for="tag in form.tags" :key="tag" :label="tag" :value="tag" />
              </el-select>
            </el-form-item>
          </el-tab-pane>

          <el-tab-pane label="贴图资源" name="maps">
            <el-form-item label="预览图" required>
              <div class="upload-block">
                <el-upload
                  :show-file-list="false"
                  :before-upload="(f: File) => handleUpload(f, 'thumbnail')"
                  accept=".png,.jpg,.jpeg,.webp"
                >
                  <div v-if="form.thumbnail" class="upload-preview">
                    <img :src="form.thumbnail" class="preview-image" />
                    <el-button size="small" type="danger" @click.stop="form.thumbnail = ''">移除</el-button>
                  </div>
                  <el-button v-else :loading="uploading.thumbnail">
                    {{ uploading.thumbnail ? '上传中...' : '上传预览图' }}
                  </el-button>
                </el-upload>
              </div>
            </el-form-item>

            <el-row :gutter="20">
              <el-col :span="12" v-for="field in textureFields" :key="field.key">
                <el-form-item :label="field.label">
                  <div class="texture-row">
                    <el-upload
                      :show-file-list="false"
                      :before-upload="(f: File) => handleUpload(f, field.key)"
                      accept=".png,.jpg,.jpeg,.webp"
                    >
                      <el-button :loading="uploading[field.key]">
                        {{ uploading[field.key] ? '上传中...' : `上传 ${field.key}` }}
                      </el-button>
                    </el-upload>
                    <span v-if="form.textureMaps[field.key]" class="upload-filename">
                      {{ getFilename(form.textureMaps[field.key]) }}
                    </span>
                    <el-button v-if="form.textureMaps[field.key]" link type="danger" @click="form.textureMaps[field.key] = ''">移除</el-button>
                  </div>
                </el-form-item>
              </el-col>
            </el-row>
          </el-tab-pane>

          <el-tab-pane label="材质属性" name="props">
            <el-form-item label="基础颜色">
              <div class="color-row">
                <el-color-picker v-model="form.properties.baseColor" />
                <el-input v-model="form.properties.baseColor" style="width: 180px" />
              </div>
            </el-form-item>

            <el-row :gutter="20">
              <el-col :span="12" v-for="field in propertyFields" :key="field.key">
                <el-form-item :label="field.label">
                  <el-slider
                    v-model="form.properties[field.key]"
                    :min="field.min"
                    :max="field.max"
                    :step="field.step"
                    show-input
                  />
                </el-form-item>
              </el-col>
            </el-row>

            <el-form-item label="可用颜色">
              <el-select v-model="form.colors" multiple allow-create filterable style="width: 100%">
                <el-option v-for="color in form.colors" :key="color" :label="color" :value="color" />
              </el-select>
            </el-form-item>
          </el-tab-pane>
        </el-tabs>
      </el-form>

      <template #footer>
        <el-button @click="showDialog = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="handleSave">{{ editingId ? '保存' : '创建' }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { materialApi, uploadApi } from '@/api';
import { ElMessage } from 'element-plus';

const loading = ref(false);
const saving = ref(false);
const tableData = ref<any[]>([]);
const total = ref(0);
const showDialog = ref(false);
const editingId = ref('');
const activeTab = ref('basic');
const queryParams = reactive({ page: 1, limit: 10, search: '' });
const materialTypes = ['cotton', 'silk', 'denim', 'knit', 'leather', 'linen', 'polyester', 'wool', 'synthetic', 'other'];
const textureFields = [
  { key: 'DIFF', label: 'DIFF 贴图' },
  { key: 'BUMP', label: 'BUMP 贴图' },
  { key: 'NM', label: 'NM 贴图' },
  { key: 'SPEC', label: 'SPEC 贴图' }
] as const;
const propertyFields = [
  { key: 'roughness', label: 'Roughness 粗糙度', min: 0, max: 1, step: 0.01 },
  { key: 'metalness', label: 'Metalness 金属度', min: 0, max: 1, step: 0.01 },
  { key: 'specularIntensity', label: 'Specular 高光强度', min: 0, max: 1, step: 0.01 },
  { key: 'sheen', label: 'Sheen 布料光泽', min: 0, max: 1, step: 0.01 },
  { key: 'sheenRoughness', label: 'Sheen Roughness', min: 0, max: 1, step: 0.01 },
  { key: 'clearcoat', label: 'Clearcoat 涂层', min: 0, max: 1, step: 0.01 },
  { key: 'clearcoatRoughness', label: 'Clearcoat Roughness', min: 0, max: 1, step: 0.01 },
  { key: 'normalScale', label: 'Normal Scale 法线强度', min: 0, max: 3, step: 0.01 },
  { key: 'bumpScale', label: 'Bump Scale 凹凸强度', min: 0, max: 3, step: 0.001 },
  { key: 'displacementScale', label: 'Displacement Scale', min: 0, max: 3, step: 0.01 },
  { key: 'aoIntensity', label: 'AO Intensity 环境遮蔽', min: 0, max: 3, step: 0.01 },
  { key: 'drape', label: 'Drape 垂坠感', min: 0, max: 1, step: 0.01 },
  { key: 'thickness', label: 'Thickness 厚度', min: 0, max: 1, step: 0.01 },
  { key: 'stretch', label: 'Stretch 弹性', min: 0, max: 1, step: 0.01 },
  { key: 'transparency', label: 'Transparency 透明度', min: 0, max: 1, step: 0.01 },
  { key: 'opacity', label: 'Opacity 不透明度', min: 0, max: 1, step: 0.01 },
  { key: 'transmission', label: 'Transmission 透光', min: 0, max: 1, step: 0.01 },
  { key: 'envMapIntensity', label: 'Env Intensity 环境反射', min: 0, max: 3, step: 0.01 }
] as const;
const uploading = reactive<Record<string, boolean>>({
  thumbnail: false,
  DIFF: false,
  BUMP: false,
  NM: false,
  SPEC: false
});

const defaultForm = () => ({
  name: '',
  type: 'cotton',
  description: '',
  thumbnail: '',
  textureMaps: {
    DIFF: '',
    BUMP: '',
    NM: '',
    SPEC: ''
  },
  properties: {
    baseColor: '#ffffff',
    roughness: 0.82,
    metalness: 0,
    specularIntensity: 0.22,
    sheen: 0.35,
    sheenRoughness: 0.72,
    clearcoat: 0,
    clearcoatRoughness: 0.45,
    normalScale: 0.25,
    bumpScale: 0.025,
    displacementScale: 0,
    aoIntensity: 0.55,
    drape: 0.5,
    thickness: 0.32,
    stretch: 0,
    transparency: 0,
    opacity: 1,
    transmission: 0,
    envMapIntensity: 1
  },
  colors: [] as string[],
  tags: [] as string[],
  isPro: false,
  isActive: true,
  sortOrder: 0
});

const form = reactive(defaultForm());
const getFilename = (url: string) => url.split('/').pop() || url;

const fetchData = async () => {
  loading.value = true;
  try {
    const res: any = await materialApi.getList(queryParams);
    tableData.value = res.materials || [];
    total.value = res.pagination?.total || 0;
  } catch (err) {
    tableData.value = [];
    total.value = 0;
  } finally {
    loading.value = false;
  }
};

const handleUpload = async (file: File, field: 'thumbnail' | 'DIFF' | 'BUMP' | 'NM' | 'SPEC') => {
  uploading[field] = true;
  try {
    const res: any = await uploadApi.single(file);
    if (field === 'thumbnail') {
      form.thumbnail = res.url;
    } else {
      form.textureMaps[field] = res.url;
    }
    ElMessage.success('上传成功');
  } catch {
    ElMessage.error('上传失败');
  } finally {
    uploading[field] = false;
  }
  return false;
};

const handleAdd = () => {
  editingId.value = '';
  activeTab.value = 'basic';
  Object.assign(form, defaultForm());
  showDialog.value = true;
};

const handleEdit = (row: any) => {
  editingId.value = row._id;
  activeTab.value = 'basic';
  Object.assign(form, {
    ...defaultForm(),
    name: row.name || '',
    type: row.type || 'cotton',
    description: row.description || '',
    thumbnail: row.thumbnail || '',
    textureMaps: {
      DIFF: row.textureMaps?.DIFF || '',
      BUMP: row.textureMaps?.BUMP || '',
      NM: row.textureMaps?.NM || '',
      SPEC: row.textureMaps?.SPEC || ''
    },
    properties: {
      ...defaultForm().properties,
      ...(row.properties || {}),
      metalness: row.properties?.metalness ?? row.properties?.metallic ?? defaultForm().properties.metalness,
      opacity: row.properties?.opacity ?? (1 - (row.properties?.transparency ?? 0))
    },
    colors: Array.isArray(row.colors) ? row.colors : [],
    tags: Array.isArray(row.tags) ? row.tags : [],
    isPro: Boolean(row.isPro),
    isActive: row.isActive !== false,
    sortOrder: row.sortOrder || 0
  });
  showDialog.value = true;
};

const handleSave = async () => {
  if (!form.name.trim() || !form.type || !form.thumbnail) {
    ElMessage.warning('请填写材质名称、类型并上传预览图');
    activeTab.value = 'basic';
    return;
  }

  saving.value = true;
  try {
    const payload = {
      ...form,
      name: form.name.trim(),
      description: form.description.trim(),
      colors: form.colors.map((item) => item.trim()).filter(Boolean),
      tags: form.tags.map((item) => item.trim()).filter(Boolean)
    };
    if (editingId.value) {
      await materialApi.update(editingId.value, payload);
      ElMessage.success('材质已更新');
    } else {
      await materialApi.create(payload);
      ElMessage.success('材质已创建');
    }
    showDialog.value = false;
    fetchData();
  } catch {
    ElMessage.error('保存失败');
  } finally {
    saving.value = false;
  }
};

const handleDelete = async (row: any) => {
  try {
    await materialApi.delete(row._id);
    ElMessage.success('材质已删除');
    fetchData();
  } catch (err) {}
};

onMounted(fetchData);
</script>

<style scoped>
.toolbar {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 20px;
}

.toolbar-actions {
  display: flex;
  gap: 10px;
}

.upload-block {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.upload-preview {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
}

.preview-image {
  max-height: 120px;
  border-radius: 6px;
}

.texture-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.color-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.upload-filename {
  color: #67c23a;
  font-size: 13px;
}
</style>
