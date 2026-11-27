export type AssessorCategory = 'profieldocent' | 'bpv' | 'zelf';
export type ContextLocation = 'Stage (BPV)' | 'Profieldag';

export interface SubtaskItem {
  id: string;
  title: string;
}

export interface RubricCriterion {
  area: string;
  target: string;
}

export interface DatapuntTask {
  id: string;
  order: number;
  title: string;
  deadlineISO: string; // YYYY-MM-DD
  deadlineLabel: string;
  deadlineTime?: string;
  assessor: string;
  assessorCategory: AssessorCategory;
  context: ContextLocation;
  period: string;
  description: string;
  themes?: string[];
  prerequisiteNote?: string;
  isConditionalForB1K1: boolean;
  pageRef: number;
  instructionUrl?: string;
  instructionLabel?: string;
  instructionNote?: string;
  rubricCriteria: RubricCriterion[];
  subtasks: SubtaskItem[];
}

export const DATAPUNTEN_TASKS: DatapuntTask[] = [
  {
    id: 'dp-01-start-bpv',
    order: 1,
    title: 'Start op mijn BPV',
    deadlineISO: '2026-10-09',
    deadlineLabel: 'vr 9 okt 2026',
    assessor: 'Zelfevaluatie door de student',
    assessorCategory: 'zelf',
    context: 'Stage (BPV)',
    period: 'Periode 1 · Okt – Nov 2026',
    description:
      'Reflecteer op de start van je BPV-plaats aan de hand van de 5 fases van het spiraalmodel van Korthagen (minimaal 100 woorden per fase). In de week na de deadline doe je in kleine groepjes een intervisie van 45 minuten en lever je jouw aangevulde reflectie opnieuw in op Cumlaude.',
    isConditionalForB1K1: false,
    pageRef: 2,
    instructionUrl:
      '/assets/aistudio/Datapunt_Mijn_start_op_mijn_BPV_plaats__incl._rubric__c88b1dab.pdf',
    instructionLabel: 'Toetsinstructie & Rubric — Start op mijn BPV',
    rubricCriteria: [
      {
        area: 'Ontwerpen en voorbereiden',
        target:
          'Voorbereiding voldoet aan alle eisen en laat goede tot veel diepgang zien.',
      },
      {
        area: '(Ped)agogisch handelen',
        target:
          'Reflecteert op het zorgen voor een veilige, respectvolle en motiverende leeromgeving waarin ontwikkeling centraal staat.',
      },
      {
        area: 'Instrueren en Presenteren',
        target:
          'Kijkt kritisch als eerst naar het eigen handelen en naar de rol van de groep.',
      },
      {
        area: 'Evalueren en Verbeteren',
        target:
          'Verbeterpunten zijn specifiek, uitdagend en direct uitvoerbaar in de praktijk.',
      },
      {
        area: 'Deskundigheid vergroten',
        target:
          'Toont aan vanuit de reflectie het eigen handelen zichtbaar te kunnen veranderen en verbeteren.',
      },
    ],
    subtasks: [
      {
        id: 'dp-01-sub-1',
        title:
          'Fase 1 (Handelen/ervaren): situatie en doel beschrijven — minimaal 100 woorden',
      },
      {
        id: 'dp-01-sub-2',
        title:
          'Fase 2 (Terugblikken): beschrijven wat er gebeurde en wat je deed, dacht en voelde — minimaal 100 woorden',
      },
      {
        id: 'dp-01-sub-3',
        title:
          'Fase 3 (Bewust worden): uitleggen waarom het belangrijk is dat je dit doet — minimaal 100 woorden',
      },
      {
        id: 'dp-01-sub-4',
        title:
          'Fase 4 (Handelingsalternatieven): bedenken wat je anders kunt doen in de toekomst — minimaal 100 woorden',
      },
      {
        id: 'dp-01-sub-5',
        title:
          'Fase 5 (Uitproberen): concreet praktijkplan beschrijven (incl. hoe je dit gaat toetsen/oefenen) — minimaal 100 woorden',
      },
      {
        id: 'dp-01-sub-6',
        title: 'Zelfevaluatie controleren tegen de rubric en inleveren vóór de deadline',
      },
      {
        id: 'dp-01-sub-7',
        title:
          'Intervisie uitvoeren (45 min in groepje): reflectie toelichten, vragen beantwoorden en brainstormen',
      },
      {
        id: 'dp-01-sub-8',
        title:
          'Opgedane concrete alternatieven uit de intervisie invullen in het vak Intervisie',
      },
      {
        id: 'dp-01-sub-9',
        title: 'Aangevulde reflectie opnieuw inleveren op Cumlaude',
      },
    ],
  },
  {
    id: 'dp-02-organiseren-planning',
    order: 2,
    title: 'Organiseren als Buurtsportcoach (planning)',
    deadlineISO: '2026-11-06',
    deadlineLabel: 'vr 6 nov 2026',
    deadlineTime: '17:30 uur',
    assessor: 'Profieldocent',
    assessorCategory: 'profieldocent',
    context: 'Stage (BPV)',
    period: 'Periode 1 · Okt – Nov 2026',
    description:
      'Organiseer vanuit je stageplek een activiteit die minimaal 2 hoeken van de BOS-driehoek (Buurt, Onderwijs, Sport) verbindt en creëer draagvlak bij beide hoeken. In deze fase lever je een gedetailleerde planning op (Datum, Wat, Wie). Werk je met 2 stagiairs op hetzelfde adres, maak dan een duidelijke taakverdeling voor voorbereiding én uitvoering.',
    isConditionalForB1K1: false,
    pageRef: 2,
    instructionUrl:
      '/assets/aistudio/Instructie_datapunt_Organiseren_als_Buurtsportcoach__planning__incl._rubric__fe1efe8a.pdf',
    instructionLabel: 'Toetsinstructie & Rubric — Organiseren (Planning)',
    rubricCriteria: [
      {
        area: 'Organiseren & Coördineren',
        target:
          'De planning is compleet, heel gedetailleerd en specifiek; geen essentiële momenten ontbreken en elke taak is aan de juiste persoon (Wie) gekoppeld.',
      },
    ],
    subtasks: [
      {
        id: 'dp-02-sub-1',
        title:
          'Minimaal 2 hoeken van de BOS-driehoek (Buurt, Onderwijs, Sport) kiezen en activiteitidee bepalen',
      },
      {
        id: 'dp-02-sub-2',
        title:
          'Plan bespreken met je stagebegeleider (en bij duo-stage: exacte taakverdeling vastleggen)',
      },
      {
        id: 'dp-02-sub-3',
        title:
          'Alle mogelijke externe partners benoemen en contactmomenten inplannen om partner vast te leggen',
      },
      {
        id: 'dp-02-sub-4',
        title:
          'Tussentijdse afstemmings- en contactmomenten met betrokken partijen opnemen in de planning',
      },
      {
        id: 'dp-02-sub-5',
        title:
          'Alle voorbereidende taken tot aan de uitvoering uitwerken in het schema (Datum · Wat · Wie)',
      },
      {
        id: 'dp-02-sub-6',
        title:
          'Uitvoeringsdatum vastleggen ruim vóór 2 april 2027 (deadline draaiboek & rubric uitvoering)',
      },
      {
        id: 'dp-02-sub-7',
        title: 'Planning controleren op specificiteit en inleveren vóór 6 november 17:30 uur',
      },
    ],
  },
  {
    id: 'dp-03-defense-1',
    order: 3,
    title: 'Defense 1',
    deadlineISO: '2026-11-13',
    deadlineLabel: 'vr 13 nov 2026',
    deadlineTime: '17:30 uur',
    assessor: 'Profieldocent',
    assessorCategory: 'profieldocent',
    context: 'Profieldag',
    period: 'Periode 1 · Okt – Nov 2026',
    description:
      'Toon via een volledig, verzorgd document aan dat je specialist bent op de drie behandelde thema’s. Verplichte vormgeving: correct Nederlands, Arial grootte 10, automatische paginanummering en het logo van CIOS én stageorganisatie in de koptekst.',
    themes: [
      'Ontwikkeling van de Buurtsportcoach',
      'Doelgericht werken',
      'Spelontwikkeling',
    ],
    isConditionalForB1K1: false,
    pageRef: 3,
    instructionUrl: '/assets/aistudio/Instructie_defense_1_0c2ec01a.pdf',
    instructionLabel: 'Toetsinstructie & Rubric — Defense 1',
    rubricCriteria: [
      {
        area: 'Ontwerpen & Voorbereiden (Inleiding & Transfer 2)',
        target:
          'Volledige stagecontext met duidelijk weekbeeld en onderbouwde keuzes in werkvormen/materialen die volledig op stage toepasbaar zijn.',
      },
      {
        area: 'Deskundigheid vergroten (Mind-map & Samenvatting)',
        target:
          'Mind-map bevat min. 25 items met foto’s/video’s/hyperlinks; diepgaande vertaling naar praktijk en nauwkeurige vaktaal.',
      },
      {
        area: 'Persoonlijke ontwikkeling (Inleiding & Nawoord)',
        target:
          'Kritische reflectie op wat goed ging en beter kan + realistische, concreet uitvoerbare leerdoelen met stappenplan voor Defense 2.',
      },
      {
        area: 'Onderzoekend & informatievaardig (Leervragen & Transfer 2)',
        target:
          'Leervragen beantwoord met relevante bronnen en vertaalslag die de praktijksituatie aantoonbaar verbetert.',
      },
      {
        area: 'Generieke vaardigheden (Vormgeving & Transfer 1/Vlog)',
        target:
          'Correct Nederlands, juiste vaktaal, voldoet aan Arial 10 + logo’s en energieke, professionele communicatie in vlog/uitwerking.',
      },
    ],
    subtasks: [
      {
        id: 'dp-03-sub-1',
        title:
          'Vormgeving instellen: lettertype Arial 10, automatische paginanummering, CIOS-logo en stagelogo in koptekst',
      },
      {
        id: 'dp-03-sub-2',
        title:
          'Voorblad maken: naam product, eigen naam, naam profieldocent(en), datum en stageplek',
      },
      {
        id: 'dp-03-sub-3',
        title:
          'Inleiding schrijven: jezelf & stageplek voorstellen, stageweek & doelgroepen beschrijven + wat gaat goed/lastig + voorkennis',
      },
      {
        id: 'dp-03-sub-4',
        title: 'Automatische inhoudsopgave genereren via koppen in Word',
      },
      {
        id: 'dp-03-sub-5',
        title:
          'Mind-map maken met minimaal 25 items over alle 3 thema’s, verduidelijkt met eigen praktijkfoto’s/-filmpjes via hyperlinks',
      },
      {
        id: 'dp-03-sub-6',
        title:
          '3 leervragen (1 per thema) met min. 2 mind-map items uitwerken incl. werkwijze, bronvermelding en praktijkbewijs (foto/video)',
      },
      {
        id: 'dp-03-sub-7',
        title:
          'Samenvatting van ~1 pagina per thema schrijven (kern, toepassing in de praktijk en wat het heeft opgeleverd)',
      },
      {
        id: 'dp-03-sub-8',
        title:
          'Transfer 1 uitwerken voor alle 3 thema’s: hoe het zichtbaar is op stage en welke kansen liggen (interview/AVG-filmpje/vlog)',
      },
      {
        id: 'dp-03-sub-9',
        title:
          'Transfer 2 uitwerken: 1 thema kiezen en minimaal 2 verschillende praktijktoepassingen tonen (LVF, filmpjes, vlog, presentatie)',
      },
      {
        id: 'dp-03-sub-10',
        title:
          'Nawoord schrijven (terugblik, groei en concreet leerdoelen-stappenplan richting Defense 2) en inleveren vóór 13 nov 17:30 uur',
      },
    ],
  },
  {
    id: 'dp-04-lesgeven-elkaar',
    order: 4,
    title: 'Lesgeven aan elkaar',
    deadlineISO: '2026-11-13',
    deadlineLabel: 'vr 13 nov 2026',
    assessor: 'Profieldocent',
    assessorCategory: 'profieldocent',
    context: 'Profieldag',
    period: 'Periode 1 · Okt – Nov 2026',
    description:
      'Geef in de gymzaal een les van 25/30 minuten aan je eigen klas (+/- 9 deelnemers, 16–20 jaar, halve zaal) bestaande uit een introductiespel en een kern. De les is doelgericht, betekenisvol en laat motorisch leren duidelijk zien. Lever 1 week na je les het LVF, de evaluatie en je ontwikkelpunten in.',
    isConditionalForB1K1: false,
    pageRef: 3,
    instructionUrl:
      '/assets/aistudio/Instructie_Lesgeven_aan_elkaar_c0bd3d5e.pdf',
    instructionLabel: 'Toetsinstructie, LVF & Rubric — Lesgeven aan elkaar',
    rubricCriteria: [
      {
        area: 'Ontwerpen & Voorbereiden',
        target:
          'SMART/duidelijke leerdoelen, logische opbouw, differentiatie en zichtbare afstemming op doelstelling, spanningsveld en motorisch leren.',
      },
      {
        area: 'Didactisch handelen',
        target:
          'Stimuleert actief leren, manipuleert voor de groep, geeft gerichte feedback en differentieert bewust op basis van observaties.',
      },
      {
        area: 'Instrueren & Presenteren',
        target:
          'Zelfverzekerde, bondige en motiverende instructie met technisch correcte demonstraties, vraagstelling en feedback.',
      },
      {
        area: 'Organiseren & Coördineren',
        target:
          'Materialen en veiligheid geregeld, soepele overgangen, effectief tijdgebruik en flexibel anticiperen zonder tijdverlies.',
      },
      {
        area: 'Evalueren & Verbeteren',
        target:
          'Evaluatie met diepgang en kritische blik + minimaal 3 concrete ontwikkelpunten logisch ontstaan uit de evaluatie.',
      },
    ],
    subtasks: [
      {
        id: 'dp-04-sub-1',
        title:
          'LVF kop & beginsituatie invullen: activiteitengebied, betekenisgebied, SMART-doelstelling, groep/individu/lesgever & persoonlijk leerdoel',
      },
      {
        id: 'dp-04-sub-2',
        title:
          'LVF lesinhoud uitwerken (25/30 min: introductiespel + kern): organisatietekening, regels, manipulaties makkelijker/moeilijker, motorisch leren en aanwijzingen',
      },
      {
        id: 'dp-04-sub-3',
        title:
          'Les geven aan eigen klas (+/- 9 deelnemers, halve zaal) tijdens de profieldag',
      },
      {
        id: 'dp-04-sub-4',
        title:
          'Evaluatieformulier volledig invullen: "Liep het?", "Lukte het?", "Leerde het?", "Leefde het?" + ontvangen Tips en Tops',
      },
      {
        id: 'dp-04-sub-5',
        title:
          'Minimaal 3 (tot 5) concrete ontwikkelpunten uitschrijven op basis van feedback profieldocent en evaluatie',
      },
      {
        id: 'dp-04-sub-6',
        title:
          'LVF, uitgewerkte evaluatie en ontwikkelpunten 1 week na het geven van de les inleveren',
      },
    ],
  },
  {
    id: 'dp-05-bvb-1',
    order: 5,
    title: 'BVB 1',
    deadlineISO: '2026-12-11',
    deadlineLabel: 'vr 11 dec 2026',
    deadlineTime: '17:30 uur',
    assessor: 'Profieldocent',
    assessorCategory: 'profieldocent',
    context: 'Stage (BPV)',
    period: 'Periode 2 · Dec 2026',
    description:
      'Bereid op stage 2 verschillende betekenisvolle lessen voor en geef deze aan twee verschillende doelgroepen, waarin alles gekoppeld is aan zowel de doelstelling als het spanningsveld van betekenisvol bewegen. BVB 1 is een ontwikkelmoment richting BVB 2.',
    prerequisiteNote: 'Ontwikkelmoment richting BVB 2',
    isConditionalForB1K1: false,
    pageRef: 4,
    instructionUrl: '/assets/aistudio/Toetsinstructie_BVB_1_5fa66bff.pdf',
    instructionLabel: 'Toetsinstructie & Beoordelingsformulier — BVB 1',
    rubricCriteria: [
      {
        area: 'Ontwerpen & Voorbereiden',
        target:
          'Beide LVF’s volledig en zorgvuldig ingevuld; doelstellingen betekenisvol en verschillen tussen twee doelgroepen zichtbaar verwerkt.',
      },
      {
        area: 'Organiseren & Coördineren',
        target:
          'Duidelijke plattegrond waaruit blijkt dat materialen, veiligheid en hoge beweegintensiteit optimaal gewaarborgd zijn.',
      },
      {
        area: 'Didactisch handelen',
        target:
          'Voldoende manipulaties (bijv. via STORM) en goed uitgeschreven instructies & tips gekoppeld aan doelstelling en spanningsveld.',
      },
      {
        area: 'Evalueren & Verbeteren',
        target:
          'Gerichte, diepgaande evaluatie gekoppeld aan BvB en doelgroepen met concrete bijstellingen voor volgende lessen.',
      },
      {
        area: 'Deskundigheid vergroten',
        target:
          'Stuk over belang van betekenisvol bewegen in eigen woorden met praktijkkoppeling + volledig en kloppend overzicht van activiteiten-, deelgebieden en hoofdbetekenissen.',
      },
    ],
    subtasks: [
      {
        id: 'dp-05-sub-1',
        title:
          '2 verschillende doelgroepen op stage kiezen en 2 aparte lesvoorbereidingen (normale LVF) volledig invullen',
      },
      {
        id: 'dp-05-sub-2',
        title:
          'Per les duidelijke plattegrond (veiligheid & intensiteit) en manipulaties (met STORM) + instructies & tips koppelen aan doelstelling en spanningsveld',
      },
      {
        id: 'dp-05-sub-3',
        title: 'Beide betekenisvolle lessen geven aan de 2 verschillende doelgroepen op stage',
      },
      {
        id: 'dp-05-sub-4',
        title:
          'Evaluatie van beide lessen volledig en gericht invullen (koppeling BvB, doelgroepen en concrete bijstellingen)',
      },
      {
        id: 'dp-05-sub-5',
        title:
          'Stuk schrijven in eigen woorden over het belang van betekenisvol bewegen (met koppeling naar eigen praktijk)',
      },
      {
        id: 'dp-05-sub-6',
        title:
          'Volledig overzicht toevoegen van alle activiteitengebieden, betekenisgebieden (deelgebieden) en hoofdbetekenissen',
      },
      {
        id: 'dp-05-sub-7',
        title: 'Complete set (2 LVF’s, 2 evaluaties + stuk BvB) uiterlijk vrijdag 11 dec 17:30 uur inleveren',
      },
    ],
  },
  {
    id: 'dp-06-voor-tussen-naschools',
    order: 6,
    title: 'Voor-, tussen- en naschoolse activiteit',
    deadlineISO: '2026-12-18',
    deadlineLabel: 'vr 18 dec 2026',
    deadlineTime: '17:30 uur',
    assessor: 'BPV-begeleider (rubric) en profieldocent',
    assessorCategory: 'bpv',
    context: 'Stage (BPV)',
    period: 'Periode 2 · Dec 2026',
    description:
      'Individuele opdracht gekoppeld aan je stage: organiseer en voer een voor-, tussen- of naschoolse activiteit uit (+/- 30 min) op basis van vooraf uitgevoerd behoefteonderzoek bij de doelgroep. Let op: het overzicht vermeldt 18 december, de instructie-voorpagina vermeldt 13 november 17:30 uur (check de exacte inleverdatum bij je docent).',
    isConditionalForB1K1: false,
    pageRef: 4,
    instructionUrl:
      '/assets/aistudio/Instructie_datapunt_voor-_tussen-_en_naschoolse_activiteiten_55af231c.pdf',
    instructionLabel:
      'Toetsinstructie, LVF & Rubric — Voor-, tussen- en naschoolse activiteit',
    rubricCriteria: [
      {
        area: 'Ontwerpen & Voorbereiden (Stagebegeleider)',
        target:
          'Les is zo compleet dat een vervanger hem kan draaien; veel manipulaties voor beleving en speelt in op min. 50% (Goed) tot 75% (Expert) van de behoeftes.',
      },
      {
        area: 'Instrueren & Presenteren (Stagebegeleider)',
        target:
          'Instructie is kort, bondig en volledig; deelnemers snel aan het werk en student is de hele activiteit enthousiast.',
      },
      {
        area: 'Evalueren & Verbeteren (Profieldocent)',
        target:
          'Diepgaande, kritische evaluatie met concreet geformuleerde verbeterpunten en onderbouwde aanbevelingen.',
      },
      {
        area: 'Onderzoekend & Informatievaardig (Profieldocent)',
        target:
          'Onderzoeksmethode is zichtbaar en onderbouwd; opgehaalde resultaten zijn overzichtelijk weergegeven.',
      },
    ],
    subtasks: [
      {
        id: 'dp-06-sub-1',
        title:
          'Voorblad (Naam, Klas, Naam & Datum activiteit, Schooljaar) en automatische inhoudsopgave (Word-koppen) maken',
      },
      {
        id: 'dp-06-sub-2',
        title:
          'Doelgroep kiezen (bijv. groep 1/2, 3/4/5 of 6/7/8) en duidelijk onderbouwen waarom je deze groep kiest',
      },
      {
        id: 'dp-06-sub-3',
        title:
          'Behoefteonderzoek uitvoeren (vragenlijst of vragenderwijs/observatie): gebruikt middel toevoegen, keuze onderbouwen, resultaten opsommen en koppelen aan activiteit',
      },
      {
        id: 'dp-06-sub-4',
        title:
          'Volledig LVF invullen: beginsituatie & consequenties, lesinhoud (warming-up, kern, afsluiting), organisatietekening, regels, manipulaties en aanwijzingen',
      },
      {
        id: 'dp-06-sub-5',
        title:
          'Vóór de start: rubric voor de stagebegeleider uitprinten en aan je stagebegeleider geven (plus eventuele helpers duidelijke opdracht geven)',
      },
      {
        id: 'dp-06-sub-6',
        title:
          'Activiteit (+/- 30 min) uitvoeren en beeldmateriaal verzamelen als bewijslast dat jij dit hebt geregeld en uitgevoerd',
      },
      {
        id: 'dp-06-sub-7',
        title:
          'Evaluatie schrijven met antwoord op alle 9 vragen (o.a. bereikte behoeftes, aantallen wel/niet meegedaan, advies aan stageplek, eigen opbrengst)',
      },
      {
        id: 'dp-06-sub-8',
        title:
          'Gehele uitwerking (incl. bewijslast) én de ingevulde/ingescande rubric van de stagebegeleider inleveren',
      },
    ],
  },
  {
    id: 'dp-07-tussenbeoordeling-bpv',
    order: 7,
    title: 'Tussen beoordeling BPV',
    deadlineISO: '2026-12-18',
    deadlineLabel: 'vr 18 dec 2026',
    assessor: 'BPV-begeleider',
    assessorCategory: 'bpv',
    context: 'Stage (BPV)',
    period: 'Periode 2 · Dec 2026',
    description:
      'Lever een ingevulde en ondertekende tussenbeoordeling in over jouw functioneren op stage. Neem het format vooraf door met je stagebegeleider zodat deze het goed kan invullen. De verantwoordelijkheid ligt volledig bij jou als student.',
    prerequisiteNote:
      'Voorwaardelijk (voldoende vereist) om te mogen starten met B1K1-examen (lessenreeks)',
    isConditionalForB1K1: true,
    pageRef: 5,
    instructionNote:
      'Format wordt verstrekt voor overleg met je stagebegeleider (zie Overzicht Datapunten p. 5).',
    rubricCriteria: [
      {
        area: 'Functioneren op stage',
        target:
          'Beoordeling door de BPV-begeleider moet minimaal Voldoende zijn om te mogen starten met het B1K1-examen (lessenreeks).',
      },
    ],
    subtasks: [
      {
        id: 'dp-07-sub-1',
        title: 'Format tussenbeoordeling ophalen en vooraf doornemen met je stagebegeleider',
      },
      {
        id: 'dp-07-sub-2',
        title: 'Beoordelingsgesprek voeren op stage over jouw functioneren tot nu toe',
      },
      {
        id: 'dp-07-sub-3',
        title: 'Tussenbeoordeling volledig laten invullen en ondertekenen door BPV-begeleider',
      },
      {
        id: 'dp-07-sub-4',
        title: 'Ondertekende tussenbeoordeling inleveren vóór 18 dec 2026 (voldoende vereist voor B1K1)',
      },
    ],
  },
  {
    id: 'dp-08-defense-2',
    order: 8,
    title: 'Defense 2',
    deadlineISO: '2027-01-29',
    deadlineLabel: 'vr 29 jan 2027',
    assessor: 'Profieldocent',
    assessorCategory: 'profieldocent',
    context: 'Profieldag',
    period: 'Periode 3 · Jan – Feb 2027',
    description:
      'Verwerk Defense 2 in een professionele presentatie van maximaal 15 minuten (met ruimte voor vragen achteraf) op vrijdag 29 januari 2027. Op dezelfde dag lever je 4 bestanden in op Cumlaude: presentatiebestand, gefilmde presentatie, observatieformulier en volledig ingevuld werkboek.',
    themes: ['Testen en meten', 'Motivatie', 'Positief coachen'],
    isConditionalForB1K1: false,
    pageRef: 5,
    instructionUrl: '/assets/aistudio/Instructie_defense_2_fe7a6b74.pdf',
    instructionLabel: 'Toetsinstructie & Rubric — Defense 2',
    rubricCriteria: [
      {
        area: 'Ontwerpen & Voorbereiden',
        target:
          'Professionele presentatie die interactie uitlokt + compleet werkboek en voorbereidingen met veel diepgang.',
      },
      {
        area: '(Ped)agogisch handelen',
        target:
          'Toont aan motivatie op individueel niveau positief te kunnen beïnvloeden zonder negatief effect op anderen.',
      },
      {
        area: 'Deskundigheid vergroten',
        target:
          'Opgedane kennis eigen gemaakt en zowel in uitwerking als praktijk effectief toegepast.',
      },
      {
        area: 'Persoonlijke ontwikkeling',
        target:
          'Toont met duidelijke praktijkvoorbeelden specialist te zijn in de behandelde thema’s.',
      },
      {
        area: 'Onderzoekend & Informatievaardig',
        target:
          'Relevante bronnen vertaald naar eigen praktijk (aantoonbare verbetering) + data analyseren met onderbouwde aanbevelingen.',
      },
      {
        area: 'Generieke vaardigheden',
        target:
          'Correct Nederlands, correcte vaktaal en een enthousiaste, professionele manier van presenteren.',
      },
    ],
    subtasks: [
      {
        id: 'dp-08-sub-1',
        title: 'Werkboek van Defense 2 volledig invullen en uitwerken',
      },
      {
        id: 'dp-08-sub-2',
        title:
          'Presentatie maken — Deel 1 & 2: jezelf en stageplaats voorstellen (missie, visie, doelen) + compacte analyse van alle doelgroepen',
      },
      {
        id: 'dp-08-sub-3',
        title:
          'Presentatie maken — Deel 3: volledige en compacte samenvatting van Testen & meten, Motivatie en Positief coachen',
      },
      {
        id: 'dp-08-sub-4',
        title:
          'Presentatie maken — Transfer 1: 1 thema verdiepen met artikelen/onderzoeken/blogs (wat gaat goed, wat kan beter, aanbevelingen)',
      },
      {
        id: 'dp-08-sub-5',
        title:
          'Presentatie maken — Transfer 2: een ANDER thema kiezen en op min. 2 manieren in de praktijk tonen (foto’s, filmpjes, vlog, LVF’s)',
      },
      {
        id: 'dp-08-sub-6',
        title:
          'Presentatie oefenen (max. 15 min, praatkaartjes i.p.v. oplezen, oogcontact, interactie/energizer) en filmen tijdens uitvoering op 29 januari',
      },
      {
        id: 'dp-08-sub-7',
        title:
          'Observatieformulier over je gegeven presentatie laten invullen',
      },
      {
        id: 'dp-08-sub-8',
        title:
          'Alle 4 onderdelen dezelfde dag op Cumlaude inleveren: presentatiebestand, gefilmde presentatie, observatieformulier en ingevuld werkboek',
      },
    ],
  },
  {
    id: 'dp-09-bvb-2',
    order: 9,
    title: 'BVB 2',
    deadlineISO: '2027-02-26',
    deadlineLabel: 'vr 26 feb 2027',
    deadlineTime: '17:30 uur',
    assessor: 'Profieldocent',
    assessorCategory: 'profieldocent',
    context: 'Stage (BPV)',
    period: 'Periode 3 · Jan – Feb 2027',
    description:
      'Laat zien dat je de feedback van BVB 1 hebt omgezet in een betere uitwerking: bereid opnieuw 2 verschillende betekenisvolle lessen voor en geef deze aan twee verschillende doelgroepen. Had je voor het stuk over betekenisvol bewegen bij BVB 1 al een Goed, dan hoef je dat deel niet opnieuw in te leveren.',
    prerequisiteNote:
      'Voorwaardelijk (voldoende vereist) om te mogen starten met de uitvoering van B1K1',
    isConditionalForB1K1: true,
    pageRef: 6,
    instructionUrl: '/assets/aistudio/Toetsinstructie_BVB_2_6317a043.pdf',
    instructionLabel: 'Toetsinstructie & Beoordelingsformulier — BVB 2',
    rubricCriteria: [
      {
        area: 'Ontwerpen & Voorbereiden',
        target:
          'Beide LVF’s volledig en zorgvuldig; doelstellingen betekenisvol en verschillen tussen twee doelgroepen zichtbaar verwerkt.',
      },
      {
        area: 'Organiseren & Coördineren',
        target:
          'Duidelijke plattegrond waarin materialen, veiligheid en hoge intensiteit gewaarborgd zijn.',
      },
      {
        area: 'Didactisch handelen',
        target:
          'Voldoende manipulaties (via STORM) + instructies en tips die bijdragen aan doelstelling en spanningsveld.',
      },
      {
        area: 'Evalueren & Verbeteren',
        target:
          'Gerichte/diepgaande evaluatie gekoppeld aan BvB en doelgroepen met concrete bijstellingen.',
      },
      {
        area: 'Deskundigheid vergroten',
        target:
          'Stuk betekenisvol bewegen met praktijkkoppeling + volledig overzicht activiteiten-, deelgebieden en hoofdbetekenissen (vrijstelling bij Goed op BVB 1).',
      },
    ],
    subtasks: [
      {
        id: 'dp-09-sub-1',
        title:
          'Feedback van BVB 1 analyseren en verwerken in de opzet van je nieuwe lessen',
      },
      {
        id: 'dp-09-sub-2',
        title:
          '2 nieuwe lesvoorbereidingen (normale LVF) uitwerken voor 2 verschillende doelgroepen (incl. plattegrond, STORM-manipulaties, instructies en tips)',
      },
      {
        id: 'dp-09-sub-3',
        title: 'Beide betekenisvolle lessen geven aan de 2 verschillende doelgroepen op stage',
      },
      {
        id: 'dp-09-sub-4',
        title:
          'Evaluatie van beide lessen volledig invullen en koppelen aan BvB en doelgroepen',
      },
      {
        id: 'dp-09-sub-5',
        title:
          'Stuk over betekenisvol bewegen + overzicht activiteiten-/betekenisgebieden/hoofdbetekenissen aanleveren (overslaan als BVB 1 hiervoor Goed was)',
      },
      {
        id: 'dp-09-sub-6',
        title:
          'Alles uiterlijk vrijdag 26 februari 17:30 uur inleveren (minimaal voldoende vereist voor start uitvoering B1K1)',
      },
    ],
  },
  {
    id: 'dp-10-organiseren-uitvoering',
    order: 10,
    title: 'Organiseren als Buurtsportcoach (Uitvoering)',
    deadlineISO: '2027-04-02',
    deadlineLabel: 'vr 2 apr 2027',
    deadlineTime: '17:30 uur',
    assessor: 'BPV-begeleider',
    assessorCategory: 'bpv',
    context: 'Stage (BPV)',
    period: 'Periode 4 · Apr – Jun 2027',
    description:
      'Voer vanuit je stageplek het evenement/de activiteit uit die minimaal 2 hoeken van de BOS-driehoek verbindt. Lever een zeer compleet draaiboek in (incl. bijlagen met notulen & mailcontact) én een ingevulde en ondertekende rubric van je stagebegeleider (bij duo-stage voor iedere student apart).',
    isConditionalForB1K1: false,
    pageRef: 6,
    instructionUrl:
      '/assets/aistudio/Instructie_datapunt_Organiseren_als_Buurtsportcoach__uitvoering__incl._rubric___6bf2569e.pdf',
    instructionLabel:
      'Toetsinstructie, Draaiboek & Rubric — Organiseren (Uitvoering)',
    rubricCriteria: [
      {
        area: 'Ontwerpen & Voorbereiden',
        target: 'Kwaliteit draaiboek, planning maken en doelgroep grondig analyseren.',
      },
      {
        area: 'Samenwerken & Overleggen',
        target:
          'Afspraken maken en nakomen, goed afstemmen, professioneel communiceren en samenwerken.',
      },
      {
        area: 'Instrueren & Presenteren',
        target: 'Duidelijk uitleggen, passend communiceren en professioneel presenteren.',
      },
      {
        area: 'Evalueren & Verbeteren',
        target:
          'Actief feedback verzamelen, kritisch reflecteren, evalueren en concrete verbeterpunten formuleren.',
      },
      {
        area: 'Professionele houding',
        target:
          'Betrouwbaar handelen, verantwoordelijkheid nemen, zelfstandig werken en voorbeeldgedrag tonen (beginnend beroepsbeoefenaar).',
      },
    ],
    subtasks: [
      {
        id: 'dp-10-sub-1',
        title:
          'Draaiboek deel 1: Voorblad (namen, klas, titel, datum, schooljaar, thema), automatische inhoudsopgave (Word-koppen) en aanleiding',
      },
      {
        id: 'dp-10-sub-2',
        title:
          'Draaiboek deel 2: Doelgroepanalyse (motorisch, sociaal-affectief, cognitief, consequenties & knelpunten) en beschrijving activiteit (aantallen)',
      },
      {
        id: 'dp-10-sub-3',
        title:
          'Draaiboek deel 3: Projectgroep, SWOT-analyse (+ hoe je uitkomsten inzet) en duidelijke voorbereidende taakverdeling (Wat · Wie · Wanneer)',
      },
      {
        id: 'dp-10-sub-4',
        title:
          'Draaiboek deel 4: Analyse randvoorwaarden (adres, locatie, tijden) en SMART(I) doelstelling + subdoelstellingen',
      },
      {
        id: 'dp-10-sub-5',
        title:
          'Draaiboek deel 5: Communicatieplan, financiën/kostenplaatje (indien van toepassing), belangrijke contactgegevens (06’s, BHV, huisarts) en algemene regels',
      },
      {
        id: 'dp-10-sub-6',
        title:
          'Draaiboek deel 6: Uitvoerings-tijdschema met kleurcodering, wedstrijdschema’s & scoreverwerking, groepsindeling (gethematiseerd) en materialenlijsten',
      },
      {
        id: 'dp-10-sub-7',
        title:
          'Draaiboek deel 7: Spelbeschrijvingen (doel, regels, scheidsrechterskaart, manipulaties, veld), plattegrond(en), EHBO-plan (incl. ernstige ongevallen) en promotie/flyer',
      },
      {
        id: 'dp-10-sub-8',
        title:
          'Activiteit uitvoeren vanuit stageplek als verbinder tussen minimaal 2 BOS-hoeken',
      },
      {
        id: 'dp-10-sub-9',
        title:
          'Bijlagen toevoegen met alle communicatie: notulen van besprekingen en mailcontacten met betrokkenen',
      },
      {
        id: 'dp-10-sub-10',
        title:
          'Rubric laten invullen en ondertekenen door stagebegeleider (apart per student) en draaiboek + rubric inleveren vóór 2 april 17:30 uur',
      },
    ],
  },
  {
    id: 'dp-11-try-out',
    order: 11,
    title: 'Try-out',
    deadlineISO: '2027-04-09',
    deadlineLabel: 'vr 9 apr 2027',
    assessor: 'Profieldocent',
    assessorCategory: 'profieldocent',
    context: 'Profieldag',
    period: 'Periode 4 · Apr – Jun 2027',
    description:
      'Organiseer voor je eigen groep (doelgroep jongeren, max. 1 uur) een uitdagende, gethematiseerde activiteit op basis van een door de docent toegewezen betekenisgebied en organisatieschema. Zorg voor een geprint draaiboek vóór de start en lever binnen 1 week draaiboek (incl. evaluatie) en observatieformulier in op Cumlaude.',
    isConditionalForB1K1: false,
    pageRef: 7,
    instructionUrl: '/assets/aistudio/Toetsinstructie_Try-out_0a6dbd4c.pdf',
    instructionLabel: 'Toetsinstructie, Draaiboek & Rubric — Try-out',
    rubricCriteria: [
      {
        area: 'Ontwerpen & Voorbereiden',
        target:
          'Zeer overzichtelijk/professioneel draaiboek onderbouwd vanuit doelen & betekenisgebied; creatief gethematiseerd met risicoanalyse en alternatieven.',
      },
      {
        area: 'Instrueren & Presenteren',
        target:
          'Duidelijke, gethematiseerde en enthousiasmerende instructie met effectieve demonstraties en actieve begripscontrole door vragen.',
      },
      {
        area: 'Organiseren & Coördineren',
        target:
          'Voortdurend overzicht over rollen, tijd, materiaal en veiligheid; schakelt flexibel en anticipeert op knelpunten.',
      },
      {
        area: 'Evalueren & Verbeteren',
        target:
          'Kritische analyse van proces en resultaat op basis van feedback, observaties en ervaringen, vertaald naar concrete verbeteracties.',
      },
    ],
    subtasks: [
      {
        id: 'dp-11-sub-1',
        title:
          'Toegewezen betekenisgebied + organisatieschema koppelen aan een zelfgekozen uitdagend thema',
      },
      {
        id: 'dp-11-sub-2',
        title:
          'Draaiboek (voorblad, automatische inhoudsopgave, SMART(I) doelen, algemene regels) uitwerken',
      },
      {
        id: 'dp-11-sub-3',
        title:
          'Taakverdeling & tijdschema met kleurcodering uitwerken (incl. EHBO & schema bij ernstige ongevallen: Tijd · Wat · Wie)',
      },
      {
        id: 'dp-11-sub-4',
        title:
          'Wedstrijdschema’s & scoreverwerking (incl. gelijke eindstand), gethematiseerde teamindeling en algemene/onderdeel-materiaallijst maken',
      },
      {
        id: 'dp-11-sub-5',
        title:
          'Spelbeschrijvingen (doel, regels groot-naar-klein, scheidsrechterskaart, manipulaties, thematisering) en volledige plattegrond(en) toevoegen',
      },
      {
        id: 'dp-11-sub-6',
        title: 'Vóór de start van de activiteit het draaiboek uitgeprint meenemen naar locatie',
      },
      {
        id: 'dp-11-sub-7',
        title:
          'Activiteit (max. 1 uur) uitvoeren voor eigen groep; profieldocent vult observatieformulier in',
      },
      {
        id: 'dp-11-sub-8',
        title:
          'Evaluatie schrijven (proces & product, sterke/zwakke punten, concrete verbeterpunten + aantonen hoe evaluatie-informatie is verzameld)',
      },
      {
        id: 'dp-11-sub-9',
        title:
          'Binnen 1 week na de activiteit draaiboek (incl. evaluatie) én het observatieformulier inleveren op Cumlaude',
      },
    ],
  },
  {
    id: 'dp-12-defense-3',
    order: 12,
    title: 'Defense 3',
    deadlineISO: '2027-04-09',
    deadlineLabel: 'vr 9 apr 2027',
    deadlineTime: '17:30 uur',
    assessor: 'Profieldocent',
    assessorCategory: 'profieldocent',
    context: 'Profieldag',
    period: 'Periode 4 · Apr – Jun 2027',
    description:
      'Werk het volledige Defense 3-verslag uit (Arial 10, automatische paginanummering, CIOS- en stagelogo in koptekst) met verplichte 25-punts mind-map, 3 verdiepende leervragen, samenvattingen en 3 specifieke transfers (YouTube-vlog, brononderzoek en trend-LVF met AVG-proof foto’s).',
    themes: [
      'Groepsdynamica',
      'Omgaan met verschillen (gedrag)',
      'Gymspiratie / trends',
    ],
    isConditionalForB1K1: false,
    pageRef: 7,
    instructionUrl: '/assets/aistudio/Instructie_defense_3_04e33cb3.pdf',
    instructionLabel: 'Toetsinstructie & Rubric — Defense 3',
    rubricCriteria: [
      {
        area: 'Voorbereiden en Afstemmen',
        target:
          'LVF uit transfer is volledig en dusdanig uitgewerkt dat een vervanger hem makkelijk kan overnemen en inspeelt op onverwachte situaties.',
      },
      {
        area: 'Deskundigheid en professionaliteit ontwikkelen*',
        target:
          'Mind-map min. 25 items + beeldmateriaal; écht verdiepende leervragen met bronherkomst; complete samenvattingen met praktijkvoorbeelden & effect (*wordt gemiddeld: naast O altijd G nodig).',
      },
      {
        area: 'Onderzoekend en informatievaardig handelen',
        target:
          'Bron gebruikt en kern uitgelegd; overtuigende vertaalslag naar stage met diepgaande en kritische reflectie.',
      },
      {
        area: 'Persoonlijke ontwikkeling',
        target:
          'Kritisch nawoord op eigen handelen met sterk onderbouwde aanbevelingen en concrete vervolgstappen richting Defense 4.',
      },
      {
        area: 'Generieke vaardigheden',
        target:
          'Professioneel ogend werk in correct Nederlands met regelmatig en juist gebruik van vaktaal (Arial 10 + logo’s).',
      },
    ],
    subtasks: [
      {
        id: 'dp-12-sub-1',
        title:
          'Vormgeving & basis: Arial 10, automatische paginanummering, CIOS- en stagelogo in koptekst, voorblad, inleiding en automatische inhoudsopgave',
      },
      {
        id: 'dp-12-sub-2',
        title:
          'Mind-map maken met voorwaardelijk minimaal 25 items over de 3 thema’s en verduidelijken met passend beeldmateriaal',
      },
      {
        id: 'dp-12-sub-3',
        title:
          '3 verdiepende leervragen (1 per thema, niet direct uit de lessen te halen) beantwoorden incl. bronnen en foto/video uit praktijk',
      },
      {
        id: 'dp-12-sub-4',
        title:
          'Samenvatting van 1 pagina per thema in eigen woorden schrijven (kern, eigen werkwijze en koppeling naar effect in praktijk)',
      },
      {
        id: 'dp-12-sub-5',
        title:
          'Transfer 1 (Omgaan met verschillen - gedrag): vlog van 3–5 min maken (thema, belang, praktijkvoorbeelden AVG-proof, advies stageplek, toekomst) en als "verborgen" op YouTube zetten + link in verslag',
      },
      {
        id: 'dp-12-sub-6',
        title:
          'Transfer 2 (Groepsdynamica): artikel/onderzoek zoeken, link toevoegen, samenvatten in max. 250 woorden, toepassen op stage (foto/video/LVF) en 4 reflectievragen beantwoorden',
      },
      {
        id: 'dp-12-sub-7',
        title:
          'Transfer 3 (Gymspiratie / trends): trend toepassen op stage met normaal LVF-formulier, volledig ingevulde evaluatie en AVG-proof foto’s op een pagina eronder',
      },
      {
        id: 'dp-12-sub-8',
        title:
          'Nawoord schrijven met terugblik en concrete aanbevelingen/vervolgstappen voor Defense 4 en alles inleveren vóór 9 april 17:30 uur',
      },
    ],
  },
  {
    id: 'dp-13-eindbeoordeling-bpv',
    order: 13,
    title: 'Eindbeoordeling BPV',
    deadlineISO: '2027-06-18',
    deadlineLabel: 'vr 18 jun 2027',
    assessor: 'BPV-begeleider',
    assessorCategory: 'bpv',
    context: 'Stage (BPV)',
    period: 'Periode 4 · Apr – Jun 2027',
    description:
      'Lever een ingevulde en ondertekende eindbeoordeling in over jouw functioneren op stage. Neem het format vooraf door met je stagebegeleider zodat hij of zij dit goed kan invullen. De verantwoordelijkheid ligt volledig bij jou als student.',
    isConditionalForB1K1: false,
    pageRef: 8,
    instructionNote:
      'Format wordt verstrekt voor overleg met je stagebegeleider (zie Overzicht Datapunten p. 8).',
    rubricCriteria: [
      {
        area: 'Eindfunctioneren op BPV',
        target:
          'Volledig ingevuld en ondertekend eindbeoordelingsformulier door de BPV-begeleider over het functioneren op stage.',
      },
    ],
    subtasks: [
      {
        id: 'dp-13-sub-1',
        title: 'Format eindbeoordeling ophalen en vooraf doornemen met de stagebegeleider',
      },
      {
        id: 'dp-13-sub-2',
        title: 'Eindgesprek voeren op stage over ontwikkeling en functioneren',
      },
      {
        id: 'dp-13-sub-3',
        title: 'Eindbeoordeling laten invullen en ondertekenen door BPV-begeleider',
      },
      {
        id: 'dp-13-sub-4',
        title: 'Ondertekende eindbeoordeling uiterlijk 18 juni 2027 inleveren',
      },
    ],
  },
  {
    id: 'dp-14-defense-4',
    order: 14,
    title: 'Defense 4',
    deadlineISO: '2027-06-25',
    deadlineLabel: 'vr 25 jun 2027',
    assessor: 'Profieldocent',
    assessorCategory: 'profieldocent',
    context: 'Profieldag',
    period: 'Periode 4 · Apr – Jun 2027',
    description:
      'Laatste defense ter voorbereiding op het examenjaar op de profieldag (vrijdag). Toon aan specialist te zijn geworden op de behandelde thema’s en laat zien hoe je de theorie aantoonbaar hebt toegepast in de praktijk.',
    themes: ['Organiserend vermogen', 'Omgaan met verschillen (omgeving)'],
    isConditionalForB1K1: false,
    pageRef: 8,
    instructionNote:
      'Toetsinstructie volgt via profieldocent / Cumlaude (zie Overzicht Datapunten p. 8).',
    rubricCriteria: [
      {
        area: 'Specialisatie & Praktijktransfer',
        target:
          'Aantonen hoe theorie rondom Organiserend vermogen en Omgaan met verschillen (omgeving) is toegepast in de stagepraktijk.',
      },
    ],
    subtasks: [
      {
        id: 'dp-14-sub-1',
        title:
          'Verbeterpunten en aanbevelingen uit je nawoord van Defense 3 verwerken',
      },
      {
        id: 'dp-14-sub-2',
        title: 'Praktijktoepassing uitwerken: Organiserend vermogen',
      },
      {
        id: 'dp-14-sub-3',
        title: 'Praktijktoepassing uitwerken: Omgaan met verschillen (omgeving)',
      },
      {
        id: 'dp-14-sub-4',
        title: 'Defense 4 afronden/presenteren voor de profieldocent op 25 juni 2027',
      },
    ],
  },
];
