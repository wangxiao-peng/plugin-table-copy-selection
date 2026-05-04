# @nocobase/plugin-table-copy-selection

为 NocoBase `TableV2` 区块提供类似 Surely Vue 的自由选区与复制体验。

> 这是一个第三方 NocoBase 插件，不属于 NocoBase 官方插件。

## 兼容版本

- NocoBase 2.x

## 功能范围

- 单击任意数据单元格，聚焦当前单元格
- 鼠标左键拖拽，形成单个连续矩形选区
- 右键菜单支持 `复制`、`复制整行`、`复制整列`
- `Ctrl+C` / `Cmd+C` 复制当前选区
- 复制内容来自当前页面实际渲染文本，而不是原始 JSON
- 默认排除选择列、展开列和操作列

## 重要约束

- 不注册 ACL、资源、集合或任何后端权限逻辑
- 所有实现都位于当前插件包内，便于企业环境迁移与打包
- 未引入 `axios`，复制链路只依赖浏览器原生 API
- 复制整列仅面向当前页当前结果集，不额外拉取数据

## 启用方式

将插件目录放到 NocoBase 应用的插件目录后启用：

```bash
yarn pm enable @nocobase/plugin-table-copy-selection
```

启用后，在任意表格区块的区块设置中打开 `Enable table copy selection` 即可按表单独生效。

## 开发

在 NocoBase 源码工作区中开发时，可将本仓库放到：

```bash
packages/plugins/@nocobase/plugin-table-copy-selection
```

## 设计器配置项

- `Enable table copy selection`
- `Enable free selection`
- `Enable context menu`
- `Enable copy row`
- `Enable copy column`
- `Exclude action column`
- `Cell separator`
- `Row separator`
- `Clear selection on Esc`

## 本地验证

插件内验证命令：

```bash
yarn test:client packages/plugins/@nocobase/plugin-table-copy-selection
```

建议手工 smoke 检查：

1. 打开一个表格区块并启用 `Enable table copy selection`
2. 左键点击单元格，确认出现高亮焦点
3. 左键拖拽多个单元格，确认形成矩形选区
4. 在选区内右键，确认出现 `复制 / 复制整行 / 复制整列`
5. 按 `Ctrl+C`，确认可粘贴到 Excel / WPS 并按列分开
6. 按 `Esc`，确认选区清空

## 构建与打包

插件级构建命令：

```bash
yarn build packages/plugins/@nocobase/plugin-table-copy-selection
```

官方打包命令：

```bash
yarn nocobase tar @nocobase/plugin-table-copy-selection
```

说明：在源码工作区直接执行声明构建时，`@nocobase/client`、`@nocobase/server`、`@nocobase/flow-engine` 需要已有对应类型产物（`es/*.d.ts` 或 `lib/*.d.ts`）。如果当前仓库尚未生成这些 core 包类型文件，先按仓库标准构建流程完成基础包产物，再执行插件打包。

## License

Apache-2.0
