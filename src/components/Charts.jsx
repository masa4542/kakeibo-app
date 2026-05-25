import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
} from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';

// Chart.js コンポーネントを登録
ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

// カテゴリ別の色定義
const CATEGORY_COLORS = {
  食費: '#ff9800',
  外食: '#e91e63',
  日用品: '#4caf50',
  衣類: '#2196f3',
  交通費: '#9c27b0',
  娯楽: '#00bcd4',
  医療費: '#ffc107',
  その他: '#9e9e9e',
};

// グラフ表示コンポーネント（カテゴリ別円グラフ・月別棒グラフ）
function Charts({ receipts }) {
  // カテゴリ別集計
  const categoryTotals = {};
  receipts.forEach((receipt) => {
    receipt.items.forEach((item) => {
      categoryTotals[item.category] = (categoryTotals[item.category] || 0) + item.price;
    });
  });

  const categoryLabels = Object.keys(categoryTotals);
  const categoryAmounts = categoryLabels.map((c) => categoryTotals[c]);
  const categoryColors = categoryLabels.map((c) => CATEGORY_COLORS[c] || '#9e9e9e');

  // 月別集計
  const monthlyTotals = {};
  receipts.forEach((receipt) => {
    const month = receipt.date.slice(0, 7); // "YYYY-MM"
    monthlyTotals[month] = (monthlyTotals[month] || 0) + receipt.totalAmount;
  });

  // 月を昇順にソート
  const monthLabels = Object.keys(monthlyTotals).sort();
  const monthAmounts = monthLabels.map((m) => monthlyTotals[m]);

  // 円グラフのデータ
  const pieData = {
    labels: categoryLabels,
    datasets: [
      {
        data: categoryAmounts,
        backgroundColor: categoryColors,
        borderWidth: 2,
        borderColor: '#fff',
      },
    ],
  };

  // 棒グラフのデータ
  const barData = {
    labels: monthLabels,
    datasets: [
      {
        label: '支出合計（円）',
        data: monthAmounts,
        backgroundColor: '#667eea',
        borderRadius: 6,
      },
    ],
  };

  // 棒グラフのオプション
  const barOptions = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx) => `${ctx.parsed.y.toLocaleString('ja-JP')}円`,
        },
      },
    },
    scales: {
      y: {
        ticks: {
          callback: (value) => value.toLocaleString('ja-JP') + '円',
        },
      },
    },
  };

  // 円グラフのオプション
  const pieOptions = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: { position: 'bottom' },
      tooltip: {
        callbacks: {
          label: (ctx) => `${ctx.label}: ${ctx.parsed.toLocaleString('ja-JP')}円`,
        },
      },
    },
  };

  return (
    <div className="charts-container">
      {/* カテゴリ別円グラフ */}
      {categoryLabels.length > 0 && (
        <div className="chart-card">
          <h3>カテゴリ別支出</h3>
          <div className="chart-wrapper">
            <Pie data={pieData} options={pieOptions} />
          </div>
        </div>
      )}

      {/* 月別棒グラフ */}
      {monthLabels.length > 0 && (
        <div className="chart-card">
          <h3>月別支出</h3>
          <div className="chart-wrapper">
            <Bar data={barData} options={barOptions} />
          </div>
        </div>
      )}
    </div>
  );
}

export default Charts;
