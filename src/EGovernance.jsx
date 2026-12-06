import { useEffect, useMemo, useState } from "react";
import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from "firebase/firestore";
import { db } from "./firebase";
import { getExamQuestions, submitExam } from "./examApi";

const COURSE_ID = "e-governance-foundations-v1";
const PASS_MARK = 70;

const lessons = [
  {
    id: "m1", title: { am: "የኢ-ገቨርናንስ መግቢያ", en: "Introduction to E-Governance", om: "Seensa E-Governance" },
    body: {
      am: ["ኢ-ገቨርናንስ ማለት መንግሥት የመረጃና የመገናኛ ቴክኖሎጂን (ICT) በመጠቀም የሕዝብ አገልግሎትን፣ የውስጥ አሠራርንና ከዜጎች ጋር ያለውን ግንኙነት ማሻሻል ነው።", "ዓላማው አገልግሎትን ፈጣን፣ ተደራሽ፣ ግልጽና ተጠያቂ ማድረግ ነው። ድረ-ገጽ መኖሩ ብቻ ኢ-ገቨርናንስ አይደለም፤ የሥራ ሂደቶችን ማሻሻልና ዜጋን በማዕከል ማድረግ ያስፈልጋል።"],
      en: ["E-Governance is the use of information and communication technologies (ICT) by government to improve public services, internal operations, and engagement with citizens.", "Its goals include faster, more accessible, transparent, and accountable services. A website alone is not e-governance: institutions must also improve processes and design services around people."],
      om: ["E-Governance jechuun mootummaa teeknooloojii odeeffannoo fi qunnamtii (ICT) fayyadamuun tajaajila uummataa, hojii keessaa fi hariiroo lammiilee waliin qabu fooyyessuudha.", "Kaayyoon isaa tajaajila saffisaa, dhaqqabamaa, iftoominaa fi itti gaafatamummaa qabu kennuudha. Marsariitii qabaachuun qofti gahaa miti; adeemsa hojii fooyyessuu fi lammii giddugaleessa gochuun barbaachisaadha."]
    }
  },
  {
    id: "m2", title: { am: "መርሆዎችና ጥቅሞች", en: "Principles and Benefits", om: "Bu’uuraalee fi Faayidaalee" },
    body: {
      am: ["ዋና መርሆዎች፦ ዜጋን ማዕከል ማድረግ፣ አካታችነት፣ ግልጽነት፣ ተጠያቂነት፣ የመረጃ ጥበቃ፣ ደህንነትና ተደራሽነት።", "ጥቅሞቹ የጊዜና ወጪ ቅነሳ፣ የወረቀት ሥራ መቀነስ፣ የመረጃ ትክክለኛነት፣ የአገልግሎት ክትትልና የሕዝብ እምነት መጨመር ናቸው። ዲጂታል ክፍተት እንዳይፈጠር የአካል ጉዳተኞችን፣ የቋንቋ ተጠቃሚዎችንና የኢንተርኔት እድል ውስን የሆኑ ዜጎችን ማስታወስ ያስፈልጋል።"],
      en: ["Core principles include citizen-centred design, inclusion, transparency, accountability, privacy, security, and accessibility.", "Benefits include reduced time and cost, less paperwork, more accurate information, traceable services, and greater public trust. Institutions must prevent a digital divide by considering people with disabilities, different language needs, and limited internet access."],
      om: ["Bu’uuraaleen ijoo: lammii giddugaleessa gochuu, hirmaachisummaa, iftoomina, itti gaafatamummaa, iccitii odeeffannoo, nageenyaa fi dhaqqabummaa dha.", "Faayidaaleen isaa yeroo fi baasii hir’isuu, hojii waraqaa xiqqeessuu, sirrii ta’uu odeeffannoo, hordoffii tajaajilaa fi amantaa uummataa guddisuu dha. Namoota qaama miidhamtoota, afaan adda addaa dubbatan fi interneetii hin qabne yaada keessa galchuun barbaachisaadha."]
    }
  },
  {
    id: "m3", title: { am: "የኢ-ገቨርናንስ ዓይነቶች", en: "E-Governance Models", om: "Gosa E-Governance" },
    body: {
      am: ["G2C፦ መንግሥት ለዜጋ፤ ለምሳሌ የሰነድ ማመልከቻና የአገልግሎት ሁኔታ መከታተል። G2B፦ መንግሥት ለንግድ፤ ለምሳሌ የንግድ ፈቃድና ግብር አገልግሎት።", "G2G፦ በመንግሥት ተቋማት መካከል የመረጃ ልውውጥ። G2E፦ መንግሥት ለሠራተኛ፤ ለምሳሌ የሰው ኃይል፣ ደመወዝና ሥልጠና ሥርዓት።"],
      en: ["G2C (Government to Citizen) includes applications and service tracking. G2B (Government to Business) includes business licensing and tax services.", "G2G enables information exchange between public institutions. G2E provides staff services such as human resources, payroll, and training."],
      om: ["G2C (Mootummaa irraa gara lammii) jechuun iyyannoo fi hordoffii tajaajila. G2B (Mootummaa irraa gara daldalaa) jechuun hayyama daldalaa fi tajaajila gibiraa dha.", "G2G dhaabbilee mootummaa gidduutti odeeffannoo wal jijjiiruu dandeessisa. G2E hojjettootaaf tajaajila qabeenya namaa, mindaa fi leenjii kenna."]
    }
  },
  {
    id: "m4", title: { am: "ዲጂታል መንግሥትና የአገልግሎት ንድፍ", en: "Digital Government and Service Design", om: "Mootummaa Dijitaalaa fi Saxaxa Tajaajilaa" },
    body: {
      am: ["ዲጂታል መንግሥት ከአንድ ድረ-ገጽ በላይ ነው፤ የተቋማት ሂደቶችን፣ መረጃንና አገልግሎቶችን በተቀናጀ መንገድ ያገናኛል።", "ጥሩ አገልግሎት የተጠቃሚን ፍላጎት በመረዳት ይጀምራል። የሥራ ሂደትን ካርታ ማድረግ፣ አላስፈላጊ ደረጃዎችን ማስወገድ፣ በሞባይል የሚሰራ ቀላል በይነገጽ መፍጠርና ከተጠቃሚዎች ጋር መፈተሽ ያስፈልጋል።"],
      en: ["Digital government goes beyond a website: it connects institutional processes, information, and services in a coordinated way.", "Good service design starts by understanding users. Map the process, remove unnecessary steps, create a simple mobile-friendly interface, and test it with real users."],
      om: ["Mootummaan dijitaalaa marsariitii tokko caalaa bal’aadha; adeemsa dhaabbilee, odeeffannoo fi tajaajiloota walitti hidha.", "Saxaxni tajaajila gaariin fedhii fayyadamtootaa hubachuu irraa jalqaba. Adeemsa hojii kaartaa gochuu, tarkaanfii hin barbaachifne haquu, fuula moobaayila irratti salphaa ta’e qopheessuu fi fayyadamtoota waliin qorachuun barbaachisaadha."]
    }
  },
  {
    id: "m5", title: { am: "የመረጃ አስተዳደርና የተቋማት ትስስር", en: "Data Governance and Interoperability", om: "Bulchiinsa Odeeffannoo fi Wal-qunnamtii Sirnootaa" },
    body: {
      am: ["የመረጃ አስተዳደር መረጃን ማን እንደሚሰበስብ፣ እንደሚያዘምን፣ እንደሚጠቀምና እንደሚጠብቅ የሚወስኑ ፖሊሲዎችና ሀላፊነቶች ናቸው።", "የመረጃ ጥራት ትክክለኛነት፣ ሙሉነት፣ ወቅታዊነትና ተመሳሳይነትን ይጠይቃል። Interoperability ማለት የተለያዩ ሥርዓቶች በተስማሚ መስፈርት መረጃ መለዋወጥ ነው፤ ለዚህም የጋራ መለያዎች፣ የዳታ ቅርጸቶችና የመገናኛ መንገዶች ያስፈልጋሉ።"],
      en: ["Data governance defines who may collect, update, use, share, and protect institutional information through policies and responsibilities.", "Data quality requires accuracy, completeness, timeliness, and consistency. Interoperability means different systems can exchange and understand data using agreed standards, identifiers, formats, and interfaces."],
      om: ["Bulchiinsi odeeffannoo eenyu akka odeeffannoo walitti qabu, haaromsu, fayyadamu, qoodu fi eegu imaammataafi itti gaafatamummaa dhaabuudha.", "Qulqullinni odeeffannoo sirrii, guutuu, yeroo isaa eeggatee fi wal-simataa ta’uu gaafata. Interoperability jechuun sirnoonni adda addaa istaandaardii waliigalameen odeeffannoo wal jijjiiruu fi hubachuu danda’uu dha."]
    }
  },
  {
    id: "m6", title: { am: "ሳይበር ደህንነትና የግል መረጃ ጥበቃ", en: "Cybersecurity and Privacy", om: "Nageenya Saayibarii fi Iccitii" },
    body: {
      am: ["የመረጃ ደህንነት ሶስት መሠረታዊ ግቦች አሉት፦ ሚስጥራዊነት (Confidentiality)፣ ትክክለኛነት (Integrity) እና ተገኝነት (Availability)።", "ጠንካራ የይለፍ ቃልና ባለብዙ ደረጃ ማረጋገጫ ይጠቀሙ፤ መዳረሻን በሥራ ሚና ይገድቡ፤ ሶፍትዌርን ያዘምኑ፤ ቅጂ ያስቀምጡ፤ የማስገር መልዕክቶችን ይጠንቀቁ። የግል መረጃን ለተፈቀደ ዓላማ ብቻ ይሰብስቡና ይጠቀሙ።"],
      en: ["Information security has three core goals: confidentiality, integrity, and availability (the CIA triad).", "Use strong passwords and multi-factor authentication, apply role-based access, update software, keep backups, and watch for phishing. Collect and use personal data only for a legitimate, disclosed purpose."],
      om: ["Nageenyi odeeffannoo kaayyoo bu’uuraa sadii qaba: iccitii eeguu (Confidentiality), guutummaa (Integrity) fi argamuu (Availability).", "Jecha darbii cimaa fi mirkaneessa sadarkaa hedduu fayyadami; hayyama hojii irratti hundaa’e daangessi; sooftiweerii haaromsi; kuusaa deeggarsaa qabadhu; ergaa sobaa irraa of eegi. Odeeffannoo dhuunfaa kaayyoo seera qabeessaaf qofa walitti qabi fi fayyadami."]
    }
  },
  {
    id: "m7", title: { am: "የዲጂታል ማንነት፣ ፊርማና ክፍያ", en: "Digital Identity, Signatures and Payments", om: "Eenummaa Dijitaalaa, Mallattoo fi Kaffaltii" },
    body: {
      am: ["ዲጂታል ማንነት ተጠቃሚን በኤሌክትሮኒክ መንገድ ለመለየት ይረዳል። ማረጋገጫ (authentication) ማን እንደሆንክ ያረጋግጣል፤ ፈቃድ (authorization) ምን ማድረግ እንደምትችል ይወስናል።", "ዲጂታል ፊርማ የሰነድ ምንጭና ትክክለኛነት ለማረጋገጥ ይረዳል። ዲጂታል ክፍያ ግብይትን ያቀላጥፋል፤ ግን የደህንነት ቁጥጥር፣ የግብይት ማረጋገጫና የቅሬታ መፍቻ ሂደት ያስፈልገዋል።"],
      en: ["Digital identity helps identify a person electronically. Authentication verifies who you are; authorization determines what you are allowed to do.", "Digital signatures help verify a document's origin and integrity. Digital payments make transactions easier but require security controls, transaction confirmation, and dispute-resolution processes."],
      om: ["Eenummaan dijitaalaa nama karaa elektirooniksiitiin adda baasuuf gargaara. Authentication eenyu akka taate mirkaneessa; authorization maal gochuu akka dandeessu murteessa.", "Mallattoon dijitaalaa madda fi guutummaa sanadaa mirkaneessa. Kaffaltiin dijitaalaa daldala salphisa; garuu to’annoo nageenyaa, mirkaneessa kaffaltii fi adeemsa komii furuu barbaada."]
    }
  },
  {
    id: "m8", title: { am: "ግልጽ፣ ተሳታፊና ተጠያቂ አስተዳደር", en: "Transparent, Participatory and Accountable Governance", om: "Bulchiinsa Iftoomina Qabu, Hirmaachisaa fi Itti Gaafatamummaa" },
    body: {
      am: ["ግልጽና ተጠያቂ አስተዳደር መረጃን በሕግና በግላዊነት ጥበቃ ወሰን ውስጥ በግልጽ ማቅረብን፣ ዜጎችን በውሳኔ ሂደት ማሳተፍንና ለውጤት ተጠያቂ መሆንን ያካትታል።", "የዲጂታል ቅሬታ ማቅረቢያ፣ የሕዝብ ምክክር፣ የበጀት መረጃ ማቅረብና የአገልግሎት ክትትል የተሳትፎ መንገዶች ናቸው። የሚታተም መረጃ ትክክለኛ፣ ወቅታዊ፣ ሊገኝ የሚችልና ለመረዳት ቀላል መሆን አለበት።"],
      en: ["Transparent and accountable governance makes appropriate public information available, involves citizens in decisions, and holds institutions accountable, while respecting legal limits and privacy.", "Digital complaints, public consultations, budget information, and service tracking can support participation. Published information should be accurate, current, accessible, and understandable."],
      om: ["Bulchiinsi iftoomina qabu fi itti gaafatamummaa qabu odeeffannoo uummataa seeraa fi iccitii eeguu kabajuun ifatti dhiyeessa, lammiilee murtii keessatti hirmaachisa, bu’aa irrattis itti gaafatama.", "Komii dijitaalaa, marii uummataa, odeeffannoo baajataa fi hordoffiin tajaajilaa hirmaannaa ni cimsu. Odeeffannoon maxxanfamu sirrii, yeroo isaa eeggate, dhaqqabamaa fi hubachuuf salphaa ta’uu qaba."]
    }
  },
  {
    id: "m9", title: { am: "የፕሮጀክት አመራርና የለውጥ አስተዳደር", en: "Project and Change Management", om: "Bulchiinsa Pirojektii fi Jijjiiramaa" },
    body: {
      am: ["የኢ-ገቨርናንስ ፕሮጀክት ከግልጽ ችግርና ዓላማ መነሳት አለበት። የተጠቃሚ ፍላጎት፣ በጀት፣ ጊዜ፣ አደጋ፣ የቴክኒክ መስፈርትና ሀላፊነት በዕቅድ ውስጥ ይግቡ።", "በትንሽ ሙከራ ጀምሩ፣ ግብረመልስ ሰብስቡ፣ አስተካክሉና በደረጃ አስፋፉ። ሠራተኞችን ማሰልጠን፣ የለውጡን ጥቅም ማብራራትና የቴክኒክ ድጋፍ መስጠት የለውጥ አስተዳደር አስፈላጊ ክፍሎች ናቸው።"],
      en: ["An e-governance project should begin with a clearly defined problem and measurable objectives. Plan for user needs, budget, schedule, risks, technical requirements, and accountability.", "Start with a small pilot, collect feedback, improve, and scale gradually. Staff training, clear communication of benefits, and ongoing technical support are essential to change management."],
      om: ["Pirojektiin e-governance rakkoo ifaa fi kaayyoo safaramuu danda’u irraa jalqabuu qaba. Fedhii fayyadamtootaa, baajata, yeroo, balaa, ulaagaalee teeknikaa fi itti gaafatamummaa karoora keessatti hammachiisi.", "Yaalii xiqqaa irraa jalqabi, yaada walitti qabi, fooyyessi, suuta babal’isi. Leenjii hojjettootaa, faayidaa jijjiiramaa ibsuu fi deeggarsa teeknikaa itti fufiinsa qabu kennuun barbaachisaa dha."]
    }
  },
  {
    id: "m10", title: { am: "በኢትዮጵያ የኢ-ገቨርናንስ ተግባራዊ አተገባበር", en: "Applying E-Governance in Ethiopia", om: "Hojiirra Oolmaa E-Governance Itoophiyaa Keessatti" },
    body: {
      am: ["በወረዳና በከተማ ደረጃ የዜጎች ምዝገባ፣ የጥያቄ ክትትል፣ የፈቃድ አሰጣጥ፣ የሠራተኛ መገኘት፣ የግብር ክፍያና የሰነድ ማረጋገጫ በዲጂታል ሥርዓት ሊሻሻሉ ይችላሉ።", "ተግባራዊ ሲደረግ የአካባቢ ቋንቋ፣ የኔትወርክ አቅም፣ የኤሌክትሪክ አቅርቦት፣ የሰው ኃይል ክህሎት፣ የመረጃ ጥበቃና የጥገና ወጪ መታሰብ አለባቸው። ስኬትን በየአገልግሎቱ ጊዜ፣ ወጪ፣ የተጠቃሚ እርካታና የስህተት መጠን ይለኩ።"],
      en: ["At woreda and city level, digital systems can improve citizen registration, request tracking, licensing, staff attendance, tax payments, and document verification.", "Implementation must consider local languages, network and power availability, staff skills, privacy, and maintenance costs. Measure success using service time, cost, user satisfaction, and error rates."],
      om: ["Sadarkaa aanaa fi magaalaatti galmee lammiilee, hordoffii gaaffii, hayyama kennuu, argama hojjettootaa, kaffaltii gibiraa fi mirkaneessa sanadaa sirna dijitaalaan fooyyessuun ni danda’ama.", "Hojiirra oolchuuf afaan naannoo, humna neetworkii fi ibsaa, dandeettii hojjettootaa, eegumsa odeeffannoo dhuunfaa fi baasii suphaa ilaaluu qabna. Milkaa’ina yeroo tajaajilaa, baasii, quufinsa fayyadamtootaa fi dogoggoraatiin madaali."]
    }
  }
];


const activities = [
 { am: "ተግባር፦ በወረዳዎ ውስጥ በወረቀት የሚከናወን አንድ አገልግሎት ይምረጡ። በዲጂታል እንዴት እንደሚቀየር እና ለዜጋው ምን ጥቅም እንደሚያመጣ ይጻፉ።", en: "Activity: Choose one paper-based service in your woreda. Describe how it could become digital and how this would benefit citizens.", om: "Shaakala: Tajaajila waraqaan kennamu tokko aanaa keessan keessaa filadhu. Akka dijitaalaatti jijjiiramu fi lammiileef faayidaa isaa ibsi." },
 { am: "ተግባር፦ ለአንድ ዲጂታል አገልግሎት የዜጋ ፍላጎት፣ ግልጽነት፣ ተደራሽነትና የመረጃ ጥበቃ የሚያረጋግጡ 4 መስፈርቶችን ይዘርዝሩ።", en: "Activity: List four requirements that ensure citizen needs, transparency, accessibility, and data protection in a digital service.", om: "Shaakala: Tajaajila dijitaalaa tokko keessatti fedhii lammii, iftoomina, dhaqqabummaa fi eegumsa odeeffannoo mirkaneessan ulaagaalee afur tarreessi." },
 { am: "ተግባር፦ የንግድ ፈቃድ ማመልከቻ፣ የሠራተኛ ሥልጠና መዝገብና የተቋማት መረጃ ልውውጥን በG2B፣ G2E ወይም G2G ይመድቡ።", en: "Activity: Classify a business licence application, staff training record, and inter-agency data exchange as G2B, G2E, or G2G.", om: "Shaakala: Iyyata hayyama daldalaa, galmee leenjii hojjettootaa fi odeeffannoo dhaabbilee gidduu jiru G2B, G2E yookaan G2Gtti ramadi." },
 { am: "ተግባር፦ አንድ የወረዳ አገልግሎት የሚያልፍባቸውን ደረጃዎች ይሳሉ፤ የማያስፈልጉ ደረጃዎችን ለይተው ያስወግዱ።", en: "Activity: Map the steps in one woreda service, identify unnecessary steps, and propose a simpler user journey.", om: "Shaakala: Tarkaanfiiwwan tajaajila aanaa tokkoo kaasi; kan hin barbaachifne adda baasiitii adeemsa salphaa dhiyeessi." },
 { am: "ተግባር፦ በአንድ የዜጋ ምዝገባ ሥርዓት ውስጥ የሚሰበሰቡ መረጃዎችን ይዘርዝሩ፤ ማን ማየትና ማሻሻል እንደሚችል ይወስኑ።", en: "Activity: List data collected in a citizen-registration system and define who may view or update each data item.", om: "Shaakala: Sirna galmee lammii keessatti odeeffannoo walitti qabamu tarreessi; eenyu ilaaluu fi haaromsuu akka danda’u murteessi." },
 { am: "ተግባር፦ የማስገር ኢሜይል ምሳሌ ያስቡ። ሠራተኛው እንዴት ሊለየውና ለማን ሪፖርት ሊያደርግ እንደሚችል ይጻፉ።", en: "Activity: Consider a phishing email. Explain how an employee should recognize it and whom they should notify.", om: "Shaakala: Imeelii gowwoomsaa tokko yaadi. Hojjetaan akkamitti adda baasuu fi eenyuuf gabaasuu akka qabu ibsi." },
 { am: "ተግባር፦ ለአንድ የመንግሥት ኦንላይን ክፍያ የማንነት ማረጋገጫ፣ የክፍያ ማረጋገጫና የቅሬታ መፍቻ ደረጃዎችን ይንደፉ።", en: "Activity: Design identity verification, payment confirmation, and complaint-resolution steps for an online government payment.", om: "Shaakala: Kaffaltii mootummaa toora interneetii irratti eenummaa mirkaneessuu, kaffaltii mirkaneessuu fi komii furuu qopheessi." },
 { am: "ተግባር፦ ዜጎች በዲጂታል መንገድ አስተያየትና ቅሬታ እንዲያቀርቡ የሚያስችል ሂደት ይግለጹ።", en: "Activity: Describe a process that allows citizens to submit feedback and complaints digitally and track the response.", om: "Shaakala: Lammiileen yaada fi komii dijitaalaan dhiyeessanii deebii hordofuu akka danda’an adeemsa ibsi." },
 { am: "ተግባር፦ ለአንድ ዲጂታል ፕሮጀክት የ3 ወር የሙከራ ዕቅድ፣ ኃላፊዎችና የስኬት መለኪያዎችን ያዘጋጁ።", en: "Activity: Prepare a three-month pilot plan for a digital project, including responsible roles and success measures.", om: "Shaakala: Pirojektii dijitaalaa tokkoof karoora yaalii ji'a sadii, itti gaafatamtootaa fi safartuu milkaa'inaa qopheessi." },
 { am: "ተግባር፦ በአካባቢዎ ሊዲጂታል የሚደረግ አንድ አገልግሎት ይምረጡ፤ ቋንቋ፣ ኔትወርክ፣ ኤሌክትሪክ፣ ስልጠናና የጥገና ፍላጎት ያካተተ አጭር የትግበራ ዕቅድ ያቅርቡ።", en: "Activity: Select a local service to digitize and prepare a short implementation plan covering language, connectivity, power, training, and maintenance.", om: "Shaakala: Tajaajila naannoo kee keessaa dijitaala gochuuf filadhu; karoora gabaabaa afaan, interneetii, ibsaa, leenjii fi suphaa hammate qopheessi." }
];

const ui = {
  am: { intro: "ይህ ኮርስ የኢ-ገቨርናንስን መሠረታዊ ግንዛቤ፣ የዲጂታል አገልግሎት ንድፍ፣ የመረጃ ጥበቃና ተግባራዊ አተገባበርን ያስተምራል።", modules: "የትምህርት ሞጁሎች", complete: "ጨርሻለሁ", done: "ተጠናቋል", progress: "እድገት", quiz: "የመጨረሻ ሙከራ", submit: "መልሶችን አስገባ", retry: "እንደገና ሞክር", score: "ውጤት", pass: "አልፈሃል", fail: "ለማለፍ 70% ያስፈልጋል", mark: "የማለፊያ ውጤት", loading: "በመጫን ላይ...", saved: "እድገትህ ተቀምጧል።", error: "እድገትን ማስቀመጥ አልተቻለም።", note: "ጥያቄዎቹ ከደህንነቱ የፈተና አገልጋይ ይመጣሉ፤ መልሶች በServer ይመዘናሉ።", certificate: "ለዚህ ኮርስ ሰርተፊኬት አሰጣጥ አሁን አልተፈቀደም።", examUnavailable: "የፈተና ጥያቄዎች ገና አልተዘጋጁም።", examLoading: "የፈተና ጥያቄዎችን በመጫን ላይ...", manageQuestions: "የደህንነት የፈተና ጥያቄዎችን አስተዳድር", certificateCode: "የሰርተፊኬት ቁጥር", certificateToggle: "ማለፍ ሲቻል ኦፊሴላዊ ሰርተፊኬት ይስጥ" },
  en: { intro: "This course introduces e-governance foundations, digital service design, data protection, and practical implementation.", modules: "Learning modules", complete: "Mark complete", done: "Completed", progress: "Progress", quiz: "Final knowledge check", submit: "Submit answers", retry: "Try again", score: "Score", pass: "Passed", fail: "A score of 70% is required", mark: "Pass mark", loading: "Loading...", saved: "Your progress has been saved.", error: "Could not save your progress.", note: "Questions are delivered by the secure exam service and graded on the server.", certificate: "Certificate issuance is currently disabled for this course.", examUnavailable: "Exam questions have not been configured yet.", examLoading: "Loading secure exam questions...", manageQuestions: "Manage secure exam questions", certificateCode: "Certificate code", certificateToggle: "Issue an official certificate when passed" },
  om: { intro: "Koorsiin kun bu’uura E-Governance, saxaxa tajaajila dijitaalaa, eegumsa odeeffannoo fi hojiirra oolmaa barsiisa.", modules: "Moojuloota barnootaa", complete: "Xumurame mallatteessi", done: "Xumurameera", progress: "Adeemsa", quiz: "Qormaata beekumsaa xumuraa", submit: "Deebii ergi", retry: "Irra deebi’ii yaali", score: "Qabxii", pass: "Darbitteetta", fail: "Darbuuf 70% barbaachisa", mark: "Qabxii darbuuf", loading: "Fe'amaa jira...", saved: "Adeemsi barnootaa kee olkaa'ameera.", error: "Adeemsa olkaa'uun hin danda'amne.", note: "Gaaffileen tajaajila qormaataa nageenya qabu irraa dhufu; deebiin server irratti madaalama.", certificate: "Kenniinsi ragaa koorsii kanaaf yeroo ammaa hin dandeessifamne.", examUnavailable: "Gaaffileen qormaataa amma hin qophoofne.", examLoading: "Gaaffilee qormaataa fe'aa jira...", manageQuestions: "Gaaffilee qormaataa nageenya qaban bulchi", certificateCode: "Lakkoofsa ragaa", certificateToggle: "Yoo darbe ragaa ofiisaa kenni" }
};

export default function EGovernance({ user, language = "am", isAdmin = false, onManageExam }) {
  const lang = ui[language] ? language : "am";
  const t = ui[lang];
  const [completed, setCompleted] = useState([]);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [examQuestions, setExamQuestions] = useState([]);
  const [examLoading, setExamLoading] = useState(true);
  const [examSaving, setExamSaving] = useState(false);
  const [examError, setExamError] = useState("");
  const [passingScore, setPassingScore] = useState(PASS_MARK);
  const [certificateEnabled, setCertificateEnabled] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const progressId = user.uid + "_" + COURSE_ID;

  useEffect(() => {
    let active = true;
    async function loadProgress() {
      try {
        const snap = await getDoc(doc(db, "courseProgress", progressId));
        if (active && snap.exists()) {
          const data = snap.data();
          setCompleted(Array.isArray(data.completedLessonIds) ? data.completedLessonIds : []);
        }
      } catch (error) {
        if (active) setMessage(error.message || t.error);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadProgress();
    return () => { active = false; };
  }, [progressId]);

  useEffect(() => {
    let active = true;
    async function initializeSecureExam() {
      if (!isAdmin && !lessons.every(lesson => completed.includes(lesson.id))) {
        setExamQuestions([]);
        setExamLoading(false);
        return;
      }
      setExamLoading(true);
      try {
        if (isAdmin) {
          const courseRef = doc(db, "courses", COURSE_ID);
          const courseSnap = await getDoc(courseRef);
          if (!courseSnap.exists()) {
            await setDoc(courseRef, {
              title: "የኢ-ገቨርናንስ መሠረታዊ ሥልጠና",
              titleEn: "E-Governance Foundations",
              titleOm: "Bu’uura E-Governance",
              description: "የኢ-ገቨርናንስ መሠረታዊ ሥልጠና",
              descriptionEn: "E-Governance Foundations",
              descriptionOm: "Bu’uura E-Governance",
              passingScore: PASS_MARK,
              certificateEnabled: false,
              isArchived: false,
              createdBy: user.uid,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp()
            });
            setCertificateEnabled(false);
          } else {
            setCertificateEnabled(courseSnap.data().certificateEnabled === true);
          }
        }
        const data = await getExamQuestions(COURSE_ID);
        if (!active) return;
        setExamQuestions(Array.isArray(data.questions) ? data.questions : []);
        setPassingScore(Number(data.course?.passingScore ?? PASS_MARK));
        setExamError("");
      } catch (error) {
        if (active) setExamError(error.message || t.examUnavailable);
      } finally {
        if (active) setExamLoading(false);
      }
    }
    initializeSecureExam();
    return () => { active = false; };
  }, [isAdmin, user.uid, completed]);



  const percent = useMemo(() => Math.round((completed.length / lessons.length) * 100), [completed]);
  const toggleLesson = async (lessonId, checked) => {
    if (!checked || saving || completed.includes(lessonId)) return;
    const next = [...new Set([...completed, lessonId])];
    setCompleted(next);
    setSaving(true);
    setMessage("");
    try {
      await setDoc(doc(db, "courseProgress", progressId), {
        userId: user.uid,
        courseId: COURSE_ID,
        courseTitle: "የኢ-ገቨርናንስ መሠረታዊ ሥልጠና",
        totalLessons: lessons.length,
        completedLessonIds: next,
        lastLessonCompletedAt: serverTimestamp(),
        lastAccessedAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      }, { merge: true });
      setMessage(t.saved);
    } catch (error) {
      setCompleted(completed);
      setMessage(error.message || t.error);
    } finally {
      setSaving(false);
    }
  };

  const updateCertificateSetting = async checked => {
    if (!isAdmin || saving) return;
    setSaving(true);
    setMessage("");
    try {
      await updateDoc(doc(db, "courses", COURSE_ID), {
        certificateEnabled: checked,
        updatedAt: serverTimestamp()
      });
      setCertificateEnabled(checked);
    } catch (error) {
      setMessage(error.message || t.error);
    } finally {
      setSaving(false);
    }
  };

  const submitQuiz = async event => {
    event.preventDefault();
    if (examSaving || !examQuestions.length) return;
    setExamSaving(true);
    setExamError("");
    try {
      const submitted = await submitExam(COURSE_ID, answers, lang);
      setResult(submitted);
    } catch (error) {
      setExamError(error.message || t.error);
    } finally {
      setExamSaving(false);
    }
  };

  if (loading) return <section className="courses-section"><p>{t.loading}</p></section>;

  return (
    <section className="courses-section egov-course">
      <header className="egov-hero">
        <p className="egov-eyebrow">DIGITAL LEARNING ETHIOPIA · PROFESSIONAL COURSE</p>
        <h2>{lang === "en" ? "E-Governance Foundations" : lang === "om" ? "Bu’uura E-Governance" : "የኢ-ገቨርናንስ መሠረታዊ ሥልጠና"}</h2>
        <p>{t.intro}</p>
        <div className="egov-stats">
          <span>{lessons.length} {lang === "en" ? "modules" : lang === "om" ? "moojulii" : "ሞጁሎች"}</span>
          <span>{examQuestions.length || "—"} {lang === "en" ? "questions" : lang === "om" ? "gaaffii" : "ጥያቄዎች"}</span>
          <span>{t.mark}: {passingScore}%</span>
        </div>
      </header>

      <div className="egov-progress">
        <div className="egov-progress-label"><strong>{t.progress}</strong><strong>{completed.length}/{lessons.length} · {percent}%</strong></div>
        <div className="egov-progress-track"><span style={{ width: percent + "%" }} /></div>
      </div>

      <h3>{t.modules}</h3>
      <div className="egov-modules">
        {lessons.map((lesson, index) => (
          <article className="egov-module" key={lesson.id}>
            <div className="egov-module-heading">
              <span className="egov-module-number">{String(index + 1).padStart(2, "0")}</span>
              <h4>{lesson.title[lang]}</h4>
              {completed.includes(lesson.id) && <span className="egov-done">{t.done}</span>}
            </div>
            {lesson.body[lang].map((paragraph, i) => <p key={i}>{paragraph}</p>)}
            <div className="egov-activity"><strong>{lang === "en" ? "Practical activity" : lang === "om" ? "Shaakala hojii" : "ተግባራዊ ልምምድ"}</strong><p>{activities[index][lang]}</p></div>
            <label className="egov-check">
              <input type="checkbox" checked={completed.includes(lesson.id)} onChange={event => toggleLesson(lesson.id, event.target.checked)} disabled={saving} />
              {completed.includes(lesson.id) ? t.done : t.complete}
            </label>
          </article>
        ))}
      </div>

      <section className="egov-quiz">
        <h3>{t.quiz}</h3>
        {!isAdmin && completed.length < lessons.length && <p role="status">{lang === "en" ? `Complete all ${lessons.length} modules to unlock the final exam.` : lang === "om" ? `Qormaata xumuraa banuuf moojuloota ${lessons.length} hunda xumuri.` : `የመጨረሻ ፈተናውን ለመክፈት ሁሉንም ${lessons.length} ሞጁሎች ማጠናቀቅ አለብህ።`}</p>}
        <p>{t.note}</p>
        {isAdmin && (
          <div className="egov-admin-tools">
            <label className="egov-check">
              <input type="checkbox" checked={certificateEnabled} onChange={event => updateCertificateSetting(event.target.checked)} disabled={saving} />
              {t.certificateToggle}
            </label>
            {onManageExam && <button type="button" onClick={onManageExam}>{t.manageQuestions}</button>}
          </div>
        )}
        {examLoading ? (
          <p role="status">{t.examLoading}</p>
        ) : examError ? (
          <p role="alert" className="egov-message">{examError}</p>
        ) : result ? (
          <div className="egov-result" role="status">
            <strong>{t.score}: {result.score}% ({result.correctAnswers}/{result.totalQuestions})</strong>
            <p className={result.passed ? "egov-pass" : "egov-fail"}>{result.passed ? t.pass : t.fail}</p>
            {result.certificateIssued && result.certificateCode ? (
              <p>{t.certificateCode}: <strong>{result.certificateCode}</strong></p>
            ) : (
              <p>{t.certificate}</p>
            )}
            <button type="button" onClick={() => { setAnswers({}); setResult(null); }}>{t.retry}</button>
          </div>
        ) : examQuestions.length === 0 ? (
          <p>{t.examUnavailable}</p>
        ) : (
          <form onSubmit={submitQuiz}>
            {examQuestions.map((item, index) => {
              const questionText = lang === "en" ? (item.questionEn || item.question) : lang === "om" ? (item.questionOm || item.question) : item.question;
              const optionSet = lang === "en" ? (item.optionsEn || item.options) : lang === "om" ? (item.optionsOm || item.options) : item.options;
              return (
                <fieldset className="egov-question" key={item.id}>
                  <legend>{index + 1}. {questionText}</legend>
                  {["A", "B", "C", "D"].map(key => (
                    <label key={key}>
                      <input type="radio" name={"egov-q-" + item.id} value={key} checked={answers[item.id] === key} onChange={() => setAnswers(previous => ({ ...previous, [item.id]: key }))} required />
                      {key}. {optionSet?.[key] || ""}
                    </label>
                  ))}
                </fieldset>
              );
            })}
            <button type="submit" disabled={examSaving || examQuestions.some(item => !answers[item.id])}>{examSaving ? t.loading : t.submit}</button>
          </form>
        )}
        {examError && result && <p role="alert" className="egov-message">{examError}</p>}
      </section>
      {message && <p role="status" className="egov-message">{message}</p>}
    </section>
  );
}
