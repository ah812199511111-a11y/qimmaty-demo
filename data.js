const SEED_VERSION = 'v3';
const SEED = {
  teachers: [
    {
      id: 't1', name: 'أ/ محمد سمير', subject: 'الرياضيات', stage: 'إعدادي', price: 80,
      students: 46, rating: 4.8, ratings: 132,
      vodafone: '01012345678', instapay: 'mohamed.samir@instapay',
      bio: 'مدرس رياضيات للمرحلة الإعدادية، خبرة 12 سنة. شرح مبسط وتدريبات على كل درس.',
      color: '#B6F23A',
      lessons: [
        { id: 'l1', title: 'الدرس 1: الأعداد النسبية', video: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4', duration: '18 دقيقة', free: true },
        { id: 'l2', title: 'الدرس 2: العمليات على الأعداد النسبية', video: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4', duration: '22 دقيقة', free: false },
        { id: 'l3', title: 'الدرس 3: التناسب والتناسب العكسي', video: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4', duration: '25 دقيقة', free: false }
      ],
      books: [
        { id: 'b1', title: 'ملزمة الوحدة الأولى (PDF)', price: 25 },
        { id: 'b2', title: 'كتاب المراجعات النهائية', price: 60 }
      ],
      live: { title: 'حصة لايف: مراجعة الوحدة الأولى', day: 'الخميس 8 مساء', seats: 25, taken: 17 },
      plan: ['ذاكر الدرس 1 وحل تدريباته', 'ذاكر الدرس 2', 'حل امتحان الوحدة الأولى', 'راجع أخطاءك من بنك الأخطاء'],
      exam: {
        id: 'e1', title: 'امتحان الوحدة الأولى', pass: 60,
        questions: [
          { q: 'ناتج جمع 5 + (-3) يساوي:', options: ['2', '-2', '8', '-8'], correct: 0 },
          { q: 'العدد النسبي 3/4 يساوي:', options: ['0.25', '0.5', '0.75', '1.25'], correct: 2 },
          { q: 'إذا كان 3 كراسات بـ 15 جنيه، فثمن 7 كراسات هو:', options: ['30', '35', '40', '45'], correct: 1 },
          { q: 'ناتج (-4) × (-6):', options: ['-24', '24', '-10', '10'], correct: 1 },
          { q: 'الكسر المكافئ لـ 2/3 هو:', options: ['4/9', '6/9', '3/2', '4/5'], correct: 1 }
        ]
      }
    },
    {
      id: 't2', name: 'أ/ سارة أحمد', subject: 'اللغة العربية', stage: 'ابتدائي', price: 50,
      students: 63, rating: 4.9, ratings: 201,
      vodafone: '01098765432', instapay: 'sara.ahmed@instapay',
      bio: 'مدرسة لغة عربية للمرحلة الابتدائية. تأسيس قراءة ونحو بأسلوب ممتع للأطفال.',
      color: '#22D3EE',
      lessons: [
        { id: 'l4', title: 'الدرس 1: الحروف الهجائية ومراجعة القراءة', video: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4', duration: '15 دقيقة', free: true },
        { id: 'l5', title: 'الدرس 2: المفرد والمثنى والجمع', video: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4', duration: '20 دقيقة', free: false }
      ],
      books: [{ id: 'b3', title: 'كراسة التدريبات', price: 30 }],
      live: { title: 'حصة لايف: قراءة نموذجية', day: 'السبت 6 مساء', seats: 25, taken: 9 },
      plan: ['ذاكر الدرس 1', 'حل تدريبات القراءة', 'ذاكر الدرس 2'],
      exam: {
        id: 'e2', title: 'امتحان المفرد والجمع', pass: 60,
        questions: [
          { q: 'مفرد كلمة "مدارس":', options: ['مدرس', 'مدرسة', 'دارس', 'مدار'], correct: 1 },
          { q: 'جمع كلمة "قلم":', options: ['قلوم', 'أقلام', 'قلمات', 'مقالم'], correct: 1 },
          { q: 'المثنى من كلمة "كتاب":', options: ['كتب', 'كتابان', 'كاتبان', 'مكتبة'], correct: 1 }
        ]
      }
    },
    {
      id: 't3', name: 'أ/ كريم فتحي', subject: 'العلوم', stage: 'إعدادي', price: 70,
      students: 38, rating: 4.7, ratings: 89,
      vodafone: '01122334455', instapay: 'karim.fathy@instapay',
      bio: 'مدرس علوم للمرحلة الإعدادية. تجارب عملية مصورة وشرح بالرسومات.',
      color: '#2DD4BF',
      lessons: [
        { id: 'l6', title: 'الدرس 1: المادة وتركيبها', video: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4', duration: '20 دقيقة', free: true },
        { id: 'l7', title: 'الدرس 2: الذرة والجزيء', video: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4', duration: '24 دقيقة', free: false }
      ],
      books: [{ id: 'b4', title: 'ملزمة التجارب العملية', price: 35 }],
      live: { title: 'حصة لايف: تجربة الذرة', day: 'الأحد 7 مساء', seats: 25, taken: 21 },
      plan: ['ذاكر الدرس 1', 'شاهد تجربة الذرة', 'ذاكر الدرس 2'],
      exam: null
    },
    {
      id: 't4', name: 'أ/ هبة مصطفى', subject: 'الفيزياء', stage: 'ثانوي', price: 120,
      students: 51, rating: 4.9, ratings: 176,
      vodafone: '01233445566', instapay: 'heba.m@instapay',
      bio: 'مدرسة فيزياء للثانوية العامة. حل مسائل خطوة بخطوة وامتحانات إلكترونية أسبوعية.',
      color: '#7DD3FC',
      lessons: [
        { id: 'l8', title: 'الدرس 1: الكميات الفيزيائية والوحدات', video: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4', duration: '30 دقيقة', free: true },
        { id: 'l9', title: 'الدرس 2: الحركة الخطية', video: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4', duration: '35 دقيقة', free: false }
      ],
      books: [{ id: 'b5', title: 'كتاب مسائل الفيزياء', price: 75 }],
      live: { title: 'حصة لايف: مسائل الحركة', day: 'الثلاثاء 9 مساء', seats: 25, taken: 23 },
      plan: ['ذاكر الدرس 1', 'حل مسائل الوحدة', 'ذاكر الدرس 2'],
      exam: null
    }
  ],
  commissionPct: 15
};

function seedIfNeeded() {
  if (localStorage.getItem('ostadi_seed') !== SEED_VERSION) {
    localStorage.setItem('ostadi_teachers', JSON.stringify(SEED.teachers));
    localStorage.setItem('ostadi_seed', SEED_VERSION);
  }
  if (!localStorage.getItem('ostadi_subs')) {
    localStorage.setItem('ostadi_subs', JSON.stringify([
      { id: 's1', teacherId: 't1', studentName: 'يوسف أحمد', phone: '01055500011', ref: 'TXN-8841', status: 'active', date: '2026-11-24' },
      { id: 's2', teacherId: 't1', studentName: 'مريم خالد', phone: '01055500022', ref: 'TXN-9102', status: 'pending', date: '2026-11-30' },
      { id: 's3', teacherId: 't2', studentName: 'عمر سيد', phone: '01055500033', ref: 'TXN-7734', status: 'active', date: '2026-11-20' }
    ]));
  }
}
seedIfNeeded();

function getTeachers() { return JSON.parse(localStorage.getItem('ostadi_teachers')); }
function saveTeachers(t) { localStorage.setItem('ostadi_teachers', JSON.stringify(t)); }
function getSubs() { return JSON.parse(localStorage.getItem('ostadi_subs')); }
function saveSubs(s) { localStorage.setItem('ostadi_subs', JSON.stringify(s)); }
function getStudentSession() { return localStorage.getItem('ostadi_student_phone'); }
function setStudentSession(p) { localStorage.setItem('ostadi_student_phone', p); }
function getTeacherSession() { return localStorage.getItem('ostadi_teacher_id'); }
function setTeacherSession(id) { id ? localStorage.setItem('ostadi_teacher_id', id) : localStorage.removeItem('ostadi_teacher_id'); }
function getBrand() {
  const qs = new URLSearchParams(location.search).get('brand');
  return 'قِمّتي';
}
