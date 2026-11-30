# dsh-palette

DeepSeek Harness 的轻量配色插件。没有花哨的主题特效，只提供多种多样的界面配色：105 款主题（57 款深色 + 48 款浅色），按经典、高饱和、柔和、复古与暖色分组；在设置页一行切换，自动跟随深色/浅色外观。配色持续更新中。

当前版本：0.9.0。源码仓库：<https://github.com/say007go/dsh-palette>。

## 设计原则

- 轻量：不引入额外运行时依赖，没有构建步骤；复用 DSH 原生设置控件。
- 简洁：除设置页新增一行“配色”外，不改变布局，不加入主题背景图、装饰性渐变或动效；只替换界面配色 token。
- 多样：105 款主题覆盖经典、高饱和、柔和、复古与暖色，按组浏览，深浅两套各自独立。
- 本地：不访问外部网络，不采集数据，不修改 DSH 安装目录；偏好只保存在本机。

## 功能

- 57 款深色、48 款浅色，共 105 款主题。
- 在“设置 → 通用 → 配色”中一行完成两套外观的主题选择。
- 选择立即应用，并在后台自动保存；保存失败时行内出现“重试”。
- 深色与浅色各自持久化，互不覆盖。
- 不接管 DSH 原生的“浅色 / 深色 / 跟随系统”外观设置，只提供两套外观各自的界面配色。
- 所有正文、状态、链接与 on-color 文本在 bg、bg1、bg2 上达到至少 4.5:1；dimmed 文本至少 3:1。

## 主题

深色（57）：Ayu Dark、Ayu Mirage、Catppuccin Mocha、Dracula、Everforest Dark、GitHub Dark、GitHub Dark Dimmed、GitHub Dark High Contrast、Gruvbox Dark Soft、Horizon、Kanagawa Dragon、Kanagawa Wave、Material Palenight、Night Owl、Nord、One Dark Pro、Rosé Pine、Rosé Pine Moon、Solarized Dark、Tokyo Night Moon、Tokyo Night Night、Tokyo Night Storm、Vitesse Dark、Andromeda、Aura、Cobalt2、Darcula、Monokai、Poimandres、Shades of Purple、SynthWave '84、Tomorrow Night、Oceanic Next、Seoul256、Iceberg Dark、Base16 Default Dark、Atelier Dune Dark、Atelier Lakeside Dark、Atelier Seaside Dark、Grayscale Dark、Nightfox、Duskfox、Zenburn、Base16 Ocean Dark、Base16 Eighties Dark、Catppuccin Macchiato、Catppuccin Frappe、Cyberpunk、Neon Noir、Vaporwave、Ultraviolet、Acid Pop、Synth City、Laser Lime、Cherry Bomb、Cyberdream、Sonokai。

浅色（48）：Alucard、Ayu Light、Catppuccin Latte、Everforest Light、GitHub Light、GitHub Light High Contrast、Gruvbox Light、Kanagawa Lotus、Material Lighter、Night Owl Light、Nord Light、One Light、Rosé Pine Dawn、Solarized Light、Tokyo Night Day、Vitesse Light、Bluloco Light、Fleet Light、Min Light、PaperColor Light、Quiet Light、Snazzy Light、Visual Studio Light、Xcode Light、Tomorrow、Oceanic Next Light、Seoul256 Light、Iceberg Light、Base16 Default Light、Atelier Dune Light、Atelier Lakeside Light、Atelier Seaside Light、Grayscale Light、Dayfox、Dawnfox、Zenburn Light、Base16 Ocean Light、Base16 Eighties Light、Peach Glow、Lilac Mist、Rosewater、Lavender Haze、Lime Fizz、Apricot Paper、Cherry Blossom、Cyberdream Light、Flexoki Light、Melange Light。

主题会持续补充。

## 来源与原创说明

- 公开主题：Ayu、Catppuccin、Dracula、Everforest、GitHub、Gruvbox、Kanagawa、Nightfox、Nord、One Dark、Rosé Pine、Solarized、Tokyo Night、Vitesse、Base16、Atelier、Zenburn 等来自 VS Code 社区、Base16、Nightfox 等项目。本插件以这些公开主题的色板为基础适配 DSH，不声称与上游逐项完全一致。
- 社区来源补充：
  - Cyberdream / Cyberdream Light：<https://github.com/scottmckendry/cyberdream.nvim>
  - Sonokai：<https://github.com/sainnhe/sonokai>
  - Flexoki Light：<https://github.com/kepano/flexoki>
  - Melange Light：<https://github.com/savq/melange-nvim>
- 原创补充：Cyberpunk、Neon Noir、Vaporwave、Ultraviolet、Acid Pop、Synth City、Laser Lime、Cherry Bomb，以及 Peach Glow、Lilac Mist、Rosewater、Lavender Haze、Lime Fizz、Apricot Paper、Cherry Blossom。它们不是任何上游项目的官方配色，也不是官方浅色版本；命名按实际色相与明度。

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

## 使用

1. 打开 设置 → 通用 → 配色。
2. 行内有两个下拉：“深色”和“浅色”，分别按“经典 / 高饱和 / 柔和 / 复古”和“经典 / 暖色 / 柔和 / 复古”分组；选择会立即保存。
3. 当前外观正好是这一侧时，界面同时立即变化；另一侧的选择会在切到对应外观时生效。
4. 行内显示“保存中…”“已保存”或“保存失败”。失败时点击“重试”重新提交当前两套选择。
5. DSH 原生的“浅色 / 深色 / 跟随系统”外观设置保持原样，插件不夺取这个开关。

## 已知限制

- 插件只覆盖界面配色 token；未覆盖的静态调色板、圆角、字体、阴影和渐变会回落到 DSH 默认主题。
- 当前外观是浅色时选择“深色”主题，界面不会立即变暗，只会在切到深色外观时生效。这是“各存一套”的预期行为。
- 公开主题以各自上游色板为基础整理，不保证与上游逐项完全一致。

## 许可

MIT，见 LICENSE。公开主题的名称与色板归各上游项目所有；原创主题由本项目维护。
