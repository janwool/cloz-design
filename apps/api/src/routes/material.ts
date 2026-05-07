import { Router } from 'express';
import { Material } from '../models/Material';
import { AppError } from '../middleware/errorHandler';
import { authenticate, optionalAuth, AuthRequest, adminOnly } from '../middleware/auth';

const router = Router();

const clampNumber = (value: unknown, fallback: number, min: number, max: number) => {
  const next = Number(value);
  if (!Number.isFinite(next)) return fallback;
  return Math.min(max, Math.max(min, next));
};

const buildMaterialPayload = (body: Record<string, any>) => {
  const textureMaps = {
    DIFF: body?.textureMaps?.DIFF || body?.textureMaps?.diff || '',
    BUMP: body?.textureMaps?.BUMP || body?.textureMaps?.bump || '',
    NM: body?.textureMaps?.NM || body?.textureMaps?.nm || '',
    SPEC: body?.textureMaps?.SPEC || body?.textureMaps?.spec || ''
  };
  const inputProperties = body?.properties || {};
  const transparency = clampNumber(inputProperties.transparency, 0, 0, 1);
  const opacity = clampNumber(inputProperties.opacity, 1 - transparency, 0, 1);
  const properties = {
    baseColor: String(inputProperties.baseColor || '#ffffff').trim() || '#ffffff',
    roughness: clampNumber(inputProperties.roughness, 0.82, 0, 1),
    metalness: clampNumber(inputProperties.metalness ?? inputProperties.metallic, 0, 0, 1),
    specularIntensity: clampNumber(inputProperties.specularIntensity, 0.22, 0, 1),
    drape: clampNumber(inputProperties.drape, 0.5, 0, 1),
    sheen: clampNumber(inputProperties.sheen, 0.5, 0, 1),
    sheenRoughness: clampNumber(inputProperties.sheenRoughness, 0.72, 0, 1),
    thickness: clampNumber(inputProperties.thickness, 0.5, 0, 1),
    stretch: clampNumber(inputProperties.stretch, 0, 0, 1),
    transparency,
    opacity,
    clearcoat: clampNumber(inputProperties.clearcoat, 0, 0, 1),
    clearcoatRoughness: clampNumber(inputProperties.clearcoatRoughness, 0.45, 0, 1),
    normalScale: clampNumber(inputProperties.normalScale, 0.25, 0, 3),
    bumpScale: clampNumber(inputProperties.bumpScale, 0.025, 0, 3),
    displacementScale: clampNumber(inputProperties.displacementScale, 0, 0, 3),
    aoIntensity: clampNumber(inputProperties.aoIntensity, 0.55, 0, 3),
    transmission: clampNumber(inputProperties.transmission, 0, 0, 1),
    envMapIntensity: clampNumber(inputProperties.envMapIntensity, 1, 0, 3)
  };

  return {
    ...body,
    textureMaps,
    properties,
    pbrMaps: {
      ...(body?.pbrMaps || {}),
      albedo: textureMaps.DIFF || '',
      normal: textureMaps.NM || '',
      roughness: textureMaps.SPEC || '',
      displacement: textureMaps.BUMP || ''
    }
  };
};

router.get('/', optionalAuth, async (req: AuthRequest, res, next) => {
  try {
    const {
      type,
      search,
      isPro,
      sortBy = 'sortOrder',
      order = 'asc',
      page = 1,
      limit = 50
    } = req.query;

    const query: any = { isActive: true };

    if (type) query.type = type;
    if (isPro !== undefined) query.isPro = isPro === 'true';
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search as string, 'i')] } }
      ];
    }

    const sortOptions: any = {};
    sortOptions[sortBy as string] = order === 'desc' ? -1 : 1;

    const skip = (Number(page) - 1) * Number(limit);

    const [materials, total] = await Promise.all([
      Material.find(query)
        .sort(sortOptions)
        .skip(skip)
        .limit(Number(limit))
        .select('-__v'),
      Material.countDocuments(query)
    ]);

    res.json({
      materials,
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

router.get('/types', async (req, res, next) => {
  try {
    const types = await Material.distinct('type', { isActive: true });
    res.json({ types });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', optionalAuth, async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;

    const material = await Material.findById(id);

    if (!material) {
      throw new AppError('Material not found', 404);
    }

    res.json({ material });
  } catch (error) {
    next(error);
  }
});

router.post('/', authenticate, adminOnly, async (req: AuthRequest, res, next) => {
  try {
    const material = await Material.create(buildMaterialPayload(req.body));
    res.status(201).json({ material });
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', authenticate, adminOnly, async (req: AuthRequest, res, next) => {
  try {
    const material = await Material.findByIdAndUpdate(
      req.params.id,
      buildMaterialPayload(req.body),
      { new: true, runValidators: true }
    ).select('-__v');

    if (!material) {
      throw new AppError('Material not found', 404);
    }

    res.json({ material });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', authenticate, adminOnly, async (req: AuthRequest, res, next) => {
  try {
    const material = await Material.findByIdAndDelete(req.params.id);
    if (!material) {
      throw new AppError('Material not found', 404);
    }
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

export default router;
