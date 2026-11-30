# dsh-palette

DeepSeek Harness 的轻量配色插件。没有花哨的主题特效，只提供多种多样的界面配色：105 款主题（57 款深色 + 48 款浅色），按经典、高饱和、柔和、复古与暖色分组；在设置页一行切换，自动跟随深色/浅色外观。

这是一个社区维护的第三方插件，不是 DeepSeek 官方产品。

当前版本：0.9.0。源码仓库：<https://github.com/say007go/dsh-palette>。

## 设计原则

- 轻量：不引入额外运行时依赖，没有构建步骤；复用 DSH 原生设置控件。
- 简洁：除设置页新增一行“配色”外，不改变布局，不加入主题背景图、装饰性渐变或动效；只替换界面配色 token。
- 多样：105 款主题覆盖经典、高饱和、柔和、复古与暖色，按组浏览，深浅两套各自独立。
- 本地：不访问外部网络，不采集数据，不修改 DSH 安装目录；偏好只保存在本机。

## 功能

- 57 款深色、48 款浅色，共 105 款主题。
- 深色与浅色不必成对；只有真实同源或观感接近的组合才记录配对，其余主题独立使用。
- 在“设置 → 通用 → 配色”中一行完成两套外观的主题选择。
- 选择立即应用，并在后台自动保存；保存失败时行内出现“重试”。
- 深色与浅色各自持久化，互不覆盖。
- 不接管 DSH 原生的“浅色 / 深色 / 跟随系统”外观设置，只提供两套外观各自的界面配色。
- 所有正文、状态、链接与 on-color 文本在 bg、bg1、bg2 上达到至少 4.5:1；dimmed 文本至少 3:1。

## 主题

深色（57）：Ayu Dark、Ayu Mirage、Catppuccin Mocha、Dracula、Everforest Dark、GitHub Dark、GitHub Dark Dimmed、GitHub Dark High Contrast、Gruvbox Dark Soft、Horizon、Kanagawa Dragon、Kanagawa Wave、Material Palenight、Night Owl、Nord、One Dark Pro、Rosé Pine、Rosé Pine Moon、Solarized Dark、Tokyo Night Moon、Tokyo Night Night、Tokyo Night Storm、Vitesse Dark、Andromeda、Aura、Cobalt2、Darcula、Monokai、Poimandres、Shades of Purple、SynthWave '84、Tomorrow Night、Oceanic Next、Seoul256、Iceberg Dark、Base16 Default Dark、Atelier Dune Dark、Atelier Lakeside Dark、Atelier Seaside Dark、Grayscale Dark、Nightfox、Duskfox、Zenburn、Base16 Ocean Dark、Base16 Eighties Dark、Catppuccin Macchiato、Catppuccin Frappe、Cyberpunk、Neon Noir、Vaporwave、Ultraviolet、Acid Pop、Synth City、Laser Lime、Cherry Bomb、Cyberdream、Sonokai。

浅色（48）：Alucard、Ayu Light、Catppuccin Latte、Everforest Light、GitHub Light、GitHub Light High Contrast、Gruvbox Light、Kanagawa Lotus、Material Lighter、Night Owl Light、Nord Light、One Light、Rosé Pine Dawn、Solarized Light、Tokyo Night Day、Vitesse Light、Bluloco Light、Fleet Light、Min Light、PaperColor Light、Quiet Light、Snazzy Light、Visual Studio Light、Xcode Light、Tomorrow、Oceanic Next Light、Seoul256 Light、Iceberg Light、Base16 Default Light、Atelier Dune Light、Atelier Lakeside Light、Atelier Seaside Light、Grayscale Light、Dayfox、Dawnfox、Zenburn Light、Base16 Ocean Light、Base16 Eighties Light、Peach Glow、Lilac Mist、Rosewater、Lavender Haze、Lime Fizz、Apricot Paper、Cherry Blossom、Cyberdream Light、Flexoki Light、Melange Light。

## 来源与原创说明

- 公开主题：Ayu、Catppuccin、Dracula、Everforest、GitHub、Gruvbox、Kanagawa、Nightfox、Nord、One Dark、Rosé Pine、Solarized、Tokyo Night、Vitesse、Base16、Atelier、Zenburn 等来自 VS Code 社区、Base16、Nightfox 等项目。插件以这些公开主题的色板为基础整理为 11 色基础板，再映射为 DSH token，不声称与上游逐项完全一致。
- 社区来源补充：
  - Cyberdream / Cyberdream Light：<https://github.com/scottmckendry/cyberdream.nvim>
  - Sonokai：<https://github.com/sainnhe/sonokai>
  - Flexoki Light：<https://github.com/kepano/flexoki>
  - Melange Light：<https://github.com/savq/melange-nvim>
- 原创补充：Cyberpunk、Neon Noir、Vaporwave、Ultraviolet、Acid Pop、Synth City、Laser Lime、Cherry Bomb，以及 Peach Glow、Lilac Mist、Rosewater、Lavender Haze、Lime Fizz、Apricot Paper、Cherry Blossom。它们不是任何上游项目的官方配色，也不是官方浅色版本；命名按实际色相与明度，id 中旧的 light 名称保留用于偏好兼容。

## 安装

要求：DeepSeek Harness（在 0.2.2-rc.5 上验证）。通过 CLI 安装需要 Node.js 18 及以上；桌面端使用内置运行时，无需单独安装 Node。

### 从 GitHub 获取

~~~bash
git clone https://github.com/say007go/dsh-palette.git
cd dsh-palette
dsh plugin --profile desktop add "link:$PWD"
~~~

`$PWD` 是当前目录的绝对路径；Windows 下正斜杠、反斜杠均可。使用其他 profile 时，把 `desktop` 换成对应的 profile 名称。

当前版本的 `dsh plugin add` 会写入 profile 依赖，并把 `dsh-palette` 登记到 `dsh.profile.bundles`。如果使用的 DSH 版本没有自动登记，请打开 Windows 用户目录或 `~` 下的 `.dsh/profiles/desktop/package.json`，确认 `dsh.profile.bundles` 中包含 `dsh-palette`；没有就追加到数组末尾。首次安装后重新打开 DSH。

### 分发说明

本仓库当前以 GitHub 源码 + 本地 link 的方式安装，不发布 npm 包。若需要 npm 分发，请使用带 scope 的名称，并同步修改 `package.json` 与插件 id。

## 从旧版升级

0.4.0 将包名、插件 id、设置行 id、HTTP 前缀、偏好目录和 localStorage key 从 `dsh-vscode-themes` / `vscode-themes` 改为 `dsh-palette`。

- 偏好文件：新路径为 `~/.dsh/storages/dsh-palette/settings.json`；新文件不存在时会读取旧路径 `~/.dsh/storages/vscode-themes/settings.json`。
- 浏览器缓存：新 key 为 `dsh.palette.preference`；读取到旧 key `dsh.vscode-themes.preference` 时会迁移一次。
- profile：把依赖和 `dsh.profile.bundles` 中的 `dsh-vscode-themes` 替换为 `dsh-palette`；旧的 link 路径若仍指向旧目录，也要同步改成新目录。
- 旧版和新版不要同时登记，否则两个客户端模块会同时注册设置行和 token 覆盖。

## 使用

1. 打开 设置 → 通用 → 配色。
2. 行内有两个下拉：“深色”和“浅色”，分别按“经典 / 高饱和 / 柔和 / 复古”和“经典 / 暖色 / 柔和 / 复古”分组；选择会立即保存。
3. 当前外观正好是这一侧时，界面同时立即变化；另一侧的选择会在切到对应外观时生效。
4. 行内显示“保存中…”“已保存”或“保存失败”。失败时点击“重试”重新提交当前两套选择。
5. DSH 原生的“浅色 / 深色 / 跟随系统”外观设置保持原样，插件不夺取这个开关。

## 实现

- 宿主半边在 `/dsh-palette` 前缀下提供 GET/POST `api/preference`，偏好保存在 `~/.dsh/storages/dsh-palette/settings.json`。
- 偏好 schema v3 只有 `darkThemeId` 与 `lightThemeId` 两个字段；写入使用同目录临时文件加 rename；请求体上限 8 KB；POST 做同源检查；未知错误只返回固定提示，不泄露本地路径。
- 浏览器半边把每套主题的 179 个 `--dsw-*` token 各算一份，组成 `{ token: { light, dark } }`，交给 `theme.overrideTokens("dsh-palette", ...)`；不注册新主题，也不调用 `theme.setTheme`。
- 覆盖 179 个变量：154 个 alias、22 个 specific、3 个效果类 token，涉及设置页、侧栏、输入框、消息气泡、Markdown、diff、JSON 树和遮罩等表面。
- 设置页复用原生 Menu 与 IconChevronDownOutlineRegular；平台模块不可用时退回带 optgroup 的原生 select。分组标题不可选。
- 配对是可选映射；没有映射的主题在旧版单主题迁移时回退到默认对侧主题。
- `ui-theme` 按当前 `active.colorScheme` 取 light 或 dark 值，再合并到当前主题；插件不监听 `matchMedia`，也不与原生外观偏好争夺控制权。
- 偏好写 localStorage 作为首屏缓存；启动时先应用缓存，再以宿主保存值为准；迟到的启动请求不会覆盖用户选择。

## 测试与验证

~~~bash
cd "path/to/dsh-palette"
node --test
~~~

当前 18 个用例全部通过：11 个客户端用例、7 个宿主用例。覆盖主题清单与顺序、深浅两组四类标签与不重不漏、菜单标签与分隔线、可选配对的有效性与无配对回退、偏好归一化、179 个 token 的完整性与双色 override、全部文本 token 的对比度、host v3 路由与迁移读取、同源与大小写校验、500 脱敏、原生 Menu 设置行渲染、自动保存与保存串行化、迟到 hydrate 和生命周期释放。

已在隔离的 DSH 0.2.2-rc.5 Web profile 中实际打开设置页：深色菜单 57 行、浅色菜单 48 行，包含“暖色”组；选择 Cyberdream / Cyberdream Light 后显示“已保存”，刷新后保持。桌面端与 Web 端共用同一设置页与客户端 bundle；本仓库没有单独截取桌面窗口。

发布前可检查打包内容：

~~~bash
npm pack --dry-run
~~~

## 目录

~~~text
dsh-palette/
  package.json            插件清单与 exports
  cordis.patch.yml        bundle patch，向宿主插件图插入 dsh-palette
  lib/index.js            宿主半边：偏好文件与 HTTP 路由
  client/client.js        浏览器半边：105 套主题、分组、token、override、设置行
  test/client.test.mjs    客户端测试（11 个用例）
  test/host.test.mjs      宿主路由与偏好读写测试（7 个用例）
  README.md               本文件
  LICENSE                 MIT
  icon.svg                插件图标
~~~

## 已知限制

- 应用自身约 450 个 `--dsw-*` 变量，本插件覆盖 179 个；未覆盖的主要是静态调色板、圆角、字体、阴影和渐变，会回落到 DSH 默认主题。
- 当前外观是浅色时选择“深色”主题，界面不会立即变暗，只会在切到深色外观时生效。这是“各存一套”的预期行为。
- 公开主题以各自上游色板为基础整理，不保证与上游逐项完全一致。

## 许可

MIT，见 LICENSE。公开主题的名称与色板归各上游项目所有；原创主题由本项目维护。本项目是社区插件，与 DeepSeek 无隶属关系。
