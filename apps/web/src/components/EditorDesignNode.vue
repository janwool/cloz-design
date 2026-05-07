<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';

const props = defineProps<{
  design: {
    id: string;
    name: string;
    type: 'image' | 'text' | 'shape';
    x: number;
    y: number;
    width: number;
    height: number;
    rotation: number;
    opacity: number;
    color?: string;
    fontSize?: number;
    fontFamily?: string;
    data: {
      src?: string;
      text?: string;
      shapeType?: 'rectangle' | 'circle' | 'triangle' | 'star' | 'line';
      fill?: string;
      stroke?: string;
      strokeWidth?: number;
      radius?: number;
      lineDash?: number;
    };
  };
  selected?: boolean;
  accentColor?: string;
  isEditing?: boolean;
  editValue?: string;
}>();

const emit = defineEmits<{
  pointerdown: [event: PointerEvent];
  dblclick: [];
  updateEditValue: [value: string];
  commitEdit: [];
  cancelEdit: [];
}>();

const textareaRef = ref<HTMLTextAreaElement | null>(null);

const handlePointerDown = (event: PointerEvent) => {
  emit('pointerdown', event);
};

const handleDoubleClick = () => {
  emit('dblclick');
};

watch(() => props.isEditing, async (value) => {
  if (!value) return;
  await nextTick();
  textareaRef.value?.focus();
  textareaRef.value?.select();
});

const handleEditKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape') {
    event.preventDefault();
    emit('cancelEdit');
  } else if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    emit('commitEdit');
  }
};

const shapeSvg = computed(() => {
  if (props.design.type !== 'shape') return null;
  const width = Math.max(props.design.width, 1);
  const height = Math.max(props.design.height, 1);
  const shapeType = props.design.data.shapeType || 'rectangle';
  const fill = props.design.data.fill || props.accentColor || '#0EA5E9';
  const stroke = props.design.data.stroke || 'transparent';
  const strokeWidth = Number(props.design.data.strokeWidth) || 0;
  const dash = Number(props.design.data.lineDash) || 0;
  const radius = Math.max(0, Math.min(1, Number(props.design.data.radius) || 0));
  const common = {
    fill: shapeType === 'line' ? 'none' : fill,
    stroke: shapeType === 'line' ? (stroke === 'transparent' ? fill : stroke) : stroke,
    strokeWidth,
    strokeDasharray: dash > 0 ? `${dash}` : undefined,
    strokeLinecap: 'round',
    strokeLinejoin: 'round'
  };

  const starPoints = (() => {
    const cx = width / 2;
    const cy = height / 2;
    const outer = Math.min(width, height) / 2;
    const inner = outer * 0.5;
    const points: string[] = [];
    for (let i = 0; i < 10; i += 1) {
      const angle = -Math.PI / 2 + i * Math.PI / 5;
      const r = i % 2 === 0 ? outer : inner;
      points.push(`${cx + Math.cos(angle) * r},${cy + Math.sin(angle) * r}`);
    }
    return points.join(' ');
  })();

  const trianglePoints = `${width / 2},0 ${width},${height} 0,${height}`;
  const rx = (Math.min(width, height) / 2) * radius;

  return {
    shapeType,
    attrs: common,
    width,
    height,
    rx,
    trianglePoints,
    starPoints
  };
});
</script>

<template>
  <div
    class="editor-node"
    :class="[`node-${design.type}`, { selected }]"
    :data-uuid="design.id"
    :style="{
      left: '0px',
      top: '0px',
      width: `${design.width}px`,
      height: `${design.height}px`,
      opacity: `${design.opacity}`,
      transform: `translate(${design.x}px, ${design.y}px) rotate(${design.rotation}deg)`,
      zIndex: selected ? 4 : 2
    }"
    @pointerdown.stop="design.type !== 'shape' && !isEditing ? handlePointerDown($event) : undefined"
    @dblclick.stop="design.type !== 'shape' && !isEditing ? handleDoubleClick() : undefined"
  >
    <img v-if="design.type === 'image'" :src="design.data.src" :alt="design.name" draggable="false" />
    <svg
      v-else-if="design.type === 'shape' && shapeSvg"
      class="editor-node-shape"
      :viewBox="`0 0 ${shapeSvg.width} ${shapeSvg.height}`"
      @dblclick.stop="handleDoubleClick()"
    >
      <template v-if="shapeSvg.shapeType === 'rectangle'">
        <rect
          class="shape-hit"
          x="0"
          y="0"
          :width="shapeSvg.width"
          :height="shapeSvg.height"
          :rx="shapeSvg.rx"
          :ry="shapeSvg.rx"
          fill="transparent"
          stroke="transparent"
          :stroke-width="Math.max(shapeSvg.attrs.strokeWidth || 0, 12)"
          @pointerdown.stop="handlePointerDown"
        />
        <rect
          class="shape-render"
          x="0"
          y="0"
          :width="shapeSvg.width"
          :height="shapeSvg.height"
          :rx="shapeSvg.rx"
          :ry="shapeSvg.rx"
          v-bind="shapeSvg.attrs"
        />
      </template>
      <template v-else-if="shapeSvg.shapeType === 'circle'">
        <ellipse
          class="shape-hit"
          :cx="shapeSvg.width / 2"
          :cy="shapeSvg.height / 2"
          :rx="shapeSvg.width / 2"
          :ry="shapeSvg.height / 2"
          fill="transparent"
          stroke="transparent"
          :stroke-width="Math.max(shapeSvg.attrs.strokeWidth || 0, 12)"
          @pointerdown.stop="handlePointerDown"
        />
        <ellipse
          class="shape-render"
          :cx="shapeSvg.width / 2"
          :cy="shapeSvg.height / 2"
          :rx="shapeSvg.width / 2"
          :ry="shapeSvg.height / 2"
          v-bind="shapeSvg.attrs"
        />
      </template>
      <template v-else-if="shapeSvg.shapeType === 'triangle'">
        <polygon
          class="shape-hit"
          :points="shapeSvg.trianglePoints"
          fill="transparent"
          stroke="transparent"
          :stroke-width="Math.max(shapeSvg.attrs.strokeWidth || 0, 12)"
          @pointerdown.stop="handlePointerDown"
        />
        <polygon
          class="shape-render"
          :points="shapeSvg.trianglePoints"
          v-bind="shapeSvg.attrs"
        />
      </template>
      <template v-else-if="shapeSvg.shapeType === 'star'">
        <polygon
          class="shape-hit"
          :points="shapeSvg.starPoints"
          fill="transparent"
          stroke="transparent"
          :stroke-width="Math.max(shapeSvg.attrs.strokeWidth || 0, 12)"
          @pointerdown.stop="handlePointerDown"
        />
        <polygon
          class="shape-render"
          :points="shapeSvg.starPoints"
          v-bind="shapeSvg.attrs"
        />
      </template>
      <template v-else>
        <line
          class="shape-hit"
          x1="0"
          :y1="shapeSvg.height / 2"
          :x2="shapeSvg.width"
          :y2="shapeSvg.height / 2"
          stroke="transparent"
          :stroke-width="Math.max(shapeSvg.attrs.strokeWidth || 0, 12)"
          stroke-linecap="round"
          @pointerdown.stop="handlePointerDown"
        />
        <line
          class="shape-render"
          x1="0"
          :y1="shapeSvg.height / 2"
          :x2="shapeSvg.width"
          :y2="shapeSvg.height / 2"
          v-bind="shapeSvg.attrs"
        />
      </template>
    </svg>
    <div
      v-else
      class="editor-node-text"
      :style="{
        color: design.color || accentColor || '#0EA5E9',
        fontSize: `${design.fontSize || 34}px`,
        fontFamily: design.fontFamily || `'Helvetica Neue', Arial, sans-serif`
      }"
    >
      <textarea
        v-if="isEditing"
        ref="textareaRef"
        class="editor-node-textarea"
        :value="editValue ?? design.data.text"
        @pointerdown.stop
        @dblclick.stop
        @input="emit('updateEditValue', ($event.target as HTMLTextAreaElement).value)"
        @blur="emit('commitEdit')"
        @keydown="handleEditKeydown"
      />
      <span v-else>{{ design.data.text }}</span>
    </div>
  </div>
</template>

<style scoped>
.editor-node {
  position: absolute;
  left: 0;
  top: 0;
  transform-origin: center;
  cursor: move;
  user-select: none;
}

.node-shape {
  pointer-events: none;
}

.editor-node.selected {
  outline: 1px solid rgba(14, 165, 233, 0.45);
  outline-offset: 1px;
}

.editor-node img,
.editor-node-shape {
  width: 100%;
  height: 100%;
  display: block;
  pointer-events: none;
}

.editor-node img {
  object-fit: contain;
}

.editor-node-shape {
  overflow: visible;
  pointer-events: none;
}

.shape-hit {
  pointer-events: auto;
}

.shape-render {
  pointer-events: none;
}

.editor-node-text {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-align: center;
  background: rgba(255, 255, 255, 0.14);
  border: 1px dashed rgba(148, 163, 184, 0.45);
  pointer-events: auto;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  line-height: 1.25;
}

.editor-node-text span {
  display: block;
  width: 100%;
  pointer-events: none;
  white-space: inherit;
  overflow-wrap: inherit;
}

.editor-node-textarea {
  width: 100%;
  height: 100%;
  padding: 8px 12px;
  border: none;
  outline: none;
  resize: none;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.92);
  color: inherit;
  font: inherit;
  line-height: inherit;
  text-align: center;
  pointer-events: auto;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
</style>
