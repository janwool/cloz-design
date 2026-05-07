import { ref, type ComputedRef, type Ref } from 'vue';
import {
  absVector,
  get360AngleOfVectors,
  getAbsOrthographic,
  getMoveBoxCenterByScaleAndArrow,
  getOpVector,
  getRotateVector,
  getXYScaleByDirection,
  pointSub,
  unitVector,
  type MoveControl,
  type Point
} from '@utils/editorMath';
import { detectRectOverlap, normalizeRect } from '@utils/editorDraggable';

type DragMode = 'move' | 'resize' | 'rotate';

export type DraggableDesign = {
  id: string;
  type: 'image' | 'text';
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  fontSize?: number;
  fontFamily?: string;
  data?: {
    text?: string;
  };
};

type InteractionState = {
  mode: DragMode;
  layerId: string;
  direction?: MoveControl;
  selectedStartMap?: Record<string, { x: number; y: number; width: number; height: number; rotation: number; fontSize?: number }>;
  pointerId: number;
  startClientX: number;
  startClientY: number;
  startX: number;
  startY: number;
  startWidth: number;
  startHeight: number;
  startRotation: number;
  centerX: number;
  centerY: number;
};

type ChangePayload = Array<{ uuid: string; changes: Record<string, any>[] }>;

export const useEditorDraggable = (options: {
  designs: Ref<DraggableDesign[]>;
  selectedUuids: Ref<string[]>;
  selectedDesign: ComputedRef<DraggableDesign | null>;
  selectedBounds: ComputedRef<{ x: number; y: number; width: number; height: number } | null>;
  editorSurfaceRef: Ref<HTMLDivElement | null>;
  stageScale: ComputedRef<number>;
  zoomLevel: Ref<number>;
  clamp: (value: number, min: number, max: number) => number;
  measureTextHeight?: (text: string, width: number, fontSize: number, fontFamily: string) => number;
  emitChange: (changes: ChangePayload) => void;
  setSelectedUuids: (uuids: string[]) => void;
  onInteractionChange?: () => void;
}) => {
  const regionSelection = ref<{ start: Point; end: Point } | null>(null);
  const interaction = ref<InteractionState | null>(null);

  const getSurfaceSize = () => ({
    width: options.editorSurfaceRef.value?.clientWidth || 680,
    height: options.editorSurfaceRef.value?.clientHeight || 520
  });

  const getCanvasScale = () => Math.max(options.stageScale.value, 0.01);

  const getRegionBoxStyle = () => {
    if (!regionSelection.value) return {};
    const [x1, y1, x2, y2] = normalizeRect(regionSelection.value.start, regionSelection.value.end);
    return {
      left: `${x1}px`,
      top: `${y1}px`,
      width: `${x2 - x1}px`,
      height: `${y2 - y1}px`
    };
  };

  const clearInteraction = () => {
    interaction.value = null;
  };

  const applyPointerTransform = (event: PointerEvent) => {
    if (!interaction.value) return;
    const state = interaction.value;
    const activeDesigns = options.selectedUuids.value.length > 1
      ? options.designs.value.filter((item) => options.selectedUuids.value.includes(item.id))
      : options.designs.value.filter((item) => item.id === state.layerId);
    if (!activeDesigns.length) return;
    const design = activeDesigns[0];
    const { width: surfaceWidth, height: surfaceHeight } = getSurfaceSize();
    const scale = getCanvasScale();
    const dx = (event.clientX - state.startClientX) / scale;
    const dy = (event.clientY - state.startClientY) / scale;

    if (state.mode === 'move') {
      options.emitChange(activeDesigns.map((item) => ({
        uuid: item.id,
        changes: [{
          left: options.clamp((state.selectedStartMap?.[item.id]?.x ?? item.x) + dx, 0, surfaceWidth - item.width),
          top: options.clamp((state.selectedStartMap?.[item.id]?.y ?? item.y) + dy, 0, surfaceHeight - item.height)
        }]
      })));
    } else if (state.mode === 'resize') {
      const direction = state.direction || 'rb';
      const pointerVector = { x: dx, y: dy };
      const opVector = getRotateVector(getOpVector({ x: state.startWidth, y: state.startHeight }, direction), state.startRotation);
      const opUnitVector = unitVector(opVector);
      const distOrth = getAbsOrthographic(pointerVector, opUnitVector);
      const distDirection = absVector(opVector) * 2 || 1;
      const scale = Math.max(0.2, (distOrth + distDirection) / distDirection);
      const scaleRatio = getXYScaleByDirection(direction, scale);
      const moveBoxCenter = getMoveBoxCenterByScaleAndArrow({
        x: state.startX,
        y: state.startY,
        width: state.startWidth,
        height: state.startHeight,
        rotation: state.startRotation
      }, direction, scale);

      options.emitChange(activeDesigns.map((item) => {
        const startMeta = state.selectedStartMap?.[item.id];
        const startWidth = startMeta?.width ?? item.width;
        const startHeight = startMeta?.height ?? item.height;
        const startX = startMeta?.x ?? item.x;
        const startY = startMeta?.y ?? item.y;
        const startFontSize = startMeta?.fontSize || item.fontSize || 34;
        const nextScale = scale;

        if (options.selectedUuids.value.length === 1) {
          const width = options.clamp(state.startWidth * scaleRatio.x, 56, surfaceWidth);
          const nextFontSize = item.type === 'text'
            ? options.clamp(startFontSize * nextScale, 12, 120)
            : item.fontSize;
          const measuredHeight = item.type === 'text' && options.measureTextHeight
            ? options.measureTextHeight(item.data?.text || 'CLOZ', width, nextFontSize || 34, item.fontFamily || "'Helvetica Neue', Arial, sans-serif")
            : options.clamp(state.startHeight * scaleRatio.y, item.type === 'text' ? 32 : 56, surfaceHeight);
          const height = options.clamp(measuredHeight, item.type === 'text' ? 32 : 56, surfaceHeight);
          const left = options.clamp(moveBoxCenter.x - width / 2, 0, Math.max(surfaceWidth - width, 0));
          const top = options.clamp(moveBoxCenter.y - height / 2, 0, Math.max(surfaceHeight - height, 0));
          return {
            uuid: item.id,
            changes: [{
              left,
              top,
              width,
              height,
              fontSize: nextFontSize
            }]
          };
        }

        const boxCenter = { x: state.startX + state.startWidth / 2, y: state.startY + state.startHeight / 2 };
        const itemCenter = { x: startX + startWidth / 2, y: startY + startHeight / 2 };
        const diff = pointSub(itemCenter, boxCenter);
        const rebackDiff = getRotateVector(diff, -state.startRotation);
        const sx = rebackDiff.x * scaleRatio.x;
        const sy = rebackDiff.y * scaleRatio.y;
        const rotatedAndScaled = getRotateVector({ x: sx, y: sy }, state.startRotation);
        const tx = rotatedAndScaled.x + moveBoxCenter.x;
        const ty = rotatedAndScaled.y + moveBoxCenter.y;
        const width = options.clamp(startWidth * scaleRatio.x, 56, surfaceWidth);
        const nextFontSize = item.type === 'text'
          ? options.clamp(startFontSize * nextScale, 12, 120)
          : item.fontSize;
        const measuredHeight = item.type === 'text' && options.measureTextHeight
          ? options.measureTextHeight(item.data?.text || 'CLOZ', width, nextFontSize || 34, item.fontFamily || "'Helvetica Neue', Arial, sans-serif")
          : options.clamp(startHeight * scaleRatio.y, item.type === 'text' ? 32 : 56, surfaceHeight);
        const height = options.clamp(measuredHeight, item.type === 'text' ? 32 : 56, surfaceHeight);
        return {
          uuid: item.id,
          changes: [{
            left: options.clamp(tx - width / 2, 0, Math.max(surfaceWidth - width, 0)),
            top: options.clamp(ty - height / 2, 0, Math.max(surfaceHeight - height, 0)),
            width,
            height,
            fontSize: nextFontSize
          }]
        };
      }));
    } else if (state.mode === 'rotate') {
      const startVector = { x: state.startClientX - state.centerX, y: state.startClientY - state.centerY };
      const endVector = { x: event.clientX - state.centerX, y: event.clientY - state.centerY };
      const angle = get360AngleOfVectors(startVector, endVector) * 180 / Math.PI;
      options.emitChange(activeDesigns.map((item) => {
        if (options.selectedUuids.value.length === 1) {
          return { uuid: item.id, changes: [{ rotate: state.startRotation + angle }] };
        }
        const startMeta = state.selectedStartMap?.[item.id];
        const startWidth = startMeta?.width ?? item.width;
        const startHeight = startMeta?.height ?? item.height;
        const startX = startMeta?.x ?? item.x;
        const startY = startMeta?.y ?? item.y;
        const startRotation = startMeta?.rotation ?? item.rotation;
        const boxCenter = { x: state.startX + state.startWidth / 2, y: state.startY + state.startHeight / 2 };
        const itemCenter = { x: startX + startWidth / 2, y: startY + startHeight / 2 };
        const diff = pointSub(itemCenter, boxCenter);
        const rotated = getRotateVector(diff, angle);
        const tx = rotated.x + boxCenter.x;
        const ty = rotated.y + boxCenter.y;
        return {
          uuid: item.id,
          changes: [{
            left: options.clamp(tx - startWidth / 2, 0, Math.max(surfaceWidth - startWidth, 0)),
            top: options.clamp(ty - startHeight / 2, 0, Math.max(surfaceHeight - startHeight, 0)),
            rotate: startRotation + angle
          }]
        };
      }));
    }

    options.onInteractionChange?.();
  };

  const startInteraction = (design: DraggableDesign, event: PointerEvent, mode: DragMode) => {
    if (event.shiftKey) {
      options.setSelectedUuids(options.selectedUuids.value.includes(design.id)
        ? options.selectedUuids.value.filter((id) => id !== design.id)
        : [...options.selectedUuids.value, design.id]);
      return;
    }

    if (!options.selectedUuids.value.includes(design.id)) {
      options.setSelectedUuids([design.id]);
    }

    const rect = options.editorSurfaceRef.value?.getBoundingClientRect();
    interaction.value = {
      mode,
      layerId: design.id,
      pointerId: event.pointerId,
      selectedStartMap: Object.fromEntries(
        options.designs.value
          .filter((item) => options.selectedUuids.value.includes(item.id) || item.id === design.id)
          .map((item) => [item.id, { x: item.x, y: item.y, width: item.width, height: item.height, rotation: item.rotation, fontSize: item.fontSize }])
      ),
      startClientX: event.clientX,
      startClientY: event.clientY,
      startX: design.x,
      startY: design.y,
      startWidth: design.width,
      startHeight: design.height,
      startRotation: design.rotation,
      centerX: rect ? rect.left + (design.x + design.width / 2) * getCanvasScale() : event.clientX,
      centerY: rect ? rect.top + (design.y + design.height / 2) * getCanvasScale() : event.clientY
    };

    options.onInteractionChange?.();
  };

  const startDesignDrag = (design: DraggableDesign, event: PointerEvent) => {
    startInteraction(design, event, 'move');
  };

  const startMoveBoxDrag = (event: PointerEvent) => {
    if (!options.selectedDesign.value) return;
    startInteraction(options.selectedDesign.value, event, 'move');
  };

  const startMoveBoxResize = (direction: MoveControl, event: PointerEvent) => {
    if (!options.selectedBounds.value || !options.selectedUuids.value.length) return;
    interaction.value = {
      mode: 'resize',
      layerId: options.selectedUuids.value[0],
      direction,
      pointerId: event.pointerId,
      startClientX: event.clientX,
      startClientY: event.clientY,
      selectedStartMap: Object.fromEntries(
        options.designs.value
          .filter((item) => options.selectedUuids.value.includes(item.id))
          .map((item) => [item.id, { x: item.x, y: item.y, width: item.width, height: item.height, rotation: item.rotation, fontSize: item.fontSize }])
      ),
      startX: options.selectedBounds.value.x,
      startY: options.selectedBounds.value.y,
      startWidth: options.selectedBounds.value.width,
      startHeight: options.selectedBounds.value.height,
      startRotation: options.selectedUuids.value.length === 1 && options.selectedDesign.value ? options.selectedDesign.value.rotation : 0,
      centerX: 0,
      centerY: 0
    };
  };

  const startMoveBoxRotate = (event: PointerEvent) => {
    if (!options.selectedBounds.value || !options.editorSurfaceRef.value || !options.selectedUuids.value.length) return;
    const rect = options.editorSurfaceRef.value.getBoundingClientRect();
    interaction.value = {
      mode: 'rotate',
      layerId: options.selectedUuids.value[0],
      pointerId: event.pointerId,
      startClientX: event.clientX,
      startClientY: event.clientY,
      selectedStartMap: Object.fromEntries(
        options.designs.value
          .filter((item) => options.selectedUuids.value.includes(item.id))
          .map((item) => [item.id, { x: item.x, y: item.y, width: item.width, height: item.height, rotation: item.rotation, fontSize: item.fontSize }])
      ),
      startX: options.selectedBounds.value.x,
      startY: options.selectedBounds.value.y,
      startWidth: options.selectedBounds.value.width,
      startHeight: options.selectedBounds.value.height,
      startRotation: options.selectedUuids.value.length === 1 && options.selectedDesign.value ? options.selectedDesign.value.rotation : 0,
      centerX: rect.left + (options.selectedBounds.value.x + options.selectedBounds.value.width / 2) * getCanvasScale(),
      centerY: rect.top + (options.selectedBounds.value.y + options.selectedBounds.value.height / 2) * getCanvasScale()
    };
  };

  const handleGlobalPointerMove = (event: PointerEvent) => {
    if (regionSelection.value && options.editorSurfaceRef.value) {
      const rect = options.editorSurfaceRef.value.getBoundingClientRect();
      const zoom = getCanvasScale();
      regionSelection.value = {
        ...regionSelection.value,
        end: {
          x: (event.clientX - rect.left) / zoom,
          y: (event.clientY - rect.top) / zoom
        }
      };
      return;
    }
    applyPointerTransform(event);
  };

  const handleGlobalPointerUp = () => {
    if (regionSelection.value && options.editorSurfaceRef.value) {
      const selectionRect = normalizeRect(regionSelection.value.start, regionSelection.value.end);
      const nextSelected = options.designs.value
        .filter((design) => detectRectOverlap(selectionRect, [design.x, design.y, design.x + design.width, design.y + design.height]))
        .map((design) => design.id);
      options.setSelectedUuids(nextSelected);
      regionSelection.value = null;
    }
    clearInteraction();
  };

  const handleSurfacePointerDown = (event: PointerEvent) => {
    if (!options.editorSurfaceRef.value) return;
    const rect = options.editorSurfaceRef.value.getBoundingClientRect();
    const zoom = getCanvasScale();
    const point = {
      x: (event.clientX - rect.left) / zoom,
      y: (event.clientY - rect.top) / zoom
    };
    regionSelection.value = { start: point, end: point };
    options.setSelectedUuids([]);
  };

  return {
    regionSelection,
    getRegionBoxStyle,
    startDesignDrag,
    startMoveBoxDrag,
    startMoveBoxResize,
    startMoveBoxRotate,
    handleGlobalPointerMove,
    handleGlobalPointerUp,
    handleSurfacePointerDown
  };
};
