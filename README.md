# 量子五子棋 · Quantum Gomoku · 量子五目並べ

[中文试玩](https://dyxddd.github.io/quantum-gomoku/?lang=zh) · [Play in English](https://dyxddd.github.io/quantum-gomoku/?lang=en) · [日本語で遊ぶ](https://dyxddd.github.io/quantum-gomoku/?lang=ja)

Each stone has a chance of turning black or white. Place a stone, then decide whether to spend one of your observations to reveal the board. A single observation can give either player five in a row. Play against a friend on the same device or challenge the built-in CPU.

This independent, non-commercial game draws inspiration from [QuizKnock’s video](https://www.youtube.com/watch?v=mitAxA3f4U4). It is unaffiliated with QuizKnock.

非官方、非商业的独立网页小游戏。创意来自 QuizKnock 的[正片](https://www.youtube.com/watch?v=mitAxA3f4U4)和[加赛](https://www.youtube.com/watch?v=92EDyBw_eFk)。本项目与 QuizKnock 无隶属或合作关系。网页不包含视频素材、官方标志或成员肖像。

## 本地运行

在此目录运行 `python -m http.server 4173 --bind 127.0.0.1`，访问 [http://127.0.0.1:4173/](http://127.0.0.1:4173/)。在前台启动的服务器用 Ctrl+C 停止。页面通过原生 ES 模块加载，无需打包或安装依赖。

默认中文、同屏双人、黑先。可使用上方链接指定初始语言，或在右上角切换语言和音效。齿轮可设置棋盘、先手、观测次数和棋子概率。电脑执白。鼠标或触屏选择交叉点，也可以聚焦棋盘后用方向键移动，按回车落子。棋局与复盘保存在当前标签页内存中，刷新即重置。浏览器只在本地记住语言和音效偏好。

## 规则与来源

- [正片 0:35–1:43](https://www.youtube.com/watch?v=mitAxA3f4U4&t=35s) 介绍四种棋子。数字是变黑概率。黑方可下 90 或 70，白方可下 10 或 30。每位玩家下过强子后，自己的下一手必须下普通子。本版允许连续使用普通子。
- [正片 2:08–2:39](https://www.youtube.com/watch?v=mitAxA3f4U4&t=128s) 讲解每人五次、落子后可选观测和同时成五的处理。棋子各自独立抽样，任一方都可能赢，同时成五则观测者胜。没有五连时，保留位置、恢复原概率并换手。
- [正片 3:35–3:52](https://www.youtube.com/watch?v=mitAxA3f4U4&t=215s) 讨论禁手。本版允许斜线、长连和多条连线。[加赛](https://www.youtube.com/watch?v=92EDyBw_eFk&t=40s)再次说明观测后复原，并在约 2:02 改为白先。
- 网页版默认 15 路，另有 13 和 19 路。双方用尽观测仍未分胜负时判和。落满棋盘的玩家自动进行一次免费终局观测，仍无五连则判和。这些是本版的约定。
- 「分析」模拟 5,000 次当前盘面的单次观测，估计黑胜、白胜、无胜者的概率。每次模拟中共享的交叉点只抽样一次。若当前盘面已经观测，则显示实际结果。复盘按事件浏览本局，包括观测时的颜色。悔棋可撤销上次落子及随后的观测，人机模式还会撤回电脑的应手。

## 维护与验证

v0.1 在 GitHub Pages 上从 `main` 根目录发布。入口为 `index.html` 和 `app.mjs`，规则以 `game.mjs` 中的 `Game`、`collapse`、`forecast` 和 `chooseMove` 为准。后者先评估攻防连线，再对最多 8 个候选落点分别模拟至多 400 次观测。界面由 `style.css`、`art.mjs` 和 `assets/` 提供。改动规则后应同步更新 `i18n.mjs` 三语说明、本页与 `game.test.mjs`。运行 `node --test game.test.mjs` 检查规则和翻译。首次本地验证使用 Python 3.13.5 和 Node.js 24.24.0。

<details>
<summary>背景图制作记录</summary>

`assets/twilight.png` 使用内置图像生成工具制作。以下为生成提示词。

Original full-bleed 16:9 wide pixel-art background for a serene Japanese strategy board game, 2048x1152. A panoramic twilight mountain lake in spring, looking across shimmering water to layered distant purple-blue mountains and tiny warm village lights. Dreamy indigo night sky turns to periwinkle, dusty rose and a narrow apricot band at the horizon. Small twinkling four-point stars and wisps of pink-edged pixel clouds. A single lovely warm ivory crescent moon high on the far LEFT at x=10% y=24%, fully in frame. At the LEFT edge near x=7% a small elegant silhouetted Japanese pagoda with glowing orange windows on a dark pine outcrop. At far RIGHT edge an expressive dark twisting cherry tree in full pink bloom, with overhanging branches reaching a little in from upper right and delicate drifting pink petals. On both bottom corners, dark rocky shore, grasses, clusters of small pink flowers and scattered golden fireflies. Layered, luminous, atmospheric and restful, beautiful handcrafted 16-bit Japanese RPG landscape, strong clean pixel clusters and crisp stepped edges, artful limited palette, nostalgic high-end game art. No soft painted brush strokes. Keep center 70% visually tranquil and continuous landscape as it will be covered in gameplay. All main landmarks in the outermost left and right 14% of the image. Horizon at 63% height. No human, no characters, no text, no lettering, no logo, no border, no board, NO UI elements or panels.

</details>
