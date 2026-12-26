# 个人主页

双击 `index.html` 就能看。平时只需要改 `content.js` 一个文件，存盘后刷新页面。

## 加一篇论文

在 `content.js` 的 `PAPERS` 里，把下面这段贴到最前面，新的在上：

```js
  {
    title: '论文标题',
    authors: 'Yufei Xia, 合作者',
    venue: 'ACL 2027',
    line: '一句大白话，说清这篇做了什么。',
    links: { Paper: 'https://arxiv.org/abs/...', Code: 'https://github.com/...' },
    image: 'img/papers/图名.webp',
    alt: 'One sentence on what the figure shows.',
    big: true,
  },
```

- `big: true` 占一整行，适合代表作。删掉这行就排进 More papers。排在最前面的那篇图最大。
- `image` 是论文里的图，放进 `img/papers/`，宽 1500 以上，白底横图最合适。`alt` 是给读屏软件的说明。读者点图可以放大。
- 暂时没有图：把 `image` 和 `alt` 换成 `tracks: 'fox'`，会自动画一串脚印。可选 `fox`、`hare`、`deer`。
- `line` 和 `links` 可以不写。你的名字会自动加粗。
- 标题里有单引号时，写成 `\'`。
- 共同一作：在作者名后加 `*`，说明文字会自动出现。

## 改其他内容

- 邮箱：改 `ME.emails`，可以放多个。
- 简介和经历：改 `ME.about` 和 `ME.path`。首屏那句话在 `index.html` 里。
- 照片：换掉 `img/yufei.jpg`，竖图，宽 640 左右。
- 软件：改 `SOFTWARE`。前两个是大图，其余是小图。图放进 `img/software/`，800x520 或同样比例。

## 更新线上网站

改完先在本地看一眼，再在这个文件夹里运行：

```
git add -A
git commit -m "Update homepage"
git push
```

一两分钟后 https://yufeixia.github.io 会更新。
