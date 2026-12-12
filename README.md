# 塘鵝環遊香港 · Pelican HK

原創 IP：塘鵝阿塘同家人朋友喺香港 18 區踩單車，每區一條主題街道、一個故事。

**狀態：第一期已生成，等 Giselle 驗收。未經 Giselle 驗收、Johnson 批准，唔會開 GitHub Pages，亦唔好對外宣傳。**

前作：[《塘鵝的未來街之旅》](https://johnsontamiwt.github.io/pelican-future-ride/)

![中西區](screenshots/districts/01-central.jpg)

## 點玩

下載成個 repo，用瀏覽器打開根目錄嘅 `index.html` 就玩得，唔使裝嘢，亦唔會向外連線。

1. 揀地區、角色、單車（3 區 × 4 角色 × 6 車，自由配搭），撳「出發！」。
2. 一直向前踩，街道無限循環（一圈 480 米）。經過地標會自動打卡，彈出一句小知識，右上角徽章會着。三區共 12 個，記錄存喺你自己部機。
3. 拖曳畫面可以轉視角。「揀過」返去開始畫面。

| 鍵 | 做乜 |
|---|---|
| `1` `2` `3` / `C` | 側面、後面、前面鏡頭 / 輪住轉 |
| `↑` `↓` | 車速（6–32 km/h） |
| 空白鍵 | 暫停、繼續 |
| `M` | 開聲、關聲（預設關） |
| `H` | 收起介面 |
| `Esc` | 返開始畫面 |

### 第一期內容

- **中西區**（朝早）：石板街、半山扶手電梯、國金式高樓、中環摩天輪；電車路軌同叮叮電車。
- **油尖旺**（黃昏入夜，約三分鐘一個循環）：霓虹招牌街、廟街夜市、尖沙咀鐘樓、星光大道；的士、巴士、小巴、天星式渡輪。
- **沙田**（午後）：車公廟、城門河同瀝源橋、萬佛寺、望夫石；塘嬸、塘仔、阿鷗哥、阿雀一齊踩車，河上有龍舟同賽艇。
- **單車**：Road Bike、Mountain Bike、Dahon 式、Brompton 式、Birdy 式、Alex Moulton 式。
- **角色**：阿塘、小鷗、塘妹、塘叔，造型講解見 [characters/README.md](characters/README.md)。

截圖全部由成品影出嚟：[districts](screenshots/districts)、[landmarks](screenshots/landmarks)、[bikes](screenshots/bikes)、[characters](screenshots/characters)、[ui](screenshots/ui)。

## 架構

```
index.html            打包好嘅成品（由 npm run build 產生，唔好手改）
characters/roster.js  四個角色嘅造型參數
stories/              故事集（三章初稿）
game/src/
  main.js             狀態、鏡頭、打卡、介面、自適應畫質
  rider/              塘鵝：身體、羽毛、嘴、衣物、IK 腳；minirider.js 係沿途單車友
  bikes/              specs.js 六款車嘅參數，frames.js 車架，bike.js 組裝同傳動
  districts/          kit.js 街道工具，props.js 街道傢俬同車輛，三區各一個檔，data.js 地標資料
  sound.js            合成音效
game/tools/           build、thumbs、shots、test
```

- 用 Three.js 即時畫，冇外部模型、圖片或者聲音檔。
- 每架車只有一份參數。車座同車把嘅位置會按車手體型計，翼長喺換車嗰陣重新生成，隻腳用雙骨 IK 鎖住踏板，所以冇逐款手調。
- 轆嘅轉角等於路程除以半徑，曲柄轉角等於轆乘以齒比。

```bash
npm install
npm run build    # 打包 index.html
npm test         # 自動檢查（要有 Google Chrome）
npm run shots    # 重新影 screenshots/
npm run thumbs   # 重新影選單縮圖，之後要再 build
```

## 測試過乜

全部喺**同一部 Intel i7 Mac（macOS）、Google Chrome 無頭模式**做：

- 24 個角色×單車配搭，每個量 24 個踩踏位置：腳掌同踏板、翼尖同把套、身體同車架、小腿同車架。
- 72 個地區×角色×單車配搭逐個載入，冇 JavaScript 錯誤，冇對外連線。
- 選單、三鏡頭、車速、暫停、拖曳、聲音掣、打卡、重開頁面之後徽章仲喺度。
- 九個視窗大細，由 360×740 到 1920×1080，檢查介面有冇出界、疊住或者遮住主角。
- 流暢度：1440×900、像素比 2、預設畫質，三區都量到 60fps。鎖最高畫質（`#quality=3`）嘅油尖旺喺呢部機約 36fps，截圖就係用呢級影。

## 已知限制

- **未喺真手機測試。** 手機版面只係用 Chrome 模擬視窗大細，觸控手感、發熱同實際幀數都未知。
- **未喺 Safari、Firefox、Edge、Windows、Android、iOS 測試。**
- 聲音只測過個掣有反應，未用耳仔逐區校過。
- 唔係開放世界：只可以向前踩，冇轉彎、碰撞同交通燈。
- 每區係濃縮咗嘅主題街，唔係真實地圖。地標之間嘅距離、方向同比例都改過，例如石板街同摩天輪喺現實唔會喺同一條街。
- 地標、車輛、單車都係神似造型。摩天輪畫咗 28 個車廂（真實係 42 個），鐘樓矮過真實比例。
- 行經地標嗰陣，街上嘅車會自動讓開，唔遮住個景。
- 中文字用裝置本身嘅字體，唔同系統睇落會有少少唔同。
- 要有 WebGL 2。效能唔夠會自動降解像度同關倒影。

## 小知識資料來源

有爭議嘅數字冇放入卡。文字由 Claude Code 撰寫，發佈前請再核對一次。

- 石板街：[Wikipedia](https://en.wikipedia.org/wiki/Pottinger_Street)、[當代中國](https://www.ourchinastory.com/en/14679/)
- 半山扶手電梯：[機電工程署](https://www.emsd.gov.hk/minisites/voice/en/issue35/p8.html)、[Wikipedia](https://en.wikipedia.org/wiki/Central%E2%80%93Mid-Levels_escalator)
- 國金二期：[Wikipedia](https://simple.wikipedia.org/wiki/Two_International_Finance_Centre)　摩天輪：[Wikipedia](https://en.wikipedia.org/wiki/Hong_Kong_Observation_Wheel)
- 霓虹招牌：[鳳凰網](https://news.ifeng.com/c/8QzGIEDOv0n)　廟街：[Wikipedia](https://en.wikipedia.org/wiki/Temple_Street,_Hong_Kong)
- 尖沙咀鐘樓：[Wikipedia](https://en.wikipedia.org/wiki/Clock_Tower,_Hong_Kong)、[當代中國](https://www.ourchinastory.com/zh/2949)　星光大道：[當代中國](https://www.ourchinastory.com/zh/3864)
- 車公廟：[Gwulo](https://gwulo.com/node/34556)　城門河：[Wikipedia](https://en.wikipedia.org/wiki/Shing_Mun_River)
- 萬佛寺：[Wikipedia](https://en.wikipedia.org/wiki/Ten_Thousand_Buddhas_Monastery)　望夫石：[Wikipedia](https://en.wikipedia.org/wiki/Amah_Rock)

## 授權同鳴謝

程式碼跟 [LICENSE](LICENSE)，角色、故事同圖像跟 [LICENSE-CONTENT](LICENSE-CONTENT.md)。成品內含 [three.js](https://threejs.org)（MIT）。引擎底子改自前作《塘鵝的未來街之旅》。

單車型號同地標名只作描述用，同有關品牌、機構冇關係，亦冇用佢哋嘅標誌。

## 開放共創

歡迎 fork 同 submit PR：新地區、新角色、新單車、新故事都得。規矩見 [CONTRIBUTING.md](CONTRIBUTING.md)。
