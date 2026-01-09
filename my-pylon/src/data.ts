export const ME = {
  id: "id-1",
  name: "Michael",
  cpf: "123.456.789-10",
  email: "md@md.com.br",
  dateOfBirth: "1970/01/01",
  avatar: "avatar.png",
};

export const ADDRESS = {
  id: "id-address-1",
  name: "My house",
  country: "United States",
  state: "ABC",
  city: "XYZ",
  district: "ABC",
  street: "Street Lorem Ipsum",
  number: "01",
  complement: "Near of Center Park",
};

// RD Saúde - Serviços Farmacêuticos
export const SERVICES = [
  {
    id: "service-1",
    name: "Aplicação de Vacinas",
    description: "Aplicação de vacinas contra COVID-19, gripe e outras doenças",
    price: 25.9,
    duration: 30,
    category: "Vacinação",
    available: true,
    location: "Unidade Centro",
  },
  {
    id: "service-2",
    name: "Teste de Glicemia",
    description: "Medição de glicose no sangue para controle do diabetes",
    price: 15.5,
    duration: 15,
    category: "Exames",
    available: true,
    location: "Unidade Centro",
  },
  {
    id: "service-3",
    name: "Medição de Pressão",
    description: "Verificação da pressão arterial",
    price: 8.9,
    duration: 10,
    category: "Exames",
    available: true,
    location: "Todas as unidades",
  },
  {
    id: "service-4",
    name: "Consulta Farmacêutica",
    description: "Orientação sobre medicamentos e tratamentos",
    price: 35.0,
    duration: 45,
    category: "Consultoria",
    available: true,
    location: "Unidade Centro",
  },
  {
    id: "service-5",
    name: "Aplicação de Injeções",
    description: "Aplicação de injeções intramusculares e subcutâneas",
    price: 18.9,
    duration: 20,
    category: "Procedimentos",
    available: true,
    location: "Unidade Centro",
  },
];

// RD Saúde - Categorias de Produtos
export const CATEGORIES = [
  {
    id: "cat-1",
    name: "Medicamentos",
    description: "Medicamentos controlados e de venda livre",
    icon: "💊",
    productCount: 1250,
    serviceCount: 0,
  },
  {
    id: "cat-2",
    name: "Vacinas",
    description: "Vacinas para prevenção de doenças",
    icon: "💉",
    productCount: 45,
    serviceCount: 3,
  },
  {
    id: "cat-3",
    name: "Dermocosméticos",
    description: "Produtos para cuidados com a pele",
    icon: "🧴",
    productCount: 320,
    serviceCount: 0,
  },
  {
    id: "cat-4",
    name: "Suplementos",
    description: "Vitaminas e suplementos alimentares",
    icon: "💊",
    productCount: 180,
    serviceCount: 0,
  },
  {
    id: "cat-5",
    name: "Cuidados Pessoais",
    description: "Produtos de higiene e cuidados pessoais",
    icon: "🧼",
    productCount: 450,
    serviceCount: 0,
  },
];

// RD Saúde - Produtos em Destaque
export const FEATURED_PRODUCTS = [
  {
    id: "featured-1",
    title: "Medicamentos em Destaque",
    products: [
      {
        id: "prod-1",
        name: "Paracetamol 500mg",
        brand: "Tylenol",
        quantityInStock: 150,
        price: 12.9,
        gallery: ["paracetamol1.jpg", "paracetamol2.jpg"],
        description: "Analgésico e antitérmico para dores e febre",
        category: "Medicamentos",
        available: true,
      },
      {
        id: "prod-2",
        name: "Ibuprofeno 400mg",
        brand: "Advil",
        quantityInStock: 200,
        price: 18.5,
        gallery: ["ibuprofeno1.jpg"],
        description: "Anti-inflamatório para dores e inflamações",
        category: "Medicamentos",
        available: true,
      },
    ],
  },
  {
    id: "featured-2",
    title: "Suplementos Populares",
    products: [
      {
        id: "prod-3",
        name: "Vitamina D3 2000UI",
        brand: "Addera",
        quantityInStock: 80,
        price: 45.9,
        gallery: ["vitamina-d1.jpg"],
        description: "Suplemento de vitamina D para ossos e imunidade",
        category: "Suplementos",
        available: true,
      },
    ],
  },
];

// RD Saúde - Seções de Ofertas
export const OFFER_SECTIONS = [
  {
    id: "offer-1",
    title: "Ofertas da Semana",
    products: [
      {
        id: "prod-4",
        name: "Protetor Solar FPS 60",
        brand: "Neutrogena",
        quantityInStock: 120,
        price: 35.9,
        gallery: ["protetor1.jpg", "protetor2.jpg"],
        description: "Protetor solar para rosto e corpo",
        category: "Dermocosméticos",
        available: true,
      },
      {
        id: "prod-5",
        name: "Shampoo Anticaspa",
        brand: "Head & Shoulders",
        quantityInStock: 90,
        price: 22.9,
        gallery: ["shampoo1.jpg"],
        description: "Shampoo para controle da caspa",
        category: "Cuidados Pessoais",
        available: true,
      },
    ],
  },
  {
    id: "offer-2",
    title: "Promoções de Vacinas",
    products: [
      {
        id: "prod-6",
        name: "Vacina da Gripe 2024",
        brand: "Butantan",
        quantityInStock: 50,
        price: 89.9,
        gallery: ["vacina-gripe1.jpg"],
        description: "Vacina contra influenza para temporada 2024",
        category: "Vacinas",
        available: true,
      },
    ],
  },
];





