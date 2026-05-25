import { useState, useEffect } from 'react';
import ReceiptUpload from './components/ReceiptUpload.jsx';
import ExpenseList from './components/ExpenseList.jsx';
import Charts from './components/Charts.jsx';
import Summary from './components/Summary.jsx';

// localStorageのキー
const STORAGE_KEY = 'kakeibo-receipts';

function App() {
  // レシートデータの一覧
  const [receipts, setReceipts] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // 読み取り中フラグ
  const [loading, setLoading] = useState(false);

  // エラーメッセージ
  const [error, setError] = useState('');

  // 警告メッセージ（複数表示できるよう配列で管理）
  const [warnings, setWarnings] = useState([]);

  // 表示タブ（'list' | 'charts'）
  const [activeTab, setActiveTab] = useState('list');

  // receipts が変化するたびに localStorage に保存
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(receipts));
  }, [receipts]);

  // レシート画像を受け取りAPIへ送信する
  async function handleReceiptUpload(file) {
    setLoading(true);
    setError('');
    setWarnings([]);

    try {
      const formData = new FormData();
      formData.append('receipt', file);

      const res = await fetch('/api/analyze-receipt', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || '解析に失敗しました。');
        return;
      }

      const newReceipt = {
        id: Date.now().toString(),
        storeName: data.storeName || '不明',
        date: data.date || new Date().toISOString().split('T')[0],
        items: data.items || [],
        totalAmount: data.totalAmount || 0,
        createdAt: new Date().toISOString(),
      };

      // データ検証
      const newWarnings = [];

      // 負の金額チェック（明細・合計のいずれかが負ならを警告）
      const negativeItems = newReceipt.items.filter((item) => item.price < 0);
      if (negativeItems.length > 0) {
        const names = negativeItems.map((i) => i.name).join('、');
        newWarnings.push(`金額が負の値の商品があります：${names}`);
      }
      if (newReceipt.totalAmount < 0) {
        newWarnings.push(`合計金額が負の値（${newReceipt.totalAmount.toLocaleString('ja-JP')}円）になっています。`);
      }

      // 重複チェック（同一日付＋同一合計金額のレシートが既に存在するか）
      const isDuplicate = receipts.some(
        (r) => r.date === newReceipt.date && r.totalAmount === newReceipt.totalAmount
      );
      if (isDuplicate) {
        newWarnings.push(
          `同じ日付（${newReceipt.date}）・合計金額（${newReceipt.totalAmount.toLocaleString('ja-JP')}円）のレシートが既に登録されています。重複の可能性があります。`
        );
      }

      if (newWarnings.length > 0) {
        setWarnings(newWarnings);
      }

      // 警告があっても登録は続行する
      setReceipts((prev) => [newReceipt, ...prev]);
    } catch {
      setError('通信エラーが発生しました。サーバーが起動しているか確認してください。');
    } finally {
      setLoading(false);
    }
  }

  // レシートを削除する
  function handleDeleteReceipt(id) {
    setReceipts((prev) => prev.filter((r) => r.id !== id));
  }

  // 全データをリセットする
  function handleReset() {
    if (window.confirm('すべてのデータを削除しますか？')) {
      setReceipts([]);
    }
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>家計簿アプリ</h1>
        <p className="app-subtitle">レシートを撮影・アップロードして自動で家計を管理</p>
      </header>

      <main className="app-main">
        {/* レシートアップロードエリア */}
        <ReceiptUpload onUpload={handleReceiptUpload} loading={loading} />

        {/* エラー表示 */}
        {error && (
          <div className="error-banner">
            <span>⚠️ {error}</span>
            <button onClick={() => setError('')} className="error-close">✕</button>
          </div>
        )}

        {/* 警告表示 */}
        {warnings.length > 0 && (
          <div className="warning-banner">
            <div className="warning-header">
              <span>⚠️ 登録データに注意事項があります</span>
              <button onClick={() => setWarnings([])} className="warning-close">✕</button>
            </div>
            <ul className="warning-list">
              {warnings.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          </div>
        )}

        {/* サマリー */}
        {receipts.length > 0 && <Summary receipts={receipts} onReset={handleReset} />}

        {/* タブ切り替え */}
        {receipts.length > 0 && (
          <>
            <div className="tab-bar">
              <button
                className={`tab-btn ${activeTab === 'list' ? 'active' : ''}`}
                onClick={() => setActiveTab('list')}
              >
                明細一覧
              </button>
              <button
                className={`tab-btn ${activeTab === 'charts' ? 'active' : ''}`}
                onClick={() => setActiveTab('charts')}
              >
                グラフ
              </button>
            </div>

            {activeTab === 'list' && (
              <ExpenseList receipts={receipts} onDelete={handleDeleteReceipt} />
            )}
            {activeTab === 'charts' && <Charts receipts={receipts} />}
          </>
        )}

        {/* データがない場合のメッセージ */}
        {receipts.length === 0 && !loading && (
          <div className="empty-state">
            <p>レシートをアップロードすると、ここに支出データが表示されます。</p>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
