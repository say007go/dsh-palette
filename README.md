# dsh-palette

DSH 配色插件：内置 105 款精选主题（57 款深色 + 48 款浅色），主题来自 VS Code 社区、Base16、Nightfox、Neovim 社区等公开配色，并包含少量 dsh-palette 原创的高饱和与暖色主题。深色按“经典 / 高饱和 / 柔和 / 复古”显示，浅色按“经典 / 暖色 / 柔和 / 复古”显示。设置页同时保留“深色”“浅色”两个主题选择；界面当前处于哪种外观，就自动采用对应的一套。切换 DSH 原生外观或系统深浅色时自动跟随，不需要保存，也不需要重启 DSH。

当前版本：0.9.0。源码仓库：<https://github.com/say007go/dsh-palette>。

## 功能

- 57 款深色、48 款浅色，共 105 款主题。
- 深色与浅色不必成对；只有真实同源或观感接近的组合才记录配对，其余主题独立使用。
- 在“设置 → 通用 → 配色”中一行完成两套外观的主题选择。
- 选择立即应用，并在后台自动保存；保存失败时行内出现“重试”。
- 深色与浅色各自持久化，互不覆盖。
- 不接管 DSH 原生的“浅色 / 深色 / 跟随系统”外观设置，只提供两套外观各自的界面配色。
- 只修改界面 token，不联网、不采集数据、不修改 DSH 安装目录。

## 主题

深色（57）：Ayu Dark、Ayu Mirage、Catppuccin Mocha、Dracula、Everforest Dark、GitHub Dark、GitHub Dark Dimmed、GitHub Dark High Contrast、Gruvbox Dark Soft、Horizon、Kanagawa Dragon、Kanagawa Wave、Material Palenight、Night Owl、Nord、One Dark Pro、Rosé Pine、Rosé Pine Moon、Solarized Dark、Tokyo Night Moon、Tokyo Night Night、Tokyo Night Storm、Vitesse Dark、Andromeda、Aura、Cobalt2、Darcula、Monokai、Poimandres、Shades of Purple、SynthWave '84、Tomorrow Night、Oceanic Next、Seoul256、Iceberg Dark、Base16 Default Dark、Atelier Dune Dark、Atelier Lakeside Dark、Atelier Seaside Dark、Grayscale Dark、Nightfox、Duskfox、Zenburn、Base16 Ocean Dark、Base16 Eighties Dark、Catppuccin Macchiato、Catppuccin Frappe、Cyberpunk、Neon Noir、Vaporwave、Ultraviolet、Acid Pop、Synth City、Laser Lime、Cherry Bomb、Cyberdream、Sonokai。

浅色（48）：Alucard、Ayu Light、Catppuccin Latte、Everforest Light、GitHub Light、GitHub Light High Contrast、Gruvbox Light、Kanagawa Lotus、Material Lighter、Night Owl Light、Nord Light、One Light、Rosé Pine Dawn、Solarized Light、Tokyo Night Day、Vitesse Light、Bluloco Light、Fleet Light、Min Light、PaperColor Light、Quiet Light、Snazzy Light、Visual Studio Light、Xcode Light、Tomorrow、Oceanic Next Light、Seoul256 Light、Iceberg Light、Base16 Default Light、Atelier Dune Light、Atelier Lakeside Light、Atelier Seaside Light、Grayscale Light、Dayfox、Dawnfox、Zenburn Light、Base16 Ocean Light、Base16 Eighties Light、Peach Glow、Lilac Mist、Rosewater、Lavender Haze、Lime Fizz、Apricot Paper、Cherry Blossom、Cyberdream Light、Flexoki Light、Melange Light。

## 来源与原创说明

- 公开主题：Ayu、Catppuccin、Dracula、Everforest、GitHub、Gruvbox、Kanagawa、Nightfox、Nord、One Dark、Rosé Pine、Solarized、Tokyo Night、Vitesse、Base16、Atelier、Zenburn 等来自 VS Code 社区、Base16、Nightfox 等项目。插件以这些公开主题的色板为基础整理为 11 色基础板，再映射为 DSH token，不声称与上游逐项完全一致。
- 0.9.0 新增的社区主题：
  - Cyberdream / Cyberdream Light：<https://github.com/scottmckendry/cyberdream.nvim>
  - Sonokai：<https://github.com/sainnhe/sonokai>
  - Flexoki Light：<https://github.com/kepano/flexoki>
  - Melange Light：<https://github.com/savq/melange-nvim>
- 原创补充：Cyberpunk、Neon Noir、Vaporwave、Ultraviolet、Acid Pop、Synth City、Laser Lime、Cherry Bomb，以及 Peach Glow、Lilac Mist、Rosewater、Lavender Haze、Lime Fizz、Apricot Paper、Cherry Blossom。它们不是任何上游主题的官方配色或官方浅色版本，命名按实际色相与明度；id 中旧的 light 名称保留用于偏好兼容。

## 安装

要求：DSH desktop（在 0.2.2-rc.5 上验证），Node.js 18 及以上。插件没有运行时第三方依赖，也没有构建步骤。

### 从 GitHub 获取后安装

~~~bash
git clone https://github.com/say007go/dsh-palette.git
cd dsh-palette
dsh plugin --profile desktop add "link:/absolute/path/to/dsh-palette"
~~~

link: 后面请换成实际绝对路径（Windows 下正斜杠、反斜杠均可）。

### 关于 npm

dsh-palette 在 npm registry 上已被其他包占用，因此本仓库不使用这个名称发布 npm 包。需要 npm 分发时，请改用带 scope 的名称，例如 @say007go/dsh-palette，并同步修改 package.json 与插件 id。

### 登记 bundle

当前版本的 dsh plugin add 只会写入 profile 依赖，不会自动登记 bundle。请打开 profile 目录下的 package.json（Windows 通常为 %USERPROFILE%\.dsh\profiles\desktop\package.json，其他平台为 ~/.dsh/profiles/desktop/package.json），确认 dsh.profile.bundles 数组中包含 dsh-palette。若没有，把它追加到数组末尾。

修改 profile 配置后，宿主会重新组合插件；客户端资源由 dsh-client-hmr 热更新。若只改了宿主半边 lib/index.js，需要修改一次 profile 的 cordis.patch.yml 触发 recomposition，或重启 DSH。

## 从旧版升级

0.4.0 将包名、插件 id、设置行 id、HTTP 前缀、偏好目录和 localStorage key 从 dsh-vscode-themes / vscode-themes 改为 dsh-palette。

- 偏好文件：新路径为 ~/.dsh/storages/dsh-palette/settings.json；新文件不存在时会读取旧路径 ~/.dsh/storages/vscode-themes/settings.json。
- 浏览器缓存：新 key 为 dsh.palette.preference；读取到旧 key dsh.vscode-themes.preference 时会迁移一次。
- profile：把依赖和 dsh.profile.bundles 中的 dsh-vscode-themes 替换为 dsh-palette；旧的 link 路径若仍指向旧目录，也要同步改成新目录。
- 旧版和新版不要同时登记，否则两个客户端模块会同时注册设置行和 token 覆盖。


## 使用

1. 打开 设置 → 通用 → 配色。
2. 行内有两个下拉：“深色”和“浅色”。控件复用 DSH 原生设置页的 Menu 与按钮样式（36px 高、圆角、悬停底色、右侧 chevron）；深色菜单按“经典 / 高饱和 / 柔和 / 复古”分组，浅色菜单按“经典 / 暖色 / 柔和 / 复古”分组，选择会立即保存。
3. 当前外观正好是这一侧时，界面同时立即变化。例如当前是深色外观，在“深色”里选 Nord，界面马上变 Nord；在“浅色”里选 Nord Light，则先保存，等 DSH 或系统切到浅色时自动使用。
4. 行内显示“保存中…”“已保存”或“保存失败”。失败时点击“重试”重新提交当前两套选择。
5. DSH 原生的“浅色 / 深色 / 跟随系统”外观设置保持原样，插件不夺取这个开关。

## 实现

- 宿主半边在 /dsh-palette 前缀下提供 GET/POST api/preference，偏好保存在 ~/.dsh/storages/dsh-palette/settings.json。
- 偏好 schema v3 只有 darkThemeId 与 lightThemeId 两个字段。GET 返回 {ok:true, preference:{darkThemeId, lightThemeId}|null}；POST 接受同一结构，或用 {themeId:null} / {preference:null} 清除。
- 写入使用同目录唯一临时文件加 rename，避免并发写互相覆盖；请求体上限 8 KB；POST 做同源检查；未知错误只返回固定提示，不泄露本地路径。
- 浏览器半边不注册新主题，也不调用 theme.setTheme。它把每套主题的 179 个 --dsw-* token 各算一份，组成 { token: { light, dark } }，交给 theme.overrideTokens("dsh-palette", ...)。
- 设置页的两个下拉复用 @deepseek-ai/dsh-client-ui-primitives 的 Menu 与 IconChevronDownOutlineRegular，按钮沿用原生 selector 的高度、圆角、内边距、间距与 hover；菜单用 MenuLabel 与 MenuSeparator 分组，深色为“经典 / 高饱和 / 柔和 / 复古”，浅色为“经典 / 暖色 / 柔和 / 复古”，分组标题不可选。平台模块不可用时退回带 optgroup 的原生 select。
- 配对是可选映射：只有真实同源或观感接近的深浅组合写入 LIGHT_FOR_DARK / DARK_FOR_LIGHT；没有映射的主题在旧版单主题迁移时回退到默认对侧主题。
- ui-theme 按当前 active.colorScheme 从这层覆盖里取 light 或 dark 的值，再合并到当前主题。因此插件不需要监听 matchMedia，也不与原生外观偏好争夺控制权。
- 偏好写 localStorage 作为首屏缓存；启动时先应用缓存，再以宿主保存值为准。迟到的启动请求不会覆盖用户已经做出的选择。
- 覆盖 179 个变量：154 个 alias、22 个 specific、3 个效果类 token，涉及设置页、侧栏、输入框、消息气泡、Markdown、diff、JSON 树和遮罩等表面。
- 所有正文、状态、链接与 on-color 文本在 bg、bg1、bg2 上达到至少 4.5:1；dimmed 文本至少 3:1。构建 token 时会把颜色向黑或白混合，直到达到目标对比度。

## 测试

~~~bash
cd "path/to/dsh-palette"
node --test
~~~

当前 18 个用例全部通过：11 个客户端用例、7 个宿主用例。覆盖主题清单与顺序、深浅两组四类标签与不重不漏、菜单标签与分隔线、可选配对的有效性与无配对回退、偏好归一化、179 个 token 的完整性与双色 override、全部文本 token 的对比度、host v3 路由与迁移读取、同源与大小写校验、500 脱敏、原生 Menu 设置行渲染、自动保存与保存串行化、迟到 hydrate 和生命周期释放。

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

- 真实桌面 GUI 的截图验收尚未完成：dsh web 需要启动时打印的 token，外部浏览器无法通过认证；没有绕过认证。
- 应用自身约 450 个 --dsw-* 变量，本插件覆盖 179 个；未覆盖的主要是静态调色板、圆角、字体、阴影和渐变，会回落到 DSH 默认主题。
- 当前外观是浅色时选择“深色”主题，界面不会立即变暗，只会在切到深色外观时生效。这是“各存一套”的预期行为。
- npm 同名包已被占用，本仓库不发布 unscoped npm 包。

## 许可

MIT，见 LICENSE。
