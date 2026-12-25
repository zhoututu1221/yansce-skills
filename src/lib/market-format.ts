import { z } from 'zod';
import { parseDocument } from 'yaml';

// Preserve metadata for disabled entries without interpreting a newer format.
export const clientCatalogSchema = (current: string) =>
  z.preprocess((raw) => {
    if (!raw || typeof raw !== 'object' || !('entries' in raw) || !Array.isArray(raw.entries))
      return raw;
    return {
      ...raw,
      entries: raw.entries.map((entry) => {
        const min = version.safeParse(entry?.minAppVersion);
        return min.success && compareVersions(current, min.data) < 0
          ? { ...entry, presets: [], yansce: undefined }
          : entry;
      }),
    };
  }, catalogSchema);

export type MarketKind = 'plugins' | 'skills';
export type Channel = 'official' | 'community';
export type PackageFiles = Record<string, string>;

const id = z
  .string()
  .regex(/^[a-z0-9][a-z0-9._-]{0,63}$/)
  .refine((s) => !s.includes('..') && !s.endsWith('.'));
const version = z
  .string()
  .regex(/^(0|[1-9]\d{0,7})\.(0|[1-9]\d{0,7})\.(0|[1-9]\d{0,7})$/, '请使用 x.y.z 版本号');
const title = z.string().trim().min(1).max(100);
const tags = z.array(z.string().trim().min(1).max(30)).max(24);
const reserved = /^(con|prn|aux|nul|com[0-9]|lpt[0-9])(\.|$)/i;
export const filePath = z
  .string()
  .min(1)
  .max(180)
  .refine(
    (path) =>
      path.split('/').length <= 8 &&
      path
        .split('/')
        .every(
          (part) =>
            /^[\p{L}\p{N}_-][\p{L}\p{N}_. -]*$/u.test(part) &&
            !/[. ]$/.test(part) &&
            !reserved.test(part),
        ),
    '文件路径无效',
  );

export function compareVersions(a: string, b: string) {
  const left = version.parse(a).split('.').map(Number);
  const right = version.parse(b).split('.').map(Number);
  return left[0] - right[0] || left[1] - right[1] || left[2] - right[2];
}

const brief = z.object({
  id: title,
  name: title,
  platform: title,
  platformName: title,
  kind: z.enum(['text', 'image', 'video', 'audio']),
  model: z.string(),
  summary: z.string(),
  extraModels: z.array(z.string()),
  supportsModelList: z.boolean(),
  supportsCustomModel: z.boolean(),
});

const metadata = {
  id,
  name: title,
  version,
  description: z.string().max(1024),
  author: z.string().max(128),
  tags,
  minAppVersion: version.default('0.1.1'),
  changelog: z.string().max(2000).default(''),
};

const jsPath = filePath.refine((p) => /\.(js|mjs)$/.test(p), '入口文件必须是 .js 或 .mjs');
const cssPath = filePath.refine((p) => p.endsWith('.css'), '样式文件必须是 .css');

const manifestSchema = z.object({
  ...metadata,
  manifestVersion: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  category: title.default('provider'),
  main: jsPath.optional(),
  styles: z
    .array(cssPath)
    .max(16)
    .refine((list) => new Set(list).size === list.length, '样式文件重复')
    .default([]),
  assets: z
    .array(filePath)
    .max(64)
    .refine((list) => new Set(list).size === list.length, '资源文件重复')
    .default([]),
  contributes: z
    .strictObject({
      providerPresets: z.array(filePath).default([]),
    })
    .default({ providerPresets: [] }),
});

const presetSchema = z.looseObject({
  id: title,
  name: title,
  platform: title,
  platformName: title,
  config: z.looseObject({
    kind: brief.shape.kind,
    protocol: title,
    model: z.string().optional(),
    baseUrl: z.string(),
  }),
  summary: z.string().optional(),
  modelOptions: z.array(z.looseObject({ id: z.string(), name: z.string() })).optional(),
  keyUrl: z.string().regex(/^https?:\/\//),
  helpUrl: z.string().regex(/^https?:\/\//),
  localModel: z.boolean().optional(),
  checkModel: z.boolean(),
  checkPath: z.string(),
  modelList: z.looseObject({ path: z.string(), prefixes: z.array(z.string()) }).optional(),
});

// This file also runs standalone in the GitHub market validator.
export const stages = {
  writing: '剧本创作',
  resources: '提取设定',
  breakdown: '拆分镜头',
  storyboard: '分镜优化',
  image: '图片生成',
  video: '视频生成',
} as const;
export type SkillStage = keyof typeof stages;
export const stageKeys = Object.keys(stages) as SkillStage[];
export const skillTasks = {
  write: ['writing', '创作剧本'],
  continue: ['writing', '续写剧情'],
  rewrite: ['writing', '改写润色'],
  resources: ['resources', '提取设定'],
  breakdown: ['breakdown', '拆分镜头'],
  'storyboard.polish': ['storyboard', '润色分镜'],
  'storyboard.single': ['storyboard', '单镜优化'],
  'storyboard.camera': ['storyboard', '设计运镜'],
  'storyboard.split': ['storyboard', '细拆镜头'],
  'storyboard.review': ['storyboard', '连续性检查'],
  'storyboard.image': ['storyboard', '图片提示词'],
  'storyboard.video': ['storyboard', '视频提示词'],
  image: ['image', '图片生成'],
  video: ['video', '视频生成'],
} as const satisfies Record<string, readonly [SkillStage, string]>;
export type SkillTask = keyof typeof skillTasks;
export const taskKeys = Object.keys(skillTasks) as SkillTask[];
const unique = (values: string[]) => new Set(values).size === values.length;
const usageSchema = z
  .strictObject({
    stages: z.array(z.enum(stageKeys)).min(1).refine(unique, '适用场景重复'),
    tasks: z.array(z.enum(taskKeys)).min(1).refine(unique, '适用任务重复').optional(),
    type: z.enum(['ability', 'style', 'review', 'adapter']).optional(),
  })
  .refine(({ stages, tasks }) => {
    if (!tasks) return true;
    const covered = new Set(tasks.map((task) => skillTasks[task][0]));
    return stages.length === covered.size && stages.every((stage) => covered.has(stage));
  }, 'tasks 必须且只能覆盖 stages 中声明的场景');
export type SkillUsageSpec = z.infer<typeof usageSchema>;

const declarations = z.object({
  ...metadata,
  id: filePath.refine((p) => !p.includes('/')),
  category: title,
  channel: z.enum(['official', 'community']),
  presets: z.array(brief),
  hasMain: z.boolean().default(false),
  main: jsPath.optional(),
  styles: z.array(cssPath).default([]),
  yansce: usageSchema.optional(),
  files: z
    .record(filePath, z.string().regex(/^[a-f0-9]{64}$/))
    .refine((f) => Object.keys(f).length > 0 && Object.keys(f).length <= 64),
});
export type MarketEntry = z.infer<typeof declarations>;

export const catalogSchema = z
  .object({
    schemaVersion: z.literal(1),
    kind: z.enum(['plugins', 'skills']),
    entries: z.array(declarations).max(2000),
  })
  .refine((c) => new Set(c.entries.map((e) => e.id)).size === c.entries.length, '市场中有重复标识');

export function normalizeFile(text: string) {
  return text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
}

export async function fingerprint(text: string) {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(normalizeFile(text)));
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, '0')).join('');
}

export function validateFiles(files: PackageFiles) {
  const keys = Object.keys(files);
  if (
    keys.length > 64 ||
    !keys.length ||
    new Set(keys.map((k) => k.toLowerCase())).size !== keys.length
  )
    throw new Error('包内文件数量无效或存在重名文件（最多 64 个）');
  let size = 0;
  for (const [path, content] of Object.entries(files)) {
    filePath.parse(path);
    size += new TextEncoder().encode(content).length;
    if (typeof content !== 'string' || content.includes('\0') || size > 4 * 1024 * 1024)
      throw new Error('仅支持总计 4 MB 以内的 UTF-8 文本包');
  }
}

export const skillName = z
  .string()
  .min(1)
  .max(64)
  .regex(
    /^[\p{Ll}\p{Lo}\p{Nd}]+(-[\p{Ll}\p{Lo}\p{Nd}]+)*$/u,
    '技能标识需使用小写字母、数字或单个连字符',
  );
const headerSchema = z.object({
  name: skillName,
  description: z.string().trim().min(1).max(1024),
  compatibility: z.string().max(500).optional(),
  metadata: z.record(z.string(), z.unknown()).default({}),
  'allowed-tools': z.unknown().optional(),
});

export function parseSkill(files: PackageFiles) {
  validateFiles(files);
  const raw = normalizeFile(files['SKILL.md'] ?? '');
  const match = /^---[ \t]*\n([\s\S]{1,16384}?)\n---[ \t]*\n([\s\S]*)$/.exec(raw);
  if (!match || !match[2].trim()) throw new Error('SKILL.md 需要 YAML 文件头和技能正文');
  const doc = parseDocument(match[1], { schema: 'core', uniqueKeys: true });
  if (doc.errors.length || doc.warnings.length)
    throw new Error('SKILL.md 的 YAML 文件头有误，请检查缩进和字段');
  const parsed = headerSchema.safeParse(doc.toJS({ maxAliasCount: 0 }));
  if (!parsed.success)
    throw new Error('请检查技能标识 name 和简介 description，' + parsed.error.issues[0].message);
  const { name, description, metadata: m, compatibility } = parsed.data;
  const usage = usageSchema.optional().safeParse(m.yansce);
  if (!usage.success)
    throw new Error('技能 metadata.yansce 适用场景声明无效：' + usage.error.issues[0].message);
  const prop = (key: string, fallback = '') =>
    typeof m[key] === 'string' ? (m[key] as string) : fallback;
  const refs = Object.keys(files)
    .filter((p) => /^(references|assets)\/.+\.(md|txt|json|csv|ya?ml)$/i.test(p))
    .sort();
  const warnings: string[] = [];
  if (Object.keys(files).some((p) => p.startsWith('scripts/')) || parsed.data['allowed-tools'])
    warnings.push('脚本和外部工具不会执行，依赖这些能力的步骤可能无法完成。');
  if (compatibility) warnings.push('环境要求：' + compatibility);
  const revision = version.safeParse(prop('version', '1.0.0'));
  if (!revision.success) warnings.push('外部技能的版本并非三段式，本地按 1.0.0 管理。');
  return {
    id: name,
    name: title.parse(prop('display-name', name)),
    description,
    author: prop('author'),
    version: revision.success ? revision.data : '1.0.0',
    minAppVersion: version.parse(prop('min-app-version', '0.1.1')),
    changelog: prop('changelog'),
    ...(usage.data && { yansce: usage.data }),
    tags: tags.parse(
      prop('tags')
        .split(/[,，]/)
        .map((t) => t.trim())
        .filter(Boolean),
    ),
    body: match[2].trim(),
    warnings,
    refs,
  };
}

export function parsePlugin(files: PackageFiles) {
  validateFiles(files);
  const manifest = manifestSchema.parse(JSON.parse(files['manifest.json']));
  const { providerPresets } = manifest.contributes;
  const hasMain = Boolean(manifest.main);
  if (!hasMain && !providerPresets.length) {
    throw new Error('插件必须声明 main 入口脚本或服务预设 providerPresets');
  }
  if (!hasMain && (manifest.styles.length || manifest.assets.length)) {
    throw new Error('声明 styles 或 assets 时必须同时提供 main 入口');
  }
  if (manifest.main) {
    const code = files[manifest.main];
    if (!code?.trim() || new TextEncoder().encode(code).length > 2 * 1024 * 1024) {
      throw new Error('插件入口脚本缺失或超出 2 MB 限制：' + manifest.main);
    }
  }
  for (const style of manifest.styles) {
    if (!Object.hasOwn(files, style)) throw new Error('缺少声明的样式文件：' + style);
  }
  for (const asset of manifest.assets) {
    if (!Object.hasOwn(files, asset)) throw new Error('缺少声明的资源文件：' + asset);
  }
  const presets = providerPresets.flatMap((path) => {
    const raw = JSON.parse(files[path]);
    return z
      .array(presetSchema)
      .min(1)
      .parse(Array.isArray(raw) ? raw : [raw]);
  });
  if (new Set(presets.map((p) => p.id)).size !== presets.length)
    throw new Error('服务预设 ID 重复');
  const briefs = presets.map((p) => {
    const { kind, protocol, model } = p.config;
    if (!model && !p.localModel) throw new Error('缺少模型 ID');
    const chat = kind === 'text' && protocol === 'chat';
    return {
      id: p.id,
      name: p.name,
      platform: p.platform,
      platformName: p.platformName,
      kind,
      model: model ?? '',
      summary: p.summary ?? '',
      extraModels: (p.modelOptions ?? []).map((m) => m.name || m.id),
      supportsModelList: !!p.modelList?.path || (chat && !!p.checkModel && !!p.checkPath),
      supportsCustomModel:
        chat || (protocol === 'http' && ['image', 'video', 'audio'].includes(kind)),
    };
  });
  return { manifest, presets, briefs };
}

export async function describePackage(
  kind: MarketKind,
  channel: Channel,
  files: PackageFiles,
): Promise<MarketEntry> {
  validateFiles(files);
  const hashes: Record<string, string> = {};
  for (const key of Object.keys(files).sort()) hashes[key] = await fingerprint(files[key]);
  const info =
    kind === 'skills'
      ? { ...parseSkill(files), category: 'skill', presets: [], hasMain: false, styles: [] }
      : (() => {
          const { manifest, briefs } = parsePlugin(files);
          return {
            ...manifest,
            presets: briefs,
            hasMain: Boolean(manifest.main),
            main: manifest.main,
            styles: manifest.styles,
          };
        })();
  const cleanTags = info.tags.filter((tag) => !['官方', '社区'].includes(tag.trim()));
  if ('warnings' in info && info.warnings.some((w) => w.startsWith('外部技能的版本')))
    throw new Error('市场版本必须是 x.y.z');
  return declarations.parse({ ...info, tags: cleanTags, channel, files: hashes });
}
