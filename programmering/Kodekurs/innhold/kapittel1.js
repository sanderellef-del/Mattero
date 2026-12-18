/* Alt faglig innhold i kapittel 1. Selve siden bygges av motor/motor.js. */
const KAPITTEL = {
  nr: 1,
  tittel: 'Datatyper, variabler og utskrift',
  overskrift: 'Hva svarer Python?',
  ingress: 'Gjett først, kjør etterpå. Fargene viser hvilken type verdien er.',
  tid: 'ca. 15 minutter',
  del2tekst: 'Velg selv rekkefølge. 1–5 er raske, 6–9 er fordypning.',
  maal: [
    'Jeg kan forklare forskjellen på tekst (str), heltall (int) og desimaltall (float).',
    'Jeg kan forutsi hva Python svarer når tekst og tall brukes med + og *, og forklare hvorfor.',
    'Jeg kan lagre verdier i variabler og bruke dem i utregninger.',
    'Jeg kan gjøre om mellom datatyper med int(), float() og str().',
    'Jeg kan bruke input() og gjøre om svaret til riktig datatype.',
    'Jeg kan bruke punktum som desimaltegn og skrive ut svar med forklarende tekst.'
  ],

  // ---------- DEL 1: gjett → kjør → kort ----------
  // blokk: vises som skillelinje over første kort i en ny blokk
  del1: [
    {id:'a1', blokk:'A · Tekst og tall', type:'gjett', kode:'print(2 + 3)',
     alt:['5','23','"2 + 3"','Feilmelding'], svar:0, utdata:'5', dtype:'int',
     etter:'Uten anførselstegn er 2 og 3 tall. Python regner.'},
    {id:'a2', type:'gjett', kode:'print("2" + "3")',
     alt:['5','23','"2" + "3"','Feilmelding'], svar:1, utdata:'23', dtype:'str',
     etter:'Med anførselstegn er "2" og "3" tekst. Tekst settes etter hverandre.'},
    {id:'a3', type:'gjett', kode:'print("2" + 3)',
     alt:['5','23','5.0','Feilmelding'], svar:3, utdata:'TypeError: can only concatenate str (not "int") to str', dtype:'feil',
     etter:'Python vet ikke om du vil regne eller sette sammen tekst – derfor feil.'},
    {id:'a4', type:'forklar', visTyper:true,
     setning:'Anførselstegn betyr tekst. Python setter tekst etter hverandre, men regner med tall.'},

    {id:'b1', blokk:'B · Tekst og *', type:'gjett', kode:'print("5" * 3)',
     alt:['15','555','Feilmelding'], svar:1, utdata:'555', dtype:'str',
     etter:'Tekst ganget med et tall gjentas.'},

    {id:'c1', blokk:'C · Variabler', type:'gjett', kode:'pris = 20\nprint(pris * 3)',
     alt:['60','202020','pris pris pris','Feilmelding'], svar:0, utdata:'60', dtype:'int',
     etter:'pris står for tallet 20. Python regner 20 * 3.'},
    {id:'c2', type:'gjett', kode:'pris = "20"\nprint(pris * 3)',
     alt:['60','202020','Feilmelding'], svar:1, utdata:'202020', dtype:'str',
     etter:'Nå står pris for teksten "20". Teksten gjentas tre ganger.'},
    {id:'c2d', type:'forklar',
     setning:'Likhetstegnet brukes til å definere variabler. `a = 2` betyr: fra nå av står a for tallet 2.',
     definer:{navn:'a', verdi:'2', dtype:'int', tekst:'Høyre side får navnet på venstre side.'},
     fotnote:'I matematikken betyr = at to sider er like. I programmering betyr = «gi navn til».'},
    {id:'c3', type:'variabel',
     setning:'Vi kan tenke på dette som en boks med en navnelapp: verdien ligger i boksen, navnet står på lappen.',
     linjer:['pris = 20', 'print(pris * 3)', 'pris = "20"', 'print(pris * 3)'],
     trinn:[
       {linje:0, tekst:'`pris = 20`: 20 legges i boksen, og navnelappen pris settes på.', verdi:'20', t:'int'},
       {linje:1, tekst:'Når Python møter navnet, henter den verdien som ligger i boksen.', verdi:'20', t:'int', ut:'60', hent:true},
       {linje:2, tekst:'Fra nå av står pris for teksten "20". Den gamle verdien tas ut av boksen.', verdi:'"20"', t:'str'},
       {linje:3, tekst:'Typen til verdien bestemmer hva som skjer.', verdi:'"20"', t:'str', ut:'202020', hent:true}
     ],
     fotnote:'Boksen er en modell – en måte å tenke på. Egentlig er en variabel et navn som viser til en verdi i datamaskinens minne.'},
    {id:'c4', type:'gjett', kode:'pris = 20\npris = 30\nprint(pris)',
     alt:['20','30','50','2030'], svar:1, utdata:'30', dtype:'int',
     etter:'Fra nå av står pris for 30. Den gamle verdien er borte – boksen har bare plass til én verdi.'},

    {id:'v1', blokk:'D · Variabler som endrer seg', type:'gjett', kode:'x = 5\nx = x + 2\nprint(x)',
     alt:['5','7','52','Feilmelding'], svar:1, utdata:'7', dtype:'int',
     etter:'Høyre side regnes ut først: 5 + 2 = 7. Så får 7 navnet x.'},
    {id:'v2', type:'forklar',
     setning:'Høyre side regnes ut med den gamle verdien. Svaret får navnet på venstre side.',
     eks:[{kode:'x = 5', res:'x står for 5', dtype:'int'},
          {kode:'x = x + 2', res:'x står for 7', dtype:'int', merk:'Høyre side: 5 + 2 = 7. Fra nå av står x for 7.'},
          {kode:'x = x * 3', res:'x står for 21', dtype:'int', merk:'Høyre side: 7 * 3 = 21. Fra nå av står x for 21.'}],
     fotnote:'Gammel verdi (høyre side) bestemmer ny verdi (venstre side).'},
    {id:'v3', type:'gjett', kode:'penger = 100\npenger = penger - 30\npenger = penger - 30\nprint(penger)',
     alt:['70','40','100','30'], svar:1, utdata:'40', dtype:'int',
     etter:'100 → 70 → 40. Hver gang regnes høyre side ut med den gamle verdien.'},
    {id:'v4', type:'gjett', kode:'ord = "ha"\nord = ord + "ha"\nord = ord + "!"\nprint(ord)',
     alt:['ha!','haha!','hahaha!','Feilmelding'], svar:1, utdata:'haha!', dtype:'str',
     etter:'Det samme virker med tekst: "ha" → "haha" → "haha!"'},
    {id:'v5', type:'gjett', kode:'a = 3\nb = a + 4\na = 10\nprint(b)',
     alt:['7','14','10','Feilmelding'], svar:0, utdata:'7', dtype:'int',
     etter:'b = a + 4 ga 7 navnet b. At a senere står for 10, endrer ikke b.'},
    {id:'v6', type:'gjett', kode:'a = 2\nb = 5\na = b\nb = a\nprint(a, b)',
     alt:['2 5','5 2','5 5','2 2'], svar:2, utdata:'5 5', dtype:'int', lapp:'to heltall',
     etter:'a = b: fra nå av står a for 5, og 2-tallet er borte. b = a: b står også for 5.'},

    {id:'d1', blokk:'E · Desimaltall og komma', type:'gjett', kode:'print(2.5 * 2)',
     alt:['5','5.0','Feilmelding'], svar:1, utdata:'5.0', dtype:'float',
     etter:'2.5 er et desimaltall (float). Da blir svaret også et desimaltall.'},
    {id:'d2', type:'gjett', kode:'print(2,5 * 2)',
     alt:['5.0','2 10','50','Feilmelding'], svar:1, utdata:'2 10', dtype:'int', lapp:'to heltall',
     etter:'Komma gjør 2,5 til to tall: 2 og 5 * 2.'},
    {id:'d3', type:'forklar',
     setning:'Python bruker punktum som desimaltegn. Komma skiller to verdier.',
     eks:[{kode:'print(2.5)', res:'2.5', dtype:'float', merk:'Ett desimaltall (float)'},
          {kode:'print(2,5)', res:'2 5', dtype:'int', merk:'To heltall (int): 2 og 5'}]},
    {id:'d4', type:'gjett', kode:'print(0.1 + 0.2)',
     alt:['0.3','0.30000000000000004','0.12','Feilmelding'], svar:1, utdata:'0.30000000000000004', dtype:'float',
     etter:'Nesten 0.3 – men ikke helt!'},
    {id:'d5', type:'forklar',
     setning:'Datamaskinen regner i totallssystemet. Der kan 0.1 ikke skrives helt nøyaktig – akkurat som 1/3 aldri blir ferdig i titallssystemet.',
     sammenlign:[{tekst:'1/3 i titallssystemet', verdi:'0.3333333333…'}, {tekst:'0.1 i totallssystemet', verdi:'0.0001100110011…'}],
     fotnote:'Derfor kan desimaltall få små avvik. Du trenger ikke gjøre noe med det – bare vit at det kan skje.'},

    {id:'e1', blokk:'F · Gjøre om mellom typer', type:'gjett', kode:'print(int("5") + 3)',
     alt:['8','53','Feilmelding'], svar:0, utdata:'8', dtype:'int',
     etter:'int("5") gjør teksten "5" om til tallet 5. Da kan Python regne.'},
    {id:'e2', type:'gjett', kode:'print(str(5) + "3")',
     alt:['8','53','Feilmelding'], svar:1, utdata:'53', dtype:'str',
     etter:'str(5) gjør tallet 5 om til teksten "5". Tekst settes sammen.'},
    {id:'e3', type:'gjett', kode:'print(int(5.6))',
     alt:['5','6','5.6','Feilmelding'], svar:0, utdata:'5', dtype:'int',
     etter:'int() kutter bort desimalene. Den runder ikke av.'},
    {id:'e4', type:'forklar',
     setning:'`int()`, `float()` og `str()` gjør om en verdi til en annen type.',
     eks:[{kode:'int("5")', res:'5', dtype:'int'},
          {kode:'float("2.5")', res:'2.5', dtype:'float'},
          {kode:'str(5)', res:'"5"', dtype:'str'},
          {kode:'int(5.6)', res:'5', dtype:'int', merk:'int() kutter bort desimalene.'}]},

    {id:'f1', blokk:'G · Input', type:'eksempel',
     setning:'`input()` stiller brukeren et spørsmål. Svaret lagres i en variabel.',
     kode:'navn = input("Hva heter du? ")\nprint("Hei,", navn)',
     oppfordring:'Kjør koden og skriv navnet ditt. Legg merke til kommaet som skiller tekst og variabel i print.'},
    {id:'f2', type:'gjett', kode:'alder = input("Alder: ")\nprint(alder + 1)', inndata:'16',
     alt:['17','161','Feilmelding'], svar:2, utdata:'TypeError: can only concatenate str (not "int") to str', dtype:'feil',
     etter:'Svaret fra input() er teksten "16" – ikke tallet 16.'},
    {id:'f3', type:'forklar',
     setning:'`input()` gir alltid tekst. Gjør om med `int()` eller `float()` før du regner.',
     eks:[{kode:'alder = int(input("Alder: "))\nprint(alder + 1)', inndata:'16', res:'17', dtype:'int'},
          {kode:'pris = float(input("Pris: "))\nprint(pris * 2)', inndata:'2.5', res:'5.0', dtype:'float'}]},

    {id:'g1', blokk:'Typiske feil', type:'feilfeller', kort:[
      {kode:'print("2" + 3)', ut:'TypeError', dtype:'feil', setning:'Du kan ikke legge sammen tekst og tall.'},
      {kode:'print(2,5 * 2)', ut:'2 10', dtype:'int', setning:'Bruk punktum, ikke komma, som desimaltegn.'},
      {kode:'print(Hei)', ut:"NameError: name 'Hei' is not defined", dtype:'feil', setning:'Tekst må ha anførselstegn. Uten dem tror Python at det er en variabel.'},
      {kode:'a = input("Tall: ")\nb = input("Tall: ")\nprint(a + b)', inndata:'5 og 5', ut:'55', dtype:'str', setning:'Svar fra input() er tekst. Gjør om med int() før du regner.'},
      {kode:'alder = int(input("Alder: "))', inndata:'16.5', ut:"ValueError: invalid literal for int()", dtype:'feil', setning:'int() godtar bare hele tall. Bruk float() hvis svaret kan ha desimaler.'},
      {kode:'pris = float(input("Pris: "))', inndata:'24,50', ut:'ValueError: could not convert string to float', dtype:'feil', setning:'float() forstår punktum, ikke komma.'}
    ]}
  ],

  // ---------- DEL 2: oppgaver ----------
  del2: [
    {nr:1, tittel:'Hvilken type?', type:'Flervalg', kc:'gjett', tag:'Rask', ide:'Datatyper, komma, omgjøring',
     fortelling:'Hva slags verdi gir hver linje? Velg type.',
     deler:[{id:'o1', type:'typevalg', rader:[
       {kode:'"3" + "4"', svar:'str', res:'"34"'},
       {kode:'3 + 4', svar:'int', res:'7'},
       {kode:'2.5 * 2', svar:'float', res:'5.0'},
       {kode:'int("7") + 1', svar:'int', res:'8'},
       {kode:'"3" * 2', svar:'str', res:'"33"'},
       {kode:'float(3)', svar:'float', res:'3.0'},
       {kode:'"3" + 4', svar:'feil', res:'TypeError'}
     ]}]},

    {nr:2, tittel:'Hva printes?', type:'Gjett-runde', kc:'gjett', tag:'Rask', ide:'Omgjøring mellom typer',
     fortelling:'Fire korte runder. Gjett først, kjør etterpå.',
     deler:[
      {id:'o2a', type:'gjett', kode:'print(int(5.6))', alt:['5','6','5.6','Feilmelding'], svar:0, utdata:'5', dtype:'int', etter:'int() kutter bort desimalene.'},
      {id:'o2b', type:'gjett', kode:'print(float("3"))', alt:['3','3.0','"3.0"','Feilmelding'], svar:1, utdata:'3.0', dtype:'float', etter:'Teksten "3" blir desimaltallet 3.0.'},
      {id:'o2c', type:'gjett', kode:'print(str(2) + str(5))', alt:['7','25','Feilmelding'], svar:1, utdata:'25', dtype:'str', etter:'Begge blir tekst, og tekst settes sammen.'},
      {id:'o2d', type:'gjett', kode:'print(int("12") * 2)', alt:['24','1212','Feilmelding'], svar:0, utdata:'24', dtype:'int', etter:'"12" blir tallet 12 før Python ganger.'}
     ]},

    {nr:3, tittel:'Kassa som regnet feil', type:'Finn feilen', kc:'finn', tag:'Rask', ide:'Input, tekst, heltall og desimaltall',
     fortelling:'Kantina har fått et nytt kasseprogram. En kunde kjøper 3 boller til 49 kr – og får beskjed om å betale 494 949 kr.',
     deler:[
      {id:'o3a', type:'kode', tekst:'Kjør koden og skriv 49 som pris. Rett koden så svaret blir 147 kr.',
       start:'pris = input("Pris per bolle: ")\nantall = 3\ntotal = pris * antall\nprint("Du skal betale", total, "kr")',
       test:String.raw`
__a, __r, __e = __prov(["49"])
__ok = __e is None and "147" in __r
__msg = "Riktig! Nå blir svaret fra input() gjort om til et tall." if __ok else "Når kunden skriver 49, skal svaret bli 147."`,
       hint:['Hva slags type gir `input()` alltid?', 'Gjør om svaret med `int(input("Pris per bolle: "))`.'],
       losning:'pris = int(input("Pris per bolle: "))\nantall = 3\ntotal = pris * antall\nprint("Du skal betale", total, "kr")'},
      {id:'o3b', type:'kode', tekst:'Neste kunde skriver 24.50 – og programmet krasjer. Rett koden så den virker for både 49 og 24.50.',
       start:'pris = int(input("Pris per bolle: "))\nantall = 3\ntotal = pris * antall\nprint("Du skal betale", total, "kr")',
       test:String.raw`
__a, __r, __e = __prov(["24.50"])
__b, __r2, __e2 = __prov(["49"])
__ok = __e is None and "73.5" in __r and __e2 is None and "147" in __r2
if __ok:
    __msg = "Riktig! float() godtar både hele tall og desimaltall."
elif __e == "ValueError":
    __msg = "Programmet krasjer fortsatt når kunden skriver 24.50."
else:
    __msg = "Test med 24.50 (svar 73.5) og 49 (svar 147)."`,
       hint:['`int()` godtar bare hele tall. Hvilken funksjon godtar desimaltall?'],
       losning:'pris = float(input("Pris per bolle: "))\nantall = 3\ntotal = pris * antall\nprint("Du skal betale", total, "kr")'},
      {id:'o3c', type:'flervalg', tekst:'Hva skjer hvis kunden skriver 24,50 (med komma)?', valg:[
        {t:'Programmet krasjer – float() forstår ikke komma.', rett:true, hvorfor:'Riktig! Python bruker punktum som desimaltegn, også i tekst som skal gjøres om.'},
        {t:'Svaret blir 73.5.', hvorfor:'Prøv selv i b) – skriv 24,50 og se hva som skjer.'},
        {t:'Python regner med 24 og 50 hver for seg.', hvorfor:'Det skjer i print(24,50), men ikke når teksten "24,50" skal gjøres om til et tall.'}]}
     ]},

    {nr:4, tittel:'Alderen i år', type:'Sorter kodelinjene', kc:'sort', tag:'Rask', ide:'Input, omgjøring, utskrift',
     fortelling:'Programmet skal spørre om navn og fødselsår, og skrive ut hvor gammel personen blir i år. Sett linjene i riktig rekkefølge.',
     deler:[{id:'o4', type:'sorter',
       linjer:['dette_aaret = 2026', 'navn = input("Hva heter du? ")', 'aar = int(input("Hvilket år er du født? "))', 'alder = dette_aaret - aar', 'print(navn, "blir", alder, "år i år")'],
       start:[3, 4, 1, 0, 2],
       svar:['Ada', '2010'],
       svarAlt:[['2010', 'Ada']],   // navn og fødselsår kan spørres om i begge rekkefølger
       test:String.raw`
__ok = "Ada" in __print and "16" in __print
__msg = "Riktig rekkefølge! En variabel må få en verdi før den brukes." if __ok else "Programmet kjører, men svaret blir ikke riktig."`}]},

    {nr:5, tittel:'Knekk programmet', type:'Utforsk', kc:'utf', tag:'Rask', ide:'Alle kjerneideer',
     fortelling:'Hvilke svar tåler programmet – og hvilke får det til å krasje?',
     deler:[
      {id:'o5a', type:'knekk', tekst:'Gjett først om programmet virker. Trykk så Prøv. Skriv gjerne hvorfor.',
       kode:'alder = int(input("Hvor gammel er du? "))\nprint("Om 10 år er du", alder + 10, "år")',
       prov:['16', '16.5', 'seksten', '16,5']},
      {id:'o5b', type:'kode', tekst:'Endre programmet så det også virker når brukeren skriver 16.5.',
       start:'alder = int(input("Hvor gammel er du? "))\nprint("Om 10 år er du", alder + 10, "år")',
       test:String.raw`
__a, __r, __e = __prov(["16.5"])
__b, __r2, __e2 = __prov(["16"])
__ok = __e is None and "26.5" in __r and __e2 is None
__msg = "Riktig! Med float() tåler programmet desimaltall." if __ok else "Prøv med 16.5 – svaret skal bli 26.5."`,
       hint:['Hvilken type passer for et tall med desimaler?'],
       losning:'alder = float(input("Hvor gammel er du? "))\nprint("Om 10 år er du", alder + 10, "år")'}
     ]},

    {nr:6, tittel:'Omregneren', type:'Endre → Lag', kc:'endre', tag:'Fordypning', ide:'Input, desimaltall, utskrift',
     fortelling:'Datamaskinen er god til å regne om mellom enheter.',
     deler:[
      {id:'o6a', type:'kode', tekst:'Kjør programmet. Prøv både et heltall og et desimaltall, for eksempel 3 og 2.5.',
       start:'km = float(input("Antall kilometer: "))\nmeter = km * 1000\nprint(km, "km er", meter, "meter")'},
      {id:'o6b', type:'kode', tekst:'Lag din egen omregner. Velg selv hva den skal regne om.',
       ideer:['kroner → euro (velg en kurs)', 'minutter → timer', 'cm → tommer (1 tomme = 2.54 cm)', 'dl → ml', 'timer → sekunder'],
       start:'km = float(input("Antall kilometer: "))\nmeter = km * 1000\nprint(km, "km er", meter, "meter")',
       test:String.raw`
import re
__a, __r, __e = __prov(["10"] * 10)
__b, __r2, __e2 = __prov(["2.5"] * 10)
__krav = [
  ("Bruker input()", "input(" in __kode),
  ("Gjør om svaret til et tall", "float(" in __kode or "int(" in __kode),
  ("Din egen omregning (ikke km til meter)", "1000" not in __kode),
  ("Virker når brukeren skriver et heltall", __e is None),
  ("Virker når brukeren skriver et desimaltall", __e2 is None),
  ("Svaret skrives ut med forklarende tekst", re.search(r"[A-Za-zÆØÅæøå]{2}", __r) is not None and re.search(r"\d", __r) is not None),
]
__ok = all(b for a, b in __krav)
__msg = "Omregneren din virker!" if __ok else "Nesten – sjekk kravene:"`,
       hint:['Bytt ut navnene og tallet 1000. Eksempel: `timer = minutter / 60`'] }
     ]},

    {nr:7, tittel:'Handlekurven', type:'Lag, styrt', kc:'lag', tag:'Fordypning', ide:'Alle kjerneideer',
     fortelling:'Lag et kasseprogram som spør om varer, priser og antall, og skriver ut en kvittering.',
     deler:[{id:'o7', type:'kode',
       tekst:'Krav: minst to varer med pris og antall · totalsum regnet ut av programmet · kvittering med forklarende tekst · en ramme eller strek. Valgfritt: del regningen på flere personer.',
       start:'# Vare 1\nvare1 = input("Vare: ")\npris1 = float(input("Pris: "))\nantall1 = int(input("Antall: "))\n\n# Vare 2\n\n\n# Utregning\n\n\n# Kvittering\nprint("=" * 30)\n',
       test:String.raw`
import re
__l = __print.splitlines()
__krav = [
  ("Minst to varer med pris og antall (minst 4 input())", __kode.count("input(") >= 4),
  ("Gjør om pris og antall til tall", "float(" in __kode or "int(" in __kode),
  ("Totalsum regnet ut av programmet", re.search(r"=\s*[^\n#]*\w\s*\*\s*\w", __kode) is not None),
  ("Kvittering med tekst og tall", any(re.search(r"[A-Za-zÆØÅæøå]{3}", x) and re.search(r"\d", x) for x in __l)),
  ("En ramme eller strek", any(re.search(r"(.)\1{9,}", x) for x in __l)),
]
__ok = all(b for a, b in __krav)
__msg = "Kvitteringen oppfyller alle kravene!" if __ok else "Nesten – sjekk kravene:"`,
       hint:['Kopier blokken for vare 1 og bytt 1 med 2.',
             'Utregning: `total = pris1 * antall1 + pris2 * antall2`',
             'Får du mange desimaler? `round(total, 2)` runder av til to desimaler.'],
       losning:'# Vare 1\nvare1 = input("Vare: ")\npris1 = float(input("Pris: "))\nantall1 = int(input("Antall: "))\n\n# Vare 2\nvare2 = input("Vare: ")\npris2 = float(input("Pris: "))\nantall2 = int(input("Antall: "))\n\n# Utregning\ntotal = pris1 * antall1 + pris2 * antall2\n\n# Kvittering\nprint("=" * 30)\nprint(antall1, vare1, "à", pris1, "kr")\nprint(antall2, vare2, "à", pris2, "kr")\nprint("-" * 30)\nprint("Totalt:", total, "kr")\nprint("=" * 30)'}]},

    {nr:8, tittel:'Mattekalkulatoren', type:'Lag, åpen', kc:'lag', tag:'Fordypning', ide:'Alle kjerneideer + matematikk',
     fortelling:'Lag et program som løser et matematisk problem for brukeren.',
     deler:[{id:'o8', type:'kode',
       tekst:'Eksempelet regner ut arealet av et rektangel. Lag et program for et annet problem.',
       ideer:['areal av en sirkel', 'Pythagoras', 'ny pris etter rabatt', 'fart = strekning / tid', 'gjennomsnitt av tre tall'],
       start:'# Eksempel: arealet av et rektangel\nlengde = float(input("Lengde (cm): "))\nbredde = float(input("Bredde (cm): "))\nareal = lengde * bredde\nprint("Arealet er", areal, "cm²")',
       test:String.raw`
import re
__a, __r, __e = __prov(["3"] * 10)
__b, __r2, __e2 = __prov(["2.5"] * 10)
__krav = [
  ("Et annet problem enn rektangelet", "lengde * bredde" not in __kode),
  ("Bruker input() og gjør om til tall", "input(" in __kode and ("float(" in __kode or "int(" in __kode)),
  ("Virker når brukeren skriver heltall", __e is None),
  ("Virker når brukeren skriver desimaltall", __e2 is None),
  ("Svaret skrives ut med forklarende tekst", re.search(r"[A-Za-zÆØÅæøå]{2}", __r) is not None and re.search(r"\d", __r) is not None),
]
__ok = all(b for a, b in __krav)
__msg = "Kalkulatoren din virker!" if __ok else "Nesten – sjekk kravene:"`,
       hint:['Sirkel: `areal = 3.14 * r * r`', 'Pythagoras: `c = (a * a + b * b) ** 0.5` – `** 0.5` betyr kvadratrot.', 'Rabatt: `ny_pris = pris * (1 - prosent / 100)`']}]},

    {nr:9, tittel:'Lur en medelev', type:'Lag, helt åpen', kc:'lag', tag:'Fordypning', ide:'Alle kjerneideer',
     fortelling:'Lag ditt eget gjettekort med et overraskende svar. Bruk gjerne typer, komma eller input. Vis det fram – medeleven gjetter før koden kjøres.',
     deler:[{id:'o9', type:'lagkort'}]}
  ]
};
