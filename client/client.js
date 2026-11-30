window.__ModuleLoader__.load({
  id: 'dsh-palette',
  factory: (require) => {
    var exports = {}
    const React = require('react')
    const h = React.createElement
    const { useState, useEffect } = React

    // 原生设置页的下拉是 primitives 的 Menu + button；可用时完全复用同一套控件。
    let Menu = null
    let IconChevronDownOutlineRegular = null
    try {
      const primitives = require('@deepseek-ai/dsh-client-ui-primitives')
      Menu = primitives && primitives.Menu ? primitives.Menu : null
      IconChevronDownOutlineRegular = primitives && primitives.IconChevronDownOutlineRegular
        ? primitives.IconChevronDownOutlineRegular
        : null
    } catch (error) {
      // 独立加载客户端 bundle 时可能没有该平台模块；此时退回原生 select。
    }

    const SETTINGS_SLOT = 'settings.general.item'
    const ROW_ID = 'dsh-palette'
    const ROW_ORDER = 12
    const CACHE_KEY = 'dsh.palette.preference'
    const LEGACY_CACHE_KEY = 'dsh.vscode-themes.preference'

    // VS Code 社区、Base16、Nightfox、经典编辑器与 Neovim 社区主题：57 款深色 + 48 款浅色；深色按经典、高饱和、柔和、复古分组，浅色按经典、暖色、柔和、复古分组。
    const DARK_THEMES = [
      { id: 'ayu-dark', name: 'Ayu Dark', bg: '#0B0E14', bg1: '#0D1017', bg2: '#1B1F29', fg: '#BFBDB6', muted: '#565B66', accent: '#E6B450', red: '#F07178', green: '#AAD94C', yellow: '#E6B450', purple: '#D2A6FF' },
      { id: 'ayu-mirage', name: 'Ayu Mirage', bg: '#1F2430', bg1: '#171B24', bg2: '#2D3441', fg: '#CCCAC2', muted: '#707A8C', accent: '#FFCC66', red: '#F28779', green: '#BAE67E', yellow: '#FFCC66', purple: '#D2A6FF' },
      { id: 'catppuccin-mocha', name: 'Catppuccin Mocha', bg: '#1E1E2E', bg1: '#181825', bg2: '#313244', fg: '#CDD6F4', muted: '#7F849C', accent: '#89B4FA', red: '#F38BA8', green: '#A6E3A1', yellow: '#F9E2AF', purple: '#CBA6F7' },
      { id: 'dracula', name: 'Dracula', bg: '#282A36', bg1: '#21222C', bg2: '#44475A', fg: '#F8F8F2', muted: '#6272A4', accent: '#BD93F9', red: '#FF5555', green: '#50FA7B', yellow: '#F1FA8C', purple: '#BD93F9' },
      { id: 'everforest-dark', name: 'Everforest Dark', bg: '#2D353B', bg1: '#343F44', bg2: '#3D484D', fg: '#D3C6AA', muted: '#859289', accent: '#A7C080', red: '#E67E80', green: '#A7C080', yellow: '#DBBC7F', purple: '#D699B6' },
      { id: 'github-dark', name: 'GitHub Dark', bg: '#0D1117', bg1: '#010409', bg2: '#21262D', fg: '#E6EDF3', muted: '#8D96A0', accent: '#58A6FF', red: '#F85149', green: '#3FB950', yellow: '#D29922', purple: '#BC8CFF' },
      { id: 'github-dark-dimmed', name: 'GitHub Dark Dimmed', bg: '#22272E', bg1: '#1C2128', bg2: '#373E47', fg: '#ADBAC7', muted: '#768390', accent: '#539BF5', red: '#E5534B', green: '#57AB5A', yellow: '#C69026', purple: '#B083F0' },
      { id: 'github-dark-high-contrast', name: 'GitHub Dark High Contrast', bg: '#0A0C10', bg1: '#010409', bg2: '#21262D', fg: '#F0F3F6', muted: '#9EA7B3', accent: '#71B7FF', red: '#FF9492', green: '#26CD4D', yellow: '#E09B3D', purple: '#CBA6F7' },
      { id: 'gruvbox-dark-soft', name: 'Gruvbox Dark Soft', bg: '#32302F', bg1: '#3C3836', bg2: '#504945', fg: '#EBDBB2', muted: '#928374', accent: '#FABD2F', red: '#FB4934', green: '#B8BB26', yellow: '#FABD2F', purple: '#D3869B' },
      { id: 'horizon', name: 'Horizon', bg: '#1C1E26', bg1: '#232530', bg2: '#2E303E', fg: '#D5D8DA', muted: '#6C6F93', accent: '#E95678', red: '#E95678', green: '#29D398', yellow: '#FAB795', purple: '#B877DB' },
      { id: 'kanagawa-dragon', name: 'Kanagawa Dragon', bg: '#181616', bg1: '#1D1C19', bg2: '#282727', fg: '#C5C9C5', muted: '#625E5A', accent: '#8BA4B0', red: '#C4746E', green: '#87A987', yellow: '#C4B28A', purple: '#A292A3' },
      { id: 'kanagawa-wave', name: 'Kanagawa Wave', bg: '#1F1F28', bg1: '#16161D', bg2: '#2A2A37', fg: '#DCD7BA', muted: '#727169', accent: '#7FB4CA', red: '#E46876', green: '#98BB6C', yellow: '#E6C384', purple: '#957FB8' },
      { id: 'material-palenight', name: 'Material Palenight', bg: '#292D3E', bg1: '#1E2132', bg2: '#34324A', fg: '#A6ACCD', muted: '#676E95', accent: '#82AAFF', red: '#FF5370', green: '#C3E88D', yellow: '#FFCB6B', purple: '#C792EA' },
      { id: 'night-owl', name: 'Night Owl', bg: '#011627', bg1: '#0B2942', bg2: '#1D3B53', fg: '#D6DEEB', muted: '#637777', accent: '#82AAFF', red: '#EF5350', green: '#22DA6E', yellow: '#ADDB67', purple: '#C792EA' },
      { id: 'nord', name: 'Nord', bg: '#2E3440', bg1: '#3B4252', bg2: '#434C5E', fg: '#D8DEE9', muted: '#81A1C1', accent: '#88C0D0', red: '#BF616A', green: '#A3BE8C', yellow: '#EBCB8B', purple: '#B48EAD' },
      { id: 'one-dark-pro', name: 'One Dark Pro', bg: '#282C34', bg1: '#21252B', bg2: '#2C313A', fg: '#ABB2BF', muted: '#5C6370', accent: '#61AFEF', red: '#E06C75', green: '#98C379', yellow: '#E5C07B', purple: '#C678DD' },
      { id: 'rose-pine', name: 'Rosé Pine', bg: '#191724', bg1: '#1F1D2E', bg2: '#26233A', fg: '#E0DEF4', muted: '#6E6A86', accent: '#EBBCBA', red: '#EB6F92', green: '#31748F', yellow: '#F6C177', purple: '#C4A7E7' },
      { id: 'rose-pine-moon', name: 'Rosé Pine Moon', bg: '#232136', bg1: '#2A273F', bg2: '#393552', fg: '#E0DEF4', muted: '#6E6A86', accent: '#C4A7E7', red: '#EB6F92', green: '#3E8FB0', yellow: '#F6C177', purple: '#C4A7E7' },
      { id: 'solarized-dark', name: 'Solarized Dark', bg: '#002B36', bg1: '#073642', bg2: '#0A4A5A', fg: '#93A1A1', muted: '#586E75', accent: '#268BD2', red: '#DC322F', green: '#859900', yellow: '#B58900', purple: '#6C71C4' },
      { id: 'tokyo-night-moon', name: 'Tokyo Night Moon', bg: '#222436', bg1: '#1E2030', bg2: '#2F334D', fg: '#C8D3F5', muted: '#828BB8', accent: '#82AAFF', red: '#FF757F', green: '#C3E88D', yellow: '#FFC777', purple: '#C099FF' },
      { id: 'tokyo-night-night', name: 'Tokyo Night Night', bg: '#1A1B26', bg1: '#16161E', bg2: '#292E42', fg: '#C0CAF5', muted: '#565F89', accent: '#7AA2F7', red: '#F7768E', green: '#9ECE6A', yellow: '#E0AF68', purple: '#BB9AF7' },
      { id: 'tokyo-night-storm', name: 'Tokyo Night Storm', bg: '#24283B', bg1: '#1F2335', bg2: '#292E42', fg: '#C0CAF5', muted: '#565F89', accent: '#7AA2F7', red: '#F7768E', green: '#9ECE6A', yellow: '#E0AF68', purple: '#BB9AF7' },
      { id: 'vitesse-dark', name: 'Vitesse Dark', bg: '#121212', bg1: '#1E1E1E', bg2: '#2A2A2A', fg: '#DBD7CA', muted: '#758575', accent: '#4D9375', red: '#CB7676', green: '#4D9375', yellow: '#E6CC77', purple: '#B8A965' },
      { id: 'andromeda', name: 'Andromeda', bg: '#23262E', bg1: '#1E2227', bg2: '#2E323C', fg: '#D5CED9', muted: '#9A9FB0', accent: '#C74DED', red: '#F92672', green: '#96E072', yellow: '#FFE66D', purple: '#C74DED' },
      { id: 'aura', name: 'Aura', bg: '#15141B', bg1: '#110F18', bg2: '#2D2A3E', fg: '#EDECEE', muted: '#8F8F9D', accent: '#A277FF', red: '#FF6767', green: '#61FFCA', yellow: '#FFCA85', purple: '#A277FF' },
      { id: 'cobalt2', name: 'Cobalt2', bg: '#193549', bg1: '#122738', bg2: '#1F4662', fg: '#FFFFFF', muted: '#A7B7C7', accent: '#FFC600', red: '#FF628C', green: '#3AD900', yellow: '#FFC600', purple: '#9EFFFF' },
      { id: 'darcula', name: 'Darcula', bg: '#2B2B2B', bg1: '#3C3F41', bg2: '#313335', fg: '#A9B7C6', muted: '#9A9A9A', accent: '#CC7832', red: '#FF6B68', green: '#7A9B6A', yellow: '#BBB529', purple: '#9876AA' },
      { id: 'monokai', name: 'Monokai', bg: '#272822', bg1: '#1E1F1C', bg2: '#3E3D32', fg: '#F8F8F2', muted: '#A6A28C', accent: '#A6E22E', red: '#F92672', green: '#A6E22E', yellow: '#E6DB74', purple: '#AE81FF' },
      { id: 'poimandres', name: 'Poimandres', bg: '#1B1E28', bg1: '#151821', bg2: '#252A3A', fg: '#A6ACCD', muted: '#8A90B0', accent: '#5DE4C7', red: '#D0679D', green: '#5DE4C7', yellow: '#FFFAC2', purple: '#ADD7FF' },
      { id: 'shades-of-purple', name: 'Shades of Purple', bg: '#2D2B55', bg1: '#1E1E3F', bg2: '#3A3775', fg: '#FFFFFF', muted: '#A599E9', accent: '#FAD000', red: '#FF628C', green: '#3AD900', yellow: '#FAD000', purple: '#9EFFFF' },
      { id: 'synthwave-84', name: "SynthWave '84", bg: '#262335', bg1: '#1E1C2A', bg2: '#34294F', fg: '#FFFFFF', muted: '#848BBD', accent: '#F92AAD', red: '#FE4450', green: '#72F1B8', yellow: '#FEDE5D', purple: '#B6B1FF' },
      { id: 'tomorrow-night', name: 'Tomorrow Night', bg: '#1D1F21', bg1: '#282A2E', bg2: '#373B41', fg: '#C5C8C6', muted: '#969896', accent: '#81A2BE', red: '#CC6666', green: '#B5BD68', yellow: '#F0C674', purple: '#B294BB' },
      { id: 'oceanic-next', name: 'Oceanic Next', bg: '#1B2B34', bg1: '#16242C', bg2: '#343D46', fg: '#C0C5CE', muted: '#65737E', accent: '#6699CC', red: '#EC5F67', green: '#99C794', yellow: '#FAC863', purple: '#C594C5' },
      { id: 'seoul256', name: 'Seoul256', bg: '#262626', bg1: '#1C1C1C', bg2: '#3A3A3A', fg: '#D9D9D9', muted: '#767676', accent: '#5F87AF', red: '#D75F5F', green: '#87AF87', yellow: '#D7AF5F', purple: '#AF87AF' },
      { id: 'iceberg-dark', name: 'Iceberg Dark', bg: '#161821', bg1: '#1E2132', bg2: '#262B3D', fg: '#C6C8D1', muted: '#6B7089', accent: '#84A0C6', red: '#E27878', green: '#B4BE82', yellow: '#E2A478', purple: '#A093C7' },
      { id: 'base16-default-dark', name: 'Base16 Default Dark', bg: '#181818', bg1: '#282828', bg2: '#383838', fg: '#D8D8D8', muted: '#585858', accent: '#7CAFC2', red: '#AB4642', green: '#A1B56C', yellow: '#F7CA88', purple: '#BA8BAF' },
      { id: 'atelier-dune-dark', name: 'Atelier Dune Dark', bg: '#20201D', bg1: '#292824', bg2: '#3A382F', fg: '#A6A28C', muted: '#7D7A68', accent: '#6684E1', red: '#D73737', green: '#60AC39', yellow: '#AE9513', purple: '#B854D4' },
      { id: 'atelier-lakeside-dark', name: 'Atelier Lakeside Dark', bg: '#161B1D', bg1: '#1F292E', bg2: '#2F424D', fg: '#7EA2B4', muted: '#5A7B8C', accent: '#257FAD', red: '#D22D72', green: '#568C3B', yellow: '#8A8A0F', purple: '#5D5DB1' },
      { id: 'atelier-seaside-dark', name: 'Atelier Seaside Dark', bg: '#131513', bg1: '#242924', bg2: '#384738', fg: '#8CA68C', muted: '#687D68', accent: '#3D8FD1', red: '#E6193C', green: '#29A329', yellow: '#C3A300', purple: '#7D4E8D' },
      { id: 'grayscale-dark', name: 'Grayscale Dark', bg: '#141414', bg1: '#1E1E1E', bg2: '#2B2B2B', fg: '#D6D6D6', muted: '#8C8C8C', accent: '#BFBFBF', red: '#A8A8A8', green: '#B8B8B8', yellow: '#C8C8C8', purple: '#9C9C9C' },
      { id: 'nightfox', name: 'Nightfox', bg: '#192330', bg1: '#131A24', bg2: '#212E3F', fg: '#CDCECF', muted: '#738091', accent: '#719CD6', red: '#C94F6D', green: '#81B29A', yellow: '#DBC074', purple: '#9D79D6' },
      { id: 'duskfox', name: 'Duskfox', bg: '#232136', bg1: '#1D1A2B', bg2: '#2A273F', fg: '#E0DEF4', muted: '#6E6A86', accent: '#C4A7E7', red: '#EB6F92', green: '#3E8FB0', yellow: '#F6C177', purple: '#C4A7E7' },
      { id: 'zenburn', name: 'Zenburn', bg: '#3F3F3F', bg1: '#2B2B2B', bg2: '#4F4F4F', fg: '#DCDCCC', muted: '#7F9F7F', accent: '#F0DFAF', red: '#CC9393', green: '#7F9F7F', yellow: '#F0DFAF', purple: '#DC8CC3' },
      { id: 'base16-ocean-dark', name: 'Base16 Ocean Dark', bg: '#2B303B', bg1: '#343D46', bg2: '#4F5B66', fg: '#C0C5CE', muted: '#65737E', accent: '#8FA1B3', red: '#BF616A', green: '#A3BE8C', yellow: '#EBCB8B', purple: '#B48EAD' },
      { id: 'base16-eighties-dark', name: 'Base16 Eighties Dark', bg: '#2D2D2D', bg1: '#393939', bg2: '#515151', fg: '#D3D0C8', muted: '#747369', accent: '#6699CC', red: '#F2777A', green: '#99CC99', yellow: '#FFCC66', purple: '#CC99CC' },
      { id: 'catppuccin-macchiato', name: 'Catppuccin Macchiato', bg: '#24273A', bg1: '#1E2030', bg2: '#363A4F', fg: '#CAD3F5', muted: '#A5ADCB', accent: '#8AADF4', red: '#ED8796', green: '#A6DA95', yellow: '#EED49F', purple: '#C6A0F6' },
      { id: 'catppuccin-frappe', name: 'Catppuccin Frappe', bg: '#303446', bg1: '#292C3C', bg2: '#414559', fg: '#C6D0F5', muted: '#A5ADCE', accent: '#8CAAEE', red: '#E78284', green: '#A6D189', yellow: '#E5C890', purple: '#CA9EE6' },
      { id: 'cyberpunk', name: 'Cyberpunk', bg: '#07000F', bg1: '#0D001A', bg2: '#15002A', fg: '#FFFFFF', muted: '#B39DDB', accent: '#00F0FF', red: '#FF2A6D', green: '#39FF88', yellow: '#FFE600', purple: '#C400FF' },
      { id: 'neon-noir', name: 'Neon Noir', bg: '#050814', bg1: '#0A0F22', bg2: '#11182E', fg: '#FFFFFF', muted: '#9DB4FF', accent: '#FF2E97', red: '#FF3355', green: '#00FFC8', yellow: '#FFD166', purple: '#B388FF' },
      { id: 'vaporwave', name: 'Vaporwave', bg: '#10061F', bg1: '#190B2E', bg2: '#24103E', fg: '#FFFFFF', muted: '#C3A6E6', accent: '#FF6AD5', red: '#FF3864', green: '#00F0C8', yellow: '#FFE66D', purple: '#C774E8' },
      { id: 'ultraviolet', name: 'Ultraviolet', bg: '#08000F', bg1: '#11001F', bg2: '#1B0030', fg: '#FFFFFF', muted: '#BFA8E0', accent: '#B026FF', red: '#FF2E97', green: '#00FFC6', yellow: '#FFE900', purple: '#7A00FF' },
      { id: 'acid-pop', name: 'Acid Pop', bg: '#0A0F00', bg1: '#121A00', bg2: '#1A2400', fg: '#FFFFFF', muted: '#B8C77A', accent: '#CCFF00', red: '#FF0055', green: '#39FF14', yellow: '#FFEA00', purple: '#BF00FF' },
      { id: 'synth-city', name: 'Synth City', bg: '#0A0B1A', bg1: '#12142B', bg2: '#1A1D38', fg: '#FFFFFF', muted: '#B4B8D8', accent: '#FF9E00', red: '#FF4D6D', green: '#00E5A0', yellow: '#FFD60A', purple: '#9D4EDD' },
      { id: 'laser-lime', name: 'Laser Lime', bg: '#04120A', bg1: '#0A1F12', bg2: '#0F2917', fg: '#FFFFFF', muted: '#A3C9A8', accent: '#7CFF00', red: '#FF3B30', green: '#00FF88', yellow: '#F2FF00', purple: '#B388FF' },
      { id: 'cherry-bomb', name: 'Cherry Bomb', bg: '#150006', bg1: '#22000B', bg2: '#2E0012', fg: '#FFFFFF', muted: '#D8A0A8', accent: '#FF2D55', red: '#FF1F3D', green: '#39FF14', yellow: '#FFD60A', purple: '#FF6EC7' },
      { id: 'cyberdream', name: 'Cyberdream', bg: '#16181A', bg1: '#1E2124', bg2: '#3C4048', fg: '#FFFFFF', muted: '#7B8496', accent: '#5EA1FF', red: '#FF6E5E', green: '#5EFF6C', yellow: '#F1FF5E', purple: '#BD5EFF', source: 'https://github.com/scottmckendry/cyberdream.nvim' },
      { id: 'sonokai', name: 'Sonokai', bg: '#2C2E34', bg1: '#33353F', bg2: '#363944', fg: '#E2E2E3', muted: '#7F8490', accent: '#76CCE0', red: '#FC5D7C', green: '#9ED072', yellow: '#E7C664', purple: '#B39DF3', source: 'https://github.com/sainnhe/sonokai' }
    ]

    for (const theme of DARK_THEMES) theme.scheme = 'dark'

    const LIGHT_THEMES = [
      { id: 'alucard', name: 'Alucard', bg: '#FFFBEB', bg1: '#F5F0E1', bg2: '#E8E1C9', fg: '#1F1F1F', muted: '#6C664B', accent: '#644AC9', red: '#CB3A2A', green: '#14710A', yellow: '#846E15', purple: '#644AC9' },
      { id: 'ayu-light', name: 'Ayu Light', bg: '#FAFAFA', bg1: '#F3F4F5', bg2: '#E7E8E9', fg: '#5C6166', muted: '#8A9199', accent: '#FA8D3E', red: '#F07171', green: '#86B300', yellow: '#F2AE49', purple: '#A37ACC' },
      { id: 'catppuccin-latte', name: 'Catppuccin Latte', bg: '#EFF1F5', bg1: '#E6E9EF', bg2: '#DCE0E8', fg: '#4C4F69', muted: '#6C6F85', accent: '#1E66F5', red: '#D20F39', green: '#40A02B', yellow: '#DF8E1D', purple: '#8839EF' },
      { id: 'everforest-light', name: 'Everforest Light', bg: '#FDF6E3', bg1: '#F4F0D9', bg2: '#EFEBD4', fg: '#5C6A72', muted: '#939F91', accent: '#8DA101', red: '#F85552', green: '#8DA101', yellow: '#DFA000', purple: '#DF69BA' },
      { id: 'github-light', name: 'GitHub Light', bg: '#FFFFFF', bg1: '#F6F8FA', bg2: '#EAEEF2', fg: '#1F2328', muted: '#656D76', accent: '#0969DA', red: '#CF222E', green: '#1A7F37', yellow: '#9A6700', purple: '#8250DF' },
      { id: 'github-light-high-contrast', name: 'GitHub Light High Contrast', bg: '#FFFFFF', bg1: '#F6F8FA', bg2: '#EAEEF2', fg: '#0A0C10', muted: '#57606A', accent: '#0349B4', red: '#A40E26', green: '#055D20', yellow: '#7D4E00', purple: '#622CBC' },
      { id: 'gruvbox-light', name: 'Gruvbox Light', bg: '#FBF1C7', bg1: '#F2E5BC', bg2: '#EBDBB2', fg: '#3C3836', muted: '#7C6F64', accent: '#B57614', red: '#9D0006', green: '#79740E', yellow: '#B57614', purple: '#8F3F71' },
      { id: 'kanagawa-lotus', name: 'Kanagawa Lotus', bg: '#F2ECBC', bg1: '#E7DBA0', bg2: '#D8CFA0', fg: '#545464', muted: '#8A8980', accent: '#CC6D00', red: '#C84053', green: '#6F894E', yellow: '#DE9800', purple: '#B35B79' },
      { id: 'material-lighter', name: 'Material Lighter', bg: '#FAFAFA', bg1: '#F5F5F5', bg2: '#EEEEEE', fg: '#455A64', muted: '#90A4AE', accent: '#F76D47', red: '#E53935', green: '#91B859', yellow: '#F6A434', purple: '#7C4DFF' },
      { id: 'night-owl-light', name: 'Night Owl Light', bg: '#FDFDFD', bg1: '#F5F5F5', bg2: '#EAEAEA', fg: '#403F53', muted: '#90A7B2', accent: '#4876D6', red: '#D3423E', green: '#2AA298', yellow: '#DAAA01', purple: '#8A5FD1' },
      { id: 'nord-light', name: 'Nord Light', bg: '#ECEFF4', bg1: '#E5E9F0', bg2: '#D8DEE9', fg: '#2E3440', muted: '#4C566A', accent: '#5E81AC', red: '#BF616A', green: '#A3BE8C', yellow: '#EBCB8B', purple: '#B48EAD' },
      { id: 'one-light', name: 'One Light', bg: '#FAFAFA', bg1: '#F0F0F0', bg2: '#E5E5E6', fg: '#383A42', muted: '#A0A1A7', accent: '#4078F2', red: '#E45649', green: '#50A14F', yellow: '#C18401', purple: '#A626A4' },
      { id: 'rose-pine-dawn', name: 'Rosé Pine Dawn', bg: '#FAF4ED', bg1: '#F2E9E1', bg2: '#E9DDD3', fg: '#575279', muted: '#9893A5', accent: '#D7827E', red: '#B4637A', green: '#56949F', yellow: '#EA9D34', purple: '#907AA9' },
      { id: 'solarized-light', name: 'Solarized Light', bg: '#FDF6E3', bg1: '#EEE8D5', bg2: '#E4DDC8', fg: '#586E75', muted: '#93A1A1', accent: '#268BD2', red: '#DC322F', green: '#859900', yellow: '#B58900', purple: '#6C71C4' },
      { id: 'tokyo-night-day', name: 'Tokyo Night Day', bg: '#E1E2E7', bg1: '#D9DAE0', bg2: '#C4C8DA', fg: '#3760BF', muted: '#8990B3', accent: '#2E7DE9', red: '#F52A65', green: '#587539', yellow: '#8C6C3E', purple: '#9854F1' },
      { id: 'vitesse-light', name: 'Vitesse Light', bg: '#FFFFFF', bg1: '#F5F5F5', bg2: '#EAEAEA', fg: '#393A34', muted: '#A0A0A0', accent: '#1E754F', red: '#AB5959', green: '#1E754F', yellow: '#BDA437', purple: '#A13865' },
      { id: 'bluloco-light', name: 'Bluloco Light', bg: '#F9F9F9', bg1: '#F0F0F0', bg2: '#E5E5E5', fg: '#383A42', muted: '#6E6E6E', accent: '#0099E1', red: '#D52753', green: '#23974A', yellow: '#C5A332', purple: '#7A3E9D' },
      { id: 'fleet-light', name: 'Fleet Light', bg: '#FFFFFF', bg1: '#F7F7F7', bg2: '#EDEDED', fg: '#1F1F1F', muted: '#6B6B6B', accent: '#0070F3', red: '#D32F2F', green: '#2E7D32', yellow: '#A15C00', purple: '#7B1FA2' },
      { id: 'min-light', name: 'Min Light', bg: '#FFFFFF', bg1: '#F5F5F5', bg2: '#EAEAEA', fg: '#1F1F1F', muted: '#767676', accent: '#2F6FEB', red: '#D73A49', green: '#22863A', yellow: '#B08800', purple: '#6F42C1' },
      { id: 'papercolor-light', name: 'PaperColor Light', bg: '#EEEEEE', bg1: '#E4E4E4', bg2: '#D0D0D0', fg: '#444444', muted: '#6F6F6F', accent: '#0087AF', red: '#AF0000', green: '#008700', yellow: '#D75F00', purple: '#5F00AF' },
      { id: 'quiet-light', name: 'Quiet Light', bg: '#F5F5F5', bg1: '#EFEFEF', bg2: '#E5E5E5', fg: '#333333', muted: '#6B6B6B', accent: '#4B83CD', red: '#C41A16', green: '#007400', yellow: '#826B00', purple: '#7A3E9D' },
      { id: 'snazzy-light', name: 'Snazzy Light', bg: '#FAFAFA', bg1: '#F0F0F0', bg2: '#E5E5E5', fg: '#2E2E2E', muted: '#6E6E6E', accent: '#00A3FF', red: '#D92B2B', green: '#008A3A', yellow: '#A66A00', purple: '#7A1FA2' },
      { id: 'visual-studio-light', name: 'Visual Studio Light', bg: '#FFFFFF', bg1: '#F5F5F5', bg2: '#EEEEEE', fg: '#1E1E1E', muted: '#6A6A6A', accent: '#007ACC', red: '#C72E0F', green: '#107C10', yellow: '#9A6700', purple: '#6F2DA8' },
      { id: 'xcode-light', name: 'Xcode Light', bg: '#FFFFFF', bg1: '#F5F5F5', bg2: '#EAEAEA', fg: '#000000', muted: '#6E6E6E', accent: '#007AFF', red: '#C41A16', green: '#007400', yellow: '#826B00', purple: '#7A3E9D' },
      { id: 'tomorrow', name: 'Tomorrow', bg: '#FFFFFF', bg1: '#F0F0F0', bg2: '#E0E0E0', fg: '#4D4D4C', muted: '#8E908C', accent: '#4271AE', red: '#C82829', green: '#718C00', yellow: '#EAB700', purple: '#8959A8' },
      { id: 'oceanic-next-light', name: 'Oceanic Next Light', bg: '#F5F7FA', bg1: '#ECF0F5', bg2: '#D8E1E8', fg: '#343D46', muted: '#65737E', accent: '#4F86C6', red: '#C94922', green: '#5A9E4B', yellow: '#C08B30', purple: '#8E6BA8' },
      { id: 'seoul256-light', name: 'Seoul256 Light', bg: '#FFFFD7', bg1: '#F5F5D5', bg2: '#E8E8C8', fg: '#4E4E4E', muted: '#878787', accent: '#5F87AF', red: '#D75F5F', green: '#5F875F', yellow: '#AF8700', purple: '#875F87' },
      { id: 'iceberg-light', name: 'Iceberg Light', bg: '#E8E9EC', bg1: '#DDE0E7', bg2: '#D2D6DF', fg: '#33374C', muted: '#8389A3', accent: '#2D539E', red: '#CC517A', green: '#668E3D', yellow: '#C57339', purple: '#7759B4' },
      { id: 'base16-default-light', name: 'Base16 Default Light', bg: '#F8F8F8', bg1: '#E8E8E8', bg2: '#D8D8D8', fg: '#383838', muted: '#B8B8B8', accent: '#7CAFC2', red: '#AB4642', green: '#A1B56C', yellow: '#F7CA88', purple: '#BA8BAF' },
      { id: 'atelier-dune-light', name: 'Atelier Dune Light', bg: '#FEFBEC', bg1: '#F1EBDD', bg2: '#E8E4CF', fg: '#6E6B5E', muted: '#999580', accent: '#6684E1', red: '#D73737', green: '#60AC39', yellow: '#AE9513', purple: '#B854D4' },
      { id: 'atelier-lakeside-light', name: 'Atelier Lakeside Light', bg: '#EBF8FF', bg1: '#D9F0FA', bg2: '#C1E4F6', fg: '#516D7B', muted: '#7195A8', accent: '#257FAD', red: '#D22D72', green: '#568C3B', yellow: '#8A8A0F', purple: '#5D5DB1' },
      { id: 'atelier-seaside-light', name: 'Atelier Seaside Light', bg: '#F4FBF4', bg1: '#E6F2E6', bg2: '#C8D3C8', fg: '#5E6E5E', muted: '#809980', accent: '#3D8FD1', red: '#E6193C', green: '#29A329', yellow: '#C3A300', purple: '#7D4E8D' },
      { id: 'grayscale-light', name: 'Grayscale Light', bg: '#F5F5F5', bg1: '#EBEBEB', bg2: '#DEDEDE', fg: '#2B2B2B', muted: '#767676', accent: '#4A4A4A', red: '#666666', green: '#555555', yellow: '#707070', purple: '#606060' },
      { id: 'dayfox', name: 'Dayfox', bg: '#F6F2EE', bg1: '#EAE4DE', bg2: '#DED8D2', fg: '#352C24', muted: '#837A72', accent: '#2848A9', red: '#A5222F', green: '#396847', yellow: '#AC5402', purple: '#6E33C4' },
      { id: 'dawnfox', name: 'Dawnfox', bg: '#FAF4ED', bg1: '#F2E9E1', bg2: '#EADDD5', fg: '#575279', muted: '#9893A5', accent: '#286983', red: '#B4637A', green: '#618774', yellow: '#EA9D34', purple: '#907AA9' },
      { id: 'zenburn-light', name: 'Zenburn Light', bg: '#F5F0E1', bg1: '#EFE9D8', bg2: '#E3DCC8', fg: '#3F3F3F', muted: '#6F6F5F', accent: '#5F7F5F', red: '#A05A5A', green: '#4F7F4F', yellow: '#8F6F00', purple: '#8F5F8F' },
      { id: 'base16-ocean-light', name: 'Base16 Ocean Light', bg: '#EFF1F5', bg1: '#DFE1E8', bg2: '#C0C5CE', fg: '#2B303B', muted: '#65737E', accent: '#4F6D8C', red: '#BF616A', green: '#5F7F5F', yellow: '#9A6B00', purple: '#7F5F8F' },
      { id: 'base16-eighties-light', name: 'Base16 Eighties Light', bg: '#F2F0EC', bg1: '#E8E6DF', bg2: '#D3D0C8', fg: '#2D2D2D', muted: '#747369', accent: '#4F7FA8', red: '#C94F52', green: '#4F8F4F', yellow: '#9A6B00', purple: '#8F5F8F' },
      // 以下 7 款的 id 保留以兼容旧偏好；显示名按实际色相与明度重新命名。
      { id: 'cyberpunk-light', name: 'Peach Glow', bg: '#FFF7F0', bg1: '#FFEFE4', bg2: '#FFE8F1', fg: '#12051F', muted: '#6B5B7B', accent: '#C2185B', red: '#D50032', green: '#007A5E', yellow: '#8A5A00', purple: '#6A00B8' },
      { id: 'neon-pop-light', name: 'Lilac Mist', bg: '#FDFBFF', bg1: '#F7F2FF', bg2: '#F1EAFF', fg: '#1B0038', muted: '#6C5B8A', accent: '#7B00FF', red: '#D0004D', green: '#007A5E', yellow: '#8A5A00', purple: '#9D00FF' },
      { id: 'vaporwave-light', name: 'Rosewater', bg: '#FFF5FB', bg1: '#FFEBF7', bg2: '#FFE2F5', fg: '#2E0824', muted: '#8A5B7A', accent: '#C2187A', red: '#C2185B', green: '#00695C', yellow: '#8A5A00', purple: '#7B1FA2' },
      { id: 'ultraviolet-light', name: 'Lavender Haze', bg: '#F8F4FF', bg1: '#F0E8FF', bg2: '#EADFFF', fg: '#24003B', muted: '#755B8A', accent: '#6A00D9', red: '#C2185B', green: '#00796B', yellow: '#8A5A00', purple: '#8A00D4' },
      { id: 'acid-pop-light', name: 'Lime Fizz', bg: '#FAFFE8', bg1: '#F1FFD1', bg2: '#E8FFC2', fg: '#1C2A00', muted: '#647A3A', accent: '#6B8E00', red: '#C21807', green: '#2E7D32', yellow: '#8A6A00', purple: '#7B00B8' },
      { id: 'synth-city-light', name: 'Apricot Paper', bg: '#FFF8F0', bg1: '#FFEFE0', bg2: '#FFE8D0', fg: '#241100', muted: '#7A5B3A', accent: '#C2410C', red: '#C2185B', green: '#00796B', yellow: '#8A5A00', purple: '#6A1B9A' },
      { id: 'cherry-bomb-light', name: 'Cherry Blossom', bg: '#FFF5F8', bg1: '#FFE8F0', bg2: '#FFDDE9', fg: '#30081A', muted: '#8A5B6A', accent: '#C2185B', red: '#C21807', green: '#00695C', yellow: '#8A5A00', purple: '#8A00B8' },
      { id: 'cyberdream-light', name: 'Cyberdream Light', bg: '#FFFFFF', bg1: '#EAEAEA', bg2: '#ACACAC', fg: '#16181A', muted: '#7B8496', accent: '#0057D1', red: '#D11500', green: '#008B0C', yellow: '#997B00', purple: '#A018FF', source: 'https://github.com/scottmckendry/cyberdream.nvim' },
      { id: 'flexoki-light', name: 'Flexoki Light', bg: '#FFFCF0', bg1: '#F2F0E5', bg2: '#E6E4D9', fg: '#100F0F', muted: '#6F6E69', accent: '#205EA6', red: '#AF3029', green: '#66800B', yellow: '#AD8301', purple: '#5E409D', source: 'https://github.com/kepano/flexoki' },
      { id: 'melange-light', name: 'Melange Light', bg: '#F1F1F1', bg1: '#E9E1DB', bg2: '#D9D3CE', fg: '#54433A', muted: '#7D6658', accent: '#465AA4', red: '#BF0021', green: '#3A684A', yellow: '#A06D00', purple: '#904180', source: 'https://github.com/savq/melange-nvim' }
    ]

    for (const theme of LIGHT_THEMES) theme.scheme = 'light'

    // 下拉菜单按风格分组；这里只调整显示顺序，不改变主题数据数组与配对关系。
    const DARK_GROUPS = [
      { id: 'classic', label: '经典', ids: ['ayu-dark', 'ayu-mirage', 'dracula', 'github-dark', 'github-dark-high-contrast', 'gruvbox-dark-soft', 'material-palenight', 'night-owl', 'one-dark-pro', 'solarized-dark', 'tokyo-night-moon', 'tokyo-night-night', 'tokyo-night-storm', 'darcula', 'andromeda', 'aura', 'monokai', 'sonokai'] },
      { id: 'vivid', label: '高饱和', ids: ['shades-of-purple', 'cobalt2', 'synthwave-84', 'cyberdream', 'cyberpunk', 'neon-noir', 'vaporwave', 'ultraviolet', 'acid-pop', 'synth-city', 'laser-lime', 'cherry-bomb'] },
      { id: 'soft', label: '柔和', ids: ['catppuccin-mocha', 'everforest-dark', 'github-dark-dimmed', 'kanagawa-dragon', 'kanagawa-wave', 'nord', 'rose-pine', 'rose-pine-moon', 'vitesse-dark', 'poimandres', 'iceberg-dark', 'grayscale-dark', 'nightfox', 'duskfox', 'catppuccin-macchiato', 'catppuccin-frappe', 'horizon'] },
      { id: 'retro', label: '复古', ids: ['tomorrow-night', 'oceanic-next', 'seoul256', 'base16-default-dark', 'atelier-dune-dark', 'atelier-lakeside-dark', 'atelier-seaside-dark', 'zenburn', 'base16-ocean-dark', 'base16-eighties-dark'] }
    ]
    const LIGHT_GROUPS = [
      { id: 'classic', label: '经典', ids: ['alucard', 'ayu-light', 'github-light', 'github-light-high-contrast', 'material-lighter', 'night-owl-light', 'one-light', 'solarized-light', 'tokyo-night-day', 'bluloco-light', 'fleet-light', 'visual-studio-light', 'xcode-light', 'snazzy-light', 'cyberdream-light'] },
      { id: 'warm', label: '暖色', ids: ['cyberpunk-light', 'neon-pop-light', 'vaporwave-light', 'ultraviolet-light', 'acid-pop-light', 'synth-city-light', 'cherry-bomb-light', 'flexoki-light', 'melange-light'] },
      { id: 'soft', label: '柔和', ids: ['catppuccin-latte', 'everforest-light', 'kanagawa-lotus', 'nord-light', 'rose-pine-dawn', 'vitesse-light', 'min-light', 'quiet-light', 'iceberg-light', 'grayscale-light', 'dayfox', 'dawnfox'] },
      { id: 'retro', label: '复古', ids: ['gruvbox-light', 'papercolor-light', 'tomorrow', 'oceanic-next-light', 'seoul256-light', 'base16-default-light', 'atelier-dune-light', 'atelier-lakeside-light', 'atelier-seaside-light', 'zenburn-light', 'base16-ocean-light', 'base16-eighties-light'] }
    ]

    function groupThemes(themes, groups) {
      const byId = new Map(themes.map(function (theme) { return [theme.id, theme] }))
      const used = new Set()
      const result = groups.map(function (group) {
        const items = []
        for (const id of group.ids) {
          const theme = byId.get(id)
          if (theme) {
            items.push(theme)
            used.add(id)
          }
        }
        return { id: group.id, label: group.label, themes: items }
      }).filter(function (group) { return group.themes.length > 0 })
      const rest = themes.filter(function (theme) { return !used.has(theme.id) })
      if (rest.length > 0) result.push({ id: 'other', label: '其他', themes: rest })
      return result
    }

    function menuItemsFor(groups) {
      const items = []
      groups.forEach(function (group, index) {
        if (index > 0) items.push({ type: 'separator', id: 'separator-' + group.id })
        items.push({ type: 'label', id: 'label-' + group.id, text: group.label })
        for (const theme of group.themes) items.push({ id: theme.id, label: theme.name })
      })
      return items
    }

    const THEMES = DARK_THEMES.concat(LIGHT_THEMES)
    const THEME_MAP = new Map(THEMES.map(function (theme) { return [theme.id, theme] }))
    const DARK_SET = new Set(DARK_THEMES.map(function (theme) { return theme.id }))
    const LIGHT_SET = new Set(LIGHT_THEMES.map(function (theme) { return theme.id }))
    const DEFAULT_DARK = 'tokyo-night-storm'
    const DEFAULT_LIGHT = 'tokyo-night-day'

    // 可选配对：只记录真实同源或观感接近的深浅组合；未列出的主题使用默认对侧主题。
    const LIGHT_FOR_DARK = {
      'ayu-dark': 'ayu-light',
      'ayu-mirage': 'ayu-light',
      'catppuccin-mocha': 'catppuccin-latte',
      dracula: 'alucard',
      'everforest-dark': 'everforest-light',
      'github-dark': 'github-light',
      'github-dark-dimmed': 'github-light',
      'github-dark-high-contrast': 'github-light-high-contrast',
      'gruvbox-dark-soft': 'gruvbox-light',
      horizon: 'github-light',
      'kanagawa-dragon': 'kanagawa-lotus',
      'kanagawa-wave': 'kanagawa-lotus',
      'material-palenight': 'material-lighter',
      'night-owl': 'night-owl-light',
      nord: 'nord-light',
      'one-dark-pro': 'one-light',
      'rose-pine': 'rose-pine-dawn',
      'rose-pine-moon': 'rose-pine-dawn',
      'solarized-dark': 'solarized-light',
      'tokyo-night-moon': 'tokyo-night-day',
      'tokyo-night-night': 'tokyo-night-day',
      'tokyo-night-storm': 'tokyo-night-day',
      'vitesse-dark': 'vitesse-light',
      andromeda: 'bluloco-light',
      aura: 'visual-studio-light',
      cobalt2: 'quiet-light',
      darcula: 'fleet-light',
      monokai: 'papercolor-light',
      poimandres: 'min-light',
      'shades-of-purple': 'xcode-light',
      'synthwave-84': 'snazzy-light',
      'tomorrow-night': 'tomorrow',
      'oceanic-next': 'oceanic-next-light',
      seoul256: 'seoul256-light',
      'iceberg-dark': 'iceberg-light',
      'base16-default-dark': 'base16-default-light',
      'atelier-dune-dark': 'atelier-dune-light',
      'atelier-lakeside-dark': 'atelier-lakeside-light',
      'atelier-seaside-dark': 'atelier-seaside-light',
      'grayscale-dark': 'grayscale-light',
      nightfox: 'dayfox',
      duskfox: 'dawnfox',
      zenburn: 'zenburn-light',
      'base16-ocean-dark': 'base16-ocean-light',
      'base16-eighties-dark': 'base16-eighties-light',
      'catppuccin-macchiato': 'catppuccin-latte',
      'catppuccin-frappe': 'catppuccin-latte',
      cyberdream: 'cyberdream-light'
    }

    const DARK_FOR_LIGHT = {
      alucard: 'dracula',
      'ayu-light': 'ayu-dark',
      'catppuccin-latte': 'catppuccin-mocha',
      'everforest-light': 'everforest-dark',
      'github-light': 'github-dark',
      'github-light-high-contrast': 'github-dark-high-contrast',
      'gruvbox-light': 'gruvbox-dark-soft',
      'kanagawa-lotus': 'kanagawa-wave',
      'material-lighter': 'material-palenight',
      'night-owl-light': 'night-owl',
      'nord-light': 'nord',
      'one-light': 'one-dark-pro',
      'rose-pine-dawn': 'rose-pine-moon',
      'solarized-light': 'solarized-dark',
      'tokyo-night-day': 'tokyo-night-storm',
      'vitesse-light': 'vitesse-dark',
      'bluloco-light': 'andromeda',
      'fleet-light': 'darcula',
      'min-light': 'poimandres',
      'papercolor-light': 'monokai',
      'quiet-light': 'cobalt2',
      'snazzy-light': 'synthwave-84',
      'visual-studio-light': 'aura',
      'xcode-light': 'shades-of-purple',
      tomorrow: 'tomorrow-night',
      'oceanic-next-light': 'oceanic-next',
      'seoul256-light': 'seoul256',
      'iceberg-light': 'iceberg-dark',
      'base16-default-light': 'base16-default-dark',
      'atelier-dune-light': 'atelier-dune-dark',
      'atelier-lakeside-light': 'atelier-lakeside-dark',
      'atelier-seaside-light': 'atelier-seaside-dark',
      'grayscale-light': 'grayscale-dark',
      dayfox: 'nightfox',
      dawnfox: 'duskfox',
      'zenburn-light': 'zenburn',
      'base16-ocean-light': 'base16-ocean-dark',
      'base16-eighties-light': 'base16-eighties-dark',
      'cyberdream-light': 'cyberdream'
    }

    function parseHex(value) {
      const text = String(value || '').trim()
      if (text.length === 4) {
        return {
          r: parseInt(text.charAt(1) + text.charAt(1), 16),
          g: parseInt(text.charAt(2) + text.charAt(2), 16),
          b: parseInt(text.charAt(3) + text.charAt(3), 16)
        }
      }
      if (text.length === 7) {
        return {
          r: parseInt(text.slice(1, 3), 16),
          g: parseInt(text.slice(3, 5), 16),
          b: parseInt(text.slice(5, 7), 16)
        }
      }
      return { r: 0, g: 0, b: 0 }
    }

    function rgba(hex, alpha) {
      const color = parseHex(hex)
      return 'rgba(' + color.r + ', ' + color.g + ', ' + color.b + ', ' + alpha + ')'
    }

    function mix(from, to, weight) {
      const a = parseHex(from)
      const b = parseHex(to)
      const ratio = Math.max(0, Math.min(1, Number(weight) || 0))
      const r = Math.round(a.r + (b.r - a.r) * ratio)
      const g = Math.round(a.g + (b.g - a.g) * ratio)
      const bl = Math.round(a.b + (b.b - a.b) * ratio)
      return '#' + [r, g, bl].map(function (part) {
        const text = part.toString(16)
        return text.length === 1 ? '0' + text : text
      }).join('')
    }

    function channel(value) {
      const unit = value / 255
      return unit <= 0.03928 ? unit / 12.92 : Math.pow((unit + 0.055) / 1.055, 2.4)
    }

    function luminance(hex) {
      const color = parseHex(hex)
      return 0.2126 * channel(color.r) + 0.7152 * channel(color.g) + 0.0722 * channel(color.b)
    }

    function contrast(a, b) {
      const first = luminance(a)
      const second = luminance(b)
      const light = Math.max(first, second)
      const dark = Math.min(first, second)
      return (light + 0.05) / (dark + 0.05)
    }

    function readable(color, surfaces, minimum) {
      const list = Array.isArray(surfaces) ? surfaces : [surfaces]
      const minimumRatio = typeof minimum === 'number' ? minimum : 4.5
      const target = luminance(list[0]) > 0.5 ? '#000000' : '#FFFFFF'
      for (let step = 0; step <= 1.0001; step += 0.04) {
        const candidate = mix(color, target, Math.min(1, step))
        let passing = true
        for (const surface of list) {
          if (contrast(candidate, surface) < minimumRatio) {
            passing = false
            break
          }
        }
        if (passing) return candidate
      }
      return target
    }

    function onColor(hex) {
      const white = contrast('#FFFFFF', hex)
      const black = contrast('#000000', hex)
      return white >= black ? '#FFFFFF' : '#000000'
    }

    // 只维护每套主题的 11 个基础色，其余 token 由这里按比例派生，保证不同主题观感一致。
    function buildTokens(palette) {
      const bg = palette.bg
      const bg1 = palette.bg1
      const bg2 = palette.bg2
      const fg = palette.fg
      const muted = palette.muted
      const accent = palette.accent
      const red = palette.red
      const green = palette.green
      const yellow = palette.yellow
      const purple = palette.purple
      const lightSurface = luminance(bg) > 0.5
      const surfaces = [bg, bg1, bg2]
      const primaryText = readable(fg, surfaces, 4.5)
      const secondary = readable(mix(fg, bg, lightSurface ? 0.12 : 0.2), surfaces, 4.5)
      const tertiary = readable(mix(fg, bg, lightSurface ? 0.3 : 0.36), surfaces, 4.5)
      const caption = readable(mix(fg, bg, lightSurface ? 0.46 : 0.52), surfaces, 4.5)
      const dimmed = readable(mix(fg, bg, lightSurface ? 0.66 : 0.7), surfaces, 3)
      const onAccent = onColor(accent)
      const accentText = readable(accent, surfaces, 4.5)
      const errorText = readable(red, surfaces, 4.5)
      const successText = readable(green, surfaces, 4.5)
      const warnText = readable(yellow, surfaces, 4.5)
      const doneText = readable(purple, surfaces, 4.5)
      const idleText = readable(muted, surfaces, 4.5)
      const hoverAccent = mix(accent, onAccent === '#FFFFFF' ? '#000000' : '#FFFFFF', 0.12)
      return {
        '--dsw-alias-bg-base': bg,
        '--dsw-alias-bg-document-preview': bg,
        '--dsw-alias-bg-layer-1': bg1,
        '--dsw-alias-bg-layer-2': bg2,
        '--dsw-alias-bg-layer-3': mix(bg2, fg, 0.07),
        '--dsw-alias-bg-module-platform': bg2,
        '--dsw-alias-bg-multi-select': bg1,
        '--dsw-alias-bg-skeleton': rgba(fg, 0.08),
        '--dsw-alias-bg-overlay': mix(bg2, muted, 0.45),

        '--dsw-alias-border-inverted': rgba(fg, 0.06),
        '--dsw-alias-border-inverted2': rgba(fg, 0.08),
        '--dsw-alias-border-l1': rgba(fg, 0.06),
        '--dsw-alias-border-l2': rgba(fg, 0.12),
        '--dsw-alias-border-l3': rgba(fg, 0.16),
        '--dsw-alias-border-l4': rgba(fg, 0.2),
        '--dsw-alias-border-selected': accent,

        '--dsw-alias-label-primary': primaryText,
        '--dsw-alias-label-secondary': secondary,
        '--dsw-alias-label-tertiary': tertiary,
        '--dsw-alias-label-caption': caption,
        '--dsw-alias-label-dimmed': dimmed,
        '--dsw-alias-label-primary-dimmed': readable(mix(primaryText, bg, 0.1), surfaces, 4.5),
        '--dsw-alias-label-primary-bluish': primaryText,
        '--dsw-alias-label-primary-foreground': onAccent,
        '--dsw-alias-label-primary-inverted': bg,
        '--dsw-alias-label-on-color': onAccent,
        '--dsw-alias-label-deep-diving': readable(mix(accent, fg, 0.45), surfaces, 4.5),
        '--dsw-alias-menu-icon': mix(fg, bg, 0.3),

        '--dsw-alias-brand-primary': accent,
        '--dsw-alias-brand-primary-invert': accent,
        '--dsw-alias-brand-text': accentText,
        '--dsw-alias-button-primary-fill': accent,
        '--dsw-alias-button-primary-hover': hoverAccent,
        '--dsw-alias-button-primary-dimmed': mix(accent, bg2, 0.55),
        '--dsw-alias-button-contrast-fill': accent,
        '--dsw-alias-button-info-fill': accent,
        '--dsw-alias-button-info-hover': hoverAccent,
        '--dsw-alias-button-elevated-fill': mix(bg2, fg, 0.08),
        '--dsw-alias-button-floating-fill': bg2,
        '--dsw-alias-button-floating-hover': mix(bg2, fg, 0.05),
        '--dsw-alias-button-ghost-active-fill': mix(bg2, fg, 0.08),
        '--dsw-alias-button-ghost-active-hover': mix(bg2, fg, 0.12),
        '--dsw-alias-button-ghost-active-border': rgba(fg, 0.18),
        '--dsw-alias-button-tool-bar-fill': rgba(fg, 0.1),
        '--dsw-alias-button-tool-bar-fill-invisible': rgba(bg, 0.36),
        '--dsw-alias-button-tool-bar-hover': rgba(fg, 0.14),

        '--dsw-alias-state-error-primary': errorText,
        '--dsw-alias-state-error-secondary': readable(mix(errorText, fg, 0.2), surfaces, 4.5),
        '--dsw-alias-state-success-primary': successText,
        '--dsw-alias-state-success-secondary': readable(mix(successText, fg, 0.2), surfaces, 4.5),
        '--dsw-alias-state-success-tertiary': mix(green, bg, 0.72),
        '--dsw-alias-state-warn-primary': warnText,
        '--dsw-alias-state-warn-secondary': readable(mix(warnText, fg, 0.2), surfaces, 4.5),
        '--dsw-alias-state-warn-label': warnText,
        '--dsw-alias-state-warn-tertiary': mix(yellow, bg, 0.78),
        '--dsw-alias-state-idle-primary': idleText,
        '--dsw-alias-state-done-primary': doneText,
        '--dsw-alias-state-business-primary': accentText,
        '--dsw-alias-state-business-tertiary': mix(accent, bg, 0.75),

        '--dsw-alias-card-fill': bg1,
        '--dsw-alias-card-fill-hover': mix(bg1, fg, 0.05),
        '--dsw-alias-card-tile-fill': rgba(fg, 0.05),
        '--dsw-alias-hovercard-bg': bg2,
        '--dsw-alias-hovercard-label-primary': primaryText,
        '--dsw-alias-hovercard-label-secondary': secondary,
        '--dsw-alias-hovercard-label-tertiary': tertiary,
        '--dsw-alias-input-major': bg1,
        '--dsw-alias-login-input': bg,
        '--dsw-alias-bubble': bg2,
        '--dsw-alias-bubble-highlight': mix(bg2, fg, 0.08),
        '--dsw-alias-tip': bg2,
        '--dsw-alias-toast-bg': bg2,
        '--dsw-alias-toast-label': primaryText,
        '--dsw-alias-tooltip-bg': mix(bg2, fg, 0.05),
        '--dsw-alias-tooltip-label': primaryText,
        '--dsw-alias-tooltip-key-bg': rgba(fg, 0.14),
        '--dsw-alias-menu-surface-fill': rgba(bg2, 0.94),
        '--dsw-alias-menu-group-header-fill': rgba(bg2, 0.98),
        '--dsw-alias-specific-menu': rgba(bg2, 0.94),
        '--dsw-specific-menu': rgba(bg2, 0.94),
        '--dsw-alias-specific-selector': bg2,
        '--dsw-specific-selector': bg2,
        '--dsw-specific-sidebar-fill': bg1,
        '--dsw-alias-sidebar-nav-item-active': mix(bg2, fg, 0.06),
        '--dsw-alias-sidebar-nav-item-active-accent': rgba(fg, 0.06),
        '--dsw-alias-guide-hero': mix(bg2, fg, 0.14),
        '--dsw-alias-switch-thumb': bg,

        '--dsw-alias-markdown-code-block': bg1,
        '--dsw-alias-code-block': bg1,
        '--dsw-alias-code-block-banner': bg2,
        '--dsw-alias-inline-code': mix(bg2, fg, 0.05),
        '--dsw-alias-markdown-placeholder': bg2,
        '--dsw-alias-markdown-tag': bg2,
        '--dsw-alias-markdown-citation': bg2,
        '--dsw-alias-code-segment-selected': bg2,
        '--dsw-alias-code-segment-unselected': bg1,
        '--dsw-alias-scrollbar-bg-l1': mix(bg2, fg, 0.14),
        '--dsw-alias-scrollbar-hover-l1': mix(bg2, fg, 0.22),
        '--dsw-alias-scrollbar-bg-l2': mix(bg2, fg, 0.18),
        '--dsw-alias-scrollbar-hover-l2': mix(bg2, fg, 0.26),

        '--dsw-alias-interactive-bg-hover': rgba(fg, 0.08),
        '--dsw-alias-interactive-bg-hover-solid': bg2,
        '--dsw-alias-interactive-bg-active': rgba(fg, 0.14),
        '--dsw-alias-interactive-bg-hover-accent': rgba(accent, 0.22),
        '--dsw-alias-interactive-bg-hover-danger': rgba(red, 0.16),
        '--dsw-alias-link': accentText,
        '--dsw-alias-trajectory-accent': accentText,
        '--dsw-alias-chart-messages': accent,
        '--dsw-alias-chart-system': muted,
        '--dsw-alias-chart-tools': purple,

        // 设置页卡片、遮罩、代码与 diff 等次级表面
        '--dsw-alias-settings-card-fill': bg1,
        '--dsw-alias-settings-card-stroke': rgba(fg, 0.12),
        '--dsw-alias-bg-document-selection': rgba(accent, 0.28),
        '--dsw-alias-label-document-preview': primaryText,
        '--dsw-alias-bg-mask-1': rgba(bg, 0.66),
        '--dsw-alias-bg-mask-2': rgba(bg, 0.78),
        '--dsw-alias-bg-mask-3': rgba(bg, 0.9),
        '--dsw-alias-bg-mask-photo': rgba(bg, 0.72),
        '--dsw-alias-bg-mask-drop': rgba(bg2, 0.9),
        '--dsw-alias-border-l2-darkmode-thin': rgba(fg, 0.12),
        '--dsw-alias-brand-primary-new-colorprimary-new-color': accent,
        '--dsw-alias-hovercard-state-done': doneText,
        '--dsw-alias-hovercard-state-error': errorText,

        '--dsw-alias-illustration-background': bg1,
        '--dsw-alias-illustration-backing': bg2,
        '--dsw-alias-illustration-detail': mix(accent, fg, 0.3),
        '--dsw-alias-illustration-inset': bg,
        '--dsw-alias-illustration-surface': bg2,
        '--dsw-alias-illustration-shadow': rgba(bg, 0.6),
        '--dsw-alias-json-tree-hover': rgba(fg, 0.08),
        '--dsw-alias-json-tree-icon': idleText,
        '--dsw-alias-json-tree-keyword': doneText,
        '--dsw-alias-json-tree-number': warnText,
        '--dsw-alias-json-tree-property': accentText,
        '--dsw-alias-json-tree-punctuation': tertiary,
        '--dsw-alias-json-tree-string': successText,
        '--dsw-alias-label-deep-diving-shimmer': rgba(fg, 0.55),
        '--dsw-alias-label-shimmer': rgba(fg, 0.4),

        '--dsw-alias-markdown-code-block-banner': bg2,
        '--dsw-alias-markdown-code-segment-selected': bg2,
        '--dsw-alias-markdown-code-segment-unselected': bg1,
        '--dsw-alias-markdown-inline-code': mix(bg2, fg, 0.05),
        '--dsw-alias-code-diff-added': rgba(green, 0.18),
        '--dsw-alias-code-diff-deleted': rgba(red, 0.18),
        '--dsw-alias-file-diff-added-bg': rgba(green, 0.12),
        '--dsw-alias-file-diff-added-gutter': rgba(green, 0.3),
        '--dsw-alias-file-diff-added-marker': green,
        '--dsw-alias-file-diff-deleted-bg': rgba(red, 0.12),
        '--dsw-alias-file-diff-deleted-gutter': rgba(red, 0.3),
        '--dsw-alias-file-diff-deleted-marker': red,
        '--dsw-alias-toast-action': accentText,
        '--dsw-alias-turn-trigger-bg': bg1,
        '--dsw-alias-turn-trigger-bg-hover': bg2,
        '--dsw-alias-onboarding-accent': accent,
        '--dsw-alias-onboarding-card-fill': rgba(bg2, 0.8),
        '--dsw-alias-onboarding-secondary-fill': mix(bg2, fg, 0.08),
        '--dsw-alias-onboarding-checkbox-border': rgba(fg, 0.2),

        // 真实 specific 变量：气泡、侧栏玻璃层与输入框
        '--dsw-specific-bubble': mix(bg2, accent, 0.1),
        '--dsw-specific-bubble-highlight': mix(bg2, accent, 0.2),
        '--dsw-specific-file-upload-track': rgba(fg, 0.1),
        '--dsw-specific-guide-hero': mix(bg2, fg, 0.14),
        '--dsw-specific-sidebar-right-flash': rgba(accent, 0.18),
        '--dsw-specific-input-major': bg1,
        '--dsw-specific-login-input': bg,
        '--dsw-specific-sidebar-nav-item-active': rgba(accent, 0.14),
        '--dsw-specific-sidebar-nav-item-active-accent': accent,
        '--dsw-specific-tip': bg2,
        '--dsw-specific-sidebar-glass-collapsed-fill': rgba(bg1, 0.72),
        '--dsw-specific-sidebar-glass-collapsed-hover': rgba(bg1, 0.86),
        '--dsw-specific-sidebar-glass-fill': rgba(bg1, 0.88),
        '--dsw-specific-sidebar-glass-hover': rgba(bg2, 0.9),
        '--dsw-specific-sidebar-tint': rgba(accent, 0.05),
        '--dsw-specific-sidebar-wash-bottom': rgba(accent, 0.1),
        '--dsw-specific-sidebar-wash-bottom-clear': rgba(accent, 0),
        '--dsw-specific-sidebar-wash-top': rgba(accent, 0.1),
        '--dsw-specific-sidebar-wash-top-clear': rgba(accent, 0),

        '--dsw-menu-surface-fill': rgba(bg2, 0.94),
        '--dsw-elevation-stroke-color': rgba(fg, 0.12),
        '--dsw-focus-ring-color': rgba(accent, 0.55)
      }
    }

    const store = {
      darkThemeId: DEFAULT_DARK,
      lightThemeId: DEFAULT_LIGHT,
      saved: null,
      status: null,
      hydrated: false,
      interacted: false
    }
    const listeners = new Set()

    function snapshot() {
      return {
        darkThemeId: store.darkThemeId,
        lightThemeId: store.lightThemeId,
        saved: store.saved,
        status: store.status,
        hydrated: store.hydrated
      }
    }

    function emit() {
      for (const listener of Array.from(listeners)) {
        try { listener() } catch (error) {}
      }
    }

    function subscribe(listener) {
      listeners.add(listener)
      return function () { listeners.delete(listener) }
    }

    function trimLeadingSlashes(value) {
      let text = String(value || '')
      while (text.charAt(0) === '/') text = text.slice(1)
      return text
    }

    function endpoint(path) {
      const relative = '/dsh-palette/' + trimLeadingSlashes(path)
      if (typeof document === 'undefined') return relative
      const url = new URL(relative, document.baseURI)
      return url.pathname + url.search
    }

    function normalizePreference(value) {
      if (!value || typeof value !== 'object') return null
      const darkThemeId = typeof value.darkThemeId === 'string' && DARK_SET.has(value.darkThemeId)
        ? value.darkThemeId
        : null
      const lightThemeId = typeof value.lightThemeId === 'string' && LIGHT_SET.has(value.lightThemeId)
        ? value.lightThemeId
        : null
      if (darkThemeId || lightThemeId) {
        return {
          darkThemeId: darkThemeId || DEFAULT_DARK,
          lightThemeId: lightThemeId || DEFAULT_LIGHT
        }
      }
      if (typeof value.themeId === 'string' && THEME_MAP.has(value.themeId)) {
        return pairForTheme(value.themeId)
      }
      return null
    }

    function makePreference(darkThemeId, lightThemeId) {
      return {
        darkThemeId: DARK_SET.has(darkThemeId) ? darkThemeId : DEFAULT_DARK,
        lightThemeId: LIGHT_SET.has(lightThemeId) ? lightThemeId : DEFAULT_LIGHT
      }
    }

    function samePreference(first, second) {
      if (!first || !second) return first === second
      return first.darkThemeId === second.darkThemeId &&
        first.lightThemeId === second.lightThemeId
    }

    function currentPreference() {
      return makePreference(store.darkThemeId, store.lightThemeId)
    }

    function preferenceOfState(state) {
      return makePreference(state.darkThemeId, state.lightThemeId)
    }

    function pairForTheme(themeId) {
      if (themeId && LIGHT_SET.has(themeId)) {
        return { darkThemeId: DARK_FOR_LIGHT[themeId] || DEFAULT_DARK, lightThemeId: themeId }
      }
      if (themeId && DARK_SET.has(themeId)) {
        return { darkThemeId: themeId, lightThemeId: LIGHT_FOR_DARK[themeId] || DEFAULT_LIGHT }
      }
      return { darkThemeId: DEFAULT_DARK, lightThemeId: DEFAULT_LIGHT }
    }

    function buildOverrides(darkThemeId, lightThemeId) {
      const darkDefinition = THEME_MAP.get(darkThemeId) || THEME_MAP.get(DEFAULT_DARK)
      const lightDefinition = THEME_MAP.get(lightThemeId) || THEME_MAP.get(DEFAULT_LIGHT)
      const darkTokens = buildTokens(darkDefinition)
      const lightTokens = buildTokens(lightDefinition)
      const overrides = {}
      for (const name of Object.keys(darkTokens)) {
        const darkValue = darkTokens[name]
        const lightValue = lightTokens[name]
        if (typeof darkValue === 'string' && typeof lightValue === 'string') {
          overrides[name] = { light: lightValue, dark: darkValue }
        }
      }
      return overrides
    }

    function readCache() {
      try {
        if (typeof localStorage === 'undefined') return undefined
        const keys = [CACHE_KEY, LEGACY_CACHE_KEY]
        for (const key of keys) {
          const raw = localStorage.getItem(key)
          if (!raw) continue
          const parsed = JSON.parse(raw)
          if (!parsed || typeof parsed !== 'object') continue
          if (!('darkThemeId' in parsed) && !('lightThemeId' in parsed) && !('themeId' in parsed) && !('mode' in parsed)) continue
          if (key === LEGACY_CACHE_KEY) {
            try {
              localStorage.setItem(CACHE_KEY, raw)
              localStorage.removeItem(LEGACY_CACHE_KEY)
            } catch (migrationError) {}
          }
          return normalizePreference(parsed)
        }
        return undefined
      } catch (error) {
        return undefined
      }
    }

    function writeCache(preference) {
      try {
        if (typeof localStorage === 'undefined') return
        if (!preference) {
          localStorage.removeItem(CACHE_KEY)
          localStorage.removeItem(LEGACY_CACHE_KEY)
          return
        }
        localStorage.setItem(CACHE_KEY, JSON.stringify({
          darkThemeId: preference.darkThemeId,
          lightThemeId: preference.lightThemeId,
          savedAt: Date.now()
        }))
        localStorage.removeItem(LEGACY_CACHE_KEY)
      } catch (error) {}
    }

    async function requestPreference(preference) {
      const response = await fetch(endpoint('api/preference'), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(preference)
      })
      if (!response.ok) {
        let message = 'HTTP ' + response.status
        try {
          const payload = await response.json()
          if (payload && payload.error) message = payload.error
        } catch (error) {}
        throw new Error(message)
      }
      return response.json()
    }

    const styles = {
      row: {
        display: 'flex',
        alignItems: 'center',
        flexWrap: 'nowrap',
        gap: '16px',
        padding: '16px 0',
        borderBottom: '0.5px solid var(--dsw-alias-border-l2, rgba(255, 255, 255, 0.12))'
      },
      text: {
        flex: '1 1 auto',
        minWidth: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: '4px'
      },
      title: {
        fontSize: '14px',
        fontWeight: 400,
        lineHeight: '22px',
        color: 'var(--dsw-alias-label-primary, #F9FAFB)'
      },
      controls: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        flex: '0 0 auto',
        flexWrap: 'nowrap'
      },
      picker: {
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px'
      },
      selector: {
        display: 'inline-flex',
        alignItems: 'center',
        gap: '12px',
        height: '36px',
        minWidth: '168px',
        maxWidth: '224px',
        padding: '0 14px',
        border: 'none',
        borderRadius: 'var(--dsw-radius-md, 8px)',
        background: 'var(--dsw-alias-bg-module-platform, #353638)',
        color: 'var(--dsw-alias-label-primary, #F9FAFB)',
        font: 'inherit',
        fontSize: '14px',
        lineHeight: '22px',
        cursor: 'pointer',
        boxSizing: 'border-box',
        textAlign: 'left'
      },
      selectorHover: {
        background: 'var(--dsw-alias-interactive-bg-hover, rgba(255, 255, 255, 0.08))'
      },
      selectorLabel: {
        flex: '1 1 auto',
        minWidth: 0,
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap'
      },
      chevronBox: {
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flex: '0 0 auto',
        width: '16px',
        height: '16px'
      },
      chevronFallback: {
        width: '6px',
        height: '6px',
        marginTop: '-4px',
        borderRight: '1.5px solid currentColor',
        borderBottom: '1.5px solid currentColor',
        transform: 'rotate(45deg)'
      },
      select: {
        appearance: 'none',
        WebkitAppearance: 'none',
        height: '36px',
        minWidth: '168px',
        maxWidth: '224px',
        padding: '0 38px 0 14px',
        border: 'none',
        borderRadius: 'var(--dsw-radius-md, 8px)',
        background: 'var(--dsw-alias-bg-module-platform, #353638)',
        color: 'var(--dsw-alias-label-primary, #F9FAFB)',
        font: 'inherit',
        fontSize: '14px',
        lineHeight: '22px',
        cursor: 'pointer',
        backgroundImage: 'url(data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20width=%2212%22%20height=%2212%22%20viewBox=%220%200%2012%2012%22%3E%3Cpath%20d=%22M3%204.5%206%207.5%209%204.5%22%20fill=%22none%22%20stroke=%22%238B919C%22%20stroke-width=%221.4%22%20stroke-linecap=%22round%22%20stroke-linejoin=%22round%22/%3E%3C/svg%3E)',
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'right 14px center',
        backgroundSize: '12px 12px'
      },
      pairLabelText: {
        fontSize: '12px',
        lineHeight: '18px',
        color: 'var(--dsw-alias-label-caption, #81858C)'
      },
      statusLine: {
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        minHeight: '18px'
      },
      status: {
        fontSize: '12px',
        lineHeight: '18px',
        color: 'var(--dsw-alias-label-caption, #81858C)'
      },
      statusError: {
        color: 'var(--dsw-alias-state-error-primary, #F25A5A)'
      },
      retry: {
        padding: '0',
        border: 'none',
        background: 'none',
        color: 'var(--dsw-alias-label-caption, #81858C)',
        font: 'inherit',
        fontSize: '12px',
        lineHeight: '18px',
        textDecoration: 'underline',
        cursor: 'pointer'
      }
    }

    const OVERRIDE_SOURCE = 'dsh-palette'

    function ThemePicker(props) {
      const [open, setOpen] = useState(false)
      const [hovered, setHovered] = useState(false)
      const kind = props.kind
      const label = kind === 'dark' ? '深色' : '浅色'
      const selected = THEME_MAP.get(props.value)
      const labelText = selected ? selected.name : '选择主题'
      const grouped = groupThemes(props.items, props.groups || [])
      const items = menuItemsFor(grouped)
      const chevron = h('span', { style: styles.chevronBox, 'aria-hidden': 'true' },
        IconChevronDownOutlineRegular
          ? h(IconChevronDownOutlineRegular, { width: 16, height: 16 })
          : h('span', { style: styles.chevronFallback })
      )
      const button = h('button', {
        type: 'button',
        'aria-haspopup': 'menu',
        'aria-expanded': open ? 'true' : 'false',
        'aria-label': label + '主题',
        title: label + '主题：' + labelText,
        onClick: function () { setOpen(!open) },
        onMouseEnter: function () { setHovered(true) },
        onMouseLeave: function () { setHovered(false) },
        style: hovered ? Object.assign({}, styles.selector, styles.selectorHover) : styles.selector
      },
        h('span', { style: styles.selectorLabel }, labelText),
        chevron
      )
      if (Menu) {
        return h('div', { style: styles.picker },
          h('span', { style: styles.pairLabelText }, label),
          h(Menu, {
            open: open,
            onClose: function () { setOpen(false) },
            portal: true,
            align: 'end',
            selectedId: props.value,
            items: items,
            onSelect: function (id) {
              setOpen(false)
              props.onSelect(id)
            },
            anchor: button
          })
        )
      }
      return h('label', { style: styles.picker },
        h('span', { style: styles.pairLabelText }, label),
        h('select', {
          value: props.value,
          onChange: function (event) {
            props.onSelect(event && event.target ? event.target.value : '')
          },
          style: styles.select,
          title: label + '主题',
          'aria-label': label + '主题'
        }, grouped.map(function (group) {
          return h('optgroup', { key: group.id, label: group.label }, group.themes.map(function (item) {
            return h('option', { key: item.id, value: item.id }, item.name)
          }))
        }))
      )
    }

    function apply(ctx) {
      const getService = function (name) {
        return typeof ctx.get === 'function' ? ctx.get(name) : null
      }
      const theme = ctx.theme || getService('theme')
      if (!theme) return
      const slots = ctx.slots || getService('slots')
      const canOverride = typeof theme.overrideTokens === 'function'
      if (!canOverride) console.warn('[dsh-palette] 当前主题服务不支持 token 覆盖')
      let overrideDispose = null
      let saveSequence = 0
      let saveQueue = Promise.resolve()
      let disposed = false

      function applyOverrides() {
        if (disposed || !canOverride) return false
        try {
          overrideDispose = theme.overrideTokens(OVERRIDE_SOURCE, buildOverrides(store.darkThemeId, store.lightThemeId))
          return true
        } catch (error) {
          console.warn('[dsh-palette] 应用主题失败', error)
          return false
        }
      }

      function adoptPreference(preference) {
        if (disposed) return
        const next = preference || makePreference(DEFAULT_DARK, DEFAULT_LIGHT)
        store.darkThemeId = next.darkThemeId
        store.lightThemeId = next.lightThemeId
        store.saved = preference
        store.status = null
        applyOverrides()
        emit()
      }

      const cached = readCache()
      adoptPreference(cached || null)

      void (async function hydrate() {
        try {
          const response = await fetch(endpoint('api/preference'), {
            headers: { accept: 'application/json' },
            cache: 'no-store'
          })
          if (disposed || !response.ok) return
          const payload = await response.json()
          if (disposed) return
          const hostPreference = normalizePreference(
            payload && payload.preference !== undefined ? payload.preference : payload
          )
          store.hydrated = true
          if (store.interacted) {
            emit()
            return
          }
          if (hostPreference) {
            adoptPreference(hostPreference)
            writeCache(hostPreference)
            return
          }
          store.saved = null
          if (cached) {
            store.darkThemeId = DEFAULT_DARK
            store.lightThemeId = DEFAULT_LIGHT
            writeCache(null)
            applyOverrides()
          }
          emit()
        } catch (error) {
          // 宿主路由不可用时保留本地预览，设置页仍可操作。
        }
      })()

      function persistPreference() {
        if (disposed) return
        const preference = currentPreference()
        const seq = ++saveSequence
        store.status = 'saving'
        emit()
        const run = function () {
          if (disposed || seq !== saveSequence) return Promise.resolve()
          return requestPreference(preference).then(function () {
            if (disposed || seq !== saveSequence) return
            store.saved = preference
            writeCache(preference)
            store.status = null
            emit()
          }).catch(function (error) {
            if (disposed || seq !== saveSequence) return
            console.warn('[dsh-palette] 保存主题偏好失败', error)
            store.status = 'error'
            emit()
          })
        }
        // Serialize writes: the host is last-write-wins, so requests must keep selection order.
        saveQueue = saveQueue.then(run, run)
      }

      function selectTheme(kind, id) {
        if (disposed) return
        if (kind === 'dark') {
          if (!DARK_SET.has(id)) return
          store.darkThemeId = id
        } else {
          if (!LIGHT_SET.has(id)) return
          store.lightThemeId = id
        }
        store.interacted = true
        applyOverrides()
        emit()
        persistPreference()
      }

      function ThemeRow() {
        const [state, setState] = useState(snapshot())
        useEffect(function () {
          const unsubscribe = subscribe(function () { setState(snapshot()) })
          setState(snapshot())
          return unsubscribe
        }, [])

        const status = state.status
        let statusText = ''
        if (status === 'saving') statusText = '保存中…'
        else if (status === 'error') statusText = '保存失败'
        else if (state.saved && samePreference(state.saved, preferenceOfState(state))) statusText = '已保存'

        return h('div', { style: styles.row },
          h('div', { style: styles.text },
            h('div', { style: styles.title }, '配色'),
            statusText ? h('div', { style: styles.statusLine, role: 'status', 'aria-live': 'polite' },
              h('span', { style: status === 'error' ? Object.assign({}, styles.status, styles.statusError) : styles.status }, statusText),
              status === 'error' ? h('button', {
                type: 'button',
                onClick: persistPreference,
                style: styles.retry
              }, '重试') : null
            ) : null
          ),
          h('div', { style: styles.controls },
            h(ThemePicker, {
              kind: 'dark',
              value: state.darkThemeId,
              items: DARK_THEMES,
              groups: DARK_GROUPS,
              onSelect: function (id) { selectTheme('dark', id) }
            }),
            h(ThemePicker, {
              kind: 'light',
              value: state.lightThemeId,
              items: LIGHT_THEMES,
              groups: LIGHT_GROUPS,
              onSelect: function (id) { selectTheme('light', id) }
            })
          )
        )
      }

      const rowDisposers = []
      let offRows = null
      if (slots && typeof slots.register === 'function') {
        const registerRows = function () {
          try {
            const off = slots.register({ name: SETTINGS_SLOT, id: ROW_ID, order: ROW_ORDER }, ThemeRow)
            if (typeof off === 'function') rowDisposers.push(off)
          } catch (error) {
            console.warn('[dsh-palette] 设置行注册失败', error)
          }
        }
        try {
          if (typeof slots.inject === 'function') {
            offRows = slots.inject(SETTINGS_SLOT, registerRows)
          } else {
            registerRows()
          }
        } catch (error) {
          console.warn('[dsh-palette] 设置行注册失败', error)
        }
      }

      if (typeof ctx.effect === 'function') {
        ctx.effect(function () {
          return function () {
            disposed = true
            saveSequence += 1
            if (typeof overrideDispose === 'function') {
              try { overrideDispose() } catch (error) {}
            }
            if (typeof offRows === 'function') {
              try { offRows() } catch (error) {}
            }
            for (const off of rowDisposers) {
              try { off() } catch (error) {}
            }
          }
        }, 'dsh-palette: lifecycle')
      }
    }

    exports.apply = apply
    exports.inject = ['theme', 'slots']
    exports.__internals = {
      THEMES: THEMES,
      DARK_THEMES: DARK_THEMES,
      LIGHT_THEMES: LIGHT_THEMES,
      DARK_GROUPS: DARK_GROUPS,
      LIGHT_GROUPS: LIGHT_GROUPS,
      groupThemes: groupThemes,
      menuItemsFor: menuItemsFor,
      THEME_MAP: THEME_MAP,
      LIGHT_FOR_DARK: LIGHT_FOR_DARK,
      DARK_FOR_LIGHT: DARK_FOR_LIGHT,
      DEFAULT_DARK: DEFAULT_DARK,
      DEFAULT_LIGHT: DEFAULT_LIGHT,
      buildTokens: buildTokens,
      parseHex: parseHex,
      mix: mix,
      luminance: luminance,
      contrast: contrast,
      endpoint: endpoint,
      normalizePreference: normalizePreference,
      makePreference: makePreference,
      samePreference: samePreference,
      currentPreference: currentPreference,
      preferenceOfState: preferenceOfState,
      pairForTheme: pairForTheme,
      buildOverrides: buildOverrides,
      ThemePicker: ThemePicker
    }
    return exports
  }
})
