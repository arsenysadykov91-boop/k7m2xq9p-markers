/* Schematics from Part 3 dose model. Not a clinical calculator. */
window.LabMarkers = window.LabMarkers || {};

(function (NS) {
  const approach = (c0, cInf, tau, day) => cInf + (c0 - cInf) * Math.exp(-day / tau);
  const closeGap = (c0, ceiling, strength, tau, day) => {
    strength = Math.min(1, Math.max(0, strength));
    if (ceiling <= c0) return c0;
    const cInf = c0 + (ceiling - c0) * strength;
    return approach(c0, cInf, tau, day);
  };
  const mich = (total, vmax, km) => (vmax * total) / (total + km);
  const invMm = (level, vmax, km) => {
    level = Math.min(level, vmax * 0.9);
    if (level <= 0) return 0;
    return (km * level) / (vmax - level);
  };
  const addToImplied = (c0, dose, floor, span, km, tau, day) => {
    const vmax = floor + span;
    const implied = c0 <= floor ? 0 : invMm(c0 - floor, span, km);
    let cInf = floor + mich(implied + dose, span, km);
    if (cInf < c0) cInf = c0;
    return approach(c0, cInf, tau, day);
  };

  NS.predict = {
    d: (c0, dose, day) => closeGap(c0, 150, 1 - Math.exp(-dose / 17000), 40, day),
    c: (c0, dose, day) => addToImplied(c0, dose, 0, 80, 45, 14, day),
    a: (c0, dose, day) => {
      const replete = 1.2 + (0.35 * dose) / (dose + 1500);
      const extra = dose <= 3000 ? 0 : Math.min(0.25, (0.04 * (dose - 3000)) / 1000);
      const cInf = Math.min(3, Math.max(c0, replete) + extra);
      return approach(c0, cInf, 50, day);
    },
    e: (c0, dose, day) => closeGap(c0, 75, 1 - Math.exp(-dose / 250), 20, day),
    b6: (c0, dose, day) => addToImplied(c0, dose, 55, 300, 22, 14, day),
    b1: (c0, dose, day) => (c0 >= 210 ? c0 : addToImplied(c0, dose, 90, 130, 18, 18, day)),
    se: (c0, dose, day) => {
      const functional = (Math.max(0, 125 - c0) * dose) / (dose + 50);
      const stored = 0.22 * dose;
      return approach(c0, c0 + functional + stored, 35, day);
    },
    cu: (c0, dose, day) =>
      c0 >= 16
        ? approach(c0, c0 + 0.25 * (dose / 8), 30, day)
        : closeGap(c0, 15.5, dose / (dose + 2), 30, day),
    zn: (c0, dose, day) => {
      const gain = ((16 * dose) / (dose + 18)) * Math.max(0, (105 - c0) / 45);
      return approach(c0, c0 + gain, 14, day);
    },
    b12: (c0, dose, day) => closeGap(c0, 1300, 1 - Math.exp(-dose / 450), 18, day),
    mma: (c0, dose, day) => {
      if (c0 <= 1.5) return c0;
      const cInf = 1.2 + (c0 - 1.2) * (50 / (dose + 50));
      return approach(c0, cInf, 20, day);
    },
    fol: (c0, dose, day) => addToImplied(c0, dose, 4, 36, 220, 10, day),
    ferritin: (c0, dose, day) => closeGap(c0, 180, 1 - Math.exp(-dose / 90), 45, day),
    tsat: (c0, dose, day) => closeGap(c0, 40, 1 - Math.exp(-dose / 55), 18, day),
    holotc: (c0, dose, day) => closeGap(c0, 160, 1 - Math.exp(-dose / 400), 16, day),
    mmaSerum: (c0, dose, day) => {
      if (c0 <= 0.27) return c0;
      const cInf = 0.22 + (c0 - 0.22) * (40 / (dose + 40));
      return approach(c0, cInf, 20, day);
    },
    folRbc: (c0, dose, day) => addToImplied(c0, dose, 340, 1060, 280, 40, day),
    iodine: (c0, dose, day) => approach(c0, Math.max(c0, 15 + 0.85 * dose), 5, day),
    cerulo: (c0, dose, day) =>
      c0 >= 280
        ? approach(c0, c0 + 8 * (dose / 8), 30, day)
        : closeGap(c0, 280, dose / (dose + 2.5), 30, day),
    carnitine: (c0, dose, day) => addToImplied(c0, dose / 100, 20, 50, 12, 12, day),
    coq10: (c0, dose, day) => closeGap(c0, 4, 1 - Math.exp(-dose / 120), 14, day),
  };

  const Z = {
    def: "#e7b2a8",
    low: "#f3d7a1",
    ok: "#c5ddb8",
    high: "#e7d08a",
    tox: "#e0a0ab",
  };

  NS.nutrients = [
    {
      id: "d",
      name: "Витамин D",
      marker: "25(OH)D",
      unit: "нг/мл",
      density: "img/d.png",
      zones: [
        { label: "Дефицит <20", color: Z.def },
        { label: "Недостаточность 20–50", color: Z.low },
        { label: "Норма 50–100", color: Z.ok },
        { label: "Избыточность 100–150", color: Z.high },
        { label: "Токсичность ≥150", color: Z.tox },
      ],
      model: "d",
      inverted: false,
      doseUnit: "МЕ/сут",
      doseDefault: 2000,
      doseMin: 200,
      doseMax: 10000,
      doseStep: 100,
      c0Default: 18,
      c0Min: 5,
      c0Max: 120,
      targetDefault: 40,
      targetHint: "Частая клиническая цель коррекции — около 30–60 нг/мл",
      daysDefault: 60,
      better: "higher",
      caveatsNoRise: [
        {
          cause: "Жир плохо всасывается",
          text: "Витамин D жирорастворим: при стеаторее, болезнях поджелудочной или желчных путей капсула может почти не попасть в кровь.",
        },
        {
          cause: "Мало магния",
          text: "Ферменты, которые превращают D в рабочую форму, нуждаются в магнии — без него прирост 25(OH)D слабее ожидаемого.",
        },
        {
          cause: "Ожирение",
          text: "Часть витамина уходит в жировую ткань, поэтому та же доза даёт меньший подъём в сыворотке.",
        },
        {
          cause: "Потеря белка-переносчика",
          text: "Если мало белка, связывающего 25(OH)D, измеренная цифра занижается даже при нормальном запасе.",
        },
        {
          cause: "Сдали анализ слишком рано",
          text: "Кровь выходит на новое плато неделями; через несколько дней после старта приёма прирост ещё не виден.",
        },
      ],
      caveatsFalseRise: [
        {
          cause: "Болезнь почек",
          text: "25(OH)D может выглядеть «нормально», а активный гормон 1,25(OH)₂D так и не образуется — кости этого не чувствуют.",
        },
        {
          cause: "Уровень выше ~100 нг/мл",
          text: "Дальнейший рост цифры почти не добавляет пользы для костей, зато приближает к зоне риска гиперкальциемии.",
        },
      ],
    },
    {
      id: "c",
      name: "Витамин C",
      marker: "Аскорбат плазмы",
      unit: "мкмоль/л",
      density: "img/c.png",
      zones: [
        { label: "Дефицит <11", color: Z.def },
        { label: "Недостаточность 11–28", color: Z.low },
        { label: "Норма ≥28", color: Z.ok },
      ],
      model: "c",
      doseUnit: "мг/сут",
      doseDefault: 200,
      doseMin: 30,
      doseMax: 1000,
      doseStep: 10,
      c0Default: 18,
      c0Min: 3,
      c0Max: 80,
      targetDefault: 50,
      daysDefault: 60,
      better: "higher",
      caveatsNoRise: [
        {
          cause: "Диализ",
          text: "Аскорбат уходит с диализатом быстрее, чем обычная доза успевает его восполнить.",
        },
        {
          cause: "Курение и воспаление",
          text: "Окислительный стресс «съедает» витамин C, поэтому плазма остаётся низкой при том же приёме.",
        },
        {
          cause: "Окисленная или испорченная проба",
          text: "Аскорбат в пробирке нестабилен: плохая обработка образца даёт ложно низкую цифру.",
        },
        {
          cause: "Плазма уже около 70 мкмоль/л",
          text: "Дальше почки выводят лишнее почти так же быстро, как вы пьёте — 200 и 1000 мг выглядят почти одинаково.",
        },
      ],
      caveatsFalseRise: [
        {
          cause: "Разовая доза перед сдачей",
          text: "Плазма взлетает на несколько часов, хотя ткани ещё пустые — это пик всасывания, а не наполненный организм.",
        },
      ],
    },
    {
      id: "se",
      name: "Селен",
      marker: "Селен сыворотки",
      unit: "мкг/л",
      density: "img/se.png",
      zones: [
        { label: "Недостаточность <80", color: Z.low },
        { label: "Норма 80–125", color: Z.ok },
        { label: "Избыточность ≥125", color: Z.high },
      ],
      model: "se",
      doseUnit: "мкг/сут",
      doseDefault: 100,
      doseMin: 25,
      doseMax: 400,
      doseStep: 5,
      c0Default: 70,
      c0Min: 30,
      c0Max: 220,
      targetDefault: 110,
      daysDefault: 60,
      better: "higher",
      caveatsNoRise: [
        {
          cause: "Воспаление и низкий альбумин",
          text: "Селен в крови едет на белках; при острой фазе и гипоальбуминемии цифра падает без настоящего дефицита в ферментах.",
        },
        {
          cause: "Мальабсорбция",
          text: "Если тонкая кишка плохо всасывает, добавка в капсуле почти не меняет сыворотку.",
        },
      ],
      caveatsFalseRise: [
        {
          cause: "Рост выше плато селенопротеинов",
          text: "После ~125 мкг/л сыворотка ещё растёт за счёт селенометионина в белках, а глутатионпероксидаза и селенопротеин P уже вышли на потолок.",
        },
      ],
    },
    {
      id: "ferritin",
      name: "Железо — ферритин",
      marker: "Ферритин",
      unit: "мкг/л",
      density: null,
      zones: [
        { label: "Дефицит запасов <15", color: Z.def },
        { label: "Низкие запасы 15–30", color: Z.low },
        { label: "Обычный диапазон ~30–150", color: Z.ok },
        { label: "Высокий >150–200", color: Z.high },
      ],
      model: "ferritin",
      doseUnit: "мг элементного Fe/сут",
      doseDefault: 60,
      doseMin: 15,
      doseMax: 200,
      doseStep: 5,
      c0Default: 18,
      c0Min: 5,
      c0Max: 250,
      targetDefault: 50,
      daysDefault: 60,
      better: "higher",
      caveatsNoRise: [
        {
          cause: "Воспаление, болезнь печени",
          text: "Ферритин — белок острой фазы: на фоне инфекции или гепатита он может быть «нормальным» или высоким при пустом депо железа, и схема приёма по одной цифре не работает.",
        },
      ],
      caveatsFalseRise: [
        {
          cause: "Рост ферритина без железа в депо",
          text: "Воспаление поднимает ферритин само по себе — это не доказательство, что запасы железа уже восполнены.",
        },
        {
          cause: "Гемоглобин ещё низкий",
          text: "Склады наполняются раньше, чем вырастет гемоглобин; одна «красивая» цифра ферритина ещё не равна восстановленной крови.",
        },
      ],
    },
    {
      id: "tsat",
      name: "Железо — TSAT",
      marker: "Насыщение трансферрина",
      unit: "%",
      density: null,
      zones: [
        { label: "Низкое <16–20", color: Z.def },
        { label: "Рабочий диапазон ~20–45", color: Z.ok },
        { label: "Высокое >45", color: Z.high },
      ],
      model: "tsat",
      doseUnit: "мг элементного Fe/сут",
      doseDefault: 60,
      doseMin: 15,
      doseMax: 200,
      doseStep: 5,
      c0Default: 12,
      c0Min: 5,
      c0Max: 50,
      targetDefault: 30,
      daysDefault: 45,
      better: "higher",
      caveatsNoRise: [
        {
          cause: "Воспаление",
          text: "При высокой острой фазе железо «прячется», и насыщение трансферрина остаётся низким даже при уже растущем ферритине.",
        },
      ],
      caveatsFalseRise: [
        {
          cause: "Смотреть TSAT в одиночку",
          text: "Без ферритина и СРБ высокая или низкая цифра легко врёт: это транспортный снимок, а не весь склад железа.",
        },
      ],
    },
    {
      id: "holotc",
      name: "B12 — холотранскобаламин",
      marker: "Холотранскобаламин",
      unit: "пмоль/л",
      density: null,
      zones: [
        { label: "Низкий <25–35", color: Z.def },
        { label: "Серая зона ~35–70", color: Z.low },
        { label: "Обычный диапазон ~70–150", color: Z.ok },
      ],
      model: "holotc",
      doseUnit: "мкг B12/сут",
      doseDefault: 250,
      doseMin: 2.5,
      doseMax: 1000,
      doseStep: 2.5,
      c0Default: 30,
      c0Min: 10,
      c0Max: 160,
      targetDefault: 70,
      daysDefault: 60,
      better: "higher",
      caveatsNoRise: [
        {
          cause: "Нет внутреннего фактора",
          text: "Микрограммовые дозы «на язык» почти не всасываются, если желудок не вырабатывает внутренний фактор — пассивной доли мало.",
        },
      ],
      caveatsFalseRise: [
        {
          cause: "Высокий холоТК после инъекции",
          text: "Активная фракция в крови уже выросла, а метилмалоновая кислота ещё может быть высокой — клеткам нужно время.",
        },
      ],
    },
    {
      id: "mma-serum",
      name: "B12 — MMA сыворотки",
      marker: "Метилмалоновая кислота сыворотки",
      unit: "мкмоль/л",
      density: null,
      zones: [
        { label: "Обычно <0,27", color: Z.ok },
        { label: "Погранично 0,27–0,40", color: Z.low },
        { label: "Высокая ≥0,40", color: Z.def },
      ],
      model: "mmaSerum",
      inverted: true,
      doseUnit: "мкг B12/сут",
      doseDefault: 500,
      doseMin: 2.5,
      doseMax: 1000,
      doseStep: 2.5,
      c0Default: 0.55,
      c0Min: 0.1,
      c0Max: 2,
      c0Step: 0.01,
      targetDefault: 0.25,
      daysDefault: 60,
      better: "lower",
      caveatsNoRise: [
        {
          cause: "Почки плохо фильтруют",
          text: "ММА растёт при сниженной фильтрации даже без дефицита B12 — добавка кобаламина эту «почечную» кислоту не уберёт.",
        },
        {
          cause: "Смотрят слишком рано",
          text: "Метаболит падает неделями; через несколько дней после старта B12 снижение ещё может не проявиться.",
        },
      ],
      caveatsFalseRise: [
        {
          cause: "Общий B12 уже высокий",
          text: "Красивый B12 на бланке не равен восстановленной функции, пока MMA остаётся высокой.",
        },
      ],
    },
    {
      id: "b12",
      name: "B12 — общий",
      marker: "Общий B12 сыворотки",
      unit: "пг/мл",
      density: "img/b12.png",
      zones: [
        { label: "Дефицит <180", color: Z.def },
        { label: "Недостаточность 180–350", color: Z.low },
        { label: "Норма 350–1000", color: Z.ok },
        { label: "Избыточность ≥1000", color: Z.high },
      ],
      model: "b12",
      doseUnit: "мкг/сут",
      doseDefault: 250,
      doseMin: 2.5,
      doseMax: 1000,
      doseStep: 2.5,
      c0Default: 220,
      c0Min: 80,
      c0Max: 1400,
      targetDefault: 500,
      daysDefault: 60,
      better: "higher",
      caveatsNoRise: [
        {
          cause: "Нет внутреннего фактора",
          text: "Если B12 только глотают небольшими дозами, без внутреннего фактора всасывание мизерное — цифра почти стоит.",
        },
        {
          cause: "Болезнь подвздошной кишки",
          text: "Именно там всасывается B12; воспаление или резекция этого участка ломают приём «как у здорового».",
        },
      ],
      caveatsFalseRise: [
        {
          cause: "Высокий B12 после инъекции или аналогов",
          text: "В крови много кобаламина и неактивных форм, а метилмалоновая кислота ещё не упала — клетке вещества всё ещё мало.",
        },
      ],
    },
    {
      id: "mma",
      name: "B12 — MMA мочи",
      marker: "Метилмалоновая кислота мочи",
      unit: "ммоль/моль креат.",
      density: "img/mma.png",
      zones: [
        { label: "Норма <1,5", color: Z.ok },
        { label: "Недостаточность 1,5–2,6", color: Z.low },
        { label: "Дефицит ≥2,6", color: Z.def },
      ],
      model: "mma",
      inverted: true,
      doseUnit: "мкг B12/сут",
      doseDefault: 500,
      doseMin: 2.5,
      doseMax: 1000,
      doseStep: 2.5,
      c0Default: 3.2,
      c0Min: 0.5,
      c0Max: 10,
      c0Step: 0.1,
      targetDefault: 1.4,
      daysDefault: 60,
      better: "lower",
      caveatsNoRise: [
        {
          cause: "Почки удерживают кислоту",
          text: "Это не «уровень B12», а метаболит: если почки его копят, приём кобаламина цифру не опустит.",
        },
        {
          cause: "Доза не всосалась или смотрят рано",
          text: "Падение MMA занимает недели; слишком ранний контроль создаёт ложное ощущение, что B12 «не работает».",
        },
      ],
      caveatsFalseRise: [
        {
          cause: "Общий B12 уже высокий",
          text: "Функция вернулась тогда, когда упала кислота, а не тогда, когда на бланке вырос общий B12.",
        },
      ],
    },
    {
      id: "b6",
      name: "Витамин B6",
      marker: "Пиридоксаль-5-фосфат",
      unit: "нмоль/л",
      density: "img/b6.png",
      zones: [
        { label: "Дефицит <50", color: Z.def },
        { label: "Недостаточность 50–60", color: Z.low },
        { label: "Норма 60–110", color: Z.ok },
        { label: "Избыточность 110–150", color: Z.high },
        { label: "Токсичность ≥150", color: Z.tox },
      ],
      model: "b6",
      doseUnit: "мг/сут",
      doseDefault: 10,
      doseMin: 1.5,
      doseMax: 50,
      doseStep: 0.5,
      c0Default: 40,
      c0Min: 10,
      c0Max: 350,
      targetDefault: 80,
      daysDefault: 60,
      better: "higher",
      caveatsNoRise: [
        {
          cause: "Воспаление и низкий альбумин",
          text: "PLP связан с белком; при острой фазе измеренная плазма занижается.",
        },
        {
          cause: "Высокая щелочная фосфатаза",
          text: "Фермент ускоряет распад PLP в пробе и в организме — цифра «не растёт» при том же приёме.",
        },
        {
          cause: "Алкоголь",
          text: "Алкоголь ускоряет потери B6 и мешает его удержанию в тканях.",
        },
      ],
      caveatsFalseRise: [
        {
          cause: "Плазма легко уходит вверх от дозы",
          text: "Высокий PLP не равен «больше пользы»: нейропатия как раз описана при высоких дозах пиридоксина на фоне уже высокого PLP.",
        },
      ],
    },
    {
      id: "b1",
      name: "Витамин B1",
      marker: "Тиаминдифосфат цельной крови",
      unit: "нмоль/л",
      density: "img/b1.png",
      zones: [
        { label: "Недостаточность <91", color: Z.low },
        { label: "Норма 91–222", color: Z.ok },
        { label: "Выше референса ≥222", color: Z.high },
      ],
      model: "b1",
      doseUnit: "мг/сут",
      doseDefault: 10,
      doseMin: 1,
      doseMax: 100,
      doseStep: 1,
      c0Default: 70,
      c0Min: 40,
      c0Max: 280,
      targetDefault: 150,
      daysDefault: 60,
      better: "higher",
      caveatsNoRise: [
        {
          cause: "Алкоголь, диуретики, диализ",
          text: "Тиамин быстро теряется с мочой и диализатом — обычная схема приёма кровь не догоняет.",
        },
        {
          cause: "Нет магния",
          text: "Киназа, которая делает активный TDP, без магния не работает: тиамин пьют, а кофермент не собирается.",
        },
      ],
      caveatsFalseRise: [
        {
          cause: "Кровь уже в референсе",
          text: "TDP в бланке может выглядеть нормально, а активность транскетолазы всё ещё низкая, если магния не хватает.",
        },
      ],
    },
    {
      id: "fol",
      name: "Фолат сыворотки",
      marker: "Фолат сыворотки",
      unit: "нг/мл",
      density: "img/fol.png",
      zones: [
        { label: "Дефицит <4", color: Z.def },
        { label: "Норма 4–20", color: Z.ok },
        { label: "Избыточность ≥20", color: Z.high },
      ],
      model: "fol",
      doseUnit: "мкг/сут",
      doseDefault: 400,
      doseMin: 100,
      doseMax: 1000,
      doseStep: 50,
      c0Default: 5,
      c0Min: 1,
      c0Max: 35,
      targetDefault: 12,
      daysDefault: 45,
      better: "higher",
      caveatsNoRise: [
        {
          cause: "Алкоголь, гемолиз, большой расход",
          text: "Фолат быстро тратится и разрушается; при этих условиях даже доза может не удержать сыворотку.",
        },
        {
          cause: "Мальабсорбция",
          text: "При целиакии и воспалении тонкой кишки капсула до крови доходит плохо.",
        },
      ],
      caveatsFalseRise: [
        {
          cause: "Сыворотка в день капсулы",
          text: "Цифра взлетает от недавнего приёма, хотя запас в эритроцитах ещё пустой.",
        },
        {
          cause: "Фолат при дефиците B12",
          text: "Фолат может «подкрасить» кровь, но неврологию дефицита B12 не лечит и может её маскировать.",
        },
      ],
    },
    {
      id: "fol-rbc",
      name: "Фолат эритроцитов",
      marker: "Эритроцитарный фолат",
      unit: "нмоль/л",
      density: null,
      zones: [
        { label: "Низкий <340", color: Z.def },
        { label: "Промежуточный 340–906", color: Z.low },
        { label: "Обычный запас ≥906", color: Z.ok },
      ],
      model: "folRbc",
      doseUnit: "мкг/сут",
      doseDefault: 400,
      doseMin: 100,
      doseMax: 1000,
      doseStep: 50,
      c0Default: 400,
      c0Min: 150,
      c0Max: 1400,
      targetDefault: 900,
      daysDefault: 90,
      better: "higher",
      caveatsNoRise: [
        {
          cause: "Медленный оборот эритроцитов",
          text: "Красные клетки живут около трёх месяцев — запас в них наполняется куда медленнее, чем сыворотка после капсулы.",
        },
      ],
      caveatsFalseRise: [
        {
          cause: "Порог из популяционных задач",
          text: "Ориентир вроде 906 нмоль/л нельзя слепо ставить личной «целью» на любом иммуноанализе — смотрите бланк своей лаборатории.",
        },
        {
          cause: "Фолат не заменяет B12",
          text: "Даже полный эритроцитарный запас фолата не лечит неврологию дефицита кобаламина.",
        },
      ],
    },
    {
      id: "a",
      name: "Витамин A",
      marker: "Ретинол сыворотки",
      unit: "мкмоль/л",
      density: "img/a.png",
      zones: [
        { label: "Дефицит <1,2", color: Z.def },
        { label: "Недостаточность 1,2–1,6", color: Z.low },
        { label: "Норма 1,6–2,9", color: Z.ok },
        { label: "Избыточность ≥2,9", color: Z.high },
      ],
      model: "a",
      doseUnit: "мкг RE/сут",
      doseDefault: 800,
      doseMin: 300,
      doseMax: 7500,
      doseStep: 100,
      c0Default: 1.0,
      c0Min: 0.4,
      c0Max: 3.2,
      c0Step: 0.05,
      targetDefault: 1.8,
      daysDefault: 60,
      better: "higher",
      caveatsNoRise: [
        {
          cause: "Воспаление",
          text: "Ретинол в сыворотке падает при острой фазе, даже если в печени запас ещё есть.",
        },
        {
          cause: "Нет цинка или белка-переносчика",
          text: "Без них ретинол не выходит из печени в кровь — добавка в сыворотке «не видна».",
        },
        {
          cause: "Болезнь печени",
          text: "Печень и хранит, и выпускает витамин A; при её болезни сыворотка перестаёт быть честным датчиком.",
        },
      ],
      caveatsFalseRise: [
        {
          cause: "Полоса гомеостаза",
          text: "В рабочей зоне сыворотка почти стоит на месте и при пустой, и при полной печени — поэтому «рост» сам по себе мало что доказывает.",
        },
        {
          cause: "Токсичность смотрят по эфирам",
          text: "Обычный ретинол не показывает перегрузку; опасный избыток читают по ретиниловым эфирам, которых в стандартном бланке нет.",
        },
      ],
    },
    {
      id: "e",
      name: "Витамин E",
      marker: "α-Токоферол",
      unit: "мкмоль/л",
      density: "img/e.png",
      zones: [
        { label: "Недостаточность <12", color: Z.low },
        { label: "Норма 12–30", color: Z.ok },
        { label: "Избыточность ≥30", color: Z.high },
      ],
      model: "e",
      doseUnit: "мг/сут",
      doseDefault: 100,
      doseMin: 15,
      doseMax: 800,
      doseStep: 5,
      c0Default: 14,
      c0Min: 5,
      c0Max: 60,
      targetDefault: 24,
      daysDefault: 60,
      better: "higher",
      caveatsNoRise: [
        {
          cause: "Жир не всасывается",
          text: "Токоферол едет с жиром; при мальабсорбции жира капсула почти не поднимает сыворотку.",
        },
        {
          cause: "Нечем везти в липопротеинах",
          text: "При очень низких липидах переносчикам не на чем держать витамин E в крови.",
        },
      ],
      caveatsFalseRise: [
        {
          cause: "Рост вместе с липопротеинами",
          text: "Цифра растёт и от добавки, и просто от более жирной крови — сама по себе она не доказывает, что ткани насыщены.",
        },
      ],
    },
    {
      id: "iodine",
      name: "Йод",
      marker: "Йод разовой мочи",
      unit: "мкг/л",
      density: null,
      zones: [
        { label: "Недостаточность <100", color: Z.low },
        { label: "Адекват ~100–200", color: Z.ok },
        { label: "Выше обычного 200–300", color: Z.high },
        { label: "Избыток ≥300", color: Z.tox },
      ],
      model: "iodine",
      doseUnit: "мкг/сут",
      doseDefault: 150,
      doseMin: 50,
      doseMax: 300,
      doseStep: 10,
      c0Default: 70,
      c0Min: 20,
      c0Max: 350,
      targetDefault: 150,
      daysDefault: 30,
      better: "higher",
      caveatsNoRise: [
        {
          cause: "Одна случайная порция",
          text: "Разовая моча шумная: вода, время суток и вчерашний суп сильно двигают цифру без смены статуса щитовидной железы.",
        },
      ],
      caveatsFalseRise: [
        {
          cause: "ТТГ ещё «нормальный»",
          text: "При мягком недостатке йода гормоны щитовидной железы долго остаются обычными — мочевой йод не равен функции железы в один день.",
        },
      ],
    },
    {
      id: "cu",
      name: "Медь",
      marker: "Медь сыворотки",
      unit: "мкмоль/л",
      density: "img/cu.png",
      zones: [
        { label: "Дефицит <11", color: Z.def },
        { label: "Недостаточность 11–12,5", color: Z.low },
        { label: "Норма 12,5–17", color: Z.ok },
        { label: "Избыточность 17–20,5", color: Z.high },
        { label: "Токсичность ≥20,5", color: Z.tox },
      ],
      model: "cu",
      doseUnit: "мг/сут",
      doseDefault: 2,
      doseMin: 0.5,
      doseMax: 8,
      doseStep: 0.1,
      c0Default: 10,
      c0Min: 5,
      c0Max: 25,
      c0Step: 0.1,
      targetDefault: 14,
      daysDefault: 60,
      better: "higher",
      caveatsNoRise: [
        {
          cause: "Высокий цинк",
          text: "Цинк включает металлотионеин в кишке и закрывает ворота для меди — пока цинк высокий, медь в сыворотке не поднимается.",
        },
        {
          cause: "Мальабсорбция и высокая доза железа",
          text: "Конкуренция за всасывание и повреждённая кишка съедают прибавку меди из добавки.",
        },
      ],
      caveatsFalseRise: [
        {
          cause: "Воспаление, беременность, эстрогены",
          text: "Сывороточная медь растёт вместе с церулоплазмином острой фазы и гормонами — это не доказательство пополненного запаса.",
        },
      ],
    },
    {
      id: "cerulo",
      name: "Церулоплазмин",
      marker: "Церулоплазмин",
      unit: "мг/л",
      density: null,
      zones: [
        { label: "Низкий <180–220", color: Z.def },
        { label: "Обычный ~220–400", color: Z.ok },
        { label: "Высокий >400", color: Z.high },
      ],
      model: "cerulo",
      doseUnit: "мг Cu/сут",
      doseDefault: 2,
      doseMin: 0.5,
      doseMax: 8,
      doseStep: 0.1,
      c0Default: 180,
      c0Min: 80,
      c0Max: 450,
      targetDefault: 280,
      daysDefault: 60,
      better: "higher",
      caveatsNoRise: [
        {
          cause: "Болезнь Вильсона",
          text: "Низкий церулоплазмин здесь — генетический сбой обмена меди, а не «мало меди в еде»; пищевая добавка картину не чинит.",
        },
      ],
      caveatsFalseRise: [
        {
          cause: "Воспаление, беременность, эстрогены",
          text: "Церулоплазмин растёт как белок острой фазы и под эстрогенами — высокая цифра не равна запасу меди в тканях.",
        },
      ],
    },
    {
      id: "carnitine",
      name: "Карнитин",
      marker: "Свободный карнитин плазмы",
      unit: "мкмоль/л",
      density: null,
      zones: [
        { label: "Низкий <9–25", color: Z.low },
        { label: "Обычный ~25–50", color: Z.ok },
        { label: "Выше обычного >50", color: Z.high },
      ],
      model: "carnitine",
      doseUnit: "мг/сут",
      doseDefault: 1000,
      doseMin: 500,
      doseMax: 4000,
      doseStep: 100,
      c0Default: 20,
      c0Min: 5,
      c0Max: 70,
      targetDefault: 40,
      daysDefault: 45,
      better: "higher",
      caveatsNoRise: [
        {
          cause: "Плазма ≠ мышца",
          text: "Нормальная плазма закрывает вопрос дефицита в крови и ничего не говорит о спортивных запасах в мышце.",
        },
      ],
      caveatsFalseRise: [
        {
          cause: "Высокая плазма после добавки",
          text: "Цифра подтверждает, что карнитин всосался в кровь, но не сравнивает «спортивные» дозы по мышечной работе.",
        },
      ],
    },
    {
      id: "coq10",
      name: "Коэнзим Q10",
      marker: "Коэнзим Q10 плазмы",
      unit: "мкмоль/л",
      density: null,
      zones: [
        { label: "Низкий <0,5–1,0", color: Z.low },
        { label: "Обычный ~1,0–2,5", color: Z.ok },
        { label: "Выше на фоне приёма", color: Z.high },
      ],
      model: "coq10",
      doseUnit: "мг/сут",
      doseDefault: 100,
      doseMin: 30,
      doseMax: 300,
      doseStep: 10,
      c0Default: 0.8,
      c0Min: 0.3,
      c0Max: 3.5,
      c0Step: 0.05,
      targetDefault: 1.8,
      daysDefault: 60,
      better: "higher",
      caveatsNoRise: [
        {
          cause: "Низкие липиды / плохое всасывание жира",
          text: "Q10 едет с липопротеинами; при очень низком холестерине или мальабсорбции жира плазма растёт слабо.",
        },
      ],
      caveatsFalseRise: [
        {
          cause: "Плазма подтверждает всасывание",
          text: "Рост в крови показывает, что добавка дошла до кровотока, и не равен содержанию Q10 в сердце или мышце.",
        },
      ],
    },
    {
      id: "zn",
      name: "Цинк",
      marker: "Цинк сыворотки",
      unit: "мкг/дл",
      density: "img/zn.png",
      zones: [
        { label: "Дефицит <67", color: Z.def },
        { label: "Недостаточность 67–77", color: Z.low },
        { label: "Норма 77–104", color: Z.ok },
        { label: "Избыточность 104–120", color: Z.high },
        { label: "Токсичность ≥120", color: Z.tox },
      ],
      model: "zn",
      doseUnit: "мг/сут",
      doseDefault: 15,
      doseMin: 5,
      doseMax: 40,
      doseStep: 1,
      c0Default: 70,
      c0Min: 40,
      c0Max: 140,
      targetDefault: 90,
      daysDefault: 45,
      better: "higher",
      caveatsNoRise: [
        {
          cause: "Воспаление и низкий альбумин",
          text: "Сывороточный цинк падает при острой фазе — это плохой датчик запасов, а не обязательно пустой организм.",
        },
        {
          cause: "Потери с диареей",
          text: "Цинк уходит со стулом быстрее, чем обычная доза успевает закрыть потерю.",
        },
        {
          cause: "Проба после еды",
          text: "После еды сывороточный цинк физиологически ниже — «нерост» может быть просто временем сдачи.",
        },
      ],
      caveatsFalseRise: [
        {
          cause: "Высокая сыворотка после дозы",
          text: "Пик в крови не доказывает насыщение тканей.",
        },
        {
          cause: "Рядом падает медь",
          text: "Длительный высокий цинк ломает всасывание меди: «спокойный» цинк на бланке может идти вместе с дефицитом меди.",
        },
      ],
    },
  ];
})(window.LabMarkers);
