// מבנה המערכת. הפורמט המלא: library/blueprint-format.md
window.BLUEPRINT = {
  id: 'bul-crm',
  name: 'בול משכנתאות · לידים ולקוחות',
  purpose: 'כל הלידים, הלקוחות ושיתופי הפעולה במקום אחד, וכל בוקר רשימה ברורה: למי חוזרים היום.',
  owner: 'שרי',
  style: 'clean-pro',
  styleOptions: ['clean-pro', 'bold-dark', 'soft-air'],
  brand: { accent: '#1c2d5a', logo: 'logo.png' },
  extraNav: [{ view: 'communities', label: 'קהילות', icon: 'map' }],
  cover: '',

  roles: [
    { id: 'owner', label: 'בעלי העסק', can: 'רואים ועורכים הכל, מוסיפים מתקשרים, מוחקים ומייצאים לאקסל' },
    { id: 'member', label: 'מתקשר', can: 'רואה את הלידים שלו, מתקשר, מעדכן סטטוס, "מתי לחזור" והערות. לא מוחק' }
  ],

  tables: [
    {
      id: 'leads', label: 'לידים', item: 'ליד', icon: 'users', gender: 'm',
      title: 'name', subtitle: 'address', status: 'status', date: 'next_call',
      board: true,
      fields: [
        { id: 'name', label: 'שם המשפחה', type: 'text', required: true },
        { id: 'phone', label: 'טלפון הבעל', type: 'phone' },
        { id: 'wife_name', label: 'שם האישה', type: 'text' },
        { id: 'wife_phone', label: 'טלפון האישה', type: 'phone' },
        { id: 'address', label: 'כתובת', type: 'text' },
        { id: 'city', label: 'עיר', type: 'text' },
        { id: 'status', label: 'סטטוס', type: 'status', options: [
          { v: 'לא התקשרתי', color: 'red' },
          { v: 'לא ענה', color: 'blue' },
          { v: 'יחזור אלינו', color: 'teal' },
          { v: 'לחזור אליו', color: 'orange' },
          { v: 'מעוניין', color: 'yellow' },
          { v: 'נסגר', color: 'green', done: true },
          { v: 'לא מעוניין', color: 'gray', done: true },
          { v: 'אין משכנתא', color: 'gray', done: true },
          { v: 'אחר', color: 'purple' }
        ] },
        { id: 'next_call', label: 'מתי לחזור', type: 'date' },
        { id: 'source', label: 'הגיע מ', type: 'select', options: ['אתר', 'רשימת שיחות', 'שיתוף פעולה', 'המלצה', 'וואטסאפ', 'אחר'] },
        { id: 'list', label: 'קהילה', type: 'relation', table: 'lists' },
        { id: 'partner', label: 'שיתוף פעולה', type: 'relation', table: 'partners' },
        { id: 'caller', label: 'מי מטפל', type: 'select', options: ['שרי', 'מתקשר 1', 'מתקשר 2'] },
        { id: 'need', label: 'מה צריך', type: 'select', options: ['מיחזור', 'משכנתא חדשה', 'הלוואה', 'לא ידוע'] },
        { id: 'bank', label: 'הבנק היום', type: 'select', options: ['מזרחי טפחות', 'פועלים', 'לאומי', 'דיסקונט', 'מרכנתיל', 'הבינלאומי', 'ירושלים', 'אחר'] },
        { id: 'email', label: 'מייל', type: 'email' },
        { id: 'id_number', label: 'תעודת זהות', type: 'idnum' },
        { id: 'amount', label: 'סכום משכנתא מבוקש', type: 'money' },
        { id: 'property_value', label: 'שווי הנכס', type: 'money' },
        { id: 'income', label: 'הכנסה חודשית', type: 'money' },
        { id: 'next_task', label: 'המשימה הבאה', type: 'text' },
        { id: 'notes', label: 'מה נאמר בשיחה', type: 'longtext' }
      ]
    },
    {
      id: 'clients', label: 'לקוחות', item: 'לקוח', icon: 'star', gender: 'm',
      title: 'name', subtitle: 'bank', status: 'stage', date: 'next_step', money: 'fee',
      board: true,
      fields: [
        { id: 'name', label: 'שם המשפחה', type: 'text', required: true },
        { id: 'phone', label: 'טלפון', type: 'phone', required: true },
        { id: 'phone2', label: 'טלפון נוסף', type: 'phone' },
        { id: 'email', label: 'מייל', type: 'email' },
        { id: 'stage', label: 'שלב', type: 'status', options: [
          { v: 'איסוף מסמכים', color: 'red' },
          { v: 'הוגש לבנקים', color: 'orange' },
          { v: 'אישור עקרוני', color: 'yellow' },
          { v: 'משא ומתן', color: 'blue' },
          { v: 'חתימות', color: 'purple' },
          { v: 'הסתיים', color: 'green', done: true }
        ] },
        { id: 'next_step', label: 'הצעד הבא עד', type: 'date' },
        { id: 'type', label: 'סוג', type: 'select', options: ['מיחזור', 'רכישת דירה', 'הלוואה', 'אחר'] },
        { id: 'bank', label: 'בנק', type: 'select', options: ['מזרחי טפחות', 'פועלים', 'לאומי', 'דיסקונט', 'מרכנתיל', 'הבינלאומי', 'ירושלים', 'אחר'] },
        { id: 'amount', label: 'סכום המשכנתא', type: 'money' },
        { id: 'fee', label: 'שכר טרחה', type: 'money' },
        { id: 'paid', label: 'שולם', type: 'checkbox' },
        { id: 'docs', label: 'מסמכים שחסרים', type: 'longtext' },
        { id: 'partner', label: 'הגיע דרך', type: 'relation', table: 'partners' },
        { id: 'notes', label: 'הערות', type: 'longtext' }
      ]
    },
    {
      id: 'partners', label: 'שיתופי פעולה', item: 'שיתוף פעולה', icon: 'map', gender: 'm',
      title: 'name', subtitle: 'contact', status: 'pstatus',
      fields: [
        { id: 'name', label: 'שם המקום', type: 'text', required: true },
        { id: 'kind', label: 'סוג', type: 'select', options: ['קהילה', 'ישיבה', 'בית כנסת', 'מתווך', 'עורך דין', 'שמאי', 'אחר'] },
        { id: 'contact', label: 'איש קשר', type: 'text' },
        { id: 'phone', label: 'טלפון', type: 'phone' },
        { id: 'phone2', label: 'טלפון נוסף', type: 'phone' },
        { id: 'email', label: 'מייל', type: 'email' },
        { id: 'city', label: 'עיר', type: 'text' },
        { id: 'pstatus', label: 'מצב', type: 'status', options: [
          { v: 'פעיל', color: 'green' },
          { v: 'בשיחות', color: 'yellow' },
          { v: 'לא פעיל', color: 'gray', done: true }
        ] },
        { id: 'deal', label: 'מה סיכמנו', type: 'longtext' },
        { id: 'notes', label: 'הערות', type: 'longtext' }
      ]
    },
    {
      id: 'lists', label: 'קהילות', item: 'קהילה', icon: 'list', gender: 'f',
      title: 'name', subtitle: 'partner', status: 'lstatus', date: 'started',
      fields: [
        { id: 'name', label: 'שם הקהילה', type: 'text', required: true },
        { id: 'partner', label: 'מאיזה שיתוף פעולה', type: 'relation', table: 'partners' },
        { id: 'lstatus', label: 'מצב', type: 'status', options: [
          { v: 'בעבודה', color: 'yellow' },
          { v: 'מחכה', color: 'blue' },
          { v: 'הסתיימה', color: 'green', done: true }
        ] },
        { id: 'started', label: 'התחלנו בתאריך', type: 'date' },
        { id: 'total', label: 'כמה משפחות ברשימה', type: 'number' },
        { id: 'notes', label: 'הערות', type: 'longtext' }
      ]
    },
    {
      // שיחות מוקלטות: נוצרות לבד מהעלאת הקלטה (מסך "העלאת הקלטה"), ומוצגות בלשונית "שיחות" בכרטיס הליד
      id: 'calls', label: 'הקלטות שיחות', item: 'שיחה', icon: 'phone', gender: 'f', noRelated: true,
      title: 'summary', subtitle: 'lead', date: 'call_date',
      fields: [
        { id: 'summary', label: 'סיכום קצר', type: 'longtext', required: true },
        { id: 'lead', label: 'ליד', type: 'relation', table: 'leads' },
        { id: 'call_date', label: 'תאריך השיחה', type: 'datetime' },
        { id: 'transcript', label: 'תמלול מלא', type: 'longtext' },
        { id: 'audio', label: 'קובץ ההקלטה', type: 'audio' },
        { id: 'file_name', label: 'שם הקובץ', type: 'text' },
        { id: 'uploaded_by', label: 'הועלה על ידי', type: 'text' }
      ]
    },
    {
      // משימות לחדר הסוכנים: נכתבות מהטלפון או מהמחשב, והסוכנים שבמחשב מבצעים אותן ומחזירים תוצאה לאישור
      id: 'agent_tasks', label: 'משימות לסוכנים', item: 'משימה', icon: 'star', gender: 'f', noRelated: true,
      title: 'text', subtitle: 'agent', status: 'status',
      fields: [
        { id: 'text', label: 'מה לעשות', type: 'longtext', required: true },
        { id: 'agent', label: 'סוכן', type: 'select', options: ['שירה', 'יואב', 'מאיה', 'רוני', 'טל'] },
        { id: 'status', label: 'מצב', type: 'status', options: [
          { v: 'ממתינה', color: 'orange' },
          { v: 'בעבודה', color: 'blue' },
          { v: 'לאישור', color: 'purple' },
          { v: 'אושרה', color: 'green', done: true }
        ] },
        { id: 'lead', label: 'ליד קשור', type: 'relation', table: 'leads' },
        { id: 'result', label: 'מה הסוכן החזיר', type: 'longtext' },
        { id: 'created_by', label: 'נכתב על ידי', type: 'text' }
      ]
    }
  ],

  dashboard: {
    kpis: [
      { label: 'לחזור היום (כולל מה שנשכח)', table: 'leads', period: 'due', where: { status: ['לא ענה', 'יחזור אלינו', 'לחזור אליו', 'מעוניין', 'אחר'] } },
      { label: 'לידים שעוד לא התקשרו', table: 'leads', count: { status: 'לא התקשרתי' } },
      { label: 'מעוניינים', table: 'leads', count: { status: 'מעוניין' } },
      { label: 'לקוחות בטיפול', table: 'clients', where: { stage: ['איסוף מסמכים', 'הוגש לבנקים', 'אישור עקרוני', 'משא ומתן', 'חתימות'] } }
    ],
    focus: { table: 'leads', where: { status: 'מעוניין' }, label: 'מעוניינים, לא לשכוח' },
    upcoming: { table: 'leads', field: 'next_call', days: 7 }
  },

  automations: [
    { label: 'מסך "להתקשר היום": כל מי שצריך לחזור אליו היום, וגם מי שנשכח מאתמול', status: 'פעיל' },
    { label: 'כפתור חיוג ווואטסאפ לבעל ולאישה בכל ליד', status: 'פעיל' },
    { label: 'התקדמות לכל רשימת שיחות (הליגמן, בית הלל): כמה טופלו, כמה נשארו', status: 'פעיל' },
    { label: 'ייצוא לאקסל של כל רשימה בלחיצה', status: 'פעיל' },
    { label: 'פניות מטופס האתר נכנסות לבד כליד חדש', status: 'בהמשך' },
    { label: 'כל מתקשר רואה רק את הלידים שלו', status: 'בהמשך, אחרי חיבור לענן' }
  ],

  publicForms: [],

  samples: {
    partners: [
      { id: 'p3', name: 'משרד תיווך (דוגמה)', kind: 'מתווך', contact: 'יעקב', phone: '050-1234567', city: 'בני ברק', pstatus: 'בשיחות' },
      { id: 'p4', name: 'משרד עורכי דין (דוגמה)', kind: 'עורך דין', contact: 'משה', phone: '052-7654321', city: 'ירושלים', pstatus: 'פעיל' },
      { id: 'p5', name: 'בית כנסת שכונתי (דוגמה)', kind: 'בית כנסת', contact: 'הגבאי', phone: '054-1112233', city: 'אלעד', pstatus: 'בשיחות' },
      { id: 'p6', name: 'שמאי (דוגמה)', kind: 'שמאי', contact: 'אהרן', phone: '053-4445566', city: 'מודיעין עילית', pstatus: 'לא פעיל' }
    ],
    lists: [
      { id: 'r3', name: 'בית כנסת שכונתי (דוגמה)', partner: 'p5', lstatus: 'מחכה', started: '', total: 120 },
      { id: 'r4', name: 'פניות מהאתר', partner: '', lstatus: 'בעבודה', started: '-30d', total: 0 },
      { id: 'r5', name: 'לקוחות עבר לבדיקה חוזרת', partner: '', lstatus: 'מחכה', started: '', total: 40 },
      { id: 'r6', name: 'רשימה שהסתיימה (דוגמה)', partner: 'p4', lstatus: 'הסתיימה', started: '-60d', total: 85 }
    ],
    leads: [
      { id: 'l1', name: 'כהן משה', phone: '050-1234567', wife_name: 'רחל', wife_phone: '052-1234567', address: 'רבי עקיבא 90', city: 'בני ברק', status: 'לחזור אליו', next_call: 'today', source: 'רשימת שיחות', list: 'r1', partner: 'p1', caller: 'שרי', need: 'מיחזור', bank: 'מזרחי טפחות', notes: 'ביקש שנתקשר אחרי 11' },
      { id: 'l2', name: 'לוי יעקב', phone: '052-7654321', wife_name: 'לאה', wife_phone: '', address: 'חזון איש 20', city: 'בני ברק', status: 'מעוניין', next_call: 'today', source: 'רשימת שיחות', list: 'r2', partner: 'p2', caller: 'מתקשר 1', need: 'מיחזור', bank: 'פועלים', notes: 'שולח יתרות מחר' },
      { id: 'l3', name: 'פרידמן אהרן', phone: '054-1112233', wife_name: 'שרה', wife_phone: '054-1112234', address: 'סוקולוב 10', city: 'בני ברק', status: 'לא ענה', next_call: '-1d', source: 'רשימת שיחות', list: 'r1', partner: 'p1', caller: 'מתקשר 1', need: 'לא ידוע' },
      { id: 'l4', name: 'גולדברג שמואל', phone: '053-4445566', wife_name: 'מרים', wife_phone: '', address: 'ירושלים 23', city: 'בני ברק', status: 'לא התקשרתי', next_call: '', source: 'רשימת שיחות', list: 'r2', partner: 'p2', caller: 'מתקשר 2' },
      { id: 'l5', name: 'וייס ישראל', phone: '058-9998877', wife_name: 'חיה', wife_phone: '058-9998878', address: 'בלוי 4', city: 'בני ברק', status: 'יחזור אלינו', next_call: '+2d', source: 'רשימת שיחות', list: 'r1', partner: 'p1', caller: 'שרי', need: 'מיחזור', bank: 'לאומי', notes: 'מתייעץ עם האישה' },
      { id: 'l6', name: 'רוזנברג חיים', phone: '050-3332211', wife_name: '', wife_phone: '', address: 'הרב קוק 19', city: 'בני ברק', status: 'לא התקשרתי', next_call: '', source: 'אתר', list: 'r4', caller: 'שרי', need: 'משכנתא חדשה', notes: 'השאיר פרטים בטופס באתר' },
      { id: 'l7', name: 'שפירא דוד', phone: '052-6667788', wife_name: 'בתיה', wife_phone: '', address: 'אור החיים 12', city: 'בני ברק', status: 'נסגר', next_call: '', source: 'רשימת שיחות', list: 'r2', partner: 'p2', caller: 'שרי', need: 'מיחזור', bank: 'דיסקונט', notes: 'עבר ללקוחות' },
      { id: 'l8', name: 'קליין מנחם', phone: '054-2223344', wife_name: 'אסתר', wife_phone: '', address: 'שטרסר 12', city: 'בני ברק', status: 'אין משכנתא', next_call: '', source: 'רשימת שיחות', list: 'r1', partner: 'p1', caller: 'מתקשר 1' },
      { id: 'l9', name: 'ברגר יוסף', phone: '050-5556677', wife_name: 'דבורה', wife_phone: '', address: 'נתיבות המשפט 61', city: 'מודיעין עילית', status: 'לחזור אליו', next_call: '+1d', source: 'המלצה', caller: 'שרי', need: 'משכנתא חדשה', notes: 'קונה דירה ראשונה' },
      { id: 'l10', name: 'אדלר נתן', phone: '052-8889900', wife_name: '', wife_phone: '', address: 'יהודה הלוי 11', city: 'בני ברק', status: 'לא מעוניין', next_call: '', source: 'רשימת שיחות', list: 'r1', partner: 'p1', caller: 'מתקשר 2' }
    ],
    clients: [
      { id: 'c1', name: 'שפירא דוד', phone: '052-6667788', stage: 'איסוף מסמכים', next_step: '+2d', type: 'מיחזור', bank: 'דיסקונט', amount: 850000, fee: 6500, paid: false, docs: 'תלושי שכר, דוח יתרות', partner: 'p2' },
      { id: 'c2', name: 'טננבוים צבי', phone: '053-1239876', stage: 'הוגש לבנקים', next_step: '+4d', type: 'רכישת דירה', bank: 'מזרחי טפחות', amount: 1400000, fee: 9000, paid: false },
      { id: 'c3', name: 'הורביץ מאיר', phone: '050-7418529', stage: 'אישור עקרוני', next_step: 'today', type: 'מיחזור', bank: 'פועלים', amount: 620000, fee: 5000, paid: false, partner: 'p1' },
      { id: 'c4', name: 'זילבר אברהם', phone: '054-9632587', stage: 'חתימות', next_step: '+1d', type: 'רכישת דירה', bank: 'לאומי', amount: 1150000, fee: 8000, paid: false, partner: 'p3' },
      { id: 'c5', name: 'גרוס עקיבא', phone: '052-3216549', stage: 'הסתיים', next_step: '', type: 'מיחזור', bank: 'מרכנתיל', amount: 540000, fee: 4500, paid: true, partner: 'p1' },
      { id: 'c6', name: 'דויטש בנימין', phone: '058-1472583', stage: 'הסתיים', next_step: '', type: 'מיחזור', bank: 'מזרחי טפחות', amount: 780000, fee: 6000, paid: true, partner: 'p2' }
    ]
  }
};
