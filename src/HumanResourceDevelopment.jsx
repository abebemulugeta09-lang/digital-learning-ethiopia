import { useEffect, useState } from "react";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "./firebase";
import { getExamQuestions, submitExam } from "./examApi";

const COURSE_ID = "human-resource-competency-institutional-development-v1";

const modules = [
  {
    id: "m1",
    title: {
      am: "የሰው ሀብት አስተዳደር መሠረቶች",
      en: "Foundations of Human Resource Management",
      om: "Bu'uura Bulchiinsa Qabeenya Namaa"
    },
    body: {
      am: [
        "የሰው ሀብት አስተዳደር በተቋም ውስጥ ያሉ ሰዎችን መሳብ፣ መመደብ፣ ማሳደግ፣ ማነሳሳትና ማቆየት የሚያስችል የተቀናጀ ሂደት ነው። ዓላማው የተቋሙን ግቦች ከሰራተኞች ብቃትና ፍላጎት ጋር ማጣጣም ነው።",
        "የሰው ሀብት ዋና ተግባራት የሰው ኃይል ዕቅድ፣ የሥራ ትንተና፣ ምልመላና ምደባ፣ ስልጠናና እድገት፣ የአፈጻጸም አስተዳደር፣ የሰራተኛ ግንኙነትና የሥራ አካባቢ ደህንነት ናቸው።",
        "ውጤታማ አስተዳደር በፍትሃዊነት፣ በግልጽነት፣ በሕግ ማክበር፣ በብቃት ላይ በተመሠረተ ውሳኔና በሰራተኛ ክብር ላይ ይመሰረታል። የሰው ሀብት ክፍል የሰነድ አስተዳዳሪ ብቻ ሳይሆን የተቋሙ ስትራቴጂክ አጋር መሆን አለበት።"
      ],
      en: [
        "Human resource management is the integrated process of attracting, placing, developing, motivating, and retaining people in an organization. Its purpose is to align organizational goals with employee capabilities and needs.",
        "Core HR functions include workforce planning, job analysis, recruitment and selection, learning and development, performance management, employee relations, and workplace health and safety.",
        "Effective HR management is grounded in fairness, transparency, legal compliance, competency-based decisions, and respect for employees. HR should act as a strategic partner, not only as a records office."
      ],
      om: [
        "Bulchiinsi qabeenya namaa adeemsa walitti hidhame kan namoota dhaabbata keessatti hawwachuu, ramaduu, guddisuu, kakaasuu fi tursiisuudha. Kaayyoon isaa galma dhaabbataa dandeettii fi fedhii hojjettootaa waliin walsimsiisuudha.",
        "Hojiiwwan ijoo HR karoora humna namaa, xiinxala hojii, qacaruu fi filannoo, leenjii fi guddina, bulchiinsa raawwii, hariiroo hojjettootaa fi nageenya bakka hojii of keessatti qabatu.",
        "Bulchiinsi HR bu'a qabeessi haqa qabeessummaa, iftoomina, seera kabajuu, murtii dandeettii irratti hundaa'e fi kabaja hojjettootaa irratti hundaa'a. HR waajjira galmee qofa osoo hin taane michuu tarsiimoo dhaabbataa ta'uu qaba."
      ]
    },
    activity: {
      am: "በተቋምዎ ውስጥ ያሉ አምስት ዋና የሰው ሀብት ተግባራትን ይዘርዝሩ፤ ከእያንዳንዱም አንድ የማሻሻያ እርምጃ ይጻፉ።",
      en: "List five major HR functions in your organization and identify one improvement for each.",
      om: "Hojiiwwan HR ijoo shan dhaabbata keessan keessatti tarreessaa; tokkoon tokkoo isaanii irratti fooyya'iinsa tokko barreessaa."
    }
  },
  {
    id: "m2",
    title: {
      am: "ስትራቴጂካዊ የሰው ኃይል ዕቅድና የሥራ ትንተና",
      en: "Strategic Workforce Planning and Job Analysis",
      om: "Karoora Humna Namaa Tarsiimoo fi Xiinxala Hojii"
    },
    body: {
      am: [
        "የሰው ኃይል ዕቅድ ተቋሙ የወደፊት ግቦቹን ለማሳካት ስንት ሰራተኛ፣ በምን ዓይነት ሙያ፣ በየትኛው ቦታና በምን ጊዜ እንደሚያስፈልገው የሚተነትን ሂደት ነው። የአሁኑን ሁኔታና የወደፊት ፍላጎት ያነጻጽራል።",
        "የዕቅድ ደረጃዎች፦ የተቋሙን ስትራቴጂ መረዳት፣ ያለውን የሰው ኃይል መተንተን፣ የወደፊት ፍላጎትን መተንበይ፣ የክፍተት ትንተና ማድረግና የመፍትሄ ዕቅድ ማዘጋጀት ናቸው።",
        "የሥራ ትንተና የአንድን የሥራ መደብ ዓላማ፣ ተግባር፣ ኃላፊነት፣ ሥልጣንና የሚፈለጉ ብቃቶች ይለያል። የሥራ መግለጫ ምን መሥራት እንዳለበት ሲገልጽ፣ የሰው መስፈርት ሥራውን የሚያከናውን ሰው ምን ብቃት እንዳለው ይገልጻል።"
      ],
      en: [
        "Workforce planning determines how many employees, with which skills, in which locations, and at what time an organization needs to achieve future goals. It compares current capacity with future demand.",
        "The process includes understanding organizational strategy, analyzing the current workforce, forecasting future demand and supply, identifying gaps, and preparing actions such as development, redeployment, recruitment, or succession.",
        "Job analysis identifies the purpose, duties, responsibilities, authority, and competencies of a role. A job description explains the work to be done; a person specification explains the qualifications and capabilities needed to do it."
      ],
      om: [
        "Karoora humna namaa dhaabbanni galma isaa gara fuulduraa galmaan ga'uuf hojjettoota meeqa, ogummaa akkamii, bakka kamitti fi yeroo kamitti akka barbaadu murteessa. Dandeettii amma jiru fedhii gara fuulduraa waliin wal bira qaba.",
        "Adeemsi isaa tarsiimoo dhaabbataa hubachuu, humna namaa jiru xiinxaluu, fedhii fi dhiyeessii gara fuulduraa tilmaamuu, hanqina adda baasuu fi tarkaanfii akka leenjii, ramaddii jijjiiruu, qacaruu ykn bakka bu'aa qopheessuu murteessuu of keessatti qabata.",
        "Xiinxalli hojii kaayyoo, hojiiwwan, itti gaafatamummaa, aangoo fi dandeettii barbaachisu adda baasa. Ibsi hojii hojii raawwatamuu qabu ibsa; ulaagaaleen namaa immoo dandeettii nama hojii sana raawwatuu qabu ibsu."
      ]
    },
    activity: {
      am: "አንድ የሥራ መደብ ይምረጡ፤ ዓላማውን፣ አምስት ተግባራትንና ለሥራው የሚያስፈልጉ አምስት ብቃቶችን ይጻፉ።",
      en: "Choose one job role and write its purpose, five key duties, and five required competencies.",
      om: "Gahee hojii tokko filadhaa; kaayyoo isaa, hojiiwwan ijoo shan fi dandeettiiwwan barbaachisan shan barreessaa."
    }
  },
  {
    id: "m3",
    title: {
      am: "የብቃት ማዕቀፍና የክህሎት ክፍተት ትንተና",
      en: "Competency Framework and Skills-Gap Analysis",
      om: "Madaallii Dandeettii fi Xiinxala Hanqina Ogummaa"
    },
    body: {
      am: [
        "ብቃት ማለት ሥራን በውጤታማነት ለማከናወን የሚያስፈልጉ ዕውቀት፣ ክህሎት፣ ባህሪና አመለካከት ድምር ነው። ብቃት ከሥራ ውጤት ጋር በግልጽ መያያዝ አለበት።",
        "የብቃት ማዕቀፍ የጋራ ብቃቶችን፣ የአመራር ብቃቶችንና ለተወሰኑ ሙያዎች የሚያስፈልጉ ቴክኒካዊ ብቃቶችን ይለያል። ለእያንዳንዱ ብቃት የሚታይ የባህሪ መግለጫና የብቃት ደረጃ መወሰን ይጠቅማል።",
        "የክፍተት ትንተና የሚፈለገውን የብቃት ደረጃ ከአሁኑ ደረጃ ጋር ያነጻጽራል። መፍትሄው ሁልጊዜ ስልጠና ብቻ አይደለም፤ ግልጽ የሥራ መመሪያ፣ መሣሪያ፣ የሥራ አደረጃጀት ወይም የአመራር ድጋፍ ሊያስፈልግ ይችላል።"
      ],
      en: [
        "Competency is the combination of knowledge, skills, behaviors, and attitudes required to perform work effectively. Competencies should be linked to observable work results.",
        "A competency framework distinguishes core competencies shared by all staff, leadership competencies, and technical competencies required for specific professions. Each competency should have behavioral indicators and proficiency levels.",
        "A skills-gap analysis compares required proficiency with current capability. Training is not always the answer: clearer procedures, better tools, redesigned work, or stronger management support may be needed."
      ],
      om: [
        "Dandeettiin walitti qabama beekumsa, ogummaa, amala fi ilaalcha hojii bu'a qabeessa ta'een raawwachuuf barbaachisuudha. Dandeettiin bu'aa hojii mul'atu waliin walqabachuu qaba.",
        "Madaalliin dandeettii dandeettii waliinii hojjettoota hundaaf barbaachisu, dandeettii hoggansaa fi dandeettii teeknikaa hojii murtaa'eef barbaachisu adda baasa. Dandeettii tokkoon tokkoo isaaf amala mul'atu fi sadarkaa dandeettii ibsuun ni gargaara.",
        "Xiinxalli hanqina ogummaa sadarkaa barbaadamu dandeettii amma jiru waliin wal bira qaba. Deebiin yeroo hunda leenjii qofa miti; qajeelfama ifa, meeshaa gaarii, qindaa'ina hojii ykn deeggarsa hoggansaa barbaachisuu danda'a."
      ]
    },
    activity: {
      am: "ለአንድ የሥራ መደብ ሦስት ብቃቶችን በ1–4 ደረጃ ይመዝኑ፤ የሚታየውን ክፍተትና የማሻሻያ መንገድ ይጻፉ።",
      en: "Rate three competencies for one role on a 1–4 scale, then identify the gap and an appropriate improvement action.",
      om: "Dandeettii sadii gahee hojii tokkoof sadarkaa 1–4 irratti madaalaa; hanqina fi tarkaanfii fooyya'iinsaa barreessaa."
    }
  },
  {
    id: "m4",
    title: {
      am: "ምልመላ፣ ምርጫ፣ ምደባና የሰራተኛ ማስተዋወቅ",
      en: "Recruitment, Selection, Placement and Onboarding",
      om: "Qacaruu, Filannoo, Ramaddii fi Simannaa Hojjetaa"
    },
    body: {
      am: [
        "ምልመላ ተገቢ ብቃት ያላቸውን እጩዎች ወደ የሥራ ዕድል መሳብ ነው። ምርጫ ደግሞ ከሥራው መስፈርት ጋር በሚዛመድ ፍትሃዊና ማስረጃ ላይ በተመሠረተ ዘዴ ተስማሚውን እጩ መለየት ነው።",
        "የምርጫ ዘዴዎች የሰነድ ምርመራ፣ መዋቅራዊ ቃለ መጠይቅ፣ ተግባራዊ ፈተናና የማጣቀሻ ማረጋገጫ ሊያካትቱ ይችላሉ። ጥያቄዎችና የውጤት መመዘኛዎች ከቅድሚያ መዘጋጀት አለባቸው።",
        "ምደባ የተመረጠውን ሰው ከችሎታውና ከሥራው ፍላጎት ጋር ማጣጣም ነው። የመጀመሪያ ማስተዋወቅ የተቋሙን ተልዕኮ፣ ደንብ፣ የሥራ ሂደት፣ ቴክኖሎጂና የሚጠበቁ ውጤቶች እንዲረዳ ያግዛል።"
      ],
      en: [
        "Recruitment attracts qualified candidates to a vacancy. Selection identifies the best match through fair, job-related, evidence-based methods.",
        "Selection methods may include application screening, structured interviews, work-sample tests, and reference checks. Questions and scoring criteria should be prepared in advance and applied consistently.",
        "Placement matches the selected person to the role and its requirements. Onboarding helps new employees understand the mission, policies, workflows, technology, colleagues, and expected results."
      ],
      om: [
        "Qacaruun namoota dandeettii qaban gara carraa hojii hawwachuudha. Filannoon mala haqa qabeessa, hojii wajjin walqabatu fi ragaa irratti hundaa'een nama hojii sanaaf mijatu adda baasa.",
        "Malli filannoo qorannoo iyyannoo, gaaffii fi deebii qindaa'e, qorannoo hojii qabatamaa fi mirkaneessa wabii of keessatti qabachuu danda'a. Gaaffii fi ulaagaaleen qabxii dursee qophaa'uu qabu.",
        "Ramaddiin nama filatame dandeettii fi fedhii hojii waliin walsimsiisa. Simannaan hojjetaa haaraan ergama, seera, adeemsa hojii, teeknooloojii, hiriyoota hojii fi bu'aa irraa eegamu akka hubatu gargaara."
      ]
    },
    activity: {
      am: "ለአንድ የሥራ መደብ ሦስት የቃለ መጠይቅ ጥያቄዎችና የመመዘኛ መስፈርቶች ያዘጋጁ።",
      en: "Prepare three structured interview questions and scoring criteria for a specific job.",
      om: "Gahee hojii murtaa'eef gaaffilee af-gaaffii qindaa'an sadii fi ulaagaalee madaallii qopheessaa."
    }
  },
  {
    id: "m5",
    title: {
      am: "ስልጠና፣ የሙያ እድገትና የዕውቀት ማስተላለፍ",
      en: "Learning, Career Development and Knowledge Transfer",
      om: "Leenjii, Guddina Ogummaa fi Dabarsa Beekumsaa"
    },
    body: {
      am: [
        "የስልጠና ፍላጎት ትንተና በተቋም፣ በሥራ መደብና በግለሰብ ደረጃ ይካሄዳል። የሚፈለገውን ውጤት፣ ያለውን ብቃትና የአፈጻጸም ክፍተት በማነጻጸር የስልጠና ቅድሚያ ይወሰናል።",
        "የስልጠና ዕቅድ የመማር ዓላማ፣ ተሳታፊ፣ ይዘት፣ ዘዴ፣ ጊዜ፣ አሰልጣኝ፣ በጀትና የውጤት መለኪያ ሊያካትት ይገባል። ስልጠና በክፍል ውስጥ ብቻ ሳይሆን በሥራ ላይ ልምምድ፣ አማካሪነትና የልምድ ልውውጥ ሊደገፍ ይችላል።",
        "የሙያ እድገት የሰራተኛውን የረጅም ጊዜ የሥራ ጉዞ ከተቋሙ የወደፊት ፍላጎት ጋር ያገናኛል። የተቋማዊ ዕውቀት እንዳይጠፋ ሰነድ ማድረግ፣ የልምድ ማካፈልና የተተኪ ዝግጅት ያስፈልጋሉ።"
      ],
      en: [
        "Training-needs analysis takes place at organizational, job, and individual levels. It compares required results and competencies with current performance to identify learning priorities.",
        "A learning plan should specify objectives, participants, content, methods, schedule, facilitators, budget, and measures of success. Learning can include classroom sessions, workplace practice, coaching, mentoring, and peer exchange.",
        "Career development connects an employee's longer-term growth with future organizational needs. Documentation, knowledge sharing, and succession preparation help prevent critical institutional knowledge from being lost."
      ],
      om: [
        "Xiinxalli fedhii leenjii sadarkaa dhaabbataa, gahee hojii fi nama dhuunfaa irratti gaggeeffama. Bu'aa fi dandeettii barbaadamu raawwii amma jiru waliin wal bira qabuun dursa leenjii murteessa.",
        "Karoora leenjii kaayyoo barachuu, hirmaattota, qabiyyee, mala, sagantaa, leenjisaa, baajata fi safartuu milkaa'inaa ibsuu qaba. Leenjiin kutaa keessatti qofa osoo hin taane shaakala hojii, gorsa fi muuxannoo wal jijjiiruu of keessatti qabachuu danda'a.",
        "Guddinni ogummaa guddina yeroo dheeraa hojjetaa fedhii gara fuulduraa dhaabbataa waliin walqabsiisa. Beekumsi dhaabbataa akka hin badneef galmeessuu, beekumsa waliif qooduu fi bakka bu'aa qopheessuun barbaachisaadha."
      ]
    },
    activity: {
      am: "ለአንድ የብቃት ክፍተት የስልጠና ዕቅድ ያዘጋጁ፤ ዓላማ፣ ተሳታፊ፣ ዘዴ፣ ጊዜና የስኬት መለኪያ ያካትቱ።",
      en: "Create a learning plan for one competency gap, including an objective, participants, method, schedule, and success measure.",
      om: "Hanqina dandeettii tokkoof karoora leenjii kaayyoo, hirmaattota, mala, sagantaa fi safartuu milkaa'inaa qabu qopheessaa."
    }
  },
  {
    id: "m6",
    title: {
      am: "የሥራ አፈጻጸም አስተዳደርና ግብረ መልስ",
      en: "Performance Management and Feedback",
      om: "Bulchiinsa Raawwii Hojii fi Deebii"
    },
    body: {
      am: [
        "የሥራ አፈጻጸም አስተዳደር ዓላማዎችን ከተቋሙ ግቦች ጋር ያገናኛል። የሥራ ዕቅድ፣ ቀጣይ ክትትል፣ ውይይት፣ ግብረ መልስ፣ ግምገማና የማሻሻያ እርምጃ ያካትታል።",
        "ግቦች ግልጽና ሊለኩ የሚችሉ መሆን አለባቸው። የውጤት መለኪያዎች ጥራትን፣ ብዛትን፣ ጊዜን፣ ወጪንና የተገልጋይ እርካታን ሊያካትቱ ይችላሉ። መለኪያዎች ከሥራው ባህሪ ጋር መጣጣም አለባቸው።",
        "ግብረ መልስ በጊዜው፣ በማስረጃ ላይ ተመስርቶና በአክብሮት መሰጠት አለበት። የግምገማ ውይይት ስኬቶችን፣ እንቅፋቶችን፣ የድጋፍ ፍላጎትንና ቀጣይ ግቦችን በጋራ ይወስናል።"
      ],
      en: [
        "Performance management aligns individual objectives with organizational goals. It includes work planning, ongoing monitoring, conversations, feedback, review, and improvement actions.",
        "Objectives should be clear and measurable. Indicators may cover quality, quantity, timeliness, cost, and citizen or customer satisfaction. Measures must fit the nature of the role.",
        "Feedback should be timely, evidence-based, specific, and respectful. A review conversation should recognize achievements, explore barriers and support needs, and agree on next steps."
      ],
      om: [
        "Bulchiinsi raawwii hojii kaayyoo nama dhuunfaa galma dhaabbataa waliin walqabsiisa. Karoora hojii, hordoffii itti fufiinsa qabu, marii, deebii, gamaaggama fi tarkaanfii fooyya'iinsaa of keessatti qabata.",
        "Kaayyoon ifaa fi safaramuu danda'u ta'uu qaba. Safartuun qulqullina, baay'ina, yeroo, baasii fi quufa lammiilee ykn maamilaa hammachuu danda'a. Safartuun amala hojii waliin walsimuu qaba.",
        "Deebiin yeroo isaa eeggate, ragaa irratti hundaa'e, ifa fi kabajaan kennamuu qaba. Mariin gamaaggamaa milkaa'ina, gufuu, fedhii deeggarsaa fi tarkaanfii itti aanu waliin murteessa."
      ]
    },
    activity: {
      am: "ለአንድ የሥራ መደብ ሦስት የውጤት መለኪያዎችን፣ ዒላማና የማስረጃ ምንጭ ይወስኑ።",
      en: "Define three performance indicators, targets, and evidence sources for one role.",
      om: "Gahee hojii tokkoof safartuu raawwii sadii, galma fi madda ragaa murteessaa."
    }
  },
  {
    id: "m7",
    title: {
      am: "አመራር፣ የሰራተኛ ተሳትፎና የሥራ ባህል",
      en: "Leadership, Employee Engagement and Workplace Culture",
      om: "Hoggansa, Hirmaannaa Hojjettootaa fi Aadaa Hojii"
    },
    body: {
      am: [
        "ውጤታማ አመራር አቅጣጫ ይሰጣል፣ ውሳኔ ያደርጋል፣ ሰራተኞችን ያበረታታል፣ እንቅፋቶችን ያስወግዳልና ተጠያቂነትን ያጠናክራል። አመራር በትዕዛዝ ብቻ ሳይሆን በምሳሌነትና በማዳመጥ ይገነባል።",
        "የሰራተኛ ተሳትፎ ሰራተኞች በውሳኔ፣ በችግር ፈቺ ሂደትና በማሻሻያ ሀሳብ ላይ በትርጉም ያለው መንገድ መሳተፋቸው ነው። እውቅና፣ ፍትሃዊ አያያዝ፣ የሙያ እድገትና ግልጽ ግንኙነት ተነሳሽነትን ያጠናክራሉ።",
        "ጠንካራ የሥራ ባህል በታማኝነት፣ በትብብር፣ በተገልጋይ ተኮርነት፣ በፈጠራና በተጠያቂነት ይታወቃል። ግጭት ሲፈጠር በማዳመጥ፣ በእውነታ ላይ በመመርኮዝና በፍትሃዊ ሂደት መፍታት ያስፈልጋል።"
      ],
      en: [
        "Effective leaders provide direction, make decisions, motivate people, remove barriers, and strengthen accountability. Leadership is built through example and listening, not only through instructions.",
        "Employee engagement means staff have meaningful opportunities to contribute to decisions, problem-solving, and improvement. Recognition, fair treatment, career development, and clear communication strengthen motivation.",
        "A healthy workplace culture is characterized by integrity, collaboration, service orientation, innovation, and accountability. Conflicts should be handled through listening, facts, and fair procedures."
      ],
      om: [
        "Hoggansi bu'a qabeessi kallattii kenna, murtii kenna, hojjettoota kakaasa, gufuu fura fi itti gaafatamummaa cimsaa. Hoggansi fakkeenya ta'uu fi dhaggeeffachuun ijaarama; ajaja kennuu qofaan miti.",
        "Hirmaannaan hojjettootaa hojjettoonni murtii, furmaata rakkoo fi fooyya'iinsa irratti gumaacha hiika qabu akka godhan carraa argachuudha. Beekamtii, haqa qabeessummaa, guddina ogummaa fi qunnamtiin ifaan kaka'umsa cimsu.",
        "Aadaan hojii fayyaaleessi amanamummaa, tumsaa, tajaajila irratti xiyyeeffachuu, kalaqa fi itti gaafatamummaan beekama. Walitti bu'iinsi dhaggeeffachuu, ragaa fi adeemsa haqa qabeessa fayyadamuun furamuu qaba."
      ]
    },
    activity: {
      am: "በሥራ ቦታ የሰራተኛ ተሳትፎን ለማሳደግ ሦስት ተግባራዊ እርምጃዎችን ይጻፉ።",
      en: "Write three practical actions to increase employee engagement in your workplace.",
      om: "Bakka hojii keessanitti hirmaannaa hojjettootaa guddisuuf tarkaanfii qabatamaa sadii barreessaa."
    }
  },
  {
    id: "m8",
    title: {
      am: "ተቋማዊ እድገት፣ የለውጥ አስተዳደርና ዲጂታል HR",
      en: "Organizational Development, Change Management and Digital HR",
      om: "Guddina Dhaabbataa, Bulchiinsa Jijjiiramaa fi HR Dijitaalaa"
    },
    body: {
      am: [
        "ተቋማዊ እድገት የተቋሙን አደረጃጀት፣ አሠራር፣ ባህል፣ አመራርና ብቃት በተቀናጀ መንገድ ማሻሻል ነው። ለውጥ ከችግር ትንተና፣ ከግልጽ ራዕይና ከተሳታፊዎች ጋር በመስማማት መጀመር አለበት።",
        "የለውጥ አስተዳደር የለውጡን ምክንያት ማብራራት፣ ባለድርሻዎችን ማሳተፍ፣ የሚያስፈልገውን ብቃት ማሳደግ፣ አፈጻጸምን መደገፍና ውጤቱን መከታተል ያካትታል። የሰራተኛ ስጋትን በመረጃና በውይይት መመለስ ይገባል።",
        "ዲጂታል HR የሰራተኛ መረጃ፣ የስልጠና መዝገብ፣ የአፈጻጸም ክትትልና ሪፖርትን በደህንነት በዲጂታል ስርዓት ማስተዳደር ነው። የግል መረጃ ጥበቃ፣ የመዳረሻ ፈቃድ፣ ትክክለኛነትና የመረጃ ምትኬ ወሳኝ ናቸው።"
      ],
      en: [
        "Organizational development improves structure, processes, culture, leadership, and capability in a coordinated way. Change should begin with diagnosis, a clear case for change, and engagement with affected people.",
        "Change management explains why change is needed, involves stakeholders, builds required capability, supports implementation, and monitors results. Employee concerns should be addressed through evidence and dialogue.",
        "Digital HR uses secure systems to manage employee records, learning histories, performance monitoring, and reporting. Privacy, role-based access, data accuracy, and reliable backups are essential."
      ],
      om: [
        "Guddinni dhaabbataa caasaa, adeemsa hojii, aadaa, hoggansa fi dandeettii dhaabbataa karaa walitti hidhameen fooyyessuudha. Jijjiiramni xiinxala rakkoo, sababa ifa ta'e fi hirmaannaa namoota dhimmi ilaallatuun jalqabamuu qaba.",
        "Bulchiinsi jijjiiramaa sababaa jijjiiramaa ibsuu, qaamolee hirmaachisuu, dandeettii barbaachisu ijaaruu, raawwii deeggaruu fi bu'aa hordofuu of keessatti qabata. Yaaddoon hojjettootaa ragaa fi mariin deebii argachuu qaba.",
        "HR dijitaalaa galmee hojjettootaa, seenaa leenjii, hordoffii raawwii fi gabaasa sirna dijitaalaa nageenya qabuun bulchuudha. Iccitii dhuunfaa, hayyama seensaa, sirrii ta'uu odeeffannoo fi kuusaa deebi'aa murteessaadha."
      ]
    },
    activity: {
      am: "ለተቋምዎ አንድ የለውጥ ፕሮጀክት ይምረጡ፤ የለውጡን ዓላማ፣ ተጠቃሚዎች፣ እርምጃዎች፣ ኃላፊዎችና የውጤት መለኪያ ይግለጹ።",
      en: "Choose one organizational change project and define its purpose, stakeholders, actions, owners, and success measures.",
      om: "Pirojektii jijjiiramaa dhaabbataa tokko filadhaa; kaayyoo, qaamolee hirmaatan, tarkaanfii, itti gaafatamtootaa fi safartuu milkaa'inaa ibsaa."
    }
  }
];

const labels = {
  am: {
    title: "የሰው ሀብት ብቃትና ተቋማዊ እድገት",
    intro: "ይህ ኮርስ የሰው ሀብት አስተዳደርን፣ የሰራተኞች ብቃትን፣ አመራርንና ተቋማዊ ለውጥን በተግባራዊ ምሳሌዎች ያስተምራል።",
    modules: "የትምህርት ሞጁሎች", activity: "ተግባራዊ ልምምድ",
    complete: "ሞጁሉን ጨርሻለሁ", done: "ተጠናቋል",
    progress: "የትምህርት እድገት", exam: "የመጨረሻ ፈተና",
    submit: "መልሶችን ላክ", pass: "አልፈሃል",
    fail: "ለማለፍ 70% ያስፈልጋል", loading: "በመጫን ላይ...",
    saved: "እድገትህ ተቀምጧል።", error: "እድገትን ማስቀመጥ አልተቻለም።",
    manage: "የፈተና ጥያቄዎችን አስተዳድር",
    noExam: "የፈተና ጥያቄዎች ገና አልተዘጋጁም።",
    locked: "የመጨረሻ ፈተናውን ለመክፈት ሁሉንም 8 ሞጁሎች አጠናቅቅ።",
    certificate: "ሰርተፍኬት ማለፊያውን ሲያሟሉ በራስ-ሰር ይሰጣል።",
    questions: "ጥያቄዎች", mark: "የማለፊያ ነጥብ"
  },
  en: {
    title: "Human Resource Competency and Institutional Development",
    intro: "A practical course on human resource management, employee capability, leadership, and organizational change.",
    modules: "Learning modules", activity: "Practical exercise",
    complete: "Mark module complete", done: "Completed",
    progress: "Learning progress", exam: "Final examination",
    submit: "Submit answers", pass: "Passed",
    fail: "A score of 70% is required", loading: "Loading...",
    saved: "Your progress has been saved.", error: "Could not save progress.",
    manage: "Manage exam questions",
    noExam: "Exam questions have not been configured yet.",
    locked: "Complete all 8 modules to unlock the final examination.",
    certificate: "A certificate is issued automatically when you meet the passing requirement.",
    questions: "questions", mark: "Pass mark"
  },
  om: {
    title: "Dandeettii Qabeenya Namaa fi Guddina Dhaabbataa",
    intro: "Koorsiin kun bulchiinsa qabeenya namaa, dandeettii hojjettootaa, hoggansa fi jijjiirama dhaabbataa shaakala qabatamaa waliin barsiisa.",
    modules: "Moojuloota barnootaa", activity: "Shaakala hojii",
    complete: "Moojula xumurame mallatteessi", done: "Xumurameera",
    progress: "Adeemsa barnootaa", exam: "Qormaata xumuraa",
    submit: "Deebii ergi", pass: "Darbitteetta",
    fail: "Darbuuf 70% barbaachisa", loading: "Fe'amaa jira...",
    saved: "Adeemsi kee olkaa'ameera.", error: "Adeemsa olkaa'uun hin danda'amne.",
    manage: "Gaaffilee qormaataa bulchi",
    noExam: "Gaaffileen qormaataa hin qophoofne.",
    locked: "Qormaata xumuraa banuuf moojuloota 8 hunda xumuri.",
    certificate: "Ulaagaa darbu yoo guutte ragaan ofumaan ni kennama.",
    questions: "gaaffii", mark: "Qabxii darbuuf"
  }
};

export default function HumanResourceDevelopment({ user, language = "am", isAdmin = false, onManageExam }) {
  const lang = labels[language] ? language : "am";
  const t = labels[lang];
  const [completed, setCompleted] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [active, setActive] = useState(0);
  const [examQuestions, setExamQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [examResult, setExamResult] = useState(null);
  const [examError, setExamError] = useState("");
  const [examLoading, setExamLoading] = useState(false);
  const [passingScore, setPassingScore] = useState(70);

  useEffect(() => {
    let alive = true;
    async function initialize() {
      try {
        if (isAdmin) {
          await setDoc(doc(db, "courses", COURSE_ID), {
            title: labels.am.title,
            titleEn: labels.en.title,
            titleOm: labels.om.title,
            description: labels.am.intro,
            descriptionEn: labels.en.intro,
            descriptionOm: labels.om.intro,
            passingScore: 70,
            certificateEnabled: true,
            isArchived: false,
            updatedAt: serverTimestamp()
          }, { merge: true });
        }
        if (user?.uid) {
          const snapshot = await getDoc(doc(db, "courseProgress", user.uid + "_" + COURSE_ID));
          if (alive && snapshot.exists()) {
            const ids = snapshot.data().completedLessonIds;
            setCompleted(Array.isArray(ids) ? ids : []);
          }
        }
      } catch (error) {
        if (alive) setMessage(error.message || t.error);
      } finally {
        if (alive) setLoading(false);
      }
    }
    initialize();
    return () => { alive = false; };
  }, [user?.uid, isAdmin]);

  async function markComplete(id) {
    if (!user?.uid || completed.includes(id) || isAdmin) return;
    const next = [...new Set([...completed, id])];
    setCompleted(next);
    try {
      await setDoc(doc(db, "courseProgress", user.uid + "_" + COURSE_ID), {
        userId: user.uid,
        courseId: COURSE_ID,
        courseTitle: labels.am.title,
        totalLessons: modules.length,
        completedLessonIds: next,
        lastLessonCompletedAt: serverTimestamp(),
        lastAccessedAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      }, { merge: true });
      setMessage(t.saved);
    } catch (error) {
      setCompleted(completed);
      setMessage(error.message || t.error);
    }
  }

  async function loadExam() {
    if (completed.length !== modules.length) {
      setExamError(t.locked);
      return;
    }
    setExamLoading(true);
    setExamError("");
    try {
      const data = await getExamQuestions(COURSE_ID);
      setExamQuestions(Array.isArray(data.questions) ? data.questions : []);
      setPassingScore(Number(data.course?.passingScore ?? 70));
      if (!data.questions?.length) setExamError(t.noExam);
    } catch (error) {
      setExamError(error.message || t.noExam);
    } finally {
      setExamLoading(false);
    }
  }

  async function submit(event) {
    event.preventDefault();
    if (examQuestions.some(question => !answers[question.id])) {
      setExamError(lang === "am" ? "እባክህ ሁሉንም ጥያቄዎች መልስ።" : "Please answer every question.");
      return;
    }
    setExamLoading(true);
    setExamError("");
    try {
      const result = await submitExam(COURSE_ID, answers, lang);
      setExamResult(result);
    } catch (error) {
      setExamError(error.message || t.error);
    } finally {
      setExamLoading(false);
    }
  }

  if (loading) return <section className="courses-section"><p>{t.loading}</p></section>;

  const completedCount = modules.filter(module => completed.includes(module.id)).length;
  const percent = Math.round((completedCount / modules.length) * 100);

  return (
    <section className="courses-section egov-course">
      <header className="egov-hero">
        <p className="egov-eyebrow">DIGITAL LEARNING ETHIOPIA · PROFESSIONAL COURSE</p>
        <h2>{t.title}</h2>
        <p>{t.intro}</p>
        <div className="egov-stats">
          <span>{modules.length} {lang === "en" ? "modules" : lang === "om" ? "moojuloota" : "ሞጁሎች"}</span>
          <span>{examQuestions.length || "—"} {t.questions}</span>
          <span>{t.mark}: {passingScore}%</span>
        </div>
      </header>

      <div className="egov-progress">
        <div className="egov-progress-label">
          <strong>{t.progress}</strong>
          <strong>{completedCount}/{modules.length} · {percent}%</strong>
        </div>
        <div className="egov-progress-track"><span style={{ width: percent + "%" }} /></div>
      </div>

      <h3>{t.modules}</h3>
      <div className="egov-modules">
        {modules.map((module, index) => (
          <article className="egov-module" key={module.id}>
            <div className="egov-module-heading">
              <span className="egov-module-number">{String(index + 1).padStart(2, "0")}</span>
              <h4>{module.title[lang]}</h4>
              {completed.includes(module.id) && <span className="egov-done">{t.done}</span>}
            </div>
            {module.body[lang].map((paragraph, paragraphIndex) => <p key={paragraphIndex}>{paragraph}</p>)}
            <div className="egov-activity">
              <strong>{t.activity}</strong>
              <p>{module.activity[lang]}</p>
            </div>
            {!isAdmin && (
              <label className="egov-check">
                <input
                  type="checkbox"
                  checked={completed.includes(module.id)}
                  onChange={() => markComplete(module.id)}
                  disabled={completed.includes(module.id) || examLoading}
                />
                {completed.includes(module.id) ? t.done : t.complete}
              </label>
            )}
          </article>
        ))}
      </div>

      <section className="egov-quiz">
        <h3>{t.exam} · {passingScore}%</h3>
        <p>{t.certificate}</p>
        {isAdmin && <button type="button" onClick={onManageExam}>{t.manage}</button>}
        {!isAdmin && completedCount < modules.length && <p role="status">{t.locked} · {completedCount}/{modules.length}</p>}
        {!isAdmin && completedCount === modules.length && !examResult && (
          <button type="button" onClick={loadExam} disabled={examLoading}>
            {examLoading ? t.loading : t.exam}
          </button>
        )}
        {examError && <p role="alert" className="egov-message">{examError}</p>}
        {examQuestions.length > 0 && !isAdmin && !examResult && (
          <form onSubmit={submit}>
            {examQuestions.map((question, index) => {
              const questionText = lang === "en" ? (question.questionEn || question.question) : lang === "om" ? (question.questionOm || question.question) : question.question;
              const optionSet = lang === "en" ? (question.optionsEn || question.options) : lang === "om" ? (question.optionsOm || question.options) : question.options;
              return (
                <fieldset className="egov-question" key={question.id}>
                  <legend>{index + 1}. {questionText}</legend>
                  {["A", "B", "C", "D"].map(key => (
                    <label key={key}>
                      <input
                        type="radio"
                        name={"hr-question-" + question.id}
                        value={key}
                        checked={answers[question.id] === key}
                        onChange={() => setAnswers(previous => ({ ...previous, [question.id]: key }))}
                        required
                      />
                      {key}. {optionSet?.[key] || ""}
                    </label>
                  ))}
                </fieldset>
              );
            })}
            <button type="submit" disabled={examLoading || examQuestions.some(question => !answers[question.id])}>
              {examLoading ? t.loading : t.submit}
            </button>
          </form>
        )}
        {examResult && (
          <div className="egov-result" role="status">
            <strong>{examResult.score}% ({examResult.correctAnswers}/{examResult.totalQuestions})</strong>
            <p className={examResult.passed ? "egov-pass" : "egov-fail"}>{examResult.passed ? t.pass : t.fail}</p>
            {examResult.certificateIssued && examResult.certificateCode && (
              <p>{lang === "en" ? "Certificate code" : lang === "om" ? "Lakkoofsa ragaa" : "የሰርተፍኬት ቁጥር"}: <strong>{examResult.certificateCode}</strong></p>
            )}
            {!examResult.passed && <button type="button" onClick={() => { setExamResult(null); setAnswers({}); }}>{lang === "en" ? "Try again" : lang === "om" ? "Irra deebi'i" : "እንደገና ሞክር"}</button>}
          </div>
        )}
      </section>
      {message && <p role="status" className="egov-message">{message}</p>}
    </section>
  );
}
