import { SecretWordItem } from '../../types/game';

// دفعة مضاعفة جديدة: +84 بطاقة كلمة سر (ليصبح المجموع 168 بطاقة كاملة)
export const SECRET_WORDS_EXTRA: SecretWordItem[] = [
  // مشاهير إضافيون / Extra Celebrities (16)
  {
    id: 'sw-zidane',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'زين الدين زيدان', en: 'Zinedine Zidane' },
    forbidden: {
      ar: ['فرنسا', 'ريال مدريد', 'مدرب', 'نطحة', 'كأس العالم', 'أصلع', 'كرة قدم'],
      en: ['France', 'Real Madrid', 'Coach', 'Headbutt', 'World Cup', 'Bald', 'Football'],
    },
  },
  {
    id: 'sw-haaland',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'إيرلينج هالاند', en: 'Erling Haaland' },
    forbidden: {
      ar: ['النرويج', 'مانشستر سيتي', 'مهاجم', 'أهداف', 'أشقر', 'طويل', 'كرة قدم'],
      en: ['Norway', 'Man City', 'Striker', 'Goals', 'Blonde', 'Tall', 'Football'],
    },
  },
  {
    id: 'sw-benzema',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'كريم بنزيما', en: 'Karim Benzema' },
    forbidden: {
      ar: ['الاتحاد', 'ريال مدريد', 'فرنسا', 'كرة ذهبية', 'مهاجم', 'جدة', 'أهداف'],
      en: ['Al-Ittihad', 'Real Madrid', 'France', 'Ballon d’Or', 'Striker', 'Jeddah', 'Goals'],
    },
  },
  {
    id: 'sw-hakimi',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'أشرف حكيمي', en: 'Achraf Hakimi' },
    forbidden: {
      ar: ['المغرب', 'باريس', 'ظهير', 'سريع', 'كأس العالم', 'كرة قدم', 'مبابي'],
      en: ['Morocco', 'Paris', 'Fullback', 'Fast', 'World Cup', 'Football', 'Mbappé'],
    },
  },
  {
    id: 'sw-mahrez',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'رياض محرز', en: 'Riyad Mahrez' },
    forbidden: {
      ar: ['الجزائر', 'الأهلي', 'مانشستر سيتي', 'جناح', 'يسرى', 'كرة قدم', 'أفريقيا'],
      en: ['Algeria', 'Al-Ahli', 'Man City', 'Winger', 'Left Foot', 'Football', 'Africa'],
    },
  },
  {
    id: 'sw-ali',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'محمد علي كلاي', en: 'Muhammad Ali' },
    forbidden: {
      ar: ['ملاكمة', 'حلبة', 'بطل', 'أمريكا', 'نحلة', 'فراشة', 'وزن ثقيل'],
      en: ['Boxing', 'Ring', 'Champion', 'USA', 'Bee', 'Butterfly', 'Heavyweight'],
    },
  },
  {
    id: 'sw-jordan',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'مايكل جوردان', en: 'Michael Jordan' },
    forbidden: {
      ar: ['سلة', 'شيكاغو', 'نايكي', 'رقم 23', 'حذاء', 'قفز', 'بولز'],
      en: ['Basketball', 'Chicago', 'Nike', 'Number 23', 'Sneakers', 'Dunk', 'Bulls'],
    },
  },
  {
    id: 'sw-khabib',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'حبيب نورماغوميدوف', en: 'Khabib Nurmagomedov' },
    forbidden: {
      ar: ['مصارعة', 'داغستان', 'قفص', 'بطل', 'قبعة', 'كونور', 'مقاتل'],
      en: ['Wrestling', 'Dagestan', 'Octagon', 'Champion', 'Hat', 'Conor', 'Fighter'],
    },
  },
  {
    id: 'sw-banderita',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'بندريتا', en: 'BanderitaX' },
    forbidden: {
      ar: ['يوتيوب', 'قيمز', 'السعودية', 'بطاط', 'تميس', 'فورتنايت', 'ميمز'],
      en: ['YouTube', 'Gaming', 'Saudi', 'Funny', 'Fortnite', 'Memes', 'Channel'],
    },
  },
  {
    id: 'sw-daheeh',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'الدحيح', en: 'El Daheeh' },
    forbidden: {
      ar: ['أحمد الغندور', 'يوتيوب', 'علوم', 'مصر', 'حلقة', 'عزيزي', 'معلومات'],
      en: ['Ahmed El-Ghandour', 'YouTube', 'Science', 'Egypt', 'Episode', 'Facts', 'History'],
    },
  },
  {
    id: 'sw-shugairi',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'أحمد الشقيري', en: 'Ahmad AlShugairi' },
    forbidden: {
      ar: ['خواطر', 'رمضان', 'اليابان', 'تطوير', 'السعودية', 'برنامج', 'إحسان'],
      en: ['Khawatir', 'Ramadan', 'Japan', 'Inspire', 'Saudi', 'TV Show', 'Culture'],
    },
  },
  {
    id: 'sw-henedy',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'محمد هنيدي', en: 'Mohamed Henedy' },
    forbidden: {
      ar: ['صعيدي', 'مصر', 'كوميديا', 'ممثل', 'قصير', 'ضحك', 'سينما'],
      en: ['Egypt', 'Comedy', 'Actor', 'Short', 'Funny', 'Cinema', 'Movies'],
    },
  },
  {
    id: 'sw-jassmi',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'حسين الجسمي', en: 'Hussain Al Jassmi' },
    forbidden: {
      ar: ['الإمارات', 'مغني', 'بشرة خير', 'خليجي', 'أغاني', 'حفلة', 'صوت'],
      en: ['UAE', 'Singer', 'Gulf', 'Songs', 'Concert', 'Voice', 'Hit'],
    },
  },
  {
    id: 'sw-jackie',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'جاكي شان', en: 'Jackie Chan' },
    forbidden: {
      ar: ['كونغ فو', 'الصين', 'أكشن', 'قتال', 'أفلام', 'كوميديا', 'ممثل'],
      en: ['Kung Fu', 'China', 'Action', 'Fighting', 'Movies', 'Comedy', 'Actor'],
    },
  },
  {
    id: 'sw-tomcruise',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'توم كروز', en: 'Tom Cruise' },
    forbidden: {
      ar: ['مهمة مستحيلة', 'هوليوود', 'أكشن', 'طائرة', 'ممثل', 'توب غان', 'أمريكا'],
      en: ['Mission Impossible', 'Hollywood', 'Action', 'Jet', 'Actor', 'Top Gun', 'USA'],
    },
  },
  {
    id: 'sw-dicaprio',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'ليوناردو دي كابريو', en: 'Leonardo DiCaprio' },
    forbidden: {
      ar: ['تايتانيك', 'أوسكار', 'سفينة', 'هوليوود', 'ممثل', 'أمريكا', 'أفلام'],
      en: ['Titanic', 'Oscar', 'Ship', 'Hollywood', 'Actor', 'USA', 'Movies'],
    },
  },

  // حيوانات إضافية / Extra Animals (20)
  {
    id: 'sw-tiger',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'نمر', en: 'Tiger' },
    forbidden: {
      ar: ['مخطط', 'برتقالي', 'مفترس', 'غابة', 'أسد', 'قط', 'الهند'],
      en: ['Stripes', 'Orange', 'Predator', 'Jungle', 'Lion', 'Cat', 'India'],
    },
  },
  {
    id: 'sw-fox',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'ثعلب', en: 'Fox' },
    forbidden: {
      ar: ['مكار', 'ذيل', 'برتقالي', 'ذكي', 'دجاج', 'غابة', 'صحراء'],
      en: ['Cunning', 'Tail', 'Orange', 'Clever', 'Chicken', 'Forest', 'Desert'],
    },
  },
  {
    id: 'sw-polarbear',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'دب قطبي', en: 'Polar Bear' },
    forbidden: {
      ar: ['أبيض', 'ثلج', 'برد', 'قطب', 'ضخم', 'جليد', 'فرو'],
      en: ['White', 'Snow', 'Cold', 'Arctic', 'Huge', 'Ice', 'Fur'],
    },
  },
  {
    id: 'sw-zebra',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'حمار وحشي', en: 'Zebra' },
    forbidden: {
      ar: ['أبيض وأسود', 'خطوط', 'أفريقيا', 'سافانا', 'حصان', 'حمار', 'مخطط'],
      en: ['Black and White', 'Stripes', 'Africa', 'Savanna', 'Horse', 'Donkey', 'Lines'],
    },
  },
  {
    id: 'sw-rhino',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'وحيد قرن', en: 'Rhinoceros' },
    forbidden: {
      ar: ['قرن', 'أنف', 'ضخم', 'رمادي', 'جلد سميك', 'أفريقيا', 'فيل'],
      en: ['Horn', 'Nose', 'Huge', 'Gray', 'Thick Skin', 'Africa', 'Elephant'],
    },
  },
  {
    id: 'sw-hippo',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'فرس النهر', en: 'Hippopotamus' },
    forbidden: {
      ar: ['نهر', 'فم كبير', 'ضخم', 'ماء', 'أفريقيا', 'ثقيل', 'أنياب'],
      en: ['River', 'Big Mouth', 'Huge', 'Water', 'Africa', 'Heavy', 'Teeth'],
    },
  },
  {
    id: 'sw-eagle',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'نسر', en: 'Eagle' },
    forbidden: {
      ar: ['يطير', 'جارح', 'أجنحة', 'جبل', 'منقار', 'مخالب', 'صقر'],
      en: ['Fly', 'Raptor', 'Wings', 'Mountain', 'Beak', 'Talons', 'Falcon'],
    },
  },
  {
    id: 'sw-owl',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'بومة', en: 'Owl' },
    forbidden: {
      ar: ['ليل', 'عيون كبيرة', 'طائر', 'حكمة', 'رقبة', 'صوت', 'شجرة'],
      en: ['Night', 'Big Eyes', 'Bird', 'Wise', 'Neck', 'Hoot', 'Tree'],
    },
  },
  {
    id: 'sw-peacock',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'طاووس', en: 'Peacock' },
    forbidden: {
      ar: ['ريش', 'ذيل', 'ألوان', 'مروحة', 'جميل', 'أزرق', 'طائر'],
      en: ['Feathers', 'Tail', 'Colors', 'Fan', 'Beautiful', 'Blue', 'Bird'],
    },
  },
  {
    id: 'sw-ostrich',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'نعامة', en: 'Ostrich' },
    forbidden: {
      ar: ['رمل', 'رأسها', 'بيضة كبيرة', 'طائر', 'لا تطير', 'سريعة', 'رقبة'],
      en: ['Sand', 'Head', 'Big Egg', 'Bird', 'Flightless', 'Fast', 'Neck'],
    },
  },
  {
    id: 'sw-flamingo',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'فلامنجو', en: 'Flamingo' },
    forbidden: {
      ar: ['وردي', 'رجل واحدة', 'بحيرة', 'طائر', 'طويل', 'زهري', 'منقار'],
      en: ['Pink', 'One Leg', 'Lake', 'Bird', 'Tall', 'Water', 'Beak'],
    },
  },
  {
    id: 'sw-whale',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'حوت', en: 'Whale' },
    forbidden: {
      ar: ['محيط', 'ضخم', 'أزرق', 'أكبر حيوان', 'نافورة', 'ماء', 'ثدييات'],
      en: ['Ocean', 'Huge', 'Blue', 'Largest Animal', 'Spout', 'Water', 'Mammal'],
    },
  },
  {
    id: 'sw-turtle',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'سلحفاة', en: 'Turtle' },
    forbidden: {
      ar: ['بطيئة', 'صدفة', 'أرنب', 'سباق', 'درع', 'عمر طويل', 'زواحف'],
      en: ['Slow', 'Shell', 'Rabbit', 'Race', 'Armor', 'Old', 'Reptile'],
    },
  },
  {
    id: 'sw-frog',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'ضفدع', en: 'Frog' },
    forbidden: {
      ar: ['أخضر', 'قفز', 'بركة', 'نقيق', 'لسان', 'ذباب', 'ماء'],
      en: ['Green', 'Jump', 'Pond', 'Croak', 'Tongue', 'Fly', 'Water'],
    },
  },
  {
    id: 'sw-bat',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'خفاش', en: 'Bat' },
    forbidden: {
      ar: ['كهف', 'ليل', 'باتمان', 'مقلوب', 'يطير', 'صوت', 'ظلام'],
      en: ['Cave', 'Night', 'Batman', 'Upside Down', 'Fly', 'Sonar', 'Dark'],
    },
  },
  {
    id: 'sw-squirrel',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'سنجاب', en: 'Squirrel' },
    forbidden: {
      ar: ['بندق', 'جوز', 'ذيل كثيف', 'شجرة', 'صغير', 'قضم', 'خريف'],
      en: ['Acorn', 'Nuts', 'Bushy Tail', 'Tree', 'Small', 'Climb', 'Autumn'],
    },
  },
  {
    id: 'sw-sloth',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'كسلان', en: 'Sloth' },
    forbidden: {
      ar: ['بطيء', 'نوم', 'شجرة', 'معلق', 'كسل', 'أظافر', 'غابة'],
      en: ['Slow', 'Sleep', 'Tree', 'Hanging', 'Lazy', 'Claws', 'Jungle'],
    },
  },
  {
    id: 'sw-jellyfish',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'قنديل البحر', en: 'Jellyfish' },
    forbidden: {
      ar: ['شفاف', 'لسعة', 'بحر', 'هلامي', 'خيوط', 'شاطئ', 'سباحة'],
      en: ['Clear', 'Sting', 'Sea', 'Gel', 'Tentacles', 'Beach', 'Float'],
    },
  },
  {
    id: 'sw-scorpion',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'عقرب', en: 'Scorpion' },
    forbidden: {
      ar: ['سم', 'ذيل', 'صحراء', 'إبرة', 'ملقط', 'أسود', 'لدغة'],
      en: ['Venom', 'Tail', 'Desert', 'Stinger', 'Claws', 'Black', 'Bite'],
    },
  },
  {
    id: 'sw-butterfly',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'فراشة', en: 'Butterfly' },
    forbidden: {
      ar: ['أجنحة', 'ألوان', 'دودة', 'ورد', 'رحيق', 'تطير', 'ربيع'],
      en: ['Wings', 'Colors', 'Caterpillar', 'Flower', 'Nectar', 'Fly', 'Spring'],
    },
  },

  // أكلات ومشروبات إضافية / Extra Food & Drinks (14)
  {
    id: 'sw-tabbouleh',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'تبولة', en: 'Tabbouleh' },
    forbidden: {
      ar: ['بقدونس', 'برغل', 'ليمون', 'بندورة', 'سلطة', 'لبنان', 'نعناع'],
      en: ['Parsley', 'Bulgur', 'Lemon', 'Tomato', 'Salad', 'Lebanon', 'Mint'],
    },
  },
  {
    id: 'sw-molokhia',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'ملوخية', en: 'Molokhia' },
    forbidden: {
      ar: ['خضراء', 'طشة', 'ثوم', 'كزبرة', 'رز', 'دجاج', 'مصر'],
      en: ['Green', 'Garlic', 'Coriander', 'Rice', 'Chicken', 'Egypt', 'Soup'],
    },
  },
  {
    id: 'sw-mandi',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'مندي', en: 'Mandi' },
    forbidden: {
      ar: ['حفرة', 'فحم', 'رز', 'لحم', 'اليمن', 'بخار', 'مدخن'],
      en: ['Pit', 'Smoked', 'Rice', 'Meat', 'Yemen', 'Steam', 'Spices'],
    },
  },
  {
    id: 'sw-tagine',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'طاجن مغربي', en: 'Moroccan Tagine' },
    forbidden: {
      ar: ['فخار', 'غطاء مخروطي', 'المغرب', 'زيتون', 'لحم', 'خضار', 'فرن'],
      en: ['Clay Pot', 'Cone Lid', 'Morocco', 'Olives', 'Meat', 'Veggies', 'Stew'],
    },
  },
  {
    id: 'sw-baklava',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'بقلاوة', en: 'Baklava' },
    forbidden: {
      ar: ['فستق', 'قطر', 'عجينة', 'طبقات', 'حلو', 'جوز', 'تركيا'],
      en: ['Pistachio', 'Syrup', 'Phyllo', 'Layers', 'Sweet', 'Walnut', 'Turkey'],
    },
  },
  {
    id: 'sw-qatayef',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'قطايف', en: 'Qatayef' },
    forbidden: {
      ar: ['رمضان', 'قشطة', 'جوز', 'جبن', 'قطر', 'عصافيري', 'مقلي'],
      en: ['Ramadan', 'Cream', 'Walnuts', 'Cheese', 'Syrup', 'Pancake', 'Fried'],
    },
  },
  {
    id: 'sw-manakish',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'مناقيش زعتر', en: 'Zaatar Manakish' },
    forbidden: {
      ar: ['فطور', 'زيت زيتون', 'مخبز', 'فرن', 'عجينة', 'لبنان', 'سمسم'],
      en: ['Breakfast', 'Olive Oil', 'Bakery', 'Oven', 'Dough', 'Lebanon', 'Sesame'],
    },
  },
  {
    id: 'sw-burger',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'برجر', en: 'Burger' },
    forbidden: {
      ar: ['لحم', 'جبن', 'خبز', 'سمسم', 'خس', 'كاتشب', 'بطاطا'],
      en: ['Patty', 'Cheese', 'Bun', 'Sesame', 'Lettuce', 'Ketchup', 'Fries'],
    },
  },
  {
    id: 'sw-pasta',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'باستا', en: 'Pasta' },
    forbidden: {
      ar: ['إيطاليا', 'مكرونة', 'صلصة', 'جبن', 'شوكة', 'بارميزان', 'سلق'],
      en: ['Italy', 'Noodles', 'Sauce', 'Cheese', 'Fork', 'Parmesan', 'Boil'],
    },
  },
  {
    id: 'sw-tiramisu',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'تيراميسو', en: 'Tiramisu' },
    forbidden: {
      ar: ['إيطاليا', 'قهوة', 'إسبريسو', 'بسكويت', 'كاكاو', 'حلو', 'كريمة'],
      en: ['Italy', 'Coffee', 'Espresso', 'Ladyfingers', 'Cocoa', 'Dessert', 'Cream'],
    },
  },
  {
    id: 'sw-karak',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'شاي كرك', en: 'Karak Tea' },
    forbidden: {
      ar: ['حليب', 'هيل', 'خليج', 'سكر', 'مبخر', 'كوب', 'زعفران'],
      en: ['Milk', 'Cardamom', 'Gulf', 'Sugar', 'Evaporated', 'Cup', 'Saffron'],
    },
  },
  {
    id: 'sw-matcha',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'ماتشا', en: 'Matcha' },
    forbidden: {
      ar: ['أخضر', 'شاي', 'يابان', 'بودرة', 'كافيه', 'حليب', 'بارد'],
      en: ['Green', 'Tea', 'Japan', 'Powder', 'Cafe', 'Milk', 'Iced'],
    },
  },
  {
    id: 'sw-sahlab',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'سحلب', en: 'Sahlab' },
    forbidden: {
      ar: ['شتاء', 'حليب', 'قرفة', 'جوز هند', 'مكسرات', 'ساخن', 'نشا'],
      en: ['Winter', 'Milk', 'Cinnamon', 'Coconut', 'Nuts', 'Hot', 'Drink'],
    },
  },
  {
    id: 'sw-croissant',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'كرواسون', en: 'Croissant' },
    forbidden: {
      ar: ['فرنسا', 'فطور', 'زبدة', 'هلال', 'مخبز', 'طبقات', 'قهوة'],
      en: ['France', 'Breakfast', 'Butter', 'Crescent', 'Bakery', 'Flaky', 'Coffee'],
    },
  },

  // دول ومدن إضافية / Extra Countries & Cities (14)
  {
    id: 'sw-jerusalem',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'القدس', en: 'Jerusalem' },
    forbidden: {
      ar: ['الأقصى', 'فلسطين', 'قبة الصخرة', 'بلدة قديمة', 'مسجد', 'زيتون', 'سور'],
      en: ['Al-Aqsa', 'Palestine', 'Dome of the Rock', 'Old City', 'Mosque', 'Olive', 'Wall'],
    },
  },
  {
    id: 'sw-damascus',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'دمشق', en: 'Damascus' },
    forbidden: {
      ar: ['سوريا', 'الياسمين', 'الأموي', 'قاسيون', 'عاصمة', 'أقدم', 'سوق الحميدية'],
      en: ['Syria', 'Jasmine', 'Umayyad', 'Mountain', 'Capital', 'Ancient', 'Bazaar'],
    },
  },
  {
    id: 'sw-baghdad',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'بغداد', en: 'Baghdad' },
    forbidden: {
      ar: ['العراق', 'دجلة', 'عاصمة', 'المتنبي', 'ألف ليلة', 'نهر', 'السلام'],
      en: ['Iraq', 'Tigris', 'Capital', 'River', 'Ancient', 'Books', 'City'],
    },
  },
  {
    id: 'sw-aqaba',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'العقبة', en: 'Aqaba' },
    forbidden: {
      ar: ['الأردن', 'البحر الأحمر', 'غوص', 'شاطئ', 'مرجان', 'جنوب', 'ميناء'],
      en: ['Jordan', 'Red Sea', 'Diving', 'Beach', 'Coral', 'South', 'Port'],
    },
  },
  {
    id: 'sw-jeddah',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'جدة', en: 'Jeddah' },
    forbidden: {
      ar: ['السعودية', 'البحر الأحمر', 'عروس', 'نافورة', 'كورنيش', 'البلد', 'رطوبة'],
      en: ['Saudi', 'Red Sea', 'Bride', 'Fountain', 'Corniche', 'Coast', 'City'],
    },
  },
  {
    id: 'sw-alula',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'العلا', en: 'AlUla' },
    forbidden: {
      ar: ['السعودية', 'صخور', 'مرايا', 'مدائن صالح', 'صحراء', 'منطاد', 'تراث'],
      en: ['Saudi', 'Rocks', 'Maraya', 'Hegra', 'Desert', 'Balloon', 'Heritage'],
    },
  },
  {
    id: 'sw-marrakesh',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'مراكش', en: 'Marrakesh' },
    forbidden: {
      ar: ['المغرب', 'ساحة الفنا', 'حمراء', 'أسواق', 'سياحة', 'أطلس', 'شاي'],
      en: ['Morocco', 'Square', 'Red City', 'Souks', 'Tourism', 'Atlas', 'Mint Tea'],
    },
  },
  {
    id: 'sw-muscat',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'مسقط', en: 'Muscat' },
    forbidden: {
      ar: ['عمان', 'عاصمة', 'بحر', 'مطرح', 'جبال', 'سوق', 'هادئة'],
      en: ['Oman', 'Capital', 'Sea', 'Mutrah', 'Mountains', 'Souq', 'Calm'],
    },
  },
  {
    id: 'sw-kuwait',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'الكويت', en: 'Kuwait City' },
    forbidden: {
      ar: ['أبراج', 'خليج', 'المباركية', 'دينار', 'شرق', 'سوق', 'جزيرة'],
      en: ['Towers', 'Gulf', 'Souq', 'Dinar', 'Bay', 'Island', 'Capital'],
    },
  },
  {
    id: 'sw-rome',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'روما', en: 'Rome' },
    forbidden: {
      ar: ['إيطاليا', 'كولوسيوم', 'عاصمة', 'بيتزا', 'نافورة', 'باستا', 'قديمة'],
      en: ['Italy', 'Colosseum', 'Capital', 'Pizza', 'Fountain', 'Pasta', 'Ancient'],
    },
  },
  {
    id: 'sw-barcelona',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'برشلونة', en: 'Barcelona' },
    forbidden: {
      ar: ['إسبانيا', 'ميسي', 'كامب نو', 'بحر', 'غاودي', 'كاتالونيا', 'فريق'],
      en: ['Spain', 'Messi', 'Camp Nou', 'Sea', 'Gaudi', 'Catalonia', 'Club'],
    },
  },
  {
    id: 'sw-venice',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'البندقية', en: 'Venice' },
    forbidden: {
      ar: ['إيطاليا', 'قوارب', 'ماء', 'قنوات', 'جسور', 'أقنعة', 'غوندولا'],
      en: ['Italy', 'Boats', 'Water', 'Canals', 'Bridges', 'Masks', 'Gondola'],
    },
  },
  {
    id: 'sw-seoul',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'سيول', en: 'Seoul' },
    forbidden: {
      ar: ['كوريا', 'دراما', 'كيبوب', 'عاصمة', 'سامسونج', 'تكنولوجيا', 'طعام'],
      en: ['Korea', 'K-Drama', 'K-Pop', 'Capital', 'Samsung', 'Tech', 'City'],
    },
  },
  {
    id: 'sw-bali',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'بالي', en: 'Bali' },
    forbidden: {
      ar: ['إندونيسيا', 'جزيرة', 'شاطئ', 'منتجع', 'طبيعة', 'أرجوحة', 'سفر'],
      en: ['Indonesia', 'Island', 'Beach', 'Resort', 'Nature', 'Swing', 'Travel'],
    },
  },

  // أشياء ومفاهيم إضافية / Extra Everyday Items (10)
  {
    id: 'sw-airfryer',
    categoryId: 'objects',
    category: { ar: 'أشياء ومفاهيم', en: 'Everyday Items' },
    word: { ar: 'قلاية هوائية', en: 'Air Fryer' },
    forbidden: {
      ar: ['زيت', 'بطاطا', 'صحي', 'مطبخ', 'قرمشة', 'كهرباء', 'سلة'],
      en: ['Oil', 'Fries', 'Healthy', 'Kitchen', 'Crispy', 'Electric', 'Basket'],
    },
  },
  {
    id: 'sw-vacuum',
    categoryId: 'objects',
    category: { ar: 'أشياء ومفاهيم', en: 'Everyday Items' },
    word: { ar: 'مكنسة كهربائية', en: 'Vacuum Cleaner' },
    forbidden: {
      ar: ['تنظيف', 'سجادة', 'غبار', 'شفط', 'صوت', 'أرض', 'بيت'],
      en: ['Clean', 'Carpet', 'Dust', 'Suction', 'Loud', 'Floor', 'Home'],
    },
  },
  {
    id: 'sw-umbrella',
    categoryId: 'objects',
    category: { ar: 'أشياء ومفاهيم', en: 'Everyday Items' },
    word: { ar: 'مظلة مطر', en: 'Umbrella' },
    forbidden: {
      ar: ['ماء', 'شتاء', 'بلل', 'فتح', 'رأس', 'غيمة', 'مقبض'],
      en: ['Water', 'Rain', 'Wet', 'Open', 'Head', 'Cloud', 'Handle'],
    },
  },
  {
    id: 'sw-iron',
    categoryId: 'objects',
    category: { ar: 'أشياء ومفاهيم', en: 'Everyday Items' },
    word: { ar: 'مكواة ملابس', en: 'Clothes Iron' },
    forbidden: {
      ar: ['بخار', 'حرارة', 'قميص', 'تجاعيد', 'طاولة', 'حرق', 'كهرباء'],
      en: ['Steam', 'Hot', 'Shirt', 'Wrinkles', 'Board', 'Burn', 'Electric'],
    },
  },
  {
    id: 'sw-suitcase',
    categoryId: 'objects',
    category: { ar: 'أشياء ومفاهيم', en: 'Everyday Items' },
    word: { ar: 'حقيبة سفر', en: 'Suitcase' },
    forbidden: {
      ar: ['مطار', 'ملابس', 'عجلات', 'رحلة', 'وزن', 'قفل', 'شحن'],
      en: ['Airport', 'Clothes', 'Wheels', 'Trip', 'Weight', 'Lock', 'Luggage'],
    },
  },
  {
    id: 'sw-alarm',
    categoryId: 'objects',
    category: { ar: 'أشياء ومفاهيم', en: 'Everyday Items' },
    word: { ar: 'منبه الصباح', en: 'Alarm Clock' },
    forbidden: {
      ar: ['نوم', 'صحوة', 'صوت', 'ساعة', 'دوام', 'غفوة', 'سرير'],
      en: ['Sleep', 'Wake Up', 'Sound', 'Clock', 'Work', 'Snooze', 'Bed'],
    },
  },
  {
    id: 'sw-key',
    categoryId: 'objects',
    category: { ar: 'أشياء ومفاهيم', en: 'Everyday Items' },
    word: { ar: 'مفتاح باب', en: 'Door Key' },
    forbidden: {
      ar: ['قفل', 'فتح', 'معدن', 'جيب', 'بيت', 'ميدالية', 'سيارة'],
      en: ['Lock', 'Open', 'Metal', 'Pocket', 'Home', 'Keychain', 'Car'],
    },
  },
  {
    id: 'sw-blender',
    categoryId: 'objects',
    category: { ar: 'أشياء ومفاهيم', en: 'Everyday Items' },
    word: { ar: 'خلاط عصير', en: 'Blender' },
    forbidden: {
      ar: ['فواكه', 'شفرات', 'مطبخ', 'سرعة', 'صوت', 'خلط', 'سموذي'],
      en: ['Fruit', 'Blades', 'Kitchen', 'Speed', 'Loud', 'Mix', 'Smoothie'],
    },
  },
  {
    id: 'sw-pillow',
    categoryId: 'objects',
    category: { ar: 'أشياء ومفاهيم', en: 'Everyday Items' },
    word: { ar: 'وسادة', en: 'Pillow' },
    forbidden: {
      ar: ['نوم', 'رأس', 'سرير', 'ناعم', 'قطن', 'ريش', 'راحة'],
      en: ['Sleep', 'Head', 'Bed', 'Soft', 'Cotton', 'Feather', 'Comfort'],
    },
  },
  {
    id: 'sw-candle',
    categoryId: 'objects',
    category: { ar: 'أشياء ومفاهيم', en: 'Everyday Items' },
    word: { ar: 'شمعة معطرة', en: 'Scented Candle' },
    forbidden: {
      ar: ['نار', 'ضوء', 'رائحة', 'ذوبان', 'فتيل', 'عيد ميلاد', 'ظلام'],
      en: ['Flame', 'Light', 'Smell', 'Wax', 'Wick', 'Birthday', 'Dark'],
    },
  },

  // تقنية وألعاب إضافية / Extra Tech & Games (10)
  {
    id: 'sw-youtube',
    categoryId: 'tech',
    category: { ar: 'تقنية وألعاب', en: 'Tech & Games' },
    word: { ar: 'يوتيوب', en: 'YouTube' },
    forbidden: {
      ar: ['فيديو', 'قناة', 'اشتراك', 'أحمر', 'إعلان', 'مشاهدة', 'مليون'],
      en: ['Video', 'Channel', 'Subscribe', 'Red', 'Ads', 'Watch', 'Million'],
    },
  },
  {
    id: 'sw-instagram',
    categoryId: 'tech',
    category: { ar: 'تقنية وألعاب', en: 'Tech & Games' },
    word: { ar: 'إنستغرام', en: 'Instagram' },
    forbidden: {
      ar: ['صور', 'ستوري', 'ريلز', 'متابعين', 'فلتر', 'هاشتاق', 'ميتا'],
      en: ['Photos', 'Story', 'Reels', 'Followers', 'Filter', 'Hashtag', 'Meta'],
    },
  },
  {
    id: 'sw-snapchat',
    categoryId: 'tech',
    category: { ar: 'تقنية وألعاب', en: 'Tech & Games' },
    word: { ar: 'سناب شات', en: 'Snapchat' },
    forbidden: {
      ar: ['أصفر', 'شبح', 'ستريك', 'فلتر', 'يوميات', 'كاميرا', 'عدسة'],
      en: ['Yellow', 'Ghost', 'Streak', 'Filter', 'Snap', 'Camera', 'Lens'],
    },
  },
  {
    id: 'sw-bluetooth',
    categoryId: 'tech',
    category: { ar: 'تقنية وألعاب', en: 'Tech & Games' },
    word: { ar: 'بلوتوث', en: 'Bluetooth' },
    forbidden: {
      ar: ['لاسلكي', 'سماعة', 'ربط', 'أزرق', 'اقتران', 'جوال', 'إشارة'],
      en: ['Wireless', 'Headphones', 'Connect', 'Blue', 'Pair', 'Phone', 'Signal'],
    },
  },
  {
    id: 'sw-powerbank',
    categoryId: 'tech',
    category: { ar: 'تقنية وألعاب', en: 'Tech & Games' },
    word: { ar: 'باور بانك', en: 'Power Bank' },
    forbidden: {
      ar: ['شحن', 'بطارية', 'متنقل', 'سلك', 'سفر', 'طاقة', 'جوال'],
      en: ['Charge', 'Battery', 'Portable', 'Cable', 'Travel', 'Power', 'Phone'],
    },
  },
  {
    id: 'sw-vr',
    categoryId: 'tech',
    category: { ar: 'تقنية وألعاب', en: 'Tech & Games' },
    word: { ar: 'نظارة الواقع الافتراضي', en: 'VR Headset' },
    forbidden: {
      ar: ['عالم ثلاثي', 'عين', 'لعب', 'خوذة', 'ميتا', 'خيال', 'رأس'],
      en: ['3D World', 'Eyes', 'Gaming', 'Headset', 'Meta', 'Virtual', 'Immerse'],
    },
  },
  {
    id: 'sw-qrcode',
    categoryId: 'tech',
    category: { ar: 'تقنية وألعاب', en: 'Tech & Games' },
    word: { ar: 'رمز كيو آر', en: 'QR Code' },
    forbidden: {
      ar: ['مربع', 'مسح', 'كاميرا', 'قائمة', 'مطعم', 'رابط', 'أبيض وأسود'],
      en: ['Square', 'Scan', 'Camera', 'Menu', 'Restaurant', 'Link', 'Barcode'],
    },
  },
  {
    id: 'sw-fortnite',
    categoryId: 'tech',
    category: { ar: 'تقنية وألعاب', en: 'Tech & Games' },
    word: { ar: 'فورتنايت', en: 'Fortnite' },
    forbidden: {
      ar: ['بناء', 'قفز', 'باص', 'رقص', 'سكين', 'أونلاين', 'باتل رويال'],
      en: ['Build', 'Jump', 'Bus', 'Emote', 'Skin', 'Online', 'Battle Royale'],
    },
  },
  {
    id: 'sw-minecraft',
    categoryId: 'tech',
    category: { ar: 'تقنية وألعاب', en: 'Tech & Games' },
    word: { ar: 'ماين كرافت', en: 'Minecraft' },
    forbidden: {
      ar: ['مكعبات', 'بناء', 'زومبي', 'كريبر', 'خشب', 'ألماس', 'فأس'],
      en: ['Blocks', 'Build', 'Zombie', 'Creeper', 'Wood', 'Diamond', 'Pickaxe'],
    },
  },
  {
    id: 'sw-podcast',
    categoryId: 'tech',
    category: { ar: 'تقنية وألعاب', en: 'Tech & Games' },
    word: { ar: 'بودكاست', en: 'Podcast' },
    forbidden: {
      ar: ['صوت', 'حلقة', 'ميكروفون', 'مقابلة', 'استماع', 'سماعة', 'يوتيوب'],
      en: ['Audio', 'Episode', 'Mic', 'Interview', 'Listen', 'Headphones', 'Show'],
    },
  },
];
