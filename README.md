# MyFirstCordova

Apache Cordova の学習用として作られた最初のサンプルアプリ。ボタンを押すと外部 API からウォーキング記録を取得し、日付・歩数・距離などをカード形式で一覧表示します。

`config.xml` には HTTP 通信許可・ネットワークセキュリティ設定など、Android で外部 API を叩く際に必要なハマりどころが丁寧なコメント付きで記録されています。

---

## アプリ情報

| 項目 | 値 |
|---|---|
| アプリ名 | MyFirstCordova |
| パッケージ ID | com.toyohide.firstcordova |
| バージョン | 1.0.0 |
| ライセンス | Apache-2.0 |

---

## 対応プラットフォーム

| プラットフォーム | パッケージ | バージョン |
|---|---|---|
| Android | cordova-android | ^14.0.1 |
| Browser | cordova-browser | ^7.0.0 |

---

## 主な機能

| 要素 | 説明 |
|---|---|
| 取得ボタン | 「APIから取得する」ボタンを押すと API へ POST リクエストを送信 |
| ステータス表示 | 取得中 / 件数 / エラーをリアルタイムに表示 |
| レコードカード | 取得した各レコードをカード形式で一覧表示 |

### 各カードの表示項目

| フィールド | 内容 |
|---|---|
| date | 記録日 |
| step | 歩数 |
| distance | 距離 |
| timeplace | 時間・場所 |
| temple | 訪問した寺社仏閣 |
| mercari | メルカリ関連メモ |
| train | 電車利用メモ |
| spend | 支出 |

---

## 外部 API

| エンドポイント | メソッド | 説明 |
|---|---|---|
| `http://toyohide.work/BrainLog/api/getWalkRecord2` | POST | ウォーキング記録の一覧を取得 |

> CORS / プリフライト (OPTIONS) の影響を避けるため、`headers` や `body` を付けない最小 POST で通信しています。

---

## Android HTTP 通信設定 (config.xml)

HTTP API へのアクセスを実現するために、以下の設定を組み合わせています。

| 設定 | 値 | 目的 |
|---|---|---|
| `usesCleartextTraffic` | true | OS レベルで HTTP 通信を許可 |
| `networkSecurityConfig` | `@xml/network_security_config` | 追加のネットワークセキュリティ設定ファイルを参照 |
| `AndroidInsecureFileModeEnabled` | true | `file://` スキームの制約を緩和 |

### network_security_config.xml の配置

```
resources/android/xml/network_security_config.xml
    ↓ (config.xml の resource-file で自動コピー)
app/src/main/res/xml/network_security_config.xml
```

`config.xml` の `<resource-file>` タグが、ビルド時にファイルを Android プロジェクト側へ自動コピーします。

---

## セキュリティ対策

`index.js` に XSS 対策の `escapeHtml()` 関数を実装しています。API から取得した値を DOM に挿入する前に、HTML 特殊文字（`&`, `<`, `>`, `"`, `'`）をすべてエスケープします。

---

## プロジェクト構成

```
cordova_json_sample_1/
└── myFirstCordova/
    ├── config.xml                          # Cordova 設定（HTTP 許可・リソースコピー設定）
    ├── package.json                        # npm / Cordova 依存関係
    ├── resources/
    │   └── android/
    │       └── xml/
    │           └── network_security_config.xml  # Android ネットワークセキュリティ設定
    └── www/
        ├── index.html                      # メイン画面（ボタン・ステータス・カード一覧）
        ├── css/                            # スタイルシート
        ├── img/                            # 画像リソース
        └── js/
            └── index.js                   # API 取得・表示・escapeHtml 処理
```

---

## セットアップ・ビルド

```bash
# 依存関係インストール
cd myFirstCordova
npm install

# Android ビルド
npx cordova build android

# ブラウザで実行
npx cordova run browser

# Android 実機 / エミュレーターで実行
npx cordova run android
```
