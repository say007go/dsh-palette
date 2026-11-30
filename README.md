# dsh-vscode-themes

DSH 主题切换插件：内置 29 款 VS Code 市场精选的低饱和主题（17 款深色 + 12 款浅色），支持深/浅配对和跟随系统，选中即时预览并自动保存，不需要重启 DSH。

## 主题

深色（17）：Ayu Dark、Ayu Mirage、Catppuccin Mocha、Everforest Dark、GitHub Dark、GitHub Dark Dimmed、GitHub Dark High Contrast、Gruvbox Dark Soft、Horizon、Kanagawa Wave、Material Palenight、Nord、Rosé Pine Moon、Solarized Dark、Tokyo Night Moon、Tokyo Night Night、Tokyo Night Storm。

浅色（12）：Ayu Light、Catppuccin Latte、Everforest Light、GitHub Light、GitHub Light High Contrast、Gruvbox Light、Kanagawa Lotus、Material Lighter、Nord Light、Rosé Pine Dawn、Solarized Light、Tokyo Night Day。

## 使用

1. 设置 → 通用 → 配色：下拉选择主题，立即预览并自动保存；状态显示“已保存”。保存失败时行内出现“重试”。
2. 打开“跟随系统”开关后，配色下拉隐藏；系统在浅色 / 深色之间切换时，自动使用对应的配对主题。关闭开关回到手动选择。
3. 设置 → 通用 → 跟随系统主题：分别指定系统深色、浅色时使用的主题；手动模式下这两个下拉禁用。
4. 通过原生主题控件选回内置的浅色 / 深色 / 跟随系统时，插件会清除第三方主题偏好。

## 实现

- 宿主半边在 /vscode-themes 前缀下提供 GET/POST api/preference；偏好保存在 ~/.dsh/storages/vscode-themes/settings.json，写入使用临时文件加原子改名。
- 偏好 schema v2：mode（manual/system）、themeId、darkThemeId、lightThemeId。GET 返回 {ok:true, preference: object|null}；POST 接受同结构，也兼容旧版 {themeId}。
- 浏览器半边通过 theme.register() 注册 29 套主题；每套只维护 11 个基础色，其余 179 个 --dsw-* token 由颜色混合与透明度派生，覆盖设置页、侧栏、输入框、消息气泡、Markdown 与 diff 等表面。
- 跟随系统使用 matchMedia("(prefers-color-scheme: dark)")；system 模式下按当前系统深浅选择 darkThemeId 或 lightThemeId，系统切换事件立即应用。
- 主题偏好写 localStorage 作为首屏缓存，启动时先应用，再与宿主保存值对齐；宿主值是权威。
- ui-theme 的 adopt() 在设置作用域同步时可能重置内置偏好；插件包装 setTheme 记录用户意图，并在必要时重施已选主题。

## 测试

    node --test

当前 13 个用例全部通过，覆盖主题清单与顺序、配对完整性、schema v2 读写与旧版兼容、API 鉴权与错误处理、token 完整性、深/浅对比度、双设置行渲染、自动保存和跟随系统切换。

## 安装

profile 目录 C:/Users/user/.dsh/profiles/desktop 已通过 link 依赖安装，并在 dsh.profile.bundles 中登记。修改宿主代码后若路由未更新，可改动 profile 的 cordis.patch.yml 触发一次 recomposition，或重启 DSH；主题选择本身始终即时生效。
