<template>
  <div class="templates-container">
    <el-card>
      <div class="toolbar" style="margin-bottom: 20px; display: flex; justify-content: space-between;">
        <div>
          <el-input v-model="queryParams.search" placeholder="搜索模板名称" style="width: 200px" @keyup.enter="fetchData" />
          <el-select v-model="queryParams.category" placeholder="分类" style="width: 140px; margin-left: 10px" clearable>
            <el-option v-for="cat in categories" :key="cat._id || cat.slug" :label="cat.name" :value="cat.slug" />
          </el-select>
          <el-select v-model="queryParams.isActive" placeholder="状态" style="width: 120px; margin-left: 10px" clearable>
            <el-option label="已上架" :value="true" />
            <el-option label="未上架" :value="false" />
          </el-select>
          <el-button type="primary" style="margin-left: 10px" @click="fetchData">搜索</el-button>
        </div>
        <el-button type="primary" @click="openCreate">+ 新增模板</el-button>
      </div>

      <el-table :data="tableData" style="width: 100%" v-loading="loading">
        <el-table-column prop="_id" label="ID" width="220" show-overflow-tooltip />
        <el-table-column label="缩略图" width="80">
          <template #default="scope">
            <el-image v-if="scope.row.thumbnail" :src="scope.row.thumbnail" style="width:48px;height:48px;border-radius:4px;" fit="cover" />
            <span v-else style="color:#ccc">无</span>
          </template>
        </el-table-column>
        <el-table-column prop="name" label="模板名称" min-width="160" />
        <el-table-column label="分类" width="120">
          <template #default="scope">
            <span>{{ getCategoryLabel(scope.row.category) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="isPro" label="类型" width="80">
          <template #default="scope">
            <el-tag :type="scope.row.isPro ? 'warning' : 'info'" size="small">{{ scope.row.isPro ? 'Pro' : '免费' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="isActive" label="状态" width="100">
          <template #default="scope">
            <el-switch v-model="scope.row.isActive" @change="handleStatusChange(scope.row)" />
          </template>
        </el-table-column>
        <el-table-column label="SEO搭建" width="120">
          <template #default="scope">
            <el-tag
              :type="scope.row.seoBuilder?.status === 'published' ? 'success' : (hasSeoSections(scope.row) ? 'warning' : 'info')"
              size="small"
            >
              {{ scope.row.seoBuilder?.status === 'published' ? '已发布' : (hasSeoSections(scope.row) ? '草稿' : '未搭建') }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="静态重建" width="120">
          <template #default="scope">
            <el-tag :type="getBuildTagType(scope.row)" size="small">
              {{ getBuildLabel(scope.row) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="scope">
            <el-button link type="primary" size="small" @click="handleEdit(scope.row)">编辑</el-button>
            <el-button link type="success" size="small" @click="openSeoBuilder(scope.row)">SEO搭建</el-button>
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

    <!-- 新增/编辑模板弹窗 -->
    <el-dialog
      v-model="showDialog"
      :title="editingId ? '编辑模板' : '新增模板'"
      width="860px"
      :close-on-click-modal="false"
      destroy-on-close
    >
      <el-form :model="form" label-width="100px" label-position="left">
        <el-tabs v-model="activeTab">
          <!-- 基本信息 -->
          <el-tab-pane label="基本信息" name="basic">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="模板名称" required>
                  <el-input v-model="form.name" placeholder="请输入模板名称" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="Slug" required>
                  <el-input v-model="form.slug" placeholder="url-friendly-name" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-form-item label="描述">
              <el-input v-model="form.description" type="textarea" :rows="3" placeholder="模板描述" />
            </el-form-item>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="分类" required>
                  <el-select v-model="form.category" placeholder="选择或输入分类" allow-create filterable style="width:100%">
                    <el-option v-for="cat in categories" :key="cat._id || cat.slug" :label="cat.name" :value="cat.slug" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="子分类">
                  <el-input v-model="form.subcategory" placeholder="子分类" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="8">
                <el-form-item label="状态">
                  <el-switch v-model="form.isActive" active-text="上架" inactive-text="下架" />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="Pro模板">
                  <el-switch v-model="form.isPro" />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="新模板">
                  <el-switch v-model="form.isNewTemplate" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="排序权重">
                  <el-input-number v-model="form.sortOrder" :min="0" style="width:100%" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-form-item label="标签">
              <el-select v-model="form.tags" multiple allow-create filterable placeholder="输入标签后回车" style="width:100%">
                <el-option v-for="t in form.tags" :key="t" :label="t" :value="t" />
              </el-select>
            </el-form-item>
          </el-tab-pane>

          <!-- 文件上传 -->
          <el-tab-pane label="文件资源" name="files">
            <el-form-item label="预览图">
              <div class="upload-area">
                <el-upload
                  :show-file-list="false"
                  :before-upload="(f: File) => handleUpload(f, 'thumbnail')"
                  accept=".png,.jpg,.jpeg,.webp"
                >
                  <div class="upload-preview" v-if="form.thumbnail">
                    <img :src="form.thumbnail" style="max-height:120px;border-radius:6px;" />
                    <el-button size="small" type="danger" style="margin-top:6px" @click.stop="form.thumbnail = ''">移除</el-button>
                  </div>
                  <el-button v-else :loading="uploading.thumbnail">
                    {{ uploading.thumbnail ? '上传中...' : '上传预览图' }}
                  </el-button>
                </el-upload>
              </div>
            </el-form-item>

            <el-form-item label="GLB 模型">
              <div style="display:flex;align-items:center;gap:12px;">
                <el-upload
                  :show-file-list="false"
                  :before-upload="(f: File) => handleUpload(f, 'glb')"
                  accept=".glb,.obj"
                >
                  <el-button :loading="uploading.glb">
                    {{ uploading.glb ? '上传中...' : '上传 GLB/OBJ' }}
                  </el-button>
                </el-upload>
                <span v-if="form.model3D.glb" style="color:#67c23a;font-size:13px;">✓ {{ getFilename(form.model3D.glb) }}</span>
                <el-button v-if="form.model3D.glb" link type="danger" @click="form.model3D.glb = ''">移除</el-button>
              </div>
            </el-form-item>

            <el-form-item label="SVG 画布">
              <div style="display:flex;align-items:center;gap:12px;">
                <el-upload
                  :show-file-list="false"
                  :before-upload="(f: File) => handleUpload(f, 'svg')"
                  accept=".svg"
                >
                  <el-button :loading="uploading.svg">
                    {{ uploading.svg ? '上传中...' : '上传 SVG' }}
                  </el-button>
                </el-upload>
                <span v-if="form.pattern2D.svg" style="color:#67c23a;font-size:13px;">✓ {{ getFilename(form.pattern2D.svg) }}</span>
                <el-button v-if="form.pattern2D.svg" link type="danger" @click="form.pattern2D.svg = ''">移除</el-button>
              </div>
            </el-form-item>

            <el-form-item label="MD 文档">
              <div style="display:flex;align-items:center;gap:12px;">
                <el-upload
                  :show-file-list="false"
                  :before-upload="(f: File) => handleUpload(f, 'md')"
                  accept=".md"
                >
                  <el-button :loading="uploading.md">
                    {{ uploading.md ? '上传中...' : '上传 MD 文件' }}
                  </el-button>
                </el-upload>
                <span v-if="form.mdContent" style="color:#67c23a;font-size:13px;">✓ 已上传</span>
                <el-button v-if="form.mdContent" link type="danger" @click="form.mdContent = ''">移除</el-button>
              </div>
            </el-form-item>
          </el-tab-pane>

          <!-- 画布设置 -->
          <el-tab-pane label="画布设置" name="canvas">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="画布宽度">
                  <el-input-number v-model="form.pattern2D.width" :min="100" :max="10000" style="width:100%" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="画布高度">
                  <el-input-number v-model="form.pattern2D.height" :min="100" :max="10000" style="width:100%" />
                </el-form-item>
              </el-col>
            </el-row>
          </el-tab-pane>

          <el-tab-pane label="详情配置" name="details">
            <el-form-item label="功能亮点">
              <div class="array-editor">
                <div v-for="(feature, index) in form.featureList" :key="`feature-${index}`" class="array-row">
                  <el-input v-model="form.featureList[index]" placeholder="例如：Real-time 3D Preview" />
                  <el-button link type="danger" @click="removeFeature(index)">删除</el-button>
                </div>
                <el-button type="primary" plain @click="addFeature">+ 添加功能亮点</el-button>
              </div>
            </el-form-item>

            <el-form-item label="规格参数">
              <div class="array-editor">
                <div
                  v-for="(spec, index) in form.specifications"
                  :key="`spec-${index}`"
                  class="spec-row"
                >
                  <el-input v-model="spec.label" placeholder="字段名，例如：File Format" />
                  <el-input v-model="spec.value" placeholder="字段值，例如：OBJ, GLB, SVG" />
                  <el-button link type="danger" @click="removeSpecification(index)">删除</el-button>
                </div>
                <el-button type="primary" plain @click="addSpecification">+ 添加规格参数</el-button>
              </div>
            </el-form-item>
          </el-tab-pane>

          <!-- SEO -->
          <el-tab-pane label="SEO" name="seo">
            <el-form-item label="SEO 标题">
              <el-input v-model="form.seo.title" placeholder="页面标题（建议60字以内）" />
            </el-form-item>
            <el-form-item label="SEO 描述">
              <el-input v-model="form.seo.description" type="textarea" :rows="3" placeholder="页面描述（建议160字以内）" />
            </el-form-item>
            <el-form-item label="关键词">
              <el-select v-model="form.seo.keywords" multiple allow-create filterable placeholder="输入关键词后回车" style="width:100%">
                <el-option v-for="k in form.seo.keywords" :key="k" :label="k" :value="k" />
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
import { useRouter } from 'vue-router';
import { templateApi, categoryApi, uploadApi } from '@/api';
import { ElMessage } from 'element-plus';

interface CategoryOption {
  _id: string;
  name: string;
  slug: string;
  isActive?: boolean;
}

const loading = ref(false);
const router = useRouter();
const saving = ref(false);
const tableData = ref<any[]>([]);
const total = ref(0);
const categories = ref<CategoryOption[]>([]);
const showDialog = ref(false);
const editingId = ref('');
const activeTab = ref('basic');

const queryParams = reactive({
  page: 1,
  limit: 10,
  search: '',
  category: undefined as string | undefined,
  isActive: undefined as boolean | undefined
});

const uploading = reactive({ thumbnail: false, glb: false, svg: false, md: false });

const defaultForm = () => ({
  name: '',
  slug: '',
  description: '',
  category: '',
  subcategory: '',
  thumbnail: '',
  isPro: false,
  isNewTemplate: false,
  isActive: true,
  sortOrder: 0,
  tags: [] as string[],
  model3D: { glb: '', obj: '', mtl: '', textures: [] as string[] },
  pattern2D: { svg: '', width: 1000, height: 1000, pieces: [] as any[] },
  mdContent: '',
  featureList: [] as string[],
  specifications: [] as Array<{ label: string; value: string }>,
  seo: { title: '', description: '', keywords: [] as string[] }
});

const form = reactive(defaultForm());

const getFilename = (url: string) => url.split('/').pop() || url;
const getCategoryLabel = (value: string) => {
  if (!value) return '';
  return categories.value.find((item) => item.slug === value)?.name || value;
};

const hasSeoSections = (row: any) =>
  Boolean(row?.seoBuilder?.topSections?.length || row?.seoBuilder?.bottomSections?.length);

const getBuildLabel = (row: any) => {
  const status = row?.seoBuilder?.lastBuildStatus;
  if (status === 'success') return '成功';
  if (status === 'failed') return '失败';
  return '未触发';
};

const getBuildTagType = (row: any) => {
  const status = row?.seoBuilder?.lastBuildStatus;
  if (status === 'success') return 'success';
  if (status === 'failed') return 'danger';
  return 'info';
};

const handleUpload = async (file: File, field: 'thumbnail' | 'glb' | 'svg' | 'md') => {
  uploading[field] = true;
  try {
    const res: any = await uploadApi.single(file);
    if (field === 'thumbnail') form.thumbnail = res.url;
    else if (field === 'glb') form.model3D.glb = res.url;
    else if (field === 'svg') form.pattern2D.svg = res.url;
    else if (field === 'md') form.mdContent = res.url;
    ElMessage.success('上传成功');
  } catch {
    ElMessage.error('上传失败');
  } finally {
    uploading[field] = false;
  }
  return false; // 阻止 el-upload 默认行为
};

const openCreate = () => {
  editingId.value = '';
  activeTab.value = 'basic';
  Object.assign(form, defaultForm());
  showDialog.value = true;
};

const handleEdit = (row: any) => {
  editingId.value = row._id;
  activeTab.value = 'basic';
  Object.assign(form, {
    name: row.name || '',
    slug: row.slug || '',
    description: row.description || '',
    category: row.category || '',
    subcategory: row.subcategory || '',
    thumbnail: row.thumbnail || '',
    isPro: row.isPro || false,
    isNewTemplate: row.isNewTemplate || false,
    isActive: row.isActive !== false,
    sortOrder: row.sortOrder || 0,
    tags: row.tags || [],
    model3D: { glb: row.model3D?.glb || '', obj: row.model3D?.obj || '', mtl: row.model3D?.mtl || '', textures: row.model3D?.textures || [] },
    pattern2D: { svg: row.pattern2D?.svg || '', width: row.pattern2D?.width || 1000, height: row.pattern2D?.height || 1000, pieces: row.pattern2D?.pieces || [] },
    mdContent: row.mdContent || '',
    featureList: row.featureList || [],
    specifications: (row.specifications || []).map((item: any) => ({ label: item.label || '', value: item.value || '' })),
    seo: { title: row.seo?.title || '', description: row.seo?.description || '', keywords: row.seo?.keywords || [] }
  });
  showDialog.value = true;
};

const addFeature = () => {
  form.featureList.push('');
};

const removeFeature = (index: number) => {
  form.featureList.splice(index, 1);
};

const addSpecification = () => {
  form.specifications.push({ label: '', value: '' });
};

const removeSpecification = (index: number) => {
  form.specifications.splice(index, 1);
};

const handleSave = async () => {
  if (!form.name || !form.slug || !form.category) {
    ElMessage.warning('请填写模板名称、Slug 和分类');
    activeTab.value = 'basic';
    return;
  }
  saving.value = true;
  try {
    const payload = {
      ...form,
      featureList: form.featureList.map((item) => item.trim()).filter(Boolean),
      specifications: form.specifications
        .map((item) => ({ label: item.label.trim(), value: item.value.trim() }))
        .filter((item) => item.label && item.value)
    };
    if (editingId.value) {
      await templateApi.update(editingId.value, payload);
      ElMessage.success('更新成功');
    } else {
      await templateApi.create(payload);
      ElMessage.success('创建成功');
    }
    showDialog.value = false;
    fetchData();
  } catch {
    ElMessage.error('操作失败');
  } finally {
    saving.value = false;
  }
};

const fetchData = async () => {
  loading.value = true;
  try {
    const res: any = await templateApi.getList(queryParams);
    tableData.value = res.templates || [];
    total.value = res.total || 0;
  } catch {
    tableData.value = [];
    total.value = 0;
  } finally {
    loading.value = false;
  }
};

const fetchCategories = async () => {
  try {
    const res: any = await categoryApi.getList();
    categories.value = (res.categories || []).filter((item: CategoryOption) => item.isActive !== false);
  } catch {
    categories.value = [];
  }
};

const handleStatusChange = async (row: any) => {
  try {
    await templateApi.updateStatus(row._id, row.isActive);
    ElMessage.success('状态更新成功');
  } catch {
    row.isActive = !row.isActive;
  }
};

const handleDelete = async (row: any) => {
  try {
    await templateApi.delete(row._id);
    ElMessage.success('删除成功');
    fetchData();
  } catch {}
};

const openSeoBuilder = (row: any) => {
  window.open(`/templates/${row._id}/seo-builder`, '_blank', 'noopener,noreferrer');
};

onMounted(() => {
  fetchData();
  fetchCategories();
});
</script>

<style scoped>
.upload-area {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.upload-preview {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}
.array-editor {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
}
.array-row,
.spec-row {
  display: grid;
  gap: 12px;
  align-items: center;
}
.array-row {
  grid-template-columns: minmax(0, 1fr) auto;
}
.spec-row {
  grid-template-columns: minmax(0, 180px) minmax(0, 1fr) auto;
}
</style>
