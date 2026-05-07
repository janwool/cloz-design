<template>
  <div class="share-page">
    <header class="share-header">
      <div class="share-heading">
        <span class="share-kicker">Shared Project</span>
        <h1>{{ project?.name || 'Design Preview' }}</h1>
        <p>Read-only 2D pattern on the left and 3D garment preview on the right.</p>
      </div>

      <div class="share-link-bar">
        <div class="share-link-value">{{ shareUrl }}</div>
        <button class="share-link-copy" type="button" @click="copyShareUrl">{{ copyLabel }}</button>
      </div>
    </header>

    <div v-if="loading" class="share-state">
      <div class="spinner"></div>
      <span>Loading shared project...</span>
    </div>

    <div v-else-if="error" class="share-state error">
      <strong>Unable to open this shared link</strong>
      <span>{{ error }}</span>
    </div>

    <main v-else-if="project" class="share-layout">
      <section class="share-panel share-panel-pattern">
        <div class="share-panel-head">
          <div>
            <span class="share-panel-eyebrow">2D</span>
            <h2>Design Surface</h2>
          </div>
          <span class="share-dimension">{{ surfaceWidth }} × {{ surfaceHeight }}</span>
        </div>

        <div ref="canvasAreaRef" class="share-canvas-area">
          <div class="share-stage" :style="stageStyle">
            <div ref="editorSurfaceRef" class="share-surface" :style="editorSurfaceStyle">
              <img v-if="patternSvgUrl" class="pattern-svg-preview" :src="patternSvgUrl" alt="Pattern SVG" />
              <div v-else class="pattern-fallback-grid"></div>
              <svg
                v-if="templatePatternPieces.length"
                class="pattern-piece-overlay"
                :viewBox="`0 0 ${surfaceWidth} ${surfaceHeight}`"
                aria-hidden="true"
              >
                <path
                  v-for="piece in templatePatternPieces"
                  :key="getPatternPieceKey(piece)"
                  :d="piece.path"
                  :style="getPatternPieceOverlayStyle(piece)"
                />
              </svg>

              <div class="share-overlay">
                <EditorDesignNode
                  v-for="design in visibleDesigns"
                  :key="design.id"
                  :design="design"
                  :accent-color="colors.accent"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="share-panel share-panel-preview">
        <div class="share-panel-head">
          <div>
            <span class="share-panel-eyebrow">3D</span>
            <h2>Garment Preview</h2>
          </div>
          <div class="share-view-switch">
            <button
              v-for="view in viewModes"
              :key="view.id"
              class="share-view-btn"
              :class="{ active: activeView === view.id }"
              type="button"
              @click="activeView = view.id"
            >
              {{ view.label }}
            </button>
          </div>
        </div>

        <div ref="threeRootRef" class="share-three-root"></div>
        <p v-if="threeStatus" class="share-note">{{ threeStatus }}</p>
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute } from '@/router/mpa-compat';
import { Box3, CanvasTexture, ClampToEdgeWrapping, Color, DirectionalLight, DoubleSide, Group, GridHelper, HemisphereLight, Mesh, MeshPhongMaterial, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, RepeatWrapping, Scene, SRGBColorSpace, Texture, TextureLoader, Vector3, WebGLRenderer } from 'three';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import EditorDesignNode from '@components/EditorDesignNode.vue';
import { useProjectStore, type Project } from '@stores/project';
import { api } from '@utils/api';
import { resolveMediaUrl } from '@utils/media';

type ViewMode = 'front' | 'back' | 'side' | '360';
type EditorShapeType = 'rectangle' | 'circle' | 'triangle' | 'star' | 'line';
type EditorDesignType = 'image' | 'text' | 'shape';
type PatternPiece = {
  id?: string;
  name?: string;
  path: string;
};

type EditorDesignItem = {
  id: string;
  name: string;
  type: EditorDesignType;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  opacity: number;
  visible: boolean;
  color?: string;
  fontSize?: number;
  fontFamily?: string;
  data: {
    src?: string;
    text?: string;
    shapeType?: EditorShapeType;
    fill?: string;
    stroke?: string;
    strokeWidth?: number;
    radius?: number;
    lineDash?: number;
  };
};

type MaterialAsset = {
  _id: string;
  name: string;
  thumbnail: string;
  type: string;
  properties?: {
    roughness?: number;
    metalness?: number;
    specularIntensity?: number;
    sheen?: number;
    sheenRoughness?: number;
    clearcoat?: number;
    clearcoatRoughness?: number;
    normalScale?: number;
    bumpScale?: number;
    displacementScale?: number;
    aoIntensity?: number;
    drape?: number;
    thickness?: number;
    stretch?: number;
    transparency?: number;
    opacity?: number;
    transmission?: number;
    envMapIntensity?: number;
  };
  textureMaps?: {
    DIFF?: string;
    BUMP?: string;
    NM?: string;
    SPEC?: string;
  };
};

type LoadedMaterialTextures = {
  DIFF: Texture | null;
  BUMP: Texture | null;
  NM: Texture | null;
  SPEC: Texture | null;
};

const route = useRoute();
const projectStore = useProjectStore();

const loading = ref(true);
const error = ref('');
const project = ref<Project | null>(null);
const activeView = ref<ViewMode>('front');
const copyLabel = ref('Copy');
const materials = ref<MaterialAsset[]>([]);
const selectedMaterial = ref('');
const canvasAreaRef = ref<HTMLDivElement | null>(null);
const editorSurfaceRef = ref<HTMLDivElement | null>(null);
const threeRootRef = ref<HTMLDivElement | null>(null);
const canvasViewport = ref({ width: 0, height: 0 });
const threeStatus = ref('');

const viewModes: Array<{ id: ViewMode; label: string }> = [
  { id: 'front', label: 'Front' },
  { id: 'back', label: 'Back' },
  { id: 'side', label: 'Side' },
  { id: '360', label: '360°' }
];

const template = computed(() => project.value?.templateId);
const patternSvgUrl = computed(() => template.value?.pattern2D?.svg || '');
const modelUrl = computed(() => template.value?.model3D?.glb || template.value?.model3D?.obj || '');
const templatePatternPieces = computed<PatternPiece[]>(() => Array.isArray(template.value?.pattern2D?.pieces) ? template.value!.pattern2D!.pieces as PatternPiece[] : []);
const colors = computed(() => ({
  primary: project.value?.design?.colors?.primary || '#F5EDE4',
  secondary: project.value?.design?.colors?.secondary || '#D4C4A8',
  accent: project.value?.design?.colors?.accent || '#c9a96e'
}));
const shareUrl = computed(() => `${window.location.origin}/share/${String(route.params.projectId || '')}`);
const surfaceWidth = computed(() => template.value?.pattern2D?.width || 680);
const surfaceHeight = computed(() => template.value?.pattern2D?.height || 520);
const editorSurfaceStyle = computed(() => ({
  width: `${surfaceWidth.value}px`,
  height: `${surfaceHeight.value}px`
}));
const fitScale = computed(() => {
  const viewportWidth = Math.max(canvasViewport.value.width, 1);
  const viewportHeight = Math.max(canvasViewport.value.height, 1);
  return Math.min((viewportWidth * 0.9) / surfaceWidth.value, (viewportHeight * 0.9) / surfaceHeight.value, 1);
});
const stageStyle = computed(() => ({
  transform: `translate(-50%, -50%) scale(${Math.max(fitScale.value, 0.01)})`
}));
const selectedMaterialAsset = computed(() => materials.value.find((item) => item._id === selectedMaterial.value) || null);
const normalizePartKey = (value: unknown) => String(value || '')
  .toLowerCase()
  .replace(/\.[a-z0-9]+$/i, '')
  .replace(/[_\-\s.]+/g, '')
  .replace(/[^a-z0-9]/g, '');
const getPatternPieceKey = (piece: PatternPiece) => normalizePartKey(piece.id || piece.name || piece.path);
const normalizePatternPieceColors = (value: unknown): Record<string, string> => (
  value && typeof value === 'object' && !Array.isArray(value)
    ? Object.fromEntries(
        Object.entries(value as Record<string, unknown>)
          .map(([key, color]) => [normalizePartKey(key), typeof color === 'string' && /^#[0-9a-f]{6}$/i.test(color.trim()) ? color.trim() : ''])
          .filter(([key, color]) => Boolean(key) && Boolean(color))
      )
    : {}
);
const patternPieceColors = computed(() => normalizePatternPieceColors(project.value?.design?.patternPieceColors));
const getPatternPieceColor = (piece: PatternPiece) => patternPieceColors.value[getPatternPieceKey(piece)] || '';
const getPatternPieceOverlayStyle = (piece: PatternPiece) => {
  const color = getPatternPieceColor(piece);
  return {
    fill: color || 'transparent',
    fillOpacity: color ? 0.92 : 0,
    stroke: 'transparent'
  };
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const readMaterialNumber = (properties: MaterialAsset['properties'] | undefined, key: keyof NonNullable<MaterialAsset['properties']>, fallback: number) => {
  const value = Number(properties?.[key]);
  return Number.isFinite(value) ? value : fallback;
};

const getMaterialRenderProperties = (material: MaterialAsset | null) => {
  const properties = material?.properties;
  const transparency = readMaterialNumber(properties, 'transparency', 0);
  const opacity = readMaterialNumber(properties, 'opacity', 1 - transparency);
  return {
    roughness: clamp(readMaterialNumber(properties, 'roughness', 0.82), 0, 1),
    specularIntensity: clamp(readMaterialNumber(properties, 'specularIntensity', 0.22), 0, 1),
    normalScale: clamp(readMaterialNumber(properties, 'normalScale', 0.25), 0, 3),
    bumpScale: clamp(readMaterialNumber(properties, 'bumpScale', 0.025), 0, 3),
    opacity: clamp(opacity, 0, 1)
  };
};

let textMeasureCanvas: HTMLCanvasElement | null = null;
const measureTextHeight = (text: string, width: number, fontSize: number, fontFamily: string) => {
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
      } else {
        if (currentLine) lines += 1;
        currentLine = word;
      }
    }
    if (currentLine) lines += 1;
  }

  return Math.max(48, Math.ceil(lines * lineHeight + 16));
};

const normalizeDesign = (design: Partial<EditorDesignItem> & { id?: string; type: EditorDesignType }) => {
  const shapeType = design.data?.shapeType || 'rectangle';
  const width = clamp(Number(design.width) || (design.type === 'text' ? 220 : 180), 56, surfaceWidth.value);
  const minHeight = shapeType === 'line' ? 8 : 32;
  const textHeight = design.type === 'text'
    ? measureTextHeight(
        design.data?.text || 'CLOZ',
        width,
        Number(design.fontSize) || 34,
        design.fontFamily || "'Helvetica Neue', Arial, sans-serif"
      )
    : 180;
  const height = clamp(Number(design.height) || (design.type === 'text' ? textHeight : 180), minHeight, surfaceHeight.value);
  return {
    id: design.id || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: design.name || 'Layer',
    type: design.type,
    x: clamp(Number(design.x) || (surfaceWidth.value - width) / 2, 0, surfaceWidth.value - width),
    y: clamp(Number(design.y) || (surfaceHeight.value - height) / 2, 0, surfaceHeight.value - height),
    width,
    height,
    rotation: Number(design.rotation) || 0,
    opacity: clamp(Number(design.opacity) || 1, 0, 1),
    visible: design.visible !== false,
    color: design.color || colors.value.accent,
    fontSize: clamp(Number(design.fontSize) || 34, 12, 120),
    fontFamily: design.fontFamily || "'Helvetica Neue', Arial, sans-serif",
    data: {
      src: design.data?.src || '',
      text: design.data?.text || '',
      shapeType,
      fill: design.data?.fill || (design.type === 'shape' ? colors.value.accent : ''),
      stroke: design.data?.stroke || (shapeType === 'line' ? colors.value.accent : 'transparent'),
      strokeWidth: clamp(Number(design.data?.strokeWidth) || (shapeType === 'line' ? 6 : 0), 0, 24),
      radius: clamp(Number(design.data?.radius) || 0, 0, 1),
      lineDash: clamp(Number(design.data?.lineDash) || 0, 0, 32)
    }
  } satisfies EditorDesignItem;
};

const designToEditorItem = (design: any) => normalizeDesign({
  id: design?.uuid,
  name: design?.name,
  type: design?.component === 'image' ? 'image' : design?.component === 'shape' || design?.component === 'x-shape' ? 'shape' : 'text',
  x: design?.style?.left ?? design?.data?.x,
  y: design?.style?.top ?? design?.data?.y,
  width: design?.style?.width ?? design?.data?.width,
  height: design?.style?.height ?? design?.data?.height,
  rotation: design?.style?.rotate ?? design?.data?.rotation,
  opacity: design?.style?.opacity ?? design?.data?.opacity,
  visible: design?.style?.display !== 'none',
  color: design?.style?.color ?? design?.data?.color,
  fontSize: design?.style?.fontSize ?? design?.data?.fontSize,
  fontFamily: design?.style?.fontFamily ?? design?.data?.fontFamily,
  data: {
    src: design?.data?.src,
    text: design?.data?.text,
    shapeType: design?.data?.shapeType,
    fill: design?.style?.fill ?? design?.data?.fill,
    stroke: design?.style?.stroke ?? design?.data?.stroke,
    strokeWidth: design?.style?.strokeWidth ?? design?.data?.strokeWidth,
    radius: design?.style?.radius ?? design?.data?.radius,
    lineDash: design?.style?.lineDash ?? design?.data?.lineDash
  }
});

const designs = computed(() => (Array.isArray(project.value?.design?.designs) ? project.value!.design.designs : []).map((item: any) => designToEditorItem(item)));
const visibleDesigns = computed(() => designs.value.filter((design) => design.visible));

const copyShareUrl = async () => {
  try {
    await navigator.clipboard.writeText(shareUrl.value);
    copyLabel.value = 'Copied';
  } catch {
    copyLabel.value = 'Copy failed';
  }
};

const fetchMaterials = async () => {
  try {
    const response = await api.get('/materials', { params: { limit: 100 } });
    materials.value = (response.data.materials || []).map((item: any) => ({
      ...item,
      thumbnail: resolveMediaUrl(item.thumbnail),
      textureMaps: {
        DIFF: resolveMediaUrl(item.textureMaps?.DIFF),
        BUMP: resolveMediaUrl(item.textureMaps?.BUMP),
        NM: resolveMediaUrl(item.textureMaps?.NM),
        SPEC: resolveMediaUrl(item.textureMaps?.SPEC)
      }
    }));
    if (!selectedMaterial.value && materials.value[0]?._id) {
      selectedMaterial.value = materials.value[0]._id;
    }
  } catch {
    materials.value = [];
  }
};

const loadSharedProject = async (projectId?: string) => {
  if (!projectId) return;
  loading.value = true;
  error.value = '';
  copyLabel.value = 'Copy';
  try {
    project.value = await projectStore.fetchSharedProject(projectId);
    selectedMaterial.value = project.value.design?.materialAssignments?.base || '';
    activeView.value = (project.value.design?.activeView as ViewMode) || 'front';
    await nextTick();
    measureCanvasViewport();
    await mountThree();
  } catch (err: any) {
    project.value = null;
    error.value = err?.response?.data?.error || 'Shared project not found';
  } finally {
    loading.value = false;
  }
};

let renderer: WebGLRenderer | null = null;
let scene: Scene | null = null;
let camera: PerspectiveCamera | null = null;
let modelGroup: Group | null = null;
let floorGrid: GridHelper | null = null;
let patternCanvas: HTMLCanvasElement | null = null;
let patternTexture: CanvasTexture | null = null;
let animationFrameId = 0;
let renderLoopEnabled = false;
let materialApplyVersion = 0;
let resizeObserver: ResizeObserver | null = null;
const modelBoundsCenter = new Vector3();
const modelBoundsSize = new Vector3();
const modelBoundsBox = new Box3();
let modelFitRadius = 2.2;
const textureLoader = new TextureLoader();
const materialTextureCache = new Map<string, Promise<LoadedMaterialTextures>>();
const patternImageCache = new Map<string, Promise<HTMLImageElement>>();

const getPatternCanvas = () => {
  if (patternCanvas) return patternCanvas;
  patternCanvas = document.createElement('canvas');
  return patternCanvas;
};

const loadPatternImage = async (src: string) => {
  if (!patternImageCache.has(src)) {
    patternImageCache.set(src, new Promise((resolve, reject) => {
      const image = new Image();
      image.crossOrigin = 'anonymous';
      image.onload = () => resolve(image);
      image.onerror = (event) => reject(event);
      image.src = src;
    }));
  }
  return patternImageCache.get(src)!;
};

const getWrappedTextLines = (text: string, width: number, fontSize: number, fontFamily: string) => {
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

const drawShapeToCanvas = (context: CanvasRenderingContext2D, design: EditorDesignItem) => {
  const shapeType = design.data.shapeType || 'rectangle';
  const fill = design.data.fill || colors.value.accent;
  const stroke = design.data.stroke || 'transparent';
  const strokeWidth = Number(design.data.strokeWidth) || 0;
  const dash = Number(design.data.lineDash) || 0;
  const radius = Math.max(0, Math.min(1, Number(design.data.radius) || 0));

  context.beginPath();
  if (shapeType === 'rectangle') {
    const rx = (Math.min(design.width, design.height) / 2) * radius;
    context.roundRect(0, 0, design.width, design.height, rx);
  } else if (shapeType === 'circle') {
    context.ellipse(design.width / 2, design.height / 2, design.width / 2, design.height / 2, 0, 0, Math.PI * 2);
  } else if (shapeType === 'triangle') {
    context.moveTo(design.width / 2, 0);
    context.lineTo(design.width, design.height);
    context.lineTo(0, design.height);
    context.closePath();
  } else if (shapeType === 'star') {
    const cx = design.width / 2;
    const cy = design.height / 2;
    const outer = Math.min(design.width, design.height) / 2;
    const inner = outer * 0.5;
    for (let index = 0; index < 10; index += 1) {
      const angle = -Math.PI / 2 + index * Math.PI / 5;
      const radiusValue = index % 2 === 0 ? outer : inner;
      const px = cx + Math.cos(angle) * radiusValue;
      const py = cy + Math.sin(angle) * radiusValue;
      if (index === 0) context.moveTo(px, py);
      else context.lineTo(px, py);
    }
    context.closePath();
  } else {
    context.moveTo(0, design.height / 2);
    context.lineTo(design.width, design.height / 2);
  }

  context.setLineDash(dash > 0 ? [dash] : []);
  if (shapeType !== 'line' && fill !== 'transparent') {
    context.fillStyle = fill;
    context.fill();
  }
  if (stroke !== 'transparent' && strokeWidth > 0) {
    context.strokeStyle = stroke;
    context.lineWidth = strokeWidth;
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.stroke();
  } else if (shapeType === 'line') {
    context.strokeStyle = fill;
    context.lineWidth = strokeWidth || 6;
    context.lineCap = 'round';
    context.stroke();
  }
  context.setLineDash([]);
};

const updatePatternTexture = async () => {
  if (typeof document === 'undefined') return null;
  const canvas = getPatternCanvas();
  canvas.width = Math.max(Math.round(surfaceWidth.value), 1);
  canvas.height = Math.max(Math.round(surfaceHeight.value), 1);
  const context = canvas.getContext('2d');
  if (!context) return null;

  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = colors.value.primary;
  context.fillRect(0, 0, canvas.width, canvas.height);

  if (typeof Path2D !== 'undefined') {
    for (const piece of templatePatternPieces.value) {
      const color = getPatternPieceColor(piece);
      if (!color) continue;
      context.save();
      context.fillStyle = color;
      context.globalAlpha = 1;
      try {
        context.fill(new Path2D(piece.path));
      } catch {
        // ignore malformed template path data
      }
      context.restore();
    }
  }

  for (const design of visibleDesigns.value) {
    context.save();
    context.globalAlpha = design.opacity;
    context.translate(design.x + design.width / 2, design.y + design.height / 2);
    context.rotate((design.rotation * Math.PI) / 180);
    context.translate(-design.width / 2, -design.height / 2);

    if (design.type === 'image' && design.data.src) {
      try {
        const image = await loadPatternImage(design.data.src);
        context.drawImage(image, 0, 0, design.width, design.height);
      } catch {
        // ignore broken image
      }
    } else if (design.type === 'text') {
      const fontSize = design.fontSize || 34;
      const fontFamily = design.fontFamily || "'Helvetica Neue', Arial, sans-serif";
      const lines = getWrappedTextLines(design.data.text || 'CLOZ', design.width, fontSize, fontFamily);
      const lineHeight = Math.max(Math.round(fontSize * 1.25), fontSize + 6);
      const contentHeight = lines.length * lineHeight;
      const startY = Math.max((design.height - contentHeight) / 2, 0);
      context.fillStyle = design.color || colors.value.accent;
      context.font = `700 ${fontSize}px ${fontFamily}`;
      context.textBaseline = 'top';
      context.textAlign = 'center';
      lines.forEach((line, index) => {
        context.fillText(line || ' ', design.width / 2, startY + index * lineHeight, Math.max(design.width - 24, 10));
      });
    } else if (design.type === 'shape') {
      drawShapeToCanvas(context, design);
    }

    context.restore();
  }

  if (!patternTexture) {
    patternTexture = new CanvasTexture(canvas);
    patternTexture.colorSpace = SRGBColorSpace;
    patternTexture.anisotropy = 16;
    patternTexture.flipY = false;
    patternTexture.wrapS = ClampToEdgeWrapping;
    patternTexture.wrapT = ClampToEdgeWrapping;
  }
  patternTexture.needsUpdate = true;
  return patternTexture;
};

const configureTexture = (texture: Texture | null, isColor = false) => {
  if (!texture) return null;
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(4, 4);
  texture.colorSpace = isColor ? SRGBColorSpace : texture.colorSpace;
  texture.needsUpdate = true;
  return texture;
};

const loadTextureSafe = async (url?: string, isColor = false) => {
  if (!url) return null;
  try {
    const texture = await textureLoader.loadAsync(url);
    return configureTexture(texture, isColor);
  } catch {
    return null;
  }
};

const getMaterialTextures = async (material: MaterialAsset | null) => {
  const maps = material?.textureMaps;
  const cacheKey = [maps?.DIFF || '', maps?.BUMP || '', maps?.NM || '', maps?.SPEC || ''].join('|');
  if (!cacheKey.replace(/\|/g, '')) {
    return { DIFF: null, BUMP: null, NM: null, SPEC: null };
  }
  if (!materialTextureCache.has(cacheKey)) {
    materialTextureCache.set(cacheKey, Promise.all([
      loadTextureSafe(maps?.DIFF, true),
      loadTextureSafe(maps?.BUMP),
      loadTextureSafe(maps?.NM),
      loadTextureSafe(maps?.SPEC)
    ]).then(([DIFF, BUMP, NM, SPEC]) => ({ DIFF, BUMP, NM, SPEC })));
  }
  return materialTextureCache.get(cacheKey)!;
};

const disposeManagedMaterial = (material: unknown) => {
  if (!(material instanceof MeshPhongMaterial)) return;
  if (!material.userData.__clozManaged) return;
  material.dispose();
};

const applyColorToObject = async (root: Group) => {
  const base = new Color(colors.value.primary);
  const accent = new Color(colors.value.accent);
  const applyVersion = ++materialApplyVersion;
  const selectedMaterialData = selectedMaterialAsset.value;
  const selectedMaps = await getMaterialTextures(selectedMaterialData);
  const renderProperties = getMaterialRenderProperties(selectedMaterialData);
  const nextPatternTexture = await updatePatternTexture();
  let meshIndex = 0;

  root.traverse((child) => {
    if (!(child instanceof Mesh)) return;
    if (applyVersion !== materialApplyVersion) return;

    const originalMaterials = Array.isArray(child.material) ? child.material : [child.material];
    const nextMaterials = originalMaterials.map((sourceMaterial) => {
      if (!sourceMaterial) return sourceMaterial;
      const baseTarget = child.name === 'print-plane'
        ? accent
        : meshIndex === 0
          ? base
          : meshIndex === 1
            ? accent
            : base.clone().offsetHSL(0, 0, -0.06 * (meshIndex % 3));
      const target = nextPatternTexture ? new Color('#ffffff') : baseTarget;
      const source = sourceMaterial as MeshStandardMaterial;
      const nextMaterial = new MeshPhongMaterial({
        color: target,
        transparent: source.transparent || renderProperties.opacity < 1,
        opacity: child.name === 'print-plane' ? source.opacity : renderProperties.opacity,
        side: source.side ?? DoubleSide
      });

      if (nextPatternTexture) {
        nextMaterial.map = nextPatternTexture;
      }
      if (child.name !== 'print-plane') {
        nextMaterial.bumpMap = selectedMaps.BUMP;
        nextMaterial.bumpScale = selectedMaps.BUMP ? renderProperties.bumpScale : 0;
        nextMaterial.normalMap = selectedMaps.NM;
        if (selectedMaps.NM) {
          nextMaterial.normalScale.set(renderProperties.normalScale, renderProperties.normalScale);
        }
        nextMaterial.specularMap = selectedMaps.SPEC;
        nextMaterial.shininess = Math.round(6 + (1 - renderProperties.roughness) * 60);
        const specularValue = Math.round(85 + renderProperties.specularIntensity * 170);
        nextMaterial.specular = new Color(specularValue / 255, specularValue / 255, specularValue / 255);
      }

      nextMaterial.userData.__clozManaged = true;
      nextMaterial.needsUpdate = true;
      meshIndex += 1;
      return nextMaterial;
    });

    originalMaterials.forEach(disposeManagedMaterial);
    child.material = Array.isArray(child.material) ? nextMaterials : nextMaterials[0];
  });
};

const buildFallbackModel = () => {
  const fallback = new Group();
  const baseMaterial = new MeshPhongMaterial({ color: new Color(colors.value.primary), shininess: 10 });
  const accentMaterial = new MeshPhongMaterial({ color: new Color(colors.value.accent), shininess: 18, side: DoubleSide });

  const body = new Mesh(new PlaneGeometry(2.3, 2.8, 6, 8), baseMaterial);
  body.position.set(0, 0.2, 0);
  fallback.add(body);

  const leftSleeve = new Mesh(new PlaneGeometry(0.95, 1.15, 2, 2), baseMaterial.clone());
  leftSleeve.position.set(-1.28, 0.75, 0);
  leftSleeve.rotation.z = 0.45;
  fallback.add(leftSleeve);

  const rightSleeve = new Mesh(new PlaneGeometry(0.95, 1.15, 2, 2), baseMaterial.clone());
  rightSleeve.position.set(1.28, 0.75, 0);
  rightSleeve.rotation.z = -0.45;
  fallback.add(rightSleeve);

  const printPlane = new Mesh(new PlaneGeometry(0.62, 0.62), accentMaterial);
  printPlane.position.set(0, 0.3, 0.03);
  printPlane.name = 'print-plane';
  fallback.add(printPlane);

  fallback.position.y = 0.4;
  return fallback;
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
  root.position.y -= boxBottom + Math.max(modelBoundsSize.y * 0.02, 0.02);

  modelBoundsBox.setFromObject(root);
  modelBoundsBox.getCenter(modelBoundsCenter);
  modelBoundsBox.getSize(modelBoundsSize);

  modelFitRadius = Math.max(modelBoundsSize.length() * 0.5, maxDim * 0.7, 1.8);
  if (floorGrid) {
    floorGrid.position.y = modelBoundsCenter.y - modelBoundsSize.y / 2 - Math.max(modelBoundsSize.y * 0.08, 0.12);
  }
};

const setCameraForView = (view: ViewMode) => {
  if (!camera) return;
  const target = modelBoundsCenter.clone();
  const distance = Math.max(modelFitRadius * 1.9, 3.2);
  const verticalOffset = Math.max(modelBoundsSize.y * 0.12, 0.2);
  const positions: Record<ViewMode, Vector3> = {
    front: target.clone().add(new Vector3(0, verticalOffset, distance)),
    back: target.clone().add(new Vector3(0, verticalOffset, -distance)),
    side: target.clone().add(new Vector3(distance, verticalOffset, 0.18 * distance)),
    '360': target.clone().add(new Vector3(distance * 0.7, Math.max(modelBoundsSize.y * 0.32, 0.45), distance * 0.82))
  };
  camera.position.copy(positions[view]);
  camera.lookAt(target);
  scheduleThreeRender();
};

const renderThreeFrame = () => {
  if (!renderer || !scene || !camera) return;
  if (renderLoopEnabled && activeView.value === '360' && modelGroup) {
    modelGroup.rotation.y += 0.008;
  }
  renderer.render(scene, camera);
};

const scheduleThreeRender = () => {
  if (renderLoopEnabled || animationFrameId) return;
  animationFrameId = requestAnimationFrame(() => {
    animationFrameId = 0;
    renderThreeFrame();
  });
};

const startThreeRenderLoop = () => {
  if (renderLoopEnabled || !renderer || !scene || !camera) return;
  renderLoopEnabled = true;
  const loop = () => {
    if (!renderLoopEnabled) {
      animationFrameId = 0;
      return;
    }
    renderThreeFrame();
    animationFrameId = requestAnimationFrame(loop);
  };
  animationFrameId = requestAnimationFrame(loop);
};

const stopThreeRenderLoop = () => {
  renderLoopEnabled = false;
  cancelAnimationFrame(animationFrameId);
  animationFrameId = 0;
};

const disposeThree = () => {
  stopThreeRenderLoop();
  renderer?.dispose();
  if (threeRootRef.value) {
    threeRootRef.value.innerHTML = '';
  }
  renderer = null;
  scene = null;
  camera = null;
  modelGroup = null;
  floorGrid = null;
  patternTexture?.dispose();
  patternTexture = null;
};

const mountThree = async () => {
  if (!threeRootRef.value || !project.value) return;
  disposeThree();

  const host = threeRootRef.value;
  const width = host.clientWidth || 600;
  const height = host.clientHeight || 500;

  scene = new Scene();
  scene.background = new Color('#0a0a0a');

  camera = new PerspectiveCamera(38, width / height, 0.1, 100);
  renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.setSize(width, height);
  renderer.outputColorSpace = SRGBColorSpace;
  host.appendChild(renderer.domElement);

  scene.add(new HemisphereLight('#e2ecff', '#29231d', 1.2));
  const keyLight = new DirectionalLight('#ffffff', 1.6);
  keyLight.position.set(3, 5, 6);
  scene.add(keyLight);
  const fillLight = new DirectionalLight('#8cc7ff', 0.55);
  fillLight.position.set(-4, 2, -3);
  scene.add(fillLight);

  floorGrid = new GridHelper(18, 24, 0x4a4641, 0x2b2825);
  floorGrid.material.opacity = 0.28;
  floorGrid.material.transparent = true;
  scene.add(floorGrid);

  threeStatus.value = '';
  if (modelUrl.value.endsWith('.glb')) {
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
    try {
      const gltfLoader = new GLTFLoader();
      gltfLoader.setDRACOLoader(dracoLoader);
      const gltf = await gltfLoader.loadAsync(modelUrl.value);
      modelGroup = gltf.scene;
      await applyColorToObject(modelGroup);
      scene.add(modelGroup);
    } catch {
      threeStatus.value = 'GLB load failed, using fallback model';
      modelGroup = buildFallbackModel();
      await applyColorToObject(modelGroup);
      scene.add(modelGroup);
    } finally {
      dracoLoader.dispose();
    }
  } else {
    threeStatus.value = modelUrl.value ? 'Model format not previewable, using fallback model' : '';
    modelGroup = buildFallbackModel();
    await applyColorToObject(modelGroup);
    scene.add(modelGroup);
  }

  if (modelGroup) {
    fitModelToViewport(modelGroup);
  }
  setCameraForView(activeView.value);
  if (activeView.value === '360') {
    startThreeRenderLoop();
  } else {
    scheduleThreeRender();
  }
};

const refreshThreeAppearance = async () => {
  if (!modelGroup || !renderer || !scene || !camera) return;
  await applyColorToObject(modelGroup);
  scheduleThreeRender();
};

const measureCanvasViewport = () => {
  if (!canvasAreaRef.value) return;
  const rect = canvasAreaRef.value.getBoundingClientRect();
  canvasViewport.value = { width: rect.width, height: rect.height };
};

const handleResize = async () => {
  measureCanvasViewport();
  if (!renderer || !camera || !threeRootRef.value) return;
  const width = threeRootRef.value.clientWidth || 600;
  const height = threeRootRef.value.clientHeight || 500;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
  setCameraForView(activeView.value);
  scheduleThreeRender();
};

watch(() => route.params.projectId, async (projectId) => {
  if (typeof projectId === 'string' && projectId) {
    await loadSharedProject(projectId);
  }
}, { immediate: true });

watch(activeView, (value) => {
  if (value === '360') {
    startThreeRenderLoop();
  } else {
    stopThreeRenderLoop();
  }
  setCameraForView(value);
});

watch(() => modelUrl.value, async (nextModel, previousModel) => {
  if (!project.value || nextModel === previousModel) return;
  await nextTick();
  await mountThree();
});

watch(() => [colors.value.primary, colors.value.accent, selectedMaterial.value], () => {
  refreshThreeAppearance();
});

watch(materials, () => {
  refreshThreeAppearance();
}, { deep: true });

watch(designs, () => {
  refreshThreeAppearance();
}, { deep: true });

onMounted(async () => {
  await fetchMaterials();
  await nextTick();
  measureCanvasViewport();
  resizeObserver = new ResizeObserver(() => {
    handleResize();
  });
  if (canvasAreaRef.value) {
    resizeObserver.observe(canvasAreaRef.value);
  }
  if (threeRootRef.value) {
    resizeObserver.observe(threeRootRef.value);
  }
  window.addEventListener('resize', handleResize);
});

onBeforeUnmount(() => {
  resizeObserver?.disconnect();
  resizeObserver = null;
  window.removeEventListener('resize', handleResize);
  disposeThree();
});
</script>

<style scoped>
*,
*::before,
*::after {
  box-sizing: border-box;
}

.share-page {
  min-height: 100vh;
  padding: 24px;
  background:
    radial-gradient(circle at top left, rgba(201, 169, 110, 0.15), transparent 34%),
    radial-gradient(circle at bottom right, rgba(10, 10, 10, 0.08), transparent 28%),
    #f4ede6;
  color: #23180f;
}

.share-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 20px;
}

.share-heading h1 {
  margin: 8px 0 6px;
  font-size: clamp(28px, 3vw, 42px);
  line-height: 1;
}

.share-heading p {
  margin: 0;
  color: rgba(10, 10, 10, 0.5);
  font-size: 14px;
}

.share-kicker,
.share-panel-eyebrow {
  display: inline-flex;
  align-items: center;
  padding: 6px 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.72);
  border: 1px solid rgba(10, 10, 10, 0.08);
  text-transform: uppercase;
  letter-spacing: 0.14em;
  font-size: 10px;
  font-weight: 700;
}

.share-link-bar {
  width: min(560px, 100%);
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 10px;
  padding: 10px;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.88);
  border: 1px solid rgba(10, 10, 10, 0.08);
  box-shadow: 0 24px 54px rgba(10, 10, 10, 0.06);
  backdrop-filter: blur(18px);
}

.share-link-value {
  min-width: 0;
  height: 44px;
  display: flex;
  align-items: center;
  padding: 0 14px;
  border-radius: 12px;
  background: #fff;
  border: 1px solid rgba(10, 10, 10, 0.08);
  font-size: 13px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.share-link-copy {
  height: 44px;
  padding: 0 18px;
  border: none;
  border-radius: 12px;
  background: #c9a96e;
  color: #fff;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
}

.share-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 18px;
  min-height: calc(100vh - 170px);
}

.share-panel {
  min-height: 680px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 18px;
  border-radius: 28px;
  background: rgba(255, 255, 255, 0.86);
  border: 1px solid rgba(100, 77, 54, 0.1);
  box-shadow: 0 24px 60px rgba(10, 10, 10, 0.06);
  backdrop-filter: blur(18px);
}

.share-panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.share-panel-head h2 {
  margin: 8px 0 0;
  font-size: 24px;
}

.share-dimension,
.share-note {
  color: rgba(10, 10, 10, 0.45);
  font-size: 13px;
}

.share-canvas-area,
.share-three-root {
  position: relative;
  flex: 1;
  min-height: 0;
  border-radius: 22px;
  overflow: hidden;
}

.share-canvas-area {
  background:
    linear-gradient(0deg, rgba(10, 10, 10, 0.05) 1px, transparent 1px),
    linear-gradient(90deg, rgba(10, 10, 10, 0.05) 1px, transparent 1px),
    #f8f3ee;
  background-size: 24px 24px;
}

.share-stage {
  position: absolute;
  left: 50%;
  top: 50%;
  transform-origin: center;
}

.share-surface {
  position: relative;
  overflow: hidden;
  background: #fff;
  box-shadow: 0 20px 50px rgba(10, 10, 10, 0.1);
}

.pattern-svg-preview {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: contain;
  pointer-events: none;
}

.pattern-piece-overlay {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.pattern-fallback-grid {
  width: 100%;
  height: 100%;
  background:
    linear-gradient(0deg, rgba(10, 10, 10, 0.06) 1px, transparent 1px),
    linear-gradient(90deg, rgba(10, 10, 10, 0.06) 1px, transparent 1px),
    #f7f0e8;
  background-size: 22px 22px;
}

.share-overlay {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.share-overlay :deep(.editor-node) {
  cursor: default;
}

.share-view-switch {
  display: inline-flex;
  gap: 8px;
  flex-wrap: wrap;
}

.share-view-btn {
  height: 34px;
  padding: 0 12px;
  border: 1px solid rgba(10, 10, 10, 0.08);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.72);
  color: rgba(10, 10, 10, 0.55);
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}

.share-view-btn.active {
  background: #c9a96e;
  color: #fff;
  border-color: #c9a96e;
}

.share-three-root {
  background: #0a0a0a;
}

.share-state {
  min-height: calc(100vh - 180px);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  color: rgba(10, 10, 10, 0.6);
}

.share-state.error {
  color: #8a3a24;
}

.spinner {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 3px solid rgba(201, 169, 110, 0.1);
  border-top-color: #c9a96e;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 1100px) {
  .share-layout {
    grid-template-columns: 1fr;
  }

  .share-panel {
    min-height: 560px;
  }
}

@media (max-width: 760px) {
  .share-page {
    padding: 16px;
  }

  .share-header,
  .share-panel-head {
    flex-direction: column;
    align-items: stretch;
  }

  .share-link-bar {
    width: 100%;
    grid-template-columns: 1fr;
  }

  .share-link-copy {
    width: 100%;
  }

  .share-panel {
    min-height: 460px;
    padding: 14px;
    border-radius: 20px;
  }
}
</style>
