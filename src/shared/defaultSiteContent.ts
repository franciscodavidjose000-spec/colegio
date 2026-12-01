export interface OpeningHourEntry {
  day: string;
  hours: string;
  note?: string;
}

export interface SiteContentData {
  identity: {
    institutionName: string;
    shortName: string;
    locationLabel: string;
    academicYear: string;
    logoUrl: string;
  };
  home: {
    heroHeadline: string;
    heroSupportingHeadline: string;
    heroSubtitle: string;
    heroImageUrl: string;
    heroSlideIntervalMs: number;
    publicationSliderIntervalMs: number;
    tickerEnabled: boolean;
    tickerSpeedSeconds: number;
    introHeading: string;
    introBody: string;
    enrollmentHeading: string;
    enrollmentBody: string;
    enrollmentOpen: boolean;
    facilitiesHeading: string;
    facilitiesBody: string;
    facilitiesImageUrl: string;
  };
  about: {
    presentationHeading: string;
    presentationBody: string;
    missionTitle: string;
    missionBody: string;
    visionTitle: string;
    visionBody: string;
    valuesTitle: string;
    valuesList: string[];
    preschoolTitle: string;
    preschoolBody: string;
    preschoolImageUrl: string;
    primaryTitle: string;
    primaryBody: string;
    secondaryTitle: string;
    secondaryBody: string;
    secondaryImageUrl: string;
    technicalTitle: string;
    technicalBody: string;
    electricityCourseTitle: string;
    electricityCourseBody: string;
    electricityCourseImageUrl: string;
    environmentHeading: string;
    environmentBody: string;
  };
  contact: {
    mainPhone: string;
    transportPhone1: string;
    transportPhone2: string;
    addressReference: string;
    cityProvinceCountry: string;
    mapSearchQuery: string;
    openingHours: OpeningHourEntry[];
    admissionsHeading: string;
    admissionsBody: string;
  };
  transport: {
    headline: string;
    slogan: string;
    description: string;
    imageUrl: string;
    highlights: string[];
  };
  footer: {
    summary: string;
    copyrightText: string;
  };
  seo: {
    homeTitle: string;
    homeDescription: string;
    aboutTitle: string;
    aboutDescription: string;
    newsTitle: string;
    newsDescription: string;
    contactTitle: string;
    contactDescription: string;
  };
}

export const DEFAULT_SITE_CONTENT: SiteContentData = {
  identity: {
    institutionName: 'Complexo Escolar Nzala Nsenga',
    shortName: 'Nzala Nsenga',
    locationLabel: 'Soyo, Província do Zaire, Angola',
    academicYear: '2026–2027',
    logoUrl: '',
  },
  home: {
    heroHeadline: 'COMPLEXO ESCOLAR NZALA NSENGA',
    heroSupportingHeadline: 'Educar, Formar e Transformar o Futuro.',
    heroSubtitle:
      'Uma instituição comprometida com a excelência académica, a formação integral e o desenvolvimento das futuras gerações.',
    heroImageUrl: '/assets/aistudio/images__6__5b60e265.jpg',
    heroSlideIntervalMs: 6000,
    publicationSliderIntervalMs: 5000,
    tickerEnabled: true,
    tickerSpeedSeconds: 34,
    introHeading: 'Formação integral com rigor académico e proximidade às famílias.',
    introBody:
      'O Complexo Escolar Nzala Nsenga acompanha o percurso educativo desde os primeiros anos de aprendizagem até à formação técnica e profissional. Trabalhamos num ambiente organizado, seguro e orientado para a disciplina, o mérito e o crescimento humano de cada aluno.',
    enrollmentHeading: 'Matrículas e Inscrições 2026–2027',
    enrollmentBody:
      'Estão abertas as pré-inscrições e solicitações de informação para o ano letivo 2026–2027 nos níveis Pré-Escolar, Ensino Primário, Ensino Secundário e Formação Técnico-Profissional.',
    enrollmentOpen: true,
    facilitiesHeading: 'Ambiente Escolar e Instalações Dedicadas à Aprendizagem',
    facilitiesBody:
      'Salas organizadas, espaços de estudo acompanhado e aulas práticas de formação técnica proporcionam condições adequadas para a concentração, a disciplina e o desenvolvimento académico diário.',
    facilitiesImageUrl: '/assets/aistudio/images__12__f058cf1c.jpg',
  },
  about: {
    presentationHeading: 'Sobre o Complexo Escolar Nzala Nsenga',
    presentationBody:
      'Localizado em Soyo, na Província do Zaire, Angola, o Complexo Escolar Nzala Nsenga é uma instituição de ensino comprometida com a excelência pedagógica, a formação ética e a preparação académica e técnica dos seus estudantes.',
    missionTitle: 'Missão Educativa',
    missionBody:
      'Proporcionar um ensino estruturado, inclusivo e exigente, promovendo o domínio do conhecimento científico, o desenvolvimento de competências técnicas e a formação de indivíduos íntegros e participativos na sociedade.',
    visionTitle: 'Visão Institucional',
    visionBody:
      'Ser uma referência educativa na Província do Zaire pelo rigor pedagógico, pela qualidade da formação técnico-profissional e pela confiança depositada pelas famílias.',
    valuesTitle: 'Valores Educativos',
    valuesList: [
      'Excelência educativa e rigor pedagógico',
      'Disciplina, pontualidade e responsabilidade',
      'Desenvolvimento integral do estudante',
      'Segurança, respeito e confiança institucional',
      'Ensino profissional e inovação académica',
    ],
    preschoolTitle: 'Ensino Pré-Escolar',
    preschoolBody:
      'Acolhimento dedicado às crianças na fase inicial da vida escolar, estimulando a expressão oral, a socialização, a coordenação motora e os hábitos de convivência num ambiente seguro e afetuoso.',
    preschoolImageUrl: '/assets/aistudio/images__11__db072415.jpg',
    primaryTitle: 'Ensino Primário',
    primaryBody:
      'Consolidação dos fundamentos da leitura, escrita, matemática e ciências sociais e naturais, cultivando a curiosidade intelectual, a organização nos estudos e o respeito mútuo.',
    secondaryTitle: 'Ensino Secundário',
    secondaryBody:
      'Aprofundamento científico e humanístico orientado para a autonomia intelectual, a preparação para os exames provinciais e a construção sólida do projeto académico e profissional dos jovens.',
    secondaryImageUrl: '/assets/aistudio/images__8__448dfbb8.jpg',
    technicalTitle: 'Formação Técnico-Profissional',
    technicalBody:
      'Ensino orientado para a prática profissional e resposta às necessidades técnicas do mercado angolano, aliando base teórica rigorosa ao treino prático supervisionado.',
    electricityCourseTitle: 'Curso Técnico Médio de Eletricidade',
    electricityCourseBody:
      'Formação técnica especializada em instalações elétricas, leitura de esquemas, segurança no trabalho, manutenção de circuitos e equipamentos elétricos, preparando técnicos médios qualificados e responsáveis.',
    electricityCourseImageUrl: '/assets/aistudio/images__7__fe34770f.jpg',
    environmentHeading: 'Ambiente Educativo e Infraestruturas',
    environmentBody:
      'As nossas instalações no Soyo foram pensadas para assegurar tranquilidade às famílias e boas condições de trabalho a alunos e professores, integrando salas de aula organizadas, espaços cerimoniais e aulas práticas.',
  },
  contact: {
    mainPhone: '+244 921 799 426',
    transportPhone1: '+244 927 111 754',
    transportPhone2: '+244 921 847 075',
    addressReference: 'TGFA, Rua da Ex-Soyo Lux',
    cityProvinceCountry: 'Soyo, Província do Zaire, Angola',
    mapSearchQuery: 'TGFA, Rua da Ex-Soyo Lux, Soyo, Angola',
    openingHours: [
      { day: 'Segunda-feira', hours: '24 horas', note: 'Horário especial sujeito a confirmação na secretaria' },
      { day: 'Terça-feira', hours: '07:30–17:30' },
      { day: 'Quarta-feira', hours: '07:30–17:30' },
      { day: 'Quinta-feira', hours: '07:00–17:30' },
      { day: 'Sexta-feira', hours: '07:30–17:00' },
    ],
    admissionsHeading: 'Processo de Admissão e Matrículas 2026–2027',
    admissionsBody:
      'Os encarregados de educação podem contactar diretamente a secretaria através do telefone principal ou submeter o formulário de pedido de matrícula para receber orientação sobre documentação, vagas disponíveis e visitas à escola.',
  },
  transport: {
    headline: 'Transporte Escolar Seguro para o Seu Educando.',
    slogan: 'Segurança, Conforto e Pontualidade.',
    description:
      'Disponibilizamos serviço de transporte escolar dedicado para apoiar as famílias do Soyo, garantindo trajetos acompanhados por motoristas qualificados, responsáveis e pontuais.',
    imageUrl: '/src/assets/images/school_transport_service_1796126201291.jpg',
    highlights: [
      'Segurança garantida em todo o percurso escolar',
      'Motoristas qualificados, experientes e responsáveis',
      'Serviço pontual alinhado com os horários letivos',
      'Conforto e tranquilidade para os estudantes',
      'Comunicação direta com as famílias via WhatsApp e telefone',
    ],
  },
  footer: {
    summary:
      'Instituição de ensino dedicada à formação académica, cívica e técnico-profissional em Soyo, Província do Zaire, Angola.',
    copyrightText: 'Complexo Escolar Nzala Nsenga — Soyo, Província do Zaire, Angola.',
  },
  seo: {
    homeTitle: 'Complexo Escolar Nzala Nsenga — Educar, Formar e Transformar o Futuro | Soyo',
    homeDescription:
      'Complexo Escolar Nzala Nsenga em Soyo, Zaire, Angola. Ensino Pré-Escolar, Primário, Secundário e Curso Técnico Médio de Eletricidade. Matrículas 2026–2027.',
    aboutTitle: 'Sobre e Cursos — Complexo Escolar Nzala Nsenga | Soyo',
    aboutDescription:
      'Conheça a missão, visão, valores e oferta formativa do Complexo Escolar Nzala Nsenga: Pré-Escolar, Primário, Secundário e Curso Técnico Médio de Eletricidade.',
    newsTitle: 'Comunicados, Listas e Documentos — Complexo Escolar Nzala Nsenga',
    newsDescription:
      'Consulte comunicados oficiais, calendários escolares, horários de exames, listas públicas e documentos para download do Complexo Escolar Nzala Nsenga.',
    contactTitle: 'Contactos, Matrículas e Transporte Escolar — Complexo Escolar Nzala Nsenga',
    contactDescription:
      'Entre em contacto com o Complexo Escolar Nzala Nsenga no Soyo (TGFA, Rua da Ex-Soyo Lux). Matrículas 2026–2027 e Transporte Escolar seguro.',
  },
};

export const ANNOUNCEMENT_CATEGORIES = [
  'Comunicado Oficial',
  'Atualização Académica',
  'Matrículas',
  'Calendário de Exames',
  'Resultados de Exames',
  'Calendário Escolar',
  'Datas Importantes',
  'Notícias',
  'Recrutamento',
  'Transporte Escolar',
  'Eventos Escolares',
  'Documentos',
] as const;

export const LIST_CATEGORIES = [
  'Listas de Matrículas',
  'Horários de Exames',
  'Calendário Académico',
  'Avisos Públicos',
  'Listas Institucionais',
] as const;

export const GALLERY_CATEGORIES = [
  'Campus',
  'Atividades Práticas',
  'Cerimónias',
  'Comunicados Visuais',
  'Institucional',
] as const;
