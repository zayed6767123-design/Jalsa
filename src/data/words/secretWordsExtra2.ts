import { SecretWordItem } from '../../types/game';

// كلمة السر: الدفعة الثالثة (+84 بطاقة عربية + إنجليزية جديدة بالكامل، 7 كلمات ممنوعة لكل لغة)
export const SECRET_WORDS_EXTRA_2: SecretWordItem[] = [
  // مشاهير / Celebrities (16)
  {
    id: 'sw2-neymar',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'نيمار', en: 'Neymar' },
    forbidden: {
      ar: ['البرازيل', 'الهلال', 'باريس', 'برشلونة', 'سانتوس', 'كرة قدم', 'مهارات'],
      en: ['Brazil', 'Al-Hilal', 'Paris', 'Barcelona', 'Santos', 'Football', 'Skills'],
    },
  },
  {
    id: 'sw2-modric',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'لوكا مودريتش', en: 'Luka Modric' },
    forbidden: {
      ar: ['كرواتيا', 'ريال مدريد', 'خط وسط', 'رقم 10', 'الكرة الذهبية', 'كرة قدم', 'مايسترو'],
      en: ['Croatia', 'Real Madrid', 'Midfielder', 'Number 10', 'Ballon d’Or', 'Football', 'Maestro'],
    },
  },
  {
    id: 'sw2-tamari',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'موسى التعمري', en: 'Mousa Al-Tamari' },
    forbidden: {
      ar: ['الأردن', 'النشامى', 'فرنسا', 'مونبلييه', 'جناح', 'كرة قدم', 'ميسي'],
      en: ['Jordan', 'Nashama', 'France', 'Montpellier', 'Winger', 'Football', 'Messi'],
    },
  },
  {
    id: 'sw2-bounou',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'ياسين بونو', en: 'Yassine Bounou' },
    forbidden: {
      ar: ['المغرب', 'حارس', 'الهلال', 'إشبيلية', 'ركلات ترجيح', 'قفازات', 'كأس العالم'],
      en: ['Morocco', 'Goalkeeper', 'Al-Hilal', 'Sevilla', 'Penalties', 'Gloves', 'World Cup'],
    },
  },
  {
    id: 'sw2-dawsari',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'سالم الدوسري', en: 'Salem Al-Dawsari' },
    forbidden: {
      ar: ['السعودية', 'الهلال', 'التورنيدو', 'الأرجنتين', 'هدف', 'كرة قدم', 'رقم 29'],
      en: ['Saudi Arabia', 'Al-Hilal', 'Tornado', 'Argentina', 'Goal', 'Football', 'Number 29'],
    },
  },
  {
    id: 'sw2-vinicius',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'فينيسيوس جونيور', en: 'Vinicius Junior' },
    forbidden: {
      ar: ['البرازيل', 'ريال مدريد', 'رقم 7', 'جناح', 'سريع', 'أبطال أوروبا', 'كرة قدم'],
      en: ['Brazil', 'Real Madrid', 'Number 7', 'Winger', 'Fast', 'Champions League', 'Football'],
    },
  },
  {
    id: 'sw2-yamal',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'لامين يامال', en: 'Lamine Yamal' },
    forbidden: {
      ar: ['إسبانيا', 'برشلونة', 'شاب', 'يورو', 'جناح', 'لا ماسيا', 'كرة قدم'],
      en: ['Spain', 'Barcelona', 'Teenager', 'Euro', 'Winger', 'La Masia', 'Football'],
    },
  },
  {
    id: 'sw2-lebron',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'ليبرون جيمس', en: 'LeBron James' },
    forbidden: {
      ar: ['كرة سلة', 'ليكرز', 'الملك', 'رقم 23', 'أمريكا', 'دانك', 'دوري المحترفين'],
      en: ['Basketball', 'Lakers', 'King', 'Number 23', 'USA', 'Dunk', 'NBA'],
    },
  },
  {
    id: 'sw2-tyson',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'مايك تايسون', en: 'Mike Tyson' },
    forbidden: {
      ar: ['ملاكمة', 'أذن', 'حلبة', 'قفازات', 'ضربة قاضية', 'وزن ثقيل', 'بطل'],
      en: ['Boxing', 'Ear', 'Ring', 'Gloves', 'Knockout', 'Heavyweight', 'Champion'],
    },
  },
  {
    id: 'sw2-willsmith',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'ويل سميث', en: 'Will Smith' },
    forbidden: {
      ar: ['هوليوود', 'أوسكار', 'صفعة', 'ممثل', 'علاء الدين', 'جني', 'فيلم'],
      en: ['Hollywood', 'Oscar', 'Slap', 'Actor', 'Aladdin', 'Genie', 'Movie'],
    },
  },
  {
    id: 'sw2-mrbean',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'مستر بين', en: 'Mr. Bean' },
    forbidden: {
      ar: ['دبدوب', 'صامت', 'كوميديا', 'بريطانيا', 'سيارة خضراء', 'تيدي', 'مضحك'],
      en: ['Teddy', 'Silent', 'Comedy', 'Britain', 'Green Car', 'Bear', 'Funny'],
    },
  },
  {
    id: 'sw2-nancy',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'نانسي عجرم', en: 'Nancy Ajram' },
    forbidden: {
      ar: ['لبنان', 'مغنية', 'أخاصمك آه', 'يا طبطب', 'صوت', 'مسرح', 'حفلة'],
      en: ['Lebanon', 'Singer', 'Pop', 'Song', 'Voice', 'Stage', 'Concert'],
    },
  },
  {
    id: 'sw2-abdo',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'محمد عبده', en: 'Mohammed Abdu' },
    forbidden: {
      ar: ['فنان العرب', 'السعودية', 'الأماكن', 'طرب', 'عود', 'غناء', 'مسرح'],
      en: ['Arab Artist', 'Saudi Arabia', 'Tarab', 'Oud', 'Singing', 'Stage', 'Legend'],
    },
  },
  {
    id: 'sw2-tareq',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'طارق العلي', en: 'Tariq Al-Ali' },
    forbidden: {
      ar: ['الكويت', 'مسرح', 'كوميديا', 'ضحك', 'ممثل', 'خليجي', 'مقالب'],
      en: ['Kuwait', 'Theater', 'Comedy', 'Laugh', 'Actor', 'Gulf', 'Pranks'],
    },
  },
  {
    id: 'sw2-gates',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'بيل غيتس', en: 'Bill Gates' },
    forbidden: {
      ar: ['مايكروسوفت', 'ويندوز', 'ملياردير', 'حاسوب', 'تبرعات', 'تقنية', 'مؤسس'],
      en: ['Microsoft', 'Windows', 'Billionaire', 'Computer', 'Charity', 'Tech', 'Founder'],
    },
  },
  {
    id: 'sw2-zuckerberg',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'مارك زوكربيرج', en: 'Mark Zuckerberg' },
    forbidden: {
      ar: ['فيسبوك', 'ميتا', 'إنستغرام', 'واتساب', 'تواصل اجتماعي', 'هودي', 'مؤسس'],
      en: ['Facebook', 'Meta', 'Instagram', 'WhatsApp', 'Social Media', 'Hoodie', 'Founder'],
    },
  },

  // حيوانات / Animals (20)
  {
    id: 'sw2-gorilla',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'غوريلا', en: 'Gorilla' },
    forbidden: {
      ar: ['قرد', 'غابة', 'صدر', 'ضخم', 'قوي', 'إفريقيا', 'موز'],
      en: ['Ape', 'Jungle', 'Chest', 'Huge', 'Strong', 'Africa', 'Banana'],
    },
  },
  {
    id: 'sw2-hyena',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'ضبع', en: 'Hyena' },
    forbidden: {
      ar: ['يضحك', 'مفترس', 'بقايا', 'إفريقيا', 'سافانا', 'صوت', 'قطيع'],
      en: ['Laugh', 'Predator', 'Scavenger', 'Africa', 'Savanna', 'Sound', 'Pack'],
    },
  },
  {
    id: 'sw2-gazelle',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'غزال', en: 'Gazelle' },
    forbidden: {
      ar: ['قرون', 'سريع', 'رشيق', 'صحراء', 'عيون', 'قفز', 'ثدييات'],
      en: ['Horns', 'Fast', 'Graceful', 'Desert', 'Eyes', 'Jump', 'Mammal'],
    },
  },
  {
    id: 'sw2-oryx',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'مها عربي', en: 'Arabian Oryx' },
    forbidden: {
      ar: ['قرون طويلة', 'أبيض', 'صحراء', 'محمية', 'الأردن', 'نادر', 'شعار'],
      en: ['Long Horns', 'White', 'Desert', 'Reserve', 'Jordan', 'Rare', 'Emblem'],
    },
  },
  {
    id: 'sw2-llama',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'لاما', en: 'Llama' },
    forbidden: {
      ar: ['بصق', 'بيرو', 'جبال', 'صوف', 'رقبة طويلة', 'أمريكا الجنوبية', 'مزرعة'],
      en: ['Spit', 'Peru', 'Mountains', 'Wool', 'Long Neck', 'South America', 'Farm'],
    },
  },
  {
    id: 'sw2-raccoon',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'راكون', en: 'Raccoon' },
    forbidden: {
      ar: ['قناع', 'ذيل مخطط', 'قمامة', 'غابة', 'ليل', 'رمادي', 'يغسل'],
      en: ['Mask', 'Striped Tail', 'Trash', 'Forest', 'Night', 'Gray', 'Wash'],
    },
  },
  {
    id: 'sw2-beaver',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'قندس', en: 'Beaver' },
    forbidden: {
      ar: ['سد', 'نهر', 'خشب', 'أسنان', 'ذيل مسطح', 'كندا', 'قارض'],
      en: ['Dam', 'River', 'Wood', 'Teeth', 'Flat Tail', 'Canada', 'Rodent'],
    },
  },
  {
    id: 'sw2-porcupine',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'شيهم', en: 'Porcupine' },
    forbidden: {
      ar: ['أشواك', 'إبر', 'دفاع', 'غابة', 'قارض', 'حادة', 'ظهر'],
      en: ['Quills', 'Spikes', 'Defense', 'Forest', 'Rodent', 'Sharp', 'Back'],
    },
  },
  {
    id: 'sw2-otter',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'ثعلب الماء', en: 'Otter' },
    forbidden: {
      ar: ['نهر', 'سباحة', 'صدف', 'لطيف', 'فرو', 'سمك', 'يمسك يده'],
      en: ['River', 'Swim', 'Clams', 'Cute', 'Fur', 'Fish', 'Holding Hands'],
    },
  },
  {
    id: 'sw2-seal',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'فقمة', en: 'Seal' },
    forbidden: {
      ar: ['بحر', 'جليد', 'زعانف', 'شوارب', 'تصفيق', 'سمك', 'سيرك'],
      en: ['Sea', 'Ice', 'Flippers', 'Whiskers', 'Clap', 'Fish', 'Circus'],
    },
  },
  {
    id: 'sw2-lobster',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'كركند', en: 'Lobster' },
    forbidden: {
      ar: ['مخالب', 'أحمر', 'بحر', 'قشريات', 'فاخر', 'مقلاة', 'محيط'],
      en: ['Claws', 'Red', 'Sea', 'Shellfish', 'Luxury', 'Boil', 'Ocean'],
    },
  },
  {
    id: 'sw2-crab',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'سلطعون', en: 'Crab' },
    forbidden: {
      ar: ['مشي جانبي', 'كماشة', 'شاطئ', 'رمال', 'صدفة', 'أحمر', 'بحر'],
      en: ['Sideways', 'Pincers', 'Beach', 'Sand', 'Shell', 'Red', 'Sea'],
    },
  },
  {
    id: 'sw2-starfish',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'نجم البحر', en: 'Starfish' },
    forbidden: {
      ar: ['خمس أذرع', 'محيط', 'ملون', 'مرجان', 'بسيط', 'يلتصق', 'سبونج بوب'],
      en: ['Five Arms', 'Ocean', 'Colorful', 'Coral', 'Patrick', 'Stick', 'SpongeBob'],
    },
  },
  {
    id: 'sw2-seahorse',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'فرس البحر', en: 'Seahorse' },
    forbidden: {
      ar: ['حصان', 'ذيل ملفوف', 'محيط', 'صغير', 'أعشاب بحرية', 'الأب يحمل', 'سباحة'],
      en: ['Horse', 'Curled Tail', 'Ocean', 'Tiny', 'Seaweed', 'Dad Carries', 'Swim'],
    },
  },
  {
    id: 'sw2-cobra',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'كوبرا', en: 'Cobra' },
    forbidden: {
      ar: ['أفعى', 'سم', 'غطاء رأس', 'ناي', 'الهند', 'لدغة', 'سلة'],
      en: ['Snake', 'Venom', 'Hood', 'Flute', 'India', 'Bite', 'Basket'],
    },
  },
  {
    id: 'sw2-spider',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'عنكبوت', en: 'Spider' },
    forbidden: {
      ar: ['ثماني أرجل', 'شبكة', 'خيط', 'حشرة', 'سبايدرمان', 'زاوية', 'ذباب'],
      en: ['Eight Legs', 'Web', 'Silk', 'Bug', 'Spider-Man', 'Corner', 'Fly'],
    },
  },
  {
    id: 'sw2-hoopoe',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'هدهد', en: 'Hoopoe' },
    forbidden: {
      ar: ['طائر', 'تاج ريش', 'سليمان', 'رسالة', 'منقار طويل', 'برتقالي', 'ملون'],
      en: ['Bird', 'Crest', 'Solomon', 'Message', 'Long Beak', 'Orange', 'Colorful'],
    },
  },
  {
    id: 'sw2-crow',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'غراب', en: 'Crow' },
    forbidden: {
      ar: ['أسود', 'ينعق', 'ذكي', 'طائر', 'حقل', 'ريش', 'شجرة'],
      en: ['Black', 'Caw', 'Smart', 'Bird', 'Field', 'Feathers', 'Tree'],
    },
  },
  {
    id: 'sw2-pelican',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'بجع', en: 'Pelican' },
    forbidden: {
      ar: ['منقار كبير', 'كيس', 'سمك', 'بحر', 'أبيض', 'طائر', 'ماء'],
      en: ['Big Beak', 'Pouch', 'Fish', 'Sea', 'White', 'Bird', 'Water'],
    },
  },
  {
    id: 'sw2-dragonfly',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'يعسوب', en: 'Dragonfly' },
    forbidden: {
      ar: ['أجنحة شفافة', 'حشرة', 'بحيرة', 'هليكوبتر', 'سريع', 'أزرق', 'صيف'],
      en: ['Clear Wings', 'Insect', 'Pond', 'Helicopter', 'Fast', 'Blue', 'Summer'],
    },
  },

  // طعام ومشروبات / Food & Drinks (14)
  {
    id: 'sw2-fattoush',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'فتوش', en: 'Fattoush' },
    forbidden: {
      ar: ['خبز مقلي', 'سلطة', 'سماق', 'دبس رمان', 'خيار', 'بندورة', 'خس'],
      en: ['Fried Pita', 'Salad', 'Sumac', 'Pomegranate', 'Cucumber', 'Tomato', 'Lettuce'],
    },
  },
  {
    id: 'sw2-kibbeh',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'كبة مقلية', en: 'Fried Kibbeh' },
    forbidden: {
      ar: ['برغل', 'لحمة مفرومة', 'صنوبر', 'زيت', 'شامية', 'مقبلات', 'رمضان'],
      en: ['Bulgur', 'Minced Meat', 'Pine Nuts', 'Oil', 'Levantine', 'Appetizer', 'Ramadan'],
    },
  },
  {
    id: 'sw2-mutabbal',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'متبل', en: 'Mutabbal' },
    forbidden: {
      ar: ['باذنجان', 'طحينية', 'ثوم', 'ليمون', 'مشوي', 'رمان', 'مقبلات'],
      en: ['Eggplant', 'Tahini', 'Garlic', 'Lemon', 'Smoky', 'Pomegranate', 'Dip'],
    },
  },
  {
    id: 'sw2-foul',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'فول مدمس', en: 'Foul Mudammas' },
    forbidden: {
      ar: ['فطور', 'كمون', 'زيت زيتون', 'ليمون', 'حمص', 'خبز', 'مصر'],
      en: ['Breakfast', 'Cumin', 'Olive Oil', 'Lemon', 'Beans', 'Bread', 'Egypt'],
    },
  },
  {
    id: 'sw2-hawawshi',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'حواوشي', en: 'Hawawshi' },
    forbidden: {
      ar: ['عيش بلدي', 'لحمة', 'مصر', 'فرن', 'فلفل حار', 'بصل', 'مقرمش'],
      en: ['Pita Bread', 'Beef', 'Egypt', 'Oven', 'Spicy', 'Onion', 'Crispy'],
    },
  },
  {
    id: 'sw2-basbousa',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'بسبوسة', en: 'Basbousa' },
    forbidden: {
      ar: ['سميد', 'قطر', 'جوز هند', 'حلوى', 'صينية', 'لوز', 'رمضان'],
      en: ['Semolina', 'Syrup', 'Coconut', 'Dessert', 'Tray', 'Almond', 'Ramadan'],
    },
  },
  {
    id: 'sw2-luqaimat',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'لقيمات', en: 'Luqaimat' },
    forbidden: {
      ar: ['دبس تمر', 'سمسم', 'عجين', 'قلي', 'رمضان', 'كرات', 'عسل'],
      en: ['Date Syrup', 'Sesame', 'Dough', 'Fried', 'Ramadan', 'Balls', 'Honey'],
    },
  },
  {
    id: 'sw2-lasagna',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'لازانيا', en: 'Lasagna' },
    forbidden: {
      ar: ['طبقات', 'إيطاليا', 'بشاميل', 'جبنة', 'فرن', 'مكرونة', 'صلصة حمراء'],
      en: ['Layers', 'Italy', 'Bechamel', 'Cheese', 'Oven', 'Pasta', 'Meat Sauce'],
    },
  },
  {
    id: 'sw2-taco',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'تاكو', en: 'Taco' },
    forbidden: {
      ar: ['المكسيك', 'تورتيلا', 'مقرمش', 'فلفل', 'لحمة', 'أفوكادو', 'سلسا'],
      en: ['Mexico', 'Tortilla', 'Crunchy', 'Chili', 'Beef', 'Avocado', 'Salsa'],
    },
  },
  {
    id: 'sw2-ramen',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'رامن', en: 'Ramen' },
    forbidden: {
      ar: ['اليابان', 'شوربة', 'نودلز', 'عيدان', 'بيضة', 'ناروتو', 'ساخن'],
      en: ['Japan', 'Soup', 'Noodles', 'Chopsticks', 'Egg', 'Naruto', 'Hot'],
    },
  },
  {
    id: 'sw2-steak',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'ستيك', en: 'Steak' },
    forbidden: {
      ar: ['لحم بقري', 'مشوي', 'شواء', 'ميديام', 'سكين', 'فلفل أسود', 'مطعم'],
      en: ['Beef', 'Grilled', 'BBQ', 'Medium Rare', 'Knife', 'Black Pepper', 'Steakhouse'],
    },
  },
  {
    id: 'sw2-waffle',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'وافل', en: 'Waffle' },
    forbidden: {
      ar: ['مربعات', 'عسل', 'فطور', 'شوكولاتة', 'جهاز', 'فراولة', 'مقرمش'],
      en: ['Grid', 'Syrup', 'Breakfast', 'Chocolate', 'Iron', 'Strawberry', 'Crispy'],
    },
  },
  {
    id: 'sw2-donut',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'دونات', en: 'Donut' },
    forbidden: {
      ar: ['دائري', 'مثقوب', 'سكر', 'شرطي', 'شوكولاتة', 'مقلي', 'زينة'],
      en: ['Ring', 'Hole', 'Sugar', 'Police', 'Frosting', 'Fried', 'Sprinkles'],
    },
  },
  {
    id: 'sw2-turkishcoffee',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'قهوة تركية', en: 'Turkish Coffee' },
    forbidden: {
      ar: ['ركوة', 'رغوة', 'هيل', 'فنجان', 'تخت', 'مطحون', 'غلي'],
      en: ['Cezve', 'Foam', 'Cardamom', 'Small Cup', 'Grounds', 'Brew', 'Strong'],
    },
  },

  // مدن وأماكن / Places (14)
  {
    id: 'sw2-wadirum',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'وادي رم', en: 'Wadi Rum' },
    forbidden: {
      ar: ['الأردن', 'صحراء', 'رمال حمراء', 'مخيم', 'نجوم', 'جيب', 'القمر'],
      en: ['Jordan', 'Desert', 'Red Sand', 'Camp', 'Stars', 'Jeep', 'Moon'],
    },
  },
  {
    id: 'sw2-alexandria',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'الإسكندرية', en: 'Alexandria' },
    forbidden: {
      ar: ['مصر', 'مكتبة', 'بحر متوسط', 'قلعة قايتباي', 'كورنيش', 'منارة', 'عروس'],
      en: ['Egypt', 'Library', 'Mediterranean', 'Citadel', 'Corniche', 'Lighthouse', 'Coast'],
    },
  },
  {
    id: 'sw2-sharm',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'شرم الشيخ', en: 'Sharm El Sheikh' },
    forbidden: {
      ar: ['سيناء', 'البحر الأحمر', 'غوص', 'منتجع', 'مصر', 'شعاب مرجانية', 'سياحة'],
      en: ['Sinai', 'Red Sea', 'Diving', 'Resort', 'Egypt', 'Coral Reef', 'Tourism'],
    },
  },
  {
    id: 'sw2-abudhabi',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'أبوظبي', en: 'Abu Dhabi' },
    forbidden: {
      ar: ['الإمارات', 'عاصمة', 'جامع الشيخ زايد', 'عالم فيراري', 'اللوفر', 'جزيرة ياس', 'كورنيش'],
      en: ['UAE', 'Capital', 'Grand Mosque', 'Ferrari World', 'Louvre', 'Yas Island', 'Corniche'],
    },
  },
  {
    id: 'sw2-salalah',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'صلالة', en: 'Salalah' },
    forbidden: {
      ar: ['عمان', 'خريف', 'ضباب', 'خضراء', 'مطر', 'ظفار', 'جوز هند'],
      en: ['Oman', 'Khareef', 'Mist', 'Green', 'Rain', 'Dhofar', 'Coconut'],
    },
  },
  {
    id: 'sw2-casablanca',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'الدار البيضاء', en: 'Casablanca' },
    forbidden: {
      ar: ['المغرب', 'مسجد الحسن الثاني', 'المحيط الأطلسي', 'فيلم', 'كازا', 'ميناء', 'مدينة'],
      en: ['Morocco', 'Hassan II Mosque', 'Atlantic', 'Movie', 'Casa', 'Port', 'City'],
    },
  },
  {
    id: 'sw2-tunis',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'تونس', en: 'Tunis' },
    forbidden: {
      ar: ['قرطاج', 'سيدي بوسعيد', 'الخضراء', 'بحر', 'مغرب عربي', 'زيتون', 'عاصمة'],
      en: ['Carthage', 'Sidi Bou Said', 'Green', 'Sea', 'Maghreb', 'Olives', 'Capital'],
    },
  },
  {
    id: 'sw2-madrid',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'مدريد', en: 'Madrid' },
    forbidden: {
      ar: ['إسبانيا', 'عاصمة', 'ريال', 'برنابيو', 'بلازا', 'أتلتيكو', 'أوروبا'],
      en: ['Spain', 'Capital', 'Real', 'Bernabeu', 'Plaza', 'Atletico', 'Europe'],
    },
  },
  {
    id: 'sw2-amsterdam',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'أمستردام', en: 'Amsterdam' },
    forbidden: {
      ar: ['هولندا', 'دراجات', 'قنوات', 'توليب', 'طواحين', 'أوروبا', 'جسر'],
      en: ['Netherlands', 'Bicycles', 'Canals', 'Tulips', 'Windmills', 'Europe', 'Bridge'],
    },
  },
  {
    id: 'sw2-zurich',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'زيورخ', en: 'Zurich' },
    forbidden: {
      ar: ['سويسرا', 'بنوك', 'شوكولاتة', 'بحيرة', 'ساعات', 'جبال الألب', 'غالية'],
      en: ['Switzerland', 'Banks', 'Chocolate', 'Lake', 'Watches', 'Alps', 'Expensive'],
    },
  },
  {
    id: 'sw2-bangkok',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'بانكوك', en: 'Bangkok' },
    forbidden: {
      ar: ['تايلاند', 'توك توك', 'عاصمة', 'معابد', 'آسيا', 'أسواق ليلية', 'حار'],
      en: ['Thailand', 'Tuk-Tuk', 'Capital', 'Temples', 'Asia', 'Night Market', 'Spicy'],
    },
  },
  {
    id: 'sw2-santorini',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'سانتوريني', en: 'Santorini' },
    forbidden: {
      ar: ['اليونان', 'قباب زرقاء', 'أبيض', 'جزيرة', 'غروب', 'بحر إيجه', 'شهر عسل'],
      en: ['Greece', 'Blue Domes', 'White', 'Island', 'Sunset', 'Aegean', 'Honeymoon'],
    },
  },
  {
    id: 'sw2-cappadocia',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'كابادوكيا', en: 'Cappadocia' },
    forbidden: {
      ar: ['تركيا', 'مناطيد', 'صخور', 'كهوف', 'سماء', 'شروق', 'فندق'],
      en: ['Turkey', 'Hot Air Balloons', 'Rocks', 'Caves', 'Sky', 'Sunrise', 'Hotel'],
    },
  },
  {
    id: 'sw2-singapore',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'سنغافورة', en: 'Singapore' },
    forbidden: {
      ar: ['مارينا باي', 'نظيفة', 'مطار', 'آسيا', 'جزيرة', 'علكة ممنوعة', 'حدائق'],
      en: ['Marina Bay', 'Clean', 'Airport', 'Asia', 'Island', 'Gum Ban', 'Gardens'],
    },
  },

  // أغراض ومنزل / Objects (10)
  {
    id: 'sw2-router',
    categoryId: 'objects',
    category: { ar: 'أشياء ومفاهيم', en: 'Everyday Items' },
    word: { ar: 'راوتر واي فاي', en: 'Wi-Fi Router' },
    forbidden: {
      ar: ['إنترنت', 'إشارة', 'شبكة', 'أنتينا', 'باسوورد', 'ألياف', 'انقطع'],
      en: ['Internet', 'Signal', 'Network', 'Antenna', 'Password', 'Fiber', 'Reset'],
    },
  },
  {
    id: 'sw2-remote',
    categoryId: 'objects',
    category: { ar: 'أشياء ومفاهيم', en: 'Everyday Items' },
    word: { ar: 'ريموت كنترول', en: 'Remote Control' },
    forbidden: {
      ar: ['تلفزيون', 'أزرار', 'بطارية', 'قناة', 'صوت', 'ضايع', 'كنبة'],
      en: ['TV', 'Buttons', 'Battery', 'Channel', 'Volume', 'Lost', 'Couch'],
    },
  },
  {
    id: 'sw2-washingmachine',
    categoryId: 'objects',
    category: { ar: 'أشياء ومفاهيم', en: 'Everyday Items' },
    word: { ar: 'غسالة ملابس', en: 'Washing Machine' },
    forbidden: {
      ar: ['صابون', 'ماء', 'دوران', 'نظيف', 'حوض', 'تجفيف', 'جوارب'],
      en: ['Detergent', 'Water', 'Spin', 'Clean', 'Drum', 'Dry', 'Socks'],
    },
  },
  {
    id: 'sw2-pressurecooker',
    categoryId: 'objects',
    category: { ar: 'أشياء ومفاهيم', en: 'Everyday Items' },
    word: { ar: 'طنجرة ضغط', en: 'Pressure Cooker' },
    forbidden: {
      ar: ['صفارة', 'بخار', 'طبخ', 'لحم', 'انفجار', 'غطاء محكم', 'مطبخ'],
      en: ['Whistle', 'Steam', 'Cook', 'Meat', 'Explode', 'Sealed Lid', 'Kitchen'],
    },
  },
  {
    id: 'sw2-toaster',
    categoryId: 'objects',
    category: { ar: 'أشياء ومفاهيم', en: 'Everyday Items' },
    word: { ar: 'محمصة خبز', en: 'Toaster' },
    forbidden: {
      ar: ['توست', 'فطور', 'قفز', 'ساخن', 'مقرمش', 'زبدة', 'مطبخ'],
      en: ['Toast', 'Breakfast', 'Pop Up', 'Hot', 'Crispy', 'Butter', 'Kitchen'],
    },
  },
  {
    id: 'sw2-hairdryer',
    categoryId: 'objects',
    category: { ar: 'أشياء ومفاهيم', en: 'Everyday Items' },
    word: { ar: 'مجفف شعر', en: 'Hair Dryer' },
    forbidden: {
      ar: ['سشوار', 'هواء ساخن', 'صوت عالي', 'حمام', 'تنشيف', 'كهرباء', 'حلاق'],
      en: ['Blow Dryer', 'Hot Air', 'Loud', 'Bathroom', 'Dry', 'Electric', 'Salon'],
    },
  },
  {
    id: 'sw2-toothbrush',
    categoryId: 'objects',
    category: { ar: 'أشياء ومفاهيم', en: 'Everyday Items' },
    word: { ar: 'فرشاة أسنان', en: 'Toothbrush' },
    forbidden: {
      ar: ['معجون', 'حمام', 'فم', 'صباح', 'ليل', 'شعيرات', 'تنظيف'],
      en: ['Toothpaste', 'Bathroom', 'Mouth', 'Morning', 'Night', 'Bristles', 'Brush'],
    },
  },
  {
    id: 'sw2-incenseburner',
    categoryId: 'objects',
    category: { ar: 'أشياء ومفاهيم', en: 'Everyday Items' },
    word: { ar: 'مبخرة', en: 'Incense Burner' },
    forbidden: {
      ar: ['عود', 'دخان', 'فحم', 'رائحة طيبة', 'بخور', 'ضيافة', 'جمعة'],
      en: ['Oud', 'Smoke', 'Charcoal', 'Scent', 'Incense', 'Hospitality', 'Friday'],
    },
  },
  {
    id: 'sw2-extinguisher',
    categoryId: 'objects',
    category: { ar: 'أشياء ومفاهيم', en: 'Everyday Items' },
    word: { ar: 'طفاية حريق', en: 'Fire Extinguisher' },
    forbidden: {
      ar: ['أحمر', 'نار', 'إطفاء', 'طوارئ', 'رغوة', 'دبوس أمان', 'حائط'],
      en: ['Red', 'Fire', 'Put Out', 'Emergency', 'Foam', 'Safety Pin', 'Wall'],
    },
  },
  {
    id: 'sw2-powerstrip',
    categoryId: 'objects',
    category: { ar: 'أشياء ومفاهيم', en: 'Everyday Items' },
    word: { ar: 'توصيلة كهرباء', en: 'Power Strip' },
    forbidden: {
      ar: ['مقابس', 'سلك', 'شاحن', 'فيش', 'أرض', 'زر أحمر', 'غرفة'],
      en: ['Outlets', 'Cord', 'Charger', 'Plug', 'Floor', 'Red Switch', 'Room'],
    },
  },

  // تقنية وألعاب / Tech & Gaming (10)
  {
    id: 'sw2-chatgpt',
    categoryId: 'tech',
    category: { ar: 'تقنية وألعاب', en: 'Tech & Games' },
    word: { ar: 'شات جي بي تي', en: 'ChatGPT' },
    forbidden: {
      ar: ['ذكاء اصطناعي', 'أوبن إيه آي', 'محادثة', 'أسئلة', 'روبوت', 'إجابة', 'تطبيق'],
      en: ['AI', 'OpenAI', 'Chat', 'Questions', 'Bot', 'Answer', 'App'],
    },
  },
  {
    id: 'sw2-spotify',
    categoryId: 'tech',
    category: { ar: 'تقنية وألعاب', en: 'Tech & Games' },
    word: { ar: 'سبوتيفاي', en: 'Spotify' },
    forbidden: {
      ar: ['أغاني', 'موسيقى', 'أخضر', 'قائمة تشغيل', 'بودكاست', 'استماع', 'سماعة'],
      en: ['Songs', 'Music', 'Green', 'Playlist', 'Podcast', 'Listen', 'Headphones'],
    },
  },
  {
    id: 'sw2-uber',
    categoryId: 'tech',
    category: { ar: 'تقنية وألعاب', en: 'Tech & Games' },
    word: { ar: 'أوبر', en: 'Uber' },
    forbidden: {
      ar: ['تاكسي', 'توصيل', 'سيارة', 'خريطة', 'سائق', 'تطبيق', 'مشوار'],
      en: ['Taxi', 'Ride', 'Car', 'Map', 'Driver', 'App', 'Trip'],
    },
  },
  {
    id: 'sw2-google',
    categoryId: 'tech',
    category: { ar: 'تقنية وألعاب', en: 'Tech & Games' },
    word: { ar: 'محرك بحث قوقل', en: 'Google Search' },
    forbidden: {
      ar: ['بحث', 'نتائج', 'إنترنت', 'متصفح', 'أسئلة', 'موقع', 'إجابات'],
      en: ['Search', 'Results', 'Internet', 'Browser', 'Questions', 'Website', 'Answers'],
    },
  },
  {
    id: 'sw2-pubg',
    categoryId: 'tech',
    category: { ar: 'تقنية وألعاب', en: 'Tech & Games' },
    word: { ar: 'ببجي', en: 'PUBG' },
    forbidden: {
      ar: ['مظلة', 'أسلحة', 'باتل رويال', 'دجاجة', 'خريطة', 'زون', 'جوال'],
      en: ['Parachute', 'Guns', 'Battle Royale', 'Chicken Dinner', 'Map', 'Zone', 'Mobile'],
    },
  },
  {
    id: 'sw2-fifa',
    categoryId: 'tech',
    category: { ar: 'تقنية وألعاب', en: 'Tech & Games' },
    word: { ar: 'لعبة فيفا', en: 'EA FC (FIFA)' },
    forbidden: {
      ar: ['كرة قدم', 'بلايستيشن', 'ألتيميت تيم', 'ذراع', 'حكم', 'أونلاين', 'هدف'],
      en: ['Football', 'PlayStation', 'Ultimate Team', 'Controller', 'Referee', 'Online', 'Goal'],
    },
  },
  {
    id: 'sw2-discord',
    categoryId: 'tech',
    category: { ar: 'تقنية وألعاب', en: 'Tech & Games' },
    word: { ar: 'ديسكورد', en: 'Discord' },
    forbidden: {
      ar: ['سيرفر', 'ألعاب', 'محادثة صوتية', 'شباب', 'ميكروفون', 'تطبيق', 'بنفسجي'],
      en: ['Server', 'Gamers', 'Voice Chat', 'Friends', 'Mic', 'App', 'Purple'],
    },
  },
  {
    id: 'sw2-airpods',
    categoryId: 'tech',
    category: { ar: 'تقنية وألعاب', en: 'Tech & Games' },
    word: { ar: 'إيربودز', en: 'AirPods' },
    forbidden: {
      ar: ['أبل', 'سماعات', 'بلوتوث', 'لاسلكي', 'أبيض', 'علبة', 'أذن'],
      en: ['Apple', 'Earbuds', 'Bluetooth', 'Wireless', 'White', 'Case', 'Ear'],
    },
  },
  {
    id: 'sw2-usb',
    categoryId: 'tech',
    category: { ar: 'تقنية وألعاب', en: 'Tech & Games' },
    word: { ar: 'فلاش ميموري', en: 'USB Flash Drive' },
    forbidden: {
      ar: ['ملفات', 'تخزين', 'منفذ', 'حاسوب', 'مقلوب', 'نقل', 'جيب'],
      en: ['Files', 'Storage', 'Port', 'Computer', 'Upside Down', 'Transfer', 'Pocket'],
    },
  },
  {
    id: 'sw2-hashtag',
    categoryId: 'tech',
    category: { ar: 'تقنية وألعاب', en: 'Tech & Games' },
    word: { ar: 'هاشتاق', en: 'Hashtag' },
    forbidden: {
      ar: ['مربع', 'ترند', 'منشور', 'تويتر', 'إنستغرام', 'وسم', 'علامة'],
      en: ['Pound Sign', 'Trending', 'Post', 'Twitter', 'Instagram', 'Tag', 'Symbol'],
    },
  },
];
