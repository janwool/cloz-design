<template>
  <div :class="['app', { embedded: props.embedded }]">
    <header v-if="!props.embedded" class="toolbar">
      <div class="toolbar-group">
        <a href="/dashboard" class="btn-icon btn-back" title="Back to Dashboard">
          <svg viewBox="0 0 24 24"><line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" /></svg>
        </a>
        <div class="toolbar-sep"></div>
        <label class="project-name">
          <input v-model="projectName" type="text" @blur="saveProjectName" @keydown.enter.prevent="saveProjectName" />
          <svg viewBox="0 0 24 24"><path d="M17 3a2.83 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" /><path d="m15 5 4 4" /></svg>
        </label>
        <span class="status-pill">
          <svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12" /></svg>
          {{ saveStateLabel }}
        </span>
      </div>

      <div class="toolbar-group">
        <button class="btn-icon" title="Undo" type="button" @click="stepHistory(-1)">
          <svg viewBox="0 0 24 24"><polyline points="1 4 1 10 7 10" /><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" /></svg>
        </button>
        <button class="btn-icon" title="Redo" type="button" @click="stepHistory(1)">
          <svg viewBox="0 0 24 24"><polyline points="23 4 23 10 17 10" /><path d="M20.49 15a9 9 0 1 1-2.13-9.36L23 10" /></svg>
        </button>
        <div class="toolbar-sep"></div>
        <button class="zoom-dropdown" type="button" @click="cycleZoom">
          {{ zoomLevel }}%
          <svg viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9" /></svg>
        </button>
      </div>

      <div class="toolbar-group">
        <div ref="sharePopoverRef" class="share-popover-wrap">
          <button class="btn-outline" type="button" @click="toggleSharePopover">
            <svg viewBox="0 0 24 24"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" /><polyline points="16 6 12 2 8 6" /><line x1="12" y1="2" x2="12" y2="15" /></svg>
            Share
          </button>
        </div>
        <Teleport to="body">
          <div v-if="showSharePopover" class="share-popover share-popover-floating" :style="sharePopoverStyle">
            <div class="share-link-field">{{ shareLink }}</div>
            <button class="share-copy-btn" type="button" @click="copyShareLink">{{ shareCopiedLabel }}</button>
          </div>
        </Teleport>
        <button class="btn-accent" type="button" @click="showExportModal = true">
          <svg viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
          Render
        </button>
        <div class="avatar">{{ avatarLetters }}</div>
      </div>
    </header>

    <div v-if="!authStore.isAuthenticated && !props.templateData" class="loading-state">
      <span>Sign in to open the editor</span>
    </div>

    <div v-else-if="projectStore.loading && !projectStore.currentProject && !props.templateData" class="loading-state">
      <div class="spinner"></div>
      <span>Loading editor...</span>
    </div>

    <template v-else-if="project || template">
      <div class="main-area">
        <aside class="tool-palette">
          <button
            v-for="tool in tools"
            :key="tool.id"
            class="tool-btn"
            :class="{ active: activeTool === tool.id || (tool.id === 'shape' && showShapePicker) }"
            :data-tip="tool.name"
            type="button"
            @click="handleToolClick(tool.id)"
          >
            <svg viewBox="0 0 24 24" v-html="tool.icon"></svg>
          </button>
          <div class="tool-sep"></div>
          <button class="tool-btn" data-tip="Pan / Hand" type="button" @click="activeTool = 'hand'">
            <svg viewBox="0 0 24 24"><path d="M18 11V6a2 2 0 0 0-4 0v1" /><path d="M14 10V4a2 2 0 0 0-4 0v2" /><path d="M10 10.5V6a2 2 0 0 0-4 0v8" /><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" /></svg>
          </button>

          <div v-if="showShapePicker" class="shape-picker-card">
            <div class="shape-picker-title">Shapes</div>
            <div class="shape-picker-grid">
              <button
                v-for="shape in shapeTypes"
                :key="shape.id"
                class="shape-picker-item"
                type="button"
                @click="selectShapeFromPicker(shape.id)"
              >
                <span class="shape-picker-preview" :class="`preview-${shape.id}`"></span>
                <span>{{ shape.label }}</span>
              </button>
            </div>
          </div>
        </aside>

        <section class="panel-2d">
          <div class="panel-header">
            <span class="panel-title">Pattern Editor</span>
            <div class="panel-controls">
              <button class="panel-ctrl-btn" type="button" title="Fit to view" @click="zoomLevel = 100">
                <svg viewBox="0 0 24 24"><path d="M8 3H5a2 2 0 0 0-2 2v3" /><path d="M21 8V5a2 2 0 0 0-2-2h-3" /><path d="M3 16v3a2 2 0 0 0 2 2h3" /><path d="M16 21h3a2 2 0 0 0 2-2v-3" /></svg>
              </button>
              <button class="panel-ctrl-btn" type="button" title="Zoom in" @click="adjustZoom(10)">
                <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /><line x1="11" y1="8" x2="11" y2="14" /><line x1="8" y1="11" x2="14" y2="11" /></svg>
              </button>
              <button class="panel-ctrl-btn" type="button" title="Zoom out" @click="adjustZoom(-10)">
                <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /><line x1="8" y1="11" x2="14" y2="11" /></svg>
              </button>
            </div>
          </div>

          <div ref="canvasAreaRef" class="canvas-area">
            <input ref="imageInputRef" class="hidden-input" type="file" accept="image/*" @change="handleImageUpload" />
            <div class="pattern-stage" :class="{ panning: isCanvasPanning }" :style="patternStageStyle">
              <div
                ref="editorSurfaceRef"
                class="editor-surface"
                :class="{ 'hand-mode': activeTool === 'hand' }"
                :style="editorSurfaceStyle"
                @pointerdown="handleEditorSurfacePointerDown"
                @pointermove="handlePatternSurfacePointerMove"
                @pointerleave="clearPartHover"
                @dblclick="handlePatternSurfaceDoubleClick"
              >
                <img v-if="patternSvgUrl" class="pattern-svg-preview" :src="patternSvgUrl" alt="Pattern SVG" />
                <canvas
                  v-show="patternPieces.length > 0"
                  ref="patternHitDebugCanvasRef"
                  class="pattern-hit-debug-canvas"
                  aria-hidden="true"
                ></canvas>
                <svg
                  v-if="patternPieces.length"
                  ref="patternOverlayRef"
                  class="pattern-piece-overlay"
                  :class="{ active: activeTool === 'select' }"
                  :viewBox="patternViewBox"
                  preserveAspectRatio="xMidYMid meet"
                  aria-hidden="true"
                  @dblclick="handlePatternOverlayDoubleClick"
                >
                  <path
                    v-for="piece in patternPieces"
                    :key="getPatternPieceKey(piece)"
                    class="pattern-piece-hover"
                    :class="{
                      active: hoveredPartKey === getPatternPieceKey(piece),
                      selected: selectedPatternPieceKey === getPatternPieceKey(piece)
                    }"
                    :d="piece.path"
                    :data-piece-key="getPatternPieceKey(piece)"
                    :style="getPatternPieceOverlayStyle(piece)"
                  />
                </svg>
                <div v-if="!patternSvgUrl" class="pattern-fallback-grid">
                  <div class="pattern-empty-state">
                    <div class="front-print" :style="printStyle2d">
                      <div class="print-diamond"></div>
                      <div class="print-circle"></div>
                      <div class="print-line-h"></div>
                      <div class="print-line-v"></div>
                    </div>
                  </div>
                </div>

                <div class="editor-overlay">
                  <EditorDesignNode
                    v-for="design in visibleDesigns"
                    :key="design.id"
                    :design="design"
                    :selected="selectedLayerId === design.id"
                    :accent-color="colors.accent"
                    :is-editing="editingTextId === design.id"
                    :edit-value="editingTextDraft"
                    @pointerdown="handleDesignPointerDown(design, $event)"
                    @dblclick="handleLayerDoubleClick(design)"
                    @update-edit-value="updateEditingTextDraft"
                    @commit-edit="commitTextEditing"
                    @cancel-edit="cancelTextEditing"
                  />

                  <EditorMoveBox
                    v-if="selectedBounds && activeTool !== 'hand'"
                    :width="selectedBounds.width"
                    :height="selectedBounds.height"
                    :x="selectedBounds.x"
                    :y="selectedBounds.y"
                    :rotation="selectedUuids.length === 1 && selectedDesign ? selectedDesign.rotation : 0"
                    :controls="moveBoxControls"
                    :show-rotate="selectedUuids.length === 1"
                    @drag="startMoveBoxDrag"
                    @resize="startMoveBoxResize"
                    @rotate="startMoveBoxRotate"
                    @dblclick="handleSelectedMoveBoxDoubleClick"
                  />

                  <div
                    v-if="regionSelection"
                    class="region-box"
                    :style="getRegionBoxStyle()"
                  ></div>
                </div>
              </div>
            </div>

            <div v-if="toolbarDesign && !editingTextId" class="element-toolbar">
              <div class="element-toolbar-pill">
                <span class="element-toolbar-type">{{ toolbarDesign.type }}</span>

                <template v-if="toolbarDesign.type === 'text'">
                  <div class="font-stepper toolbar-font-stepper">
                        <div class="font-stepper-box">
                          <input
                            class="font-stepper-input"
                            :value="toolbarDesign.fontSize || 34"
                            type="text"
                            inputmode="numeric"
                            @input="setToolbarTextFontSize(($event.target as HTMLInputElement).value)"
                          />
                        </div>
                        <div class="font-stepper-actions">
                          <button type="button" @click="adjustToolbarTextFontSize(1)">
                            <svg viewBox="0 0 24 24"><polyline points="6 14 12 8 18 14" /></svg>
                          </button>
                          <button type="button" @click="adjustToolbarTextFontSize(-1)">
                            <svg viewBox="0 0 24 24"><polyline points="6 10 12 16 18 10" /></svg>
                          </button>
                    </div>
                  </div>

                  <label class="toolbar-color-inline" title="Text Color">
                    <input
                      :value="toolbarDesign.color || colors.accent"
                      type="color"
                      @input="updateToolbarTextStyle({ color: ($event.target as HTMLInputElement).value })"
                    />
                  </label>

                  <div class="element-toolbar-control">
                    <button class="element-toolbar-icon" :class="{ active: activeToolbarPanel === 'font_family' }" type="button" @click="toggleToolbarPanel('font_family')">
                      <svg viewBox="0 0 24 24"><path d="M4 19h16" /><path d="M7 19 12 5l5 14" /><path d="M9.5 12h5" /></svg>
                    </button>
                    <div v-if="activeToolbarPanel === 'font_family'" class="element-toolbar-popover">
                      <div class="element-toolbar-popover-title">Font Family</div>
                      <div class="font-option-list">
                        <button
                          v-for="font in textFontOptions"
                          :key="font.id"
                          class="font-option-btn"
                          :class="{ active: toolbarDesign.fontFamily === font.id }"
                          type="button"
                          :style="{ fontFamily: font.id }"
                          @click="updateToolbarTextStyle({ fontFamily: font.id })"
                        >
                          {{ font.label }}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div class="element-toolbar-control">
                    <button class="element-toolbar-icon" :class="{ active: activeToolbarPanel === 'opacity' }" type="button" @click="toggleToolbarPanel('opacity')">
                      <svg viewBox="0 0 24 24"><path d="M12 3s7 7.2 7 11a7 7 0 0 1-14 0c0-3.8 7-11 7-11Z" /></svg>
                    </button>
                    <div v-if="activeToolbarPanel === 'opacity'" class="element-toolbar-popover">
                      <div class="element-toolbar-popover-title">Opacity</div>
                      <input
                        :value="Math.round(toolbarDesign.opacity * 100)"
                        type="range"
                        min="0"
                        max="100"
                        @input="updateToolbarTextStyle({ opacity: Number(($event.target as HTMLInputElement).value) / 100 })"
                      />
                      <strong>{{ Math.round(toolbarDesign.opacity * 100) }}%</strong>
                    </div>
                  </div>
                </template>

                <label v-if="toolbarDesign.type === 'shape'" class="element-toolbar-field compact">
                  <span>Fill</span>
                  <input
                    :value="toolbarDesign.data.fill && toolbarDesign.data.fill !== 'transparent' ? toolbarDesign.data.fill : '#000000'"
                    type="color"
                    @input="updateToolbarData({ fill: ($event.target as HTMLInputElement).value })"
                  />
                </label>

                <div v-if="toolbarDesign.type === 'shape'" class="element-toolbar-control">
                  <button class="element-toolbar-icon" :class="{ active: activeToolbarPanel === 'shape_stroke' }" type="button" @click="toggleToolbarPanel('shape_stroke')">
                    <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="6" /><path d="M3 12h3" /><path d="M18 12h3" /></svg>
                  </button>
                  <div v-if="activeToolbarPanel === 'shape_stroke'" class="element-toolbar-popover">
                    <div class="element-toolbar-popover-title">Stroke</div>
                    <input
                      :value="toolbarDesign.data.stroke && toolbarDesign.data.stroke !== 'transparent' ? toolbarDesign.data.stroke : '#000000'"
                      type="color"
                      @input="updateToolbarData({ stroke: ($event.target as HTMLInputElement).value })"
                    />
                    <input
                      :value="toolbarDesign.data.strokeWidth || 0"
                      type="range"
                      min="0"
                      max="24"
                      @input="updateToolbarData({ strokeWidth: Number(($event.target as HTMLInputElement).value) })"
                    />
                    <strong>{{ toolbarDesign.data.strokeWidth || 0 }} px</strong>
                  </div>
                </div>

                <div v-if="toolbarDesign.type === 'shape' && toolbarDesign.data.shapeType === 'rectangle'" class="element-toolbar-control">
                  <button class="element-toolbar-icon" :class="{ active: activeToolbarPanel === 'shape_radius' }" type="button" @click="toggleToolbarPanel('shape_radius')">
                    <svg viewBox="0 0 24 24"><path d="M6 8a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8" /><path d="M6 18V8" /><path d="M18 18H6" /></svg>
                  </button>
                  <div v-if="activeToolbarPanel === 'shape_radius'" class="element-toolbar-popover">
                    <div class="element-toolbar-popover-title">Radius</div>
                    <input
                      :value="Math.round((toolbarDesign.data.radius || 0) * 100)"
                      type="range"
                      min="0"
                      max="100"
                      @input="updateToolbarData({ radius: Number(($event.target as HTMLInputElement).value) / 100 })"
                    />
                    <strong>{{ Math.round((toolbarDesign.data.radius || 0) * 100) }}%</strong>
                  </div>
                </div>

                <div v-if="toolbarDesign.type === 'shape'" class="element-toolbar-control">
                  <button class="element-toolbar-icon" :class="{ active: activeToolbarPanel === 'shape_opacity' }" type="button" @click="toggleToolbarPanel('shape_opacity')">
                    <svg viewBox="0 0 24 24"><path d="M12 3s7 7.2 7 11a7 7 0 0 1-14 0c0-3.8 7-11 7-11Z" /></svg>
                  </button>
                  <div v-if="activeToolbarPanel === 'shape_opacity'" class="element-toolbar-popover">
                    <div class="element-toolbar-popover-title">Opacity</div>
                    <input
                      :value="Math.round(toolbarDesign.opacity * 100)"
                      type="range"
                      min="0"
                      max="100"
                      @input="updateToolbarStyle({ opacity: Number(($event.target as HTMLInputElement).value) / 100 })"
                    />
                    <strong>{{ Math.round(toolbarDesign.opacity * 100) }}%</strong>
                  </div>
                </div>

                <label v-if="toolbarDesign.type === 'shape' && toolbarDesign.data.shapeType === 'line'" class="element-toolbar-field range">
                  <span>Dash</span>
                  <input
                    :value="toolbarDesign.data.lineDash || 0"
                    type="range"
                    min="0"
                    max="32"
                    @input="updateToolbarData({ lineDash: Number(($event.target as HTMLInputElement).value) })"
                  />
                  <strong>{{ toolbarDesign.data.lineDash || 0 }}</strong>
                </label>

                <label v-if="toolbarDesign.type === 'image'" class="element-toolbar-field range">
                  <span>Opacity</span>
                  <input
                    :value="Math.round(toolbarDesign.opacity * 100)"
                    type="range"
                    min="0"
                    max="100"
                    @input="updateToolbarStyle({ opacity: Number(($event.target as HTMLInputElement).value) / 100 })"
                  />
                  <strong>{{ Math.round(toolbarDesign.opacity * 100) }}</strong>
                </label>

                <label v-if="toolbarDesign.type === 'image'" class="element-toolbar-field range">
                  <span>Rotate</span>
                  <input
                    :value="Math.round(toolbarDesign.rotation)"
                    type="range"
                    min="-180"
                    max="180"
                    @input="updateToolbarStyle({ rotation: Number(($event.target as HTMLInputElement).value) })"
                  />
                  <strong>{{ Math.round(toolbarDesign.rotation) }}°</strong>
                </label>

                <button class="element-toolbar-delete" type="button" @click="deleteSelectedDesigns">
                  Delete
                </button>
              </div>
            </div>
          </div>
        </section>

        <section v-if="props.embedded" class="embedded-render-panel">
          <div class="embedded-render-sizes" aria-label="Render size">
            <button
              v-for="option in renderResolutionOptions"
              :key="option.value"
              class="render-size-btn"
              :class="{ active: renderResolution === option.value }"
              type="button"
              @click="renderResolution = option.value"
            >
              <strong>{{ option.label }}</strong>
              <span>{{ option.size }}</span>
            </button>
          </div>
          <button class="embedded-render-btn" type="button" :disabled="renderLoading" @click="handleRenderProject">
            <svg viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
            <span v-if="renderLoading">Rendering...</span>
            <span v-else>Render</span>
          </button>
          <p v-if="renderError" class="embedded-render-feedback error">{{ renderError }}</p>
          <p v-else-if="renderSuccessMessage" class="embedded-render-feedback success">{{ renderSuccessMessage }}</p>
        </section>

        <section class="panel-3d">
          <div class="panel-header-dark">
            <div class="three-bg-tools">
              <label class="three-bg-picker" title="3D background" :style="{ '--bg-color': threeBackgroundColor }">
                <input v-model="threeBackgroundColor" type="color" aria-label="3D background" />
              </label>
            </div>
            <div class="view-modes">
              <button
                v-for="mode in viewModes"
                :key="mode.id"
                class="view-btn"
                :class="{ active: activeView === mode.id }"
                type="button"
                @click="activeView = mode.id"
              >
                {{ mode.label }}
              </button>
            </div>
          </div>
          <div class="viewport" :style="threeViewportStyle">
            <div ref="threeRootRef" class="three-root"></div>
            <div class="gizmo">
              <span class="gizmo-label gizmo-n">N</span>
              <span class="gizmo-label gizmo-s">S</span>
              <span class="gizmo-label gizmo-e">E</span>
              <span class="gizmo-label gizmo-w">W</span>
              <div class="gizmo-inner"></div>
            </div>
            <div class="material-chip">
              <span
                v-if="previewMaterialThumbnail"
                class="material-chip-thumb"
                :style="{ backgroundImage: `url('${previewMaterialThumbnail}')` }"
              ></span>
              <span>{{ previewMaterialLabel }}</span>
            </div>
            <div v-if="threeStatus" class="three-status">{{ threeStatus }}</div>
          </div>
        </section>
      </div>

      <footer v-if="!props.embedded" class="status-bar">
        <span>{{ statusSummary }}</span>
        <div class="status-right">
          <span><span class="status-dot"></span>{{ lastSavedLabel }}</span>
          <span>{{ modelLabel }}</span>
        </div>
      </footer>
    </template>

    <div v-if="showExportModal" class="modal-overlay" @click.self="showExportModal = false">
      <div class="modal">
        <div class="modal-header">
          <h2>Render Project</h2>
          <button class="btn-icon" type="button" @click="showExportModal = false">
            <svg viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
          </button>
        </div>
        <div class="modal-body">
          <div class="render-modal">
            <div class="render-settings">
              <div class="render-field">
                <label for="render-resolution">Resolution</label>
                <select id="render-resolution" v-model="renderResolution">
                  <option v-for="option in renderResolutionOptions" :key="option.value" :value="option.value">
                    {{ option.label }} · {{ option.size }}
                  </option>
                </select>
              </div>

              <div class="render-field">
                <label for="render-background">Background</label>
                <select id="render-background" v-model="renderBackground">
                  <option value="studio-dark">Studio Dark</option>
                  <option value="studio-light">Studio Light</option>
                  <option value="transparent">Transparent PNG</option>
                </select>
              </div>

              <div class="render-preview-meta">
                <span>View</span>
                <strong>{{ activeView }}</strong>
              </div>
              <div class="render-preview-meta">
                <span>Saved renders</span>
                <strong>{{ recentRenders.length }}</strong>
              </div>

              <p class="render-note">The renderer uses the current Three.js scene, camera angle, material textures, and print layout to generate a high-resolution PNG.</p>

              <div v-if="renderError" class="render-feedback error">{{ renderError }}</div>
              <div v-else-if="renderSuccessMessage" class="render-feedback success">{{ renderSuccessMessage }}</div>

              <div class="render-actions">
                <button class="btn-outline" type="button" @click="openSharePopoverFromModal">Share Link</button>
                <button class="btn-accent" type="button" :disabled="renderLoading" @click="handleRenderProject">
                  <span v-if="renderLoading">Rendering...</span>
                  <span v-else>Render & Save</span>
                </button>
              </div>
            </div>

            <div class="render-history">
              <div class="render-history-head">
                <h4>Recent renders</h4>
                <span>{{ recentRenders.length ? 'Stored on S3' : 'No renders yet' }}</span>
              </div>

              <div v-if="recentRenders.length" class="render-history-list">
                <a
                  v-for="item in recentRenders"
                  :key="item.id"
                  class="render-history-card"
                  :href="item.url"
                  target="_blank"
                  rel="noreferrer"
                >
                  <img :src="item.thumbnail || item.url" alt="Project render preview" />
                  <div class="render-history-copy">
                    <strong>{{ item.width }} × {{ item.height }}</strong>
                    <span>{{ item.view || activeView }} · {{ item.format.toUpperCase() }}</span>
                  </div>
                </a>
              </div>

              <p v-else class="render-empty">Saved render images will appear here for download and later model try-on selection.</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="showAuthModal" class="auth-modal-overlay" @click.self="closeAuthModal">
      <div class="auth-modal">
        <button class="auth-close" type="button" @click="closeAuthModal">
          <svg viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
        </button>
        <div class="auth-modal-content">
          <div class="auth-copy">
            <div class="auth-brand">Cloz<span class="dot"></span></div>
            <h2>{{ authIsSignUp ? 'Create your account' : 'Sign in to continue' }}</h2>
            <p>{{ authIsSignUp ? 'Register to open this editor session and keep your work synced.' : 'Sign in to open this project in the browser editor.' }}</p>
          </div>

          <form class="auth-form" @submit.prevent="submitAuth">
            <div v-if="authIsSignUp" class="auth-row">
              <div class="auth-field">
                <label>First Name</label>
                <input v-model="authForm.firstName" type="text" placeholder="John" required />
              </div>
              <div class="auth-field">
                <label>Last Name</label>
                <input v-model="authForm.lastName" type="text" placeholder="Doe" required />
              </div>
            </div>

            <div class="auth-field">
              <label>Email</label>
              <input v-model="authForm.email" type="email" placeholder="you@example.com" required />
            </div>

            <div class="auth-field">
              <label>Password</label>
              <input v-model="authForm.password" type="password" placeholder="••••••••" minlength="8" required />
            </div>

            <div v-if="authError" class="auth-error">{{ authError }}</div>

            <button class="auth-submit" type="submit" :disabled="authStore.loading">
              <span v-if="authStore.loading" class="spinner auth-spinner"></span>
              <span v-else>{{ authIsSignUp ? 'Create Account' : 'Sign In' }}</span>
            </button>

            <p class="auth-switch">
              <template v-if="authIsSignUp">
                Already have an account?
                <button type="button" @click="toggleAuthMode">Sign in</button>
              </template>
              <template v-else>
                Don't have an account?
                <button type="button" @click="toggleAuthMode">Create one</button>
              </template>
            </p>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue';
import { useRoute, useRouter } from '@/router/mpa-compat';
import { ACESFilmicToneMapping, Box3, CanvasTexture, ClampToEdgeWrapping, Color, DirectionalLight, DoubleSide, Fog, Group, GridHelper, HemisphereLight, Material, Mesh, MeshPhongMaterial, MeshStandardMaterial, PCFSoftShadowMap, PerspectiveCamera, PlaneGeometry, Raycaster, RepeatWrapping, Scene, SRGBColorSpace, Texture, TextureLoader, Vector2, Vector3, WebGLRenderer } from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import EditorDesignNode from '@components/EditorDesignNode.vue';
import EditorMoveBox from '@components/EditorMoveBox.vue';
import { useAuthStore, useProjectStore } from '@stores';
import type { Template as TemplateRecord } from '@stores/template';
import { api } from '@utils/api';
import type { MoveControl } from '@utils/editorMath';
import { getBoundingOfRects } from '@utils/editorDraggable';
import { useEditorDraggable, type DraggableDesign } from '@utils/useEditorDraggable';
import { resolveMediaUrl } from '@utils/media';

const props = withDefaults(defineProps<{
  embedded?: boolean;
  projectId?: string;
  templateData?: TemplateRecord | null;
  modelProjectData?: ModelProjectPreview | null;
}>(), {
  embedded: false,
  projectId: undefined,
  templateData: null,
  modelProjectData: null
});

const emit = defineEmits<{
  (e: 'created-project', projectId: string): void;
}>();

type ViewMode = 'front' | 'back' | 'side' | '360';
type EditorShapeType = 'rectangle' | 'circle' | 'triangle' | 'star' | 'line';
type EditorDesignType = 'image' | 'text' | 'shape';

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

type PatternPiece = {
  key?: string;
  id: string;
  name: string;
  path: string;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  uvCoordinates?: number[][];
};

type PatternCoordinateSpace = {
  x: number;
  y: number;
  width: number;
  height: number;
};

type MaterialAsset = {
  _id: string;
  name: string;
  type: string;
  thumbnail: string;
  description?: string;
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
  AO?: Texture | null;
  METAL?: Texture | null;
  ROUGH?: Texture | null;
  ALPHA?: Texture | null;
  DISP?: Texture | null;
};

type ModelProjectPreview = {
  _id?: string;
  name?: string;
  thumbnail?: string;
  templateId?: TemplateRecord | null;
  design2D?: {
    width?: number;
    height?: number;
    background?: string;
    textureUrl?: string;
    textureSignature?: string;
    layers?: unknown[];
  };
  fbrMaterial?: {
    materialName?: string;
    properties?: Record<string, number | string>;
    textureMaps?: Record<string, string>;
    textureTransform?: {
      repeatX?: number;
      repeatY?: number;
      offsetX?: number;
      offsetY?: number;
      rotation?: number;
    };
  };
  studio?: {
    backgroundType?: 'solid' | 'transparent';
    backgroundColor?: string;
  };
};

type EditorBusEventMap = {
  'change': Array<{ uuid: string; changes: Record<string, any>[] }>;
  'change:data': Array<{ uuid: string; changes: Record<string, any> }>;
  'set:select': string[];
};

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const projectStore = useProjectStore();
watch(() => projectStore.loading, (loading) => {
  console.log('loading===>', loading)
  if (loading) {
    nextTick(() => {
      console.log('nextTick===>', canvasAreaRef.value);
      handleResize();
    });
  }
}, {
  immediate: true
});
const tools = [
  { id: 'select', name: 'Select / Move', icon: '<path d="M3 3l7.07 16.97 2.51-7.39 7.39-2.51L3 3z"></path><path d="M13 13l6 6"></path>' },
  { id: 'text', name: 'Text', icon: '<polyline points="4 7 4 4 20 4 20 7"></polyline><line x1="9" y1="20" x2="15" y2="20"></line><line x1="12" y1="4" x2="12" y2="20"></line>' },
  { id: 'shape', name: 'Shape', icon: '<rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>' },
  { id: 'image', name: 'Upload Image', icon: '<rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline>' }
];

const fallbackFabrics = [
  { id: 'cotton', name: 'Premium Cotton', weight: '180 gsm', swatch: 'linear-gradient(135deg, #F0D5C0, #E2C0A8)' },
  { id: 'denim', name: 'Japanese Denim', weight: '280 gsm', swatch: 'linear-gradient(135deg, #5B7FA5, #34506F)' },
  { id: 'silk', name: 'Mulberry Silk', weight: '120 gsm', swatch: 'linear-gradient(135deg, #F5F0EB, #E8DDD1)' },
  { id: 'leather', name: 'Soft Leather', weight: '240 gsm', swatch: 'linear-gradient(135deg, #8B6B4A, #5A4633)' }
];

const shapeTypes: Array<{ id: EditorShapeType; label: string }> = [
  { id: 'rectangle', label: 'Rectangle' },
  { id: 'circle', label: 'Circle' },
  { id: 'triangle', label: 'Triangle' },
  { id: 'star', label: 'Star' },
  { id: 'line', label: 'Line' }
];
const textFontOptions = [
  { id: "'Helvetica Neue', Arial, sans-serif", label: 'Sans' },
  { id: "Georgia, 'Times New Roman', serif", label: 'Serif' },
  { id: "'Trebuchet MS', 'Segoe UI', sans-serif", label: 'Grotesk' },
  { id: "'Courier New', monospace", label: 'Mono' }
];
const viewModes: Array<{ id: ViewMode; label: string }> = [
  { id: 'front', label: 'Front' },
  { id: 'back', label: 'Back' },
  { id: 'side', label: 'Side' },
  { id: '360', label: '360°' }
];

const DEFAULT_MODEL_BASE_COLOR = '#ffffff';
const LEGACY_MODEL_BASE_COLOR = '#f5ede4';
const DEFAULT_THREE_BACKGROUND_COLOR = '#ffffff';

const activeTool = ref('select');
const showShapePicker = ref(false);
const zoomLevel = ref(100);
const showExportModal = ref(false);
const renderResolutionOptions = [
  { label: '1K', size: '1024px', value: '1024x1024' },
  { label: '2K', size: '2048px', value: '2048x2048' },
  { label: '4K', size: '4096px', value: '4096x4096' }
];
const renderResolution = ref('2048x2048');
const renderBackground = ref<'studio-dark' | 'studio-light' | 'transparent'>('studio-dark');
const renderLoading = ref(false);
const renderError = ref('');
const renderSuccessMessage = ref('');
const selectedMaterial = ref('cotton');
const activeView = ref<ViewMode>('front');
const threeBackgroundColor = ref(DEFAULT_THREE_BACKGROUND_COLOR);
const hoveredPartKey = ref('');
const selectedPatternPieceKey = ref('');
const patternPieceColors = ref<Record<string, string>>({});
const canvasPan = ref({ x: 0, y: 0 });
const isCanvasPanning = ref(false);
const projectName = ref('Untitled Project');
const colors = ref({ primary: DEFAULT_MODEL_BASE_COLOR, secondary: '#D4C4A8', accent: '#c9a96e' });
const printScale = ref(100);
const printRotation = ref(0);
const printOpacity = ref(100);
const saveState = ref<'saved' | 'saving' | 'error'>('saved');
const lastSavedAt = ref<Date | null>(null);
const isHydrating = ref(false);
const isSaving = ref(false);
const pendingSave = ref(false);
const bootstrappingProject = ref(false);
const lastSavedDesignSignature = ref('');
const savingDesignSignature = ref('');
const showAuthModal = ref(false);
const authIsSignUp = ref(false);
const authError = ref('');
const authForm = ref({ email: '', password: '', firstName: '', lastName: '' });
const showSharePopover = ref(false);
const shareCopiedLabel = ref('Copy');
const sharePopoverStyle = ref<Record<string, string>>({});
const threeRootRef = ref<HTMLDivElement | null>(null);
const canvasAreaRef = ref<HTMLDivElement | null>(null);
const editorSurfaceRef = ref<HTMLDivElement | null>(null);
const patternOverlayRef = ref<SVGSVGElement | null>(null);
const patternHitDebugCanvasRef = ref<HTMLCanvasElement | null>(null);
const imageInputRef = ref<HTMLInputElement | null>(null);
const sharePopoverRef = ref<HTMLDivElement | null>(null);
const threeStatus = ref('');
const patternCoordinateSpace = ref<PatternCoordinateSpace | null>(null);
const canvasViewport = ref({ width: 0, height: 0 });
const materialsLoading = ref(false);
const materials = ref<MaterialAsset[]>([]);
const designs = ref<EditorDesignItem[]>([]);
const parsedSvgPieces = ref<PatternPiece[]>([]);
const selectedUuids = ref<string[]>([]);
const editingTextId = ref('');
const editingTextDraft = ref('');
let editingTextSnapshot: EditorDesignItem | null = null;
const activeToolbarPanel = ref<'font_family' | 'opacity' | 'shape_stroke' | 'shape_radius' | 'shape_opacity' | ''>('');
const editorBusListeners = new Map<keyof EditorBusEventMap, Set<(payload: any) => void>>();
const editorBus = {
  on<K extends keyof EditorBusEventMap>(event: K, handler: (payload: EditorBusEventMap[K]) => void) {
    if (!editorBusListeners.has(event)) {
      editorBusListeners.set(event, new Set());
    }
    editorBusListeners.get(event)!.add(handler as (payload: any) => void);
  },
  emit<K extends keyof EditorBusEventMap>(event: K, payload: EditorBusEventMap[K]) {
    editorBusListeners.get(event)?.forEach((handler) => handler(payload));
  }
};

const resolvedProjectId = computed(() => {
  if (props.projectId) return props.projectId;
  return typeof route.params.projectId === 'string' ? route.params.projectId : undefined;
});

const project = computed(() => projectStore.currentProject);
const modelProjectTemplate = computed(() => (
  props.modelProjectData?.templateId && typeof props.modelProjectData.templateId === 'object'
    ? props.modelProjectData.templateId
    : null
));
const template = computed(() => project.value?.templateId || modelProjectTemplate.value || props.templateData || null);
const patternSvgUrl = computed(() => resolveMediaUrl(template.value?.pattern2D?.svg || ''));
const templatePatternPieces = computed<PatternPiece[]>(() => Array.isArray(template.value?.pattern2D?.pieces) ? template.value!.pattern2D!.pieces as PatternPiece[] : []);
const patternPieces = computed<PatternPiece[]>(() => {
  if (parsedSvgPieces.value.length) {
    const usedTemplateIndexes = new Set<number>();
    return parsedSvgPieces.value.map((svgPiece, index) => {
      const svgKey = getPatternPieceKey(svgPiece);
      let templateIndex = templatePatternPieces.value.findIndex((piece, pieceIndex) => (
        !usedTemplateIndexes.has(pieceIndex) && getPatternPieceKey(piece) === svgKey
      ));
      if (templateIndex < 0) {
        templateIndex = index < templatePatternPieces.value.length && !usedTemplateIndexes.has(index) ? index : -1;
      }
      if (templateIndex >= 0) usedTemplateIndexes.add(templateIndex);
      const templatePiece = templateIndex >= 0 ? templatePatternPieces.value[templateIndex] : null;
      return templatePiece
        ? {
            ...templatePiece,
            key: svgPiece.key || getPatternPieceKey(templatePiece) || `svg-piece-${index + 1}`,
            id: templatePiece.id || svgPiece.id,
            name: templatePiece.name || svgPiece.name,
            path: svgPiece.path
          }
        : svgPiece;
    });
  }
  return templatePatternPieces.value;
});
const patternViewBox = computed(() => {
  const space = patternCoordinateSpace.value || getPatternDimensions();
  return `${space.x || 0} ${space.y || 0} ${space.width} ${space.height}`;
});
const modelUrl = computed(() => template.value?.model3D?.glb || template.value?.model3D?.obj || '');
const isTemplateDraftMode = computed(() => !project.value?._id && Boolean(props.templateData));
const selectedMaterialAsset = computed(() => materials.value.find((item) => item._id === selectedMaterial.value) || null);
const modelProjectMaterial = computed(() => props.modelProjectData?.fbrMaterial || project.value?.design?.modelProjectMaterial || null);
const shareLink = computed(() => project.value?._id ? `${window.location.origin}/share/${project.value._id}` : '');
const recentRenders = computed(() => (project.value?.renders || []).slice(0, 6));
const availableFabrics = computed(() => materials.value.length
  ? materials.value.map((item) => ({
      id: item._id,
      name: item.name,
      weight: item.type.toUpperCase(),
      swatch: item.thumbnail ? `url("${item.thumbnail}") center/cover no-repeat` : 'linear-gradient(135deg, #F0D5C0, #E2C0A8)'
    }))
  : fallbackFabrics);
const selectedFabric = computed(() => availableFabrics.value.find((item) => item.id === selectedMaterial.value) || availableFabrics.value[0]);
const previewMaterialLabel = computed(() => {
  const modelMaterialName = modelProjectMaterial.value?.materialName || '';
  if (modelMaterialName) return modelMaterialName;
  return selectedFabric.value ? `${selectedFabric.value.name} · ${selectedFabric.value.weight}` : 'Model material';
});
const previewMaterialThumbnail = computed(() => selectedMaterialAsset.value?.thumbnail || props.modelProjectData?.thumbnail || '');
const threeViewportStyle = computed(() => ({
  '--three-bg-color': threeBackgroundColor.value
}));
const modelLabel = computed(() => modelUrl.value ? 'GPU: Three.js + GLB' : 'GPU: Three.js Fallback');
const avatarLetters = computed(() => {
  const first = authStore.user?.profile?.firstName?.[0] || '';
  const last = authStore.user?.profile?.lastName?.[0] || '';
  return `${first}${last}`.toUpperCase() || 'CD';
});
const selectedLayerId = computed(() => selectedUuids.value[0] || '');
const selectedDesign = computed(() => designs.value.find((design) => design.id === selectedLayerId.value) || null);
const selectedDesigns = computed(() => designs.value.filter((design) => selectedUuids.value.includes(design.id)));
const visibleDesigns = computed(() => designs.value.filter((design) => design.visible));
const renderableDesigns = computed(() => visibleDesigns.value.filter((design) => {
  if (design.opacity <= 0) return false;
  if (design.id === 'default-print' && design.type === 'text' && (design.data.text || '').trim() === 'CLOZ') return false;
  if (design.type === 'text') return Boolean((design.data.text || '').trim());
  if (design.type === 'image') return Boolean(design.data.src);
  return design.type === 'shape';
}));
const toolbarDesign = computed(() => selectedUuids.value.length === 1 ? selectedDesign.value : null);
const selectedShapeDesign = computed(() => selectedDesign.value?.type === 'shape' ? selectedDesign.value : null);
const moveBoxControls = computed<Array<{ id: MoveControl }>>(() => selectedUuids.value.length > 1
  ? [{ id: 'lt' }, { id: 'rt' }, { id: 'lb' }, { id: 'rb' }]
  : [{ id: 'lt' }, { id: 'rt' }, { id: 'lb' }, { id: 'rb' }, { id: 'ct' }, { id: 'cb' }, { id: 'lc' }, { id: 'rc' }]);
const surfaceSize = computed(() => ({
  width: props.modelProjectData?.design2D?.width || template.value?.pattern2D?.width || 680,
  height: props.modelProjectData?.design2D?.height || template.value?.pattern2D?.height || 520
}));
const editorSurfaceStyle = computed(() => ({
  width: `${surfaceSize.value.width}px`,
  height: `${surfaceSize.value.height}px`,
  background: props.modelProjectData?.design2D?.background || 'rgba(255, 255, 255, 0.7)'
}));
const canvasFitRatio = computed(() => props.embedded ? 0.78 : 0.9);
const fitScale = computed(() => {
  const targetWidth = surfaceSize.value.width || editorSurfaceRef.value?.offsetWidth || 680;
  const targetHeight = surfaceSize.value.height || editorSurfaceRef.value?.offsetHeight || 520;
  const viewportWidth = Math.max(canvasViewport.value.width, 1);
  const viewportHeight = Math.max(canvasViewport.value.height, 1);
  if (!viewportWidth || !viewportHeight || !targetWidth || !targetHeight) return 1;
  return Math.min(
    (viewportWidth * canvasFitRatio.value) / targetWidth,
    (viewportHeight * canvasFitRatio.value) / targetHeight,
    1
  );
});
const patternStageStyle = computed(() => {
  const nextStageScale = stageScale.value;
  return {
    transform: `${stageTranslate.value} scale(${nextStageScale})`
  };
});
const stageScale = computed(() => Math.max(fitScale.value * (zoomLevel.value / 100), 0.01));
const stageTranslate = computed(() => `translate(calc(-50% + ${canvasPan.value.x}px), calc(-50% + ${canvasPan.value.y}px))`);
const selectedBounds = computed(() => getBoundingOfRects(selectedDesigns.value.map((design) => ({
  x: design.x,
  y: design.y,
  width: design.width,
  height: design.height
}))));

const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const isValidHexColor = (value: unknown) => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value.trim());

const normalizePartKey = (value: unknown) => String(value || '')
  .toLowerCase()
  .replace(/\.[a-z0-9]+$/i, '')
  .replace(/[_\-\s.]+/g, '')
  .replace(/[^a-z0-9]/g, '');

const getPatternPieceKey = (piece: PatternPiece) => normalizePartKey(piece.key || piece.id || piece.name || piece.path);

const getPatternPieceLegacyKey = (piece: PatternPiece) => normalizePartKey(piece.id || piece.name || piece.path);

const normalizePatternPieceColors = (value: unknown) => (
  value && typeof value === 'object' && !Array.isArray(value)
    ? Object.fromEntries(
        Object.entries(value as Record<string, unknown>)
          .map(([key, color]) => [normalizePartKey(key), isValidHexColor(color) ? String(color).trim() : ''])
          .filter(([key, color]) => Boolean(key) && Boolean(color))
      )
    : {}
);

const getPatternPieceColor = (piece: PatternPiece) => (
  patternPieceColors.value[getPatternPieceKey(piece)]
    || patternPieceColors.value[getPatternPieceLegacyKey(piece)]
    || ''
);

const selectedPatternPiece = computed(() => (
  selectedPatternPieceKey.value
    ? patternPieces.value.find((piece) => getPatternPieceKey(piece) === selectedPatternPieceKey.value) || null
    : null
));

const getPatternPieceOverlayStyle = (piece: PatternPiece) => {
  const key = getPatternPieceKey(piece);
  const isSelected = selectedPatternPieceKey.value === key;
  const isHovered = hoveredPartKey.value === key;
  return {
    fill: 'rgba(255, 255, 255, 0.001)',
    fillOpacity: 0.001,
    stroke: isSelected
      ? 'rgba(30, 144, 255, 1)'
      : isHovered
        ? 'rgba(30, 144, 255, 0.95)'
        : 'transparent',
    strokeWidth: isSelected ? 2.4 : isHovered ? 2 : 1,
    filter: isSelected || isHovered ? 'drop-shadow(0 8px 18px rgba(30, 144, 255, 0.18))' : 'none'
  };
};

const getPatternDimensions = () => ({ ...surfaceSize.value });

const getPatternCoordinateSpace = (): PatternCoordinateSpace => {
  const dimensions = getPatternDimensions();
  return patternCoordinateSpace.value || {
    x: 0,
    y: 0,
    width: dimensions.width,
    height: dimensions.height
  };
};

const getPatternContentViewport = (rect: DOMRect, space = getPatternCoordinateSpace()) => {
  const scale = Math.min(rect.width / space.width, rect.height / space.height);
  const width = space.width * scale;
  const height = space.height * scale;
  return {
    left: rect.left + (rect.width - width) / 2,
    top: rect.top + (rect.height - height) / 2,
    width,
    height,
    scale
  };
};

const getPatternPath = (piece: PatternPiece) => {
  const key = `${getPatternPieceKey(piece)}:${piece.path}`;
  if (!patternPathCache.has(key)) {
    patternPathCache.set(key, new Path2D(piece.path));
  }
  return patternPathCache.get(key)!;
};

const readInheritedSvgAttribute = (element: Element, name: string) => {
  let current: Element | null = element;
  while (current) {
    const value = current.getAttribute(name);
    if (value !== null && value !== '') return value;
    current = current.parentElement;
  }
  return '';
};

const parseSvgLength = (value: string, fallback = 0) => {
  const numeric = Number.parseFloat(value);
  return Number.isFinite(numeric) ? numeric : fallback;
};

const getPatternHitContext = () => {
  if (patternHitContext && patternHitCanvas) return patternHitContext;
  patternHitCanvas = document.createElement('canvas');
  patternHitContext = patternHitCanvas.getContext('2d', { willReadFrequently: true });
  return patternHitContext;
};

const getPatternRasterContext = () => {
  if (patternRasterContext && patternRasterCanvas) return patternRasterContext;
  patternRasterCanvas = document.createElement('canvas');
  patternRasterContext = patternRasterCanvas.getContext('2d', { willReadFrequently: true });
  return patternRasterContext;
};

const resetPatternHitCanvas = () => {
  patternHitSignature = '';
  patternHitColorMap = new Map<number, PatternPiece>();
  if (patternHitCanvas && patternHitContext) {
    patternHitContext.setTransform(1, 0, 0, 1, 0, 0);
    patternHitContext.clearRect(0, 0, patternHitCanvas.width, patternHitCanvas.height);
  }
  const debugCanvas = patternHitDebugCanvasRef.value;
  const debugContext = debugCanvas?.getContext('2d');
  if (debugCanvas && debugContext) {
    debugContext.clearRect(0, 0, debugCanvas.width, debugCanvas.height);
  }
};

const getPatternHitColor = (index: number) => {
  const value = index + 1;
  return {
    r: value & 255,
    g: (value >> 8) & 255,
    b: (value >> 16) & 255,
    key: value,
    css: `rgb(${value & 255}, ${(value >> 8) & 255}, ${(value >> 16) & 255})`
  };
};

const getPatternHitDebugColor = (index: number) => {
  const palette = [
    [239, 68, 68],
    [14, 165, 233],
    [34, 197, 94],
    [245, 158, 11],
    [168, 85, 247],
    [20, 184, 166],
    [244, 63, 94],
    [99, 102, 241]
  ];
  const [r, g, b] = palette[index % palette.length];
  return {
    r,
    g,
    b,
    a: 184,
    css: `rgba(${r}, ${g}, ${b}, 0.72)`
  };
};

const getPatternHitSignature = () => {
  const space = getPatternCoordinateSpace();
  return JSON.stringify({
    x: space.x,
    y: space.y,
    width: space.width,
    height: space.height,
    pieces: patternPieces.value.map((piece) => [getPatternPieceKey(piece), piece.path])
  });
};

const syncPatternHitDebugCanvas = () => {
  const debugCanvas = patternHitDebugCanvasRef.value;
  const debugContext = debugCanvas?.getContext('2d');
  if (!debugCanvas || !debugContext || !patternHitCanvas || !patternHitContext) return;
  debugCanvas.width = patternHitCanvas.width;
  debugCanvas.height = patternHitCanvas.height;
  debugContext.setTransform(1, 0, 0, 1, 0, 0);
  const hitData = patternHitContext.getImageData(0, 0, patternHitCanvas.width, patternHitCanvas.height).data;
  const debugImage = debugContext.createImageData(patternHitCanvas.width, patternHitCanvas.height);
  const pieceIndexByHitKey = new Map<number, number>();
  patternPieces.value.forEach((_, index) => {
    pieceIndexByHitKey.set(getPatternHitColor(index).key, index);
  });
  for (let index = 0; index < hitData.length; index += 4) {
    if (!hitData[index + 3]) continue;
    const hitKey = hitData[index] + (hitData[index + 1] << 8) + (hitData[index + 2] << 16);
    const pieceIndex = pieceIndexByHitKey.get(hitKey);
    if (pieceIndex === undefined) continue;
    const color = getPatternHitDebugColor(pieceIndex);
    debugImage.data[index] = color.r;
    debugImage.data[index + 1] = color.g;
    debugImage.data[index + 2] = color.b;
    debugImage.data[index + 3] = color.a;
  }
  debugContext.putImageData(debugImage, 0, 0);
};

const rasterizePatternPieceRegion = (piece: PatternPiece, width: number, height: number, space: PatternCoordinateSpace) => {
  const context = getPatternRasterContext();
  if (!context || !patternRasterCanvas || typeof Path2D === 'undefined') {
    return { mask: null, count: 0, error: 'Canvas raster context unavailable' };
  }
  patternRasterCanvas.width = width;
  patternRasterCanvas.height = height;
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.clearRect(0, 0, width, height);
  context.save();
  context.translate(-space.x, -space.y);
  try {
    const path = getPatternPath(piece);
    context.fillStyle = '#000';
    context.strokeStyle = '#000';
    context.lineWidth = Math.max(Number(piece.strokeWidth) || 2, 3);
    context.lineJoin = 'round';
    context.lineCap = 'round';
    context.fill(path);
    context.stroke(path);
  } catch (error) {
    context.restore();
    return {
      mask: null,
      count: 0,
      error: error instanceof Error ? error.message : String(error)
    };
  }
  context.restore();

  const pixelCount = width * height;
  const maskData = context.getImageData(0, 0, width, height).data;
  const boundary = new Uint8Array(pixelCount);
  for (let pixel = 0; pixel < pixelCount; pixel += 1) {
    if (maskData[pixel * 4 + 3]) boundary[pixel] = 1;
  }

  const outside = new Uint8Array(pixelCount);
  const queue = new Uint32Array(pixelCount);
  let read = 0;
  let write = 0;
  const enqueue = (pixel: number) => {
    if (pixel < 0 || pixel >= pixelCount || boundary[pixel] || outside[pixel]) return;
    outside[pixel] = 1;
    queue[write] = pixel;
    write += 1;
  };

  for (let x = 0; x < width; x += 1) {
    enqueue(x);
    enqueue((height - 1) * width + x);
  }
  for (let y = 0; y < height; y += 1) {
    enqueue(y * width);
    enqueue(y * width + width - 1);
  }
  while (read < write) {
    const pixel = queue[read];
    read += 1;
    const x = pixel % width;
    if (x > 0) enqueue(pixel - 1);
    if (x < width - 1) enqueue(pixel + 1);
    if (pixel >= width) enqueue(pixel - width);
    if (pixel < pixelCount - width) enqueue(pixel + width);
  }

  const region = new Uint8Array(pixelCount);
  let count = 0;
  for (let pixel = 0; pixel < pixelCount; pixel += 1) {
    if (!boundary[pixel] && outside[pixel]) continue;
    region[pixel] = 1;
    count += 1;
  }
  return { mask: region, count, error: '' };
};

const paintPatternPieceMask = (imageData: ImageData, mask: Uint8Array, color: ReturnType<typeof getPatternHitColor>) => {
  const data = imageData.data;
  for (let pixel = 0; pixel < mask.length; pixel += 1) {
    if (!mask[pixel]) continue;
    const offset = pixel * 4;
    data[offset] = color.r;
    data[offset + 1] = color.g;
    data[offset + 2] = color.b;
    data[offset + 3] = 255;
  }
};

const getPatternHitPixelStats = () => {
  const stats = new Map<number, number>();
  if (!patternHitCanvas || !patternHitContext) return stats;
  const imageData = patternHitContext.getImageData(0, 0, patternHitCanvas.width, patternHitCanvas.height).data;
  for (let index = 0; index < imageData.length; index += 4) {
    const alpha = imageData[index + 3];
    if (!alpha) continue;
    const key = imageData[index] + (imageData[index + 1] << 8) + (imageData[index + 2] << 16);
    if (!key) continue;
    stats.set(key, (stats.get(key) || 0) + 1);
  }
  return stats;
};

const rebuildPatternHitCanvas = () => {
  if (typeof Path2D === 'undefined') return null;
  const context = getPatternHitContext();
  if (!context || !patternHitCanvas) return null;
  const signature = getPatternHitSignature();
  if (patternHitSignature === signature) {
    syncPatternHitDebugCanvas();
    return context;
  }

  const space = getPatternCoordinateSpace();
  const width = Math.max(Math.ceil(space.width), 1);
  const height = Math.max(Math.ceil(space.height), 1);
  patternHitCanvas.width = width;
  patternHitCanvas.height = height;
  patternHitColorMap = new Map<number, PatternPiece>();
  patternHitSignature = signature;

  context.setTransform(1, 0, 0, 1, 0, 0);
  context.clearRect(0, 0, width, height);
  const hitImage = context.createImageData(width, height);
  const drawErrors: Array<{ index: number; key: string; message: string }> = [];
  const rasterStats: Array<{ index: number; key: string; maskPixelCount: number }> = [];
  patternPieces.value.forEach((piece, index) => {
    const color = getPatternHitColor(index);
    patternHitColorMap.set(color.key, piece);
    const raster = rasterizePatternPieceRegion(piece, width, height, space);
    rasterStats.push({
      index,
      key: getPatternPieceKey(piece),
      maskPixelCount: raster.count
    });
    if (raster.error) {
      drawErrors.push({
        index,
        key: getPatternPieceKey(piece),
        message: raster.error
      });
      return;
    }
    if (raster.mask) paintPatternPieceMask(hitImage, raster.mask, color);
  });
  context.putImageData(hitImage, 0, 0);
  syncPatternHitDebugCanvas();
  const pixelStats = getPatternHitPixelStats();
  console.log('[2D pattern hit canvas]', {
    size: { width: patternHitCanvas.width, height: patternHitCanvas.height },
    svgSpace: { ...space },
    drawErrors,
    rasterStats,
    pieces: patternPieces.value.map((piece, index) => ({
      index,
      key: getPatternPieceKey(piece),
      hitColor: getPatternHitColor(index).css,
      debugColor: getPatternHitDebugColor(index).css,
      pixelCount: pixelStats.get(getPatternHitColor(index).key) || 0,
      path: piece.path.slice(0, 120)
    }))
  });
  return context;
};

const getPatternHitSample = (x: number, y: number) => {
  const context = patternHitContext;
  if (!context || !patternHitCanvas) return null;
  const space = getPatternCoordinateSpace();
  const pixelX = Math.floor(x - space.x);
  const pixelY = Math.floor(y - space.y);
  if (pixelX < 0 || pixelY < 0 || pixelX >= patternHitCanvas.width || pixelY >= patternHitCanvas.height) {
    return { pixelX, pixelY, inCanvas: false };
  }
  const [r, g, b, a] = context.getImageData(pixelX, pixelY, 1, 1).data;
  const key = r + (g << 8) + (b << 16);
  const piece = patternHitColorMap.get(key) || null;
  return {
    pixelX,
    pixelY,
    inCanvas: true,
    rgba: [r, g, b, a],
    key,
    pieceKey: piece ? getPatternPieceKey(piece) : ''
  };
};

const findPatternPieceAtPoint = (x: number, y: number) => {
  const sample = getPatternHitSample(x, y);
  return sample?.inCanvas ? patternHitColorMap.get(sample.key || 0) || null : null;
};

const getPatternPointFromPointerEvent = (event: PointerEvent | MouseEvent) => {
  const target = patternOverlayRef.value || editorSurfaceRef.value;
  if (!target) return null;
  const rect = target.getBoundingClientRect();
  if (!rect.width || !rect.height) return null;
  const space = getPatternCoordinateSpace();
  const viewport = getPatternContentViewport(rect, space);
  const localX = event.clientX - viewport.left;
  const localY = event.clientY - viewport.top;
  if (localX < 0 || localY < 0 || localX > viewport.width || localY > viewport.height) return null;
  return {
    x: (localX / viewport.width) * space.width + space.x,
    y: (localY / viewport.height) * space.height + space.y
  };
};

const getTextureUvMappingDebug = (uv?: Vector2 | null) => {
  if (!uv) return null;
  const space = getPatternCoordinateSpace();
  const nextX = clamp(uv.x, 0, 1);
  const nextY = clamp(uv.y, 0, 1);
  const point = {
    x: space.x + nextX * space.width,
    y: space.y + nextY * space.height
  };
  return {
    rawUv: { x: uv.x, y: uv.y },
    clampedUv: { x: nextX, y: nextY },
    svgPoint: point,
    svgSpace: { ...space },
    patternDimensions: getPatternDimensions()
  };
};

const textureUvToPatternPoint = (uv: Vector2) => getTextureUvMappingDebug(uv)?.svgPoint || { x: 0, y: 0 };

const findPatternPieceByUv = (uv?: Vector2 | null) => {
  if (!uv) return null;
  const point = textureUvToPatternPoint(uv);
  return findPatternPieceAtPoint(point.x, point.y);
};

const parseSvgPieces = (svgText: string) => {
  if (typeof DOMParser === 'undefined') return [];
  const documentNode = new DOMParser().parseFromString(svgText, 'image/svg+xml');
  const svgNode = documentNode.querySelector('svg');
  if (!svgNode) return [];
  const viewBox = svgNode.getAttribute('viewBox');
  const viewBoxValues = viewBox?.split(/[\s,]+/).map(Number).filter((value) => Number.isFinite(value)) || [];
  if (viewBoxValues.length >= 4) {
    patternCoordinateSpace.value = {
      x: viewBoxValues[0],
      y: viewBoxValues[1],
      width: viewBoxValues[2],
      height: viewBoxValues[3]
    };
  } else {
    const width = Number(svgNode.getAttribute('width')) || getPatternDimensions().width;
    const height = Number(svgNode.getAttribute('height')) || getPatternDimensions().height;
    patternCoordinateSpace.value = { x: 0, y: 0, width, height };
  }
  const elements = Array.from(svgNode.querySelectorAll('path[d], polygon[points], rect, circle, ellipse'));
  return elements.map((element, index) => {
    const explicitId = element.getAttribute('id') || element.getAttribute('data-part') || '';
    const fallbackName = explicitId || element.getAttribute('data-name') || element.getAttribute('class') || `Path ${index + 1}`;
    const id = explicitId || `svg-piece-${index + 1}`;
    const fill = readInheritedSvgAttribute(element, 'fill') || 'black';
    const stroke = readInheritedSvgAttribute(element, 'stroke') || '';
    const strokeWidth = parseSvgLength(readInheritedSvgAttribute(element, 'stroke-width'), 1);
    let path = element.getAttribute('d') || '';
    if (!path && element.tagName.toLowerCase() === 'polygon') {
      const points = (element.getAttribute('points') || '').trim();
      if (points) path = `M ${points} Z`;
    } else if (!path && element.tagName.toLowerCase() === 'rect') {
      const x = Number(element.getAttribute('x') || 0);
      const y = Number(element.getAttribute('y') || 0);
      const width = Number(element.getAttribute('width') || 0);
      const height = Number(element.getAttribute('height') || 0);
      path = `M ${x} ${y} H ${x + width} V ${y + height} H ${x} Z`;
    } else if (!path && element.tagName.toLowerCase() === 'circle') {
      const cx = Number(element.getAttribute('cx') || 0);
      const cy = Number(element.getAttribute('cy') || 0);
      const r = Number(element.getAttribute('r') || 0);
      path = `M ${cx - r} ${cy} A ${r} ${r} 0 1 0 ${cx + r} ${cy} A ${r} ${r} 0 1 0 ${cx - r} ${cy} Z`;
    } else if (!path && element.tagName.toLowerCase() === 'ellipse') {
      const cx = Number(element.getAttribute('cx') || 0);
      const cy = Number(element.getAttribute('cy') || 0);
      const rx = Number(element.getAttribute('rx') || 0);
      const ry = Number(element.getAttribute('ry') || 0);
      path = `M ${cx - rx} ${cy} A ${rx} ${ry} 0 1 0 ${cx + rx} ${cy} A ${rx} ${ry} 0 1 0 ${cx - rx} ${cy} Z`;
    }
    return {
      key: `svg-piece-${index + 1}`,
      id,
      name: fallbackName,
      path,
      fill,
      stroke,
      strokeWidth
    };
  }).filter((piece) => Boolean(piece.path));
};

const loadSvgHoverPieces = async () => {
  parsedSvgPieces.value = [];
  patternPathCache.clear();
  patternCoordinateSpace.value = null;
  if (!patternSvgUrl.value) return;
  try {
    const response = await fetch(patternSvgUrl.value);
    if (!response.ok) return;
    const svgPieces = parseSvgPieces(await response.text());
    parsedSvgPieces.value = svgPieces;
    await nextTick();
    rebuildPatternHitCanvas();
  } catch {
    parsedSvgPieces.value = [];
    resetPatternHitCanvas();
  }
};

const getMeshPartKeyCandidates = (mesh: Mesh) => {
  const names = [
    mesh.userData?.__clozPartKey,
    mesh.name,
    mesh.material instanceof Material ? mesh.material.name : '',
    mesh.parent?.name,
    mesh.userData?.name,
    mesh.userData?.part,
    mesh.userData?.piece,
    mesh.userData?.patternPiece,
    mesh.userData?.patternPieceId,
    mesh.userData?.pieceId
  ];
  return Array.from(new Set(names.map(normalizePartKey).filter(Boolean)));
};

const resolvePartKey = (candidates: string[]) => {
  if (!candidates.length) return '';
  const pieceKeys = patternPieces.value.map(getPatternPieceKey).filter(Boolean);
  for (const candidate of candidates) {
    if (pieceKeys.includes(candidate)) return candidate;
  }
  for (const candidate of candidates) {
    const partialMatch = pieceKeys.find((key) => key.includes(candidate) || candidate.includes(key));
    if (partialMatch) return partialMatch;
  }
  return candidates[0] || '';
};

const getUvSamplesForMesh = (mesh: Mesh, maxSamples = 360) => {
  const uvAttribute = mesh.geometry?.attributes?.uv;
  if (!uvAttribute?.count) return [];
  const step = Math.max(1, Math.floor(uvAttribute.count / maxSamples));
  const samples: Vector2[] = [];
  for (let index = 0; index < uvAttribute.count; index += step) {
    const u = uvAttribute.getX(index);
    const v = uvAttribute.getY(index);
    if (Number.isFinite(u) && Number.isFinite(v)) {
      samples.push(new Vector2(u, v));
    }
  }
  return samples;
};

const getUvPartKeysForMesh = (mesh: Mesh) => {
  const cached = meshUvPartMap.get(mesh);
  if (cached) return cached;
  const keys = new Set<string>();
  getUvSamplesForMesh(mesh).forEach((uv) => {
    const piece = findPatternPieceByUv(uv);
    if (piece) keys.add(getPatternPieceKey(piece));
  });
  meshUvPartMap.set(mesh, keys);
  return keys;
};

const getModelMeshes = (root: Group) => {
  const meshes: Mesh[] = [];
  root.traverse((child) => {
    if (child instanceof Mesh && child.name !== 'print-plane') {
      meshes.push(child);
    }
  });
  return meshes;
};

let lastThreeHoverUvDebugAt = 0;
const logThreeHoverUvDebug = (hit: { uv?: Vector2 | null; object?: unknown } | undefined, mesh: Mesh, piece: PatternPiece | null) => {
  const now = performance.now();
  if (now - lastThreeHoverUvDebugAt < 120) return;
  lastThreeHoverUvDebugAt = now;

  const debug = getTextureUvMappingDebug(hit?.uv);
  console.log('[3D hover UV]', {
    mesh: {
      name: mesh.name || '',
      uuid: mesh.uuid,
      parent: mesh.parent?.name || '',
      userData: mesh.userData
    },
    material: Array.isArray(mesh.material)
      ? mesh.material.map((material) => ({
          name: material?.name || '',
          uuid: material?.uuid || '',
          type: material?.type || ''
        }))
      : {
          name: mesh.material?.name || '',
          uuid: mesh.material?.uuid || '',
          type: mesh.material?.type || ''
        },
    rawUv: debug?.rawUv || null,
    clampedUv: debug?.clampedUv || null,
    svgPoint: debug?.svgPoint || null,
    svgSpace: debug?.svgSpace || null,
    patternDimensions: debug?.patternDimensions || null,
    hitPath: piece
      ? {
          id: piece.id,
          name: piece.name,
          key: getPatternPieceKey(piece),
          path: piece.path
        }
      : null,
    patternSvgUrl: patternSvgUrl.value,
    patternPieceCount: patternPieces.value.length,
    reason: debug ? (piece ? 'matched svg path' : 'uv mapped but no svg path hit') : 'hit has no uv'
  });
};

const assignPartKeysToModel = (root: Group) => {
  const pieceKeys = patternPieces.value.map(getPatternPieceKey).filter(Boolean);
  if (!pieceKeys.length) return;
  getModelMeshes(root).forEach((mesh) => {
    const namedKey = resolvePartKey(getMeshPartKeyCandidates(mesh).filter((key) => key !== mesh.userData?.__clozPartKey));
    if (pieceKeys.includes(namedKey)) {
      mesh.userData.__clozPartKey = namedKey;
    } else {
      delete mesh.userData.__clozPartKey;
    }
  });
};

const readMaterialNumber = (properties: Record<string, any> | undefined, key: string, fallback: number) => {
  const value = Number(properties?.[key]);
  return Number.isFinite(value) ? value : fallback;
};

const getEffectiveMaterialProperties = () => {
  const modelProperties = modelProjectMaterial.value?.properties;
  if (modelProperties && Object.keys(modelProperties).length) return modelProperties;
  return selectedMaterialAsset.value?.properties || {};
};

const getMaterialRenderProperties = () => {
  const properties = getEffectiveMaterialProperties();
  const transparency = readMaterialNumber(properties, 'transparency', 0);
  const opacity = readMaterialNumber(properties, 'opacity', 1 - transparency);
  return {
    baseColor: isValidHexColor(properties?.baseColor) ? String(properties.baseColor).trim() : '',
    roughness: clamp(readMaterialNumber(properties, 'roughness', 0.82), 0, 1),
    metalness: clamp(readMaterialNumber(properties, 'metalness', 0), 0, 1),
    specularIntensity: clamp(readMaterialNumber(properties, 'specularIntensity', 0.22), 0, 1),
    normalScale: clamp(readMaterialNumber(properties, 'normalScale', 0.25), 0, 3),
    bumpScale: clamp(readMaterialNumber(properties, 'bumpScale', 0.025), 0, 3),
    displacementScale: clamp(readMaterialNumber(properties, 'displacementScale', 0), 0, 3),
    aoIntensity: clamp(readMaterialNumber(properties, 'aoIntensity', 1), 0, 3),
    clearcoat: clamp(readMaterialNumber(properties, 'clearcoat', 0), 0, 1),
    clearcoatRoughness: clamp(readMaterialNumber(properties, 'clearcoatRoughness', 0.25), 0, 1),
    sheen: clamp(readMaterialNumber(properties, 'sheen', 0), 0, 1),
    sheenRoughness: clamp(readMaterialNumber(properties, 'sheenRoughness', 0.72), 0, 1),
    transmission: clamp(readMaterialNumber(properties, 'transmission', 0), 0, 1),
    envMapIntensity: clamp(readMaterialNumber(properties, 'envMapIntensity', 1), 0, 3),
    opacity: clamp(opacity, 0, 1)
  };
};

const getSurfaceSize = () => {
  const width = surfaceSize.value.width || editorSurfaceRef.value?.clientWidth || 680;
  const height = surfaceSize.value.height || editorSurfaceRef.value?.clientHeight || 520;
  return { width, height };
};

const getCenteredPosition = (itemWidth: number, itemHeight: number) => {
  const { width, height } = getSurfaceSize();
  return {
    x: (width - itemWidth) / 2,
    y: (height - itemHeight) / 2
  };
};

const getVisibleInsertionPosition = (itemWidth: number, itemHeight: number) => {
  const surface = editorSurfaceRef.value?.getBoundingClientRect();
  const viewport = canvasAreaRef.value?.getBoundingClientRect();
  const scale = Math.max(stageScale.value, 0.01);

  if (!surface || !viewport || !surface.width || !surface.height || !viewport.width || !viewport.height) {
    return getCenteredPosition(itemWidth, itemHeight);
  }

  const targetX = (viewport.left + viewport.width / 2 - surface.left) / scale;
  const targetY = (viewport.top + viewport.height / 2 - surface.top) / scale;
  const { width, height } = getSurfaceSize();

  return {
    x: clamp(targetX - itemWidth / 2, 0, Math.max(width - itemWidth, 0)),
    y: clamp(targetY - itemHeight / 2, 0, Math.max(height - itemHeight, 0))
  };
};

let textMeasureCanvas: HTMLCanvasElement | null = null;

const getTextMeasureContext = () => {
  if (typeof document === 'undefined') return null;
  const canvas = textMeasureCanvas || (textMeasureCanvas = document.createElement('canvas'));
  return canvas.getContext('2d');
};

const getTextMeasureContent = (text: string) => (text || 'CLOZ').trim() || 'CLOZ';

const measureTextHeight = (text: string, width: number, fontSize: number, fontFamily: string) => {
  if (typeof document === 'undefined') {
    return Math.max(48, Math.ceil(fontSize * 1.6));
  }

  const context = getTextMeasureContext();
  if (!context) {
    return Math.max(48, Math.ceil(fontSize * 1.6));
  }

  const content = getTextMeasureContent(text);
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

const measureTextSize = (text: string, fontSize: number, fontFamily: string) => {
  const content = getTextMeasureContent(text);
  const lineHeight = Math.max(Math.round(fontSize * 1.25), fontSize + 6);
  const lines = content.split('\n');
  const fallbackWidth = Math.max(56, Math.ceil(content.length * fontSize * 0.62 + 48));

  if (typeof document === 'undefined') {
    return {
      width: fallbackWidth,
      height: Math.max(48, Math.ceil(lines.length * lineHeight + 32))
    };
  }

  const context = getTextMeasureContext();
  if (!context) {
    return {
      width: fallbackWidth,
      height: Math.max(48, Math.ceil(lines.length * lineHeight + 32))
    };
  }

  context.font = `700 ${fontSize}px ${fontFamily}`;
  const maxLineWidth = lines.reduce((max, line) => {
    const measured = context.measureText(line || ' ').width;
    return Math.max(max, measured);
  }, 0);

  return {
    width: Math.max(56, Math.ceil(maxLineWidth + 48)),
    height: Math.max(48, Math.ceil(lines.length * lineHeight + 32))
  };
};

const normalizeDesign = (design: Partial<EditorDesignItem> & { id?: string; type: EditorDesignType }) => {
  const { width: surfaceWidth, height: surfaceHeight } = getSurfaceSize();
  const defaultWidth = design.type === 'text' ? 220 : design.type === 'shape' ? 180 : 180;
  const defaultHeight = design.type === 'text' ? 72 : design.type === 'shape' ? 180 : 180;
  const nextWidth = clamp(Number(design.width) || defaultWidth, 56, surfaceWidth);
  const minHeight = design.data?.shapeType === 'line' ? 8 : 32;
  const nextHeight = clamp(Number(design.height) || defaultHeight, minHeight, surfaceHeight);
  const shapeType = design.data?.shapeType || 'rectangle';
  const nextX = Number(design.x);
  const nextY = Number(design.y);
  return {
    id: design.id || uid(),
    name: design.name || (design.type === 'text' ? 'Text Layer' : design.type === 'shape' ? 'Shape Layer' : 'Image Layer'),
    type: design.type,
    x: clamp(Number.isFinite(nextX) ? nextX : (surfaceWidth - nextWidth) / 2, 0, surfaceWidth - nextWidth),
    y: clamp(Number.isFinite(nextY) ? nextY : (surfaceHeight - nextHeight) / 2, 0, surfaceHeight - nextHeight),
    width: nextWidth,
    height: nextHeight,
    rotation: Number(design.rotation) || 0,
    opacity: clamp(Number(design.opacity) || 1, 0, 1),
    visible: design.visible !== false,
    color: design.color || colors.value.accent,
    fontSize: clamp(Number(design.fontSize) || 34, 12, 120),
    fontFamily: design.fontFamily || "'Helvetica Neue', Arial, sans-serif",
    data: {
      src: design.data?.src || '',
      text: design.data?.text || (design.type === 'text' ? 'CLOZ' : ''),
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

const editorItemToDesign = (design: EditorDesignItem) => ({
  uuid: design.id,
  name: design.name,
  component: design.type,
  clip: null,
  style: {
    left: design.x,
    top: design.y,
    width: design.width,
    height: design.height,
    rotate: design.rotation,
    opacity: design.opacity,
    color: design.color,
    fontSize: design.fontSize,
    fontFamily: design.fontFamily,
    fill: design.data.fill,
    stroke: design.data.stroke,
    strokeWidth: design.data.strokeWidth,
    radius: design.data.radius,
    lineDash: design.data.lineDash,
    display: design.visible ? 'block' : 'none'
  },
  data: {
    x: design.x,
    y: design.y,
    width: design.width,
    height: design.height,
    rotation: design.rotation,
    opacity: design.opacity,
    color: design.color,
    fontSize: design.fontSize,
    fontFamily: design.fontFamily,
    src: design.data.src,
    text: design.data.text,
    shapeType: design.data.shapeType,
    fill: design.data.fill,
    stroke: design.data.stroke,
    strokeWidth: design.data.strokeWidth,
    radius: design.data.radius,
    lineDash: design.data.lineDash
  }
});

const createDefaultPrintLayer = () => {
  const { width, height } = getSurfaceSize();
  return normalizeDesign({
    id: 'default-print',
    name: 'Print Layer',
    type: 'text',
    x: width * 0.36,
    y: height * 0.32,
    width: width * 0.28,
    height: height * 0.16,
    rotation: printRotation.value,
    opacity: printOpacity.value / 100,
    color: colors.value.accent,
    fontSize: Math.max(Math.round(width * 0.045), 26),
    data: { text: 'CLOZ' }
  });
};

const printStyle2d = computed(() => ({
  transform: `translate(-50%, -50%) rotate(${printRotation.value}deg) scale(${printScale.value / 100})`,
  opacity: `${printOpacity.value / 100}`,
  '--print-color': colors.value.accent
}));
const saveStateLabel = computed(() => saveState.value === 'saving' ? 'Saving...' : saveState.value === 'error' ? 'Save failed' : 'Auto-saved');
const lastSavedLabel = computed(() => {
  if (!lastSavedAt.value) return 'Not saved yet';
  return `Last saved ${formatRelativeTime(lastSavedAt.value)}`;
});
const statusSummary = computed(() => `${template.value?.category || 'Template'} · ${designs.value.length} designs`);

let renderer: WebGLRenderer | null = null;
let scene: Scene | null = null;
let camera: PerspectiveCamera | null = null;
let controls: OrbitControls | null = null;
let modelGroup: Group | null = null;
let floorGrid: GridHelper | null = null;
let canvasAreaObserver: ResizeObserver | null = null;
let canvasMeasureRaf = 0;
let canvasPanState: { pointerId: number; startX: number; startY: number; originX: number; originY: number } | null = null;
let animationFrameId = 0;
let renderLoopEnabled = false;
let materialApplyVersion = 0;
const originalMaterialMap = new WeakMap<Material, Material>();
const hoveredMaterialMap = new Map<string, { material: Material; color?: Color; emissive?: Color; opacity?: number; transparent?: boolean }>();
let meshUvPartMap = new WeakMap<Mesh, Set<string>>();
const patternPathCache = new Map<string, Path2D>();
const raycaster = new Raycaster();
const pointerNdc = new Vector2();
let patternHitCanvas: HTMLCanvasElement | null = null;
let patternHitContext: CanvasRenderingContext2D | null = null;
let patternRasterCanvas: HTMLCanvasElement | null = null;
let patternRasterContext: CanvasRenderingContext2D | null = null;
let patternHitColorMap = new Map<number, PatternPiece>();
let patternHitSignature = '';
let lastPatternHoverMissDebugAt = 0;
const modelBoundsCenter = new Vector3();
const modelBoundsSize = new Vector3();
const modelBoundsBox = new Box3();
let modelFitRadius = 2.2;
const textureLoader = new TextureLoader();
const materialTextureCache = new Map<string, Promise<LoadedMaterialTextures>>();
const patternImageCache = new Map<string, Promise<HTMLImageElement>>();
let patternCanvas: HTMLCanvasElement | null = null;
let patternTexture: CanvasTexture | null = null;

const getPatternCanvas = () => {
  if (patternCanvas) return patternCanvas;
  patternCanvas = document.createElement('canvas');
  return patternCanvas;
};

const loadPatternImage = async (src: string) => {
  if (!src) throw new Error('Empty image src');
  if (!patternImageCache.has(src)) {
    patternImageCache.set(src, new Promise((resolve, reject) => {
      const image = new Image();
      image.crossOrigin = 'anonymous';
      image.onload = () => resolve(image);
      image.onerror = (error) => reject(error);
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
  const { width, height } = design;
  const shapeType = design.data.shapeType || 'rectangle';
  const fill = design.data.fill || colors.value.accent;
  const stroke = design.data.stroke || 'transparent';
  const strokeWidth = Number(design.data.strokeWidth) || 0;
  const dash = Number(design.data.lineDash) || 0;
  const radius = Math.max(0, Math.min(1, Number(design.data.radius) || 0));

  context.beginPath();
  if (shapeType === 'rectangle') {
    const rx = (Math.min(width, height) / 2) * radius;
    context.roundRect(0, 0, width, height, rx);
  } else if (shapeType === 'circle') {
    context.ellipse(width / 2, height / 2, width / 2, height / 2, 0, 0, Math.PI * 2);
  } else if (shapeType === 'triangle') {
    context.moveTo(width / 2, 0);
    context.lineTo(width, height);
    context.lineTo(0, height);
    context.closePath();
  } else if (shapeType === 'star') {
    const cx = width / 2;
    const cy = height / 2;
    const outer = Math.min(width, height) / 2;
    const inner = outer * 0.5;
    for (let i = 0; i < 10; i += 1) {
      const angle = -Math.PI / 2 + i * Math.PI / 5;
      const r = i % 2 === 0 ? outer : inner;
      const px = cx + Math.cos(angle) * r;
      const py = cy + Math.sin(angle) * r;
      if (i === 0) context.moveTo(px, py);
      else context.lineTo(px, py);
    }
    context.closePath();
  } else {
    context.moveTo(0, height / 2);
    context.lineTo(width, height / 2);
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

const getEffectiveDiffuseTextureUrl = () => {
  const modelMaps = modelProjectMaterial.value?.textureMaps || {};
  return modelMaps.baseColor || modelMaps.albedo || selectedMaterialAsset.value?.textureMaps?.DIFF || '';
};

const getEffectiveBaseColor = () => {
  const materialColor = getMaterialRenderProperties().baseColor;
  return materialColor || colors.value.primary;
};

const tintPatternBaseWithMaterialColor = (context: CanvasRenderingContext2D, width: number, height: number) => {
  const materialColor = getMaterialRenderProperties().baseColor;
  if (!materialColor) return;
  context.save();
  context.globalCompositeOperation = 'multiply';
  context.fillStyle = materialColor;
  context.fillRect(0, 0, width, height);
  context.restore();
};

const paintPatternBase = async (context: CanvasRenderingContext2D, width: number, height: number) => {
  const diffuseTextureUrl = getEffectiveDiffuseTextureUrl();
  if (!diffuseTextureUrl) {
    context.fillStyle = getEffectiveBaseColor();
    context.fillRect(0, 0, width, height);
    return;
  }

  try {
    const image = await loadPatternImage(diffuseTextureUrl);
    const transform = modelProjectMaterial.value?.textureTransform || {};
    const repeatX = Math.round(clamp(Number(transform.repeatX) || 1, 1, 32));
    const repeatY = Math.round(clamp(Number(transform.repeatY) || 1, 1, 32));
    const tileWidth = width / repeatX;
    const tileHeight = height / repeatY;
    const offsetX = (Number(transform.offsetX) || 0) * tileWidth;
    const offsetY = (Number(transform.offsetY) || 0) * tileHeight;
    for (let y = -tileHeight + (offsetY % tileHeight); y < height; y += tileHeight) {
      for (let x = -tileWidth + (offsetX % tileWidth); x < width; x += tileWidth) {
        context.drawImage(image, x, y, tileWidth, tileHeight);
      }
    }
    tintPatternBaseWithMaterialColor(context, width, height);
  } catch {
    context.fillStyle = getEffectiveBaseColor();
    context.fillRect(0, 0, width, height);
  }
};

const updatePatternTexture = async () => {
  if (typeof document === 'undefined') return null;
  const printableDesigns = renderableDesigns.value;
  const hoveredPiece = hoveredPartKey.value
    ? patternPieces.value.find((piece) => getPatternPieceKey(piece) === hoveredPartKey.value) || null
    : null;
  if (!printableDesigns.length && !hoveredPiece && !patternPieces.value.length) return null;

  const canvas = getPatternCanvas();
  const { width, height } = getSurfaceSize();
  canvas.width = Math.max(Math.round(width), 1);
  canvas.height = Math.max(Math.round(height), 1);
  const context = canvas.getContext('2d');
  if (!context) return null;

  context.clearRect(0, 0, canvas.width, canvas.height);
  await paintPatternBase(context, canvas.width, canvas.height);
  if (patternPieces.value.length) {
    context.save();
    const space = getPatternCoordinateSpace();
    context.translate(-space.x, -space.y);
    for (const piece of patternPieces.value) {
      const fillColor = getPatternPieceColor(piece);
      if (!fillColor) continue;
      context.save();
      context.fillStyle = fillColor;
      context.globalAlpha = 1;
      context.fill(getPatternPath(piece));
      context.restore();
    }
    context.restore();
  }

  for (const design of printableDesigns) {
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
        context.fillText(
          line || ' ',
          design.width / 2,
          startY + index * lineHeight,
          Math.max(design.width - 24, 10)
        );
      });
    } else if (design.type === 'shape') {
      drawShapeToCanvas(context, design);
    }

    context.restore();
  }

  if (hoveredPiece && typeof Path2D !== 'undefined') {
    const space = getPatternCoordinateSpace();
    context.save();
    context.scale(canvas.width / Math.max(space.width, 1), canvas.height / Math.max(space.height, 1));
    context.translate(-space.x, -space.y);
    context.fillStyle = 'rgba(30, 144, 255, 0.34)';
    context.strokeStyle = 'rgba(30, 144, 255, 0.95)';
    context.lineWidth = Math.max(space.width, space.height) * 0.004;
    const path = getPatternPath(hoveredPiece);
    context.fill(path);
    context.stroke(path);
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
  const transform = modelProjectMaterial.value?.textureTransform || {};
  texture.repeat.set(
    clamp(Number(transform.repeatX) || 1, 0.01, 100),
    clamp(Number(transform.repeatY) || 1, 0.01, 100)
  );
  texture.offset.set(
    Number(transform.offsetX) || 0,
    Number(transform.offsetY) || 0
  );
  texture.rotation = ((Number(transform.rotation) || 0) * Math.PI) / 180;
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

const getEffectiveTextureMaps = (): Record<string, string | undefined> => {
  const modelMaps = modelProjectMaterial.value?.textureMaps || {};
  if (Object.values(modelMaps).some(Boolean)) {
    return {
      DIFF: modelMaps.baseColor || modelMaps.albedo || '',
      BUMP: modelMaps.bump || '',
      NM: modelMaps.normal || '',
      SPEC: modelMaps.roughness || '',
      METAL: modelMaps.metalness || modelMaps.metallic || '',
      AO: modelMaps.ao || '',
      DISP: modelMaps.displacement || '',
      ALPHA: modelMaps.alpha || ''
    };
  }
  return selectedMaterialAsset.value?.textureMaps || {};
};

const getMaterialTextures = async () => {
  const maps = getEffectiveTextureMaps();
  const cacheKey = [
    maps?.DIFF || '',
    maps?.BUMP || '',
    maps?.NM || '',
    maps?.SPEC || '',
    maps?.METAL || '',
    maps?.AO || '',
    maps?.DISP || '',
    maps?.ALPHA || ''
  ].join('|');
  if (!cacheKey.replace(/\|/g, '')) {
    return { DIFF: null, BUMP: null, NM: null, SPEC: null, METAL: null, AO: null, DISP: null, ALPHA: null };
  }
  if (!materialTextureCache.has(cacheKey)) {
    materialTextureCache.set(cacheKey, Promise.all([
      loadTextureSafe(maps?.DIFF, true),
      loadTextureSafe(maps?.BUMP),
      loadTextureSafe(maps?.NM),
      loadTextureSafe(maps?.SPEC),
      loadTextureSafe(maps?.METAL),
      loadTextureSafe(maps?.AO),
      loadTextureSafe(maps?.DISP),
      loadTextureSafe(maps?.ALPHA)
    ]).then(([DIFF, BUMP, NM, SPEC, METAL, AO, DISP, ALPHA]) => ({ DIFF, BUMP, NM, SPEC, METAL, AO, DISP, ALPHA })));
  }
  return materialTextureCache.get(cacheKey)!;
};

const disposeManagedMaterial = (material: unknown) => {
  if (!(material instanceof Material)) return;
  if (!material.userData.__clozManaged) return;
  material.dispose();
};

const clearLegacyMaterialUserData = (material: Material) => {
  if ('__clozOriginalMaterial' in material.userData) {
    delete material.userData.__clozOriginalMaterial;
  }
};

const forEachMaterial = (material: Material | Material[], callback: (material: Material) => void) => {
  if (Array.isArray(material)) {
    material.forEach(callback);
    return;
  }
  callback(material);
};

const prepareMaterialClone = (sourceMaterial: Material) => {
  const legacyOriginal = sourceMaterial.userData.__clozOriginalMaterial;
  const source = originalMaterialMap.get(sourceMaterial)
    || (legacyOriginal instanceof Material ? legacyOriginal : sourceMaterial);
  clearLegacyMaterialUserData(sourceMaterial);
  clearLegacyMaterialUserData(source);
  const clone = source.clone() as MeshStandardMaterial;
  clearLegacyMaterialUserData(clone);
  clone.userData.__clozManaged = true;
  originalMaterialMap.set(sourceMaterial, source);
  originalMaterialMap.set(clone, source);
  return clone;
};

const clearThreePartHighlight = () => {
  hoveredMaterialMap.forEach((snapshot) => {
    const material = snapshot.material as MeshStandardMaterial | MeshPhongMaterial;
    if ('color' in material && material.color instanceof Color && snapshot.color) {
      material.color.copy(snapshot.color);
    }
    if ('emissive' in material && material.emissive instanceof Color && snapshot.emissive) {
      material.emissive.copy(snapshot.emissive);
    }
    material.opacity = snapshot.opacity ?? material.opacity;
    material.transparent = snapshot.transparent ?? material.transparent;
    material.needsUpdate = true;
  });
  hoveredMaterialMap.clear();
};

const applyThreePartHighlight = async (partKey: string) => {
  clearThreePartHighlight();
  if (!modelGroup) {
    scheduleThreeRender();
    return;
  }

  await applyColorToObject(modelGroup);
  scheduleThreeRender();
};

const setHoveredPartKey = (partKey: string) => {
  if (hoveredPartKey.value === partKey) return;
  hoveredPartKey.value = partKey;
  applyThreePartHighlight(partKey);
};

const clearPartHover = () => {
  setHoveredPartKey('');
};

const handlePatternSurfacePointerMove = (event: PointerEvent) => {
  if (activeTool.value !== 'select' || !patternPieces.value.length) {
    clearPartHover();
    return;
  }
  const point = getPatternPointFromPointerEvent(event);
  const piece = point ? findPatternPieceAtPoint(point.x, point.y) : null;
  if (!piece) {
    const now = performance.now();
    if (point && now - lastPatternHoverMissDebugAt > 300) {
      lastPatternHoverMissDebugAt = now;
      console.log('[2D pattern hover miss]', {
        point,
        svgSpace: getPatternCoordinateSpace(),
        patternPieceCount: patternPieces.value.length,
        activeTool: activeTool.value
      });
    }
    clearPartHover();
    return;
  }
  setHoveredPartKey(getPatternPieceKey(piece));
};

const setSelectedPatternPieceKey = (pieceKey: string) => {
  selectedPatternPieceKey.value = pieceKey;
};

const handlePatternOverlayDoubleClick = (event: MouseEvent) => {
  const point = getPatternPointFromPointerEvent(event);
  const piece = point ? findPatternPieceAtPoint(point.x, point.y) : null;
  if (piece) {
    setSelectedPatternPieceKey(getPatternPieceKey(piece));
  }
};

const handlePatternSurfaceDoubleClick = (event: MouseEvent) => {
  if (!patternPieces.value.length) return;
  const point = getPatternPointFromPointerEvent(event);
  const matched = point ? findPatternPieceAtPoint(point.x, point.y) : null;
  if (matched) {
    setSelectedPatternPieceKey(getPatternPieceKey(matched));
  }
};

const handleThreePointerMove = (event: PointerEvent) => {
  if (!renderer || !camera || !modelGroup) return;
  const rect = renderer.domElement.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  pointerNdc.set(
    ((event.clientX - rect.left) / rect.width) * 2 - 1,
    -(((event.clientY - rect.top) / rect.height) * 2 - 1)
  );
  raycaster.setFromCamera(pointerNdc, camera);
  const hits = raycaster.intersectObjects(modelGroup.children, true);
  const hit = hits.find((item) => item.object instanceof Mesh);
  const mesh = hit?.object as Mesh | undefined;
  if (!mesh || mesh.name === 'print-plane') {
    clearPartHover();
    return;
  }
  const piece = findPatternPieceByUv(hit?.uv);
  logThreeHoverUvDebug(hit, mesh, piece);
  if (!piece) {
    clearPartHover();
    return;
  }
  setHoveredPartKey(getPatternPieceKey(piece));
};

const setVectorScale = (target: unknown, value: number) => {
  if (target instanceof Vector2) {
    target.set(value, value);
  }
};

const applyColorToObject = async (root: Group) => {
  clearThreePartHighlight();
  const base = new Color(colors.value.primary);
  const accent = new Color(colors.value.accent);
  const applyVersion = ++materialApplyVersion;
  const selectedMaps = await getMaterialTextures();
  const renderProperties = getMaterialRenderProperties();
  const nextPatternTexture = await updatePatternTexture();
  let meshIndex = 0;

  root.traverse((child) => {
    if (child instanceof Mesh) {
      if (applyVersion !== materialApplyVersion) {
        return;
      }
      const originalMaterials = Array.isArray(child.material) ? child.material : [child.material];
      const nextMaterials = originalMaterials.map((sourceMaterial) => {
        if (!sourceMaterial) return sourceMaterial;
        const source = sourceMaterial as Material;
        const baseTarget = child.name === 'print-plane'
          ? accent
          : renderProperties.baseColor
            ? new Color(renderProperties.baseColor)
            : meshIndex === 0
              ? base
              : meshIndex === 1
                ? accent
                : base.clone().offsetHSL(0, 0, -0.06 * (meshIndex % 3));
        const nextMaterial = prepareMaterialClone(source);
        const supportsStandardMaps = nextMaterial instanceof MeshStandardMaterial || nextMaterial instanceof MeshPhongMaterial;

        if ('color' in nextMaterial && nextMaterial.color instanceof Color) {
          nextMaterial.color.copy(nextPatternTexture ? new Color('#ffffff') : baseTarget);
        }
        nextMaterial.transparent = source.transparent || renderProperties.opacity < 1;
        nextMaterial.opacity = child.name === 'print-plane' ? source.opacity : renderProperties.opacity;
        nextMaterial.side = source.side ?? DoubleSide;

        if (nextPatternTexture) {
          (nextMaterial as MeshStandardMaterial).map = nextPatternTexture;
        }
        if (child.name !== 'print-plane') {
          if (!nextPatternTexture && selectedMaps.DIFF) (nextMaterial as MeshStandardMaterial).map = selectedMaps.DIFF;
          if (selectedMaps.BUMP) {
            (nextMaterial as MeshStandardMaterial).bumpMap = selectedMaps.BUMP;
            (nextMaterial as MeshStandardMaterial).bumpScale = renderProperties.bumpScale;
          }
          if (selectedMaps.NM) {
            (nextMaterial as MeshStandardMaterial).normalMap = selectedMaps.NM;
            setVectorScale((nextMaterial as MeshStandardMaterial).normalScale, renderProperties.normalScale);
          }
          if (selectedMaps.SPEC) (nextMaterial as MeshStandardMaterial).roughnessMap = selectedMaps.SPEC;
          if (selectedMaps.METAL) (nextMaterial as MeshStandardMaterial).metalnessMap = selectedMaps.METAL;
          if (selectedMaps.AO) {
            (nextMaterial as MeshStandardMaterial).aoMap = selectedMaps.AO;
            (nextMaterial as MeshStandardMaterial).aoMapIntensity = renderProperties.aoIntensity;
          }
          if (selectedMaps.DISP) {
            (nextMaterial as MeshStandardMaterial).displacementMap = selectedMaps.DISP;
            (nextMaterial as MeshStandardMaterial).displacementScale = renderProperties.displacementScale;
          }
          if (selectedMaps.ALPHA) {
            (nextMaterial as MeshStandardMaterial).alphaMap = selectedMaps.ALPHA;
            nextMaterial.transparent = true;
          }
          if (supportsStandardMaps) {
            if ('roughness' in nextMaterial) nextMaterial.roughness = renderProperties.roughness;
            if ('metalness' in nextMaterial) nextMaterial.metalness = renderProperties.metalness;
            if ('envMapIntensity' in nextMaterial) nextMaterial.envMapIntensity = renderProperties.envMapIntensity;
            if ('clearcoat' in nextMaterial) nextMaterial.clearcoat = renderProperties.clearcoat;
            if ('clearcoatRoughness' in nextMaterial) nextMaterial.clearcoatRoughness = renderProperties.clearcoatRoughness;
            if ('sheen' in nextMaterial) nextMaterial.sheen = renderProperties.sheen;
            if ('sheenRoughness' in nextMaterial) nextMaterial.sheenRoughness = renderProperties.sheenRoughness;
          }
          if (nextMaterial instanceof MeshPhongMaterial) {
            nextMaterial.shininess = Math.round(6 + (1 - renderProperties.roughness) * 60);
            const specularValue = Math.round(85 + renderProperties.specularIntensity * 170);
            nextMaterial.specular = new Color(specularValue / 255, specularValue / 255, specularValue / 255);
            if (selectedMaps.SPEC) nextMaterial.specularMap = selectedMaps.SPEC;
          }
        }

        nextMaterial.needsUpdate = true;
        meshIndex += 1;
        return nextMaterial;
      });

      originalMaterials.forEach(disposeManagedMaterial);
      child.material = Array.isArray(child.material) ? nextMaterials : nextMaterials[0];
      if (child.name !== 'print-plane') {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    }
  });
};

const refreshThreeAppearance = async () => {
  if (!modelGroup || !renderer || !scene || !camera) return;
  await applyColorToObject(modelGroup);
  scheduleThreeRender();
};

const applyThreeBackground = () => {
  if (!scene) return;
  const backgroundColor = new Color(threeBackgroundColor.value);
  scene.background = null;
  scene.fog = new Fog(
    backgroundColor,
    Math.max(modelFitRadius * 2.1, 4),
    Math.max(modelFitRadius * 7.5, 12)
  );
  renderer?.setClearColor(backgroundColor, 0);
  scheduleThreeRender();
};

const handleMaterialSelect = async (materialId: string) => {
  if (!materialId || selectedMaterial.value === materialId) return;
  selectedMaterial.value = materialId;
  await refreshThreeAppearance();
};

const fetchMaterials = async () => {
  materialsLoading.value = true;
  try {
    const response = await api.get('/materials', { params: { limit: 100 } });
    materials.value = (response.data.materials || []).map((item: any) => ({
      ...item,
      thumbnail: item.thumbnail || '',
      textureMaps: {
        DIFF: resolveMediaUrl(item.textureMaps?.DIFF),
        BUMP: resolveMediaUrl(item.textureMaps?.BUMP),
        NM: resolveMediaUrl(item.textureMaps?.NM),
        SPEC: resolveMediaUrl(item.textureMaps?.SPEC)
      }
    }));
    if (!materials.value.some((item) => item._id === selectedMaterial.value) && materials.value[0]?._id) {
      selectedMaterial.value = materials.value[0]._id;
    }
  } catch {
    materials.value = [];
  } finally {
    materialsLoading.value = false;
  }
};

const buildFallbackModel = () => {
  const fallback = new Group();
  const baseMaterial = new MeshPhongMaterial({ color: new Color(colors.value.primary), shininess: 10 });
  const accentMaterial = new MeshPhongMaterial({ color: new Color(colors.value.accent), shininess: 18, side: DoubleSide });

  const body = new Mesh(new PlaneGeometry(2.3, 2.8, 6, 8), baseMaterial);
  body.name = 'body';
  body.position.set(0, 0.2, 0);
  fallback.add(body);

  const leftSleeve = new Mesh(new PlaneGeometry(0.95, 1.15, 2, 2), baseMaterial.clone());
  leftSleeve.name = 'left-sleeve';
  leftSleeve.position.set(-1.28, 0.75, 0);
  leftSleeve.rotation.z = 0.45;
  fallback.add(leftSleeve);

  const rightSleeve = new Mesh(new PlaneGeometry(0.95, 1.15, 2, 2), baseMaterial.clone());
  rightSleeve.name = 'right-sleeve';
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
    floorGrid.scale.setScalar(Math.max(maxDim / 3, 1));
  }

  if (controls) {
    controls.target.copy(modelBoundsCenter);
    controls.minDistance = Math.max(modelFitRadius * 0.45, 0.4);
    controls.maxDistance = Math.max(modelFitRadius * 5, controls.minDistance + 1);
    controls.update();
  }
};

const setCameraForView = (view: ViewMode) => {
  if (!camera || !controls) return;
  const target = modelBoundsCenter.clone();
  const viewportAspect = Math.max(camera.aspect || 1, 0.1);
  const verticalFov = (camera.fov * Math.PI) / 180;
  const horizontalFov = 2 * Math.atan(Math.tan(verticalFov / 2) * viewportAspect);
  const fitHeightDistance = modelBoundsSize.y / 2 / Math.tan(verticalFov / 2);
  const fitWidthDistance = Math.max(modelBoundsSize.x, modelBoundsSize.z) / 2 / Math.tan(horizontalFov / 2);
  const distance = Math.max(fitHeightDistance, fitWidthDistance, modelFitRadius * 1.35, 2.4) * 1.18;
  const verticalOffset = Math.max(modelBoundsSize.y * 0.12, 0.2);
  const positions: Record<ViewMode, Vector3> = {
    front: target.clone().add(new Vector3(0, verticalOffset, distance)),
    back: target.clone().add(new Vector3(0, verticalOffset, -distance)),
    side: target.clone().add(new Vector3(distance, verticalOffset, 0.18 * distance)),
    '360': target.clone().add(new Vector3(distance * 0.7, Math.max(modelBoundsSize.y * 0.32, 0.45), distance * 0.82))
  };
  const next = positions[view];
  camera.position.copy(next);
  controls.target.copy(target);
  controls.update();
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
  clearThreePartHighlight();
  controls?.dispose();
  renderer?.dispose();
  if (threeRootRef.value) {
    threeRootRef.value.innerHTML = '';
  }
  renderer = null;
  scene = null;
  camera = null;
  controls = null;
  modelGroup = null;
  floorGrid = null;
  meshUvPartMap = new WeakMap<Mesh, Set<string>>();
  patternTexture?.dispose();
  patternTexture = null;
};

const mountThree = async () => {
  if (!threeRootRef.value) return;
  disposeThree();

  const host = threeRootRef.value;
  const width = host.clientWidth || 600;
  const height = host.clientHeight || 500;

  scene = new Scene();
  scene.background = null;

  camera = new PerspectiveCamera(38, width / height, 0.1, 100);
  renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.setSize(width, height);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.setClearColor(new Color(threeBackgroundColor.value), 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  host.appendChild(renderer.domElement);
  renderer.domElement.addEventListener('pointermove', handleThreePointerMove);
  renderer.domElement.addEventListener('pointerleave', clearPartHover);
  applyThreeBackground();

  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = false;
  controls.enablePan = false;
  controls.maxPolarAngle = Math.PI * 0.7;
  controls.addEventListener('change', scheduleThreeRender);

  scene.add(new HemisphereLight('#ffffff', '#ffffff', 1.05));
  const keyLight = new DirectionalLight('#ffffff', 1.75);
  keyLight.position.set(3.2, 5.4, 5.8);
  keyLight.castShadow = true;
  scene.add(keyLight);
  const fillLight = new DirectionalLight('#ffffff', 0.62);
  fillLight.position.set(-4.2, 2.4, -3.4);
  scene.add(fillLight);
  const rimLight = new DirectionalLight('#ffffff', 0.42);
  rimLight.position.set(0, 3.2, -5);
  scene.add(rimLight);

  floorGrid = new GridHelper(18, 24, 0xd2d2d2, 0xe7e7e7);
  floorGrid.material.opacity = 0.22;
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
    assignPartKeysToModel(modelGroup);
    fitModelToViewport(modelGroup);
    applyThreeBackground();
  }
  setCameraForView(activeView.value);
  if (activeView.value === '360') {
    startThreeRenderLoop();
  } else {
    scheduleThreeRender();
  }
};

const measureCanvasViewport = (attempt = 0) => {
  if (!canvasAreaRef.value) return;
  const canvasBounding = canvasAreaRef.value.getBoundingClientRect();
  if ((!canvasBounding.width || !canvasBounding.height) && attempt < 8) {
    cancelAnimationFrame(canvasMeasureRaf);
    canvasMeasureRaf = requestAnimationFrame(() => measureCanvasViewport(attempt + 1));
    return;
  }
  canvasViewport.value = {
    width: canvasBounding.width,
    height: canvasBounding.height
  };
};

const scheduleCanvasMeasurement = async () => {
  await nextTick();
  cancelAnimationFrame(canvasMeasureRaf);
  canvasMeasureRaf = requestAnimationFrame(() => measureCanvasViewport());
};

const handleResize = () => {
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

const setSelectedUuids = (uuids: string[]) => {
  selectedUuids.value = uuids;
};

const updateDesign = (designId: string, patch: Partial<EditorDesignItem>) => {
  const index = designs.value.findIndex((design) => design.id === designId);
  if (index === -1) return;
  const current = designs.value[index];
  const next = normalizeDesign({
    ...current,
    ...patch,
    data: {
      ...current.data,
      ...(patch.data || {})
    }
  });
  designs.value.splice(index, 1, next);
};

const updateToolbarDesign = (patch: Partial<EditorDesignItem>) => {
  if (!toolbarDesign.value) return;
  updateDesign(toolbarDesign.value.id, patch);
};

const updateToolbarStyle = (patch: Partial<Pick<EditorDesignItem, 'rotation' | 'opacity' | 'fontSize' | 'color'>>) => {
  updateToolbarDesign(patch);
};

const updateToolbarTextStyle = (patch: Partial<Pick<EditorDesignItem, 'rotation' | 'opacity' | 'fontSize' | 'color' | 'fontFamily'>>) => {
  if (!toolbarDesign.value || toolbarDesign.value.type !== 'text') return;
  const nextFontSize = patch.fontSize ?? toolbarDesign.value.fontSize ?? 34;
  const nextFontFamily = patch.fontFamily ?? toolbarDesign.value.fontFamily ?? "'Helvetica Neue', Arial, sans-serif";
  const nextText = toolbarDesign.value.data.text || 'CLOZ';
  updateDesign(toolbarDesign.value.id, {
    ...patch,
    height: measureTextHeight(nextText, toolbarDesign.value.width, nextFontSize, nextFontFamily)
  });
};

const updateToolbarData = (patch: Partial<EditorDesignItem['data']>) => {
  if (!toolbarDesign.value) return;
  updateDesign(toolbarDesign.value.id, {
    data: {
      ...toolbarDesign.value.data,
      ...patch
    }
  });
};

const toggleToolbarPanel = (panel: 'font_family' | 'opacity' | 'shape_stroke' | 'shape_radius' | 'shape_opacity') => {
  activeToolbarPanel.value = activeToolbarPanel.value === panel ? '' : panel;
};

const adjustToolbarTextFontSize = (delta: number) => {
  if (!toolbarDesign.value || toolbarDesign.value.type !== 'text') return;
  const nextValue = clamp((toolbarDesign.value.fontSize || 34) + delta, 12, 120);
  updateToolbarTextStyle({ fontSize: nextValue });
};

const setToolbarTextFontSize = (value: string) => {
  const nextValue = clamp(Number(value) || 12, 12, 120);
  updateToolbarTextStyle({ fontSize: nextValue });
};

const applyStyleChanges = (changes: Array<{ uuid: string; changes: Record<string, any>[] }>) => {
  for (const change of changes) {
    const current = designs.value.find((design) => design.id === change.uuid);
    if (!current) continue;
    const stylePatch = change.changes.reduce<Record<string, any>>((acc, item) => ({ ...acc, ...item }), {});
    const nextWidth = stylePatch.width ?? current.width;
    const nextHeight = stylePatch.height ?? current.height;
    const nextX = stylePatch.left ?? current.x;
    const nextY = stylePatch.top ?? current.y;
    const nextFontSize = stylePatch.fontSize ?? current.fontSize;

    if (current.type === 'text') {
      const measuredHeight = measureTextHeight(
        current.data.text || 'CLOZ',
        nextWidth,
        nextFontSize || 34,
        current.fontFamily || "'Helvetica Neue', Arial, sans-serif"
      );
      const frameCenterY = nextY + nextHeight / 2;
      updateDesign(change.uuid, {
        x: nextX,
        y: frameCenterY - measuredHeight / 2,
        width: nextWidth,
        height: measuredHeight,
        rotation: stylePatch.rotate ?? current.rotation,
        opacity: stylePatch.opacity ?? current.opacity,
        color: stylePatch.color ?? current.color,
        fontSize: nextFontSize,
        visible: stylePatch.display ? stylePatch.display !== 'none' : current.visible
      });
      continue;
    }

    updateDesign(change.uuid, {
      x: nextX,
      y: nextY,
      width: nextWidth,
      height: nextHeight,
      rotation: stylePatch.rotate ?? current.rotation,
      opacity: stylePatch.opacity ?? current.opacity,
      color: stylePatch.color ?? current.color,
      fontSize: nextFontSize,
      visible: stylePatch.display ? stylePatch.display !== 'none' : current.visible
    });
  }
};

const applyDataChanges = (changes: Array<{ uuid: string; changes: Record<string, any> }>) => {
  for (const change of changes) {
    const current = designs.value.find((design) => design.id === change.uuid);
    if (!current) continue;
    updateDesign(change.uuid, {
      data: {
        ...current.data,
        ...change.changes
      }
    });
  }
};

const syncSelectedLayerControls = () => {
  const design = selectedUuids.value.length === 1 ? selectedDesign.value : null;
  if (!design) return;
  printScale.value = Math.round((design.width / 180) * 100);
  printRotation.value = Math.round(design.rotation);
  printOpacity.value = Math.round(design.opacity * 100);
};

const {
  regionSelection,
  getRegionBoxStyle,
  startDesignDrag: startLayerDrag,
  startMoveBoxDrag,
  startMoveBoxResize,
  startMoveBoxRotate,
  handleGlobalPointerMove: handleDesignPointerMove,
  handleGlobalPointerUp: handleDesignPointerUp,
  handleSurfacePointerDown
} = useEditorDraggable({
  designs: designs as Ref<DraggableDesign[]>,
  selectedUuids,
  selectedDesign: selectedDesign as any,
  selectedBounds,
  editorSurfaceRef,
  stageScale,
  zoomLevel,
  clamp,
  measureTextHeight,
  emitChange: (changes) => editorBus.emit('change', changes),
  setSelectedUuids,
  onInteractionChange: syncSelectedLayerControls
});

const handleLayerDoubleClick = (design: EditorDesignItem) => {
  setSelectedUuids([design.id]);
  if (design.type !== 'text') return;
  editingTextId.value = design.id;
  editingTextDraft.value = design.data.text || 'CLOZ';
  editingTextSnapshot = structuredClone(design);
};

const updateEditingTextDraft = (value: string) => {
  editingTextDraft.value = value;
  if (!editingTextId.value) return;

  const editingDesign = designs.value.find((design) => design.id === editingTextId.value);
  if (!editingDesign || editingDesign.type !== 'text') return;

  const nextText = value || 'CLOZ';
  const fontSize = editingDesign.fontSize || 34;
  const fontFamily = editingDesign.fontFamily || "'Helvetica Neue', Arial, sans-serif";
  const { width: surfaceWidth, height: surfaceHeight } = getSurfaceSize();
  const nextWidth = clamp(editingDesign.width, 120, surfaceWidth);
  const nextHeight = clamp(measureTextHeight(nextText, nextWidth, fontSize, fontFamily), 32, surfaceHeight);
  const centerX = editingDesign.x + editingDesign.width / 2;
  const centerY = editingDesign.y + editingDesign.height / 2;

  updateDesign(editingDesign.id, {
    x: clamp(centerX - nextWidth / 2, 0, Math.max(surfaceWidth - nextWidth, 0)),
    y: clamp(centerY - nextHeight / 2, 0, Math.max(surfaceHeight - nextHeight, 0)),
    width: nextWidth,
    height: nextHeight,
    data: {
      ...editingDesign.data,
      text: nextText
    }
  });
};

const startCanvasPan = (event: PointerEvent) => {
  canvasPanState = {
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    originX: canvasPan.value.x,
    originY: canvasPan.value.y
  };
  isCanvasPanning.value = true;
};

const handleDesignPointerDown = (design: EditorDesignItem, event: PointerEvent) => {
  if (activeTool.value === 'hand') {
    startCanvasPan(event);
    return;
  }
  startLayerDrag(design, event);
};

const handleEditorSurfacePointerDown = (event: PointerEvent) => {
  if (activeTool.value === 'hand') {
    startCanvasPan(event);
    return;
  }
  handleSurfacePointerDown(event);
};

const handleGlobalPointerMove = (event: PointerEvent) => {
  if (canvasPanState && canvasPanState.pointerId === event.pointerId) {
    canvasPan.value = {
      x: canvasPanState.originX + (event.clientX - canvasPanState.startX),
      y: canvasPanState.originY + (event.clientY - canvasPanState.startY)
    };
    return;
  }
  handleDesignPointerMove(event);
};

const handleGlobalPointerUp = (event: PointerEvent) => {
  if (canvasPanState && canvasPanState.pointerId === event.pointerId) {
    canvasPanState = null;
    isCanvasPanning.value = false;
    return;
  }
  handleDesignPointerUp();
};

const commitTextEditing = () => {
  if (!editingTextId.value) return;
  const nextText = editingTextDraft.value.trim() || 'CLOZ';
  updateEditingTextDraft(nextText);
  editorBus.emit('change:data', [{
    uuid: editingTextId.value,
    changes: { text: nextText }
  }]);
  editingTextId.value = '';
  editingTextDraft.value = '';
  editingTextSnapshot = null;
};

const cancelTextEditing = () => {
  if (editingTextSnapshot && editingTextId.value === editingTextSnapshot.id) {
    updateDesign(editingTextSnapshot.id, editingTextSnapshot);
  }
  editingTextId.value = '';
  editingTextDraft.value = '';
  editingTextSnapshot = null;
};

const handleSelectedMoveBoxDoubleClick = () => {
  if (selectedUuids.value.length !== 1 || !selectedDesign.value || selectedDesign.value.type !== 'text') return;
  handleLayerDoubleClick(selectedDesign.value);
};

let pendingDraftAction: null | (() => Promise<void> | void) = null;

const ensureProjectForDraftEditing = async (onReady?: () => Promise<void> | void) => {
  if (project.value?._id) {
    await onReady?.();
    return true;
  }

  if (!props.templateData?._id) {
    await onReady?.();
    return true;
  }

  if (props.templateData.isPro && !authStore.isPro && !authStore.isBusiness) {
    router.push('/pricing');
    return false;
  }

  if (!authStore.isAuthenticated) {
    pendingDraftAction = onReady || null;
    showAuthModal.value = true;
    authError.value = '';
    return false;
  }

  if (bootstrappingProject.value) return false;

  bootstrappingProject.value = true;
  try {
    const createdProject = await projectStore.createProject(props.templateData._id, `${props.templateData.name} Project`, buildDesignPayload());
    await projectStore.fetchProject(createdProject._id);
    emit('created-project', createdProject._id);
    syncFromProject();
    await scheduleCanvasMeasurement();
    await mountThree();
    await onReady?.();
    return true;
  } catch (err: any) {
    if (err?.response?.status === 401) {
      authStore.logout();
      showAuthModal.value = true;
      authError.value = '请先登录后再创建设计项目';
    }
    return false;
  } finally {
    bootstrappingProject.value = false;
  }
};

const triggerImageUpload = () => {
  imageInputRef.value?.click();
};

const handleImageUpload = async (event: Event) => {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  if (isTemplateDraftMode.value) {
    const approved = await ensureProjectForDraftEditing(() => handleImageUpload(event));
    if (!approved) {
      input.value = '';
    }
    return;
  }
  const src = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
  const { width, height } = getSurfaceSize();
  const imageWidth = Math.min(width * 0.3, 220);
  const imageHeight = Math.min(height * 0.3, 220);
  const centered = getVisibleInsertionPosition(imageWidth, imageHeight);
  const design = normalizeDesign({
    name: file.name || 'Uploaded Image',
    type: 'image',
    x: centered.x,
    y: centered.y,
    width: imageWidth,
    height: imageHeight,
    opacity: printOpacity.value / 100,
    rotation: 0,
    data: { src }
  });
  designs.value.push(design);
  editorBus.emit('set:select', [design.id]);
  activeTool.value = 'select';
  input.value = '';
  syncSelectedLayerControls();
};

const addTextLayer = async () => {
  if (isTemplateDraftMode.value) {
    await ensureProjectForDraftEditing(() => addTextLayer());
    return;
  }
  const { width, height } = getSurfaceSize();
  const textWidth = width * 0.26;
  const textFontSize = Math.max(Math.round(width * 0.045), 26);
  const textFontFamily = "'Helvetica Neue', Arial, sans-serif";
  const textHeight = measureTextHeight('CLOZ', textWidth, textFontSize, textFontFamily);
  const centered = getVisibleInsertionPosition(textWidth, textHeight);
  const design = normalizeDesign({
    type: 'text',
    name: 'Text Layer',
    x: centered.x,
    y: centered.y,
    width: textWidth,
    height: textHeight,
    opacity: printOpacity.value / 100,
    rotation: 0,
    color: colors.value.accent,
    fontSize: textFontSize,
    fontFamily: textFontFamily,
    data: { text: 'CLOZ' }
  });
  designs.value.push(design);
  editorBus.emit('set:select', [design.id]);
  activeTool.value = 'select';
  syncSelectedLayerControls();
};

const addShapeLayer = async (shapeType: EditorShapeType = 'rectangle') => {
  if (isTemplateDraftMode.value) {
    await ensureProjectForDraftEditing(() => addShapeLayer(shapeType));
    return;
  }
  const { width, height } = getSurfaceSize();
  const isLine = shapeType === 'line';
  const shapeWidth = Math.min(width * 0.26, isLine ? 240 : 200);
  const shapeHeight = isLine ? 12 : Math.min(height * 0.22, 180);
  const centered = getVisibleInsertionPosition(shapeWidth, shapeHeight);
  const design = normalizeDesign({
    type: 'shape',
    name: `${shapeTypes.find((item) => item.id === shapeType)?.label || 'Shape'} Layer`,
    x: centered.x,
    y: centered.y,
    width: shapeWidth,
    height: shapeHeight,
    opacity: printOpacity.value / 100,
    rotation: 0,
    data: {
      shapeType,
      fill: isLine ? 'transparent' : colors.value.accent,
      stroke: colors.value.accent,
      strokeWidth: isLine ? 6 : 0,
      radius: shapeType === 'rectangle' ? 0.18 : 0,
      lineDash: 0
    }
  });
  designs.value.push(design);
  editorBus.emit('set:select', [design.id]);
  activeTool.value = 'select';
  syncSelectedLayerControls();
};

const updateSelectedShapeData = (patch: Partial<EditorDesignItem['data']>) => {
  if (!selectedShapeDesign.value) return;
  updateDesign(selectedShapeDesign.value.id, {
    data: {
      ...selectedShapeDesign.value.data,
      ...patch
    }
  });
};

const updateSelectedShapeType = (shapeType: EditorShapeType) => {
  if (!selectedShapeDesign.value) {
    addShapeLayer(shapeType);
    return;
  }
  const isLine = shapeType === 'line';
  updateDesign(selectedShapeDesign.value.id, {
    height: isLine ? Math.max(8, Math.min(selectedShapeDesign.value.height, 24)) : Math.max(56, selectedShapeDesign.value.height),
    data: {
      ...selectedShapeDesign.value.data,
      shapeType,
      fill: isLine ? 'transparent' : (selectedShapeDesign.value.data.fill === 'transparent' ? colors.value.accent : selectedShapeDesign.value.data.fill),
      stroke: selectedShapeDesign.value.data.stroke === 'transparent' ? colors.value.accent : selectedShapeDesign.value.data.stroke,
      strokeWidth: isLine ? Math.max(selectedShapeDesign.value.data.strokeWidth || 0, 4) : selectedShapeDesign.value.data.strokeWidth || 0,
      radius: shapeType === 'rectangle' ? (selectedShapeDesign.value.data.radius || 0.18) : 0,
      lineDash: shapeType === 'line' ? selectedShapeDesign.value.data.lineDash || 0 : 0
    }
  });
};

const deleteSelectedDesigns = () => {
  if (!selectedUuids.value.length) return;
  const selectedSet = new Set(selectedUuids.value);
  designs.value = designs.value.filter((design) => !selectedSet.has(design.id));
  setSelectedUuids([]);
};

const handleGlobalKeydown = (event: KeyboardEvent) => {
  const target = event.target as HTMLElement | null;
  const tagName = target?.tagName?.toLowerCase();
  const isEditable = Boolean(
    target?.isContentEditable ||
    tagName === 'input' ||
    tagName === 'textarea' ||
    tagName === 'select'
  );

  if (isEditable) return;
  if (event.key !== 'Backspace' && event.key !== 'Delete') return;
  if (!selectedUuids.value.length) return;

  event.preventDefault();
  deleteSelectedDesigns();
};

const handleToolClick = (toolId: string) => {
  if (toolId === 'shape') {
    showShapePicker.value = !showShapePicker.value;
    activeTool.value = showShapePicker.value ? 'shape' : 'select';
    return;
  }
  showShapePicker.value = false;
  activeTool.value = toolId;
};

const selectShapeFromPicker = (shapeType: EditorShapeType) => {
  addShapeLayer(shapeType);
  showShapePicker.value = false;
  activeTool.value = 'select';
};

const syncFromProject = () => {
  if (!project.value) return;
  isHydrating.value = true;
  const previousSelection = [...selectedUuids.value];
  projectName.value = project.value.name || 'Untitled Project';
  const savedPrimary = project.value.design?.colors?.primary;
  colors.value = {
    primary: savedPrimary && savedPrimary.toLowerCase() !== LEGACY_MODEL_BASE_COLOR ? savedPrimary : DEFAULT_MODEL_BASE_COLOR,
    secondary: project.value.design?.colors?.secondary || '#D4C4A8',
    accent: project.value.design?.colors?.accent || '#c9a96e'
  };
  patternPieceColors.value = normalizePatternPieceColors(project.value.design?.patternPieceColors);
  selectedPatternPieceKey.value = '';
  hoveredPartKey.value = '';
  clearThreePartHighlight();
  selectedMaterial.value = project.value.design?.materialAssignments?.base || 'cotton';
  activeView.value = (project.value.design?.activeView as ViewMode) || 'front';
  threeBackgroundColor.value = isValidHexColor(project.value.design?.threeBackgroundColor)
    ? project.value.design.threeBackgroundColor
    : isValidHexColor(project.value.design?.modelProjectStudio?.backgroundColor)
      ? project.value.design.modelProjectStudio.backgroundColor
    : DEFAULT_THREE_BACKGROUND_COLOR;
  printScale.value = project.value.design?.printScale || 100;
  printRotation.value = project.value.design?.printRotation || 0;
  printOpacity.value = project.value.design?.printOpacity || 100;
  const clothEditorDesigns = Array.isArray(project.value.design?.designs) ? project.value.design.designs : [];
  const initialDesigns = clothEditorDesigns.map((design: any) => designToEditorItem(design));
  designs.value = initialDesigns.length ? initialDesigns : [createDefaultPrintLayer()];
  const nextSelection = previousSelection.filter((id) => designs.value.some((design) => design.id === id));
  setSelectedUuids(nextSelection.length ? nextSelection : (designs.value[0]?.id ? [designs.value[0].id] : []));
  syncSelectedLayerControls();
  lastSavedDesignSignature.value = JSON.stringify(buildDesignPayload());
  queueMicrotask(() => {
    isHydrating.value = false;
  });
};

const syncFromTemplateDraft = () => {
  if (!props.templateData || project.value?._id) return;
  isHydrating.value = true;
  projectName.value = `${props.templateData.name || 'Untitled'} Draft`;
  colors.value = {
    primary: DEFAULT_MODEL_BASE_COLOR,
    secondary: '#D4C4A8',
    accent: '#c9a96e'
  };
  patternPieceColors.value = {};
  selectedPatternPieceKey.value = '';
  hoveredPartKey.value = '';
  clearThreePartHighlight();
  selectedMaterial.value = 'cotton';
  activeView.value = 'front';
  threeBackgroundColor.value = isValidHexColor(props.modelProjectData?.studio?.backgroundColor)
    ? props.modelProjectData!.studio!.backgroundColor!
    : DEFAULT_THREE_BACKGROUND_COLOR;
  printScale.value = 100;
  printRotation.value = 0;
  printOpacity.value = 100;
  designs.value = [];
  setSelectedUuids([]);
  lastSavedDesignSignature.value = '';
  savingDesignSignature.value = '';
  queueMicrotask(() => {
    isHydrating.value = false;
  });
};

const buildDesignPayload = () => {
  const payloadDesigns = designs.value.map(editorItemToDesign);
  return {
    ...project.value?.design,
    colors: { ...colors.value },
    patternPieceColors: normalizePatternPieceColors(patternPieceColors.value),
    activeView: activeView.value,
    threeBackgroundColor: threeBackgroundColor.value,
    printScale: printScale.value,
    printRotation: printRotation.value,
    printOpacity: printOpacity.value,
    designs: payloadDesigns,
    materialAssignments: {
      ...(project.value?.design?.materialAssignments || {}),
      base: selectedMaterial.value
    },
    modelProjectId: props.modelProjectData?._id || project.value?.design?.modelProjectId,
    modelProjectMaterial: props.modelProjectData?.fbrMaterial || project.value?.design?.modelProjectMaterial,
    modelProjectStudio: props.modelProjectData?.studio || project.value?.design?.modelProjectStudio
  };
};

const getProjectDesignSignature = (targetProject: typeof project.value) => JSON.stringify({
  ...(targetProject?.design || {}),
  colors: { ...(targetProject?.design?.colors || {}) },
  patternPieceColors: normalizePatternPieceColors(targetProject?.design?.patternPieceColors),
  activeView: targetProject?.design?.activeView,
  threeBackgroundColor: targetProject?.design?.threeBackgroundColor,
  printScale: targetProject?.design?.printScale,
  printRotation: targetProject?.design?.printRotation,
  printOpacity: targetProject?.design?.printOpacity,
  designs: Array.isArray(targetProject?.design?.designs) ? targetProject?.design?.designs : [],
  materialAssignments: {
    ...(targetProject?.design?.materialAssignments || {})
  },
  modelProjectId: targetProject?.design?.modelProjectId,
  modelProjectMaterial: targetProject?.design?.modelProjectMaterial,
  modelProjectStudio: targetProject?.design?.modelProjectStudio
});

editorBus.on('set:select', (uuids) => {
  setSelectedUuids(uuids);
});

editorBus.on('change', (changes) => {
  applyStyleChanges(changes);
});

editorBus.on('change:data', (changes) => {
  applyDataChanges(changes);
});

const getDesignSignature = () => JSON.stringify(buildDesignPayload());

let saveTimeout: number | undefined;

const persistDesign = async () => {
  if (!project.value?._id) return;
  const signature = getDesignSignature();
  if (signature === lastSavedDesignSignature.value) return;
  if (isSaving.value) {
    pendingSave.value = true;
    return;
  }

  isSaving.value = true;
  saveState.value = 'saving';
  savingDesignSignature.value = signature;
  try {
    await projectStore.updateProject(project.value._id, { design: JSON.parse(signature) }, { syncState: false });
    lastSavedDesignSignature.value = signature;
    savingDesignSignature.value = '';
    lastSavedAt.value = new Date();
    saveState.value = 'saved';
  } catch {
    savingDesignSignature.value = '';
    saveState.value = 'error';
  } finally {
    isSaving.value = false;
    if (pendingSave.value) {
      pendingSave.value = false;
      window.clearTimeout(saveTimeout);
      saveTimeout = window.setTimeout(() => {
        persistDesign();
      }, 1500);
    }
  }
};

const queueSave = () => {
  if (!project.value?._id || isHydrating.value) return;
  window.clearTimeout(saveTimeout);
  saveTimeout = window.setTimeout(() => {
    persistDesign();
  }, 1500);
};

const saveProjectName = async () => {
  if (!project.value?._id || projectName.value.trim() === project.value.name) return;
  saveState.value = 'saving';
  try {
    await projectStore.updateProject(project.value._id, { name: projectName.value.trim() || 'Untitled Project' });
    lastSavedAt.value = new Date();
    saveState.value = 'saved';
  } catch {
    saveState.value = 'error';
  }
};

const adjustZoom = (delta: number) => {
  zoomLevel.value = Math.max(50, Math.min(150, zoomLevel.value + delta));
};

const cycleZoom = () => {
  const stops = [75, 100, 125, 150];
  zoomLevel.value = stops[(stops.indexOf(zoomLevel.value) + 1) % stops.length];
};

const stepHistory = (_direction: number) => {
  saveState.value = 'saved';
};

const updateSharePopoverPosition = () => {
  if (!sharePopoverRef.value) return;
  const rect = sharePopoverRef.value.getBoundingClientRect();
  const maxWidth = Math.min(480, window.innerWidth - 32);
  const left = Math.max(16, Math.min(rect.right - maxWidth, window.innerWidth - maxWidth - 16));
  const top = Math.min(rect.bottom + 10, window.innerHeight - 56);
  sharePopoverStyle.value = {
    left: `${left}px`,
    top: `${top}px`,
    width: `${maxWidth}px`
  };
};

const toggleSharePopover = () => {
  if (!project.value?._id) return;
  showSharePopover.value = !showSharePopover.value;
  if (showSharePopover.value) {
    updateSharePopoverPosition();
  } else {
    shareCopiedLabel.value = 'Copy';
  }
};

const openSharePopoverFromModal = () => {
  showExportModal.value = false;
  showSharePopover.value = true;
  shareCopiedLabel.value = 'Copy';
  nextTick(() => {
    updateSharePopoverPosition();
  });
};

const waitForPaint = () => new Promise<void>((resolve) => {
  requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
});

const canvasToBlob = (canvas: HTMLCanvasElement, type: string, quality?: number) => new Promise<Blob>((resolve, reject) => {
  canvas.toBlob((blob) => {
    if (blob) {
      resolve(blob);
      return;
    }
    reject(new Error('Failed to encode render image'));
  }, type, quality);
});

const parseRenderResolution = (value: string) => {
  const [width, height] = value.split('x').map((item) => Number(item));
  return {
    width: Number.isFinite(width) && width > 0 ? width : 2048,
    height: Number.isFinite(height) && height > 0 ? height : 2048
  };
};

const getRenderBackgroundColor = () => {
  if (renderBackground.value === 'studio-light') return '#f5f1ea';
  if (renderBackground.value === 'transparent') return null;
  return threeBackgroundColor.value;
};

const createRenderBlob = async () => {
  if (!scene || !camera || !modelGroup) {
    throw new Error('3D preview is not ready yet');
  }

  await waitForPaint();

  const { width, height } = parseRenderResolution(renderResolution.value);
  const exportRenderer = new WebGLRenderer({
    antialias: true,
    alpha: renderBackground.value === 'transparent',
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance'
  });

  exportRenderer.setSize(width, height, false);
  exportRenderer.setPixelRatio(1);
  exportRenderer.outputColorSpace = SRGBColorSpace;
  exportRenderer.toneMapping = ACESFilmicToneMapping;
  exportRenderer.toneMappingExposure = 1.05;
  exportRenderer.shadowMap.enabled = true;
  exportRenderer.shadowMap.type = PCFSoftShadowMap;

  const previousBackground = scene.background;
  const backgroundColor = getRenderBackgroundColor();
  const renderCamera = camera.clone();
  renderCamera.aspect = width / height;
  renderCamera.updateProjectionMatrix();

  scene.background = backgroundColor ? new Color(backgroundColor) : null;
  exportRenderer.render(scene, renderCamera);
  const blob = await canvasToBlob(exportRenderer.domElement, 'image/png');
  scene.background = previousBackground;
  exportRenderer.dispose();

  return { blob, width, height };
};

const handleRenderProject = async () => {
  if (!project.value?._id) {
    await ensureProjectForDraftEditing(() => handleRenderProject());
    return;
  }

  renderLoading.value = true;
  renderError.value = '';
  renderSuccessMessage.value = '';

  try {
    const { blob, width, height } = await createRenderBlob();
    const response = await projectStore.createRender(project.value._id, {
      file: blob,
      format: 'png',
      width,
      height,
      view: activeView.value,
      background: renderBackground.value
    });

    renderSuccessMessage.value = 'Render saved to your project library and synced to S3.';
    const downloadUrl = response.render?.url || response.exportJob?.url || response.project?.renders?.[0]?.url;
    if (downloadUrl) {
      window.open(downloadUrl, '_blank', 'noopener,noreferrer');
    }
  } catch (error: any) {
    renderError.value = error?.response?.data?.error || error?.message || 'Render failed';
  } finally {
    renderLoading.value = false;
  }
};

const copyShareLink = async () => {
  if (!shareLink.value) return;
  try {
    await navigator.clipboard.writeText(shareLink.value);
    shareCopiedLabel.value = 'Copied';
  } catch {
    console.error('Failed to copy share link');
  }
};

const handleGlobalPointerDown = (event: PointerEvent) => {
  if (sharePopoverRef.value?.contains(event.target as Node)) return;
  showSharePopover.value = false;
  shareCopiedLabel.value = 'Copy';
};

const formatRelativeTime = (date: Date) => {
  const diffSeconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (diffSeconds < 60) return `${diffSeconds}s ago`;
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes} min ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  return `${diffHours}h ago`;
};

const loadProject = async (projectId?: string) => {
  if (!authStore.isAuthenticated || !projectId) return;
  try {
    if (project.value?._id === projectId) return;
    await projectStore.fetchProject(projectId);
    syncFromProject();
    await scheduleCanvasMeasurement();
    await mountThree();
  } catch (err: any) {
    if (err?.response?.status === 401) {
      authStore.logout();
      authError.value = '请先登录后再打开编辑器';
      showAuthModal.value = true;
    }
  }
};

const closeAuthModal = () => {
  if (authStore.loading) return;
  showAuthModal.value = false;
  authError.value = '';
};

const toggleAuthMode = () => {
  authIsSignUp.value = !authIsSignUp.value;
  authError.value = '';
};

const submitAuth = async () => {
  authError.value = '';
  try {
    if (authIsSignUp.value) {
      await authStore.register(authForm.value.email, authForm.value.password, authForm.value.firstName, authForm.value.lastName);
    } else {
      await authStore.login(authForm.value.email, authForm.value.password);
    }
    showAuthModal.value = false;
    if (pendingDraftAction) {
      const nextAction = pendingDraftAction;
      pendingDraftAction = null;
      await ensureProjectForDraftEditing(nextAction);
      return;
    }
    if (resolvedProjectId.value) {
      await loadProject(resolvedProjectId.value);
    } else if (props.templateData) {
      syncFromTemplateDraft();
      await scheduleCanvasMeasurement();
      await mountThree();
    }
  } catch (err: any) {
    authError.value = err?.response?.data?.error || authStore.error || 'Authentication failed';
  }
};

watch(resolvedProjectId, async (projectId) => {
  if (projectId) await loadProject(projectId);
}, { immediate: true });

watch(() => authStore.isAuthenticated, async (isAuthenticated) => {
  showAuthModal.value = !isAuthenticated && !props.templateData;
  if (isAuthenticated) {
    await fetchMaterials();
    await scheduleCanvasMeasurement();
    if (resolvedProjectId.value && project.value?._id !== resolvedProjectId.value) {
      await loadProject(resolvedProjectId.value);
    } else if (props.templateData && !project.value?._id) {
      syncFromTemplateDraft();
      await mountThree();
    }
  }
}, { immediate: true });

watch(() => activeTool.value, (tool) => {
  if (tool === 'text') {
    addTextLayer();
  } else if (tool === 'image') {
    triggerImageUpload();
  }
});

watch(() => selectedLayerId.value, () => {
  syncSelectedLayerControls();
});

watch(() => printScale.value, (value) => {
  if (isHydrating.value || !selectedDesign.value) return;
  editorBus.emit('change', [{
    uuid: selectedDesign.value.id,
    changes: [{ width: clamp(180 * (value / 100), 56, getSurfaceSize().width) }]
  }]);
});

watch(() => printRotation.value, (value) => {
  if (isHydrating.value || !selectedDesign.value) return;
  editorBus.emit('change', [{ uuid: selectedDesign.value.id, changes: [{ rotate: value }] }]);
});

watch(() => printOpacity.value, (value) => {
  if (isHydrating.value || !selectedDesign.value) return;
  editorBus.emit('change', [{ uuid: selectedDesign.value.id, changes: [{ opacity: clamp(value / 100, 0, 1) }] }]);
});

watch(() => colors.value.accent, (value) => {
  if (selectedDesign.value?.type === 'text') {
    editorBus.emit('change', [{ uuid: selectedDesign.value.id, changes: [{ color: value }] }]);
  } else if (selectedDesign.value?.type === 'shape') {
    updateSelectedShapeData({
      fill: selectedDesign.value.data.shapeType === 'line' ? 'transparent' : value,
      stroke: value
    });
  }
});

watch([colors, selectedMaterial, activeView, threeBackgroundColor, printScale, printRotation, printOpacity, designs], () => {
  queueSave();
}, { deep: true });

watch(() => projectStore.currentProject, async (nextProject, previousProject) => {
  const nextTemplateId = typeof nextProject?.templateId === 'object' ? nextProject?.templateId?._id : nextProject?.templateId;
  const prevTemplateId = typeof previousProject?.templateId === 'object' ? previousProject?.templateId?._id : previousProject?.templateId;
  const nextModel = nextProject?.templateId && typeof nextProject.templateId === 'object'
    ? nextProject.templateId.model3D?.glb || nextProject.templateId.model3D?.obj || ''
    : '';
  const prevModel = previousProject?.templateId && typeof previousProject.templateId === 'object'
    ? previousProject.templateId.model3D?.glb || previousProject.templateId.model3D?.obj || ''
    : '';
  const isProjectChanged = !previousProject || nextProject?._id !== previousProject._id;
  const isTemplateChanged = nextTemplateId !== prevTemplateId || nextModel !== prevModel;
  const nextDesignSignature = getProjectDesignSignature(nextProject);
  const remoteDesignChanged = nextDesignSignature !== lastSavedDesignSignature.value && nextDesignSignature !== savingDesignSignature.value;

  if (isProjectChanged || isTemplateChanged || remoteDesignChanged) {
    syncFromProject();
    await scheduleCanvasMeasurement();
    await loadSvgHoverPieces();
  }

  if (isProjectChanged || isTemplateChanged) {
    await mountThree();
  } else {
    refreshThreeAppearance();
    setCameraForView(activeView.value);
  }
});

watch(() => props.templateData, async (nextTemplate, previousTemplate) => {
  if (!nextTemplate || project.value?._id) return;
  if (nextTemplate._id === previousTemplate?._id) return;
  syncFromTemplateDraft();
  await scheduleCanvasMeasurement();
  await loadSvgHoverPieces();
  await mountThree();
}, { immediate: true });

watch(() => props.modelProjectData, async () => {
  if (!project.value?._id) {
    threeBackgroundColor.value = isValidHexColor(props.modelProjectData?.studio?.backgroundColor)
      ? props.modelProjectData!.studio!.backgroundColor!
      : DEFAULT_THREE_BACKGROUND_COLOR;
  }
  await scheduleCanvasMeasurement();
  meshUvPartMap = new WeakMap<Mesh, Set<string>>();
  applyThreeBackground();
  await refreshThreeAppearance();
}, { deep: true });

watch(() => patternSvgUrl.value, () => {
  loadSvgHoverPieces();
}, { immediate: true });

watch(patternPieces, async () => {
  patternPathCache.clear();
  resetPatternHitCanvas();
  await nextTick();
  rebuildPatternHitCanvas();
  meshUvPartMap = new WeakMap<Mesh, Set<string>>();
  const pieceKeys = new Set(patternPieces.value.map(getPatternPieceKey).filter(Boolean));
  if (selectedPatternPieceKey.value && !pieceKeys.has(selectedPatternPieceKey.value)) {
    selectedPatternPieceKey.value = '';
  }
  if (hoveredPartKey.value && !pieceKeys.has(hoveredPartKey.value)) {
    clearPartHover();
  }
  if (!modelGroup) return;
  assignPartKeysToModel(modelGroup);
  if (hoveredPartKey.value) {
    applyThreePartHighlight(hoveredPartKey.value);
  }
}, { deep: true });

watch(() => activeView.value, (value) => {
  if (value === '360') {
    startThreeRenderLoop();
  } else {
    stopThreeRenderLoop();
  }
  setCameraForView(value);
});

watch(() => modelUrl.value, async (nextModel, previousModel) => {
  if (nextModel === previousModel) return;
  await nextTick();
  await mountThree();
});

watch(() => [colors.value.primary, colors.value.accent, selectedMaterial.value], () => {
  refreshThreeAppearance();
});

watch(() => threeBackgroundColor.value, () => {
  applyThreeBackground();
});

watch(designs, () => {
  refreshThreeAppearance();
}, { deep: true });

onMounted(async () => {
  if (props.templateData && !project.value?._id) {
    syncFromTemplateDraft();
  }
  await scheduleCanvasMeasurement();
  handleResize();
  if (typeof ResizeObserver !== 'undefined' && canvasAreaRef.value) {
    canvasAreaObserver = new ResizeObserver(() => {
      handleResize();
    });
    canvasAreaObserver.observe(canvasAreaRef.value);
  }
  window.addEventListener('resize', handleResize);
  window.addEventListener('resize', updateSharePopoverPosition);
  window.addEventListener('scroll', updateSharePopoverPosition, true);
  window.addEventListener('pointerdown', handleGlobalPointerDown);
  window.addEventListener('pointermove', handleGlobalPointerMove);
  window.addEventListener('pointerup', handleGlobalPointerUp);
  window.addEventListener('keydown', handleGlobalKeydown);
  if (props.templateData && !project.value?._id) {
    await mountThree();
  }
});

onBeforeUnmount(() => {
  canvasAreaObserver?.disconnect();
  canvasAreaObserver = null;
  cancelAnimationFrame(canvasMeasureRaf);
  window.removeEventListener('resize', handleResize);
  window.removeEventListener('resize', updateSharePopoverPosition);
  window.removeEventListener('scroll', updateSharePopoverPosition, true);
  window.removeEventListener('pointerdown', handleGlobalPointerDown);
  window.removeEventListener('pointermove', handleGlobalPointerMove);
  window.removeEventListener('pointerup', handleGlobalPointerUp);
  window.removeEventListener('keydown', handleGlobalKeydown);
  window.clearTimeout(saveTimeout);
  disposeThree();
});
</script>

<style scoped>
*,
*::before,
*::after { box-sizing: border-box; }

.app {
  --toolbar-h: 64px;
  --statusbar-h: 32px;
  --palette-w: 56px;
  --props-w: 300px;
  display: grid;
  grid-template-rows: var(--toolbar-h) 1fr var(--statusbar-h);
  height: 100vh;
  width: 100%;
  background: var(--bg);
  overflow: hidden;
}

.app.embedded {
  grid-template-rows: 1fr;
  height: min(calc(100vh - var(--nav-height, 76px) - 48px), 900px);
  min-height: 0;
  max-height: calc(100vh - var(--nav-height, 76px) - 36px);
  border: none;
  border-radius: 0;
  box-shadow: none;
  background: transparent;
}

.app.embedded .main-area {
  grid-template-columns: minmax(0, 0.92fr) minmax(360px, 0.82fr);
  grid-template-rows: auto minmax(0, 1fr) auto;
  gap: 18px;
  padding: 0;
  background: transparent;
}

.app.embedded .panel-3d {
  grid-column: 1;
  grid-row: 1 / 4;
  min-height: 0;
  border-radius: 24px;
  overflow: hidden;
  box-shadow: 0 24px 80px rgba(10, 10, 10, 0.08);
}

.app.embedded .panel-3d {
  background: rgba(255, 252, 247, 0.92);
}

.app.embedded .panel-header-dark {
  border-bottom: 1px solid rgba(87, 80, 74, 0.12);
  background: rgba(255, 252, 247, 0.94);
}

.app.embedded .three-bg-picker {
  border-color: rgba(87, 80, 74, 0.18);
  box-shadow: inset 0 0 0 2px rgba(255, 255, 255, 0.72);
}

.app.embedded .view-btn {
  color: var(--text-secondary);
}

.app.embedded .view-btn:hover {
  background: var(--bg-warm);
  color: var(--text);
}

.app.embedded .view-btn.active {
  background: var(--accent-light);
  color: var(--accent);
}

.app.embedded .tool-palette {
  grid-column: 2;
  grid-row: 1;
  width: 100%;
  min-width: 0;
  min-height: 60px;
  flex-direction: row;
  justify-content: center;
  padding: 8px 10px;
  border-radius: 18px;
  border: 1px solid rgba(87, 80, 74, 0.14);
  background: rgba(255, 252, 247, 0.92);
  box-shadow: 0 16px 48px rgba(10, 10, 10, 0.06);
  backdrop-filter: blur(18px);
}

.app.embedded .tool-sep {
  width: 1px;
  height: 28px;
  margin: 0 6px;
  background: var(--border);
}

.app.embedded .tool-btn {
  width: 42px;
  height: 42px;
  color: var(--text-secondary);
}

.app.embedded .tool-btn:hover {
  background: var(--bg-warm);
  color: var(--text);
}

.app.embedded .tool-btn.active {
  background: var(--accent-light);
  color: var(--accent);
}

.app.embedded .tool-btn::after {
  display: none;
}

.app.embedded .shape-picker-card {
  left: auto;
  right: 10px;
  top: calc(100% + 10px);
  z-index: 80;
}

.app.embedded .panel-2d {
  grid-column: 2;
  grid-row: 2;
  border: 1px solid var(--border);
  border-radius: 22px;
  overflow: hidden;
  box-shadow: 0 18px 54px rgba(10, 10, 10, 0.06);
}

.app.embedded .panel-header {
  height: 34px;
  padding: 0 12px;
}

.app.embedded .canvas-area {
  flex: 1 1 auto;
  min-height: 0;
}

.app.embedded .embedded-render-panel {
  grid-column: 2;
  grid-row: 3;
}

.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: var(--toolbar-h);
  padding: 0 16px;
  background: var(--surface);
  border-bottom: 1px solid var(--border);
  z-index: 10;
  min-width: 0;
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: none;
}

.toolbar::-webkit-scrollbar { display: none; }

.toolbar-group { display: flex; align-items: center; gap: 8px; }
.toolbar-sep { width: 1px; height: 20px; background: var(--border); margin: 0 4px; }
.share-popover-wrap { position: relative; }
.share-popover {
  width: 480px;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 10px;
  padding: 10px;
  border: 1px solid var(--border);
  border-radius: 14px;
  background: rgba(255, 250, 245, 0.98);
  box-shadow: 0 20px 48px rgba(44, 27, 13, 0.18);
  backdrop-filter: blur(18px);
  z-index: 40;
}
.share-popover-floating {
  position: fixed;
  z-index: 1200;
}
.share-link-field {
  min-width: 0;
  height: 40px;
  display: flex;
  align-items: center;
  padding: 0 12px;
  border-radius: 10px;
  background: #fff;
  border: 1px solid rgba(149, 118, 90, 0.18);
  color: var(--text);
  font-size: 12px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.share-copy-btn {
  height: 40px;
  padding: 0 16px;
  border: none;
  border-radius: 10px;
  background: var(--accent);
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}
.share-copy-btn:hover {
  background: var(--accent-hover);
}

.btn-icon,
.btn-outline,
.btn-accent,
.btn-outline-sm,
.zoom-dropdown,
.tool-btn,
.panel-ctrl-btn,
.view-btn {
  border: none;
  cursor: pointer;
  font: inherit;
}

.btn-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 8px;
  color: var(--text-secondary);
  transition: background .15s, color .15s;
}

.btn-icon:hover { background: var(--bg-warm); color: var(--text); }

.btn-icon svg,
.btn-outline svg,
.btn-accent svg,
.zoom-dropdown svg,
.tool-btn svg,
.panel-ctrl-btn svg,
.status-pill svg,
.auth-close svg {
  width: 18px;
  height: 18px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.project-name {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 8px;
  border-radius: 8px;
}

.project-name:hover { background: var(--bg-warm); }

.project-name input {
  width: 190px;
  border: none;
  outline: none;
  background: transparent;
  color: var(--text);
  font-size: 14px;
  font-weight: 600;
}

.status-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 10px;
  border-radius: 99px;
  background: #E8F5EE;
  color: var(--success);
  font-size: 11px;
  font-weight: 500;
}

.zoom-dropdown,
.btn-outline,
.btn-accent,
.btn-outline-sm {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  border-radius: 8px;
}

.zoom-dropdown {
  padding: 5px 10px;
  border: 1px solid var(--border);
  background: var(--surface);
  font-size: 12px;
  font-weight: 500;
  color: var(--text-secondary);
}

.btn-outline,
.btn-outline-sm {
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text);
}

.btn-outline { padding: 7px 14px; font-size: 12px; font-weight: 600; }
.btn-outline-sm { width: 100%; padding: 6px 12px; font-size: 11px; font-weight: 600; color: var(--text-secondary); }

.btn-accent {
  padding: 7px 16px;
  background: var(--accent);
  color: #fff;
  font-size: 12px;
  font-weight: 600;
}

.btn-accent:hover { background: var(--accent-hover); }
.btn-accent-block { width: 100%; }

.embedded-render-panel {
  display: grid;
  gap: 12px;
  min-width: 0;
  padding: 16px;
  border: 1px solid rgba(87, 80, 74, 0.14);
  border-radius: 22px;
  background: rgba(255, 252, 247, 0.9);
  box-shadow: 0 18px 54px rgba(10, 10, 10, 0.06);
  backdrop-filter: blur(18px);
}

.embedded-render-sizes {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.render-size-btn {
  min-width: 0;
  min-height: 54px;
  display: grid;
  gap: 2px;
  place-items: center;
  padding: 8px 6px;
  border: 1px solid var(--border);
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.78);
  color: var(--text-secondary);
  font: inherit;
  cursor: pointer;
  transition: border-color 0.16s ease, background 0.16s ease, color 0.16s ease, box-shadow 0.16s ease;
}

.render-size-btn strong {
  color: var(--text);
  font-size: 13px;
  font-weight: 800;
  line-height: 1;
}

.render-size-btn span {
  font-size: 10px;
  font-weight: 700;
  line-height: 1.1;
}

.render-size-btn:hover,
.render-size-btn.active {
  border-color: var(--accent);
  background: var(--accent-light);
  color: var(--accent);
  box-shadow: 0 10px 24px rgba(201, 169, 110, 0.14);
}

.embedded-render-btn {
  width: 100%;
  min-height: 50px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  border: none;
  border-radius: 15px;
  background: #1f1a16;
  color: #fff;
  font: inherit;
  font-size: 14px;
  font-weight: 800;
  cursor: pointer;
  transition: transform 0.16s ease, background 0.16s ease, opacity 0.16s ease;
}

.embedded-render-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  background: var(--accent);
}

.embedded-render-btn:disabled {
  opacity: 0.64;
  cursor: not-allowed;
}

.embedded-render-btn svg {
  width: 18px;
  height: 18px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.embedded-render-feedback {
  margin: 0;
  padding: 10px 12px;
  border-radius: 12px;
  font-size: 12px;
  line-height: 1.45;
}

.embedded-render-feedback.error {
  background: rgba(239, 68, 68, 0.1);
  color: #b91c1c;
}

.embedded-render-feedback.success {
  background: rgba(16, 185, 129, 0.1);
  color: #047857;
}

.avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, var(--accent-light), #E8D5C8);
  border: 2px solid var(--border-light);
  color: var(--accent);
  font-size: 12px;
  font-weight: 700;
}

.main-area {
  display: grid;
  grid-template-columns: var(--palette-w) 1fr 1fr;
  min-height: 0;
  overflow: hidden;
}

.tool-palette {
  width: 64px;
  background: #242220;
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  padding: 12px 0;
  gap: 4px;
  z-index: 50;
}

.tool-btn {
  position: relative;
  width: 46px;
  height: 46px;
  padding: 0;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #A09A94;
  transition: background .15s, color .15s;
}

.tool-btn:hover { background: #3A3735; color: #E0DBD5; }
.tool-btn.active { background: var(--accent); color: #fff; }
.tool-btn svg {
  width: 18px;
  height: 18px;
  stroke-width: 2.2;
  flex: 0 0 18px;
}

.tool-btn::after {
  content: attr(data-tip);
  position: absolute;
  left: calc(100% + 10px);
  top: 50%;
  transform: translateY(-50%);
  background: var(--dark);
  color: #E0DBD5;
  font-size: 11px;
  font-weight: 500;
  padding: 4px 10px;
  border-radius: 4px;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transition: opacity .15s;
}

.tool-btn:hover::after { opacity: 1; }

.shape-picker-card {
  position: absolute;
  top: 132px;
  left: calc(100% + 12px);
  width: 220px;
  padding: 14px;
  border: 1px solid rgba(69, 64, 60, 0.92);
  border-radius: 16px;
  background: rgba(33, 30, 28, 0.96);
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.28);
  z-index: 30;
}

.shape-picker-title {
  margin-bottom: 10px;
  color: #F1E9E1;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.shape-picker-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.shape-picker-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  min-height: 84px;
  padding: 10px 8px;
  border: 1px solid #4C4742;
  border-radius: 12px;
  background: #2B2825;
  color: #E5DCD4;
  font-size: 11px;
  font-weight: 600;
}

.shape-picker-item:hover {
  border-color: #6C665F;
  background: #34302D;
}

.shape-picker-preview {
  position: relative;
  display: inline-block;
  width: 34px;
  height: 34px;
  color: var(--accent);
}

.preview-rectangle {
  border: 2px solid currentColor;
  border-radius: 8px;
}

.preview-circle {
  border: 2px solid currentColor;
  border-radius: 50%;
}

.preview-triangle::before {
  content: '';
  position: absolute;
  left: 50%;
  top: 4px;
  width: 0;
  height: 0;
  border-left: 16px solid transparent;
  border-right: 16px solid transparent;
  border-bottom: 28px solid currentColor;
  transform: translateX(-50%);
}

.preview-star::before {
  content: '★';
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  line-height: 1;
}

.preview-line::before {
  content: '';
  position: absolute;
  left: 2px;
  right: 2px;
  top: 50%;
  border-top: 4px solid currentColor;
  transform: translateY(-50%);
  border-radius: 999px;
}
.tool-sep { width: 28px; height: 1px; background: #3A3735; margin: 8px 0; }

.panel-2d,
.panel-3d {
  display: flex;
  flex-direction: column;
  min-height: 0;
  min-width: 0;
}

.panel-2d {
  background: var(--surface);
  border-right: 1px solid var(--border);
}

.panel-3d {
  background: var(--dark);
}

.panel-header,
.panel-header-dark {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 36px;
  padding: 0 14px;
  flex-shrink: 0;
}

.panel-header { border-bottom: 1px solid var(--border-light); }
.panel-header-dark { border-bottom: 1px solid #2E2B28; }

.panel-title,
.panel-title-dark {
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 1.2px;
}

.panel-title { color: var(--text-muted); }
.panel-title-dark { color: #7A756F; }

.panel-controls,
.view-modes { display: flex; align-items: center; gap: 2px; }

.three-bg-tools {
  display: flex;
  align-items: center;
  min-width: 0;
}

.three-bg-picker {
  position: relative;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background:
    linear-gradient(135deg, rgba(255,255,255,0.75), rgba(255,255,255,0) 48%),
    var(--bg-color, #ffffff);
  border: 1px solid rgba(255,255,255,0.18);
  box-shadow: inset 0 0 0 2px rgba(0,0,0,0.18);
  cursor: pointer;
  overflow: hidden;
}

.three-bg-picker input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
}

.panel-ctrl-btn {
  width: 26px;
  height: 26px;
  border-radius: 4px;
  color: var(--text-muted);
}

.panel-ctrl-btn:hover { background: var(--bg-warm); color: var(--text-secondary); }

.view-btn {
  padding: 5px 9px;
  border-radius: 4px;
  background: transparent;
  color: #8C8780;
  font-size: 10px;
  font-weight: 600;
}

.view-btn:hover {
  background: #2B2825;
  color: #D8D0C8;
}

.view-btn.active {
  background: #3A3735;
  color: #F5F0EB;
}

.canvas-area {
  position: relative;
  flex: 1;
  overflow: hidden;
  background-color: var(--surface);
  background-image: radial-gradient(circle, #DDD 1px, transparent 1px);
  background-size: 20px 20px;
}

.element-toolbar {
  position: absolute;
  left: 50%;
  bottom: 18px;
  z-index: 12;
  transform: translateX(-50%);
  pointer-events: none;
  max-width: calc(100% - 32px);
}

.element-toolbar-pill {
  display: flex;
  align-items: center;
  gap: 10px;
  width: max-content;
  max-width: 100%;
  padding: 10px 14px;
  border: 1px solid rgba(87, 80, 74, 0.22);
  border-radius: 18px;
  background: rgba(255, 252, 247, 0.92);
  box-shadow: 0 18px 45px rgba(45, 35, 24, 0.16);
  backdrop-filter: blur(16px);
  pointer-events: auto;
  overflow: visible;
}

.element-toolbar-type {
  flex: 0 0 auto;
  padding: 6px 10px;
  border-radius: 999px;
  background: #F3E7D8;
  color: #8E5E34;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.element-toolbar-control {
  position: relative;
  flex: 0 0 auto;
}

.element-toolbar-icon {
  width: 36px;
  height: 36px;
  padding: 0;
  border: 1px solid rgba(87, 80, 74, 0.18);
  border-radius: 12px;
  background: #fff;
  color: #5B544D;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.element-toolbar-icon.active {
  border-color: var(--accent);
  color: var(--accent);
  background: rgba(14, 165, 233, 0.08);
}

.element-toolbar-icon svg {
  width: 16px;
  height: 16px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.element-toolbar-popover {
  position: absolute;
  left: 50%;
  bottom: calc(100% + 12px);
  transform: translateX(-50%);
  min-width: 168px;
  padding: 12px;
  border: 1px solid rgba(87, 80, 74, 0.18);
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.98);
  box-shadow: 0 18px 40px rgba(45, 35, 24, 0.16);
}

.element-toolbar-popover-title {
  margin-bottom: 10px;
  color: var(--text-secondary);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.element-toolbar-popover strong {
  display: block;
  margin-top: 8px;
  color: var(--text);
  font-size: 11px;
  font-weight: 700;
}

.font-option-list {
  display: grid;
  gap: 8px;
}

.font-stepper {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 6px;
  align-items: stretch;
}

.toolbar-font-stepper {
  flex: 0 0 auto;
}

.toolbar-color-inline {
  flex: 0 0 auto;
  width: 36px;
  height: 36px;
  border: 1px solid rgba(87, 80, 74, 0.18);
  border-radius: 999px;
  background: #fff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.toolbar-color-inline input[type="color"] {
  width: 100%;
  height: 100%;
  padding: 0;
  border: none;
  border-radius: 999px;
  background: transparent;
  cursor: pointer;
}

.font-stepper-box {
  display: flex;
  align-items: center;
  min-width: 0;
  height: 38px;
  padding: 0 8px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: #fff;
}

.font-stepper-input {
  width: 52px;
  padding: 0;
  border: none;
  background: transparent;
  color: var(--text);
  font: inherit;
  font-size: 13px;
  font-weight: 700;
  text-align: center;
  outline: none;
}

.font-stepper-actions {
  display: grid;
  grid-template-rows: 1fr 1fr;
  gap: 4px;
}

.font-stepper-actions button {
  width: 34px;
  height: 17px;
  padding: 0;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: #fff;
  color: var(--text-secondary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.font-stepper-actions svg {
  width: 12px;
  height: 12px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.font-option-btn {
  padding: 10px 12px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: #fff;
  color: var(--text);
  font-size: 12px;
  text-align: left;
}

.font-option-btn.active {
  border-color: var(--accent);
  color: var(--accent);
  background: rgba(14, 165, 233, 0.08);
}

.element-toolbar-field {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 0 0 auto;
  min-width: 0;
  color: var(--text-secondary);
  font-size: 11px;
  font-weight: 600;
}

.element-toolbar-field.compact {
  padding: 0 2px;
}

.element-toolbar-field.range {
  min-width: 150px;
}

.element-toolbar-field strong {
  color: var(--text);
  font-size: 11px;
  font-weight: 700;
  min-width: 34px;
  text-align: right;
}

.element-toolbar-field input[type="color"] {
  width: 28px;
  height: 28px;
  padding: 2px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: #fff;
}

.element-toolbar-delete {
  flex: 0 0 auto;
  padding: 8px 12px;
  border: none;
  border-radius: 12px;
  background: #1F1A16;
  color: #F8F3ED;
  font: inherit;
  font-size: 11px;
  font-weight: 700;
}

.hidden-input {
  position: absolute;
  width: 0;
  height: 0;
  opacity: 0;
  pointer-events: none;
}

.pattern-stage {
  position: absolute;
  left: 50%;
  top: 50%;
  transform-origin: center center;
  transition: transform .18s ease;
}

.pattern-stage.panning {
  transition: none;
}

.editor-surface {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.7);
  border: 1px solid rgba(148, 163, 184, 0.26);
  border-radius: 18px;
  box-shadow: 0 18px 48px rgba(15, 23, 42, 0.08);
  overflow: hidden;
}

.editor-surface.hand-mode {
  cursor: grab;
}

.pattern-stage.panning .editor-surface.hand-mode {
  cursor: grabbing;
}

.editor-surface.hand-mode :deep(.editor-node),
.editor-surface.hand-mode :deep(.move-box),
.editor-surface.hand-mode :deep(.move-box-handle) {
  cursor: inherit !important;
}

.pattern-svg-preview {
  width: 100%;
  height: 100%;
  object-fit: contain;
  filter: drop-shadow(0 18px 40px rgba(15, 23, 42, 0.08));
}

.pattern-hit-debug-canvas {
  position: absolute;
  inset: 0;
  z-index: 3;
  width: 100%;
  height: 100%;
  object-fit: contain;
  opacity: 0;
  image-rendering: pixelated;
  pointer-events: none;
  mix-blend-mode: multiply;
}

.pattern-piece-overlay {
  position: absolute;
  inset: 0;
  z-index: 4;
  width: 100%;
  height: 100%;
  pointer-events: none;
  overflow: visible;
}

.pattern-piece-hover {
  fill: rgba(255, 255, 255, 0.001);
  stroke: transparent;
  stroke-width: 2;
  pointer-events: none;
  vector-effect: non-scaling-stroke;
  cursor: default;
  transition: fill .12s ease, stroke .12s ease, filter .12s ease;
}

.pattern-piece-hover.active {
  fill: rgba(255, 255, 255, 0.001);
  stroke: rgba(30, 144, 255, 0.95);
  filter: drop-shadow(0 8px 18px rgba(30, 144, 255, 0.18));
}

.pattern-fallback-grid {
  width: 100%;
  height: 100%;
  display: grid;
  grid-template-columns: auto auto auto;
  grid-template-rows: auto auto;
  gap: 18px;
  align-items: end;
}

.piece {
  position: relative;
  cursor: pointer;
  transition: filter .15s;
}

.piece:hover { filter: brightness(0.97); }
.piece.selected::before {
  content: '';
  position: absolute;
  inset: -4px;
  border: 2px solid #4A90D9;
  border-radius: 6px;
}

.piece-front .piece-shape,
.piece-back .piece-shape {
  position: relative;
  width: 140px;
  height: 180px;
  background: linear-gradient(160deg, #F0D5C0, #E8C4AE);
  border: 2px dashed #B8A898;
  border-radius: 4px 4px 2px 2px;
}

.piece-front .piece-shape {
  clip-path: polygon(8% 0%, 35% 0%, 38% 3%, 62% 3%, 65% 0%, 92% 0%, 100% 8%, 100% 100%, 0% 100%, 0% 8%);
}

.piece-back .piece-shape {
  clip-path: polygon(8% 0%, 38% 0%, 42% 1.5%, 58% 1.5%, 62% 0%, 92% 0%, 100% 8%, 100% 100%, 0% 100%, 0% 8%);
}

.piece-sleeve .piece-shape {
  width: 70px;
  height: 100px;
  background: linear-gradient(160deg, #F0D5C0, #E8C4AE);
  border: 2px dashed #B8A898;
  border-radius: 3px;
  clip-path: polygon(0% 0%, 100% 12%, 100% 100%, 10% 100%);
}

.piece-sleeve.mirrored .piece-shape { clip-path: polygon(0% 12%, 100% 0%, 90% 100%, 0% 100%); }

.piece-label {
  position: absolute;
  left: 50%;
  bottom: -18px;
  transform: translateX(-50%);
  font-size: 9px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: var(--text-muted);
  white-space: nowrap;
}

.front-print {
  position: absolute;
  top: 40%;
  left: 50%;
  width: 50px;
  height: 50px;
  --print-color: #c9a96e;
}

.print-diamond,
.td-diamond {
  position: absolute;
  width: 28px;
  height: 28px;
  border: 2.5px solid var(--print-color);
  transform: rotate(45deg);
  top: 11px;
  left: 11px;
  opacity: 0.7;
}

.print-circle,
.td-circle {
  position: absolute;
  width: 20px;
  height: 20px;
  border: 2px solid var(--print-color);
  border-radius: 50%;
  top: 15px;
  left: 15px;
  opacity: 0.5;
}

.print-line-h,
.print-line-v {
  position: absolute;
  background: var(--print-color);
  opacity: 0.3;
}

.print-line-h { width: 40px; height: 2px; top: 24px; left: 5px; }
.print-line-v { width: 2px; height: 40px; top: 5px; left: 24px; }

.editor-overlay {
  position: absolute;
  inset: 0;
  z-index: 5;
}

.editor-overlay :deep(.editor-node),
.editor-overlay :deep(.move-box) {
  z-index: 2;
}

.editor-overlay :deep(.move-box-control),
.editor-overlay :deep(.move-box-rotate) {
  z-index: 3;
}

.region-box {
  position: absolute;
  border: 2px solid #04b94a;
  background: rgba(155, 241, 200, 0.26);
  z-index: 5;
  pointer-events: none;
}



.piece-dock {
  position: absolute;
  left: 16px;
  right: 16px;
  bottom: 16px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.piece-chip {
  padding: 7px 12px;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: rgba(255,255,255,0.92);
  color: var(--text-secondary);
  font-size: 11px;
  font-weight: 600;
}

.piece-chip.active {
  border-color: var(--accent);
  background: var(--accent-light);
  color: var(--accent);
}

.viewport {
  position: relative;
  flex: 1;
  min-height: 0;
  overflow: hidden;
  background:
    linear-gradient(180deg, rgba(255,255,255,0.62) 0%, rgba(255,255,255,0.18) 42%, rgba(255,255,255,0) 100%),
    var(--three-bg-color, #ffffff);
}

.viewport::before {
  content: '';
  position: absolute;
  left: -8%;
  right: -8%;
  top: -10%;
  height: 58%;
  background:
    linear-gradient(180deg, rgba(255,255,255,0.74), rgba(255,255,255,0.36) 46%, rgba(255,255,255,0) 100%),
    repeating-linear-gradient(90deg, rgba(255,255,255,0.18) 0 1px, transparent 1px 92px);
  filter: blur(18px);
  transform: scale(1.04);
  transform-origin: center top;
  pointer-events: none;
}

.viewport::after {
  content: '';
  position: absolute;
  inset: auto 0 0;
  height: 42%;
  background: linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(222,222,222,0.16) 100%);
  pointer-events: none;
}

.three-root {
  position: absolute;
  inset: 0;
  z-index: 1;
}

.three-root :deep(canvas) {
  display: block;
  width: 100% !important;
  height: 100% !important;
}

.gizmo {
  position: absolute;
  z-index: 2;
  right: 18px;
  top: 18px;
  width: 70px;
  height: 70px;
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 50%;
  background: rgba(0,0,0,0.18);
}

.gizmo-inner {
  position: absolute;
  inset: 19px;
  border: 1px solid rgba(255,255,255,0.18);
  border-radius: 50%;
}

.gizmo-label {
  position: absolute;
  color: #8C8780;
  font-size: 9px;
  font-weight: 700;
}

.gizmo-n { top: 6px; left: 50%; transform: translateX(-50%); }
.gizmo-s { bottom: 6px; left: 50%; transform: translateX(-50%); }
.gizmo-e { right: 8px; top: 50%; transform: translateY(-50%); }
.gizmo-w { left: 8px; top: 50%; transform: translateY(-50%); }

.material-chip {
  position: absolute;
  z-index: 2;
  left: 16px;
  bottom: 16px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  max-width: calc(100% - 32px);
  padding: 8px 12px;
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 999px;
  background: rgba(0,0,0,0.28);
  color: #D8D0C8;
  font-size: 11px;
  font-weight: 600;
  backdrop-filter: blur(10px);
}

.material-chip span:last-child {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.material-chip-thumb {
  flex: 0 0 18px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background-size: cover;
  background-position: center;
}

.three-status {
  position: absolute;
  z-index: 2;
  left: 16px;
  top: 16px;
  max-width: calc(100% - 112px);
  padding: 7px 10px;
  border-radius: 999px;
  background: rgba(0,0,0,0.32);
  color: #BFB8B0;
  font-size: 11px;
  font-weight: 600;
}

input[type="range"] {
  width: 100%;
  height: 4px;
  appearance: none;
  background: var(--bg-deep);
  border-radius: 2px;
  outline: none;
}

input[type="range"]::-webkit-slider-thumb {
  appearance: none;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--accent);
  border: 2px solid var(--surface);
  box-shadow: 0 1px 3px rgba(0,0,0,0.15);
}

.status-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: var(--statusbar-h);
  padding: 0 16px;
  background: var(--bg-warm);
  border-top: 1px solid var(--border);
  font-size: 11px;
  color: var(--text-muted);
}

.status-right { display: flex; align-items: center; gap: 14px; }
.status-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--success);
  display: inline-block;
  margin-right: 4px;
}

.loading-state {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  height: 100%;
  padding: 24px;
  text-align: center;
}

.app.embedded .loading-state {
  min-height: 100%;
}

.spinner {
  width: 26px;
  height: 26px;
  border: 3px solid rgba(14, 165, 233, 0.16);
  border-top-color: var(--accent);
  border-radius: 50%;
  animation: spin .7s linear infinite;
}

.modal-overlay,
.auth-modal-overlay {
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-overlay {
  background: rgba(0, 0, 0, 0.48);
  z-index: 1000;
}

.modal {
  width: min(680px, calc(100vw - 32px));
  border-radius: 20px;
  background: var(--surface);
  overflow: hidden;
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.18);
}

.modal-header,
.modal-body { padding: 20px 24px; }
.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid var(--border);
}

.modal-header h2 {
  margin: 0;
  font-family: var(--font-display);
  font-size: 28px;
  font-weight: 500;
}

.render-modal {
  display: grid;
  grid-template-columns: minmax(0, 0.92fr) minmax(0, 1.08fr);
  gap: 18px;
}

.render-settings,
.render-history {
  padding: 18px;
  border: 1px solid var(--border);
  border-radius: 18px;
  background: var(--surface-hover);
}

.render-settings {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.render-field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.render-field label {
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--text-secondary);
}

.render-field select {
  width: 100%;
  height: 44px;
  padding: 0 14px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--surface);
  color: var(--text-primary);
}

.render-preview-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  border-radius: 12px;
  background: rgba(255,255,255,0.72);
  font-size: 13px;
  color: var(--text-secondary);
}

.render-preview-meta strong {
  color: var(--text-primary);
}

.render-note,
.render-empty {
  margin: 0;
  color: var(--text-secondary);
  font-size: 13px;
  line-height: 1.6;
}

.render-feedback {
  padding: 12px 14px;
  border-radius: 12px;
  font-size: 13px;
}

.render-feedback.error {
  background: rgba(239, 68, 68, 0.1);
  color: #b91c1c;
}

.render-feedback.success {
  background: rgba(16, 185, 129, 0.1);
  color: #047857;
}

.render-actions {
  display: flex;
  gap: 12px;
  margin-top: auto;
}

.render-history {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.render-history-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
}

.render-history-head h4 {
  margin: 0;
  font-size: 16px;
}

.render-history-head span {
  font-size: 12px;
  color: var(--text-secondary);
}

.render-history-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.render-history-card {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 10px;
  border: 1px solid var(--border);
  border-radius: 14px;
  background: var(--surface);
  color: inherit;
  text-decoration: none;
}

.render-history-card img {
  width: 100%;
  aspect-ratio: 1;
  object-fit: cover;
  border-radius: 10px;
  background: #d6d3d1;
}

.render-history-copy {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.render-history-copy strong {
  font-size: 13px;
}

.render-history-copy span {
  font-size: 12px;
  color: var(--text-secondary);
}

.auth-modal-overlay {
  z-index: 1100;
  background: rgba(15, 23, 42, 0.42);
  backdrop-filter: blur(14px);
}

.auth-modal {
  position: relative;
  width: min(760px, calc(100vw - 32px));
  border-radius: 24px;
  overflow: hidden;
  background: linear-gradient(135deg, rgba(14, 165, 233, 0.08), transparent 32%), linear-gradient(180deg, #ffffff, #f8fafc);
  box-shadow: 0 30px 80px rgba(15, 23, 42, 0.24);
}

.auth-close {
  position: absolute;
  top: 16px;
  right: 16px;
  z-index: 2;
  width: 36px;
  height: 36px;
  border: none;
  border-radius: 50%;
  background: rgba(255,255,255,0.9);
  color: var(--text-secondary);
  cursor: pointer;
}

.auth-modal-content {
  display: grid;
  grid-template-columns: 0.9fr 1.1fr;
  min-height: 460px;
}

.auth-copy {
  padding: 40px 36px;
  background: var(--dark);
  color: #fff;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 18px;
}

.auth-brand { font-family: var(--font-display); font-size: 28px; font-weight: 600; }
.auth-copy h2 {
  margin: 0;
  font-family: var(--font-display);
  font-size: 38px;
  font-weight: 500;
  line-height: 1.05;
}

.auth-copy p { margin: 0; color: rgba(255,255,255,0.72); font-size: 15px; line-height: 1.7; }
.auth-form { padding: 40px 36px; display: flex; flex-direction: column; justify-content: center; gap: 18px; }
.auth-row { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.auth-field { display: flex; flex-direction: column; gap: 6px; }
.auth-field label { font-size: 13px; font-weight: 600; color: var(--text-secondary); }

.auth-field input {
  width: 100%;
  padding: 12px 14px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: #fff;
  color: var(--text);
  font: inherit;
}

.auth-field input:focus {
  outline: none;
  border-color: var(--accent);
  box-shadow: 0 0 0 3px rgba(14, 165, 233, 0.14);
}

.auth-error {
  padding: 12px 14px;
  border: 1px solid #fecaca;
  border-radius: 12px;
  background: #fef2f2;
  color: #dc2626;
  font-size: 13px;
}

.auth-submit {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 48px;
  border: none;
  border-radius: 12px;
  background: var(--accent);
  color: #fff;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}

.auth-switch {
  margin: 0;
  text-align: center;
  color: var(--text-secondary);
  font-size: 14px;
}

.auth-switch button {
  border: none;
  background: transparent;
  color: var(--accent);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}

.auth-spinner { width: 18px; height: 18px; }

@keyframes spin { to { transform: rotate(360deg); } }

@media (max-width: 1200px) {
  .app.embedded .main-area {
    grid-template-columns: minmax(0, 1fr) minmax(340px, 0.82fr);
    gap: 14px;
  }

  .main-area {
    grid-template-columns: var(--palette-w) minmax(520px, 1.1fr) minmax(380px, 0.9fr);
    overflow-x: auto;
    overflow-y: hidden;
  }
}

@media (max-width: 900px) {
  .app {
    grid-template-rows: auto 1fr auto;
    height: 100vh;
    min-height: 100vh;
  }

  .app.embedded {
    height: min(740px, calc(100vh - var(--nav-height, 76px) - 48px));
    min-height: 620px;
    max-height: none;
  }

  .app.embedded .main-area {
    grid-template-columns: 1fr;
    grid-template-rows: 320px auto minmax(240px, 1fr) auto;
    overflow: hidden;
  }

  .app.embedded .panel-3d {
    grid-column: 1;
    grid-row: 1;
  }

  .app.embedded .tool-palette {
    grid-column: 1;
    grid-row: 2;
  }

  .app.embedded .panel-2d {
    grid-column: 1;
    grid-row: 3;
  }

  .app.embedded .embedded-render-panel {
    grid-column: 1;
    grid-row: 4;
  }

  .toolbar {
    height: auto;
    min-height: var(--toolbar-h);
    padding: 10px 12px;
    gap: 12px;
  }

  .toolbar-group {
    flex: 0 0 auto;
  }

  .project-name input { width: 156px; }

  .main-area {
    grid-template-columns: var(--palette-w) minmax(480px, 1fr) minmax(340px, 0.92fr);
    overflow-x: auto;
    overflow-y: hidden;
  }

  .tool-palette {
    width: var(--palette-w);
    padding: 10px 0;
  }

  .shape-picker-card {
    left: calc(100% + 8px);
    width: 188px;
  }

  .tool-btn::after { display: none; }

  .element-toolbar {
    bottom: 14px;
  }

  .element-toolbar-pill {
    max-width: 100%;
  }

  .panel-2d,
  .panel-3d {
    grid-column: auto;
    grid-row: auto;
  }

  .panel-2d {
    min-height: 0;
    border-right: 1px solid var(--border);
    border-bottom: none;
  }

  .render-modal,
  .render-history-list { grid-template-columns: 1fr; }

  .status-bar {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
    height: auto;
    padding: 10px 16px;
  }

  .status-right {
    flex-wrap: wrap;
    gap: 8px 14px;
  }

  .auth-modal-content { grid-template-columns: 1fr; }
  .auth-copy,
  .auth-form { padding: 28px 22px; }
  .auth-copy h2 { font-size: 30px; }
  .auth-row { grid-template-columns: 1fr; }
}

@media (max-width: 640px) {
  .app.embedded {
    height: min(680px, calc(100vh - var(--nav-height, 76px) - 40px));
    min-height: 560px;
  }

  .app.embedded .main-area {
    grid-template-rows: 280px auto minmax(200px, 1fr) auto;
  }

  .app.embedded .tool-palette {
    overflow-x: auto;
    justify-content: flex-start;
  }

  .app.embedded .embedded-render-panel {
    padding: 12px;
  }

  .project-name input { width: 128px; }

  .main-area {
    grid-template-columns: var(--palette-w) 460px 320px;
  }

  .element-toolbar-pill {
    max-width: 100%;
    padding: 10px 12px;
  }

  .shape-picker-card {
    width: 172px;
    padding: 12px;
  }

  .pattern-stage {
    padding: 18px;
  }

  .piece-dock {
    left: 10px;
    right: 10px;
    bottom: 10px;
  }

}
</style>
