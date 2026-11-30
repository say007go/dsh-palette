# dsh-vscode-themes

DSH 配色插件：内置 29 款 VS Code 精选的低饱和主题（17 款深色 + 12 款浅色）。设置页同时保留“深色”“浅色”两个主题选择；界面当前处于哪种外观，就自动采用对应的一套。切换系统深浅色或 DSH 原生外观时自动跟随，不需要保存，也不需要重启 DSH。

当前版本：0.2.0。

## 主题

深色（17）：Ayu Dark、Ayu Mirage、Catppuccin Mocha、Everforest Dark、GitHub Dark、GitHub Dark Dimmed、GitHub Dark High Contrast、Gruvbox Dark Soft、Horizon、Kanagawa Wave、Material Palenight、Nord、Rosé Pine Moon、Solarized Dark、Tokyo Night Moon、Tokyo Night Night、Tokyo Night Storm。

浅色（12）：Ayu Light、Catppuccin Latte、Everforest Light、GitHub Light、GitHub Light High Contrast、Gruvbox Light、Kanagawa Lotus、Material Lighter、Nord Light、Rosé Pine Dawn、Solarized Light、Tokyo Night Day。

## 使用

1. 打开 设置 → 通用 → 配色。
2. 行内有两个下拉：“深色”和“浅色”。选择会立即保存；如果当前外观正好是这一侧，界面同时立即变化。
3. 例如当前是深色外观，在“深色”下拉里选 Nord，界面马上变 Nord；在“浅色”下拉里选 Nord Light，先保存下来，等 DSH 或系统切到浅色时自动使用 Nord Light。
4. 修改自动写入偏好；行内短暂显示“已保存”。写入失败时显示“保存失败”和“重试”。
5. DSH 原生的“浅色 / 深色 / 跟随系统”外观设置保持原样，插件不夺取这个开关；插件只负责两套外观各自使用哪款主题。

## 实现

- 宿主半边在 /vscode-themes 前缀下提供 GET/POST api/preference，偏好保存在 ~/.dsh/storages/vscode-themes/settings.json，临时文件加原子改名。
- 偏好 schema v3：只有 darkThemeId 与 lightThemeId 两个字段。GET 返回 {ok:true, preference:{darkThemeId, lightThemeId}|null}；POST 接受同一结构，或用 {themeId:null} / {preference:null} 清除。
- 旧版只带 themeId 的偏好文件按未保存处理；旧版同时带 darkThemeId、lightThemeId 的 v2 文件可直接读取。旧版单主题的 POST 返回 400。
- 浏览器半边不再注册 29 套主题，也不调用 theme.setTheme。它把每套主题的 179 个 --dsw-* token 各算一份，组成 { token: { light, dark } }，交给 theme.overrideTokens("vscode-themes", ...)。
- ui-theme 会按当前 active.colorScheme 从这层覆盖里取 light 或 dark 的值，再合并到当前主题。于是系统或应用从深色切到浅色时，同一层覆盖自动换成浅色那一套，插件不需要监听 matchMedia。
- 偏好写 localStorage 作为首屏缓存；启动时先应用缓存，再以宿主保存值为准。
- 覆盖 179 个变量：154 个 alias、22 个 specific、3 个效果类 token；覆盖设置页、侧栏、输入框、消息气泡、Markdown、diff 等表面。
- 设置页只注册一行 settings.general.item，id 为 vscode-themes，order 为 12，标题“配色”。

## 测试

    cd "dsh-palette"
    node --test

当前 14 个用例全部通过，覆盖主题清单与顺序、深浅配对、偏好归一化、179 个 token 的完整性、双色 override、深/浅对比度、宿主 v3 路由与迁移读取、设置行渲染、即时保存和生命周期释放。

## 安装

profile 目录 C:/Users/user/.dsh/profiles/desktop 已通过 link 依赖安装，并在 dsh.profile.bundles 中登记。

客户端改动会由 dsh-client-hmr 热更新；宿主半边 lib/index.js 改动后，需要修改一次 profile 的 cordis.patch.yml 触发 recomposition，或重启 DSH。主题选择本身不需要重启。

## 已知限制

- 真实桌面 GUI 的截图验收尚未完成：dsh web 需要启动时打印的 token，外部浏览器无法通过认证；没有绕过认证。
- 应用自身约 450 个 --dsw-* 变量，本插件覆盖 179 个；未覆盖的主要是静态调色板、圆角、字体、阴影和渐变，会回落到 DSH 默认主题。
- package.json 声明 MIT，但仓库尚未添加 LICENSE 文件。
