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

## ❄️ 冬日祝福子项目（public/winter）

一个独立的静态祝福网页（冬至 × 平安夜 × 圣诞主题，原生 HTML/CSS/JS，零依赖），
放在 `public/winter/` 下，随博客一起构建发布。

- **线上地址**：https://dsaadsa.github.io/artisanhub-blog/winter/
- **博客入口**：顶部导航「❄️ 冬日祝福」+ 首页渐变按钮
- **本地调试**：`npm run dev` 后访问 http://localhost:3000/winter/
  （或直接双击 `public/winter/index.html`，效果完全一致）
- **人生清单填报**：页面含「🌸 人生已完成清单」189 项填报区，可一键推送到
  作者本机的 SQLite 后台（管理面板 http://127.0.0.1:8787/admin/ ，用
  life-checklist-server/start.bat 启动；本仓库不含该本地服务）

### 维护指南

所有文案集中在 `public/winter/js/config.js`：

- `to`：收礼人名字，全站自动替换（模板 `{{to}}`）
- `blessings` / `gifts` / `poke` / `shortBlessings`：各类祝福文案
- `events`：节日倒计时定义（month 为 0 基，11 = 十二月）
- `checklist`：冬日小事清单（访客勾选保存在浏览器 localStorage）
- `life.api`：人生清单填报后台地址（配套零依赖本地服务 life-checklist-server，
  未启动时填报自动存本地草稿 + 可复制 JSON 手动导入；条目定义在 items.json，189 项）

页面特性：飘雪（可接住幸运雪花）、打字机祝福卡、WebAudio 合成铃声（可静音）、
拆礼物彩带、明信片墙、名字彩蛋。支持 `prefers-reduced-motion` 无障碍降级。

