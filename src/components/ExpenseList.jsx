// レシート明細一覧コンポーネント
function ExpenseList({ receipts, onDelete }) {
  // 金額を日本円形式にフォーマット
  function formatAmount(amount) {
    return amount.toLocaleString('ja-JP') + '円';
  }

  // カテゴリに対応するCSSクラスを返す
  function getBadgeClass(category) {
    return `category-badge badge-${category}`;
  }

  return (
    <div className="expense-list">
      {receipts.map((receipt) => (
        <div key={receipt.id} className="receipt-card">
          <div className="receipt-header">
            <div>
              <div className="receipt-store">{receipt.storeName}</div>
              <div className="receipt-date">{receipt.date}</div>
            </div>
            <button
              className="delete-btn"
              onClick={() => onDelete(receipt.id)}
              title="このレシートを削除"
            >
              🗑️
            </button>
          </div>

          {/* 商品明細 */}
          <div className="receipt-items">
            {receipt.items.map((item, idx) => (
              <div key={idx} className="receipt-item">
                <div className="item-left">
                  <span className="item-name">{item.name}</span>
                  <span className={getBadgeClass(item.category)}>{item.category}</span>
                </div>
                <span className="item-price">{formatAmount(item.price)}</span>
              </div>
            ))}
          </div>

          {/* 合計金額 */}
          <div className="receipt-total">
            <span className="receipt-total-label">合計</span>
            <span className="receipt-total-amount">{formatAmount(receipt.totalAmount)}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

export default ExpenseList;
