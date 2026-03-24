<template>
  <div class="editor">
    <header class="toolbar">
      <div class="toolbar-group">
        <router-link to="/dashboard" class="btn-icon btn-back">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M19 12H5M12 19l-7-7 7-7"/>
          </svg>
        </router-link>
        <div class="toolbar-sep"></div>
        <div class="project-name">
          <span>{{ projectStore.currentProject?.name || 'Untitled Project' }}</span>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/>
          </svg>
        </div>
        <div class="status-pill">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
          Saved
        </div>
      </div>

      <div class="toolbar-group">
        <button class="btn-outline" @click="saveProject">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
            <polyline points="17 21 17 13 7 13 7 21"/>
            <polyline points="7 3 7 8 15 8"/>
          </svg>
          Save
        </button>
        <button class="btn-accent" @click="showExportModal = true">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="7 10 12 15 17 10"/>
            <line x1="12" y1="15" x2="12" y2="3"/>
          </svg>
          Export
        </button>
      </div>
    </header>

    <div class="main-area">
      <aside class="tools-panel">
        <div class="tool-group">
          <button
            v-for="tool in tools"
            :key="tool.id"
            class="tool-btn"
            :class="{ active: activeTool === tool.id }"
            @click="activeTool = tool.id"
            :title="tool.name"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" v-html="tool.icon"></svg>
          </button>
        </div>
      </aside>

      <div class="canvas-area">
        <div class="canvas-container">
          <svg class="pattern-canvas" viewBox="0 0 800 600">
            <defs>
              <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e2e8f0" stroke-width="1"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
            <path
              d="M200,100 Q400,50 600,100 L650,500 Q400,550 150,500 Z"
              fill="#e0f2fe"
              stroke="#0ea5e9"
              stroke-width="2"
              class="pattern-piece"
            />
          </svg>
        </div>
      </div>

      <div class="preview-area">
        <div class="preview-container">
          <div class="preview-3d">
            <div class="model-placeholder">
              <div class="model-body"></div>
            </div>
          </div>
        </div>
        <div class="preview-controls">
          <button class="btn-icon" title="Rotate">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="23 4 23 10 17 10"/>
              <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
            </svg>
          </button>
          <button class="btn-icon" title="Zoom">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8"/>
              <line x1="21" y1="21" x2="16.65" y2="16.65"/>
              <line x1="11" y1="8" x2="11" y2="14"/>
              <line x1="8" y1="11" x2="14" y2="11"/>
            </svg>
          </button>
          <button class="btn-icon" title="Reset View">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
              <path d="M3 3v5h5"/>
            </svg>
          </button>
        </div>
      </div>

      <aside class="properties-panel">
        <div class="panel-section">
          <h3>Colors</h3>
          <div class="color-picker">
            <div class="color-option">
              <label>Primary</label>
              <input type="color" v-model="colors.primary" />
            </div>
            <div class="color-option">
              <label>Secondary</label>
              <input type="color" v-model="colors.secondary" />
            </div>
            <div class="color-option">
              <label>Accent</label>
              <input type="color" v-model="colors.accent" />
            </div>
          </div>
        </div>

        <div class="panel-section">
          <h3>Material</h3>
          <select v-model="selectedMaterial" class="material-select">
            <option value="">Select Material</option>
            <option value="cotton">Cotton</option>
            <option value="silk">Silk</option>
            <option value="denim">Denim</option>
            <option value="leather">Leather</option>
          </select>
        </div>

        <div class="panel-section">
          <h3>Layers</h3>
          <div class="layers-list">
            <div class="layer-item active">
              <span class="layer-visibility">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                  <circle cx="12" cy="12" r="3"/>
                </svg>
              </span>
              <span class="layer-name">Base Pattern</span>
            </div>
            <div class="layer-item">
              <span class="layer-visibility">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                  <line x1="1" y1="1" x2="23" y2="23"/>
                </svg>
              </span>
              <span class="layer-name">Logo</span>
            </div>
          </div>
        </div>
      </aside>
    </div>

    <div v-if="showExportModal" class="modal-overlay" @click.self="showExportModal = false">
      <div class="modal">
        <div class="modal-header">
          <h2>Export Design</h2>
          <button class="btn-icon" @click="showExportModal = false">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
        <div class="modal-body">
          <div class="export-options">
            <div class="export-option">
              <h4>Image</h4>
              <p>Export as PNG or JPG</p>
              <button class="btn-outline">Export Image</button>
            </div>
            <div class="export-option">
              <h4>Video</h4>
              <p>360° rotation video</p>
              <button class="btn-outline">Export Video</button>
            </div>
            <div class="export-option">
              <h4>3D Viewer</h4>
              <p>Embed on your website</p>
              <button class="btn-outline">Get Embed Code</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useProjectStore } from '@stores';

const route = useRoute();
const router = useRouter();
const projectStore = useProjectStore();

const activeTool = ref('select');
const showExportModal = ref(false);
const selectedMaterial = ref('');

const colors = ref({
  primary: '#0ea5e9',
  secondary: '#64748b',
  accent: '#f59e0b'
});

const tools = [
  {
    id: 'select',
    name: 'Select',
    icon: '<path d="M3 3l7.07 16.97 2.51-7.39 7.39-2.51L3 3z"/>'
  },
  {
    id: 'brush',
    name: 'Brush',
    icon: '<path d="M18 13.285a4 4 0 1 1-5.7-5.6 4 4 0 0 1 5.7 5.6zM12.5 8.5l-8 8-2 6 6-2 8-8"/>'
  },
  {
    id: 'pattern',
    name: 'Pattern',
    icon: '<rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>'
  },
  {
    id: 'text',
    name: 'Text',
    icon: '<polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/>'
  },
  {
    id: 'shape',
    name: 'Shape',
    icon: '<rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>'
  }
];

onMounted(() => {
  const projectId = route.params.projectId as string;
  if (projectId) {
    projectStore.fetchProject(projectId);
  }
});

const saveProject = async () => {
  if (!projectStore.currentProject) return;
  try {
    await projectStore.updateProject(projectStore.currentProject._id, {
      design: {
        colors: colors.value
      }
    });
  } catch (err) {
    console.error('Failed to save project:', err);
  }
};
</script>

<style scoped>
.editor {
  display: grid;
  grid-template-rows: 64px 1fr;
  height: 100vh;
  background: var(--bg);
}

.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 64px;
  background: var(--surface);
  border-bottom: 1px solid var(--border);
  padding: 0 16px;
  z-index: 100;
}

.toolbar-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.toolbar-sep {
  width: 1px;
  height: 20px;
  background: var(--border);
  margin: 0 4px;
}

.btn-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: var(--radius-sm);
  transition: background 0.15s, color 0.15s;
  color: var(--text-secondary);
}

.btn-icon:hover {
  background: var(--bg-warm);
  color: var(--text);
}

.project-name {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  font-weight: 600;
  color: var(--text);
  padding: 4px 8px;
  border-radius: var(--radius-sm);
  cursor: text;
  transition: background 0.15s;
}

.project-name:hover {
  background: var(--bg-warm);
}

.status-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  font-weight: 500;
  color: var(--success);
  background: var(--success-light);
  padding: 3px 10px;
  border-radius: 99px;
}

.btn-outline {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 600;
  padding: 8px 16px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text);
  transition: border-color 0.15s, background 0.15s;
}

.btn-outline:hover {
  border-color: var(--text-muted);
  background: var(--bg-warm);
}

.btn-accent {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 600;
  padding: 8px 16px;
  border-radius: var(--radius-sm);
  background: var(--accent);
  color: #fff;
  transition: background 0.15s;
}

.btn-accent:hover {
  background: var(--accent-hover);
}

.main-area {
  display: grid;
  grid-template-columns: 56px 1fr 1fr 300px;
  min-height: 0;
  overflow: hidden;
}

.tools-panel {
  background: var(--surface);
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16px 0;
}

.tool-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.tool-btn {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary);
  transition: all 0.15s;
}

.tool-btn:hover {
  background: var(--bg-warm);
  color: var(--text);
}

.tool-btn.active {
  background: var(--accent-light);
  color: var(--accent);
}

.canvas-area {
  background: var(--bg);
  padding: 24px;
  overflow: auto;
}

.canvas-container {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.pattern-canvas {
  width: 100%;
  max-width: 800px;
  height: auto;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
}

.pattern-piece {
  cursor: pointer;
  transition: fill 0.2s;
}

.pattern-piece:hover {
  fill: #bae6fd;
}

.preview-area {
  background: linear-gradient(135deg, var(--bg-warm) 0%, var(--bg-deep) 100%);
  border-left: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  position: relative;
}

.preview-container {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}

.preview-3d {
  width: 200px;
  height: 300px;
}

.model-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.model-body {
  width: 120px;
  height: 200px;
  background: linear-gradient(135deg, var(--accent-light) 0%, var(--accent) 100%);
  border-radius: 60px 60px 40px 40px;
  opacity: 0.8;
}

.preview-controls {
  position: absolute;
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 8px;
  padding: 8px;
  background: var(--surface);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-md);
}

.properties-panel {
  background: var(--surface);
  border-left: 1px solid var(--border);
  padding: 20px;
  overflow-y: auto;
}

.panel-section {
  margin-bottom: 24px;
  padding-bottom: 24px;
  border-bottom: 1px solid var(--border);
}

.panel-section:last-child {
  border-bottom: none;
}

.panel-section h3 {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 16px;
}

.color-picker {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.color-option {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.color-option label {
  font-size: 14px;
  color: var(--text-secondary);
}

.color-option input[type="color"] {
  width: 40px;
  height: 40px;
  border: none;
  border-radius: var(--radius-sm);
  cursor: pointer;
}

.material-select {
  width: 100%;
  padding: 10px 12px;
  font-size: 14px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--bg);
  color: var(--text);
}

.layers-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.layer-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: background 0.15s;
}

.layer-item:hover {
  background: var(--bg-warm);
}

.layer-item.active {
  background: var(--accent-light);
}

.layer-visibility {
  color: var(--text-muted);
}

.layer-name {
  font-size: 14px;
  color: var(--text);
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal {
  background: var(--surface);
  border-radius: var(--radius-lg);
  width: 90%;
  max-width: 600px;
  max-height: 90vh;
  overflow: hidden;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  border-bottom: 1px solid var(--border);
}

.modal-header h2 {
  font-size: 18px;
  font-weight: 600;
  color: var(--dark);
}

.modal-body {
  padding: 24px;
}

.export-options {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.export-option {
  padding: 20px;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  text-align: center;
}

.export-option h4 {
  font-size: 15px;
  font-weight: 600;
  color: var(--dark);
  margin-bottom: 4px;
}

.export-option p {
  font-size: 13px;
  color: var(--text-secondary);
  margin-bottom: 16px;
}

@media (max-width: 1200px) {
  .main-area {
    grid-template-columns: 56px 1fr 1fr;
  }

  .properties-panel {
    display: none;
  }
}

@media (max-width: 900px) {
  .main-area {
    grid-template-columns: 56px 1fr;
  }

  .preview-area {
    display: none;
  }
}
</style>
