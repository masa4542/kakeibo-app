// カテゴリ別の絵文字
const CATEGORY_EMOJI = {
  食費: '🛒',
  外食: '🍽️',
  日用品: '🧴',
  衣類: '👕',
  交通費: '🚃',
  娯楽: '🎮',
  医療費: '💊',
  その他: '📦',
};

// サマリーカード（合計・カテゴリ別集計）
function Summary({ receipts, onReset }) {
  // 全体の合計金額
  const totalAmount = receipts.reduce((sum, r) => sum + r.totalAmount, 0);

  // カテゴリ別集計
  const categoryTotals = {};
  receipts.forEach((receipt) => {
    receipt.items.forEach((item) => {
      categoryTotals[item.category] = (categoryTotals[item.category] || 0) + item.price;
    });
  });

  // 金額降順でソート
  const sortedCategories = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]);

  return (
    <div className="summary-card">
      <div className="summary-header">
        <h2>支出サマリー（{receipts.length}件のレシート）</h2>
        <button className="reset-btn" onClick={onReset}>
          🗑️ 全削除
        </button>
      </div>

      <div className="summary-total">
        {totalAmount.toLocaleString('ja-JP')}
        <span>円</span>
      </div>

      <div className="category-grid">
        {sortedCategories.map(([category, amount]) => (
          <div key={category} className="category-item">
            <div className="category-label">
              {CATEGORY_EMOJI[category] || '📦'} {category}
            </div>
            <div className="category-amount">
              {amount.toLocaleString('ja-JP')}円
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Summary;
