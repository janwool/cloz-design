<template>
  <div ref="sectionsRoot" class="seo-sections" :class="variant ? `seo-sections-${variant}` : ''" @click="handleSectionClick" @dblclick="handleSectionDblclick" @focusout="handleSectionBlur">
    <section
      v-for="section in sections"
      :key="section.id"
      class="seo-section"
      :class="getSectionClasses(section)"
      :data-section-id="section.id"
      data-block="section"
      :style="getBlockInlineStyle(section, 'section')"
    >
      <template v-if="section.type === 'hero'">
        <div class="hero-shell">
          <div class="section-copy hero-copy">
            <span v-if="section.eyebrow" class="section-eyebrow" :style="getTextInlineStyle(section, 'eyebrow')" data-field="eyebrow">{{ section.eyebrow }}</span>
            <h2 v-if="section.title" class="section-title" :style="getTextInlineStyle(section, 'title')" data-field="title">{{ section.title }}</h2>
            <p v-if="section.text" class="section-text" :style="getTextInlineStyle(section, 'text')" data-field="text">{{ section.text }}</p>

            <div v-if="heroBullets(section).length" class="hero-points">
              <span
                v-for="(item, index) in heroBullets(section)"
                :key="`${section.id}-hero-${index}`"
                class="hero-point"
                :style="getTextInlineStyle(section, `hero-point-${index}`)" :data-field="'hero-point-' + index"
              >
                {{ item }}
              </span>
            </div>
          </div>

          <div v-if="hasActions(section)" class="section-actions">
            <a
              v-if="section.primaryLabel"
              class="action-primary"
              :href="section.primaryUrl || '#'"
              :style="getButtonInlineStyle(section, 'primary')"
            >
              <span v-if="getButtonIcon(section, 'primary')" class="button-icon">{{ getButtonIcon(section, 'primary') }}</span>
              <span class="button-label" data-field="primaryLabel">{{ section.primaryLabel }}</span>
            </a>
            <a
              v-if="section.secondaryLabel"
              class="action-secondary"
              :href="section.secondaryUrl || '#'"
              :style="getButtonInlineStyle(section, 'secondary')"
            >
              <span v-if="getButtonIcon(section, 'secondary')" class="button-icon">{{ getButtonIcon(section, 'secondary') }}</span>
              <span class="button-label" data-field="secondaryLabel">{{ section.secondaryLabel }}</span>
            </a>
          </div>

          <figure v-if="showMedia(section)" class="section-media hero-media">
            <img
              v-if="getResolvedImageUrl(section)"
              :src="getResolvedImageUrl(section)"
              :alt="section.imageAlt || section.title || 'Section media'"
              :title="getImageTitle(section, 'primary')"
              :style="getImageInlineStyle(section, 'primary')"
            />
            <div v-else class="section-media-fill" :style="getImageInlineStyle(section, 'primary')" aria-hidden="true"></div>
            <figcaption v-if="section.imageCaption" class="section-media-caption" :style="getTextInlineStyle(section, 'image-caption')" data-field="image-caption">
              {{ section.imageCaption }}
            </figcaption>
          </figure>
        </div>
      </template>

      <template v-else-if="section.type === 'logos'">
        <div class="logos-shell">
          <div class="section-copy">
            <span v-if="section.eyebrow" class="section-eyebrow" :style="getTextInlineStyle(section, 'eyebrow')" data-field="eyebrow">{{ section.eyebrow }}</span>
            <h2 v-if="section.title" class="section-title" :style="getTextInlineStyle(section, 'title')" data-field="title">{{ section.title }}</h2>
            <p v-if="section.text" class="section-text" :style="getTextInlineStyle(section, 'text')" data-field="text">{{ section.text }}</p>
          </div>

          <div class="logos-list">
            <span
              v-for="(item, index) in logoItems(section)"
              :key="`${section.id}-logo-${index}`"
              class="logo-wordmark"
              :style="getTextInlineStyle(section, `logo-${index}`)" :data-field="'logo-' + index"
            >
              {{ item }}
            </span>
          </div>
        </div>
      </template>

      <template v-else-if="section.type === 'pain'">
        <div class="pain-shell">
          <div class="section-copy">
            <span v-if="section.eyebrow" class="section-eyebrow" :style="getTextInlineStyle(section, 'eyebrow')" data-field="eyebrow">{{ section.eyebrow }}</span>
            <h2 v-if="section.title" class="section-title" :style="getTextInlineStyle(section, 'title')" data-field="title">{{ section.title }}</h2>
          </div>

          <div class="pain-body">
            <div class="pain-list">
              <article
                v-for="(item, index) in painItems(section)"
                :key="`${section.id}-pain-${index}`"
                class="pain-item"
              >
                <span class="pain-mark"></span>
                <p :style="getTextInlineStyle(section, `pain-${index}`)" :data-field="'pain-' + index">{{ item }}</p>
              </article>
            </div>

            <div class="pain-solution">
              <span class="solution-kicker">Solution</span>
              <p v-if="section.text" class="section-text" :style="getTextInlineStyle(section, 'text')" data-field="text">{{ section.text }}</p>

              <div v-if="hasActions(section)" class="section-actions">
                <a
                  v-if="section.primaryLabel"
                  class="action-primary"
                  :href="section.primaryUrl || '#'"
                  :style="getButtonInlineStyle(section, 'primary')"
                >
                  <span v-if="getButtonIcon(section, 'primary')" class="button-icon">{{ getButtonIcon(section, 'primary') }}</span>
                  <span class="button-label" data-field="primaryLabel">{{ section.primaryLabel }}</span>
                </a>
                <a
                  v-if="section.secondaryLabel"
                  class="action-secondary"
                  :href="section.secondaryUrl || '#'"
                  :style="getButtonInlineStyle(section, 'secondary')"
                >
                  <span v-if="getButtonIcon(section, 'secondary')" class="button-icon">{{ getButtonIcon(section, 'secondary') }}</span>
                  <span class="button-label" data-field="secondaryLabel">{{ section.secondaryLabel }}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </template>

      <template v-else-if="section.type === 'features'">
        <div class="features-shell">
          <div class="section-copy">
            <span v-if="section.eyebrow" class="section-eyebrow" :style="getTextInlineStyle(section, 'eyebrow')" data-field="eyebrow">{{ section.eyebrow }}</span>
            <h2 v-if="section.title" class="section-title" :style="getTextInlineStyle(section, 'title')" data-field="title">{{ section.title }}</h2>
            <p v-if="section.text" class="section-text" :style="getTextInlineStyle(section, 'text')" data-field="text">{{ section.text }}</p>
          </div>

          <div class="features-list">
            <article
              v-for="(item, index) in featureItems(section)"
              :key="`${section.id}-feature-${index}`"
              class="feature-item"
            >
              <h3 :style="getTextInlineStyle(section, `feature-label-${index}`)" :data-field="'feature-label-' + index">{{ item.label }}</h3>
              <p :style="getTextInlineStyle(section, `feature-value-${index}`)" :data-field="'feature-value-' + index">{{ item.value }}</p>
            </article>
          </div>
        </div>
      </template>

      <template v-else-if="section.type === 'testimonials'">
        <div class="testimonials-shell">
          <div class="section-copy">
            <span v-if="section.eyebrow" class="section-eyebrow" :style="getTextInlineStyle(section, 'eyebrow')" data-field="eyebrow">{{ section.eyebrow }}</span>
            <h2 v-if="section.title" class="section-title" :style="getTextInlineStyle(section, 'title')" data-field="title">{{ section.title }}</h2>
            <p v-if="section.text" class="section-text" :style="getTextInlineStyle(section, 'text')" data-field="text">{{ section.text }}</p>
          </div>

          <div class="testimonials-list">
            <article
              v-for="(item, index) in testimonialItems(section)"
              :key="`${section.id}-testimonial-${index}`"
              class="testimonial-item"
            >
              <p class="testimonial-quote" :style="getTextInlineStyle(section, `testimonial-quote-${index}`)" :data-field="'testimonial-quote-' + index">{{ item.answer }}</p>
              <strong :style="getTextInlineStyle(section, `testimonial-name-${index}`)" :data-field="'testimonial-name-' + index">{{ item.question }}</strong>
            </article>
          </div>
        </div>
      </template>

      <template v-else-if="section.type === 'scarcity'">
        <div class="scarcity-shell">
          <div class="section-copy">
            <span v-if="section.eyebrow" class="section-eyebrow" :style="getTextInlineStyle(section, 'eyebrow')" data-field="eyebrow">{{ section.eyebrow }}</span>
            <h2 v-if="section.title" class="section-title" :style="getTextInlineStyle(section, 'title')" data-field="title">{{ section.title }}</h2>
            <p v-if="section.text" class="section-text" :style="getTextInlineStyle(section, 'text')" data-field="text">{{ section.text }}</p>
          </div>

          <div class="scarcity-body">
            <div class="scarcity-countdown">
              <article
                v-for="(item, index) in scarcityStats(section)"
                :key="`${section.id}-scarcity-${index}`"
                class="countdown-item"
              >
                <strong :style="getTextInlineStyle(section, `scarcity-value-${index}`)" :data-field="'scarcity-value-' + index">{{ item.value }}</strong>
                <span :style="getTextInlineStyle(section, `scarcity-label-${index}`)" :data-field="'scarcity-label-' + index">{{ item.label }}</span>
              </article>
            </div>

            <div class="scarcity-notes">
              <p
                v-for="(item, index) in scarcityNotes(section)"
                :key="`${section.id}-note-${index}`"
                class="scarcity-note"
              >
                <span :style="getTextInlineStyle(section, `scarcity-note-${index}`)" :data-field="'scarcity-note-' + index">{{ item }}</span>
              </p>
            </div>

            <div v-if="hasActions(section)" class="section-actions">
              <a
                v-if="section.primaryLabel"
                class="action-primary"
                :href="section.primaryUrl || '#'"
                :style="getButtonInlineStyle(section, 'primary')"
              >
                <span v-if="getButtonIcon(section, 'primary')" class="button-icon">{{ getButtonIcon(section, 'primary') }}</span>
                <span class="button-label" data-field="primaryLabel">{{ section.primaryLabel }}</span>
              </a>
              <a
                v-if="section.secondaryLabel"
                class="action-secondary"
                :href="section.secondaryUrl || '#'"
                :style="getButtonInlineStyle(section, 'secondary')"
              >
                <span v-if="getButtonIcon(section, 'secondary')" class="button-icon">{{ getButtonIcon(section, 'secondary') }}</span>
                <span class="button-label" data-field="secondaryLabel">{{ section.secondaryLabel }}</span>
              </a>
            </div>
          </div>
        </div>
      </template>

      <template v-else-if="section.type === 'form'">
        <div class="form-shell">
          <div class="section-copy">
            <span v-if="section.eyebrow" class="section-eyebrow" :style="getTextInlineStyle(section, 'eyebrow')" data-field="eyebrow">{{ section.eyebrow }}</span>
            <h2 v-if="section.title" class="section-title" :style="getTextInlineStyle(section, 'title')" data-field="title">{{ section.title }}</h2>
            <p v-if="section.text" class="section-text" :style="getTextInlineStyle(section, 'text')" data-field="text">{{ section.text }}</p>
          </div>

          <div v-if="hasActions(section)" class="section-actions">
            <a
              v-if="section.primaryLabel"
              class="action-primary"
              :href="section.primaryUrl || '#'"
              :style="getButtonInlineStyle(section, 'primary')"
            >
              <span v-if="getButtonIcon(section, 'primary')" class="button-icon">{{ getButtonIcon(section, 'primary') }}</span>
              <span class="button-label" data-field="primaryLabel">{{ section.primaryLabel }}</span>
            </a>
            <a
              v-if="section.secondaryLabel"
              class="action-secondary"
              :href="section.secondaryUrl || '#'"
              :style="getButtonInlineStyle(section, 'secondary')"
            >
              <span v-if="getButtonIcon(section, 'secondary')" class="button-icon">{{ getButtonIcon(section, 'secondary') }}</span>
              <span class="button-label" data-field="secondaryLabel">{{ section.secondaryLabel }}</span>
            </a>
          </div>
        </div>
      </template>

      <template v-else-if="section.type === 'faq'">
        <div class="faq-shell">
          <div class="section-copy">
            <span v-if="section.eyebrow" class="section-eyebrow" :style="getTextInlineStyle(section, 'eyebrow')" data-field="eyebrow">{{ section.eyebrow }}</span>
            <h2 v-if="section.title" class="section-title" :style="getTextInlineStyle(section, 'title')" data-field="title">{{ section.title }}</h2>
            <p v-if="section.text" class="section-text" :style="getTextInlineStyle(section, 'text')" data-field="text">{{ section.text }}</p>
          </div>

          <div class="faq-list">
            <details
              v-for="(item, index) in faqItems(section)"
              :key="`${section.id}-faq-${index}`"
              class="faq-item"
              :open="index === 0"
              data-block="card"
              :style="getBlockInlineStyle(section, 'card')"
            >
              <summary>
                <span :style="getTextInlineStyle(section, `faq-question-${index}`)" :data-field="'faq-question-' + index">{{ item.question }}</span>
                <span class="faq-icon">+</span>
              </summary>
              <p :style="getTextInlineStyle(section, `faq-answer-${index}`)" :data-field="'faq-answer-' + index">{{ item.answer }}</p>
            </details>
          </div>
        </div>
      </template>

      <template v-else-if="section.type === 'how-it-works'">
        <div class="how-it-works-shell">
          <div class="section-copy">
            <span v-if="section.eyebrow" class="section-eyebrow" :style="getTextInlineStyle(section, 'eyebrow')" data-field="eyebrow">{{ section.eyebrow }}</span>
            <h2 v-if="section.title" class="section-title" :style="getTextInlineStyle(section, 'title')" data-field="title">{{ section.title }}</h2>
            <p v-if="section.text" class="section-text" :style="getTextInlineStyle(section, 'text')" data-field="text">{{ section.text }}</p>
          </div>

          <div class="steps-grid">
            <div
              v-for="(item, index) in howItWorksItems(section)"
              :key="`${section.id}-step-${index}`"
              class="step-card"
              data-block="card"
            >
              <div class="step-number">{{ String(index + 1).padStart(2, '0') }}</div>
              <h3 :style="getTextInlineStyle(section, `step-label-${index}`)" :data-field="'step-label-' + index">{{ item.label }}</h3>
              <p :style="getTextInlineStyle(section, `step-value-${index}`)" :data-field="'step-value-' + index">{{ item.value }}</p>
            </div>
          </div>
        </div>
      </template>

      <template v-else-if="section.type === 'use-cases'">
        <div class="use-cases-shell">
          <div class="section-copy">
            <span v-if="section.eyebrow" class="section-eyebrow" :style="getTextInlineStyle(section, 'eyebrow')" data-field="eyebrow">{{ section.eyebrow }}</span>
            <h2 v-if="section.title" class="section-title" :style="getTextInlineStyle(section, 'title')" data-field="title">{{ section.title }}</h2>
            <p v-if="section.text" class="section-text" :style="getTextInlineStyle(section, 'text')" data-field="text">{{ section.text }}</p>
          </div>

          <div class="use-cases-grid">
            <div
              v-for="(item, index) in useCasesItems(section)"
              :key="`${section.id}-case-${index}`"
              class="use-case-card"
              data-block="card"
              :style="getBlockInlineStyle(section, 'card')"
            >
              <div v-if="item.imageUrl" class="use-case-media">
                <img :src="resolveMediaUrl(item.imageUrl)" :alt="item.label" :data-image-index="index" />
              </div>
              <div class="use-case-body">
                <span v-if="item.tag" class="use-case-tag">{{ item.tag }}</span>
                <h3 :style="getTextInlineStyle(section, `case-label-${index}`)" :data-field="'case-label-' + index">{{ item.label }}</h3>
                <p :style="getTextInlineStyle(section, `case-value-${index}`)" :data-field="'case-value-' + index">{{ item.value }}</p>
              </div>
            </div>
          </div>
        </div>
      </template>

      <template v-else-if="section.type === 'comparison'">
        <div class="comparison-shell">
          <div class="section-copy">
            <span v-if="section.eyebrow" class="section-eyebrow" :style="getTextInlineStyle(section, 'eyebrow')" data-field="eyebrow">{{ section.eyebrow }}</span>
            <h2 v-if="section.title" class="section-title" :style="getTextInlineStyle(section, 'title')" data-field="title">{{ section.title }}</h2>
            <p v-if="section.text" class="section-text" :style="getTextInlineStyle(section, 'text')" data-field="text">{{ section.text }}</p>
          </div>

          <div class="comparison-table">
            <div class="comparison-row comparison-header">
              <div class="comparison-cell">Option</div>
              <div class="comparison-cell">Best For</div>
              <div class="comparison-cell">Limitations</div>
            </div>
            <article
              v-for="(item, index) in comparisonItems(section)"
              :key="`${section.id}-compare-${index}`"
              class="comparison-row"
              data-block="card"
              :style="getBlockInlineStyle(section, 'card')"
            >
              <div class="comparison-cell">
                <strong :style="getTextInlineStyle(section, `compare-label-${index}`)" :data-field="'compare-label-' + index">{{ item.label }}</strong>
              </div>
              <div class="comparison-cell" :style="getTextInlineStyle(section, `compare-traditional-${index}`)" :data-field="'compare-traditional-' + index">{{ item.traditional }}</div>
              <div class="comparison-cell" :style="getTextInlineStyle(section, `compare-us-${index}`)" :data-field="'compare-us-' + index">{{ item.ours }}</div>
            </article>
          </div>
        </div>
      </template>

      <template v-else-if="section.type === 'cta'">
        <div class="bottom-cta" data-block="section" :style="getBlockInlineStyle(section, 'section')">
          <div class="bottom-cta-inner">
            <span v-if="section.eyebrow" class="section-eyebrow" :style="getTextInlineStyle(section, 'eyebrow')" data-field="eyebrow">{{ section.eyebrow }}</span>
            <h2 v-if="section.title" :style="getTextInlineStyle(section, 'title')" data-field="title">{{ section.title }}</h2>
            <p v-if="section.text" :style="getTextInlineStyle(section, 'text')" data-field="text">{{ section.text }}</p>

            <div v-if="hasActions(section)" class="bottom-cta-actions">
              <a
                v-if="section.primaryLabel"
                class="action-btn primary"
                :href="section.primaryUrl || '#'"
                :style="getButtonInlineStyle(section, 'primary')"
              >
                <span v-if="getButtonIcon(section, 'primary')" class="button-icon">{{ getButtonIcon(section, 'primary') }}</span>
                <span class="button-label" data-field="primaryLabel">{{ section.primaryLabel }}</span>
              </a>
              <a
                v-if="section.secondaryLabel"
                class="action-btn secondary"
                :href="section.secondaryUrl || '#'"
                :style="getButtonInlineStyle(section, 'secondary')"
              >
                <span v-if="getButtonIcon(section, 'secondary')" class="button-icon">{{ getButtonIcon(section, 'secondary') }}</span>
                <span class="button-label" data-field="secondaryLabel">{{ section.secondaryLabel }}</span>
              </a>
            </div>
          </div>
        </div>
      </template>

      <template v-else>
        <div class="legacy-shell">
          <div class="section-copy">
            <span v-if="section.eyebrow" class="section-eyebrow" :style="getTextInlineStyle(section, 'eyebrow')" data-field="eyebrow">{{ section.eyebrow }}</span>
            <h2 v-if="section.title" class="section-title" :style="getTextInlineStyle(section, 'title')" data-field="title">{{ section.title }}</h2>
            <p v-if="section.text" class="section-text" :style="getTextInlineStyle(section, 'text')" data-field="text">{{ section.text }}</p>
          </div>

          <div v-if="hasLegacyAuxContent(section)" class="section-aux">
            <div
              v-if="section.type === 'paragraph' && paragraphItems(section).length"
              class="section-paragraph-points"
              :class="{ 'is-steps': paragraphUsesSteps(section) }"
            >
              <article
                v-for="(item, index) in paragraphItems(section)"
                :key="`${section.id}-paragraph-${index}`"
                class="paragraph-point"
              >
                <span v-if="paragraphUsesSteps(section)" class="paragraph-step-index">
                  {{ String(index + 1).padStart(2, '0') }}
                </span>
                <p :style="getTextInlineStyle(section, `paragraph-item-${index}`)" :data-field="'paragraph-item-' + index">{{ item }}</p>
              </article>
            </div>

            <div v-if="section.type === 'checklist' && checklistItems(section).length" class="section-checklist">
              <div
                v-for="(item, index) in checklistItems(section)"
                :key="`${section.id}-item-${index}`"
                class="checklist-item"
              >
                <i aria-hidden="true"></i>
                <span :style="getTextInlineStyle(section, `checklist-item-${index}`)" :data-field="'checklist-item-' + index">{{ item }}</span>
              </div>
            </div>

            <div v-if="section.type === 'stats' && legacyStats(section).length" class="section-stats">
              <article
                v-for="(stat, index) in legacyStats(section)"
                :key="`${stat.label}-${index}`"
                class="stat-item"
              >
                <strong :style="getTextInlineStyle(section, `stat-value-${index}`)" :data-field="'stat-value-' + index">{{ stat.value }}</strong>
                <span :style="getTextInlineStyle(section, `stat-label-${index}`)" :data-field="'stat-label-' + index">{{ stat.label }}</span>
              </article>
            </div>
          </div>

          <div v-if="showDualMedia(section)" class="section-media-pair">
            <figure class="section-media">
              <img
                v-if="getResolvedImageUrl(section)"
                :src="getResolvedImageUrl(section)"
                :alt="section.imageAlt || section.title || 'Section media'"
                :title="getImageTitle(section, 'primary')"
                :style="getImageInlineStyle(section, 'primary')"
              />
              <div v-else class="section-media-fill" :style="getImageInlineStyle(section, 'primary')" aria-hidden="true"></div>
              <figcaption v-if="section.imageCaption" class="section-media-caption" :style="getTextInlineStyle(section, 'image-caption')" data-field="image-caption">
                {{ section.imageCaption }}
              </figcaption>
            </figure>

            <figure class="section-media secondary-media">
              <img
                v-if="getResolvedSecondaryImageUrl(section)"
                :src="getResolvedSecondaryImageUrl(section)"
                :alt="section.secondaryImageAlt || section.title || 'Section media'"
                :title="getImageTitle(section, 'secondary')"
                :style="getImageInlineStyle(section, 'secondary')"
              />
              <div v-else class="section-media-fill" :style="getImageInlineStyle(section, 'secondary')" aria-hidden="true"></div>
              <figcaption v-if="section.secondaryImageCaption" class="section-media-caption" :style="getTextInlineStyle(section, 'secondary-image-caption')" data-field="secondary-image-caption">
                {{ section.secondaryImageCaption }}
              </figcaption>
            </figure>
          </div>

          <figure v-else-if="showMedia(section)" class="section-media">
            <img
              v-if="getResolvedImageUrl(section)"
              :src="getResolvedImageUrl(section)"
              :alt="section.imageAlt || section.title || 'Section media'"
              :title="getImageTitle(section, 'primary')"
              :style="getImageInlineStyle(section, 'primary')"
            />
            <div v-else class="section-media-fill" :style="getImageInlineStyle(section, 'primary')" aria-hidden="true"></div>
            <figcaption v-if="section.imageCaption" class="section-media-caption" :style="getTextInlineStyle(section, 'image-caption')" data-field="image-caption">
              {{ section.imageCaption }}
            </figcaption>
          </figure>
        </div>
      </template>
    </section>

    <!-- Floating Toolbar -->
    <div
      v-if="toolbarVisible"
      class="floating-toolbar"
      :class="{ 'toolbar-below': toolbarPos.top > (selectedEl?.getBoundingClientRect().top || 0) - (sectionsRoot?.getBoundingClientRect().top || 0) }"
      :style="{ top: toolbarPos.top + 'px', left: toolbarPos.left + 'px' }"
      @click.stop
    >
      <button class="toolbar-close" @click="clearSelection">✕</button>

      <!-- Text -->
      <template v-if="selectedInfo?.styleType === 'text'">
        <label class="toolbar-label">
          <span>字号</span>
          <input type="number" :value="currentStyleObj.fontSize" @input="currentStyleObj.fontSize = $event.target.value ? +$event.target.value : undefined" placeholder="px" />
        </label>
        <label class="toolbar-label">
          <span>字重</span>
          <select :value="currentStyleObj.fontWeight" @change="currentStyleObj.fontWeight = $event.target.value ? +$event.target.value : undefined">
            <option value="">默认</option>
            <option :value="400">400</option>
            <option :value="500">500</option>
            <option :value="600">600</option>
            <option :value="700">700</option>
          </select>
        </label>
        <label class="toolbar-label">
          <span>颜色</span>
          <input type="color" :value="currentStyleObj.color || '#000000'" @input="currentStyleObj.color = $event.target.value" />
        </label>
        <label class="toolbar-label">
          <span>对齐</span>
          <select :value="currentStyleObj.textAlign" @change="currentStyleObj.textAlign = $event.target.value || undefined">
            <option value="">默认</option>
            <option value="left">左</option>
            <option value="center">中</option>
            <option value="right">右</option>
          </select>
        </label>
        <label class="toolbar-label">
          <span>行高</span>
          <input type="number" step="0.1" :value="currentStyleObj.lineHeight" @input="currentStyleObj.lineHeight = $event.target.value ? +$event.target.value : undefined" placeholder="倍" />
        </label>
      </template>

      <!-- Image -->
      <template v-if="selectedInfo?.styleType === 'image'">
        <input ref="fileInput" type="file" accept="image/*" style="display:none" @change="handleFileUpload" />
        <label class="toolbar-label wide">
          <span>链接</span>
          <input :value="currentImageUrl" @input="updateCurrentImageUrl($event.target.value)" />
        </label>
        <button
          v-if="props.uploadImage"
          class="toolbar-upload-btn"
          :disabled="uploading"
          @click="fileInput?.click()"
        >
          {{ uploading ? '上传中...' : '上传图片' }}
        </button>
        <label class="toolbar-label">
          <span>Alt</span>
          <input :value="currentImageAlt" @input="updateCurrentImageAlt($event.target.value)" />
        </label>
        <label class="toolbar-label">
          <span>Title</span>
          <input :value="currentStyleObj.title" @input="currentStyleObj.title = $event.target.value || undefined" />
        </label>
        <label class="toolbar-label">
          <span>不透明度</span>
          <input type="range" min="0" max="1" step="0.1" :value="currentStyleObj.opacity ?? 1" @input="currentStyleObj.opacity = +$event.target.value" />
        </label>
        <label class="toolbar-label">
          <span>圆角</span>
          <input type="number" :value="currentStyleObj.radius" @input="currentStyleObj.radius = $event.target.value ? +$event.target.value : undefined" placeholder="px" />
        </label>
      </template>

      <!-- Block -->
      <template v-if="selectedInfo?.styleType === 'block'">
        <label class="toolbar-label">
          <span>背景色</span>
          <input type="color" :value="currentStyleObj.backgroundColor || '#ffffff'" @input="currentStyleObj.backgroundColor = $event.target.value" />
        </label>
        <label class="toolbar-label">
          <span>圆角</span>
          <input type="number" :value="currentStyleObj.borderRadius" @input="currentStyleObj.borderRadius = $event.target.value ? +$event.target.value : undefined" placeholder="px" />
        </label>
        <label class="toolbar-label">
          <span>内边距</span>
          <input :value="currentStyleObj.padding" @input="currentStyleObj.padding = $event.target.value || undefined" placeholder="CSS" />
        </label>
        <label class="toolbar-label">
          <span>外边距</span>
          <input :value="currentStyleObj.margin" @input="currentStyleObj.margin = $event.target.value || undefined" placeholder="CSS" />
        </label>
        <label class="toolbar-label wide">
          <span>边框</span>
          <input :value="currentStyleObj.border" @input="currentStyleObj.border = $event.target.value || undefined" placeholder="CSS" />
        </label>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue';

const resolveMediaUrl = (url?: string) => {
  if (!url) return '';
  if (/^https?:\/\//i.test(url) || url.startsWith('data:') || url.startsWith('blob:')) {
    return url;
  }
  const apiBaseUrl = import.meta.env.VITE_API_URL || '/api';
  try {
    const origin = new URL(apiBaseUrl, window.location.origin).origin;
    return new URL(url, origin).toString();
  } catch {
    return url;
  }
};

type SectionType =
  | 'hero'
  | 'logos'
  | 'pain'
  | 'features'
  | 'testimonials'
  | 'scarcity'
  | 'form'
  | 'faq'
  | 'cta'
  | 'headline'
  | 'paragraph'
  | 'stats'
  | 'checklist'
  | 'how-it-works'
  | 'use-cases'
  | 'comparison';

type TextAlign = 'left' | 'center' | 'right';

type SectionTextStyle = {
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: number;
  color?: string;
  textAlign?: TextAlign;
  lineHeight?: number;
};

type SectionImageStyle = {
  title?: string;
  alt?: string;
  opacity?: number;
  radius?: number;
};

type SectionButtonStyle = {
  radius?: number;
  backgroundColor?: string;
  textColor?: string;
  icon?: string;
};

type SectionBlockStyle = {
  backgroundColor?: string;
  borderRadius?: number;
  padding?: string;
  margin?: string;
  border?: string;
};

type SectionEditorConfig = {
  textStyles?: Record<string, SectionTextStyle>;
  imageStyles?: Record<string, SectionImageStyle>;
  buttonStyles?: Record<string, SectionButtonStyle>;
  blockStyles?: Record<string, SectionBlockStyle>;
};

type SeoSection = {
  id: string;
  type: SectionType;
  variant?: string;
  eyebrow?: string;
  title?: string;
  text?: string;
  align?: 'left' | 'center';
  imageUrl?: string;
  imageAlt?: string;
  imageCaption?: string;
  secondaryImageUrl?: string;
  secondaryImageAlt?: string;
  secondaryImageCaption?: string;
  items?: string[];
  stats?: Array<{ label: string; value: string; tag?: string; imageUrl?: string }>;
  faqs?: Array<{ question: string; answer: string }>;
  primaryLabel?: string;
  primaryUrl?: string;
  secondaryLabel?: string;
  secondaryUrl?: string;
  editorConfig?: SectionEditorConfig;
};

const props = defineProps<{
  sections: SeoSection[];
  variant?: string;
  editable?: boolean;
  uploadImage?: (file: File) => Promise<{ url: string }>;
}>()

const emit = defineEmits<{
  (e: 'update-image', payload: { sectionId: string; field: 'imageUrl' | 'secondaryImageUrl'; url: string }): void;
}>();

const defaultVariants: Record<SectionType, string> = {
  hero: 'hero-left',
  logos: 'logos-grid',
  pain: 'pain-stack',
  features: 'features-grid',
  testimonials: 'testimonials-grid',
  scarcity: 'scarcity-counter',
  form: 'form-full',
  faq: 'faq-list',
  cta: 'cta-inline',
  headline: 'hero-left',
  paragraph: 'copy-plain',
  stats: 'stats-grid',
  checklist: 'list-plain',
  'how-it-works': 'steps-grid',
  'use-cases': 'cases-grid',
  comparison: 'compare-table'
};


const editableEnabled = computed(() => props.editable ?? false);

const parseField = (field: string) => {
  const match = field.match(/^(.+)-(\d+)$/);
  if (!match) return { type: 'direct' as const, field };

  const prefix = match[1];
  const index = parseInt(match[2], 10);

  const mapping: Record<string, { array: string; subField?: string }> = {
    'hero-point': { array: 'items' },
    'logo': { array: 'items' },
    'pain': { array: 'items' },
    'paragraph-item': { array: 'items' },
    'checklist-item': { array: 'items' },
    'scarcity-note': { array: 'items' },
    'step-label': { array: 'stats', subField: 'label' },
    'step-value': { array: 'stats', subField: 'value' },
    'case-label': { array: 'stats', subField: 'label' },
    'case-value': { array: 'stats', subField: 'value' },
    'feature-label': { array: 'stats', subField: 'label' },
    'feature-value': { array: 'stats', subField: 'value' },
    'scarcity-value': { array: 'stats', subField: 'value' },
    'scarcity-label': { array: 'stats', subField: 'label' },
    'stat-value': { array: 'stats', subField: 'value' },
    'stat-label': { array: 'stats', subField: 'label' },
    'compare-label': { array: 'stats', subField: 'label' },
    'compare-traditional': { array: 'stats', subField: 'traditional' },
    'compare-us': { array: 'stats', subField: 'ours' },
    'faq-question': { array: 'faqs', subField: 'question' },
    'faq-answer': { array: 'faqs', subField: 'answer' },
    'testimonial-quote': { array: 'faqs', subField: 'answer' },
    'testimonial-name': { array: 'faqs', subField: 'question' },
  };

  if (mapping[prefix]) {
    return { type: 'array' as const, ...mapping[prefix], index };
  }

  return null;
};

const updateField = (section: SeoSection, field: string, value: string) => {
  const parsed = parseField(field);
  if (!parsed) return;

  if (parsed.type === 'direct') {
    (section as any)[parsed.field] = value;
  } else if (parsed.type === 'array') {
    const arr = (section as any)[parsed.array];
    if (Array.isArray(arr) && arr[parsed.index]) {
      if (parsed.subField) {
        arr[parsed.index][parsed.subField] = value;
      } else {
        arr[parsed.index] = value;
      }
    }
  }
};

const sectionsRoot = ref<HTMLElement | null>(null);
const fileInput = ref<HTMLInputElement | null>(null);
const uploading = ref(false);

const handleFileUpload = async () => {
  const file = fileInput.value?.files?.[0];
  if (!file || !props.uploadImage || !currentSection.value || !selectedInfo.value) return;
  uploading.value = true;
  try {
    const result = await props.uploadImage(file);
    const field = selectedInfo.value.field;
    if (field.startsWith('stats-image-')) {
      const idx = parseInt(field.replace('stats-image-', ''), 10);
      if (currentSection.value.stats?.[idx]) {
        currentSection.value.stats[idx].imageUrl = result.url;
        emit('update-image', { sectionId: currentSection.value.id, field: `stats-${idx}-imageUrl`, url: result.url });
      }
    } else {
      const sectionField = field === 'image-secondary' ? 'secondaryImageUrl' : 'imageUrl';
      (currentSection.value as any)[sectionField] = result.url;
      emit('update-image', { sectionId: currentSection.value.id, field: sectionField, url: result.url });
    }
  } catch {
    // upload error silently ignored — caller should toast
  } finally {
    uploading.value = false;
    if (fileInput.value) fileInput.value.value = '';
  }
};

const getSectionIdFromEl = (el: Element | null): string => {
  const section = el?.closest('.seo-section');
  return section?.getAttribute('data-section-id') || '';
};

const handleSectionClick = (e: MouseEvent) => {
  if (!editableEnabled.value) return;
  const target = e.target as HTMLElement;

  // Text field selection
  const fieldEl = target.closest('[data-field]') as HTMLElement | null;
  if (fieldEl) {
    sectionsRoot.value?.querySelectorAll('.is-selected').forEach(el => el.classList.remove('is-selected'));
    fieldEl.classList.add('is-selected');
    const sectionEl = fieldEl.closest('.seo-section');
    const sectionIndex = Array.from(sectionsRoot.value?.children || []).indexOf(sectionEl as Element);
    selectedEl.value = fieldEl;
    selectedInfo.value = { sectionIndex, field: fieldEl.dataset.field || '', styleType: 'text' };
    nextTick(updateToolbarPosition);
    return;
  }

  // Image selection
  const imgEl = target.closest('img') as HTMLImageElement | null;
  if (imgEl) {
    sectionsRoot.value?.querySelectorAll('.is-selected').forEach(el => el.classList.remove('is-selected'));
    imgEl.classList.add('is-selected');
    const sectionEl = imgEl.closest('.seo-section');
    const sectionIndex = Array.from(sectionsRoot.value?.children || []).indexOf(sectionEl as Element);
    const imgIndex = imgEl.dataset.imageIndex;
    selectedEl.value = imgEl;
    if (imgIndex !== undefined) {
      selectedInfo.value = { sectionIndex, field: `stats-image-${imgIndex}`, styleType: 'image' };
    } else {
      const imageKey = imgEl.closest('.secondary-media') ? 'secondary' : 'primary';
      selectedInfo.value = { sectionIndex, field: `image-${imageKey}`, styleType: 'image' };
    }
    nextTick(updateToolbarPosition);
    return;
  }

  // Block selection (click on section shell or card)
  const blockEl = target.closest('[data-block]') as HTMLElement | null;
  if (blockEl) {
    sectionsRoot.value?.querySelectorAll('.is-selected').forEach(el => el.classList.remove('is-selected'));
    blockEl.classList.add('is-selected');
    const sectionEl = blockEl.closest('.seo-section');
    const sectionIndex = Array.from(sectionsRoot.value?.children || []).indexOf(sectionEl as Element);
    selectedEl.value = blockEl;
    selectedInfo.value = { sectionIndex, field: blockEl.dataset.block || 'section', styleType: 'block' };
    nextTick(updateToolbarPosition);
  }
};

const handleSectionDblclick = (e: MouseEvent) => {
  if (!editableEnabled.value) return;
  const target = e.target as HTMLElement;
  if (!target.dataset.field) return;
  target.contentEditable = 'true';
  target.focus();
};

const handleSectionBlur = (e: FocusEvent) => {
  if (!editableEnabled.value) return;
  const target = e.target as HTMLElement;
  const field = target.dataset.field;
  if (!field) return;

  target.contentEditable = 'false';

  const sectionEl = target.closest('.seo-section');
  if (!sectionEl) return;
  const sectionIndex = Array.from(sectionsRoot.value?.children || []).indexOf(sectionEl);
  const section = props.sections[sectionIndex];
  if (section) {
    updateField(section, field, target.textContent?.trim() || '');
  }
};

const mediaVariants = new Set([
  'hero-split',
  'media-left',
  'media-right',
  'media-steps-left',
  'media-steps-right',
  'media-band',
  'media-offset-left',
  'media-offset-right',
  'cta-split'
]);

const getSectionVariant = (section: SeoSection) => section.variant || defaultVariants[section.type];
const getResolvedImageUrl = (section: SeoSection) => resolveMediaUrl(section.imageUrl || '');
const getResolvedSecondaryImageUrl = (section: SeoSection) => resolveMediaUrl(section.secondaryImageUrl || '');
const showMedia = (section: SeoSection) => mediaVariants.has(getSectionVariant(section));
const showDualMedia = (section: SeoSection) => ['media-compare-dual', 'media-gallery-dual'].includes(getSectionVariant(section));
const hasActions = (section: SeoSection) => Boolean(section.primaryLabel || section.secondaryLabel);

const getEditorConfig = (section: SeoSection): SectionEditorConfig => ({
  textStyles: section.editorConfig?.textStyles || {},
  imageStyles: section.editorConfig?.imageStyles || {},
  buttonStyles: section.editorConfig?.buttonStyles || {},
  blockStyles: section.editorConfig?.blockStyles || {}
});

const getTextStyleConfig = (section: SeoSection, key: string): SectionTextStyle =>
  getEditorConfig(section).textStyles?.[key] || {};

const getImageStyleConfig = (section: SeoSection, key: string): SectionImageStyle =>
  getEditorConfig(section).imageStyles?.[key] || {};

const getButtonStyleConfig = (section: SeoSection, key: string): SectionButtonStyle =>
  getEditorConfig(section).buttonStyles?.[key] || {};

const getTextInlineStyle = (section: SeoSection, key: string) => {
  const style = getTextStyleConfig(section, key);
  return {
    fontFamily: style.fontFamily || undefined,
    fontSize: style.fontSize ? `${style.fontSize}px` : undefined,
    fontWeight: style.fontWeight || undefined,
    color: style.color || undefined,
    textAlign: style.textAlign || undefined,
    lineHeight: style.lineHeight ? String(style.lineHeight) : undefined
  };
};

const getImageInlineStyle = (section: SeoSection, key: string) => {
  const style = getImageStyleConfig(section, key);
  return {
    opacity: String(style.opacity ?? 1),
    borderRadius: style.radius ? `${style.radius}px` : undefined
  };
};

const getImageTitle = (section: SeoSection, key: string) =>
  getImageStyleConfig(section, key).title || '';

const getBlockStyleConfig = (section: SeoSection, key: string): SectionBlockStyle =>
  getEditorConfig(section).blockStyles?.[key] || {};

const getBlockInlineStyle = (section: SeoSection, key: string) => {
  const style = getBlockStyleConfig(section, key);
  return {
    backgroundColor: style.backgroundColor || undefined,
    borderRadius: style.borderRadius ? `${style.borderRadius}px` : undefined,
    padding: style.padding || undefined,
    margin: style.margin || undefined,
    border: style.border || undefined
  };
};

const getButtonInlineStyle = (section: SeoSection, key: string) => {
  const style = getButtonStyleConfig(section, key);
  return {
    borderRadius: style.radius ? `${style.radius}px` : undefined,
    backgroundColor: style.backgroundColor || undefined,
    borderColor: style.backgroundColor || undefined,
    color: style.textColor || undefined
  };
};

const getButtonIcon = (section: SeoSection, key: string) =>
  getButtonStyleConfig(section, key).icon || '';

/* ── Floating Toolbar ── */
const selectedEl = ref<HTMLElement | null>(null);
const selectedInfo = ref<{ sectionIndex: number; field: string; styleType: 'text' | 'image' | 'button' | 'block' } | null>(null);
const toolbarPos = ref({ top: 0, left: 0 });

const toolbarVisible = computed(() => editableEnabled.value && selectedInfo.value !== null);

const currentSection = computed(() => {
  const info = selectedInfo.value;
  return info ? props.sections[info.sectionIndex] : null;
});

const getOrCreateStyle = (section: SeoSection | null, styleType: string, field: string) => {
  if (!section) return {};
  if (!section.editorConfig) section.editorConfig = {};
  const config = section.editorConfig as Record<string, any>;
  const key = styleType === 'text' ? 'textStyles' : styleType === 'image' ? 'imageStyles' : styleType === 'button' ? 'buttonStyles' : 'blockStyles';
  if (!config[key]) config[key] = {};
  if (!config[key][field]) config[key][field] = {};
  return config[key][field];
};

const currentStyleObj = computed(() => {
  const info = selectedInfo.value;
  if (!info) return {};
  return getOrCreateStyle(currentSection.value, info.styleType, info.field);
});

const currentImageUrl = computed(() => {
  if (!selectedInfo.value || !currentSection.value) return '';
  const field = selectedInfo.value.field;
  if (field.startsWith('stats-image-')) {
    const idx = parseInt(field.replace('stats-image-', ''), 10);
    return currentSection.value.stats?.[idx]?.imageUrl || '';
  }
  if (field === 'image-secondary') return currentSection.value.secondaryImageUrl || '';
  return currentSection.value.imageUrl || '';
});

const updateCurrentImageUrl = (value: string) => {
  if (!selectedInfo.value || !currentSection.value) return;
  const field = selectedInfo.value.field;
  if (field.startsWith('stats-image-')) {
    const idx = parseInt(field.replace('stats-image-', ''), 10);
    if (currentSection.value.stats?.[idx]) currentSection.value.stats[idx].imageUrl = value;
  } else if (field === 'image-secondary') {
    currentSection.value.secondaryImageUrl = value;
  } else {
    currentSection.value.imageUrl = value;
  }
};

const currentImageAlt = computed(() => {
  if (!selectedInfo.value || !currentSection.value) return '';
  const field = selectedInfo.value.field;
  if (field === 'image-secondary') return currentSection.value.secondaryImageAlt || '';
  return currentSection.value.imageAlt || '';
});

const updateCurrentImageAlt = (value: string) => {
  if (!selectedInfo.value || !currentSection.value) return;
  const field = selectedInfo.value.field;
  if (field === 'image-secondary') {
    currentSection.value.secondaryImageAlt = value;
  } else {
    currentSection.value.imageAlt = value;
  }
};

const updateToolbarPosition = () => {
  if (!selectedEl.value || !sectionsRoot.value) return;
  const rootRect = sectionsRoot.value.getBoundingClientRect();
  const elRect = selectedEl.value.getBoundingClientRect();
  const toolbarHeight = 56; // approx toolbar height + arrow
  const spaceAbove = elRect.top - rootRect.top;
  const spaceBelow = rootRect.bottom - elRect.bottom;
  let top: number;
  if (spaceAbove >= toolbarHeight) {
    top = spaceAbove - toolbarHeight + 8; // show above element with slight gap
  } else if (spaceBelow >= toolbarHeight) {
    top = (elRect.bottom - rootRect.top) + 8; // show below element
  } else {
    top = 8; // fallback to top of container
  }
  toolbarPos.value = {
    top,
    left: Math.max(8, Math.min(elRect.left - rootRect.left, rootRect.width - 320))
  };
};

const clearSelection = () => {
  selectedEl.value = null;
  selectedInfo.value = null;
  sectionsRoot.value?.querySelectorAll('.is-selected').forEach(el => el.classList.remove('is-selected'));
};

const handleDocumentClick = (e: MouseEvent) => {
  if (!toolbarVisible.value) return;
  const target = e.target as HTMLElement;
  if (target.closest('.floating-toolbar') || target.closest('[data-field]') || target.closest('img') || target.closest('[data-block]')) return;
  clearSelection();
};

onMounted(() => document.addEventListener('click', handleDocumentClick));
onBeforeUnmount(() => document.removeEventListener('click', handleDocumentClick));

const getItems = (section: SeoSection, fallback: string[] = []) =>
  Array.isArray(section.items) && section.items.length ? section.items : fallback;

const getStats = (
  section: SeoSection,
  fallback: Array<{ label: string; value: string; tag?: string; imageUrl?: string }> = []
) => (Array.isArray(section.stats) && section.stats.length ? section.stats : fallback);

const getFaqs = (
  section: SeoSection,
  fallback: Array<{ question: string; answer: string }> = []
) => (Array.isArray(section.faqs) && section.faqs.length ? section.faqs : fallback);

const compactHeroFields = () => ['Work email', 'Brand name'];
const heroBullets = (section: SeoSection) =>
  getItems(section, ['Fast setup', 'Embedded editor', 'Static SEO output']).slice(0, 3);
const logoItems = (section: SeoSection) =>
  getItems(section, ['Nike', 'adidas', 'PUMA', 'ASICS', 'On', 'New Balance']).slice(0, 8);
const painItems = (section: SeoSection) =>
  getItems(section, ['Low-converting detail pages', 'Slow approval loops', 'Fragmented SEO assembly']).slice(0, 4);
const featureItems = (section: SeoSection) =>
  getStats(section, [
    { label: 'Visual page builder', value: 'Build SEO content around the fixed editor zone.' },
    { label: 'Embedded editing flow', value: 'Keep browsing and editing on one page.' },
    { label: 'Static publishing', value: 'Save builder content into generated detail pages.' }
  ]).slice(0, 3);
const testimonialItems = (section: SeoSection) =>
  getFaqs(section, [
    { question: 'Founder, apparel brand', answer: 'The page now ranks and converts instead of acting like a dead-end catalog entry.' },
    { question: 'Creative ops lead', answer: 'Keeping the editor inside the detail page removed one full step from the workflow.' }
  ]).slice(0, 3);
const scarcityStats = (section: SeoSection) =>
  getStats(section, [
    { label: 'Days', value: '03' },
    { label: 'Hours', value: '12' },
    { label: 'Spots', value: '18' }
  ]).slice(0, 4);
const scarcityNotes = (section: SeoSection) =>
  getItems(section, ['Early access closes soon', 'Review capacity is limited']).slice(0, 3);
const formFields = (section: SeoSection) =>
  getItems(section, ['Work email', 'Brand name', 'Monthly volume', 'Primary goal']).slice(0, 6);
const faqItems = (section: SeoSection) =>
  getFaqs(section, [
    { question: 'Can the page render before a project exists?', answer: 'Yes. The detail page can stay browsable before the first edit is made.' },
    { question: 'Can published content feed static pages?', answer: 'Yes. Published builder output can be reused by the detail-page rendering flow.' }
  ]);
const paragraphItems = (section: SeoSection) => getItems(section, []);
const paragraphUsesSteps = (section: SeoSection) =>
  ['media-steps-left', 'media-steps-right'].includes(getSectionVariant(section));
const checklistItems = (section: SeoSection) => getItems(section, ['First point']);
const legacyStats = (section: SeoSection) => getStats(section, [{ label: 'Metric', value: 'Value' }]);

const howItWorksItems = (section: SeoSection) =>
  getStats(section, [
    { label: '选择模板', value: '浏览海量模板，找到最适合你的设计' },
    { label: '上传设计', value: '将你的设计稿导入编辑器' },
    { label: '生成样机', value: '一键生成高质量样机图片' },
    { label: '下载使用', value: '导出高清图片，直接用于展示' }
  ]).slice(0, 4);

const useCasesImages = [
  '/images/t-shirt-mockup-01.png',
  '/images/t-shirt-mockup-02.png',
  '/images/half-sleeved-oversized-tshirt.png',
  '/images/t-shirt-mockup-01.png',
  '/images/t-shirt-mockup-02.png',
  '/images/half-sleeved-oversized-tshirt.png'
];

const useCasesItems = (section: SeoSection) => {
  const items = getStats(section, [
    { label: '电商平台', value: '淘宝、京东、拼多多商品主图', tag: '电商' },
    { label: '社交媒体', value: 'Instagram、小红书、抖音内容创作', tag: '社交' },
    { label: '品牌展示', value: '官网、宣传册、路演PPT', tag: '品牌' },
    { label: '产品发布', value: '新品上市、众筹页面、预售活动', tag: '发布' },
    { label: '设计提案', value: '客户提案、设计评审、内部汇报', tag: '提案' },
    { label: '广告投放', value: 'Facebook Ads、Google Ads素材', tag: '广告' }
  ]).slice(0, 6);
  return items.map((item, index) => ({
    ...item,
    imageUrl: item.imageUrl || useCasesImages[index] || ''
  }));
};

const comparisonItems = (section: SeoSection) => {
  const raw = getStats(section, [
    { label: 'Online generator', value: 'Fast ecommerce and social mockups\nNeeds good model assets and export quality' },
    { label: 'PSD mockup', value: 'Advanced designers using Photoshop\nRequires software and editing skills' },
    { label: 'Stock photo', value: 'Inspiration or background imagery\nUsually cannot place your own design directly' }
  ]);
  return raw.map((item) => ({
    label: item.label || '',
    traditional: item.traditional || item.value?.split('\n')[0] || '',
    ours: item.ours || item.value?.split('\n')[1] || item.value?.split('\n')[0] || ''
  }));
};

const hasLegacyAuxContent = (section: SeoSection) => {
  if (section.type === 'paragraph') return Boolean(paragraphItems(section).length);
  if (section.type === 'checklist') return Boolean(checklistItems(section).length);
  if (section.type === 'stats') return Boolean(legacyStats(section).length);
  return false;
};

const getSectionClasses = (section: SeoSection) => [
  `type-${section.type}`,
  `align-${section.align || 'left'}`,
  `variant-${getSectionVariant(section)}`
];
</script>

<style scoped>
.seo-sections {
  position: relative;
  display: grid;
  gap: 40px;
}

.seo-section {
  --section-accent: #0f172a;
  display: grid;
  gap: 20px;
  padding: 26px 0 12px;
  border-top: 1px solid rgba(148, 163, 184, 0.24);
}

.seo-section:first-child {
  padding-top: 0;
  border-top: none;
}

.seo-section.type-hero {
  --section-accent: #8f1d2c;
}

.seo-section.type-logos {
  --section-accent: #334155;
}

.seo-section.type-pain {
  --section-accent: #14532d;
}

.seo-section.type-features {
  --section-accent: #1d4ed8;
}

.seo-section.type-testimonials {
  --section-accent: #6d28d9;
}

.seo-section.type-scarcity {
  --section-accent: #9a3412;
}

.seo-section.type-form {
  --section-accent: #0f172a;
}

.seo-section.type-faq {
  --section-accent: #4338ca;
}

.seo-section.type-cta {
  --section-accent: #111827;
}

.seo-section.type-headline {
  --section-accent: #b91c1c;
}

.seo-section.type-paragraph {
  --section-accent: #2563eb;
}

.seo-section.type-stats {
  --section-accent: #047857;
}

.seo-section.type-checklist {
  --section-accent: #0f766e;
}

.seo-section.type-how-it-works {
  --section-accent: #c9a96e;
}

.seo-section.type-use-cases {
  --section-accent: #2563eb;
}

.seo-section.type-comparison {
  --section-accent: #047857;
}

.section-copy,
.section-aux,
.hero-shell,
.logos-shell,
.pain-shell,
.features-shell,
.testimonials-shell,
.scarcity-shell,
.form-shell,
.faq-shell,
.cta-shell,
.how-it-works-shell,
.use-cases-shell,
.comparison-shell,
.legacy-shell {
  display: grid;
  gap: 18px;
  align-content: start;
}

.section-eyebrow,
.solution-kicker {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  width: fit-content;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--section-accent);
}

.section-eyebrow::before,
.solution-kicker::before {
  content: "";
  width: 24px;
  height: 1px;
  background: currentColor;
}

.section-title {
  margin: 0;
  font-size: clamp(30px, 3vw, 46px);
  line-height: 1.04;
  letter-spacing: -0.035em;
  color: #0f172a;
}

.section-text,
.pain-item p,
.feature-item p,
.testimonial-quote,
.faq-item p,
.paragraph-point p,
.checklist-item span,
.scarcity-note {
  margin: 0;
  max-width: 900px;
  font-size: 16px;
  line-height: 1.85;
  color: #475569;
}

.hero-shell,
.cta-shell {
  grid-template-columns: minmax(0, 1.1fr) minmax(280px, 0.9fr);
  gap: 22px 28px;
}

.hero-form,
.lead-form {
  display: grid;
  gap: 14px;
  align-content: start;
  padding: 18px 0 0;
  border-top: 2px solid color-mix(in srgb, var(--section-accent) 60%, transparent);
}

.field-shell {
  display: grid;
  gap: 8px;
}

.field-shell span {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #64748b;
}

.field-shell input {
  width: 100%;
  min-height: 48px;
  padding: 0 0 0 2px;
  border: none;
  border-bottom: 1px solid rgba(148, 163, 184, 0.4);
  background: linear-gradient(180deg, rgba(248, 250, 252, 0.88), rgba(248, 250, 252, 0.34));
  color: #0f172a;
  outline: none;
}

.field-shell input::placeholder {
  color: #94a3b8;
}

.hero-points {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 16px;
}

.hero-point {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-size: 13px;
  font-weight: 600;
  color: #1e293b;
}

.hero-point::before {
  content: "";
  width: 8px;
  height: 8px;
  background: var(--section-accent);
}

.form-actions,
.section-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.form-submit,
.action-primary,
.action-secondary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 46px;
  padding: 0 20px;
  border: 1px solid #111827;
  text-decoration: none;
  background: transparent;
  color: #111827;
  cursor: pointer;
}

.form-submit,
.action-primary {
  background: #111827;
  color: #fff;
}

.button-icon {
  display: inline-flex;
  margin-right: 8px;
}

.button-label {
  display: inline-block;
  min-width: 1ch;
}

.section-media {
  display: grid;
  gap: 10px;
  align-content: start;
}

.section-media-pair {
  display: grid;
  gap: 16px;
}

.section-media img,
.section-media-fill {
  display: block;
  width: 100%;
  height: 100%;
  max-width: 100%;
  max-height: 100%;
  object-fit: cover;
  border-top: 1px solid color-mix(in srgb, var(--section-accent) 50%, transparent);
  border-bottom: 1px solid rgba(148, 163, 184, 0.24);
  background:
    linear-gradient(135deg, rgba(15, 23, 42, 0.06), rgba(37, 99, 235, 0.08)),
    repeating-linear-gradient(90deg, rgba(255, 255, 255, 0.22) 0 1px, transparent 1px 18px);
}

.section-media-fill::before {
  content: "";
  display: block;
  width: 100%;
  height: 100%;
  background:
    radial-gradient(circle at 24% 24%, rgba(255, 255, 255, 0.65), transparent 30%),
    linear-gradient(135deg, rgba(15, 118, 110, 0.24), rgba(37, 99, 235, 0.14));
}

.section-media-caption {
  font-size: 12px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #64748b;
}

.logos-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
  gap: 14px 22px;
  padding-top: 8px;
}

.logo-wordmark {
  display: inline-flex;
  align-items: center;
  min-height: 48px;
  padding: 0 0 12px;
  border-bottom: 1px solid rgba(148, 163, 184, 0.24);
  font-size: 18px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #0f172a;
}

.seo-section.variant-logos-strip .logos-list {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.pain-body,
.scarcity-body {
  display: grid;
  gap: 18px 28px;
}

.seo-section.variant-pain-split .pain-body,
.seo-section.variant-scarcity-banner .scarcity-body {
  grid-template-columns: minmax(0, 0.92fr) minmax(0, 1.08fr);
}

.pain-list,
.scarcity-notes,
.faq-list,
.section-checklist {
  display: grid;
  gap: 14px;
}

.pain-item,
.faq-item,
.checklist-item,
.scarcity-note,
.feature-item,
.testimonial-item,
.countdown-item,
.stat-item {
  padding-top: 14px;
  border-top: 1px solid rgba(148, 163, 184, 0.22);
}

.pain-item {
  display: grid;
  grid-template-columns: 14px minmax(0, 1fr);
  gap: 12px;
  align-items: start;
}

.pain-mark,
.checklist-item i {
  width: 10px;
  height: 10px;
  margin-top: 8px;
  background: var(--section-accent);
}

.pain-solution {
  display: grid;
  gap: 14px;
  align-content: start;
  padding-top: 6px;
}

.features-list {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px 24px;
}

.seo-section.variant-features-strip .features-list {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.feature-item h3,
.testimonial-item strong,
.faq-item h3 {
  margin: 0;
  color: #0f172a;
}

.feature-item h3 {
  font-size: 21px;
  line-height: 1.22;
}

.testimonials-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px 28px;
}

.seo-section.variant-testimonials-spotlight .testimonials-list {
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 0.8fr);
}

.testimonial-item {
  display: grid;
  gap: 12px;
}

.testimonial-quote {
  position: relative;
  padding-left: 18px;
  color: #1e293b;
}

.testimonial-quote::before {
  content: "“";
  position: absolute;
  left: 0;
  top: -4px;
  font-size: 32px;
  line-height: 1;
  color: var(--section-accent);
}

.testimonial-item strong {
  font-size: 12px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #64748b;
}

.scarcity-countdown,
.section-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 14px 18px;
}

.countdown-item,
.stat-item {
  display: grid;
  gap: 8px;
}

.countdown-item strong,
.stat-item strong {
  font-size: clamp(28px, 2.4vw, 38px);
  line-height: 1;
  color: #0f172a;
}

.countdown-item span,
.stat-item span {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #64748b;
}

.lead-form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px 20px;
}

.seo-section.variant-form-compact .lead-form-grid {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.faq-list {
  grid-template-columns: 1fr;
}

.seo-section.variant-faq-grid .faq-list,
.seo-section.variant-faq-columns .faq-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: 24px;
}

.faq-item h3 {
  font-size: 20px;
  line-height: 1.28;
}

.section-paragraph-points {
  display: grid;
  gap: 14px;
}

.paragraph-point,
.checklist-item {
  display: grid;
  grid-template-columns: 14px minmax(0, 1fr);
  gap: 12px;
  align-items: start;
  padding-top: 12px;
  border-top: 1px solid rgba(148, 163, 184, 0.18);
}

.paragraph-point::before {
  content: "";
  width: 10px;
  height: 10px;
  margin-top: 7px;
  background: var(--section-accent);
}

.section-paragraph-points.is-steps .paragraph-point {
  grid-template-columns: auto minmax(0, 1fr);
  gap: 16px;
}

.section-paragraph-points.is-steps .paragraph-point::before {
  display: none;
}

.seo-section.variant-media-band .section-paragraph-points {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: 24px;
}

.paragraph-step-index {
  min-width: 32px;
  font-size: 24px;
  line-height: 1;
  letter-spacing: -0.04em;
  color: var(--section-accent);
}

.legacy-shell {
  gap: 18px;
}

.seo-section.variant-copy-columns .legacy-shell {
  grid-template-columns: minmax(0, 0.72fr) minmax(0, 1.28fr);
  gap: 18px 28px;
}

.seo-section.variant-copy-columns .legacy-shell .section-copy {
  gap: 14px;
}

.seo-section.variant-copy-columns .legacy-shell .section-aux {
  grid-column: 2;
  align-self: start;
}

.seo-section.variant-copy-columns .legacy-shell .section-text {
  max-width: none;
}

.seo-section.variant-media-right .legacy-shell,
.seo-section.variant-media-steps-right .legacy-shell {
  grid-template-columns: minmax(0, 1.06fr) minmax(280px, 0.94fr);
  align-items: start;
}

.seo-section.variant-media-right .legacy-shell .section-copy,
.seo-section.variant-media-right .legacy-shell .section-aux,
.seo-section.variant-media-steps-right .legacy-shell .section-copy,
.seo-section.variant-media-steps-right .legacy-shell .section-aux {
  grid-column: 1;
}

.seo-section.variant-media-right .legacy-shell .section-media,
.seo-section.variant-media-steps-right .legacy-shell .section-media {
  grid-column: 2;
  grid-row: 1 / span 2;
}

.seo-section.variant-media-left .legacy-shell,
.seo-section.variant-media-steps-left .legacy-shell {
  grid-template-columns: minmax(280px, 0.94fr) minmax(0, 1.06fr);
  align-items: start;
}

.seo-section.variant-media-left .legacy-shell .section-media,
.seo-section.variant-media-steps-left .legacy-shell .section-media {
  grid-column: 1;
  grid-row: 1 / span 2;
}

.seo-section.variant-media-left .legacy-shell .section-copy,
.seo-section.variant-media-left .legacy-shell .section-aux,
.seo-section.variant-media-steps-left .legacy-shell .section-copy,
.seo-section.variant-media-steps-left .legacy-shell .section-aux {
  grid-column: 2;
}

.seo-section.variant-media-band .legacy-shell {
  gap: 20px;
}

.seo-section.variant-media-band .legacy-shell .section-media {
  order: -1;
}

.seo-section.variant-media-band .legacy-shell .section-media img,
.seo-section.variant-media-band .legacy-shell .section-media-fill {
  height: 100%;
}

.seo-section.variant-media-band .legacy-shell .section-copy {
  max-width: 900px;
}

.seo-section.variant-media-compare-dual .legacy-shell {
  grid-template-columns: minmax(0, 0.82fr) minmax(0, 1.18fr);
  align-items: start;
  gap: 24px 32px;
}

.seo-section.variant-media-compare-dual .legacy-shell .section-copy,
.seo-section.variant-media-compare-dual .legacy-shell .section-aux {
  grid-column: 1;
}

.seo-section.variant-media-compare-dual .legacy-shell .section-media-pair {
  grid-column: 2;
  grid-row: 1 / span 2;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.seo-section.variant-media-gallery-dual .legacy-shell {
  gap: 22px;
}

.seo-section.variant-media-gallery-dual .legacy-shell .section-media-pair {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.seo-section.variant-media-offset-right .legacy-shell {
  grid-template-columns: minmax(0, 0.88fr) minmax(320px, 1.12fr);
  align-items: start;
  gap: 24px 36px;
}

.seo-section.variant-media-offset-right .legacy-shell .section-copy,
.seo-section.variant-media-offset-right .legacy-shell .section-aux,
.seo-section.variant-media-offset-left .legacy-shell .section-copy,
.seo-section.variant-media-offset-left .legacy-shell .section-aux {
  padding-top: 30px;
  border-top: 2px solid color-mix(in srgb, var(--section-accent) 56%, transparent);
}

.seo-section.variant-media-offset-right .legacy-shell .section-media,
.seo-section.variant-media-offset-left .legacy-shell .section-media {
  margin-top: 34px;
}

.seo-section.variant-media-offset-right .legacy-shell .section-copy,
.seo-section.variant-media-offset-right .legacy-shell .section-aux {
  grid-column: 1;
}

.seo-section.variant-media-offset-right .legacy-shell .section-media {
  grid-column: 2;
  grid-row: 1 / span 2;
}

.seo-section.variant-media-offset-left .legacy-shell {
  grid-template-columns: minmax(320px, 1.12fr) minmax(0, 0.88fr);
  align-items: start;
  gap: 24px 36px;
}

.seo-section.variant-media-offset-left .legacy-shell .section-media {
  grid-column: 1;
  grid-row: 1 / span 2;
}

.seo-section.variant-media-offset-left .legacy-shell .section-copy,
.seo-section.variant-media-offset-left .legacy-shell .section-aux {
  grid-column: 2;
}

.seo-section.variant-stats-split .legacy-shell,
.seo-section.variant-list-columns .legacy-shell {
  grid-template-columns: minmax(0, 0.78fr) minmax(0, 1.22fr);
  align-items: start;
}

.seo-section.align-center:not(.variant-hero-split):not(.variant-media-left):not(.variant-media-right):not(.variant-media-steps-left):not(.variant-media-steps-right):not(.variant-media-offset-left):not(.variant-media-offset-right):not(.variant-media-compare-dual):not(.variant-media-gallery-dual):not(.variant-cta-split) .section-copy,
.seo-section.variant-hero-center .hero-copy,
.seo-section.variant-cta-banner .section-copy {
  justify-items: center;
  text-align: center;
}

.seo-section.align-center .section-actions,
.seo-section.variant-cta-banner .section-actions,
.seo-section.variant-hero-center .form-actions {
  justify-content: center;
}

.seo-section.variant-hero-split .hero-shell {
  grid-template-columns: minmax(0, 1.06fr) minmax(280px, 0.94fr);
  align-items: start;
}

.seo-section.variant-hero-split .hero-copy,
.seo-section.variant-hero-split .hero-form {
  grid-column: 1;
}

.seo-section.variant-hero-split .hero-media {
  grid-column: 2;
  grid-row: 1 / span 2;
}

.seo-section.variant-hero-center .hero-shell,
.seo-section.variant-hero-band .hero-shell,
.seo-section.variant-cta-banner .cta-shell {
  grid-template-columns: 1fr;
}

.seo-section.variant-hero-band,
.seo-section.variant-cta-banner {
  padding-top: 30px;
  border-top-width: 2px;
}

.seo-section.variant-cta-banner {
  border-bottom: 2px solid rgba(148, 163, 184, 0.24);
  background:
    linear-gradient(90deg, rgba(15, 23, 42, 0.02), rgba(37, 99, 235, 0.05), rgba(15, 23, 42, 0.02));
}

@media (max-width: 900px) {
  .seo-sections {
    gap: 28px;
  }

  .seo-section {
    gap: 16px;
    padding: 20px 0 10px;
  }

  .hero-shell,
  .cta-shell,
  .seo-section.variant-pain-split .pain-body,
  .seo-section.variant-scarcity-banner .scarcity-body,
  .features-list,
  .testimonials-list,
  .lead-form-grid,
  .seo-section.variant-faq-grid .faq-list,
  .seo-section.variant-faq-columns .faq-list,
  .seo-section.variant-copy-columns .legacy-shell,
  .seo-section.variant-media-right .legacy-shell,
  .seo-section.variant-media-steps-right .legacy-shell,
  .seo-section.variant-media-left .legacy-shell,
  .seo-section.variant-media-steps-left .legacy-shell,
  .seo-section.variant-media-band .legacy-shell,
  .seo-section.variant-media-compare-dual .legacy-shell,
  .seo-section.variant-media-gallery-dual .legacy-shell,
  .seo-section.variant-media-offset-right .legacy-shell,
  .seo-section.variant-media-offset-left .legacy-shell,
  .seo-section.variant-stats-split .legacy-shell,
  .seo-section.variant-list-columns .legacy-shell,
  .seo-section.variant-form-compact .lead-form-grid {
    grid-template-columns: 1fr;
  }

  .seo-section.variant-hero-split .hero-copy,
  .seo-section.variant-hero-split .hero-form,
  .seo-section.variant-hero-split .hero-media {
    grid-column: auto;
    grid-row: auto;
  }

  .seo-section.variant-media-offset-right .legacy-shell .section-copy,
  .seo-section.variant-media-offset-right .legacy-shell .section-aux,
  .seo-section.variant-media-offset-left .legacy-shell .section-copy,
  .seo-section.variant-media-offset-left .legacy-shell .section-aux {
    padding-top: 0;
  }

  .seo-section.variant-media-right .legacy-shell .section-copy,
  .seo-section.variant-media-right .legacy-shell .section-aux,
  .seo-section.variant-media-right .legacy-shell .section-media,
  .seo-section.variant-media-steps-right .legacy-shell .section-copy,
  .seo-section.variant-media-steps-right .legacy-shell .section-aux,
  .seo-section.variant-media-steps-right .legacy-shell .section-media,
  .seo-section.variant-media-left .legacy-shell .section-copy,
  .seo-section.variant-media-left .legacy-shell .section-aux,
  .seo-section.variant-media-left .legacy-shell .section-media,
  .seo-section.variant-media-steps-left .legacy-shell .section-copy,
  .seo-section.variant-media-steps-left .legacy-shell .section-aux,
  .seo-section.variant-media-steps-left .legacy-shell .section-media,
  .seo-section.variant-media-compare-dual .legacy-shell .section-copy,
  .seo-section.variant-media-compare-dual .legacy-shell .section-aux,
  .seo-section.variant-media-compare-dual .legacy-shell .section-media-pair,
  .seo-section.variant-media-gallery-dual .legacy-shell .section-media-pair,
  .seo-section.variant-media-offset-right .legacy-shell .section-copy,
  .seo-section.variant-media-offset-right .legacy-shell .section-aux,
  .seo-section.variant-media-offset-right .legacy-shell .section-media,
  .seo-section.variant-media-offset-left .legacy-shell .section-copy,
  .seo-section.variant-media-offset-left .legacy-shell .section-aux,
  .seo-section.variant-media-offset-left .legacy-shell .section-media {
    grid-column: auto;
    grid-row: auto;
  }

  .seo-section.variant-media-band .legacy-shell .section-media,
  .seo-section.variant-media-left .legacy-shell .section-media,
  .seo-section.variant-media-steps-left .legacy-shell .section-media,
  .seo-section.variant-media-compare-dual .legacy-shell .section-media-pair,
  .seo-section.variant-media-gallery-dual .legacy-shell .section-media-pair,
  .seo-section.variant-media-offset-left .legacy-shell .section-media {
    order: 0;
  }

  .seo-section.variant-media-compare-dual .legacy-shell .section-media-pair,
  .seo-section.variant-media-gallery-dual .legacy-shell .section-media-pair {
    grid-template-columns: 1fr;
  }

  .seo-section.variant-media-offset-right .legacy-shell .section-media,
  .seo-section.variant-media-offset-left .legacy-shell .section-media {
    margin-top: 0;
  }
}

@media (max-width: 640px) {
  .section-title {
    font-size: 28px;
  }

  .section-text,
  .pain-item p,
  .feature-item p,
  .testimonial-quote,
  .faq-item p,
  .paragraph-point p,
  .checklist-item span,
  .scarcity-note {
    font-size: 15px;
  }

  .logos-list,
  .seo-section.variant-media-band .section-paragraph-points,
  .scarcity-countdown,
  .section-stats,
  .section-actions,
  .form-actions {
    grid-template-columns: 1fr;
  }

  .section-actions,
  .form-actions {
    display: grid;
  }
}

/* How It Works */
.steps-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
}

.step-card {
  padding: 28px;
  border: 1px solid var(--line, #e5e5e5);
  background: var(--bg, #ffffff);
}

.step-number {
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 2.2rem;
  font-weight: 600;
  color: var(--section-accent);
  line-height: 1;
  margin-bottom: 20px;
}

.step-card h3 {
  font-size: 1.1rem;
  font-weight: 600;
  margin: 0 0 10px;
}

.step-card p {
  font-size: 0.9rem;
  color: var(--text-secondary, #737373);
  line-height: 1.7;
  margin: 0;
}

/* Use Cases */
.use-cases-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
}

.use-case-card {
  border: 1px solid var(--line, #e5e5e5);
  background: var(--bg, #ffffff);
  overflow: hidden;
}

.use-case-media {
  aspect-ratio: 16 / 10;
  overflow: hidden;
  background: var(--bg-soft, #fafafa);
}

.use-case-media img {
  width: 100%;
  height: 100%;
  max-width: 100%;
  max-height: 100%;
  object-fit: cover;
  display: block;
}

.use-case-body {
  padding: 28px;
}

.use-case-tag {
  display: inline-block;
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.58rem;
  text-transform: uppercase;
  letter-spacing: 0.16em;
  color: var(--section-accent);
  border: 1px solid var(--line, #e5e5e5);
  padding: 6px 14px;
  margin-bottom: 16px;
}

.use-case-card h3 {
  font-size: 1.2rem;
  font-weight: 600;
  letter-spacing: -0.01em;
  margin: 0 0 10px;
}

.use-case-card p {
  font-size: 0.9rem;
  color: var(--text-secondary, #737373);
  line-height: 1.7;
  margin: 0;
}

/* Comparison */
.comparison-table {
  border: 1px solid var(--line, #e5e5e5);
}

.comparison-row {
  display: grid;
  grid-template-columns: 1fr 1.4fr 1.4fr;
  gap: 0;
  border-bottom: 1px solid var(--line, #e5e5e5);
}

.comparison-row:last-child {
  border-bottom: 0;
}

.comparison-header {
  background: var(--bg-soft, #fafafa);
}

.comparison-header .comparison-cell {
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.6rem;
  text-transform: uppercase;
  letter-spacing: 0.16em;
  color: var(--text-muted, #a3a3a3);
  font-weight: 500;
}

.comparison-cell {
  padding: 20px 24px;
  font-size: 0.92rem;
  line-height: 1.6;
  color: var(--text-secondary, #737373);
  border-right: 1px solid var(--line, #e5e5e5);
}

.comparison-cell:last-child {
  border-right: 0;
}

.comparison-cell strong {
  color: var(--text, #0a0a0a);
  font-weight: 600;
}

/* FAQ */
.faq-shell .faq-list {
  max-width: 720px;
  margin: 0 auto;
}

.faq-shell .faq-item {
  border-bottom: 1px solid var(--line, #e5e5e5);
}

.faq-shell .faq-item summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding: 24px 0;
  font-size: 1.05rem;
  font-weight: 600;
  color: var(--text, #0a0a0a);
  cursor: pointer;
  list-style: none;
}

.faq-shell .faq-item summary::-webkit-details-marker {
  display: none;
}

.faq-shell .faq-icon {
  font-family: 'JetBrains Mono', monospace;
  font-size: 1.2rem;
  font-weight: 500;
  color: var(--section-accent);
  flex-shrink: 0;
  transition: transform 200ms ease;
}

.faq-shell .faq-item[open] .faq-icon {
  transform: rotate(45deg);
}

.faq-shell .faq-item p {
  padding: 0 0 24px;
  font-size: 0.95rem;
  line-height: 1.75;
  color: var(--text-secondary, #737373);
  margin: 0;
}

/* Bottom CTA */
.bottom-cta {
  background: var(--dark, #0a0a0a);
  color: var(--bg, #ffffff);
  margin: -24px;
  padding: 80px 48px;
}

.bottom-cta-inner {
  max-width: 640px;
  margin: 0 auto;
  text-align: center;
}

.bottom-cta-inner h2 {
  font-family: 'Playfair Display', Georgia, serif;
  font-size: clamp(2rem, 4vw, 3.2rem);
  line-height: 1.1;
  font-weight: 600;
  letter-spacing: -0.02em;
  margin: 0;
}

.bottom-cta-inner p {
  color: rgba(255, 255, 255, 0.5);
  font-size: 1.05rem;
  line-height: 1.7;
  margin: 16px 0 0;
}

.bottom-cta-actions {
  display: flex;
  gap: 16px;
  margin-top: 32px;
  justify-content: center;
  flex-wrap: wrap;
}

.bottom-cta-actions .action-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 48px;
  padding: 0 24px;
  font-size: 0.88rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-decoration: none;
  transition: all 200ms ease;
}

.bottom-cta-actions .action-btn.primary {
  background: var(--bg, #ffffff);
  color: var(--dark, #0a0a0a);
}

.bottom-cta-actions .action-btn.primary:hover {
  background: var(--section-accent);
  color: var(--dark, #0a0a0a);
}

.bottom-cta-actions .action-btn.secondary {
  border: 1px solid rgba(255, 255, 255, 0.25);
  color: var(--bg, #ffffff);
}

.bottom-cta-actions .action-btn.secondary:hover {
  background: rgba(255, 255, 255, 0.08);
  border-color: var(--bg, #ffffff);
}

@media (max-width: 1024px) {
  .steps-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .use-cases-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 900px) {
  .use-cases-grid {
    grid-template-columns: 1fr;
  }
  .comparison-row {
    grid-template-columns: 1fr;
  }
  .comparison-cell {
    border-right: 0;
    border-bottom: 1px solid var(--line, #e5e5e5);
  }
  .comparison-row:last-child .comparison-cell:last-child {
    border-bottom: 0;
  }
  .comparison-header {
    display: none;
  }
  .bottom-cta-actions .action-btn {
    width: 100%;
  }
}

@media (max-width: 560px) {
  .steps-grid {
    grid-template-columns: 1fr;
  }
}



/* Editable */
.seo-sections .is-selected {
  outline: 2px solid var(--section-accent);
  outline-offset: 2px;
}

.seo-sections [contenteditable="true"] {
  outline: 2px solid var(--section-accent);
  outline-offset: 2px;
  background: rgba(255, 255, 255, 0.9);
  cursor: text;
}

/* Floating Toolbar */
.floating-toolbar {
  position: absolute;
  z-index: 100;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  background: #fff;
  border: 1px solid #c9a96e;
  border-radius: 8px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  max-width: 420px;
}

.floating-toolbar::after {
  content: '';
  position: absolute;
  bottom: -7px;
  left: 24px;
  width: 12px;
  height: 12px;
  background: #fff;
  border-right: 1px solid #c9a96e;
  border-bottom: 1px solid #c9a96e;
  transform: rotate(45deg);
}

.floating-toolbar.toolbar-below::after {
  bottom: auto;
  top: -7px;
  border-right: none;
  border-bottom: none;
  border-left: 1px solid #c9a96e;
  border-top: 1px solid #c9a96e;
}

.toolbar-close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  margin-right: 4px;
  padding: 0;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: #a3a3a3;
  font-size: 13px;
  cursor: pointer;
  transition: color 0.15s ease;
}

.toolbar-close:hover {
  color: #0a0a0a;
}

.toolbar-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  color: #737373;
  white-space: nowrap;
}

.toolbar-label span {
  font-family: 'JetBrains Mono', monospace;
  font-size: 10px;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.toolbar-label input,
.toolbar-label select {
  width: 64px;
  height: 28px;
  padding: 0 6px;
  border: 1px solid #e5e5e5;
  border-radius: 4px;
  background: #fafafa;
  color: #0a0a0a;
  font-size: 12px;
  outline: none;
}

.toolbar-label input:focus,
.toolbar-label select:focus {
  border-color: #c9a96e;
}

.toolbar-label.wide input,
.toolbar-label.wide select {
  width: 120px;
}

.toolbar-label input[type="color"] {
  width: 28px;
  padding: 2px;
  cursor: pointer;
  background: transparent;
  border: none;
}

.toolbar-label input[type="range"] {
  width: 72px;
  padding: 0;
  cursor: pointer;
  background: transparent;
  border: none;
}

.toolbar-label select {
  cursor: pointer;
}

.toolbar-upload-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 28px;
  padding: 0 12px;
  border: 1px solid #c9a96e;
  border-radius: 4px;
  background: #c9a96e;
  color: #fff;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.15s ease;
}

.toolbar-upload-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.toolbar-upload-btn:hover:not(:disabled) {
  background: #b8985d;
  border-color: #b8985d;
}
</style>
