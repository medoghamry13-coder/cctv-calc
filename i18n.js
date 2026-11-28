// UI strings (English and Arabic) and the EN/عربي toggle.
// Numbers keep Western digits and units (GB, TB, Mbps) stay in English in both languages.
const I18N = {
  en: {
    "tagline": "CCTV storage & bandwidth calculator",
    "by": "By Ahmed Ghamry",
    "sys": "System",
    "lbl_mode": "Mode",
    "mode_plan": "How many hard drives do I need?",
    "mode_days": "How many days will my drives record?",
    "lbl_profile": "Profile",
    "p_field": "Field-calibrated (real installs)",
    "p_dahua": "Dahua default",
    "p_hik": "Hikvision default",
    "p_uni": "Uniview (enter your bitrate)",
    "p_manual": "Manual (free)",
    "lbl_cams": "Cameras",
    "lbl_res": "Resolution",
    "lbl_codec": "Codec",
    "lbl_fps": "Frame rate (FPS)",
    "lbl_quality": "Video quality",
    "q_low": "Low",
    "q_med": "Medium",
    "q_high": "High",
    "lbl_override": "Bitrate override (Mbps)",
    "lbl_recmode": "Recording mode",
    "rec_cont": "Continuous",
    "rec_motion": "Motion (set % below)",
    "lbl_motion": "Motion: % of time recorded",
    "lbl_audio": "Audio per camera (kbps)",
    "lbl_over": "NVR / filesystem overhead (%)",
    "lbl_raid": "RAID",
    "raid_none": "None (single disks)",
    "raid_1": "RAID 1 (2 disks)",
    "lbl_count": "Number of drives installed",
    "lbl_size": "Hard drive size",
    "size_auto": "Auto (fewest drives)",
    "lbl_usable": "Usable space per drive (%)",
    "lbl_hours": "Recording hours / day",
    "lbl_ret": "Retention (days)",
    "overrideNote": "Manual bitrate in use: resolution, codec, FPS and quality are ignored.",
    "results": "Results",
    "l_bitrate": "Bitrate / camera (Mbps)",
    "l_bw": "Total bandwidth (Mbps)",
    "l_day": "Storage / day (GB)",
    "l_days": "Days of recording",
    "l_total": "Total storage",
    "l_buy": "Hard drives to buy",
    "l_sugg": "Suggested disks (+20% headroom)",
    "hint_drive": "A drive labelled 1 TB holds 1,000,000,000,000 bytes, but Windows and most recorders show about 931 GiB, and formatting takes a little more. The default of 93% usable is an approximation: change it if your recorder shows different figures.",
    "tbl_sum": "Approximate usable capacity per drive",
    "th1": "Label",
    "th2": "Shown by Windows / recorder",
    "th3": "After formatting (about)",
    "th4": "Used for planning",
    "hint_tbl": "Approximate figures. A label uses decimal units (1 TB = 10^12 bytes) while Windows and recorders show binary GiB. Formatting loss of about 2% is an assumption. Planning uses the usable-space percentage above.",
    "hint_live": "Results update live. Bandwidth assumes continuous streaming; motion mode reduces storage only.",
    "how": "How it works",
    "how1": "Units are decimal: 1 GB = 1,000 MB and 1 TB = 1,000 GB, the way drive capacity is labelled. Base bitrates are field-calibrated from real H.265 installs at 15 FPS and Medium quality (about 0.4 Mbps per 2 MP camera), not manufacturer datasheet maxima. They scale with resolution, frame rate (with an exponent of 0.75, since bitrate does not grow 1:1 with FPS, so treat FPS changes as approximate), codec (H.264 ≈ 1.8× H.265, H.265+ ≈ 0.7×) and quality. Motion recording counts the percentage of time you set (default 40%); pre- and post-event recording pushes real usage higher. Optional audio and NVR/filesystem overhead are added on top. Totals are shown in decimal TB and binary TiB, since recorders and operating systems often show TiB.",
    "how2": "<strong>Profiles:</strong> pick the brand you are installing. Dahua and Hikvision fill the default their own online calculators use for 1080P H.265 at 25 FPS (2048 Kbps per channel): <a href=\"https://dhtools.dahuasecurity.com/DiskBandwidthCalculator/\">Dahua Disk &amp; Bandwidth Calculator</a>, <a href=\"https://tools.hikvision.com/calculatorTool/index.html#/?lan=en&amp;toolId=TS20200928113A13\">Hikvision Storage and Network Calculator</a> (retired by Hikvision, still online). Uniview publishes no default bitrate, so that profile asks for yours. Field-calibrated and Manual stay available.",
    "how3": "Use <strong>Bitrate override</strong> when you know the camera's configured bitrate: it replaces the estimate and ignores resolution, codec, FPS and quality. Disk suggestions add 20% headroom and follow the RAID level you pick (usable capacity after parity or mirroring, up to 8 disks of equal size). Average bitrate sizes storage; peak bitrate matters for network and recorder limits. Always confirm final sizing against your camera/NVR datasheet.",
    "foot": "Open source under the MIT license · <a href=\"https://github.com/medoghamry13-coder/cctv-calc\">github.com/medoghamry13-coder/cctv-calc</a>",
    "auto": "auto",
    "title": "cctv-calc — CCTV Storage & Bandwidth Calculator",
    "desc": "Open-source calculator for CCTV storage and network bandwidth: cameras, resolution, codec, FPS, retention.",
    "usable": "usable",
    "toomany": "More than 24 drives needed ({tb} TB usable)",
    "toomany_note": "More than 24 drives needed: pick a bigger drive size.",
    "days_unit": "{n} days",
    "hddNote": "Buy {drives} labelled {label}{raid}. Each gives about {gib} GiB of real space in Windows or the recorder; you need {need} TB usable (including 20% headroom).",
    "drives_one": "{n} drive",
    "drives_many": "{n} drives",
    "pickSize": "Pick a hard drive size (not Auto) to see how many days fit.",
    "daysNote": "{count} × {label}{raid} gives about {usable} TB usable. At {gb} GB/day that is about {days} days, or about {reserve} days if you keep the 20% headroom free.",
    "badCount": "This drive count does not work for {raid}: it needs at least {min} drives{exact}.",
    "exact": " (exactly 2)",
    "preset_field": "Field-calibrated from real H.265 installs at 15 FPS, Medium quality (about 0.4 Mbps per 2 MP camera). Not a manufacturer figure.",
    "preset_dahua": "Dahua calculator default for 1080P, H.265, 25 FPS: 2048 Kbps per channel. A planning default, usually higher than what a tuned recorder writes.",
    "preset_hikvision": "Hikvision calculator default for 1080P, H.265, 25 FPS: 2048 Kbps per channel. A planning default, usually higher than what a tuned recorder writes.",
    "preset_uniview": "Uniview publishes no default bitrate (its calculator is a desktop tool). Enter your bitrate in the override field.",
    "preset_manual": "Free mode: set every value yourself."
},
  ar: {
    "title": "cctv-calc — حاسبة مساحة وباندويث كاميرات المراقبة",
    "desc": "حاسبة مفتوحة المصدر لمساحة التخزين وباندويث الشبكة في كاميرات المراقبة: عدد الكاميرات، الدقة، الـ codec، الـ FPS ومدة الاحتفاظ بالتسجيل.",
    "tagline": "حاسبة مساحة التخزين والباندويث لكاميرات المراقبة",
    "by": "من تطوير أحمد غمري",
    "sys": "إعدادات النظام",
    "lbl_mode": "نوع الحساب",
    "mode_plan": "محتاج كام هارد؟",
    "mode_days": "الهاردات هتسجل كام يوم؟",
    "lbl_profile": "البروفايل",
    "p_field": "Field-calibrated (حقيقي)",
    "p_dahua": "Dahua (الافتراضي)",
    "p_hik": "Hikvision (الافتراضي)",
    "p_uni": "Uniview (اكتب الـ bitrate بتاعك)",
    "p_manual": "Manual (إدخال يدوي)",
    "lbl_cams": "عدد الكاميرات",
    "lbl_res": "الدقة (Resolution)",
    "lbl_codec": "Codec",
    "lbl_fps": "معدل الفريمات (FPS)",
    "lbl_quality": "جودة الفيديو",
    "q_low": "منخفضة",
    "q_med": "متوسطة",
    "q_high": "عالية",
    "lbl_override": "Bitrate يدوي (Mbps)",
    "auto": "تلقائي",
    "lbl_recmode": "نوع التسجيل",
    "rec_cont": "مستمر (Continuous)",
    "rec_motion": "Motion (حدد النسبة تحت)",
    "lbl_motion": "Motion: نسبة وقت التسجيل (%)",
    "lbl_audio": "الصوت لكل كاميرا (kbps)",
    "lbl_over": "Overhead الـ NVR والـ filesystem (%)",
    "lbl_raid": "RAID",
    "raid_none": "بدون RAID",
    "raid_1": "RAID 1 (هاردين)",
    "lbl_count": "عدد الهاردات المركّبة",
    "lbl_size": "سعة الهارد",
    "size_auto": "تلقائي (أقل عدد هاردات)",
    "lbl_usable": "المساحة الصافية للهارد (%)",
    "lbl_hours": "ساعات التسجيل في اليوم",
    "lbl_ret": "مدة الاحتفاظ بالتسجيل (أيام)",
    "overrideNote": "بتستخدم Bitrate يدوي: الدقة والـ codec والـ FPS والجودة مش بتتحسب.",
    "results": "النتائج",
    "l_bitrate": "Bitrate لكل كاميرا (Mbps)",
    "l_bw": "إجمالي الباندويث (Mbps)",
    "l_day": "التخزين في اليوم (GB)",
    "l_days": "أيام التسجيل",
    "l_total": "إجمالي التخزين",
    "l_buy": "الهاردات المطلوب شراؤها",
    "l_sugg": "الهاردات المقترحة (+20% زيادة أمان)",
    "hint_drive": "الهارد المكتوب عليه 1 TB سعته <bdi dir=\"ltr\">1,000,000,000,000</bdi> byte، لكن Windows ومعظم الـ recorders بتعرضه حوالي 931 GiB، والفورمات بتاخد شوية كمان. النسبة الافتراضية 93% صافي تقريبية: غيّرها لو الـ recorder بتاعك بيعرض أرقام مختلفة.",
    "tbl_sum": "المساحة الصافية التقريبية لكل هارد",
    "th1": "المكتوب على الهارد",
    "th2": "المعروض في Windows / الـ recorder",
    "th3": "بعد الفورمات (تقريبًا)",
    "th4": "المستخدم في الحساب",
    "hint_tbl": "أرقام تقريبية. المكتوب على الهارد بالوحدات العشرية (<bdi dir=\"ltr\">1 TB = 10^12 byte</bdi>) بينما Windows والـ recorders بتعرض GiB بالوحدات الثنائية. خسارة الفورمات حوالي 2% افتراض. الحساب بيستخدم نسبة المساحة الصافية اللي فوق.",
    "hint_live": "النتائج بتتحدث لحظيًا. الباندويث محسوب على أساس بث مستمر؛ وضع الـ Motion بيقلل التخزين بس.",
    "how": "الحساب بيتم إزاي",
    "how1": "الوحدات عشرية: <bdi dir=\"ltr\">1 GB = 1,000 MB</bdi> و <bdi dir=\"ltr\">1 TB = 1,000 GB</bdi>، زي ما بيتكتب على الهارد. الـ bitrates الأساسية متعايرة (field-calibrated) من تركيبات حقيقية بـ H.265 و 15 FPS وجودة Medium (حوالي 0.4 Mbps للكاميرا 2 MP)، مش من أقصى قيم الـ datasheet عند الشركات. وبتزيد مع الدقة والـ FPS (بأُس <bdi dir=\"ltr\">0.75</bdi>، لأن الـ bitrate مش بيزيد 1:1 مع الـ FPS، فاعتبر تغيير الـ FPS تقريبي) والـ codec (الـ H.264 حوالي 1.8× والـ H.265+ حوالي 0.7× بالنسبة لـ H.265) والجودة. تسجيل الـ Motion بيحسب النسبة اللي تحددها من الوقت (الافتراضي 40%)، وتسجيل ما قبل وبعد الحدث بيزوّد الاستهلاك الفعلي. الصوت والـ overhead بتاع الـ NVR والـ filesystem بيتضافوا فوق كده. الإجماليات معروضة بـ TB عشري و TiB ثنائي، لأن الـ recorders وأنظمة التشغيل غالبًا بتعرض TiB.",
    "how2": "<strong>البروفايلات:</strong> اختار الماركة اللي بتركبها. Dahua و Hikvision بيملوا القيمة الافتراضية اللي حاسباتهم الرسمية بتستخدمها لـ 1080P و H.265 و 25 FPS (<bdi dir=\"ltr\">2048 Kbps</bdi> للقناة): <a href=\"https://dhtools.dahuasecurity.com/DiskBandwidthCalculator/\">Dahua Disk &amp; Bandwidth Calculator</a>، <a href=\"https://tools.hikvision.com/calculatorTool/index.html#/?lan=en&amp;toolId=TS20200928113A13\">Hikvision Storage and Network Calculator</a> (Hikvision وقفتها، بس لسه شغالة أونلاين). Uniview مش بتنشر bitrate افتراضي، فالبروفايل ده بيطلب منك الرقم بتاعك. وبروفايل Field-calibrated و Manual متاحين برضه.",
    "how3": "استخدم <strong>Bitrate يدوي</strong> لو عارف الـ bitrate المضبوط على الكاميرا: بيحل محل التقدير وبيتجاهل الدقة والـ codec والـ FPS والجودة. اقتراح الهاردات بيضيف 20% زيادة أمان وبيراعي مستوى الـ RAID اللي اخترته (المساحة الصافية بعد الـ parity أو الـ mirroring، لحد 8 هاردات بنفس السعة). المتوسط (average bitrate) هو اللي بيحدد التخزين، أما الـ peak bitrate فمهم لحدود الشبكة والـ recorder. راجع التقدير النهائي دايمًا على الـ datasheet بتاع الكاميرا أو الـ NVR.",
    "foot": "مفتوحة المصدر بترخيص MIT · <a href=\"https://github.com/medoghamry13-coder/cctv-calc\">github.com/medoghamry13-coder/cctv-calc</a>",
    "usable": "صافي",
    "toomany": "محتاج أكتر من 24 هارد ({tb} TB صافي)",
    "toomany_note": "محتاج أكتر من 24 هارد: اختار سعة هارد أكبر.",
    "days_unit": "{n} يوم",
    "hddNote": "اشتري {drives} بسعة ⁦{label}{raid}⁩. كل هارد بيدّي حوالي ⁦{gib} GiB⁩ مساحة فعلية في Windows أو الـ recorder، وانت محتاج ⁦{need} TB⁩ صافي (شاملة 20% زيادة أمان).",
    "drives_one": "هارد واحد",
    "drives_two": "هاردين",
    "drives_few": "{n} هاردات",
    "drives_many": "{n} هارد",
    "pickSize": "اختار سعة هارد (مش Auto) عشان تشوف كام يوم هيسجل.",
    "daysNote": "⁦{count} × {label}{raid}⁩ بيدّوا حوالي ⁦{usable} TB⁩ صافي. بمعدل ⁦{gb} GB⁩ في اليوم ده حوالي {days} يوم، أو حوالي {reserve} يوم لو سيبت 20% زيادة أمان فاضية.",
    "badCount": "عدد الهاردات ده مش مناسب لـ {raid}: محتاج {min} هاردات على الأقل{exact}.",
    "exact": " (هاردين بالظبط)",
    "preset_field": "Field-calibrated من تركيبات H.265 حقيقية عند 15 FPS وجودة Medium (حوالي 0.4 Mbps للكاميرا 2 MP). مش رقم من الشركة المصنّعة.",
    "preset_dahua": "القيمة الافتراضية في حاسبة Dahua لـ 1080P و H.265 و 25 FPS: 2048 Kbps للقناة. رقم للتخطيط، وغالبًا أعلى من اللي الـ recorder المظبوط بيسجله فعلًا.",
    "preset_hikvision": "القيمة الافتراضية في حاسبة Hikvision لـ 1080P و H.265 و 25 FPS: 2048 Kbps للقناة. رقم للتخطيط، وغالبًا أعلى من اللي الـ recorder المظبوط بيسجله فعلًا.",
    "preset_uniview": "Uniview مش بتنشر bitrate افتراضي (حاسبتها برنامج ديسكتوب). اكتب الـ bitrate بتاعك في خانة Bitrate يدوي.",
    "preset_manual": "الوضع الحر: حدد كل القيم بنفسك."
},
};
let LANG = 'en';

function tr(key, vars) {
  let s = (I18N[LANG] && I18N[LANG][key]) || I18N.en[key] || key;
  if (vars) for (const k in vars) s = s.split('{' + k + '}').join(vars[k]);
  return s;
}

// "N drives" in the current language (Arabic has dual and few/many forms).
function drivesPhrase(n) {
  if (LANG === 'ar') {
    if (n === 1) return tr('drives_one');
    if (n === 2) return tr('drives_two');
    return tr(n >= 3 && n <= 10 ? 'drives_few' : 'drives_many', { n });
  }
  return tr(n === 1 ? 'drives_one' : 'drives_many', { n });
}

function setLang(lang, save) {
  LANG = lang === 'ar' ? 'ar' : 'en';
  const root = document.documentElement;
  root.lang = LANG;
  root.dir = LANG === 'ar' ? 'rtl' : 'ltr';
  document.title = tr('title');
  const meta = document.querySelector('meta[name="description"]');
  if (meta) meta.setAttribute('content', tr('desc'));
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = tr(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-html]').forEach((el) => { el.innerHTML = tr(el.dataset.i18nHtml); });
  document.querySelectorAll('[data-i18n-ph]').forEach((el) => { el.placeholder = tr(el.dataset.i18nPh); });
  document.querySelectorAll('.lang button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === LANG)));
  if (save) { try { localStorage.setItem('cctv-lang', LANG); } catch (e) {} }
  if (typeof updatePresetNote === 'function') updatePresetNote();
  if (typeof calculate === 'function') calculate();
}

if (typeof document !== 'undefined') {
  document.querySelectorAll('.lang button').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.lang, true)));
  let saved = null;
  try { saved = localStorage.getItem('cctv-lang'); } catch (e) {}
  let qp = null;
  try { qp = new URLSearchParams(location.search).get('lang'); } catch (e) {}
  const initial = (qp === 'ar' || qp === 'en') ? qp : saved || ((navigator.language || '').toLowerCase().startsWith('ar') ? 'ar' : 'en');
  if (initial === 'ar') setLang('ar', false);
}
