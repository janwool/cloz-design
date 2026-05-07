from __future__ import annotations

from pathlib import Path
import re

import cv2
import numpy as np
from pypinyin import lazy_pinyin
from scipy.interpolate import splprep, splev


BASE_DIR = Path.home() / "3D模型"


CATEGORY_RULES = [
    ("包", "Bag"),
    ("连衣裙", "Dress"),
    ("裤子", "Pants"),
    ("Tshirt", "T-Shirt"),
    ("卫衣", "Hoodie"),
    ("风衣", "Trench Coat"),
    ("大衣", "Coat"),
    ("夹克", "Jacket"),
    ("皮衣", "Leather Jacket"),
    ("西服", "Suit Jacket"),
    ("衬衣", "Shirt"),
    ("称衣", "Shirt"),
    ("背心", "Tank Top"),
    ("外套", "Outerwear"),
    ("外衣", "Outerwear"),
    ("布衣", "Top"),
    ("Jeff Men", "Jacket"),
]


CATEGORY_KEYWORDS = {
    "T-Shirt": ["3D t-shirt model", "short sleeve shirt", "apparel mockup", "clothing design asset", "fashion visualization", "print-ready garment"],
    "Hoodie": ["3D hoodie model", "zip hoodie", "streetwear mockup", "apparel design asset", "fashion render", "garment template"],
    "Trench Coat": ["3D trench coat model", "long coat mockup", "fashion outerwear", "clothing design asset", "apparel visualization", "garment pattern reference"],
    "Coat": ["3D coat model", "outerwear mockup", "long coat asset", "fashion render", "clothing design asset", "garment reference"],
    "Jacket": ["3D jacket model", "mens jacket mockup", "outerwear asset", "fashion visualization", "clothing design asset", "apparel render"],
    "Leather Jacket": ["3D leather jacket model", "biker jacket mockup", "fashion outerwear", "clothing render asset", "apparel visualization", "garment template"],
    "Outerwear": ["3D outerwear model", "fashion jacket mockup", "clothing design asset", "garment visualization", "apparel render", "pattern reference"],
    "Shirt": ["3D shirt model", "button-up shirt", "apparel mockup", "fashion design asset", "garment render", "clothing template"],
    "Top": ["3D top model", "casual top mockup", "apparel design asset", "garment visualization", "fashion render", "clothing template"],
    "Tank Top": ["3D tank top model", "sleeveless shirt", "sportswear mockup", "fashion asset", "garment render", "apparel visualization"],
    "Pants": ["3D pants model", "jogger pants", "bottom wear mockup", "fashion asset", "garment visualization", "clothing render"],
    "Dress": ["3D dress model", "womens dress mockup", "fashion garment asset", "apparel visualization", "clothing render", "pattern reference"],
    "Suit Jacket": ["3D suit jacket model", "blazer mockup", "formal wear asset", "fashion render", "menswear visualization", "clothing design asset"],
    "Bag": ["3D bag model", "tote bag mockup", "fashion accessory asset", "product render", "print-ready bag", "ecommerce visualization"],
}


CATEGORY_SUMMARY = {
    "T-Shirt": "This page is optimized for users who want to design online, preview graphics on a t-shirt 3D model, and download fashion-ready resources for faster mockup creation.",
    "Hoodie": "This page is optimized for users who want to design online, preview artwork on a hoodie 3D model, and download editable assets for apparel workflows.",
    "Trench Coat": "This page is optimized for users who want to design online, present outerwear concepts in 3D, and download trench coat resources for fashion projects.",
    "Coat": "This page is optimized for users who want to design online, visualize coat concepts quickly, and download 3D fashion resources for production and presentation.",
    "Jacket": "This page is optimized for users who want to design online, customize jacket mockups, and download 3D outerwear assets for commercial or creative use.",
    "Leather Jacket": "This page is optimized for users who want to design online, showcase leather jacket concepts, and download premium-looking 3D fashion resources.",
    "Outerwear": "This page is optimized for users who want to design online, customize layered apparel concepts, and download outerwear assets for mockups and visual presentations.",
    "Shirt": "This page is optimized for users who want to design online, edit shirt mockups, and download apparel resources for product pages, catalogs, and creative campaigns.",
    "Top": "This page is optimized for users who want to design online, test graphics on a top model, and download fashion resources for quick concept output.",
    "Tank Top": "This page is optimized for users who want to design online, build sportswear mockups, and download sleeveless apparel resources for digital design work.",
    "Pants": "This page is optimized for users who want to design online, preview pants concepts in 3D, and download editable garment resources for fashion production.",
    "Dress": "This page is optimized for users who want to design online, present dress concepts in 3D, and download womenswear resources for fashion visualization.",
    "Suit Jacket": "This page is optimized for users who want to design online, customize formalwear mockups, and download suit jacket resources for premium presentations.",
    "Bag": "This page is optimized for users who want to design online, place graphics on a bag mockup, and download accessory resources for ecommerce and branding use.",
}


def to_ascii_name(text: str) -> str:
    parts = []
    for chunk in lazy_pinyin(text):
        cleaned = re.sub(r"[^a-zA-Z0-9]+", "", chunk)
        if cleaned:
            parts.append(cleaned.lower())
    return "-".join(parts).strip("-")


def to_slug(*parts: str) -> str:
    joined = "-".join(part for part in parts if part)
    slug = re.sub(r"[^a-zA-Z0-9]+", "-", joined).strip("-").lower()
    slug = re.sub(r"-{2,}", "-", slug)
    return slug or "3d-model-asset"


def to_asset_name(model_name: str, category: str) -> str:
    return f"{category} Mockup"


def detect_category(model_name: str) -> str:
    for keyword, category in CATEGORY_RULES:
        if keyword.lower() in model_name.lower():
            return category
    return "Other Apparel"


def build_svg(pattern_path: Path, output_path: Path) -> bool:
    img = cv2.imread(str(pattern_path), cv2.IMREAD_UNCHANGED)
    if img is None:
        return False

    if len(img.shape) == 3 and img.shape[2] == 4:
        alpha = img[:, :, 3]
        binary = np.where(alpha > 0, 0, 255).astype(np.uint8)
    else:
        if len(img.shape) == 2:
            gray = img
        else:
            gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        _, binary = cv2.threshold(gray, 127, 255, cv2.THRESH_BINARY_INV)

    edges = cv2.Canny(binary, 50, 150)
    contours, _ = cv2.findContours(edges, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)

    height, width = binary.shape
    svg_lines = [
        f'<svg width="{width}" height="{height}" viewBox="0 0 {width} {height}" xmlns="http://www.w3.org/2000/svg">',
        '<g fill="none" stroke="black" stroke-width="2">',
    ]

    added = 0
    for contour in contours:
        if len(contour) < 20:
            continue

        points = contour.reshape(-1, 2)
        x, y = points[:, 0], points[:, 1]

        try:
            tck, _ = splprep([x, y], s=2, per=True, k=3)
            sample_count = max(len(points) // 2, 12)
            u_new = np.linspace(0, 1, sample_count)
            x_new, y_new = splev(u_new, tck)

            path_parts = [f"M {x_new[0]:.2f},{y_new[0]:.2f}"]
            i = 1
            while i + 2 < len(x_new):
                path_parts.append(
                    f"C {x_new[i]:.2f},{y_new[i]:.2f} "
                    f"{x_new[i + 1]:.2f},{y_new[i + 1]:.2f} "
                    f"{x_new[i + 2]:.2f},{y_new[i + 2]:.2f}"
                )
                i += 3
            path_parts.append("Z")
            svg_lines.append(f'<path d="{" ".join(path_parts)}"/>')
            added += 1
        except Exception:
            continue

    svg_lines.extend(["</g>", "</svg>"])
    output_path.write_text("\n".join(svg_lines), encoding="utf-8")
    return added > 0


def build_seo_text(model_dir: Path, category: str) -> str:
    preview_path = model_dir / "preview.png"
    has_preview = preview_path.exists()
    asset_name = to_asset_name(model_dir.name, category)

    keywords = CATEGORY_KEYWORDS.get(category, ["3D apparel model", "fashion mockup", "clothing design asset", "ecommerce render", "garment visualization"])
    keyword_line = ", ".join(
        [
            asset_name,
            category,
            *keywords,
            "online design",
            "resource download",
            "editable mockup",
            "design template",
        ]
    )

    summary = CATEGORY_SUMMARY.get(category, "This page targets users who need online design tools and downloadable fashion resources for faster mockups, presentation, and production workflows.")
    preview_note = (
        f"The preview image is available, and the asset is categorized as {category} based on the rendered silhouette and folder naming."
        if has_preview
        else f"The folder does not include preview.png, so the asset category is inferred primarily from the folder name as {category}."
    )

    title = f"{asset_name} Online Design & Download | 3D Fashion Mockup Resource"
    description = (
        f"Design online with {asset_name} and download a {category.lower()} 3D mockup resource for fashion visualization, print placement, digital sampling, and product presentation. "
        f"This resource includes a pattern-based SVG outline generated from the source PNG and supports editable workflows for clothing design, branding previews, and downloadable creative assets. {summary}"
    )

    seo_h1 = f"{asset_name} Online Design & Download"
    slug = to_slug(category, "mockup", "online design download")
    use_cases = (
        f"This resource can be used for online design editing, fashion mockups, digital garment previews, product customization pages, downloadable template libraries, and concept presentations focused on {category.lower()} design."
    )
    asset_features = (
        "Included deliverables are a source pattern PNG, an extracted pattern SVG for vector-friendly editing, and a preview image when available for fast online design selection and download presentation."
    )
    intro = (
        f"{asset_name} is positioned for platforms that combine online design tools with resource downloads, helping designers, brands, and studios customize a {category.lower()} mockup before exporting or downloading supporting assets."
    )
    download_notes = (
        "Recommended for online customization flows, print placement previews, product mockup generation, internal sampling, and resource download libraries. Check the included files before publishing this asset to your design platform."
    )
    license_hint = (
        "Add your own commercial, personal, or platform-specific download license terms depending on whether users can only edit online, download source files, or both."
    )
    related_keywords = ", ".join(
        [
            f"{category.lower()} online design",
            f"{category.lower()} mockup download",
            f"{category.lower()} design template",
            "fashion resource download",
            "editable 3d mockup",
            "online apparel designer",
        ]
    )

    return "\n".join(
        [
            f"English Asset Name: {asset_name}",
            f"Category: {category}",
            f"Landing Page H1: {seo_h1}",
            f"Suggested URL Slug: {slug}",
            f"SEO Title: {title}",
            f"SEO Description: {description}",
            f"SEO Keywords: {keyword_line}",
            f"Intro: {intro}",
            f"Content Summary: {preview_note} {summary}",
            f"Use Cases: {use_cases}",
            f"Asset Features: {asset_features}",
            f"Download Notes: {download_notes}",
            f"License Hint: {license_hint}",
            f"Related Keywords: {related_keywords}",
        ]
    )


def main() -> None:
    if not BASE_DIR.exists():
        raise SystemExit(f"Directory does not exist: {BASE_DIR}")

    processed = 0
    for model_dir in sorted(BASE_DIR.iterdir()):
        if not model_dir.is_dir():
            continue

        pattern_path = model_dir / "pattern.png"
        if pattern_path.exists():
            build_svg(pattern_path, model_dir / "pattern.svg")

        category = detect_category(model_dir.name)
        seo_text = build_seo_text(model_dir, category)
        (model_dir / "SEO.txt").write_text(seo_text, encoding="utf-8")
        processed += 1

    print(f"Processed directories: {processed}")


if __name__ == "__main__":
    main()
