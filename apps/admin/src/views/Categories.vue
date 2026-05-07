<template>
  <div class="categories-container">
    <el-card>
      <div style="display:flex;justify-content:space-between;margin-bottom:20px;">
        <span style="font-size:16px;font-weight:600;">分类管理</span>
        <el-button type="primary" @click="openCreate">+ 新增分类</el-button>
      </div>

      <el-table :data="tableData" style="width:100%" v-loading="loading">
        <el-table-column label="图标" width="80">
          <template #default="scope">
            <el-image v-if="scope.row.icon" :src="resolveMediaUrl(scope.row.icon)" style="width:40px;height:40px;border-radius:4px;" fit="cover" />
            <span v-else style="color:#ccc">无</span>
          </template>
        </el-table-column>
        <el-table-column prop="name" label="分类名称" min-width="140" />
        <el-table-column prop="slug" label="Slug" width="140" />
        <el-table-column prop="description" label="描述" min-width="180" show-overflow-tooltip />
        <el-table-column prop="sortOrder" label="排序" width="80" />
        <el-table-column prop="isActive" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.isActive ? 'success' : 'info'" size="small">
              {{ scope.row.isActive ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="240" fixed="right">
          <template #default="scope">
            <el-button link type="primary" size="small" @click="handleEdit(scope.row)">编辑</el-button>
            <el-button link type="warning" size="small" @click="openSeoBuilder(scope.row)">SEO搭建</el-button>
            <el-popconfirm title="确定删除该分类吗？" @confirm="handleDelete(scope.row)">
              <template #reference>
                <el-button link type="danger" size="small">删除</el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 新增/编辑弹窗 -->
    <el-dialog v-model="showDialog" :title="editingId ? '编辑分类' : '新增分类'" width="680px" destroy-on-close>
      <el-form :model="form" label-width="100px">
        <el-tabs v-model="activeTab">
          <el-tab-pane label="基本信息" name="basic">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="分类名称" required>
                  <el-input v-model="form.name" placeholder="如：上衣、裤装" @input="autoSlug" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="Slug" required>
                  <el-input v-model="form.slug" placeholder="如：tops、bottoms" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-form-item label="描述">
              <el-input v-model="form.description" type="textarea" :rows="2" placeholder="分类描述" />
            </el-form-item>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="排序">
                  <el-input-number v-model="form.sortOrder" :min="0" style="width:100%" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="状态">
                  <el-switch v-model="form.isActive" active-text="启用" inactive-text="禁用" />
                </el-form-item>
              </el-col>
            </el-row>
          </el-tab-pane>

          <el-tab-pane label="图标/缩略图" name="media">
            <el-form-item label="图标">
              <div style="display:flex;align-items:center;gap:12px;">
                <el-upload
                  :show-file-list="false"
                  :before-upload="(f: File) => handleUpload(f, 'icon')"
                  accept=".png,.jpg,.jpeg,.webp,.svg"
                >
                  <div v-if="form.icon" style="display:flex;flex-direction:column;align-items:flex-start;">
                    <img :src="resolveMediaUrl(form.icon)" style="max-height:80px;border-radius:6px;" />
                    <el-button size="small" type="danger" style="margin-top:6px" @click.stop="form.icon = ''">移除</el-button>
                  </div>
                  <el-button v-else :loading="uploading.icon">
                    {{ uploading.icon ? '上传中...' : '上传图标' }}
                  </el-button>
                </el-upload>
              </div>
            </el-form-item>

            <el-form-item label="缩略图">
              <div style="display:flex;align-items:center;gap:12px;">
                <el-upload
                  :show-file-list="false"
                  :before-upload="(f: File) => handleUpload(f, 'thumbnail')"
                  accept=".png,.jpg,.jpeg,.webp"
                >
                  <div v-if="form.thumbnail" style="display:flex;flex-direction:column;align-items:flex-start;">
                    <img :src="resolveMediaUrl(form.thumbnail)" style="max-height:100px;border-radius:6px;" />
                    <el-button size="small" type="danger" style="margin-top:6px" @click.stop="form.thumbnail = ''">移除</el-button>
                  </div>
                  <el-button v-else :loading="uploading.thumbnail">
                    {{ uploading.thumbnail ? '上传中...' : '上传缩略图' }}
                  </el-button>
                </el-upload>
              </div>
            </el-form-item>
          </el-tab-pane>

          <el-tab-pane label="SEO" name="seo">
            <el-form-item label="SEO 标题">
              <el-input v-model="form.seo.title" placeholder="页面标题（建议60字以内）" />
            </el-form-item>
            <el-form-item label="SEO 描述">
              <el-input v-model="form.seo.description" type="textarea" :rows="3" placeholder="页面描述（建议160字以内）" />
            </el-form-item>
            <el-form-item label="SEO 图片">
              <div style="display:flex;align-items:center;gap:12px;width:100%;">
                <el-input v-model="form.seo.image" placeholder="SEO 头图地址" />
                <el-upload
                  :show-file-list="false"
                  :before-upload="(f: File) => handleUpload(f, 'seoImage')"
                  accept=".png,.jpg,.jpeg,.webp"
                >
                  <el-button :loading="uploading.seoImage">
                    {{ uploading.seoImage ? '上传中...' : '上传图片' }}
                  </el-button>
                </el-upload>
              </div>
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
import { categoryApi, uploadApi } from '@/api';
import { ElMessage } from 'element-plus';

const loading = ref(false);
const saving = ref(false);
const showDialog = ref(false);
const editingId = ref('');
const activeTab = ref('basic');
const tableData = ref<any[]>([]);

const uploading = reactive({ icon: false, thumbnail: false, seoImage: false });
const apiOrigin = (import.meta.env.VITE_API_TARGET || window.location.origin).replace(/\/$/, '');

const defaultForm = () => ({
  name: '',
  slug: '',
  description: '',
  icon: '',
  thumbnail: '',
  sortOrder: 0,
  isActive: true,
  seo: { title: '', description: '', image: '', keywords: [] as string[] }
});

const form = reactive(defaultForm());

const resolveMediaUrl = (url: string) => {
  if (!url) return '';
  if (/^https?:\/\//i.test(url) || url.startsWith('data:')) return url;
  return `${apiOrigin}${url.startsWith('/') ? url : `/${url}`}`;
};

const autoSlug = () => {
  if (!editingId.value) {
    form.slug = form.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
  }
};

const handleUpload = async (file: File, field: 'icon' | 'thumbnail' | 'seoImage') => {
  uploading[field] = true;
  try {
    const res: any = await uploadApi.single(file);
    if (field === 'icon') form.icon = res.url;
    else if (field === 'thumbnail') form.thumbnail = res.url;
    else form.seo.image = res.url;
    ElMessage.success('上传成功');
  } catch {
    ElMessage.error('上传失败');
  } finally {
    uploading[field] = false;
  }
  return false;
};

const fetchData = async () => {
  loading.value = true;
  try {
    const res: any = await categoryApi.getList();
    tableData.value = res.categories || [];
  } catch {
    tableData.value = [];
  } finally {
    loading.value = false;
  }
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
    icon: row.icon || '',
    thumbnail: row.thumbnail || '',
    sortOrder: row.sortOrder || 0,
    isActive: row.isActive !== false,
    seo: {
      title: row.seo?.title || '',
      description: row.seo?.description || '',
      image: row.seo?.image || '',
      keywords: row.seo?.keywords || []
    }
  });
  showDialog.value = true;
};

const handleSave = async () => {
  if (!form.name || !form.slug) {
    ElMessage.warning('请填写分类名称和 Slug');
    activeTab.value = 'basic';
    return;
  }
  saving.value = true;
  try {
    if (editingId.value) {
      await categoryApi.update(editingId.value, form);
      ElMessage.success('更新成功');
    } else {
      await categoryApi.create(form);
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

const handleDelete = async (row: any) => {
  try {
    await categoryApi.delete(row._id);
    ElMessage.success('删除成功');
    fetchData();
  } catch {}
};

const openSeoBuilder = (row: any) => {
  window.open(`/categories/${row._id}/seo-builder`, '_blank');
};

onMounted(fetchData);
</script>
