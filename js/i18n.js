/* Central Bilingual (EN / ID) Engine for Farrel Dio Imansyah Portfolio */
(function () {
    const LANG_KEY = 'portfolio-lang';

    function getInitialLang() {
        try {
            const saved = localStorage.getItem(LANG_KEY);
            if (saved === 'en' || saved === 'id') return saved;
        } catch (e) {}
        return 'en';
    }

    const UI_STRINGS = {
        en: {
            // Shared Nav, Controls & Footer
            'nav.back': 'Back',
            'nav.backProjects': 'Back to Projects',
            'nav.profile': '// Profile',
            'nav.projects': '// Projects',
            'nav.contact': '// Contact',
            'nav.projectDetail': '// Project Detail',
            'nav.cv': 'CV',
            'nav.cvAria': 'Download CV',
            'footer.rights': '© 2026 Farrel Dio Imansyah. All rights reserved.',
            'btn.copy': 'Copy',
            'btn.copied': 'Copied \u2713',

            // Index (3D Space + Main Views)
            'home.skip3d': 'See Project',
            'home.portalTitle': 'Welcome to the other side',
            'home.mobile.profile': 'Profile',
            'home.mobile.home': 'Home',
            'home.mobile.project': 'Project',
            'home.mobile.contact': 'Contact',
            'home.profile.headingHtml': '<span class="underline-word">A little</span> <span>about</span> <span class="underline-word">me.</span>',
            'home.profile.desc': 'Discover my background, experiences, and creative journey.',
            'home.profile.cta': 'Learn More',
            'home.hero.quote': "Hi, I'm Farrel \u2014 a Multimedia Engineering Technology student at PENS exploring the intersection of technology, software development, and visual creativity.",
            'home.hero.cv': 'Download CV',
            'home.hero.contact': 'Contact Me',
            'home.project.headingHtml': '<span class="underline-word">Projects</span>',
            'home.project.quote': 'A little story behind every craft \u2014 turning curiosity into code, experimentation into interactive experiences, and ideas into meaningful digital creations.',
            'home.project.cta': 'See Projects',
            'home.contact.headingHtml': '<span class="underline-word">Contact</span>',
            'home.contact.quote': "Have an inquiry, a project idea, or just want to connect? Feel free to reach out \u2014 I'd love to hear from you.",
            'home.contact.cta': 'Get In Touch',
            'home.contact.email': 'Send Email',

            // About Page
            'about.heroDesc': 'Creative Technologist & Multimedia Engineering Technology student at PENS, focused on developing immersive experiences through XR, interactive installations, game development, and creative software solutions.',
            'about.sectionLabel': '// About',
            'about.whoHeading': 'Who am I?',
            'about.p1Html': "I'm <strong>Farrel Dio Imansyah</strong>, a 5th-semester Applied Bachelor student in Multimedia Engineering Technology at Politeknik Elektronika Negeri Surabaya (PENS). I work at the intersection of spatial computing, interactive installations, and visual storytelling \u2014 turning curiosity and code into engaging digital experiences.",
            'about.p2': 'My approach bridges technical systems engineering with visual experimentation. From WebXR simulations, IoT-integrated media art, and real-time projection mapping to narrative game design and brand identities, I build digital artifacts that are responsive, functional, and thoughtfully crafted.',
            'about.stat1': 'Featured Projects',
            'about.stat2': 'Exhibition Visitors',
            'about.stat3': 'Visual & Media Works',
            'about.focusLabel': '// Focus Areas',
            'about.focusHeading': 'What I Do',
            'about.focus1Title': 'XR & Spatial Computing',
            'about.focus1Desc': 'Developing WebXR simulations, mixed reality prototypes (Meta Quest), and spatial interactions using Unity, Babylon.js, and real-time browser 3D.',
            'about.focus2Title': 'Interactive Installations',
            'about.focus2Desc': 'Integrating real-time graphics, gesture tracking (Kinect, MediaPipe), IoT sensors (ESP32), and projection mapping into participatory media art.',
            'about.focus3Title': 'Game Development',
            'about.focus3Desc': 'Building narrative educational games and interactive mechanics with creative coding, C#, Python, and Ren\'Py.',
            'about.focus4Title': 'Motion & Visual Design',
            'about.focus4Desc': 'Crafting 3D/2D animation, official mascots, apparel merchandise, and typography-driven visual communication for tech communities.',
            'about.skillsLabel': '// Skills',
            'about.skillsHeading': 'Tech Stack & Tools',
            'about.skillGroup1': 'Creative Tech, XR & IoT',
            'about.skillGroup2': 'Development & Web',
            'about.skillGroup3': '3D & Motion',
            'about.skillGroup4': 'Design & Branding',
            'about.journeyLabel': '// Journey',
            'about.journeyHeading': 'Experience & Milestones',
            'about.exp1Title': 'XR & Interactive Experience Developer',
            'about.exp1Date': '2025 \u2013 Present',
            'about.exp1Company': 'Selected Technical Projects',
            'about.exp1DescHtml': 'Built <strong>Petangan Wilangan</strong> &amp; <strong>Immersive Fiesta</strong> (Unity + Supabase projection mapping installations), <strong>Smart Lighting Management</strong> (Unity Digital Twin + ESP32-S3 + MQTT), <strong>See The Sea</strong> (Kinect + MediaPipe ocean experience), <strong>Ruang Jeda</strong> (ESP32-S3 + NFC + Gemini AI), <strong>SIMPUYER</strong> (WebXR Babylon.js), and <strong>Tari Topeng Kembar</strong> (Ren\'Py).',
            'about.exp2Title': 'Facilitator \u2014 PKM Center, PENS',
            'about.exp2Date': '2025 \u2013 Present',
            'about.exp2Company': 'Politeknik Elektronika Negeri Surabaya (PENS)',
            'about.exp2Desc': 'Mentoring student PKM (Student Creativity Program) teams in activity preparation, coordinating technical needs, and serving as liaison between teams and institutional stakeholders.',
            'about.exp3Title': 'Graphic Designer & Creative Team',
            'about.exp3Date': '2025 \u2013 Present',
            'about.exp3Company': '3MT TRM PENS & GDGoC',
            'about.exp3Desc': 'Designed official community mascots (Kaina & Mai, 3MT Mascot), apparel & merch suites, promotional strategies, and social media visual content for @trm.pens and GDGoC campaigns.',
            'about.exp4Title': '3D/2D Animation & Motion Creator',
            'about.exp4Date': '2025 \u2013 2026',
            'about.exp4Company': 'Animation & Visual Storytelling',
            'about.exp4DescHtml': 'Produced <strong>INNERTIA</strong> (Blender 3D animated short film), <strong>TRM Promotional Animation</strong>, <strong>Qin Shi Huang</strong> projection mapping, and AI-assisted animation <strong>Surabaya 2045</strong> via Google Flow.',
            'about.bgLabel': '// Background',
            'about.bgHeading': 'Education & Community',
            'about.edu1Badge': '2024 \u2013 Present',
            'about.edu1Title': 'Politeknik Elektronika Negeri Surabaya (PENS)',
            'about.edu1Sub': 'D4 Teknologi Rekayasa Multimedia \u2022 GPA 3.68 / 4.00',
            'about.edu1Desc': 'Semester 5 student focusing on AR/VR/MR technology, immersive UI/UX, interactive multimedia hardware, computer vision, and 3D animation.',
            'about.edu2Badge': '2021 \u2013 2024',
            'about.edu2Title': 'SMK Antartika 2 Sidoarjo',
            'about.edu2Sub': 'Multimedia Major',
            'about.edu2Desc': 'Built a strong foundation in graphic design, photography, video production, and visual storytelling before entering multimedia engineering.',
            'about.edu3Badge': '2025 \u2013 Present',
            'about.edu3Title': 'PKM Center, PENS',
            'about.edu3Sub': 'Facilitator',
            'about.edu3Desc': 'Supporting PKM student teams with technical preparation, activity logistics, and cross-team coordination across campus.',
            'about.edu4Badge': '2025 \u2013 Present',
            'about.edu4Title': '3MT TRM PENS & GDGoC',
            'about.edu4Sub': 'Creative & Visual Design Team',
            'about.edu4Desc': 'Crafting visual identities, campaign visuals, merchandise collections, and creative content for campus developer and multimedia communities.',
            'about.ctaLabel': '// Next Step',
            'about.ctaHeading': 'Want to Collaborate?',
            'about.ctaDesc': 'Open for creative technology collaborations, interactive installations, and internship opportunities.',
            'about.ctaProjects': 'See My Projects \u2192',
            'about.ctaCv': 'Download CV',
            'about.ctaContact': 'Get In Touch',

            // Projects Page
            'projects.heroLabel': '// Featured Work',
            'projects.heroTitleHtml': 'My <em>Projects</em>',
            'projects.heroSubtitle': 'Selected works across XR, interactive installations, IoT media, and game development. Each project represents a real challenge, a real team, and a lesson in building things that work.',
            'projects.highlightLabel': '// Highlight',
            'projects.highlightHeading': 'Flagship Project',
            'projects.topProject': 'Top Project',
            'projects.highlightCat': 'XR & Immersive',
            'projects.highlightDesc': 'An interactive media art installation in collaboration with Story of Karana adapting Javanese Petangan tradition through Unity, audio-visuals, and video mapping \u2014 welcoming 300+ visitors at Malpract Festival 2026.',
            'projects.moreBtn': 'More',
            'projects.liveDemoBtn': 'Live Demo',
            'projects.gridLabel': '// Other Noteworthy Projects',
            'projects.gridHeading': 'Projects',
            'projects.filterAll': 'All',
            'projects.filterXr': 'XR & Immersive',
            'projects.filterInstallation': 'Creative Installation',
            'projects.filterGame': 'Game Development',
            'projects.catXr': 'XR & Immersive',
            'projects.catInstallation': 'Creative Installation',
            'projects.catGame': 'Game Development',
            'projects.card.simpuyerDesc': 'WebXR-based virtual pharmacy laboratory simulation for practicing compounding procedures safely and immersively in the browser.',
            'projects.card.petanganDesc': 'Interactive media art installation with Story of Karana adapting Javanese Petangan tradition through Unity, web input, and video mapping.',
            'projects.card.fiestaDesc': 'Interactive projection mapping installation at TRM PENS connecting visitor names, captions, and photos from web to Unity projection via Supabase.',
            'projects.card.ruangjedaDesc': 'IoT-based interactive poster for student self-reflection and stress tracking via NFC cards, audio affirmations, and a Gemini AI companion.',
            'projects.card.seetheseaDesc': 'Hand-gesture interactive projection mapping installation using Unity, Kinect, and MediaPipe to clean ocean waste and explore five deep-sea zones.',
            'projects.card.smartlightingDesc': 'IoT smart lighting system integrating a physical corridor scale model with a real-time 3D Unity Digital Twin via ESP32-S3 and MQTT.',
            'projects.card.topengDesc': 'Educational interactive game built with Ren\'Py combining storytelling and puzzles to introduce the origin of Tari Topeng Kembar from Lumajang.',
            'projects.galleryLabel': '// Gallery',
            'projects.galleryHeading': 'Beyond the Code',
            'projects.gallerySubtitle': 'Visual experiments, 3D/2D motion, and branding works beyond the main technical case studies.',
            'projects.galFilterAll': 'All',
            'projects.galFilterMotion': '3D & Motion',
            'projects.galFilterGraphic': 'Graphic Design',
            'projects.modalStoryLabel': '// Behind the Work',

            // Project Detail Page
            'pd.livePreview': 'Live Preview',
            'pd.sourceCode': 'Source Code',
            'pd.unityRepo': 'GitHub (Unity)',
            'pd.webRepo': 'GitHub (Website)',
            'pd.role': 'Role',
            'pd.category': 'Category',
            'pd.timeline': 'Timeline',
            'pd.status': 'Status',
            'pd.overview': 'Overview',
            'pd.solution': 'Approach & Solution',
            'pd.transitionLabel': '// Experience Transition',
            'pd.highlightsLabel': '// Highlights',
            'pd.featuresHeading': 'Key Features',
            'pd.stackLabel': '// Stack',
            'pd.techHeading': 'Technologies Used',
            'pd.contribLabel': '// Role & Impact',
            'pd.contribHeading': 'My Contribution',
            'pd.docLabel': '// Documentation',
            'pd.galleryHeading': 'Project Gallery',
            'pd.prevProject': '\u2190 Previous Project',
            'pd.nextProject': 'Next Project \u2192',

            // Contact Page
            'contact.heroLabel': '// Get In Touch',
            'contact.heroTitleHtml': "Let's <em>Talk</em>",
            'contact.heroSubtitle': "Have a project in mind, internship opportunity, or collaboration idea? Feel free to reach out \u2014 I'd love to hear from you.",
            'contact.labelName': 'Name',
            'contact.placeholderName': 'Your name',
            'contact.labelEmail': 'Email',
            'contact.placeholderEmail': 'your@email.com',
            'contact.labelSubject': 'Subject',
            'contact.placeholderSubject': "What's this about?",
            'contact.labelMessage': 'Message',
            'contact.placeholderMessage': 'Tell me about your project or inquiry...',
            'contact.submitBtn': 'Send Message',
            'contact.sendingBtn': 'Sending...',
            'contact.successMsg': 'Message sent! Thank you for reaching out \u2014 I will get back to you soon.',
            'contact.errorPrefix': 'Could not send directly right now. You can ',
            'contact.errorLink': 'open your email app instead',
            'contact.emailTitle': 'Email',
            'contact.waTitle': 'WhatsApp',
            'contact.waCta': 'Chat on WhatsApp',
            'contact.locationTitle': 'Location',
            'contact.locationValue': 'Surabaya / Sidoarjo, Indonesia',
            'contact.availTitle': 'Availability',
            'contact.availValue': 'Open for internships, freelance & collaborations',
            'contact.findMeOn': 'Find me on'
        },
        id: {
            // Shared Nav, Controls & Footer
            'nav.back': 'Kembali',
            'nav.backProjects': 'Kembali ke Proyek',
            'nav.profile': '// Profil',
            'nav.projects': '// Proyek',
            'nav.contact': '// Kontak',
            'nav.projectDetail': '// Detail Proyek',
            'nav.cv': 'CV',
            'nav.cvAria': 'Unduh CV',
            'footer.rights': '© 2026 Farrel Dio Imansyah. Seluruh hak cipta dilindungi.',
            'btn.copy': 'Salin',
            'btn.copied': 'Tersalin \u2713',

            // Index (3D Space + Main Views)
            'home.skip3d': 'Lihat Proyek',
            'home.portalTitle': 'Selamat datang di sisi lain',
            'home.mobile.profile': 'Profil',
            'home.mobile.home': 'Beranda',
            'home.mobile.project': 'Proyek',
            'home.mobile.contact': 'Kontak',
            'home.profile.headingHtml': '<span class="underline-word">Sedikit</span> <span>tentang</span> <span class="underline-word">saya.</span>',
            'home.profile.desc': 'Kenali latar belakang, pengalaman, dan perjalanan kreatif saya.',
            'home.profile.cta': 'Selengkapnya',
            'home.hero.quote': 'Halo, saya Farrel \u2014 mahasiswa Teknologi Rekayasa Multimedia PENS yang mengeksplorasi titik temu antara teknologi, pengembangan perangkat lunak, dan kreativitas visual.',
            'home.hero.cv': 'Unduh CV',
            'home.hero.contact': 'Hubungi Saya',
            'home.project.headingHtml': '<span class="underline-word">Proyek</span>',
            'home.project.quote': 'Cerita singkat di balik setiap karya \u2014 mengubah rasa ingin tahu menjadi kode, eksperimen menjadi pengalaman interaktif, dan ide menjadi karya digital bermakna.',
            'home.project.cta': 'Lihat Proyek',
            'home.contact.headingHtml': '<span class="underline-word">Kontak</span>',
            'home.contact.quote': 'Punya pertanyaan, ide proyek, atau sekadar ingin terhubung? Jangan ragu menghubungi saya \u2014 saya senang mendengarnya.',
            'home.contact.cta': 'Hubungi',
            'home.contact.email': 'Kirim Email',

            // About Page
            'about.heroDesc': 'Creative Technologist & mahasiswa Teknologi Rekayasa Multimedia di PENS, berfokus mengembangkan pengalaman imersif melalui XR, instalasi interaktif, pengembangan game, dan solusi perangkat lunak kreatif.',
            'about.sectionLabel': '// Tentang',
            'about.whoHeading': 'Siapa Saya?',
            'about.p1Html': 'Saya <strong>Farrel Dio Imansyah</strong>, mahasiswa semester 5 Sarjana Terapan Teknologi Rekayasa Multimedia di Politeknik Elektronika Negeri Surabaya (PENS). Saya berkarya di titik temu komputasi spasial, instalasi interaktif, dan penceritaan visual \u2014 mengubah rasa ingin tahu dan kode menjadi pengalaman digital yang memikat.',
            'about.p2': 'Pendekatan saya menjembatani rekayasa sistem teknis dengan eksperimen visual. Mulai dari simulasi WebXR, media art berbasis IoT, dan projection mapping real-time hingga desain game naratif serta identitas brand, saya membangun karya digital yang responsif, fungsional, dan terancang matang.',
            'about.stat1': 'Proyek Unggulan',
            'about.stat2': 'Pengunjung Pameran',
            'about.stat3': 'Karya Visual & Media',
            'about.focusLabel': '// Bidang Fokus',
            'about.focusHeading': 'Yang Saya Kerjakan',
            'about.focus1Title': 'XR & Komputasi Spasial',
            'about.focus1Desc': 'Mengembangkan simulasi WebXR, prototipe Mixed Reality (Meta Quest), dan interaksi spasial menggunakan Unity, Babylon.js, serta 3D real-time di browser.',
            'about.focus2Title': 'Instalasi Interaktif',
            'about.focus2Desc': 'Mengintegrasikan grafis real-time, pelacakan gestur (Kinect, MediaPipe), sensor IoT (ESP32), dan projection mapping menjadi instalasi media art partisipatif.',
            'about.focus3Title': 'Pengembangan Game',
            'about.focus3Desc': 'Membangun game edukasi naratif dan mekanika interaktif dengan creative coding, C#, Python, dan Ren\'Py.',
            'about.focus4Title': 'Motion & Desain Visual',
            'about.focus4Desc': 'Membuat animasi 3D/2D, karakter maskot resmi, merchandise apparel, dan komunikasi visual berbasis tipografi untuk komunitas teknologi.',
            'about.skillsLabel': '// Keahlian',
            'about.skillsHeading': 'Teknologi & Perangkat',
            'about.skillGroup1': 'Creative Tech, XR & IoT',
            'about.skillGroup2': 'Pengembangan & Web',
            'about.skillGroup3': '3D & Motion',
            'about.skillGroup4': 'Desain & Branding',
            'about.journeyLabel': '// Perjalanan',
            'about.journeyHeading': 'Pengalaman & Pencapaian',
            'about.exp1Title': 'XR & Interactive Experience Developer',
            'about.exp1Date': '2025 \u2013 Sekarang',
            'about.exp1Company': 'Proyek Teknis Terpilih',
            'about.exp1DescHtml': 'Membangun <strong>Petangan Wilangan</strong> &amp; <strong>Immersive Fiesta</strong> (instalasi projection mapping Unity + Supabase), <strong>Smart Lighting Management</strong> (Digital Twin Unity + ESP32-S3 + MQTT), <strong>See The Sea</strong> (pengalaman laut Kinect + MediaPipe), <strong>Ruang Jeda</strong> (ESP32-S3 + NFC + Gemini AI), <strong>SIMPUYER</strong> (WebXR Babylon.js), dan <strong>Tari Topeng Kembar</strong> (Ren\'Py).',
            'about.exp2Title': 'Fasilitator \u2014 PKM Center, PENS',
            'about.exp2Date': '2025 \u2013 Sekarang',
            'about.exp2Company': 'Politeknik Elektronika Negeri Surabaya (PENS)',
            'about.exp2Desc': 'Mendampingi tim Program Kreativitas Mahasiswa (PKM) dalam persiapan kegiatan, menyiapkan kebutuhan teknis tim, serta menjadi penghubung antara tim dan pihak terkait.',
            'about.exp3Title': 'Graphic Designer & Creative Team',
            'about.exp3Date': '2025 \u2013 Sekarang',
            'about.exp3Company': '3MT TRM PENS & GDGoC',
            'about.exp3Desc': 'Merancang maskot resmi komunitas (Kaina & Mai, Maskot 3MT), paket merchandise apparel, strategi konten promosi, dan desain visual untuk akun @trm.pens serta kampanye GDGoC.',
            'about.exp4Title': 'Kreator Animasi 3D/2D & Motion',
            'about.exp4Date': '2025 \u2013 2026',
            'about.exp4Company': 'Animasi & Penceritaan Visual',
            'about.exp4DescHtml': 'Memproduksi <strong>INNERTIA</strong> (film pendek animasi 3D Blender), <strong>Animasi Promo TRM</strong>, projection mapping <strong>Qin Shi Huang</strong>, dan animasi berbasis AI <strong>Surabaya 2045</strong> melalui Google Flow.',
            'about.bgLabel': '// Latar Belakang',
            'about.bgHeading': 'Pendidikan & Komunitas',
            'about.edu1Badge': '2024 \u2013 Sekarang',
            'about.edu1Title': 'Politeknik Elektronika Negeri Surabaya (PENS)',
            'about.edu1Sub': 'D4 Teknologi Rekayasa Multimedia \u2022 IPK 3,68 / 4,00',
            'about.edu1Desc': 'Mahasiswa semester 5 dengan fokus pada teknologi AR/VR/MR, UI/UX imersif, piranti multimedia interaktif, computer vision, dan animasi 3D.',
            'about.edu2Badge': '2021 \u2013 2024',
            'about.edu2Title': 'SMK Antartika 2 Sidoarjo',
            'about.edu2Sub': 'Jurusan Multimedia',
            'about.edu2Desc': 'Membangun fondasi kuat di bidang desain grafis, fotografi, produksi video, dan storytelling visual sebelum melanjutkan ke rekayasa multimedia.',
            'about.edu3Badge': '2025 \u2013 Sekarang',
            'about.edu3Title': 'PKM Center, PENS',
            'about.edu3Sub': 'Fasilitator',
            'about.edu3Desc': 'Mendukung tim mahasiswa PKM dalam persiapan teknis, logistik kegiatan, dan koordinasi lintas tim di lingkungan kampus.',
            'about.edu4Badge': '2025 \u2013 Sekarang',
            'about.edu4Title': '3MT TRM PENS & GDGoC',
            'about.edu4Sub': 'Tim Kreatif & Desain Visual',
            'about.edu4Desc': 'Merancang identitas visual, kampanye acara, koleksi merchandise, dan konten kreatif untuk komunitas developer dan multimedia kampus.',
            'about.ctaLabel': '// Langkah Selanjutnya',
            'about.ctaHeading': 'Ingin Berkolaborasi?',
            'about.ctaDesc': 'Terbuka untuk kolaborasi teknologi kreatif, instalasi interaktif, dan peluang magang.',
            'about.ctaProjects': 'Lihat Proyek Saya \u2192',
            'about.ctaCv': 'Unduh CV',
            'about.ctaContact': 'Hubungi Saya',

            // Projects Page
            'projects.heroLabel': '// Karya Pilihan',
            'projects.heroTitleHtml': 'Proyek <em>Saya</em>',
            'projects.heroSubtitle': 'Karya pilihan di bidang XR, instalasi interaktif, media IoT, dan pengembangan game. Setiap proyek mewakili tantangan nyata, tim nyata, dan pelajaran dalam membangun sistem yang bekerja.',
            'projects.highlightLabel': '// Sorotan',
            'projects.highlightHeading': 'Proyek Utama',
            'projects.topProject': 'Proyek Terbaik',
            'projects.highlightCat': 'XR & Imersif',
            'projects.highlightDesc': 'Instalasi media art interaktif hasil kolaborasi dengan Story of Karana yang mengadaptasi tradisi Petangan Jawa melalui perpaduan Unity, visual, audio, dan video mapping \u2014 menerima lebih dari 300 pengunjung di Malpract Festival 2026.',
            'projects.moreBtn': 'Selengkapnya',
            'projects.liveDemoBtn': 'Demo Langsung',
            'projects.gridLabel': '// Proyek Pilihan Lainnya',
            'projects.gridHeading': 'Proyek',
            'projects.filterAll': 'Semua',
            'projects.filterXr': 'XR & Imersif',
            'projects.filterInstallation': 'Instalasi Kreatif',
            'projects.filterGame': 'Pengembangan Game',
            'projects.catXr': 'XR & Imersif',
            'projects.catInstallation': 'Instalasi Kreatif',
            'projects.catGame': 'Pengembangan Game',
            'projects.card.simpuyerDesc': 'Simulasi laboratorium farmasi berbasis WebXR untuk berlatih prosedur peracikan obat secara imersif, tanpa risiko dan tanpa bahan kimia.',
            'projects.card.petanganDesc': 'Instalasi media art interaktif kolaborasi dengan Story of Karana yang mengadaptasi tradisi Petangan Jawa lewat Unity, website, dan video mapping.',
            'projects.card.fiestaDesc': 'Instalasi projection mapping interaktif di TRM PENS yang menghubungkan input nama, caption, dan foto dari website ke proyeksi Unity via Supabase.',
            'projects.card.ruangjedaDesc': 'Poster interaktif berbasis IoT untuk refleksi diri dan pencatatan tingkat stres mahasiswa lewat kartu NFC, afirmasi audio, serta pendamping AI.',
            'projects.card.seetheseaDesc': 'Instalasi projection mapping interaktif berbasis gestur tangan menggunakan Unity, Kinect, dan MediaPipe untuk membersihkan sampah laut dan menjelajahi lima zona kedalaman samudra.',
            'projects.card.smartlightingDesc': 'Sistem pencahayaan pintar berbasis IoT yang mengintegrasikan maket fisik koridor dengan Digital Twin 3D di Unity melalui ESP32-S3 dan MQTT.',
            'projects.card.topengDesc': 'Game edukasi interaktif berbasis Ren\'Py yang menggabungkan storytelling dan puzzle untuk mengangkat asal-usul Tari Topeng Kembar dari Lumajang.',
            'projects.galleryLabel': '// Galeri',
            'projects.galleryHeading': 'Di Balik Kode',
            'projects.gallerySubtitle': 'Eksperimen visual, motion 3D/2D, dan karya branding di luar studi kasus utama.',
            'projects.galFilterAll': 'Semua',
            'projects.galFilterMotion': '3D & Motion',
            'projects.galFilterGraphic': 'Desain Grafis',
            'projects.modalStoryLabel': '// Di Balik Karya',

            // Project Detail Page
            'pd.livePreview': 'Pratinjau Langsung',
            'pd.sourceCode': 'Kode Sumber',
            'pd.unityRepo': 'GitHub (Unity)',
            'pd.webRepo': 'GitHub (Website)',
            'pd.role': 'Peran',
            'pd.category': 'Kategori',
            'pd.timeline': 'Linimasa',
            'pd.status': 'Status',
            'pd.overview': 'Ringkasan',
            'pd.solution': 'Pendekatan & Solusi',
            'pd.transitionLabel': '// Transisi Pengalaman',
            'pd.highlightsLabel': '// Sorotan Utama',
            'pd.featuresHeading': 'Fitur Utama',
            'pd.stackLabel': '// Teknologi',
            'pd.techHeading': 'Teknologi yang Digunakan',
            'pd.contribLabel': '// Peran & Dampak',
            'pd.contribHeading': 'Kontribusi Saya',
            'pd.docLabel': '// Dokumentasi',
            'pd.galleryHeading': 'Galeri Proyek',
            'pd.prevProject': '\u2190 Proyek Sebelumnya',
            'pd.nextProject': 'Proyek Berikutnya \u2192',

            // Contact Page
            'contact.heroLabel': '// Hubungi Saya',
            'contact.heroTitleHtml': 'Mari <em>Berdiskusi</em>',
            'contact.heroSubtitle': 'Punya ide proyek, peluang magang, atau rencana kolaborasi? Jangan ragu menghubungi saya \u2014 saya senang mendengarnya.',
            'contact.labelName': 'Nama',
            'contact.placeholderName': 'Nama Anda',
            'contact.labelEmail': 'Email',
            'contact.placeholderEmail': 'email@anda.com',
            'contact.labelSubject': 'Subjek',
            'contact.placeholderSubject': 'Tentang apa ini?',
            'contact.labelMessage': 'Pesan',
            'contact.placeholderMessage': 'Ceritakan tentang proyek atau kebutuhan Anda...',
            'contact.submitBtn': 'Kirim Pesan',
            'contact.sendingBtn': 'Mengirim...',
            'contact.successMsg': 'Pesan terkirim! Terima kasih telah menghubungi \u2014 saya akan segera membalas.',
            'contact.errorPrefix': 'Gagal mengirim langsung saat ini. Anda dapat ',
            'contact.errorLink': 'mengirim lewat aplikasi email',
            'contact.emailTitle': 'Email',
            'contact.waTitle': 'WhatsApp',
            'contact.waCta': 'Chat via WhatsApp',
            'contact.locationTitle': 'Lokasi',
            'contact.locationValue': 'Surabaya / Sidoarjo, Indonesia',
            'contact.availTitle': 'Ketersediaan',
            'contact.availValue': 'Terbuka untuk magang, freelance & kolaborasi',
            'contact.findMeOn': 'Temukan saya di'
        }
    };

    const GALLERY_I18N = {
        'innertia': {
            en: {
                tag: '3D Animation',
                meta: '2025 \u2022 Blender / 3D Animation',
                title: 'INNERTIA \u2014 3D Animated Short Film',
                cardTitle: 'INNERTIA \u2014 3D Animated Short Film',
                cardDesc: 'Psychological mystery 3D animated short',
                desc: 'A psychological mystery 3D animated short exploring identity, reality, and character agency inside a fictional world shaped as a mysterious library.',
                story: 'The story follows an amnesiac protagonist trapped inside a library controlled by a mysterious script. Built through dialogue, character arcs, and cinematic visual storytelling in Blender 3D to craft a suspenseful atmosphere that questions the boundary between fiction and reality.'
            },
            id: {
                tag: '3D Animation',
                meta: '2025 \u2022 Blender / 3D Animation',
                title: 'INNERTIA \u2014 3D Animated Short Film',
                cardTitle: 'INNERTIA \u2014 3D Animated Short Film',
                cardDesc: 'Film pendek animasi 3D misteri psikologis',
                desc: 'Film animasi 3D bergenre psychological mystery yang mengeksplorasi identitas, realitas, dan kebebasan karakter dalam sebuah dunia fiksi berbentuk perpustakaan misterius.',
                story: 'Proyek ini berangkat dari pengembangan cerita tentang seorang karakter yang kehilangan ingatan dan terjebak dalam perpustakaan yang dikendalikan oleh sebuah naskah misterius. Cerita dikembangkan melalui dialog, pembangunan karakter, dan visual storytelling sinematik dengan Blender 3D hingga menghadirkan akhir cerita yang mempertanyakan batas antara fiksi dan realitas.'
            }
        },
        'trm-promo': {
            en: {
                tag: '2D Animation & Motion',
                meta: '2025 \u2022 2D Animation / Motion Graphic',
                title: 'TRM: Creativity Beyond Limits',
                cardTitle: 'TRM: Creativity Beyond Limits',
                cardDesc: '2D animated promo for TRM PENS',
                desc: 'A 2D animated promotional video introducing the Multimedia Engineering Technology (TRM) study program at PENS through engaging storytelling for prospective students.',
                story: 'Follows Zoey, a high school student unsure about choosing a major during a campus expo. Through Kay, a TRM student, Zoey explores coursework, lab facilities, program strengths, and career opportunities in an approachable 2D animated format.'
            },
            id: {
                tag: '2D Animation & Motion',
                meta: '2025 \u2022 2D Animation / Motion Graphic',
                title: 'TRM: Kreativitas Melesat Tanpa Batas',
                cardTitle: 'TRM: Kreativitas Melesat Tanpa Batas',
                cardDesc: 'Animasi 2D promosi untuk TRM PENS',
                desc: 'Video animasi 2D yang memperkenalkan Program Studi Teknologi Rekayasa Multimedia (TRM) PENS melalui storytelling visual yang menarik dan informatif bagi calon mahasiswa.',
                story: 'Proyek ini mengangkat kisah Zoey, seorang siswa SMA yang masih bingung menentukan pilihan jurusan saat mengunjungi Expo Kampus. Melalui Kay, seorang mahasiswa TRM, Zoey diajak mengenal aktivitas perkuliahan, fasilitas laboratorium, keunggulan prodi, hingga peluang karier lulusannya.'
            }
        },
        'qin-shi-huang': {
            en: {
                tag: 'Projection Mapping',
                meta: '2025 \u2022 Projection Mapping / Visual Storytelling',
                title: 'Projection Mapping \u2014 Qin Shi Huang: Between Glory and Ruin',
                cardTitle: 'Qin Shi Huang: Between Glory and Ruin',
                cardDesc: 'Historical projection mapping & storytelling',
                desc: 'A projection mapping piece recounting Qin Shi Huang\'s unification of China, highlighting both imperial grandeur and the darker side of ambition.',
                story: 'Rooted in historical research from the Warring States period and Ying Zheng\'s rise to the unification of six kingdoms in 221 BCE. Structured using a Three-Act framework across five visual scenes.'
            },
            id: {
                tag: 'Projection Mapping',
                meta: '2025 \u2022 Projection Mapping / Visual Storytelling',
                title: 'Projection Mapping - Qin Shi Huang: Between Glory and Ruin',
                cardTitle: 'Qin Shi Huang: Between Glory and Ruin',
                cardDesc: 'Projection mapping & storytelling sejarah',
                desc: 'Sebuah karya projection mapping yang mengangkat perjalanan Qin Shi Huang dalam menyatukan Tiongkok, menampilkan kejayaan pembangunan kekaisaran sekaligus sisi gelap ambisi dan kekuasaannya.',
                story: 'Berangkat dari riset sejarah mengenai Qin Shi Huang, mulai dari masa Warring States, kebangkitan Ying Zheng, hingga penyatuan enam kerajaan pada 221 SM. Narasi disusun menggunakan Three Act Structure dengan lima adegan utama.'
            }
        },
        'surabaya-2045': {
            en: {
                tag: 'AI Animation',
                meta: '2026 \u2022 Google Flow / AI Animation',
                title: 'Surabaya 2045: The Future Starts Today',
                cardTitle: 'Surabaya 2045: The Future Starts Today',
                cardDesc: 'AI-generated short animation via Google Flow',
                desc: 'A 40-second animated short following two characters, Gugubaya and Culapibi, as they journey from present-day Surabaya toward a futuristic 2045 cityscape.',
                story: 'Built around the theme that a city\'s future is shaped by today\'s choices. Developed across four narrative beats \u2014 urban environmental challenges, future reflection, time travel, and a greener Surabaya \u2014 generated and directed with Google Flow.'
            },
            id: {
                tag: 'AI Animation',
                meta: '2026 \u2022 Google Flow / AI Animation',
                title: 'Surabaya 2045: The Future Starts Today',
                cardTitle: 'Surabaya 2045: The Future Starts Today',
                cardDesc: 'Animasi pendek AI via Google Flow',
                desc: 'Animasi pendek berdurasi 40 detik yang menggambarkan perjalanan dua karakter, Gugubaya dan Culapibi, menjelajahi transformasi Surabaya masa kini menuju kota futuristik pada tahun 2045.',
                story: 'Mengangkat gagasan bahwa masa depan kota dibangun melalui pilihan hari ini. Dikembangkan melalui empat tahapan \u2014 permasalahan lingkungan perkotaan, refleksi masa depan, perjalanan waktu, hingga visualisasi Surabaya yang lebih hijau menggunakan Google Flow.'
            }
        },
        '3mt-mascot': {
            en: {
                tag: 'Character Design',
                meta: '2026 \u2022 Graphic Design / Mascot',
                title: '3MT Mascot Character Design',
                cardTitle: '3MT Mascot Character Design',
                cardDesc: 'Official mascot for TRM PENS',
                desc: 'Official mascot character design representing the visual identity and creative spirit of Multimedia Engineering Technology (TRM) PENS.',
                story: 'Crafted in a modern, expressive vector illustration style to visually embody TRM students as creative and adaptable multimedia technologists.'
            },
            id: {
                tag: 'Character Design',
                meta: '2026 \u2022 Graphic Design / Mascot',
                title: '3MT Mascot Character Design',
                cardTitle: '3MT Mascot Character Design',
                cardDesc: 'Maskot resmi untuk TRM PENS',
                desc: 'Perancangan karakter maskot resmi untuk merepresentasikan identitas visual dan semangat prodi Teknologi Rekayasa Multimedia PENS.',
                story: 'Desain maskot dikembangkan dengan gaya ilustrasi vektor modern yang ekspresif dan ramah, menjadi representasi visual mahasiswa TRM yang kreatif dan adaptif terhadap perkembangan teknologi multimedia.'
            }
        },
        'gdgoc-mascot': {
            en: {
                tag: 'Character Design',
                meta: '2026 \u2022 Graphic Design / Mascot',
                title: 'GDGoC Mascot Design \u2014 Kaina & Mai',
                cardTitle: 'GDGoC Mascot: Kaina & Mai',
                cardDesc: 'Official mascots for GDGoC',
                desc: 'Designed two official mascots \u2014 Kaina and Mai \u2014 for the visual identity and merchandise of Google Developer Groups on Campus (GDGoC).',
                story: 'Developed Kaina and Mai as approachable, modern faces of the campus developer community, built flexibly for social media graphics, sticker packs, enamel pins, and apparel.'
            },
            id: {
                tag: 'Character Design',
                meta: '2026 \u2022 Graphic Design / Mascot',
                title: 'GDGoC Mascot Design \u2014 Kaina & Mai',
                cardTitle: 'GDGoC Mascot: Kaina & Mai',
                cardDesc: 'Maskot resmi untuk GDGoC',
                desc: 'Perancangan dua karakter maskot resmi \u2014 Kaina dan Mai \u2014 untuk identitas visual dan merchandise komunitas Google Developer Groups on Campus (GDGoC).',
                story: 'Mengembangkan karakter Kaina dan Mai sebagai wajah komunitas GDGoC yang ramah, modern, dan dekat dengan kultur developer kampus untuk media sosial, sticker pack, pin, hingga merchandise.'
            }
        },
        '3mt-jacket': {
            en: {
                tag: 'Apparel Design',
                meta: '2026 \u2022 Graphic Design / Apparel',
                title: '3MT Official Jacket Design',
                cardTitle: '3MT Official Jacket Design',
                cardDesc: 'Official 3MT TRM merchandise',
                desc: 'Official cohort jacket and apparel identity design for TRM PENS featuring custom typography and embroidery placement.',
                story: 'Balanced wearable comfort with bold visual identity, aligning back graphics and chest emblem proportions carefully for real-world garment production.'
            },
            id: {
                tag: 'Apparel Design',
                meta: '2026 \u2022 Graphic Design / Apparel',
                title: '3MT Official Jacket Design',
                cardTitle: '3MT Official Jacket Design',
                cardDesc: 'Merchandise jaket resmi 3MT TRM',
                desc: 'Desain jaket angkatan dan identitas apparel resmi TRM PENS dengan eksplorasi tipografi dan tata letak bordir.',
                story: 'Mengembangkan konsep jaket angkatan yang memadukan kenyamanan fungsional dengan identitas visual yang tegas serta menyelaraskan komposisi grafis punggung dan detail dada agar proporsional saat diproduksi nyata.'
            }
        },
        'gdgoc-merch': {
            en: {
                tag: 'Apparel & Merch',
                meta: '2026 \u2022 Graphic Design / Merchandise',
                title: 'GDGoC Official Merchandise Suite',
                cardTitle: 'GDGoC Official Merchandise Suite',
                cardDesc: 'Jacket, t-shirt, pins & sticker pack',
                desc: 'Official merchandise suite for GDGoC (Google Developer Groups on Campus) spanning jacket, t-shirt, laptop sticker pack, and collectible enamel pins.',
                story: 'Curated an exclusive campus tech merchandise line blending Google\'s signature palette with modern developer aesthetics across apparel, stickers, and four pin variants.'
            },
            id: {
                tag: 'Apparel & Merch',
                meta: '2026 \u2022 Graphic Design / Merchandise',
                title: 'GDGoC Official Merchandise Suite',
                cardTitle: 'GDGoC Official Merchandise Suite',
                cardDesc: 'Jaket, kaos, pin & sticker pack',
                desc: 'Rangkaian desain merchandise resmi GDGoC (Google Developer Groups on Campus) meliputi jaket, kaos, sticker pack, dan varian pin koleksi.',
                story: 'Merancang lini merchandise eksklusif komunitas developer kampus dengan menyelaraskan palet warna khas Google dan estetika tech modern yang terdiri dari jaket resmi, kaos, sticker pack laptop, serta 4 varian pin enamel.'
            }
        },
        'gdgoc-carousel': {
            en: {
                tag: 'Social Media Carousel',
                meta: '2026 \u2022 Instagram Carousel / Promotion',
                title: 'GDGoC Merch Open Pre-Order Carousel',
                cardTitle: 'GDGoC Merch Pre-Order Carousel',
                cardDesc: '7-slide Instagram promotional carousel',
                desc: 'A 7-slide Instagram promotional carousel designed for GDGoC\'s official merchandise Open Pre-Order campaign.',
                story: 'Structured as a visual storytelling flow moving from an eye-catching hook, individual product showcases (jacket, t-shirt, pins, stickers), sizing and bundle pricing details, to a clear ordering CTA.'
            },
            id: {
                tag: 'Social Media Carousel',
                meta: '2026 \u2022 Instagram Carousel / Promotion',
                title: 'GDGoC Merch Open Pre-Order Carousel',
                cardTitle: 'GDGoC Merch Pre-Order Carousel',
                cardDesc: 'Carousel promosi Instagram 7 slide',
                desc: 'Desain carousel Instagram 7 slide untuk kampanye promosi pembukaan Pre-Order official merchandise GDGoC.',
                story: 'Disusun dengan alur storytelling carousel dari hook visual menarik, showcase produk (jaket, kaos, pin, sticker pack), detail ukuran & bundle harga, hingga call-to-action pemesanan.'
            }
        },
        'gdgoc-campaigns': {
            en: {
                tag: 'Campaign & Feed',
                meta: '2026 \u2022 Campaign & Information Design',
                title: 'GDGoC Campaigns & Get to Know Series',
                cardTitle: 'GDGoC Campaigns & GTK Series',
                cardDesc: 'Open Member & Get to Know feed series',
                desc: 'Open Member recruitment campaign visuals and the educational "Get to Know" social media feed series for Google Developer Groups on Campus.',
                story: 'Paired high-impact Open Member posters with a 5-slide educational micro-content series explaining roles, tech tracks, and community benefits.'
            },
            id: {
                tag: 'Campaign & Feed',
                meta: '2026 \u2022 Campaign & Information Design',
                title: 'GDGoC Campaigns & Get to Know Series',
                cardTitle: 'GDGoC Campaigns & GTK Series',
                cardDesc: 'Seri feed Open Member & Get to Know',
                desc: 'Materi publikasi rekrutmen Open Member dan serial feed edukatif \'Get to Know\' seputar komunitas Google Developer Groups on Campus.',
                story: 'Mengombinasikan poster kampanye Open Member yang menarik minat mahasiswa dengan serial micro-content \'Get to Know\' (GTK) 5 slide untuk memperkenalkan peran, ekosistem teknologi, dan manfaat bergabung di GDGoC.'
            }
        },
        '3mt-rpl': {
            en: {
                tag: 'Information Design',
                meta: '2026 \u2022 Poster & Information Design',
                title: '3MT RPL Publication & Informational Posters',
                cardTitle: '3MT RPL Publication & Posters',
                cardDesc: 'RPL program info flyers & posters',
                desc: 'Promotional visuals and admissions-flow infographics for the Recognition of Prior Learning (RPL) program at TRM PENS.',
                story: 'Balanced promotional visual appeal with clear academic selection step hierarchies so prospective applicants can scan key requirements effortlessly.'
            },
            id: {
                tag: 'Information Design',
                meta: '2026 \u2022 Poster & Information Design',
                title: '3MT RPL Publication & Informational Posters',
                cardTitle: '3MT RPL Publication & Posters',
                cardDesc: 'Poster & infografis program RPL',
                desc: 'Seri materi promosi dan infografis alur seleksi program Rekognisi Pembelajaran Lampau (RPL) TRM PENS.',
                story: 'Merancang publikasi visual yang memadukan daya tarik promosi dengan kejelasan informasi alur seleksi akademik melalui hierarki tipografi yang rapi agar mudah dipahami calon pendaftar.'
            }
        },
        '3mt-celebration': {
            en: {
                tag: 'Social Media Design',
                meta: '2026 \u2022 Graphic Design / Social Media',
                title: '3MT Social Media Celebration Posters',
                cardTitle: '3MT Social Media Celebration Posters',
                cardDesc: 'Commemorative & celebration feeds',
                desc: 'Digital greeting posters for national holidays, religious celebrations, and graduation ceremonies at 3MT PENS.',
                story: 'Explored tailored visual moods for each occasion \u2014 from dignified graduation aesthetics and national Pancasila Day reflection to serene Vesak compositions \u2014 while maintaining cohesive 3MT branding.'
            },
            id: {
                tag: 'Social Media Design',
                meta: '2026 \u2022 Graphic Design / Social Media',
                title: '3MT Social Media Celebration Posters',
                cardTitle: '3MT Social Media Celebration Posters',
                cardDesc: 'Poster ucapan & peringatan',
                desc: 'Rangkaian poster digital ucapan hari besar nasional, keagamaan, dan momen kelulusan wisuda 3MT PENS.',
                story: 'Mengeksplorasi gaya visual tematik untuk setiap momen peringatan penting \u2014 mulai dari nuansa formal Hari Wisuda, refleksi Hari Lahir Pancasila, hingga ketenangan Hari Raya Waisak \u2014 tetap dengan konsistensi branding 3MT.'
            }
        }
    };

    let currentLang = getInitialLang();

    function t(key, fallback) {
        const dict = UI_STRINGS[currentLang] || UI_STRINGS.en;
        if (Object.prototype.hasOwnProperty.call(dict, key)) return dict[key];
        if (Object.prototype.hasOwnProperty.call(UI_STRINGS.en, key)) return UI_STRINGS.en[key];
        return fallback !== undefined ? fallback : key;
    }

    function applyLanguage(lang) {
        currentLang = (lang === 'id') ? 'id' : 'en';
        document.documentElement.lang = currentLang;

        document.querySelectorAll('[data-i18n]').forEach(function (el) {
            const key = el.getAttribute('data-i18n');
            if (!key) return;
            const val = t(key);
            if (val !== key) {
                el.textContent = val;
            }
        });

        document.querySelectorAll('[data-i18n-html]').forEach(function (el) {
            const key = el.getAttribute('data-i18n-html');
            if (!key) return;
            const val = t(key);
            if (val !== key) {
                el.innerHTML = val;
            }
        });

        document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
            const key = el.getAttribute('data-i18n-placeholder');
            if (!key) return;
            const val = t(key);
            if (val !== key) {
                el.setAttribute('placeholder', val);
            }
        });

        document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
            const key = el.getAttribute('data-i18n-aria');
            if (!key) return;
            const val = t(key);
            if (val !== key) {
                el.setAttribute('aria-label', val);
            }
        });

        document.querySelectorAll('.gallery-item[data-gallery-id]').forEach(function (item) {
            const id = item.getAttribute('data-gallery-id');
            const entry = GALLERY_I18N[id] && GALLERY_I18N[id][currentLang];
            if (!entry) return;
            item.dataset.galleryTag = entry.tag;
            item.dataset.galleryMeta = entry.meta;
            item.dataset.galleryTitle = entry.title;
            item.dataset.galleryDesc = entry.desc;
            item.dataset.galleryStory = entry.story;

            const tagEl = item.querySelector('.gallery-tag');
            const titleEl = item.querySelector('.gallery-meta h3');
            const descEl = item.querySelector('.gallery-desc');
            if (tagEl) tagEl.textContent = entry.tag;
            if (titleEl) titleEl.textContent = entry.cardTitle;
            if (descEl) descEl.textContent = entry.cardDesc;
        });

        document.querySelectorAll('[data-copy-email]').forEach(function (btn) {
            if (!btn.classList.contains('is-copied')) {
                const copyLabel = t('btn.copy', 'Copy');
                btn.dataset.defaultLabel = copyLabel;
                btn.textContent = copyLabel;
            }
        });
    }

    function setLang(lang) {
        const next = (lang === 'id') ? 'id' : 'en';
        try {
            localStorage.setItem(LANG_KEY, next);
        } catch (e) {}
        applyLanguage(next);
        window.dispatchEvent(new CustomEvent('portfolio:langchange', { detail: { lang: next } }));
    }

    function toggleLang() {
        setLang(currentLang === 'en' ? 'id' : 'en');
    }

    applyLanguage(currentLang);

    window.PortfolioI18n = {
        getLang: function () { return currentLang; },
        setLang: setLang,
        toggleLang: toggleLang,
        t: t,
        applyLanguage: applyLanguage,
        UI_STRINGS: UI_STRINGS,
        GALLERY_I18N: GALLERY_I18N
    };
})();
