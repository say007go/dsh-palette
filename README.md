# dsh-vscode-themes

DSH 主题切换插件：内置 VS Code 市场精选的 17 款低饱和深色主题，选中即时预览并自动保存，不需要重启 DSH。

## 主题

Ayu Dark、Ayu Mirage、Catppuccin Mocha、Everforest Dark、GitHub Dark、GitHub Dark Dimmed、
GitHub Dark High Contrast、Gruvbox Dark Soft、Horizon、Kanagawa Wave、Material Palenight、Nord、
Rosé Pine Moon、Solarized Dark、Tokyo Night Moon、Tokyo Night Night、Tokyo Night Storm。

## 使用

设置 → 通用 → 配色。下拉选择主题即可立即预览并自动保存，状态显示“已保存”；保存失败时行内出现“重试”。
选择回内置的浅色 / 深色 / 跟随系统时，插件自动清除第三方主题偏好。

## 实现

- 宿主半边在 /vscode-themes 前缀下提供 GET/POST api/preference，偏好保存在
  ~/.dsh/storages/vscode-themes/settings.json，写入使用临时文件加原子改名。
- 浏览器半边通过 ctx.get('theme').register() 注册 17 套主题，每套只维护 11 个基础色，
  其余 179 个 token 由颜色混合与透明度按比例派生，覆盖设置页卡片、侧栏玻璃层、
  输入框、消息气泡、Markdown 代码块与 diff 等次级表面。
- 主题偏好通过 localStorage 缓存，启动时先应用，再与宿主保存值对齐。
- ui-theme 的 adopt() 会在设置作用域同步时把偏好重置成持久化的内置值；插件包装 setTheme
  记录用户意图，在主题变化事件里重施已选主题；用户主动选回内置主题时则停止重施。

## 测试

    node --test

测试覆盖主题清单、token 完整性、正文与次级文字对比度、选择即保存、偏好文件读写、路由鉴权与错误处理。
