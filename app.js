(function () {
  'use strict';

  const STORAGE_KEY = 'pb_pro_v6_state';
  const CUSTOM_PACKS_KEY = 'pb_pro_v6_custom_packs';
  const ACTIVE_CBT_KEY = 'pb_pro_v8_active_cbt';
  const STATE_SCHEMA_VERSION = 2;
  const DEFAULT_CREATOR_PHOTO = './creator-prasenjit.png';
  const DEFAULT_CREATOR_PROFILE = {
    name: 'প্রসেনজিৎ রায়',
    tagline: 'দিশারী বাংলা — WBCS · পঞ্চায়েত · নির্মাণ সহায়ক · Clerkship · TET · WBP',
    bio: 'পশ্চিমবঙ্গের সব প্রধান সরকারি পরীক্ষার আসল ফুল-মার্ক CBT মক টেস্ট, ৫৪টি গভীর অধ্যায় ও ২,১৪০+ যাচাইকৃত দ্বিভাষিক প্রশ্ন এক জায়গায়।',
    photoDataUrl: ''
  };
  const MAX_IMPORT_BYTES = 2 * 1024 * 1024; // 2 MB per JSON import
  const ALLOWED_HTML_TAGS = new Set([
    'H1', 'H2', 'H3', 'H4', 'P', 'UL', 'OL', 'LI', 'TABLE', 'THEAD', 'TBODY',
    'TR', 'TH', 'TD', 'STRONG', 'EM', 'B', 'I', 'U', 'S', 'CODE', 'PRE',
    'BLOCKQUOTE', 'BR', 'HR', 'DIV', 'SPAN'
  ]);
  const ALLOWED_HTML_ATTRS = new Set(['class', 'colspan', 'rowspan']);

  const I18N = {
    bn: {
      brandName: 'দিশারী বাংলা',
      brandSub: 'WB Exam Portal',
      drawerTitle: '📚 দিশারী বাংলা মেনু',
      dsQs: 'যাচাইকৃত প্রশ্ন',
      dsMocks: 'সম্পন্ন মক',
      dsAcc: 'গড় সঠিকতা',
      navDashboard: '🏠 ড্যাশবোর্ড',
      navPanchayat: '🏛️ পঞ্চায়েত মেগা হাব',
      navMocks: '⏱️ ফুল মক টেস্ট (CBT)',
      navNotes: '📖 পূর্ণাঙ্গ নোটস ভল্ট',
      navQbank: '❓ প্রশ্নব্যাংক ও PYQ',
      navDesc: '✍️ বর্ণনামূলক ও ভোকাব',
      navSyllabus: '📋 সিলেবাস ট্র্যাকার',
      navProgress: '📊 অগ্রগতি ও বিশ্লেষণ',
      navPacks: '📦 প্যাক ও ব্যাকআপ (JSON)',
      heroTitle: 'দিশারী বাংলা — ১০/১০ এক্সাম কমান্ড সেন্টার',
      heroSub: 'পশ্চিমবঙ্গ গ্রাম পঞ্চায়েত (WBPRMS), WBCS, WBPSC Clerkship, Primary TET, School SI ও WBP/KP-র জন্য পাঠ্যবই-মানের ৪৫টি গভীর নোটস, ১৮টি আসল ফুল-মার্ক CBT মক টেস্ট এবং ১,৭৫০+ যাচাইকৃত প্রশ্নভান্ডার।',
      btnPanchayatHub: '🏛️ পঞ্চায়েত মেগা হাব',
      btnReadNotes: '📖 ৫৪টি অধ্যায় পড়ো',
      btnTakeMock: '⏱️ ফুল মক টেস্ট দাও',
      cdTitle: '🔥 পরবর্তী সাপ্তাহিক মেগা মক (রবিবার রাত ৮:০০)',
      kpiQsLbl: 'হাতে-তৈরি বাইলিঙ্গুয়াল প্রশ্ন',
      kpiNotesLbl: 'পূর্ণাঙ্গ নোটস অধ্যায় সম্পন্ন',
      kpiMocksLbl: 'সম্পন্ন CBT মক টেস্ট',
      kpiVocabLbl: 'বর্ণনামূলক ও ভোকাবুলারি ভল্ট',
      panchayatTitle: '🏛️ পশ্চিমবঙ্গ গ্রাম পঞ্চায়েত (WBPRMS) — মেগা প্রস্তুতি হাব',
      mocksTitle: '⏱️ আসল ফুল-মার্ক CBT মক টেস্ট ভান্ডার (TCS iON / WBPSC / WBPRMS প্যাটার্ন)',
      builderTitle: '🛠️ অসীম কাস্টম মক টেস্ট বিল্ডার',
      btnCustomStart: '▶️ কাস্টম মক শুরু করো',
      tocBtnLabel: '📚 অধ্যায় তালিকা',
      tocHeading: 'সূচিপত্র',
      cbtPalBtn: 'প্যালেট',
      cbtSubmit: 'সাবমিট',
      cbtPaletteTitle: 'কোয়েশ্চেন প্যালেট',
      cbtPrev: '◀ পূর্ববর্তী',
      cbtMark: '🔖 রিভিউ',
      cbtClear: '🧹 মুছুন',
      cbtNext: 'পরবর্তী ▶',
      mbnHome: 'হোম',
      mbnPanchayat: 'পঞ্চায়েত',
      mbnMocks: 'মক',
      mbnNotes: 'নোটস',
      mbnQbank: 'প্রশ্নব্যাংক',
      phNoteSearch: 'নোটস খুঁজুন (যেমন: ধারা ১২, MGNREGA, সন্ধি, সান্দাকফু)...',
      phQbSearch: 'প্রশ্ন, টপিক বা ব্যাখ্যা খুঁজুন...',
      phVocabSearch: 'ইংরেজি বা বাংলা শব্দ, বাগধারা, বানান খুঁজুন...',
      cdDays: 'দিন', cdHours: 'ঘণ্টা', cdMins: 'মিনিট', cdSecs: 'সেকেন্ড',
      tickerTag: 'আপডেট',
      kpiQsSub: '০% ডুপ্লিকেট · গাণিতিকভাবে যাচাইকৃত',
      kpiNotesSub: '২,৭২,৭০০+ অক্ষর · Exam Traps সহ',
      kpiVocabSub: '১২ মডেল উত্তর + ৫০০ শব্দভান্ডার',
      dashQuickTitle: '🚀 দ্রুত শুরু করো (জনপ্রিয় ফুল মক)',
      btnViewAllMocks: 'সকল ২২টি মক ▶',
      dailyTitle: '⚡ আজকের বাছাইকৃত প্র্যাকটিস (Daily PYQ)',
      btnPrev: '◀ পূর্ববর্তী', btnNext: 'পরবর্তী ▶',
      goalsTitle: '🎯 দৈনিক স্টাডি লক্ষ্য',
      goalsSub: 'প্রতিদিন ছোট ছোট লক্ষ্য পূরণ করলে পরীক্ষার আগে পুরো সিলেবাস অনায়াসে শেষ হবে।',
      dashPacksTitle: '📦 লোডকৃত কনটেন্ট প্যাক',
      dashRecentTitle: '🕒 সাম্প্রতিক মক ফলাফল',
      panchayatMocksHead: '🎯 আসল ৮৫-নম্বরের ফুল-মার্ক CBT মক টেস্ট (৯০ মিনিট · -০.২৫ নেগেটিভ)',
      panchayatDrillsHead: '⚡ পঞ্চায়েত বিষয়ভিত্তিক র‍্যাপিড ড্রিল ও পোস্ট স্পেশাল',
      panchayatNotesHead: '📖 পঞ্চায়েত মাস্টার নোটস (সকল গভীর অধ্যায়)',
      btnWrongRetest: '🔁 ভুল প্রশ্ন রি-টেস্ট',
      subjMocksTitle: '📚 বিষয়ভিত্তিক মিনি-মক অ্যারেনা',
      qbHeadTitle: '❓ যাচাইকৃত বাইলিঙ্গুয়াল প্রশ্নব্যাংক',
      btnFilteredMock: '▶️ ফিল্টার করা প্রশ্ন থেকে মক টেস্ট দাও',
      dtabModels: '✍️ ১২টি পূর্ণাঙ্গ বর্ণনামূলক নমুনা',
      dtabVocab: '📘 ৫০০ ভোকাবুলারি, বাগধারা ও বানান ভান্ডার',
      sylTitle: '📋 ৮টি পশ্চিমবঙ্গ সরকারি পরীক্ষার সম্পূর্ণ সিলেবাস ট্র্যাকার',
      progSubjTitle: '📊 বিষয়ভিত্তিক দক্ষতা ও সঠিকতা',
      progSumTitle: '🏆 সামগ্রিক প্রস্তুতি সারাংশ',
      progHistTitle: '🧾 মক টেস্টের সম্পূর্ণ ইতিহাস (বিস্তারিত উত্তর দেখতে ক্লিক করো)',
      packsImportTitle: '📥 নতুন JSON কনটেন্ট প্যাক ইমপোর্ট করো',
      btnExportBackup: '💾 প্রোগ্রেস ব্যাকআপ এক্সপোর্ট',
      btnImportBackup: '📂 ব্যাকআপ রিস্টোর',
      btnClearPacks: '🧹 কাস্টম প্যাক মুছুন',
      btnResetProg: '🗑️ প্রোগ্রেস রিসেট',
      diagTitle: '🩺 সিস্টেম হেলথ ও ডেটা ডায়াগনস্টিকস',
      activePacksTitle: '📦 সক্রিয় কনটেন্ট প্যাকসমূহ',
      modalSubmitTitle: '📝 মক টেস্ট সাবমিট করতে চাও?',
      modalCancel: 'ফিরে যাও',
      modalConfirm: 'হ্যাঁ, সাবমিট ও ফলাফল দেখো',
      resHeaderDefault: 'মক টেস্ট ফলাফল ও বিশ্লেষণ',
      btnPrint: '🖨️ প্রিন্ট',
      btnRetestWrongShort: '🔁 ভুল রি-টেস্ট',
      btnClose: '✕ বন্ধ',
      dynStartCbt: '▶️ CBT মক শুরু করো',
      dynStartFullMock: '▶️ ফুল মক টেস্ট শুরু করো',
      dynStartDrill: '⚡ প্র্যাকটিস শুরু',
      dynOpenChapter: '📖 অধ্যায় পড়ো ও মিনি-কুইজ দাও',
      dynDoneMark: '✅ পড়া সম্পন্ন',
      dynMarkDone: '☑️ সম্পন্ন চিহ্ন দাও',
      dynPrevChapter: '◀ পূর্ববর্তী অধ্যায়',
      dynNextChapter: 'পরবর্তী অধ্যায় ▶',
      dynAnsLbl: 'উত্তর', dynUnansLbl: 'উত্তরহীন', dynRevLbl: 'রিভিউ', dynUnvisLbl: 'অদেখা',
      dynTotalQs: 'মোট প্রশ্ন', dynAnswered: 'উত্তর দিয়েছ', dynRemaining: 'বাকি রয়েছে',
      dynFinalScore: 'চূড়ান্ত স্কোর', dynCorrectAns: 'সঠিক উত্তর', dynWrongAns: 'ভুল উত্তর', dynAccuracy: 'সঠিকতার হার',
      dynSkipped: 'বাদ', dynAllQs: 'সব প্রশ্ন', dynWrongOnly: 'শুধু ভুল', dynSkipOnly: 'উত্তরহীন', dynCorrectOnly: 'সঠিক',
      creatorBadge: '✨ ব্যক্তিগত প্রস্তুতি পোর্টাল',
      btnEditProfile: '✏️ প্রোফাইল ও ছবি',
      kpiQsShort: 'ইউনিক প্রশ্ন', kpiNotesShort: 'সম্পন্ন অধ্যায়', kpiMocksShort: 'সম্পন্ন মক', kpiAccShort: 'গড় সঠিকতা',
      examHubHeading: '🎯 পরীক্ষা বেছে নিয়ে সরাসরি প্রস্তুতি শুরু করো',
      quickRevTitle: '⚡ দ্রুত রিভিশন ও সাম্প্রতিক ফলাফল',
      btnFullReport: 'সম্পূর্ণ রিপোর্ট',
      profileModalTitle: '👤 আমার প্রোফাইল ও ব্র্যান্ডিং',
      btnUploadPhoto: '📷 নতুন ছবি বেছে নাও',
      btnResetPhoto: '↺ ডিফল্ট ছবি রাখো',
      lblProfName: 'নাম (Name)',
      lblProfTagline: 'ট্যাগলাইন / পরিচিতি',
      lblProfBio: 'সংক্ষিপ্ত বার্তা',
      btnSaveProfile: '💾 সেভ করো',
      btnOpenHub: 'খোলো ▶',
      btnStartNow: 'শুরু করো ▶'
    },
    en: {
      brandName: 'Dishari Bangla',
      brandSub: 'WB Exam Portal',
      drawerTitle: '📚 Dishari Bangla Menu',
      dsQs: 'Verified Qs',
      dsMocks: 'Mocks Done',
      dsAcc: 'Avg Accuracy',
      navDashboard: '🏠 Dashboard',
      navPanchayat: '🏛️ Panchayat Mega Hub',
      navMocks: '⏱️ Full Mock Tests (CBT)',
      navNotes: '📖 Complete Notes Vault',
      navQbank: '❓ Question Bank & PYQ',
      navDesc: '✍️ Descriptive & Vocab',
      navSyllabus: '📋 Syllabus Tracker',
      navProgress: '📊 Progress & Analytics',
      navPacks: '📦 Packs & Backup (JSON)',
      heroTitle: 'Dishari Bangla — 10/10 Exam Command Centre',
      heroSub: '45 textbook-grade chapters, 18 full-mark CBT mock tests (15/15 WBPRMS Gram Panchayat + WBCS/Clerkship/WBP), and 1,750+ verified bilingual questions — 100% offline-ready.',
      btnPanchayatHub: '🏛️ Panchayat Mega Hub',
      btnReadNotes: '📖 Read 54 Chapters',
      btnTakeMock: '⏱️ Start Full Mock Test',
      cdTitle: '🔥 Next Weekly Mega Mock (Sunday 8:00 PM)',
      kpiQsLbl: 'Handcrafted Bilingual Questions',
      kpiNotesLbl: 'Study Chapters Completed',
      kpiMocksLbl: 'CBT Mock Tests Taken',
      kpiVocabLbl: 'Descriptive & Vocabulary Vault',
      panchayatTitle: '🏛️ WB Gram Panchayat (WBPRMS) — Mega Preparation Hub',
      mocksTitle: '⏱️ Full-Mark CBT Mock Test Library (WBPRMS / WBPSC Pattern)',
      builderTitle: '🛠️ Custom Mock Test Builder',
      btnCustomStart: '▶️ Start Custom Mock',
      tocBtnLabel: '📚 Chapters List',
      tocHeading: 'Table of Contents',
      cbtPalBtn: 'Palette',
      cbtSubmit: 'Submit',
      cbtPaletteTitle: 'Question Palette',
      cbtPrev: '◀ Prev',
      cbtMark: '🔖 Review',
      cbtClear: '🧹 Clear',
      cbtNext: 'Next ▶',
      mbnHome: 'Home',
      mbnPanchayat: 'Panchayat',
      mbnMocks: 'Mocks',
      mbnNotes: 'Notes',
      mbnQbank: 'Q-Bank',
      phNoteSearch: 'Search chapters (e.g., Article 243, MGNREGA, Sandakphu)...',
      phQbSearch: 'Search questions, topics, or explanations...',
      phVocabSearch: 'Search English/Bengali words, idioms, spellings...',
      cdDays: 'Days', cdHours: 'Hours', cdMins: 'Mins', cdSecs: 'Secs',
      tickerTag: 'UPDATE',
      kpiQsSub: '0% Duplicates · Mathematically Verified',
      kpiNotesSub: '272,700+ Chars · With Exam Traps',
      kpiVocabSub: '12 Model Answers + 500 Vocabulary',
      dashQuickTitle: '🚀 Quick Launch (Featured Full Mocks)',
      btnViewAllMocks: 'All 22 Mocks ▶',
      dailyTitle: '⚡ Daily Selected Practice (PYQ)',
      btnPrev: '◀ Prev', btnNext: 'Next ▶',
      goalsTitle: '🎯 Daily Study Goals',
      goalsSub: 'Complete small daily targets consistently to master the entire syllabus before exam day.',
      dashPacksTitle: '📦 Loaded Content Packs',
      dashRecentTitle: '🕒 Recent Mock Results',
      panchayatMocksHead: '🎯 Official 85-Mark Full CBT Mocks (90 Min · -0.25 Negative)',
      panchayatDrillsHead: '⚡ Panchayat Subject Rapid Drills & Post Specials',
      panchayatNotesHead: '📖 Panchayat Master Notes (All Deep Chapters)',
      btnWrongRetest: '🔁 Retest Wrong Qs',
      subjMocksTitle: '📚 Subject-Wise Mini-Mock Arena',
      qbHeadTitle: '❓ Verified Bilingual Question Bank',
      btnFilteredMock: '▶️ Start Mock from Filtered Qs',
      dtabModels: '✍️ 12 Descriptive Writing Models',
      dtabVocab: '📘 500 Vocabulary, Idioms & Spelling Vault',
      sylTitle: '📋 8 West Bengal Govt Exam Syllabus Tracker',
      progSubjTitle: '📊 Subject-Wise Accuracy & Mastery',
      progSumTitle: '🏆 Overall Preparation Summary',
      progHistTitle: '🧾 Complete Mock Test History (Tap to review solutions)',
      packsImportTitle: '📥 Import New JSON Content Pack',
      btnExportBackup: '💾 Export Progress Backup',
      btnImportBackup: '📂 Restore Backup',
      btnClearPacks: '🧹 Clear Custom Packs',
      btnResetProg: '🗑️ Reset Progress',
      diagTitle: '🩺 System Health & Data Diagnostics',
      activePacksTitle: '📦 Active Content Packs',
      modalSubmitTitle: '📝 Submit Mock Test Now?',
      modalCancel: 'Go Back',
      modalConfirm: 'Yes, Submit & View Result',
      resHeaderDefault: 'Mock Test Result & Analysis',
      btnPrint: '🖨️ Print',
      btnRetestWrongShort: '🔁 Retest Wrong',
      btnClose: '✕ Close',
      dynStartCbt: '▶️ Start CBT Mock',
      dynStartFullMock: '▶️ Start Full Mock Test',
      dynStartDrill: '⚡ Start Practice',
      dynOpenChapter: '📖 Read Chapter & Quiz',
      dynDoneMark: '✅ Completed',
      dynMarkDone: '☑️ Mark Complete',
      dynPrevChapter: '◀ Previous Chapter',
      dynNextChapter: 'Next Chapter ▶',
      dynAnsLbl: 'Answered', dynUnansLbl: 'Not Ans', dynRevLbl: 'Review', dynUnvisLbl: 'Unvisited',
      dynTotalQs: 'Total Questions', dynAnswered: 'Answered', dynRemaining: 'Unanswered',
      dynFinalScore: 'Final Score', dynCorrectAns: 'Correct', dynWrongAns: 'Wrong', dynAccuracy: 'Accuracy',
      dynSkipped: 'Skipped', dynAllQs: 'All Qs', dynWrongOnly: 'Wrong Only', dynSkipOnly: 'Skipped', dynCorrectOnly: 'Correct',
      creatorBadge: '✨ Personal Prep Portal',
      btnEditProfile: '✏️ Profile & Photo',
      kpiQsShort: 'Unique Qs', kpiNotesShort: 'Chapters Done', kpiMocksShort: 'Mocks Taken', kpiAccShort: 'Avg Accuracy',
      examHubHeading: '🎯 Pick an Exam & Start Studying Directly',
      quickRevTitle: '⚡ Quick Revision & Recent Results',
      btnFullReport: 'Full Report',
      profileModalTitle: '👤 Creator Profile & Branding',
      btnUploadPhoto: '📷 Choose New Photo',
      btnResetPhoto: '↺ Reset Default Photo',
      lblProfName: 'Display Name',
      lblProfTagline: 'Tagline / Subtitle',
      lblProfBio: 'Short Bio / Welcome Note',
      btnSaveProfile: '💾 Save Profile',
      btnOpenHub: 'Open Hub ▶',
      btnStartNow: 'Start Mock ▶'
    }
  };

  function t(key) {
    const dict = UI.lang === 'en' ? I18N.en : I18N.bn;
    return dict[key] !== undefined ? dict[key] : (I18N.bn[key] || '');
  }

  const SYLLABUS_DATA = {
    'WB Gram Panchayat': {
      pattern: 'লিখিত ৮৫ নম্বর (৯০ মিনিট, -০.২৫ নেগেটিভ) + ইন্টারভিউ ১৫ নম্বর (DLSC)',
      topics: [
        '৭৩তম সংবিধান সংশোধনী আইন, ১৯৯২ (ধারা ২৪৩–২৪৩O) ও কমিটিসমূহ',
        'পশ্চিমবঙ্গ পঞ্চায়েত আইন, ১৯৭৩ (ত্রিস্তর, ধারা ১২ অনাস্থা, গ্রাম সংসদ/সভা)',
        'গ্রাম পঞ্চায়েতের ৫টি উপ-সমিতি ও PS/ZP-র ১০টি স্থায়ী সমিতি',
        'পঞ্চায়েত আর্থিক ব্যবস্থাপনা: OSR, GPMS, PFMS, eGramSwaraj, ১৫শ ও ১৬শ অর্থ কমিশন',
        'কেন্দ্রীয় ও পশ্চিমবঙ্গ প্রকল্প (MGNREGA, PMAY-G, লক্ষ্মীর ভাণ্ডার, কন্যাশ্রী, কৃষক বন্ধু, পথশ্রী)',
        'ইংরেজি (২৫): Unseen Passage, Preposition, Voice, Narration, Phrasal Verbs, Idioms',
        'বাংলা (২৫): বোধপরীক্ষণ, সন্ধি, সমাস, কারক-বিভক্তি, শুদ্ধ বানান, বাগধারা, এক কথায় প্রকাশ',
        'পাটিগণিত (২৫): শতকরা, লাভ-ক্ষতি, সুদ, সময়-কার্য, নল-চৌবাচ্চা, ট্রেন, নৌকা, পরিমিতি',
        'কম্পিউটার, MS Excel, ই-টেন্ডার (EMD/SD), RTI ২০০৫ ও ১৫-নম্বরের ইন্টারভিউ'
      ]
    },
    'WBCS Prelims & Mains': {
      pattern: 'প্রিলিমস ২০০ নম্বর (২০০ প্রশ্ন, ২.৫ ঘণ্টা, -১/৩ নেগেটিভ)',
      topics: [
        'ইংরেজি কম্পোজিশন (২৫): Synonyms, Antonyms, Idioms, Prepositions, Voice, Narration',
        'সাধারণ বিজ্ঞান (২৫): পদার্থবিদ্যা, রসায়ন, জীববিদ্যা ও ISRO প্রযুক্তি',
        'ভারতের ইতিহাস ও জাতীয় আন্দোলন (৫০): প্রাচীন, মধ্যযুগ, বাংলার নবজাগরণ ও স্বাধীনতা সংগ্রাম',
        'পশ্চিমবঙ্গ ও ভারতের ভূগোল (২৫): ২৩ জেলা, নদী-বাঁধ, জাতীয় উদ্যান, হিমালয় ও জলবায়ু',
        'ভারতীয় সংবিধান ও অর্থনীতি (২৫): ধারা ১–৩৯৫, সংশোধনী, RBI মুদ্রানীতি, বাজেট ও GST',
        'জেনারেল মেন্টাল অ্যাবিলিটি (২৫): রিজনিং, সিলজিজম, অঙ্ক, ঘড়ি, ক্যালেন্ডার',
        'সাম্প্রতিক ঘটনাপ্রবাহ (২৫): জাতীয়-আন্তর্জাতিক পুরস্কার, প্রকল্প ও সূচক'
      ]
    },
    'WBPSC Clerkship': {
      pattern: 'পার্ট-১: ১০০ নম্বর (GS ৪০ + English ৩০ + Arithmetic ৩০, ৯০ মি, -০.২৫) | পার্ট-২: বর্ণনামূলক ১০০',
      topics: [
        'সাধারণ জ্ঞান (৪০): ইতিহাস, ভূগোল, সংবিধান, সাধারণ বিজ্ঞান ও পশ্চিমবঙ্গের প্রকল্প',
        'ইংরেজি (৩০): Prepositions, Error Spotting, Voice, Narration, Vocab & Spelling',
        'পাটিগণিত (৩০): মাধ্যমিক মানের অঙ্ক — অনুপাত, গড়, লাভ-ক্ষতি, সুদ, সময়-দূরত্ব, পরিমিতি',
        'পার্ট-২ ইংরেজি বর্ণনামূলক (৫০): Report Writing, Précis ও Bengali-to-English Translation',
        'পার্ট-২ বাংলা বর্ণনামূলক (৫০): প্রতিবেদন, সারাংশ ও English-to-Bengali বঙ্গানুবাদ'
      ]
    },
    'Primary TET & CTET': {
      pattern: '১৫০ নম্বর (১৫০ প্রশ্ন, ১৫০ মিনিট, কোনো নেগেটিভ মার্কিং নেই)',
      topics: [
        'শিশু বিকাশ ও শিক্ষাবিজ্ঞান (৩০): পিয়াজেঁ, ভাইগটস্কি, কোহলবার্গ, গার্ডনার, অন্তর্ভুক্তিমূলক শিক্ষা',
        'শিক্ষানীতি ও আইন: RTE ২০০৯ (PTR, কর্মদিবস), NCF ২০০৫ ও NEP ২০২০ (৫+৩+৩+৪, PARAKH, NIPUN)',
        'বাংলা (৩০): গদ্য ও পদ্য বোধপরীক্ষণ, ব্যাকরণ ও ভাষা শিক্ষণবিজ্ঞান',
        'ইংরেজি (৩০): Prose & Poem Comprehension, Grammar & Language Pedagogy',
        'গণিত (৩০): সংখ্যা তত্ত্ব, জ্যামিতি, পরিমিতি ও গণিত পেডাগজি',
        'পরিবেশবিদ্যা (৩০): বাস্তুতন্ত্র, পশ্চিমবঙ্গের জীববৈচিত্র্য, দূষণ ও EVS পেডাগজি'
      ]
    },
    'WBPSC School SI': {
      pattern: 'লিখিত ১০০ প্রশ্ন (শিক্ষাবিজ্ঞান ৫০ + সাধারণ জ্ঞান, অঙ্ক ও ভাষা ৫০)',
      topics: [
        'শিক্ষাবিজ্ঞান ও মনোবিদ্যা: শিখন তত্ত্ব, প্রেষণা, বুদ্ধি, মূল্যায়ন (Formative/Summative)',
        'ভারতীয় শিক্ষা কমিশন: উডের ডেসপ্যাচ, কোঠারি কমিশন, NPE ১৯৮৬, RTE ২০০৯ ও NEP ২০২০',
        'বিদ্যালয় প্রশাসন ও পরিদর্শন: SMC, DISE/Banglar Shiksha, মিড-ডে মিল ও অন্তর্ভুক্তি',
        'সাধারণ জ্ঞান, পাটিগণিত, ইংরেজি ও বাংলা ব্যাকরণ'
      ]
    },
    'WBP & Kolkata Police': {
      pattern: 'প্রিলিমস/ফাইনাল ৮৫–১০০ নম্বর (-০.২৫ নেগেটিভ) + PMT/PET + ইন্টারভিউ',
      topics: [
        'সাধারণ জ্ঞান ও সচেতনতা (২৫–৪০): ইতিহাস, ভূগোল, সংবিধান, সাধারণ বিজ্ঞান, নতুন ফৌজদারি আইন (BNS/BNSS/BSA)',
        'প্রাথমিক গণিত (২০–৩০): পাটিগণিত ও পরিমিতির দ্রুত শর্টকাট',
        'রিজনিং ও GI (২০–৩০): সিরিজ, কোডিং, ব্লাড রিলেশন, ডাইস, ঘড়ি, ক্যালেন্ডার, সিলজিজম',
        'ইংরেজি (ফাইনাল মেইনস): ব্যাকরণ, ভোকাবুলারি ও Phrasal Verbs'
      ]
    },
    'WBPSC Miscellaneous': {
      pattern: 'প্রিলিমস ২০০ নম্বর (১০০ প্রশ্ন × ২: GS ৭৫ + পাটিগণিত ২৫, ৯০ মিনিট)',
      topics: [
        'সাধারণ বিজ্ঞান, ইতিহাস, ভূগোল, সংবিধান ও অর্থনীতি (৭৫ প্রশ্ন)',
        'স্ট্যাটিক জিকে: শিল্প-সংস্কৃতি, শাস্ত্রীয় নৃত্য, বই-লেখক, পুরস্কার, খেলাধুলা ও আন্তর্জাতিক সদর দপ্তর',
        'পাটিগণিত ও মানসিক দক্ষতা (২৫ প্রশ্ন)',
        'মেইনস বর্ণনামূলক: বাংলা, ইংরেজি ও সাধারণ জ্ঞান (১৫০×৩)'
      ]
    },
    'WBPSC IDO & ICDS': {
      pattern: 'লিখিত ১০০ নম্বর (GS/পুষ্টি/শিল্প/বিজ্ঞান + পাটিগণিত + ইংরেজি/বাংলা)',
      topics: [
        'IDO স্পেশাল: MSME, গ্রামীণ ও কুটির শিল্প, পশ্চিমবঙ্গের শিল্প নীতি, পদার্থবিদ্যা ও পরিবেশ',
        'ICDS স্পেশাল: নারী ও শিশুপুষ্টি, ভিটামিন, রোগ-টিকা, কন্যাশ্রী-রূপশ্রী-লক্ষ্মীর ভাণ্ডার',
        'সাধারণ জ্ঞান, পাটিগণিত, রিজনিং ও ভাষা দক্ষতা'
      ]
    }
  };

  // ===== Global App State =====
  const DB = {
    packs: [],
    notes: [],
    noteMap: new Map(),
    panchayatNotes: [],
    mocks: [],
    panchayatMocks: [],
    questions: [],
    qMap: new Map(),
    subjectCounts: {},
    sortedSubjects: [],
    descriptive: [],
    vocabVault: {
      engSynAnt: [], engOneWord: [], engIdiomsPhrasal: [],
      benBagdhara: [], benEkKothay: [], benSpelling: [], benAntonyms: []
    },
    totalVocab: 0,
    vocabSearchIndex: {},
    loadSource: 'manifest'
  };

  const SANITIZE_CACHE = new Map();

  const UI = {
    view: 'dashboard',
    lang: 'bi', // 'bi' | 'bn' | 'en'
    dailyIdx: 0,
    dailyPool: [],
    dailyAnswers: {},
    noteExamFilter: 'ALL',
    noteSearch: '',
    activeNoteId: null,
    noteFontPx: 16,
    qbSubject: 'ALL',
    qbDiff: 'ALL',
    qbMode: 'ALL',
    qbSearch: '',
    qbPage: 1,
    qbPerPage: 20,
    qbAnswered: {},
    qbChipsSig: '',
    mockExamFilter: 'ALL',
    descTab: 'models',
    descCat: 'ALL',
    resFilter: 'ALL',
    sylExam: 'WB Gram Panchayat'
  };

  let USER = loadUserState();
  let CBT = null; // Active CBT Exam session

  function stripUnsafeKeys(val) {
    if (Array.isArray(val)) return val.map(stripUnsafeKeys);
    if (val && typeof val === 'object') {
      const clean = {};
      Object.keys(val).forEach((k) => {
        if (k === '__proto__' || k === 'constructor' || k === 'prototype') return;
        clean[k] = stripUnsafeKeys(val[k]);
      });
      return clean;
    }
    return val;
  }

  function defaultUserState() {
    return {
      schemaVersion: STATE_SCHEMA_VERSION,
      theme: 'light',
      lang: 'bi',
      noteFontPx: 16,
      bookmarks: [],
      wrongIds: [],
      seenIds: [],
      completedNotes: [],
      syllabusDone: [],
      goalsDone: [],
      mockHistory: [],
      creatorProfile: Object.assign({}, DEFAULT_CREATOR_PROFILE)
    };
  }

  function migrateUserState(parsed) {
    const safe = stripUnsafeKeys(parsed || {});
    const base = defaultUserState();
    const strArr = (a) => Array.isArray(a) ? Array.from(new Set(a.filter(x => typeof x === 'string'))) : [];
    return {
      schemaVersion: STATE_SCHEMA_VERSION,
      theme: safe.theme === 'dark' ? 'dark' : base.theme,
      lang: ['bi', 'bn', 'en'].includes(safe.lang) ? safe.lang : base.lang,
      noteFontPx: (typeof safe.noteFontPx === 'number' && safe.noteFontPx >= 13 && safe.noteFontPx <= 22) ? safe.noteFontPx : 16,
      bookmarks: strArr(safe.bookmarks),
      wrongIds: strArr(safe.wrongIds),
      seenIds: strArr(safe.seenIds),
      completedNotes: strArr(safe.completedNotes),
      syllabusDone: strArr(safe.syllabusDone),
      goalsDone: strArr(safe.goalsDone),
      mockHistory: Array.isArray(safe.mockHistory) ? safe.mockHistory.slice(0, 200) : [],
      creatorProfile: {
        name: (safe.creatorProfile && typeof safe.creatorProfile.name === 'string' && safe.creatorProfile.name.trim()) ? safe.creatorProfile.name.trim().slice(0, 60) : DEFAULT_CREATOR_PROFILE.name,
        tagline: (safe.creatorProfile && typeof safe.creatorProfile.tagline === 'string' && safe.creatorProfile.tagline.trim()) ? safe.creatorProfile.tagline.trim().slice(0, 90) : DEFAULT_CREATOR_PROFILE.tagline,
        bio: (safe.creatorProfile && typeof safe.creatorProfile.bio === 'string' && safe.creatorProfile.bio.trim()) ? safe.creatorProfile.bio.trim().slice(0, 180) : DEFAULT_CREATOR_PROFILE.bio,
        photoDataUrl: (safe.creatorProfile && typeof safe.creatorProfile.photoDataUrl === 'string' && safe.creatorProfile.photoDataUrl.startsWith('data:image/')) ? safe.creatorProfile.photoDataUrl : ''
      }
    };
  }

  function loadUserState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return migrateUserState(parsed);
      }
    } catch (e) {}
    return defaultUserState();
  }

  function saveUserState() {
    try {
      USER.schemaVersion = STATE_SCHEMA_VERSION;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(USER));
    } catch (e) {
      toast('⚠️ ব্রাউজার স্টোরেজ পূর্ণ! পুরনো কাস্টম প্যাক মুছে ব্যাকআপ নিন।');
    }
    updateGlobalStats();
  }

  function toast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove('show'), 2600);
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  // Strict DOM-allowlist HTML sanitizer for rich textbook notes & descriptive answers (XSS defense)
  function sanitizeHtml(dirtyHtml) {
    const raw = String(dirtyHtml == null ? '' : dirtyHtml);
    if (typeof DOMParser === 'undefined') return esc(raw);
    const parser = new DOMParser();
    const doc = parser.parseFromString('<div>' + raw + '</div>', 'text/html');
    const root = doc.body.firstElementChild;
    if (!root) return '';

    function cleanNode(node) {
      if (node.nodeType === 3) return document.createTextNode(node.nodeValue || '');
      if (node.nodeType !== 1) return document.createTextNode('');
      const tag = node.tagName.toUpperCase();
      if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'IFRAME' || tag === 'OBJECT' || tag === 'EMBED' || tag === 'SVG') {
        return document.createTextNode('');
      }
      if (!ALLOWED_HTML_TAGS.has(tag)) {
        const frag = document.createDocumentFragment();
        Array.from(node.childNodes).forEach((ch) => frag.appendChild(cleanNode(ch)));
        return frag;
      }
      const el = document.createElement(tag.toLowerCase());
      Array.from(node.attributes || []).forEach((attr) => {
        const name = attr.name.toLowerCase();
        if (!ALLOWED_HTML_ATTRS.has(name)) return;
        const val = String(attr.value || '').trim();
        if (name === 'class') {
          const safeClass = val.replace(/[^a-zA-Z0-9 _-]/g, '').trim();
          if (safeClass) el.setAttribute('class', safeClass);
        } else if (/^[0-9]{1,3}$/.test(val)) {
          el.setAttribute(name, val);
        }
      });
      Array.from(node.childNodes).forEach((ch) => el.appendChild(cleanNode(ch)));
      return el;
    }

    const out = document.createElement('div');
    Array.from(root.childNodes).forEach((ch) => out.appendChild(cleanNode(ch)));
    // Automatically wrap every table in a scrollable container so mobile views never overflow sideways
    Array.from(out.querySelectorAll('table')).forEach((tbl) => {
      if (tbl.parentElement && tbl.parentElement.classList.contains('table-wrap')) return;
      const wrap = document.createElement('div');
      wrap.className = 'table-wrap';
      tbl.parentNode.insertBefore(wrap, tbl);
      wrap.appendChild(tbl);
    });
    return out.innerHTML;
  }

  function getCachedSafeHtml(cacheKey, rawHtml) {
    if (SANITIZE_CACHE.has(cacheKey)) return SANITIZE_CACHE.get(cacheKey);
    const cleaned = sanitizeHtml(rawHtml);
    SANITIZE_CACHE.set(cacheKey, cleaned);
    return cleaned;
  }

  function debounce(fn, waitMs) {
    let timer = null;
    return function (...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), waitMs);
    };
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function syncBodyOverlayLock() {
    const drawerOpen = document.getElementById('leftDrawer')?.classList.contains('open');
    const cbtOpen = document.getElementById('cbtOverlay')?.classList.contains('active');
    const resOpen = document.getElementById('resultOverlay')?.classList.contains('active');
    const modalOpen = document.getElementById('submitModal')?.classList.contains('open') || document.getElementById('profileModal')?.classList.contains('open');
    document.body.classList.toggle('overlay-open', !!(drawerOpen || cbtOpen || resOpen || modalOpen));
  }

  // Escapes all text first, then restores strictly safe inline <u>...</u> and <code>...</code> tags
  function renderSafeInlineText(str) {
    return esc(str)
      .replace(/&lt;u&gt;([\s\S]*?)&lt;\/u&gt;/gi, '<u>$1</u>')
      .replace(/&lt;code&gt;([\s\S]*?)&lt;\/code&gt;/gi, '<code>$1</code>');
  }

  function validatePackSchema(obj) {
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
      return { ok: false, error: 'JSON রুট একটি অবজেক্ট হতে হবে।' };
    }
    const hasContent =
      (Array.isArray(obj.questions) && obj.questions.length > 0) ||
      (Array.isArray(obj.notes) && obj.notes.length > 0) ||
      (Array.isArray(obj.mocks) && obj.mocks.length > 0) ||
      (Array.isArray(obj.descriptive) && obj.descriptive.length > 0) ||
      (obj.vocabVault && typeof obj.vocabVault === 'object');
    if (!hasContent) {
      return { ok: false, error: 'প্যাকে কোনো বৈধ questions, notes, mocks বা vocabVault ডেটা নেই।' };
    }
    if (Array.isArray(obj.questions)) {
      for (let i = 0; i < obj.questions.length; i++) {
        const q = obj.questions[i];
        if (!q || typeof q.id !== 'string' || (!q.qBn && !q.qEn) || !Array.isArray(q.options) || q.options.length !== 4 || typeof q.ans !== 'number' || q.ans < 0 || q.ans > 3) {
          return { ok: false, error: 'প্রশ্ন #' + (i + 1) + '-এর ফরম্যাট অসম্পূর্ণ বা অবৈধ।' };
        }
      }
    }
    return { ok: true };
  }

  function validateBackupSchema(obj) {
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
      return { ok: false, error: 'ব্যাকআপ ফাইলটি সঠিক JSON অবজেক্ট নয়।' };
    }
    const expectedKeys = ['bookmarks', 'wrongIds', 'seenIds', 'completedNotes', 'mockHistory'];
    const present = expectedKeys.filter((k) => k in obj);
    if (present.length < 2) {
      return { ok: false, error: 'এটি বৈধ দিশারী বাংলা (Dishari Bangla) প্রোগ্রেস ব্যাকআপ ফাইল নয়।' };
    }
    return { ok: true };
  }

  // Helper: dynamically load fallback script (e.g., ./data/packs_bundle.js if user placed bundle in data/)
  function loadExternalScript(src) {
    return new Promise((resolve) => {
      const s = document.createElement('script');
      s.src = src;
      s.onload = () => resolve(true);
      s.onerror = () => resolve(false);
      document.head.appendChild(s);
    });
  }

  // ===== Smart Flat-Root + Subfolder Auto-Discovering Pack Loader =====
  async function loadAllPacks() {
    let packs = [];

    // Fallback: if ./packs_bundle.js was placed inside ./data/, auto-load it dynamically
    if ((!Array.isArray(window.PB_BUNDLED_PACKS) || !window.PB_BUNDLED_PACKS.length) && window.location.protocol !== 'file:') {
      await loadExternalScript('./data/packs_bundle.js');
    }

    const hasBundle = Array.isArray(window.PB_BUNDLED_PACKS) && window.PB_BUNDLED_PACKS.length > 0;
    const bundledNames = new Set(Array.isArray(window.PB_BUNDLED_FILENAMES) ? window.PB_BUNDLED_FILENAMES : []);

    if (hasBundle) {
      packs = window.PB_BUNDLED_PACKS.slice();
      DB.loadSource = window.location.protocol === 'file:'
        ? 'Offline Bundle (packs_bundle.js)'
        : 'Single-Request Bundle (packs_bundle.js)';
    }

    // On HTTP/HTTPS, check data_manifest.json (root) OR data/manifest.json ONLY for extra packs not in bundle
    if (window.location.protocol !== 'file:') {
      const manifestCandidates = [
        { url: './data_manifest.json', base: './' },
        { url: './data/manifest.json', base: './data/' }
      ];
      for (const cand of manifestCandidates) {
        try {
          const mRes = await fetch(cand.url, { cache: 'no-cache' });
          if (!mRes.ok) continue;
          const manifest = await mRes.json();
          const manifestList = Array.isArray(manifest.packs) ? manifest.packs : [];
          const missingFiles = hasBundle && bundledNames.size > 0
            ? manifestList.filter((fname) => !bundledNames.has(fname))
            : manifestList;

          if (missingFiles.length > 0) {
            const fetched = [];
            for (const fname of missingFiles) {
              let r = await fetch(cand.base + fname, { cache: 'no-cache' });
              if (!r.ok && cand.base !== './data/') r = await fetch('./data/' + fname, { cache: 'no-cache' });
              if (!r.ok && cand.base !== './') r = await fetch('./' + fname, { cache: 'no-cache' });
              if (r.ok) fetched.push(await r.json());
            }
            if (fetched.length > 0) {
              packs = hasBundle ? packs.concat(fetched) : fetched;
              DB.loadSource = hasBundle
                ? 'Bundle + ' + fetched.length + ' Extra Pack(s)'
                : 'GitHub Pages / HTTP (' + cand.url + ')';
            }
          }
          break;
        } catch (err) {
          if (!hasBundle) console.warn('Manifest check skipped for ' + cand.url, err);
        }
      }
    }

    if (!packs.length) {
      DB.loadSource = '⚠️ ডেটা ফাইল (packs_bundle.js) পাওয়া যায়নি!';
    }

    // Merge user-imported custom packs from localStorage
    try {
      const customRaw = localStorage.getItem(CUSTOM_PACKS_KEY);
      if (customRaw) {
        const customPacks = JSON.parse(customRaw);
        if (Array.isArray(customPacks)) {
          packs = packs.concat(customPacks);
        }
      }
    } catch (e) {}

    ingestPacks(packs);
  }

  function ingestPacks(packs) {
    DB.packs = [];
    DB.notes = [];
    DB.noteMap.clear();
    DB.panchayatNotes = [];
    DB.mocks = [];
    DB.panchayatMocks = [];
    DB.questions = [];
    DB.qMap.clear();
    DB.subjectCounts = {};
    DB.sortedSubjects = [];
    DB.descriptive = [];
    DB.vocabVault = {
      engSynAnt: [], engOneWord: [], engIdiomsPhrasal: [],
      benBagdhara: [], benEkKothay: [], benSpelling: [], benAntonyms: []
    };
    DB.totalVocab = 0;
    DB.vocabSearchIndex = {};
    SANITIZE_CACHE.clear();
    UI.qbChipsSig = '';

    const seenNoteIds = new Set();
    const seenMockIds = new Set();
    const seenDescIds = new Set();

    packs.forEach((p, idx) => {
      if (!p || typeof p !== 'object') return;
      DB.packs.push({
        packId: p.packId || ('PACK-' + (idx + 1)),
        packTitle: p.packTitle || 'Content Pack ' + (idx + 1),
        exam: p.exam || 'All Exams',
        notesCount: (p.notes || []).length,
        mocksCount: (p.mocks || []).length,
        questionsCount: (p.questions || []).length,
        descCount: (p.descriptive || []).length,
        vocabCount: p.vocabVault ? Object.values(p.vocabVault).reduce((a, b) => a + b.length, 0) : 0
      });

      (p.notes || []).forEach(n => {
        if (!seenNoteIds.has(n.id)) {
          seenNoteIds.add(n.id);
          DB.notes.push(n);
        }
      });

      (p.mocks || []).forEach(m => {
        if (!seenMockIds.has(m.id)) {
          seenMockIds.add(m.id);
          DB.mocks.push(m);
        }
      });

      (p.questions || []).forEach(q => {
        if (!DB.qMap.has(q.id)) {
          DB.qMap.set(q.id, q);
          DB.questions.push(q);
        }
      });

      (p.descriptive || []).forEach(d => {
        if (!seenDescIds.has(d.id)) {
          seenDescIds.add(d.id);
          DB.descriptive.push(d);
        }
      });

      if (p.vocabVault) {
        Object.keys(DB.vocabVault).forEach(k => {
          if (Array.isArray(p.vocabVault[k])) {
            DB.vocabVault[k] = DB.vocabVault[k].concat(p.vocabVault[k]);
          }
        });
      }
    });

    // Build deterministic 20-question Daily Practice Pool rotated by today's date
    const daySeed = Math.floor(Date.now() / 86400000);
    const total = DB.questions.length;
    UI.dailyPool = [];
    if (total > 0) {
      const step = Math.max(1, Math.floor(total / 20));
      for (let i = 0; i < Math.min(20, total); i++) {
        UI.dailyPool.push(DB.questions[(daySeed * 7 + i * step) % total]);
      }
    }
    // Precompute fast lookup maps, subject counts, and lowercase search indexes ONCE
    DB.notes.forEach((n) => {
      DB.noteMap.set(n.id, n);
      const plain = String(n.content || '').replace(/<[^>]+>/g, ' ');
      n._searchText = ((n.title || '') + ' ' + (n.subtitle || '') + ' ' + plain).toLowerCase();
      if ((n.examTags || []).includes('Panchayat')) DB.panchayatNotes.push(n);
    });
    DB.panchayatMocks = DB.mocks.filter((m) => m.exam === 'Panchayat' || m.exam === 'Nirman Sahayak');
    DB.questions.forEach((q) => {
      DB.subjectCounts[q.subject] = (DB.subjectCounts[q.subject] || 0) + 1;
      q._searchText = ((q.qBn || '') + ' ' + (q.qEn || '') + ' ' + (q.topic || '') + ' ' + (q.expBn || '') + ' ' + (q.expEn || '')).toLowerCase();
    });
    DB.sortedSubjects = Object.entries(DB.subjectCounts).sort((a, b) => b[1] - a[1]);
    Object.keys(DB.vocabVault).forEach((cat) => {
      const rows = DB.vocabVault[cat] || [];
      DB.totalVocab += rows.length;
      DB.vocabSearchIndex[cat] = rows.map((r) => Object.values(r).join(' ').toLowerCase());
    });
    if (!UI.activeNoteId && DB.notes.length > 0) {
      UI.activeNoteId = DB.notes[0].id;
    } else if (UI.activeNoteId && !DB.noteMap.has(UI.activeNoteId) && DB.notes.length > 0) {
      UI.activeNoteId = DB.notes[0].id;
    }
  }

  // ===== Navigation & Left Drawer =====
  function openDrawer() {
    const drawer = document.getElementById('leftDrawer');
    const btn = document.getElementById('hamburgerBtn');
    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    if (btn) btn.setAttribute('aria-expanded', 'true');
    document.getElementById('drawerBackdrop').classList.add('open');
    syncBodyOverlayLock();
  }
  function closeDrawer() {
    const drawer = document.getElementById('leftDrawer');
    const btn = document.getElementById('hamburgerBtn');
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
    if (btn) btn.setAttribute('aria-expanded', 'false');
    document.getElementById('drawerBackdrop').classList.remove('open');
    syncBodyOverlayLock();
  }

  const VALID_VIEWS = ['dashboard', 'panchayat', 'mocks', 'notes', 'qbank', 'descriptive', 'syllabus', 'progress', 'packs'];

  function applyUILanguage() {
    const dict = UI.lang === 'en' ? I18N.en : I18N.bn;
    document.documentElement.lang = UI.lang === 'en' ? 'en' : 'bn';
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.dataset.i18n;
      if (dict[key] !== undefined) el.textContent = dict[key];
    });
    const setPh = (id, key) => { const el = document.getElementById(id); if (el && dict[key]) el.placeholder = dict[key]; };
    setPh('noteSearch', 'phNoteSearch');
    setPh('qbSearch', 'phQbSearch');
    setPh('vocabSearch', 'phVocabSearch');
    const cbtLangBtn = document.getElementById('cbtLangBtn');
    if (cbtLangBtn) {
      cbtLangBtn.textContent = UI.lang === 'en' ? 'EN' : (UI.lang === 'bn' ? 'বাংলা' : 'বাং+EN');
    }
    document.querySelectorAll('.lang-btn').forEach((b) => {
      const act = b.dataset.lang === UI.lang;
      b.classList.toggle('active', act);
      b.setAttribute('aria-pressed', act ? 'true' : 'false');
    });
    applyCreatorProfile();
    updateNetworkStatus();
  }

  function renderCurrentView() {
    if (UI.view === 'dashboard') renderDashboard();
    else if (UI.view === 'panchayat') renderPanchayatHub();
    else if (UI.view === 'mocks') renderMocksHub();
    else if (UI.view === 'notes') renderNotesView();
    else if (UI.view === 'qbank') renderQBankView();
    else if (UI.view === 'descriptive') renderDescriptiveView();
    else if (UI.view === 'syllabus') renderSyllabusView();
    else if (UI.view === 'progress') renderProgressView();
    else if (UI.view === 'packs') renderPacksView();
  }

  function setLanguage(newLang, showToastMsg) {
    if (!['bi', 'bn', 'en'].includes(newLang)) return;
    UI.lang = newLang;
    USER.lang = newLang;
    applyUILanguage();
    saveUserState();
    if (CBT) renderCBT();
    if (ACTIVE_RESULT && document.getElementById('resultOverlay').classList.contains('active')) {
      showResultScreen(ACTIVE_RESULT, UI.resFilter);
    }
    renderCurrentView();
    if (showToastMsg) {
      const label = newLang === 'en' ? '🌐 Language switched to English' : (newLang === 'bn' ? '🌐 ভাষা: শুধু বাংলা সক্রিয়' : '🌐 ভাষা: বাংলা + English (দ্বিভাষিক)');
      toast(label);
    }
  }

  function openCBTPalette() {
    const side = document.getElementById('cbtSideDrawer');
    const bd = document.getElementById('cbtPalBackdrop');
    const btn = document.getElementById('cbtPalToggleBtn');
    if (side) side.classList.add('open');
    if (bd) bd.classList.add('open');
    if (btn) btn.setAttribute('aria-expanded', 'true');
  }

  function closeCBTPalette() {
    const side = document.getElementById('cbtSideDrawer');
    const bd = document.getElementById('cbtPalBackdrop');
    const btn = document.getElementById('cbtPalToggleBtn');
    if (side) side.classList.remove('open');
    if (bd) bd.classList.remove('open');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  function openMobileToc() {
    const toc = document.getElementById('notesTocAside');
    const btn = document.getElementById('mobileTocToggle');
    if (toc) toc.classList.add('mobile-open');
    if (btn) btn.setAttribute('aria-expanded', 'true');
  }

  function closeMobileToc() {
    const toc = document.getElementById('notesTocAside');
    const btn = document.getElementById('mobileTocToggle');
    if (toc) toc.classList.remove('mobile-open');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  function switchView(viewName, opts = {}) {
    if (!VALID_VIEWS.includes(viewName)) viewName = 'dashboard';
    // Ensure result overlay closes if user navigates home/tab via header
    const ro = document.getElementById('resultOverlay');
    if (ro && ro.classList.contains('active')) {
      ro.classList.remove('active');
      document.body.classList.remove('result-open');
    }
    UI.view = viewName;
    document.querySelectorAll('.view-section').forEach(s => s.classList.remove('active'));
    const target = document.getElementById('view-' + viewName);
    if (target) target.classList.add('active');
    document.querySelectorAll('#drawerNav .nav-item').forEach(b => {
      const act = b.dataset.view === viewName;
      b.classList.toggle('active', act);
      b.setAttribute('aria-current', act ? 'page' : 'false');
    });
    document.querySelectorAll('#mobileBottomNav .mbn-item').forEach(b => {
      const act = b.dataset.goto === viewName;
      b.classList.toggle('active', act);
      b.setAttribute('aria-current', act ? 'page' : 'false');
    });
    if (!opts.fromHistory && window.location.hash !== '#' + viewName) {
      try {
        history.pushState({ view: viewName }, '', '#' + viewName);
      } catch (e) {}
    }
    closeDrawer();
    window.scrollTo({ top: 0, behavior: 'auto' });

    if (viewName === 'dashboard') renderDashboard();
    else if (viewName === 'panchayat') renderPanchayatHub();
    else if (viewName === 'mocks') renderMocksHub();
    else if (viewName === 'notes') renderNotesView();
    else if (viewName === 'qbank') renderQBankView();
    else if (viewName === 'descriptive') renderDescriptiveView();
    else if (viewName === 'syllabus') renderSyllabusView();
    else if (viewName === 'progress') renderProgressView();
    else if (viewName === 'packs') renderPacksView();
  }

  // ===== Bilingual Question Renderer Helper =====
  function getQTitleHtml(q) {
    const bn = q.qBn || '';
    const en = q.qEn || '';
    if (UI.lang === 'bn') return `<div class="q-text-bn">${renderSafeInlineText(bn || en)}</div>`;
    if (UI.lang === 'en') return `<div class="q-text-bn">${renderSafeInlineText(en || bn)}</div>`;
    if (bn && en && bn !== en) {
      return `<div class="q-text-bn">${renderSafeInlineText(bn)}</div><div class="q-text-en">${renderSafeInlineText(en)}</div>`;
    }
    return `<div class="q-text-bn">${renderSafeInlineText(bn || en)}</div>`;
  }

  function getOptText(q, idx) {
    const bn = (q.optionsBn && q.optionsBn[idx]) || (q.options && q.options[idx]) || '';
    const en = (q.optionsEn && q.optionsEn[idx]) || (q.options && q.options[idx]) || '';
    if (UI.lang === 'bn') return bn || en;
    if (UI.lang === 'en') return en || bn;
    if (bn && en && bn !== en) return bn + ' / ' + en;
    return bn || en;
  }

  function getExpHtml(q) {
    const bn = q.expBn || '';
    const en = q.expEn || '';
    if (UI.lang === 'bn') return `<div><strong>ব্যাখ্যা:</strong> ${esc(bn || en)}</div>`;
    if (UI.lang === 'en') return `<div><strong>Explanation:</strong> ${esc(en || bn)}</div>`;
    return `<div><strong>ব্যাখ্যা:</strong> ${esc(bn)}</div>` +
      (en && en !== bn ? `<div style="margin-top:5px;color:var(--muted);"><strong>Explanation:</strong> ${esc(en)}</div>` : '');
  }

  // ===== Global KPI & Badge Sync =====
  function updateGlobalStats() {
    const totalQs = DB.questions.length;
    const totalNotes = DB.notes.length;
    const totalVocab = DB.totalVocab;
    const validDoneNotes = USER.completedNotes.filter(id => DB.noteMap.has(id)).length;
    const mocksTaken = USER.mockHistory.length;
    const avgAcc = mocksTaken
      ? Math.round(USER.mockHistory.reduce((s, h) => s + (h.accuracy || 0), 0) / mocksTaken)
      : 0;

    const setTxt = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
    setTxt('dsQs', totalQs);
    setTxt('dsMocks', mocksTaken);
    setTxt('dsAcc', avgAcc + '%');
    const isEn = UI.lang === 'en';
    setTxt('nbMocks', DB.mocks.length + (isEn ? ' Sets' : ' সেট'));
    setTxt('nbPanchayat', DB.panchayatMocks.length + (isEn ? ' Mocks' : ' ফুল মক'));
    setTxt('nbNotes', totalNotes + (isEn ? ' Ch.' : ' অধ্যায়'));
    setTxt('nbQbank', totalQs + '+');
    setTxt('nbVocab', totalVocab + DB.descriptive.length);
    setTxt('nbPacks', DB.packs.length + (isEn ? ' Packs' : ' প্যাক'));

    setTxt('kpiQs', totalQs);
    setTxt('kpiNotes', validDoneNotes + ' / ' + totalNotes);
    setTxt('kpiMocks', mocksTaken);
    setTxt('kpiAccVal', avgAcc + '%');
    setTxt('wrongCountSpan', USER.wrongIds.length);
  }

  // ===== 1. CLEAN PERSONAL DASHBOARD (v10.0 — 8-Exam Balanced Hub) =====
  function renderDashboard() {
    updateGlobalStats();
    applyCreatorProfile();

    const isEn = UI.lang === 'en';
    const examGrid = document.getElementById('dashExamGrid');
    if (!DB.mocks.length) {
      examGrid.innerHTML = '<div class="card" style="grid-column:1/-1;border-left:4px solid var(--warn);"><strong>⚠️ ডেটা ফাইল (<code>packs_bundle.js</code>) পাওয়া যায়নি!</strong><div style="font-size:0.86rem;color:var(--muted);margin-top:6px;">GitHub-এ <code>index.html</code>-এর সাথে <code>packs_bundle.js</code> ফাইলটিও আপলোড করো এবং পেজ রিলোড দাও।</div></div>';
    } else {
      const hubs = [
        { icon: '🏛️', badge: '১৫টি মক · ৮৫×৯০', badgeEn: '15 Mocks · 85Q', name: 'গ্রাম পঞ্চায়েত (WBPRMS)', nameEn: 'Gram Panchayat (WBPRMS)', meta: 'EA, Secretary, Sahayak, Accounts · -0.25 নেগেটিভ', metaEn: 'EA, Secretary, Sahayak & Accounts · -0.25 neg', act: 'data-goto="panchayat"', btn: t('btnOpenHub') },
        { icon: '🏗️', badge: 'সিভিল ৬৫+২০', badgeEn: 'Civil 65+20', name: 'নির্মাণ সহায়ক টেকনিক্যাল', nameEn: 'Nirman Sahayak Tech', meta: 'IS 456, IS 1200, সার্ভেয়িং, সয়েল ও হাইওয়ে মক', metaEn: 'IS 456, IS 1200, Survey, Soil & Highway 85Q mock', act: 'data-start-mock="p14_mock_nirman_01"', btn: t('btnStartNow') },
        { icon: '🎓', badge: '১০০ নম্বর · -0.33', badgeEn: '100Q · -0.33', name: 'WBCS Prelims মক', nameEn: 'WBCS Prelims Mock', meta: 'ইতিহাস, ভূগোল, সংবিধান, অর্থনীতি, বিজ্ঞান ও GI', metaEn: 'History, Geo, Polity, Economy, Science & GI', act: 'data-start-mock="p13_mock_wbcs_01"', btn: t('btnStartNow') },
        { icon: '📝', badge: '১০০ মক + বর্ণনামূলক', badgeEn: '100Q + Part-II', name: 'WBPSC Clerkship', nameEn: 'WBPSC Clerkship', meta: 'পার্ট-১ ১০০ CBT মক + পার্ট-২ ১২টি মডেল উত্তর', metaEn: 'Part-I 100Q CBT Mock + 12 Descriptive Models', act: 'data-start-mock="p4_mock_01"', btn: t('btnStartNow') },
        { icon: '🎒', badge: '১০০ নম্বর · ০ নেগেটিভ', badgeEn: '100Q · 0 Neg', name: 'Primary TET / CTET / SI', nameEn: 'Primary TET / CTET / SI', meta: 'CDP ৩০, বাংলা ২০, ইংরেজি ১৫, গণিত ২০ ও EVS ১৫', metaEn: 'CDP 30, Ben 20, Eng 15, Math 20 & EVS 15', act: 'data-start-mock="p12_mock_tet_01"', btn: t('btnStartNow') },
        { icon: '👮', badge: '১০০ নম্বর · -0.25', badgeEn: '100Q · -0.25', name: 'WBP ও Kolkata Police', nameEn: 'WBP & Kolkata Police', meta: 'GS, পাটিগণিত, রিজনিং ও নতুন আইন (BNS/BNSS/BSA)', metaEn: 'GS, Math, Reasoning & BNS/BNSS/BSA laws', act: 'data-start-mock="p5_mock_01"', btn: t('btnStartNow') },
        { icon: '🧠', badge: '৬০ নম্বর স্পেশাল', badgeEn: '60Q Special', name: 'রিজনিং, সাম্প্রতিক ও কম্পিউটার', nameEn: 'GI, Current & Computer', meta: 'GI ২৫ + মাইলফলক ২০ (২০২৩–২৫) + Acc/Excel ১৫', metaEn: 'GI 25 + Milestones 20 + Acc/Excel 15', act: 'data-start-mock="p14_mock_reas_ca_01"', btn: t('btnStartNow') },
        { icon: '✍️', badge: '৫০০ ভোকাব + ১২ মডেল', badgeEn: '500 Vocab + 12', name: 'ভাষা, বর্ণনামূলক ও ভোকাব', nameEn: 'Language, Writing & Vocab', meta: 'বাগধারা, বানান, এক কথায় প্রকাশ, প্রতিবেদন ও সারাংশ', metaEn: 'Idioms, Spellings, Reports, Précis & Translation', act: 'data-goto="descriptive"', btn: t('btnOpenHub') }
      ];
      examGrid.innerHTML = hubs.map(h => `
        <div class="exam-card">
          <div>
            <div class="exam-card-top">
              <span class="exam-ico">${h.icon}</span>
              <span class="badge badge-blue">${esc(isEn ? h.badgeEn : h.badge)}</span>
            </div>
            <div class="exam-name">${esc(isEn ? h.nameEn : h.name)}</div>
            <div class="exam-meta">${esc(isEn ? h.metaEn : h.meta)}</div>
          </div>
          <button type="button" class="btn btn-primary btn-sm" ${h.act}>${esc(h.btn)}</button>
        </div>
      `).join('');
    }

    const lastNoteId = UI.activeNoteId && DB.noteMap.has(UI.activeNoteId) ? UI.activeNoteId : (DB.notes[0] && DB.notes[0].id);
    document.getElementById('dashActionChips').innerHTML = `
      <button type="button" class="qa-btn" id="dashWrongBtn"><span>${isEn ? '🔁 Retest Wrong Qs' : '🔁 ভুল প্রশ্ন রি-টেস্ট'}</span><span class="badge badge-danger">${USER.wrongIds.length}</span></button>
      <button type="button" class="qa-btn" id="dashBmBtn"><span>${isEn ? '★ Bookmarked Qs' : '★ বুকমার্ক প্রশ্ন'}</span><span class="badge badge-purple">${USER.bookmarks.length}</span></button>
      <button type="button" class="qa-btn" ${lastNoteId ? `data-open-note="${esc(lastNoteId)}"` : 'data-goto="notes"'}><span>${isEn ? '📖 Read Last Chapter' : '📖 পড়া চালিয়ে যাও'}</span><span class="badge badge-green">${DB.notes.length} Ch</span></button>
      <button type="button" class="qa-btn" data-goto="qbank"><span>${isEn ? '🔍 Search Q-Bank' : '🔍 প্রশ্নব্যাংক খুঁজুন'}</span><span class="badge badge-blue">${DB.questions.length}</span></button>
    `;

    const rmHost = document.getElementById('dashRecentMocks');
    if (!USER.mockHistory.length) {
      rmHost.innerHTML = `<div style="padding:10px 12px;border-radius:10px;background:var(--surface-2);border:1px dashed var(--border);">${isEn ? 'No mock tests taken yet. Pick any exam card above to begin!' : 'এখনও কোনো মক টেস্ট দাওনি। ওপর থেকে যেকোনো একটি পরীক্ষা বেছে শুরু করো!'}</div>`;
    } else {
      rmHost.innerHTML = USER.mockHistory.slice(0, 4).map((h, idx) => `
        <div style="padding:9px 10px;border-radius:9px;background:var(--surface-2);border:1px solid var(--border);margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <div style="min-width:0;">
            <div style="font-weight:700;color:var(--text);font-size:0.86rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(h.title)}</div>
            <div style="font-size:0.76rem;color:var(--muted);">${esc(h.date)} · <strong>${h.score}/${h.total}</strong> · ${h.accuracy}%</div>
          </div>
          <button type="button" class="btn btn-outline btn-sm" data-open-history="${idx}">${isEn ? 'View' : 'দেখো'}</button>
        </div>
      `).join('');
    }

    renderDailyQuestion();
  }

  function renderDailyQuestion() {
    const host = document.getElementById('dailyQuestionHost');
    const idxEl = document.getElementById('dailyIdx');
    if (!UI.dailyPool.length) { host.innerHTML = 'প্রশ্ন লোড হচ্ছে...'; return; }
    const q = UI.dailyPool[UI.dailyIdx];
    idxEl.textContent = (UI.dailyIdx + 1) + ' / ' + UI.dailyPool.length;
    const chosen = UI.dailyAnswers[q.id];
    const isBm = USER.bookmarks.includes(q.id);
    const keys = ['A', 'B', 'C', 'D'];

    host.innerHTML = `
      <div class="q-meta">
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <span class="badge badge-blue">${esc(q.subject)}</span>
          <span class="badge badge-purple">${esc(q.topic || '')}</span>
          <span class="badge badge-warn">${esc(q.difficulty || 'Moderate')}</span>
        </div>
        <button type="button" class="btn btn-outline btn-sm" data-bm-q="${esc(q.id)}">${UI.lang === 'en' ? (isBm ? '★ Bookmarked' : '☆ Bookmark') : (isBm ? '★ বুকমার্ক করা' : '☆ বুকমার্ক')}</button>
      </div>
      ${q.passage ? `<div class="q-passage">${esc(q.passage)}</div>` : ''}
      ${getQTitleHtml(q)}
      <div class="opt-list">
        ${[0,1,2,3].map(i => {
          let cls = 'opt-btn';
          if (chosen !== undefined) {
            if (i === q.ans) cls += ' correct';
            else if (i === chosen) cls += ' wrong';
          }
          return `<button type="button" class="${cls}" data-daily-opt="${i}" data-qid="${esc(q.id)}">
            <span class="opt-key">${keys[i]}</span>
            <span>${esc(getOptText(q, i))}</span>
          </button>`;
        }).join('')}
      </div>
      ${chosen !== undefined ? `<div class="exp-box">${getExpHtml(q)}</div>` : ''}
    `;
  }

  // ===== 2. PANCHAYAT MEGA HUB =====
  function renderPanchayatHub() {
    const pMocks = DB.panchayatMocks;
    document.getElementById('panchayatMocksGrid').innerHTML = !pMocks.length
      ? '<div class="card" style="grid-column:1/-1;border-left:4px solid var(--warn);"><strong>⚠️ ডেটা প্যাক লোড হয়নি (0 প্যাক)!</strong><div style="font-size:0.88rem;color:var(--muted);margin-top:6px;">GitHub রিপোজিটরিতে <code>index.html</code>-এর পাশেই <code>packs_bundle.js</code> (৪ MB) ফাইলটি আপলোড করা হয়েছে কি না যাচাই করো, অথবা <button type="button" class="btn btn-outline btn-sm" data-goto="packs">📦 প্যাক ও ব্যাকআপ</button> থেকে JSON প্যাক ইমপোর্ট করো।</div></div>'
      : pMocks.map(m => `
      <div class="card" style="display:flex;flex-direction:column;justify-content:space-between;gap:12px;">
        <div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px;">
            <span class="badge badge-blue">WBPRMS Official Pattern</span>
            <span class="badge badge-green">${m.totalQuestions} প্রশ্ন · ${m.durationMin} মি.</span>
          </div>
          <h3 style="margin:0 0 8px;font-size:1.02rem;">${esc(m.title)}</h3>
          <div style="font-size:0.83rem;color:var(--muted);">
            ${(m.sections || []).map(s => `${s.name} (${s.count})`).join(' · ')}
          </div>
        </div>
        <button type="button" class="btn btn-primary" data-start-mock="${esc(m.id)}">${esc(t('dynStartFullMock'))}</button>
      </div>
    `).join('');

    const drills = [
      { title: 'পঞ্চায়েত আইন ও অর্থনীতি', subj: 'Panchayat', icon: '🏛️', desc: '৭৩তম সংশোধনী, ১৯৭৩ আইন, GPMS, প্রকল্প' },
      { title: 'নির্মাণ সহায়ক (Civil Engg)', subj: 'Civil Engineering', icon: '🏗️', desc: 'কনক্রিট, সার্ভেয়িং, হাইওয়ে ও IS 10500' },
      { title: 'অ্যাকাউন্টস ও ইন্টারভিউ', subj: 'Account,Interview', icon: '📒', desc: 'ডাবল এন্ট্রি, BRS, GST TDS ও DLSC' },
      { title: 'পঞ্চায়েত বাংলা ব্যাকরণ', subj: 'Bengali', icon: '✍️', desc: 'সন্ধি, সমাস, কারক, বানান ও বাগধারা' },
      { title: 'পঞ্চায়েত ইংরেজি মাস্টারি', subj: 'English', icon: '🔤', desc: 'Passage, Error, Voice, Narration, Vocab' },
      { title: 'পঞ্চায়েত পাটিগণিত স্পেশাল', subj: 'Arithmetic', icon: '🧮', desc: 'যাচাইকৃত অঙ্ক ও শর্টকাট সমাধান' },
      { title: 'কম্পিউটার, Excel ও RTI', subj: 'Computer,Office Procedure', icon: '💻', desc: 'VLOOKUP, e-Tender EMD ও RTI ২০০৫' },
      { title: 'মিশ্র ২৫-প্রশ্নের স্পিড টেস্ট', subj: 'ALL', icon: '⚡', desc: 'যেকোনো ২৫টি বাছাইকৃত প্রশ্ন (২০ মি.)' }
    ];
    document.getElementById('panchayatDrillsGrid').innerHTML = drills.map(d => `
      <div class="card" style="display:flex;flex-direction:column;justify-content:space-between;gap:10px;">
        <div>
          <div style="font-size:1.4rem;margin-bottom:4px;">${d.icon}</div>
          <div style="font-weight:800;font-size:0.95rem;margin-bottom:4px;">${esc(d.title)}</div>
          <div style="font-size:0.8rem;color:var(--muted);">${esc(d.desc)}</div>
        </div>
        <button type="button" class="btn btn-outline btn-sm" data-start-drill="${esc(d.subj)}" data-drill-title="${esc(d.title)}">${esc(t('dynStartDrill'))}</button>
      </div>
    `).join('');

    const pNotes = DB.panchayatNotes;
    document.getElementById('panchayatNotesGrid').innerHTML = pNotes.map(n => {
      const done = USER.completedNotes.includes(n.id);
      return `
        <div class="card" style="display:flex;flex-direction:column;justify-content:space-between;gap:10px;">
          <div>
            <div style="display:flex;justify-content:space-between;gap:6px;margin-bottom:6px;">
              <span class="badge badge-purple">${esc(n.subject)}</span>
              ${done ? '<span class="badge badge-green">✓ পড়া হয়েছে</span>' : `<span class="badge badge-blue">${esc(n.readTime || '২০ মি.')}</span>`}
            </div>
            <div style="font-weight:800;font-size:0.94rem;margin-bottom:4px;">${esc(n.title)}</div>
            <div style="font-size:0.8rem;color:var(--muted);">${esc(n.subtitle || '')}</div>
          </div>
          <button type="button" class="btn btn-primary btn-sm" data-open-note="${esc(n.id)}">${esc(t('dynOpenChapter'))}</button>
        </div>
      `;
    }).join('');
  }

  // ===== 3. MOCKS HUB =====
  function renderMocksHub() {
    const isEn = UI.lang === 'en';
    const examList = ['ALL', ...Array.from(new Set(DB.mocks.map(m => m.exam)))];
    if (!examList.includes(UI.mockExamFilter)) UI.mockExamFilter = 'ALL';
    const chipsEl = document.getElementById('mockExamChips');
    if (chipsEl) {
      chipsEl.innerHTML = examList.map(ex => {
        const cnt = ex === 'ALL' ? DB.mocks.length : DB.mocks.filter(m => m.exam === ex).length;
        const lbl = ex === 'ALL' ? (isEn ? `All Mocks (${cnt})` : `সকল মক (${cnt})`) : `${ex} (${cnt})`;
        return `<button type="button" class="chip ${UI.mockExamFilter === ex ? 'active' : ''}" data-mock-exam="${esc(ex)}">${esc(lbl)}</button>`;
      }).join('');
    }
    const visibleMocks = UI.mockExamFilter === 'ALL' ? DB.mocks : DB.mocks.filter(m => m.exam === UI.mockExamFilter);
    document.getElementById('allMocksGrid').innerHTML = visibleMocks.map(m => {
      const negLabel = m.negativeMarking > 0
        ? (isEn ? `-${m.negativeMarking} Neg` : `-${m.negativeMarking} নেগেটিভ`)
        : (isEn ? 'No Negative (0)' : 'নেগেটিভ নেই (0)');
      const negCls = m.negativeMarking > 0 ? 'badge-warn' : 'badge-green';
      return `
      <div class="card" style="background:var(--surface-2);display:flex;flex-direction:column;justify-content:space-between;gap:12px;">
        <div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px;">
            <span class="badge badge-blue">${esc(m.exam)}</span>
            <span class="badge badge-green">${m.totalQuestions} ${isEn ? 'Qs' : 'প্রশ্ন'} · ${m.durationMin} ${isEn ? 'min' : 'মি.'}</span>
            <span class="badge ${negCls}">${esc(negLabel)}</span>
          </div>
          <div style="font-weight:800;font-size:0.97rem;margin-bottom:6px;">${esc(m.title)}</div>
          <div style="font-size:0.81rem;color:var(--muted);">
            ${(m.sections || []).map(s => `${s.name}: ${s.count}`).join(' | ')}
          </div>
        </div>
        <button type="button" class="btn btn-primary" data-start-mock="${esc(m.id)}">${esc(t('dynStartFullMock'))}</button>
      </div>`;
    }).join('');

    const cbSubj = document.getElementById('cbSubject');
    const prevVal = cbSubj.value;
    cbSubj.innerHTML = `<option value="ALL">${isEn ? 'All Subjects' : 'সব বিষয়'} (${DB.questions.length} ${isEn ? 'Qs' : 'প্রশ্ন'})</option>` +
      DB.sortedSubjects.map(([s, c]) =>
        `<option value="${esc(s)}">${esc(s)} (${c} ${isEn ? 'Qs' : 'প্রশ্ন'})</option>`
      ).join('');
    cbSubj.value = (prevVal && (prevVal === 'ALL' || DB.subjectCounts[prevVal])) ? prevVal : 'ALL';

    document.getElementById('subjectMocksGrid').innerHTML = DB.sortedSubjects
      .map(([s, c]) => `
        <div class="card" style="background:var(--surface-2);display:flex;flex-direction:column;justify-content:space-between;gap:10px;">
          <div>
            <span class="badge badge-purple">${c} ${isEn ? 'Verified Qs' : 'যাচাইকৃত প্রশ্ন'}</span>
            <div style="font-weight:800;margin-top:6px;">${esc(s)}</div>
          </div>
          <button type="button" class="btn btn-outline btn-sm" data-start-subj-mock="${esc(s)}">▶️ ${Math.min(25, c)} ${isEn ? 'Q Mini-Mock' : 'প্রশ্নের মক দাও'}</button>
        </div>
      `).join('');
  }

  // ===== 4. FULL NOTES VAULT (21 CHAPTERS) =====
  function renderNotesView() {
    const exams = ['ALL', 'Panchayat', 'Nirman Sahayak', 'WBCS', 'Clerkship', 'TET', 'CTET', 'School SI', 'WBP', 'Misc'];
    const isEn = UI.lang === 'en';
    document.getElementById('noteExamChips').innerHTML = exams.map(ex =>
      `<button type="button" class="chip ${UI.noteExamFilter === ex ? 'active' : ''}" data-note-exam="${esc(ex)}">${ex === 'ALL' ? (isEn ? 'All Exams' : 'সকল পরীক্ষা') : esc(ex)}</button>`
    ).join('');

    const term = UI.noteSearch.trim().toLowerCase();
    const filtered = DB.notes.filter(n => {
      const okEx = UI.noteExamFilter === 'ALL' || (n.examTags || []).includes(UI.noteExamFilter);
      const okSearch = !term || (n._searchText || '').includes(term);
      return okEx && okSearch;
    });

    document.getElementById('tocCount').textContent = filtered.length;
    const tocBtnCnt = document.getElementById('tocCountBtn'); if (tocBtnCnt) tocBtnCnt.textContent = filtered.length;
    const doneCnt = USER.completedNotes.filter(id => DB.noteMap.has(id)).length;
    document.getElementById('tocDoneBadge').textContent = doneCnt + '/' + DB.notes.length + (UI.lang === 'en' ? ' Done' : ' সম্পন্ন');
    const pct = DB.notes.length ? Math.round((doneCnt / DB.notes.length) * 100) : 0;
    document.getElementById('tocProgFill').style.width = pct + '%';

    // Group by module
    const grouped = new Map();
    filtered.forEach(n => {
      const mod = n.module || 'অন্যান্য অধ্যায়';
      if (!grouped.has(mod)) grouped.set(mod, []);
      grouped.get(mod).push(n);
    });

    if (filtered.length && !filtered.some(n => n.id === UI.activeNoteId)) {
      UI.activeNoteId = filtered[0].id;
    }

    const tocHost = document.getElementById('notesTocList');
    if (!filtered.length) {
      tocHost.innerHTML = '<div style="color:var(--muted);font-size:0.86rem;padding:10px;">কোনো অধ্যায় মেলেনি।</div>';
      renderActiveNote(null);
      return;
    }

    let html = '';
    grouped.forEach((items, mod) => {
      html += `<div class="toc-mod">${esc(mod)}</div>`;
      items.forEach(n => {
        const isAct = n.id === UI.activeNoteId;
        const isDone = USER.completedNotes.includes(n.id);
        html += `<button type="button" class="toc-item ${isAct ? 'active' : ''}" data-select-note="${esc(n.id)}">
          <span>${isDone ? '✅' : '📘'}</span>
          <span>${esc(n.title)}</span>
        </button>`;
      });
    });
    tocHost.innerHTML = html;

    const curNote = filtered.find(n => n.id === UI.activeNoteId) || filtered[0];
    renderActiveNote(curNote, filtered);
  }

  function renderActiveNote(note, navList) {
    const isEn = UI.lang === 'en';
    const host = document.getElementById('noteReaderHost');
    if (!note) {
      host.innerHTML = `<div style="color:var(--muted);">${isEn ? 'Select any chapter from the list to start reading.' : 'তালিকা থেকে যেকোনো একটি অধ্যায় নির্বাচন করো।'}</div>`;
      return;
    }
    UI.activeNoteId = note.id;
    const list = (Array.isArray(navList) && navList.length) ? navList : DB.notes;
    const idx = list.findIndex(n => n.id === note.id);
    const prevNote = idx > 0 ? list[idx - 1] : null;
    const nextNote = (idx >= 0 && idx < list.length - 1) ? list[idx + 1] : null;
    const isDone = USER.completedNotes.includes(note.id);
    const keys = ['A', 'B', 'C', 'D'];

    const miniQuizHtml = (note.miniQuiz && note.miniQuiz.length) ? `
      <div style="margin-top:28px;padding-top:18px;border-top:2px solid var(--border);" class="no-print">
        <h2 style="margin:0 0 12px;color:var(--accent);">${isEn ? `✅ Chapter Self-Check Quiz (${note.miniQuiz.length} Questions)` : `✅ অধ্যায়-ভিত্তিক সেল্ফ-চেক কুইজ (${note.miniQuiz.length}টি প্রশ্ন)`}</h2>
        ${note.miniQuiz.map((mq, qi) => {
          const chosen = UI.qbAnswered[mq.id];
          return `<div class="q-card" id="mq-card-${esc(mq.id)}">
            <div class="q-meta">
              <span class="badge badge-purple">${isEn ? 'Q' : 'প্রশ্ন'} ${qi + 1} · ${esc(mq.topic || '')}</span>
              <span class="badge badge-warn">${esc(mq.difficulty || 'Hard')}</span>
            </div>
            ${getQTitleHtml(mq)}
            <div class="opt-list">
              ${[0,1,2,3].map(oi => {
                let cls = 'opt-btn';
                if (chosen !== undefined) {
                  if (oi === mq.ans) cls += ' correct';
                  else if (oi === chosen) cls += ' wrong';
                }
                return `<button type="button" class="${cls}" data-note-mq-opt="${oi}" data-qid="${esc(mq.id)}">
                  <span class="opt-key">${keys[oi]}</span>
                  <span>${esc(getOptText(mq, oi))}</span>
                </button>`;
              }).join('')}
            </div>
            ${chosen !== undefined ? `<div class="exp-box">${getExpHtml(mq)}</div>` : ''}
          </div>`;
        }).join('')}
      </div>
    ` : '';

    host.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;margin-bottom:14px;padding-bottom:12px;border-bottom:1px solid var(--border);">
        <div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px;">
            <span class="badge badge-blue">${esc(note.module || '')}</span>
            <span class="badge badge-purple">${esc(note.subject || '')}</span>
            <span class="badge badge-green">⏱️ ${esc(note.readTime || '২০ মিনিট')}</span>
          </div>
          <h1 style="margin:0 0 6px;font-size:1.38rem;line-height:1.3;">${esc(note.title)}</h1>
          <div style="font-size:0.9rem;color:var(--muted);">${esc(note.subtitle || '')}</div>
        </div>
        <div class="no-print" style="display:flex;gap:6px;flex-wrap:wrap;">
          <button type="button" class="btn btn-outline btn-sm" id="noteFontDec">A-</button>
          <button type="button" class="btn btn-outline btn-sm" id="noteFontInc">A+</button>
          <button type="button" class="btn ${isDone ? 'btn-accent' : 'btn-outline'} btn-sm" data-toggle-note-done="${esc(note.id)}">${isDone ? esc(t('dynDoneMark')) : esc(t('dynMarkDone'))}</button>
          <button type="button" class="btn btn-outline btn-sm" id="notePrintBtn">🖨️ প্রিন্ট</button>
        </div>
      </div>

      <div class="note-body" style="--note-fs:${UI.noteFontPx}px;">
        ${getCachedSafeHtml('note:' + note.id, note.content)}
      </div>

      ${miniQuizHtml}

      <div class="no-print" style="display:flex;justify-content:space-between;gap:10px;margin-top:22px;padding-top:14px;border-top:1px solid var(--border);flex-wrap:wrap;">
        ${prevNote ? `<button type="button" class="btn btn-outline btn-sm" data-select-note="${esc(prevNote.id)}">${esc(t('dynPrevChapter'))}</button>` : '<span></span>'}
        ${nextNote ? `<button type="button" class="btn btn-primary btn-sm" data-select-note="${esc(nextNote.id)}">${esc(t('dynNextChapter'))}</button>` : '<span></span>'}
      </div>
    `;
  }

  // ===== 5. QUESTION BANK (610+) =====
  function getFilteredQuestions() {
    const term = UI.qbSearch.trim().toLowerCase();
    return DB.questions.filter(q => {
      if (UI.qbSubject !== 'ALL' && q.subject !== UI.qbSubject) return false;
      if (UI.qbDiff !== 'ALL' && q.difficulty !== UI.qbDiff) return false;
      if (UI.qbMode === 'BOOKMARK' && !USER.bookmarks.includes(q.id)) return false;
      if (UI.qbMode === 'WRONG' && !USER.wrongIds.includes(q.id)) return false;
      if (term && !(q._searchText || '').includes(term)) return false;
      return true;
    });
  }

  function renderQBankView() {
    document.getElementById('qbTotalBadge').textContent = DB.questions.length;
    const chipsHost = document.getElementById('qbSubjectChips');
    const chipsSig = DB.questions.length + ':' + DB.sortedSubjects.length + ':' + UI.lang;
    if (UI.qbChipsSig !== chipsSig) {
      UI.qbChipsSig = chipsSig;
      chipsHost.innerHTML =
        `<button type="button" class="chip" data-qb-subj="ALL">${UI.lang === 'en' ? 'All Subjects' : 'সকল বিষয়'} (${DB.questions.length})</button>` +
        DB.sortedSubjects.map(([s, c]) =>
          `<button type="button" class="chip" data-qb-subj="${esc(s)}">${esc(s)} (${c})</button>`
        ).join('');
    }
    chipsHost.querySelectorAll('.chip').forEach((ch) => {
      ch.classList.toggle('active', ch.dataset.qbSubj === UI.qbSubject);
    });

    const list = getFilteredQuestions();
    document.getElementById('qbMatchInfo').textContent = UI.lang === 'en' ? (list.length + ' matched') : (list.length + 'টি প্রশ্ন মিলেছে');

    const totalPages = Math.max(1, Math.ceil(list.length / UI.qbPerPage));
    if (UI.qbPage > totalPages) UI.qbPage = totalPages;
    const start = (UI.qbPage - 1) * UI.qbPerPage;
    const slice = list.slice(start, start + UI.qbPerPage);
    const keys = ['A', 'B', 'C', 'D'];

    const host = document.getElementById('qbListHost');
    if (!slice.length) {
      host.innerHTML = '<div class="card" style="text-align:center;color:var(--muted);">এই ফিল্টারে কোনো প্রশ্ন পাওয়া যায়নি।</div>';
    } else {
      host.innerHTML = slice.map((q, idx) => {
        const chosen = UI.qbAnswered[q.id];
        const isBm = USER.bookmarks.includes(q.id);
        return `<div class="q-card">
          <div class="q-meta">
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <span class="badge badge-blue">#${start + idx + 1}</span>
              <span class="badge badge-green">${esc(q.subject)}</span>
              <span class="badge badge-purple">${esc(q.topic || '')}</span>
              <span class="badge badge-warn">${esc(q.difficulty || 'Moderate')}</span>
            </div>
            <button type="button" class="btn btn-outline btn-sm" data-bm-q="${esc(q.id)}">${UI.lang === 'en' ? (isBm ? '★ Saved' : '☆ Save') : (isBm ? '★ বুকমার্ক' : '☆ বুকমার্ক')}</button>
          </div>
          ${q.passage ? `<div class="q-passage">${esc(q.passage)}</div>` : ''}
          ${getQTitleHtml(q)}
          <div class="opt-list">
            ${[0,1,2,3].map(oi => {
              let cls = 'opt-btn';
              if (chosen !== undefined) {
                if (oi === q.ans) cls += ' correct';
                else if (oi === chosen) cls += ' wrong';
              }
              return `<button type="button" class="${cls}" data-qb-opt="${oi}" data-qid="${esc(q.id)}">
                <span class="opt-key">${keys[oi]}</span>
                <span>${esc(getOptText(q, oi))}</span>
              </button>`;
            }).join('')}
          </div>
          ${chosen !== undefined ? `<div class="exp-box">${getExpHtml(q)}</div>` : ''}
        </div>`;
      }).join('');
    }

    document.getElementById('qbPager').innerHTML = totalPages > 1 ? `
      <button type="button" class="btn btn-outline btn-sm" id="qbPrevPage" ${UI.qbPage <= 1 ? 'disabled' : ''}>${UI.lang === 'en' ? '◀ Prev Page' : '◀ পূর্ববর্তী পাতা'}</button>
      <span class="badge badge-blue">${UI.lang === 'en' ? 'Page' : 'পাতা'} ${UI.qbPage} / ${totalPages}</span>
      <button type="button" class="btn btn-outline btn-sm" id="qbNextPage" ${UI.qbPage >= totalPages ? 'disabled' : ''}>${UI.lang === 'en' ? 'Next Page ▶' : 'পরবর্তী পাতা ▶'}</button>
    ` : '';
  }

  // ===== 6. DESCRIPTIVE & 500 VOCABULARY HUB =====
  function renderDescriptiveView() {
    const cats = ['ALL', ...new Set(DB.descriptive.map(d => d.category))];
    document.getElementById('descCatChips').innerHTML = cats.map(c =>
      `<button type="button" class="chip ${UI.descCat === c ? 'active' : ''}" data-desc-cat="${esc(c)}">${c === 'ALL' ? 'সকল বিভাগ (' + DB.descriptive.length + ')' : esc(c)}</button>`
    ).join('');

    const items = DB.descriptive.filter(d => UI.descCat === 'ALL' || d.category === UI.descCat);
    document.querySelectorAll('[data-dtab]').forEach(b => {
      const act = b.dataset.dtab === UI.descTab;
      b.classList.toggle('active', act);
      b.setAttribute('aria-selected', act ? 'true' : 'false');
    });
    document.getElementById('descModelsPanel').style.display = UI.descTab === 'models' ? 'block' : 'none';
    document.getElementById('vocabVaultPanel').style.display = UI.descTab === 'vocab' ? 'block' : 'none';
    if (UI.descTab === 'vocab') {
      renderVocabTable();
      return;
    }
    document.getElementById('descModelsList').innerHTML = items.map(d => `
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;margin-bottom:8px;">
          <div>
            <span class="badge badge-blue">${esc(d.category)}</span>
            <span class="badge badge-green">${esc(d.wordCount || '')}</span>
            <h3 style="margin:6px 0 0;font-size:1.06rem;">${esc(d.title)}</h3>
          </div>
          <button type="button" class="btn btn-outline btn-sm" data-copy-desc="${esc(d.id)}">${UI.lang === 'en' ? '📋 Copy' : '📋 কপি করো'}</button>
        </div>
        <div style="background:var(--surface-2);padding:11px 13px;border-radius:9px;border-left:4px solid var(--warn);font-size:0.9rem;margin-bottom:12px;white-space:pre-line;">
          <strong>${UI.lang === 'en' ? 'Prompt / Question:' : 'প্রশ্ন / নির্দেশনা:'}</strong> ${esc(d.prompt)}
        </div>
        <div style="white-space:pre-line;font-size:0.94rem;line-height:1.72;">${getCachedSafeHtml('desc:' + d.id, d.modelAnswer)}</div>
      </div>
    `).join('');
  }

  function renderVocabTable() {
    const cat = document.getElementById('vocabCat').value;
    const term = document.getElementById('vocabSearch').value.trim().toLowerCase();
    const list = DB.vocabVault[cat] || [];
    const sIdx = DB.vocabSearchIndex[cat] || [];
    const filtered = term ? list.filter((_, i) => (sIdx[i] || '').includes(term)) : list;
    document.getElementById('vocabCountBadge').textContent = filtered.length + ' টি';

    let html = '<table class="data-table"><thead>';
    if (cat === 'engSynAnt') {
      html += '<tr><th>#</th><th>Word</th><th>বাংলা অর্থ</th><th>Synonyms (সমার্থক)</th><th>Antonyms (বিপরীত)</th></tr></thead><tbody>';
      filtered.forEach((r, i) => {
        html += `<tr><td>${i+1}</td><td><strong>${esc(r.word)}</strong></td><td>${esc(r.bn)}</td><td style="color:var(--accent);font-weight:600;">${esc(r.syn)}</td><td style="color:var(--danger);font-weight:600;">${esc(r.ant)}</td></tr>`;
      });
    } else if (cat === 'engOneWord') {
      html += '<tr><th>#</th><th>One-Word Term</th><th>English Definition</th><th>বাংলা অর্থ</th></tr></thead><tbody>';
      filtered.forEach((r, i) => {
        html += `<tr><td>${i+1}</td><td><strong>${esc(r.term)}</strong></td><td>${esc(r.defEn)}</td><td>${esc(r.bn)}</td></tr>`;
      });
    } else if (cat === 'engIdiomsPhrasal') {
      html += '<tr><th>#</th><th>Idiom / Phrasal Verb</th><th>Meaning (English)</th><th>বাংলা অর্থ</th></tr></thead><tbody>';
      filtered.forEach((r, i) => {
        html += `<tr><td>${i+1}</td><td><strong>${esc(r.expr)}</strong></td><td>${esc(r.defEn)}</td><td>${esc(r.bn)}</td></tr>`;
      });
    } else if (cat === 'benBagdhara') {
      html += '<tr><th>#</th><th>বাগধারা</th><th>সঠিক অর্থ</th></tr></thead><tbody>';
      filtered.forEach((r, i) => {
        html += `<tr><td>${i+1}</td><td><strong>${esc(r.idiom)}</strong></td><td>${esc(r.meaning)}</td></tr>`;
      });
    } else if (cat === 'benEkKothay') {
      html += '<tr><th>#</th><th>বাক্যাংশ</th><th>এক কথায় প্রকাশ</th></tr></thead><tbody>';
      filtered.forEach((r, i) => {
        html += `<tr><td>${i+1}</td><td>${esc(r.phrase)}</td><td><strong style="color:var(--primary);">${esc(r.oneWord)}</strong></td></tr>`;
      });
    } else if (cat === 'benSpelling') {
      html += '<tr><th>#</th><th>প্রচলিত অশুদ্ধ রূপ</th><th>প্রমিত শুদ্ধ বানান</th><th>নিয়ম / ব্যাখ্যা</th></tr></thead><tbody>';
      filtered.forEach((r, i) => {
        html += `<tr><td>${i+1}</td><td style="color:var(--danger);">${esc(r.wrong)}</td><td style="color:var(--accent);font-weight:800;">${esc(r.correct)}</td><td>${esc(r.rule)}</td></tr>`;
      });
    } else {
      html += '<tr><th>#</th><th>মূল শব্দ</th><th>সঠিক বিপরীত শব্দ</th></tr></thead><tbody>';
      filtered.forEach((r, i) => {
        html += `<tr><td>${i+1}</td><td><strong>${esc(r.word)}</strong></td><td style="color:var(--primary);font-weight:700;">${esc(r.antonym)}</td></tr>`;
      });
    }
    html += '</tbody></table>';
    document.getElementById('vocabTableHost').innerHTML = filtered.length
      ? html
      : '<div style="padding:18px;text-align:center;color:var(--muted);font-size:0.9rem;">এই অনুসন্ধানে কোনো ভোকাবুলারি বা বাগধারা মেলেনি।</div>';
  }

  // ===== 7. SYLLABUS TRACKER =====
  function renderSyllabusView() {
    const names = Object.keys(SYLLABUS_DATA);
    document.getElementById('sylExamChips').innerHTML = names.map(ex => {
      const total = SYLLABUS_DATA[ex].topics.length;
      const done = SYLLABUS_DATA[ex].topics.filter((_, i) => USER.syllabusDone.includes(ex + '::' + i)).length;
      const pct = Math.round((done / total) * 100);
      return `<button type="button" class="chip ${UI.sylExam === ex ? 'active' : ''}" data-syl-exam="${esc(ex)}">${esc(ex)} (${pct}%)</button>`;
    }).join('');

    const info = SYLLABUS_DATA[UI.sylExam];
    const doneCount = info.topics.filter((_, i) => USER.syllabusDone.includes(UI.sylExam + '::' + i)).length;
    const pct = Math.round((doneCount / info.topics.length) * 100);

    document.getElementById('syllabusDetailHost').innerHTML = `
      <div class="card">
        <div class="card-title">
          <span>${esc(UI.sylExam)}</span>
          <span class="badge badge-green">${doneCount} / ${info.topics.length} টপিক সম্পন্ন (${pct}%)</span>
        </div>
        <div style="font-size:0.88rem;color:var(--muted);margin-bottom:10px;"><strong>পরীক্ষার কাঠামো:</strong> ${esc(info.pattern)}</div>
        <div class="prog-track" style="margin-bottom:16px;"><div class="prog-fill" style="width:${pct}%"></div></div>
        <div style="display:flex;flex-direction:column;gap:9px;">
          ${info.topics.map((t, i) => {
            const key = UI.sylExam + '::' + i;
            const chk = USER.syllabusDone.includes(key);
            return `<label style="display:flex;align-items:flex-start;gap:10px;padding:11px 13px;border-radius:10px;border:1px solid var(--border);background:var(--surface-2);cursor:pointer;${chk ? 'opacity:0.75;text-decoration:line-through;' : ''}">
              <input type="checkbox" data-syl-key="${esc(key)}" ${chk ? 'checked' : ''} style="margin-top:3px;" />
              <span style="font-weight:600;">${esc(t)}</span>
            </label>`;
          }).join('')}
        </div>
      </div>
    `;
  }

  // ===== 8. PROGRESS & ANALYTICS =====
  function renderProgressView() {
    const subjStats = {};
    USER.mockHistory.forEach(h => {
      (h.sectionStats || []).forEach(st => {
        if (!subjStats[st.name]) subjStats[st.name] = { correct: 0, attempted: 0 };
        subjStats[st.name].correct += st.correct;
        subjStats[st.name].attempted += st.attempted;
      });
    });

    const barHost = document.getElementById('progSubjectBars');
    const entries = Object.entries(subjStats);
    if (!entries.length) {
      barHost.innerHTML = '<div style="color:var(--muted);font-size:0.9rem;">কমপক্ষে ১টি মক টেস্ট সাবমিট করলে এখানে বিষয়ভিত্তিক সঠিকতার গ্রাফ দেখা যাবে।</div>';
    } else {
      barHost.innerHTML = entries.map(([name, st]) => {
        const pct = st.attempted ? Math.round((st.correct / st.attempted) * 100) : 0;
        return `<div style="margin-bottom:12px;">
          <div style="display:flex;justify-content:space-between;font-size:0.88rem;font-weight:700;margin-bottom:4px;">
            <span>${esc(name)}</span><span>${st.correct}/${st.attempted} (${pct}%)</span>
          </div>
          <div class="prog-track"><div class="prog-fill" style="width:${pct}%"></div></div>
        </div>`;
      }).join('');
    }

    const totalMocks = USER.mockHistory.length;
    const bestScore = totalMocks ? Math.max(...USER.mockHistory.map(h => h.pct || 0)) : 0;
    document.getElementById('progSummaryBox').innerHTML = `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        <div class="kpi-card"><div class="kpi-val">${totalMocks}</div><div class="kpi-lbl">${UI.lang === 'en' ? 'Total Mocks' : 'মোট মক টেস্ট'}</div></div>
        <div class="kpi-card"><div class="kpi-val">${bestScore}%</div><div class="kpi-lbl">${UI.lang === 'en' ? 'Best Score (%)' : 'সর্বোচ্চ স্কোর (%)'}</div></div>
        <div class="kpi-card"><div class="kpi-val">${USER.bookmarks.length}</div><div class="kpi-lbl">${UI.lang === 'en' ? 'Bookmarked Qs' : 'বুকমার্ক প্রশ্ন'}</div></div>
        <div class="kpi-card"><div class="kpi-val" style="color:var(--danger);">${USER.wrongIds.length}</div><div class="kpi-lbl">${UI.lang === 'en' ? 'Wrong Qs (Retest)' : 'ভুল প্রশ্ন (রি-টেস্ট)'}</div></div>
      </div>
    `;

    const histHost = document.getElementById('progHistoryHost');
    if (!totalMocks) {
      histHost.innerHTML = '<div style="color:var(--muted);padding:10px;">কোনো মক টেস্টের ইতিহাস নেই।</div>';
    } else {
      histHost.innerHTML = `<table class="data-table">
        <thead><tr><th>তারিখ</th><th>মক টেস্ট</th><th>স্কোর</th><th>সঠিক / ভুল</th><th>সঠিকতা</th><th>বিশ্লেষণ</th></tr></thead>
        <tbody>
          ${USER.mockHistory.map((h, i) => `
            <tr>
              <td>${esc(h.date)}</td>
              <td><strong>${esc(h.title)}</strong></td>
              <td><strong>${h.score} / ${h.total}</strong> (${h.pct}%)</td>
              <td><span style="color:var(--accent);font-weight:700;">${h.correct}</span> / <span style="color:var(--danger);font-weight:700;">${h.wrong}</span></td>
              <td>${h.accuracy}%</td>
              <td><button type="button" class="btn btn-outline btn-sm" data-open-history="${i}">বিস্তারিত</button></td>
            </tr>
          `).join('')}
        </tbody>
      </table>`;
    }
  }

  // ===== 9. PACKS & DIAGNOSTICS =====
  function renderPacksView() {
    const totalVocab = Object.values(DB.vocabVault).reduce((a, b) => a + b.length, 0);
    const totalNoteChars = DB.notes.reduce((a, n) => a + (n.content || '').length, 0);

    document.getElementById('diagBox').innerHTML = `
      <ul style="margin:0;padding-left:18px;line-height:1.8;">
        <li><strong>ডেটা লোড মাধ্যম:</strong> <span class="badge badge-green">${esc(DB.loadSource)}</span></li>
        <li><strong>মোট লোডকৃত প্যাক:</strong> ${DB.packs.length}টি</li>
        <li><strong>ইউনিক প্রশ্ন (০% ডুপ্লিকেট):</strong> ${DB.questions.length}টি</li>
        <li><strong>টেক্সটবুক নোটস অধ্যায়:</strong> ${DB.notes.length}টি (${totalNoteChars.toLocaleString('bn-IN')} অক্ষর)</li>
        <li><strong>ফুল-মার্ক CBT মক:</strong> ${DB.mocks.length}টি সেট</li>
        <li><strong>বর্ণনামূলক ও ভোকাবুলারি:</strong> ${DB.descriptive.length} মডেল + ${totalVocab} এন্ট্রি</li>
      </ul>
    `;

    document.getElementById('packsTableHost').innerHTML = `<table class="data-table">
      <thead><tr><th>#</th><th>প্যাক আইডি</th><th>বিবরণ</th><th>নোটস</th><th>ফুল মক</th><th>প্রশ্ন</th><th>ভোকাব/বর্ণনামূলক</th></tr></thead>
      <tbody>
        ${DB.packs.map((p, i) => `
          <tr>
            <td>${i + 1}</td>
            <td><code>${esc(p.packId)}</code></td>
            <td><strong>${esc(p.packTitle)}</strong></td>
            <td>${p.notesCount}</td>
            <td>${p.mocksCount}</td>
            <td><strong>${p.questionsCount}</strong></td>
            <td>${p.vocabCount + p.descCount}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>`;
  }

  // ===== FULL-SCREEN CBT MOCK ENGINE =====
  function startMockById(mockId) {
    const m = DB.mocks.find(x => x.id === mockId);
    if (!m) { toast('মক টেস্ট পাওয়া যায়নি!'); return; }
    const qs = (m.questionIds || []).map(id => DB.qMap.get(id)).filter(Boolean);
    if (!qs.length) { toast('এই মকে কোনো প্রশ্ন নেই!'); return; }
    launchCBT({
      id: m.id,
      title: m.title,
      durationMin: m.durationMin || 90,
      neg: m.negativeMarking != null ? m.negativeMarking : 0.25,
      questions: qs
    });
  }

  function launchCBT(config) {
    if (!config || !Array.isArray(config.questions) || !config.questions.length) {
      toast('⚠️ কোনো প্রশ্ন লোড হয়নি! GitHub-এ packs_bundle.js ফাইলটি আপলোড হয়েছে কি না যাচাই করো।');
      return;
    }
    if (CBT && CBT.timerId) clearInterval(CBT.timerId);
    const sections = [];
    const secMap = new Map();
    config.questions.forEach((q, idx) => {
      const s = q.subject || 'General';
      if (!secMap.has(s)) {
        secMap.set(s, { name: s, startIdx: idx, count: 0 });
        sections.push(secMap.get(s));
      }
      secMap.get(s).count++;
    });

    const initCur = typeof config.cur === 'number' ? Math.min(config.cur, Math.max(0, config.questions.length - 1)) : 0;
    const initSec = typeof config.secLeft === 'number' ? Math.max(10, config.secLeft) : Math.max(60, Math.round(config.durationMin * 60));
    CBT = {
      id: config.id,
      title: config.title,
      neg: config.neg,
      questions: config.questions,
      sections: sections,
      cur: initCur,
      answers: config.answers ? Object.assign({}, config.answers) : {},
      marked: new Set(Array.isArray(config.marked) ? config.marked : []),
      visited: new Set(Array.isArray(config.visited) ? config.visited : [initCur]),
      secLeft: initSec,
      timerId: null
    };

    document.getElementById('cbtTitle').textContent = CBT.title;
    document.getElementById('cbtSubInfo').textContent = UI.lang === 'en' ? `Total: ${CBT.questions.length} Qs · ${CBT.neg > 0 ? 'Negative: -' + CBT.neg : 'No Negative'}` : `মোট প্রশ্ন: ${CBT.questions.length} · ${CBT.neg > 0 ? 'নেগেটিভ: -' + CBT.neg : 'নেগেটিভ নেই'}`;
    document.getElementById('cbtOverlay').classList.add('active');
    syncBodyOverlayLock();
    CBT._lastCur = -1;
    saveCBTSession();
    renderCBT();

    CBT.timerId = setInterval(() => {
      if (!CBT) return;
      CBT.secLeft--;
      updateCBTTimer();
      if (CBT.secLeft % 5 === 0) saveCBTSession();
      if (CBT.secLeft <= 0) {
        clearInterval(CBT.timerId);
        submitCBTExam();
      }
    }, 1000);
    updateCBTTimer();
  }

  function saveCBTSession() {
    if (!CBT) return;
    try {
      const snap = {
        id: CBT.id,
        title: CBT.title,
        neg: CBT.neg,
        questionIds: CBT.questions.map(q => q.id),
        cur: CBT.cur,
        answers: CBT.answers,
        marked: Array.from(CBT.marked),
        visited: Array.from(CBT.visited),
        secLeft: CBT.secLeft,
        savedAt: Date.now()
      };
      sessionStorage.setItem(ACTIVE_CBT_KEY, JSON.stringify(snap));
    } catch (e) {}
  }

  function clearCBTSession() {
    try { sessionStorage.removeItem(ACTIVE_CBT_KEY); } catch (e) {}
  }

  function tryRestoreCBTSession() {
    try {
      const raw = sessionStorage.getItem(ACTIVE_CBT_KEY);
      if (!raw) return;
      const snap = stripUnsafeKeys(JSON.parse(raw));
      if (!snap || !Array.isArray(snap.questionIds) || !snap.questionIds.length || snap.secLeft <= 10) {
        clearCBTSession();
        return;
      }
      const qs = snap.questionIds.map(id => DB.qMap.get(id)).filter(Boolean);
      if (!qs.length) { clearCBTSession(); return; }
      const ansCount = Object.keys(snap.answers || {}).length;
      if (confirm(`অসম্পূর্ণ মক টেস্ট পাওয়া গেছে: "${snap.title}" (${ansCount}/${qs.length}টি উত্তর দেওয়া আছে)। যেখান থেকে ছেড়েছিলে সেখান থেকেই চালিয়ে যেতে চাও?`)) {
        launchCBT({
          id: snap.id,
          title: snap.title,
          neg: typeof snap.neg === 'number' ? snap.neg : 0.25,
          durationMin: Math.ceil(snap.secLeft / 60),
          secLeft: snap.secLeft,
          cur: snap.cur || 0,
          answers: snap.answers || {},
          marked: snap.marked || [],
          visited: snap.visited || [0],
          questions: qs
        });
      } else {
        clearCBTSession();
      }
    } catch (e) {
      clearCBTSession();
    }
  }

  function updateCBTTimer() {
    if (!CBT) return;
    const m = Math.floor(CBT.secLeft / 60);
    const s = CBT.secLeft % 60;
    document.getElementById('cbtTimer').textContent = String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }

  function renderCBT() {
    if (!CBT || !CBT.questions.length) return;
    if (CBT.cur < 0 || CBT.cur >= CBT.questions.length) CBT.cur = 0;
    const q = CBT.questions[CBT.cur];
    if (!q) return;
    CBT.visited.add(CBT.cur);
    const keys = ['A', 'B', 'C', 'D'];

    const isEn = UI.lang === 'en';
    // Section tabs + keep active section scrolled into view on mobile
    const secBar = document.getElementById('cbtSecBar');
    secBar.innerHTML = CBT.sections.map(s => {
      const isCur = q.subject === s.name;
      return `<button type="button" class="sec-pill ${isCur ? 'active' : ''}" data-cbt-jump="${s.startIdx}">${esc(s.name)} (${s.count})</button>`;
    }).join('');
    const activePill = secBar.querySelector('.sec-pill.active');
    if (activePill && activePill.scrollIntoView) {
      activePill.scrollIntoView({ behavior: 'auto', inline: 'center', block: 'nearest' });
    }

    // Footer button states (Prev disabled on Q1, Next -> Submit on last Q, Mark visual toggle)
    const isMarked = CBT.marked.has(CBT.cur);
    const prevBtn = document.getElementById('cbtPrevBtn');
    const nextBtn = document.getElementById('cbtSaveNextBtn');
    const markBtn = document.getElementById('cbtMarkBtn');
    if (prevBtn) prevBtn.disabled = CBT.cur === 0;
    if (nextBtn) {
      const isLast = CBT.cur >= CBT.questions.length - 1;
      nextBtn.textContent = isLast ? (isEn ? 'Submit ✓' : 'সাবমিট ✓') : (isEn ? 'Next ▶' : 'পরবর্তী ▶');
      nextBtn.classList.toggle('btn-accent', isLast);
      nextBtn.classList.toggle('btn-primary', !isLast);
    }
    if (markBtn) {
      markBtn.classList.toggle('is-marked', isMarked);
      markBtn.textContent = isMarked ? (isEn ? '🔖 Marked' : '🔖 মার্ক করা') : (isEn ? '🔖 Review' : '🔖 রিভিউ');
    }

    // Question body
    const chosen = CBT.answers[q.id];
    document.getElementById('cbtSubInfo').textContent = isEn ? `Q ${CBT.cur + 1}/${CBT.questions.length} · ${CBT.neg > 0 ? 'Negative: -' + CBT.neg : 'No Negative'}` : `প্রশ্ন ${CBT.cur + 1}/${CBT.questions.length} · ${CBT.neg > 0 ? 'নেগেটিভ: -' + CBT.neg : 'নেগেটিভ নেই'}`;
    const cbtMainEl = document.getElementById('cbtMainArea');
    const questionChanged = CBT._lastCur !== CBT.cur;
    CBT._lastCur = CBT.cur;
    if (questionChanged) cbtMainEl.scrollTop = 0;
    cbtMainEl.innerHTML = `
      <div class="q-meta">
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <span class="badge badge-blue">${isEn ? 'Q' : 'প্রশ্ন'} ${CBT.cur + 1} / ${CBT.questions.length}</span>
          <span class="badge badge-green">${esc(q.subject)}</span>
          <span class="badge badge-purple">${esc(q.topic || '')}</span>
          ${isMarked ? `<span class="badge badge-warn">${isEn ? '🔖 Marked for Review' : '🔖 রিভিউ মার্ক'}</span>` : ''}
        </div>
        <span style="font-size:0.8rem;color:var(--muted);">+1 / ${CBT.neg > 0 ? '-' + CBT.neg : '0'}</span>
      </div>
      ${q.passage ? `<div class="q-passage">${esc(q.passage)}</div>` : ''}
      ${getQTitleHtml(q)}
      <div class="opt-list">
        ${[0,1,2,3].map(oi => `
          <button type="button" class="opt-btn ${chosen === oi ? 'selected' : ''}" data-cbt-opt="${oi}">
            <span class="opt-key">${keys[oi]}</span>
            <span>${esc(getOptText(q, oi))}</span>
          </button>
        `).join('')}
      </div>
    `;

    renderCBTPalette();
  }

  function renderCBTPalette() {
    if (!CBT) return;
    let cAns = 0, cNotAns = 0, cRev = 0, cAnsRev = 0, cUnvis = 0;
    const palHtml = CBT.questions.map((item, idx) => {
      const hasA = CBT.answers[item.id] !== undefined;
      const isM = CBT.marked.has(idx);
      const isV = CBT.visited.has(idx);
      let stCls = '';
      if (hasA && isM) { stCls = 'st-ansrev'; cAnsRev++; }
      else if (hasA) { stCls = 'st-ans'; cAns++; }
      else if (isM) { stCls = 'st-rev'; cRev++; }
      else if (isV) { stCls = 'st-notans'; cNotAns++; }
      else { cUnvis++; }
      return `<button type="button" class="pal-btn ${stCls} ${idx === CBT.cur ? 'cur' : ''}" data-cbt-jump="${idx}">${idx + 1}</button>`;
    }).join('');

    document.getElementById('cbtPalLegend').innerHTML = `
      <div><span class="badge badge-green">${esc(t('dynAnsLbl'))}: ${cAns + cAnsRev}</span></div>
      <div><span class="badge badge-danger">${esc(t('dynUnansLbl'))}: ${cNotAns}</span></div>
      <div><span class="badge badge-purple">${esc(t('dynRevLbl'))}: ${cRev + cAnsRev}</span></div>
      <div><span class="badge badge-blue">${esc(t('dynUnvisLbl'))}: ${cUnvis}</span></div>
    `;
    document.getElementById('cbtPalGrid').innerHTML = palHtml;
  }

  function updateCBTOptionVisuals() {
    if (!CBT) return;
    const q = CBT.questions[CBT.cur];
    const chosen = CBT.answers[q.id];
    document.querySelectorAll('#cbtMainArea [data-cbt-opt]').forEach((btn) => {
      btn.classList.toggle('selected', parseInt(btn.dataset.cbtOpt, 10) === chosen);
    });
    renderCBTPalette();
  }

  function openSubmitConfirm() {
    if (!CBT) return;
    const total = CBT.questions.length;
    const ansCnt = Object.keys(CBT.answers).length;
    document.getElementById('submitSummary').innerHTML = `
      <p style="margin:0 0 8px;">${esc(t('dynTotalQs'))}: <strong>${total}</strong></p>
      <p style="margin:0 0 8px;color:var(--accent);">${esc(t('dynAnswered'))}: <strong>${ansCnt}</strong></p>
      <p style="margin:0;color:var(--danger);">${esc(t('dynRemaining'))}: <strong>${total - ansCnt}</strong></p>
    `;
    document.getElementById('submitModal').classList.add('open');
    syncBodyOverlayLock();
  }

  function submitCBTExam() {
    if (!CBT) return;
    clearInterval(CBT.timerId);
    closeCBTPalette();
    document.getElementById('submitModal').classList.remove('open');
    document.getElementById('cbtOverlay').classList.remove('active');
    syncBodyOverlayLock();

    let correct = 0, wrong = 0, unattempted = 0;
    const secMap = new Map();
    const wrongIdsNow = [];

    CBT.questions.forEach(q => {
      if (!secMap.has(q.subject)) secMap.set(q.subject, { name: q.subject, total: 0, attempted: 0, correct: 0, wrong: 0 });
      const st = secMap.get(q.subject);
      st.total++;

      if (!USER.seenIds.includes(q.id)) USER.seenIds.push(q.id);
      const ans = CBT.answers[q.id];
      if (ans === undefined) {
        unattempted++;
      } else {
        st.attempted++;
        if (ans === q.ans) {
          correct++; st.correct++;
          USER.wrongIds = USER.wrongIds.filter(id => id !== q.id);
        } else {
          wrong++; st.wrong++;
          wrongIdsNow.push(q.id);
          if (!USER.wrongIds.includes(q.id)) USER.wrongIds.push(q.id);
        }
      }
    });

    const total = CBT.questions.length;
    const rawScore = correct - (wrong * CBT.neg);
    const score = Math.round(rawScore * 100) / 100;
    const attempted = correct + wrong;
    const accuracy = attempted ? Math.round((correct / attempted) * 100) : 0;
    const pct = Math.max(0, Math.round((score / total) * 100));

    const record = {
      id: CBT.id,
      title: CBT.title,
      date: new Date().toLocaleDateString('bn-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
      total, correct, wrong, unattempted, score, accuracy, pct, neg: CBT.neg,
      sectionStats: Array.from(secMap.values()),
      questionIds: CBT.questions.map(q => q.id),
      answers: Object.assign({}, CBT.answers),
      wrongIds: wrongIdsNow
    };

    USER.mockHistory.unshift(record);
    if (USER.mockHistory.length > 40) USER.mockHistory.pop();
    saveUserState();
    clearCBTSession();
    CBT = null;
    showResultScreen(record);
  }

  let ACTIVE_RESULT = null;
  function buildResultQuestionsHtml(rec, filterMode) {
    const qs = rec.questionIds.map(id => DB.qMap.get(id)).filter(Boolean);
    const filteredQs = qs.filter(q => {
      const a = rec.answers[q.id];
      if (filterMode === 'WRONG') return a !== undefined && a !== q.ans;
      if (filterMode === 'CORRECT') return a === q.ans;
      if (filterMode === 'SKIP') return a === undefined;
      return true;
    });
    const keys = ['A', 'B', 'C', 'D'];
    if (!filteredQs.length) {
      return '<div class="card" style="text-align:center;color:var(--muted);">এই বিভাগে কোনো প্রশ্ন নেই!</div>';
    }
    return filteredQs.map((q) => {
      const a = rec.answers[q.id];
      const statusBadge = a === undefined
        ? '<span class="badge badge-blue">উত্তরহীন</span>'
        : (a === q.ans ? '<span class="badge badge-green">✓ সঠিক</span>' : '<span class="badge badge-danger">✕ ভুল</span>');
      return `<div class="q-card">
        <div class="q-meta">
          <div><span class="badge badge-purple">${esc(q.subject)} · ${esc(q.topic || '')}</span> ${statusBadge}</div>
          <span style="font-size:0.8rem;color:var(--muted);">সঠিক উত্তর: <strong>${keys[q.ans]}</strong></span>
        </div>
        ${q.passage ? `<div class="q-passage">${esc(q.passage)}</div>` : ''}
        ${getQTitleHtml(q)}
        <div class="opt-list">
          ${[0,1,2,3].map(oi => {
            let cls = 'opt-btn';
            if (oi === q.ans) cls += ' correct';
            else if (oi === a) cls += ' wrong';
            return `<div class="${cls}" style="cursor:default;"><span class="opt-key">${keys[oi]}</span><span>${esc(getOptText(q, oi))}</span></div>`;
          }).join('')}
        </div>
        <div class="exp-box">${getExpHtml(q)}</div>
      </div>`;
    }).join('');
  }

  function showResultScreen(rec, filterMode = 'ALL') {
    ACTIVE_RESULT = rec;
    UI.resFilter = filterMode;
    document.getElementById('resHeaderTitle').textContent = '📊 ফলাফল: ' + rec.title;
    document.getElementById('resRetestWrongBtn').style.display = (rec.wrongIds && rec.wrongIds.length) ? 'inline-flex' : 'none';

    const urCut = Math.round(rec.total * 0.72);
    const obcCut = Math.round(rec.total * 0.65);
    const scCut = Math.round(rec.total * 0.58);
    const stCut = Math.round(rec.total * 0.48);
    const qsCount = rec.questionIds.filter(id => DB.qMap.has(id)).length;

    document.getElementById('resBody').innerHTML = `
      <div class="grid-4" style="margin-bottom:16px;">
        <div class="kpi-card"><div class="kpi-val">${rec.score} / ${rec.total}</div><div class="kpi-lbl">${esc(t('dynFinalScore'))} (${rec.pct}%)</div></div>
        <div class="kpi-card"><div class="kpi-val" style="color:var(--accent);">${rec.correct}</div><div class="kpi-lbl">${esc(t('dynCorrectAns'))} (+${rec.correct})</div></div>
        <div class="kpi-card"><div class="kpi-val" style="color:var(--danger);">${rec.wrong}</div><div class="kpi-lbl">${esc(t('dynWrongAns'))} (-${(rec.wrong * rec.neg).toFixed(2)})</div></div>
        <div class="kpi-card"><div class="kpi-val" style="color:var(--purple);">${rec.accuracy}%</div><div class="kpi-lbl">${esc(t('dynAccuracy'))} · ${esc(t('dynSkipped'))} ${rec.unattempted}</div></div>
      </div>

      <div class="grid-2" style="margin-bottom:16px;">
        <div class="card">
          <h3 class="card-title">📑 বিভাগভিত্তিক পারফরম্যান্স</h3>
          <div class="table-wrap"><table class="data-table">
            <thead><tr><th>বিভাগ</th><th>মোট</th><th>সঠিক</th><th>ভুল</th><th>সঠিকতা</th></tr></thead>
            <tbody>
              ${rec.sectionStats.map(s => {
                const a = s.attempted ? Math.round((s.correct / s.attempted) * 100) : 0;
                return `<tr><td><strong>${esc(s.name)}</strong></td><td>${s.total}</td><td style="color:var(--accent);font-weight:700;">${s.correct}</td><td style="color:var(--danger);font-weight:700;">${s.wrong}</td><td>${a}%</td></tr>`;
              }).join('')}
            </tbody>
          </table></div>
        </div>
        <div class="card">
          <h3 class="card-title">🎯 সম্ভাব্য কাট-অফ তুলনা (Benchmark)</h3>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:0.9rem;">
            <div style="padding:10px;border-radius:10px;background:var(--surface-2);border:1px solid var(--border);">UR (General): <strong>${urCut}+</strong> ${rec.score >= urCut ? '✅' : '⚠️'}</div>
            <div style="padding:10px;border-radius:10px;background:var(--surface-2);border:1px solid var(--border);">OBC-A / B: <strong>${obcCut}+</strong> ${rec.score >= obcCut ? '✅' : '⚠️'}</div>
            <div style="padding:10px;border-radius:10px;background:var(--surface-2);border:1px solid var(--border);">SC: <strong>${scCut}+</strong> ${rec.score >= scCut ? '✅' : '⚠️'}</div>
            <div style="padding:10px;border-radius:10px;background:var(--surface-2);border:1px solid var(--border);">ST: <strong>${stCut}+</strong> ${rec.score >= stCut ? '✅' : '⚠️'}</div>
          </div>
        </div>
      </div>

      <div class="chip-row no-print" id="resFilterRow">
        <button type="button" class="chip ${filterMode === 'ALL' ? 'active' : ''}" data-res-filter="ALL">${esc(t('dynAllQs'))} (${qsCount})</button>
        <button type="button" class="chip ${filterMode === 'WRONG' ? 'active' : ''}" data-res-filter="WRONG">${esc(t('dynWrongOnly'))} (${rec.wrong})</button>
        <button type="button" class="chip ${filterMode === 'SKIP' ? 'active' : ''}" data-res-filter="SKIP">${esc(t('dynSkipOnly'))} (${rec.unattempted})</button>
        <button type="button" class="chip ${filterMode === 'CORRECT' ? 'active' : ''}" data-res-filter="CORRECT">${esc(t('dynCorrectOnly'))} (${rec.correct})</button>
      </div>

      <div id="resQuestionsHost">${buildResultQuestionsHtml(rec, filterMode)}</div>
    `;
    const rsw = document.getElementById('resScrollWrap'); if (rsw) rsw.scrollTop = 0;
    document.getElementById('resultOverlay').classList.add('active');
    document.body.classList.add('result-open');
    syncBodyOverlayLock();
  }

  // ===== Event Delegation =====
  function bindEvents() {
    document.getElementById('hamburgerBtn').addEventListener('click', openDrawer);
    document.getElementById('drawerClose').addEventListener('click', closeDrawer);
    document.getElementById('drawerBackdrop').addEventListener('click', closeDrawer);
    const brandEl = document.getElementById('brandHome');
    brandEl.addEventListener('click', () => switchView('dashboard'));
    brandEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        switchView('dashboard');
      }
    });
    const reloadBtn = document.getElementById('errorReloadBtn');
    if (reloadBtn) reloadBtn.addEventListener('click', () => window.location.reload());
    const dismissBtn = document.getElementById('errorDismissBtn');
    if (dismissBtn) dismissBtn.addEventListener('click', () => { const b = document.getElementById('globalErrorBanner'); if (b) b.hidden = true; });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeDrawer();
        closeCBTPalette();
        closeMobileToc();
        closeProfileModal();
        document.getElementById('submitModal').classList.remove('open');
      syncBodyOverlayLock();
        const ro = document.getElementById('resultOverlay');
        if (ro && ro.classList.contains('active')) {
          ro.classList.remove('active');
          document.body.classList.remove('result-open');
        }
        syncBodyOverlayLock();
        return;
      }
      if (CBT && !document.getElementById('submitModal').classList.contains('open')) {
        const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        if (e.key === 'ArrowLeft' && CBT.cur > 0) {
          CBT.cur--; saveCBTSession(); renderCBT();
        } else if (e.key === 'ArrowRight' && CBT.cur < CBT.questions.length - 1) {
          CBT.cur++; saveCBTSession(); renderCBT();
        }
      }
    });

    // Theme toggle
    document.getElementById('themeBtn').addEventListener('click', () => {
      USER.theme = USER.theme === 'dark' ? 'light' : 'dark';
      applyTheme();
      saveUserState();
    });

    // Language switcher (Full App UI + Questions + Mid-Exam CBT)
    document.querySelectorAll('.lang-btn').forEach(btn => {
      btn.addEventListener('click', () => setLanguage(btn.dataset.lang, true));
    });
    const cbtLangBtn = document.getElementById('cbtLangBtn');
    if (cbtLangBtn) {
      cbtLangBtn.addEventListener('click', () => {
        const order = ['bi', 'bn', 'en'];
        const next = order[(order.indexOf(UI.lang) + 1) % order.length];
        setLanguage(next, true);
      });
    }

    // Mobile CBT Palette Sheet & Mobile Notes TOC Controls
    const palToggle = document.getElementById('cbtPalToggleBtn');
    if (palToggle) palToggle.addEventListener('click', () => {
      const side = document.getElementById('cbtSideDrawer');
      if (side && side.classList.contains('open')) closeCBTPalette();
      else openCBTPalette();
    });
    const palClose = document.getElementById('cbtPalCloseBtn');
    if (palClose) palClose.addEventListener('click', closeCBTPalette);
    const palBd = document.getElementById('cbtPalBackdrop');
    if (palBd) palBd.addEventListener('click', closeCBTPalette);

    const mobTocBtn = document.getElementById('mobileTocToggle');
    if (mobTocBtn) mobTocBtn.addEventListener('click', () => {
      const toc = document.getElementById('notesTocAside');
      if (toc && toc.classList.contains('mobile-open')) closeMobileToc();
      else openMobileToc();
    });
    const mobTocClose = document.getElementById('mobileTocClose');
    if (mobTocClose) mobTocClose.addEventListener('click', closeMobileToc);

    // Drawer nav
    document.getElementById('drawerNav').addEventListener('click', (e) => {
      const btn = e.target.closest('.nav-item');
      if (btn && btn.dataset.view) switchView(btn.dataset.view);
    });

    // Daily PYQ nav
    document.getElementById('dailyPrev').addEventListener('click', () => {
      if (!UI.dailyPool.length) return;
      UI.dailyIdx = (UI.dailyIdx - 1 + UI.dailyPool.length) % UI.dailyPool.length;
      renderDailyQuestion();
    });
    document.getElementById('dailyNext').addEventListener('click', () => {
      if (!UI.dailyPool.length) return;
      UI.dailyIdx = (UI.dailyIdx + 1) % UI.dailyPool.length;
      renderDailyQuestion();
    });

    // Custom mock builder
    document.getElementById('cbStartBtn').addEventListener('click', () => {
      const subj = document.getElementById('cbSubject').value;
      const diff = document.getElementById('cbDifficulty').value;
      const cnt = parseInt(document.getElementById('cbCount').value, 10) || 25;
      const neg = parseFloat(document.getElementById('cbNeg').value);
      const unseenOnly = document.getElementById('cbUnseen').checked;

      let pool = DB.questions.filter(q => {
        if (subj !== 'ALL' && q.subject !== subj) return false;
        if (diff !== 'ALL' && q.difficulty !== diff) return false;
        if (unseenOnly && USER.seenIds.includes(q.id)) return false;
        return true;
      });
      if (!pool.length) { toast('এই শর্তে কোনো প্রশ্ন মেলেনি! ফিল্টার বদলে চেষ্টা করো।'); return; }
      pool = shuffleArray(pool).slice(0, cnt);
      launchCBT({
        id: 'custom_' + Date.now(),
        title: `কাস্টম মক (${subj === 'ALL' ? 'মিশ্র' : subj} · ${pool.length} প্রশ্ন)`,
        durationMin: Math.max(10, Math.round(pool.length * 0.9)),
        neg: isNaN(neg) ? 0.25 : neg,
        questions: pool
      });
    });

    document.getElementById('cbWrongBtn').addEventListener('click', () => {
      const pool = USER.wrongIds.map(id => DB.qMap.get(id)).filter(Boolean);
      if (!pool.length) { toast('দারুণ! তোমার কোনো ভুল প্রশ্ন জমে নেই।'); return; }
      launchCBT({
        id: 'retest_wrong_' + Date.now(),
        title: `ভুল প্রশ্ন রি-টেস্ট (${pool.length} প্রশ্ন)`,
        durationMin: Math.max(10, pool.length),
        neg: 0.25,
        questions: pool
      });
    });

    // Notes search
    const debouncedNotesSearch = debounce(() => renderNotesView(), 120);
    document.getElementById('noteSearch').addEventListener('input', (e) => {
      UI.noteSearch = e.target.value;
      if (UI.noteSearch.trim()) openMobileToc();
      debouncedNotesSearch();
    });

    // QBank search & filters
    const debouncedQbSearch = debounce(() => renderQBankView(), 120);
    document.getElementById('qbSearch').addEventListener('input', (e) => {
      UI.qbSearch = e.target.value; UI.qbPage = 1; debouncedQbSearch();
    });
    document.getElementById('qbDiff').addEventListener('change', (e) => {
      UI.qbDiff = e.target.value; UI.qbPage = 1; renderQBankView();
    });
    document.getElementById('qbMode').addEventListener('change', (e) => {
      UI.qbMode = e.target.value; UI.qbPage = 1; renderQBankView();
    });
    document.getElementById('qbStartFilteredMock').addEventListener('click', () => {
      const pool = getFilteredQuestions().slice(0, 50);
      if (!pool.length) { toast('ফিল্টারে কোনো প্রশ্ন নেই!'); return; }
      launchCBT({
        id: 'filtered_' + Date.now(),
        title: `ফিল্টারকৃত প্রশ্নব্যাংক মক (${pool.length} প্রশ্ন)`,
        durationMin: Math.max(10, pool.length),
        neg: 0.25,
        questions: pool
      });
    });

    // Descriptive / Vocab sub-tabs & filters
    document.querySelectorAll('[data-dtab]').forEach(btn => {
      btn.addEventListener('click', () => {
        UI.descTab = btn.dataset.dtab;
        renderDescriptiveView();
      });
    });
    document.getElementById('vocabSearch').addEventListener('input', debounce(renderVocabTable, 100));
    document.getElementById('vocabCat').addEventListener('change', renderVocabTable);

    // Pack file import (validated & size-limited) & backup export/restore/reset
    document.getElementById('packFileInput').addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (file.size > MAX_IMPORT_BYTES) {
        toast('❌ ফাইলটি ২ MB-এর বেশি! ছোট JSON প্যাক আপলোড করুন।');
        e.target.value = '';
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = stripUnsafeKeys(JSON.parse(reader.result));
          const check = validatePackSchema(parsed);
          if (!check.ok) {
            toast('❌ ' + check.error);
            return;
          }
          const customRaw = localStorage.getItem(CUSTOM_PACKS_KEY);
          const customArr = customRaw ? JSON.parse(customRaw) : [];
          const existingIdx = parsed.packId ? customArr.findIndex((p) => p && p.packId === parsed.packId) : -1;
          let replaced = false;
          if (existingIdx >= 0) {
            customArr[existingIdx] = parsed;
            replaced = true;
          } else {
            customArr.push(parsed);
          }
          try {
            localStorage.setItem(CUSTOM_PACKS_KEY, JSON.stringify(customArr));
          } catch (quotaErr) {
            toast('⚠️ ব্রাউজার স্টোরেজ পূর্ণ! নতুন প্যাক যোগ করার আগে পুরনো কাস্টম প্যাক মুছুন।');
            return;
          }
          loadAllPacks().then(() => {
            updateGlobalStats();
            renderPacksView();
            toast(replaced ? '♻️ একই packId-এর প্যাকটি নতুন ভার্সনে আপডেট হয়েছে!' : '✅ নতুন JSON প্যাক সফলভাবে যাচাই ও যুক্ত হয়েছে!');
          });
        } catch (err) {
          toast('❌ JSON ফাইলটি সঠিক ফরম্যাটে নেই!');
        }
      };
      reader.readAsText(file, 'utf-8');
      e.target.value = '';
    });

    document.getElementById('exportProgressBtn').addEventListener('click', () => {
      const payload = Object.assign({ exportedAt: new Date().toISOString(), appVersion: '10.0.2' }, USER);
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'dishari_bangla_progress_backup.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast('💾 প্রোগ্রেস ব্যাকআপ ডাউনলোড হয়েছে!');
    });

    document.getElementById('importProgressInput').addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (file.size > MAX_IMPORT_BYTES) {
        toast('❌ ব্যাকআপ ফাইলটি ২ MB-এর বেশি!');
        e.target.value = '';
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = stripUnsafeKeys(JSON.parse(reader.result));
          const check = validateBackupSchema(parsed);
          if (!check.ok) {
            toast('❌ ' + check.error);
            return;
          }
          if (!confirm('এই ব্যাকআপ ফাইল থেকে তোমার সমস্ত প্রোগ্রেস ও মক হিস্ট্রি রিস্টোর করতে চাও?')) return;
          USER = migrateUserState(parsed);
          UI.lang = USER.lang;
          UI.noteFontPx = USER.noteFontPx || 16;
          applyTheme();
          applyUILanguage();
          applyCreatorProfile();
          saveUserState();
          renderPacksView();
          toast('✅ প্রোগ্রেস ব্যাকআপ সফলভাবে রিস্টোর হয়েছে!');
        } catch (err) {
          toast('❌ ব্যাকআপ JSON পড়া যায়নি!');
        }
      };
      reader.readAsText(file, 'utf-8');
      e.target.value = '';
    });

    document.getElementById('clearCustomPacksBtn').addEventListener('click', () => {
      if (!confirm('তুমি কি তোমার আলাদাভাবে আপলোড করা সমস্ত কাস্টম JSON প্যাক মুছে ফেলতে চাও? (মূল ১৪টি প্যাক অক্ষত থাকবে)')) return;
      localStorage.removeItem(CUSTOM_PACKS_KEY);
      loadAllPacks().then(() => {
        updateGlobalStats();
        renderPacksView();
        toast('🧹 কাস্টম প্যাক মুছে ফেলা হয়েছে। মূল ১৪টি প্যাক সক্রিয় আছে।');
      });
    });

    document.getElementById('resetProgressBtn').addEventListener('click', () => {
      if (!confirm('তোমার সমস্ত মক হিস্ট্রি, বুকমার্ক ও সিলেবাস প্রোগ্রেস রিসেট করতে চাও?')) return;
      USER = Object.assign(defaultUserState(), { theme: USER.theme, lang: USER.lang, noteFontPx: USER.noteFontPx, creatorProfile: USER.creatorProfile || Object.assign({}, DEFAULT_CREATOR_PROFILE) });
      UI.qbAnswered = {};
      UI.dailyAnswers = {};
      clearCBTSession();
      saveUserState();
      renderPacksView();
      toast('প্রোগ্রেস ও সেশন সম্পূর্ণ রিসেট করা হয়েছে।');
    });

    // CBT Controls
    document.getElementById('cbtPrevBtn').addEventListener('click', () => {
      if (CBT && CBT.cur > 0) { CBT.cur--; saveCBTSession(); renderCBT(); }
    });
    document.getElementById('cbtSaveNextBtn').addEventListener('click', () => {
      if (CBT && CBT.cur < CBT.questions.length - 1) { CBT.cur++; saveCBTSession(); renderCBT(); }
      else if (CBT) openSubmitConfirm();
    });
    document.getElementById('cbtClearBtn').addEventListener('click', () => {
      if (!CBT) return;
      delete CBT.answers[CBT.questions[CBT.cur].id];
      saveCBTSession();
      updateCBTOptionVisuals();
    });
    document.getElementById('cbtMarkBtn').addEventListener('click', () => {
      if (!CBT) return;
      if (CBT.marked.has(CBT.cur)) CBT.marked.delete(CBT.cur);
      else CBT.marked.add(CBT.cur);
      saveCBTSession();
      renderCBT();
    });
    document.getElementById('cbtSubmitTopBtn').addEventListener('click', openSubmitConfirm);
    document.getElementById('cbtExitBtn').addEventListener('click', () => {
      if (!confirm('মক টেস্টটি সাবমিট না করেই বেরিয়ে আসতে চাও?')) return;
      closeCBTPalette();
      clearInterval(CBT.timerId);
      clearCBTSession();
      CBT = null;
      document.getElementById('cbtOverlay').classList.remove('active');
      syncBodyOverlayLock();
    });
    document.getElementById('modalCancelBtn').addEventListener('click', () => {
      document.getElementById('submitModal').classList.remove('open');
      syncBodyOverlayLock();
    });
    document.getElementById('submitModal').addEventListener('click', (e) => {
      if (e.target.id === 'submitModal') {
        document.getElementById('submitModal').classList.remove('open');
        syncBodyOverlayLock();
      }
    });
    document.getElementById('profileModal').addEventListener('click', (e) => {
      if (e.target.id === 'profileModal') closeProfileModal();
    });
    document.getElementById('modalConfirmBtn').addEventListener('click', submitCBTExam);

    // Result Overlay Controls
    document.getElementById('resCloseBtn').addEventListener('click', () => {
      document.getElementById('resultOverlay').classList.remove('active');
      document.body.classList.remove('result-open');
      syncBodyOverlayLock();
      if (UI.view === 'dashboard') renderDashboard();
      if (UI.view === 'progress') renderProgressView();
    });
    document.getElementById('resPrintBtn').addEventListener('click', () => window.print());
    document.getElementById('resRetestWrongBtn').addEventListener('click', () => {
      if (!ACTIVE_RESULT || !ACTIVE_RESULT.wrongIds.length) return;
      const pool = ACTIVE_RESULT.wrongIds.map(id => DB.qMap.get(id)).filter(Boolean);
      document.getElementById('resultOverlay').classList.remove('active');
      document.body.classList.remove('result-open');
      syncBodyOverlayLock();
      launchCBT({
        id: 'retest_' + Date.now(),
        title: 'ভুল প্রশ্ন রি-টেস্ট (' + pool.length + ' প্রশ্ন)',
        durationMin: Math.max(10, pool.length),
        neg: 0.25,
        questions: pool
      });
    });

    // Global Document Click Delegation
    document.addEventListener('click', (e) => {
      if (e.target.closest('#dashWrongBtn')) {
        const pool = USER.wrongIds.map(id => DB.qMap.get(id)).filter(Boolean);
        if (!pool.length) { toast(UI.lang === 'en' ? 'Great! No wrong questions saved.' : 'দারুণ! কোনো ভুল প্রশ্ন জমে নেই।'); return; }
        launchCBT({ id: 'retest_wrong_' + Date.now(), title: (UI.lang === 'en' ? 'Wrong Q Retest' : 'ভুল প্রশ্ন রি-টেস্ট') + ` (${pool.length})`, durationMin: Math.max(10, pool.length), neg: 0.25, questions: pool });
        return;
      }
      if (e.target.closest('#dashBmBtn')) {
        UI.qbMode = 'BOOKMARK'; UI.qbSubject = 'ALL'; UI.qbPage = 1;
        const qm = document.getElementById('qbMode'); if (qm) qm.value = 'BOOKMARK';
        switchView('qbank');
        return;
      }

      const gotoBtn = e.target.closest('[data-goto]');
      if (gotoBtn) { switchView(gotoBtn.dataset.goto); return; }

      const startMock = e.target.closest('[data-start-mock]');
      if (startMock) { startMockById(startMock.dataset.startMock); return; }

      const startSubj = e.target.closest('[data-start-subj-mock]');
      if (startSubj) {
        const s = startSubj.dataset.startSubjMock;
        const pool = shuffleArray(DB.questions.filter(q => q.subject === s)).slice(0, 25);
        if (!pool.length) { toast('⚠️ এই বিষয়ে কোনো প্রশ্ন লোড হয়নি! packs_bundle.js আপলোড হয়েছে কি না দেখো।'); return; }
        launchCBT({ id: 'subj_' + Date.now(), title: s + ' মিনি-মক (' + pool.length + ' প্রশ্ন)', durationMin: Math.max(15, pool.length), neg: 0.25, questions: pool });
        return;
      }

      const startDrill = e.target.closest('[data-start-drill]');
      if (startDrill) {
        const kw = startDrill.dataset.startDrill;
        const title = startDrill.dataset.drillTitle;
        const kws = kw.split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
        let pool = kw === 'ALL' ? DB.questions.slice() : DB.questions.filter(q => kws.some(k => (q.subject || '').toLowerCase().includes(k)));
        if (!pool.length) pool = DB.questions.slice();
        if (!pool.length) { toast('⚠️ প্রশ্ন ডেটা লোড হয়নি! GitHub-এ packs_bundle.js ফাইলটি index.html-এর পাশে আপলোড করো।'); return; }
        pool = shuffleArray(pool).slice(0, 25);
        launchCBT({ id: 'drill_' + Date.now(), title: title + ' (' + pool.length + ' প্রশ্ন)', durationMin: Math.max(15, pool.length), neg: 0.25, questions: pool });
        return;
      }

      const openNote = e.target.closest('[data-open-note]');
      if (openNote) {
        UI.activeNoteId = openNote.dataset.openNote;
        UI.noteExamFilter = 'ALL';
        UI.noteSearch = '';
        const ns = document.getElementById('noteSearch');
        if (ns) ns.value = '';
        closeMobileToc();
        switchView('notes');
        return;
      }

      const selNote = e.target.closest('[data-select-note]');
      if (selNote) {
        UI.activeNoteId = selNote.dataset.selectNote;
        closeMobileToc();
        renderNotesView();
        const reader = document.getElementById('noteReaderHost');
        if (reader) reader.scrollIntoView({ behavior: 'smooth', block: 'start' });
        else window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const mockEx = e.target.closest('[data-mock-exam]');
      if (mockEx) { UI.mockExamFilter = mockEx.dataset.mockExam; renderMocksHub(); return; }

      const noteEx = e.target.closest('[data-note-exam]');
      if (noteEx) { UI.noteExamFilter = noteEx.dataset.noteExam; renderNotesView(); if (window.innerWidth <= 1024) openMobileToc(); return; }

      const toggleDone = e.target.closest('[data-toggle-note-done]');
      if (toggleDone) {
        const nid = toggleDone.dataset.toggleNoteDone;
        if (USER.completedNotes.includes(nid)) USER.completedNotes = USER.completedNotes.filter(x => x !== nid);
        else USER.completedNotes.push(nid);
        saveUserState();
        renderNotesView();
        toast('অধ্যায়ের অগ্রগতি সংরক্ষিত হয়েছে!');
        return;
      }

      if (e.target.closest('#noteFontDec')) {
        UI.noteFontPx = Math.max(13, UI.noteFontPx - 1);
        USER.noteFontPx = UI.noteFontPx;
        saveUserState();
        const nb = document.querySelector('#noteReaderHost .note-body');
        if (nb) nb.style.setProperty('--note-fs', UI.noteFontPx + 'px');
        return;
      }
      if (e.target.closest('#noteFontInc')) {
        UI.noteFontPx = Math.min(22, UI.noteFontPx + 1);
        USER.noteFontPx = UI.noteFontPx;
        saveUserState();
        const nb = document.querySelector('#noteReaderHost .note-body');
        if (nb) nb.style.setProperty('--note-fs', UI.noteFontPx + 'px');
        return;
      }
      if (e.target.closest('#notePrintBtn')) { window.print(); return; }

      const dailyOpt = e.target.closest('[data-daily-opt]');
      if (dailyOpt) {
        const qid = dailyOpt.dataset.qid;
        const oi = parseInt(dailyOpt.dataset.dailyOpt, 10);
        UI.dailyAnswers[qid] = oi;
        const q = DB.qMap.get(qid);
        if (q) {
          if (!USER.seenIds.includes(qid)) USER.seenIds.push(qid);
          if (oi === q.ans) USER.wrongIds = USER.wrongIds.filter(id => id !== qid);
          else if (!USER.wrongIds.includes(qid)) USER.wrongIds.push(qid);
          saveUserState();
        }
        renderDailyQuestion();
        return;
      }

      const noteMqOpt = e.target.closest('[data-note-mq-opt]');
      if (noteMqOpt) {
        const qid = noteMqOpt.dataset.qid;
        const oi = parseInt(noteMqOpt.dataset.noteMqOpt, 10);
        UI.qbAnswered[qid] = oi;
        const curNote = DB.noteMap.get(UI.activeNoteId);
        const mq = (curNote && curNote.miniQuiz ? curNote.miniQuiz.find(x => x.id === qid) : null) || DB.qMap.get(qid);
        if (mq) {
          if (!USER.seenIds.includes(qid)) USER.seenIds.push(qid);
          if (oi === mq.ans) USER.wrongIds = USER.wrongIds.filter(id => id !== qid);
          else if (!USER.wrongIds.includes(qid)) USER.wrongIds.push(qid);
          saveUserState();
          const card = document.getElementById('mq-card-' + qid);
          if (card) {
            card.querySelectorAll('[data-note-mq-opt]').forEach((b) => {
              const bIdx = parseInt(b.dataset.noteMqOpt, 10);
              b.classList.remove('correct', 'wrong');
              if (bIdx === mq.ans) b.classList.add('correct');
              else if (bIdx === oi) b.classList.add('wrong');
            });
            let expEl = card.querySelector('.exp-box');
            if (!expEl) {
              expEl = document.createElement('div');
              expEl.className = 'exp-box';
              card.appendChild(expEl);
            }
            expEl.innerHTML = getExpHtml(mq);
            return;
          }
        }
        renderActiveNote(curNote);
        return;
      }

      const qbOpt = e.target.closest('[data-qb-opt]');
      if (qbOpt) {
        const qid = qbOpt.dataset.qid;
        const oi = parseInt(qbOpt.dataset.qbOpt, 10);
        UI.qbAnswered[qid] = oi;
        const q = DB.qMap.get(qid);
        if (q) {
          if (!USER.seenIds.includes(qid)) USER.seenIds.push(qid);
          if (oi === q.ans) USER.wrongIds = USER.wrongIds.filter(id => id !== qid);
          else if (!USER.wrongIds.includes(qid)) USER.wrongIds.push(qid);
          saveUserState();
        }
        renderQBankView();
        return;
      }

      const bmBtn = e.target.closest('[data-bm-q]');
      if (bmBtn) {
        const qid = bmBtn.dataset.bmQ;
        if (USER.bookmarks.includes(qid)) USER.bookmarks = USER.bookmarks.filter(x => x !== qid);
        else USER.bookmarks.push(qid);
        saveUserState();
        if (UI.view === 'dashboard') renderDailyQuestion();
        if (UI.view === 'qbank') renderQBankView();
        toast(USER.bookmarks.includes(qid) ? '★ বুকমার্ক যুক্ত হয়েছে' : 'বুকমার্ক সরানো হয়েছে');
        return;
      }

      const qbSubj = e.target.closest('[data-qb-subj]');
      if (qbSubj) { UI.qbSubject = qbSubj.dataset.qbSubj; UI.qbPage = 1; renderQBankView(); return; }
      if (e.target.closest('#qbPrevPage')) { UI.qbPage = Math.max(1, UI.qbPage - 1); renderQBankView(); window.scrollTo({ top: 0, behavior: 'auto' }); return; }
      if (e.target.closest('#qbNextPage')) { UI.qbPage++; renderQBankView(); window.scrollTo({ top: 0, behavior: 'auto' }); return; }

      const descCat = e.target.closest('[data-desc-cat]');
      if (descCat) { UI.descCat = descCat.dataset.descCat; renderDescriptiveView(); return; }

      const copyDesc = e.target.closest('[data-copy-desc]');
      if (copyDesc) {
        const d = DB.descriptive.find(x => x.id === copyDesc.dataset.copyDesc);
        if (d) {
          const plain = d.modelAnswer.replace(/<[^>]+>/g, '');
          copyTextSafely(d.title + '\n\n' + plain);
        }
        return;
      }

      const sylEx = e.target.closest('[data-syl-exam]');
      if (sylEx) { UI.sylExam = sylEx.dataset.sylExam; renderSyllabusView(); return; }

      const openHist = e.target.closest('[data-open-history]');
      if (openHist) {
        const h = USER.mockHistory[parseInt(openHist.dataset.openHistory, 10)];
        if (h) showResultScreen(h);
        return;
      }

      const cbtOpt = e.target.closest('[data-cbt-opt]');
      if (cbtOpt && CBT) {
        CBT.answers[CBT.questions[CBT.cur].id] = parseInt(cbtOpt.dataset.cbtOpt, 10);
        saveCBTSession();
        updateCBTOptionVisuals();
        return;
      }

      const cbtJump = e.target.closest('[data-cbt-jump]');
      if (cbtJump && CBT) {
        CBT.cur = parseInt(cbtJump.dataset.cbtJump, 10);
        closeCBTPalette();
        saveCBTSession();
        renderCBT();
        return;
      }

      const resFilter = e.target.closest('[data-res-filter]');
      if (resFilter && ACTIVE_RESULT) {
        UI.resFilter = resFilter.dataset.resFilter;
        document.querySelectorAll('#resFilterRow .chip').forEach(c => c.classList.toggle('active', c.dataset.resFilter === UI.resFilter));
        const rHost = document.getElementById('resQuestionsHost');
        if (rHost) rHost.innerHTML = buildResultQuestionsHtml(ACTIVE_RESULT, UI.resFilter);
        else showResultScreen(ACTIVE_RESULT, UI.resFilter);
        return;
      }
    });

    // Creator Profile Modal Controls
    ['heroEditProfileBtn', 'drawerEditProfileBtn', 'packsEditProfileBtn'].forEach((id) => {
      const b = document.getElementById(id);
      if (b) b.addEventListener('click', () => { closeDrawer(); openProfileModal(); });
    });
    ['profileCloseBtn', 'profileCancelBtn'].forEach((id) => {
      const b = document.getElementById(id);
      if (b) b.addEventListener('click', closeProfileModal);
    });
    const profPhotoInput = document.getElementById('profilePhotoInput');
    if (profPhotoInput) {
      profPhotoInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        if (file.size > 5 * 1024 * 1024) { toast('⚠️ ৫ MB-এর ছোট ছবি নির্বাচন করুন।'); e.target.value = ''; return; }
        const reader = new FileReader();
        reader.onload = () => {
          const img = new Image();
          img.onload = () => {
            const c = document.createElement('canvas');
            c.width = 240; c.height = 240;
            const ctx = c.getContext('2d');
            const side = Math.min(img.width, img.height);
            const sx = (img.width - side) / 2;
            const sy = (img.height - side) / 2;
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, 240, 240);
            ctx.drawImage(img, sx, sy, side, side, 0, 0, 240, 240);
            _pendingPhotoDataUrl = c.toDataURL('image/jpeg', 0.86);
            document.getElementById('profilePreviewImg').src = _pendingPhotoDataUrl;
          };
          img.src = reader.result;
        };
        reader.readAsDataURL(file);
        e.target.value = '';
      });
    }
    const profPhotoReset = document.getElementById('profilePhotoResetBtn');
    if (profPhotoReset) {
      profPhotoReset.addEventListener('click', () => {
        _pendingPhotoDataUrl = '';
        document.getElementById('profilePreviewImg').src = DEFAULT_CREATOR_PHOTO;
      });
    }
    const profSave = document.getElementById('profileSaveBtn');
    if (profSave) {
      profSave.addEventListener('click', () => {
        const name = document.getElementById('profNameInput').value.trim() || DEFAULT_CREATOR_PROFILE.name;
        const tagline = document.getElementById('profTaglineInput').value.trim() || DEFAULT_CREATOR_PROFILE.tagline;
        const bio = document.getElementById('profBioInput').value.trim() || DEFAULT_CREATOR_PROFILE.bio;
        const curPhoto = (USER.creatorProfile && USER.creatorProfile.photoDataUrl) || '';
        USER.creatorProfile = {
          name: name.slice(0, 60),
          tagline: tagline.slice(0, 90),
          bio: bio.slice(0, 180),
          photoDataUrl: _pendingPhotoDataUrl !== null ? _pendingPhotoDataUrl : curPhoto
        };
        saveUserState();
        applyCreatorProfile();
        closeProfileModal();
        toast('✅ প্রোফাইল ও ব্র্যান্ডিং সেভ হয়েছে!');
      });
    }

    // Checkbox delegation (Syllabus)
    document.addEventListener('change', (e) => {
      if (e.target.dataset.sylKey) {
        const sk = e.target.dataset.sylKey;
        if (e.target.checked) { if (!USER.syllabusDone.includes(sk)) USER.syllabusDone.push(sk); }
        else USER.syllabusDone = USER.syllabusDone.filter(x => x !== sk);
        saveUserState();
        renderSyllabusView();
      }
    });
  }

  function applyTheme() {
    document.documentElement.setAttribute('data-theme', USER.theme || 'light');
    const btn = document.getElementById('themeBtn');
    if (btn) btn.textContent = USER.theme === 'dark' ? '☀️' : '🌙';
  }

  let _pendingPhotoDataUrl = null;
  function getCreatorPhotoSrc() {
    const p = USER.creatorProfile && USER.creatorProfile.photoDataUrl;
    return (p && p.startsWith('data:image/')) ? p : DEFAULT_CREATOR_PHOTO;
  }

  function applyCreatorProfile() {
    const prof = USER.creatorProfile || DEFAULT_CREATOR_PROFILE;
    const isEn = UI.lang === 'en';
    const isDefName = !prof.name || prof.name === DEFAULT_CREATOR_PROFILE.name;
    const isDefTag = !prof.tagline || prof.tagline === DEFAULT_CREATOR_PROFILE.tagline;
    const isDefBio = !prof.bio || prof.bio === DEFAULT_CREATOR_PROFILE.bio;
    const dispName = (isEn && isDefName) ? 'Prasenjit Roy' : (prof.name || DEFAULT_CREATOR_PROFILE.name);
    const dispTag = (isEn && isDefTag) ? 'Dishari Bangla — WBCS · Panchayat · Nirman Sahayak · Clerkship · TET · WBP' : (prof.tagline || DEFAULT_CREATOR_PROFILE.tagline);
    const dispBio = (isEn && isDefBio) ? 'Official-pattern full-mark CBT mock tests, 54 deep study chapters, and 2,140+ verified bilingual questions for West Bengal government exams.' : (prof.bio || DEFAULT_CREATOR_PROFILE.bio);
    const photo = getCreatorPhotoSrc();
    document.querySelectorAll('.js-creator-name').forEach((el) => { el.textContent = dispName; });
    document.querySelectorAll('.js-creator-tagline').forEach((el) => { el.textContent = dispTag; });
    document.querySelectorAll('.js-creator-bio').forEach((el) => { el.textContent = dispBio; });
    document.querySelectorAll('.js-creator-avatar').forEach((el) => {
      el.src = photo;
      el.alt = dispName;
    });
    document.title = isEn ? `Dishari Bangla — ${dispName}` : `দিশারী বাংলা — ${dispName}`;
  }

  function openProfileModal() {
    const prof = USER.creatorProfile || DEFAULT_CREATOR_PROFILE;
    _pendingPhotoDataUrl = null;
    document.getElementById('profNameInput').value = prof.name || '';
    document.getElementById('profTaglineInput').value = prof.tagline || '';
    document.getElementById('profBioInput').value = prof.bio || '';
    document.getElementById('profilePreviewImg').src = getCreatorPhotoSrc();
    document.getElementById('profileModal').classList.add('open');
    syncBodyOverlayLock();
  }

  function closeProfileModal() {
    const m = document.getElementById('profileModal');
    if (m) m.classList.remove('open');
    syncBodyOverlayLock();
  }

  // ===== Global Error Boundary, Network Monitor & PWA Service Worker =====
  function showGlobalErrorBanner() {
    const b = document.getElementById('globalErrorBanner');
    if (b) b.hidden = false;
  }

  function updateNetworkStatus() {
    const pill = document.getElementById('netStatusBadge');
    if (!pill) return;
    const online = navigator.onLine !== false;
    pill.textContent = UI.lang === 'en' ? (online ? '● Online' : '● Offline') : (online ? '● অনলাইন' : '● অফলাইন মোড');
    pill.classList.toggle('offline', !online);
  }

  let swReloaded = false;
  function registerServiceWorker() {
    if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
      navigator.serviceWorker.register('./sw.js').then((reg) => {
        if (reg && reg.update) reg.update().catch(() => {});
      }).catch(() => {});
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (swReloaded || CBT) return;
        swReloaded = true;
        window.location.reload();
      });
    }
  }

  function copyTextSafely(text) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text)
        .then(() => toast('📋 মডেল উত্তর কপি হয়েছে!'))
        .catch(() => fallbackCopyText(text));
      return;
    }
    fallbackCopyText(text);
  }

  function fallbackCopyText(text) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      toast(ok ? '📋 মডেল উত্তর কপি হয়েছে!' : '⚠️ কপি করা যায়নি — ম্যানুয়ালি সিলেক্ট করে কপি করো।');
    } catch (e) {
      toast('⚠️ কপি করা যায়নি — ম্যানুয়ালি সিলেক্ট করে কপি করো।');
    }
  }

  window.addEventListener('beforeunload', (e) => {
    if (CBT) {
      saveCBTSession();
      e.preventDefault();
      e.returnValue = '';
    }
  });
  window.addEventListener('error', (ev) => {
    const msg = String((ev && ev.message) || '');
    if (msg.includes('ResizeObserver loop')) return;
    showGlobalErrorBanner();
  });
  window.addEventListener('unhandledrejection', () => { showGlobalErrorBanner(); });
  document.addEventListener('visibilitychange', () => {
    document.body.classList.toggle('tab-hidden', document.hidden);
  });
  window.addEventListener('popstate', () => {
    const pm = document.getElementById('profileModal');
    if (pm && pm.classList.contains('open')) { closeProfileModal(); return; }
    const palSide = document.getElementById('cbtSideDrawer');
    if (palSide && palSide.classList.contains('open')) { closeCBTPalette(); return; }
    const drawer = document.getElementById('leftDrawer');
    if (drawer && drawer.classList.contains('open')) { closeDrawer(); return; }
    const ro = document.getElementById('resultOverlay');
    if (ro && ro.classList.contains('active')) {
      ro.classList.remove('active');
      document.body.classList.remove('result-open');
      syncBodyOverlayLock();
      return;
    }
    const h = (window.location.hash || '').replace('#', '').trim();
    if (h && VALID_VIEWS.includes(h) && h !== UI.view) switchView(h, { fromHistory: true });
    else if (!h && UI.view !== 'dashboard') switchView('dashboard', { fromHistory: true });
  });
  window.addEventListener('online', () => { updateNetworkStatus(); toast('🌐 ইন্টারনেট সংযোগ ফিরে এসেছে।'); });
  window.addEventListener('offline', () => { updateNetworkStatus(); toast('📴 অফলাইন মোড সক্রিয় — সমস্ত ১৪টি প্যাক অফলাইনে কাজ করবে।'); });

  // ===== Bootstrap =====
  async function init() {
    UI.lang = USER.lang || 'bi';
    UI.noteFontPx = USER.noteFontPx || 16;
    applyTheme();
    applyCreatorProfile();
    updateNetworkStatus();
    registerServiceWorker();
    applyUILanguage();
    bindEvents();
    await loadAllPacks();
    updateGlobalStats();
    const startHash = (window.location.hash || '').replace('#', '').trim();
    if (startHash && VALID_VIEWS.includes(startHash)) switchView(startHash, { fromHistory: true });
    else renderDashboard();
    tryRestoreCBTSession();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
