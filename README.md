# ArtisanHub Blog

A beautiful portfolio blog for artisans and creators, built with Next.js 14 and Tailwind CSS.

## Features

- Responsive design
- Smooth animations with Framer Motion
- Static site generation for fast loading
- Portfolio showcase
- About and contact pages

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Build for Production

```bash
npm run build
```

This will generate a static export in the `out` directory.

## Deployment

Deployed to GitHub Pages using GitHub Actions.

Access the blog at: https://dsaadsa.github.io/artisanhub-blog/

## ✦ 人生已完成清单（public/life）

原「❄️ 冬日祝福」页面已退役（`/winter/` 访问时自动跳转），由独立的
「**人生已完成清单**」网页接替：189 件人生小事，点过的都会发光。
原生 HTML/CSS/JS，零依赖零构建，放在 `public/life/` 随博客一起发布。

- **线上地址**：https://dsaadsa.github.io/artisanhub-blog/life/
- **博客入口**：顶部导航「✦ 人生清单」+ 首页极光渐变按钮
- **主题**：极光星夜 / 白昼纸质双主题（右上角切换，记忆偏好）
- **功能**：9 分类分区+分类进度、搜索/筛选、渐变进度环、里程碑庆祝、
  双击写「一行小记忆」、人生抽签、撤销、导出/导入存档、推送本地数据库、未同步提醒
- **🎮 游戏化**：经验/等级称号、连击 COMBO、星座连线特效、30 秒「追流星」街机小游戏
  （金流星自动点亮人生小事）、10 枚成就墙、WebAudio 音效——游戏进度同样入库，面板可见；
  另有隐藏「银河模式」彩蛋（连点左上角 ✦ 十下）
- **填报后台**：作者本机运行零依赖服务 `life-checklist-server`（Node 22.5+，内置 SQLite，
  不在本仓库内）：管理面板 http://127.0.0.1:8787/admin/ 。
  后台未开启时，填报自动存浏览器草稿，且可复制 JSON 手动导入，数据不丢

### 维护指南

- 文案与后台地址：`public/life/js/config.js`（`to` 换人、`api` 换后端域名）
- 条目增删：改 life-checklist-server 的 `items.json` 后重新生成
  `public/life/js/data/items.js`（两边保持同步）
- 换肤：`public/life/css/tokens.css` 的两组主题变量
- 支持 `prefers-reduced-motion` 无障碍降级

