import { useEffect, useMemo, useState } from "react";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "./firebase";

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
    id: "m8", title: { am: "ክፍት መንግሥት፣ ግልጽነትና የዜጎች ተሳትፎ", en: "Open Government, Transparency and Participation", om: "Mootummaa Banaamaa fi Hirmaannaa Lammiilee" },
    body: {
      am: ["ክፍት መንግሥት መረጃን በሕግና በግላዊነት ጥበቃ ወሰን ውስጥ በግልጽ ማቅረብን፣ ዜጎችን በውሳኔ ሂደት ማሳተፍንና ለውጤት ተጠያቂ መሆንን ያካትታል።", "የዲጂታል ቅሬታ ማቅረቢያ፣ የሕዝብ ምክክር፣ የበጀት መረጃ ማቅረብና የአገልግሎት ክትትል የተሳትፎ መንገዶች ናቸው። የሚታተም መረጃ ትክክለኛ፣ ወቅታዊ፣ ሊገኝ የሚችልና ለመረዳት ቀላል መሆን አለበት።"],
      en: ["Open government makes appropriate public information available, involves citizens in decisions, and holds institutions accountable, while respecting legal limits and privacy.", "Digital complaints, public consultations, budget information, and service tracking can support participation. Published information should be accurate, current, accessible, and understandable."],
      om: ["Mootummaan banaamaan odeeffannoo uummataa seeraa fi iccitii eeguu kabajuun ifatti dhiyeessa, lammiilee murtii keessatti hirmaachisa, bu’aa irrattis itti gaafatama.", "Komii dijitaalaa, marii uummataa, odeeffannoo baajataa fi hordoffiin tajaajilaa hirmaannaa ni cimsu. Odeeffannoon maxxanfamu sirrii, yeroo isaa eeggate, dhaqqabamaa fi hubachuuf salphaa ta’uu qaba."]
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

const quiz = [
  { q: { am: "ኢ-ገቨርናንስ በዋናነት ምንን ይጠቀማል?", en: "What does e-governance primarily use?", om: "E-Governance irra caalaa maal fayyadama?" }, o: [
    { am: "የመረጃና የመገናኛ ቴክኖሎጂ", en: "Information and communication technology", om: "Teeknooloojii odeeffannoo fi qunnamtii" },
    { am: "ወረቀት ብቻ", en: "Paper only", om: "Waraqaa qofa" },
    { am: "የአካል ስብሰባ ብቻ", en: "Physical meetings only", om: "Walga’ii qaamaa qofa" },
    { am: "ማህደር ብቻ", en: "Archives only", om: "Kuusaa qofa" }
  ], a: 0 },
  { q: { am: "የኢ-ገቨርናንስ ዋና መርህ የትኛው ነው?", en: "Which is a core e-governance principle?", om: "Bu’uura E-Governance keessaa kami?" }, o: [
    { am: "መረጃን መደበቅ", en: "Hiding information", om: "Odeeffannoo dhoksuu" },
    { am: "ግልጽነትና ተጠያቂነት", en: "Transparency and accountability", om: "Iftoomina fi itti gaafatamummaa" },
    { am: "አገልግሎትን ማዘግየት", en: "Delaying services", om: "Tajaajila harkisuu" },
    { am: "የዜጎችን ተሳትፎ መከልከል", en: "Preventing citizen participation", om: "Hirmaannaa lammiilee dhorkuu" }
  ], a: 1 },
  { q: { am: "G2C ምን ማለት ነው?", en: "What does G2C mean?", om: "G2C jechuun maal jechuudha?" }, o: [
    { am: "መንግሥት ለዜጋ", en: "Government to Citizen", om: "Mootummaa irraa gara lammii" },
    { am: "መንግሥት ለንግድ", en: "Government to Business", om: "Mootummaa irraa gara daldalaa" },
    { am: "መንግሥት ለሠራተኛ", en: "Government to Employee", om: "Mootummaa irraa gara hojjetaa" },
    { am: "መንግሥት ለመንግሥት", en: "Government to Government", om: "Mootummaa irraa gara mootummaa" }
  ], a: 0 },
  { q: { am: "G2G የሚያመለክተው ምንድን ነው?", en: "What does G2G describe?", om: "G2G maal ibsa?" }, o: [
    { am: "ከዜጋ ጋር ግንኙነት", en: "Engagement with citizens", om: "Hariiroo lammiilee waliin" },
    { am: "በመንግሥት ተቋማት መካከል ልውውጥ", en: "Exchange between government institutions", om: "Dhaabbilee mootummaa gidduutti wal-jijjiirraa" },
    { am: "የንግድ ፈቃድ", en: "Business licensing", om: "Hayyama daldalaa" },
    { am: "የግል ግዢ", en: "Private shopping", om: "Bittaa dhuunfaa" }
  ], a: 1 },
  { q: { am: "የመረጃ ደህንነት ሶስቱ መሠረታዊ ግቦች የትኞቹ ናቸው?", en: "What are the three core goals of information security?", om: "Kaayyoon nageenya odeeffannoo sadii maal fa’i?" }, o: [
    { am: "ፍጥነት፣ ወጪ፣ ቀለም", en: "Speed, cost, colour", om: "Saffisa, baasii, halluu" },
    { am: "ሚስጥራዊነት፣ ትክክለኛነት፣ ተገኝነት", en: "Confidentiality, integrity, availability", om: "Iccitii, guutummaa, argamuu" },
    { am: "ምዝገባ፣ ማተም፣ መሰረዝ", en: "Register, print, delete", om: "Galmeessuu, maxxansuu, haquu" },
    { am: "ስም፣ አድራሻ፣ ስልክ", en: "Name, address, phone", om: "Maqaa, teessoo, bilbila" }
  ], a: 1 },
  { q: { am: "Interoperability ምንን ያመለክታል?", en: "What does interoperability mean?", om: "Interoperability jechuun maal?" }, o: [
    { am: "ሥርዓቶች መረጃ መለዋወጥና መረዳት መቻላቸው", en: "Systems can exchange and understand data", om: "Sirnoonni odeeffannoo wal jijjiiruu fi hubachuu danda’uu" },
    { am: "ኮምፒውተርን ማጥፋት", en: "Turning off computers", om: "Kompiitara dhaamsuu" },
    { am: "ፋይል መደበቅ", en: "Hiding files", om: "Faayila dhoksuu" },
    { am: "ወረቀት ማተም", en: "Printing paper", om: "Waraqaa maxxansuu" }
  ], a: 0 },
  { q: { am: "Authentication ምንን ያረጋግጣል?", en: "What does authentication verify?", om: "Authentication maal mirkaneessa?" }, o: [
    { am: "የተጠቃሚውን ማንነት", en: "The user's identity", om: "Eenummaa fayyadamaa" },
    { am: "የኢንተርኔት ፍጥነት", en: "Internet speed", om: "Saffisa interneetii" },
    { am: "የሰነድ ቀለም", en: "Document colour", om: "Halluu sanadaa" },
    { am: "የማያ መጠን", en: "Screen size", om: "Hammamtaa iskiriinii" }
  ], a: 0 },
  { q: { am: "የዲጂታል አገልግሎት ፕሮጀክት በምን መጀመር አለበት?", en: "What should a digital service project start with?", om: "Pirojektiin tajaajila dijitaalaa maal irraa jalqabuu qaba?" }, o: [
    { am: "ያለ ዕቅድ ሶፍትዌር መግዛት", en: "Buying software without a plan", om: "Karoora malee sooftiweerii bituu" },
    { am: "ግልጽ ችግርና የሚለካ ዓላማ", en: "A clear problem and measurable objective", om: "Rakkoo ifaa fi kaayyoo safaramuu danda’u" },
    { am: "ሁሉንም ሂደት በአንድ ጊዜ መቀየር", en: "Changing every process at once", om: "Adeemsa hunda yeroo tokko jijjiiruu" },
    { am: "የተጠቃሚ ፍላጎትን መተው", en: "Ignoring user needs", om: "Fedhii fayyadamtootaa dhiisuu" }
  ], a: 1 },
  { q: { am: "በወረዳ ደረጃ የዲጂታል ፕሮጀክት ስኬት እንዴት ይለካል?", en: "How can a woreda measure digital project success?", om: "Aanaan milkaa’ina pirojektii dijitaalaa akkamitti madaala?" }, o: [
    { am: "በተገዛው ኮምፒውተር ብዛት ብቻ", en: "Only by the number of computers purchased", om: "Baay’ina kompiitaraa bitame qofaan" },
    { am: "በአገልግሎት ጊዜ፣ ወጪ፣ እርካታና የስህተት መጠን", en: "By service time, cost, satisfaction, and error rate", om: "Yeroo tajaajilaa, baasii, quufinsa fi dogoggoraan" },
    { am: "በሎጎ ቀለም", en: "By logo colour", om: "Halluu asxaa dhaabbataatiin" },
    { am: "በሰነድ ብዛት ብቻ", en: "Only by the number of documents", om: "Baay’ina sanadaa qofaan" }
  ], a: 1 }
];

const ui = {
  am: { intro: "ይህ ኮርስ የኢ-ገቨርናንስን መሠረታዊ ግንዛቤ፣ የዲጂታል አገልግሎት ንድፍ፣ የመረጃ ጥበቃና ተግባራዊ አተገባበርን ያስተምራል።", modules: "የትምህርት ሞጁሎች", complete: "ጨርሻለሁ", done: "ተጠናቋል", progress: "እድገት", quiz: "የመጨረሻ ሙከራ", submit: "መልሶችን አስገባ", retry: "እንደገና ሞክር", score: "ውጤት", pass: "አልፈሃል", fail: "ለማለፍ 70% ያስፈልጋል", mark: "የማለፊያ ውጤት", loading: "በመጫን ላይ...", saved: "እድገትህ ተቀምጧል።", error: "እድገትን ማስቀመጥ አልተቻለም።", note: "ማስታወሻ፦ ይህ የመማር ራስ-ምዘና ሙከራ ነው፤ ኦፊሴላዊ የሰርተፊኬት ፈተና አይደለም።", certificate: "ኦፊሴላዊ ሰርተፊኬት በአሁኑ ደረጃ አልተሰጠም።" },
  en: { intro: "This course introduces e-governance foundations, digital service design, data protection, and practical implementation.", modules: "Learning modules", complete: "Mark complete", done: "Completed", progress: "Progress", quiz: "Final knowledge check", submit: "Submit answers", retry: "Try again", score: "Score", pass: "Passed", fail: "A score of 70% is required", mark: "Pass mark", loading: "Loading...", saved: "Your progress has been saved.", error: "Could not save your progress.", note: "Note: This is a learning self-assessment, not the official certificate examination.", certificate: "An official certificate has not been issued at this stage." },
  om: { intro: "Koorsiin kun bu’uura E-Governance, saxaxa tajaajila dijitaalaa, eegumsa odeeffannoo fi hojiirra oolmaa barsiisa.", modules: "Moojuloota barnootaa", complete: "Xumurame mallatteessi", done: "Xumurameera", progress: "Adeemsa", quiz: "Qormaata beekumsaa xumuraa", submit: "Deebii ergi", retry: "Irra deebi’ii yaali", score: "Qabxii", pass: "Darbitteetta", fail: "Darbuuf 70% barbaachisa", mark: "Qabxii darbuuf", loading: "Fe'amaa jira...", saved: "Adeemsi barnootaa kee olkaa'ameera.", error: "Adeemsa olkaa'uun hin danda'amne.", note: "Hubachiisa: Kun of-madaallii barnootaati; qormaata ragaa ofiisaa miti.", certificate: "Sadarkaa kana irratti ragaan ofiisaa hin kennamne." }
};

export default function EGovernance({ user, language = "am" }) {
  const lang = ui[language] ? language : "am";
  const t = ui[lang];
  const [completed, setCompleted] = useState([]);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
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

  const percent = useMemo(() => Math.round((completed.length / lessons.length) * 100), [completed]);
  const toggleLesson = async (lessonId, checked) => {
    const next = checked ? [...new Set([...completed, lessonId])] : completed.filter(id => id !== lessonId);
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

  const submitQuiz = event => {
    event.preventDefault();
    const correct = quiz.reduce((total, item, index) => total + (Number(answers[index]) === item.a ? 1 : 0), 0);
    setResult({ correct, total: quiz.length, score: Math.round((correct / quiz.length) * 100) });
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
          <span>{quiz.length} {lang === "en" ? "questions" : lang === "om" ? "gaaffii" : "ጥያቄዎች"}</span>
          <span>{t.mark}: {PASS_MARK}%</span>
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
            <label className="egov-check">
              <input type="checkbox" checked={completed.includes(lesson.id)} onChange={event => toggleLesson(lesson.id, event.target.checked)} disabled={saving} />
              {completed.includes(lesson.id) ? t.done : t.complete}
            </label>
          </article>
        ))}
      </div>

      <section className="egov-quiz">
        <h3>{t.quiz}</h3>
        <p>{t.note}</p>
        {result ? (
          <div className="egov-result" role="status">
            <strong>{t.score}: {result.score}% ({result.correct}/{result.total})</strong>
            <p className={result.score >= PASS_MARK ? "egov-pass" : "egov-fail"}>{result.score >= PASS_MARK ? t.pass : t.fail}</p>
            <p>{t.certificate}</p>
            <button type="button" onClick={() => { setAnswers({}); setResult(null); }}>{t.retry}</button>
          </div>
        ) : (
          <form onSubmit={submitQuiz}>
            {quiz.map((item, index) => (
              <fieldset className="egov-question" key={index}>
                <legend>{index + 1}. {item.q[lang]}</legend>
                {item.o.map((option, optionIndex) => (
                  <label key={optionIndex}>
                    <input type="radio" name={"egov-q-" + index} value={optionIndex} checked={Number(answers[index]) === optionIndex} onChange={() => setAnswers(previous => ({ ...previous, [index]: String(optionIndex) }))} required />
                    {option[lang]}
                  </label>
                ))}
              </fieldset>
            ))}
            <button type="submit" disabled={Object.keys(answers).length !== quiz.length}>{t.submit}</button>
          </form>
        )}
      </section>
      {message && <p role="status" className="egov-message">{message}</p>}
    </section>
  );
}
