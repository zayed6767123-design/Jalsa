import { SecretWordItem } from '../../types/game';

export const SECRET_WORDS_CORE: SecretWordItem[] = [
  // مشاهير / Celebrities (16)
  {
    id: 'sw-ronaldo',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'كريستيانو رونالدو', en: 'Cristiano Ronaldo' },
    forbidden: {
      ar: ['النصر', 'البرتغال', 'كرة قدم', 'ريال مدريد', 'رقم 7', 'سيو', 'ميسي'],
      en: ['Al-Nassr', 'Portugal', 'Football', 'Real Madrid', 'Number 7', 'Siuuu', 'Messi'],
    },
  },
  {
    id: 'sw-messi',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'ليونيل ميسي', en: 'Lionel Messi' },
    forbidden: {
      ar: ['الأرجنتين', 'برشلونة', 'إنتر ميامي', 'كأس العالم', 'رقم 10', 'كرة قدم', 'رونالدو'],
      en: ['Argentina', 'Barcelona', 'Inter Miami', 'World Cup', 'Number 10', 'Football', 'Ronaldo'],
    },
  },
  {
    id: 'sw-salah',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'محمد صلاح', en: 'Mohamed Salah' },
    forbidden: {
      ar: ['ليفربول', 'مصر', 'الدوري الإنجليزي', 'فرعون', 'كرة قدم', 'جناح', 'أحمر'],
      en: ['Liverpool', 'Egypt', 'Premier League', 'Pharaoh', 'Football', 'Winger', 'Red'],
    },
  },
  {
    id: 'sw-mbappe',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'كيليان مبابي', en: 'Kylian Mbappé' },
    forbidden: {
      ar: ['فرنسا', 'ريال مدريد', 'باريس', 'سريع', 'كرة قدم', 'كأس العالم', 'مهاجم'],
      en: ['France', 'Real Madrid', 'Paris', 'Fast', 'Football', 'World Cup', 'Striker'],
    },
  },
  {
    id: 'sw-abuflah',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'أبو فلة', en: 'AbuFlah' },
    forbidden: {
      ar: ['يوتيوب', 'تبرع', 'الكويت', 'قيمز', 'حسن سليمان', 'بث', 'مليون'],
      en: ['YouTube', 'Charity', 'Kuwait', 'Gaming', 'Hassan', 'Livestream', 'Million'],
    },
  },
  {
    id: 'sw-mrbeast',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'مستر بيست', en: 'MrBeast' },
    forbidden: {
      ar: ['تحدي', 'فلوس', 'يوتيوب', 'دولار', 'أمريكا', 'فيديو', 'مسابقة'],
      en: ['Challenge', 'Money', 'YouTube', 'Dollars', 'America', 'Video', 'Giveaway'],
    },
  },
  {
    id: 'sw-adelemam',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'عادل إمام', en: 'Adel Emam' },
    forbidden: {
      ar: ['الزعيم', 'مسرح', 'مصر', 'مدرسة المشاغبين', 'سينما', 'كوميديا', 'ممثل'],
      en: ['Leader', 'Theater', 'Egypt', 'Comedy', 'Cinema', 'Actor', 'Legend'],
    },
  },
  {
    id: 'sw-helmy',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'أحمد حلمي', en: 'Ahmed Helmy' },
    forbidden: {
      ar: ['مصر', 'أفلام', 'كوميديا', 'ممثل', 'عسل أسود', 'إكس لارج', 'منى زكي'],
      en: ['Egypt', 'Movies', 'Comedy', 'Actor', 'Cinema', 'Funny', 'Star'],
    },
  },
  {
    id: 'sw-kazem',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'كاظم الساهر', en: 'Kazem El Saher' },
    forbidden: {
      ar: ['القيصر', 'العراق', 'نزار قباني', 'أغاني', 'بغداد', 'مغني', 'فصحى'],
      en: ['Caesar', 'Iraq', 'Poetry', 'Songs', 'Baghdad', 'Singer', 'Voice'],
    },
  },
  {
    id: 'sw-amr',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'عمرو دياب', en: 'Amr Diab' },
    forbidden: {
      ar: ['الهضبة', 'مصر', 'تملي معاك', 'مغني', 'أغاني', 'صيف', 'حفلة'],
      en: ['El Hadaba', 'Egypt', 'Tamally Maak', 'Singer', 'Pop', 'Summer', 'Concert'],
    },
  },
  {
    id: 'sw-fairouz',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'فيروز', en: 'Fairouz' },
    forbidden: {
      ar: ['لبنان', 'الصباح', 'قهوة', 'جارة القمر', 'مغنية', 'الرحباني', 'صوت'],
      en: ['Lebanon', 'Morning', 'Coffee', 'Moon', 'Singer', 'Classic', 'Voice'],
    },
  },
  {
    id: 'sw-umkalthoum',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'أم كلثوم', en: 'Umm Kulthum' },
    forbidden: {
      ar: ['كوكب الشرق', 'مصر', 'الأطلال', 'منديل', 'نظارة', 'طرب', 'مغنية'],
      en: ['Star of East', 'Egypt', 'Handkerchief', 'Sunglasses', 'Classic', 'Singer', 'Orchestra'],
    },
  },
  {
    id: 'sw-musk',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'إيلون ماسك', en: 'Elon Musk' },
    forbidden: {
      ar: ['تيسلا', 'إكس', 'تويتر', 'فضاء', 'سبيس إكس', 'ملياردير', 'سيارة كهربائية'],
      en: ['Tesla', 'X', 'Twitter', 'Space', 'SpaceX', 'Billionaire', 'Electric Car'],
    },
  },
  {
    id: 'sw-jobs',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'ستيف جوبز', en: 'Steve Jobs' },
    forbidden: {
      ar: ['آيفون', 'أبل', 'مؤسس', 'تفاحة', 'ماك', 'آيباد', 'تكنولوجيا'],
      en: ['iPhone', 'Apple', 'Founder', 'Mac', 'iPad', 'Technology', 'Silicon Valley'],
    },
  },
  {
    id: 'sw-burak',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'شيف بوراك', en: 'Chef Burak' },
    forbidden: {
      ar: ['تركيا', 'ابتسامة', 'طبخ', 'مطعم', 'لحم', 'كاميرا', 'أكل'],
      en: ['Turkey', 'Smile', 'Cooking', 'Restaurant', 'Meat', 'Camera', 'Food'],
    },
  },
  {
    id: 'sw-therock',
    categoryId: 'celebrities',
    category: { ar: 'مشاهير', en: 'Celebrities' },
    word: { ar: 'ذا روك', en: 'The Rock' },
    forbidden: {
      ar: ['مصارعة', 'عضلات', 'أصلع', 'هوليوود', 'أفلام', 'أكشن', 'دواين جونسون'],
      en: ['Wrestling', 'Muscles', 'Bald', 'Hollywood', 'Movies', 'Action', 'Dwayne Johnson'],
    },
  },

  // حيوانات / Animals (20)
  {
    id: 'sw-lion',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'أسد', en: 'Lion' },
    forbidden: {
      ar: ['ملك', 'غابة', 'زئير', 'مفترس', 'لبؤة', 'شعر', 'أفريقيا'],
      en: ['King', 'Jungle', 'Roar', 'Predator', 'Lioness', 'Mane', 'Africa'],
    },
  },
  {
    id: 'sw-cheetah',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'فهد', en: 'Cheetah' },
    forbidden: {
      ar: ['سريع', 'مرقط', 'نقط', 'جري', 'مفترس', 'قط', 'صياد'],
      en: ['Fast', 'Spots', 'Run', 'Predator', 'Cat', 'Savanna', 'Speed'],
    },
  },
  {
    id: 'sw-camel',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'جمل', en: 'Camel' },
    forbidden: {
      ar: ['صحراء', 'سنام', 'سفينة', 'رمل', 'ناقة', 'بدوي', 'ماء'],
      en: ['Desert', 'Hump', 'Ship', 'Sand', 'Caravan', 'Ride', 'Water'],
    },
  },
  {
    id: 'sw-falcon',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'صقر', en: 'Falcon' },
    forbidden: {
      ar: ['مقناص', 'ريش', 'يطير', 'طائر', 'مخالب', 'جارح', 'منقار'],
      en: ['Hunting', 'Feathers', 'Fly', 'Bird', 'Claws', 'Raptor', 'Beak'],
    },
  },
  {
    id: 'sw-dolphin',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'دولفين', en: 'Dolphin' },
    forbidden: {
      ar: ['بحر', 'ذكي', 'قفز', 'سباحة', 'عرض', 'زعانف', 'مائي'],
      en: ['Sea', 'Smart', 'Jump', 'Swim', 'Show', 'Fins', 'Ocean'],
    },
  },
  {
    id: 'sw-penguin',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'بطريق', en: 'Penguin' },
    forbidden: {
      ar: ['ثلج', 'طائر', 'قطب', 'أبيض وأسود', 'برد', 'يمشي', 'سمك'],
      en: ['Snow', 'Bird', 'Antarctica', 'Black and White', 'Cold', 'Waddle', 'Fish'],
    },
  },
  {
    id: 'sw-octopus',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'أخطبوط', en: 'Octopus' },
    forbidden: {
      ar: ['ثمانية', 'بحر', 'حبر', 'أذرع', 'مائي', 'لصق', 'محار'],
      en: ['Eight', 'Sea', 'Ink', 'Tentacles', 'Ocean', 'Suction', 'Arms'],
    },
  },
  {
    id: 'sw-giraffe',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'زرافة', en: 'Giraffe' },
    forbidden: {
      ar: ['رقبة', 'طويلة', 'أوراق', 'شجر', 'أفريقيا', 'بقع', 'أطول'],
      en: ['Neck', 'Tall', 'Leaves', 'Trees', 'Africa', 'Spots', 'Longest'],
    },
  },
  {
    id: 'sw-elephant',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'فيل', en: 'Elephant' },
    forbidden: {
      ar: ['خرطوم', 'ضخم', 'عاج', 'أنياب', 'أذن', 'رمادي', 'سيرك'],
      en: ['Trunk', 'Huge', 'Ivory', 'Tusks', 'Ears', 'Gray', 'Circus'],
    },
  },
  {
    id: 'sw-panda',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'باندا', en: 'Panda' },
    forbidden: {
      ar: ['الصين', 'خيزران', 'أبيض وأسود', 'دب', 'بامبو', 'نوم', 'لطيف'],
      en: ['China', 'Bamboo', 'Black and White', 'Bear', 'Forest', 'Sleep', 'Cute'],
    },
  },
  {
    id: 'sw-kangaroo',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'كنغر', en: 'Kangaroo' },
    forbidden: {
      ar: ['أستراليا', 'جيب', 'قفز', 'بطن', 'ذيل', 'لكمة', 'طفل'],
      en: ['Australia', 'Pouch', 'Hop', 'Belly', 'Tail', 'Punch', 'Joey'],
    },
  },
  {
    id: 'sw-hedgehog',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'قنفذ', en: 'Hedgehog' },
    forbidden: {
      ar: ['شوك', 'صغير', 'كرة', 'يدافع', 'ليل', 'أنف', 'غابة'],
      en: ['Spikes', 'Small', 'Ball', 'Defense', 'Night', 'Sonic', 'Forest'],
    },
  },
  {
    id: 'sw-crocodile',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'تمساح', en: 'Crocodile' },
    forbidden: {
      ar: ['نهر', 'أنياب', 'زواحف', 'جلد', 'ماء', 'فك', 'أخضر'],
      en: ['River', 'Teeth', 'Reptile', 'Leather', 'Water', 'Jaw', 'Green'],
    },
  },
  {
    id: 'sw-chameleon',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'حرباء', en: 'Chameleon' },
    forbidden: {
      ar: ['ألوان', 'تتغير', 'لسان', 'ذباب', 'شجرة', 'تخفي', 'عين'],
      en: ['Colors', 'Change', 'Tongue', 'Insects', 'Branch', 'Camouflage', 'Eyes'],
    },
  },
  {
    id: 'sw-parrot',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'ببغاء', en: 'Parrot' },
    forbidden: {
      ar: ['يقلد', 'كلام', 'ريش', 'قفص', 'ملون', 'طائر', 'صوت'],
      en: ['Repeat', 'Talk', 'Feathers', 'Cage', 'Colorful', 'Bird', 'Pirate'],
    },
  },
  {
    id: 'sw-shark',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'قرش', en: 'Shark' },
    forbidden: {
      ar: ['محيط', 'زعنفة', 'أسنان', 'دم', 'مفترس', 'بحر', 'خطر'],
      en: ['Ocean', 'Fin', 'Teeth', 'Blood', 'Predator', 'Sea', 'Danger'],
    },
  },
  {
    id: 'sw-bee',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'نحلة', en: 'Bee' },
    forbidden: {
      ar: ['عسل', 'لسعة', 'خلية', 'ورد', 'رحيق', 'حشرة', 'ملكة'],
      en: ['Honey', 'Sting', 'Hive', 'Flowers', 'Nectar', 'Insect', 'Queen'],
    },
  },
  {
    id: 'sw-wolf',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'ذئب', en: 'Wolf' },
    forbidden: {
      ar: ['عواء', 'قمر', 'قطيع', 'ليل', 'مفترس', 'ثعلب', 'كلب'],
      en: ['Howl', 'Moon', 'Pack', 'Night', 'Predator', 'Fox', 'Wild'],
    },
  },
  {
    id: 'sw-horse',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'حصان', en: 'Horse' },
    forbidden: {
      ar: ['فارس', 'سباق', 'صهيل', 'خيل', 'إسطبل', 'ركوب', 'أصيل'],
      en: ['Knight', 'Race', 'Neigh', 'Stable', 'Ride', 'Saddle', 'Arabian'],
    },
  },
  {
    id: 'sw-koala',
    categoryId: 'animals',
    category: { ar: 'حيوانات', en: 'Animals' },
    word: { ar: 'كوالا', en: 'Koala' },
    forbidden: {
      ar: ['شجرة', 'نوم', 'أستراليا', 'أوراق', 'كسل', 'رمادي', 'دب'],
      en: ['Tree', 'Sleep', 'Australia', 'Eucalyptus', 'Lazy', 'Gray', 'Bear'],
    },
  },

  // أكلات ومشروبات / Food & Drinks (14)
  {
    id: 'sw-mansaf',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'منسف', en: 'Mansaf' },
    forbidden: {
      ar: ['جميد', 'أردن', 'لحم', 'رز', 'سدر', 'خبز شراك', 'لبن'],
      en: ['Jameed', 'Jordan', 'Lamb', 'Rice', 'Yogurt', 'Shrak', 'Almonds'],
    },
  },
  {
    id: 'sw-musakhan',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'مسخن', en: 'Musakhan' },
    forbidden: {
      ar: ['سماق', 'بصل', 'طابون', 'زيت زيتون', 'دجاج', 'فلسطين', 'أحمر'],
      en: ['Sumac', 'Onions', 'Taboon', 'Olive Oil', 'Chicken', 'Bread', 'Pine Nuts'],
    },
  },
  {
    id: 'sw-maqluba',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'مقلوبة', en: 'Maqluba' },
    forbidden: {
      ar: ['طنجرة', 'تقلب', 'باذنجان', 'زهرة', 'رز', 'دجاج', 'طبقات'],
      en: ['Pot', 'Flip', 'Eggplant', 'Cauliflower', 'Rice', 'Chicken', 'Upside Down'],
    },
  },
  {
    id: 'sw-kunafa',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'كنافة', en: 'Kunafa' },
    forbidden: {
      ar: ['جبن', 'شيرة', 'حلا', 'قطر', 'فستق', 'رمضان', 'نابلسية'],
      en: ['Cheese', 'Syrup', 'Dessert', 'Pistachio', 'Ramadan', 'Crispy', 'Sweet'],
    },
  },
  {
    id: 'sw-shawarma',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'شاورما', en: 'Shawarma' },
    forbidden: {
      ar: ['ثوم', 'سيخ', 'خبز', 'دجاج', 'لحم', 'لف', 'مطعم'],
      en: ['Garlic', 'Skewer', 'Wrap', 'Chicken', 'Meat', 'Pickles', 'Sandwich'],
    },
  },
  {
    id: 'sw-falafel',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'فلافل', en: 'Falafel' },
    forbidden: {
      ar: ['حمص', 'قلي', 'طعمية', 'سندويتش', 'فول', 'فطور', 'أخضر'],
      en: ['Chickpeas', 'Fried', 'Pita', 'Tahini', 'Breakfast', 'Green', 'Crispy'],
    },
  },
  {
    id: 'sw-hummus',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'حمص', en: 'Hummus' },
    forbidden: {
      ar: ['طحينة', 'زيت زيتون', 'مقبلات', 'فطور', 'خبز', 'فلافل', 'ليمون'],
      en: ['Tahini', 'Olive Oil', 'Dip', 'Breakfast', 'Bread', 'Chickpeas', 'Lemon'],
    },
  },
  {
    id: 'sw-koshari',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'كشري', en: 'Koshari' },
    forbidden: {
      ar: ['مصر', 'مكرونة', 'عدس', 'رز', 'صلصة', 'بصل', 'دقة'],
      en: ['Egypt', 'Pasta', 'Lentils', 'Rice', 'Tomato Sauce', 'Crispy Onion', 'Street Food'],
    },
  },
  {
    id: 'sw-grapeleaves',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'ورق عنب', en: 'Grape Leaves' },
    forbidden: {
      ar: ['حامض', 'محشي', 'ليمون', 'رز', 'دبس رمان', 'ملفوف', 'أخضر'],
      en: ['Sour', 'Stuffed', 'Lemon', 'Rice', 'Pomegranate Molasses', 'Rolled', 'Green'],
    },
  },
  {
    id: 'sw-kabsa',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'كبسة', en: 'Kabsa' },
    forbidden: {
      ar: ['رز', 'دجاج', 'لحم', 'خليج', 'غداء', 'بهارات', 'قدر'],
      en: ['Rice', 'Chicken', 'Meat', 'Gulf', 'Lunch', 'Spices', 'Pot'],
    },
  },
  {
    id: 'sw-samosa',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'سمبوسة', en: 'Samosa' },
    forbidden: {
      ar: ['مثلث', 'رمضان', 'جبن', 'لحم', 'عجينة', 'مقلي', 'إفطار'],
      en: ['Triangle', 'Ramadan', 'Cheese', 'Meat', 'Pastry', 'Fried', 'Iftar'],
    },
  },
  {
    id: 'sw-sushi',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'سوشي', en: 'Sushi' },
    forbidden: {
      ar: ['يابان', 'سمك', 'رز', 'نيء', 'صويا', 'أعواد', 'طحالب'],
      en: ['Japan', 'Fish', 'Rice', 'Raw', 'Soy Sauce', 'Chopsticks', 'Seaweed'],
    },
  },
  {
    id: 'sw-pizza',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'بيتزا', en: 'Pizza' },
    forbidden: {
      ar: ['إيطاليا', 'جبن', 'صلصة', 'بيبروني', 'شرائح', 'فرن', 'عجين'],
      en: ['Italy', 'Cheese', 'Tomato Sauce', 'Pepperoni', 'Slices', 'Oven', 'Crust'],
    },
  },
  {
    id: 'sw-coffee',
    categoryId: 'food',
    category: { ar: 'أكلات ومشروبات', en: 'Food & Drinks' },
    word: { ar: 'قهوة عربية', en: 'Arabic Coffee' },
    forbidden: {
      ar: ['هيل', 'فنجان', 'دلة', 'تمر', 'زعفران', 'ضيافة', 'مجلس'],
      en: ['Cardamom', 'Cup', 'Dates', 'Saffron', 'Hospitality', 'Roast', 'Guests'],
    },
  },

  // دول ومدن / Countries & Cities (14)
  {
    id: 'sw-amman',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'عمّان', en: 'Amman' },
    forbidden: {
      ar: ['الأردن', 'عاصمة', 'المدرج الروماني', 'جبل', 'وسط البلد', 'دوار', 'بوليفارد'],
      en: ['Jordan', 'Capital', 'Roman Theater', 'Hills', 'Downtown', 'Circle', 'Rainbow Street'],
    },
  },
  {
    id: 'sw-petra',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'البتراء', en: 'Petra' },
    forbidden: {
      ar: ['الأردن', 'المدينة الوردية', 'الخزنة', 'الأنباط', 'عجائب الدنيا', 'صخور', 'السيق'],
      en: ['Jordan', 'Rose City', 'Treasury', 'Nabataeans', 'World Wonder', 'Carved', 'Canyon'],
    },
  },
  {
    id: 'sw-deadsea',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'البحر الميت', en: 'Dead Sea' },
    forbidden: {
      ar: ['ملح', 'طفو', 'أخفض نقطة', 'طين', 'الأردن', 'فلسطين', 'غرق'],
      en: ['Salt', 'Float', 'Lowest Point', 'Mud', 'Jordan', 'Minerals', 'Sink'],
    },
  },
  {
    id: 'sw-beirut',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'بيروت', en: 'Beirut' },
    forbidden: {
      ar: ['لبنان', 'عاصمة', 'صخرة الروشة', 'متوسط', 'سهر', 'أرز', 'كورنيش'],
      en: ['Lebanon', 'Capital', 'Pigeon Rock', 'Mediterranean', 'Cedar', 'Sea', 'Coast'],
    },
  },
  {
    id: 'sw-cairo',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'القاهرة', en: 'Cairo' },
    forbidden: {
      ar: ['النيل', 'أهرامات', 'مصر', 'عاصمة', 'زحمة', 'أبو الهول', 'خان الخليلي'],
      en: ['Nile', 'Pyramids', 'Egypt', 'Capital', 'Traffic', 'Sphinx', 'Bazaar'],
    },
  },
  {
    id: 'sw-dubai',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'دبي', en: 'Dubai' },
    forbidden: {
      ar: ['برج خليفة', 'الإمارات', 'مول', 'نافورة', 'سياحة', 'ناطحة سحاب', 'خور'],
      en: ['Burj Khalifa', 'UAE', 'Mall', 'Fountain', 'Tourism', 'Skyscraper', 'Palm'],
    },
  },
  {
    id: 'sw-doha',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'الدوحة', en: 'Doha' },
    forbidden: {
      ar: ['قطر', 'مونديال', 'كورنيش', 'عاصمة', 'سوق واقف', 'خليج', 'كأس'],
      en: ['Qatar', 'World Cup', 'Corniche', 'Capital', 'Souq Waqif', 'Gulf', 'Stadium'],
    },
  },
  {
    id: 'sw-riyadh',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'الرياض', en: 'Riyadh' },
    forbidden: {
      ar: ['عاصمة', 'السعودية', 'المملكة', 'برج', 'بوليفارد', 'نجد', 'مدينة'],
      en: ['Capital', 'Saudi Arabia', 'Kingdom', 'Tower', 'Boulevard', 'Desert', 'City'],
    },
  },
  {
    id: 'sw-istanbul',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'إسطنبول', en: 'Istanbul' },
    forbidden: {
      ar: ['تركيا', 'بوسفور', 'سفر', 'آيا صوفيا', 'مضيق', 'أوروبا وآسيا', 'تقسيم'],
      en: ['Turkey', 'Bosphorus', 'Travel', 'Hagia Sophia', 'Strait', 'Two Continents', 'Taksim'],
    },
  },
  {
    id: 'sw-tokyo',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'طوكيو', en: 'Tokyo' },
    forbidden: {
      ar: ['اليابان', 'قطار', 'أنمي', 'عاصمة', 'تكنولوجيا', 'سوشي', 'شيبويا'],
      en: ['Japan', 'Bullet Train', 'Anime', 'Capital', 'Technology', 'Sushi', 'Shibuya'],
    },
  },
  {
    id: 'sw-paris',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'باريس', en: 'Paris' },
    forbidden: {
      ar: ['إيفل', 'فرنسا', 'عطور', 'أزياء', 'عاصمة', 'لوفر', 'كرواسون'],
      en: ['Eiffel Tower', 'France', 'Perfume', 'Fashion', 'Capital', 'Louvre', 'Croissant'],
    },
  },
  {
    id: 'sw-london',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'لندن', en: 'London' },
    forbidden: {
      ar: ['بريطانيا', 'ساعة', 'بيغ بن', 'ضباب', 'مطر', 'إنجليزي', 'باص أحمر'],
      en: ['UK', 'Clock', 'Big Ben', 'Fog', 'Rain', 'British', 'Red Bus'],
    },
  },
  {
    id: 'sw-newyork',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'نيويورك', en: 'New York' },
    forbidden: {
      ar: ['تمثال الحرية', 'أمريكا', 'تايمز سكوير', 'ناطحات سحاب', 'مانهاتن', 'تاكسي أصفر', 'التفاحة'],
      en: ['Statue of Liberty', 'USA', 'Times Square', 'Skyscrapers', 'Manhattan', 'Yellow Cab', 'Big Apple'],
    },
  },
  {
    id: 'sw-maldives',
    categoryId: 'places',
    category: { ar: 'دول ومدن', en: 'Countries & Cities' },
    word: { ar: 'المالديف', en: 'Maldives' },
    forbidden: {
      ar: ['جزر', 'شاطئ', 'منتجع', 'بحر', 'شهر عسل', 'أكواخ', 'أزرق'],
      en: ['Islands', 'Beach', 'Resort', 'Ocean', 'Honeymoon', 'Villas', 'Turquoise'],
    },
  },

  // أشياء ومفاهيم / Everyday Items (10)
  {
    id: 'sw-charger',
    categoryId: 'objects',
    category: { ar: 'أشياء ومفاهيم', en: 'Everyday Items' },
    word: { ar: 'شاحن جوال', en: 'Phone Charger' },
    forbidden: {
      ar: ['بطارية', 'سلك', 'كهرباء', 'فيش', 'نسبة', 'تلفون', 'طاقة'],
      en: ['Battery', 'Cable', 'Electricity', 'Outlet', 'Percent', 'Phone', 'Power'],
    },
  },
  {
    id: 'sw-ac',
    categoryId: 'objects',
    category: { ar: 'أشياء ومفاهيم', en: 'Everyday Items' },
    word: { ar: 'مكيف', en: 'Air Conditioner' },
    forbidden: {
      ar: ['بارد', 'ريموت', 'هواء', 'حرارة', 'تبريد', 'صيف', 'غرفة'],
      en: ['Cold', 'Remote', 'Air', 'Heat', 'Cooling', 'Summer', 'Room'],
    },
  },
  {
    id: 'sw-passport',
    categoryId: 'objects',
    category: { ar: 'أشياء ومفاهيم', en: 'Everyday Items' },
    word: { ar: 'جواز سفر', en: 'Passport' },
    forbidden: {
      ar: ['مطار', 'تأشيرة', 'ختم', 'طيران', 'وثيقة', 'هوية', 'أخضر'],
      en: ['Airport', 'Visa', 'Stamp', 'Flight', 'Document', 'ID', 'Travel'],
    },
  },
  {
    id: 'sw-sunglasses',
    categoryId: 'objects',
    category: { ar: 'أشياء ومفاهيم', en: 'Everyday Items' },
    word: { ar: 'نظارة شمسية', en: 'Sunglasses' },
    forbidden: {
      ar: ['عين', 'ضوء', 'عدسة', 'وجه', 'صيف', 'أسود', 'رؤية'],
      en: ['Eyes', 'Light', 'Lenses', 'Face', 'Summer', 'Dark', 'Vision'],
    },
  },
  {
    id: 'sw-safe',
    categoryId: 'objects',
    category: { ar: 'أشياء ومفاهيم', en: 'Everyday Items' },
    word: { ar: 'خزنة', en: 'Safe Box' },
    forbidden: {
      ar: ['رقم سري', 'ذهب', 'فلوس', 'قفل', 'حديد', 'أمان', 'مفتاح'],
      en: ['Passcode', 'Gold', 'Money', 'Lock', 'Steel', 'Security', 'Key'],
    },
  },
  {
    id: 'sw-mirror',
    categoryId: 'objects',
    category: { ar: 'أشياء ومفاهيم', en: 'Everyday Items' },
    word: { ar: 'مرآة', en: 'Mirror' },
    forbidden: {
      ar: ['وجه', 'زجاج', 'انعكاس', 'صورة', 'شعر', 'مكياج', 'تشوف'],
      en: ['Face', 'Glass', 'Reflection', 'Image', 'Hair', 'Makeup', 'Look'],
    },
  },
  {
    id: 'sw-traffic',
    categoryId: 'objects',
    category: { ar: 'أشياء ومفاهيم', en: 'Everyday Items' },
    word: { ar: 'إشارة مرور', en: 'Traffic Light' },
    forbidden: {
      ar: ['أحمر', 'أخضر', 'أصفر', 'شارع', 'سيارة', 'تقاطع', 'توقف'],
      en: ['Red', 'Green', 'Yellow', 'Street', 'Car', 'Intersection', 'Stop'],
    },
  },
  {
    id: 'sw-bill',
    categoryId: 'objects',
    category: { ar: 'أشياء ومفاهيم', en: 'Everyday Items' },
    word: { ar: 'فاتورة كهرباء', en: 'Electricity Bill' },
    forbidden: {
      ar: ['عداد', 'دفع', 'شهر', 'فلوس', 'شركة', 'مكيف', 'صرف'],
      en: ['Meter', 'Pay', 'Month', 'Money', 'Company', 'AC', 'Usage'],
    },
  },
  {
    id: 'sw-smartwatch',
    categoryId: 'objects',
    category: { ar: 'أشياء ومفاهيم', en: 'Everyday Items' },
    word: { ar: 'ساعة ذكية', en: 'Smartwatch' },
    forbidden: {
      ar: ['نبض', 'معصم', 'إشعار', 'خطوات', 'شاشة', 'يد', 'رياضة'],
      en: ['Heart Rate', 'Wrist', 'Notification', 'Steps', 'Screen', 'Apple', 'Fitness'],
    },
  },
  {
    id: 'sw-microwave',
    categoryId: 'objects',
    category: { ar: 'أشياء ومفاهيم', en: 'Everyday Items' },
    word: { ar: 'ميكروويف', en: 'Microwave' },
    forbidden: {
      ar: ['تسخين', 'دقيقة', 'مطبخ', 'أكل', 'كهرباء', 'باب', 'إشعاع'],
      en: ['Heat', 'Minute', 'Kitchen', 'Food', 'Electric', 'Door', 'Warm'],
    },
  },

  // تقنية وألعاب / Tech & Games (10)
  {
    id: 'sw-playstation',
    categoryId: 'tech',
    category: { ar: 'تقنية وألعاب', en: 'Tech & Games' },
    word: { ar: 'بلايستيشن', en: 'PlayStation' },
    forbidden: {
      ar: ['يد', 'لعب', 'شاشة', 'سوني', 'فيفا', 'جهاز', 'ألعاب'],
      en: ['Controller', 'Play', 'Screen', 'Sony', 'FIFA', 'Console', 'Games'],
    },
  },
  {
    id: 'sw-wifi',
    categoryId: 'tech',
    category: { ar: 'تقنية وألعاب', en: 'Tech & Games' },
    word: { ar: 'واي فاي', en: 'Wi-Fi' },
    forbidden: {
      ar: ['إنترنت', 'راوتر', 'شبكة', 'اتصال', 'باسوورد', 'إشارة', 'لاسلكي'],
      en: ['Internet', 'Router', 'Network', 'Connect', 'Password', 'Signal', 'Wireless'],
    },
  },
  {
    id: 'sw-maps',
    categoryId: 'tech',
    category: { ar: 'تقنية وألعاب', en: 'Tech & Games' },
    word: { ar: 'خرائط قوقل', en: 'Google Maps' },
    forbidden: {
      ar: ['طريق', 'موقع', 'سيارة', 'اتجاهات', 'زحمة', 'جي بي إس', 'وصول'],
      en: ['Road', 'Location', 'Car', 'Directions', 'Traffic', 'GPS', 'Route'],
    },
  },
  {
    id: 'sw-chess',
    categoryId: 'tech',
    category: { ar: 'تقنية وألعاب', en: 'Tech & Games' },
    word: { ar: 'شطرنج', en: 'Chess' },
    forbidden: {
      ar: ['ملك', 'وزير', 'رقعة', 'كش', 'بيادق', 'أبيض وأسود', 'قلعة'],
      en: ['King', 'Queen', 'Board', 'Checkmate', 'Pawns', 'Black and White', 'Rook'],
    },
  },
  {
    id: 'sw-tiktok',
    categoryId: 'tech',
    category: { ar: 'تقنية وألعاب', en: 'Tech & Games' },
    word: { ar: 'تيك توك', en: 'TikTok' },
    forbidden: {
      ar: ['مقطع', 'ترند', 'بث', 'فيديو', 'متابعين', 'اكسبلور', 'قصير'],
      en: ['Clip', 'Trend', 'Live', 'Video', 'Followers', 'For You', 'Short'],
    },
  },
  {
    id: 'sw-whatsapp',
    categoryId: 'tech',
    category: { ar: 'تقنية وألعاب', en: 'Tech & Games' },
    word: { ar: 'واتساب', en: 'WhatsApp' },
    forbidden: {
      ar: ['رسالة', 'قروب', 'أخضر', 'اتصال', 'محادثة', 'حالة', 'أزرق'],
      en: ['Message', 'Group', 'Green', 'Call', 'Chat', 'Status', 'Blue Ticks'],
    },
  },
  {
    id: 'sw-netflix',
    categoryId: 'tech',
    category: { ar: 'تقنية وألعاب', en: 'Tech & Games' },
    word: { ar: 'نتفليكس', en: 'Netflix' },
    forbidden: {
      ar: ['مسلسل', 'فيلم', 'اشتراك', 'مشاهدة', 'حلقات', 'سينما', 'أحمر'],
      en: ['Series', 'Movie', 'Subscription', 'Watch', 'Episodes', 'Stream', 'Red'],
    },
  },
  {
    id: 'sw-ai',
    categoryId: 'tech',
    category: { ar: 'تقنية وألعاب', en: 'Tech & Games' },
    word: { ar: 'الذكاء الاصطناعي', en: 'Artificial Intelligence' },
    forbidden: {
      ar: ['روبوت', 'تقنية', 'برنامج', 'عقل', 'أتمتة', 'شات', 'كمبيوتر'],
      en: ['Robot', 'Tech', 'Software', 'Brain', 'Smart', 'Chat', 'Computer'],
    },
  },
  {
    id: 'sw-drone',
    categoryId: 'tech',
    category: { ar: 'تقنية وألعاب', en: 'Tech & Games' },
    word: { ar: 'طائرة بدون طيار', en: 'Drone' },
    forbidden: {
      ar: ['درون', 'تصوير', 'تحكم', 'ريموت', 'جو', 'مراوح', 'كاميرا'],
      en: ['Fly', 'Filming', 'Control', 'Remote', 'Sky', 'Propellers', 'Camera'],
    },
  },
  {
    id: 'sw-faceid',
    categoryId: 'tech',
    category: { ar: 'تقنية وألعاب', en: 'Tech & Games' },
    word: { ar: 'بصمة الوجه', en: 'Face ID' },
    forbidden: {
      ar: ['قفل', 'جوال', 'فتح', 'كاميرا', 'أمان', 'آيفون', 'عين'],
      en: ['Lock', 'Phone', 'Unlock', 'Camera', 'Security', 'iPhone', 'Scan'],
    },
  },
];
