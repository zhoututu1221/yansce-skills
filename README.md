# 言戏 · Skill 技能

言戏的视频创作技能库。全新安装时没有预装技能。打开顶栏「Skill 技能」，联网查看市场，点开需要的技能再安装。进入对应任务，在输入框打 `/` 搜索技能名，选中后继续写要求。要长期使用，可以在「自动使用」里绑定环节。

## 先看你卡在哪一步

| 你想解决的问题 | 安装哪个技能 | 在哪里用 | 练习 |
| --- | --- | --- | --- |
| 每句台词都被切一刀，或者一个镜头挤了太多事 | [剧情拆镜](official/beat-to-shots/SKILL.md) | 剧本助手 → 拆分镜头，或分镜优化 → 细拆镜头 | [延迟揭示与跨镜对白](official/beat-to-shots/examples/practice.md) |
| 上镜还在左手，下镜却换到了右手 | [连戏诊断](official/cut-continuity/SKILL.md) | 分镜优化 → 连续性检查出报告，润色分镜出修复稿 | [定位穿帮，排除误报](official/cut-continuity/examples/practice.md) |
| 同一镜写不出机位、静帧和视频的区别 | [镜头调度](official/shot-direction/SKILL.md) | 分镜优化 → 设计运镜、图片提示词或视频提示词 | [一张照片，三种交付](official/shot-direction/examples/practice.md) |
| 图里动作已经做完，没给视频留起点 | [首帧构图](official/first-frame/SKILL.md) | 分镜表或图片生成框 → 生成分镜图 | [递杯、遮挡与多图参考](official/first-frame/examples/practice.md) |
| 视频重复起步、物品换手时漂移、镜尾突然复位 | [动作接力](official/motion-handoff/SKILL.md) | 分镜表或视频生成框 → 生成视频 | [手部交接、连续跑动与首尾帧](official/motion-handoff/examples/practice.md) |

### 第一次试用

先试同一镜从图到视频。安装「首帧构图」和「动作接力」。在分镜表写下这段话，设为 5 秒。

> 固定机位，左边的人托着一杯水，右边的人伸手，掌心还差半掌才碰到杯底。左边的人把杯子送到对方掌心，等对方托稳才松开，手向左下方退开。

1. 在这一镜输入 `/`，依次选中两个技能。选中只会把技能放入输入框。正常点击「生成分镜图」，预览中应只有「首帧构图」。检查起点是否仍有空隙，杯子是否只有一个。
2. 采用合适的图。使用支持图生视频的模型，在生成设置里确认首帧已随请求提供。点击「生成视频」，预览中应只有「动作接力」。观察承重转移是否先于松手，以及杯子到末尾有没有回到原位。
3. 如果原始描述本身矛盾，先在「分镜优化」用「镜头调度」整理对应提示词。若素材已清楚，直接使用原文即可。技能本身不会上传参考图、增加镜头时长或替代模型能力。

已安装的旧技能和个人副本保留在原设备，不会被新包覆盖。新版使用全新标识，按需安装并重新选择自动使用环节即可。此前的作品引用请先确认再移除旧技能。

### 编写方式与参考

三个文本技能含随请求发送的判断示例或选型表。两个直接生成技能只发送画面或动作指令。每个包的 `examples/practice.md` 在技能详情的「使用示例」中单独展示练习、反例和验收方法，不会把例子里的人物、对白和物件加入模型请求。

工作流设计参考了 [ByteDance 的多模态提示词技能](https://github.com/bytedance/agentkit-samples/blob/main/skills/byted-sol-seedance-prompt/SKILL.md) 中的参考素材分工、[Scenario 的连续分镜技能](https://github.com/scenario-labs/skills/blob/main/skills/scenario-seedance-storyboard/SKILL.md) 中的跨段姿态衔接、[fal 社区的叙事技能](https://github.com/fal-ai-community/skills/blob/main/skills/storytelling/SKILL.md) 中的角色与场景一致性，以及 [AI 短剧分镜提示词技能](https://github.com/oiuv/ai-short-drama/blob/main/skills/drama-shot-prompt/SKILL.md) 中的对白节奏。本文的指令与案例按言戏的任务格式重新编写，不依赖这些项目的脚本或接口。

## 分镜工作台

在分镜表提示词中，输入 `@` 引用资源，输入 `/` 搜索图片或视频生成技能。选中后可继续写正文或插入其他技能。技能的标识和位置随镜头单独保存，不占正文字数。无论插入在哪个位置，技能都作用于本镜完整提示词。删除技能即可移除本镜引用。

生成图片、视频或快捷生成时，系统会按生成类型筛选已启用的技能，并与生成框中的技能去重。仅支持视频的技能不会发给图片模型。批量生成逐镜应用，合并视频时按各镜时间段标注作用范围。生成框中的技能适用于整个任务，不会反写到分镜。停用或卸载的引用会显示「不可用」，不会发送。

「拆分镜头」用于从剧本生成分镜。「分镜优化」用于处理已有镜头，两处可独立绑定技能。在分镜表勾选一个或多个镜头，打开「分镜优化」，选择任务、文本模型和本次技能。相邻镜头随请求发送以便检查衔接。连续性检查只生成报告，其他任务预览后手动应用。可从分镜优化记录或任务页重新打开结果。

细拆会等分原时长，首镜保留原有素材和备注。图片和视频提示词单独保存，生成时可选「使用此前保存的提示词」。未安装技能时也能使用基础操作。

## 适用场景与调用

安装并启用技能后，在创作要求或补充要求框输入 `/`，接着输入技能名、标识或标签。按 ↑ ↓ 选择，回车、Tab 或点击候选项会在光标处插入技能，按 Esc 取消。继续输入 `/` 可组合多个技能。快捷键和搜索词不会随选中的技能发送。

剧本助手中先选择创作、续写、改写、提取或拆镜。分镜优化中先选择具体操作。输入框只列出适合当前任务的技能，默认绑定也会显示在输入框内。可在技能后按退格或拖选后删除。默认设置在技能库的「自动使用」中管理。组合多个创作风格时会提示可能的冲突。

作者在 `SKILL.md` 文件头的 `metadata.yansce` 中声明适用场景，市场构建时同步至索引。导入、创建副本和导出时保留声明。全局和作品的自动使用设置只保存在用户本地。旧版文件没有声明时按通用技能处理，更新到新版后以新声明为准。

```yaml
---
name: continuity-check
description: 检查分镜的运动方向和视线。
metadata:
  display-name: 连戏检查
  author: your-github-name
  version: 1.0.0
  yansce:
    stages: [breakdown, storyboard]
    tasks: [breakdown, storyboard.review]
    type: review
---

根据相邻镜头的结束和起始动作检查方向变化，保留原有剧情。
```

| 场景 | stages | 可选的 tasks |
| --- | --- | --- |
| 剧本创作 | `writing` | `write`、`continue`、`rewrite` |
| 提取设定 | `resources` | `resources` |
| 拆分镜头 | `breakdown` | `breakdown` |
| 分镜优化 | `storyboard` | `storyboard.polish`、`storyboard.camera`、`storyboard.split`、`storyboard.review`、`storyboard.image`、`storyboard.video` |
| 图片生成 | `image` | `image` |
| 视频生成 | `video` | `video` |

- 声明 `yansce` 时必须提供非空的 `stages`。省略 `tasks` 表示所选场景下所有任务均可使用。填写时只允许列出的任务，且每个声明的场景至少对应一项任务。
- 分镜表的 `/` 菜单列出支持 `image` 或 `video` 的技能。两者都适用时可填写 `stages: [image, video]`。旧版 `storyboard.single` 仅用于兼容旧记录，不会将文本技能自动发送给图片或视频模型。
- `storyboard.image` 和 `storyboard.video` 使用文本模型编写提示词。直接向图像或视频模型发送的技能使用 `image` 和 `video`。
- `type` 可省略，可选 `ability`（专业能力）、`style`（创作风格）、`review`（质量检查）、`adapter`（模型适配）。标签仅用于检索和分类。
- 修改已发布技能时递增版本，运行市场构建和校验，将技能目录和 `catalog.json` 一起提交。已安装用户需手动更新。

## 制作技能

复制 [模板](templates/scene-review/SKILL.md)，使用 [Agent Skills 文件格式](https://agentskills.io/specification)。每项技能至少有一个 `SKILL.md`，以 YAML 文件头和 Markdown 正文构成。文件头中的 name 要和文件夹名一致，description 描述实际适用场景。市场投稿需在 metadata 填写 author 和三段式 version，其他元数据为选填。

| 内容 | 处理方式 |
| --- | --- |
| `metadata.display-name` | 在界面展示的名称 |
| `metadata.tags` | 逗号分隔的标签 |
| `metadata.min-app-version`、`metadata.changelog` | 最低客户端版本、更新说明 |
| `references/`、`assets/` | md、txt、json、csv、yaml、yml 文本会随正文一起发送 |
| `examples/` | 可随包分发的练习，仅供读者查阅，不拼入模型请求 |
| `compatibility` | 展示运行环境要求 |
| `scripts/`、`allowed-tools` | 只提示依赖，不执行脚本或授予权限 |

调用或绑定后，指令和资料会进入模型请求并记录在任务提示词中，请先核对内容。多项技能总计不超过 24000 字。当前只支持文本能力，不支持二进制资源。依赖外部工具的技能即使能导入，相关步骤也无法运行。

桌面端可导入单个 SKILL.md、目录或 ZIP（支持一层外包装目录），导出 ZIP 会保留原文件和文本资料。浏览器预览仅导入或导出单个 SKILL.md 文件。通过「创建副本」修改市场技能，可以独立保留本地定制。技能不会作为扩展插件安装。

## 提交社区作品

1. Fork 本仓库，将作品放在 `community/<标识>/`，每个目录只放一个作品。请使用唯一且稳定的标识，后续更新保持原路径并递增版本。
2. 只提交你有权公开的文件。请勿提交密钥、个人数据、打包产物或第三方私有素材。只接受 UTF-8 文本文件，单包最多 64 个文件、合计 2 MB。文件名使用字母、数字、下划线和短横线。
3. 使用 Node.js 24.12 或以上的 24.x 版本，在仓库根目录运行以下命令。

```sh
npm install --ignore-scripts
npm run build
npm test
```

4. 一并提交自己的目录和生成的 `catalog.json`，向 main 发起 PR。描述使用场景、输入输出、权限和测试步骤。校验包含目录结构、标识冲突、版本、文件摘要与索引一致性，不会执行投稿代码。
5. 维护者复核来源、权限、更新者身份和内容后合并。自动校验通过不会自动上架。合并后客户端刷新市场可见，镜像可能有缓存延迟。

## 分发规则

客户端从 GitHub main 分支读取索引，按需下载文件，也可切换 jsDelivr 镜像。每个文件按 UTF-8 文本去除 BOM、将 CRLF 转成 LF 后计算 SHA-256。下载时会核对每个文件与索引声明，失败时保留已安装版本。摘要用于检查完整性，仓库及所选下载源仍是信任边界。

官方或社区身份由所在目录决定。社区作者不得修改 `official/`、校验脚本、工作流或他人的投稿。市场版本使用 `主版本.次版本.修订号`。旧版客户端不认识的新能力请通过最低客户端版本声明。安装更新需用户主动确认，客户端保留一个历史版本供回退。
