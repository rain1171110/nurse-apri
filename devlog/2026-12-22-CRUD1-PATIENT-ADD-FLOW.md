# 🎯 CRUD 1：患者追加フロー - 完全解説

**目標：** 患者さん追加時の「フロント → API → バックエンド → DB」の流れを完全に理解する

**学習日：** 2026-12-22（月）

**実施時間：** 3時間（AddPatientForm 40分 + patientApi 40分 + server/index.ts 40分 + 図作成・説明 60分）

---

## 📊 患者追加フロー：全体図

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           👤 ユーザーの画面                                   │
│                      「患者を追加」ボタンをクリック                              │
└──────────────────────────┬──────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                      🔵 AddPatientForm.tsx                                   │
│                                                                              │
│  1️⃣ ユーザー入力                                                              │
│     氏名: "田中太郎"                                                         │
│     部屋番号: 101                                                            │
│                                                                              │
│  2️⃣ zod バリデーション（フロント側）                                          │
│     ✅ name は必須で 1文字以上                                               │
│     ✅ room は 1〜999 の整数                                                │
│     ✅ ユーザー入力が rules に合致するか確認                                   │
│                                                                              │
│  3️⃣ 「保存」ボタンをクリック                                                  │
│     → handleAddPatientSubmit(data) が実行                                   │
│     → await onSubmit(data) を呼び出す                                       │
│        ↓                                                                     │
│        onSubmit = addPatientSubmit（PatientList から渡された）               │
└──────────────────────────┬──────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                     🟢 PatientList.tsx                                       │
│                                                                              │
│  addPatientSubmit の中身:                                                   │
│                                                                              │
│    const addPatientSubmit = async (data) => {                              │
│      const savedPatient = await addPatient(data);                          │
│      return savedPatient;                                                   │
│    }                                                                         │
│                                                                              │
│  呼び出す：                                                                   │
│    await addPatient(data)                                                   │
│       ↓                                                                     │
│       addPatient = App.tsx から受け取った関数                                │
└──────────────────────────┬──────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                      🟡 App.tsx                                              │
│                                                                              │
│  addPatient 関数の中身:                                                      │
│                                                                              │
│    const addPatient = async (patient) => {                                 │
│      const savedPatient = await createPatientApi(patient);                 │
│      setAppData((prev) => ({                                               │
│        patients: [...prev.patients, savedPatient]                          │
│      }));                                                                    │
│      return savedPatient;                                                   │
│    }                                                                         │
│                                                                              │
│  実行内容：                                                                   │
│    1. await createPatientApi(patient) → API 層へ                           │
│    2. HTTP レスポンス待機...                                                │
└──────────────────────────┬──────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                   🟣 patientApi.ts                                           │
│                                                                              │
│  createPatientApi 関数:                                                     │
│                                                                              │
│    const response = await fetch("http://localhost:3001/api/patients", {   │
│      method: "POST",                                                        │
│      headers: { "Content-Type": "application/json" },                      │
│      body: JSON.stringify(patient),  ← オブジェクト → JSON 文字列              │
│      credentials: "include",         ← Cookie を送信（認証情報）             │
│    });                                                                       │
│                                                                              │
│  実行内容：                                                                   │
│    1. JSON に変換: { name, room, age, ... } → "{ \"name\": ... }"        │
│    2. POST リクエストで送信                                                   │
│    3. バックエンド側で処理中...                                               │
│    4. HTTP レスポンス受信 → JSON → オブジェクトに戻す                        │
│    5. return data                                                            │
│                                                                              │
│  🌐 ===== HTTP 通信 ===== 🌐                                               │
│    POST /api/patients                                                       │
│    Body: { "name": "田中太郎", "room": 101, ... }                         │
└──────────────────────────┬──────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                  🔴 server/index.ts                                          │
│          app.post("/api/patients", requireAuth, async (req, res) => {     │
│                                                                              │
│  【ステップ 1】ユーザー認証チェック                                           │
│    ✅ req.userId が存在するか確認                                            │
│    ❌ なければ → res.status(401).json({ error: "認証が必要" })              │
│                                                                              │
│  【ステップ 2】zod バリデーション（バックエンド側）                            │
│    const result = createPatientSchema.safeParse(req.body);                │
│    ✅ name は必須で 1文字以上                                               │
│    ✅ room は 1〜999 の整数                                                │
│    ❌ 失敗したら → res.status(400).json({ error: "無効な患者データ" })      │
│                                                                              │
│  【ステップ 3】データベースに保存（Prisma）                                  │
│    const newPatient = await prisma.patient.create({                       │
│      data: {                                                                │
│        ...result.data,  ← { name, room, age, ... }                        │
│        userId,          ← ログイン中のユーザー ID を追加                    │
│      },                                                                      │
│    });                                                                       │
│                                                                              │
│    newPatient = {                                                           │
│      id: "abc123",          ← DB が自動生成                                 │
│      name: "田中太郎",                                                      │
│      room: 101,                                                             │
│      age: 65,                                                               │
│      disease: "高血圧",                                                      │
│      userId: "user999",                                                     │
│      createdAt: 2026-12-22T07:54:00Z,                                      │
│      updatedAt: 2026-12-22T07:54:00Z                                       │
│    }                                                                         │
│                                                                              │
│  【ステップ 4】成功時のレスポンス                                             │
│    res.status(201).json(newPatient);                                       │
│    ↓                                                                        │
│    ✅ ステータス 201（作成成功）で患者データを返す                            │
│                                                                              │
│  【エラーハンドリング】catch ブロック                                        │
│    ❌ P2002（部屋番号重複）→ res.status(409).json(...)                     │
│    ❌ その他エラー → res.status(500).json(...)                              │
│                                                                              │
│  🌐 ===== HTTP レスポンス ===== 🌐                                          │
│    Status: 201                                                              │
│    Body: { "id": "abc123", "name": "田中太郎", "room": 101, ... }        │
└──────────────────────────┬──────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                   🟣 patientApi.ts（続き）                                   │
│                                                                              │
│  HTTP レスポンス受信:                                                        │
│    if (!response.ok) {                                                      │
│      await throwApiError(response);  ← エラー処理                           │
│    }                                                                         │
│                                                                              │
│    const data = await response.json();  ← JSON をオブジェクトに戻す         │
│    return data;                        ← 呼び出し元に返す                   │
│                                                                              │
│  戻す内容:                                                                   │
│    {                                                                         │
│      id: "abc123",                                                          │
│      name: "田中太郎",                                                      │
│      room: 101,                                                             │
│      age: 65,                                                               │
│      disease: "高血圧",                                                      │
│      userId: "user999",                                                     │
│      createdAt: "2026-12-22T07:54:00Z",                                    │
│      updatedAt: "2026-12-22T07:54:00Z"                                     │
│    }                                                                         │
└──────────────────────────┬──────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                      🟡 App.tsx（続き）                                      │
│                                                                              │
│  createPatientApi から戻ってきた患者データを受け取る:                        │
│                                                                              │
│    const addPatient = async (patient) => {                                 │
│      const savedPatient = await createPatientApi(patient);  ← 受け取る      │
│                                                                              │
│      setAppData((prev) => ({                                               │
│        ...prev,                                                             │
│        patients: [...prev.patients, savedPatient]  ← 患者リストに追加       │
│      }));                                                                    │
│      return savedPatient;                                                   │
│    }                                                                         │
│                                                                              │
│  実行内容：                                                                   │
│    1. savedPatient = { id: "abc123", name: "田中太郎", ... }              │
│    2. setAppData で patients リストを更新                                   │
│    3. 再レンダリング → 新患者が画面に表示される                              │
└──────────────────────────┬──────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                     🟢 PatientList.tsx（続き）                               │
│                                                                              │
│  addPatientSubmit から戻ってきた患者データを受け取る:                        │
│                                                                              │
│    const addPatientSubmit = async (data) => {                              │
│      const savedPatient = await addPatient(data);  ← 受け取る               │
│      if (!savedPatient) {                                                   │
│        return undefined;                                                     │
│      }                                                                       │
│      return savedPatient;  ← AddPatientForm に返す                          │
│    }                                                                         │
└──────────────────────────┬──────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                      🔵 AddPatientForm.tsx（続き）                           │
│                                                                              │
│  onSubmit から戻ってきた患者データを受け取る:                                 │
│                                                                              │
│    const handleAddPatientSubmit = async (data) => {                        │
│      const savedPatient = await onSubmit(data);  ← 受け取る                 │
│                                                                              │
│      if (!savedPatient) {                                                   │
│        return;  ← エラーのため中断                                           │
│      }                                                                       │
│                                                                              │
│      reset();              ← フォームをクリア                               │
│      setShowAddForm(false); ← 追加フォームを閉じる                          │
│    }                                                                         │
│                                                                              │
│  実行内容：                                                                   │
│    1. savedPatient = { id: "abc123", name: "田中太郎", ... }              │
│    2. reset() → 入力欄をクリア                                              │
│    3. setShowAddForm(false) → フォームを非表示にする                        │
└──────────────────────────┬──────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                           👤 ユーザーの画面                                   │
│                                                                              │
│  ✅ 患者リストに新しい患者が表示される！                                     │
│                                                                              │
│  患者一覧                                                                     │
│  ┌─────────────────────────┐                                               │
│  │ 田中太郎 | 部屋 101     │ ← 新しく追加された！                            │
│  │ 山田花子 | 部屋 102     │                                                │
│  │ 佐藤次郎 | 部屋 103     │                                                │
│  └─────────────────────────┘                                               │
│                                                                              │
│  フォームは自動的に閉じられた                                                 │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 📝 1〜2分の説明文（面接対策）

### **【質問】患者さん追加時の流れを説明してください。

**【答え】**

> 患者さん追加時の流れは、次のようになります。
>
> まずフロント側の **AddPatientForm** で、ユーザーが入力した氏名と部屋番号を **zod で検証** します。検証に成功したら、App.tsx で定義された `addPatient` 関数を呼び出します。
>
> `addPatient` 関数では、`createPatientApi` という API 関数を呼び出して、患者データを JSON に変換し、**POST リクエスト** でバックエンドに送信します。
>
> バックエンド側の **server/index.ts** では、まずユーザーが認証済みかチェックして、次に zod で再度バリデーションを行います。検証に成功したら、**Prisma** を使って PostgreSQL にデータを保存し、ステータス **201** で患者データを返します。
>
> フロント側で患者データを受け取ったら、App.tsx で患者リストを更新して、画面を再レンダリングします。その後、AddPatientForm のフォームをクリアして閉じます。
>
> つまり、フロント → API → バックエンド → DB → フロント という流れで、安全に患者データを追加しています。

**時間：** 約 1 分 30 秒

---

## 🎓 Key Points（面接で聞かれそうなポイント）

### **Q1：なぜバックエンド側でも zod 検証するのか？**
A：フロント側の検証は、ユーザー体験（UX）のためです。でも、フロント側のバリデーションは ブラウザの開発者ツールで回避できます。セキュリティのため、バックエンド側でも必ず検証します。

### **Q2：ステータス 201 と 200 の違いは？**
A：
- **200（OK）** = リクエスト成功（汎用）
- **201（Created）** = 新しいリソースが作成された（POST で新規作成した場合に使う）

API の標準では、新規作成には 201 を返すべきです。

### **Q3：なぜ 3 つのファイル（App.tsx、PatientList.tsx、AddPatientForm.tsx）に分けるのか？**
A：責任を分離するためです。
- **AddPatientForm** = フォーム操作のみ
- **PatientList** = フォーム表示の管理
- **App.tsx** = データ管理と API 呼び出し

こうすることで、各コンポーネントが単一の責任を持ち、テストや保守が簡単になります。

### **Q4：`await onSubmit(data)` から `await createPatientApi(patient)` にどうやって繋がるのか？**
A：prop で関数を渡しているからです。
```
App.tsx が addPatient 関数を定義
  ↓
PatientList に addPatient を prop で渡す（onSubmit として）
  ↓
AddPatientForm が await onSubmit(data) で呼び出す
  ↓
実は App.tsx の addPatient が実行されて、その中で createPatientApi が呼ばれる
```

関数を prop として渡すことで、子コンポーネントから親コンポーネントの処理を実行できます。

### **Q5：エラーの場合はどうなるか？**
A：
- **フロント側のバリデーション失敗** → エラーメッセージを入力欄の下に表示
- **API エラー（400、409 など）** → App.tsx で `setApiError` を設定して、画面上部にエラーメッセージを表示
- **ネットワークエラー** → `throwApiError` で例外を発生させて、try-catch でキャッチ

---

## ✅ 理解チェックリスト

- [ ] AddPatientForm の役割が説明できる
- [ ] patientApi.ts の役割が説明できる
- [ ] server/index.ts の POST /api/patients が説明できる
- [ ] prop で関数を渡す仕組みが理解できた
- [ ] 1〜2 分の説明文を暗唱できる
- [ ] Key Points の 5 つの質問に答えられる

---

## 📝 今日の学習ログ

### **実施時間**
- AddPatientForm.tsx 読解：40分 ✅
- patientApi.ts 読解：40分 ✅
- server/index.ts 読解：40分 ✅
- フロー図作成 + 説明文作成：60分 ✅

### **学んだこと**
1. ✅ 患者追加フロー全体が理解できた
2. ✅ prop で関数を渡す仕組みが理解できた
3. ✅ 3 層（フロント・API・バックエンド）での検証の重要性
4. ✅ ステータスコードの意味（201 vs 200）
5. ✅ エラーハンドリングの流れ

### **次のステップ**
【火曜日】CRUD 2：患者編集フロー
- PatientDetail.tsx → patientApi (updatePatientApi) → server PUT エンドポイント
- 患者追加と似ているが、既存データの更新が特徴

---

## 🎯 まとめ

**患者追加フロー = 3 層構造の典型例**

```
フロント側（UX 優先）
  ↓ (zod 検証)
  ↓
API 層（通信）
  ↓ (HTTP POST)
  ↓
バックエンド側（セキュリティ優先）
  ↓ (再度 zod 検証 + DB 制約)
  ↓
PostgreSQL に保存
```

**つまり：** 安全性とユーザー体験のバランスを取るために、各層で役割を分けている。
