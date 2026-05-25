import { useState, useRef } from 'react';

// レシート画像のアップロードコンポーネント（ドラッグ＆ドロップ対応）
function ReceiptUpload({ onUpload, loading }) {
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef(null);

  // ファイル選択ダイアログを開く
  function handleClick() {
    if (!loading) {
      fileInputRef.current?.click();
    }
  }

  // ファイル選択時の処理
  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (file) {
      onUpload(file);
      // 同じファイルを再選択できるようにリセット
      e.target.value = '';
    }
  }

  // ドラッグオーバー時
  function handleDragOver(e) {
    e.preventDefault();
    if (!loading) setDragOver(true);
  }

  // ドラッグ離脱時
  function handleDragLeave() {
    setDragOver(false);
  }

  // ドロップ時
  function handleDrop(e) {
    e.preventDefault();
    setDragOver(false);
    if (loading) return;

    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      onUpload(file);
    }
  }

  return (
    <div
      className={`upload-area ${dragOver ? 'drag-over' : ''}`}
      onClick={handleClick}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {loading ? (
        <div className="loading-text">
          <div className="spinner" />
          <span>レシートを読み取り中...</span>
        </div>
      ) : (
        <>
          <div className="upload-icon">🧾</div>
          <h2>レシートをアップロード</h2>
          <p>クリックまたはドラッグ＆ドロップで画像を選択</p>
          <p>対応形式: JPEG・PNG・GIF・WebP（最大10MB）</p>
          <button className="upload-btn" disabled={loading}>
            ファイルを選択
          </button>
        </>
      )}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/gif,image/webp"
        onChange={handleFileChange}
        style={{ display: 'none' }}
      />
    </div>
  );
}

export default ReceiptUpload;
