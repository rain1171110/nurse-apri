# 🎯 CRUD 2：患者編集フロー - 完全解説

**目標：** 患者さん編集時の「フロント → API → バックエンド → DB」の流れを完全に理解する

**学習日：** 2026-12-25（木）

**実施時間：** 2時間

---

## 📊 患者編集フロー：全体図

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           👤 ユーザーの画面                                   │
│                      患者情報画面で「編集」ボタンをクリック                      │
└──────────────────────────┬──────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                      🔵 PatientDetail.tsx                                   │
│                                                                              │
│  【ステップ 1】フォーム初期化                                                │
│    useOutletContext から受け取る：                                           │
│    - patient = { id: "123", name: "太郎", room: 101, age: 50 }           │
│    - usedRoomsForEdit = [102, 103]  ← 自分（room 101）を除外              │
│                                                                              │
│  【ステップ 2】defaultValues を設定                                          │
│    defaultValues = {                                                        │
│      name: "太郎",                                                         │
│      room: 101,     ← 既存データを表示                                      │
│      age: 50,                                                               │
│      disease: "糖尿病"                                                      │
│    }                                                                         │
│                                                                              │
│    ↓ useForm({ defaultValues }) で初期化                                   │
│    フォームに既存データが表示される                                           │
│                                                                              │
│  【ステップ 3】「編集」ボタン → フォーム表示                                 │
│    setIsEditing(true) → フォームの入力欄が表示される                        │
│                                                                              │
│  【ステップ 4】ユーザーがデータを編集                                        │
│    例：room: 101 → 102 に変更                                              │
│        age: 50 → 60 に変更                                                │
│                                                                              │
│  【ステップ 5】「保存」ボタンをクリック                                      │
│    → handleSubmit が handlePatientSubmit を呼び出す                        │
│       ↓ zod バリデーション実行                                             │
│       ↓ handlePatientSubmit(editedData) 実行                              │
└──────────────────────────┬──────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                   🔵 PatientDetail.tsx（handlePatientSubmit）               │
│                                                                              │
│  const handlePatientSubmit = async (data: PatientOutput) => {              │
│    // 【重要】古いデータと新規データをマージ                                 │
│    const patientToUpdate = {                                               │
│      ...patient,                    // 既存データ全部コピー                 │
│      ...data,                       // 新規データで上書き                   │
│      age: data.age ?? null          // age は undefined → null に変換       │
│    };                                                                        │
│                                                                              │
│    patientToUpdate = {                                                      │
│      id: "123",                 ← 変更なし                                 │
│      name: "太郎",              ← 変更なし                                 │
│      room: 102,                 ← 編集：101 → 102                         │
│      age: 60,                   ← 編集：50 → 60                           │
│      disease: "糖尿病"           ← 変更なし                                │
│    }                                                                         │
│                                                                              │
│    const updatedPatient = await updatePatient(patientToUpdate);           │
│       ↓                                                                     │
│       updatePatient = App.tsx から渡された関数                              │
│  }                                                                           │
└──────────────────────────┬──────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                      🟡 App.tsx                                              │
│                                                                              │
│  updatePatient 関数の中身:                                                   │
│                                                                              │
│    const updatePatient = async (patientToUpdate) => {                     │
│      try {                                                                  │
│        setApiError("");                                                     │
│        const updatedPatient = await updatePatientApi(                      │
│          patientToUpdate.id,  ← "123"                                      │
│          patientToUpdate      ← 更新データ                                  │
│        );                                                                    │
│                                                                              │
│        setAppData((prev) => ({                                             │
│          ...prev,                                                           │
│          patients: prev.patients.map((p) =>                               │
│            p.id === updatedPatient.id ? updatedPatient : p                │
│          )                                                                  │
│        }));                                                                 │
│        return updatedPatient;                                              │
│      } catch (error) {                                                      │
│        setApiError(getErrorMessage(error, "患者編集に失敗しました"));        │
│        return undefined;                                                    │
│      }                                                                       │
│    }                                                                         │
│                                                                              │
│  実行内容：                                                                   │
│    1. await updatePatientApi(id, data) → API 層へ                         │
│    2. HTTP レスポンス待機...                                                │
└──────────────────────────┬──────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                   🟣 patientApi.ts                                           │
│                                                                              │
│  updatePatientApi 関数:                                                     │
│                                                                              │
│    const response = await fetch(                                           │
│      "http://localhost:3001/api/patients/123",  ← URL に id が入ってる     │
│      {                                                                       │
│        method: "PUT",                ← POST ではなく PUT（更新）            │
│        headers: { "Content-Type": "application/json" },                    │
│        body: JSON.stringify({        ← body には id を含めない            │
│          name: "太郎",                                                     │
│          room: 102,                                                         │
│          age: 60,                                                           │
│          disease: "糖尿病"                                                 │
│        }),                                                                  │
│        credentials: "include",       ← Cookie を送信（認証情報）           │
│      }                                                                       │
│    );                                                                        │
│                                                                              │
│  実行内容：                                                                   │
│    1. JSON に変換: { name, room, age, ... } → "{ \"name\": ... }"        │
│    2. PUT リクエストで送信                                                   │
│    3. バックエンド側で処理中...                                               │
│    4. HTTP レスポンス受信 → JSON → オブジェクトに戻す                        │
│    5. return data                                                            │
│                                                                              │
│  🌐 ===== HTTP 通信 ===== 🌐                                               │
│    PUT /api/patients/123                                                   │
│    Body: { "name": "太郎", "room": 102, "age": 60, ... }                 │
└──────────────────────────┬──────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                  🔴 server/index.ts                                          │
│          app.put("/api/patients/:id", requireAuth, async (req, res) => {   │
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
│  【ステップ 3】URL から患者 ID を取得                                        │
│    const { id } = req.params;  ← "/patients/123" から "123" を抽出       │
│                                                                              │
│  【ステップ 4】データベースを更新（Prisma）                                 │
│    const updatedPatient = await prisma.patient.update({                   │
│      where: {                                                               │
│        id,          ← "123"                                                 │
│        userId,      ← ログイン中のユーザー ID（データ所有権確認）           │
│      },                                                                      │
│      data: result.data,  ← { name, room, age, ... }                       │
│    });                                                                       │
│                                                                              │
│    updatedPatient = {                                                       │
│      id: "123",          ← 変更なし                                        │
│      name: "太郎",                                                         │
│      room: 102,          ← ✅ 更新されました                               │
│      age: 60,            ← ✅ 更新されました                               │
│      disease: "糖尿病",                                                     │
│      userId: "user999",                                                     │
│      createdAt: 2026-12-22T07:54:00Z,  ← 変更なし（作成日時）              │
│      updatedAt: 2026-12-25T05:00:00Z   ← ✅ 更新日時が更新された           │
│    }                                                                         │
│                                                                              │
│  【ステップ 5】成功時のレスポンス                                             │
│    res.json(updatedPatient);  ← 201 ではなく 200 OK                      │
│    ↓                                                                        │
│    ✅ ステータス 200（成功）で患者データを返す                              │
│                                                                              │
│  【エラーハンドリング】catch ブロック                                        │
│    ❌ P2002（部屋番号重複）→ res.status(409).json(...)                     │
│    ❌ P2025（患者が見つからない）→ res.status(404).json(...)               │
│       ↑ 【CRUD 1 にはないエラー】                                           │
│       例：別のユーザーの患者を編集しようとした場合                             │
│    ❌ その他エラー → res.status(500).json(...)                              │
│                                                                              │
│  🌐 ===== HTTP レスポンス ===== 🌐                                          │
│    Status: 200                                                              │
│    Body: { "id": "123", "name": "太郎", "room": 102, "age": 60, ... }   │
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
│    const data: Patient = await response.json();  ← JSON をオブジェクトに戻す│
│    return data;                        ← 呼び出し元に返す                   │
│                                                                              │
│  戻す内容:                                                                   │
│    {                                                                         │
│      id: "123",                                                             │
│      name: "太郎",                                                         │
│      room: 102,         ← ✅ 更新されました                                │
│      age: 60,           ← ✅ 更新されました                                │
│      disease: "糖尿病",                                                    │
│      userId: "user999",                                                     │
│      createdAt: "2026-12-22T07:54:00Z",                                    │
│      updatedAt: "2026-12-25T05:00:00Z"  ← ✅ 更新日時も返ってくる         │
│    }                                                                         │
└──────────────────────────┬──────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                      🟡 App.tsx（続き）                                      │
│                                                                              │
│  updatePatientApi から戻ってきた患者データを受け取る:                        │
│                                                                              │
│    const updatePatient = async (patientToUpdate) => {                     │
│      const updatedPatient = await updatePatientApi(id, data);  ← 受け取る  │
│                                                                              │
│      setAppData((prev) => ({                                               │
│        ...prev,                                                             │
│        patients: prev.patients.map((p) =>                                 │
│          p.id === updatedPatient.id ? updatedPatient : p                  │
│        )                                                                    │
│      }));                                                                    │
│      return updatedPatient;                                                │
│    }                                                                         │
│                                                                              │
│  実行内容：                                                                   │
│    1. updatedPatient = { id: "123", name: "太郎", room: 102, ... }       │
│    2. patients 配列で id が "123" の患者を新しいデータで置き換え           │
│       before: [{ id: "1", room: 101 }, { id: "123", room: 101 }, ...]    │
│       after:  [{ id: "1", room: 101 }, { id: "123", room: 102 }, ...]    │
│    3. 再レンダリング → 画面に更新データが表示される                        │
└──────────────────────────┬──────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                   🔵 PatientDetail.tsx（最後）                              │
│                                                                              │
│  handlePatientSubmit の終了処理:                                            │
│                                                                              │
│    if (!updatedPatient) {                                                   │
│      return;  ← エラーなら終了                                              │
│    }                                                                         │
│                                                                              │
│    reset(data);        ← フォームをリセット                                 │
│    clearErrors();      ← エラーメッセージをクリア                            │
│    setIsEditing(false);  ← フォーム非表示（閲覧モードに戻す）              │
│                                                                              │
│    画面には更新された患者情報が表示される：                                   │
│    病室：102号室（✅ 更新）                                                 │
│    年齢：60歳（✅ 更新）                                                    │
└──────────────────────────────────────────────────────────────────────────────┘
```

---

## 🎓 1〜2 分の説明文

```
患者さんの情報を編集する流れは次の通りです。

まず、PatientDetail.tsx で既存の患者データを defaultValues に設定します。
useOutletContext から受け取る usedRoomsForEdit は、編集中の患者自身を除外した
ルーム番号リストなので、同じ部屋番号でも「重複」とみなされません。

ユーザーが編集ボタンを押してデータを変更し、保存ボタンをクリックすると、
handlePatientSubmit が実行されます。ここで古いデータと新規データをマージして
{ ...patient, ...data, age: data.age ?? null } という形で、新しい患者データを作ります。

その後、App.tsx の updatePatient 関数が実行され、updatePatientApi に患者 ID と
新規データを渡します。API 層では PUT /api/patients/:id というリクエストを送ります。
（POST ではなく PUT。URL に ID が入っているため、body には ID を含めません）

バックエンド側では requireAuth で認証してから、zod でバリデーションします。
その後、Prisma の update メソッドで、where: { id, userId } で患者を特定し、
data: { 新規データ } で更新します。

データベース更新に成功したら、ステータス 200（CRUD 1 の 201 ではなく）で
更新された患者データを返します。もし部屋番号が重複していれば P2002 → 409、
患者が見つからなければ P2025 → 404 のエラーになります。

フロント側に戻ると、App.tsx の updatePatient 関数が patients 配列を更新します。
ID が同じ患者を新しいデータで置き換えることで、画面が自動的に再レンダリングされます。

最後に PatientDetail.tsx で reset() と setIsEditing(false) を実行して、
フォームを非表示にし、編集結果を表示します。
```

---

## 🔑 Key Points（5つの重要ポイント）

### **Key Point 1：usedRoomsForEdit で自分を除外する理由**

**質問：** なぜ編集時と追加時でルーム番号チェックを分けるのか？

**答え：** 
```typescript
// 追加時
usedRooms = extractUsedRoomNumbers(patients)
// 例：[101, 102, 103]

// 編集時
usedRoomsForEdit = extractUsedRoomNumbers(patients, patient.id)
// 例：患者の id を除外 → [101, 103]（自分の room 102 は除外）
```

編集中の患者が「room 102 のまま変更なし」という場合、
usedRooms なら「room 102 は既に使われてる」でエラーになります ❌
usedRoomsForEdit なら「room 102 は OK（自分だから）」で保存できます ✅

**つまり：** 自分自身の room 番号で引っかからないようにするため

---

### **Key Point 2：{ ...patient, ...data, age: data.age ?? null } の役割**

**質問：** なぜ古いデータと新規データをマージするのか？

**答え：**
```typescript
// 古いデータ（patient）
{ id: "123", name: "太郎", room: 101, age: 50, disease: "糖尿病" }

// ユーザーが編集したデータ（data）
{ name: "太郎", room: 102, age: undefined, disease: "糖尿病" }

// マージ後
{ id: "123", name: "太郎", room: 102, age: null, disease: "糖尿病" }
```

age が undefined のままだとバックエンドで問題になるため、
?? null で undefined → null に変換します。

**つまり：** フロント側で zod バリデーション完了後の「undefined」を
データベースで扱える「null」に変換する、フロント側の責務

---

### **Key Point 3：PUT と POST の使い分け**

**質問：** なぜ編集は PUT で、追加は POST か？

**答え：**
```
POST /api/patients             ← 新規作成（ID はサーバーが生成）
PUT  /api/patients/:id         ← 既存データの更新（ID は URL に指定）
```

**つまり：** HTTP メソッドの約束に従った設計
- POST：リソースを「作成」（ID を指定しない）
- PUT：リソースを「更新」（ID を指定）

---

### **Key Point 4：P2025 エラーが CRUD 2 だけにある理由**

**質問：** バックエンドで P2025 をキャッチするのは CRUD 2 だけだが、なぜ？

**答え：**
```
CRUD 1（CREATE）：
  prisma.patient.create()
  → 新規作成だから、患者が「見つからない」ことはない
  → P2025 チェック不要

CRUD 2（UPDATE）：
  prisma.patient.update({
    where: { id, userId },  ← id が存在するか確認必要
  })
  → 患者が削除されていたら？ → P2025 エラー
  → 別のユーザーの患者を編集しようとしたら？ → P2025 エラー
```

**つまり：** 更新操作は「対象が存在すること」を確認する必要があるため

---

### **Key Point 5：updatedPatient を return するタイミング**

**質問：** App.tsx の updatePatient で、なぜ updatedPatient を return するのか？

**答え：**
```typescript
// App.tsx
const updatePatient = async (data) => {
  const updatedPatient = await updatePatientApi(id, data);
  setAppData((prev) => ({
    patients: prev.patients.map((p) =>
      p.id === updatedPatient.id ? updatedPatient : p
    )
  }));
  return updatedPatient;  // ← これを return
}

// PatientDetail.tsx
const updatedPatient = await updatePatient(data);
if (!updatedPatient) return;  // ← これで成功判定
```

API が成功して updatedPatient が返ってくれば、App.tsx が patients 配列を更新します。
呼び出し元の PatientDetail.tsx では、return があるかで「編集成功」か「編集失敗」を判定します。

**つまり：** データの更新完了を「返り値」で確認する、エラーハンドリングの設計パターン

---

## 🔄 CRUD 1 vs CRUD 2 の比較表

| 項目 | CRUD 1（追加） | CRUD 2（編集） |
|------|---|---|
| **HTTP メソッド** | POST | PUT |
| **エンドポイント** | `/api/patients` | `/api/patients/:id` |
| **ID 位置** | body になし | URL パラメータ |
| **フォーム初期値** | 空 | 既存データ |
| **バリデーション** | usedRooms（全員） | usedRoomsForEdit（自分除外） |
| **DB 操作** | create | update |
| **ステータス成功** | 201 Created | 200 OK |
| **P2002 エラー** | あり | あり |
| **P2025 エラー** | なし | あり ← 新規 |
| **配列更新方法** | 追加（push） | 置き換え（map で id 一致） |

---

## ✅ 理解チェックリスト（CRUD 2 完成）

- [ ] usedRoomsForEdit で自分を除外する理由を説明できる
- [ ] { ...patient, ...data, age: data.age ?? null } の役割を説明できる
- [ ] PUT と POST の使い分けを説明できる
- [ ] P2025 エラーが CRUD 2 だけにある理由を説明できる
- [ ] updatedPatient を return する理由を説明できる
- [ ] CRUD 1 と CRUD 2 の流れを比較できる
- [ ] 1〜2 分で患者編集フロー全体を説明できる
- [ ] エラーハンドリング（409 と 404）を説明できる

---

## 🎯 次のステップ

**【金】CRUD 3：患者削除フロー**

**ファイル：**
- DeleteButton.tsx（フロント）
- patientApi.ts （API）
- server/index.ts DELETE エンドポイント

**主な違い：**
- DELETE メソッド
- 確認ダイアログ
- 配列から削除（filter）
