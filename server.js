import 'dotenv/config';
import express from 'express';
import multer from 'multer';
import Anthropic from '@anthropic-ai/sdk';

const app = express();
const PORT = process.env.PORT || 3001;

// メモリ上にファイルを保存（ディスク書き込みなし）
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB 上限
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('対応していない画像形式です。JPEG・PNG・GIF・WebP を使用してください。'));
    }
  },
});

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// レシート解析プロンプト（プロンプトキャッシュ対象）
const RECEIPT_ANALYSIS_INSTRUCTION = `あなたはレシート読み取りの専門家です。
提供されたレシート画像を解析し、以下のJSON形式で回答してください。

{
  "storeName": "店舗名",
  "date": "YYYY-MM-DD",
  "items": [
    {
      "name": "商品名",
      "price": 金額（数値）,
      "category": "カテゴリ"
    }
  ],
  "totalAmount": 合計金額（数値）
}

カテゴリは以下から最も適切なものを選んでください：
- 食費（スーパー・コンビニの食料品）
- 外食（レストラン・カフェ・ファストフード）
- 日用品（洗剤・トイレットペーパーなど生活用品）
- 衣類（服・靴・アクセサリー）
- 交通費（電車・バス・タクシー・ガソリン）
- 娯楽（映画・ゲーム・書籍・趣味）
- 医療費（薬局・病院・医療用品）
- その他（上記に該当しない場合）

注意事項：
- 金額は税込みの数値のみ（円マーク・カンマなし）
- 日付が不明な場合は today の日付を使用
- 店舗名が不明な場合は "不明" と記載
- 商品名が読み取れない場合はスキップ
- 必ず有効なJSONのみを返し、説明文は不要`;

app.use(express.json());

// ヘルスチェック
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// レシート解析エンドポイント
app.post('/api/analyze-receipt', upload.single('receipt'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'レシート画像が添付されていません。' });
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return res.status(500).json({ error: 'ANTHROPIC_API_KEY が設定されていません。' });
  }

  try {
    // 画像をbase64に変換
    const base64Image = req.file.buffer.toString('base64');
    const mediaType = req.file.mimetype;

    const message = await anthropic.messages.create({
      model: 'claude-haiku-4-5',
      max_tokens: 1024,
      system: [
        {
          type: 'text',
          text: RECEIPT_ANALYSIS_INSTRUCTION,
          // システムプロンプトをキャッシュ対象に指定
          cache_control: { type: 'ephemeral' },
        },
      ],
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: {
                type: 'base64',
                media_type: mediaType,
                data: base64Image,
              },
            },
            {
              type: 'text',
              text: 'このレシートを解析してください。',
            },
          ],
        },
      ],
    });

    // レスポンスからJSONを抽出
    const responseText = message.content[0].text;
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return res.status(500).json({ error: 'レシートの解析結果を取得できませんでした。' });
    }

    const receiptData = JSON.parse(jsonMatch[0]);
    return res.json(receiptData);
  } catch (err) {
    // Anthropic SDK の型別エラーハンドリング
    if (err instanceof Anthropic.BadRequestError) {
      return res.status(400).json({ error: '画像が読み取れません。別の画像を試してください。' });
    }
    if (err instanceof Anthropic.AuthenticationError) {
      return res.status(401).json({ error: 'APIキーが無効です。.env を確認してください。' });
    }
    if (err instanceof Anthropic.RateLimitError) {
      return res.status(429).json({ error: 'APIの利用制限に達しました。しばらく待ってから再試行してください。' });
    }
    console.error('レシート解析エラー:', err);
    return res.status(500).json({ error: 'サーバーエラーが発生しました。' });
  }
});

app.listen(PORT, () => {
  console.log(`サーバー起動: http://localhost:${PORT}`);
});
