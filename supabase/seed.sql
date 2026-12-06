-- ============================================================================
-- Seed initial — Reproduit INITIAL_SITE_DATA (src/data/content.ts)
-- Exécution idempotente via ON CONFLICT DO UPDATE.
-- Note : En production, téléversez les visuels institutionnels dans le bucket
-- `campus-media` puis remplacez les chemins `/assets/...` par leurs URLs
-- publiques Supabase Storage, et passez `site_settings.is_demo = false`.
-- ============================================================================

-- 1. Site Settings (is_demo = true tant que les contenus fictifs sont en place)
insert into public.site_settings (id, tenant_id, is_demo, identity, colors, contact, social, seo)
values (
  'default',
  '00000000-0000-4000-8000-000000000001',
  true,
  '{
    "name": {"fr": "Université Lumière de Yaoundé", "en": "Lumière University of Yaoundé"},
    "shortName": "ULY",
    "motto": {"fr": "Scientia · Dignitas · Progresso", "en": "Scientia · Dignitas · Progresso"},
    "foundedYear": 1978,
    "logoUrl": ""
  }'::jsonb,
  '{
    "primary": "#0B1D3A",
    "primaryLight": "#17335E",
    "accent": "#B8924A",
    "accentDark": "#8D6B2A",
    "surface": "#F8F6F1"
  }'::jsonb,
  '{
    "address": {
      "fr": "Colline de l’Observatoire, Avenue des Savoirs, Quartier Messa, Yaoundé, Cameroun",
      "en": "Observatory Hill, Knowledge Avenue, Messa District, Yaoundé, Cameroon"
    },
    "poBox": "B.P. 4182 Yaoundé, Cameroun",
    "phone": "+237 222 00 41 80",
    "admissionsPhone": "+237 222 00 41 95",
    "email": "rectorat@uly-yaounde.cm",
    "admissionsEmail": "admissions@uly-yaounde.cm",
    "hours": {
      "fr": "Lundi – Vendredi : 07h30 – 16h30 · Samedi : 08h30 – 12h30",
      "en": "Monday – Friday: 7:30 AM – 4:30 PM · Saturday: 8:30 AM – 12:30 PM"
    },
    "coordinates": {"lat": 3.8667, "lng": 11.5167}
  }'::jsonb,
  '{
    "linkedin": "https://linkedin.com",
    "twitter": "https://x.com",
    "youtube": "https://youtube.com",
    "facebook": "https://facebook.com"
  }'::jsonb,
  '[
    {"route":"/","label":{"fr":"Accueil","en":"Home"},"title":{"fr":"Université Lumière de Yaoundé — Excellence académique & Recherche","en":"Lumière University of Yaoundé — Academic Excellence & Research"},"description":{"fr":"Institution universitaire de référence à Yaoundé, Cameroun. Formations LMD, recherche scientifique et rayonnement international.","en":"Leading university institution in Yaoundé, Cameroon. Accredited LMD degrees, scientific research, and global partnerships."}},
    {"route":"/a-propos","label":{"fr":"À propos & Histoire","en":"About & History"},"title":{"fr":"Histoire, Gouvernance & Mission — Université Lumière de Yaoundé","en":"History, Governance & Mission — Lumière University of Yaoundé"},"description":{"fr":"Retracez l’histoire de l’Université Lumière de Yaoundé depuis 1978, le mot du Recteur et les instances de gouvernance.","en":"Explore the history of Lumière University of Yaoundé since 1978, the Rector’s address, and university governance."}},
    {"route":"/formations","label":{"fr":"Facultés & Formations","en":"Faculties & Programs"},"title":{"fr":"Facultés et Catalogue des Formations — Université Lumière de Yaoundé","en":"Faculties & Academic Catalog — Lumière University of Yaoundé"},"description":{"fr":"Explorez nos Licences, Masters, cycles Ingénieur et Doctorats au sein de nos cinq facultés à Yaoundé.","en":"Browse Bachelor, Master, Engineering, and Doctoral programs across our five faculties in Yaoundé."}},
    {"route":"/admissions","label":{"fr":"Admissions","en":"Admissions"},"title":{"fr":"Admissions, Calendrier & Frais — Université Lumière de Yaoundé","en":"Admissions, Calendar & Tuition — Lumière University of Yaoundé"},"description":{"fr":"Procédure de candidature, calendrier académique 2026–2027, frais de scolarité et bourses d’excellence.","en":"Application steps, 2026–2027 academic calendar, tuition schedule, and merit scholarships."}},
    {"route":"/recherche-vie-etudiante","label":{"fr":"Recherche & Vie étudiante","en":"Research & Campus Life"},"title":{"fr":"Recherche Scientifique & Vie de Campus — Université Lumière de Yaoundé","en":"Scientific Research & Campus Life — Lumière University of Yaoundé"},"description":{"fr":"Laboratoires de recherche, associations étudiantes, infrastructures et galerie du campus de Yaoundé.","en":"Research laboratories, student organizations, campus facilities, and gallery in Yaoundé."}},
    {"route":"/actualites","label":{"fr":"Actualités & Événements","en":"News & Events"},"title":{"fr":"Actualités, Communiqués & Agenda — Université Lumière de Yaoundé","en":"News, Communiqués & Events — Lumière University of Yaoundé"},"description":{"fr":"Suivez les actualités, communiqués officiels du Rectorat, appels à candidatures et résultats d’admission.","en":"Read university news, official Rectorate communiqués, calls for applications, and admission results."}},
    {"route":"/contact","label":{"fr":"Contact","en":"Contact"},"title":{"fr":"Nous contacter & Plan du Campus — Université Lumière de Yaoundé","en":"Contact & Campus Map — Lumière University of Yaoundé"},"description":{"fr":"Coordonnées des services, formulaire de contact et plan d’accès au campus de la Colline de l’Observatoire à Yaoundé.","en":"University directory, contact form, and map to Observatory Hill campus in Yaoundé."}}
  ]'::jsonb
)
on conflict (id) do update
set is_demo = excluded.is_demo,
    identity = excluded.identity,
    colors = excluded.colors,
    contact = excluded.contact,
    social = excluded.social,
    seo = excluded.seo;

-- 2. Faculties
insert into public.faculties (id, code, name, dean, description, building, email, image_url, sort_order)
values
  ('fac-sciences','FSIN','{"fr":"Faculté des Sciences & Ingénierie Numérique","en":"Faculty of Sciences & Digital Engineering"}'::jsonb,'Pr. Victorien Tchatchoua','{"fr":"Mathématiques, informatique, intelligence artificielle, énergies renouvelables et physique appliquée au service de l’innovation technologique.","en":"Mathematics, computer science, artificial intelligence, renewable energy, and applied physics driving technological innovation."}'::jsonb,'{"fr":"Pavillon Galilée · Versant Nord","en":"Galilee Hall · North Ridge"}'::jsonb,'fsin@uly-yaounde.cm','',1),
  ('fac-droit','FDSP','{"fr":"Faculté de Droit & Sciences Politiques","en":"Faculty of Law & Political Science"}'::jsonb,'Pr. Henriette Mballa Zambo','{"fr":"Droit des affaires OHADA, gouvernance publique, relations internationales et arbitrage commercial dans une double culture bijuridique.","en":"OHADA business law, public governance, international relations, and commercial arbitration within a dual legal tradition."}'::jsonb,'{"fr":"Pavillon de la Justice · Cour d’Honneur","en":"Justice Hall · Main Quadrangle"}'::jsonb,'fdsp@uly-yaounde.cm','',2),
  ('fac-medecine','FMSB','{"fr":"Faculté de Médecine & Sciences Biomédicales","en":"Faculty of Medicine & Biomedical Sciences"}'::jsonb,'Pr. Samuel Ekani Ndongo','{"fr":"Formation clinique exigeante, épidémiologie tropicale, pharmacologie et génie biomédical en lien étroit avec les hôpitaux partenaires.","en":"Rigorous clinical education, tropical epidemiology, pharmacology, and biomedical engineering linked with teaching hospitals."}'::jsonb,'{"fr":"Campus Santé · Colline de Messa","en":"Health Campus · Messa Hill"}'::jsonb,'fmsb@uly-yaounde.cm','',3),
  ('fac-eco','FSEG','{"fr":"Faculté des Sciences Économiques & de Gestion","en":"Faculty of Economics & Management"}'::jsonb,'Pr. Odette Nkenfack','{"fr":"Analyse macroéconomique, finance durable, audit, entrepreneuriat et management stratégique pour les économies émergentes.","en":"Macroeconomic policy, sustainable finance, auditing, entrepreneurship, and strategic management for emerging economies."}'::jsonb,'{"fr":"Pavillon Émergence · Esplanade Est","en":"Emergence Hall · East Esplanade"}'::jsonb,'fseg@uly-yaounde.cm','',4),
  ('fac-lettres','FLSH','{"fr":"Faculté des Lettres, Langues & Sciences Humaines","en":"Faculty of Arts, Languages & Humanities"}'::jsonb,'Pr. Ambroise Atangana Mvogo','{"fr":"Traduction et interprétation, histoire d’Afrique, sociologie, philosophie contemporaine et métiers de la culture et de l’édition.","en":"Translation and interpretation, African history, sociology, contemporary philosophy, and cultural heritage professions."}'::jsonb,'{"fr":"Pavillon des Humanités · Jardins Ouest","en":"Humanities Pavilion · West Gardens"}'::jsonb,'flsh@uly-yaounde.cm','',5)
on conflict (id) do update
set code = excluded.code, name = excluded.name, dean = excluded.dean,
    description = excluded.description, building = excluded.building,
    email = excluded.email, sort_order = excluded.sort_order;

-- 3. Programs (8 parcours LMD & Ingénieur)
insert into public.programs (id, slug, faculty_id, level, title, duration, language, credits, tuition_yearly_fcfa, summary, objectives, prerequisites, curriculum, careers, coordinator, image_url)
values
  ('prog-ia-data','ingenieur-intelligence-artificielle-systemes','fac-sciences','Ingénieur',
    '{"fr":"Cycle Ingénieur en Intelligence Artificielle & Systèmes Distribués","en":"Engineering Degree in Artificial Intelligence & Distributed Systems"}'::jsonb,
    '{"fr":"5 ans (300 crédits ECTS)","en":"5 years (300 ECTS credits)"}'::jsonb,
    '{"fr":"Bilingue Français / Anglais","en":"Bilingual French / English"}'::jsonb,'300 ECTS',650000,
    '{"fr":"Former des ingénieurs capables de concevoir des architectures logicielles critiques, des modèles d’apprentissage automatique responsables et des infrastructures cloud souveraines.","en":"Educating engineers to architect critical software platforms, responsible machine learning systems, and resilient cloud infrastructure."}'::jsonb,
    '{"fr":"À l’issue de la formation, les diplômés maîtrisent l’algorithmique avancée, la science des données, la cybersécurité et la conduite de projets numériques complexes en environnement international.","en":"Graduates master advanced algorithms, data science, cybersecurity, and complex digital systems engineering in international settings."}'::jsonb,
    '{"fr":"Baccalauréat C, D, E ou GCE Advanced Level (Mathematics & Physics), admission sur concours sélectif ou admission parallèle en 3e année.","en":"Baccalauréat C, D, E or GCE A-Level (Mathematics & Physics), selective entrance exam or Year 3 lateral transfer."}'::jsonb,
    '[{"fr":"Semestres 1–4 : Mathématiques fondamentales, physique, algorithmique et génie logiciel","en":"Semesters 1–4: Foundational mathematics, physics, algorithms, and software engineering"},{"fr":"Semestres 5–6 : Bases de données distribuées, réseaux, statistiques et apprentissage automatique","en":"Semesters 5–6: Distributed databases, networking, statistics, and machine learning"},{"fr":"Semestres 7–8 : Deep learning, vision par ordinateur, cybersécurité et éthique de l’IA","en":"Semesters 7–8: Deep learning, computer vision, cybersecurity, and AI ethics"},{"fr":"Semestres 9–10 : Projet de recherche appliquée et stage ingénieur de 6 mois en entreprise ou laboratoire","en":"Semesters 9–10: Applied research capstone and 6-month engineering internship"}]'::jsonb,
    '[{"fr":"Ingénieur Machine Learning & Data Scientist","en":"Machine Learning Engineer & Data Scientist"},{"fr":"Architecte Systèmes & Cloud","en":"Cloud & Distributed Systems Architect"},{"fr":"Chercheur R&D en informatique appliquée","en":"Applied Computer Science R&D Researcher"}]'::jsonb,
    'Pr. Serge-Alain Nkoum',''),
  ('prog-droit-ohada','master-droit-affaires-ohada-arbitrage','fac-droit','Master',
    '{"fr":"Master en Droit des Affaires OHADA & Arbitrage International","en":"Master of Laws (LL.M.) in OHADA Business Law & International Arbitration"}'::jsonb,
    '{"fr":"2 ans (120 crédits ECTS)","en":"2 years (120 ECTS credits)"}'::jsonb,
    '{"fr":"Bilingue Français / Anglais","en":"Bilingual French / English"}'::jsonb,'120 ECTS',480000,
    '{"fr":"Un programme d’excellence dédié au droit uniforme africain, aux opérations de financement structuré et au règlement international des différends commerciaux.","en":"A flagship graduate program devoted to African uniform business law, structured finance, and international commercial dispute resolution."}'::jsonb,
    '{"fr":"Former des juristes d’affaires, futurs avocats et arbitres capables d’évoluer à l’interface du droit civil et de la Common Law dans l’espace OHADA et au-delà.","en":"Training corporate counsel, litigators, and arbitrators fluent across Civil Law and Common Law traditions in the OHADA region and globally."}'::jsonb,
    '{"fr":"Licence en Droit (mention Assez Bien minimum) ou LL.B. reconnu, sélection sur dossier et entretien oral.","en":"Bachelor of Laws (LL.B. or Licence en Droit with honors), dossier review and oral interview."}'::jsonb,
    '[{"fr":"Semestre 1 : Droit des sociétés OHADA, sûretés et droit bancaire CEMAC","en":"Semester 1: OHADA corporate law, secured transactions, and CEMAC banking law"},{"fr":"Semestre 2 : Contrats internationaux, fiscalité des groupes et Common Law des affaires","en":"Semester 2: International contracts, corporate taxation, and Common Law business practice"},{"fr":"Semestre 3 : Arbitrage CCJA/CCI, médiation commerciale et clinique juridique","en":"Semester 3: CCJA/ICC arbitration, commercial mediation, and legal clinic"},{"fr":"Semestre 4 : Mémoire de recherche ou stage qualifiant en cabinet / institution internationale","en":"Semester 4: Research thesis or qualifying residency in a law firm or international institution"}]'::jsonb,
    '[{"fr":"Avocat d’affaires & Conseil juridique","en":"Corporate Attorney & Legal Counsel"},{"fr":"Arbitre & Médiateur commercial","en":"Commercial Arbitrator & Mediator"},{"fr":"Directeur juridique en banque ou groupe industriel","en":"General Counsel in Banking or Industry"}]'::jsonb,
    'Pr. Henriette Mballa Zambo',''),
  ('prog-sante-publique','master-sante-publique-epidemiologie','fac-medecine','Master',
    '{"fr":"Master en Santé Publique, Épidémiologie & Systèmes de Santé","en":"Master of Public Health (MPH) in Epidemiology & Health Systems"}'::jsonb,
    '{"fr":"2 ans (120 crédits ECTS)","en":"2 years (120 ECTS credits)"}'::jsonb,
    '{"fr":"Français & Séminaires en Anglais","en":"French & English Seminars"}'::jsonb,'120 ECTS',520000,
    '{"fr":"Concevoir, évaluer et piloter des programmes de santé publique et de veille épidémiologique adaptés aux réalités d’Afrique centrale.","en":"Design, evaluate, and lead public health interventions and epidemiological surveillance systems across Central Africa."}'::jsonb,
    '{"fr":"Maîtriser la biostatistique, la surveillance des maladies émergentes, l’économie de la santé et la gestion de projets sanitaires internationaux.","en":"Develop expertise in biostatistics, emerging disease surveillance, health economics, and global health program leadership."}'::jsonb,
    '{"fr":"Diplôme en médecine, pharmacie, sciences biomédicales, biologie ou sciences infirmières (Bac+3 minimum).","en":"Degree in medicine, pharmacy, biomedical sciences, biology, or nursing (minimum 3-year university degree)."}'::jsonb,
    '[{"fr":"Semestre 1 : Biostatistique appliquée, méthodologie épidémiologique et santé environnementale","en":"Semester 1: Applied biostatistics, epidemiological methods, and environmental health"},{"fr":"Semestre 2 : Maladies infectieuses tropicales, politiques de santé et gouvernance hospitalière","en":"Semester 2: Tropical infectious diseases, health policy, and hospital governance"},{"fr":"Semestre 3 : Évaluation d’impact sanitaire, éthique biomédicale et gestion des urgences","en":"Semester 3: Health impact evaluation, bioethics, and emergency response"},{"fr":"Semestre 4 : Enquête de terrain et mémoire de Master en partenariat avec un centre de recherche","en":"Semester 4: Field study and Master’s dissertation with a partner research institute"}]'::jsonb,
    '[{"fr":"Épidémiologiste & Analyste en santé publique","en":"Epidemiologist & Public Health Analyst"},{"fr":"Coordonnateur de programmes OMS / ONG sanitaires","en":"WHO / Global Health Program Coordinator"},{"fr":"Directeur d’établissement ou de district de santé","en":"Health District or Institutional Director"}]'::jsonb,
    'Dr. Marguerite Essomba',''),
  ('prog-licence-eco','licence-economie-finance-quantitative','fac-eco','Licence',
    '{"fr":"Licence en Sciences Économiques & Finance Quantitative","en":"Bachelor of Science in Economics & Quantitative Finance"}'::jsonb,
    '{"fr":"3 ans (180 crédits ECTS)","en":"3 years (180 ECTS credits)"}'::jsonb,
    '{"fr":"Français / Anglais (Parcours bilingue)","en":"French / English (Bilingual Track)"}'::jsonb,'180 ECTS',350000,
    '{"fr":"Un socle rigoureux combinant théorie économique, économétrie, comptabilité internationale et marchés financiers africains.","en":"A rigorous undergraduate foundation uniting economic theory, econometrics, international accounting, and African financial markets."}'::jsonb,
    '{"fr":"Préparer les étudiants aux Masters les plus sélectifs en finance, politique économique et gestion d’entreprise ou à une entrée rapide dans le secteur bancaire.","en":"Prepare graduates for selective graduate programs in finance, policy, and management or immediate roles in banking and advisory."}'::jsonb,
    '{"fr":"Baccalauréat C, D, B, G2 ou GCE A-Level (Economics / Mathematics).","en":"Baccalauréat C, D, B, G2 or GCE A-Level (Economics / Mathematics)."}'::jsonb,
    '[{"fr":"Année 1 : Microéconomie, macroéconomie, mathématiques pour l’économie et comptabilité générale","en":"Year 1: Microeconomics, macroeconomics, mathematical economics, and financial accounting"},{"fr":"Année 2 : Économétrie, monnaie et banque, finances publiques et droit économique","en":"Year 2: Econometrics, money and banking, public finance, and economic law"},{"fr":"Année 3 : Marchés de capitaux, analyse financière, économie du développement et projet tutoré","en":"Year 3: Capital markets, financial analysis, development economics, and capstone"}]'::jsonb,
    '[{"fr":"Analyste financier & Contrôleur de gestion","en":"Financial Analyst & Management Controller"},{"fr":"Chargé d’études économiques","en":"Economic Research Officer"},{"fr":"Poursuite en Master Finance, Audit ou Économie","en":"Graduate study in Finance, Audit, or Economics"}]'::jsonb,
    'Pr. Odette Nkenfack',''),
  ('prog-licence-sciences','licence-mathematiques-informatique-appliquee','fac-sciences','Licence',
    '{"fr":"Licence en Mathématiques & Informatique Appliquée","en":"Bachelor of Science in Mathematics & Applied Computer Science"}'::jsonb,
    '{"fr":"3 ans (180 crédits ECTS)","en":"3 years (180 ECTS credits)"}'::jsonb,
    '{"fr":"Français & Anglais technique","en":"French & Technical English"}'::jsonb,'180 ECTS',360000,
    '{"fr":"Une double compétence recherchée alliant analyse mathématique, modélisation statistique et développement logiciel moderne.","en":"A sought-after dual qualification combining mathematical analysis, statistical modeling, and modern software engineering."}'::jsonb,
    '{"fr":"Acquérir des bases mathématiques solides et les traduire en applications numériques fiables dans les télécommunications, la finance et la recherche.","en":"Build deep mathematical rigor and apply it to reliable software systems in telecommunications, finance, and research."}'::jsonb,
    '{"fr":"Baccalauréat scientifique C, D, E ou GCE Advanced Level (Mathematics).","en":"Scientific Baccalauréat C, D, E or GCE A-Level (Mathematics)."}'::jsonb,
    '[{"fr":"Année 1 : Algèbre linéaire, analyse réelle, programmation structurée et logique","en":"Year 1: Linear algebra, real analysis, structured programming, and logic"},{"fr":"Année 2 : Probabilités, structures de données, systèmes d’exploitation et calcul scientifique","en":"Year 2: Probability, data structures, operating systems, and scientific computing"},{"fr":"Année 3 : Optimisation, génie logiciel, statistiques inférentielles et projet de fin de Licence","en":"Year 3: Optimization, software engineering, inferential statistics, and senior project"}]'::jsonb,
    '[{"fr":"Développeur logiciel & Analyste de données","en":"Software Developer & Data Analyst"},{"fr":"Actuaire junior & Modélisateur","en":"Junior Actuary & Quantitative Modeler"},{"fr":"Accès direct au Cycle Ingénieur ou Master","en":"Direct entry into Engineering or Master’s tracks"}]'::jsonb,
    'Dr. Éric Ndjock',''),
  ('prog-licence-traduction','licence-traduction-relations-internationales','fac-lettres','Licence',
    '{"fr":"Licence en Lettres Bilingues, Traduction & Études Internationales","en":"Bachelor of Arts in Bilingual Studies, Translation & International Affairs"}'::jsonb,
    '{"fr":"3 ans (180 crédits ECTS)","en":"3 years (180 ECTS credits)"}'::jsonb,
    '{"fr":"Bilingue Français / Anglais + 3e langue","en":"Bilingual French / English + 3rd language"}'::jsonb,'180 ECTS',310000,
    '{"fr":"Développer une excellence rédactionnelle bilingue, une culture géopolitique solide et la maîtrise des techniques de traduction professionnelle.","en":"Cultivate bilingual editorial mastery, geopolitical fluency, and professional translation methodology."}'::jsonb,
    '{"fr":"Former des médiateurs linguistiques, diplomates en devenir et cadres de la communication institutionnelle et culturelle.","en":"Prepare linguistic mediators, aspiring diplomats, and institutional and cultural communications specialists."}'::jsonb,
    '{"fr":"Baccalauréat A4, ABI ou GCE Advanced Level (Literature, History, French/English).","en":"Baccalauréat A4, ABI or GCE A-Level (Literature, History, French/English)."}'::jsonb,
    '[{"fr":"Année 1 : Stylistique comparée, histoire contemporaine et phonétique appliquée","en":"Year 1: Comparative stylistics, contemporary history, and applied phonetics"},{"fr":"Année 2 : Traduction spécialisée, organisations internationales et édition numérique","en":"Year 2: Specialized translation, international organizations, and digital publishing"},{"fr":"Année 3 : Interprétation consécutive, diplomatie culturelle et stage en institution","en":"Year 3: Consecutive interpretation, cultural diplomacy, and institutional internship"}]'::jsonb,
    '[{"fr":"Traducteur-réviseur & Interprète de conférence","en":"Translator-Editor & Conference Interpreter"},{"fr":"Chargé de communication internationale","en":"International Communications Officer"},{"fr":"Concours diplomatiques & Organisations internationales","en":"Diplomatic Service & International Organizations"}]'::jsonb,
    'Pr. Ambroise Atangana Mvogo',''),
  ('prog-doctorat-energie','doctorat-energies-renouvelables-climat','fac-sciences','Doctorat',
    '{"fr":"Doctorat en Énergies Renouvelables & Résilience Climatique","en":"Ph.D. in Renewable Energy & Climate Resilience"}'::jsonb,
    '{"fr":"3 ans (École Doctorale Sciences & Ingénierie)","en":"3 years (Doctoral School of Science & Engineering)"}'::jsonb,
    '{"fr":"Français / Anglais","en":"French / English"}'::jsonb,'180 ECTS',420000,
    '{"fr":"Mener une recherche doctorale originale sur les micro-réseaux solaires, le stockage énergétique et l’adaptation climatique dans le Bassin du Congo.","en":"Conduct original doctoral research on solar micro-grids, energy storage, and climate adaptation in the Congo Basin."}'::jsonb,
    '{"fr":"Former des chercheurs et experts de très haut niveau capables de piloter des programmes scientifiques et des politiques énergétiques durables.","en":"Train top-tier scholars and scientists capable of leading research programs and sustainable energy policies."}'::jsonb,
    '{"fr":"Master recherche ou diplôme d’Ingénieur avec mention Bien, projet de thèse validé par un directeur habilité.","en":"Research Master’s or Engineering degree with distinction and an approved doctoral research proposal."}'::jsonb,
    '[{"fr":"Année 1 : Séminaires doctoraux, revue systématique et instrumentation expérimentale","en":"Year 1: Doctoral seminars, systematic literature review, and experimental setup"},{"fr":"Année 2 : Campagnes de mesures, mobilité internationale (3 à 6 mois) et publications","en":"Year 2: Field campaigns, international research mobility (3–6 months), and publications"},{"fr":"Année 3 : Rédaction de la thèse et soutenance publique devant un jury international","en":"Year 3: Dissertation writing and public defense before an international jury"}]'::jsonb,
    '[{"fr":"Enseignant-chercheur universitaire","en":"University Professor & Researcher"},{"fr":"Directeur R&D en transition énergétique","en":"Energy Transition R&D Director"},{"fr":"Expert scientifique auprès des agences climatiques","en":"Scientific Advisor to Climate Agencies"}]'::jsonb,
    'Pr. Alain-Désiré Mvondo',''),
  ('prog-doctorat-droit','doctorat-droit-public-gouvernance','fac-droit','Doctorat',
    '{"fr":"Doctorat en Droit Public, Institutions & Gouvernance Africaine","en":"Ph.D. in Public Law, Institutions & African Governance"}'::jsonb,
    '{"fr":"3 ans (École Doctorale Droit & Économie)","en":"3 years (Doctoral School of Law & Economics)"}'::jsonb,
    '{"fr":"Français / Anglais","en":"French / English"}'::jsonb,'180 ECTS',400000,
    '{"fr":"Approfondir la recherche fondamentale sur le constitutionnalisme comparé, la décentralisation, les finances publiques et le droit international africain.","en":"Advance fundamental scholarship in comparative constitutionalism, decentralization, public finance, and African international law."}'::jsonb,
    '{"fr":"Contribuer à la doctrine juridique contemporaine et préparer aux carrières académiques (agrégation CAMES) ainsi qu’aux hautes fonctions juridictionnelles.","en":"Contribute to contemporary legal doctrine and prepare candidates for academic chairs and senior judicial institutions."}'::jsonb,
    '{"fr":"Master 2 Recherche en Droit Public ou Science Politique avec mention Bien minimum.","en":"Research Master’s in Public Law or Political Science with honors."}'::jsonb,
    '[{"fr":"Année 1 : Méthodologie de la recherche juridique et colloques doctoraux","en":"Year 1: Legal research methodology and doctoral colloquia"},{"fr":"Année 2 : Séjour de recherche partenaire et publication d’articles scientifiques","en":"Year 2: Visiting research fellowship and peer-reviewed publications"},{"fr":"Année 3 : Finalisation de la thèse et soutenance solennelle","en":"Year 3: Thesis completion and public doctoral defense"}]'::jsonb,
    '[{"fr":"Professeur des universités","en":"University Faculty"},{"fr":"Conseiller auprès des cours suprêmes et institutions régionales","en":"Counsel to High Courts and Regional Bodies"},{"fr":"Chercheur principal en politiques publiques","en":"Senior Public Policy Fellow"}]'::jsonb,
    'Pr. Emmanuel Nkoa Biloa','')
on conflict (id) do update
set slug = excluded.slug, faculty_id = excluded.faculty_id, level = excluded.level,
    title = excluded.title, duration = excluded.duration, tuition_yearly_fcfa = excluded.tuition_yearly_fcfa,
    summary = excluded.summary, objectives = excluded.objectives, prerequisites = excluded.prerequisites,
    curriculum = excluded.curriculum, careers = excluded.careers, coordinator = excluded.coordinator;

-- 4. Governance Members
insert into public.governance_members (id, name, role, department, bio, email, sort_order)
values
  ('gov-1','Pr. Emmanuel Nkoa Biloa','{"fr":"Recteur de l’Université","en":"University Rector"}'::jsonb,'{"fr":"Rectorat · Droit Public","en":"Office of the Rector · Public Law"}'::jsonb,'{"fr":"Agrégé des Facultés de Droit, ancien doyen et membre de l’Académie des Sciences du Cameroun.","en":"Distinguished Professor of Law, former Dean, and Fellow of the Cameroon Academy of Sciences."}'::jsonb,'rectorat@uly-yaounde.cm',1),
  ('gov-2','Pr. Clarisse Fotso Kamga','{"fr":"Vice-Rectrice aux Enseignements & à la Qualité","en":"Vice-Rector for Academic Affairs & Quality"}'::jsonb,'{"fr":"Affaires Académiques · Biochimie","en":"Academic Affairs · Biochemistry"}'::jsonb,'{"fr":"Spécialiste en biochimie médicale, pilote de l’accréditation LMD et des programmes bilingues.","en":"Medical biochemistry scholar leading LMD accreditation and institutional bilingual programs."}'::jsonb,'vr.enseignements@uly-yaounde.cm',2),
  ('gov-3','Pr. Jean-Baptiste Mbarga Owona','{"fr":"Vice-Recteur à la Recherche & à la Coopération","en":"Vice-Rector for Research & Global Cooperation"}'::jsonb,'{"fr":"Recherche · Physique des Matériaux","en":"Research · Materials Physics"}'::jsonb,'{"fr":"Auteur de 95 publications internationales, coordonnateur des partenariats scientifiques inter-universitaires.","en":"Author of 95 international peer-reviewed articles and coordinator of global research partnerships."}'::jsonb,'vr.recherche@uly-yaounde.cm',3),
  ('gov-4','Dr. Hélène Abessolo Ndi','{"fr":"Secrétaire Générale","en":"Secretary-General"}'::jsonb,'{"fr":"Administration Générale & Finances","en":"General Administration & Finance"}'::jsonb,'{"fr":"Docteure en sciences de gestion, chargée de la modernisation administrative et du plan campus durable.","en":"PhD in Management Sciences overseeing administrative modernization and campus sustainability."}'::jsonb,'sg@uly-yaounde.cm',4),
  ('gov-5','Pr. Ibrahim Moussa Garba','{"fr":"Président du Conseil Académique","en":"Chair of the Academic Senate"}'::jsonb,'{"fr":"Sciences Économiques","en":"Economics"}'::jsonb,'{"fr":"Économiste du développement, conseiller auprès d’institutions financières régionales en Afrique centrale.","en":"Development economist advising regional financial institutions across Central Africa."}'::jsonb,'senat@uly-yaounde.cm',5),
  ('gov-6','Mme Beatrice Etonde Sone','{"fr":"Directrice de la Vie Étudiante & des Bourses","en":"Director of Student Life & Financial Aid"}'::jsonb,'{"fr":"Vie de Campus & Orientation","en":"Campus Life & Advising"}'::jsonb,'{"fr":"Supervise les résidences universitaires, le programme de bourses au mérite et les associations étudiantes.","en":"Oversees campus residences, merit fellowship allocations, and student organizations."}'::jsonb,'vie-etudiante@uly-yaounde.cm',6)
on conflict (id) do update
set name = excluded.name, role = excluded.role, department = excluded.department,
    bio = excluded.bio, email = excluded.email, sort_order = excluded.sort_order;

-- 5. Timeline Events
insert into public.timeline_events (id, year, decade, title, summary, details, image_caption, sort_order)
values
  ('tl-1978','1978','1970s','{"fr":"Charte fondatrice sur la Colline de l’Observatoire","en":"Founding Charter on Observatory Hill"}'::jsonb,'{"fr":"Création de l’Institut Supérieur Lumière de Yaoundé avec deux chaires inaugurales : Droit public et Mathématiques appliquées.","en":"Establishment of the Lumière Higher Institute of Yaoundé with two inaugural chairs: Public Law and Applied Mathematics."}'::jsonb,'{"fr":"Réunissant 240 pionniers et 18 professeurs venus du Cameroun et d’universités francophones partenaires, la première rentrée solennelle se tient dans le pavillon historique en pierre ocre, encore debout au centre du campus.","en":"Welcoming 240 pioneering students and 18 professors from Cameroon and partner universities, the inaugural convocation was held in the historic ochre-stone pavilion that still anchors the central quadrangle."}'::jsonb,'{"fr":"Le pavillon historique en pierre taillée, édifié entre 1978 et 1981.","en":"The historic limestone pavilion, erected between 1978 and 1981."}'::jsonb,1),
  ('tl-1986','1986','1980s','{"fr":"Inauguration de la Grande Bibliothèque","en":"Dedication of the Great Research Library"}'::jsonb,'{"fr":"Ouverture de la salle de lecture boisée et constitution du premier fonds d’archives d’histoire d’Afrique centrale.","en":"Opening of the timber-vaulted reading room and creation of the first Central African historical archives collection."}'::jsonb,'{"fr":"Conçue pour accueillir 600 lecteurs simultanément, la bibliothèque rassemble aujourd’hui plus de 185 000 ouvrages imprimés et l’accès intégral aux grandes bases scientifiques numériques.","en":"Designed to seat 600 scholars simultaneously, the library today houses over 185,000 print volumes alongside full digital access to international scientific journals."}'::jsonb,'{"fr":"La grande salle de lecture de la Bibliothèque centrale.","en":"The main reading hall of the Central Research Library."}'::jsonb,2),
  ('tl-1994','1994','1990s','{"fr":"Statut d’Université pleine et naissance de la Faculté de Médecine","en":"Full University Charter & Faculty of Medicine"}'::jsonb,'{"fr":"Transformation en Université Lumière de Yaoundé et ouverture de la Faculté de Médecine et des Sciences Biomédicales.","en":"Elevation to Lumière University of Yaoundé and launch of the Faculty of Medicine and Biomedical Sciences."}'::jsonb,'{"fr":"En partenariat avec les centres hospitaliers de Yaoundé, la nouvelle faculté forme ses premières promotions de médecins et chercheurs en parasitologie et santé publique.","en":"In partnership with Yaoundé’s teaching hospitals, the new faculty trained its first cohorts of physicians and researchers in tropical medicine and public health."}'::jsonb,null,3),
  ('tl-2005','2005','2000s','{"fr":"Adoption du système LMD et Charte du Bilinguisme","en":"LMD Reform & Institutional Bilingualism Charter"}'::jsonb,'{"fr":"Alignement complet des diplômes sur les standards Licence-Master-Doctorat et création des filières bilingues intégrales.","en":"Full alignment of degrees with the Bachelor-Master-Doctorate framework and launch of integrated bilingual tracks."}'::jsonb,'{"fr":"L’Université devient membre actif des réseaux internationaux d’assurance qualité, ouvrant la voie aux doubles diplômes avec des universités partenaires en Europe et en Amérique du Nord.","en":"The university joined international quality-assurance networks, paving the way for dual degrees with partner institutions across Europe and North America."}'::jsonb,null,4),
  ('tl-2014','2014','2010s','{"fr":"Pôle Scientifique & Laboratoires de Biotechnologie","en":"Science Hub & Biotechnology Laboratories"}'::jsonb,'{"fr":"Inauguration du complexe de recherche sur la biodiversité forestière, les biotechnologies végétales et les énergies propres.","en":"Opening of the research complex dedicated to forest biodiversity, plant biotechnology, and clean energy."}'::jsonb,'{"fr":"Doté de cinq laboratoires accrédités, le Pôle Scientifique accueille chaque année plus de 140 doctorants et chercheurs invités issus de toute la sous-région CEMAC.","en":"Equipped with five accredited laboratories, the Science Hub hosts over 140 doctoral fellows and visiting scholars annually from across the CEMAC sub-region."}'::jsonb,'{"fr":"Équipe de recherche en biotechnologie végétale au Pôle Scientifique.","en":"Plant biotechnology researchers at the Science Hub."}'::jsonb,5),
  ('tl-2021','2021','2020s','{"fr":"Amphithéâtre des Jardins et École d’Ingénierie Numérique","en":"Hillside Amphitheater & School of Digital Engineering"}'::jsonb,'{"fr":"Extension éco-conçue du campus vers le versant ouest et lancement du cycle Ingénieur en Intelligence Artificielle et Systèmes Distribués.","en":"Eco-designed western campus expansion and launch of the Engineering cycle in Artificial Intelligence and Distributed Systems."}'::jsonb,'{"fr":"L’amphithéâtre en pierre locale surplombant la vallée devient le lieu emblématique des débats citoyens, festivals culturels et rencontres étudiantes.","en":"The local-stone amphitheater overlooking the valley became the signature venue for civic debates, cultural festivals, and student gatherings."}'::jsonb,'{"fr":"L’amphithéâtre de plein air inauguré en 2021.","en":"The open-air hillside amphitheater inaugurated in 2021."}'::jsonb,6),
  ('tl-2026','2026','2020s','{"fr":"Horizon 2030 : Campus Zéro Carbone & Chaire Climat Afrique Centrale","en":"Horizon 2030: Carbon-Neutral Campus & Central Africa Climate Chair"}'::jsonb,'{"fr":"Déploiement d’une micro-centrale solaire alimentant 65 % des bâtiments et lancement d’une chaire interdisciplinaire sur la résilience climatique.","en":"Deployment of a solar micro-grid powering 65% of campus facilities and launch of an interdisciplinary Chair on Climate Resilience."}'::jsonb,'{"fr":"Avec 14 850 étudiants et un réseau mondial de 52 000 anciens diplômés, l’Université Lumière aborde son cinquantenaire avec une ambition renouvelée.","en":"With 14,850 enrolled students and a global network of 52,000 alumni, Lumière University approaches its fiftieth anniversary with renewed purpose."}'::jsonb,null,7)
on conflict (id) do update
set year = excluded.year, decade = excluded.decade, title = excluded.title,
    summary = excluded.summary, details = excluded.details, sort_order = excluded.sort_order;

-- 6. Alerts
insert into public.alerts (id, severity, active, show_popup, start_date, end_date, title, message, cta_label, cta_link)
values
  ('alert-admissions-2026','important',true,false,'2026-01-01','2026-12-31',
    '{"fr":"Admissions 2026–2027 ouvertes","en":"2026–2027 Admissions Now Open"}'::jsonb,
    '{"fr":"Les dépôts de candidatures en Licence, Master et Cycle Ingénieur pour la rentrée 2026–2027 sont ouverts jusqu’au 15 juillet 2026.","en":"Applications for Bachelor, Master, and Engineering tracks for the 2026–2027 academic year are open through July 15, 2026."}'::jsonb,
    '{"fr":"Consulter le calendrier","en":"View calendar"}'::jsonb,'/admissions'),
  ('alert-library-hours','info',false,false,'2026-05-01','2026-12-31',
    '{"fr":"Horaires étendus de la Bibliothèque centrale","en":"Extended Central Library Hours"}'::jsonb,
    '{"fr":"Durant la session d’examens, la Bibliothèque centrale reste ouverte jusqu’à 22h00 du lundi au samedi.","en":"During the exam session, the Central Library remains open until 10:00 PM Monday through Saturday."}'::jsonb,
    '{"fr":"Vie de campus","en":"Campus life"}'::jsonb,'/recherche-vie-etudiante')
on conflict (id) do update
set severity = excluded.severity, active = excluded.active, show_popup = excluded.show_popup,
    start_date = excluded.start_date, end_date = excluded.end_date,
    title = excluded.title, message = excluded.message, cta_label = excluded.cta_label, cta_link = excluded.cta_link;

-- 7. Publications (8 publications couvrant les 5 modèles)
insert into public.publications (id, slug, template, status, featured, published_at, author, title, excerpt, body, image_url, image_alt, template_meta)
values
  ('pub-1','inauguration-chaire-climat-bassin-congo','news','published',true,'2026-04-18T08:00:00Z','Direction de la Communication',
    '{"fr":"L’Université Lumière inaugure la Chaire internationale « Climat & Biodiversité du Bassin du Congo »","en":"Lumière University Launches International Chair on Congo Basin Climate & Biodiversity"}'::jsonb,
    '{"fr":"Fruit d’une alliance entre quatre universités d’Afrique centrale et deux instituts européens, cette chaire financera douze bourses doctorales sur cinq ans.","en":"Created through a consortium of four Central African universities and two European institutes, the chair will fund twelve doctoral fellowships over five years."}'::jsonb,
    '{"fr":"Réunis dans l’amphithéâtre d’honneur en présence de la communauté scientifique et des partenaires institutionnels, le Rectorat et les doyens des facultés scientifiques ont officiellement lancé la Chaire « Climat & Biodiversité du Bassin du Congo ».\n\nDotée d’une enveloppe pluriannuelle de recherche dédiée à l’observation forestière, aux micro-réseaux solaires et aux politiques publiques environnementales, la chaire associera étroitement biologistes, ingénieurs, économistes et juristes.\n\nLes premiers appels à bourses doctorales et post-doctorales seront ouverts dès le mois de mai aux jeunes chercheurs issus de l’ensemble de la sous-région.","en":"Gathered in the main auditorium alongside scholars and institutional partners, the Rectorate and scientific deans formally inaugurated the Chair on Congo Basin Climate & Biodiversity.\n\nBacked by multi-year research funding dedicated to forest observation, solar micro-grids, and environmental public policy, the chair brings together biologists, engineers, economists, and legal scholars.\n\nThe first cohort of doctoral and postdoctoral fellowships will open in May to early-career researchers from across the region."}'::jsonb,
    '','{"fr":"Chercheurs du laboratoire de biotechnologie analysant des échantillons végétaux","en":"Biotechnology researchers examining botanical specimens in the laboratory"}'::jsonb,'{}'::jsonb),
  ('pub-2','ceremonie-remise-diplomes-promotion-2025','news','published',true,'2026-04-04T08:00:00Z','Service des Relations Institutionnelles',
    '{"fr":"2 480 nouveaux diplômés célébrés lors de la cérémonie solennelle de la Promotion 2025","en":"2,480 Graduates Honored at the Class of 2025 Commencement Ceremony"}'::jsonb,
    '{"fr":"Sous les arcades de la Cour d’Honneur, la Promotion 2025 a reçu ses parchemins en présence des familles, du corps professoral et de la marraine académique.","en":"Beneath the stone arches of the Main Quadrangle, the Class of 2025 received their degrees alongside families, faculty, and the commencement speaker."}'::jsonb,
    '{"fr":"C’est dans une atmosphère solennelle et chaleureuse que 2 480 licenciés, ingénieurs, masters et docteurs ont célébré l’aboutissement de leurs années d’études sur la Colline de l’Observatoire.\n\nDans son allocution, le Recteur Pr. Emmanuel Nkoa Biloa a salué la résilience et la créativité de cette promotion.","en":"In a dignified and joyful atmosphere, 2,480 Bachelor, Engineering, Master, and Doctoral graduates celebrated the culmination of their studies on Observatory Hill.\n\nIn his address, Rector Prof. Emmanuel Nkoa Biloa commended the resilience and rigor of the class."}'::jsonb,
    '','{"fr":"Étudiants diplômés en toge bleu nuit et or célébrant dans la cour de l’université","en":"Graduating students in midnight navy and gold regalia celebrating in the quadrangle"}'::jsonb,'{}'::jsonb),
  ('pub-3','numerisation-fonds-patrimonial-bibliotheque','news','published',true,'2026-03-22T08:00:00Z','Direction de la Bibliothèque Centrale',
    '{"fr":"La Bibliothèque centrale ouvre en accès libre 12 000 manuscrits et thèses numérisés","en":"Central Library Opens Free Digital Access to 12,000 Manuscripts & Theses"}'::jsonb,
    '{"fr":"Un vaste chantier de conservation numérique rend désormais accessibles aux chercheurs du monde entier près de cinquante ans de travaux académiques produits à Yaoundé.","en":"A major digital preservation initiative now grants global researchers open access to nearly fifty years of scholarship produced in Yaoundé."}'::jsonb,
    '{"fr":"La Bibliothèque centrale de l’Université Lumière de Yaoundé franchit une étape décisive dans la diffusion ouverte du savoir. Plus de 12 000 mémoires, thèses de doctorat et documents d’archives historiques d’Afrique centrale sont désormais consultables en haute définition.","en":"The Central Library of Lumière University of Yaoundé has reached a milestone in open scholarship. Over 12,000 dissertations, doctoral theses, and Central African archival documents are now freely searchable in high resolution."}'::jsonb,
    '','{"fr":"Grande salle de lecture de la Bibliothèque centrale de l’Université Lumière","en":"Main reading room of Lumière University Central Library"}'::jsonb,'{}'::jsonb),
  ('pub-4','colloque-international-ia-langues-africaines-2026','event','published',false,'2026-04-10T08:00:00Z','Centre de Recherche CRIA-CM',
    '{"fr":"Colloque international : Intelligence Artificielle, Souveraineté Numérique et Langues Africaines","en":"International Symposium: Artificial Intelligence, Digital Sovereignty & African Languages"}'::jsonb,
    '{"fr":"Trois journées de conférences plénières, tables rondes et démonstrations scientifiques réunissant 40 chercheurs de 12 pays à Yaoundé.","en":"Three days of keynote lectures, roundtables, and technical demonstrations convening 40 scholars from 12 countries in Yaoundé."}'::jsonb,
    '{"fr":"Organisé par la Faculté des Sciences & Ingénierie Numérique et le laboratoire CRIA-CM, ce colloque explore les modèles de langage frugaux, la préservation numérique des langues nationales et l’éthique des données publiques en Afrique.","en":"Hosted by the Faculty of Sciences & Digital Engineering and the CRIA-CM laboratory, this symposium explores frugal language models, digital preservation of African languages, and public data ethics."}'::jsonb,
    '','{"fr":"Pavillon principal accueillant le colloque international","en":"Main campus pavilion hosting the international symposium"}'::jsonb,
    '{"startDate":"2026-06-11","endDate":"2026-06-13","time":"09h00 – 17h30","location":{"fr":"Grand Amphithéâtre · Pavillon Galilée, Yaoundé","en":"Grand Auditorium · Galilee Hall, Yaoundé"},"organizer":{"fr":"Faculté des Sciences & Ingénierie Numérique (CRIA-CM)","en":"Faculty of Sciences & Digital Engineering (CRIA-CM)"},"registrationUrl":"/contact"}'::jsonb),
  ('pub-5','journee-portes-ouvertes-campus-2026','event','published',false,'2026-04-15T08:00:00Z','Direction des Admissions',
    '{"fr":"Journée Portes Ouvertes 2026 — Découvrez nos cinq facultés et laboratoires","en":"2026 Campus Open House — Meet Our Five Faculties & Laboratories"}'::jsonb,
    '{"fr":"Futurs bacheliers, parents et candidats en Master : rencontrez les doyens, visitez les résidences et participez aux ateliers d’orientation.","en":"Prospective students, families, and graduate applicants: meet our deans, tour laboratories and residences, and join advising workshops."}'::jsonb,
    '{"fr":"Tout au long de la journée du samedi 23 mai 2026, les portes de l’Université Lumière de Yaoundé s’ouvrent aux lycéens, étudiants et familles.","en":"Throughout Saturday, May 23, 2026, Lumière University of Yaoundé welcomes prospective students and families to Observatory Hill."}'::jsonb,
    '','{"fr":"Étudiants accueillant les visiteurs à l’amphithéâtre extérieur du campus","en":"Students welcoming visitors at the hillside outdoor amphitheater"}'::jsonb,
    '{"startDate":"2026-05-23","time":"08h30 – 16h00","location":{"fr":"Cour d’Honneur & Amphithéâtre Ouest, Campus de Messa","en":"Main Quadrangle & West Amphitheater, Messa Campus"},"organizer":{"fr":"Direction des Admissions & de la Vie Étudiante","en":"Office of Admissions & Student Life"},"registrationUrl":"/admissions"}'::jsonb),
  ('pub-6','communique-calendrier-examens-semestre-pair-2026','communique','published',false,'2026-04-20T08:00:00Z','Secrétariat Général du Rectorat',
    '{"fr":"Communiqué officiel portant organisation des examens du second semestre 2025–2026","en":"Official Communiqué Regarding Second Semester 2025–2026 Examinations"}'::jsonb,
    '{"fr":"Le Recteur porte à la connaissance de la communauté universitaire les dates officielles des évaluations terminales et les modalités d’accès aux salles d’examen.","en":"The Rector informs the university community of the official dates for final examinations and examination hall procedures."}'::jsonb,
    '{"fr":"Le Recteur de l’Université Lumière de Yaoundé informe l’ensemble des étudiants régulièrement inscrits au titre de l’année académique 2025–2026 que les examens de fin du second semestre se dérouleront du lundi 15 juin au samedi 27 juin 2026.","en":"The Rector of Lumière University of Yaoundé informs all registered students for the 2025–2026 academic year that second-semester final examinations will take place from Monday, June 15 to Saturday, June 27, 2026."}'::jsonb,
    '','{"fr":"Bâtiment du Rectorat de l’Université Lumière de Yaoundé","en":"Rectorate pavilion of Lumière University of Yaoundé"}'::jsonb,
    '{"referenceNumber":"N° 2026-042/ULY/REC/SG","signatory":"Pr. Emmanuel Nkoa Biloa","signatoryTitle":{"fr":"Le Recteur","en":"The Rector"},"effectiveDate":"2026-04-20"}'::jsonb),
  ('pub-7','appel-candidatures-bourses-doctorales-excellence-2026','call','published',false,'2026-04-12T08:00:00Z','École Doctorale & Recherche',
    '{"fr":"Appel à candidatures : 15 Bourses Doctorales d’Excellence « Lumière Horizon 2030 »","en":"Call for Applications: 15 “Lumière Horizon 2030” Doctoral Excellence Fellowships"}'::jsonb,
    '{"fr":"Allocation mensuelle de recherche, exonération totale des frais d’inscription et financement d’une mobilité internationale pour les doctorants admis en 2026.","en":"Monthly research stipend, full tuition waiver, and international mobility funding for incoming 2026 doctoral scholars."}'::jsonb,
    '{"fr":"Dans le cadre de son programme de soutien à la relève scientifique en Afrique centrale, l’Université Lumière de Yaoundé lance un appel à candidatures pour quinze bourses doctorales d’excellence couvrant trois années académiques.","en":"As part of its commitment to advancing scientific leadership in Central Africa, Lumière University of Yaoundé invites applications for fifteen three-year Doctoral Excellence Fellowships."}'::jsonb,
    '','{"fr":"Doctorants travaillant dans les laboratoires de recherche de l’Université","en":"Doctoral fellows working in university research laboratories"}'::jsonb,
    '{"deadline":"2026-06-30","targetAudience":{"fr":"Titulaires d’un Master Recherche ou diplôme d’Ingénieur (Afrique centrale & international)","en":"Research Master’s or Engineering graduates (Central Africa & international)"},"fundingOrSlots":{"fr":"15 bourses complètes (exonération 100 % + allocation 250 000 FCFA / mois)","en":"15 full fellowships (100% tuition waiver + 250,000 XAF monthly stipend)"},"submissionEmail":"ecole-doctorale@uly-yaounde.cm"}'::jsonb),
  ('pub-8','resultats-preselection-master-ohada-session-anticipee','results','published',false,'2026-04-22T08:00:00Z','Jury d’Admission FDSP',
    '{"fr":"Résultats d’admission — Session anticipée Master Droit des Affaires OHADA (2026–2027)","en":"Admission Results — Early Session LL.M. in OHADA Business Law (2026–2027)"}'::jsonb,
    '{"fr":"Liste des candidats admis à l’issue de la session anticipée d’admission internationale et de mobilité académique de la Faculté de Droit.","en":"Official list of admitted candidates from the early international and merit admissions session of the Faculty of Law."}'::jsonb,
    '{"fr":"Le Jury d’Admission de la Faculté de Droit et Sciences Politiques déclare admis par ordre de mérite les candidats dont les identifiants figurent dans le tableau officiel ci-dessous.","en":"The Admissions Committee of the Faculty of Law & Political Science hereby declares admitted, in order of merit, the candidates listed in the official table below."}'::jsonb,
    '','{"fr":"Bibliothèque juridique de la Faculté de Droit","en":"Law Library at the Faculty of Law"}'::jsonb,
    '{"session":{"fr":"Session anticipée — Avril 2026","en":"Early Session — April 2026"},"facultyName":{"fr":"Faculté de Droit & Sciences Politiques (FDSP)","en":"Faculty of Law & Political Science (FDSP)"},"totalAdmitted":6,"entries":[{"candidateCode":"ULY-26-0104","candidateName":"MBOUOMBOUO Amina (fictif)","program":"Master OHADA & Arbitrage","mention":"Très Bien · Bourse Mérite"},{"candidateCode":"ULY-26-0118","candidateName":"NGUIMGO Patrick-Loïc (fictif)","program":"Master OHADA & Arbitrage","mention":"Très Bien"},{"candidateCode":"ULY-26-0142","candidateName":"ESSEBE Laurelle Grâce (fictif)","program":"Master OHADA & Arbitrage","mention":"Bien"},{"candidateCode":"ULY-26-0167","candidateName":"FONKWA Desmond Tabe (fictif)","program":"Master OHADA & Arbitrage","mention":"Bien"},{"candidateCode":"ULY-26-0189","candidateName":"BIKIE Yolande Claire (fictif)","program":"Master OHADA & Arbitrage","mention":"Bien"},{"candidateCode":"ULY-26-0203","candidateName":"ABDOULAYE Oumarou (fictif)","program":"Master OHADA & Arbitrage","mention":"Assez Bien"}]}'::jsonb)
on conflict (id) do update
set slug = excluded.slug, template = excluded.template, status = excluded.status,
    featured = excluded.featured, published_at = excluded.published_at,
    title = excluded.title, excerpt = excluded.excerpt, body = excluded.body,
    template_meta = excluded.template_meta;

-- 8. Page Sections (Home, About, Admissions, Research & Campus, Legal)
insert into public.page_sections (id, page, section_key, content, block_order)
values
  ('sec-home-main','home','main','{
    "blockOrder": ["hero","keyFigures","featuredNews","faculties","agenda","testimonials","admissionsBanner","contactCta"],
    "hiddenBlocks": [],
    "hero": {
      "eyebrow": {"fr":"Yaoundé, Cameroun · Fondée en 1978","en":"Yaoundé, Cameroon · Founded 1978"},
      "title": {"fr":"Éclairer les savoirs, former les bâtisseurs de demain","en":"Illuminating Knowledge, Shaping Tomorrow’s Leaders"},
      "subtitle": {"fr":"Au cœur des sept collines de Yaoundé, l’Université Lumière conjugue exigence académique, recherche de pointe et ouverture bilingue sur l’Afrique et le monde.","en":"Set amidst the seven hills of Yaoundé, Lumière University unites academic rigor, frontier research, and bilingual engagement across Africa and the world."},
      "imageUrl": "",
      "imageAlt": {"fr":"Cour d’honneur et pavillon central de l’Université Lumière de Yaoundé au lever du soleil","en":"Main quadrangle and central academic pavilion of Lumière University of Yaoundé at golden hour"},
      "primaryCtaLabel": {"fr":"Explorer les formations","en":"Explore Academics"},
      "primaryCtaLink": "/formations",
      "secondaryCtaLabel": {"fr":"Candidater 2026–2027","en":"Apply for 2026–2027"},
      "secondaryCtaLink": "/admissions"
    },
    "keyFiguresHeading": {"fr":"L’Université en chiffres","en":"The University in Numbers"},
    "keyFigures": [
      {"id":"kf-1","value":"14 850","label":{"fr":"Étudiants inscrits","en":"Enrolled Students"},"context":{"fr":"Année académique 2025–2026 · 28 nationalités","en":"2025–2026 academic year · 28 nationalities"}},
      {"id":"kf-2","value":"94,2 %","label":{"fr":"Insertion professionnelle","en":"Graduate Placement"},"context":{"fr":"Dans les 12 mois suivant le diplôme (cohorte 2024)","en":"Within 12 months of graduation (Class of 2024)"}},
      {"id":"kf-3","value":"460","label":{"fr":"Enseignants-chercheurs","en":"Faculty & Researchers"},"context":{"fr":"Dont 78 professeurs titulaires CAMES","en":"Including 78 CAMES Full Professors"}},
      {"id":"kf-4","value":"64","label":{"fr":"Partenariats académiques","en":"Global Partnerships"},"context":{"fr":"Universités en Afrique, Europe et Amérique du Nord","en":"Partner institutions across Africa, Europe & North America"}}
    ],
    "featuredNewsHeading": {"fr":"À la une du campus","en":"Featured Campus Stories"},
    "featuredNewsIntro": {"fr":"Découvertes scientifiques, vie institutionnelle et rayonnement de notre communauté académique.","en":"Scientific breakthroughs, institutional announcements, and highlights from our scholarly community."},
    "facultiesHeading": {"fr":"Cinq facultés d’excellence","en":"Five Faculties of Excellence"},
    "facultiesIntro": {"fr":"Des cursus accrédités selon le système Licence-Master-Doctorat, alliant rigueur théorique et pratique de terrain.","en":"Accredited LMD degree pathways uniting foundational scholarship with applied regional impact."},
    "agendaHeading": {"fr":"Agenda & Rendez-vous","en":"Upcoming Calendar"},
    "agendaIntro": {"fr":"Colloques internationaux, soutenances publiques, journées portes ouvertes et dates clés de l’année.","en":"International symposia, public lectures, open campus days, and key academic dates."},
    "testimonialsHeading": {"fr":"Voix de notre communauté","en":"Voices from Our Community"},
    "testimonials": [
      {"id":"test-1","quote":{"fr":"Mon parcours en génie biomédical à l’Université Lumière m’a offert l’accès dès le Master à un laboratoire de séquençage de rang international, me permettant aujourd’hui de diriger une unité de diagnostic à Douala.","en":"My biomedical engineering training at Lumière University gave me access to an international-grade sequencing lab during my Master’s, preparing me to lead a diagnostic unit in Douala today."},"author":"Dr. Mireille Ngo Bikoi","role":{"fr":"Chef de laboratoire biomédical, Institut Pasteur Partenaire","en":"Biomedical Lab Lead, Partner Research Institute"},"cohort":"Master 2021 · Doctorat 2024"},
      {"id":"test-2","quote":{"fr":"L’enseignement bilingue en droit des affaires OHADA et les cliniques juridiques hebdomadaires m’ont permis de réussir le concours du barreau et d’intégrer un cabinet panafricain dès ma soutenance.","en":"Bilingual instruction in OHADA business law and weekly legal clinics enabled me to pass the bar exam and join a pan-African law firm immediately upon graduating."},"author":"Me Samuel Tchouamo","role":{"fr":"Avocat collaborateur, Cabinet LexAfrica Yaoundé","en":"Associate Attorney, LexAfrica Chambers Yaoundé"},"cohort":"Master Droit des Affaires · Promotion 2022"},
      {"id":"test-3","quote":{"fr":"Accueillir des doctorants venus de six pays d’Afrique centrale dans notre laboratoire d’énergies renouvelables témoigne de la vitalité intellectuelle qui anime la colline chaque matin.","en":"Mentoring doctoral fellows from six Central African nations in our renewable energy laboratory reflects the intellectual vitality that animates our hillside campus every morning."},"author":"Pr. Alain-Désiré Mvondo","role":{"fr":"Directeur du Laboratoire des Systèmes Énergétiques (LSE)","en":"Director, Energy Systems Laboratory (LSE)"},"cohort":"Corps professoral depuis 2009"}
    ],
    "admissionsBlock": {
      "eyebrow": {"fr":"Admissions 2026–2027","en":"2026–2027 Admissions"},
      "title": {"fr":"Rejoignez une communauté exigeante et ouverte sur le monde","en":"Join an Ambitious, Globally Engaged Scholarly Community"},
      "description": {"fr":"Que vous prépariez le Baccalauréat, le GCE Advanced Level ou une poursuite en Master et Doctorat, découvrez nos voies d’accès, bourses au mérite et accompagnement personnalisé.","en":"Whether you are completing the Baccalauréat, GCE Advanced Level, or pursuing graduate studies, explore our admission pathways, merit scholarships, and dedicated advising."},
      "ctaLabel": {"fr":"Découvrir les admissions","en":"Explore Admissions"},
      "ctaLink": "/admissions",
      "imageUrl": "",
      "imageAlt": {"fr":"Diplômés de l’Université Lumière de Yaoundé lors de la cérémonie de remise des parchemins","en":"Graduates of Lumière University of Yaoundé celebrating at Commencement"}
    },
    "contactCta": {
      "title": {"fr":"Une question sur une formation, un partenariat ou une visite du campus ?","en":"Have a question about a program, partnership, or campus visit?"},
      "description": {"fr":"Nos équipes d’orientation académique et du Rectorat vous accueillent à Yaoundé et répondent à toutes vos demandes en français et en anglais.","en":"Our academic advising and Rectorate teams welcome you in Yaoundé and assist you in both French and English."},
      "buttonLabel": {"fr":"Contacter l’Université","en":"Contact the University"},
      "buttonLink": "/contact"
    }
  }'::jsonb, 1),
  ('sec-about-main','about','main','{
    "heroTitle": {"fr":"Près d’un demi-siècle au service de l’intelligence collective","en":"Nearly Half a Century in Service of Collective Knowledge"},
    "heroSubtitle": {"fr":"Fondée en 1978 sur la Colline de l’Observatoire à Yaoundé, l’Université Lumière porte l’ambition d’un enseignement supérieur rigoureux, humaniste et profondément ancré dans les défis contemporains de l’Afrique centrale.","en":"Founded in 1978 on Observatory Hill in Yaoundé, Lumière University advances rigorous, humanist higher education deeply engaged with Central Africa’s contemporary challenges."},
    "heroImageUrl": "",
    "rector": {
      "name": "Pr. Emmanuel Nkoa Biloa",
      "title": {"fr":"Recteur de l’Université Lumière de Yaoundé · Professeur Titulaire de Droit Public","en":"Rector of Lumière University of Yaoundé · Full Professor of Public Law"},
      "quote": {"fr":"Une grande université ne se mesure pas seulement à l’ancienneté de ses pierres, mais à la clarté de pensée et au sens de la responsabilité de celles et ceux qu’elle forme.","en":"A great university is measured not only by the age of its stones, but by the clarity of thought and civic responsibility of those it educates."},
      "messageParagraphs": [
        {"fr":"Chères étudiantes, chers étudiants, chers collègues et partenaires, c’est avec une profonde fierté que je vous souhaite la bienvenue sur le portail institutionnel de l’Université Lumière de Yaoundé. Depuis sa création en 1978, notre maison s’est donnée une double exigence : transmettre des savoirs fondamentaux durables et cultiver l’esprit critique indispensable aux transformations scientifiques, économiques et sociales de notre continent.","en":"Dear students, faculty, colleagues, and partners, it is with great pride that I welcome you to the institutional portal of Lumière University of Yaoundé. Since our founding in 1978, our institution has embraced a dual commitment: transmitting enduring foundational knowledge while nurturing the critical inquiry vital to our continent’s scientific, economic, and civic transformation."},
        {"fr":"À l’horizon 2030, notre plan stratégique place le bilinguisme académique, la recherche interdisciplinaire sur la transition énergétique et la santé tropicale, ainsi que l’accompagnement individualisé de chaque étudiant au cœur de nos priorités. Je vous invite à parcourir nos facultés, à découvrir nos laboratoires et à prendre part à cette aventure intellectuelle.","en":"Looking toward 2030, our strategic plan places academic bilingualism, interdisciplinary research in energy transition and tropical health, and individualized student mentorship at the heart of our priorities. I invite you to explore our faculties, discover our laboratories, and join this intellectual journey."}
      ],
      "imageUrl": ""
    },
    "missionTitle": {"fr":"Mission & Valeurs fondamentales","en":"Mission & Core Values"},
    "missionStatement": {"fr":"Produire une recherche scientifique libre et utile à la société, former des diplômés bilingues d’envergure internationale et garantir l’égalité des chances par le mérite académique.","en":"To advance independent scholarship serving society, educate bilingual graduates of international standing, and uphold opportunity grounded in academic merit."},
    "values": [
      {"id":"val-1","title":{"fr":"Exigence scientifique","en":"Scholarly Rigor"},"description":{"fr":"Des cursus évalués par des comités internationaux et adossés à des laboratoires publiant dans les revues de référence.","en":"Curricula reviewed by international panels and anchored in laboratories publishing in peer-reviewed journals."}},
      {"id":"val-2","title":{"fr":"Bilinguisme vivant","en":"Living Bilingualism"},"description":{"fr":"Une maîtrise active du français et de l’anglais dans tous les cycles, reflet de la richesse institutionnelle du Cameroun.","en":"Active mastery of French and English across all degree cycles, reflecting Cameroon’s institutional heritage."}},
      {"id":"val-3","title":{"fr":"Éthique & Service public","en":"Ethics & Civic Service"},"description":{"fr":"Former des scientifiques, juristes, médecins et dirigeants guidés par l’intégrité et l’intérêt général.","en":"Educating scientists, jurists, physicians, and leaders guided by integrity and the common good."}},
      {"id":"val-4","title":{"fr":"Ouverture & Mérite","en":"Openness & Merit"},"description":{"fr":"Plus de 18 % de nos étudiants bénéficient d’une bourse d’excellence ou d’un soutien social attribué en toute transparence.","en":"Over 18% of our students receive merit fellowships or need-based grants awarded transparently."}}
    ],
    "timelineIntro": {"fr":"De l’Institut Supérieur des Lettres et Sciences de 1978 au campus multidisciplinaire contemporain, parcourez les étapes fondatrices de notre institution.","en":"From the 1978 Higher Institute of Letters and Sciences to today’s multidisciplinary hillside campus, trace the defining chapters of our university."},
    "governanceIntro": {"fr":"L’Université Lumière de Yaoundé est administrée par un Conseil d’Administration collégial, un Conseil Académique et une Équipe Rectorale garante de l’autonomie scientifique.","en":"Lumière University of Yaoundé is governed by a collegial Board of Trustees, an Academic Senate, and an Executive Rectorate safeguarding scholarly independence."}
  }'::jsonb, 1),
  ('sec-admissions-main','admissions','main','{
    "heroTitle": {"fr":"Préparer votre entrée à l’Université Lumière","en":"Preparing Your Admission to Lumière University"},
    "heroSubtitle": {"fr":"Une sélection fondée sur le mérite académique, la curiosité intellectuelle et le potentiel de chaque candidat, accompagnée d’un dispositif transparent de bourses.","en":"Selection grounded in academic merit, intellectual curiosity, and individual promise, supported by transparent financial aid."},
    "heroImageUrl": "",
    "sessionLabel": {"fr":"Campagne d’admission 2026–2027","en":"2026–2027 Admissions Cycle"},
    "steps": [
      {"id":"step-1","stepNumber":"01","title":{"fr":"Choix de la formation et vérification des prérequis","en":"Select Program & Check Eligibility"},"description":{"fr":"Consultez le catalogue des formations pour identifier le parcours correspondant à votre diplôme (Baccalauréat, GCE A-Level, Licence ou Master).","en":"Review the academic catalog to identify the degree track aligned with your credentials (Baccalauréat, GCE A-Level, Bachelor, or Master)."},"period":{"fr":"Février – Juin 2026","en":"February – June 2026"}},
      {"id":"step-2","stepNumber":"02","title":{"fr":"Constitution du dossier académique","en":"Prepare Application Dossier"},"description":{"fr":"Rassemblez vos relevés de notes certifiés, lettre de motivation (FR ou EN), pièce d’identité et, pour les cycles Master/Doctorat, deux lettres de recommandation.","en":"Gather certified transcripts, statement of purpose (FR or EN), national ID/passport, and two academic references for graduate tracks."},"period":{"fr":"Avril – 15 Juillet 2026","en":"April – July 15, 2026"}},
      {"id":"step-3","stepNumber":"03","title":{"fr":"Étude de dossier, concours ou entretien","en":"Dossier Review, Exam or Interview"},"description":{"fr":"Selon la faculté, les candidats présélectionnés sont convoqués aux épreuves écrites (Cycle Ingénieur & Médecine) ou à un entretien devant le jury académique.","en":"Depending on the faculty, shortlisted candidates sit for written entrance exams (Engineering & Medicine) or interview with the faculty committee."},"period":{"fr":"25 Juillet – 14 Août 2026","en":"July 25 – August 14, 2026"}},
      {"id":"step-4","stepNumber":"04","title":{"fr":"Publication des résultats & Inscription définitive","en":"Results & Final Enrollment"},"description":{"fr":"Les listes d’admission sont publiées sur le portail institutionnel. Les admis confirment leur inscription et bénéficient de la semaine d’accueil sur le campus.","en":"Admission lists are published on the institutional portal. Admitted students confirm enrollment and join Campus Orientation Week."},"period":{"fr":"28 Août – 25 Septembre 2026","en":"August 28 – September 25, 2026"}}
    ],
    "calendar": [
      {"id":"cal-1","date":{"fr":"1er avril 2026","en":"April 1, 2026"},"milestone":{"fr":"Ouverture officielle du portail de candidatures","en":"Official Opening of Application Portal"},"note":{"fr":"Toutes facultés (Licence, Ingénieur, Master, Doctorat)","en":"All faculties (Undergraduate, Engineering, Graduate)"}},
      {"id":"cal-2","date":{"fr":"23 mai 2026","en":"May 23, 2026"},"milestone":{"fr":"Journée Portes Ouvertes sur le Campus de Yaoundé","en":"Yaoundé Campus Open House"},"note":{"fr":"Visites guidées des laboratoires et conférences de présentation","en":"Guided lab tours and faculty information sessions"}},
      {"id":"cal-3","date":{"fr":"15 juillet 2026","en":"July 15, 2026"},"milestone":{"fr":"Clôture des dépôts de dossiers (1re session)","en":"First-Round Application Deadline"},"note":{"fr":"Inclut les demandes de bourses d’excellence","en":"Includes merit scholarship applications"}},
      {"id":"cal-4","date":{"fr":"1er – 8 août 2026","en":"August 1–8, 2026"},"milestone":{"fr":"Concours d’entrée & Entretiens d’admission","en":"Entrance Examinations & Interviews"},"note":{"fr":"Centres de Yaoundé, Douala, Garoua et en ligne (internationaux)","en":"Yaoundé, Douala, Garoua centers & online for international applicants"}},
      {"id":"cal-5","date":{"fr":"28 septembre 2026","en":"September 28, 2026"},"milestone":{"fr":"Rentrée solennelle & Leçon inaugurale","en":"Opening Convocation & Inaugural Lecture"},"note":{"fr":"Amphithéâtre d’Honneur · Colline de l’Observatoire","en":"Main Auditorium · Observatory Hill"}}
    ],
    "tuitionIntro": {"fr":"Les droits universitaires sont modulés par cycle et payables en deux ou trois tranches sans frais additionnels. Ils incluent l’accès complet à la bibliothèque, aux laboratoires informatiques et au centre de santé universitaire.","en":"Annual tuition varies by degree cycle and may be paid in two or three installments without surcharge. Fees include full library, computing lab, and campus health access."},
    "tuitionRows": [
      {"id":"fee-1","cycle":{"fr":"Licence (Lettres, Droit, Économie)","en":"Bachelor (Humanities, Law, Economics)"},"nationalFcfa":"310 000 – 350 000 FCFA","internationalFcfa":"520 000 FCFA","registrationFcfa":"25 000 FCFA"},
      {"id":"fee-2","cycle":{"fr":"Licence Sciences & Technologies","en":"Bachelor of Science & Technology"},"nationalFcfa":"360 000 FCFA","internationalFcfa":"580 000 FCFA","registrationFcfa":"25 000 FCFA"},
      {"id":"fee-3","cycle":{"fr":"Cycle Ingénieur & Médecine","en":"Engineering & Medical Tracks"},"nationalFcfa":"650 000 FCFA","internationalFcfa":"950 000 FCFA","registrationFcfa":"35 000 FCFA"},
      {"id":"fee-4","cycle":{"fr":"Master (Recherche & Professionnel)","en":"Master (Research & Professional)"},"nationalFcfa":"480 000 – 520 000 FCFA","internationalFcfa":"780 000 FCFA","registrationFcfa":"30 000 FCFA"},
      {"id":"fee-5","cycle":{"fr":"École Doctorale (Ph.D.)","en":"Doctoral School (Ph.D.)"},"nationalFcfa":"400 000 – 420 000 FCFA","internationalFcfa":"650 000 FCFA","registrationFcfa":"35 000 FCFA"}
    ],
    "scholarshipNote": {"fr":"Bourses Lumière Excellence : jusqu’à 100 % d’exonération des frais de scolarité pour les lauréats obtenant une mention Très Bien au Baccalauréat ou 3 grades A au GCE A-Level, ainsi que des allocations doctorales dédiées.","en":"Lumière Excellence Fellowships cover up to 100% of annual tuition for incoming students achieving Très Bien at the Baccalauréat or 3 A-grades at GCE A-Level, alongside dedicated doctoral stipends."},
    "faqs": [
      {"id":"faq-1","question":{"fr":"Les enseignements sont-ils accessibles aux étudiants exclusivement anglophones ou francophones ?","en":"Are programs accessible to strictly English-speaking or French-speaking applicants?"},"answer":{"fr":"Oui. Chaque faculté propose des groupes de travaux dirigés dans les deux langues officielles, ainsi qu’un centre de renforcement linguistique intensif durant les deux premiers semestres afin d’accompagner chaque étudiant vers un bilinguisme académique opérationnel.","en":"Yes. Every faculty provides seminar sections in both official languages alongside an intensive language center during the first two semesters to guide each student toward functional academic bilingualism."}},
      {"id":"faq-2","question":{"fr":"Comment postuler en tant qu’étudiant étranger résidant hors du Cameroun ?","en":"How do international applicants residing outside Cameroon apply?"},"answer":{"fr":"Les candidats internationaux soumettent leur dossier complet par voie numérique avant le 15 juillet. Les entretiens sont organisés par visioconférence et le Bureau de la Mobilité Internationale délivre l’attestation de pré-inscription nécessaire aux démarches de visa.","en":"International candidates submit their complete application electronically before July 15. Interviews are conducted online, and our International Mobility Office issues the official pre-enrollment letter required for student visas."}},
      {"id":"faq-3","question":{"fr":"Existe-t-il des résidences universitaires sur le campus de Yaoundé ?","en":"Is on-campus student housing available in Yaoundé?"},"answer":{"fr":"Le campus dispose de quatre résidences universitaires (1 450 chambres individuelles et studios) attribuées prioritairement aux étudiants de première année venant hors de la région du Centre, aux boursiers et aux étudiants internationaux.","en":"The campus offers four residence halls (1,450 individual rooms and studios) prioritized for first-year students arriving from outside the Centre region, scholarship recipients, and international students."}},
      {"id":"faq-4","question":{"fr":"Puis-je demander un transfert d’une autre université en cours de cursus ?","en":"May I transfer credits from another accredited university?"},"answer":{"fr":"Oui, une commission d’équivalence examine les crédits ECTS acquis dans tout établissement accrédité afin de valider une admission en 2e ou 3e année de Licence, ou directement en Master 2.","en":"Yes. Our Credit Equivalency Committee reviews accredited transcripts to grant placement into Year 2 or Year 3 of undergraduate studies or direct entry into Master Year 2."}}
    ]
  }'::jsonb, 1),
  ('sec-research-main','research_campus','main','{
    "heroTitle": {"fr":"La recherche qui éclaire, un campus qui rassemble","en":"Research That Illuminates, a Campus That Unites"},
    "heroSubtitle": {"fr":"Cinq laboratoires pluridisciplinaires, trente-deux associations étudiantes et quarante hectares de jardins universitaires au sommet de Yaoundé.","en":"Five interdisciplinary laboratories, thirty-two student associations, and forty hectares of botanical campus grounds atop Yaoundé."},
    "heroImageUrl": "",
    "researchIntro": {"fr":"Nos laboratoires associent professeurs, doctorants et partenaires industriels autour de grands enjeux africains et globaux : santé tropicale, transition énergétique, intelligence artificielle frugale et gouvernance juridique.","en":"Our laboratories bring together professors, doctoral fellows, and institutional partners to address regional and global challenges: tropical health, clean energy, frugal AI, and legal governance."},
    "labs": [
      {"id":"lab-bio","acronym":"LABIO-Y","name":{"fr":"Laboratoire de Biotechnologie Végétale & Pharmacopée","en":"Plant Biotechnology & Pharmacopoeia Laboratory"},"director":"Pr. Clarisse Fotso Kamga","facultyId":"fac-medecine","focus":{"fr":"Valorisation scientifique des plantes médicinales du Bassin du Congo, biochimie cellulaire et diagnostics rapides.","en":"Scientific characterization of Congo Basin medicinal flora, cellular biochemistry, and rapid diagnostics."},"publicationsCount":142,"imageUrl":""},
      {"id":"lab-lse","acronym":"LSE-ULY","name":{"fr":"Laboratoire des Systèmes Énergétiques & Climat","en":"Energy Systems & Climate Laboratory"},"director":"Pr. Alain-Désiré Mvondo","facultyId":"fac-sciences","focus":{"fr":"Micro-réseaux photovoltaïques hybrides, modélisation hydrologique et matériaux biosourcés pour le bâtiment tropical.","en":"Hybrid solar micro-grids, hydrological modeling, and bio-sourced materials for tropical architecture."},"publicationsCount":118,"imageUrl":""},
      {"id":"lab-ia","acronym":"CRIA-CM","name":{"fr":"Centre de Recherche en Intelligence Artificielle & Langues","en":"Center for Artificial Intelligence & African Languages"},"director":"Pr. Serge-Alain Nkoum","facultyId":"fac-sciences","focus":{"fr":"Traitement automatique des langues camerounaises, vision satellitaire pour l’agriculture et systèmes embarqués.","en":"Natural language processing for Cameroonian languages, satellite computer vision for agriculture, and embedded AI."},"publicationsCount":89,"imageUrl":""},
      {"id":"lab-droit","acronym":"CERDAG","name":{"fr":"Centre d’Études en Droit Africain & Gouvernance","en":"Center for African Law & Governance Studies"},"director":"Pr. Henriette Mballa Zambo","facultyId":"fac-droit","focus":{"fr":"Harmonisation juridique OHADA/CEMAC, droit de l’environnement, arbitrage et intégration régionale.","en":"OHADA/CEMAC legal harmonization, environmental law, commercial arbitration, and regional integration."},"publicationsCount":106,"imageUrl":""}
    ],
    "campusIntro": {"fr":"Conçu comme un véritable village académique, le campus de la Colline de l’Observatoire offre un cadre propice à l’étude, à la création artistique et à l’engagement sportif.","en":"Designed as an academic village, Observatory Hill campus offers an inspiring setting for deep study, cultural expression, and athletic life."},
    "campusHighlights": [
      {"id":"ch-1","title":{"fr":"Bibliothèque centrale & Fonds numérique","en":"Central Library & Digital Archive"},"metric":"185 000 ouvrages","description":{"fr":"Trois salles de lecture climatisées, 24 box de travail en groupe et accès 24h/24 aux revues internationales.","en":"Three quiet reading halls, 24 collaborative study rooms, and 24/7 digital journal subscriptions."}},
      {"id":"ch-2","title":{"fr":"Complexe sportif & Jardins","en":"Athletics & Botanical Grounds"},"metric":"40 hectares","description":{"fr":"Piste d’athlétisme, terrains de basketball, volleyball, football et sentiers arborés ouverts à toute la communauté.","en":"Track and field stadium, basketball, volleyball, football pitches, and landscaped walking paths."}},
      {"id":"ch-3","title":{"fr":"Incubateur Lumière Innovation","en":"Lumière Innovation Hub"},"metric":"38 startups incubées","description":{"fr":"Espace de prototypage, fablab et mentorat entrepreneurial accessibles gratuitement aux étudiants porteurs de projet.","en":"Prototyping fablab and venture mentorship open free of charge to student founders."}}
    ],
    "clubs": [
      {"id":"club-1","name":{"fr":"Tribune d’Éloquence & Modèle des Nations Unies","en":"Debate Union & Model United Nations"},"category":{"fr":"Débat & Diplomatie","en":"Debate & Diplomacy"},"membersCount":165,"description":{"fr":"Joutes oratoires bilingues mensuelles et participation aux concours internationaux de plaidoirie.","en":"Monthly bilingual public speaking tournaments and international moot court delegations."}},
      {"id":"club-2","name":{"fr":"Club Robotique & Logiciel Libre (ULY Tech)","en":"Robotics & Open Source Society (ULY Tech)"},"category":{"fr":"Sciences & Technologie","en":"Science & Tech"},"membersCount":210,"description":{"fr":"Hackathons semestriels, ateliers d’électronique embarquée et projets open-source à impact civique.","en":"Biannual hackathons, embedded hardware workshops, and civic open-source software projects."}},
      {"id":"club-3","name":{"fr":"Chœur Polyphonique & Orchestre Universitaire","en":"University Polyphonic Choir & Ensemble"},"category":{"fr":"Arts & Culture","en":"Arts & Culture"},"membersCount":92,"description":{"fr":"Répertoire mêlant musique classique et patrimoines vocaux camerounais lors des grandes cérémonies.","en":"Blending classical repertoire and Cameroonian vocal traditions at major university ceremonies."}},
      {"id":"club-4","name":{"fr":"Association Verte du Campus (Éco-Colline)","en":"Green Campus Collective (Éco-Colline)"},"category":{"fr":"Environnement","en":"Sustainability"},"membersCount":140,"description":{"fr":"Reboisement péri-urbain, tri sélectif sur le campus et ateliers de sensibilisation climatique.","en":"Urban reforestation, campus recycling initiatives, and climate awareness workshops."}},
      {"id":"club-5","name":{"fr":"Clinique Juridique Étudiante","en":"Student Legal Aid Clinic"},"category":{"fr":"Engagement citoyen","en":"Civic Engagement"},"membersCount":78,"description":{"fr":"Permanences d’information juridique gratuites encadrées par les professeurs de la Faculté de Droit.","en":"Free legal information clinics supervised by Law Faculty professors."}},
      {"id":"club-6","name":{"fr":"Union Sportive Lumière (USL)","en":"Lumière Athletics Union (USL)"},"category":{"fr":"Sports","en":"Athletics"},"membersCount":380,"description":{"fr":"Douze disciplines représentées aux Jeux Universitaires du Cameroun : athlétisme, basketball, judo et football.","en":"Twelve varsity sports competing in the Cameroon University Games, including track, basketball, judo, and football."}}
    ],
    "gallery": [
      {"id":"gal-1","title":{"fr":"La Cour d’Honneur à l’aube","en":"Main Quadrangle at Dawn"},"caption":{"fr":"Vue panoramique sur le pavillon historique et les jardins de la Colline de l’Observatoire.","en":"Panoramic view of the historic pavilion and Observatory Hill gardens."},"category":{"fr":"Architecture","en":"Architecture"},"imageUrl":""},
      {"id":"gal-2","title":{"fr":"Salle de lecture historique","en":"Historic Reading Room"},"caption":{"fr":"Étudiants en recherche documentaire sous la nef boisée de la Bibliothèque centrale.","en":"Students conducting archival research beneath the timber vault of the Central Library."},"category":{"fr":"Bibliothèque","en":"Library"},"imageUrl":""},
      {"id":"gal-3","title":{"fr":"Recherche en biotechnologie","en":"Biotechnology Research"},"caption":{"fr":"Analyse microscopique d’échantillons botaniques au laboratoire LABIO-Y.","en":"Microscopic analysis of botanical specimens inside the LABIO-Y laboratory."},"category":{"fr":"Laboratoires","en":"Laboratories"},"imageUrl":""},
      {"id":"gal-4","title":{"fr":"Remise solennelle des diplômes","en":"Commencement Ceremony"},"caption":{"fr":"La promotion sortante célébrant l’obtention de ses grades dans la cour d’honneur.","en":"Graduating class celebrating commencement in the central stone courtyard."},"category":{"fr":"Cérémonies","en":"Ceremonies"},"imageUrl":""},
      {"id":"gal-5","title":{"fr":"Vie étudiante à l’Amphithéâtre Ouest","en":"Student Life at the West Amphitheater"},"caption":{"fr":"Séances de travail en groupe et échanges culturels en fin d’après-midi.","en":"Collaborative study groups and late afternoon conversations overlooking the hills."},"category":{"fr":"Vie de campus","en":"Campus Life"},"imageUrl":""}
    ]
  }'::jsonb, 1),
  ('sec-legal-main','legal','main','{
    "mentionsTitle": {"fr":"Mentions légales","en":"Legal Notice"},
    "mentionsBody": {"fr":"Éditeur du site : Université Lumière de Yaoundé. Siège : Colline de l’Observatoire, Avenue des Savoirs, B.P. 4182 Yaoundé, Cameroun.\n\nDirecteur de publication : Prof. Emmanuel Nkoa Biloa, Recteur.\n\nPropriété intellectuelle : L’ensemble des contenus éditoriaux, textes, photographies et éléments graphiques présents sur ce portail sont protégés au titre du droit d’auteur.","en":"Publisher: Lumière University of Yaoundé. Headquarters: Observatory Hill, Knowledge Avenue, P.O. Box 4182 Yaoundé, Cameroon.\n\nPublication Director: Prof. Emmanuel Nkoa Biloa, University Rector.\n\nIntellectual Property: All editorial content, photographs, and visual marks on this portal are protected by copyright."},
    "privacyTitle": {"fr":"Politique de confidentialité & Protection des données","en":"Privacy Policy & Data Protection"},
    "privacyBody": {"fr":"L’Université Lumière de Yaoundé protège les données personnelles collectées via ses formulaires conformément aux standards internationaux. Les messages sont conservés 12 mois maximum puis purgés automatiquement.","en":"Lumière University of Yaoundé safeguards personal data submitted via its forms in accordance with international privacy standards. Messages are retained for a maximum of 12 months before automatic purge."},
    "updatedAt": "2026-04-01"
  }'::jsonb, 1)
on conflict (id) do update
set content = excluded.content, block_order = excluded.block_order;
