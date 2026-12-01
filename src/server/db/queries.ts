import { and, asc, desc, eq, ilike, lte, or, sql } from 'drizzle-orm';
import { db } from '../../db/index.ts';
import {
  adminUsers,
  announcements,
  auditLogs,
  galleryPhotos,
  heroSlides,
  inquiries,
  institutionalLists,
  listEntries,
  mediaFiles,
  siteContent,
  tickerItems,
} from '../../db/schema.ts';
import { DEFAULT_SITE_CONTENT, type SiteContentData } from '../../shared/defaultSiteContent.ts';

function slugify(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);
}

let seedChecked = false;

export async function ensureInitialSeed() {
  if (seedChecked) return;
  try {
    const existingContent = await db.select().from(siteContent).limit(1);
    if (existingContent.length === 0) {
      const entries = Object.entries(DEFAULT_SITE_CONTENT) as [
        keyof SiteContentData,
        Record<string, unknown>,
      ][];
      for (const [sectionKey, contentJson] of entries) {
        await db
          .insert(siteContent)
          .values({
            sectionKey,
            contentJson,
            updatedByEmail: 'sistema@nzalansenga.ao',
          })
          .onConflictDoNothing({ target: siteContent.sectionKey });
      }
    }

    const existingAnnouncements = await db.select().from(announcements).limit(1);
    if (existingAnnouncements.length === 0) {
      const now = new Date();
      await db
        .insert(announcements)
        .values([
          {
            slug: 'exames-provinciais-6a-e-9a-classe-2026',
            title: 'Exames Provinciais — 6ª e 9ª Classe (22 de Junho de 2026)',
            summary:
              'A Direção do Complexo Escolar Nzala Nsenga informa os pais, encarregados de educação e alunos da 6ª e 9ª classe sobre os Exames Provinciais às 11h30–13h00.',
            content:
              'A Direção do Complexo Escolar Nzala Nsenga informa aos pais e encarregados de educação e aos alunos da 6ª e 9ª classe sobre a realização dos Exames Provinciais.\n\nData: 22 de Junho de 2026\nHorário: 11h30 às 13h00\nLocal: Complexo Escolar Nzala Nsenga (Soyo)\n\n"Preparação hoje, sucesso amanhã! Disciplina, dedicação e confiança fazem a diferença."',
            category: 'Calendário de Exames',
            status: 'published',
            isFeatured: true,
            showOnHome: true,
            featuredImageUrl: '/assets/aistudio/images__8__448dfbb8.jpg',
            publishedAt: now,
            authorEmail: 'administracao',
          },
          {
            slug: 'abertura-matriculas-2026-2027',
            title: 'Abertura das Pré-Inscrições e Matrículas para o Ano Letivo 2026–2027',
            summary:
              'Estão abertas as inscrições e pedidos de informação para o Ensino Pré-Escolar, Primário, Secundário e Formação Técnico-Profissional.',
            content:
              'O Complexo Escolar Nzala Nsenga informa os encarregados de educação e a comunidade do Soyo que se encontram abertas as pré-inscrições para o ano letivo 2026–2027.\n\nOs interessados podem obter informações detalhadas junto da secretaria, situada em TGFA, Rua da Ex-Soyo Lux, Soyo, Província do Zaire, Angola, ou através do telefone principal +244 921 799 426.\n\nTambém é possível submeter o pedido de contacto diretamente através da página Contactos e Admissões deste website.',
            category: 'Matrículas',
            status: 'published',
            isFeatured: true,
            showOnHome: true,
            featuredImageUrl: '/assets/aistudio/images__6__5b60e265.jpg',
            publishedAt: new Date(now.getTime() - 3600000),
            authorEmail: 'administracao',
          },
          {
            slug: 'anuncio-vagas-professores-ensino-tecnico',
            title: 'Anúncio Oficial de Vagas para Professores — Área Técnica e Informática',
            summary:
              'O Complexo Escolar Nzala Nsenga está a recrutar professores licenciados em Engenharia Informática, Engenharia Elétrica e áreas afins para o período vespertino.',
            content:
              'O Complexo Escolar Nzala Nsenga está a recrutar professores formados em Engenharia Informática, Engenharia Elétrica ou áreas afins para reforçar a sua equipa pedagógica.\n\nDisciplinas abrangidas:\n• TLP (Teoria da Linguagem e Programação)\n• Redes de Computadores\n• Organização e Administração de Empresas\n• Tecnologia Elétrica\n• Organização e Gestão Industrial\n\nRequisitos: Cópia do certificado de habilitações (licenciatura ou formação equivalente), cópia do BI e disponibilidade para trabalhar no período vespertino.',
            category: 'Recrutamento',
            status: 'published',
            isFeatured: false,
            showOnHome: true,
            featuredImageUrl: '/assets/aistudio/images__9__bf1f6f91.jpg',
            publishedAt: new Date(now.getTime() - 7200000),
            authorEmail: 'administracao',
          },
          {
            slug: 'aulas-praticas-curso-tecnico-medio-eletricidade',
            title: 'Atividades Práticas — Curso Técnico Médio de Eletricidade',
            summary:
              'Estudantes realizam montagens elétricas supervisionadas aplicando normas de segurança e prática profissional em oficina.',
            content:
              'A área de Formação Técnico-Profissional do Complexo Escolar Nzala Nsenga destaca o Curso Técnico Médio de Eletricidade, orientado para o desenvolvimento de competências sólidas em instalações elétricas, leitura técnica de circuitos e normas de segurança.\n\nA formação alia conhecimento teórico exigente à prática supervisionada, preparando jovens responsáveis e qualificados para os desafios profissionais no Soyo e em todo o país.',
            category: 'Atualização Académica',
            status: 'published',
            isFeatured: false,
            showOnHome: true,
            featuredImageUrl: '/assets/aistudio/images__7__fe34770f.jpg',
            publishedAt: new Date(now.getTime() - 86400000),
            authorEmail: 'administracao',
          },
          {
            slug: 'cerimonia-graduacao-celebracao-estudantes',
            title: 'Cerimónia de Graduação e Celebração do Sucesso Escolar',
            summary:
              'Momento festivo de entrega de diplomas celebrando a dedicação dos alunos, professores e encarregados de educação no Soyo.',
            content:
              'O Complexo Escolar Nzala Nsenga celebrou com orgulho os seus finalistas numa cerimónia marcada pela alegria das famílias, professores e estudantes.\n\nEste marco reforça o compromisso institucional: "Aqui, o teu filho também é nosso".',
            category: 'Eventos Escolares',
            status: 'published',
            isFeatured: false,
            showOnHome: true,
            featuredImageUrl: '/assets/aistudio/images__11__db072415.jpg',
            publishedAt: new Date(now.getTime() - 172800000),
            authorEmail: 'administracao',
          },
          {
            slug: 'acto-municipal-abertura-ano-lectivo-soyo',
            title: 'Participação no Acto Municipal de Abertura do Ano Lectivo — Soyo',
            summary:
              'Registo oficial do programa municipal da Direcção Municipal da Educação do Soyo: "Aprender com Tecnologia, Inovar com Criatividade e Transformar com Paixão".',
            content:
              'Partilhamos com a nossa comunidade educativa o programa oficial do Acto Municipal de Abertura do Ano Lectivo promovido pela Administração Municipal do Soyo e Direcção Municipal da Educação, sob o lema: "Aprender com Tecnologia, Inovar com Criatividade e Transformar com Paixão".',
            category: 'Comunicado Oficial',
            status: 'published',
            isFeatured: false,
            showOnHome: true,
            featuredImageUrl: '/assets/aistudio/images__10__9f815dcb.jpg',
            publishedAt: new Date(now.getTime() - 259200000),
            authorEmail: 'administracao',
          },
          {
            slug: 'transporte-escolar-seguranca-conforto-pontualidade',
            title: 'Serviço de Transporte Escolar: Segurança, Conforto e Pontualidade',
            summary:
              'Informações e contactos diretos do serviço de transporte escolar dedicado aos alunos do Complexo Escolar Nzala Nsenga.',
            content:
              'Pensando na tranquilidade das famílias, o Complexo Escolar Nzala Nsenga disponibiliza o serviço de transporte escolar orientado pelo lema "Segurança, Conforto e Pontualidade".\n\nPara rotas, horários e disponibilidade, contacte diretamente a equipa de transporte através dos números +244 927 111 754 ou +244 921 847 075.',
            category: 'Transporte Escolar',
            status: 'published',
            isFeatured: false,
            showOnHome: true,
            featuredImageUrl: '/src/assets/images/school_transport_service_1796126201291.jpg',
            publishedAt: new Date(now.getTime() - 345600000),
            authorEmail: 'administracao',
          },
        ])
        .onConflictDoNothing();
    }

    const existingSlides = await db.select().from(heroSlides).limit(1);
    if (existingSlides.length === 0) {
      await db.insert(heroSlides).values([
        {
          title: 'Campus Principal — Complexo Escolar Nzala Nsenga',
          subtitle: 'Infraestrutura escolar no Soyo dedicada ao ensino estruturado e seguro.',
          imageUrl: '/assets/aistudio/images__6__5b60e265.jpg',
          altText: 'Fachada oficial do edifício do Complexo Escolar Nzala Nsenga em Soyo, Angola',
          sortOrder: 1,
          isActive: true,
        },
        {
          title: 'Formação Prática e Ensino Técnico de Eletricidade',
          subtitle: 'Estudantes em aulas práticas supervisionadas com equipamentos de segurança.',
          imageUrl: '/assets/aistudio/images__7__fe34770f.jpg',
          altText: 'Estudantes do Complexo Escolar Nzala Nsenga em atividade prática de eletricidade',
          sortOrder: 2,
          isActive: true,
        },
        {
          title: 'Cerimónias de Graduação e Mérito Académico',
          subtitle: 'Celebrando conquistas e preparando o futuro das novas gerações.',
          imageUrl: '/assets/aistudio/images__11__db072415.jpg',
          altText: 'Cerimónia de graduação de alunos do Complexo Escolar Nzala Nsenga',
          sortOrder: 3,
          isActive: true,
        },
        {
          title: 'Identidade Institucional Nzala Nsenga',
          subtitle: 'Aqui, o teu filho também é nosso — proximidade, disciplina e confiança.',
          imageUrl: '/assets/aistudio/images__12__f058cf1c.jpg',
          altText: 'Representante com a placa oficial e emblema do Complexo Escolar Nzala Nsenga',
          sortOrder: 4,
          isActive: true,
        },
      ]);
    }

    const existingTicker = await db.select().from(tickerItems).limit(1);
    if (existingTicker.length === 0) {
      await db.insert(tickerItems).values([
        {
          message: 'NOVAS MATRÍCULAS ABERTAS PARA O ANO LETIVO 2026–2027 — INFORMAÇÕES NA SECRETARIA (+244 921 799 426)',
          category: 'MATRÍCULAS',
          linkUrl: '/contactos#matriculas',
          priority: 100,
          isActive: true,
        },
        {
          message: 'EXAMES PROVINCIAIS 6ª E 9ª CLASSE — 22 DE JUNHO DE 2026 DAS 11H30 ÀS 13H00',
          category: 'EXAMES',
          linkUrl: '/comunicados',
          priority: 90,
          isActive: true,
        },
        {
          message: 'RECRUTAMENTO DE PROFESSORES — ENGENHARIA INFORMÁTICA, ELÉTRICA E ÁREAS AFINS',
          category: 'VAGAS',
          linkUrl: '/comunicados',
          priority: 80,
          isActive: true,
        },
        {
          message: 'ATUALIZAÇÕES ACADÉMICAS E ATIVIDADES PRÁTICAS DO CURSO TÉCNICO MÉDIO DE ELETRICIDADE',
          category: 'ENSINO TÉCNICO',
          linkUrl: '/sobre-cursos#tecnico',
          priority: 70,
          isActive: true,
        },
        {
          message: 'TRANSPORTE ESCOLAR: SEGURANÇA, CONFORTO E PONTUALIDADE — +244 927 111 754 / +244 921 847 075',
          category: 'TRANSPORTE',
          linkUrl: '/contactos#transporte',
          priority: 60,
          isActive: true,
        },
      ]);
    }

    const existingGallery = await db.select().from(galleryPhotos).limit(1);
    if (existingGallery.length === 0) {
      await db.insert(galleryPhotos).values([
        {
          title: 'Edifício Principal — Soyo',
          caption: 'Vista exterior oficial das instalações do Complexo Escolar Nzala Nsenga em TGFA, Rua da Ex-Soyo Lux.',
          category: 'Campus',
          imageUrl: '/assets/aistudio/images__6__5b60e265.jpg',
          altText: 'Edifício escolar do Complexo Escolar Nzala Nsenga no Soyo',
          sortOrder: 1,
          isActive: true,
        },
        {
          title: 'Prática de Instalações Elétricas',
          caption: 'Estudante em aula prática do Curso Técnico Médio de Eletricidade utilizando equipamento de proteção.',
          category: 'Atividades Práticas',
          imageUrl: '/assets/aistudio/images__7__fe34770f.jpg',
          altText: 'Aluna em atividade prática de instalação elétrica supervisionada por docente',
          sortOrder: 2,
          isActive: true,
        },
        {
          title: 'Cerimónia de Graduação e Entrega de Diplomas',
          caption: 'Finalistas celebrando a conclusão de ciclo escolar acompanhados pela equipa pedagógica.',
          category: 'Cerimónias',
          imageUrl: '/assets/aistudio/images__11__db072415.jpg',
          altText: 'Estudantes graduados do Complexo Escolar Nzala Nsenga com diplomas',
          sortOrder: 3,
          isActive: true,
        },
        {
          title: 'Emblema Oficial e Acolhimento Institucional',
          caption: 'Apresentação da insígnia oficial da escola com o lema de proximidade às famílias: "Aqui, o teu filho também é nosso".',
          category: 'Institucional',
          imageUrl: '/assets/aistudio/images__12__f058cf1c.jpg',
          altText: 'Colaborador exibindo a placa com o brasão do Complexo Escolar Nzala Nsenga',
          sortOrder: 4,
          isActive: true,
        },
        {
          title: 'Cartaz Oficial — Exames Provinciais 6ª e 9ª Classe',
          caption: 'Comunicado visual oficial dos Exames Provinciais marcados para 22 de Junho de 2026.',
          category: 'Comunicados Visuais',
          imageUrl: '/assets/aistudio/images__8__448dfbb8.jpg',
          altText: 'Cartaz informativo dos Exames Provinciais 6ª e 9ª classe do Complexo Escolar Nzala Nsenga',
          sortOrder: 5,
          isActive: true,
        },
        {
          title: 'Anúncio de Vagas para Professores',
          caption: 'Cartaz de recrutamento docente para Engenharia Informática, Tecnologia Elétrica, Redes e Gestão.',
          category: 'Comunicados Visuais',
          imageUrl: '/assets/aistudio/images__9__bf1f6f91.jpg',
          altText: 'Cartaz oficial de recrutamento de professores do Complexo Escolar Nzala Nsenga',
          sortOrder: 6,
          isActive: true,
        },
        {
          title: 'Acto Municipal de Abertura do Ano Lectivo — Soyo',
          caption: 'Programa oficial da Administração Municipal do Soyo e Direcção Municipal da Educação.',
          category: 'Cerimónias',
          imageUrl: '/assets/aistudio/images__10__9f815dcb.jpg',
          altText: 'Cartaz do Acto Municipal de Abertura do Ano Lectivo no Soyo',
          sortOrder: 7,
          isActive: true,
        },
        {
          title: 'Serviço de Transporte Escolar',
          caption: 'Viaturas dedicadas com foco em segurança, conforto e pontualidade para os estudantes.',
          category: 'Campus',
          imageUrl: '/src/assets/images/school_transport_service_1796126201291.jpg',
          altText: 'Transporte escolar do Complexo Escolar Nzala Nsenga',
          sortOrder: 8,
          isActive: true,
        },
      ]);
    }

    const existingLists = await db.select().from(institutionalLists).limit(1);
    if (existingLists.length === 0) {
      const [hoursList] = await db
        .insert(institutionalLists)
        .values({
          slug: 'horario-atendimento-secretaria',
          title: 'Horário de Atendimento Presencial e Telefónico',
          description:
            'Horário oficial de funcionamento semanal fornecido pela instituição (sujeito a atualização pela administração).',
          category: 'Avisos Públicos',
          visibility: 'public',
          columnsJson: ['Dia da Semana', 'Horário', 'Atendimento', 'Observação'],
          authorEmail: 'administracao',
        })
        .returning();

      if (hoursList) {
        await db.insert(listEntries).values([
          {
            listId: hoursList.id,
            col1: 'Segunda-feira',
            col2: '24 horas',
            col3: 'Geral / Secretaria',
            col4: 'Confirmar horário junto da instituição',
            sortOrder: 1,
          },
          {
            listId: hoursList.id,
            col1: 'Terça-feira',
            col2: '07:30–17:30',
            col3: 'Secretaria e Admissões',
            col4: 'Atendimento normal',
            sortOrder: 2,
          },
          {
            listId: hoursList.id,
            col1: 'Quarta-feira',
            col2: '07:30–17:30',
            col3: 'Secretaria e Admissões',
            col4: 'Atendimento normal',
            sortOrder: 3,
          },
          {
            listId: hoursList.id,
            col1: 'Quinta-feira',
            col2: '07:00–17:30',
            col3: 'Secretaria e Admissões',
            col4: 'Abertura antecipada às 07:00',
            sortOrder: 4,
          },
          {
            listId: hoursList.id,
            col1: 'Sexta-feira',
            col2: '07:30–17:00',
            col3: 'Secretaria e Admissões',
            col4: 'Encerramento às 17:00',
            sortOrder: 5,
          },
        ]);
      }

      const [docsList] = await db
        .insert(institutionalLists)
        .values({
          slug: 'contactos-oficiais-instituicao',
          title: 'Directório de Contactos Oficiais — Soyo',
          description:
            'Canais telefónicos e localização oficial do Complexo Escolar Nzala Nsenga e do serviço de transporte escolar.',
          category: 'Listas Institucionais',
          visibility: 'public',
          columnsJson: ['Serviço', 'Contacto / Referência', 'Localização', 'Disponibilidade'],
          authorEmail: 'administracao',
        })
        .returning();

      if (docsList) {
        await db.insert(listEntries).values([
          {
            listId: docsList.id,
            col1: 'Secretaria e Admissões',
            col2: '+244 921 799 426',
            col3: 'TGFA, Rua da Ex-Soyo Lux, Soyo',
            col4: 'Telefone e WhatsApp',
            sortOrder: 1,
          },
          {
            listId: docsList.id,
            col1: 'Transporte Escolar (Linha 1)',
            col2: '+244 927 111 754',
            col3: 'Soyo, Província do Zaire',
            col4: 'Telefone e WhatsApp',
            sortOrder: 2,
          },
          {
            listId: docsList.id,
            col1: 'Transporte Escolar (Linha 2)',
            col2: '+244 921 847 075',
            col3: 'Soyo, Província do Zaire',
            col4: 'Telefone e WhatsApp',
            sortOrder: 3,
          },
        ]);
      }
    }

    seedChecked = true;
  } catch (error) {
    console.error('Initial seed check failed:', error);
  }
}

export async function getSiteContent(): Promise<SiteContentData> {
  try {
    await ensureInitialSeed();
    const rows = await db.select().from(siteContent);
    const merged: SiteContentData = structuredClone(DEFAULT_SITE_CONTENT);
    for (const row of rows) {
      const key = row.sectionKey as keyof SiteContentData;
      if (key in merged && row.contentJson && typeof row.contentJson === 'object') {
        merged[key] = {
          ...(merged[key] as Record<string, unknown>),
          ...row.contentJson,
        } as never;
      }
    }
    return merged;
  } catch (error) {
    console.error('Database query failed in getSiteContent:', error);
    throw new Error('Não foi possível carregar o conteúdo institucional.', { cause: error });
  }
}

export async function updateSiteContentSection(
  sectionKey: keyof SiteContentData,
  contentJson: Record<string, unknown>,
  updatedByEmail: string
) {
  try {
    const [row] = await db
      .insert(siteContent)
      .values({
        sectionKey,
        contentJson,
        updatedByEmail,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: siteContent.sectionKey,
        set: {
          contentJson,
          updatedByEmail,
          updatedAt: new Date(),
        },
      })
      .returning();
    return row;
  } catch (error) {
    console.error('Database mutation failed in updateSiteContentSection:', error);
    throw new Error('Não foi possível guardar as alterações de conteúdo.', { cause: error });
  }
}

export async function getPublicAnnouncements(params: {
  search?: string;
  category?: string;
  sort?: 'newest' | 'oldest' | 'title';
  limit?: number;
  homeOnly?: boolean;
}) {
  try {
    await ensureInitialSeed();
    const now = new Date();
    const conditions = [
      eq(announcements.status, 'published'),
      lte(announcements.publishedAt, now),
    ];

    if (params.homeOnly) {
      conditions.push(eq(announcements.showOnHome, true));
    }
    if (params.category && params.category !== 'Todos') {
      conditions.push(eq(announcements.category, params.category));
    }
    if (params.search && params.search.trim()) {
      const q = `%${params.search.trim()}%`;
      const searchCond = or(
        ilike(announcements.title, q),
        ilike(announcements.summary, q),
        ilike(announcements.content, q)
      );
      if (searchCond) conditions.push(searchCond);
    }

    const orderBy =
      params.sort === 'oldest'
        ? asc(announcements.publishedAt)
        : params.sort === 'title'
          ? asc(announcements.title)
          : desc(announcements.publishedAt);

    const query = db
      .select({
        id: announcements.id,
        slug: announcements.slug,
        title: announcements.title,
        summary: announcements.summary,
        content: announcements.content,
        category: announcements.category,
        isFeatured: announcements.isFeatured,
        showOnHome: announcements.showOnHome,
        featuredImageUrl: announcements.featuredImageUrl,
        pdfFileId: announcements.pdfFileId,
        publishedAt: announcements.publishedAt,
        pdfOriginalName: mediaFiles.originalName,
        pdfFileSize: mediaFiles.fileSize,
      })
      .from(announcements)
      .leftJoin(mediaFiles, eq(announcements.pdfFileId, mediaFiles.id))
      .where(and(...conditions));

    const ordered = params.homeOnly
      ? query.orderBy(desc(announcements.publishedAt), desc(announcements.isFeatured))
      : query.orderBy(desc(announcements.isFeatured), orderBy);

    return await ordered.limit(params.limit && params.limit > 0 ? Math.min(params.limit, 100) : 50);
  } catch (error) {
    console.error('Database query failed in getPublicAnnouncements:', error);
    throw new Error('Não foi possível carregar os comunicados públicos.', { cause: error });
  }
}

export async function getPublicAnnouncementBySlug(slug: string) {
  try {
    const rows = await db
      .select({
        id: announcements.id,
        slug: announcements.slug,
        title: announcements.title,
        summary: announcements.summary,
        content: announcements.content,
        category: announcements.category,
        isFeatured: announcements.isFeatured,
        showOnHome: announcements.showOnHome,
        featuredImageUrl: announcements.featuredImageUrl,
        pdfFileId: announcements.pdfFileId,
        publishedAt: announcements.publishedAt,
        pdfOriginalName: mediaFiles.originalName,
        pdfFileSize: mediaFiles.fileSize,
      })
      .from(announcements)
      .leftJoin(mediaFiles, eq(announcements.pdfFileId, mediaFiles.id))
      .where(
        and(
          eq(announcements.slug, slug),
          eq(announcements.status, 'published'),
          lte(announcements.publishedAt, new Date())
        )
      )
      .limit(1);

    return rows[0] ?? null;
  } catch (error) {
    console.error('Database query failed in getPublicAnnouncementBySlug:', error);
    throw new Error('Não foi possível carregar o comunicado.', { cause: error });
  }
}

export async function getAdminAnnouncements() {
  try {
    await ensureInitialSeed();
    return await db
      .select({
        id: announcements.id,
        slug: announcements.slug,
        title: announcements.title,
        summary: announcements.summary,
        content: announcements.content,
        category: announcements.category,
        status: announcements.status,
        isFeatured: announcements.isFeatured,
        showOnHome: announcements.showOnHome,
        featuredImageUrl: announcements.featuredImageUrl,
        pdfFileId: announcements.pdfFileId,
        publishedAt: announcements.publishedAt,
        authorEmail: announcements.authorEmail,
        createdAt: announcements.createdAt,
        updatedAt: announcements.updatedAt,
        pdfOriginalName: mediaFiles.originalName,
      })
      .from(announcements)
      .leftJoin(mediaFiles, eq(announcements.pdfFileId, mediaFiles.id))
      .orderBy(desc(announcements.publishedAt), desc(announcements.id));
  } catch (error) {
    console.error('Database query failed in getAdminAnnouncements:', error);
    throw new Error('Erro ao carregar comunicados no painel.', { cause: error });
  }
}

export async function createAnnouncement(data: {
  title: string;
  summary: string;
  content: string;
  category: string;
  status: 'draft' | 'published';
  isFeatured: boolean;
  showOnHome: boolean;
  featuredImageUrl: string;
  pdfFileId: number | null;
  publishedAt?: Date;
  authorEmail: string;
}) {
  try {
    const baseSlug = slugify(data.title) || 'comunicado';
    const uniqueSlug = `${baseSlug}-${Date.now().toString(36)}`;
    const [created] = await db
      .insert(announcements)
      .values({
        slug: uniqueSlug,
        title: data.title,
        summary: data.summary,
        content: data.content,
        category: data.category,
        status: data.status,
        isFeatured: data.isFeatured,
        showOnHome: data.showOnHome,
        featuredImageUrl: data.featuredImageUrl,
        pdfFileId: data.pdfFileId,
        publishedAt: data.publishedAt ?? new Date(),
        authorEmail: data.authorEmail,
      })
      .returning();
    return created;
  } catch (error) {
    console.error('Database insert failed in createAnnouncement:', error);
    throw new Error('Erro ao criar comunicado.', { cause: error });
  }
}

export async function updateAnnouncement(
  id: number,
  data: Partial<{
    title: string;
    summary: string;
    content: string;
    category: string;
    status: 'draft' | 'published';
    isFeatured: boolean;
    showOnHome: boolean;
    featuredImageUrl: string;
    pdfFileId: number | null;
    publishedAt: Date;
  }>
) {
  try {
    const [updated] = await db
      .update(announcements)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(eq(announcements.id, id))
      .returning();
    return updated ?? null;
  } catch (error) {
    console.error('Database update failed in updateAnnouncement:', error);
    throw new Error('Erro ao atualizar comunicado.', { cause: error });
  }
}

export async function deleteAnnouncement(id: number) {
  try {
    const [deleted] = await db
      .delete(announcements)
      .where(eq(announcements.id, id))
      .returning();
    return deleted ?? null;
  } catch (error) {
    console.error('Database delete failed in deleteAnnouncement:', error);
    throw new Error('Erro ao eliminar comunicado.', { cause: error });
  }
}

// ---------------------------------------------------------------------------
// HERO SLIDES
// ---------------------------------------------------------------------------

export async function getPublicHeroSlides() {
  try {
    await ensureInitialSeed();
    return await db
      .select()
      .from(heroSlides)
      .where(eq(heroSlides.isActive, true))
      .orderBy(asc(heroSlides.sortOrder), asc(heroSlides.id));
  } catch (error) {
    console.error('Database query failed in getPublicHeroSlides:', error);
    throw new Error('Erro ao carregar slides da página inicial.', { cause: error });
  }
}

export async function getAdminHeroSlides() {
  try {
    await ensureInitialSeed();
    return await db
      .select()
      .from(heroSlides)
      .orderBy(asc(heroSlides.sortOrder), asc(heroSlides.id));
  } catch (error) {
    console.error('Database query failed in getAdminHeroSlides:', error);
    throw new Error('Erro ao carregar slides administrativos.', { cause: error });
  }
}

export async function createHeroSlide(data: {
  title: string;
  subtitle: string;
  imageUrl: string;
  altText: string;
  sortOrder: number;
  isActive: boolean;
}) {
  const [created] = await db.insert(heroSlides).values(data).returning();
  return created;
}

export async function updateHeroSlide(
  id: number,
  data: Partial<{
    title: string;
    subtitle: string;
    imageUrl: string;
    altText: string;
    sortOrder: number;
    isActive: boolean;
  }>
) {
  const [updated] = await db
    .update(heroSlides)
    .set(data)
    .where(eq(heroSlides.id, id))
    .returning();
  return updated ?? null;
}

export async function deleteHeroSlide(id: number) {
  const [deleted] = await db.delete(heroSlides).where(eq(heroSlides.id, id)).returning();
  return deleted ?? null;
}

// ---------------------------------------------------------------------------
// ANIMATED NEWS TICKER
// ---------------------------------------------------------------------------

export async function getPublicTickerItems() {
  try {
    await ensureInitialSeed();
    return await db
      .select()
      .from(tickerItems)
      .where(eq(tickerItems.isActive, true))
      .orderBy(desc(tickerItems.priority), asc(tickerItems.id));
  } catch (error) {
    console.error('Database query failed in getPublicTickerItems:', error);
    throw new Error('Erro ao carregar barra de avisos.', { cause: error });
  }
}

export async function getAdminTickerItems() {
  try {
    await ensureInitialSeed();
    return await db
      .select()
      .from(tickerItems)
      .orderBy(desc(tickerItems.priority), asc(tickerItems.id));
  } catch (error) {
    console.error('Database query failed in getAdminTickerItems:', error);
    throw new Error('Erro ao carregar mensagens da barra.', { cause: error });
  }
}

export async function createTickerItem(data: {
  message: string;
  category: string;
  linkUrl: string;
  priority: number;
  isActive: boolean;
}) {
  const [created] = await db.insert(tickerItems).values(data).returning();
  return created;
}

export async function updateTickerItem(
  id: number,
  data: Partial<{
    message: string;
    category: string;
    linkUrl: string;
    priority: number;
    isActive: boolean;
  }>
) {
  const [updated] = await db
    .update(tickerItems)
    .set(data)
    .where(eq(tickerItems.id, id))
    .returning();
  return updated ?? null;
}

export async function deleteTickerItem(id: number) {
  const [deleted] = await db.delete(tickerItems).where(eq(tickerItems.id, id)).returning();
  return deleted ?? null;
}

// ---------------------------------------------------------------------------
// OFFICIAL PHOTO GALLERY
// ---------------------------------------------------------------------------

export async function getPublicGalleryPhotos() {
  try {
    await ensureInitialSeed();
    return await db
      .select()
      .from(galleryPhotos)
      .where(eq(galleryPhotos.isActive, true))
      .orderBy(asc(galleryPhotos.sortOrder), asc(galleryPhotos.id));
  } catch (error) {
    console.error('Database query failed in getPublicGalleryPhotos:', error);
    throw new Error('Erro ao carregar galeria de fotografias.', { cause: error });
  }
}

export async function getAdminGalleryPhotos() {
  try {
    await ensureInitialSeed();
    return await db
      .select()
      .from(galleryPhotos)
      .orderBy(asc(galleryPhotos.sortOrder), asc(galleryPhotos.id));
  } catch (error) {
    console.error('Database query failed in getAdminGalleryPhotos:', error);
    throw new Error('Erro ao carregar galeria administrativa.', { cause: error });
  }
}

export async function createGalleryPhoto(data: {
  title: string;
  caption: string;
  category: string;
  imageUrl: string;
  altText: string;
  sortOrder: number;
  isActive: boolean;
}) {
  const [created] = await db.insert(galleryPhotos).values(data).returning();
  return created;
}

export async function updateGalleryPhoto(
  id: number,
  data: Partial<{
    title: string;
    caption: string;
    category: string;
    imageUrl: string;
    altText: string;
    sortOrder: number;
    isActive: boolean;
  }>
) {
  const [updated] = await db
    .update(galleryPhotos)
    .set(data)
    .where(eq(galleryPhotos.id, id))
    .returning();
  return updated ?? null;
}

export async function deleteGalleryPhoto(id: number) {
  const [deleted] = await db.delete(galleryPhotos).where(eq(galleryPhotos.id, id)).returning();
  return deleted ?? null;
}

// ---------------------------------------------------------------------------
// INSTITUTIONAL LISTS
// ---------------------------------------------------------------------------

export async function getPublicLists() {
  try {
    await ensureInitialSeed();
    const lists = await db
      .select({
        id: institutionalLists.id,
        slug: institutionalLists.slug,
        title: institutionalLists.title,
        description: institutionalLists.description,
        category: institutionalLists.category,
        columnsJson: institutionalLists.columnsJson,
        pdfFileId: institutionalLists.pdfFileId,
        updatedAt: institutionalLists.updatedAt,
        pdfOriginalName: mediaFiles.originalName,
        pdfFileSize: mediaFiles.fileSize,
      })
      .from(institutionalLists)
      .leftJoin(mediaFiles, eq(institutionalLists.pdfFileId, mediaFiles.id))
      .where(eq(institutionalLists.visibility, 'public'))
      .orderBy(desc(institutionalLists.updatedAt));

    const results = [];
    for (const list of lists) {
      const entries = await db
        .select()
        .from(listEntries)
        .where(eq(listEntries.listId, list.id))
        .orderBy(asc(listEntries.sortOrder), asc(listEntries.id));
      results.push({ ...list, entries });
    }
    return results;
  } catch (error) {
    console.error('Database query failed in getPublicLists:', error);
    throw new Error('Não foi possível carregar as listas públicas.', { cause: error });
  }
}

export async function getAdminLists() {
  try {
    await ensureInitialSeed();
    const lists = await db
      .select({
        id: institutionalLists.id,
        slug: institutionalLists.slug,
        title: institutionalLists.title,
        description: institutionalLists.description,
        category: institutionalLists.category,
        visibility: institutionalLists.visibility,
        columnsJson: institutionalLists.columnsJson,
        pdfFileId: institutionalLists.pdfFileId,
        authorEmail: institutionalLists.authorEmail,
        createdAt: institutionalLists.createdAt,
        updatedAt: institutionalLists.updatedAt,
        pdfOriginalName: mediaFiles.originalName,
      })
      .from(institutionalLists)
      .leftJoin(mediaFiles, eq(institutionalLists.pdfFileId, mediaFiles.id))
      .orderBy(desc(institutionalLists.updatedAt));

    const results = [];
    for (const list of lists) {
      const entries = await db
        .select()
        .from(listEntries)
        .where(eq(listEntries.listId, list.id))
        .orderBy(asc(listEntries.sortOrder), asc(listEntries.id));
      results.push({ ...list, entries });
    }
    return results;
  } catch (error) {
    console.error('Database query failed in getAdminLists:', error);
    throw new Error('Não foi possível carregar as listas administrativas.', { cause: error });
  }
}

export async function createList(data: {
  title: string;
  description: string;
  category: string;
  visibility: 'public' | 'private';
  columnsJson: string[];
  pdfFileId: number | null;
  authorEmail: string;
}) {
  try {
    const baseSlug = slugify(data.title) || 'lista';
    const [created] = await db
      .insert(institutionalLists)
      .values({
        slug: `${baseSlug}-${Date.now().toString(36)}`,
        title: data.title,
        description: data.description,
        category: data.category,
        visibility: data.visibility,
        columnsJson: data.columnsJson,
        pdfFileId: data.pdfFileId,
        authorEmail: data.authorEmail,
      })
      .returning();
    return created;
  } catch (error) {
    console.error('Database insert failed in createList:', error);
    throw new Error('Erro ao criar lista.', { cause: error });
  }
}

export async function updateList(
  id: number,
  data: Partial<{
    title: string;
    description: string;
    category: string;
    visibility: 'public' | 'private';
    columnsJson: string[];
    pdfFileId: number | null;
  }>
) {
  try {
    const [updated] = await db
      .update(institutionalLists)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(institutionalLists.id, id))
      .returning();
    return updated ?? null;
  } catch (error) {
    console.error('Database update failed in updateList:', error);
    throw new Error('Erro ao atualizar lista.', { cause: error });
  }
}

export async function deleteList(id: number) {
  try {
    const [deleted] = await db
      .delete(institutionalLists)
      .where(eq(institutionalLists.id, id))
      .returning();
    return deleted ?? null;
  } catch (error) {
    console.error('Database delete failed in deleteList:', error);
    throw new Error('Erro ao eliminar lista.', { cause: error });
  }
}

export async function addListEntry(
  listId: number,
  entry: { col1: string; col2: string; col3: string; col4: string; sortOrder?: number }
) {
  try {
    const [created] = await db
      .insert(listEntries)
      .values({
        listId,
        col1: entry.col1,
        col2: entry.col2,
        col3: entry.col3,
        col4: entry.col4,
        sortOrder: entry.sortOrder ?? 0,
      })
      .returning();
    await db
      .update(institutionalLists)
      .set({ updatedAt: new Date() })
      .where(eq(institutionalLists.id, listId));
    return created;
  } catch (error) {
    console.error('Database insert failed in addListEntry:', error);
    throw new Error('Erro ao adicionar registo à lista.', { cause: error });
  }
}

export async function updateListEntry(
  entryId: number,
  entry: { col1: string; col2: string; col3: string; col4: string }
) {
  try {
    const [updated] = await db
      .update(listEntries)
      .set(entry)
      .where(eq(listEntries.id, entryId))
      .returning();
    return updated ?? null;
  } catch (error) {
    console.error('Database update failed in updateListEntry:', error);
    throw new Error('Erro ao atualizar registo da lista.', { cause: error });
  }
}

export async function deleteListEntry(entryId: number) {
  try {
    const [deleted] = await db
      .delete(listEntries)
      .where(eq(listEntries.id, entryId))
      .returning();
    return deleted ?? null;
  } catch (error) {
    console.error('Database delete failed in deleteListEntry:', error);
    throw new Error('Erro ao remover registo da lista.', { cause: error });
  }
}

export async function bulkInsertListEntries(
  listId: number,
  rows: { col1: string; col2: string; col3: string; col4: string }[]
) {
  try {
    if (rows.length === 0) return [];
    const values = rows.map((r, idx) => ({
      listId,
      col1: r.col1,
      col2: r.col2,
      col3: r.col3,
      col4: r.col4,
      sortOrder: idx + 1,
    }));
    const inserted = await db.insert(listEntries).values(values).returning();
    await db
      .update(institutionalLists)
      .set({ updatedAt: new Date() })
      .where(eq(institutionalLists.id, listId));
    return inserted;
  } catch (error) {
    console.error('Database bulk insert failed in bulkInsertListEntries:', error);
    throw new Error('Erro ao importar registos para a lista.', { cause: error });
  }
}

export async function getListWithEntriesForAdmin(listId: number) {
  try {
    const [list] = await db
      .select()
      .from(institutionalLists)
      .where(eq(institutionalLists.id, listId))
      .limit(1);
    if (!list) return null;
    const entries = await db
      .select()
      .from(listEntries)
      .where(eq(listEntries.listId, listId))
      .orderBy(asc(listEntries.sortOrder), asc(listEntries.id));
    return { ...list, entries };
  } catch (error) {
    console.error('Database query failed in getListWithEntriesForAdmin:', error);
    throw new Error('Erro ao obter dados da lista.', { cause: error });
  }
}

export async function getMediaFiles() {
  try {
    return await db.select().from(mediaFiles).orderBy(desc(mediaFiles.createdAt));
  } catch (error) {
    console.error('Database query failed in getMediaFiles:', error);
    throw new Error('Erro ao listar ficheiros de média.', { cause: error });
  }
}

export async function getMediaFileById(id: number) {
  try {
    const rows = await db.select().from(mediaFiles).where(eq(mediaFiles.id, id)).limit(1);
    return rows[0] ?? null;
  } catch (error) {
    console.error('Database query failed in getMediaFileById:', error);
    throw new Error('Erro ao obter ficheiro.', { cause: error });
  }
}

export async function isMediaFileRestricted(fileId: number): Promise<boolean> {
  try {
    const publicAnnouncement = await db
      .select({ id: announcements.id })
      .from(announcements)
      .where(and(eq(announcements.pdfFileId, fileId), eq(announcements.status, 'published')))
      .limit(1);
    if (publicAnnouncement.length > 0) return false;

    const publicList = await db
      .select({ id: institutionalLists.id })
      .from(institutionalLists)
      .where(and(eq(institutionalLists.pdfFileId, fileId), eq(institutionalLists.visibility, 'public')))
      .limit(1);
    if (publicList.length > 0) return false;

    const privateList = await db
      .select({ id: institutionalLists.id })
      .from(institutionalLists)
      .where(and(eq(institutionalLists.pdfFileId, fileId), eq(institutionalLists.visibility, 'private')))
      .limit(1);
    if (privateList.length > 0) return true;

    const draftAnnouncement = await db
      .select({ id: announcements.id })
      .from(announcements)
      .where(and(eq(announcements.pdfFileId, fileId), eq(announcements.status, 'draft')))
      .limit(1);
    if (draftAnnouncement.length > 0) return true;

    return false;
  } catch (error) {
    console.error('Failed to check file visibility:', error);
    return true;
  }
}

export async function createMediaFile(data: {
  originalName: string;
  storedName: string;
  mimeType: string;
  fileSize: number;
  category: string;
  altText: string;
  uploadedByEmail: string;
}) {
  try {
    const [created] = await db.insert(mediaFiles).values(data).returning();
    return created;
  } catch (error) {
    console.error('Database insert failed in createMediaFile:', error);
    throw new Error('Erro ao registar ficheiro carregado.', { cause: error });
  }
}

export async function deleteMediaFile(id: number) {
  try {
    const [deleted] = await db
      .delete(mediaFiles)
      .where(eq(mediaFiles.id, id))
      .returning();
    return deleted ?? null;
  } catch (error) {
    console.error('Database delete failed in deleteMediaFile:', error);
    throw new Error('Erro ao eliminar ficheiro.', { cause: error });
  }
}

export async function createInquiry(data: {
  type: 'admissions' | 'contact' | 'transport';
  fullName: string;
  phone: string;
  studentName: string;
  educationLevel: string;
  needsTransport: boolean;
  subject: string;
  message: string;
}) {
  try {
    const [created] = await db.insert(inquiries).values(data).returning();
    return created;
  } catch (error) {
    console.error('Database insert failed in createInquiry:', error);
    throw new Error('Erro ao registar o pedido. Tente novamente.', { cause: error });
  }
}

export async function getAdminInquiries() {
  try {
    return await db.select().from(inquiries).orderBy(desc(inquiries.createdAt));
  } catch (error) {
    console.error('Database query failed in getAdminInquiries:', error);
    throw new Error('Erro ao carregar pedidos de contacto.', { cause: error });
  }
}

export async function updateInquiry(
  id: number,
  data: { status: string; adminNotes: string }
) {
  try {
    const [updated] = await db
      .update(inquiries)
      .set(data)
      .where(eq(inquiries.id, id))
      .returning();
    return updated ?? null;
  } catch (error) {
    console.error('Database update failed in updateInquiry:', error);
    throw new Error('Erro ao atualizar estado do pedido.', { cause: error });
  }
}

export async function getAdminUsers() {
  try {
    return await db.select().from(adminUsers).orderBy(asc(adminUsers.id));
  } catch (error) {
    console.error('Database query failed in getAdminUsers:', error);
    throw new Error('Erro ao listar administradores.', { cause: error });
  }
}

export async function upsertAdminUser(data: {
  email: string;
  displayName: string;
  role: string;
  permissions: string[];
  isActive: boolean;
}) {
  try {
    const normalizedEmail = data.email.trim().toLowerCase();
    const [row] = await db
      .insert(adminUsers)
      .values({
        email: normalizedEmail,
        displayName: data.displayName,
        role: data.role,
        permissions: data.permissions,
        isActive: data.isActive,
      })
      .onConflictDoUpdate({
        target: adminUsers.email,
        set: {
          displayName: data.displayName,
          role: data.role,
          permissions: data.permissions,
          isActive: data.isActive,
        },
      })
      .returning();
    return row;
  } catch (error) {
    console.error('Database upsert failed in upsertAdminUser:', error);
    throw new Error('Erro ao guardar administrador.', { cause: error });
  }
}

export async function updateAdminUserProfile(
  id: number,
  data: Partial<{ displayName: string; role: string; permissions: string[]; isActive: boolean }>
) {
  try {
    const [updated] = await db
      .update(adminUsers)
      .set(data)
      .where(eq(adminUsers.id, id))
      .returning();
    return updated ?? null;
  } catch (error) {
    console.error('Database update failed in updateAdminUserProfile:', error);
    throw new Error('Erro ao atualizar perfil de administrador.', { cause: error });
  }
}

export async function deleteAdminUser(id: number) {
  try {
    const [deleted] = await db
      .delete(adminUsers)
      .where(eq(adminUsers.id, id))
      .returning();
    return deleted ?? null;
  } catch (error) {
    console.error('Database delete failed in deleteAdminUser:', error);
    throw new Error('Erro ao remover administrador.', { cause: error });
  }
}

export async function logAudit(data: {
  actorEmail: string;
  action: string;
  targetType: string;
  targetId?: string;
  details?: string;
}) {
  try {
    await db.insert(auditLogs).values({
      actorEmail: data.actorEmail,
      action: data.action,
      targetType: data.targetType,
      targetId: data.targetId ?? '',
      details: data.details ?? '',
    });
  } catch (error) {
    console.error('Audit log insert failed:', error);
  }
}

export async function getAuditLogs(limit = 50) {
  try {
    return await db
      .select()
      .from(auditLogs)
      .orderBy(desc(auditLogs.createdAt))
      .limit(limit);
  } catch (error) {
    console.error('Database query failed in getAuditLogs:', error);
    throw new Error('Erro ao carregar registo de atividades.', { cause: error });
  }
}

export async function getDashboardStats() {
  try {
    await ensureInitialSeed();
    const [annStats] = await db
      .select({
        published: sql<number>`count(*) filter (where ${announcements.status} = 'published')::int`,
        drafts: sql<number>`count(*) filter (where ${announcements.status} = 'draft')::int`,
      })
      .from(announcements);

    const [listStats] = await db
      .select({
        publicCount: sql<number>`count(*) filter (where ${institutionalLists.visibility} = 'public')::int`,
        privateCount: sql<number>`count(*) filter (where ${institutionalLists.visibility} = 'private')::int`,
      })
      .from(institutionalLists);

    const [mediaStats] = await db
      .select({
        totalFiles: sql<number>`count(*)::int`,
        totalDocs: sql<number>`count(*) filter (where ${mediaFiles.mimeType} = 'application/pdf')::int`,
      })
      .from(mediaFiles);

    const [inquiryStats] = await db
      .select({
        pendingCount: sql<number>`count(*) filter (where ${inquiries.status} = 'novo')::int`,
        totalCount: sql<number>`count(*)::int`,
      })
      .from(inquiries);

    const [visualStats] = await db
      .select({
        activeSlides: sql<number>`(select count(*)::int from hero_slides where is_active = true)`,
        activeTicker: sql<number>`(select count(*)::int from ticker_items where is_active = true)`,
        activeGallery: sql<number>`(select count(*)::int from gallery_photos where is_active = true)`,
      })
      .from(siteContent)
      .limit(1);

    return {
      publishedAnnouncements: annStats?.published ?? 0,
      draftAnnouncements: annStats?.drafts ?? 0,
      publicLists: listStats?.publicCount ?? 0,
      privateLists: listStats?.privateCount ?? 0,
      totalFiles: mediaStats?.totalFiles ?? 0,
      totalDocuments: mediaStats?.totalDocs ?? 0,
      pendingInquiries: inquiryStats?.pendingCount ?? 0,
      totalInquiries: inquiryStats?.totalCount ?? 0,
      activeSlides: visualStats?.activeSlides ?? 0,
      activeTicker: visualStats?.activeTicker ?? 0,
      activeGallery: visualStats?.activeGallery ?? 0,
    };
  } catch (error) {
    console.error('Database query failed in getDashboardStats:', error);
    throw new Error('Erro ao obter estatísticas do painel.', { cause: error });
  }
}
