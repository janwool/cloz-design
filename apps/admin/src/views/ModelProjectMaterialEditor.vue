<template>
  <div class="material-editor-page" v-loading="loading">
    <header class="editor-topbar">
      <div class="topbar-left">
        <button class="icon-button" type="button" title="返回" @click="goBack">
          <el-icon><ArrowLeft /></el-icon>
        </button>
        <div class="project-heading">
          <span class="eyebrow">MODEL MATERIAL</span>
          <strong>{{ form.name || '模型参数编辑' }}</strong>
        </div>
        <span class="status-pill" :class="saveState">{{ saveStateLabel }}</span>
      </div>

      <div class="topbar-actions">
        <el-select v-model="renderSize" size="large" style="width: 132px">
          <el-option label="1024 px" value="1024" />
          <el-option label="1600 px" value="1600" />
          <el-option label="2048 px" value="2048" />
        </el-select>
        <el-button size="large" :loading="rendering" @click="handleRender">渲染封面</el-button>
        <el-button type="primary" size="large" :loading="saving" @click="handleSave">保存</el-button>
      </div>
    </header>

    <main class="editor-shell">
      <aside class="material-panel">
        <div class="panel-title-row">
          <span>材质属性</span>
          <el-color-picker v-model="editableProperties.baseColor" />
        </div>

        <div class="field-block">
          <label>材质名称</label>
          <el-input v-model="form.fbrMaterial.materialName" placeholder="Material name" />
        </div>

        <div class="color-field">
          <span class="color-swatch" :style="{ background: editableProperties.baseColor }"></span>
          <el-input v-model="editableProperties.baseColor" />
        </div>

        <div class="slider-stack">
          <div v-for="field in propertyFields" :key="field.key" class="slider-field">
            <div class="slider-head">
              <span>{{ field.label }}</span>
              <em>{{ formatNumber(editableProperties[field.key]) }}</em>
              <small>基础 {{ formatNumber(form.fbrMaterial.baseProperties[field.key]) }}</small>
            </div>
            <el-slider
              v-model="editableProperties[field.key]"
              :min="field.min"
              :max="field.max"
              :step="field.step"
            />
          </div>
        </div>
      </aside>

      <section class="preview-stage">
        <div class="stage-toolbar">
          <div class="view-modes">
            <button
              v-for="mode in viewModes"
              :key="mode.id"
              type="button"
              :class="{ active: activeView === mode.id }"
              @click="setViewMode(mode.id)"
            >
              {{ mode.label }}
            </button>
          </div>
          <span>{{ modelLabel }}</span>
        </div>

        <div class="viewport">
          <div ref="threeRootRef" class="three-root"></div>
          <div class="gizmo">
            <span class="gizmo-label gizmo-n">N</span>
            <span class="gizmo-label gizmo-s">S</span>
            <span class="gizmo-label gizmo-e">E</span>
            <span class="gizmo-label gizmo-w">W</span>
            <div class="gizmo-inner"></div>
          </div>
          <div class="material-chip">
            <span class="material-dot" :style="{ background: editableProperties.baseColor }"></span>
            <span>{{ form.fbrMaterial.materialName || materialName || 'FBR Material' }}</span>
          </div>
          <div v-if="threeStatus" class="three-status">{{ threeStatus }}</div>
        </div>

        <div class="editor-2d-panel">
          <div class="editor-2d-toolbar">
            <div class="editor-2d-title">
              <strong>2D 贴图编辑</strong>
              <span>{{ form.design2D.width }} x {{ form.design2D.height }}</span>
            </div>
            <div class="editor-2d-actions">
              <button type="button" class="tool-chip" :class="{ active: active2DTool === 'select' }" @click="active2DTool = 'select'">选择</button>
              <button type="button" class="tool-chip" @click="addTextLayer">文字</button>
              <button type="button" class="tool-chip" @click="addShapeLayer('rectangle')">矩形</button>
              <button type="button" class="tool-chip" @click="addShapeLayer('circle')">圆形</button>
              <button type="button" class="tool-chip" @click="triggerDesignImageUpload">图片</button>
              <input ref="designImageInputRef" class="hidden-input" type="file" accept="image/*" @change="handleDesignImageUpload" />
            </div>
          </div>

          <div class="editor-2d-body">
            <div ref="designCanvasWrapRef" class="design-canvas-wrap" @pointerdown.self="clearSelectedLayer">
              <div class="design-stage" :style="designStageStyle">
                <div ref="designSurfaceRef" class="design-surface" :style="designSurfaceStyle" @pointerdown.self="clearSelectedLayer">
                  <img v-if="patternSvgUrl" class="pattern-svg-preview" :src="patternSvgUrl" alt="Pattern SVG" draggable="false" />
                  <div
                    v-for="layer in visibleDesignLayers"
                    :key="layer.id"
                    class="design-layer"
                    :class="[`design-${layer.type}`, { selected: selectedDesignLayerId === layer.id }]"
                    :style="getDesignLayerStyle(layer)"
                    @pointerdown.stop="startDesignLayerDrag(layer, $event)"
                    @dblclick.stop="startTextEditing(layer)"
                  >
                    <img v-if="layer.type === 'image' && layer.data.src" :src="layer.data.src" draggable="false" />
                    <svg v-else-if="layer.type === 'shape'" class="design-shape" :viewBox="`0 0 ${layer.width} ${layer.height}`">
                      <rect
                        v-if="layer.data.shapeType === 'rectangle'"
                        x="0"
                        y="0"
                        :width="layer.width"
                        :height="layer.height"
                        :rx="Math.min(layer.width, layer.height) * (layer.data.radius || 0) * 0.5"
                        :fill="layer.data.fill || '#86d8c8'"
                        :stroke="layer.data.stroke || 'transparent'"
                        :stroke-width="layer.data.strokeWidth || 0"
                      />
                      <ellipse
                        v-else-if="layer.data.shapeType === 'circle'"
                        :cx="layer.width / 2"
                        :cy="layer.height / 2"
                        :rx="layer.width / 2"
                        :ry="layer.height / 2"
                        :fill="layer.data.fill || '#86d8c8'"
                        :stroke="layer.data.stroke || 'transparent'"
                        :stroke-width="layer.data.strokeWidth || 0"
                      />
                    </svg>
                    <div v-else class="design-text" :style="getDesignTextStyle(layer)">
                      <textarea
                        v-if="editingTextLayerId === layer.id"
                        class="design-textarea"
                        :value="editingTextDraft"
                        @pointerdown.stop
                        @input="updateEditingText(layer, ($event.target as HTMLTextAreaElement).value)"
                        @blur="commitTextEditing"
                        @keydown.enter.prevent="commitTextEditing"
                        @keydown.esc.prevent="cancelTextEditing"
                      />
                      <span v-else>{{ layer.data.text || 'CLOZ' }}</span>
                    </div>

                    <template v-if="selectedDesignLayerId === layer.id && editingTextLayerId !== layer.id">
                      <button
                        v-for="handle in resizeHandles"
                        :key="handle.id"
                        class="resize-handle"
                        :class="`resize-handle-${handle.id}`"
                        type="button"
                        :title="handle.label"
                        @pointerdown.stop="startDesignLayerResize(layer, handle.id, $event)"
                      ></button>
                      <button class="rotate-handle" type="button" @pointerdown.stop="startDesignLayerRotate(layer, $event)">↻</button>
                    </template>
                  </div>
                </div>
              </div>
            </div>

            <div class="layer-panel">
              <div class="layer-panel-head">
                <span>图层</span>
                <el-color-picker v-model="form.design2D.background" size="small" />
              </div>

              <div v-if="selectedDesignLayer" class="layer-controls">
                <el-input v-model="selectedDesignLayer.name" size="small" placeholder="图层名称" @input="markDesign2DDirty" />
                <div v-if="selectedDesignLayer.type === 'text'" class="mini-field">
                  <span>颜色</span>
                  <el-color-picker v-model="selectedDesignLayer.color" size="small" @change="markDesign2DDirty" />
                </div>
                <div v-if="selectedDesignLayer.type === 'text'" class="mini-field">
                  <span>字号</span>
                  <el-input-number v-model="selectedDesignLayer.fontSize" size="small" :min="8" :max="220" @change="markDesign2DDirty" />
                </div>
                <div v-if="selectedDesignLayer.type === 'shape'" class="mini-field">
                  <span>填充</span>
                  <el-color-picker v-model="selectedDesignLayer.data.fill" size="small" @change="markDesign2DDirty" />
                </div>
                <div class="mini-field">
                  <span>透明</span>
                  <el-slider v-model="selectedDesignLayer.opacity" :min="0" :max="1" :step="0.01" @change="markDesign2DDirty" />
                </div>
                <el-button size="small" type="danger" plain @click="deleteSelectedLayer">删除图层</el-button>
              </div>

              <div class="layer-list">
                <button
                  v-for="layer in form.design2D.layers"
                  :key="layer.id"
                  type="button"
                  class="layer-list-item"
                  :class="{ active: selectedDesignLayerId === layer.id }"
                  @click="selectedDesignLayerId = layer.id"
                >
                  <span>{{ layer.name || layer.type }}</span>
                  <small>{{ layer.visible ? '显示' : '隐藏' }}</small>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <aside class="texture-panel">
        <div class="panel-title-row">
          <span>贴图编辑</span>
          <el-button size="small" text @click="clearTextureMaps">清空</el-button>
        </div>

        <div class="background-block">
          <div class="transform-title">3D 背景</div>
          <div class="background-grid">
            <button
              v-for="preset in backgroundPresets"
              :key="preset.id"
              type="button"
              class="background-preset"
              :class="{ active: form.studio.preset === preset.id }"
              @click="applyBackgroundPreset(preset)"
            >
              <span class="background-swatch" :style="{ background: preset.preview }"></span>
              <span>{{ preset.label }}</span>
            </button>
          </div>
          <div class="custom-bg-row">
            <el-color-picker
              v-model="form.studio.backgroundColor"
              :disabled="form.studio.backgroundType === 'transparent'"
              @change="handleCustomBackground"
            />
            <el-input
              v-model="form.studio.backgroundColor"
              :disabled="form.studio.backgroundType === 'transparent'"
              @input="handleCustomBackground"
            />
          </div>
        </div>

        <div class="texture-list">
          <div v-for="field in textureFields" :key="field.key" class="texture-row">
            <div class="texture-preview" :style="getTexturePreviewStyle(field.key)">
              <el-icon v-if="!effectiveTextureMaps[field.key]"><Picture /></el-icon>
            </div>
            <div class="texture-meta">
              <strong>{{ field.label }}</strong>
              <span>{{ effectiveTextureMaps[field.key] ? getFilename(effectiveTextureMaps[field.key]) : '未设置' }}</span>
              <small v-if="form.fbrMaterial.baseTextureMaps[field.key]">基础 {{ getFilename(form.fbrMaterial.baseTextureMaps[field.key]) }}</small>
            </div>
            <el-upload
              :show-file-list="false"
              :before-upload="(f: File) => handleTextureUpload(f, field.key)"
              accept=".png,.jpg,.jpeg,.webp"
            >
              <el-button size="small" :loading="uploading[field.key]">上传</el-button>
            </el-upload>
            <el-button
              v-if="form.fbrMaterial.overrideTextureMaps[field.key]"
              size="small"
              text
              type="danger"
              @click="form.fbrMaterial.overrideTextureMaps[field.key] = ''"
            >
              还原
            </el-button>
          </div>
        </div>

        <div class="transform-block">
          <div class="transform-title">贴图变化</div>
          <div v-for="field in transformFields" :key="field.key" class="number-field">
            <span>{{ field.label }}</span>
            <el-input-number
              v-model="form.fbrMaterial.textureTransform[field.key]"
              :min="field.min"
              :max="field.max"
              :step="field.step"
              controls-position="right"
            />
          </div>
        </div>
      </aside>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import {
  ACESFilmicToneMapping,
  Box3,
  BoxGeometry,
  CanvasTexture,
  ClampToEdgeWrapping,
  Color,
  DirectionalLight,
  DoubleSide,
  Group,
  HemisphereLight,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  RepeatWrapping,
  Scene,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  Vector2,
  Vector3,
  WebGLRenderer
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { modelProjectApi, uploadApi } from '@/api';

type TextureKey = 'baseColor' | 'normal' | 'roughness' | 'metalness' | 'ao' | 'displacement' | 'bump' | 'alpha';
type PropertyKey = 'roughness' | 'metalness' | 'specularIntensity' | 'normalScale' | 'bumpScale' | 'displacementScale' | 'aoIntensity' | 'opacity' | 'clearcoat' | 'clearcoatRoughness' | 'sheen' | 'sheenRoughness' | 'transmission' | 'envMapIntensity';
type TransformKey = 'repeatX' | 'repeatY' | 'offsetX' | 'offsetY' | 'rotation';
type ViewMode = 'front' | 'back' | 'side' | 'threeQuarter';
type MaterialProperties = Record<'baseColor', string> & Record<PropertyKey, number>;
type Design2DLayerType = 'image' | 'text' | 'shape';
type Design2DShapeType = 'rectangle' | 'circle';
type ResizeHandleId = 'nw' | 'ne' | 'se' | 'sw';

interface Design2DLayer {
  id: string;
  name: string;
  type: Design2DLayerType;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  opacity: number;
  visible: boolean;
  color: string;
  fontSize: number;
  fontFamily: string;
  data: {
    src?: string;
    text?: string;
    shapeType?: Design2DShapeType;
    fill?: string;
    stroke?: string;
    strokeWidth?: number;
    radius?: number;
  };
}

interface Design2DConfig {
  width: number;
  height: number;
  background: string;
  textureUrl: string;
  textureSignature: string;
  layers: Design2DLayer[];
}

interface TemplateRef {
  _id: string;
  name: string;
  slug?: string;
  thumbnail?: string;
  model3D?: {
    glb?: string;
    obj?: string;
    mtl?: string;
    textures?: string[];
  };
  pattern2D?: {
    svg?: string;
    width?: number;
    height?: number;
  };
}

interface ModelProjectForm {
  name: string;
  templateId: string;
  materialId: string;
  description: string;
  thumbnail: string;
  previewImages: string[];
  fbrMaterial: {
    materialName: string;
    baseProperties: MaterialProperties;
    overrideProperties: Partial<MaterialProperties>;
    properties: MaterialProperties;
    baseTextureMaps: Record<TextureKey, string>;
    overrideTextureMaps: Record<TextureKey, string>;
    textureMaps: Record<TextureKey, string>;
    textureTransform: Record<TransformKey, number>;
  };
  studio: {
    backgroundType: 'solid' | 'transparent';
    backgroundColor: string;
    preset: string;
  };
  design2D: Design2DConfig;
  tags: string[];
  isActive: boolean;
  sortOrder: number;
}

const route = useRoute();
const router = useRouter();
const loading = ref(false);
const saving = ref(false);
const rendering = ref(false);
const saveState = ref<'saved' | 'dirty' | 'saving' | 'error'>('saved');
const activeView = ref<ViewMode>('front');
const renderSize = ref('1600');
const threeRootRef = ref<HTMLDivElement | null>(null);
const designCanvasWrapRef = ref<HTMLDivElement | null>(null);
const designSurfaceRef = ref<HTMLDivElement | null>(null);
const designImageInputRef = ref<HTMLInputElement | null>(null);
const templateRef = ref<TemplateRef | null>(null);
const materialName = ref('');
const threeStatus = ref('');
const active2DTool = ref<'select'>('select');
const selectedDesignLayerId = ref('');
const editingTextLayerId = ref('');
const editingTextDraft = ref('');
const designCanvasViewport = ref({ width: 0, height: 0 });
const apiOrigin = (import.meta.env.VITE_API_TARGET || window.location.origin).replace(/\/$/, '');

const propertyFields = [
  { key: 'roughness', label: 'Roughness', min: 0, max: 1, step: 0.01 },
  { key: 'metalness', label: 'Metalness', min: 0, max: 1, step: 0.01 },
  { key: 'specularIntensity', label: 'Specular', min: 0, max: 1, step: 0.01 },
  { key: 'normalScale', label: 'Normal Scale', min: 0, max: 3, step: 0.01 },
  { key: 'bumpScale', label: 'Bump Scale', min: 0, max: 3, step: 0.01 },
  { key: 'displacementScale', label: 'Displacement', min: 0, max: 3, step: 0.01 },
  { key: 'aoIntensity', label: 'AO Intensity', min: 0, max: 3, step: 0.01 },
  { key: 'opacity', label: 'Opacity', min: 0, max: 1, step: 0.01 },
  { key: 'clearcoat', label: 'Clearcoat', min: 0, max: 1, step: 0.01 },
  { key: 'clearcoatRoughness', label: 'Coat Roughness', min: 0, max: 1, step: 0.01 },
  { key: 'sheen', label: 'Sheen', min: 0, max: 1, step: 0.01 },
  { key: 'sheenRoughness', label: 'Sheen Roughness', min: 0, max: 1, step: 0.01 },
  { key: 'transmission', label: 'Transmission', min: 0, max: 1, step: 0.01 },
  { key: 'envMapIntensity', label: 'Env Intensity', min: 0, max: 3, step: 0.01 }
] as const;

const textureFields = [
  { key: 'baseColor', label: 'Base Color' },
  { key: 'normal', label: 'Normal' },
  { key: 'roughness', label: 'Roughness' },
  { key: 'metalness', label: 'Metalness' },
  { key: 'ao', label: 'AO' },
  { key: 'displacement', label: 'Displacement' },
  { key: 'bump', label: 'Bump' },
  { key: 'alpha', label: 'Alpha' }
] as const;

const transformFields = [
  { key: 'repeatX', label: 'Repeat X', min: 0.01, max: 100, step: 0.1 },
  { key: 'repeatY', label: 'Repeat Y', min: 0.01, max: 100, step: 0.1 },
  { key: 'offsetX', label: 'Offset X', min: -100, max: 100, step: 0.1 },
  { key: 'offsetY', label: 'Offset Y', min: -100, max: 100, step: 0.1 },
  { key: 'rotation', label: 'Rotation', min: -360, max: 360, step: 1 }
] as const;

const backgroundPresets = [
  { id: 'ecommerce-white', label: '纯白', type: 'solid', color: '#ffffff', preview: '#ffffff' },
  { id: 'ecommerce-light-gray', label: '浅灰', type: 'solid', color: '#f5f5f5', preview: '#f5f5f5' },
  { id: 'ecommerce-warm-gray', label: '暖灰', type: 'solid', color: '#eee9e2', preview: '#eee9e2' },
  { id: 'ecommerce-cream', label: '米白', type: 'solid', color: '#f7f2ea', preview: '#f7f2ea' },
  { id: 'ecommerce-cool-gray', label: '冷灰', type: 'solid', color: '#eef1f3', preview: '#eef1f3' },
  { id: 'ecommerce-charcoal', label: '黑底', type: 'solid', color: '#151718', preview: '#151718' },
  { id: 'transparent', label: '透明', type: 'transparent', color: '#ffffff', preview: 'linear-gradient(45deg, #d9dde0 25%, #fff 25%, #fff 50%, #d9dde0 50%, #d9dde0 75%, #fff 75%)' }
] as const;

const viewModes = [
  { id: 'front', label: 'Front' },
  { id: 'back', label: 'Back' },
  { id: 'side', label: 'Side' },
  { id: 'threeQuarter', label: '3/4' }
] as const;

const resizeHandles: Array<{ id: ResizeHandleId; label: string }> = [
  { id: 'nw', label: '左上缩放' },
  { id: 'ne', label: '右上缩放' },
  { id: 'se', label: '右下缩放' },
  { id: 'sw', label: '左下缩放' }
];

const uploading = reactive<Record<TextureKey, boolean>>({
  baseColor: false,
  normal: false,
  roughness: false,
  metalness: false,
  ao: false,
  displacement: false,
  bump: false,
  alpha: false
});

const defaultForm = (): ModelProjectForm => ({
  name: '',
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
  studio: {
    backgroundType: 'solid',
    backgroundColor: '#f5f5f5',
    preset: 'ecommerce-light-gray'
  },
  design2D: {
    width: 1024,
    height: 1024,
    background: '#ffffff',
    textureUrl: '',
    textureSignature: '',
    layers: []
  },
  tags: [],
  isActive: true,
  sortOrder: 0
});

const form = reactive<ModelProjectForm>(defaultForm());
const editableProperties = reactive<MaterialProperties>({ ...defaultForm().fbrMaterial.properties });

const mergeTextureMaps = (baseMaps: Record<TextureKey, string>, overrideMaps: Record<TextureKey, string>) => ({
  ...baseMaps,
  ...Object.fromEntries(Object.entries(overrideMaps).filter(([, value]) => Boolean(value)))
}) as Record<TextureKey, string>;

const effectiveProperties = computed<MaterialProperties>(() => ({
  ...form.fbrMaterial.baseProperties,
  ...form.fbrMaterial.overrideProperties
}));

const effectiveTextureMaps = computed<Record<TextureKey, string>>(() =>
  mergeTextureMaps(form.fbrMaterial.baseTextureMaps, form.fbrMaterial.overrideTextureMaps)
);

const visibleDesignLayers = computed(() => form.design2D.layers.filter((layer) => layer.visible !== false));
const selectedDesignLayer = computed(() =>
  form.design2D.layers.find((layer) => layer.id === selectedDesignLayerId.value) || null
);
const designSurfaceStyle = computed(() => {
  return {
    width: `${form.design2D.width}px`,
    height: `${form.design2D.height}px`,
    background: form.design2D.background || editableProperties.baseColor,
  };
});
const designStageScale = computed(() => {
  const viewportWidth = Math.max(designCanvasViewport.value.width, 1);
  const viewportHeight = Math.max(designCanvasViewport.value.height, 1);
  const targetWidth = Math.max(form.design2D.width, 1);
  const targetHeight = Math.max(form.design2D.height, 1);
  return Math.min((viewportWidth * 0.9) / targetWidth, (viewportHeight * 0.9) / targetHeight, 1);
});
const designStageStyle = computed(() => ({
  transform: `translate(-50%, -50%) scale(${Math.max(designStageScale.value, 0.01)})`
}));

const saveStateLabel = computed(() => {
  if (saveState.value === 'saving') return '保存中';
  if (saveState.value === 'dirty') return '未保存';
  if (saveState.value === 'error') return '保存失败';
  return '已保存';
});

const modelUrl = computed(() => resolveMediaUrl(templateRef.value?.model3D?.glb || templateRef.value?.model3D?.obj || ''));
const modelLabel = computed(() => templateRef.value?.name || '3D Model');
const sceneBackgroundColor = computed(() => form.studio.backgroundColor || '#f5f5f5');
const patternSvgUrl = computed(() => resolveMediaUrl(templateRef.value?.pattern2D?.svg || ''));

let renderer: WebGLRenderer | null = null;
let scene: Scene | null = null;
let camera: PerspectiveCamera | null = null;
let controls: OrbitControls | null = null;
let modelGroup: Group | null = null;
let resizeObserver: ResizeObserver | null = null;
let designCanvasResizeObserver: ResizeObserver | null = null;
let animationFrameId = 0;
let materialApplyVersion = 0;
let studioBackgroundTexture: CanvasTexture | null = null;
let studioBackgroundKey = '';
let designTexture: CanvasTexture | null = null;
let designTextureVersion = 0;
let designRenderTimer: number | undefined;
let designInteraction:
  | {
      mode: 'move' | 'resize' | 'rotate';
      layerId: string;
      pointerId: number;
      startClientX: number;
      startClientY: number;
      startX: number;
      startY: number;
      startWidth: number;
      startHeight: number;
      startFontSize: number;
      startRotation: number;
      centerX: number;
      centerY: number;
      resizeHandle?: ResizeHandleId;
    }
  | null = null;
const modelBoundsCenter = new Vector3();
const modelBoundsSize = new Vector3();
const modelBoundsBox = new Box3();
let modelFitRadius = 2.2;
const textureLoader = new TextureLoader();
const textureCache = new Map<string, Promise<Texture | null>>();

const resolveMediaUrl = (url?: string | null) => {
  if (!url) return '';
  if (/^https?:\/\//i.test(url) || url.startsWith('data:') || url.startsWith('blob:')) return url;
  if (url.startsWith('/uploads/')) return url;
  return `${apiOrigin}${url.startsWith('/') ? url : `/${url}`}`;
};

const getFilename = (url: string) => url.split('/').pop() || url;

const formatNumber = (value: unknown) => {
  const next = Number(value);
  return Number.isFinite(next) ? next.toFixed(2) : '-';
};

const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const getTexturePreviewStyle = (key: TextureKey) => {
  const url = effectiveTextureMaps.value[key];
  return url ? { backgroundImage: `url("${resolveMediaUrl(url)}")` } : {};
};

const materialToTextureMaps = (material: any): Record<TextureKey, string> => ({
  baseColor: material?.pbrMaps?.albedo || material?.textureMaps?.DIFF || '',
  normal: material?.pbrMaps?.normal || material?.textureMaps?.NM || '',
  roughness: material?.pbrMaps?.roughness || material?.textureMaps?.SPEC || '',
  metalness: material?.pbrMaps?.metallic || '',
  ao: material?.pbrMaps?.ao || '',
  displacement: material?.pbrMaps?.displacement || material?.textureMaps?.BUMP || '',
  bump: material?.textureMaps?.BUMP || '',
  alpha: ''
});

const configureTexture = (texture: Texture | null, isColor = false) => {
  if (!texture) return null;
  const transform = form.fbrMaterial.textureTransform;
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(transform.repeatX, transform.repeatY);
  texture.offset.set(transform.offsetX, transform.offsetY);
  texture.center.set(0.5, 0.5);
  texture.rotation = (transform.rotation * Math.PI) / 180;
  texture.colorSpace = isColor ? SRGBColorSpace : texture.colorSpace;
  texture.needsUpdate = true;
  return texture;
};

const loadTextureSafe = async (url?: string, isColor = false) => {
  const resolved = resolveMediaUrl(url || '');
  if (!resolved) return null;
  const cacheKey = `${resolved}|${isColor ? 'color' : 'data'}`;
  if (!textureCache.has(cacheKey)) {
    textureCache.set(cacheKey, textureLoader.loadAsync(resolved).catch(() => null));
  }
  const texture = await textureCache.get(cacheKey)!;
  return configureTexture(texture, isColor);
};

const loadDesignImage = (src: string) => new Promise<HTMLImageElement>((resolve, reject) => {
  const image = new Image();
  image.crossOrigin = 'anonymous';
  image.onload = () => resolve(image);
  image.onerror = reject;
  image.src = src;
});

const getWrappedDesignTextLines = (text: string, width: number, fontSize: number, fontFamily: string) => {
  if (typeof document === 'undefined') {
    return [(text || 'CLOZ').trim() || 'CLOZ'];
  }
  const canvas = textMeasureCanvas || (textMeasureCanvas = document.createElement('canvas'));
  const context = canvas.getContext('2d');
  if (!context) {
    return [(text || 'CLOZ').trim() || 'CLOZ'];
  }

  const content = (text || 'CLOZ').trim() || 'CLOZ';
  const availableWidth = Math.max(width - 24, 40);
  context.font = `700 ${fontSize}px ${fontFamily}`;

  const lines: string[] = [];
  for (const paragraph of content.split('\n')) {
    const words = paragraph.split(/\s+/).filter(Boolean);
    if (!words.length) {
      lines.push('');
      continue;
    }
    let currentLine = '';
    for (const word of words) {
      const nextLine = currentLine ? `${currentLine} ${word}` : word;
      if (context.measureText(nextLine).width <= availableWidth) {
        currentLine = nextLine;
      } else {
        if (currentLine) lines.push(currentLine);
        currentLine = word;
      }
    }
    if (currentLine) lines.push(currentLine);
  }

  return lines.length ? lines : ['CLOZ'];
};

const drawDesignShape = (context: CanvasRenderingContext2D, layer: Design2DLayer) => {
  const shapeType = layer.data.shapeType || 'rectangle';
  const fill = layer.data.fill || '#86d8c8';
  const stroke = layer.data.stroke || 'transparent';
  const strokeWidth = Number(layer.data.strokeWidth) || 0;
  context.beginPath();
  if (shapeType === 'circle') {
    context.ellipse(layer.width / 2, layer.height / 2, layer.width / 2, layer.height / 2, 0, 0, Math.PI * 2);
  } else {
    const radius = Math.min(layer.width, layer.height) * (Number(layer.data.radius) || 0) * 0.5;
    context.roundRect(0, 0, layer.width, layer.height, radius);
  }
  if (fill !== 'transparent') {
    context.fillStyle = fill;
    context.fill();
  }
  if (stroke !== 'transparent' && strokeWidth > 0) {
    context.strokeStyle = stroke;
    context.lineWidth = strokeWidth;
    context.stroke();
  }
};

const renderDesignTexture = async () => {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(Math.round(form.design2D.width), 1);
  canvas.height = Math.max(Math.round(form.design2D.height), 1);
  const context = canvas.getContext('2d');
  if (!context) return null;

  context.fillStyle = form.design2D.background || editableProperties.baseColor || '#ffffff';
  context.fillRect(0, 0, canvas.width, canvas.height);

  for (const layer of visibleDesignLayers.value) {
    context.save();
    context.globalAlpha = layer.opacity;
    context.translate(layer.x + layer.width / 2, layer.y + layer.height / 2);
    context.rotate((layer.rotation * Math.PI) / 180);
    context.translate(-layer.width / 2, -layer.height / 2);

    if (layer.type === 'image' && layer.data.src) {
      try {
        const image = await loadDesignImage(layer.data.src);
        context.drawImage(image, 0, 0, layer.width, layer.height);
      } catch {
        // Keep broken image layers editable without blocking material preview.
      }
    } else if (layer.type === 'shape') {
      drawDesignShape(context, layer);
    } else {
      const fontSize = layer.fontSize || 34;
      const fontFamily = layer.fontFamily || "'Helvetica Neue', Arial, sans-serif";
      const lines = getWrappedDesignTextLines(layer.data.text || 'CLOZ', layer.width, fontSize, fontFamily);
      const lineHeight = Math.max(Math.round(fontSize * 1.25), fontSize + 6);
      const contentHeight = lines.length * lineHeight;
      const startY = Math.max((layer.height - contentHeight) / 2, 0);
      context.fillStyle = layer.color || '#1c2323';
      context.font = `700 ${fontSize}px ${fontFamily}`;
      context.textBaseline = 'top';
      context.textAlign = 'center';
      lines.forEach((line, index) => {
        context.fillText(line || ' ', layer.width / 2, startY + index * lineHeight, Math.max(layer.width - 24, 10));
      });
    }

    context.restore();
  }

  designTexture?.dispose();
  designTexture = new CanvasTexture(canvas);
  designTexture.colorSpace = SRGBColorSpace;
  designTexture.flipY = false;
  designTexture.wrapS = ClampToEdgeWrapping;
  designTexture.wrapT = ClampToEdgeWrapping;
  designTexture.needsUpdate = true;
  return designTexture;
};

const loadMaterialTextures = async () => {
  const maps = effectiveTextureMaps.value;
  const [baseColor, normal, roughness, metalness, ao, displacement, bump, alpha] = await Promise.all([
    loadTextureSafe(maps.baseColor, true),
    loadTextureSafe(maps.normal),
    loadTextureSafe(maps.roughness),
    loadTextureSafe(maps.metalness),
    loadTextureSafe(maps.ao),
    loadTextureSafe(maps.displacement),
    loadTextureSafe(maps.bump),
    loadTextureSafe(maps.alpha)
  ]);

  const designMap = form.design2D.layers.length ? await renderDesignTexture() : null;

  return { baseColor: designMap || baseColor, normal, roughness, metalness, ao, displacement, bump, alpha };
};

const disposeManagedMaterial = (material: unknown) => {
  if (!(material instanceof MeshStandardMaterial) && !(material instanceof MeshPhysicalMaterial)) return;
  if (!material.userData.__clozManaged) return;
  material.dispose();
};

const applyMaterialToModel = async () => {
  if (!modelGroup) return;
  const applyVersion = ++materialApplyVersion;
  const maps = await loadMaterialTextures();
  const properties = editableProperties;
  const baseColor = new Color(properties.baseColor || '#ffffff');
  let meshIndex = 0;

  modelGroup.traverse((child) => {
    if (!(child instanceof Mesh) || applyVersion !== materialApplyVersion) return;

    const originalMaterials = Array.isArray(child.material) ? child.material : [child.material];
    const nextMaterials = originalMaterials.map((sourceMaterial) => {
      if (!sourceMaterial) return sourceMaterial;
      const source = sourceMaterial as MeshStandardMaterial;
      const material = new MeshPhysicalMaterial({
        color: baseColor.clone().offsetHSL(0, 0, meshIndex % 2 ? -0.035 : 0),
        map: maps.baseColor,
        normalMap: maps.normal,
        normalScale: new Vector2(properties.normalScale, properties.normalScale),
        roughnessMap: maps.roughness,
        roughness: properties.roughness,
        metalnessMap: maps.metalness,
        metalness: properties.metalness,
        specularIntensity: properties.specularIntensity,
        aoMap: maps.ao,
        aoMapIntensity: properties.aoIntensity,
        displacementMap: maps.displacement,
        displacementScale: properties.displacementScale,
        bumpMap: maps.bump,
        bumpScale: properties.bumpScale,
        alphaMap: maps.alpha,
        transparent: properties.opacity < 1 || Boolean(maps.alpha) || source.transparent,
        opacity: properties.opacity,
        clearcoat: properties.clearcoat,
        clearcoatRoughness: properties.clearcoatRoughness,
        sheen: properties.sheen,
        sheenRoughness: properties.sheenRoughness,
        transmission: properties.transmission,
        envMapIntensity: properties.envMapIntensity,
        side: source.side ?? DoubleSide
      });
      material.userData.__clozManaged = true;
      material.needsUpdate = true;
      meshIndex += 1;
      return material;
    });

    originalMaterials.forEach(disposeManagedMaterial);
    child.material = Array.isArray(child.material) ? nextMaterials : nextMaterials[0];
    child.castShadow = true;
    child.receiveShadow = true;
  });

  scheduleThreeRender();
};

const buildFallbackModel = () => {
  const fallback = new Group();
  const bodyMaterial = new MeshPhysicalMaterial({ color: new Color(editableProperties.baseColor), roughness: 0.6, side: DoubleSide });

  const body = new Mesh(new BoxGeometry(1.8, 2.4, 0.16, 4, 8, 1), bodyMaterial);
  body.position.set(0, 0.55, 0);
  fallback.add(body);

  const leftSleeve = new Mesh(new BoxGeometry(0.55, 1.18, 0.14, 2, 4, 1), bodyMaterial.clone());
  leftSleeve.position.set(-1.15, 0.88, 0);
  leftSleeve.rotation.z = -0.42;
  fallback.add(leftSleeve);

  const rightSleeve = new Mesh(new BoxGeometry(0.55, 1.18, 0.14, 2, 4, 1), bodyMaterial.clone());
  rightSleeve.position.set(1.15, 0.88, 0);
  rightSleeve.rotation.z = 0.42;
  fallback.add(rightSleeve);

  const neckline = new Mesh(new PlaneGeometry(0.54, 0.2), bodyMaterial.clone());
  neckline.position.set(0, 1.74, 0.09);
  fallback.add(neckline);

  return fallback;
};

const hasRenderableMesh = (root: Group) => {
  let hasMesh = false;
  root.traverse((child) => {
    if (child instanceof Mesh && child.geometry) {
      hasMesh = true;
    }
  });
  return hasMesh;
};

const fitModelToViewport = (root: Group) => {
  modelBoundsBox.setFromObject(root);
  modelBoundsBox.getCenter(modelBoundsCenter);
  modelBoundsBox.getSize(modelBoundsSize);
  root.position.sub(modelBoundsCenter);

  modelBoundsBox.setFromObject(root);
  modelBoundsBox.getCenter(modelBoundsCenter);
  modelBoundsBox.getSize(modelBoundsSize);

  const maxDim = Math.max(modelBoundsSize.x, modelBoundsSize.y, modelBoundsSize.z, 0.1);
  const boxBottom = modelBoundsCenter.y - modelBoundsSize.y / 2;
  root.position.y -= boxBottom;

  modelBoundsBox.setFromObject(root);
  modelBoundsBox.getCenter(modelBoundsCenter);
  modelBoundsBox.getSize(modelBoundsSize);
  modelFitRadius = Math.max(modelBoundsSize.length() * 0.5, maxDim * 0.5, 0.8);

  if (controls) {
    controls.target.copy(modelBoundsCenter);
    controls.minDistance = Math.max(modelFitRadius * 0.72, 0.8);
    controls.maxDistance = Math.max(getCameraFitDistance() * 2.4, controls.minDistance + 1);
    controls.update();
  }
};

const getViewportAspect = () => {
  const width = threeRootRef.value?.clientWidth || renderer?.domElement.clientWidth || 900;
  const height = threeRootRef.value?.clientHeight || renderer?.domElement.clientHeight || 700;
  return width / Math.max(height, 1);
};

const getCameraFitDistance = () => {
  if (!camera) return Math.max(modelFitRadius * 3, 3);
  const verticalFov = (camera.fov * Math.PI) / 180;
  const horizontalFov = 2 * Math.atan(Math.tan(verticalFov / 2) * getViewportAspect());
  const limitingFov = Math.max(Math.min(verticalFov, horizontalFov), 0.1);
  return Math.max((modelFitRadius * 1.18) / Math.sin(limitingFov / 2), 2.6);
};

const setCameraForView = (view: ViewMode) => {
  if (!camera || !controls) return;
  const target = modelBoundsCenter.clone();
  const distance = getCameraFitDistance();
  const directions: Record<ViewMode, Vector3> = {
    front: new Vector3(0, 0, 1),
    back: new Vector3(0, 0, -1),
    side: new Vector3(1, 0, 0.16),
    threeQuarter: new Vector3(0.72, 0.38, 0.82)
  };
  const direction = directions[view].clone().normalize();

  camera.position.copy(target.clone().add(direction.multiplyScalar(distance)));
  camera.near = Math.max(0.01, distance - modelFitRadius * 4);
  camera.far = Math.max(100, distance + modelFitRadius * 4);
  camera.updateProjectionMatrix();
  camera.lookAt(target);
  controls.target.copy(target);
  controls.update();
  scheduleThreeRender();
};

const createStudioBackgroundTexture = (color: string) => {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const baseColor = new Color(color);
  const topColor = baseColor.clone().lerp(new Color('#ffffff'), 0.44).getStyle();
  const middleColor = baseColor.clone().lerp(new Color('#ffffff'), 0.18).getStyle();
  const bottomColor = baseColor.clone().lerp(new Color('#d8dde0'), 0.2).getStyle();

  const vertical = ctx.createLinearGradient(0, 0, 0, canvas.height);
  vertical.addColorStop(0, topColor);
  vertical.addColorStop(0.56, middleColor);
  vertical.addColorStop(1, bottomColor);
  ctx.fillStyle = vertical;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const glow = ctx.createRadialGradient(512, 420, 80, 512, 420, 520);
  glow.addColorStop(0, 'rgba(255, 255, 255, 0.62)');
  glow.addColorStop(0.48, 'rgba(255, 255, 255, 0.24)');
  glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const floorHaze = ctx.createLinearGradient(0, 640, 0, canvas.height);
  floorHaze.addColorStop(0, 'rgba(255, 255, 255, 0)');
  floorHaze.addColorStop(1, 'rgba(255, 255, 255, 0.28)');
  ctx.fillStyle = floorHaze;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
};

const applySceneAtmosphere = () => {
  if (!scene) return;
  scene.fog = null;

  if (form.studio.backgroundType === 'transparent') {
    scene.background = null;
    return;
  }

  const key = sceneBackgroundColor.value;
  if (!studioBackgroundTexture || studioBackgroundKey !== key) {
    studioBackgroundTexture?.dispose();
    studioBackgroundTexture = createStudioBackgroundTexture(key);
    studioBackgroundKey = key;
  }
  scene.background = studioBackgroundTexture || new Color(key);
};

const renderThreeFrame = () => {
  if (!renderer || !scene || !camera) return;
  applySceneAtmosphere();
  renderer.render(scene, camera);
};

const scheduleThreeRender = () => {
  cancelAnimationFrame(animationFrameId);
  animationFrameId = requestAnimationFrame(() => {
    animationFrameId = 0;
    renderThreeFrame();
  });
};

const disposeThree = () => {
  cancelAnimationFrame(animationFrameId);
  controls?.dispose();
  renderer?.dispose();
  studioBackgroundTexture?.dispose();
  if (threeRootRef.value) threeRootRef.value.innerHTML = '';
  renderer = null;
  scene = null;
  camera = null;
  controls = null;
  modelGroup = null;
  studioBackgroundTexture = null;
  studioBackgroundKey = '';
};

const mountThree = async () => {
  if (!threeRootRef.value) return;
  disposeThree();

  const host = threeRootRef.value;
  const width = host.clientWidth || 900;
  const height = host.clientHeight || 700;

  scene = new Scene();
  applySceneAtmosphere();

  camera = new PerspectiveCamera(38, width / height, 0.1, 100);
  renderer = new WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8));
  renderer.setSize(width, height);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  host.appendChild(renderer.domElement);

  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = false;
  controls.enablePan = false;
  controls.maxPolarAngle = Math.PI * 0.72;
  controls.addEventListener('change', scheduleThreeRender);

  scene.add(new HemisphereLight('#ffffff', '#ffffff', 1.18));
  const keyLight = new DirectionalLight('#ffffff', 1.75);
  keyLight.position.set(3.5, 5.2, 6.2);
  keyLight.castShadow = true;
  scene.add(keyLight);
  const rimLight = new DirectionalLight('#ffffff', 0.72);
  rimLight.position.set(-4, 2.2, -3.5);
  scene.add(rimLight);
  applySceneAtmosphere();

  threeStatus.value = '';
  if (modelUrl.value.endsWith('.glb')) {
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
    try {
      const gltfLoader = new GLTFLoader();
      gltfLoader.setDRACOLoader(dracoLoader);
      const gltf = await gltfLoader.loadAsync(modelUrl.value);
      modelGroup = gltf.scene;
      if (!hasRenderableMesh(modelGroup)) {
        threeStatus.value = 'GLB 没有可渲染 Mesh，已使用预览模型';
        modelGroup = buildFallbackModel();
      }
    } catch {
      threeStatus.value = 'GLB 加载失败，已使用预览模型';
      modelGroup = buildFallbackModel();
    } finally {
      dracoLoader.dispose();
    }
  } else {
    threeStatus.value = modelUrl.value ? '当前模型格式暂不支持后台预览，已使用预览模型' : '未配置模型文件，已使用预览模型';
    modelGroup = buildFallbackModel();
  }

  if (modelGroup) {
    scene.add(modelGroup);
    fitModelToViewport(modelGroup);
    await applyMaterialToModel();
  }
  setCameraForView(activeView.value);
};

const resizeThree = () => {
  if (!renderer || !camera || !threeRootRef.value) return;
  const width = threeRootRef.value.clientWidth || 900;
  const height = threeRootRef.value.clientHeight || 700;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
  setCameraForView(activeView.value);
};

const setViewMode = (view: ViewMode) => {
  activeView.value = view;
  setCameraForView(view);
};

let textMeasureCanvas: HTMLCanvasElement | null = null;

const measureDesignTextHeight = (text: string, width: number, fontSize: number, fontFamily: string) => {
  if (typeof document === 'undefined') {
    return Math.max(48, Math.ceil(fontSize * 1.6));
  }

  const canvas = textMeasureCanvas || (textMeasureCanvas = document.createElement('canvas'));
  const context = canvas.getContext('2d');
  if (!context) {
    return Math.max(48, Math.ceil(fontSize * 1.6));
  }

  const content = (text || 'CLOZ').trim() || 'CLOZ';
  const availableWidth = Math.max(width - 24, 40);
  const lineHeight = Math.max(Math.round(fontSize * 1.25), fontSize + 6);
  context.font = `700 ${fontSize}px ${fontFamily}`;

  const paragraphs = content.split('\n');
  let lines = 0;

  for (const paragraph of paragraphs) {
    const words = paragraph.split(/\s+/).filter(Boolean);
    if (!words.length) {
      lines += 1;
      continue;
    }

    let currentLine = '';
    for (const word of words) {
      const nextLine = currentLine ? `${currentLine} ${word}` : word;
      if (context.measureText(nextLine).width <= availableWidth) {
        currentLine = nextLine;
        continue;
      }
      if (currentLine) {
        lines += 1;
      }
      currentLine = word;
      while (context.measureText(currentLine).width > availableWidth && currentLine.length > 1) {
        let sliceLength = currentLine.length - 1;
        while (sliceLength > 1 && context.measureText(currentLine.slice(0, sliceLength)).width > availableWidth) {
          sliceLength -= 1;
        }
        lines += 1;
        currentLine = currentLine.slice(sliceLength);
      }
    }
    if (currentLine) {
      lines += 1;
    }
  }

  return Math.max(48, Math.ceil(lines * lineHeight + 16));
};

const normalizeDesignLayer = (layer: Partial<Design2DLayer> & { type: Design2DLayerType }): Design2DLayer => {
  const rawWidth = Number(layer.width);
  const rawHeight = Number(layer.height);
  const rawX = Number(layer.x);
  const rawY = Number(layer.y);
  const rawRotation = Number(layer.rotation);
  const rawOpacity = Number(layer.opacity);
  const rawFontSize = Number(layer.fontSize);
  const width = clamp(Number.isFinite(rawWidth) ? rawWidth : (layer.type === 'text' ? form.design2D.width * 0.26 : 220), 56, form.design2D.width);
  const fontSize = clamp(Number.isFinite(rawFontSize) ? rawFontSize : Math.max(Math.round(form.design2D.width * 0.045), 26), 12, 120);
  const fontFamily = layer.fontFamily || "'Helvetica Neue', Arial, sans-serif";
  const defaultHeight = layer.type === 'text'
    ? measureDesignTextHeight(layer.data?.text || 'CLOZ', width, fontSize, fontFamily)
    : 220;
  const height = clamp(Number.isFinite(rawHeight) ? rawHeight : defaultHeight, layer.type === 'text' ? 32 : 8, form.design2D.height);
  const defaultX = (form.design2D.width - width) / 2;
  const defaultY = (form.design2D.height - height) / 2;
  const rawStrokeWidth = Number(layer.data?.strokeWidth);
  const rawRadius = Number(layer.data?.radius);
  return {
    id: layer.id || uid(),
    name: layer.name || (layer.type === 'text' ? 'Text Layer' : layer.type === 'image' ? 'Image Layer' : 'Shape Layer'),
    type: layer.type,
    x: clamp(Number.isFinite(rawX) ? rawX : defaultX, 0, Math.max(form.design2D.width - width, 0)),
    y: clamp(Number.isFinite(rawY) ? rawY : defaultY, 0, Math.max(form.design2D.height - height, 0)),
    width,
    height,
    rotation: Number.isFinite(rawRotation) ? rawRotation : 0,
    opacity: clamp(Number.isFinite(rawOpacity) ? rawOpacity : 1, 0, 1),
    visible: layer.visible !== false,
    color: layer.color || '#1c2323',
    fontSize,
    fontFamily,
    data: {
      src: layer.data?.src || '',
      text: layer.data?.text || (layer.type === 'text' ? 'CLOZ' : ''),
      shapeType: layer.data?.shapeType || 'rectangle',
      fill: layer.data?.fill || '#86d8c8',
      stroke: layer.data?.stroke || 'transparent',
      strokeWidth: clamp(Number.isFinite(rawStrokeWidth) ? rawStrokeWidth : 0, 0, 80),
      radius: clamp(Number.isFinite(rawRadius) ? rawRadius : 0.12, 0, 1)
    }
  };
};

const markDesign2DDirty = () => {
  if (loading.value) return;
  designTextureVersion += 1;
  form.design2D.textureSignature = String(designTextureVersion);
  form.fbrMaterial.textureMaps = { ...effectiveTextureMaps.value };
  saveState.value = 'dirty';
  window.clearTimeout(designRenderTimer);
  designRenderTimer = window.setTimeout(() => {
    applyMaterialToModel();
  }, 160);
};

const measureDesignCanvasViewport = () => {
  const rect = designCanvasWrapRef.value?.getBoundingClientRect();
  designCanvasViewport.value = {
    width: rect?.width || 0,
    height: rect?.height || 0
  };
};

const getDesignLayerStyle = (layer: Design2DLayer) => ({
  left: '0px',
  top: '0px',
  width: `${layer.width}px`,
  height: `${layer.height}px`,
  opacity: String(layer.opacity),
  transform: `translate(${layer.x}px, ${layer.y}px) rotate(${layer.rotation}deg)`
});

const getDesignTextStyle = (layer: Design2DLayer) => ({
  color: layer.color || '#1c2323',
  fontFamily: layer.fontFamily || "'Helvetica Neue', Arial, sans-serif",
  fontSize: `${layer.fontSize || 34}px`
});

const clearSelectedLayer = () => {
  if (editingTextLayerId.value) {
    commitTextEditing();
  }
  selectedDesignLayerId.value = '';
};

const addDesignLayer = (layer: Partial<Design2DLayer> & { type: Design2DLayerType }) => {
  const next = normalizeDesignLayer(layer);
  form.design2D.layers.push(next);
  selectedDesignLayerId.value = next.id;
  markDesign2DDirty();
};

const addTextLayer = () => {
  addDesignLayer({
    type: 'text',
    name: 'Text Layer',
    data: { text: 'CLOZ' },
    color: '#1c2323'
  });
};

const addShapeLayer = (shapeType: Design2DShapeType) => {
  addDesignLayer({
    type: 'shape',
    name: shapeType === 'circle' ? 'Circle Layer' : 'Rectangle Layer',
    data: {
      shapeType,
      fill: '#86d8c8',
      stroke: 'transparent',
      strokeWidth: 0,
      radius: shapeType === 'rectangle' ? 0.12 : 0
    }
  });
};

const triggerDesignImageUpload = () => {
  designImageInputRef.value?.click();
};

const handleDesignImageUpload = async (event: Event) => {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  const uploaded: any = await uploadApi.single(file, 'model-designs');
  const src = uploaded.url;
  addDesignLayer({
    type: 'image',
    name: file.name || 'Image Layer',
    data: { src },
    width: form.design2D.width * 0.28,
    height: form.design2D.height * 0.28
  });
  input.value = '';
};

const deleteSelectedLayer = () => {
  if (!selectedDesignLayerId.value) return;
  form.design2D.layers = form.design2D.layers.filter((layer) => layer.id !== selectedDesignLayerId.value);
  selectedDesignLayerId.value = '';
  markDesign2DDirty();
};

const startTextEditing = (layer: Design2DLayer) => {
  if (layer.type !== 'text') return;
  selectedDesignLayerId.value = layer.id;
  editingTextLayerId.value = layer.id;
  editingTextDraft.value = layer.data.text || 'CLOZ';
};

const updateEditingText = (layer: Design2DLayer, value: string) => {
  editingTextDraft.value = value;
  layer.data.text = value;
  markDesign2DDirty();
};

const commitTextEditing = () => {
  const layer = form.design2D.layers.find((item) => item.id === editingTextLayerId.value);
  if (layer && layer.type === 'text') {
    layer.data.text = editingTextDraft.value.trim() || 'CLOZ';
    layer.height = measureDesignTextHeight(
      layer.data.text,
      layer.width,
      layer.fontSize || 34,
      layer.fontFamily || "'Helvetica Neue', Arial, sans-serif"
    );
    markDesign2DDirty();
  }
  editingTextLayerId.value = '';
  editingTextDraft.value = '';
};

const cancelTextEditing = () => {
  editingTextLayerId.value = '';
  editingTextDraft.value = '';
};

const getDesignPointerPoint = (event: PointerEvent) => {
  const rect = designSurfaceRef.value?.getBoundingClientRect();
  const scale = Math.max(designStageScale.value, 0.01);
  if (!rect) return { x: event.clientX, y: event.clientY };
  return {
    x: (event.clientX - rect.left) / scale,
    y: (event.clientY - rect.top) / scale
  };
};

const startDesignLayerDrag = (layer: Design2DLayer, event: PointerEvent) => {
  if (editingTextLayerId.value) return;
  selectedDesignLayerId.value = layer.id;
  const point = getDesignPointerPoint(event);
  designInteraction = {
    mode: 'move',
    layerId: layer.id,
    pointerId: event.pointerId,
    startClientX: point.x,
    startClientY: point.y,
    startX: layer.x,
    startY: layer.y,
    startWidth: layer.width,
    startHeight: layer.height,
    startFontSize: layer.fontSize,
    startRotation: layer.rotation,
    centerX: layer.x + layer.width / 2,
    centerY: layer.y + layer.height / 2
  };
};

const startDesignLayerResize = (layer: Design2DLayer, resizeHandle: ResizeHandleId, event: PointerEvent) => {
  selectedDesignLayerId.value = layer.id;
  const point = getDesignPointerPoint(event);
  designInteraction = {
    mode: 'resize',
    layerId: layer.id,
    pointerId: event.pointerId,
    startClientX: point.x,
    startClientY: point.y,
    startX: layer.x,
    startY: layer.y,
    startWidth: layer.width,
    startHeight: layer.height,
    startFontSize: layer.fontSize,
    startRotation: layer.rotation,
    centerX: layer.x + layer.width / 2,
    centerY: layer.y + layer.height / 2,
    resizeHandle
  };
};

const startDesignLayerRotate = (layer: Design2DLayer, event: PointerEvent) => {
  selectedDesignLayerId.value = layer.id;
  const point = getDesignPointerPoint(event);
  designInteraction = {
    mode: 'rotate',
    layerId: layer.id,
    pointerId: event.pointerId,
    startClientX: point.x,
    startClientY: point.y,
    startX: layer.x,
    startY: layer.y,
    startWidth: layer.width,
    startHeight: layer.height,
    startFontSize: layer.fontSize,
    startRotation: layer.rotation,
    centerX: layer.x + layer.width / 2,
    centerY: layer.y + layer.height / 2
  };
};

const handleDesignPointerMove = (event: PointerEvent) => {
  if (!designInteraction) return;
  const layer = form.design2D.layers.find((item) => item.id === designInteraction?.layerId);
  if (!layer) return;
  const point = getDesignPointerPoint(event);
  const dx = point.x - designInteraction.startClientX;
  const dy = point.y - designInteraction.startClientY;

  if (designInteraction.mode === 'move') {
    layer.x = clamp(designInteraction.startX + dx, 0, Math.max(form.design2D.width - layer.width, 0));
    layer.y = clamp(designInteraction.startY + dy, 0, Math.max(form.design2D.height - layer.height, 0));
  } else if (designInteraction.mode === 'resize') {
    const handle = designInteraction.resizeHandle || 'se';
    const minWidth = 56;
    const minHeight = layer.type === 'text' ? 32 : 8;
    const startRight = designInteraction.startX + designInteraction.startWidth;
    const startBottom = designInteraction.startY + designInteraction.startHeight;
    const affectsLeft = handle.includes('w');
    const affectsTop = handle.includes('n');
    const rawX = affectsLeft ? designInteraction.startX + dx : designInteraction.startX;
    const rawY = affectsTop ? designInteraction.startY + dy : designInteraction.startY;
    const rawWidth = affectsLeft ? startRight - rawX : designInteraction.startWidth + dx;
    const rawHeight = affectsTop ? startBottom - rawY : designInteraction.startHeight + dy;
    const nextX = affectsLeft
      ? clamp(rawX, 0, startRight - minWidth)
      : designInteraction.startX;
    const nextY = affectsTop
      ? clamp(rawY, 0, startBottom - minHeight)
      : designInteraction.startY;
    const availableRight = form.design2D.width - designInteraction.startX;
    const availableBottom = form.design2D.height - designInteraction.startY;
    const nextWidth = affectsLeft
      ? clamp(startRight - nextX, minWidth, startRight)
      : clamp(rawWidth, minWidth, availableRight);
    const nextHeight = affectsTop
      ? clamp(startBottom - nextY, minHeight, startBottom)
      : clamp(rawHeight, minHeight, availableBottom);

    if (layer.type === 'text') {
      const nextScale = Math.max(0.2, nextWidth / Math.max(designInteraction.startWidth, 1));
      const nextFontSize = clamp(designInteraction.startFontSize * nextScale, 12, 120);
      layer.x = nextX;
      layer.y = nextY;
      layer.width = nextWidth;
      layer.fontSize = nextFontSize;
      layer.height = clamp(
        measureDesignTextHeight(layer.data.text || 'CLOZ', nextWidth, nextFontSize, layer.fontFamily || "'Helvetica Neue', Arial, sans-serif"),
        32,
        form.design2D.height - nextY
      );
    } else {
      layer.x = nextX;
      layer.y = nextY;
      layer.width = nextWidth;
      layer.height = nextHeight;
    }
  } else {
    const startAngle = Math.atan2(designInteraction.startClientY - designInteraction.centerY, designInteraction.startClientX - designInteraction.centerX);
    const nextAngle = Math.atan2(point.y - designInteraction.centerY, point.x - designInteraction.centerX);
    layer.rotation = designInteraction.startRotation + ((nextAngle - startAngle) * 180) / Math.PI;
  }
  markDesign2DDirty();
};

const handleDesignPointerUp = () => {
  designInteraction = null;
};

const assignProject = (project: any) => {
  const next = defaultForm();
  const template = project.templateId || null;
  const material = project.materialId || null;
  const templatePattern = typeof template === 'object' ? template?.pattern2D : null;
  const design2DSource = project.design2D || {};
  next.design2D.width = design2DSource.width || templatePattern?.width || next.design2D.width;
  next.design2D.height = design2DSource.height || templatePattern?.height || next.design2D.height;
  Object.assign(form, {
    ...next,
    name: project.name || '',
    templateId: typeof template === 'string' ? template : template?._id || '',
    materialId: typeof material === 'string' ? material : material?._id || '',
    description: project.description || '',
    thumbnail: project.thumbnail || '',
    previewImages: Array.isArray(project.previewImages) ? project.previewImages : [],
    fbrMaterial: {
      materialName: project.fbrMaterial?.materialName || material?.name || '',
      baseProperties: {
        ...next.fbrMaterial.baseProperties,
        ...(project.fbrMaterial?.baseProperties || material?.properties || {})
      },
      overrideProperties: {
        ...(project.fbrMaterial?.overrideProperties || {})
      },
      properties: {
        ...next.fbrMaterial.properties,
        ...(project.fbrMaterial?.properties || {})
      },
      baseTextureMaps: {
        ...next.fbrMaterial.baseTextureMaps,
        ...(project.fbrMaterial?.baseTextureMaps || materialToTextureMaps(material))
      },
      overrideTextureMaps: {
        ...next.fbrMaterial.overrideTextureMaps,
        ...(project.fbrMaterial?.overrideTextureMaps || {})
      },
      textureMaps: {
        ...next.fbrMaterial.textureMaps,
        ...(project.fbrMaterial?.textureMaps || {})
      },
      textureTransform: {
        ...next.fbrMaterial.textureTransform,
        ...(project.fbrMaterial?.textureTransform || {})
      }
    },
    studio: {
      backgroundType: project.studio?.backgroundType === 'transparent' ? 'transparent' : 'solid',
      backgroundColor: project.studio?.backgroundColor || '#f5f5f5',
      preset: project.studio?.preset || 'ecommerce-light-gray'
    },
    design2D: {
      ...next.design2D,
      background: design2DSource.background || next.design2D.background,
      textureUrl: design2DSource.textureUrl || '',
      textureSignature: design2DSource.textureSignature || '',
      layers: Array.isArray(design2DSource.layers)
        ? design2DSource.layers.map((layer: any) => normalizeDesignLayer({
            ...layer,
            type: ['image', 'text', 'shape'].includes(layer?.type) ? layer.type : 'text'
          }))
        : []
    },
    tags: Array.isArray(project.tags) ? project.tags : [],
    isActive: project.isActive !== false,
    sortOrder: project.sortOrder || 0
  });
  form.fbrMaterial.properties = { ...effectiveProperties.value };
  form.fbrMaterial.textureMaps = { ...effectiveTextureMaps.value };
  Object.assign(editableProperties, effectiveProperties.value);
  templateRef.value = typeof template === 'object' ? template : null;
  materialName.value = typeof material === 'object' ? material.name || '' : '';
  selectedDesignLayerId.value = form.design2D.layers[0]?.id || '';
};

const fetchProject = async () => {
  loading.value = true;
  try {
    const res: any = await modelProjectApi.getById(route.params.id as string);
    assignProject(res.modelProject);
    saveState.value = 'saved';
    await nextTick();
    await mountThree();
  } catch {
    ElMessage.error('模型项目加载失败');
  } finally {
    loading.value = false;
  }
};

const buildPayload = () => ({
  ...form,
  materialId: form.materialId || undefined,
  fbrMaterial: {
    ...form.fbrMaterial,
    materialName: form.fbrMaterial.materialName.trim(),
    overrideProperties: { ...editableProperties },
    properties: { ...editableProperties },
    textureMaps: { ...effectiveTextureMaps.value }
  },
  design2D: {
    ...form.design2D,
    layers: form.design2D.layers.map((layer) => ({
      ...layer,
      data: { ...layer.data }
    }))
  },
  tags: form.tags.map((item) => item.trim()).filter(Boolean),
  previewImages: form.previewImages.map((item) => item.trim()).filter(Boolean)
});

const handleSave = async () => {
  saving.value = true;
  saveState.value = 'saving';
  try {
    await modelProjectApi.update(route.params.id as string, buildPayload());
    saveState.value = 'saved';
    ElMessage.success('保存成功');
  } catch {
    saveState.value = 'error';
    ElMessage.error('保存失败');
  } finally {
    saving.value = false;
  }
};

const canvasToBlob = (canvas: HTMLCanvasElement) => new Promise<Blob>((resolve, reject) => {
  canvas.toBlob((blob) => {
    if (blob) resolve(blob);
    else reject(new Error('Render failed'));
  }, 'image/png', 0.95);
});

const handleRender = async () => {
  if (!scene || !camera || !renderer) {
    ElMessage.warning('3D 预览未就绪');
    return;
  }

  rendering.value = true;
  try {
    const size = Number(renderSize.value) || 1600;
    const previousSize = new Vector2();
    const previousBackground = scene.background;
    const previousFog = scene.fog;
    renderer.getSize(previousSize);
    const previousPixelRatio = renderer.getPixelRatio();
    renderer.setPixelRatio(1);
    renderer.setSize(size, size, false);
    camera.aspect = 1;
    camera.updateProjectionMatrix();
    applySceneAtmosphere();
    renderer.render(scene, camera);
    const blob = await canvasToBlob(renderer.domElement);
    renderer.setPixelRatio(previousPixelRatio);
    renderer.setSize(previousSize.x, previousSize.y);
    scene.background = previousBackground;
    scene.fog = previousFog;
    resizeThree();

    const filename = `${form.name || 'model'}-cover.png`;
    const file = new File([blob], filename, { type: 'image/png' });
    const uploaded: any = await uploadApi.single(file, 'model-covers');
    form.thumbnail = uploaded.url;
    await handleSave();
    ElMessage.success('渲染图已保存为模型封面');
  } catch {
    ElMessage.error('渲染失败');
  } finally {
    rendering.value = false;
  }
};

const handleTextureUpload = async (file: File, field: TextureKey) => {
  uploading[field] = true;
  try {
    const res: any = await uploadApi.single(file);
    form.fbrMaterial.overrideTextureMaps[field] = res.url;
    textureCache.clear();
    ElMessage.success('上传成功');
  } catch {
    ElMessage.error('上传失败');
  } finally {
    uploading[field] = false;
  }
  return false;
};

const clearTextureMaps = () => {
  Object.keys(form.fbrMaterial.overrideTextureMaps).forEach((key) => {
    form.fbrMaterial.overrideTextureMaps[key as TextureKey] = '';
  });
  textureCache.clear();
};

const applyBackgroundPreset = (preset: typeof backgroundPresets[number]) => {
  form.studio.preset = preset.id;
  form.studio.backgroundType = preset.type;
  form.studio.backgroundColor = preset.color;
};

const handleCustomBackground = () => {
  form.studio.preset = 'custom';
  form.studio.backgroundType = 'solid';
};

const goBack = () => {
  router.push('/model-projects');
};

watch(
  editableProperties,
  async () => {
    if (loading.value) return;
    form.fbrMaterial.overrideProperties = { ...editableProperties };
    form.fbrMaterial.properties = { ...editableProperties };
    form.fbrMaterial.textureMaps = { ...effectiveTextureMaps.value };
    saveState.value = 'dirty';
    await applyMaterialToModel();
  },
  { deep: true }
);

watch(
  () => [form.fbrMaterial.overrideTextureMaps, form.fbrMaterial.textureTransform],
  async () => {
    if (loading.value) return;
    form.fbrMaterial.textureMaps = { ...effectiveTextureMaps.value };
    saveState.value = 'dirty';
    await applyMaterialToModel();
  },
  { deep: true }
);

watch(
  () => form.studio,
  () => {
    if (loading.value) return;
    saveState.value = 'dirty';
    scheduleThreeRender();
  },
  { deep: true }
);

watch(
  () => [form.design2D.background, form.design2D.layers],
  () => {
    markDesign2DDirty();
  },
  { deep: true }
);

watch(
  () => [form.design2D.width, form.design2D.height],
  async () => {
    await nextTick();
    measureDesignCanvasViewport();
  }
);

onMounted(async () => {
  await fetchProject();
  if (threeRootRef.value) {
    resizeObserver = new ResizeObserver(resizeThree);
    resizeObserver.observe(threeRootRef.value);
  }
  await nextTick();
  measureDesignCanvasViewport();
  if (designCanvasWrapRef.value) {
    designCanvasResizeObserver = new ResizeObserver(measureDesignCanvasViewport);
    designCanvasResizeObserver.observe(designCanvasWrapRef.value);
  }
  window.addEventListener('resize', measureDesignCanvasViewport);
  window.addEventListener('pointermove', handleDesignPointerMove);
  window.addEventListener('pointerup', handleDesignPointerUp);
});

onBeforeUnmount(() => {
  resizeObserver?.disconnect();
  designCanvasResizeObserver?.disconnect();
  window.removeEventListener('resize', measureDesignCanvasViewport);
  window.removeEventListener('pointermove', handleDesignPointerMove);
  window.removeEventListener('pointerup', handleDesignPointerUp);
  window.clearTimeout(designRenderTimer);
  designTexture?.dispose();
  disposeThree();
});
</script>

<style scoped>
.material-editor-page {
  height: 100vh;
  max-height: 100vh;
  background: #101314;
  color: #eef1ed;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.editor-topbar {
  flex: 0 0 68px;
  height: 68px;
  min-height: 68px;
  padding: 0 22px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(16, 19, 20, 0.96);
}

.topbar-left,
.topbar-actions,
.stage-toolbar,
.view-modes,
.panel-title-row,
.color-field,
.texture-row,
.number-field {
  display: flex;
  align-items: center;
}

.topbar-left,
.topbar-actions {
  gap: 14px;
}

.icon-button {
  width: 38px;
  height: 38px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 8px;
  color: #e9eee9;
  background: #1b2021;
  cursor: pointer;
}

.project-heading {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.project-heading strong {
  font-size: 16px;
  letter-spacing: 0;
}

.eyebrow {
  color: #7fb8aa;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0;
}

.status-pill {
  border: 1px solid rgba(255, 255, 255, 0.13);
  border-radius: 999px;
  padding: 5px 10px;
  color: #aeb9b5;
  font-size: 12px;
}

.status-pill.dirty { color: #e8b86d; }
.status-pill.error { color: #ff8c81; }
.status-pill.saving { color: #86d8c8; }

.editor-shell {
  height: calc(100vh - 68px);
  min-height: 0;
  flex: 1 1 auto;
  display: grid;
  grid-template-columns: 370px minmax(420px, 1fr) 390px;
  overflow: hidden;
}

.material-panel,
.texture-panel {
  height: 100%;
  min-height: 0;
  overflow-x: hidden;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 22px;
  background: #f4f1ea;
  color: #1c2323;
}

.material-panel {
  border-right: 1px solid #d9d4ca;
}

.texture-panel {
  border-left: 1px solid rgba(255, 255, 255, 0.1);
}

.panel-title-row {
  justify-content: space-between;
  margin-bottom: 20px;
  font-size: 15px;
  font-weight: 800;
}

.field-block {
  display: grid;
  gap: 8px;
  margin-bottom: 16px;
}

.field-block label {
  font-size: 12px;
  color: #69716f;
  font-weight: 700;
}

.color-field {
  gap: 10px;
  margin-bottom: 18px;
}

.color-swatch {
  width: 38px;
  height: 38px;
  border-radius: 8px;
  border: 1px solid #d7d2ca;
}

.slider-stack {
  display: grid;
  gap: 13px;
}

.slider-field {
  padding: 12px 12px 4px;
  border: 1px solid #ddd7cc;
  border-radius: 8px;
  background: #fffdfa;
}

.slider-head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  font-size: 12px;
  font-weight: 700;
}

.slider-head em {
  color: #6d7774;
  font-style: normal;
}

.preview-stage {
  min-width: 0;
  height: 100%;
  min-height: 0;
  display: grid;
  grid-template-rows: 54px minmax(260px, 1fr) 360px;
  overflow: hidden;
  background: #151718;
}

.stage-toolbar {
  flex: 0 0 54px;
  height: 54px;
  min-height: 54px;
  justify-content: space-between;
  padding: 0 18px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  color: #aeb9b5;
  font-size: 12px;
}

.view-modes {
  gap: 7px;
}

.view-modes button {
  height: 30px;
  padding: 0 12px;
  border: 1px solid rgba(255, 255, 255, 0.13);
  border-radius: 7px;
  color: #cad2cf;
  background: rgba(255, 255, 255, 0.04);
  cursor: pointer;
}

.view-modes button.active {
  color: #0e1716;
  background: #86d8c8;
  border-color: #86d8c8;
}

.viewport {
  position: relative;
  min-height: 0;
  overflow: hidden;
}

.three-root {
  position: absolute;
  inset: 0;
}

.gizmo {
  position: absolute;
  z-index: 2;
  right: 22px;
  bottom: 22px;
  width: 58px;
  height: 58px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 50%;
}

.gizmo-inner {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #86d8c8;
  transform: translate(-50%, -50%);
}

.gizmo-label {
  position: absolute;
  color: #7c8784;
  font-size: 8px;
  font-weight: 800;
}

.gizmo-n { top: 5px; left: 50%; transform: translateX(-50%); }
.gizmo-s { bottom: 5px; left: 50%; transform: translateX(-50%); }
.gizmo-e { right: 6px; top: 50%; transform: translateY(-50%); }
.gizmo-w { left: 6px; top: 50%; transform: translateY(-50%); }

.material-chip,
.three-status {
  position: absolute;
  z-index: 2;
  left: 22px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  max-width: calc(100% - 44px);
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 999px;
  background: rgba(21, 23, 24, 0.84);
  color: #d9e0dc;
  padding: 7px 12px;
  font-size: 12px;
}

.material-chip {
  bottom: 22px;
}

.three-status {
  top: 22px;
  color: #e8b86d;
}

.material-dot {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.34);
}

.editor-2d-panel {
  min-height: 0;
  display: grid;
  grid-template-rows: 48px minmax(0, 1fr);
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  background: #202423;
}

.editor-2d-toolbar,
.editor-2d-actions,
.layer-panel-head,
.mini-field {
  display: flex;
  align-items: center;
}

.editor-2d-toolbar {
  justify-content: space-between;
  gap: 12px;
  padding: 0 14px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.editor-2d-title {
  display: grid;
  gap: 2px;
}

.editor-2d-title strong {
  font-size: 13px;
}

.editor-2d-title span {
  color: #8f9a96;
  font-size: 11px;
}

.editor-2d-actions {
  gap: 7px;
  min-width: 0;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.tool-chip {
  height: 28px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 7px;
  background: rgba(255, 255, 255, 0.04);
  color: #d6dfdb;
  cursor: pointer;
  font-size: 12px;
}

.tool-chip.active {
  color: #10201d;
  background: #86d8c8;
  border-color: #86d8c8;
}

.hidden-input {
  display: none;
}

.editor-2d-body {
  min-height: 0;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 190px;
}

.design-canvas-wrap {
  position: relative;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  overscroll-behavior: contain;
  background:
    linear-gradient(45deg, rgba(255, 255, 255, 0.035) 25%, transparent 25%),
    linear-gradient(-45deg, rgba(255, 255, 255, 0.035) 25%, transparent 25%),
    #171a1a;
  background-size: 18px 18px;
}

.design-stage {
  position: absolute;
  left: 50%;
  top: 50%;
  transform-origin: center center;
}

.design-surface {
  position: relative;
  border: 1px solid rgba(255, 255, 255, 0.22);
  box-shadow: 0 18px 42px rgba(0, 0, 0, 0.24);
  overflow: hidden;
}

.pattern-svg-preview {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
  object-fit: contain;
  pointer-events: none;
  filter: drop-shadow(0 10px 22px rgba(0, 0, 0, 0.08));
}

.design-layer {
  position: absolute;
  z-index: 2;
  transform-origin: center;
  cursor: move;
  user-select: none;
}

.design-layer.selected {
  outline: 2px solid #86d8c8;
  outline-offset: 2px;
  z-index: 4;
}

.design-layer img,
.design-shape,
.design-text,
.design-textarea {
  width: 100%;
  height: 100%;
  box-sizing: border-box;
}

.design-layer img {
  display: block;
  object-fit: contain;
  pointer-events: none;
}

.design-text {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-align: center;
  background: rgba(255, 255, 255, 0.14);
  border: 1px dashed rgba(148, 163, 184, 0.45);
  overflow: hidden;
}

.design-text span {
  display: block;
  max-width: 100%;
  pointer-events: none;
}

.design-textarea {
  width: 100%;
  height: 100%;
  border: 0;
  outline: 0;
  resize: none;
  padding: 8px 12px;
  background: rgba(255, 255, 255, 0.95);
  color: inherit;
  font: inherit;
  text-align: center;
  overflow: hidden;
}

.resize-handle,
.rotate-handle {
  position: absolute;
  z-index: 8;
  border: 2px solid #fff;
  background: #86d8c8;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.28);
  cursor: pointer;
  touch-action: none;
}

.resize-handle {
  width: 18px;
  height: 18px;
  border-radius: 5px;
}

.resize-handle::after {
  content: '';
  position: absolute;
  inset: 4px;
  border-radius: 2px;
  background: #10201d;
  opacity: 0.24;
}

.resize-handle-nw {
  left: -10px;
  top: -10px;
  cursor: nwse-resize;
}

.resize-handle-ne {
  right: -10px;
  top: -10px;
  cursor: nesw-resize;
}

.resize-handle-se {
  right: -10px;
  bottom: -10px;
  cursor: nwse-resize;
}

.resize-handle-sw {
  left: -10px;
  bottom: -10px;
  cursor: nesw-resize;
}

.rotate-handle {
  left: 50%;
  bottom: -42px;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  transform: translateX(-50%);
  color: #10201d;
  font-size: 14px;
}

.layer-panel {
  min-width: 0;
  overflow-y: auto;
  padding: 12px;
  border-left: 1px solid rgba(255, 255, 255, 0.08);
  background: #f4f1ea;
  color: #1c2323;
}

.layer-panel-head {
  justify-content: space-between;
  margin-bottom: 12px;
  font-size: 13px;
  font-weight: 800;
}

.layer-controls {
  display: grid;
  gap: 9px;
  margin-bottom: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid #ddd7cc;
}

.mini-field {
  justify-content: space-between;
  gap: 10px;
  font-size: 12px;
  font-weight: 700;
}

.layer-list {
  display: grid;
  gap: 7px;
}

.layer-list-item {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  min-width: 0;
  padding: 8px 10px;
  border: 1px solid #ddd7cc;
  border-radius: 7px;
  background: #fffdfa;
  color: #27302d;
  cursor: pointer;
  font-size: 12px;
}

.layer-list-item.active {
  border-color: #4d8f82;
  box-shadow: 0 0 0 2px rgba(77, 143, 130, 0.16);
}

.layer-list-item span,
.layer-list-item small {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.layer-list-item small {
  flex: 0 0 auto;
  color: #737b78;
}

.background-block {
  margin-bottom: 22px;
  padding-bottom: 18px;
  border-bottom: 1px solid #ddd7cc;
}

.background-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.background-preset {
  height: 42px;
  display: flex;
  align-items: center;
  gap: 9px;
  border: 1px solid #ddd7cc;
  border-radius: 8px;
  background: #fffdfa;
  color: #3f4845;
  cursor: pointer;
  font-size: 12px;
  font-weight: 700;
}

.background-preset.active {
  border-color: #4d8f82;
  box-shadow: 0 0 0 2px rgba(77, 143, 130, 0.16);
}

.background-swatch {
  width: 22px;
  height: 22px;
  border-radius: 6px;
  border: 1px solid rgba(0, 0, 0, 0.12);
  background-size: 12px 12px !important;
}

.custom-bg-row {
  margin-top: 10px;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 10px;
  align-items: center;
}

.texture-list {
  display: grid;
  gap: 10px;
}

.texture-row {
  gap: 10px;
  min-width: 0;
  padding: 10px;
  border: 1px solid #ddd7cc;
  border-radius: 8px;
  background: #fffdfa;
}

.texture-preview {
  flex: 0 0 44px;
  width: 44px;
  height: 44px;
  display: grid;
  place-items: center;
  border-radius: 7px;
  border: 1px solid #d8d1c6;
  background-color: #ece8de;
  background-size: cover;
  background-position: center;
  color: #8f9692;
}

.texture-meta {
  min-width: 0;
  flex: 1;
  display: grid;
  gap: 3px;
}

.texture-meta strong {
  font-size: 12px;
}

.texture-meta span {
  min-width: 0;
  color: #737b78;
  font-size: 11px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.transform-block {
  margin-top: 22px;
  padding-top: 18px;
  border-top: 1px solid #ddd7cc;
}

.transform-title {
  margin-bottom: 12px;
  font-size: 14px;
  font-weight: 800;
}

.number-field {
  justify-content: space-between;
  gap: 14px;
  margin-bottom: 11px;
}

.number-field span {
  font-size: 12px;
  font-weight: 700;
  color: #4d5653;
}

@media (max-width: 1200px) {
  .editor-shell {
    grid-template-columns: 330px minmax(360px, 1fr) 340px;
    overflow-x: auto;
    overflow-y: hidden;
  }

  .texture-panel {
    grid-column: auto;
    max-height: none;
    border-left: 1px solid #d9d4ca;
    border-top: 0;
  }
}
</style>
