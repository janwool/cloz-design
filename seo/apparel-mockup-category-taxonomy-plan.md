# Apparel Mockup Category Taxonomy Plan

Date: 2026-04-27

## 1. Purpose

This document defines a cleaner category taxonomy for apparel and accessory mockup pages.

The goal is to reduce duplicate or overlapping frontend categories while preserving SEO value through dedicated landing pages, subcategory pages, filters, redirects, and canonical URLs.

Principle:

> Merge navigation categories where user intent overlaps, but keep high-value SEO terms as indexable subpages when they have distinct search intent.

## 2. Current Problems

The current category list has several issues:

- Duplicate parent/child categories appear at the same level, for example `Hoodies / Sweatshirts` and `Hoodies`.
- Combined categories coexist with their split versions, for example `Coats & Trench Coats`, `Coats`, and `Trench Coats`.
- Some broad categories overlap with specific categories, for example `Tops`, `T-Shirts`, `Shirts`, `Tank Tops`, and `Vests & Camis`.
- Some SEO-heavy terms should not be removed even if they are not ideal as top-level navigation items.
- Some category names are ambiguous, for example `Vests` can mean tank tops, waistcoats, safety vests, or puffer vests depending on market context.

## 3. Recommended Top-Level Categories

Use this as the primary frontend navigation taxonomy.

```text
T-Shirts
Shirts
Tops
Tank Tops, Vests & Camis
Hoodies & Sweatshirts
Knitwear
Jackets
Coats & Trench Coats
Blazers & Suit Jackets
Pants
Jeans
Shorts
Skirts
Leggings
Dresses
Activewear
Intimates & Loungewear
Bags
Hats
Scarves & Gloves
Belts
Jewelry
Shoes
Sunglasses
```

This keeps the navigation broad enough to be usable while still preserving strong commercial search categories.

## 4. Recommended Merge Map

| Current Category | Recommended Parent | Treatment |
| --- | --- | --- |
| `T-Shirts` | `T-Shirts` | Keep as independent top-level category. |
| `Shirts` | `Shirts` | Keep as independent top-level category. |
| `Tops` | `Tops` | Keep as a broader parent/category page for non-shirt upper-body tops. |
| `Tank Tops` | `Tank Tops, Vests & Camis` | Merge into combined sleeveless-apparel parent; preserve as SEO subpage. |
| `Vests & Camis` | `Tank Tops, Vests & Camis` | Merge and rename to include `Tank Tops` because search demand is clearer. |
| `Hoodies / Sweatshirts` | `Hoodies & Sweatshirts` | Rename and use as parent. |
| `Hoodies` | `Hoodies & Sweatshirts` | Move to child page/filter; preserve SEO page. |
| `Knitwear` | `Knitwear` | Keep as independent top-level category. |
| `Jackets` | `Jackets` | Keep as independent top-level category. |
| `Leather Jackets` | `Jackets` | Move to child page/filter; preserve SEO page. |
| `Down Jackets` | `Jackets` | Move to child page/filter; preserve SEO page. |
| `Coats & Trench Coats` | `Coats & Trench Coats` | Keep as parent/category label. |
| `Coats` | `Coats & Trench Coats` | Move under combined parent; preserve `/coat-mockup/` SEO page. |
| `Trench Coats` | `Coats & Trench Coats` | Move under combined parent; preserve `/trench-coat-mockup/` SEO page. |
| `Blazers` | `Blazers & Suit Jackets` | Merge and rename. |
| `Suit Jackets` | `Blazers & Suit Jackets` | Move under combined parent; preserve SEO subpage. |
| `Pants` | `Pants` | Keep as parent. |
| `Casual Pants` | `Pants` | Move to child page/filter. |
| `Dress Pants` | `Pants` | Move to child page/filter. |
| `Jeans` | `Jeans` | Keep as independent category. |
| `Shorts` | `Shorts` | Keep as independent category. |
| `Skirts` | `Skirts` | Keep as independent category. |
| `Leggings` | `Leggings` | Keep as independent category. |
| `Dresses` | `Dresses` | Keep as parent. |
| `Maxi Dresses` | `Dresses` | Move to child page/filter. |
| `Midi Dresses` | `Dresses` | Move to child page/filter. |
| `Mini Dresses` | `Dresses` | Move to child page/filter. |
| `Party Dresses` | `Dresses` | Move to child page/filter. |
| `Quick-Dry Clothes` | `Activewear` | Move under Activewear or material/function filter. |
| `Tracksuit` | `Activewear` | Move under Activewear; preserve SEO page if inventory exists. |
| `Yoga Wear` | `Activewear` | Move under Activewear; preserve SEO page if inventory exists. |
| `Intimates & Loungewear` | `Intimates & Loungewear` | Keep as independent category. |
| `Bags` | `Bags` | Keep as independent accessory category. |
| `Hats` | `Hats` | Keep as independent accessory category. |
| `Scarves & Gloves` | `Scarves & Gloves` | Keep combined unless inventory supports splitting. |
| `Belts` | `Belts` | Keep. |
| `Jewelry` | `Jewelry` | Keep. |
| `Shoes` | `Shoes` | Keep. |
| `Sunglasses` | `Sunglasses` | Keep. |

## 5. Categories to Keep as Independent SEO Pages

These should remain indexable pages because they have clear search intent or strong commercial value.

```text
/t-shirt-mockup/
/shirt-mockup/
/tank-top-mockup/
/hoodie-mockup/
/sweatshirt-mockup/
/knitwear-mockup/
/sweater-mockup/
/jacket-mockup/
/leather-jacket-mockup/
/down-jacket-mockup/
/coat-mockup/
/trench-coat-mockup/
/blazer-mockup/
/suit-jacket-mockup/
/pants-mockup/
/jeans-mockup/
/shorts-mockup/
/skirt-mockup/
/leggings-mockup/
/dress-mockup/
/bag-mockup/
/hat-mockup/
/shoe-mockup/
```

## 6. Categories Better as Child Pages or Filters

These are valuable but should usually not appear as top-level navigation items.

```text
Hoodies
Sweatshirts
Tank Tops
Camis
Leather Jackets
Down Jackets
Coats
Trench Coats
Suit Jackets
Casual Pants
Dress Pants
Maxi Dresses
Midi Dresses
Mini Dresses
Party Dresses
Quick-Dry Clothes
Tracksuit
Yoga Wear
```

Recommended treatment:

- Use as child categories if they have enough templates.
- Use as filters if inventory is thin.
- Keep indexable landing pages for terms with search demand.
- Canonicalize thin filtered pages to the nearest stronger landing page.

## 7. Recommended Category Hierarchy

### Upper Body

```text
T-Shirts
Shirts
Tops
Tank Tops, Vests & Camis
  - Tank Tops
  - Cami Tops
  - Camisoles
  - Racerback
  - Crop Tank
Hoodies & Sweatshirts
  - Hoodies
  - Sweatshirts
  - Zip-Up Hoodies
  - Crewneck Sweatshirts
Knitwear
  - Sweaters
  - Cardigans
  - Turtlenecks
  - Cable Knit
```

### Outerwear

```text
Jackets
  - Leather Jackets
  - Down Jackets
  - Bomber Jackets
  - Denim Jackets
  - Varsity Jackets
  - Windbreakers
Coats & Trench Coats
  - Coats
  - Trench Coats
  - Wool Coats
  - Raincoats
  - Long Coats
Blazers & Suit Jackets
  - Blazers
  - Suit Jackets
  - Women Blazers
  - Men Blazers
  - Double-Breasted Blazers
```

### Bottoms

```text
Pants
  - Casual Pants
  - Dress Pants
  - Joggers
Jeans
Shorts
Skirts
Leggings
```

### Dresses

```text
Dresses
  - Maxi Dresses
  - Midi Dresses
  - Mini Dresses
  - Party Dresses
```

### Activewear

```text
Activewear
  - Quick-Dry Clothes
  - Tracksuits
  - Yoga Wear
  - Sportswear
```

### Accessories

```text
Bags
Hats
Scarves & Gloves
Belts
Jewelry
Shoes
Sunglasses
```

## 8. SEO Handling Rules

### Rule 1: Do Not Delete Ranking Terms

If a category is removed from top-level navigation, it can still remain as:

- An SEO landing page
- A child category page
- A filter page
- A canonicalized route
- A redirected legacy URL

Example:

```text
Navigation: Coats & Trench Coats
SEO pages: /coat-mockup/, /trench-coat-mockup/, /raincoat-mockup/
```

### Rule 2: Avoid Parent/Child Duplication at the Same Level

Avoid displaying both:

```text
Hoodies & Sweatshirts
Hoodies
```

at the same navigation level.

Preferred:

```text
Hoodies & Sweatshirts
  - Hoodies
  - Sweatshirts
```

### Rule 3: Use Searcher Language in Titles

Some internal category names are useful for product taxonomy but weaker for SEO.

Examples:

| Internal Label | SEO Title Should Include |
| --- | --- |
| `Vests & Camis` | `Tank Top Mockups`, `Cami Mockups`, `Camisole Mockups` |
| `Coats & Trench Coats` | `Coat Mockups`, `Trench Coat Mockups` |
| `Blazers` | `Blazer Mockups`, `Suit Jacket Mockups` |
| `Hoodies / Sweatshirts` | `Hoodie Mockups`, `Sweatshirt Mockups` |

### Rule 4: Canonicalize Thin Pages

If a child category has fewer than 5-10 templates and no unique copy, do not index it as a standalone SEO page yet.

Treatment:

```text
Thin child page -> canonical to parent
Strong child page -> self-canonical and indexable
```

### Rule 5: Keep Redirects for Renamed Slugs

If slugs are changed, use 301 redirects.

Examples:

```text
/hoodies--sweatshirts/ -> /hoodies-sweatshirts/
/vests--camis/ -> /tank-top-cami-mockup/ or /vests-camis-mockup/
/coats/ -> /coat-mockup/
/trench-coats/ -> /trench-coat-mockup/
```

## 9. Recommended Slug Strategy

Use singular SEO-oriented slugs for landing pages.

Preferred pattern:

```text
/{category}-mockup/
```

Examples:

```text
/t-shirt-mockup/
/shirt-mockup/
/hoodie-mockup/
/sweatshirt-mockup/
/jacket-mockup/
/coat-mockup/
/trench-coat-mockup/
/blazer-mockup/
/pants-mockup/
/dress-mockup/
```

Use combined slugs only when the product category is intentionally combined:

```text
/hoodie-sweatshirt-mockup/
/coats-trench-coats-mockup/
/tank-top-cami-mockup/
/blazer-suit-jacket-mockup/
```

## 10. Priority Cleanup Plan

### Phase 1: Merge Obvious Duplicates

- Merge `Hoodies / Sweatshirts` and `Hoodies`.
- Merge `Coats & Trench Coats`, `Coats`, and `Trench Coats`.
- Merge `Blazers` and `Suit Jackets`.
- Merge `Vests & Camis` and `Tank Tops`.
- Move `Casual Pants` and `Dress Pants` under `Pants`.
- Move dress length/style pages under `Dresses`.

### Phase 2: Preserve SEO Pages

Create or preserve SEO pages for:

- T-shirt mockup
- Shirt mockup
- Hoodie mockup
- Sweatshirt mockup
- Tank top mockup
- Jacket mockup
- Coat mockup
- Trench coat mockup
- Blazer mockup
- Suit jacket mockup

### Phase 3: Add Internal Links

Each parent category should link to its child SEO pages.

Example:

```text
Jackets -> Leather Jackets, Down Jackets, Bomber Jackets, Denim Jackets, Windbreakers
Coats & Trench Coats -> Coats, Trench Coats, Wool Coats, Raincoats, Long Coats
Blazers & Suit Jackets -> Women Blazers, Men Blazers, Suit Jackets, Pocket Logo Blazers
```

### Phase 4: Review Inventory Before Indexing

Only make a child category indexable if it has:

- Enough templates or assets
- Unique title and H1
- Unique intro copy
- Descriptive image alt text
- Internal links from parent and sibling pages
- A clear search intent

## 11. Final Recommendation

Use fewer top-level categories for navigation, but keep a broader SEO page network.

Recommended model:

```text
Clean navigation taxonomy
+ indexable pillar pages
+ indexable long-tail pages
+ non-indexed filters for thin inventory
+ 301 redirects for renamed slugs
+ canonicals for overlapping pages
```

This approach reduces category clutter without sacrificing organic search coverage.
