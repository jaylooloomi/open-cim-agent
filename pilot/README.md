# P01 手機殼雙模仁幾何試跑
直接開啟 index.html 可離線回放。Python 3.12 環境安裝 cadquery==2.7.0，在本目錄執行 python run.py 重建輸出，python test.py 跑三種案例。phone.json 單位 mm，僅支援圓角開口薄殼加背面矩形凸標。變更輸入請在獨立目錄執行，避免混用舊版 STEP。out/report.json 對應各步 STEP。Three.js r160 授權見 THREE-LICENSE。

依據 [專案規格](../docs/mold-manufacturing-spec.md) 對 [上博町洋案例](https://cimforce.com/projects-dinkle/) 的摘要，採用電極先加工與量測、再放電的工站依賴。未取得現場配置。參考 [Makino F5 Pro 6](https://www.makino.com/en-us/machine-technology/machines/vertical-machining-centers/f5-pro-6-vertical-machining-center)，本次無法核對原廠表，900 × 500 × 450 僅為測試假設。只比對毛坯外框，無法判定裝夾、刀具可達或設備相容。EDM 和 CMM 為通用幾何運算。

公模初始餘量為刻意注入。量測使用同一幾何核心，僅抽查電極外框、凹穴平均深度與公模底面。最後比較原產品 STEP 與兩模仁間的空間，共用設計參數，僅測幾何一致性。未模擬機台運動、NC、整套模架、頂出、物流、排程、流動或熱變形。無 AI 或實機控制。工程放行固定為 false。
