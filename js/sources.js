/* Источники модели доза→плато. Статьи не задают готовую скорость восполнения. */
(function (NS) {
  const note =
    "Сами перечисленные работы не описывают готовую «скорость восполнения» для этой кривой. " +
    "Модель опирается на их данные о связи дозы, концентрации и кинетики и экстраполирует схему выхода к плато: " +
    "это расчётная конструкция поверх литературы, а не цитата временной динамики из статьи.";

  const S = {
    d: [
      { t: "Heaney et al., Am J Clin Nutr, 2003", u: "https://doi.org/10.1093/ajcn/77.1.204" },
      { t: "Aloia et al., Am J Clin Nutr, 2008", u: "https://doi.org/10.1093/ajcn/87.6.1952" },
      { t: "Vieth, Am J Clin Nutr, 1999", u: "https://doi.org/10.1093/ajcn/69.5.842" },
      { t: "Holick et al., J Clin Endocrinol Metab, 2011", u: "https://doi.org/10.1210/jc.2011-0385" },
      { t: "Jones, Am J Clin Nutr, 2008", u: "https://doi.org/10.1093/ajcn/88.2.582S" },
      { t: "Ekwaru et al., PLoS One, 2014", u: "https://doi.org/10.1371/journal.pone.0111265" },
      { t: "IOM, DRI Calcium and Vitamin D, 2011", u: "https://doi.org/10.17226/13050" },
      { t: "Demay et al., J Clin Endocrinol Metab, 2024", u: "https://doi.org/10.1210/clinem/dgae250" },
    ],
    c: [
      { t: "Levine et al., PNAS, 1996", u: "https://doi.org/10.1073/pnas.93.8.3704" },
      { t: "Levine et al., JAMA, 1999", u: "https://doi.org/10.1001/jama.281.15.1415" },
      { t: "Padayatty et al., Ann Intern Med, 2004", u: "https://doi.org/10.7326/0003-4819-140-7-200404060-00010" },
      { t: "Carr & Frei, Am J Clin Nutr, 1999", u: "https://doi.org/10.1093/ajcn/69.6.1086" },
      { t: "Levine et al., Adv Nutr, 2011", u: "https://doi.org/10.3945/an.110.000109" },
      { t: "Lykkesfeldt & Tveden-Nyborg, Nutrients, 2019", u: "https://doi.org/10.3390/nu11102412" },
      { t: "IOM, DRI Vitamin C/E/Se, 2000", u: "https://doi.org/10.17226/9810" },
    ],
    a: [
      { t: "Tanumihardjo et al., J Nutr, 2016", u: "https://doi.org/10.3945/jn.115.229708" },
      { t: "Olson, J Natl Cancer Inst, 1984", u: "https://doi.org/10.1093/jnci/73.6.1439" },
      { t: "Penniston & Tanumihardjo, Am J Clin Nutr, 2006", u: "https://doi.org/10.1093/ajcn/83.2.191" },
      { t: "Underwood & Arthur, FASEB J, 1996", u: "https://doi.org/10.1096/fasebj.10.9.8801164" },
      { t: "Blomhoff & Blomhoff, J Neurobiol, 2006", u: "https://doi.org/10.1002/neu.20242" },
      { t: "WHO, vitamin A deficiency 1995–2005", u: "https://www.who.int/publications/i/item/9789241598019" },
      { t: "IOM, DRI Vitamin A…Zinc, 2001", u: "https://doi.org/10.17226/10026" },
    ],
    e: [
      { t: "Traber, Adv Nutr, 2014", u: "https://doi.org/10.3945/an.113.005439" },
      { t: "Traber, Annu Rev Nutr, 2007", u: "https://doi.org/10.1146/annurev.nutr.27.061406.093636" },
      { t: "Brigelius-Flohé et al., Am J Clin Nutr, 2002", u: "https://doi.org/10.1093/ajcn/76.4.703" },
      { t: "Meydani et al., Am J Clin Nutr, 1998", u: "https://doi.org/10.1093/ajcn/68.2.311" },
      { t: "Lodge, J Plant Physiol, 2005", u: "https://doi.org/10.1016/j.jplph.2005.04.012" },
      { t: "EFSA, EFSA Journal, 2015", u: "https://doi.org/10.2903/j.efsa.2015.4149" },
      { t: "IOM, DRI Vitamin C/E/Se, 2000", u: "https://doi.org/10.17226/9810" },
    ],
    b6: [
      { t: "EFSA, EFSA Journal, 2016", u: "https://doi.org/10.2903/j.efsa.2016.4485" },
      { t: "EFSA, EFSA Journal, 2023", u: "https://doi.org/10.2903/j.efsa.2023.8006" },
      { t: "Ueland et al., Annu Rev Nutr, 2015", u: "https://doi.org/10.1146/annurev-nutr-071714-034338" },
      { t: "Vrolijk et al., Toxicol In Vitro, 2017", u: "https://doi.org/10.1016/j.tiv.2017.07.009" },
      { t: "Hadtstein & Vrolijk, Adv Nutr, 2021", u: "https://doi.org/10.1093/advances/nmab049" },
      { t: "IOM, DRI B-vitamins, 1998", u: "https://doi.org/10.17226/6015" },
    ],
    b1: [
      { t: "Talwar et al., Clin Chem, 2000", u: "https://doi.org/10.1093/clinchem/46.5.704" },
      { t: "Smithline et al., BMC Clin Pharmacol, 2012", u: "https://doi.org/10.1186/1472-6904-12-4" },
      { t: "Whitfield et al., Ann N Y Acad Sci, 2018", u: "https://doi.org/10.1111/nyas.13914" },
      { t: "Gangolf et al., PLoS One, 2010", u: "https://doi.org/10.1371/journal.pone.0013616" },
      { t: "Lonsdale, Evid Based Complement Alternat Med, 2006", u: "https://doi.org/10.1093/ecam/nek009" },
      { t: "EFSA DRV thiamin, 2016", u: "https://doi.org/10.2903/j.efsa.2016.4655" },
      { t: "IOM, DRI B-vitamins, 1998", u: "https://doi.org/10.17226/6015" },
    ],
    se: [
      { t: "Xia et al., Am J Clin Nutr, 2010", u: "https://doi.org/10.3945/ajcn.2010.29620" },
      { t: "Hurst et al., Am J Clin Nutr, 2010", u: "https://doi.org/10.3945/ajcn.2009.28623" },
      { t: "Rayman, Lancet, 2012", u: "https://doi.org/10.1016/S0140-6736(11)61452-9" },
      { t: "Burk & Hill, Annu Rev Nutr, 2015", u: "https://doi.org/10.1146/annurev-nutr-071714-034250" },
      { t: "Ashton et al., Am J Clin Nutr, 2009", u: "https://doi.org/10.3945/ajcn.2009.27230F" },
      { t: "Combs, Nutrients, 2015", u: "https://doi.org/10.3390/nu7042209" },
      { t: "EFSA, EFSA Journal, 2014", u: "https://doi.org/10.2903/j.efsa.2014.3846" },
      { t: "IOM, DRI Vitamin C/E/Se, 2000", u: "https://doi.org/10.17226/9810" },
    ],
    cu: [
      { t: "Harvey et al., Am J Clin Nutr, 2009", u: "https://doi.org/10.3945/ajcn.2009.27230E" },
      { t: "Turnlund et al., Am J Clin Nutr, 2004", u: "https://doi.org/10.1093/ajcn/79.6.1037" },
      { t: "Danzeisen et al., Br J Nutr, 2007", u: "https://doi.org/10.1017/S000711450774925X" },
      { t: "Bremner, Am J Clin Nutr, 1998", u: "https://doi.org/10.1093/ajcn/67.5.1069S" },
      { t: "Fischer et al., Am J Clin Nutr, 1984", u: "https://doi.org/10.1093/ajcn/40.4.743" },
      { t: "Prohaska, Adv Nutr, 2011", u: "https://doi.org/10.3945/an.110.000273" },
      { t: "IOM, DRI Vitamin A…Zinc, 2001", u: "https://doi.org/10.17226/10026" },
    ],
    zn: [
      { t: "King et al., J Nutr, 2016", u: "https://doi.org/10.3945/jn.115.220079" },
      { t: "Lowe et al., Am J Clin Nutr, 2009", u: "https://doi.org/10.3945/ajcn.2009.27230G" },
      { t: "Hess et al., Food Nutr Bull, 2007", u: "https://doi.org/10.1177/15648265070283S303" },
      { t: "Brown et al., Food Nutr Bull, 2004", u: "https://doi.org/10.1177/15648265040251S204" },
      { t: "Maret & Sandstead, J Trace Elem Med Biol, 2006", u: "https://doi.org/10.1016/j.jtemb.2006.01.006" },
      { t: "Fischer et al., Am J Clin Nutr, 1984", u: "https://doi.org/10.1093/ajcn/40.4.743" },
      { t: "IZiNCG Technical Brief no. 2, 2007", u: "https://www.izincg.org/technical-briefs" },
      { t: "IOM, DRI Vitamin A…Zinc, 2001", u: "https://doi.org/10.17226/10026" },
    ],
    b12: [
      { t: "Eussen et al., Arch Intern Med, 2005", u: "https://doi.org/10.1001/archinte.165.10.1167" },
      { t: "Kuzminski et al., Blood, 1998", u: "https://doi.org/10.1182/blood.V92.4.1191" },
      { t: "Berlin et al., Acta Med Scand, 1968", u: "https://doi.org/10.1111/j.0954-6820.1968.tb02448.x" },
      { t: "Carmel, Blood, 2008", u: "https://doi.org/10.1182/blood-2008-03-040253" },
      { t: "Allen, Am J Clin Nutr, 2009", u: "https://doi.org/10.3945/ajcn.2008.26947A" },
      { t: "Green et al., Nat Rev Dis Primers, 2017", u: "https://doi.org/10.1038/nrdp.2017.40" },
      { t: "Devalia et al., Br J Haematol, 2014", u: "https://doi.org/10.1111/bjh.12959" },
      { t: "NICE NG239, 2024", u: "https://www.nice.org.uk/guidance/ng239" },
    ],
    mma: [
      { t: "Savage et al., Am J Med, 1994", u: "https://doi.org/10.1016/0002-9343(94)90151-1" },
      { t: "Stabler, N Engl J Med, 2013", u: "https://doi.org/10.1056/NEJMcp1113996" },
      { t: "Green et al., Nat Rev Dis Primers, 2017", u: "https://doi.org/10.1038/nrdp.2017.40" },
      { t: "Eussen et al., Arch Intern Med, 2005", u: "https://doi.org/10.1001/archinte.165.10.1167" },
      { t: "Hvas & Nexo, Haematologica, 2006", u: "https://haematologica.org/article/view/4235" },
      { t: "Herrmann & Obeid, Dtsch Arztebl Int, 2008", u: "https://doi.org/10.3238/arztebl.2008.0680" },
      { t: "Carmel, Blood, 2008", u: "https://doi.org/10.1182/blood-2008-03-040253" },
      { t: "NICE NG239, 2024", u: "https://www.nice.org.uk/guidance/ng239" },
    ],
    fol: [
      { t: "WHO, serum and RBC folate, 2012", u: "https://www.who.int/publications/i/item/9789241504225" },
      { t: "WHO, optimal folate for NTD prevention, 2015", u: "https://www.who.int/publications/i/item/9789241549042" },
      { t: "Bailey et al., J Nutr, 2015", u: "https://doi.org/10.3945/jn.114.206599" },
      { t: "Pietrzik et al., Clin Pharmacokinet, 2010", u: "https://doi.org/10.2165/11532990-000000000-00000" },
      { t: "Pfeiffer et al., J Nutr, 2015", u: "https://doi.org/10.3945/jn.114.204214" },
      { t: "Devalia et al., Br J Haematol, 2014", u: "https://doi.org/10.1111/bjh.12959" },
      { t: "EFSA, EFSA Journal, 2014", u: "https://doi.org/10.2903/j.efsa.2014.3893" },
      { t: "IOM, DRI B-vitamins, 1998", u: "https://doi.org/10.17226/6015" },
    ],
    ferritin: [
      { t: "WHO ferritin guideline, 2020", u: "https://www.who.int/publications/i/item/9789240000124" },
      { t: "Camaschella, N Engl J Med, 2015", u: "https://doi.org/10.1056/NEJMra1401038" },
      { t: "IOM, DRI Vitamin A…Zinc, 2001", u: "https://doi.org/10.17226/10026" },
    ],
    tsat: [
      { t: "Camaschella, N Engl J Med, 2015", u: "https://doi.org/10.1056/NEJMra1401038" },
      { t: "WHO ferritin guideline, 2020", u: "https://www.who.int/publications/i/item/9789240000124" },
      { t: "IOM, DRI Vitamin A…Zinc, 2001", u: "https://doi.org/10.17226/10026" },
    ],
    holotc: [
      { t: "Nexo & Hoffmann-Lücke, Am J Clin Nutr, 2011", u: "https://doi.org/10.3945/ajcn.111.013458" },
      { t: "Herrmann & Obeid, Eur J Clin Invest, 2013", u: "https://doi.org/10.1111/eci.12026" },
      { t: "Eussen et al., Arch Intern Med, 2005", u: "https://doi.org/10.1001/archinte.165.10.1167" },
      { t: "NICE NG239, 2024", u: "https://www.nice.org.uk/guidance/ng239" },
      { t: "Green et al., Nat Rev Dis Primers, 2017", u: "https://doi.org/10.1038/nrdp.2017.40" },
      { t: "Devalia et al., Br J Haematol, 2014", u: "https://doi.org/10.1111/bjh.12959" },
    ],
    "mma-serum": [
      { t: "Savage et al., Am J Med, 1994", u: "https://doi.org/10.1016/0002-9343(94)90151-1" },
      { t: "Stabler, N Engl J Med, 2013", u: "https://doi.org/10.1056/NEJMcp1113996" },
      { t: "Green et al., Nat Rev Dis Primers, 2017", u: "https://doi.org/10.1038/nrdp.2017.40" },
      { t: "Eussen et al., Arch Intern Med, 2005", u: "https://doi.org/10.1001/archinte.165.10.1167" },
      { t: "Hvas & Nexo, Haematologica, 2006", u: "https://haematologica.org/article/view/4235" },
      { t: "NICE NG239, 2024", u: "https://www.nice.org.uk/guidance/ng239" },
    ],
    "fol-rbc": [
      { t: "WHO, serum and RBC folate, 2012", u: "https://www.who.int/publications/i/item/9789241504225" },
      { t: "WHO, optimal folate for NTD prevention, 2015", u: "https://www.who.int/publications/i/item/9789241549042" },
      { t: "Bailey et al., J Nutr, 2015", u: "https://doi.org/10.3945/jn.114.206599" },
      { t: "Pietrzik et al., Clin Pharmacokinet, 2010", u: "https://doi.org/10.2165/11532990-000000000-00000" },
      { t: "EFSA, EFSA Journal, 2014", u: "https://doi.org/10.2903/j.efsa.2014.3893" },
      { t: "IOM, DRI B-vitamins, 1998", u: "https://doi.org/10.17226/6015" },
    ],
    iodine: [
      { t: "WHO, urinary iodine VMNIS", u: "https://www.who.int/publications/i/item/9789241506335" },
      { t: "Zimmermann & Andersson, Curr Opin Endocrinol Diabetes Obes, 2012", u: "https://doi.org/10.1097/MED.0b013e328357271a" },
      { t: "IOM, DRI Vitamin A…Zinc, 2001", u: "https://doi.org/10.17226/10026" },
    ],
    cerulo: [
      { t: "Harvey et al., Am J Clin Nutr, 2009", u: "https://doi.org/10.3945/ajcn.2009.27230E" },
      { t: "Turnlund et al., Am J Clin Nutr, 2004", u: "https://doi.org/10.1093/ajcn/79.6.1037" },
      { t: "Prohaska, Adv Nutr, 2011", u: "https://doi.org/10.3945/an.110.000273" },
      { t: "IOM, DRI Vitamin A…Zinc, 2001", u: "https://doi.org/10.17226/10026" },
    ],
    carnitine: [
      { t: "Steuerwald et al., Int J Neonatal Screen, 2017", u: "https://doi.org/10.3390/ijns3010001" },
      { t: "Rebouche, Ann N Y Acad Sci, 2004", u: "https://doi.org/10.1196/annals.1320.003" },
      { t: "IOM, DRI Energy…Amino Acids, 2005", u: "https://doi.org/10.17226/10490" },
    ],
    coq10: [
      { t: "Molyneux et al., Clin Biochem Rev, 2008", u: "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC2533149/" },
      { t: "Bhagavan & Chopra, Free Radic Res, 2006", u: "https://doi.org/10.1080/10715760600617843" },
      { t: "Hosoe et al., Regul Toxicol Pharmacol, 2007", u: "https://doi.org/10.1016/j.yrtph.2006.07.001" },
    ],
  };

  NS.sourceNote = note;
  NS.nutrients.forEach((n) => {
    n.sources = S[n.id] || [];
  });
})(window.LabMarkers);
