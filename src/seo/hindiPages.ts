import type { ToolFaq } from './toolSeoContent';

export interface HindiToolPageSpec {
  slug: string; // matches English slug e.g. 'merge-pdf'
  route: string; // '/hi/merge-pdf/'
  enRoute: string; // '/merge-pdf/'
  toolId: string; // registry tool id, or special India preset
  presetTargetKb?: number;
  seoTitle: string;
  metaDescription: string;
  h1: string;
  lead: string;
  primaryKeyword: string;
  howToSteps: Array<{ title: string; detail: string }>;
  features: string[];
  whyUseParagraphs: string[];
  faqs: ToolFaq[];
}

interface HindiSeed {
  slug: string;
  toolId: string;
  presetTargetKb?: number;
  enRoute?: string;
  titleShort: string;
  h1: string;
  keyword: string;
  desc: string;
  why1: string;
  why2: string;
  extraQ?: string;
  extraA?: string;
}

const HINDI_SEEDS: HindiSeed[] = [
  {
    slug: 'merge-pdf',
    toolId: 'merge',
    titleShort: 'PDF मर्ज करें ऑनलाइन मुफ़्त (बिना अपलोड)',
    h1: 'पीडीएफ मर्ज करें (Merge PDF Online Free Hindi)',
    keyword: 'pdf merge kaise kare',
    desc: 'कई PDF फ़ाइलों को बिना अपलोड किए एक PDF में जोड़ें। 100% निजी, सीधे आपके ब्राउज़र में चलता है।',
    why1: 'परीक्षा फॉर्म, बिल, या दस्तावेज़ जमा करते समय अलग-अलग PDF फ़ाइलों को एक साथ जोड़ने (PDF merge kaise kare) की ज़रूरत अक्सर पड़ती है। किसी अनजान वेबसाइट पर आधार कार्ड या बैंक स्टेटमेंट अपलोड करने के बजाय, यह टूल आपके डिवाइस की मेमोरी में ही सभी फ़ाइलों को जोड़ देता है।',
    why2: 'Web Worker और @cantoo/pdf-lib की मदद से टेक्स्ट की गुणवत्ता और लिंक पूरी तरह सुरक्षित रहते हैं। फ़ाइल की संख्या पर कोई सीमा नहीं है और एक बार लोड होने के बाद यह ऑफ़लाइन भी काम करता है।',
  },
  {
    slug: 'compress-pdf',
    toolId: 'compress-pdf',
    titleShort: 'PDF कम्प्रेस करें ऑनलाइन मुफ़्त (बिना अपलोड)',
    h1: 'पीडीएफ कम्प्रेस करें – PDF का साइज़ कम करें',
    keyword: 'pdf ko compress kaise kare',
    desc: 'Ghostscript WebAssembly से PDF फ़ाइल का साइज़ कम करें (100KB/200KB)। 100% निजी, सीधे आपके ब्राउज़र में चलता है।',
    why1: 'सरकारी नौकरी के फॉर्म, कॉलेज एडमिशन और ईमेल में बड़ी PDF फ़ाइलें अपलोड नहीं हो पातीं। यहाँ Ghostscript 10 WebAssembly सीधे आपके ब्राउज़र में चलकर इमेज और फ़ॉन्ट डेटा को ऑप्टिमाइज़ करता है और फ़ाइल साइज़ 50% से 85% तक घटा देता है।',
    why2: 'आप Screen (72 DPI), eBook (150 DPI), Printer (300 DPI) या Target KB मोड चुन सकते हैं। आपकी गोपनीय फ़ाइलें कभी किसी सर्वर पर नहीं जातीं।',
  },
  {
    slug: 'compress-pdf-to-100kb',
    toolId: 'compress-pdf',
    presetTargetKb: 100,
    enRoute: '/compress-pdf-to-100kb/',
    titleShort: 'PDF को 100KB से कम करें मुफ़्त (बिना अपलोड)',
    h1: 'PDF का साइज़ 100KB से कम कैसे करें',
    keyword: 'pdf size 100kb kaise kare',
    desc: 'SSC, UPSC, PAN और सरकारी पोर्टल के लिए PDF को 100KB से कम करें। 100% निजी, सीधे ब्राउज़र में चलता है।',
    why1: 'SSC, UPSC, IBPS और पासपोर्ट पोर्टल पर अक्सर 100KB से कम की PDF मांगी जाती है। यह टूल स्वतः अलग-अलग DPI स्तर आज़माकर आपकी मार्कशीट या सर्टिफिकेट को 100KB के भीतर लाता है।',
    why2: 'सभी प्रोसेसिंग आपके फ़ोन या कंप्यूटर के ब्राउज़र में होती है, इसलिए आपके व्यक्तिगत दस्तावेज़ पूरी तरह सुरक्षित रहते हैं।',
  },
  {
    slug: 'compress-pdf-to-200kb',
    toolId: 'compress-pdf',
    presetTargetKb: 200,
    enRoute: '/compress-pdf-to-200kb/',
    titleShort: 'PDF को 200KB से कम करें मुफ़्त (ऑफ़लाइन)',
    h1: 'PDF को 200KB से कम कैसे करें (ऑनलाइन मुफ़्त)',
    keyword: 'pdf size 200kb kaise kare',
    desc: 'स्कॉलरशिप, यूनिवर्सिटी और डिजिलॉकर फॉर्म के लिए PDF को 200KB के अंदर लाएँ। 100% निजी, ब्राउज़र में चलता है।',
    why1: 'NTA, छात्रवृत्ति पोर्टल और बैंकिंग KYC में 200KB तक की सीमा आम है। बिना टेक्स्ट धुंधला किए अपने स्कैन किए गए दस्तावेज़ का साइज़ कम करें।',
    why2: 'इसमें कोई वॉटरमार्क नहीं लगता और मोबाइल क्रोम पर भी बिना किसी ऐप के चलता है।',
  },
  {
    slug: 'split-pdf',
    toolId: 'split',
    titleShort: 'PDF स्प्लिट करें (पेज अलग करें) मुफ़्त',
    h1: 'PDF अलग-अलग भागों में बाँटें (Split PDF Hindi)',
    keyword: 'pdf split kaise kare',
    desc: 'पेज रेंज, हर N पेज, बुकमार्क या फ़ाइल साइज़ के हिसाब से PDF को बाँटें। 100% निजी, ब्राउज़र में चलता है।',
    why1: 'किसी बड़ी किताब या रिपोर्ट से केवल ज़रूरी अध्याय अलग करने हों तो Split PDF का उपयोग करें। आप पेज रेंज (जैसे 1-3; 4-8) या निश्चित फ़ाइल साइज़ चुन सकते हैं।',
    why2: 'आउटपुट तुरंत ZIP फ़ाइल में डाउनलोड हो जाता है और आपकी मूल फ़ाइल सुरक्षित रहती है।',
  },
  {
    slug: 'pdf-to-jpg',
    toolId: 'pdf-to-jpg',
    titleShort: 'PDF से JPG फोटो बनाएं मुफ़्त (DPI चुनें)',
    h1: 'PDF को JPG इमेज में बदलें (PDF to JPG Hindi)',
    keyword: 'pdf se jpg kaise banaye',
    desc: 'PDF के हर पेज को उच्च गुणवत्ता वाली JPG फ़ोटो में बदलें। 100% निजी, सीधे ब्राउज़र में चलता है।',
    why1: 'व्हाट्सएप पर शेयर करने या फॉर्म में फोटो अपलोड करने के लिए PDF पेज को JPG में बदलना आसान है। आप 72 से 300 DPI चुन सकते हैं।',
    why2: 'PDF.js की मदद से पेज सीधे आपके डिवाइस पर रेंडर होते हैं, कोई सर्वर अपलोड नहीं होता।',
  },
  {
    slug: 'images-to-pdf',
    toolId: 'images-to-pdf',
    titleShort: 'फोटो को PDF में बदलें मुफ़्त (बिना अपलोड)',
    h1: 'फोटो को पीडीएफ में बदलें (Photo to PDF Hindi)',
    keyword: 'photo ko pdf me kaise badle',
    desc: 'JPG, PNG और WebP फ़ोटो को क्रम में जोड़कर एक PDF बनाएं। 100% निजी, सीधे आपके ब्राउज़र में चलता है।',
    why1: 'मोबाइल कैमरे से खींचे गए नोट्स, रसीद या दस्तावेज़ों की फ़ोटो को आसानी से एक साफ़ A4 PDF फ़ाइल में बदलें।',
    why2: 'आप फ़ोटो का क्रम ऊपर-नीचे कर सकते हैं और बिना इंटरनेट के भी PDF बना सकते हैं।',
  },
  {
    slug: 'unlock-pdf',
    toolId: 'unlock-pdf',
    titleShort: 'PDF का पासवर्ड हटाएं मुफ़्त (QPDF WASM)',
    h1: 'PDF अनलॉक करें – पासवर्ड कैसे हटाएं',
    keyword: 'pdf ka password kaise hataye',
    desc: 'सही पासवर्ड डालकर PDF से पासवर्ड और प्रिंटिंग प्रतिबंध हमेशा के लिए हटाएं। 100% निजी, ब्राउज़र में चलता है।',
    why1: 'जब आपको किसी PDF को बार-बार खोलने में पासवर्ड डालना पड़ता है या प्रिंटिंग लॉक होती है, तो QPDF WebAssembly से आप सुरक्षित रूप से पासवर्ड हटा सकते हैं।',
    why2: 'पासवर्ड और फ़ाइल दोनों आपके ब्राउज़र मेमोरी में ही रहते हैं।',
  },
  {
    slug: 'unlock-aadhaar-pdf',
    toolId: 'unlock-pdf',
    enRoute: '/unlock-aadhaar-pdf/',
    titleShort: 'आधार PDF पासवर्ड हटाएं मुफ़्त (सुरक्षित)',
    h1: 'ई-आधार (e-Aadhaar) और बैंक PDF अनलॉक करें',
    keyword: 'aadhaar pdf password kaise hataye',
    desc: 'ई-आधार और बैंक स्टेटमेंट PDF से पासवर्ड बिना किसी सर्वर अपलोड के हटाएं। 100% निजी, सीधे ब्राउज़र में चलता है।',
    why1: 'ई-आधार का पासवर्ड आपके नाम के पहले 4 बड़े अक्षर और जन्म वर्ष (जैसे RAVI1995) होता है। किसी बाहरी वेबसाइट पर आधार और पासवर्ड अपलोड करना जोखिम भरा है—यहाँ सब कुछ आपके फ़ोन में ही अनलॉक होता है।',
    why2: 'अनलॉक होने के बाद आप चाहें तो आधार संख्या के कुछ अंक छिपाने के लिए Redact PDF का भी उपयोग कर सकते हैं।',
  },
  {
    slug: 'protect-pdf',
    toolId: 'protect-pdf',
    titleShort: 'PDF में पासवर्ड लगाएं (AES-256) मुफ़्त',
    h1: 'PDF को AES-256 पासवर्ड से लॉक करें',
    keyword: 'pdf me password kaise lagaye',
    desc: 'अपने PDF दस्तावेज़ को मज़बूत AES-256 एन्क्रिप्शन से सुरक्षित करें। 100% निजी, सीधे ब्राउज़र में चलता है।',
    why1: 'वेतन पर्ची, अनुबंध या निजी रिपोर्ट भेजने से पहले उस पर AES-256 पासवर्ड लगाना ज़रूरी है।',
    why2: 'QPDF WebAssembly आपके डिवाइस पर ही एन्क्रिप्शन करता है और Adobe Reader व Chrome दोनों में पासवर्ड प्रॉम्प्ट के साथ खुलता है।',
  },
  {
    slug: 'ocr-pdf',
    toolId: 'ocr-pdf',
    titleShort: 'हिंदी और अंग्रेजी PDF OCR ऑनलाइन मुफ़्त',
    h1: 'स्कैन PDF को खोजने योग्य बनाएं (Hindi & English OCR)',
    keyword: 'hindi pdf ocr online',
    desc: 'स्कैन किए गए PDF से हिंदी और अंग्रेजी टेक्स्ट पहचानकर खोजने योग्य PDF बनाएं। 100% निजी, ब्राउज़र में चलता है।',
    why1: 'स्कैन की गई किताबों या फ़ोटो PDF में से टेक्स्ट कॉपी या सर्च नहीं हो पाता। Tesseract OCR की मदद से आप हिंदी (hin) और अंग्रेजी (eng) दोनों में टेक्स्ट पहचान सकते हैं।',
    why2: 'पहली बार भाषा डेटा डाउनलोड होने के बाद वह आपके ब्राउज़र में कैश हो जाता है।',
  },
  {
    slug: 'rotate-pdf',
    toolId: 'rotate-pages',
    titleShort: 'PDF पेज घुमाएं (90°/180°) ऑनलाइन मुफ़्त',
    h1: 'PDF पेजों को सही दिशा में घुमाएं (Rotate PDF)',
    keyword: 'pdf rotate kaise kare',
    desc: 'उलटे या तिरछे PDF पेजों को 90°, 180° या 270° घुमाकर सहेजें। 100% निजी, सीधे ब्राउज़र में चलता है।',
    why1: 'कई बार स्कैन करते समय कुछ पेज उलटे या आड़े आ जाते हैं। आप चुने हुए पेजों को लाइव थंबनेल देखकर घुमा सकते हैं।',
    why2: 'बिना गुणवत्ता खोए तुरंत नया PDF डाउनलोड करें।',
  },
  {
    slug: 'delete-pdf-pages',
    toolId: 'delete-pages',
    titleShort: 'PDF से अवांछित पेज हटाएं मुफ़्त',
    h1: 'PDF के पेज कैसे हटाएं (Delete PDF Pages)',
    keyword: 'pdf se page kaise hataye',
    desc: 'PDF में से खाली या अतिरिक्त पेज क्लिक करके हटाएं। 100% निजी, सीधे आपके ब्राउज़र में चलता है।',
    why1: 'बड़े दस्तावेज़ में से अनावश्यक कवर पेज या खाली पेज हटाकर फ़ाइल को साफ़ और छोटा बनाएं।',
    why2: 'रेंज (जैसे 2, 5-7) या थंबनेल पर क्लिक करके आसानी से पेज चुनें।',
  },
  {
    slug: 'reorder-pdf-pages',
    toolId: 'reorder-pages',
    titleShort: 'PDF पेजों का क्रम बदलें (Drag & Drop) मुफ़्त',
    h1: 'PDF पेज क्रम बदलें (Reorder Pages Hindi)',
    keyword: 'pdf page reorder kaise kare',
    desc: 'ड्रैग-एंड-ड्रॉप करके PDF पेजों को सही क्रम में लगाएं। 100% निजी, सीधे ब्राउज़र में चलता है।',
    why1: 'अगर स्कैनिंग में पेज आगे-पीछे हो गए हैं, तो उन्हें खींचकर या बटन से सही क्रम में जमाएं।',
    why2: 'हर पेज का थंबनेल दिखता है जिससे गलती की संभावना नहीं रहती।',
  },
  {
    slug: 'sign-pdf',
    toolId: 'add-signature',
    titleShort: 'PDF पर ऑनलाइन हस्ताक्षर (Signature) करें मुफ़्त',
    h1: 'PDF पर अपने हस्ताक्षर जोड़ें (Sign PDF Hindi)',
    keyword: 'pdf par signature kaise kare',
    desc: 'माउस या उंगली से हस्ताक्षर बनाएं, टाइप करें या फ़ोटो अपलोड करके PDF पर लगाएं। 100% निजी, ब्राउज़र में चलता है।',
    why1: 'दस्तावेज़ पर साइन करने के लिए प्रिंट निकालकर दोबारा स्कैन करने की ज़रूरत नहीं। सीधे ब्राउज़र में साफ़ हस्ताक्षर जोड़ें।',
    why2: 'आपका हस्ताक्षर कभी किसी सर्वर पर सेव नहीं होता।',
  },
  {
    slug: 'watermark-pdf',
    toolId: 'watermark',
    titleShort: 'PDF में वॉटरमार्क जोड़ें ऑनलाइन मुफ़्त',
    h1: 'PDF में टेक्स्ट या लोगो वॉटरमार्क लगाएं',
    keyword: 'pdf me watermark kaise lagaye',
    desc: 'हर पेज पर कस्टम टेक्स्ट या इमेज वॉटरमार्क, पारदर्शिता और कोण के साथ जोड़ें। 100% निजी, ब्राउज़र में चलता है।',
    why1: 'नोट्स, प्रश्नपत्र या बिज़नेस कोटेशन पर अपना नाम या "CONFIDENTIAL" वॉटरमार्क लगाएं।',
    why2: 'टाइल्ड (पूरे पेज पर) या केंद्रित वॉटरमार्क तुरंत तैयार करें।',
  },
  {
    slug: 'redact-pdf',
    toolId: 'redact-pdf',
    titleShort: 'PDF से संवेदनशील जानकारी हमेशा के लिए छुपाएं',
    h1: 'PDF रिडैक्ट करें – टेक्स्ट स्थायी रूप से हटाएं',
    keyword: 'pdf text hide redact kaise kare',
    desc: 'आधार नंबर, फ़ोन या निजी टेक्स्ट को काले बॉक्स से स्थायी रूप से मिटाएं। 100% निजी, ब्राउज़र में चलता है।',
    why1: 'केवल काला बॉक्स ऊपर रख देने से नीचे का टेक्स्ट कॉपी किया जा सकता है। हमारा True Redaction टूल रिडैक्ट किए गए पेज से नीचे का टेक्स्ट पूरी तरह हटा देता है।',
    why2: 'बैंक स्टेटमेंट, पते या फ़ोन नंबर सुरक्षित रूप से साझा करने के लिए बेहतरीन है।',
  },
  {
    slug: 'add-page-numbers-to-pdf',
    toolId: 'page-numbers',
    titleShort: 'PDF में पेज नंबर डालें ऑनलाइन मुफ़्त',
    h1: 'PDF के सभी पेजों पर पेज नंबर जोड़ें',
    keyword: 'pdf me page number kaise dale',
    desc: 'असाइनमेंट, प्रोजेक्ट और ई-बुक में कोने या बीच में पेज नंबर लगाएं। 100% निजी, ब्राउज़र में चलता है।',
    why1: 'असाइनमेंट, थीसिस या कानूनी दस्तावेज़ों पर 1/N या Page 1 फ़ॉर्मेट में साफ़ पेज नंबर जोड़ें।',
    why2: 'फ़ॉन्ट आकार, शुरुआती संख्या और स्थान खुद चुनें।',
  },
  {
    slug: 'pdf-to-word-docx',
    toolId: 'pdf-to-docx',
    titleShort: 'PDF को Word (DOCX) में बदलें मुफ़्त',
    h1: 'PDF से बेसिक Word (.docx) फ़ाइल बनाएं',
    keyword: 'pdf ko word me kaise badle',
    desc: 'PDF का टेक्स्ट और शीर्षक निकालकर संपादन योग्य DOCX फ़ाइल में बदलें। 100% निजी, ब्राउज़र में चलता है।',
    why1: 'डिजिटल PDF से टेक्स्ट कॉपी करने के बजाय सीधे .docx दस्तावेज़ प्राप्त करें ताकि आप उसे Word या Google Docs में एडिट कर सकें।',
    why2: 'यह टेक्स्ट-आधारित रूपांतरण पूरी तरह ऑफ़लाइन आपके ब्राउज़र में चलता है।',
  },
  {
    slug: 'crop-pdf',
    toolId: 'crop-pages',
    titleShort: 'PDF पेज क्रॉप करें (मार्जिन काटें) मुफ़्त',
    h1: 'PDF के किनारे क्रॉप करें (Crop PDF Hindi)',
    keyword: 'pdf crop kaise kare',
    desc: 'PDF पेजों के चारों ओर के अतिरिक्त सफेद या काले मार्जिन को काटें। 100% निजी, ब्राउज़र में चलता है।',
    why1: 'स्कैन या ई-बुक के अतिरिक्त बॉर्डर हटाकर पढ़ने और प्रिंट करने का अनुभव बेहतर बनाएं।',
    why2: 'पहले पेज का लाइव क्रॉप प्रिव्यू देखकर सटीक मार्जिन सेट करें।',
  },
];

export const HINDI_TOOL_PAGES: HindiToolPageSpec[] = HINDI_SEEDS.map((s) => ({
  slug: s.slug,
  route: `/hi/${s.slug}/`,
  enRoute: s.enRoute || `/${s.slug}/`,
  toolId: s.toolId,
  presetTargetKb: s.presetTargetKb,
  seoTitle: `${s.titleShort} | PDF Toolkit`,
  metaDescription: s.desc,
  h1: s.h1,
  lead: s.desc,
  primaryKeyword: s.keyword,
  howToSteps: [
    {
      title: 'अपनी फ़ाइल चुनें',
      detail:
        'ऊपर दिए बॉक्स में PDF या इमेज ड्रॉप करें या डिवाइस से चुनें। आपकी फ़ाइल कहीं अपलोड नहीं होती।',
    },
    {
      title: 'आवश्यक विकल्प सेट करें',
      detail:
        'अपनी ज़रूरत के अनुसार पेज रेंज, DPI, भाषा या पासवर्ड सेटिंग चुनें।',
    },
    {
      title: 'ब्राउज़र में प्रोसेस करें',
      detail:
        'बटन दबाएँ—WebAssembly और Web Worker आपके डिवाइस पर ही काम पूरा करेंगे।',
    },
    {
      title: 'तुरंत डाउनलोड करें',
      detail:
        'तैयार फ़ाइल का आकार या पेज संख्या जाँचें और सीधे अपने डिवाइस में सेव करें।',
    },
  ],
  features: [
    '100% ब्राउज़र-आधारित प्रोसेसिंग — फ़ाइलें कभी आपके डिवाइस से बाहर नहीं जातीं।',
    'मुफ़्त और बिना किसी वॉटरमार्क या साइन-अप के असीमित उपयोग।',
    'एक बार लोड होने के बाद मोबाइल और डेस्कटॉप पर ऑफ़लाइन काम करता है।',
    'ओपन-सोर्स WebAssembly इंजन पर आधारित सुरक्षित और तेज़ कार्य।',
  ],
  whyUseParagraphs: [s.why1, s.why2],
  faqs: [
    {
      question: 'क्या इस टूल में मेरी PDF फ़ाइल सर्वर पर अपलोड होती है?',
      answer:
        'नहीं। सब कुछ सीधे आपके ब्राउज़र की मेमोरी में WebAssembly से प्रोसेस होता है। आपकी फ़ाइलें कभी किसी सर्वर पर नहीं जातीं।',
    },
    {
      question: 'क्या मैं इसे मोबाइल फ़ोन पर और बिना इंटरनेट के चला सकता हूँ?',
      answer:
        'हाँ, Android Chrome, Edge और Firefox पर यह आसानी से चलता है और एक बार खुलने के बाद PWA के रूप में ऑफ़लाइन भी उपयोग किया जा सकता है।',
    },
    {
      question: 'क्या आउटपुट फ़ाइल में कोई वॉटरमार्क या सीमा होती है?',
      answer:
        'बिल्कुल नहीं। यह टूल पूरी तरह मुफ़्त है और कोई वॉटरमार्क नहीं जोड़ता।',
    },
    {
      question: s.extraQ || 'फ़ाइल सुरक्षित रखने के लिए क्या करें?',
      answer:
        s.extraA ||
        'प्रोसेसिंग के बाद डाउनलोड की गई फ़ाइल की जाँच कर लें। संवेदनशील दस्तावेज़ों के लिए आप Protect PDF से AES-256 पासवर्ड भी लगा सकते हैं।',
    },
  ],
}));

export function getHindiToolBySlug(
  slug: string | undefined
): HindiToolPageSpec | undefined {
  if (!slug) return undefined;
  const clean = slug.replace(/^\/+|\/+$/g, '');
  return HINDI_TOOL_PAGES.find((p) => p.slug === clean);
}

export function getHindiCounterpartRoute(enRoute: string): string | undefined {
  const match = HINDI_TOOL_PAGES.find((p) => p.enRoute === enRoute);
  return match?.route;
}
