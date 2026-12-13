# A＋B 首頁獨立驗收 Prompt

請對 **`jaylooloomi/open-machining-agent`** 的 **`dot/home-a-plus-b`** 分支做獨立 review。先記錄分支 HEAD，用乾淨 worktree 建置。範圍只有首頁及相關入口，不覆蓋本機工作、不合併 `main`、不部署。需要修正時請用獨立修正分支並重跑。

## 唯一對照來源

- [homepage-approved.png](homepage-approved.png)：核准視覺原圖（1672 × 941）。
- [frontend-spec.md](frontend-spec.md)：行為、版面、窄版與儲存規格。圖上的名稱、縮圖和日期是示意；實作禁止用假歷史填畫面或把整張截圖當 UI。
- 程式入口：`prototype/design/start.js`、`prototype/design/pro.css`；既有工作區不可受到更動。

## 驗收步驟

1. 在 `prototype/` 執行 `python build.py`、`python test_home.py`、`python test_demo.py`、`python test_scene.py`。記下各命令、commit 和結果。瀏覽器或 WebGL 啟動失敗，標為未驗，不能用靜態檢查代替。可設 `OMA_SCREENSHOTS` 指定自動截圖輸出，必要時以 `CHROMIUM` 指定瀏覽器。
2. 真實開啟生成的首頁。在繁中、1672×941、DPR 1、100% 縮放下，準備可續開、草稿及缺原檔的受控測試資料，等待圖片和字體載入，再截圖。提供原圖與實際頁面並排及差異圖。至少核對頂列、主標題、兩個主要按鈕、續開卡片、主視覺裁切、歷史和範例欄、底部四入口。對各區記錄 x/y/w/h 差異（px）和字級、配色、狀態文字差異；未經核對不能寫「一比一」。另外測 1440、1024、390 px，確認重排而非單純縮小，無橫向捲動。
3. 重現並確認兩個已看到的視覺差異：先前的 1672 px 截圖，主標和按鈕往右偏約 340 px；模具主圖頂緣有一小段琥珀色殘邊。確認當前 HEAD 是否仍有；若修正，桌面核對區塊對齊、模具不遮文字，手機仍為單欄，再交修正前後圖。真實縮圖與示意圖不同屬預期，請另欄註明，不能拿來跳過其他差異。
4. 匯入 `cases/phone-case-rev-c/product.step`，再建一個參數化矩形板、改尺寸產生下一版。在同一瀏覽器設定中關閉分頁重開，核對原檔／尺寸／參數／版本正確，且續開不產生重複紀錄。覆蓋空歷史、搜尋、缺原檔、拒絕不相符的原檔、正確重選、儲存失敗，檢查 M-014、Rev C 不混入歷史。
5. 各自開 M-014 和 Rev C，核對中控總覽、流程管理、工程工作台與 3D 產線入口。區分 WebGL 實際測試、示範資料和未驗項。

前次隔離 [CI 49113591153](https://github.com/jaylooloomi/open-machining-agent/actions/runs/49113591153) 功能測試通過；[實際截圖 artifact](https://github.com/jaylooloomi/open-machining-agent/actions/runs/49113591153/artifacts/16675619810) 僅供定位差異，不是本次驗收的替代品。

## 交付

回報 review SHA、瀏覽器／尺寸、命令與結果、實際截圖＋對比圖、差異表、尚未驗的項目，以及建議合併或退修。**視覺與功能分開判定。** 不要自行合併或宣稱已上線。
