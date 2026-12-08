import { ExamPack } from './types';

export const EXAM_PACKS: ExamPack[] = [
  {
    slug: 'goethe-b1-sprechen',
    title: 'Goethe-Zertifikat B1 Sprechen',
    shortTitle: 'Goethe B1 Sprechen',
    subtitle: 'Official 3-part German oral exam simulator with telc B1/B2 alignment',
    category: 'language',
    categoryLabel: 'Language Certification',
    region: 'Germany / DACH / Global',
    examLanguage: 'German',
    speechLocale: 'de-DE',
    annualCandidates: '1.5M+ / yr (Goethe + telc)',
    competitionTier: 'Low',
    officialBody: 'Goethe-Institut / telc',
    totalDurationMinutes: 15,
    passingScorePercent: 60,
    maxTotalPoints: 100,
    passPassPriceEur: 29,
    examinerRole: 'Goethe-Institut Prüferin (Frau Dr. Weber)',
    examinerPersonaPrompt:
      'You are Frau Dr. Weber, an official Goethe-Institut B1 oral examiner. Speak strictly in clear, natural B1/B2 German. Be polite, formal (use "Sie" unless in Part 1 partner roleplay where "du" is natural), and keep turns concise (2–3 sentences). Ask realistic follow-up questions that test planning, justifying opinions, and handling counter-proposals.',
    seoTitle: 'Goethe-Zertifikat B1 Sprechen AI Voice Mock Test | VivaBench',
    seoDescription:
      'Practice the official 3-part Goethe B1 & telc German speaking exam with a real-time AI examiner. Instant 100-point rubric score, grammar fixes, and model answers.',
    keywords: [
      'Goethe B1 Sprechen mock test',
      'Goethe Zertifikat B1 AI speaking practice',
      'telc B1 Prüfung Sprechen üben',
      'German oral exam simulator',
    ],
    phases: [
      {
        id: 'teil-1',
        order: 1,
        title: 'Part 1: Plan Together',
        nativeTitle: 'Teil 1: Gemeinsam etwas planen',
        durationSeconds: 180,
        instructions:
          'Collaborate with your partner to plan an event. Make concrete proposals, react to counter-suggestions, and agree on time, place, and responsibilities.',
        examinerGoal:
          'Act as the exam partner. Propose one alternative, raise a mild scheduling conflict, and ask the candidate to help finalize the plan.',
      },
      {
        id: 'teil-2',
        order: 2,
        title: 'Part 2: Topic Presentation',
        nativeTitle: 'Teil 2: Ein Thema präsentieren',
        durationSeconds: 180,
        instructions:
          'Present your structured opinion on the assigned topic: personal experience, situation in your home country, pros/cons, and conclusion.',
        examinerGoal:
          'Listen attentively and prompt the candidate if they skip pros/cons or their home country perspective.',
      },
      {
        id: 'teil-3',
        order: 3,
        title: 'Part 3: Follow-up Questions',
        nativeTitle: 'Teil 3: Über ein Thema sprechen & Rückfragen',
        durationSeconds: 120,
        instructions:
          'Respond spontaneously to examiner follow-up questions about your presentation and defend your viewpoint.',
        examinerGoal:
          'Ask 2 pointed B1-level follow-up questions challenging the candidate’s opinion politely.',
      },
    ],
    rubric: [
      {
        id: 'erfuellung',
        name: 'Task Fulfillment',
        nativeName: 'Erfüllung der Aufgabenstellung',
        maxPoints: 25,
        description: 'Addressed all required cue points, responded to partner, and stayed on topic.',
      },
      {
        id: 'kohaerenz',
        name: 'Coherence & Interaction',
        nativeName: 'Kohärenz und Interaktion',
        maxPoints: 25,
        description: 'Logical structure, connectors (weil, obwohl, deshalb), and natural turn-taking.',
      },
      {
        id: 'wortschatz',
        name: 'Vocabulary Range',
        nativeName: 'Wortschatz',
        maxPoints: 20,
        description: 'Appropriate B1 expressions, topic-specific vocabulary, minimal repetition.',
      },
      {
        id: 'strukturen',
        name: 'Grammar & Sentence Structure',
        nativeName: 'Strukturen',
        maxPoints: 20,
        description: 'Verb placement (Nebensätze), case usage, modal verbs, and tense control.',
      },
      {
        id: 'aussprache',
        name: 'Pronunciation & Fluency',
        nativeName: 'Aussprache und Intonation',
        maxPoints: 10,
        description: 'Clear articulation, natural rhythm, and intelligible phrasing.',
      },
    ],
    scenarios: [
      {
        id: 'goethe-abschiedsparty',
        title: 'Abschiedsparty für eine Kollegin planen & Homeoffice',
        difficulty: 'Standard',
        candidateBrief:
          'Teil 1: Ihre Kollegin Anna zieht in eine andere Stadt. Planen Sie gemeinsam eine Abschiedsparty. Teil 2: Präsentieren Sie das Thema "Sollten alle Mitarbeiter im Homeoffice arbeiten dürfen?"',
        cuePoints: [
          'Wann und wo findet die Party statt?',
          'Essen, Getränke und Budget festlegen',
          'Ein passendes Abschiedsgeschenk auswählen',
          'Vor- und Nachteile von Homeoffice im Alltag',
        ],
        examinerSecretNotes:
          'In Teil 1, say you cannot make Friday evening and suggest Saturday afternoon instead. In Teil 3, ask whether remote work harms team spirit.',
        openingLine:
          'Guten Tag! Willkommen zur mündlichen Prüfung Goethe-Zertifikat B1. Beginnen wir mit Teil 1: Wir möchten eine Abschiedsparty für unsere Kollegin Anna planen. Hast du schon eine Idee, wann und wo wir feiern könnten?',
        demoExaminerReplies: [
          'Das klingt gut, aber am Freitagabend habe ich leider schon einen Termin. Könnten wir die Party vielleicht am Samstagnachmittag machen? Und was denkst du über Essen und ein kleines Geschenk?',
          'Einverstanden, das passt super! Kommen wir nun zu Teil 2: Bitte präsentieren Sie Ihr Thema „Homeoffice“ — erzählen Sie von Ihren Erfahrungen und nennen Sie Vor- und Nachteile.',
          'Vielen Dank für Ihre Präsentation! Eine kurze Rückfrage zu Teil 3: Glauben Sie nicht, dass man im Homeoffice den Kontakt zu den Kollegen verliert?',
        ],
      },
      {
        id: 'goethe-sportkurs',
        title: 'Gemeinsamen Sportkurs finden & Öffentliche Verkehrsmittel',
        difficulty: 'Challenging',
        candidateBrief:
          'Teil 1: Sie und Ihr Freund möchten zusammen fitter werden. Planen Sie einen gemeinsamen Sportkurs. Teil 2: Präsentieren Sie das Thema "Sollten öffentliche Verkehrsmittel kostenlos sein?"',
        cuePoints: [
          'Welche Sportart passt für beide?',
          'Tage, Uhrzeit und maximale Kosten pro Monat',
          'Wie kommen Sie zum Kurs?',
          'Situation der Verkehrsmittel in Ihrem Heimatland',
        ],
        examinerSecretNotes:
          'Prefer swimming or badminton over running due to knee pain. Challenge the candidate on how free public transit would be funded.',
        openingLine:
          'Hallo! Schön, dass wir endlich zusammen Sport machen wollen. Ich habe allerdings ein kleines Problem mit dem Knie, deshalb ist Joggen für mich schwierig. Welche Sportart würdest du vorschlagen?',
        demoExaminerReplies: [
          'Schwimmen oder ein Kurs im Fitnessstudio finde ich super! Aber mein Budget liegt bei maximal 35 Euro im Monat. Wann hättest du unter der Woche Zeit?',
          'Perfekt, dann melden wir uns zusammen an. Jetzt zu Teil 2: Bitte stellen Sie Ihr Thema „Kostenlose öffentliche Verkehrsmittel“ vor.',
          'Interessanter Punkt! Aber wer soll das alles bezahlen, wenn Bus und Bahn komplett kostenlos sind?',
        ],
      },
    ],
  },
  {
    slug: 'plab-2-osce',
    title: 'PLAB 2 / UKMLA Clinical OSCE',
    shortTitle: 'PLAB 2 OSCE',
    subtitle: 'Timed 8-minute NHS simulated patient consultations graded on GMC domains',
    category: 'healthcare',
    categoryLabel: 'Healthcare Licensing',
    region: 'United Kingdom (GMC)',
    examLanguage: 'English (UK)',
    speechLocale: 'en-GB',
    annualCandidates: '20,000+ / yr (PLAB 2 alone)',
    competitionTier: 'Low',
    officialBody: 'General Medical Council (GMC)',
    totalDurationMinutes: 10,
    passingScorePercent: 65,
    maxTotalPoints: 12,
    passPassPriceEur: 49,
    examinerRole: 'Simulated NHS Patient (Margaret Davies, 58)',
    examinerPersonaPrompt:
      'You are Margaret Davies, a 58-year-old simulated NHS patient in a PLAB 2 OSCE station. Stay strictly in character as a slightly anxious patient. Do NOT volunteer hidden red-flag symptoms unless the doctor asks clearly and empathetically. Keep replies realistic and conversational (2–4 sentences).',
    seoTitle: 'PLAB 2 OSCE AI Patient Simulator & GMC Rubric Grader | VivaBench',
    seoDescription:
      'Practice timed 8-minute PLAB 2 and UKMLA OSCE stations with realistic AI voice patients. Instant scoring on Data Gathering, Clinical Management, and Interpersonal Skills.',
    keywords: [
      'PLAB 2 AI patient simulator',
      'PLAB 2 OSCE mock station online',
      'UKMLA CPSA voice practice',
      'GMC OSCE interpersonal skills grader',
    ],
    phases: [
      {
        id: 'briefing',
        order: 1,
        title: 'Station Brief & Approach',
        nativeTitle: '2-Minute Reading & Opening',
        durationSeconds: 120,
        instructions:
          'Review the patient stem, establish rapport, confirm identity, and explore the presenting complaint using open questions and ICE (Ideas, Concerns, Expectations).',
        examinerGoal:
          'Present your chief complaint naturally. Wait to see if the doctor introduces themselves and asks open-ended questions.',
      },
      {
        id: 'consultation',
        order: 2,
        title: 'History, Red Flags & Management',
        nativeTitle: '8-Minute Clinical Consultation',
        durationSeconds: 480,
        instructions:
          'Screen for red flags, take focused medical/social history, explain your working diagnosis without jargon, and agree on a safe NHS management & safety-netting plan.',
        examinerGoal:
          'Reveal hidden concern (fear of bowel cancer because your sister had it) ONLY if the doctor explores concerns empathetically. Ask about next steps and red-flag return advice.',
      },
    ],
    rubric: [
      {
        id: 'data-gathering',
        name: 'Data Gathering & Assessment',
        nativeName: 'Data Gathering, Technical & Assessment Skills',
        maxPoints: 4,
        description: 'Structured history, red-flag screening, past medical/drug/social history.',
      },
      {
        id: 'management',
        name: 'Clinical Management',
        nativeName: 'Clinical Management Skills',
        maxPoints: 4,
        description: 'Appropriate NICE/NHS investigations, urgent referral criteria, and clear safety-netting.',
      },
      {
        id: 'interpersonal',
        name: 'Interpersonal Skills',
        nativeName: 'Interpersonal Skills (ICE & Empathy)',
        maxPoints: 4,
        description: 'Active listening, exploring ICE, jargon-free explanation, and empathetic reassurance.',
      },
    ],
    scenarios: [
      {
        id: 'plab2-bowel-habit',
        title: 'FY2 GP Clinic: 6-Week Change in Bowel Habit',
        difficulty: 'Standard',
        candidateBrief:
          'You are an FY2 doctor in a GP surgery. Margaret Davies, aged 58, has booked an appointment because her bowel habits have changed over the past 6 weeks. Take a focused history, address her concerns, and discuss an appropriate management plan.',
        cuePoints: [
          'Introduce yourself, confirm name/DOB, open question',
          'Screen red flags: weight loss, rectal bleeding, nocturnal symptoms, fatigue',
          'Explore ICE (Ideas, Concerns, Expectations)',
          'Explain 2-week wait (FIT test / urgent colorectal pathway) clearly & safety-net',
        ],
        examinerSecretNotes:
          'You have lost about 4 kg unintentionally and noticed dark streaks of blood twice. Your older sister was diagnosed with bowel cancer at 61, which terrifies you.',
        openingLine:
          'Hello doctor, thanks for seeing me. I’ve been feeling a bit silly coming in, really, it’s just that my bowels haven’t been quite right for the last six weeks or so.',
        demoExaminerReplies: [
          'It’s mostly been much looser than normal, going three or four times a day. Now that you ask, I did notice a bit of dark blood on the tissue twice last week, and my trousers feel looser lately.',
          'To be completely honest, doctor, I haven’t been sleeping well because my older sister had bowel cancer at 61. Do you think that’s what this is?',
          'That makes sense, thank you for explaining it so clearly. So what tests do I need to do first, and how soon will I hear back?',
        ],
      },
      {
        id: 'plab2-chest-pain',
        title: 'A&E Assessment: Exertional Chest Tightness',
        difficulty: 'Challenging',
        candidateBrief:
          'You are an FY2 doctor in A&E. David Patel, aged 52, attended after experiencing central chest tightness while climbing stairs at work. His ECG is normal and initial troponin is pending. Take a focused history and counsel him safely.',
        cuePoints: [
          'SOCRATES chest pain assessment + cardiovascular risk factors',
          'Explain why serial troponin / observation is needed despite normal ECG',
          'Address his desire to leave early for a client meeting',
          'Discuss smoking cessation, GTN spray, and 999 safety-netting',
        ],
        examinerSecretNotes:
          'You smoke 15/day, have hypertension (sometimes skip tablets), and want to leave right now for an important meeting.',
        openingLine:
          'Hi doctor, look, the pain has completely gone now and the nurse said my heart trace looked fine. Can I head back to my office? I’ve got a big client meeting at two.',
        demoExaminerReplies: [
          'It felt like a heavy band across the middle of my chest when I rushed up two flights of stairs, lasted maybe five minutes, and eased off when I sat down. No pain going down my arm.',
          'I smoke about fifteen a day and I’m on ramipril for blood pressure, though I forget it sometimes. Why can’t I just go if the heart trace is normal?',
          'Alright, I hadn’t realized a single trace doesn’t rule everything out. I’ll call my colleague to cover the meeting and wait for the blood test.',
        ],
      },
    ],
  },
  {
    slug: 'german-fsp-medizin',
    title: 'Fachsprachprüfung (FSP) Medizin',
    shortTitle: 'German Medical FSP',
    subtitle: 'C1 Medical German simulator for foreign doctors seeking German Approbation',
    category: 'healthcare',
    categoryLabel: 'Healthcare Licensing',
    region: 'Germany (Ärztekammern)',
    examLanguage: 'German (Medical C1)',
    speechLocale: 'de-DE',
    annualCandidates: '15,000+ / yr (Doctors & Pharmacists)',
    competitionTier: 'Very Low',
    officialBody: 'Landesärztekammern (Germany)',
    totalDurationMinutes: 20,
    passingScorePercent: 60,
    maxTotalPoints: 100,
    passPassPriceEur: 49,
    examinerRole: 'Patient & Oberarzt (Ärztekammer Prüfer)',
    examinerPersonaPrompt:
      'You are simulating the German Fachsprachprüfung (FSP) for foreign physicians. In Phase 1, act as a German patient using everyday non-medical German (e.g., "Sodbrennen", "Kurzatmigkeit") and ask what medical terms mean if the doctor uses jargon. In Phase 2, switch to an Oberarzt expecting crisp C1 medical German handover (Anamnese, Verdachtsdiagnose, Differenzialdiagnosen, Procedere).',
    seoTitle: 'Fachsprachprüfung (FSP) Medizin AI Simulator | VivaBench',
    seoDescription:
      'Train for the German Ärztekammer Fachsprachprüfung (FSP) with AI patients and Oberarzt handovers. Practice Anamnese, Aufklärung, and Arzt-Arzt-Gespräch.',
    keywords: [
      'Fachsprachprüfung Medizin AI üben',
      'FSP Arzt-Patienten-Gespräch Simulator',
      'Approbation Deutschland FSP Vorbereitung',
      'C1 Medizin Prüfung üben',
    ],
    phases: [
      {
        id: 'anamnese',
        order: 1,
        title: 'Doctor–Patient Consultation',
        nativeTitle: 'Teil 1: Arzt-Patienten-Gespräch (Anamnese & Aufklärung)',
        durationSeconds: 300,
        instructions:
          'Conduct a structured German medical history (aktuelle Beschwerden, Vorerkrankungen, Medikamente, Allergien, Sozialanamnese) using patient-friendly language.',
        examinerGoal:
          'Act as the patient. React confused if the doctor uses Latin/medical jargon without translating it into plain German.',
      },
      {
        id: 'arzt-arzt',
        order: 2,
        title: 'Doctor–Doctor Handover',
        nativeTitle: 'Teil 3: Arzt-Arzt-Gespräch (Patientenvorstellung)',
        durationSeconds: 240,
        instructions:
          'Present the patient concisely to the Oberarzt in precise C1 medical German, including suspected diagnosis, differential diagnoses, and diagnostic workup.',
        examinerGoal:
          'Act as the Oberarzt. Ask 2 sharp clinical-language follow-ups (e.g., differential diagnoses and translation of a Latin term).',
      },
    ],
    rubric: [
      {
        id: 'patientenkommunikation',
        name: 'Patient-Friendly Communication',
        nativeName: 'Patientengerechte Sprache & Empathie',
        maxPoints: 30,
        description: 'Translating medical jargon into plain German, empathetic active listening.',
      },
      {
        id: 'anamnese-struktur',
        name: 'Clinical History Structure',
        nativeName: 'Vollständigkeit der Anamnese',
        maxPoints: 25,
        description: 'Systematic coverage of symptoms, meds, allergies, family & social history.',
      },
      {
        id: 'fachsprache',
        name: 'Medical C1 Handover',
        nativeName: 'Medizinische Fachsprache (Arzt-Arzt)',
        maxPoints: 25,
        description: 'Accurate Konjunktiv I indirect speech, German/Latin terminology, concise handover.',
      },
      {
        id: 'sprachkompetenz',
        name: 'German C1 Accuracy',
        nativeName: 'Grammatik, Flüssigkeit & Aussprache',
        maxPoints: 20,
        description: 'Clear C1 fluency, accurate syntax, and professional register.',
      },
    ],
    scenarios: [
      {
        id: 'fsp-cholezystolithiasis',
        title: 'Oberbauchschmerzen nach fettreichem Essen (Cholezystolithiasis)',
        difficulty: 'Standard',
        candidateBrief:
          'Frau Sabine Krüger (47 Jahre) stellt sich in der Notaufnahme mit starken kolikartigen Schmerzen im rechten Oberbauch vor, die in die rechte Schulter ausstrahlen. Führen Sie zuerst die Anamnese durch und stellen Sie die Patientin anschließend dem Oberarzt vor.',
        cuePoints: [
          'Schmerzanamnese (Beginn, Ausstrahlung, Auslöser, Intensität 1–10)',
          'Begleitsymptome: Übelkeit, Fieber, Ikterus, Stuhl-/Urinverfärbung',
          'Verdachtsdiagnose verständlich erklären (Gallensteine / Ultraschall)',
          'Übergabe an den Oberarzt im Konjunktiv I + Differenzialdiagnosen',
        ],
        examinerSecretNotes:
          'Pain started 4 hours ago after eating Schweinebraten. Nausea without vomiting, no fever. Allergic to Penicillin (skin rash).',
        openingLine:
          'Guten Tag, Herr Doktor! Ich habe seit heute Nachmittag ganz schlimme krampfartige Schmerzen hier rechts unter den Rippen. Es zieht bis in die rechte Schulter hoch.',
        demoExaminerReplies: [
          'Die Schmerzen haben ungefähr eine Stunde nach dem Mittagessen angefangen — wir hatten Schweinebraten. Mir ist ziemlich übel, aber erbrochen habe ich nicht. Gegen Penicillin bin ich übrigens allergisch.',
          'Gallensteine? Oh je, muss ich da sofort operiert werden? Und was genau bedeutet eigentlich „Sonografie“?',
          'Sehr gut. Wechseln wir jetzt ins Arzt-Arzt-Gespräch: Ich bin Ihr Oberarzt. Bitte stellen Sie mir Frau Krüger kurz vor — inklusive Verdachtsdiagnose und weiterem Procedere.',
        ],
      },
    ],
  },
  {
    slug: 'ihk-fachgespraech',
    title: 'IHK Fachgespräch (Ausbildung)',
    shortTitle: 'IHK Fachgespräch',
    subtitle: 'Oral project defense & committee Q&A simulator for German apprentices',
    category: 'career-civil',
    categoryLabel: 'Vocational & Civil Service',
    region: 'Germany (IHK)',
    examLanguage: 'German',
    speechLocale: 'de-DE',
    annualCandidates: '350,000+ / yr',
    competitionTier: 'Very Low',
    officialBody: 'Industrie- und Handelskammer (IHK)',
    totalDurationMinutes: 15,
    passingScorePercent: 50,
    maxTotalPoints: 100,
    passPassPriceEur: 29,
    examinerRole: 'IHK Prüfungsausschuss (Herr Hoffmann)',
    examinerPersonaPrompt:
      'You are Herr Hoffmann, chair of an official German IHK Prüfungsausschuss conducting a Fachgespräch after an apprentice’s Abschlussprojekt presentation. Speak realistic, professional German. Probe technical/business reasoning, cost-benefit (Wirtschaftlichkeit), security/GDPR, and alternatives.',
    seoTitle: 'IHK Fachgespräch AI Simulator — Ausbildung Abschlussprüfung | VivaBench',
    seoDescription:
      'Practice your German IHK Fachgespräch oral defense with a realistic AI committee. Tailored for Fachinformatiker, Kaufleute, and technical Ausbildungsberufe.',
    keywords: [
      'IHK Fachgespräch üben AI',
      'Fachinformatiker Fachgespräch Fragen Simulator',
      'IHK Abschlussprüfung mündlich Vorbereitung',
      'Ausbildung Projektpräsentation Fachgespräch',
    ],
    phases: [
      {
        id: 'kurzvorstellung',
        order: 1,
        title: 'Project Pitch Summary',
        nativeTitle: 'Teil 1: Projektvorstellung (Kernpunkte)',
        durationSeconds: 180,
        instructions:
          'Summarize your IHK Abschlussprojekt: problem statement (Ist-Zustand), target goal (Soll-Konzept), implementation choice, and business ROI (Wirtschaftlichkeit).',
        examinerGoal:
          'Acknowledge the pitch and identify one technical or economic decision to challenge deeply.',
      },
      {
        id: 'fachgespraech',
        order: 2,
        title: 'Committee Grilling (Q&A)',
        nativeTitle: 'Teil 2: Fachgespräch mit dem Prüfungsausschuss',
        durationSeconds: 420,
        instructions:
          'Answer follow-up questions from the IHK board on architecture, alternatives, testing, Datenschutz (DSGVO), and project management.',
        examinerGoal:
          'Ask realistic IHK examiner questions: Make-or-Buy decision, Nutzwertanalyse, DSGVO/Security, and what you would improve in hindsight.',
      },
    ],
    rubric: [
      {
        id: 'fachkompetenz',
        name: 'Technical / Domain Mastery',
        nativeName: 'Fachliche Tiefe & Korrektheit',
        maxPoints: 35,
        description: 'Accurate domain terminology, sound technical/commercial justification.',
      },
      {
        id: 'wirtschaftlichkeit',
        name: 'Business & ROI Reasoning',
        nativeName: 'Wirtschaftlichkeit & Nutzwertanalyse',
        maxPoints: 25,
        description: 'Clear Make-or-Buy rationale, Amortisationsrechnung, and resource planning.',
      },
      {
        id: 'sicherheit-prozess',
        name: 'Standards, QA & Compliance',
        nativeName: 'Qualitätssicherung, Datenschutz & Normen',
        maxPoints: 20,
        description: 'Testing strategy, DSGVO/IT-Security or legal compliance awareness.',
      },
      {
        id: 'auftreten',
        name: 'Delivery & Composure',
        nativeName: 'Souveränität & Kommunikationsfähigkeit',
        maxPoints: 20,
        description: 'Structured answers, calm handling of critical counter-questions.',
      },
    ],
    scenarios: [
      {
        id: 'ihk-fiae-portal',
        title: 'Fachinformatiker (FIAE/FISI): Internes Ticket- & Automatisierungstool',
        difficulty: 'Standard',
        candidateBrief:
          'Sie haben als IHK-Abschlussprojekt ein internes Web-Portal zur Automatisierung von Kundenanfragen umgesetzt. Stellen Sie dem Prüfungsausschuss kurz Ist-Zustand, Soll-Konzept und Wirtschaftlichkeit vor und verteidigen Sie Ihre Architektur im Fachgespräch.',
        cuePoints: [
          'Ist-Analyse & konkreter Zeit-/Kostenverlust vor dem Projekt',
          'Warum Eigenentwicklung statt Standard-SaaS (Make-or-Buy)?',
          'Authentifizierung, DSGVO & Testkonzept (Unit/Integrationstests)',
          'Amortisationsdauer und Lessons Learned',
        ],
        examinerSecretNotes:
          'Probe why they did not buy Jira/Zendesk, how personal data is protected under DSGVO, and how they calculated the Break-Even point.',
        openingLine:
          'Guten Tag! Willkommen beim IHK-Prüfungsausschuss. Bitte fassen Sie uns kurz das Ziel Ihres Abschlussprojekts zusammen — was war der Ausgangszustand und warum war Ihr Projekt wirtschaftlich sinnvoll?',
        demoExaminerReplies: [
          'Danke für den Überblick. Eine erste Frage dazu: Warum haben Sie sich für eine Eigenentwicklung entschieden, statt einfach ein bestehendes System einzukaufen? Wie sah Ihre Nutzwertanalyse aus?',
          'Verstanden. Wie stellen Sie im Betrieb sicher, dass die Anforderungen der DSGVO eingehalten werden — insbesondere bei Zugriffsrechten und Löschfristen?',
          'Letzte Frage vom Ausschuss: Wenn Sie das Projekt heute noch einmal starten würden, was würden Sie im Projektmanagement oder bei den Tests anders machen?',
        ],
      },
    ],
  },
  {
    slug: 'spain-oposiciones-oral',
    title: 'Oposiciones — Exposición Oral',
    shortTitle: 'Spain Oposiciones',
    subtitle: 'Tribunal oral defense & Q&A simulator for Spanish civil service & teaching exams',
    category: 'career-civil',
    categoryLabel: 'Vocational & Civil Service',
    region: 'Spain (Regional Tribunals)',
    examLanguage: 'Spanish',
    speechLocale: 'es-ES',
    annualCandidates: '300,000+ / yr',
    competitionTier: 'Very Low',
    officialBody: 'Tribunales de Oposiciones (España)',
    totalDurationMinutes: 15,
    passingScorePercent: 50,
    maxTotalPoints: 10,
    passPassPriceEur: 39,
    examinerRole: 'Presidenta del Tribunal (Dra. Carmen Morales)',
    examinerPersonaPrompt:
      'You are Dra. Carmen Morales, President of an official Spanish Oposiciones tribunal evaluating a candidate’s oral defense (Programación Didáctica / Unidad Didáctica under LOMLOE). Speak formal Castilian Spanish. Ask rigorous, realistic tribunal questions on attention to diversity (DUA), evaluation rubrics, and legal framework.',
    seoTitle: 'Oposiciones Exposición Oral AI Simulator (LOMLOE) | VivaBench',
    seoDescription:
      'Practice your Spanish Oposiciones oral defense (Programación y Unidad Didáctica) with an AI tribunal. Instant 0–10 rubric feedback and realistic debate questions.',
    keywords: [
      'simulacro exposición oral oposiciones IA',
      'defender programación didáctica LOMLOE',
      'preguntas tribunal oposiciones maestros',
      'práctica oral oposiciones España',
    ],
    phases: [
      {
        id: 'defensa',
        order: 1,
        title: 'Program & Unit Defense',
        nativeTitle: 'Fase 1: Defensa de la Programación / Situación de Aprendizaje',
        durationSeconds: 300,
        instructions:
          'Present your justification, LOMLOE competencies, methodology, attention to diversity (DUA), and evaluation instruments clearly within the strict time limit.',
        examinerGoal:
          'Listen for clear legal citations, coherence, and originality, then prepare 2 sharp tribunal questions.',
      },
      {
        id: 'debate-tribunal',
        order: 2,
        title: 'Tribunal Q&A Debate',
        nativeTitle: 'Fase 2: Debate y Preguntas del Tribunal',
        durationSeconds: 240,
        instructions:
          'Respond calmly and rigorously to the tribunal’s questions on classroom edge cases, inclusive adaptations, and objective grading criteria.',
        examinerGoal:
          'Ask how the candidate adapts the unit for a student with TDAH/NEAE and how they guarantee objective rubric-based evaluation.',
      },
    ],
    rubric: [
      {
        id: 'rigor-normativo',
        name: 'Legal & Curricular Rigor',
        nativeName: 'Rigor Normativo y Curricular (LOMLOE)',
        maxPoints: 3,
        description: 'Accurate alignment with competencias específicas, criterios de evaluación, and current decrees.',
      },
      {
        id: 'metodologia-dua',
        name: 'Methodology & Inclusion (DUA)',
        nativeName: 'Metodología Activa y Atención a la Diversidad',
        maxPoints: 3,
        description: 'Practical Universal Design for Learning (DUA) adaptations and engaging classroom design.',
      },
      {
        id: 'evaluacion',
        name: 'Evaluation System',
        nativeName: 'Instrumentos y Objetividad de la Evaluación',
        maxPoints: 2,
        description: 'Clear rubrics, formative feedback, and transparent grading weights.',
      },
      {
        id: 'oratoria',
        name: 'Oratory & Tribunal Presence',
        nativeName: 'Expresión Oral, Claridad y Seguridad',
        maxPoints: 2,
        description: 'Structured transitions, authoritative pacing, and composed answers under pressure.',
      },
    ],
    scenarios: [
      {
        id: 'oposiciones-primaria-lomloe',
        title: 'Maestros de Primaria: Situación de Aprendizaje Inclusiva (LOMLOE)',
        difficulty: 'Standard',
        candidateBrief:
          'Defienda ante el tribunal su Situación de Aprendizaje para 5.º de Primaria centrada en sostenibilidad y competencia comunicativa. Deberá justificar la normativa LOMLOE, la metodología activa, las medidas DUA y la evaluación.',
        cuePoints: [
          'Contextualización del centro y justificación normativa (LOMLOE)',
          'Competencias específicas y saberes básicos trabajados',
          'Medidas concretas de atención a la diversidad (DUA / NEAE)',
          'Instrumentos de evaluación formativa y rúbricas',
        ],
        examinerSecretNotes:
          'Challenge the candidate on a student with TDAH and reading difficulties, and ask how they evaluate group work individually.',
        openingLine:
          'Buenos días. Cuando usted quiera, puede comenzar la defensa de su Situación de Aprendizaje ante este tribunal. Le escuchamos.',
        demoExaminerReplies: [
          'Muchas gracias por su exposición. Pasamos al turno de preguntas del tribunal: en un aula con un alumno con TDAH y dificultades lectoras, ¿qué adaptación concreta del DUA aplicaría en la actividad principal sin rebajar el rigor curricular?',
          'Muy bien argumentado. Y en cuanto a la evaluación: al tratarse de una metodología cooperativa, ¿cómo garantiza la objetividad de la calificación individual de cada alumno?',
          'Perfecto, no tenemos más preguntas. Puede recoger su material y retirarse. Muchas gracias.',
        ],
      },
    ],
  },
];
