<script setup lang="ts">
import type { MoveControl } from '@utils/editorMath';

defineProps<{
  width: number;
  height: number;
  x: number;
  y: number;
  rotation: number;
  controls: Array<{ id: MoveControl }>;
  showRotate?: boolean;
}>();

const emit = defineEmits<{
  drag: [event: PointerEvent];
  resize: [control: MoveControl, event: PointerEvent];
  rotate: [event: PointerEvent];
  dblclick: [];
}>();
</script>

<template>
  <div
    class="move-box"
    :style="{
      width: `${width}px`,
      height: `${height}px`,
      transform: `translate(${x}px, ${y}px) rotate(${rotation}deg)`
    }"
    @pointerdown.stop="emit('drag', $event)"
    @dblclick.stop="emit('dblclick')"
  >
    <button
      v-for="control in controls"
      :key="control.id"
      class="move-box-control"
      :class="`control-${control.id}`"
      type="button"
      @pointerdown.stop="emit('resize', control.id, $event)"
    ></button>
    <button v-if="showRotate !== false" class="move-box-rotate" type="button" @pointerdown.stop="emit('rotate', $event)">
      <svg viewBox="0 0 24 24"><path d="M21 2v6h-6" /><path d="M20.49 15A9 9 0 1 1 17 5.13L21 8" /></svg>
    </button>
  </div>
</template>

<style scoped>
.move-box {
  position: absolute;
  left: 0;
  top: 0;
  border: 2px solid var(--accent);
  box-shadow: 0 0 0 9999px rgba(14, 165, 233, 0.02);
  transform-origin: center;
  z-index: 6;
  cursor: grab;
}

.move-box-control,
.move-box-rotate {
  position: absolute;
  padding: 0;
  border: none;
}

.move-box-control {
  width: 14px;
  height: 14px;
  border: 2px solid #fff;
  border-radius: 50%;
  background: var(--accent);
  box-shadow: 0 4px 10px rgba(14, 165, 233, 0.3);
}

.control-lt { left: -8px; top: -8px; }
.control-rt { right: -8px; top: -8px; }
.control-lb { left: -8px; bottom: -8px; }
.control-rb { right: -8px; bottom: -8px; }
.control-ct { left: 50%; top: -8px; width: 14px; height: 8px; border-radius: 6px; transform: translateX(-50%); }
.control-cb { left: 50%; bottom: -8px; width: 14px; height: 8px; border-radius: 6px; transform: translateX(-50%); }
.control-lc { left: -8px; top: 50%; width: 8px; height: 14px; border-radius: 6px; transform: translateY(-50%); }
.control-rc { right: -8px; top: 50%; width: 8px; height: 14px; border-radius: 6px; transform: translateY(-50%); }

.move-box-rotate {
  left: 50%;
  bottom: -46px;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 0 4px rgba(0, 0, 0, 0.3);
  color: #595959;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.move-box-rotate svg {
  width: 16px;
  height: 16px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}
</style>
