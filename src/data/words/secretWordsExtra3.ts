import { SecretWordItem } from '../../types/game';

// كلمة السر: الدفعة الرابعة (+84 بطاقة عربية + إنجليزية جديدة بالكامل — ليصل الإجمالي إلى 336 بطاقة)
export const SECRET_WORDS_EXTRA_3: SecretWordItem[] = [
  // مشاهير / Celebrities (16)
  {
    id: 'sw3-ibra',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'زلاتان إبراهيموفيتش', en: 'Zlatan Ibrahimovic' },
    forbidden: {
      ar: ['السويد', 'ميلان', 'مقصية', 'أسد', 'مهاجم', 'تايكوندو', 'مغرور'],
      en: ['Sweden', 'AC Milan', 'Bicycle Kick', 'Lion', 'Striker', 'Taekwondo', 'Ego'],
    },
  },
  {
    id: 'sw3-beckham',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'ديفيد بيكهام', en: 'David Beckham' },
    forbidden: {
      ar: ['إنجلترا', 'مانشستر', 'ركلة حرة', 'إنتر ميامي', 'أنيق', 'رقم 7', 'كرة قدم'],
      en: ['England', 'Manchester', 'Free Kick', 'Inter Miami', 'Fashion', 'Number 7', 'Football'],
    },
  },
  {
    id: 'sw3-ramos',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'سيرخيو راموس', en: 'Sergio Ramos' },
    forbidden: {
      ar: ['إسبانيا', 'ريال مدريد', 'مدافع', 'رأسية', 'الدقيقة 93', 'بطاقة حمراء', 'قائد'],
      en: ['Spain', 'Real Madrid', 'Defender', 'Header', 'Minute 93', 'Red Card', 'Captain'],
    },
  },
  {
    id: 'sw3-curry',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'ستيفن كوري', en: 'Stephen Curry' },
    forbidden: {
      ar: ['كرة سلة', 'ثلاثية', 'ووريورز', 'رقم 30', 'تصويب', 'أمريكا', 'رمية'],
      en: ['Basketball', 'Three-Pointer', 'Warriors', 'Number 30', 'Shooter', 'USA', 'NBA'],
    },
  },
  {
    id: 'sw3-bolt',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'يوسين بولت', en: 'Usain Bolt' },
    forbidden: {
      ar: ['عداء', 'جامايكا', 'أسرع رجل', 'مئة متر', 'أولمبياد', 'برق', 'سباق'],
      en: ['Sprinter', 'Jamaica', 'Fastest Man', '100m', 'Olympics', 'Lightning', 'Race'],
    },
  },
  {
    id: 'sw3-nadal',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'رافائيل نادال', en: 'Rafael Nadal' },
    forbidden: {
      ar: ['تنس', 'إسبانيا', 'رولان غاروس', 'ملاعب ترابية', 'مضرب', 'يساري', 'غراند سلام'],
      en: ['Tennis', 'Spain', 'Roland Garros', 'Clay Court', 'Racket', 'Lefty', 'Grand Slam'],
    },
  },
  {
    id: 'sw3-hamilton',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'لويس هاميلتون', en: 'Lewis Hamilton' },
    forbidden: {
      ar: ['فورمولا 1', 'مرسيدس', 'فيراري', 'بريطانيا', 'سائق سباق', 'حلبة', 'سرعة'],
      en: ['Formula 1', 'Mercedes', 'Ferrari', 'Britain', 'Driver', 'Track', 'Speed'],
    },
  },
  {
    id: 'sw3-einstein',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'ألبرت أينشتاين', en: 'Albert Einstein' },
    forbidden: {
      ar: ['فيزياء', 'النسبية', 'عبقري', 'شعر أبيض', 'عالم', 'نوبل', 'معادلة'],
      en: ['Physics', 'Relativity', 'Genius', 'White Hair', 'Scientist', 'Nobel', 'Formula'],
    },
  },
  {
    id: 'sw3-newton',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'إسحاق نيوتن', en: 'Isaac Newton' },
    forbidden: {
      ar: ['تفاحة', 'جاذبية', 'قوانين الحركة', 'فيزياء', 'شجرة', 'عالم', 'بريطانيا'],
      en: ['Apple', 'Gravity', 'Laws of Motion', 'Physics', 'Tree', 'Scientist', 'Britain'],
    },
  },
  {
    id: 'sw3-khwarizmi',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'الخوارزمي', en: 'Al-Khwarizmi' },
    forbidden: {
      ar: ['رياضيات', 'الجبر', 'خوارزمية', 'عالم عربي', 'بغداد', 'أرقام', 'حساب'],
      en: ['Math', 'Algebra', 'Algorithm', 'Arab Scholar', 'Baghdad', 'Numbers', 'House of Wisdom'],
    },
  },
  {
    id: 'sw3-ibnsina',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'ابن سينا', en: 'Avicenna' },
    forbidden: {
      ar: ['طب', 'القانون في الطب', 'فيلسوف', 'عالم مسلم', 'علاج', 'دواء', 'شيخ الرئيس'],
      en: ['Medicine', 'Canon', 'Philosopher', 'Muslim Scholar', 'Cure', 'Doctor', 'Healing'],
    },
  },
  {
    id: 'sw3-brucelee',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'بروس لي', en: 'Bruce Lee' },
    forbidden: {
      ar: ['كونغ فو', 'فنون قتالية', 'صين', 'بدلة صفراء', 'نينجا', 'أفلام', 'ركلة'],
      en: ['Kung Fu', 'Martial Arts', 'China', 'Yellow Suit', 'Nunchucks', 'Movies', 'Kick'],
    },
  },
  {
    id: 'sw3-omarsharif',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'عمر الشريف', en: 'Omar Sharif' },
    forbidden: {
      ar: ['مصر', 'هوليوود', 'لورانس العرب', 'دكتور جيفاغو', 'ممثل', 'عالمي', 'فاتن حمامة'],
      en: ['Egypt', 'Hollywood', 'Lawrence of Arabia', 'Doctor Zhivago', 'Actor', 'Global', 'Cinema'],
    },
  },
  {
    id: 'sw3-majed',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'ماجد المهندس', en: 'Majid Al Muhandis' },
    forbidden: {
      ar: ['العراق', 'مغني', 'برنس الغناء', 'رومانسي', 'حفلة', 'أغنية', 'عود'],
      en: ['Iraq', 'Singer', 'Prince', 'Romantic', 'Concert', 'Song', 'Oud'],
    },
  },
  {
    id: 'sw3-rached',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'راشد الماجد', en: 'Rashed Al Majed' },
    forbidden: {
      ar: ['السعودية', 'السندباد', 'خليجي', 'مغني', 'أغنية', 'حفلة', 'موسيقى'],
      en: ['Saudi Arabia', 'Sinbad', 'Gulf', 'Singer', 'Song', 'Concert', 'Music'],
    },
  },
  {
    id: 'sw3-duraid',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'دريد لحام', en: 'Duraid Lahham' },
    forbidden: {
      ar: ['غوار الطوشة', 'سوريا', 'صح النوم', 'كوميديا', 'طربوش', 'ممثل', 'مسرح'],
      en: ['Ghawwar', 'Syria', 'Comedy', 'Fez', 'Actor', 'Theater', 'Classic'],
    },
  },

  // حيوانات / Animals (20)
  {
    id: 'sw3-snowleopard',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'فهد الثلوج', en: 'Snow Leopard' },
    forbidden: {
      ar: ['جبال', 'ثلج', 'نمر', 'ذيل طويل', 'فرو أبيض', 'آسيا', 'نادر'],
      en: ['Mountains', 'Snow', 'Leopard', 'Long Tail', 'White Fur', 'Asia', 'Rare'],
    },
  },
  {
    id: 'sw3-jaguar',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'جاغوار', en: 'Jaguar' },
    forbidden: {
      ar: ['الأمازون', 'بقع', 'سنور', 'سيارة', 'غابة', 'فك قوي', 'أمريكا الجنوبية'],
      en: ['Amazon', 'Spots', 'Big Cat', 'Car Brand', 'Jungle', 'Strong Bite', 'South America'],
    },
  },
  {
    id: 'sw3-honeybadger',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'غرير العسل', en: 'Honey Badger' },
    forbidden: {
      ar: ['شجاع', 'عنيد', 'أفاعي', 'إفريقيا', 'لا يخاف', 'خلية نحل', 'مفترس'],
      en: ['Fearless', 'Tough', 'Snakes', 'Africa', 'Brave', 'Honeycomb', 'Predator'],
    },
  },
  {
    id: 'sw3-jerboa',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'يربوع', en: 'Jerboa' },
    forbidden: {
      ar: ['صحراء', 'قفز', 'قارض', 'أذنان كبيرتان', 'ليل', 'ذيل طويل', 'رمل'],
      en: ['Desert', 'Jump', 'Rodent', 'Big Ears', 'Night', 'Long Tail', 'Sand'],
    },
  },
  {
    id: 'sw3-anaconda',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'أناكوندا', en: 'Anaconda' },
    forbidden: {
      ar: ['أفعى ضخمة', 'الأمازون', 'خنق', 'نهر', 'ثعبان', 'غابة', 'فيلم'],
      en: ['Giant Snake', 'Amazon', 'Squeeze', 'River', 'Serpent', 'Jungle', 'Movie'],
    },
  },
  {
    id: 'sw3-iguana',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'إغوانا', en: 'Iguana' },
    forbidden: {
      ar: ['سحلية', 'أخضر', 'ذيل طويل', 'أشواك ظهر', 'زواحف', 'استوائي', 'أوراق'],
      en: ['Lizard', 'Green', 'Long Tail', 'Spines', 'Reptile', 'Tropical', 'Leaves'],
    },
  },
  {
    id: 'sw3-armadillo',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'مدرّع', en: 'Armadillo' },
    forbidden: {
      ar: ['درع', 'يتكور', 'صدفة', 'أمريكا', 'حفر', 'حشرات', 'صلب'],
      en: ['Armor', 'Roll Up', 'Shell', 'America', 'Dig', 'Bugs', 'Hard'],
    },
  },
  {
    id: 'sw3-reindeer',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'رنة', en: 'Reindeer' },
    forbidden: {
      ar: ['سانتا', 'زلاجة', 'قرون', 'ثلج', 'القطب الشمالي', 'شتاء', 'غزال'],
      en: ['Santa', 'Sleigh', 'Antlers', 'Snow', 'North Pole', 'Winter', 'Deer'],
    },
  },
  {
    id: 'sw3-bison',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'بيسون', en: 'Bison' },
    forbidden: {
      ar: ['جاموس أمريكي', 'صوف كثيف', 'قرون', 'سهول', 'ضخم', 'رعي', 'سنام'],
      en: ['Buffalo', 'Thick Fur', 'Horns', 'Plains', 'Huge', 'Graze', 'Hump'],
    },
  },
  {
    id: 'sw3-lemur',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'ليمور', en: 'Lemur' },
    forbidden: {
      ar: ['مدغشقر', 'ذيل مخطط', 'أبيض وأسود', 'قرد', 'قفز', 'كينغ جوليان', 'أشجار'],
      en: ['Madagascar', 'Striped Tail', 'Black and White', 'Primate', 'Jump', 'King Julien', 'Trees'],
    },
  },
  {
    id: 'sw3-toucan',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'طوقان', en: 'Toucan' },
    forbidden: {
      ar: ['منقار ملون', 'طائر', 'استوائي', 'غابة', 'فواكه', 'برتقالي', 'أسود'],
      en: ['Colorful Beak', 'Bird', 'Tropical', 'Rainforest', 'Fruit', 'Orange', 'Black'],
    },
  },
  {
    id: 'sw3-kiwi',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'طائر الكيوي', en: 'Kiwi Bird' },
    forbidden: {
      ar: ['نيوزيلندا', 'لا يطير', 'منقار طويل', 'فاكهة', 'صغير', 'بني', 'ليل'],
      en: ['New Zealand', 'Flightless', 'Long Beak', 'Fruit', 'Small', 'Brown', 'Night'],
    },
  },
  {
    id: 'sw3-seagull',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'نورس', en: 'Seagull' },
    forbidden: {
      ar: ['شاطئ', 'بحر', 'طائر أبيض', 'يسرق أكل', 'سمك', 'ميناء', 'تحليق'],
      en: ['Beach', 'Sea', 'White Bird', 'Steal Food', 'Fish', 'Harbor', 'Soar'],
    },
  },
  {
    id: 'sw3-orca',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'حوت قاتل', en: 'Orca' },
    forbidden: {
      ar: ['أبيض وأسود', 'أوركا', 'محيط', 'مفترس', 'زعنفة', 'ذكي', 'فقمة'],
      en: ['Black and White', 'Killer Whale', 'Ocean', 'Predator', 'Fin', 'Smart', 'Seal'],
    },
  },
  {
    id: 'sw3-hammerhead',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'قرش مطرقة', en: 'Hammerhead Shark' },
    forbidden: {
      ar: ['رأس عريض', 'سمكة', 'محيط', 'أداة', 'مفترس', 'عيون جانبية', 'زعنفة'],
      en: ['Wide Head', 'Fish', 'Ocean', 'Tool', 'Predator', 'Side Eyes', 'Fin'],
    },
  },
  {
    id: 'sw3-mantaray',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'شيطان البحر', en: 'Manta Ray' },
    forbidden: {
      ar: ['أجنحة', 'مسطح', 'قاع البحر', 'غوص', 'ذيل', 'محيط', 'سباحة'],
      en: ['Wings', 'Flat', 'Seabed', 'Diving', 'Tail', 'Ocean', 'Glide'],
    },
  },
  {
    id: 'sw3-salmon',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'سلمون', en: 'Salmon' },
    forbidden: {
      ar: ['سمك وردي', 'سوشي', 'شلال', 'نهر', 'سباحة عكس التيار', 'دب', 'أوميغا'],
      en: ['Pink Fish', 'Sushi', 'Waterfall', 'River', 'Upstream', 'Bear', 'Omega'],
    },
  },
  {
    id: 'sw3-squid',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'حبار', en: 'Squid' },
    forbidden: {
      ar: ['حبر أسود', 'أذرع', 'كاليماري', 'محيط', 'أخطبوط', 'مقلي', 'مجسات'],
      en: ['Ink', 'Tentacles', 'Calamari', 'Ocean', 'Octopus', 'Fried', 'Sea'],
    },
  },
  {
    id: 'sw3-ladybug',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'دعسوقة', en: 'Ladybug' },
    forbidden: {
      ar: ['أحمر', 'نقاط سوداء', 'حشرة صغيرة', 'ورقة شجر', 'حظ', 'طيران', 'حديقة'],
      en: ['Red', 'Black Spots', 'Tiny Bug', 'Leaf', 'Luck', 'Fly', 'Garden'],
    },
  },
  {
    id: 'sw3-locust',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'جرادة', en: 'Locust' },
    forbidden: {
      ar: ['سرب', 'قفز', 'حقل', 'محاصيل', 'حشرة', 'خضراء', 'أجنحة'],
      en: ['Swarm', 'Jump', 'Field', 'Crops', 'Insect', 'Green', 'Wings'],
    },
  },

  // طعام ومشروبات / Food & Drinks (14)
  {
    id: 'sw3-shishbarak',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'شيشبرك', en: 'Shish Barak' },
    forbidden: {
      ar: ['عجين محشي', 'لبن مطبوخ', 'ثوم', 'كزبرة', 'لحمة', 'شامية', 'أرز'],
      en: ['Dumplings', 'Yogurt Sauce', 'Garlic', 'Cilantro', 'Meat', 'Levantine', 'Rice'],
    },
  },
  {
    id: 'sw3-mujadara',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'مجدرة', en: 'Mujadara' },
    forbidden: {
      ar: ['عدس', 'أرز', 'بصل مقلي', 'برغل', 'لبن', 'زيت زيتون', 'مكمور'],
      en: ['Lentils', 'Rice', 'Crispy Onion', 'Bulgur', 'Yogurt', 'Olive Oil', 'Comfort Food'],
    },
  },
  {
    id: 'sw3-sayadieh',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'صيادية سمك', en: 'Sayadieh' },
    forbidden: {
      ar: ['أرز بني', 'سمك', 'بصل مكرمل', 'كمون', 'صنوبر', 'بحر', 'صلصة طحينية'],
      en: ['Brown Rice', 'Fish', 'Caramelized Onion', 'Cumin', 'Pine Nuts', 'Seafood', 'Tahini'],
    },
  },
  {
    id: 'sw3-shakshuka',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'شكشوكة', en: 'Shakshuka' },
    forbidden: {
      ar: ['بيض', 'بندورة', 'فطور', 'مقلاة', 'بصل', 'فلفل حار', 'خبز'],
      en: ['Eggs', 'Tomato', 'Breakfast', 'Skillet', 'Onion', 'Chili', 'Bread'],
    },
  },
  {
    id: 'sw3-arayes',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'عرايس لحمة', en: 'Arayes' },
    forbidden: {
      ar: ['خبز محشي', 'كفتة', 'مشوي', 'فحم', 'بقدونس', 'طماطم', 'مقرمش'],
      en: ['Stuffed Pita', 'Kofta', 'Grilled', 'Charcoal', 'Parsley', 'Tomato', 'Crispy'],
    },
  },
  {
    id: 'sw3-masoub',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'معصوب', en: 'Masoub' },
    forbidden: {
      ar: ['موز', 'عسل', 'قشطة', 'فطير', 'اليمن', 'السعودية', 'فطور'],
      en: ['Banana', 'Honey', 'Cream', 'Flatbread', 'Yemen', 'Saudi', 'Breakfast'],
    },
  },
  {
    id: 'sw3-dolma',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'دولمة عراقية', en: 'Iraqi Dolma' },
    forbidden: {
      ar: ['محشي', 'بصل', 'سلق', 'دبس رمان', 'أرز', 'العراق', 'قدر'],
      en: ['Stuffed', 'Onion', 'Chard', 'Pomegranate', 'Rice', 'Iraq', 'Pot'],
    },
  },
  {
    id: 'sw3-harira',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'حريرة مغربية', en: 'Harira' },
    forbidden: {
      ar: ['شوربة', 'المغرب', 'رمضان', 'حمص', 'عدس', 'طماطم', 'تمر'],
      en: ['Soup', 'Morocco', 'Ramadan', 'Chickpeas', 'Lentils', 'Tomato', 'Dates'],
    },
  },
  {
    id: 'sw3-biryani',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'برياني دجاج', en: 'Chicken Biryani' },
    forbidden: {
      ar: ['أرز', 'بهارات هندية', 'زعفران', 'دجاج', 'حار', 'كاجو', 'نعناع'],
      en: ['Rice', 'Indian Spices', 'Saffron', 'Chicken', 'Spicy', 'Cashew', 'Mint'],
    },
  },
  {
    id: 'sw3-paella',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'باييلا', en: 'Paella' },
    forbidden: {
      ar: ['إسبانيا', 'أرز أصفر', 'مأكولات بحرية', 'جمبري', 'مقلاة كبيرة', 'زعفران', 'بلنسية'],
      en: ['Spain', 'Yellow Rice', 'Seafood', 'Shrimp', 'Big Pan', 'Saffron', 'Valencia'],
    },
  },
  {
    id: 'sw3-alfredo',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'فوتوشيني ألفريدو', en: 'Fettuccine Alfredo' },
    forbidden: {
      ar: ['كريمة بيضاء', 'باستا', 'دجاج', 'فطر', 'بارميزان', 'إيطاليا', 'ثوم'],
      en: ['White Sauce', 'Pasta', 'Chicken', 'Mushroom', 'Parmesan', 'Italy', 'Garlic'],
    },
  },
  {
    id: 'sw3-cheesecake',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'تشيزكيك', en: 'Cheesecake' },
    forbidden: {
      ar: ['جبنة كريمية', 'بسكويت', 'توت', 'فراولة', 'حلوى باردة', 'زبدة', 'كعكة'],
      en: ['Cream Cheese', 'Biscuit Crust', 'Berry', 'Strawberry', 'Chilled Dessert', 'Butter', 'Cake'],
    },
  },
  {
    id: 'sw3-macaron',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'ماكرون', en: 'Macaron' },
    forbidden: {
      ar: ['فرنسا', 'ألوان', 'لوز', 'بسكويت صغير', 'كريمة', 'باريس', 'حلوى'],
      en: ['France', 'Pastel', 'Almond', 'Tiny Cookie', 'Filling', 'Paris', 'Sweet'],
    },
  },
  {
    id: 'sw3-milkshake',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'ميلك شيك', en: 'Milkshake' },
    forbidden: {
      ar: ['آيس كريم', 'حليب', 'خلاط', 'بارد', 'شفاط', 'أوريو', 'كريمة'],
      en: ['Ice Cream', 'Milk', 'Blender', 'Cold', 'Straw', 'Oreo', 'Whipped Cream'],
    },
  },

  // مدن وأماكن / Places (14)
  {
    id: 'sw3-jerash',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'جرش', en: 'Jerash' },
    forbidden: {
      ar: ['الأردن', 'أعمدة رومانية', 'مهرجان', 'مدرج', 'آثار', 'الشمال', 'بوابة'],
      en: ['Jordan', 'Roman Columns', 'Festival', 'Theater', 'Ruins', 'North', 'Arch'],
    },
  },
  {
    id: 'sw3-nablus',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'نابلس', en: 'Nablus' },
    forbidden: {
      ar: ['فلسطين', 'كنافة', 'صابون', 'زيت زيتون', 'جبل عيبال', 'الضفة', 'حلوى'],
      en: ['Palestine', 'Kunafa', 'Olive Soap', 'Olive Oil', 'Mountain', 'West Bank', 'Dessert'],
    },
  },
  {
    id: 'sw3-baalbek',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'بعلبك', en: 'Baalbek' },
    forbidden: {
      ar: ['لبنان', 'قلعة', 'أعمدة ضخمة', 'البقاع', 'رومان', 'مهرجان', 'صفيحة'],
      en: ['Lebanon', 'Ruins', 'Giant Pillars', 'Bekaa', 'Romans', 'Festival', 'Temple'],
    },
  },
  {
    id: 'sw3-abha',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'أبها', en: 'Abha' },
    forbidden: {
      ar: ['السعودية', 'عسير', 'ضباب', 'جبال', 'تلفريك', 'باردة', 'جنوب'],
      en: ['Saudi Arabia', 'Asir', 'Fog', 'Mountains', 'Cable Car', 'Cool Weather', 'South'],
    },
  },
  {
    id: 'sw3-giza',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'الأهرامات', en: 'Pyramids of Giza' },
    forbidden: {
      ar: ['مصر', 'أبو الهول', 'فراعنة', 'خوفو', 'صحراء', 'مثلث', 'عجائب الدنيا'],
      en: ['Egypt', 'Sphinx', 'Pharaohs', 'Khufu', 'Desert', 'Triangle', 'Wonder'],
    },
  },
  {
    id: 'sw3-luxor',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'الأقصر', en: 'Luxor' },
    forbidden: {
      ar: ['مصر', 'معبد الكرنك', 'وادي الملوك', 'النيل', 'جنوب', 'توت عنخ آمون', 'مناطيد'],
      en: ['Egypt', 'Karnak Temple', 'Valley of Kings', 'Nile', 'South', 'Tutankhamun', 'Balloons'],
    },
  },
  {
    id: 'sw3-chefchaouen',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'شفشاون', en: 'Chefchaouen' },
    forbidden: {
      ar: ['المغرب', 'المدينة الزرقاء', 'جبال الريف', 'بيوت', 'أزرق', 'صور', 'شمال'],
      en: ['Morocco', 'Blue City', 'Rif Mountains', 'Houses', 'Blue', 'Photos', 'North'],
    },
  },
  {
    id: 'sw3-petra-monaco',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'موناكو', en: 'Monaco' },
    forbidden: {
      ar: ['أغنياء', 'يخوت', 'فورمولا 1', 'فرنسا', 'إمارة صغيرة', 'أوروبا', 'بحر متوسط'],
      en: ['Wealthy', 'Yachts', 'Formula 1', 'France', 'Tiny State', 'Europe', 'Mediterranean'],
    },
  },
  {
    id: 'sw3-geneva',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'جنيف', en: 'Geneva' },
    forbidden: {
      ar: ['سويسرا', 'نافورة', 'الأمم المتحدة', 'بحيرة', 'ساعات', 'سلام', 'مؤتمرات'],
      en: ['Switzerland', 'Fountain', 'United Nations', 'Lake', 'Watches', 'Peace', 'Summits'],
    },
  },
  {
    id: 'sw3-florence',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'فلورنسا', en: 'Florence' },
    forbidden: {
      ar: ['إيطاليا', 'نهضة', 'توسكانا', 'فن', 'قبة', 'ليوناردو', 'متاحف'],
      en: ['Italy', 'Renaissance', 'Tuscany', 'Art', 'Dome', 'Da Vinci', 'Museums'],
    },
  },
  {
    id: 'sw3-kyoto',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'كيوتو', en: 'Kyoto' },
    forbidden: {
      ar: ['اليابان', 'معابد', 'ساكورا', 'خيزران', 'قديمة', 'تقليدية', 'كيمونو'],
      en: ['Japan', 'Temples', 'Sakura', 'Bamboo', 'Ancient', 'Traditional', 'Kimono'],
    },
  },
  {
    id: 'sw3-sydney',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'سيدني', en: 'Sydney' },
    forbidden: {
      ar: ['أستراليا', 'دار الأوبرا', 'جسر', 'كنغر', 'ألعاب نارية', 'ميناء', 'شاطئ'],
      en: ['Australia', 'Opera House', 'Harbour Bridge', 'Kangaroo', 'Fireworks', 'Bay', 'Beach'],
    },
  },
  {
    id: 'sw3-toronto',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'تورونتو', en: 'Toronto' },
    forbidden: {
      ar: ['كندا', 'برج سي إن', 'نياجرا', 'باردة', 'ثلج', 'أمريكا الشمالية', 'هوكي'],
      en: ['Canada', 'CN Tower', 'Niagara', 'Cold', 'Snow', 'North America', 'Hockey'],
    },
  },
  {
    id: 'sw3-edinburgh',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'إدنبرة', en: 'Edinburgh' },
    forbidden: {
      ar: ['اسكتلندا', 'قلعة', 'هاري بوتر', 'مطر', 'تنورة رجالية', 'مزمار', 'بريطانيا'],
      en: ['Scotland', 'Castle', 'Harry Potter', 'Rain', 'Kilt', 'Bagpipes', 'UK'],
    },
  },

  // أغراض ومنزل / Objects (10)
  {
    id: 'sw3-laptop',
    categoryId: 'objects',
    category: { ar: 'أشياء ومفاهيم', en: 'Everyday Items' },
    word: { ar: 'لاب توب', en: 'Laptop' },
    forbidden: {
      ar: ['حاسوب محمول', 'شاشة', 'كيبورد', 'بطارية', 'شاحن', 'مكتب', 'تاتش باد'],
      en: ['Notebook PC', 'Screen', 'Keyboard', 'Battery', 'Charger', 'Desk', 'Trackpad'],
    },
  },
  {
    id: 'sw3-projector',
    categoryId: 'objects',
    category: { ar: 'أشياء ومفاهيم', en: 'Everyday Items' },
    word: { ar: 'بروجكتر', en: 'Projector' },
    forbidden: {
      ar: ['عرض', 'حائط', 'عدسة', 'سينما', 'ظلام', 'شاشة بيضاء', 'محاضرة'],
      en: ['Display', 'Wall', 'Lens', 'Cinema', 'Dark', 'White Screen', 'Presentation'],
    },
  },
  {
    id: 'sw3-stapler',
    categoryId: 'objects',
    category: { ar: 'أشياء ومفاهيم', en: 'Everyday Items' },
    word: { ar: 'دباسة مكتب', en: 'Stapler' },
    forbidden: {
      ar: ['أوراق', 'دبابيس', 'تثبيت', 'ضغط', 'مكتب', 'مدرسة', 'حديد'],
      en: ['Papers', 'Staples', 'Fasten', 'Press', 'Office', 'School', 'Metal'],
    },
  },
  {
    id: 'sw3-compass',
    categoryId: 'objects',
    category: { ar: 'أشياء ومفاهيم', en: 'Everyday Items' },
    word: { ar: 'بوصلة', en: 'Compass' },
    forbidden: {
      ar: ['شمال', 'جنوب', 'اتجاه', 'إبرة', 'مغناطيس', 'خريطة', 'رحلة'],
      en: ['North', 'South', 'Direction', 'Needle', 'Magnet', 'Map', 'Journey'],
    },
  },
  {
    id: 'sw3-binoculars',
    categoryId: 'objects',
    category: { ar: 'أشياء ومفاهيم', en: 'Everyday Items' },
    word: { ar: 'منظار', en: 'Binoculars' },
    forbidden: {
      ar: ['عدسات', 'بعيد', 'تقريب', 'عيون', 'طيور', 'سفاري', 'تلسكوب'],
      en: ['Lenses', 'Far', 'Zoom', 'Eyes', 'Birds', 'Safari', 'Telescope'],
    },
  },
  {
    id: 'sw3-padlock',
    categoryId: 'objects',
    category: { ar: 'أشياء ومفاهيم', en: 'Everyday Items' },
    word: { ar: 'قفل حديد', en: 'Padlock' },
    forbidden: {
      ar: ['مفتاح', 'أمان', 'سلسلة', 'باب', 'إغلاق', 'حماية', 'سرقة'],
      en: ['Key', 'Security', 'Chain', 'Door', 'Lock', 'Protect', 'Theft'],
    },
  },
  {
    id: 'sw3-hammer',
    categoryId: 'objects',
    category: { ar: 'أشياء ومفاهيم', en: 'Everyday Items' },
    word: { ar: 'مطرقة', en: 'Hammer' },
    forbidden: {
      ar: ['مسمار', 'خشب', 'ضرب', 'نجار', 'يد', 'صندوق أدوات', 'حديد'],
      en: ['Nail', 'Wood', 'Hit', 'Carpenter', 'Handle', 'Toolbox', 'Steel'],
    },
  },
  {
    id: 'sw3-tent',
    categoryId: 'objects',
    category: { ar: 'أشياء ومفاهيم', en: 'Everyday Items' },
    word: { ar: 'خيمة تخييم', en: 'Camping Tent' },
    forbidden: {
      ar: ['رحلة', 'صحراء', 'نوم', 'أوتاد', 'قماش', 'نار', 'جبال'],
      en: ['Camp', 'Desert', 'Sleep', 'Pegs', 'Canvas', 'Campfire', 'Mountains'],
    },
  },
  {
    id: 'sw3-thermos',
    categoryId: 'objects',
    category: { ar: 'أشياء ومفاهيم', en: 'Everyday Items' },
    word: { ar: 'ترمس قهوة', en: 'Coffee Thermos' },
    forbidden: {
      ar: ['ساخن', 'حفظ حرارة', 'دلة', 'رحلة', 'صب', 'بارد', 'غطاء'],
      en: ['Hot', 'Insulated', 'Flask', 'Trip', 'Pour', 'Cold', 'Cap'],
    },
  },
  {
    id: 'sw3-hourglass',
    categoryId: 'objects',
    category: { ar: 'أشياء ومفاهيم', en: 'Everyday Items' },
    word: { ar: 'ساعة رملية', en: 'Hourglass' },
    forbidden: {
      ar: ['رمل', 'وقت', 'زجاج', 'قلب', 'دقائق', 'تنتهي', 'قديمة'],
      en: ['Sand', 'Time', 'Glass', 'Flip', 'Minutes', 'Run Out', 'Vintage'],
    },
  },

  // تقنية وألعاب / Tech & Gaming (10)
  {
    id: 'sw3-telegram',
    categoryId: 'tech',
    category: { ar: 'تقنية وألعاب', en: 'Tech & Games' },
    word: { ar: 'تيليجرام', en: 'Telegram' },
    forbidden: {
      ar: ['طائرة ورقية', 'أزرق', 'قنوات', 'واتساب', 'رسائل', 'مجموعات', 'تطبيق'],
      en: ['Paper Plane', 'Blue', 'Channels', 'WhatsApp', 'Messages', 'Groups', 'App'],
    },
  },
  {
    id: 'sw3-x',
    categoryId: 'tech',
    category: { ar: 'تقنية وألعاب', en: 'Tech & Games' },
    word: { ar: 'منصة إكس (تويتر)', en: 'X (Twitter)' },
    forbidden: {
      ar: ['عصفور أزرق', 'تغريدة', 'إيلون ماسك', 'منشور', 'ترند', 'إعادة نشر', 'هاشتاق'],
      en: ['Blue Bird', 'Tweet', 'Elon Musk', 'Post', 'Trending', 'Retweet', 'Hashtag'],
    },
  },
  {
    id: 'sw3-roblox',
    categoryId: 'tech',
    category: { ar: 'تقنية وألعاب', en: 'Tech & Games' },
    word: { ar: 'روبلوكس', en: 'Roblox' },
    forbidden: {
      ar: ['أطفال', 'روبوكس', 'مكعبات', 'عالم مفتوح', 'تصميم', 'لعبة', 'أونلاين'],
      en: ['Kids', 'Robux', 'Blocks', 'Worlds', 'Avatar', 'Game', 'Online'],
    },
  },
  {
    id: 'sw3-gta',
    categoryId: 'tech',
    category: { ar: 'تقنية وألعاب', en: 'Tech & Games' },
    word: { ar: 'قراند (جي تي إيه)', en: 'GTA' },
    forbidden: {
      ar: ['سيارات', 'شرطة', 'مهمات', 'روكستار', 'عالم مفتوح', 'سرقة', 'بلايستيشن'],
      en: ['Cars', 'Police', 'Missions', 'Rockstar', 'Open World', 'Heist', 'PlayStation'],
    },
  },
  {
    id: 'sw3-amongus',
    categoryId: 'tech',
    category: { ar: 'تقنية وألعاب', en: 'Tech & Games' },
    word: { ar: 'أمونج أس', en: 'Among Us' },
    forbidden: {
      ar: ['خائن', 'سفينة فضاء', 'مهمات', 'تصويت', 'أحمر', 'جثة', 'إمبوستر'],
      en: ['Impostor', 'Spaceship', 'Tasks', 'Vote', 'Sus', 'Body', 'Crewmate'],
    },
  },
  {
    id: 'sw3-clash',
    categoryId: 'tech',
    category: { ar: 'تقنية وألعاب', en: 'Tech & Games' },
    word: { ar: 'كلاش رويال', en: 'Clash Royale' },
    forbidden: {
      ar: ['أبراج', 'بطاقات', 'إكسير', 'ملك', 'سوبرسيل', 'ساحة', 'تحدي'],
      en: ['Towers', 'Cards', 'Elixir', 'King', 'Supercell', 'Arena', 'Battle'],
    },
  },
  {
    id: 'sw3-zoom',
    categoryId: 'tech',
    category: { ar: 'تقنية وألعاب', en: 'Tech & Games' },
    word: { ar: 'زوم', en: 'Zoom' },
    forbidden: {
      ar: ['اجتماع', 'كاميرا', 'ميكروفون', 'كورونا', 'تعليم عن بعد', 'مكتوم', 'رابط'],
      en: ['Meeting', 'Camera', 'Mic', 'Lockdown', 'Online Class', 'Muted', 'Link'],
    },
  },
  {
    id: 'sw3-pdf',
    categoryId: 'tech',
    category: { ar: 'تقنية وألعاب', en: 'Tech & Games' },
    word: { ar: 'ملف بي دي إف', en: 'PDF File' },
    forbidden: {
      ar: ['مستند', 'طباعة', 'تعديل', 'أدوبي', 'قراءة', 'كتاب', 'إرسال'],
      en: ['Document', 'Print', 'Edit', 'Adobe', 'Read', 'Book', 'Export'],
    },
  },
  {
    id: 'sw3-vpn',
    categoryId: 'tech',
    category: { ar: 'تقنية وألعاب', en: 'Tech & Games' },
    word: { ar: 'في بي إن', en: 'VPN' },
    forbidden: {
      ar: ['تشفير', 'خصوصية', 'دولة', 'عنوان آي بي', 'اتصال', 'مفتاح', 'موقع محجوب'],
      en: ['Encryption', 'Privacy', 'Country', 'IP Address', 'Tunnel', 'Key', 'Blocked'],
    },
  },
  {
    id: 'sw3-emoji',
    categoryId: 'tech',
    category: { ar: 'تقنية وألعاب', en: 'Tech & Games' },
    word: { ar: 'إيموجي', en: 'Emoji' },
    forbidden: {
      ar: ['وجه أصفر', 'ضحك', 'قلب', 'رسالة', 'كيبورد', 'تعبير', 'واتساب'],
      en: ['Yellow Face', 'Laugh', 'Heart', 'Message', 'Keyboard', 'Expression', 'Sticker'],
    },
  },
];
