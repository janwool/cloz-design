# 服装分类 FBR 材质属性值

更新时间：2026-04-30

## 使用口径

这里的 FBR 不是 SEO 页面概念，而是服装面料渲染属性值。项目代码里当前没有 `FBR` 字段，已有的材质模型字段是：

- 贴图字段：`textureMaps.DIFF`、`textureMaps.BUMP`、`textureMaps.NM`、`textureMaps.SPEC`
- PBR 贴图字段：`pbrMaps.albedo`、`pbrMaps.normal`、`pbrMaps.roughness`、`pbrMaps.metallic`、`pbrMaps.ao`、`pbrMaps.displacement`
- 服装材质属性：`properties.drape`、`properties.sheen`、`properties.thickness`、`properties.stretch`、`properties.transparency`

本文件按“常规服装材质”整理，数值范围统一为 `0-1`。后续可以直接拆成数据库 seed、材质筛选器、模板默认材质或 three.js PBR 材质参数。

## 字段说明

| 字段 | 含义 | 数值方向 |
| --- | --- | --- |
| `roughness` | 表面粗糙度 | 越高越哑光、越低越反光 |
| `metalness` | 金属度 | 服装面料通常为 `0` |
| `specularIntensity` | 高光强度 | satin、silk、nylon、leather 较高 |
| `sheen` | 布料边缘柔光/绒感 | silk、satin、wool、knit 较高 |
| `sheenRoughness` | sheen 的扩散程度 | 越高越柔、越低越亮 |
| `clearcoat` | 表层清漆/涂层感 | leather、coated nylon、hardware 可用 |
| `clearcoatRoughness` | 涂层粗糙度 | 越低越亮 |
| `normalScale` | 法线纹理强度 | denim、knit、canvas、lace 较高 |
| `bumpScale` | 凹凸高度 | 控制织纹起伏，不宜过大 |
| `aoIntensity` | 环境遮蔽强度 | 厚织纹、针织、蕾丝较高 |
| `drape` | 垂坠感 | chiffon、silk 高；denim、canvas 低 |
| `thickness` | 厚度 | coat、denim、fleece 高 |
| `stretch` | 弹性 | leggings、activewear、rib knit 高 |
| `transparency` | 透明度 | chiffon、lace、mesh 高 |
| `opacity` | 渲染不透明度 | `1 - transparency`，透明材质低于 `1` |

## 服装常用材质总表

| 材质 ID | 材质名称 | 类型 | 常用服装 | FBR/PBR 推荐值 |
| --- | --- | --- | --- | --- |
| `cotton_jersey` | Cotton jersey 棉平纹针织 | cotton | T-shirts、tops、tank tops、loungewear | `roughness:0.82, metalness:0, specularIntensity:0.22, sheen:0.35, sheenRoughness:0.72, clearcoat:0, normalScale:0.25, bumpScale:0.025, aoIntensity:0.55, drape:0.62, thickness:0.32, stretch:0.38, transparency:0, opacity:1` |
| `heavy_cotton_jersey` | Heavyweight cotton 厚棉针织 | cotton | oversized T-shirts、sweatshirts、heavy tees | `roughness:0.88, metalness:0, specularIntensity:0.18, sheen:0.25, sheenRoughness:0.78, clearcoat:0, normalScale:0.35, bumpScale:0.035, aoIntensity:0.62, drape:0.42, thickness:0.58, stretch:0.24, transparency:0, opacity:1` |
| `rib_knit` | Rib knit 罗纹针织 | knit | collars、cuffs、tank tops、camis、leggings waistband | `roughness:0.86, metalness:0, specularIntensity:0.22, sheen:0.28, sheenRoughness:0.74, clearcoat:0, normalScale:0.60, bumpScale:0.050, aoIntensity:0.70, drape:0.50, thickness:0.46, stretch:0.72, transparency:0, opacity:1` |
| `pique_cotton` | Pique cotton 珠地棉 | cotton | polo shirts、sport shirts | `roughness:0.84, metalness:0, specularIntensity:0.20, sheen:0.22, sheenRoughness:0.78, clearcoat:0, normalScale:0.42, bumpScale:0.035, aoIntensity:0.62, drape:0.48, thickness:0.42, stretch:0.28, transparency:0, opacity:1` |
| `cotton_poplin` | Cotton poplin 棉府绸 | cotton | shirts、dress shirts、blouses | `roughness:0.72, metalness:0, specularIntensity:0.30, sheen:0.32, sheenRoughness:0.58, clearcoat:0, normalScale:0.18, bumpScale:0.015, aoIntensity:0.45, drape:0.58, thickness:0.24, stretch:0.08, transparency:0, opacity:1` |
| `oxford_cloth` | Oxford cloth 牛津纺 | cotton | button-up shirts、casual shirts | `roughness:0.80, metalness:0, specularIntensity:0.24, sheen:0.24, sheenRoughness:0.70, clearcoat:0, normalScale:0.36, bumpScale:0.030, aoIntensity:0.58, drape:0.46, thickness:0.38, stretch:0.06, transparency:0, opacity:1` |
| `linen` | Linen 亚麻 | linen | shirts、summer dresses、tops、blazers、pants | `roughness:0.90, metalness:0, specularIntensity:0.16, sheen:0.18, sheenRoughness:0.86, clearcoat:0, normalScale:0.42, bumpScale:0.035, aoIntensity:0.62, drape:0.54, thickness:0.30, stretch:0.04, transparency:0.03, opacity:0.97` |
| `flannel` | Flannel 法兰绒 | cotton/wool | shirts、pajamas、loungewear | `roughness:0.93, metalness:0, specularIntensity:0.12, sheen:0.16, sheenRoughness:0.88, clearcoat:0, normalScale:0.38, bumpScale:0.040, aoIntensity:0.66, drape:0.46, thickness:0.48, stretch:0.12, transparency:0, opacity:1` |
| `chambray` | Chambray 青年布 | cotton | shirts、light jackets、tops | `roughness:0.78, metalness:0, specularIntensity:0.22, sheen:0.22, sheenRoughness:0.70, clearcoat:0, normalScale:0.34, bumpScale:0.028, aoIntensity:0.56, drape:0.52, thickness:0.32, stretch:0.06, transparency:0, opacity:1` |
| `french_terry` | French terry 毛圈布 | cotton | hoodies、sweatshirts、joggers、shorts | `roughness:0.90, metalness:0, specularIntensity:0.14, sheen:0.22, sheenRoughness:0.84, clearcoat:0, normalScale:0.40, bumpScale:0.045, aoIntensity:0.70, drape:0.42, thickness:0.62, stretch:0.28, transparency:0, opacity:1` |
| `fleece` | Fleece 抓绒/卫衣绒 | synthetic/cotton | hoodies、sweatshirts、sweatpants、robes | `roughness:0.95, metalness:0, specularIntensity:0.08, sheen:0.18, sheenRoughness:0.92, clearcoat:0, normalScale:0.45, bumpScale:0.050, aoIntensity:0.74, drape:0.34, thickness:0.72, stretch:0.25, transparency:0, opacity:1` |
| `polyester_jersey` | Polyester jersey 涤纶针织 | polyester | activewear、tops、training shirts | `roughness:0.54, metalness:0, specularIntensity:0.48, sheen:0.62, sheenRoughness:0.42, clearcoat:0, normalScale:0.22, bumpScale:0.018, aoIntensity:0.45, drape:0.66, thickness:0.28, stretch:0.48, transparency:0, opacity:1` |
| `poly_spandex` | Polyester-spandex 涤氨弹力布 | synthetic | activewear、leggings、bike shorts、compression tops | `roughness:0.48, metalness:0, specularIntensity:0.55, sheen:0.70, sheenRoughness:0.34, clearcoat:0.05, clearcoatRoughness:0.55, normalScale:0.20, bumpScale:0.012, aoIntensity:0.40, drape:0.62, thickness:0.24, stretch:0.86, transparency:0, opacity:1` |
| `nylon_spandex` | Nylon-spandex 锦氨弹力布 | synthetic | leggings、sports bras、swim-like activewear | `roughness:0.42, metalness:0, specularIntensity:0.62, sheen:0.78, sheenRoughness:0.30, clearcoat:0.08, clearcoatRoughness:0.42, normalScale:0.18, bumpScale:0.010, aoIntensity:0.38, drape:0.64, thickness:0.24, stretch:0.90, transparency:0, opacity:1` |
| `athletic_mesh` | Athletic mesh 运动网眼 | synthetic | shorts、activewear panels、jerseys、lining | `roughness:0.62, metalness:0, specularIntensity:0.38, sheen:0.42, sheenRoughness:0.52, clearcoat:0, normalScale:0.52, bumpScale:0.040, aoIntensity:0.75, drape:0.58, thickness:0.22, stretch:0.45, transparency:0.28, opacity:0.72` |
| `raw_denim` | Raw denim 原色牛仔 | denim | jeans、jackets、skirts、shorts | `roughness:0.84, metalness:0, specularIntensity:0.22, sheen:0.20, sheenRoughness:0.76, clearcoat:0, normalScale:0.58, bumpScale:0.050, aoIntensity:0.72, drape:0.25, thickness:0.70, stretch:0.08, transparency:0, opacity:1` |
| `washed_denim` | Washed denim 水洗牛仔 | denim | jeans、denim jackets、denim skirts、shorts | `roughness:0.90, metalness:0, specularIntensity:0.16, sheen:0.16, sheenRoughness:0.84, clearcoat:0, normalScale:0.50, bumpScale:0.045, aoIntensity:0.68, drape:0.34, thickness:0.58, stretch:0.10, transparency:0, opacity:1` |
| `cotton_twill` | Cotton twill 棉斜纹 | cotton | cargo pants、chinos、skirts、caps、workwear | `roughness:0.82, metalness:0, specularIntensity:0.20, sheen:0.24, sheenRoughness:0.76, clearcoat:0, normalScale:0.40, bumpScale:0.035, aoIntensity:0.60, drape:0.40, thickness:0.48, stretch:0.08, transparency:0, opacity:1` |
| `canvas` | Canvas 帆布 | cotton | workwear jackets、bags、hats、utility vests | `roughness:0.90, metalness:0, specularIntensity:0.12, sheen:0.12, sheenRoughness:0.88, clearcoat:0, normalScale:0.55, bumpScale:0.050, aoIntensity:0.72, drape:0.24, thickness:0.68, stretch:0.03, transparency:0, opacity:1` |
| `wool_suiting` | Wool suiting 精纺西装羊毛 | wool | blazers、suit jackets、dress pants、skirts | `roughness:0.78, metalness:0, specularIntensity:0.28, sheen:0.35, sheenRoughness:0.64, clearcoat:0, normalScale:0.30, bumpScale:0.025, aoIntensity:0.54, drape:0.56, thickness:0.42, stretch:0.05, transparency:0, opacity:1` |
| `poly_suiting` | Poly suiting 涤纶西装料 | polyester | blazers、suit jackets、dress pants | `roughness:0.56, metalness:0, specularIntensity:0.45, sheen:0.55, sheenRoughness:0.44, clearcoat:0, normalScale:0.22, bumpScale:0.016, aoIntensity:0.45, drape:0.58, thickness:0.36, stretch:0.08, transparency:0, opacity:1` |
| `wool_melton` | Wool melton 麦尔登呢 | wool | coats、pea coats、overcoats | `roughness:0.92, metalness:0, specularIntensity:0.12, sheen:0.22, sheenRoughness:0.86, clearcoat:0, normalScale:0.42, bumpScale:0.045, aoIntensity:0.70, drape:0.30, thickness:0.82, stretch:0.03, transparency:0, opacity:1` |
| `gabardine` | Cotton gabardine 华达呢 | cotton | trench coats、structured pants、skirts | `roughness:0.70, metalness:0, specularIntensity:0.34, sheen:0.34, sheenRoughness:0.56, clearcoat:0.03, clearcoatRoughness:0.65, normalScale:0.28, bumpScale:0.022, aoIntensity:0.48, drape:0.44, thickness:0.46, stretch:0.04, transparency:0, opacity:1` |
| `nylon_shell` | Nylon shell 尼龙壳布 | synthetic | windbreakers、puffer jackets、rain jackets、track pants | `roughness:0.35, metalness:0, specularIntensity:0.65, sheen:0.75, sheenRoughness:0.30, clearcoat:0.12, clearcoatRoughness:0.38, normalScale:0.16, bumpScale:0.010, aoIntensity:0.36, drape:0.42, thickness:0.24, stretch:0.10, transparency:0, opacity:1` |
| `softshell` | Softshell 软壳 | synthetic | jackets、outdoor pants、vests | `roughness:0.58, metalness:0, specularIntensity:0.42, sheen:0.48, sheenRoughness:0.52, clearcoat:0.06, clearcoatRoughness:0.55, normalScale:0.25, bumpScale:0.018, aoIntensity:0.46, drape:0.34, thickness:0.54, stretch:0.26, transparency:0, opacity:1` |
| `quilted_puffer_shell` | Quilted puffer shell 羽绒服压线壳布 | synthetic | puffer jackets、puffer vests、quilted coats | `roughness:0.40, metalness:0, specularIntensity:0.58, sheen:0.68, sheenRoughness:0.34, clearcoat:0.10, clearcoatRoughness:0.42, normalScale:0.20, bumpScale:0.015, aoIntensity:0.50, drape:0.18, thickness:0.88, stretch:0.06, transparency:0, opacity:1` |
| `leather` | Leather 真皮/皮革 | leather | jackets、belts、bags、shoes、gloves | `roughness:0.42, metalness:0, specularIntensity:0.70, sheen:0.15, sheenRoughness:0.40, clearcoat:0.25, clearcoatRoughness:0.45, normalScale:0.35, bumpScale:0.030, aoIntensity:0.50, drape:0.22, thickness:0.64, stretch:0.04, transparency:0, opacity:1` |
| `pu_leather` | PU leather 人造皮革 | synthetic/leather | jackets、skirts、pants、bags、belts | `roughness:0.34, metalness:0, specularIntensity:0.78, sheen:0.18, sheenRoughness:0.32, clearcoat:0.35, clearcoatRoughness:0.32, normalScale:0.28, bumpScale:0.022, aoIntensity:0.45, drape:0.28, thickness:0.48, stretch:0.10, transparency:0, opacity:1` |
| `suede` | Suede 麂皮/绒面革 | leather | jackets、shoes、belts、skirts | `roughness:0.93, metalness:0, specularIntensity:0.10, sheen:0.30, sheenRoughness:0.88, clearcoat:0, normalScale:0.45, bumpScale:0.038, aoIntensity:0.62, drape:0.30, thickness:0.52, stretch:0.04, transparency:0, opacity:1` |
| `satin` | Satin 缎面 | silk/synthetic | dresses、camis、tops、linings、sleepwear | `roughness:0.28, metalness:0, specularIntensity:0.75, sheen:0.90, sheenRoughness:0.25, clearcoat:0.05, clearcoatRoughness:0.30, normalScale:0.10, bumpScale:0.006, aoIntensity:0.32, drape:0.78, thickness:0.20, stretch:0.08, transparency:0, opacity:1` |
| `silk_like` | Silk-like 真丝感面料 | silk/synthetic | blouses、scarves、dresses、camis | `roughness:0.22, metalness:0, specularIntensity:0.85, sheen:1.00, sheenRoughness:0.18, clearcoat:0.04, clearcoatRoughness:0.25, normalScale:0.08, bumpScale:0.005, aoIntensity:0.30, drape:0.88, thickness:0.14, stretch:0.04, transparency:0.04, opacity:0.96` |
| `chiffon` | Chiffon 雪纺 | synthetic/silk | dresses、skirts、scarves、blouses | `roughness:0.55, metalness:0, specularIntensity:0.40, sheen:0.55, sheenRoughness:0.48, clearcoat:0, normalScale:0.08, bumpScale:0.004, aoIntensity:0.28, drape:0.92, thickness:0.08, stretch:0.02, transparency:0.45, opacity:0.55, transmission:0.25` |
| `lace` | Lace 蕾丝 | synthetic/cotton | intimates、camis、dresses、tops trims | `roughness:0.72, metalness:0, specularIntensity:0.36, sheen:0.45, sheenRoughness:0.58, clearcoat:0, normalScale:0.50, bumpScale:0.040, aoIntensity:0.78, drape:0.70, thickness:0.12, stretch:0.20, transparency:0.35, opacity:0.65` |
| `velvet` | Velvet 天鹅绒 | synthetic/cotton | blazers、dresses、skirts、accessories | `roughness:0.74, metalness:0, specularIntensity:0.42, sheen:0.88, sheenRoughness:0.62, clearcoat:0, normalScale:0.32, bumpScale:0.025, aoIntensity:0.60, drape:0.52, thickness:0.46, stretch:0.12, transparency:0, opacity:1` |
| `cable_knit` | Cable knit 粗针/绞花针织 | knit/wool | sweaters、cardigans、knit dresses、beanies | `roughness:0.90, metalness:0, specularIntensity:0.15, sheen:0.25, sheenRoughness:0.86, clearcoat:0, normalScale:0.65, bumpScale:0.060, aoIntensity:0.82, drape:0.36, thickness:0.76, stretch:0.44, transparency:0, opacity:1` |
| `merino_cashmere_knit` | Merino/cashmere-like fine knit 细羊毛/羊绒感针织 | wool/knit | sweaters、cardigans、scarves、gloves | `roughness:0.88, metalness:0, specularIntensity:0.16, sheen:0.34, sheenRoughness:0.82, clearcoat:0, normalScale:0.38, bumpScale:0.032, aoIntensity:0.64, drape:0.54, thickness:0.44, stretch:0.34, transparency:0, opacity:1` |

## 服装分类适用材质

| 服装分类 | 默认主材质 | 可选材质 | 不建议作为主材质 |
| --- | --- | --- | --- |
| T-Shirts | `cotton_jersey`, `heavy_cotton_jersey` | `polyester_jersey`, `rib_knit`, `linen` | `leather`, `wool_melton`, `chiffon` |
| Shirts | `cotton_poplin`, `oxford_cloth` | `linen`, `flannel`, `chambray`, `pique_cotton`, `satin` | `fleece`, `wool_melton`, `quilted_puffer_shell` |
| Tops | `cotton_jersey`, `rib_knit`, `satin` | `chiffon`, `lace`, `silk_like`, `polyester_jersey`, `linen` | `wool_melton`, `canvas`, `raw_denim` |
| Tank Tops, Vests & Camis | `rib_knit`, `cotton_jersey`, `satin` | `lace`, `silk_like`, `poly_spandex`, `nylon_shell`, `quilted_puffer_shell`, `canvas` | `wool_melton` |
| Hoodies & Sweatshirts | `fleece`, `french_terry`, `heavy_cotton_jersey` | `rib_knit`, `cotton_jersey`, `polyester_jersey` | `satin`, `chiffon`, `silk_like` |
| Knitwear | `cable_knit`, `merino_cashmere_knit`, `rib_knit` | `wool_suiting`, `cotton_jersey` | `nylon_shell`, `leather`, `satin` |
| Jackets | `nylon_shell`, `raw_denim`, `washed_denim`, `leather` | `suede`, `canvas`, `softshell`, `quilted_puffer_shell`, `wool_melton`, `polyester_jersey` | `chiffon`, `lace`, `silk_like` |
| Coats & Trench Coats | `wool_melton`, `gabardine`, `nylon_shell` | `quilted_puffer_shell`, `softshell`, `leather`, `poly_suiting` | `cotton_jersey`, `chiffon`, `athletic_mesh` |
| Blazers & Suit Jackets | `wool_suiting`, `poly_suiting` | `linen`, `velvet`, `cotton_twill`, `satin` lining | `fleece`, `athletic_mesh`, `quilted_puffer_shell` |
| Pants | `cotton_twill`, `wool_suiting`, `poly_suiting` | `french_terry`, `fleece`, `nylon_shell`, `softshell`, `linen`, `flannel` | `chiffon`, `lace`, `silk_like` |
| Jeans | `raw_denim`, `washed_denim` | `cotton_twill`, `canvas`, `poly_spandex` for stretch denim | `satin`, `chiffon`, `fleece` |
| Shorts | `cotton_twill`, `washed_denim`, `athletic_mesh` | `poly_spandex`, `nylon_shell`, `french_terry`, `canvas`, `linen` | `wool_melton`, `velvet` |
| Skirts | `cotton_twill`, `washed_denim`, `satin` | `chiffon`, `lace`, `wool_suiting`, `poly_suiting`, `rib_knit`, `leather`, `pu_leather`, `linen` | `fleece`, `quilted_puffer_shell` |
| Leggings | `nylon_spandex`, `poly_spandex` | `rib_knit`, `polyester_jersey`, `athletic_mesh` panels | `denim`, `wool_melton`, `canvas` |
| Dresses | `satin`, `silk_like`, `chiffon` | `cotton_jersey`, `rib_knit`, `lace`, `linen`, `washed_denim`, `velvet`, `wool_suiting` | `canvas`, `quilted_puffer_shell`, `fleece` |
| Activewear | `poly_spandex`, `nylon_spandex`, `polyester_jersey` | `athletic_mesh`, `rib_knit`, `nylon_shell`, `softshell` | `wool_melton`, `leather`, `chiffon` |
| Intimates & Loungewear | `cotton_jersey`, `rib_knit`, `satin` | `lace`, `silk_like`, `fleece`, `flannel`, `poly_spandex`, `chiffon` | `raw_denim`, `canvas`, `wool_melton` |
| Hats | `cotton_twill`, `canvas`, `cable_knit` | `athletic_mesh`, `wool_melton`, `raw_denim`, `suede`, `leather` | `chiffon`, `satin` as structure material |
| Scarves & Gloves | `silk_like`, `chiffon`, `merino_cashmere_knit` | `satin`, `wool_melton`, `fleece`, `leather`, `suede`, `rib_knit` | `canvas`, `quilted_puffer_shell` |
| Belts | `leather`, `pu_leather`, `suede` | `canvas` | `chiffon`, `cotton_jersey`, `fleece` |
| Bags | `canvas`, `leather`, `pu_leather` | `nylon_shell`, `cotton_twill`, `suede`, `washed_denim` | `chiffon`, `rib_knit`, `silk_like` |
| Shoes | `leather`, `suede`, `canvas` | `athletic_mesh`, `nylon_shell`, `cotton_twill` | `chiffon`, `satin`, `fleece` |

## 分类默认材质推荐

这部分用于模板创建时的默认选项。每个分类最多给 3-5 个默认材质，避免前端筛选和用户选择变成噪音。

| 服装分类 | 默认材质顺序 |
| --- | --- |
| T-Shirts | `cotton_jersey` -> `heavy_cotton_jersey` -> `polyester_jersey` -> `rib_knit` |
| Shirts | `cotton_poplin` -> `oxford_cloth` -> `linen` -> `flannel` -> `chambray` |
| Tops | `cotton_jersey` -> `rib_knit` -> `satin` -> `chiffon` -> `lace` |
| Tank Tops, Vests & Camis | `rib_knit` -> `cotton_jersey` -> `satin` -> `lace` -> `quilted_puffer_shell` |
| Hoodies & Sweatshirts | `fleece` -> `french_terry` -> `heavy_cotton_jersey` -> `rib_knit` |
| Knitwear | `cable_knit` -> `merino_cashmere_knit` -> `rib_knit` |
| Jackets | `nylon_shell` -> `washed_denim` -> `leather` -> `softshell` -> `quilted_puffer_shell` |
| Coats & Trench Coats | `wool_melton` -> `gabardine` -> `nylon_shell` -> `quilted_puffer_shell` |
| Blazers & Suit Jackets | `wool_suiting` -> `poly_suiting` -> `linen` -> `velvet` |
| Pants | `cotton_twill` -> `wool_suiting` -> `french_terry` -> `nylon_shell` |
| Jeans | `raw_denim` -> `washed_denim` |
| Shorts | `cotton_twill` -> `washed_denim` -> `athletic_mesh` -> `nylon_shell` |
| Skirts | `washed_denim` -> `cotton_twill` -> `satin` -> `chiffon` -> `wool_suiting` |
| Leggings | `nylon_spandex` -> `poly_spandex` -> `rib_knit` |
| Dresses | `satin` -> `silk_like` -> `chiffon` -> `cotton_jersey` -> `lace` |
| Activewear | `poly_spandex` -> `nylon_spandex` -> `polyester_jersey` -> `athletic_mesh` |
| Intimates & Loungewear | `cotton_jersey` -> `rib_knit` -> `satin` -> `lace` -> `fleece` |

## 可直接转 seed 的 JSON 结构

```json
{
  "id": "cotton_jersey",
  "name": "Cotton jersey",
  "type": "cotton",
  "properties": {
    "drape": 0.62,
    "sheen": 0.35,
    "thickness": 0.32,
    "stretch": 0.38,
    "transparency": 0
  },
  "fbr": {
    "roughness": 0.82,
    "metalness": 0,
    "specularIntensity": 0.22,
    "sheen": 0.35,
    "sheenRoughness": 0.72,
    "clearcoat": 0,
    "normalScale": 0.25,
    "bumpScale": 0.025,
    "aoIntensity": 0.55,
    "opacity": 1
  },
  "recommendedCategories": [
    "T-Shirts",
    "Tops",
    "Tank Tops, Vests & Camis",
    "Intimates & Loungewear"
  ]
}
```

## 落库和渲染注意事项

- 当前后端 `Material.type` 只有 `cotton/silk/denim/knit/leather/linen/polyester/wool/synthetic/other`，上表中的复合材质需要映射到其中一个主类型。
- 当前编辑器仍使用 `MeshPhongMaterial`，可以先把 `specularIntensity` 近似映射到 `shininess/specular`，但更准确的布料效果需要切到 `MeshPhysicalMaterial` 或 `MeshStandardMaterial`。
- `textureMaps.SPEC` 现在被映射为 `pbrMaps.roughness`，命名上容易混淆；如果后续做真实 PBR，建议区分 `roughnessMap` 和 `specularMap`。
- 透明材质如 `chiffon`、`lace`、`athletic_mesh` 需要启用 `transparent:true`，并配合 alpha/opacity 贴图，否则只填数值不会得到正确镂空或透视效果。
- 针织、牛仔、帆布不要只靠颜色表现，必须配 `normalMap` 或 `bumpMap`，否则渲染会像普通平面布。
