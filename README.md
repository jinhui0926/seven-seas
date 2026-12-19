# 七海霸業：大航海時代

回合制大航海時代網頁策略遊戲。在真實世界地圖上選擇國家、經營港口、造船、貿易、殖民、打海盜、招募英雄。

- 直接開啟 `index.html` 即可遊玩（需以網頁伺服器提供，例如 GitHub Pages）
- 純前端：HTML + JavaScript，無需建置
- 地圖資料：Natural Earth（經 world-atlas 套件，公有領域）

## Google 登入與雲端存檔

- `firebase-sync.js`：由 `firebase-entry.js` 打包而成（Firebase JS SDK 13.4.0，含 Auth 與 Firestore Lite）。
- 重新打包：`npm i firebase@13.4.0 esbuild` 後執行
  `npx esbuild firebase-entry.js --bundle --minify --format=iife --target=es2020 --outfile=firebase-sync.js`
- 存檔路徑：`users/{uid}/saves/{auto|cloud1|cloud2|cloud3}`，Firestore 安全規則限制只有本人可讀寫。
