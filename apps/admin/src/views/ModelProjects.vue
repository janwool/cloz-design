<template>
  <div class="model-projects-container">
    <el-card>
      <div class="toolbar">
        <el-button type="primary" icon="Plus" @click="openCreate">新增模型项目</el-button>
        <div class="toolbar-actions">
          <el-input
            v-model="queryParams.search"
            placeholder="搜索项目或材质名称"
            style="width: 220px"
            clearable
            @keyup.enter="fetchData"
          />
          <el-select v-model="queryParams.templateId" placeholder="Template" style="width: 220px" clearable filterable>
            <el-option
              v-for="template in templateOptions"
              :key="template._id"
              :label="template.name"
              :value="template._id"
            />
          </el-select>
          <el-select v-model="queryParams.isActive" placeholder="状态" style="width: 120px" clearable>
            <el-option label="启用" :value="true" />
            <el-option label="停用" :value="false" />
          </el-select>
          <el-button @click="fetchData">搜索</el-button>
        </div>
      </div>

      <el-table :data="tableData" style="width: 100%" v-loading="loading">
        <el-table-column prop="_id" label="ID" width="220" show-overflow-tooltip />
        <el-table-column label="预览" width="92">
          <template #default="scope">
            <el-image
              v-if="scope.row.thumbnail || scope.row.templateId?.thumbnail"
              :src="scope.row.thumbnail || scope.row.templateId?.thumbnail"
              class="table-thumb"
              fit="cover"
            >
              <template #error>
                <div class="image-slot"><el-icon><Picture /></el-icon></div>
              </template>
            </el-image>
            <span v-else class="empty-text">无</span>
          </template>
        </el-table-column>
        <el-table-column prop="name" label="模型项目" min-width="180" show-overflow-tooltip />
        <el-table-column prop="slug" label="Slug" min-width="160" show-overflow-tooltip />
        <el-table-column label="来源 Template" min-width="180" show-overflow-tooltip>
          <template #default="scope">
            {{ getTemplateName(scope.row.templateId) }}
          </template>
        </el-table-column>
        <el-table-column label="材质方案" min-width="150" show-overflow-tooltip>
          <template #default="scope">
            {{ scope.row.fbrMaterial?.materialName || scope.row.materialId?.name || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="FBR 参数" width="190">
          <template #default="scope">
            <div class="metric-stack">
              <span>R {{ formatNumber(scope.row.fbrMaterial?.properties?.roughness) }}</span>
              <span>M {{ formatNumber(scope.row.fbrMaterial?.properties?.metalness) }}</span>
              <span>O {{ formatNumber(scope.row.fbrMaterial?.properties?.opacity) }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="贴图" width="110">
          <template #default="scope">
            <el-tag size="small" type="info">{{ countTextureMaps(scope.row.fbrMaterial?.textureMaps) }} 张</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="isActive" label="状态" width="100">
          <template #default="scope">
            <el-switch v-model="scope.row.isActive" @change="handleStatusChange(scope.row)" />
          </template>
        </el-table-column>
        <el-table-column label="更新时间" width="170">
          <template #default="scope">
            {{ formatDate(scope.row.updatedAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="scope">
            <el-button link type="primary" size="small" @click="handleEdit(scope.row)">编辑</el-button>
            <el-button link type="success" size="small" @click="openParameterEditor(scope.row)">参数编辑</el-button>
            <el-popconfirm title="确定删除该模型项目？" @confirm="handleDelete(scope.row)">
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

    <el-dialog
      v-model="showDialog"
      :title="editingId ? '编辑模型项目' : '新增模型项目'"
      width="940px"
      :close-on-click-modal="false"
      destroy-on-close
    >
      <el-form :model="form" label-width="120px" label-position="left">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="项目名称" required>
              <el-input v-model="form.name" placeholder="例如：黑色皮革夹克模型" @blur="syncSlugFromName" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="模型" required>
              <el-select
                v-model="form.templateId"
                placeholder="选择 Template 里的 3D 模型"
                filterable
                style="width: 100%"
              >
                <el-option
                  v-for="template in templateOptions"
                  :key="template._id"
                  :label="template.name"
                  :value="template._id"
                >
                  <span>{{ template.name }}</span>
                  <span class="option-meta">{{ template.slug }}</span>
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="Slug">
          <el-input v-model="form.slug" placeholder="black-leather-jacket-model" />
        </el-form-item>

        <el-form-item label="材质">
          <el-select
            v-model="form.materialId"
            placeholder="选择材质库材质"
            clearable
            filterable
            style="width: 100%"
            @change="handleMaterialChange"
          >
            <el-option
              v-for="material in materialOptions"
              :key="material._id"
              :label="material.name"
              :value="material._id"
            >
              <span>{{ material.name }}</span>
              <span class="option-meta">{{ material.type }}</span>
            </el-option>
          </el-select>
        </el-form-item>

        <el-form-item label="描述">
          <el-input v-model="form.description" type="textarea" :rows="3" placeholder="记录该模型项目的材质方向和用途" />
        </el-form-item>

        <el-form-item label="预览图">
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

        <el-form-item label="标签">
          <el-select v-model="form.tags" multiple allow-create filterable placeholder="输入标签后回车" style="width: 100%">
            <el-option v-for="tag in form.tags" :key="tag" :label="tag" :value="tag" />
          </el-select>
        </el-form-item>

        <el-alert
          v-if="selectedTemplate"
          type="info"
          :closable="false"
          show-icon
        >
          <template #title>
            <span>模型文件：{{ selectedTemplate.model3D?.glb || selectedTemplate.model3D?.obj ? getFilename(selectedTemplate.model3D?.glb || selectedTemplate.model3D?.obj || '') : '未配置 GLB/OBJ' }}</span>
          </template>
        </el-alert>
      </el-form>

      <template #footer>
        <el-button @click="showDialog = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="handleSave">{{ editingId ? '保存' : '创建' }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { materialApi, modelProjectApi, templateApi, uploadApi } from '@/api';

type TextureKey = 'baseColor' | 'normal' | 'roughness' | 'metalness' | 'ao' | 'displacement' | 'bump' | 'alpha';
type PropertyKey = 'roughness' | 'metalness' | 'specularIntensity' | 'normalScale' | 'bumpScale' | 'displacementScale' | 'aoIntensity' | 'opacity' | 'clearcoat' | 'clearcoatRoughness' | 'sheen' | 'sheenRoughness' | 'transmission' | 'envMapIntensity';
type TransformKey = 'repeatX' | 'repeatY' | 'offsetX' | 'offsetY' | 'rotation';

interface TemplateOption {
  _id: string;
  name: string;
  slug?: string;
  thumbnail?: string;
  category?: string;
  model3D?: {
    glb?: string;
    obj?: string;
    mtl?: string;
    textures?: string[];
  };
}

interface MaterialOption {
  _id: string;
  name: string;
  type: string;
  thumbnail?: string;
  textureMaps?: {
    DIFF?: string;
    BUMP?: string;
    NM?: string;
    SPEC?: string;
  };
  pbrMaps?: {
    albedo?: string;
    normal?: string;
    roughness?: string;
    metallic?: string;
    ao?: string;
    displacement?: string;
  };
  properties?: Record<string, number | string>;
}

interface ModelProjectForm {
  name: string;
  slug: string;
  templateId: string;
  materialId: string;
  description: string;
  thumbnail: string;
  previewImages: string[];
  fbrMaterial: {
    materialName: string;
    baseProperties: Record<'baseColor', string> & Record<PropertyKey, number>;
    overrideProperties: Partial<Record<'baseColor', string> & Record<PropertyKey, number>>;
    properties: Record<'baseColor', string> & Record<PropertyKey, number>;
    baseTextureMaps: Record<TextureKey, string>;
    overrideTextureMaps: Record<TextureKey, string>;
    textureMaps: Record<TextureKey, string>;
    textureTransform: Record<TransformKey, number>;
  };
  tags: string[];
  isActive: boolean;
  sortOrder: number;
}

const loading = ref(false);
const saving = ref(false);
const showDialog = ref(false);
const editingId = ref('');
const tableData = ref<any[]>([]);
const total = ref(0);
const templateOptions = ref<TemplateOption[]>([]);
const materialOptions = ref<MaterialOption[]>([]);
const router = useRouter();

const queryParams = reactive({
  page: 1,
  limit: 10,
  search: '',
  templateId: undefined as string | undefined,
  isActive: undefined as boolean | undefined
});

const uploading = reactive<Record<string, boolean>>({
  thumbnail: false
});

const defaultForm = (): ModelProjectForm => ({
  name: '',
  slug: '',
  templateId: '',
  materialId: '',
  description: '',
  thumbnail: '',
  previewImages: [],
  fbrMaterial: {
    materialName: '',
    baseProperties: {
      baseColor: '#ffffff',
      roughness: 0.55,
      metalness: 0,
      specularIntensity: 0.22,
      normalScale: 1,
      bumpScale: 0.08,
      displacementScale: 0,
      aoIntensity: 1,
      opacity: 1,
      clearcoat: 0,
      clearcoatRoughness: 0.25,
      sheen: 0,
      sheenRoughness: 0.72,
      transmission: 0,
      envMapIntensity: 1
    },
    overrideProperties: {},
    properties: {
      baseColor: '#ffffff',
      roughness: 0.55,
      metalness: 0,
      specularIntensity: 0.22,
      normalScale: 1,
      bumpScale: 0.08,
      displacementScale: 0,
      aoIntensity: 1,
      opacity: 1,
      clearcoat: 0,
      clearcoatRoughness: 0.25,
      sheen: 0,
      sheenRoughness: 0.72,
      transmission: 0,
      envMapIntensity: 1
    },
    baseTextureMaps: {
      baseColor: '',
      normal: '',
      roughness: '',
      metalness: '',
      ao: '',
      displacement: '',
      bump: '',
      alpha: ''
    },
    overrideTextureMaps: {
      baseColor: '',
      normal: '',
      roughness: '',
      metalness: '',
      ao: '',
      displacement: '',
      bump: '',
      alpha: ''
    },
    textureMaps: {
      baseColor: '',
      normal: '',
      roughness: '',
      metalness: '',
      ao: '',
      displacement: '',
      bump: '',
      alpha: ''
    },
    textureTransform: {
      repeatX: 1,
      repeatY: 1,
      offsetX: 0,
      offsetY: 0,
      rotation: 0
    }
  },
  tags: [],
  isActive: true,
  sortOrder: 0
});

const form = reactive<ModelProjectForm>(defaultForm());

const selectedTemplate = computed(() => templateOptions.value.find((item) => item._id === form.templateId));

const getFilename = (url: string) => url.split('/').pop() || url;

const slugify = (value: string) => value
  .toLowerCase()
  .trim()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '');

const syncSlugFromName = () => {
  if (!form.slug && form.name) {
    form.slug = slugify(form.name);
  }
};

const getTemplateId = (value: any) => typeof value === 'string' ? value : value?._id || '';

const getTemplateName = (value: any) => {
  if (!value) return '-';
  if (typeof value === 'object') return value.name || value.slug || value._id || '-';
  return templateOptions.value.find((item) => item._id === value)?.name || value;
};

const getMaterialId = (value: any) => typeof value === 'string' ? value : value?._id || '';

const countTextureMaps = (maps?: Record<string, string>) => {
  if (!maps) return 0;
  return Object.values(maps).filter(Boolean).length;
};

const formatNumber = (value: unknown) => {
  const next = Number(value);
  return Number.isFinite(next) ? next.toFixed(2) : '-';
};

const formatDate = (value?: string) => {
  if (!value) return '-';
  return new Date(value).toLocaleString('zh-CN', { hour12: false });
};

const assignForm = (next: ModelProjectForm) => {
  Object.assign(form, next);
};

const fetchData = async () => {
  loading.value = true;
  try {
    const res: any = await modelProjectApi.getList(queryParams);
    tableData.value = res.modelProjects || [];
    total.value = res.total || res.pagination?.total || 0;
  } catch {
    tableData.value = [];
    total.value = 0;
  } finally {
    loading.value = false;
  }
};

const fetchTemplateOptions = async () => {
  try {
    const res: any = await templateApi.getList({ page: 1, limit: 500, sortBy: 'sortOrder', order: 'asc' });
    templateOptions.value = res.templates || [];
  } catch {
    templateOptions.value = [];
  }
};

const fetchMaterialOptions = async () => {
  try {
    const res: any = await materialApi.getList({ page: 1, limit: 500, sortBy: 'sortOrder', order: 'asc' });
    materialOptions.value = res.materials || [];
  } catch {
    materialOptions.value = [];
  }
};

const handleUpload = async (file: File, field: 'thumbnail' | TextureKey) => {
  uploading[field] = true;
  try {
    const res: any = await uploadApi.single(file);
    if (field === 'thumbnail') {
      form.thumbnail = res.url;
    } else {
      form.fbrMaterial.textureMaps[field] = res.url;
    }
    ElMessage.success('上传成功');
  } catch {
    ElMessage.error('上传失败');
  } finally {
    uploading[field] = false;
  }
  return false;
};

const applyMaterialPreset = (material: MaterialOption) => {
  form.fbrMaterial.materialName = material.name;
  form.thumbnail = form.thumbnail || material.thumbnail || '';
  form.fbrMaterial.baseTextureMaps.baseColor = material.pbrMaps?.albedo || material.textureMaps?.DIFF || '';
  form.fbrMaterial.baseTextureMaps.normal = material.pbrMaps?.normal || material.textureMaps?.NM || '';
  form.fbrMaterial.baseTextureMaps.roughness = material.pbrMaps?.roughness || material.textureMaps?.SPEC || '';
  form.fbrMaterial.baseTextureMaps.metalness = material.pbrMaps?.metallic || '';
  form.fbrMaterial.baseTextureMaps.ao = material.pbrMaps?.ao || '';
  form.fbrMaterial.baseTextureMaps.displacement = material.pbrMaps?.displacement || material.textureMaps?.BUMP || '';
  form.fbrMaterial.baseTextureMaps.bump = material.textureMaps?.BUMP || '';
  form.fbrMaterial.baseTextureMaps.alpha = '';
  form.fbrMaterial.overrideTextureMaps = { ...defaultForm().fbrMaterial.overrideTextureMaps };
  form.fbrMaterial.textureMaps = { ...form.fbrMaterial.baseTextureMaps };

  if (material.properties) {
    const properties = material.properties;
    form.fbrMaterial.baseProperties.baseColor = String(properties.baseColor || form.fbrMaterial.baseProperties.baseColor);
    form.fbrMaterial.baseProperties.roughness = Number(properties.roughness ?? form.fbrMaterial.baseProperties.roughness);
    form.fbrMaterial.baseProperties.metalness = Number(properties.metalness ?? form.fbrMaterial.baseProperties.metalness);
    form.fbrMaterial.baseProperties.specularIntensity = Number(properties.specularIntensity ?? form.fbrMaterial.baseProperties.specularIntensity);
    form.fbrMaterial.baseProperties.normalScale = Number(properties.normalScale ?? form.fbrMaterial.baseProperties.normalScale);
    form.fbrMaterial.baseProperties.bumpScale = Number(properties.bumpScale ?? form.fbrMaterial.baseProperties.bumpScale);
    form.fbrMaterial.baseProperties.displacementScale = Number(properties.displacementScale ?? form.fbrMaterial.baseProperties.displacementScale);
    form.fbrMaterial.baseProperties.aoIntensity = Number(properties.aoIntensity ?? form.fbrMaterial.baseProperties.aoIntensity);
    form.fbrMaterial.baseProperties.opacity = Number(properties.opacity ?? (1 - Number(properties.transparency ?? 0)));
    form.fbrMaterial.baseProperties.clearcoat = Number(properties.clearcoat ?? form.fbrMaterial.baseProperties.clearcoat);
    form.fbrMaterial.baseProperties.clearcoatRoughness = Number(properties.clearcoatRoughness ?? form.fbrMaterial.baseProperties.clearcoatRoughness);
    form.fbrMaterial.baseProperties.sheen = Number(properties.sheen ?? form.fbrMaterial.baseProperties.sheen);
    form.fbrMaterial.baseProperties.sheenRoughness = Number(properties.sheenRoughness ?? form.fbrMaterial.baseProperties.sheenRoughness);
    form.fbrMaterial.baseProperties.transmission = Number(properties.transmission ?? form.fbrMaterial.baseProperties.transmission);
    form.fbrMaterial.baseProperties.envMapIntensity = Number(properties.envMapIntensity ?? form.fbrMaterial.baseProperties.envMapIntensity);
    form.fbrMaterial.overrideProperties = {};
    form.fbrMaterial.properties = { ...form.fbrMaterial.baseProperties };
  }
};

const handleMaterialChange = (id: string) => {
  const material = materialOptions.value.find((item) => item._id === id);
  if (material) applyMaterialPreset(material);
};

const openCreate = () => {
  editingId.value = '';
  assignForm(defaultForm());
  showDialog.value = true;
};

const handleEdit = (row: any) => {
  editingId.value = row._id;
  const next = defaultForm();
  assignForm({
    ...next,
    name: row.name || '',
    slug: row.slug || '',
    templateId: getTemplateId(row.templateId),
    materialId: getMaterialId(row.materialId),
    description: row.description || '',
    thumbnail: row.thumbnail || '',
    previewImages: Array.isArray(row.previewImages) ? row.previewImages : [],
    fbrMaterial: {
      materialName: row.fbrMaterial?.materialName || '',
      baseProperties: {
        ...next.fbrMaterial.baseProperties,
        ...(row.fbrMaterial?.baseProperties || {})
      },
      overrideProperties: {
        ...(row.fbrMaterial?.overrideProperties || {})
      },
      properties: {
        ...next.fbrMaterial.properties,
        ...(row.fbrMaterial?.properties || {})
      },
      baseTextureMaps: {
        ...next.fbrMaterial.baseTextureMaps,
        ...(row.fbrMaterial?.baseTextureMaps || {})
      },
      overrideTextureMaps: {
        ...next.fbrMaterial.overrideTextureMaps,
        ...(row.fbrMaterial?.overrideTextureMaps || {})
      },
      textureMaps: {
        ...next.fbrMaterial.textureMaps,
        ...(row.fbrMaterial?.textureMaps || {})
      },
      textureTransform: {
        ...next.fbrMaterial.textureTransform,
        ...(row.fbrMaterial?.textureTransform || {})
      }
    },
    tags: Array.isArray(row.tags) ? row.tags : [],
    isActive: row.isActive !== false,
    sortOrder: row.sortOrder || 0
  });
  showDialog.value = true;
};

const buildPayload = () => ({
  ...form,
  materialId: form.materialId || undefined,
  name: form.name.trim(),
  description: form.description.trim(),
  fbrMaterial: {
    ...form.fbrMaterial,
    materialName: form.fbrMaterial.materialName.trim()
  },
  tags: form.tags.map((item) => item.trim()).filter(Boolean),
  previewImages: form.previewImages.map((item) => item.trim()).filter(Boolean)
});

const handleSave = async () => {
  if (!form.name.trim() || !form.templateId) {
    ElMessage.warning('请填写项目名称并选择 Template');
    return;
  }

  saving.value = true;
  try {
    const payload = buildPayload();
    if (editingId.value) {
      await modelProjectApi.update(editingId.value, payload);
      ElMessage.success('模型项目已更新');
    } else {
      await modelProjectApi.create(payload);
      ElMessage.success('模型项目已创建');
    }
    showDialog.value = false;
    fetchData();
  } catch {
    ElMessage.error('保存失败');
  } finally {
    saving.value = false;
  }
};

const handleStatusChange = async (row: any) => {
  try {
    await modelProjectApi.updateStatus(row._id, row.isActive);
    ElMessage.success('状态已更新');
  } catch {
    row.isActive = !row.isActive;
  }
};

const handleDelete = async (row: any) => {
  try {
    await modelProjectApi.delete(row._id);
    ElMessage.success('模型项目已删除');
    fetchData();
  } catch {}
};

const openParameterEditor = (row: any) => {
  const target = router.resolve({ name: 'ModelProjectMaterialEditor', params: { id: row._id } });
  window.open(target.href, '_blank', 'noopener,noreferrer');
};

onMounted(() => {
  fetchData();
  fetchTemplateOptions();
  fetchMaterialOptions();
});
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
  flex-wrap: wrap;
  justify-content: flex-end;
}

.table-thumb {
  width: 52px;
  height: 52px;
  border-radius: 6px;
  background: #f5f7fa;
}

.image-slot {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #a8abb2;
  background: #f5f7fa;
}

.empty-text {
  color: #a8abb2;
  font-size: 13px;
}

.metric-stack {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  color: #606266;
  font-size: 12px;
}

.option-meta {
  float: right;
  color: #909399;
  font-size: 12px;
  margin-left: 16px;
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
  max-width: 220px;
  max-height: 140px;
  border-radius: 6px;
  object-fit: cover;
  background: #f5f7fa;
}

.inline-controls,
.color-row,
.texture-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.upload-filename {
  max-width: 220px;
  color: #67c23a;
  font-size: 13px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
