# CRUD 3：患者削除フロー（DELETE操作）完全ガイド

## 🎯 一行説明

**患者削除は「確認ダイアログ → API DELETE → 配列から除外 → 看護記録も削除」という4段階フローで、CRUD 1・2 と同じ責任分離パターンです。**

---

## 📋 フロー図

```
【フロント】━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

ユーザーが「削除」ボタンを押す
         ↓
┌─────────────────────────────────────┐
│   DeleteButton.tsx                  │
│   window.confirm(alertMessage)      │  ← ユーザーに確認
└─────────────────────────────────────┘
         ↓ (OK を押した場合)
┌─────────────────────────────────────┐
│   App.tsx の deletePatient 関数     │
│                                     │
│   1. await deletePatientApi(id)     │  ← API 呼び出し
│   2. patients.filter()              │  ← 患者配列から除外
│   3. records.filter()               │  ← 看護記録も除外
└─────────────────────────────────────┘
         ↓

【API層】━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

┌─────────────────────────────────────┐
│  patientApi.ts                      │
│  deletePatientApi(id)               │
│                                     │
│  DELETE /api/patients/:id           │
│  { credentials: "include" }         │
└─────────────────────────────────────┘
         ↓

【バックエンド】━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

┌─────────────────────────────────────┐
│  server/index.ts                    │
│  DELETE /api/patients/:id           │
│                                     │
│  1. requireAuth ミドルウェア        │  ← userId 取得
│  2. Prisma delete                   │
│     where: { id, userId }           │  ← 両方指定（重要）
│  3. res.json({ id })                │
└─────────────────────────────────────┘
         ↓ (削除成功)
         
【フロント（結果表示）】━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

画面から患者が消える
（患者配列と看護記録配列が更新される）
```

---

## 🔍 詳細解説

### 1. DeleteButton.tsx（確認ダイアログ）

```typescript
type DeleteButtonProps = {
  onDelete: () => Promise<void>;    // 親から受け取る「削除関数」
  alertMessage: string;             // 確認メッセージ
};

export default function DeleteButton({
  onDelete,
  alertMessage,
}: DeleteButtonProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [apiError, setApiError] = useState("");

  const handleDelete = async (): Promise<void> => {
    // ① ユーザーに確認
    const ok = window.confirm(alertMessage);  // ← ブラウザのダイアログ
    if (!ok) return;  // キャンセルなら終了
    
    // ② 削除開始
    setIsDeleting(true);  // ボタン無効化
    
    try {
      // ③ 親から受け取った削除関数を実行
      await onDelete();  // ← 実際の削除処理（API 呼び出し）
      setApiError("");
    } catch (error) {
      // ④ エラー処理
      setApiError(getErrorMessage(error, "削除に失敗しました"));
    } finally {
      // ⑤ 削除終了
      setIsDeleting(false);  // ボタンを元に戻す
    }
  };
  
  return (
    <>
      <button
        className="btn-danger"
        onClick={handleDelete}
        disabled={isDeleting}
      >
        {isDeleting ? "削除中…" : "削除"}
      </button>
      {apiError && <div className="error">{apiError}</div>}
    </>
  );
}
```

**ポイント：**
- DELETE だけが確認ダイアログを要求する
- `window.confirm()` で ブラウザネイティブなダイアログを表示

---

### 2. App.tsx の deletePatient 関数（配列更新）

```typescript
const deletePatient = async (id: string): Promise<boolean> => {
  try {
    setApiError("");
    
    // ① API 呼び出し
    const deletedPatient = await deletePatientApi(id);
    
    // ② 患者配列を更新（filter で除外）
    setAppData((prev) => ({
      ...prev,
      patients: prev.patients.filter(
        (patient) => String(patient.id) !== String(deletedPatient.id),
      ),
      // ③ 看護記録も一緒に削除
      records: prev.records.filter(
        (record) => String(record.patientId) !== String(deletedPatient.id),
      ),
    }));
    return true;
  } catch (error) {
    setApiError(getErrorMessage(error, "患者削除に失敗しました"));
    return false;
  }
};
```

**重要ポイント：**
- **患者削除 → 看護記録も削除**（1対多の関係を反映）
- `filter()` は「条件に合わないものを残す」（削除対象は除外）
- `String()` で型変換 → ID の型ミスマッチを防ぐ

---

### 3. deletePatientApi（API層）

```typescript
export const deletePatientApi = async (id: string): Promise<{ id: string }> => {
  const response = await fetch(`${API_BASE}/patients/${id}`, {
    method: "DELETE",
    credentials: "include",
  });

  if (!response.ok) {
    await throwApiError(response);
  }

  const data: { id: string } = await response.json();
  return data;
};
```

**特徴：**
- `method: "DELETE"`（HTTP メソッド）
- **body なし**（DELETE は body を送らない）
- **戻り値は `{ id: string }` だけ** ← 削除された患者の ID だけで十分

| CRUD | HTTP | 戻り値 |
|------|------|--------|
| CREATE | POST | 新規患者オブジェクト全体 |
| UPDATE | PUT | 更新済み患者オブジェクト全体 |
| DELETE | DELETE | `{ id }` のみ |

---

### 4. サーバー側：DELETE /api/patients/:id（バックエンド）

```typescript
app.delete<{ id: string }>(
  "/api/patients/:id",
  requireAuth,  // ← 認証チェック（req.userId 取得）
  async (req, res) => {
    try {
      const userId = req.userId;
      if (!userId) {
        res.status(401).json({
          error: "Unauthorized / 認証が必要です",
        });
        return;
      }
      
      const { id } = req.params;

      // ① Prisma delete
      await prisma.patient.delete({
        where: {
          id,
          userId,  // ← 重要：userId も指定（他ユーザーの患者は削除不可）
        },
      });

      // ② 削除成功
      res.json({ id });  // HTTP 200 OK（ステータスコード指定なし＝デフォルト 200）
      
    } catch (error) {
      // ③ エラー処理
      if (isPrismaError(error, "P2025")) {  // 患者が見つからない
        res.status(404).json({
          error: "Patient not found / 患者が見つかりません",
        });
        return;
      }
      
      // その他のエラー
      console.error("DELETE /api/patients/:id error:", error);
      res.status(500).json({
        error: "Failed to delete patient / 患者削除に失敗しました",
      });
    }
  },
);
```

**ポイント：**
- `Prisma.delete()` ← DELETE は書き込み操作
- `where: { id, userId }` ← **両方指定が重要**
  - `id` だけなら、他ユーザーの患者も削除できてしまう（セキュリティバグ）
  - `userId` で フィルタして、自分の患者だけ削除可能にする

**エラーハンドリング：**
- P2025 → 患者が見つからない（`404 Not Found`）
- その他 → `500 Internal Server Error`

---

## 📊 CRUD 1 vs CRUD 2 vs CRUD 3 の比較

### HTTP メソッド

| CRUD | メソッド | URL | Body | 戻り値 |
|------|---------|-----|------|--------|
| **1** | POST | `/patients` | 患者データ全体 | 新規患者全体 |
| **2** | PUT | `/patients/:id` | 患者データ（ID除外） | 更新済み患者全体 |
| **3** | DELETE | `/patients/:id` | なし | `{ id }` のみ |

### ステータスコード

| CRUD | 成功 | エラー |
|------|------|--------|
| **1** | 201 Created | 400 / 409 (P2002) |
| **2** | 200 OK | 400 / 404 (P2025) / 409 (P2002) |
| **3** | 200 OK | 400 / 404 (P2025) |

### 配列更新方法

| CRUD | JavaScript | 説明 |
|------|-----------|------|
| **1** | `[...prev, newPatient]` | 配列に追加 |
| **2** | `map((p) => p.id === id ? new : old)` | 該当要素を置換 |
| **3** | `filter((p) => p.id !== id)` | 該当要素を除外 |

### エラーコード

| エラー | P2002 | P2025 |
|--------|-------|--------|
| **意味** | 重複 | 見つからない |
| **CRUD 1** | ✅ (同室患者) | ❌ |
| **CRUD 2** | ✅ (同室患者) | ✅ (患者が見つからない) |
| **CRUD 3** | ❌ | ✅ (患者が見つからない) |

---

## 🎓 重要なポイント

### 1. 削除確認ダイアログ（DeleteButton）
- DELETE だけがユーザー確認を要求する
- ブラウザネイティブな `window.confirm()` を使用

### 2. 配列操作：map vs filter
- **map**：全要素を処理して返す（配列長は変わらない）→ **編集用**
- **filter**：条件に合う要素だけ返す（配列は短くなる）→ **削除用**

### 3. 看護記録も削除される理由
- 患者と看護記録は 1対多の関係（1患者 → 複数記録）
- 患者削除 → その患者の記録も画面に表示する必要はない
- フロント側で自動的に `records.filter()` で除外

### 4. where: { id, userId } の重要性
- `id` だけだと他ユーザーの患者も削除できてしまう
- **セキュリティ：userId チェックは必須**（CRUD 2 の UPDATE と同じ）

### 5. DELETE のレスポンス
- 戻り値は `{ id }` だけで十分
- 削除されたデータをフロントで再取得する必要がない

---

## 🔄 つまり〜

**患者削除フロー：**

1. ユーザーが「削除」ボタンをクリック
2. DeleteButton が確認ダイアログを表示
3. OK なら、App の deletePatient 関数を実行
4. deletePatientApi で DELETE /api/patients/:id をコール
5. バックエンド（Prisma）が where: { id, userId } で患者を特定して削除
6. API は `{ id }` を返す
7. フロント側で patients 配列と records 配列を filter で更新
8. 画面から患者と記録が消える

**ポイント：**
- DELETE は確認が必須（他の CRUD と異なる重要な特徴）
- filter で配列から除外（map で置換と対比）
- 看護記録も一緒に削除（データ整合性）
- where: { id, userId } でセキュリティ確保（CRUD 2 と同じ）

---

## 📚 次の学習

### マスターすべき内容
1. ✅ DeleteButton の確認ダイアログ
2. ✅ App.deletePatient の filter パターン
3. ✅ deletePatientApi（DELETE リクエスト）
4. ✅ サーバー側の削除ロジック
5. ✅ 看護記録も一緒に削除される仕組み

### 次のステップ
- **CRUD 1・2・3 全体説明練習**
  - 30秒説明
  - 2分説明
  - Key Points 5個
- **ポートフォリオ準備**
  - 3つの CRUD フロー図
  - 責任分離の説明
