# 🎯 1週間学習計画：コード理解 重視版

**目標：** 「自分のコードを 1〜2 分で説明できるようにする」

**期間：** 2026-12-21（日）〜 2026-12-28（日）

**時間：** 1日3時間 × 7日 = 21時間

---

## 📋 学習目標の全体像

転職面接では「このコード、あなたが書いた？」と聞かれます。

```
❌ NGな答え：「チュートリアルを参考にしました」
✅ OKな答え：「患者さん追加時に、フロント側で zod で検証してから、
           API 層で再度検証して、バックエンドでも検証して、
           最後に Prisma で DB に保存します。
           エラーが出たら 400 ステータスで詳細メッセージを返します」
```

**つまり、各機能の流れを自分の言葉で説明できることが最優先。**

---

## 🗓️ 1週間スケジュール

### 【月】CRUD 1：患者追加の流れ（3時間）

**目標：** 患者さん追加時の「フロント → API → バックエンド → DB」の流れを理解する

**学習内容：**

1. **AddPatientForm.tsx を読む**（40分）
   - コンポーネントの役割：ユーザーの入力を受け取る
   - `useForm` で form 操作
   - `handleAddPatientSubmit` が onSubmit を呼び出す
   - zod バリデーション（フロント側）

2. **patientApi.ts を読む**（40分）
   - `addPatientApi` 関数
   - `fetch` で POST リクエスト送信
   - `JSON.stringify` で data をボディに変換
   - エラー時 `throwApiError`

3. **server/index.ts の POST /api/patients を読む**（40分）
   - `createPatientSchema.safeParse` でバリデーション
   - `prisma.patient.create` で DB に保存
   - エラーハンドリング（400, 409, 500）
   - 成功時 201 ステータスで患者データを返す

4. **図を描く＋説明文作成**（1時間）
   - フロー図を描く：
     ```
     ユーザー入力
       ↓
     AddPatientForm（zod 検証）
       ↓
     patientApi.addPatientApi()
       ↓
     fetch POST /api/patients
       ↓
     server/index.ts (createPatientSchema 検証)
       ↓
     Prisma.patient.create()
       ↓
     PostgreSQL に保存
       ↓
     201 ステータス + 患者データを返す
     ```
   - 説明文を 1〜2 分で話す練習

**チェックリスト：**
- [ ] AddPatientForm.tsx のコードを読んだ
- [ ] patientApi.ts のコードを読んだ
- [ ] server/index.ts の POST /api/patients を読んだ
- [ ] フロー図を描いた
- [ ] 1〜2 分の説明文を書いた

---

### 【火】CRUD 2：患者編集・削除の流れ（3時間）

**目標：** 患者さん編集・削除時の流れを理解する

**学習内容：**

1. **PatientDetail.tsx を読む**（40分）
   - `handlePatientSubmit` が `updatePatient` を呼び出す
   - `useForm` でフォーム管理
   - `isSubmitting` でローディング状態

2. **patientApi.ts の updatePatientApi を読む**（40分）
   - PUT リクエスト送信
   - エラーハンドリング

3. **server/index.ts の PUT /api/patients/:id を読む**（40分）
   - `createPatientSchema.safeParse` でバリデーション
   - `prisma.patient.update` で DB 更新
   - エラーハンドリング

4. **DeleteButton.tsx を読む（エラーハンドリング含む）**（20分）
   - `setIsDeleting(true)` → 画面更新 ①
   - `window.confirm` で確認
   - `try-catch-finally` で エラー処理
   - `setIsDeleting(false)` → 画面更新 ②
   - `setApiError()` でエラーメッセージ保存
   - `{apiError && <div>...}` で表示

5. **図を描く＋説明文作成**（20分）
   - 編集フロー図
   - 削除フロー図（エラーハンドリング含む）

**チェックリスト：**
- [ ] PatientDetail.tsx のコードを読んだ
- [ ] updatePatientApi のコードを読んだ
- [ ] server/index.ts の PUT /api/patients/:id を読んだ
- [ ] DeleteButton.tsx のエラーハンドリングを読んだ
- [ ] 編集・削除フロー図を描いた
- [ ] 説明文を書いた

---

### 【水】検索機能の理解（3時間）

**目標：** AND/OR 検索とページネーションの仕組みを理解する

**学習内容：**

1. **PatientList.tsx の handleSearch を読む**（50分）
   - `setIsSearching(true)` でローディング状態
   - `searchPatientsApi()` を呼び出す
   - `try-catch-finally`
   - `setSearchError()` でエラー処理

2. **patientApi.ts の searchPatientsApi を読む**（50分）
   - `URLSearchParams` で URL パラメータ構築
   - `name` と `room` を条件として追加
   - 本日の学習ログ（2026-12-20）で習った内容

3. **server/index.ts の GET /api/patients/search を読む**（50分）
   - `andConditions` 配列を作る
   - `if (name)` で条件を push → 文字列、部分一致
   - `if (room)` で条件を push → 数字、完全一致
   - `AND: andConditions` で Prisma クエリ実行
   - `skip: (page - 1) * 10, take: 10` でページネーション

4. **図を描く＋説明文作成**（30分）
   - AND クエリの図：
     ```
     条件①：name に「田中」を含む
     条件②：room が 108
     
     AND: [条件①, 条件②]
     → 名前に「田中」を含む「かつ」部屋が 108 の患者さんのみ
     ```

**チェックリスト：**
- [ ] PatientList の handleSearch を読んだ
- [ ] searchPatientsApi を読んだ
- [ ] server/index.ts の GET /api/patients/search を読んだ
- [ ] AND/OR クエリの図を描いた
- [ ] ページネーション（skip/take）の説明を書いた

---

### 【木】バリデーション・エラーハンドリング（3時間）

**目標：** 各層でのバリデーション・エラーハンドリングの流れを理解する

**学習内容：**

1. **フロント側：src/schema.ts を読む**（40分）
   - `makePatientSchemaPartial` で zod schema
   - `name`: min(1), 数字を含まない refine
   - `room`: optionalNumber（1〜999）
   - `age`: optionalNumber（0〜150）
   - 部屋番号重複チェック（`usedRooms.includes()`）

2. **バックエンド側：server/schema.ts を読む**（40分）
   - `createPatientSchema`
   - `name`: min(1)
   - `room`: min(1), max(999)
   - `age`: min(0), max(150)
   - 同じバリデーション（重複実装）

3. **API 層での検証：server/index.ts を読む**（40分）
   - `safeParse()` でバリデーション
   - `.success` でチェック
   - 失敗時 400 ステータス + `details` にエラー詳細
   - Prisma unique 制約エラー（P2002）を 409 に変換
   - エラーメッセージを日本語 + 英語で返す

4. **エラーハンドリング UI を読む**（20分）
   - DeleteButton：`setApiError()` + `{apiError && <div>...}`
   - PatientList：検索エラーを `searchError` に保存
   - App.tsx：`apiError` state で全体的なエラー表示

**チェックリスト：**
- [ ] フロント側 schema を読んだ
- [ ] バックエンド側 schema を読んだ
- [ ] API 層でのバリデーション流れを読んだ
- [ ] エラーハンドリング UI を読んだ
- [ ] 「なぜ 3 つの層でバリデーション？」に答えられる

---

### 【金】非同期処理・Promise・async/await（3時間）

**目標：** useState、Promise、async/await が自分のコードでどう使われているか理解する

**学習内容：**

1. **useState の非同期性を理解**（40分）
   - `const [patients, setPatients] = useState([])`
   - `setPatients(newPatients)` を呼ぶ
   - → 即座に `patients` が更新されない
   - → React が再レンダリングしてから反映
   - 自分のコードで：DeleteButton の `setIsDeleting(true/false)`

2. **Promise を理解**（40分）
   - `fetch()` は Promise を返す
   - `.then()` でチェーン
   - `await` で待つ
   - 自分のコードで：`await addPatientApi()`, `await updatePatientApi()`

3. **async/await を理解**（40分）
   - `async function handleDelete() { ... }`
   - `await onDelete()` で削除完了まで待機
   - `try-catch-finally` でエラー処理
   - 自分のコードで：DeleteButton, PatientList の handleSearch

4. **再レンダリングの流れを理解**（20分）
   - 例：患者追加
     ```
     1. setShowAddForm(false) → React 再レンダリング
     2. ローディング中：isSubmitting = true
     3. API 通信中…
     4. 完了：isSubmitting = false → React 再レンダリング
     ```

**チェックリスト：**
- [ ] useState の非同期性を説明できる
- [ ] Promise の流れを説明できる
- [ ] async/await と try-catch の関係を説明できる
- [ ] 自分のコードでこれらが使われている箇所を 5 個以上、見つけた

---

### 【土】復習・説明練習（3時間）

**目標：** 月〜金で習ったことを「1〜2 分で説明」できるようにする

**学習内容：**

1. **5つのテーマ別に説明文を音読**（1.5時間）
   - 患者追加の流れ（1〜2 分）
   - 患者編集・削除の流れ（1〜2 分）
   - 検索機能（AND/OR クエリ）（1〜2 分）
   - バリデーション・エラーハンドリング（1〜2 分）
   - 非同期処理（1〜2 分）

2. **「え、なぜこう書いたんですか？」に答える練習**（1.5時間）
   - 「なぜバリデーションを 3 つの層でやるの？」
   - 「なぜ AND クエリなの？」
   - 「なぜ try-catch-finally？」
   - 「なぜ setIsDeleting で 2 回再レンダリング？」

**チェックリスト：**
- [ ] 5 つのテーマを 1〜2 分で説明できる
- [ ] よくある質問に答えられる

---

### 【日】最終確認・ブラッシュアップ（3時間）

**目標：** 説明に不足している部分を追加。次週の README 作成に向けて準備

**学習内容：**

1. **説明資料の最終確認**（1時間）
   - 各テーマの説明文を読み返す
   - 不足している部分を追加
   - 図解・図が必要な部分を特定

2. **コード引用の準備**（1時間）
   - 各テーマで「このコードを見て」と言える
   - ファイル名とコード行番号を記録
   - 例：「PatientList.tsx の 120 行目、handleSearch 関数」

3. **面接シミュレーション**（1時間）
   - 自分で質問を出す
   - 1〜2 分で回答
   - 音声録音して聞き直す

---

## 📊 学習ログの書き方

各日の終了後に、以下を記録してください：

```markdown
## 【日付】CRUD 1：患者追加の流れ

### 学習内容
- AddPatientForm.tsx ✅
- patientApi.ts ✅
- server/index.ts (POST /api/patients) ✅
- 図作成 ✅

### わかったこと
- フロントで zod で検証してから、API で再度検証する理由
- 400 ステータスでエラーを返す理由

### まだ不明な点
- （なければ「なし」でいい）

### 次のステップ
- 火曜日に患者編集・削除の流れを学ぶ
```

---

## 🎯 1週間後の状態

**1週間後、あなたは：**

- ✅ CRUD の流れを「フロント → API → バックエンド → DB」で説明できる
- ✅ AND/OR 検索、ページネーションを説明できる
- ✅ バリデーション・エラーハンドリングの流れを説明できる
- ✅ Promise・async/await・setState の非同期性を説明できる
- ✅ 「このコード、あなたが書いた？」と聞かれても自信を持って答えられる

**つまり、面接に向けて「コード理解」が完全に完成した状態。**

---

## 📝 備考

- 疲れたら無理しない。理解度を重視
- 図は完璧でなくていい。自分が理解できれば OK
- 説明文は口語体でいい
- 次週は README 作成と説明資料の仕上げ

---

## 📅 更新予定

- 月日：進捗状況を記録
- 金日：中間チェック
- 日日：最終確認

頑張りましょう！💪
