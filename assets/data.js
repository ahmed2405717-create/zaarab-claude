window.ZAARAB = {
  brand: "زعرب",
  brandSub: "للكنافة النابلسية",
  phoneLocal: "01010205071",
  phoneIntl: "201010205071",
  branches: [
    { name: "المساعيد", address: "شارع البحر، أمام مسجد الخير والبركة" },
    { name: "الشيخ زويد", address: "الطريق الدولي، بجوار أسواق أبو علي ومخبز الصعيدي" }
  ],
  sizes: {
    small:   { label: "طبق صغير", short: "صغير" },
    large:   { label: "طبق كبير", short: "كبير" },
    quarter: { label: "ربع كيلو", short: "ربع" },
    half:    { label: "نص كيلو",  short: "نص" },
    kilo:    { label: "كيلو",     short: "كيلو" }
  },
  sizeOrder: ["small", "large", "quarter", "half", "kilo"],
  categories: [
    { id: "all", label: "الكل" },
    { id: "kunafa", label: "كنافة" },
    { id: "baklava", label: "بقلاوة" },
    { id: "qishta", label: "بالقشطة" },
    { id: "namoura", label: "نمورة" }
  ],
  items: [
    {
      slug: "kunafa-nabulsi",
      name: "كنافة نابلسية",
      cat: "kunafa",
      img: "1-hero-kunafa.webp",
      alt: "صينية كنافة نابلسية سخنة من فوق، بجبنة مطاطية وحواف محمرة",
      desc: "شعر كنافة ناعم وجبنة عكاوي مطاطية، بتطلع سخنة على الصينية بالسمنة والقشطة.",
      prices: { small: 40, large: 60, quarter: 95, half: 190, kilo: 380 }
    },
    {
      slug: "kunafa-arabia",
      name: "كنافة عربية بالجوز",
      cat: "kunafa",
      img: "2-kunafa-arabia.webp",
      alt: "كنافة عربية محمصة محشية جوز مجروش في طبق",
      desc: "كنافة عربية محمصة، محشية جوز مجروش وسمنة، تقيلة ومقرمشة.",
      prices: { small: 40, large: 60, quarter: 95, half: 190, kilo: 380 }
    },
    {
      slug: "baklava-asabea",
      name: "بقلاوة أصابع سوداني ومكسرات",
      cat: "baklava",
      img: "3-baklava.webp",
      alt: "أصابع بقلاوة رقيقة بالسوداني والمكسرات ومشربة بالشربات",
      desc: "أصابع بقلاوة رقيقة، محشية سوداني ومكسرات، ومشربة شربات.",
      prices: { small: 40, quarter: 60, half: 125, kilo: 250 }
    },
    {
      slug: "gulash-qishta",
      name: "جلاش بالقشطة",
      cat: "qishta",
      img: "5-gulash.webp",
      alt: "جلاش مقرمش محشو قشطة طازة في طبق",
      desc: "جلاش رقيق محشو قشطة طازة، طري من جوه ومقرمش من برة.",
      prices: { small: 40, quarter: 60, half: 125, kilo: 250 }
    },
    {
      slug: "burma-qishta",
      name: "بورما بالقشطة",
      cat: "qishta",
      img: "5-gulash.webp",
      alt: "حلوى بالقشطة الطازة مرصوصة في طبق",
      desc: "بورما ملفوفة بالقشطة، سودة من برة بالقشطة الطازة.",
      prices: { quarter: 45, half: 90, kilo: 180 }
    },
    {
      slug: "asawer-esh-belbul",
      name: "أساور عش بلبل لوز",
      cat: "baklava",
      img: "3-baklava.webp",
      alt: "أساور عش البلبل باللوز مشربة بالشربات ومقرمشة",
      desc: "أساور عش البلبل باللوز، مشربة شربات ومقرمشة.",
      prices: { small: 40, large: 60, quarter: 100, half: 200, kilo: 400 }
    },
    {
      slug: "asawer-nutella",
      name: "أساور الست بقلاوة نوتيلا",
      cat: "baklava",
      img: "3-baklava.webp",
      alt: "أساور بقلاوة محشية نوتيلا في صينية",
      desc: "أساور بقلاوة محشية نوتيلا، للي بيحبوا الشوكولاتة.",
      prices: { small: 40, quarter: 60, half: 125, kilo: 250 }
    },
    {
      slug: "namoura",
      name: "نمورة بالقرفة",
      cat: "namoura",
      img: "4-namoura.webp",
      alt: "قطع نمورة سميد بالقرفة مرشوشة جوز هند",
      desc: "نمورة سميد بالقرفة، مرشوشة جوز هند ومشربة شربات.",
      prices: { small: 40, quarter: 60, half: 125, kilo: 250 }
    }
  ]
};
