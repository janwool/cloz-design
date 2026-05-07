<template>
  <div class="workspace-preview">
    <div class="main-area">
      <aside class="tool-palette">
        <button v-for="tool in toolLabels" :key="tool" class="tool-btn" type="button">
          <span>{{ tool }}</span>
        </button>
      </aside>

      <section class="panel-2d">
        <div class="panel-header">
          <span class="panel-title">Pattern Editor</span>
          <div class="panel-controls">
            <button class="panel-ctrl-btn" type="button">100%</button>
          </div>
        </div>
        <div class="canvas-area">
          <div class="pattern-stage">
            <div class="editor-surface">
              <img v-if="patternSvgUrl" class="pattern-svg-preview" :src="patternSvgUrl" :alt="`${title} pattern`" />
              <img v-else class="preview-image" :src="previewImage" :alt="title" />
            </div>
          </div>
        </div>
      </section>

      <section class="panel-3d">
        <div class="panel-header-dark">
          <span class="panel-title-dark">3D Preview</span>
          <div class="view-modes">
            <button v-for="mode in ['Front', 'Back', 'Side']" :key="mode" class="view-btn" type="button">{{ mode }}</button>
          </div>
        </div>
        <div class="viewport">
          <img class="preview-image cover" :src="previewImage" :alt="title" />
          <span :class="['preview-badge', accessLabel === 'Pro' ? 'pro' : 'free']">{{ accessLabel }}</span>
          <div class="material-chip">
            <span>{{ categoryName }}</span>
          </div>
        </div>
      </section>

      <aside class="props-panel">
        <div class="prop-section">
          <div class="prop-header">
            <span class="prop-header-title">Browse</span>
          </div>
          <div class="prop-body">
            <div v-for="feature in features.slice(0, 4)" :key="feature" class="feature-item">
              <svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12" /></svg>
              {{ feature }}
            </div>
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  title: string;
  previewImage: string;
  patternSvgUrl?: string;
  categoryName: string;
  accessLabel?: string;
  features: string[];
}>(), {
  patternSvgUrl: '',
  accessLabel: 'Free'
});

const toolLabels = ['Sel', 'Txt', 'Shp', 'Img', 'Pan'];
</script>

<style scoped>
.workspace-preview {
  overflow: hidden;
  border: 1px solid rgba(148, 163, 184, 0.18);
  border-radius: 28px;
  background: rgba(255, 255, 255, 0.78);
  box-shadow: 0 26px 70px rgba(15, 23, 42, 0.08);
}

.main-area {
  display: grid;
  grid-template-columns: 64px minmax(0, 1fr) minmax(320px, 0.85fr) 280px;
  min-height: 720px;
}

.tool-palette {
  background: #242220;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 16px 0;
}

.tool-btn {
  width: 44px;
  height: 44px;
  border: none;
  border-radius: 12px;
  background: #302d2b;
  color: #d7d2cc;
  font: inherit;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.04em;
}

.panel-2d,
.panel-3d,
.props-panel {
  min-width: 0;
}

.panel-2d {
  background: var(--surface);
  border-right: 1px solid rgba(148, 163, 184, 0.18);
}

.panel-3d {
  background: #171513;
  border-right: 1px solid rgba(148, 163, 184, 0.1);
}

.props-panel {
  padding: 18px;
  background: rgba(248, 250, 252, 0.8);
}

.panel-header,
.panel-header-dark {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 42px;
  padding: 0 14px;
  border-bottom: 1px solid rgba(148, 163, 184, 0.18);
}

.panel-header-dark {
  border-bottom-color: rgba(255, 255, 255, 0.08);
}

.panel-title,
.panel-title-dark,
.prop-header-title {
  color: var(--text-muted);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.panel-title-dark {
  color: rgba(255, 255, 255, 0.6);
}

.panel-controls,
.view-modes {
  display: flex;
  align-items: center;
  gap: 8px;
}

.panel-ctrl-btn,
.view-btn {
  border: none;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.12);
  color: inherit;
  font: inherit;
  font-size: 11px;
  padding: 6px 10px;
}

.canvas-area {
  display: grid;
  place-items: center;
  height: calc(100% - 42px);
  min-height: 678px;
  padding: 24px;
  background-color: var(--surface);
  background-image: radial-gradient(circle, #ddd 1px, transparent 1px);
  background-size: 20px 20px;
}

.pattern-stage {
  width: min(100%, 680px);
}

.editor-surface {
  display: grid;
  place-items: center;
  width: 100%;
  aspect-ratio: 680 / 520;
  border-radius: 18px;
  border: 1px solid rgba(148, 163, 184, 0.26);
  background: rgba(255, 255, 255, 0.7);
  overflow: hidden;
  box-shadow: 0 18px 48px rgba(15, 23, 42, 0.08);
}

.pattern-svg-preview,
.preview-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.viewport {
  position: relative;
  height: calc(100% - 42px);
  min-height: 678px;
  overflow: hidden;
}

.preview-image.cover {
  object-fit: cover;
}

.preview-badge {
  position: absolute;
  top: 16px;
  left: 16px;
  padding: 6px 14px;
  border-radius: 999px;
  color: #fff;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
}

.preview-badge.free { background: linear-gradient(135deg, #10b981, #22c55e); }
.preview-badge.pro { background: linear-gradient(135deg, #8b5cf6, #a78bfa); }

.material-chip {
  position: absolute;
  left: 16px;
  bottom: 16px;
  padding: 10px 14px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.66);
  color: #fff;
  font-size: 12px;
}

.prop-section {
  display: grid;
  gap: 14px;
}

.prop-body {
  display: grid;
  gap: 10px;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  background: rgba(255, 255, 255, 0.8);
  border: 1px solid var(--border);
  border-radius: 14px;
  font-size: 14px;
  color: var(--text);
}

.feature-item svg {
  width: 18px;
  height: 18px;
  stroke: var(--success);
  stroke-width: 2;
  fill: none;
  flex-shrink: 0;
}

@media (max-width: 1080px) {
  .main-area {
    grid-template-columns: 64px 1fr;
  }

  .panel-3d,
  .props-panel {
    display: none;
  }
}

@media (max-width: 768px) {
  .main-area {
    grid-template-columns: 1fr;
    min-height: auto;
  }

  .tool-palette {
    flex-direction: row;
    justify-content: center;
    padding: 12px;
  }

  .panel-2d {
    border-right: none;
  }

  .canvas-area,
  .viewport {
    min-height: 420px;
  }
}
</style>
