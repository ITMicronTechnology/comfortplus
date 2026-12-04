import type { Product } from '../types';

export const PRODUCTS: Product[] = [
  { name: 'Luxury Bathrobe (Waffle)', spec: 'White · One-size', cat: 'bath-linen', bestseller: true, img: '/images/products/bathrobe01.jpg', images: ['/images/products/bathrobe01.jpg', '/images/products/bathrobe02.jpg', '/images/products/bathrobe03.jpg'] },
  {
    name: 'Bath Slippers (Closed Toe)',
    spec: 'White',
    cat: 'bath-linen',
    bestseller: false,
    img: '/images/products/slippers01.jpg',
    images: [
      '/images/products/slippers01.jpg',
      '/images/products/slippers02.jpg',
      '/images/products/slippers03.jpg',
    ],
  },
  {
    name: 'Bath Towel',
    spec: 'Cotton · White',
    cat: 'bath-linen',
    bestseller: false,
    img: '/images/products/bath-towel-white01.jpg',
    images: [
      '/images/products/bath-towel-white01.jpg',
      '/images/products/bath-towel-white02.jpg',
      '/images/products/bath-towel-white03.jpg',
    ],
    variants: [
      { size: '27×55"' },
      { size: '27×60"' },
      { size: '31×63"' },
    ],
  },
  { name: 'Hand Towel', spec: 'Cotton · White', cat: 'bath-linen', bestseller: false, img: '/images/products/hand-towel01.jpg', images: [
      '/images/products/hand-towel01.jpg',
      '/images/products/hand-towel02.jpg',
      '/images/products/hand-towel03.jpg',
    ], 
  
variants: [
      { size: '15×30"' },
  
    ],},
  { name: 'Bath Mat', spec: 'Cotton · White', cat: 'bath-linen', bestseller: false, img: '/images/products/bath-mat01.jpg', images: [
      '/images/products/bath-mat01.jpg',
      '/images/products/bath-mat02.jpg',
      '/images/products/bath-mat03.jpg',
    ], 
    variants: [
      { size: '20×30"' },
  
    ]
  },
{
  name: 'pool-towel',
  spec: 'Striped · Blue · White · Gray',
  cat: 'bath-linen',
  bestseller: false,
  img: '/images/products/pool-towel-striped01.jpg',

  // Default images (29×59" & 31×59")
  images: [
    '/images/products/pool-towel-striped01.jpg',
    '/images/products/pool-towel-striped02.jpg',
    '/images/products/pool-towel-striped03.jpg',
  ],

  variants: [
    {
      size: '29×59"',
      images: [
        '/images/products/pool-towel-striped01.jpg',
        '/images/products/pool-towel-striped02.jpg',
        '/images/products/pool-towel-striped03.jpg',
      ],
    },
    {
      size: '31×59"',
      images: [
        '/images/products/pool-towel-striped01.jpg',
        '/images/products/pool-towel-striped02.jpg',
        '/images/products/pool-towel-striped03.jpg',
      ],
    },
    {
      size: '31×63"',
      images: [
        '/images/products/pool-towel-striped04.jpg',
        '/images/products/pool-towel-striped05.jpg',
        '/images/products/pool-towel-striped06.jpg',
      ],
    },
  ],
},
  { name: 'Premium Hotel Pillow', spec: '18×30"', cat: 'linen-bedding', bestseller: true, img: '/images/products/hotel-pillow01.jpg',
   
      images: [
      '/images/products/hotel-pillow01.jpg',
      '/images/products/hotel-pillow02.jpg',
      '/images/products/hotel-pillow03.jpg',
    ], 
    variants: [
      { size: '18×30"' },
  
    ]
  },
  { name: 'Pillow Case', spec: 'Poly-Cotton · White', cat: 'linen-bedding', bestseller: false, img: '/images/products/pillow-case01.jpg' ,
          images: [
      '/images/products/pillow-case01.jpg',
      '/images/products/pillow-case02.jpg',
    
    ], 
    variants: [
      { size: '19×30"' },
      { size: '21×33"' },
  
    ]

  },
  
  { name: 'Bed Sheet', spec: 'Poly-Cotton · White', cat: 'linen-bedding', bestseller: false, img: '/images/products/bed-sheet01.jpg',
    images: [
      '/images/products/bed-sheet01.jpg',
      '/images/products/bed-sheet02.jpg',
    ], 
    variants: [
      { size: '95×110"' },
      { size: '110×110"' },
  
    ]
   },
  
  { name: 'Premium Duvet Cover', spec: 'Poly-Cotton · White', cat: 'linen-bedding', bestseller: false, img: '/images/products/duvet-cover01.jpg',
    images: [
      '/images/products/duvet-cover01.jpg',
      '/images/products/duvet-cover02.jpg',
    ], 
    variants: [
      { size: '88×95"' },
      { size: '100×95"' },
  
    ]
   },
  
  { name: 'Premium Duvet Inner', spec: 'Poly-Cotton · White', cat: 'linen-bedding', bestseller: false, img: '/images/products/duvet-inner01.jpg',
    images: [
      '/images/products/duvet-inner01.jpg',
      '/images/products/duvet-inner02.jpg',
    ],
    variants: [
      { size: '85×90"' },
      { size: '96×90"' },
  
    ]
   },
 
  { name: 'Vanity Kit', spec: 'Clear Pack • White Box • Craft Box', cat: 'toiletries', bestseller: true, img: '/images/products/vanity-kit-clear01.jpg' ,
    images: [
      '/images/products/vanity-kit-clear01.jpg',
      '/images/products/vanity-kit-clear02.jpg',
      '/images/products/vanity-kit-clear03.jpg',
      '/images/products/vanity-kit-clear04.jpg',
      '/images/products/vanity-kit-clear05.jpg',
      '/images/products/vanity-kit-clear06.jpg',
    ],
  },

  { name: 'Dental Kit', spec: 'Clear Pack • White Box • Craft Box', cat: 'toiletries', bestseller: false, img: '/images/products/dental-kit03.jpg' ,
    images: [
      '/images/products/dental-kit01.jpg',
      '/images/products/dental-kit02.jpg',
      '/images/products/dental-kit03.jpg',
    ],
  },

  { name: 'Comb', spec: 'Plastic  • Clear Pack  • Craft Box  • White Box', cat: 'toiletries', bestseller: false, img: '/images/products/comb-clear01.jpg',
    images: [
      '/images/products/comb-clear01.jpg',
      '/images/products/comb-clear02.jpg',
      '/images/products/comb-clear03.jpg',
    ],
   },
   { name: 'Shaving Kit', spec: 'Razor & Cream · Clear Pack', cat: 'toiletries', bestseller: false, img: '/images/products/shaving-kit-clear01.jpg',
    images: [
      '/images/products/shaving-kit-clear01.jpg',
      '/images/products/shaving-kit-clear02.jpg',
      '/images/products/shaving-kit-clear03.jpg',
    ],
    },
  { name: 'Sewing Kit', spec: 'Full Set  •  Clear Pack', cat: 'toiletries', bestseller: false, img: '/images/products/sewing-kit-clear01.jpg' ,
    images: [
      '/images/products/sewing-kit-clear01.jpg',
      '/images/products/sewing-kit-clear02.jpg',
      '/images/products/sewing-kit-clear03.jpg',
    ],
  },
  { name: 'Small Soap', spec: '20g · Round', cat: 'toiletries', bestseller: false, img: '/images/products/soap01.jpg',
    images: [
      '/images/products/soap01.jpg',
      '/images/products/soap02.jpg',
      '/images/products/soap03.jpg',
    ],
   },
  { name: 'Pillow Mist', spec: 'Rose  • Lavender  • Sandalwood', cat: 'toiletries', bestseller: false, img: '/images/products/pillow-mist01.jpg',
    images: [
      '/images/products/pillow-mist01.jpg',
      '/images/products/pillow-mist02.jpg',
      '/images/products/pillow-mist03.jpg',
    ],
   },
  { name: 'Body Lotion', spec: 'Jasmine • Coconut • Araliya • 5L', cat: 'toiletries', bestseller: false, img: '/images/products/body-lotion01.jpg',
    images: [
      '/images/products/body-lotion01.jpg',
      '/images/products/body-lotion02.jpg',
    ]
   },
  { name: 'Hair Conditioner', spec: 'Aqua • Araliya •lavender • coconut • 5L', cat: 'toiletries', bestseller: false, img: '/images/products/conditioner01.jpg' ,
    images: [
      '/images/products/conditioner01.jpg',
      '/images/products/conditioner02.jpg',
      '/images/products/conditioner03.jpg',
    ],
  },
   { name: 'Body Shower Gel', spec: 'Aqua • Rose • Cinnamon • Sandalwood • Araliya • Lemongrass • Lavender • Jasmine • 5L', cat: 'toiletries', bestseller: false, img: '/images/products/shower-gel01.jpg' ,
    images: [
      '/images/products/shower-gel01.jpg',
      '/images/products/shower-gel02.jpg',
      '/images/products/shower-gel03.jpg',
      '/images/products/shower-gel04.jpg',
    ],
  },
  { name: 'Hair Shampoo', spec: 'Aqua • Sandalwood • Coconut • Jasmine • Lemongrass • Araliya • Lavender • 5L', cat: 'toiletries', bestseller: false, img: '/images/products/shampoo01.jpg',
    images: [
      '/images/products/shampoo01.jpg',
      '/images/products/shampoo02.jpg',
      '/images/products/shampoo03.jpg',
      '/images/products/shampoo04.jpg',
      '/images/products/shampoo05.jpg',
    ],
   },
   { name: 'Hand Wash', spec: 'Lemon • Rose • 5L', cat: 'toiletries', bestseller: false, img: '/images/products/Handwash01.jpg' ,
    images: [
      '/images/products/Handwash01.jpg',
      '/images/products/Handwash02.jpg',

    ],
   },
 
  { name: 'Sanitary Band', spec: 'Common Print', cat: 'toiletries', bestseller: false, img: '/images/products/sanitary-band01.jpg' },
  { name: 'Sanitary Bag', spec: 'Common Print · White', cat: 'toiletries', bestseller: false, img: '/images/products/sanitary-bag01.jpg' },
  { name: 'Air Freshener', spec: 'Ocean Breeze • Lavender • Rose • Apple • 5L', cat: 'cleaning', bestseller: true, img: '/images/products/air-freshener01.jpg' ,
    images: [
      '/images/products/air-freshener01.jpg',
      '/images/products/air-freshener02.jpg',
      '/images/products/air-freshener03.jpg',
      '/images/products/air-freshener04.jpg',
    ],
  },
  { name: 'Garbage Bag — Small', spec: 'Black •  White" · 15pc', cat: 'cleaning', bestseller: false, img: '/images/products/garbage-bag01.jpg',
    images: [
      '/images/products/garbage-bag01.jpg',
      '/images/products/garbage-bag02.jpg',
    ],
        variants: [
      { size: '18×24"' },
      { size: '24×26"' },
      { size: '28×36"' },
  
    ]
   
   },

];