import fs from 'node:fs';
import path from 'node:path';

const rootDir = path.resolve(process.cwd(), '..', '..', '..');
const seoDir = path.join(rootDir, 'seo');
const outputPath = path.join(process.cwd(), 'category-content-data.json');

const planFiles = fs.readdirSync(seoDir)
  .filter(f => f.endsWith('-mockup-seo-plan.md') || f === 'shirt-seo-plan.md');

function extractTextBlock(content, startMarker, endMarker) {
  const start = content.indexOf(startMarker);
  if (start === -1) return '';
  let end = content.indexOf(endMarker, start + startMarker.length);
  if (end === -1) end = content.length;
  let block = content.slice(start + startMarker.length, end).trim();
  // Remove ```text and ``` wrappers
  block = block.replace(/^```text\n?/, '').replace(/\n?```$/, '').trim();
  return block;
}

function extractSection(content, sectionTitle) {
  // Match section like "## 9. Page Copy Draft" or "## 11. Page Copy Draft"
  const regex = new RegExp(`^## \\d+\\. ${sectionTitle}\\s*$`, 'm');
  const match = content.match(regex);
  if (!match) return '';
  const start = match.index + match[0].length;
  // Find next ## section at same or higher level
  const nextMatch = content.slice(start).match(/^##\s/m);
  const end = nextMatch ? start + nextMatch.index : content.length;
  return content.slice(start, end).trim();
}

function extractSubSection(sectionContent, subTitle) {
  const regex = new RegExp(`^### ${subTitle}\\s*$`, 'm');
  const match = sectionContent.match(regex);
  if (!match) return '';
  const start = match.index + match[0].length;
  const nextMatch = sectionContent.slice(start).match(/^#{1,3}\s/m);
  const end = nextMatch ? start + nextMatch.index : sectionContent.length;
  let block = sectionContent.slice(start, end).trim();
  block = block.replace(/^```text\n?/, '').replace(/\n?```$/, '').trim();
  return block;
}

function extractFaqs(faqSection) {
  const faqs = [];
  const regex = /^### (.+)$/gm;
  let match;
  while ((match = regex.exec(faqSection)) !== null) {
    const question = match[1].trim();
    const start = match.index + match[0].length;
    const nextMatch = regex.exec(faqSection);
    // Reset regex lastIndex to continue from start
    regex.lastIndex = start;
    const end = nextMatch ? nextMatch.index : faqSection.length;
    let answer = faqSection.slice(start, end).trim();
    answer = answer.replace(/^```text\n?/, '').replace(/\n?```$/, '').trim();
    faqs.push({ question, answer });
  }
  return faqs;
}

const result = {};

for (const file of planFiles) {
  const slug = file
    .replace('-mockup-seo-plan.md', '')
    .replace('-seo-plan.md', '');
  const content = fs.readFileSync(path.join(seoDir, file), 'utf8');

  const metadataSection = extractSection(content, 'Main Page SEO Metadata');
  const copySection = extractSection(content, 'Page Copy Draft');
  const faqSection = extractSection(content, 'FAQ Copy');

  const title = extractSubSection(metadataSection, 'Title');
  const description = extractSubSection(metadataSection, 'Meta Description');
  const h1 = extractSubSection(metadataSection, 'H1');

  const heroCopy = extractSubSection(copySection, 'Hero Copy');
  const primaryCta = extractSubSection(copySection, 'Primary CTA');
  const secondaryCta = extractSubSection(copySection, 'Secondary CTA');
  const mainBodyCopy = extractSubSection(copySection, 'Main Body Copy');
  const galleryIntro = extractSubSection(copySection, 'Template Gallery Intro');
  const useCaseCopy = extractSubSection(copySection, 'Use-Case Copy');
  const comparisonCopy = extractSubSection(copySection, 'Comparison Copy') || extractSubSection(copySection, 'Hoodie vs Sweatshirt Section Copy');

  // Try to extract generic comparison/variant sections
  const variantCopy = extractSubSection(copySection, 'Variant Comparison Copy') || extractSubSection(copySection, 'Style Comparison Copy');

  const faqs = extractFaqs(faqSection);

  // Extract additional body sections if they exist
  const additionalSections = [];
  const sectionRegex = /^### (.+)$/gm;
  let m;
  while ((m = sectionRegex.exec(copySection)) !== null) {
    const subTitle = m[1].trim();
    if (![
      'Hero Copy', 'Primary CTA', 'Secondary CTA',
      'Main Body Copy', 'Template Gallery Intro',
      'Use-Case Copy', 'Comparison Copy',
      'Variant Comparison Copy', 'Style Comparison Copy',
      'Hoodie vs Sweatshirt Section Copy'
    ].includes(subTitle)) {
      const start = m.index + m[0].length;
      sectionRegex.lastIndex = start;
      const nextM = sectionRegex.exec(copySection);
      sectionRegex.lastIndex = start;
      const end = nextM ? nextM.index : copySection.length;
      let body = copySection.slice(start, end).trim();
      body = body.replace(/^```text\n?/, '').replace(/\n?```$/, '').trim();
      if (body) additionalSections.push({ title: subTitle, body });
    }
  }

  result[slug] = {
    title: title || h1 || '',
    description: description || '',
    h1: h1 || title || '',
    heroCopy: heroCopy || '',
    primaryCta: primaryCta || '',
    secondaryCta: secondaryCta || '',
    mainBodyCopy: mainBodyCopy || '',
    galleryIntro: galleryIntro || '',
    useCaseCopy: useCaseCopy || '',
    comparisonCopy: comparisonCopy || variantCopy || '',
    faqs,
    additionalSections
  };

  console.log(`Extracted ${slug}: title=${!!title}, desc=${!!description}, faqs=${faqs.length}, sections=${additionalSections.length}`);
}

fs.writeFileSync(outputPath, JSON.stringify(result, null, 2));
console.log(`\nWrote ${Object.keys(result).length} categories to ${outputPath}`);
