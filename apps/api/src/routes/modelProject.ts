import { Router } from 'express';
import { Types } from 'mongoose';
import { ModelProject } from '../models/ModelProject';
import { Template } from '../models/Template';
import { Material } from '../models/Material';
import { AppError } from '../middleware/errorHandler';
import { authenticate, adminOnly, optionalAuth, AuthRequest } from '../middleware/auth';

const router = Router();

const clampNumber = (value: unknown, fallback: number, min: number, max: number) => {
  const next = Number(value);
  if (!Number.isFinite(next)) return fallback;
  return Math.min(max, Math.max(min, next));
};

const compactStringArray = (value: unknown) => {
  if (!Array.isArray(value)) return [];
  return value.map((item) => String(item || '').trim()).filter(Boolean);
};

const slugify = (value: string) => value
  .toLowerCase()
  .trim()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '')
  .slice(0, 80);

const buildModelProjectSlug = async (name: string, preferredSlug?: unknown, currentId?: string) => {
  const base = slugify(String(preferredSlug || name || 'model-project')) || 'model-project';
  let slug = base;
  let suffix = 2;

  while (true) {
    const existing = await ModelProject.findOne({ slug }).select('_id');
    if (!existing || (currentId && String(existing._id) === String(currentId))) return slug;
    slug = `${base}-${suffix}`;
    suffix += 1;
  }
};

const buildPropertiesPayload = (properties: Record<string, any> = {}) => ({
  baseColor: String(properties.baseColor || '#ffffff').trim() || '#ffffff',
  roughness: clampNumber(properties.roughness, 0.55, 0, 1),
  metalness: clampNumber(properties.metalness, 0, 0, 1),
  specularIntensity: clampNumber(properties.specularIntensity, 0.22, 0, 1),
  normalScale: clampNumber(properties.normalScale, 1, 0, 3),
  bumpScale: clampNumber(properties.bumpScale, 0.08, 0, 3),
  displacementScale: clampNumber(properties.displacementScale, 0, 0, 3),
  aoIntensity: clampNumber(properties.aoIntensity, 1, 0, 3),
  opacity: clampNumber(properties.opacity, 1, 0, 1),
  clearcoat: clampNumber(properties.clearcoat, 0, 0, 1),
  clearcoatRoughness: clampNumber(properties.clearcoatRoughness, 0.25, 0, 1),
  sheen: clampNumber(properties.sheen, 0, 0, 1),
  sheenRoughness: clampNumber(properties.sheenRoughness, 0.72, 0, 1),
  transmission: clampNumber(properties.transmission, 0, 0, 1),
  envMapIntensity: clampNumber(properties.envMapIntensity, 1, 0, 3)
});

const buildOverridePropertiesPayload = (properties: Record<string, any> = {}) => {
  const payload: Record<string, string | number> = {};
  const numberFields = [
    ['roughness', 0, 1],
    ['metalness', 0, 1],
    ['specularIntensity', 0, 1],
    ['normalScale', 0, 3],
    ['bumpScale', 0, 3],
    ['displacementScale', 0, 3],
    ['aoIntensity', 0, 3],
    ['opacity', 0, 1],
    ['clearcoat', 0, 1],
    ['clearcoatRoughness', 0, 1],
    ['sheen', 0, 1],
    ['sheenRoughness', 0, 1],
    ['transmission', 0, 1],
    ['envMapIntensity', 0, 3]
  ] as const;

  if (properties.baseColor !== undefined && properties.baseColor !== null && String(properties.baseColor).trim()) {
    payload.baseColor = String(properties.baseColor).trim();
  }
  numberFields.forEach(([key, min, max]) => {
    if (properties[key] !== undefined && properties[key] !== null && properties[key] !== '') {
      payload[key] = clampNumber(properties[key], 0, min, max);
    }
  });

  return payload;
};

const buildTextureMapsPayload = (textureMaps: Record<string, any> = {}) => ({
  baseColor: String(textureMaps.baseColor || textureMaps.albedo || '').trim(),
  normal: String(textureMaps.normal || '').trim(),
  roughness: String(textureMaps.roughness || '').trim(),
  metalness: String(textureMaps.metalness || textureMaps.metallic || '').trim(),
  ao: String(textureMaps.ao || '').trim(),
  displacement: String(textureMaps.displacement || '').trim(),
  bump: String(textureMaps.bump || '').trim(),
  alpha: String(textureMaps.alpha || '').trim()
});

const mergeTextureMaps = (baseMaps: Record<string, string>, overrideMaps: Record<string, string>) => ({
  ...baseMaps,
  ...Object.fromEntries(Object.entries(overrideMaps).filter(([, value]) => Boolean(value)))
});

const buildStudioPayload = (studio: Record<string, any> = {}) => {
  const backgroundType = studio.backgroundType === 'transparent' ? 'transparent' : 'solid';
  const backgroundColor = String(studio.backgroundColor || '#f5f5f5').trim() || '#f5f5f5';
  return {
    backgroundType,
    backgroundColor,
    preset: String(studio.preset || 'ecommerce-light-gray').trim() || 'ecommerce-light-gray'
  };
};

const buildDesign2DPayload = (design2D: Record<string, any> = {}) => {
  const layers = Array.isArray(design2D.layers) ? design2D.layers : [];
  return {
    width: clampNumber(design2D.width, 1024, 128, 4096),
    height: clampNumber(design2D.height, 1024, 128, 4096),
    background: String(design2D.background || '#ffffff').trim() || '#ffffff',
    textureUrl: String(design2D.textureUrl || '').trim(),
    textureSignature: String(design2D.textureSignature || '').trim(),
    layers: layers.slice(0, 120).map((layer: Record<string, any>, index: number) => {
      const type = ['image', 'text', 'shape'].includes(layer?.type) ? layer.type : 'text';
      return {
        id: String(layer?.id || `layer-${index}`).trim() || `layer-${index}`,
        name: String(layer?.name || '').trim(),
        type,
        x: clampNumber(layer?.x, 0, -4096, 4096),
        y: clampNumber(layer?.y, 0, -4096, 4096),
        width: clampNumber(layer?.width, 120, 1, 4096),
        height: clampNumber(layer?.height, 120, 1, 4096),
        rotation: clampNumber(layer?.rotation, 0, -3600, 3600),
        opacity: clampNumber(layer?.opacity, 1, 0, 1),
        visible: layer?.visible !== false,
        color: String(layer?.color || '').trim(),
        fontSize: clampNumber(layer?.fontSize, 34, 1, 512),
        fontFamily: String(layer?.fontFamily || '').trim(),
        data: typeof layer?.data === 'object' && layer.data ? layer.data : {}
      };
    })
  };
};

const buildModelProjectPayload = (body: Record<string, any>) => {
  const fbrMaterial = body?.fbrMaterial || {};
  const baseProperties = buildPropertiesPayload(fbrMaterial.baseProperties || {});
  const overrideProperties = buildOverridePropertiesPayload(fbrMaterial.overrideProperties || {});
  const properties = buildPropertiesPayload({
    ...baseProperties,
    ...overrideProperties,
    ...(fbrMaterial.properties || {})
  });
  const baseTextureMaps = buildTextureMapsPayload(fbrMaterial.baseTextureMaps || {});
  const overrideTextureMaps = buildTextureMapsPayload(fbrMaterial.overrideTextureMaps || {});
  const textureMaps = mergeTextureMaps(
    baseTextureMaps,
    mergeTextureMaps(overrideTextureMaps, buildTextureMapsPayload(fbrMaterial.textureMaps || {}))
  );
  const textureTransform = fbrMaterial.textureTransform || {};

  return {
    name: String(body.name || '').trim(),
    slug: String(body.slug || '').trim(),
    templateId: body.templateId,
    materialId: body.materialId || undefined,
    description: String(body.description || '').trim(),
    thumbnail: String(body.thumbnail || '').trim(),
    previewImages: compactStringArray(body.previewImages),
    fbrMaterial: {
      materialName: String(fbrMaterial.materialName || '').trim(),
      baseProperties,
      overrideProperties,
      properties,
      baseTextureMaps,
      overrideTextureMaps,
      textureMaps,
      textureTransform: {
        repeatX: clampNumber(textureTransform.repeatX, 1, 0.01, 100),
        repeatY: clampNumber(textureTransform.repeatY, 1, 0.01, 100),
        offsetX: clampNumber(textureTransform.offsetX, 0, -100, 100),
        offsetY: clampNumber(textureTransform.offsetY, 0, -100, 100),
        rotation: clampNumber(textureTransform.rotation, 0, -360, 360)
      }
    },
    studio: buildStudioPayload(body.studio || {}),
    ...(body.design2D !== undefined ? { design2D: buildDesign2DPayload(body.design2D || {}) } : {}),
    tags: compactStringArray(body.tags),
    isActive: body.isActive !== false,
    sortOrder: clampNumber(body.sortOrder, 0, 0, Number.MAX_SAFE_INTEGER)
  };
};

const assertReferences = async (payload: ReturnType<typeof buildModelProjectPayload>) => {
  if (!payload.name) {
    throw new AppError('Model project name is required', 400);
  }
  if (!payload.templateId) {
    throw new AppError('Template is required', 400);
  }

  const template = await Template.findById(payload.templateId).select('_id');
  if (!template) {
    throw new AppError('Template not found', 404);
  }

  if (payload.materialId) {
    const material = await Material.findById(payload.materialId).select('_id');
    if (!material) {
      throw new AppError('Material not found', 404);
    }
  }
};

router.get('/public', optionalAuth, async (req: AuthRequest, res, next) => {
  try {
    const {
      search,
      category,
      templateId,
      materialId,
      sortBy = 'sortOrder',
      order = 'asc',
      page = 1,
      limit = 20
    } = req.query;

    const isAdmin = req.user?.role === 'admin';
    const userPlan = req.user?.subscription?.plan || 'free';
    const pageNumber = clampNumber(page, 1, 1, Number.MAX_SAFE_INTEGER);
    const limitNumber = clampNumber(limit, 20, 1, 100);
    const skip = (pageNumber - 1) * limitNumber;
    const modelMatch: any = isAdmin ? {} : { isActive: true };
    const templateMatch: any = {};

    if (templateId) {
      if (!Types.ObjectId.isValid(String(templateId))) {
        res.json({
          modelProjects: [],
          total: 0,
          pagination: { page: pageNumber, limit: limitNumber, total: 0, pages: 0 }
        });
        return;
      }
      modelMatch.templateId = new Types.ObjectId(String(templateId));
    }

    if (materialId) {
      if (!Types.ObjectId.isValid(String(materialId))) {
        res.json({
          modelProjects: [],
          total: 0,
          pagination: { page: pageNumber, limit: limitNumber, total: 0, pages: 0 }
        });
        return;
      }
      modelMatch.materialId = new Types.ObjectId(String(materialId));
    }

    if (!isAdmin) {
      templateMatch['templateDoc.isActive'] = true;
      if (userPlan === 'free') {
        templateMatch['templateDoc.isPro'] = false;
      }
    }

    if (category) {
      templateMatch['templateDoc.category'] = String(category);
    }

    const pipeline: any[] = [
      { $match: modelMatch },
      {
        $lookup: {
          from: 'templates',
          localField: 'templateId',
          foreignField: '_id',
          as: 'templateDoc'
        }
      },
      { $unwind: '$templateDoc' }
    ];

    if (Object.keys(templateMatch).length) {
      pipeline.push({ $match: templateMatch });
    }

    if (search) {
      const searchRegex = new RegExp(String(search), 'i');
      pipeline.push({
        $match: {
          $or: [
            { name: searchRegex },
            { 'fbrMaterial.materialName': searchRegex },
            { tags: searchRegex },
            { 'templateDoc.name': searchRegex },
            { 'templateDoc.tags': searchRegex }
          ]
        }
      });
    }

    const sortFieldMap: Record<string, string> = {
      sortOrder: 'sortOrder',
      downloads: 'templateDoc.downloads',
      rating: 'templateDoc.rating',
      createdAt: 'createdAt',
      updatedAt: 'updatedAt',
      name: 'name'
    };
    const primarySortField = sortFieldMap[String(sortBy)] || 'sortOrder';
    const descendingByDefault = ['downloads', 'rating', 'createdAt', 'updatedAt'].includes(String(sortBy));
    const sortDirection = order === 'desc' || (req.query.order === undefined && descendingByDefault) ? -1 : 1;
    const sortOptions: Record<string, 1 | -1> = { [primarySortField]: sortDirection };
    if (primarySortField !== 'sortOrder') sortOptions.sortOrder = 1;
    if (primarySortField !== 'createdAt') sortOptions.createdAt = -1;

    const [result] = await ModelProject.aggregate([
      ...pipeline,
      {
        $facet: {
          data: [
            { $sort: sortOptions },
            { $skip: skip },
            { $limit: limitNumber },
            {
              $project: {
                __v: 0,
                'templateDoc.__v': 0
              }
            }
          ],
          meta: [{ $count: 'total' }]
        }
      }
    ]);

    const total = result?.meta?.[0]?.total || 0;
    const modelProjects = (result?.data || []).map((item: any) => {
      const { templateDoc, ...modelProject } = item;
      return {
        ...modelProject,
        slug: modelProject.slug || String(modelProject._id),
        templateId: templateDoc
      };
    });

    res.json({
      modelProjects,
      total,
      pagination: {
        page: pageNumber,
        limit: limitNumber,
        total,
        pages: Math.ceil(total / limitNumber)
      }
    });
  } catch (error) {
    next(error);
  }
});

router.get('/public/:slugOrId', optionalAuth, async (req: AuthRequest, res, next) => {
  try {
    const { slugOrId } = req.params;
    const isAdmin = req.user?.role === 'admin';
    const userPlan = req.user?.subscription?.plan || 'free';
    const modelMatch: any = Types.ObjectId.isValid(slugOrId)
      ? { $or: [{ _id: new Types.ObjectId(slugOrId) }, { slug: slugOrId }] }
      : { slug: slugOrId };

    if (!isAdmin) modelMatch.isActive = true;

    const modelProject = await ModelProject.findOne(modelMatch)
      .populate('templateId')
      .populate('materialId', 'name type thumbnail textureMaps pbrMaps properties')
      .select('-__v');

    if (!modelProject) {
      throw new AppError('Model project not found', 404);
    }

    const template = modelProject.templateId as any;
    if (!isAdmin && (!template?.isActive || (template?.isPro && userPlan === 'free'))) {
      throw new AppError('Model project not found', 404);
    }

    res.json({ modelProject });
  } catch (error) {
    next(error);
  }
});

router.get('/', authenticate, adminOnly, async (req: AuthRequest, res, next) => {
  try {
    const {
      search,
      templateId,
      materialId,
      isActive,
      sortBy = 'sortOrder',
      order = 'asc',
      page = 1,
      limit = 20
    } = req.query;

    const query: any = {};

    if (templateId) query.templateId = templateId;
    if (materialId) query.materialId = materialId;
    if (isActive !== undefined) query.isActive = isActive === 'true';
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { 'fbrMaterial.materialName': { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search as string, 'i')] } }
      ];
    }

    const sortOptions: any = {};
    sortOptions[sortBy as string] = order === 'desc' ? -1 : 1;
    const skip = (Number(page) - 1) * Number(limit);

    const [modelProjects, total] = await Promise.all([
      ModelProject.find(query)
        .sort(sortOptions)
        .skip(skip)
        .limit(Number(limit))
        .populate('templateId', 'name slug thumbnail category model3D pattern2D')
        .populate('materialId', 'name type thumbnail textureMaps pbrMaps properties')
        .select('-__v'),
      ModelProject.countDocuments(query)
    ]);

    res.json({
      modelProjects,
      total,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', authenticate, adminOnly, async (req: AuthRequest, res, next) => {
  try {
    const modelProject = await ModelProject.findById(req.params.id)
      .populate('templateId', 'name slug thumbnail category model3D pattern2D')
      .populate('materialId', 'name type thumbnail textureMaps pbrMaps properties')
      .select('-__v');

    if (!modelProject) {
      throw new AppError('Model project not found', 404);
    }

    res.json({ modelProject });
  } catch (error) {
    next(error);
  }
});

router.post('/', authenticate, adminOnly, async (req: AuthRequest, res, next) => {
  try {
    const payload = buildModelProjectPayload(req.body);
    await assertReferences(payload);
    payload.slug = await buildModelProjectSlug(payload.name, payload.slug);
    const modelProject = await ModelProject.create(payload);
    const populated = await ModelProject.findById(modelProject._id)
      .populate('templateId', 'name slug thumbnail category model3D pattern2D')
      .populate('materialId', 'name type thumbnail textureMaps pbrMaps properties')
      .select('-__v');

    res.status(201).json({ modelProject: populated || modelProject });
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', authenticate, adminOnly, async (req: AuthRequest, res, next) => {
  try {
    const bodyKeys = Object.keys(req.body || {});
    if (bodyKeys.length === 1 && bodyKeys[0] === 'isActive') {
      const modelProject = await ModelProject.findByIdAndUpdate(
        req.params.id,
        { $set: { isActive: req.body.isActive !== false } },
        { new: true, runValidators: true }
      )
        .populate('templateId', 'name slug thumbnail category model3D pattern2D')
        .populate('materialId', 'name type thumbnail textureMaps pbrMaps properties')
        .select('-__v');

      if (!modelProject) {
        throw new AppError('Model project not found', 404);
      }

      res.json({ modelProject });
      return;
    }

    const payload = buildModelProjectPayload(req.body);
    await assertReferences(payload);
    payload.slug = await buildModelProjectSlug(payload.name, payload.slug, req.params.id);
    const modelProject = await ModelProject.findByIdAndUpdate(
      req.params.id,
      { $set: payload },
      { new: true, runValidators: true }
    )
      .populate('templateId', 'name slug thumbnail category model3D pattern2D')
      .populate('materialId', 'name type thumbnail textureMaps pbrMaps properties')
      .select('-__v');

    if (!modelProject) {
      throw new AppError('Model project not found', 404);
    }

    res.json({ modelProject });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', authenticate, adminOnly, async (req: AuthRequest, res, next) => {
  try {
    const modelProject = await ModelProject.findByIdAndDelete(req.params.id);
    if (!modelProject) {
      throw new AppError('Model project not found', 404);
    }
    res.json({ message: 'Model project deleted' });
  } catch (error) {
    next(error);
  }
});

export default router;
