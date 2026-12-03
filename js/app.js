(() => {
  const nutrients = window.LabMarkers.nutrients;
  const predict = window.LabMarkers.predict;
  const toc = document.getElementById("toc-track");
  const main = document.getElementById("main");
  const charts = new Map();

  const fmt = (v, n = 1) => {
    if (!Number.isFinite(v)) return "—";
    const d = Math.abs(v) >= 100 ? 0 : Math.abs(v) >= 10 ? 1 : n;
    return v.toLocaleString("ru-RU", { maximumFractionDigits: d, minimumFractionDigits: 0 });
  };

  const series = (n, c0, dose, days) => {
    const fn = predict[n.model];
    const points = [];
    const steps = Math.max(20, Math.min(120, Math.round(days)));
    for (let i = 0; i <= steps; i++) {
      const day = (days * i) / steps;
      points.push({ x: day, y: fn(c0, dose, day) });
    }
    return points;
  };

  const renderChart = (canvas, n, c0, dose, days, target) => {
    const data = series(n, c0, dose, days);
    const existing = charts.get(n.id);
    const dataset = {
      label: n.marker,
      data,
      borderColor: "#1f5c45",
      backgroundColor: "rgba(31, 92, 69, 0.12)",
      fill: true,
      tension: 0.25,
      pointRadius: 0,
      borderWidth: 2.2,
    };
    const targetLine = {
      label: "Цель",
      data: [
        { x: 0, y: target },
        { x: days, y: target },
      ],
      borderColor: "#c47a2b",
      borderDash: [6, 4],
      pointRadius: 0,
      borderWidth: 1.6,
      fill: false,
    };
    if (existing) {
      existing.data.datasets[0] = dataset;
      existing.data.datasets[1] = targetLine;
      existing.options.scales.x.max = days;
      existing.resize();
      existing.update("none");
    } else {
      const chart = new Chart(canvas, {
        type: "line",
        data: { datasets: [dataset, targetLine] },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          animation: { duration: 450 },
          interaction: { mode: "index", intersect: false },
          plugins: {
            legend: {
              labels: { boxWidth: 12, font: { family: "Manrope", size: 11 } },
            },
            tooltip: {
              callbacks: {
                title: (items) => `День ${fmt(items[0].parsed.x, 0)}`,
                label: (item) => `${item.dataset.label}: ${fmt(item.parsed.y, 2)} ${n.unit}`,
              },
            },
          },
          scales: {
            x: {
              type: "linear",
              min: 0,
              max: days,
              title: { display: true, text: "Дни", font: { family: "Manrope", size: 11 } },
              grid: { color: "rgba(26, 36, 32, 0.06)" },
            },
            y: {
              title: { display: true, text: n.unit, font: { family: "Manrope", size: 11 } },
              grid: { color: "rgba(26, 36, 32, 0.06)" },
            },
          },
        },
      });
      charts.set(n.id, chart);
    }
  };

  const bindCalc = (section, n) => {
    const c0El = section.querySelector('[data-f="c0"]');
    const doseEl = section.querySelector('[data-f="dose"]');
    const daysEl = section.querySelector('[data-f="days"]');
    const targetEl = section.querySelector('[data-f="target"]');
    const canvas = section.querySelector("canvas");
    const modelFold = section.querySelector('[data-fold="model"]');

    const redraw = () => {
      const c0 = Number(c0El.value);
      const dose = Number(doseEl.value);
      const days = Math.max(1, Number(daysEl.value) || 1);
      const target = Number(targetEl.value);
      renderChart(canvas, n, c0, dose, days, target);
    };

    [c0El, doseEl, daysEl, targetEl].forEach((el) => {
      el.addEventListener("input", redraw);
      el.addEventListener("change", redraw);
    });

    if (modelFold) {
      modelFold.addEventListener("toggle", () => {
        if (modelFold.open) requestAnimationFrame(redraw);
      });
      if (modelFold.open) redraw();
    } else {
      redraw();
    }
  };

  const pointsHtml = (items) => {
    if (!items || !items.length) return "<p class=\"muted-note\">Нет отдельных пунктов.</p>";
    return `<ol class="point-list">${items
      .map(
        (item, i) =>
          `<li><span class="point-num">${i + 1}.</span><div class="point-body"><strong>${item.claim}</strong><span>${item.why}</span></div></li>`
      )
      .join("")}</ol>`;
  };

  const sourcesHtml = (n) => {
    const list = n.sources || [];
    if (!list.length) return "";
    const note = window.LabMarkers.sourceNote || "";
    const items = list.map((s) => `<li>${s}</li>`).join("");
    return `<aside class="sources" aria-label="Источники модели">
      <h4 class="sources-title">Источники модели</h4>
      <p class="sources-note">${note}</p>
      <ol class="sources-list">${items}</ol>
    </aside>`;
  };

  const legacyPoints = (items) =>
    (items || []).map((item) => ({
      claim: item.cause || item.claim,
      why: item.text || item.why,
    }));

  nutrients.forEach((n, index) => {
    const a = document.createElement("a");
    a.href = `#${n.id}`;
    a.textContent = n.name;
    if (index === 0) a.classList.add("is-active");
    toc.appendChild(a);

    const section = document.createElement("section");
    section.className = "nutrient";
    section.id = n.id;
    section.style.animationDelay = `${Math.min(index * 0.03, 0.3)}s`;

    const density = n.density
      ? `<div class="density-wrap"><img src="${n.density}" alt="${n.marker}" loading="lazy"></div>`
      : `<p class="muted-note">Нет графика выборки.</p>`;

    const step = n.c0Step ?? (n.c0Max - n.c0Min > 50 ? 1 : 0.1);
    const noRise = n.noRisePoints || legacyPoints(n.caveatsNoRise);
    const falseRise = n.falseRisePoints || legacyPoints(n.caveatsFalseRise);

    section.innerHTML = `
      <div class="nutrient-head">
        <h2>${n.name}</h2>
        <div class="marker">${n.marker} · ${n.unit}</div>
      </div>
      <details class="fold">
        <summary>Данные по реальной выборке</summary>
        <div class="fold-body">${density}</div>
      </details>
      <details class="fold" data-fold="model">
        <summary>Модель восполнения с возможными подводными камнями</summary>
        <div class="fold-body">
          <div class="calc">
            <div class="fields">
              <div class="field">
                <label>Базовый уровень, ${n.unit}</label>
                <input data-f="c0" type="number" value="${n.c0Default}" min="${n.c0Min}" max="${n.c0Max}" step="${step}">
              </div>
              <div class="field">
                <label>Дозировка приёма, ${n.doseUnit}</label>
                <input data-f="dose" type="number" value="${n.doseDefault}" min="${n.doseMin}" max="${n.doseMax}" step="${n.doseStep}">
              </div>
              <div class="field">
                <label>Длительность приёма, дни</label>
                <input data-f="days" type="number" value="${n.daysDefault}" min="7" max="365" step="1">
              </div>
              <div class="field">
                <label>Целевой уровень, ${n.unit}</label>
                <input data-f="target" type="number" value="${n.targetDefault}" min="${n.c0Min}" max="${n.c0Max}" step="${step}">
              </div>
            </div>
            <div class="chart-panel"><canvas height="260"></canvas></div>
          </div>
          ${sourcesHtml(n)}
          <div class="caveats">
            <div class="caveat-col">
              <h4>Приём не повышает показатель</h4>
              ${pointsHtml(noRise)}
            </div>
            <div class="caveat-col">
              <h4>Показатель растёт без восстановления функции</h4>
              ${pointsHtml(falseRise)}
            </div>
          </div>
        </div>
      </details>
    `;
    main.appendChild(section);
    bindCalc(section, n);
  });

  const links = [...toc.querySelectorAll("a")];
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((l) => l.classList.toggle("is-active", l.getAttribute("href") === `#${entry.target.id}`));
      });
    },
    { rootMargin: "-40% 0px -50% 0px", threshold: 0.01 }
  );
  nutrients.forEach((n) => io.observe(document.getElementById(n.id)));
})();
