# Open CIM Agent | CNC machining and mold manufacturing · CNC 加工與模具製造

[Live demo · 線上體驗](https://jaylooloomi.github.io/open-cim-agent/) · [English](#english) · [繁體中文](#繁體中文) · [Quick start · 快速開始](#quick-start) · [License · 授權](LICENSE)

## English

**Open CIM Agent** is an open-source research project for AI-assisted computer-integrated manufacturing (CIM), starting with CNC process planning and injection mold manufacturing. Its browser prototype lets you inspect a virtual factory, trace a part from design to inspection, and see how a failed measurement changes the production plan.

**What runs today?** You can import STEP files, create parametric parts, and explore two interactive 3D examples. The examples use simulated factory data. The assistant uses local rules. The prototype does not control machines or generate production-ready G-code from arbitrary CAD files.

### Try a mold inspection and rework cycle

1. Open the [demo](https://jaylooloomi.github.io/open-cim-agent/) and choose **M-014**, the sensor housing mold. In the control board, select **P-02** and inspect pocket **F-03**.
2. Compare the simulated coordinate measuring machine (CMM) reading of **7.94 mm** with the **8.00 mm** target. Follow the inspection hold through the workflow and engineering workbench.
3. In the 3D cell, approve and complete the simulated rework, then run the inspection again. Check that the reading changes to **8.00 mm** across the four views. The [prototype guide](prototype/README.md) documents the controls and the [browser tests](prototype/test_demo.py) exercise both examples.

### How does the Rev C phone case example work?

The [Rev C geometry experiment](rev-c/README.md) starts from a [phone case STEP file](cases/phone-case-rev-c/product.step). A separate [CadQuery script](rev-c/run.py) builds candidate core, cavity and electrode geometry. It deliberately leaves **0.15 mm** of material in a simulated electrical discharge machining (EDM) operation and recomputes the geometry after rework.

The [report](rev-c/out/report.json) records zero overlap between the product and both mold halves at seven sampled opening distances. It keeps `release` set to `false`. Those samples cannot establish clearance throughout the entire motion or predict shrinkage during injection molding.

### Research roadmap

- **AI-assisted CAD/CAM and CNC machining.** The proposed computer-aided process planning (CAPP) workflow links each feature to a part revision, datum and tolerance. The first verification milestone is to generate candidate NC for a restricted three-axis case and have a separate verifier read the G-code back to detect excess stock and overcuts.
- **Autonomous mold manufacturing.** The proposed workflow tracks electrodes as parts with their own revisions. An electrode must pass inspection before its assigned EDM operation. After rework, a new measurement must support release.
- **Virtual factory and digital twin.** The current Three.js/WebGL views replay simulated events. A live digital twin would require validated equipment models and data from physical machines. The [manufacturing specification](docs/mold-manufacturing-spec.md) describes the planned checks.

## 繁體中文

**Open CIM Agent** 是以 AI Agent 輔助電腦整合製造（CIM）的開源研究專案，從 CNC 製程規劃和射出模具製造開始。你可以在瀏覽器裡追蹤一個零件從設計到檢驗的過程，觀察量測超差如何影響後續組模與返工。

**目前可以做什麼？** 你可以匯入 STEP、建立參數化零件，或操作兩個內建的 3D 虛擬工廠案例。範例使用模擬生產資料，助理採用本機規則。原型沒有連接實體機台，也無法把任意 CAD 檔直接轉成可量產的 G-code。

### 用 M-014 感測器外殼模具走一次檢驗與返工

1. 開啟[線上原型](https://jaylooloomi.github.io/open-cim-agent/)，選擇 **M-014**。在工廠總覽選取 **P-02**，查看 **F-03** 凹槽。
2. 比較三次元量測機（CMM）的模擬讀值 **7.94 mm** 與設計深度 **8.00 mm**。切換到流程管理與工程工作台，查看組模暫停的原因。
3. 在 3D 產線開啟檢驗關卡，核准並派發返工，完成後執行模擬複測。確認四個畫面的讀值同步更新為 **8.00 mm**。詳見[操作手冊](prototype/README.md)與[案例測試](prototype/test_demo.py)。

### Rev C 手機殼如何從產品 STEP 推導模仁？

[Rev C 幾何實驗](rev-c/README.md)使用[手機殼產品 STEP](cases/phone-case-rev-c/product.step) 作為輸入。獨立的 [CadQuery 程式](rev-c/run.py) 建立公模、母模與電極的候選幾何，在模擬放電加工（EDM）時刻意少進 **0.15 mm**，再重算返工後的幾何。

[實驗報告](rev-c/out/report.json)記錄七個開模位置，產品與兩側模仁的交集體積均為零。這些離散抽查無法證明整段運動都不干涉，也未驗證射出收縮，因此報告仍標示 `release: false`。

## Quick start

From the repository root, build the offline prototype with Python 3. The first build downloads and verifies the OCCT WebAssembly dependency. Open `prototype/index.html` in desktop Chrome or Edge.

在儲存庫根目錄執行以下指令。首次建置會下載並核對 OCCT WebAssembly 的 SHA-256。建置後用桌面版 Chrome 或 Edge 開啟 `prototype/index.html`，即可離線操作。

```sh
cd prototype
python3 build.py
```

**Does importing STEP automatically split a mold?** No. The browser converts STEP or STP files up to 20 MB into a display mesh. Importing a file does not create a work order or run the Rev C experiment.

**匯入 STEP 會自動拆模嗎？** 目前支援 20 MB 以內的 STEP 或 STP，瀏覽器會將檔案轉為顯示網格。匯入後不會自動拆模、建立工單或執行 Rev C 實驗。

Imported designs stay in the current browser. Keep your original files because clearing site data can erase local history.
匯入的設計保存在目前的瀏覽器。清除網站資料可能刪除歷史紀錄，請另存原檔。

[Parametric test case · 參數化測件](pilot/README.md) · [Design gallery · 設計圖集](docs/images/README.md) · [Rev C source · 測件來源](cases/phone-case-rev-c/README.md) · [3D interaction tests · 3D 互動測試](prototype/test_scene.py)

## License · 授權

Original project content is licensed under [GPL-3.0-only](LICENSE). Third-party tools and source data retain their respective licenses. Earlier [MIT-licensed versions](https://github.com/jaylooloomi/open-cim-agent/blob/288f09f15c4273084df106f1cd1d8ac3d206d58b/LICENSE) retain their original terms.

本專案自有內容採 [GNU GPLv3](LICENSE)（GPL-3.0-only）。第三方工具與原始資料仍依各自授權。先前以 MIT 授權公開的版本不受影響。

## 工程規劃與實驗紀錄

以下區分自主模具製造的開發規劃與先前獨立實驗。第一個加工驗證目標限定為一般民用測件的三軸單面加工。3D 虛擬工廠目前使用模擬事件，建立即時數位孿生仍需驗證設備模型與實體機台資料。

### 第一版設計原則：從 BOM 追到每一個特徵

**同一零件的版本與特徵 ID，從 CAD 一路連到製程、程式、模擬、量測與返工。** BOM 不是靜態零件表，而是進度入口：展開模具組立，點一個零件看目前工序、下一站與阻塞原因；再點孔、槽或功能面，看設計公差、此版加工與量測證據。若改版後特徵拆分或無法對應，標為待確認，不用相同名稱自動繼承放行。

### 長期路線與驗證關卡

[完整規格：模具製造、CAE、量測與返工](docs/mold-manufacturing-spec.md)

1. **產品／模具設計**：產品 3D → 公母模、模仁、導銷等組立 → BOM、零件圖、三視圖與公差。依工件版本保存 CAE 邊界條件、結果和放行依據。
2. **設計分析（CAE）**：結構應力／變形、熱傳／冷卻不均及熱變形，以及射出模流（充填、保壓、冷卻、成品翹曲）。先逐項用公開基準或解析解驗證，再做不同設計的對照。冷卻水道流體模擬不是射出模流；兩者不可互相代替。現有七套工具測件不代表已整合完整模流。
3. **製程與程式**：按特徵規劃 CNC、成形放電或線切割；拆出的電極本身是有版本的零件，先加工與量測，再供指定放電工序使用。程式依設備和控制器分開後處理，離線模擬不等同於實機放行。
4. **量測與返工**：按同一版圖面基準與公差生成佈點／量測計畫，分開記錄模擬量規與實物結果。量到欠切且仍可修才建返工任務；過切、基準或版本不符先攔下。返工後須複測。
5. **自動線視覺化**：先用 Three.js／WebGL 做離線事件回放，呈現零件、電極、托盤、機台與量測站的移動和阻塞。首版不連接 PLC、機器手臂或實機控制器。

**業界參考：** [上博科技模具智慧製造](https://cimforce.com/cn/intelligent-mold-manufacturing-and-automation-solution-cn/)涵蓋設計、製程、編程、排程、加工與檢測；其[成形放電](https://cimforce.com/products-mom-edm/)、[線切割](https://cimforce.com/products-mom-wedm/)及[町洋自動線案例](https://cimforce.com/projects-dinkle/)呈現了不同工站的銜接。這些是公開的業界參考，不表示本專案已能對接其軟硬體，也不把供應商的功能宣稱當作本專案的驗收結果。

### 主流程與建議目錄

| 階段 | 輸入 → 輸出 | 建議目錄 |
| --- | --- | --- |
| 1. CAD 與出圖 | 設計參數或 STEP → 修訂版 STEP、STL、三視圖及尺寸；保留材料、基準、公差來源 | `cad/` |
| 2. 製程規劃 | STEP、毛坯、刀具庫、機台/裝夾限制 → 孔槽辨識、可達性、粗／中／精加工計畫；未知項不得猜 | `planning/` |
| 3. 刀路與後處理 | 工序、刀具、座標系 → 刀路與帶控制器設定版本的離線 NC；區分模擬格式與機台專用後處理 | `cam/`, `post/` |
| 4. 獨立回讀 | 實際輸出的 NC → 另一套回讀與去料模型，比對過切、殘料、快移、量規與未知指令 | `verify/` |
| 5. 迭代與報告 | 基準、殘料圖、功能量規 → 改一項工序再跑；比對可用性、局部缺陷與加工時間估算 | `cases/`, `reports/` |

先以可程式化工具與 CLI 串接，不急著重寫計算核心。每次 run 都有固定輸入、原始工件版本、工具版本、輸出雜湊、參數與通過/失敗的證據。產生刀路的模組不能自己替自己驗收。基準測件與歷史加工資料隔離，避免 Agent 讀到答案。

### 已試跑的工具與研究候選

| 工具／原型 | 到哪裡 | 還沒證明 |
| --- | --- | --- |
| [Sculta](https://github.com/wrong-nebula/sculta) | 實際試跑 Rust 建模、公模 STL 匯出 | 不是完整 Blender 替代品；標註 PDF 不是靠 Sculta 單獨完成 |
| CadQuery / OCCT＋出圖腳本 | 建複雜手機殼公母模與虛擬成品，輸出 STEP／STL、尺寸三視圖／剖面 PDF。抽查七個合模位置，另用故意過行程確認可抓到碰撞 | 不是連續碰撞證明，也沒有驗收冷卻、頂出、材料收縮或量產 |
| 自製 Python 離線 CAM／NC 回讀 | 公母模粗、中、精加工，輸出 NC 後回讀、去料與殘料圖，依殘料補刀。另一個未提供特徵座標的感測器模仁，模擬殘料約 443 → 250 mm³ | 刀具、刀柄、裝夾、控制器未做完整實機驗收；殘料減少不等於可上機 |
| 自製功能量規與雙路重播 | 電路板小盒與三個測件，證明某些補刀減少殘料卻不改善功能配合；注入過切、低位快移用以查驗 | 不是實物量測、螺紋驗收或真機控制器試跑 |
| Makera Carvera、[Makino F5 Pro 6](https://www.makino.com/en-us/machine-technology/machines/vertical-machining-centers-3-axis/f5-pro-6-vertical-machining-center) | 參考公開機台／刀具資料；後者作離線比較基準 | 未做核准的實機 post、空跑或實切；不能把離線 NC 直接上機 |
| [FreeCAD CAM](https://wiki.freecad.org/CAM_Workbench)、[AnvilCAD](https://github.com/swperb/anvilcad/blob/main/docs/cam/DESIGN.md)、[CAMotics](https://github.com/CauldronDevelopmentLLC/CAMotics) | 研究候選：FreeCAD 用來算指定工序的刀路；AnvilCAD 評估受限 2.5D 的自動規劃；CAMotics 可拿來做第二來源的回讀對照 | 先前內部結果不是這三套跑出來的，尚未接成整套、自動選刀或驗證同一輸出 |
| [CalculiX](https://www.calculix.de/)／OpenFOAM 等 | 另做過開源求解器案例。簡化模仁的翹曲改善約 0.12 µm，小於換網格約 3.7 µm 的差異 | 先不因這個結果改模；冷卻、熱變形是後續模組，不算第一版已整合 |

### 逐步驗收

1. **先重現已知件：** 用同一個合成定位板（平口袋＋盲孔＋通孔）。鎖定毛坯、刀具與基準，產出 CAD、工序、候選 NC、獨立回讀與功能量規結果；刻意加入過切及低位快移確認能攔下。
2. **再換沒看過的工件：** 限定同一加工能力。不給特徵座標，讓 Agent 自己找到問題、補刀並重跑。用基準和留測比較關鍵面合格與人工介入時間；不能只看總殘料。
3. **才往真機走：** 固定實際控制器、合格後處理、完整刀具刀柄與夾具。先由操作員按現場流程完成空跑與測件試切，留下量測記錄，再評估同一套方法對公母模是否適用。
4. **擴大能力：** 第一條鏈穩定後再加入更多操作／機台，接組合式冷卻與熱變形、量測資料回寫。每次新增能力先有獨立對照。

第一個里程碑只驗一件事：在不接機台的前提下，能否從同一個版本的 STEP 可重現地得到候選 NC，並讓獨立驗證指出哪些關鍵面通過、哪些還不能放行。

### 先前實驗索引

以下是 12/11–12/12 的工作項目摘要。此處不收錄既有模型、NC、原始日誌或私人報告。

| 案例 | 已跑過 | 尚未通過 |
| --- | --- | --- |
| 手機殼公模 A／B | Sculta 建模與 STL；B 加拔模斜度、圓角、基準與剖視，STEP／STL 閉合檢查 | 沒有材料收縮、手機實配或實切 |
| 手機殼公母模 C | 相機封膠、內肋、非對稱定位、虛擬成品、抽樣合模與刻意碰撞 | 完整開合、冷卻／頂出／射出驗證 |
| Carvera／Makino 參考刀路 | 粗、中、精；比較補輪廓前後的殘料；再比較兩組離線策略 | 不是控制器專用最終程式；夾具、刀柄、安全行程、空跑、實切未驗 |
| 未見過的感測器外殼模仁 | 不讀建模特徵座標，依殘料找補刀位置；約少 43.5% 模擬殘料，仍有局部未完成 | 未用實物驗證，不以單一案例推論通用性 |
| PCB 小鋁盒 | 模擬 PCB、USB 與固定件量規；部分後續精修不改善功能面 | 真零件與裝配未驗 |
| 軸承座、接頭槽、定位盲孔 | 以不同網格複查停止判定；雙演算法回讀及過切／低位快移偵測；已備試切與量測交接 | 未上機、未量測實物 |
| 開源求解器沙盒 | CalculiX 熱變形、Code_Aster／OpenCourant／Fenris 結構、Elmer 熱、OpenFOAM 流體、openEMS 電磁。OpenCourant 是當次實跑路徑，Fenris 是有限元素函式庫，不是獨立求解器 | 不是本專案內建功能；未驗證完整實體設備；簡化模仁的熱變形改善小於網格差異 |

**有研究、尚未接成主線：** [GCA](https://github.com/dillonhuff/gca)、[OpenAutoPath](https://github.com/dialoug/OpenAutoPath)、[CADAgent](https://github.com/Joshua-Zhang-Jiaquan/cnc)、[CAMBench](https://github.com/v0l/cambench) 分別提供製程／刀路／回讀對照的候選。EDM 單次放電熱模擬、線切割 CAM、3D 表面撒點與 CMM 探針量測是不同能力，暫不列為已通過。後續只採經授權且能在同一個測件重現結果的工具。
