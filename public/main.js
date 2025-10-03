(function () {
  Chart.register(ChartDataLabels);

  const FONT_COLOR = 'hsl(222.2, 84%, 4.9%)';
  const GRID_COLOR = 'hsl(214.3, 31.8%, 91.4%)';
  const PALETTE = {
    emerald: '#005B41',
    gold: '#B08D57',
    purple: '#8C37C3',
    blush: '#D8BFD8',
    darkerEmerald: '#004C36',
    red: 'hsl(0, 84.2%, 60.2%)',
  };

  const processLabels = (labels) => {
    return labels.map((label) => {
      if (label.length > 16 && window.innerWidth < 768) {
        const words = label.split(' ');
        const newLabel = [];
        let line = '';
        words.forEach((word) => {
          if ((line + word).length > 16) {
            newLabel.push(line.trim());
            line = '';
          }
          line += word + ' ';
        });
        newLabel.push(line.trim());
        return newLabel;
      }
      return label;
    });
  };

  const tooltipTitleCallback = {
    plugins: {
      tooltip: {
        callbacks: {
          title: function (tooltipItems) {
            const item = tooltipItems[0];
            let label = item.chart.data.labels[item.dataIndex];
            if (Array.isArray(label)) {
              return label.join(' ');
            } else {
              return label;
            }
          },
        },
      },
    },
  };

  const defaultDatalabelsConfig = {
    color: '#fff',
    font: { weight: 'bold' },
  };

  const charts = [];

  const registerChart = (elementId, config) => {
    const canvas = document.getElementById(elementId);
    if (!canvas) {
      return null;
    }
    const chartInstance = new Chart(canvas, config);
    charts.push(chartInstance);
    return chartInstance;
  };

  registerChart('marketGrowthChart', {
    type: 'bar',
    data: {
      labels: ['2022', '2023', '2024', '2025(e)', '2026(f)', '2028(f)', '2030(f)'],
      datasets: [
        {
          type: 'line',
          label: 'Year-over-Year Growth (%)',
          data: [null, 7.0, 7.0, 4.9, 5.1, 5.2, 5.0],
          borderColor: PALETTE.red,
          yAxisID: 'y1',
          tension: 0.3,
          borderWidth: 3,
          pointRadius: 5,
          pointBackgroundColor: PALETTE.red,
        },
        {
          type: 'bar',
          label: 'Global Revenue ($B)',
          data: [400, 428, 458, 480, 505, 557, 590],
          backgroundColor: PALETTE.emerald,
          yAxisID: 'y',
        },
      ],
    },
    options: {
      maintainAspectRatio: false,
      responsive: true,
      plugins: {
        ...tooltipTitleCallback.plugins,
        datalabels: {
          formatter: (value, context) => {
            if (context.dataset.type === 'line') {
              return value ? value.toFixed(1) + '%' : '';
            }
            return '$' + value + 'B';
          },
          color: (context) =>
            context.dataset.type === 'line' ? PALETTE.red : '#fff',
          align: (context) =>
            context.dataset.type === 'line' ? 'bottom' : 'center',
          anchor: 'center',
          font: { weight: 'bold' },
        },
      },
      scales: {
        y: {
          type: 'linear',
          display: true,
          position: 'left',
          title: { display: true, text: 'Revenue ($B)' },
          grid: { color: GRID_COLOR },
        },
        y1: {
          type: 'linear',
          display: true,
          position: 'right',
          title: { display: true, text: 'Growth (%)' },
          grid: { drawOnChartArea: false },
        },
        x: { ticks: { color: FONT_COLOR }, grid: { display: false } },
      },
    },
  });

  registerChart('marketValueChart', {
    type: 'bar',
    data: {
      labels: processLabels([
        'Asia-Pacific',
        'North America',
        'Europe',
        'Latin America',
        'Middle East & Africa',
      ]),
      datasets: [
        {
          label: '2025 Market Value ($B)',
          data: [192, 120, 106, 38, 24],
          backgroundColor: PALETTE.emerald,
        },
        {
          label: '2030 Forecast Value ($B)',
          data: [236, 140, 124, 50, 40],
          backgroundColor: PALETTE.gold,
        },
      ],
    },
    options: {
      maintainAspectRatio: false,
      responsive: true,
      plugins: {
        legend: { position: 'bottom' },
        ...tooltipTitleCallback.plugins,
        datalabels: {
          ...defaultDatalabelsConfig,
          formatter: (value) => '$' + value + 'B',
          anchor: 'center',
        },
      },
    },
  });

  registerChart('regionalGrowthChart', {
    type: 'bar',
    data: {
      labels: processLabels([
        'Africa-Middle East',
        'Latin America',
        'Asia-Pacific',
        'North America',
        'Western Europe',
      ]),
      datasets: [
        {
          label: 'Annual Growth Rate (%)',
          data: [27.1, 19.1, 9.5, 7.8, 7.7],
          backgroundColor: [
            PALETTE.emerald,
            PALETTE.gold,
            PALETTE.purple,
            PALETTE.blush,
            PALETTE.darkerEmerald,
          ],
        },
      ],
    },
    options: {
      maintainAspectRatio: false,
      responsive: true,
      indexAxis: 'y',
      plugins: {
        legend: { display: false },
        ...tooltipTitleCallback.plugins,
        datalabels: {
          ...defaultDatalabelsConfig,
          color: FONT_COLOR,
          anchor: 'end',
          align: 'right',
          formatter: (value) => value.toFixed(1) + '%',
        },
      },
    },
  });

  registerChart('marketShareChart', {
    type: 'doughnut',
    data: {
      labels: ['Skincare', 'Makeup', 'Haircare', 'Fragrance'],
      datasets: [
        {
          data: [42, 21, 19, 10],
          backgroundColor: [
            PALETTE.emerald,
            PALETTE.gold,
            PALETTE.purple,
            PALETTE.blush,
          ],
        },
      ],
    },
    options: {
      maintainAspectRatio: false,
      responsive: true,
      plugins: {
        legend: { position: 'bottom' },
        ...tooltipTitleCallback.plugins,
        datalabels: {
          color: '#fff',
          formatter: (value, ctx) => {
            let sum = 0;
            const dataArr = ctx.chart.data.datasets[0].data;
            dataArr.map((data) => {
              sum += data;
            });
            return ((value * 100) / sum).toFixed(0) + '%';
          },
          font: { weight: 'bold', size: 14 },
        },
      },
    },
  });

  registerChart('beyondCoreGrowthChart', {
    type: 'bar',
    data: {
      labels: processLabels([
        'At-Home Devices',
        'Beauty Supplements',
        "Men's Grooming",
        'Sun Care',
      ]),
      datasets: [
        {
          label: 'Projected CAGR (%)',
          data: [27.0, 11.4, 9.0, 8.0],
          backgroundColor: [
            PALETTE.emerald,
            PALETTE.gold,
            PALETTE.purple,
            PALETTE.blush,
          ],
        },
      ],
    },
    options: {
      maintainAspectRatio: false,
      responsive: true,
      plugins: {
        legend: { display: false },
        ...tooltipTitleCallback.plugins,
        datalabels: {
          ...defaultDatalabelsConfig,
          formatter: (value) => value.toFixed(1) + '%',
          anchor: 'center',
        },
      },
    },
  });

  registerChart('coreCategoryGrowthChart', {
    type: 'bar',
    data: {
      labels: ['Fragrance', 'Skincare', 'Haircare', 'Makeup'],
      datasets: [
        {
          label: 'Projected CAGR (2025-2030)',
          data: [6.2, 5.5, 5.0, 4.8],
          backgroundColor: [
            PALETTE.purple,
            PALETTE.emerald,
            PALETTE.darkerEmerald,
            PALETTE.gold,
          ],
        },
      ],
    },
    options: {
      maintainAspectRatio: false,
      responsive: true,
      plugins: {
        legend: { display: false },
        ...tooltipTitleCallback.plugins,
        datalabels: {
          ...defaultDatalabelsConfig,
          formatter: (value) => value.toFixed(1) + '%',
          anchor: 'center',
        },
      },
    },
  });

  registerChart('segmentationChart', {
    type: 'pie',
    data: {
      labels: ['Mass Market', 'Premium / Masstige', 'Ultra-Luxury'],
      datasets: [
        {
          data: [55, 35, 10],
          backgroundColor: [
            PALETTE.darkerEmerald,
            PALETTE.gold,
            PALETTE.emerald,
          ],
        },
      ],
    },
    options: {
      maintainAspectRatio: false,
      responsive: true,
      plugins: {
        legend: { position: 'bottom' },
        ...tooltipTitleCallback.plugins,
        datalabels: {
          color: '#fff',
          formatter: (value) => value + '%',
          font: { weight: 'bold', size: 14 },
        },
      },
    },
  });

  registerChart('distributionChart', {
    type: 'bar',
    data: {
      labels: ['2022', '2025 (Est.)'],
      datasets: [
        {
          label: 'Physical Retail',
          data: [70, 65],
          backgroundColor: PALETTE.emerald,
        },
        {
          label: 'Online / E-commerce',
          data: [30, 35],
          backgroundColor: PALETTE.purple,
        },
      ],
    },
    options: {
      maintainAspectRatio: false,
      responsive: true,
      scales: {
        x: { stacked: true },
        y: {
          stacked: true,
          ticks: {
            callback: (value) => value + '%',
          },
        },
      },
      plugins: {
        legend: { position: 'bottom' },
        ...tooltipTitleCallback.plugins,
        datalabels: {
          color: '#fff',
          formatter: (value) => value + '%',
          font: { weight: 'bold' },
        },
      },
    },
  });

  registerChart('purchaseDriversChart', {
    type: 'bar',
    data: {
      labels: processLabels([
        'Proven Efficacy',
        'Price / Value',
        'Ingredient Transparency',
        'Brand Trust / Reviews',
        'Personal Recs',
        'Ease of Access',
        'Aspirational Branding',
        'Celebrity Founder',
      ]),
      datasets: [
        {
          label: 'Importance Score',
          data: [95, 92, 85, 82, 75, 60, 45, 25],
          backgroundColor: [
            PALETTE.emerald,
            PALETTE.emerald,
            PALETTE.gold,
            PALETTE.gold,
            PALETTE.purple,
            PALETTE.purple,
            PALETTE.blush,
            PALETTE.blush,
          ],
        },
      ],
    },
    options: {
      maintainAspectRatio: false,
      responsive: true,
      indexAxis: 'y',
      plugins: {
        legend: { display: false },
        ...tooltipTitleCallback.plugins,
        datalabels: {
          color: FONT_COLOR,
          anchor: 'end',
          align: 'right',
          font: { weight: 'bold' },
          formatter: (value) => value,
          padding: { left: 4 },
        },
      },
    },
  });

  registerChart('affordabilityChart', {
    type: 'bar',
    data: {
      labels: ['Hair Care', 'Makeup', 'Fragrances', 'Facial Serums'],
      datasets: [
        {
          label: '% Consumers Who Feel Category is Affordable',
          data: [83, 75, 67, 58],
          backgroundColor: [
            PALETTE.darkerEmerald,
            PALETTE.gold,
            PALETTE.purple,
            PALETTE.emerald,
          ],
        },
      ],
    },
    options: {
      maintainAspectRatio: false,
      responsive: true,
      plugins: {
        legend: { display: false },
        ...tooltipTitleCallback.plugins,
        datalabels: {
          ...defaultDatalabelsConfig,
          formatter: (value) => value + '%',
          anchor: 'center',
        },
      },
      scales: {
        y: {
          beginAtZero: false,
          min: 50,
          ticks: {
            callback: (value) => value + '%',
          },
        },
      },
    },
  });

  const refreshChartsForPrint = () => {
    charts.forEach((chart) => chart.resize());
  };

  window.addEventListener('beforeprint', refreshChartsForPrint);
  window.addEventListener('afterprint', refreshChartsForPrint);

  const mediaQuery = window.matchMedia('print');
  if (typeof mediaQuery.addEventListener === 'function') {
    mediaQuery.addEventListener('change', (event) => {
      if (event.matches) {
        refreshChartsForPrint();
      }
    });
  } else if (typeof mediaQuery.addListener === 'function') {
    mediaQuery.addListener((event) => {
      if (event.matches) {
        refreshChartsForPrint();
      }
    });
  }
})();
