import { useEffect, useState } from "react";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "./firebase";
import { getExamQuestions, submitExam } from "./examApi";

const COURSE_ID = "strategic-planning-cascading-v1";
const modules = [
{
 id:"m1", title:{am:"የእቅድ መሠረታዊ ግንዛቤ",en:"Fundamentals of Planning",om:"Bu’uura Karooraa"},
 body:{
 am:["እቅድ ማለት የተፈለገውን ውጤት ለማሳካት ምን እንደሚደረግ፣ ማን እንደሚያደርገው፣ መቼ፣ በምን ሀብትና እንዴት እንደሚለካ አስቀድሞ የሚወስን ሂደት ነው።","የእቅድ ዋና ክፍሎች ዓላማ፣ ተግባር፣ የሚጠበቅ ውጤት፣ መለኪያ፣ የጊዜ ሰሌዳ፣ ኃላፊ፣ በጀትና የማስረጃ ምንጭ ናቸው።","የእቅድ ዓይነቶች ረጅም ጊዜ/ስትራቴጂክ፣ መካከለኛ ጊዜ/ታክቲካል፣ ዓመታዊ/ኦፕሬሽናል፣ የፕሮጀክትና የግለሰብ እቅድ ይገኙበታል።","ጥሩ እቅድ ተሳታፊ፣ በመረጃ የተመሠረተ፣ ተጨባጭ፣ ተለኪ፣ ከበጀት ጋር የተያያዘና ሊሻሻል የሚችል ነው።"],
 en:["Planning is a deliberate process for deciding in advance what result is sought, what actions are required, who is responsible, when work will happen, what resources are needed, and how success will be measured.","A complete plan identifies objectives, activities, outputs and outcomes, indicators, targets, timelines, owners, budget, risks, and evidence sources.","Common levels include strategic long-term plans, tactical or medium-term plans, annual operational plans, project plans, and individual work plans.","A sound plan is participatory, evidence-based, realistic, measurable, resourced, accountable, and adaptable."],
 om:["Karoora jechuun adeemsa bu’aa barbaadamu galmaan ga’uuf maal akka hojjetamu, eenyu akka raawwatu, yoom akka raawwatu, qabeenyi maal akka barbaachisu fi milkaa’inni akkamitti akka safaramu dursee murteessuudha.","Karoora guutuun kaayyoo, hojiiwwan, bu’aa, agarsiistuu, galma, yeroo, itti gaafatamaa, baajata, balaa fi madda ragaa qaba.","Sadarkaaleen karooraa karoora tarsiimoo yeroo dheeraa, karoora giddu galeessaa, karoora hojii waggaa, pirojektii fi karoora dhuunfaa of keessatti qabatu.","Karoora gaariin hirmaachisaa, ragaa irratti hundaa’e, dhugaa qabatamaa, safaramuu danda’u, qabeenyaan deeggaramee fi itti gaafatamummaa qabuudha."]
 },
 activity:{am:"በሥራ ቦታዎ ያለ አንድ ችግር ይምረጡ፤ የሚፈለገውን ውጤት፣ ተግባር፣ ኃላፊ፣ ጊዜና መለኪያ ይግለጹ።",en:"Choose a workplace problem and define the desired result, actions, owner, deadline, and indicator.",om:"Rakkoo hojii tokko filadhu; bu’aa, hojii, itti gaafatamaa, yeroo fi agarsiistuu ibsi."}
},
{
 id:"m2", title:{am:"ስትራቴጂክ እቅድ",en:"Strategic Planning",om:"Karoora Tarsiimoo"},
 body:{
 am:["ስትራቴጂክ እቅድ ተቋም በብዙ ዓመታት ውስጥ የት መድረስ እንደሚፈልግ፣ ለምን እንደሚኖርና ዋና ዋና የለውጥ አቅጣጫዎቹ ምን እንደሆኑ የሚወስን የአመራር ሰነድ ነው።","ራዕይ ተቋሙ ወደፊት ሊደርስበት የሚፈልገውን ሁኔታ ይገልጻል። ተልዕኮ የተቋሙን የህልውና ምክንያት፣ ዋና ተጠቃሚዎችና የሚሰጠውን አገልግሎት ያብራራል።","ዋና እሴቶች የተቋሙን የሥራ ባህልና የውሳኔ መርሆዎች ይመራሉ። ስትራቴጂካዊ ግቦች ደግሞ በራዕዩ አቅጣጫ የሚደረጉ ዋና የለውጥ ውጤቶች ናቸው።","ስትራቴጂክ እቅድ ከመደበኛ የቀን ተግባር ይለያል፤ ቅድሚያዎችን ይመርጣል፣ ሀብትን ያቅጣጥራል፣ ለውጥን ያስተባብራል።"],
 en:["A strategic plan is a leadership framework that defines where an organization intends to go over several years, why it exists, and which major change priorities will move it forward.","A vision describes the desired future state. A mission explains the organization's purpose, primary beneficiaries, and the value or services it provides.","Core values guide organizational culture and decisions. Strategic goals describe the major changes needed to move toward the vision.","Unlike a daily task list, a strategic plan makes choices about priorities, allocates resources, aligns stakeholders, and guides organizational change."],
 om:["Karoora tarsiimoo jechuun sanadoota hoggansaa keessaa tokko yoo ta’u, dhaabbanni waggoota hedduu keessatti eessa ga’uu akka barbaadu, maaliif akka jiraatu fi kallattii jijjiirama isaa murteessa.","Mul’anni haala gara fuulduraa dhaabbatichi ga’uu barbaadu ibsa. Ergama jechuun sababaa jiraachuu, fayyadamtoota ijoo fi tajaajila dhaabbatichi kennu ibsa.","Duudhaaleen bu’uuraa aadaa hojii fi murtii dhaabbatichaa qajeelchu. Galmoonni tarsiimoo jijjiirama guddaa barbaadamu ibsu.","Karoora tarsiimoo tarree hojii guyyaa guyyaa irraa adda; dursa murteessa, qabeenya qooda, qaamolee qindeessa fi jijjiirama hooggana."]
 },
 activity:{am:"ለአንድ የወረዳ ተቋም አጭር ራዕይ፣ ተልዕኮ፣ ሦስት እሴቶችና ሁለት ስትራቴጂካዊ ግቦች ይጻፉ።",en:"Draft a concise vision, mission, three values, and two strategic goals for a woreda institution.",om:"Dhaabbata aanaa tokkoof mul’ata, ergama, duudhaalee sadii fi galmooota tarsiimoo lama barreessi."}
},
{
 id:"m3", title:{am:"የሁኔታ ትንተናና የችግር ለይቶ ማወቅ",en:"Situation and Problem Analysis",om:"Xiinxala Haalaa fi Rakkoo"},
 body:{
 am:["ስትራቴጂ ከመወሰኑ በፊት የተቋሙን ውስጣዊና ውጫዊ ሁኔታ በመረጃ መመርመር ያስፈልጋል። የውሳኔ መሠረት ግምት ሳይሆን ማስረጃ መሆን አለበት።","SWOT ጠንካራ ጎኖችንና ድክመቶችን (ውስጣዊ)፣ ዕድሎችንና ስጋቶችን (ውጫዊ) ይመረምራል። ውጤቱ በተግባር የሚወሰድ ውሳኔ ሊያመነጭ ይገባል።","PESTEL የፖለቲካ፣ ኢኮኖሚ፣ ማህበራዊ፣ ቴክኖሎጂ፣ አካባቢና ሕጋዊ ሁኔታዎችን ይመለከታል። የባለድርሻ አካላት ትንተና ፍላጎታቸውን፣ ተጽዕኖአቸውንና የተሳትፎ መንገድን ይለያል።","የችግር ዛፍ ትንተና ዋናውን ችግር፣ ዋና መንስኤዎችንና ውጤቶችን ይለያል። የ5 Why ዘዴ ችግሩን እስከ መሠረታዊ መንስኤ ለመድረስ ይረዳል።"],
 en:["Before choosing a strategy, examine internal and external conditions using reliable evidence. Decisions should be based on facts, not assumptions.","SWOT examines internal strengths and weaknesses and external opportunities and threats. Its purpose is to generate practical strategic choices, not merely a list.","PESTEL reviews political, economic, social, technological, environmental, and legal factors. Stakeholder analysis identifies interests, influence, and ways to involve affected groups.","Problem-tree analysis separates a core problem from its root causes and effects. The Five Whys technique helps move beyond symptoms to underlying causes."],
 om:["Tarsiimoo murteessuu dura haala keessaa fi alaa ragaa amanamaa irratti hundaa’uun qorachuun barbaachisa. Murtiin tilmaama osoo hin taane ragaa irratti hundaa’uu qaba.","SWOT ciminaafi dadhabina keessaa, carraa fi soda alaa xiinxala. Kaayyoon isaa filannoo tarsiimoo hojii irra oolu maddisiisuudha.","PESTEL haala siyaasaa, dinagdee, hawaasummaa, teeknooloojii, naannoo fi seeraa ilaala. Xiinxalli qaamolee dhimmi ilaallatu fedhii, dhiibbaa fi hirmaannaa isaanii adda baasa.","Xiinxalli muka rakkoo rakkoo ijoo, sababoota bu’uuraa fi miidhaa adda baasa. Mala Gaaffii Shan fayyadamuun gara sababaa dhugaa ga’uuf gargaara."]
 },
 activity:{am:"በSWOT ሰንጠረዥ ቢያንስ ሁለት ጠንካራ ጎኖች፣ ድክመቶች፣ ዕድሎችና ስጋቶች ይሙሉ።",en:"Complete a SWOT with at least two strengths, weaknesses, opportunities, and threats.",om:"SWOT keessatti cimina, dadhabina, carraa fi soda lama lama guuti."}
},
{
 id:"m4", title:{am:"ግቦች፣ ዓላማዎችና የውጤት መለኪያዎች",en:"Goals, Objectives and Performance Indicators",om:"Galmooota, Kaayyoo fi Safartuu Raawwii"},
 body:{
 am:["ግብ የሚፈለገውን ሰፊ ውጤት ይገልጻል፤ ዓላማ ደግሞ የግቡን ክፍል በጊዜና በመለኪያ የተወሰነ አድርጎ ይገልጻል። ተግባር ዓላማውን ለማሳካት የሚደረግ ሥራ ነው።","SMART ዓላማ ግልጽ (Specific)፣ ሊለካ የሚችል (Measurable)፣ ሊደረስበት የሚችል (Achievable)፣ ከሥራው ጋር የተያያዘ (Relevant) እና ጊዜ የተወሰነለት (Time-bound) መሆን አለበት።","KPI የአፈጻጸም መለኪያ ነው። ለእያንዳንዱ KPI የመነሻ ደረጃ (Baseline)፣ ዒላማ (Target)፣ የመረጃ ምንጭ፣ የመለኪያ ድግግሞሽና ኃላፊ መኖር አለበት።","Output በቀጥታ የተፈጠረ ምርት/አገልግሎት ነው፤ Outcome በተጠቃሚዎች ወይም በሁኔታ ላይ የታየ ለውጥ ነው። የስኬት መለኪያዎች ሁለቱንም ሊያካትቱ ይገባል።"],
 en:["A goal describes a broad desired result. An objective makes part of that goal specific, measurable, and time-bound. Activities are the actions used to achieve objectives.","SMART objectives are Specific, Measurable, Achievable, Relevant, and Time-bound.","A KPI measures performance. Each KPI should have a baseline, target, data source, reporting frequency, and accountable owner.","An output is a direct product or service delivered. An outcome is a change experienced by people or systems. Good performance frameworks distinguish both."],
 om:["Galmi bu’aa bal’aa barbaadamu ibsa; kaayyoon immoo kutaa galmichaa yeroo fi safartuu qabuun ibsa. Hojiiwwan kaayyoo galmaan ga’uuf raawwatamu.","Kaayyoon SMART ifa, safaramuu danda’u, gahumsa qabu, hojii wajjin walqabatu fi yeroo murtaa’e qabuudha.","KPI safartuu raawwii hojii ti. KPI tokkoon tokkoon isaa sadarkaa jalqabaa, galma, madda ragaa, yeroo gabaasaa fi itti gaafatamaa qabaachuu qaba.","Output bu’aa ykn tajaajila kallattiin kennamuudha. Outcome jijjiirama namoota ykn sirna keessatti mul’atuudha. Safartuun gaariin lamaan isaanii adda baasa."]
 },
 activity:{am:"“Tajaajila kennuu fooyሽል” የሚለውን ዓላማ SMART በሆነ መልኩ እንደገና ይጻፉ።",en:"Rewrite the vague objective “improve service delivery” as a SMART objective.",om:"Kaayyoo ifa hin taane “tajaajila fooyyessuu” jedhu SMART taasisii barreessi."}
},
{
 id:"m5", title:{am:"ካስኬዲንግ፡ እቅድን ከተቋም ወደ ግለሰብ ማውረድ",en:"Cascading: Aligning Plans from Organization to Individual",om:"Karoora Sadarkaa Sadarkaadhaan Gad Buusuu"},
 body:{
 am:["Cascading ማለት የተቋሙን ስትራቴጂካዊ ግቦች ወደ ዘርፎች፣ ዳይሬክቶሬቶች፣ ቡድኖችና ግለሰቦች በተያያዘ መንገድ ማውረድ ነው። ዓላማው ሁሉም የሚሠራው ሥራ ወደ የጋራ ውጤት እንዲያመራ ማድረግ ነው።","የካስኬዲንግ ቅደም ተከተል፦ የተቋም ስትራቴጂክ ግብ → የዘርፍ ውጤት → የዳይሬክቶሬት ዓላማ → የቡድን ተግባር → የግለሰብ የሥራ ውጤት።","ማውረድ በቀጥታ የተቋሙን እቅድ በእኩል መጠን ለሁሉም መበተን አይደለም። እያንዳንዱ ክፍል በሥልጣኑ፣ በሙያውና በሀብቱ መሠረት ለጋራ ግቡ የሚያበረክተውን ድርሻ ይወስናል።","የተቋም ግብ፦ የዜጎችን እርካታ ማሳደግ። የዘርፍ ድርሻ፦ የአገልግሎት ጥራትን ማሻሻል። የዳይሬክቶሬት ድርሻ፦ የጥበቃ ጊዜን መቀነስ። የቡድን ድርሻ፦ የቀን ጥያቄዎችን በጊዜ መፍታት። የግለሰብ ድርሻ፦ የተመደበለትን ጉዳይ በጥራትና በጊዜ ማጠናቀቅ።","የካስኬዲንግ ጥራት የሚፈተሸው የግብ ተያያዥነት፣ የኃላፊነት ግልጽነት፣ የመለኪያ ተመሳሳይነት፣ የሀብት ተመጣጣኝነትና የክፍሎች ቅንጅት በመፈተሽ ነው።"],
 en:["Cascading translates organizational strategic goals into aligned contributions by departments, directorates, teams, and individuals. Its purpose is to ensure that daily work contributes to shared results.","A typical chain is: organizational strategic goal → sector outcome → directorate objective → team activity → individual deliverable.","Cascading is not copying the same target to every unit. Each unit defines its contribution according to its mandate, skills, authority, and resources.","Example: organizational goal—raise citizen satisfaction; sector contribution—improve service quality; directorate objective—reduce waiting time; team activity—resolve daily cases on time; individual deliverable—complete assigned cases accurately and promptly.","Check cascading quality through alignment, clear accountability, consistent indicators, realistic resources, and coordination across units."],
 om:["Cascading jechuun galmoonni tarsiimoo dhaabbataa gara dameewwan, daayirektoreetota, gareewwanii fi namoota dhuunfaatti walitti hidhamiinsa qabuun gadi buusuudha. Kaayyoon isaa hojii hundi bu’aa waliinii akka deeggaru gochuudha.","Tartiibni isaa: galma tarsiimoo dhaabbataa → bu’aa damee → kaayyoo daayirektoreetii → hojii garee → bu’aa nama dhuunfaa.","Cascading jechuun galma tokko hundaaf walqixa raabsuu miti. Tokkoon tokkoon kutaa aangoo, ogummaa fi qabeenya isaatiin gumaacha isaa murteessa.","Fakkeenya: galma dhaabbataa—quufa lammiilee guddisuu; damee—qulqullina tajaajilaa fooyyessuu; daayirektoreetii—yeroo eegumsaa hir’isuu; garee—gaaffii guyyaa yeroo irratti furuu; nama dhuunfaa—dhimma itti kenname sirriitti xumuruu.","Qulqullinni cascading wal-simannaa galmaa, itti gaafatamummaa ifaa, safartuu walfakkaataa, qabeenya gahaa fi qindoomina kutaa adda addaa ilaaluun madaalama."]
 },
 activity:{am:"የተቋም አንድ ግብ ይምረጡና ከተቋም እስከ ግለሰብ ድረስ በአምስት ደረጃ የተያያዘ እቅድ ይሙሉ።",en:"Choose one organizational goal and cascade it through five aligned levels down to an individual work result.",om:"Galma dhaabbataa tokko filadhu; sadarkaa shan keessa darbuun hanga bu’aa nama dhuunfaatti gadi buusi."}
},
{
 id:"m6", title:{am:"ዓመታዊ፣ የሩብ ዓመትና የግለሰብ የሥራ እቅድ",en:"Annual, Quarterly and Individual Work Plans",om:"Karoora Waggaa, Kurmaanaa fi Dhuunfaa"},
 body:{
 am:["ስትራቴጂክ እቅድ በዓመታዊ የሥራ እቅድ ወደ ተግባር ይቀየራል። ዓመታዊ እቅድ የዓመቱን ውጤቶች፣ ተግባራት፣ የጊዜ ሰሌዳ፣ ኃላፊዎችና በጀት ይወስናል።","የሩብ ዓመት እቅድ የዓመቱን ዒላማ ወደ ሦስት ወር የሚተገበሩ ውጤቶችና ተግባራት ይከፍላል። ወርሃዊና ሳምንታዊ እቅድ የቅርብ ጊዜ ቅድሚያዎችን ያስቀምጣል።","የግለሰብ እቅድ የሠራተኛውን የሥራ ድርሻ፣ የሚጠበቅ ውጤት፣ መለኪያ፣ የማጠናቀቂያ ጊዜና የማስረጃ ምንጭ በግልጽ ይገልጻል።","በጀት ከእቅድ ጋር መያያዝ አለበት። ለእያንዳንዱ ተግባር የሰው ኃይል፣ ጊዜ፣ ግዥ፣ ቴክኖሎጂና ሌሎች ወጪዎች በተጨባጭ ይገመታሉ።"],
 en:["The annual operational plan converts strategic direction into deliverable work for the year. It specifies results, activities, timelines, owners, and budget.","Quarterly plans break annual targets into three-month deliverables. Monthly and weekly plans translate them into near-term priorities and schedules.","An individual work plan states each employee's contribution, expected result, indicator, deadline, and evidence source.","Budgets must be linked to activities. Estimate staff time, operating costs, procurement, technology, and other resources realistically."],
 om:["Karoora tarsiimoo karoora hojii waggaatiin hojii qabatamaatti jijjiirama. Karoora waggaa bu’aa, hojii, yeroo, itti gaafatamaa fi baajata murteessa.","Karoora kurmaanaa galma waggaa gara bu’aa fi hojii ji’a sadiitti qooda. Karoora ji’aa fi torbee dursa yeroo dhihoo ibsa.","Karoora nama dhuunfaa gumaacha hojjetaa, bu’aa eegamu, safartuu, guyyaa xumuraa fi madda ragaa ifatti ibsa.","Baajanni karoora waliin walqabachuu qaba. Humna namaa, yeroo, bittaa, teeknooloojii fi baasii biroo dhugumaan tilmaami."]
 },
 activity:{am:"ከካስኬዲንግ ልምምድዎ አንድ ዓላማ ይውሰዱና የሩብ ዓመት ተግባር፣ ኃላፊ፣ ጊዜና በጀት ይወስኑ።",en:"Take one cascaded objective and define its quarterly activities, owners, deadlines, and budget.",om:"Kaayyoo cascading keessaa tokko fudhadhu; hojii kurmaanaa, itti gaafatamaa, yeroo fi baajata murteessi."}
},
{
 id:"m7", title:{am:"የእቅድ አፈጻጸም፣ ክትትልና ግምገማ",en:"Implementation, Monitoring and Evaluation",om:"Raawwii, Hordoffii fi Madaallii"},
 body:{
 am:["እቅድ በተግባር የሚሳካው ኃላፊነት፣ ሀብት፣ የሥራ ሂደትና የውሳኔ ሥልጣን ግልጽ ሲሆኑ ነው። የአመራር ድጋፍና የሠራተኛ ተሳትፎ ወሳኝ ናቸው።","ክትትል በተደጋጋሚ የሚደረግ የመረጃ ስብስብና ግምገማ ሲሆን እቅዱ ከዒላማው ጋር እየተጓዘ መሆኑን ያሳያል። ግምገማ ደግሞ ውጤታማነትን፣ ተጽዕኖንና ዘላቂነትን በጥልቀት ይመረምራል።","የሩብ ዓመት ግምገማ የታቀደውንና የተፈጸመውን ያነጻጽራል። የአፈጻጸም ክፍተት ሲኖር ዋና መንስኤውን ይመረምራል፤ ከዚያም ኃላፊ፣ የማጠናቀቂያ ጊዜና የስኬት መለኪያ ያለው የማስተካከያ እርምጃ ይወስናል።","ሪፖርት ቁጥር ብቻ አይደለም፤ የተፈጸመውን ሥራ፣ የተገኘውን ውጤት፣ ማስረጃን፣ ችግርን፣ የተወሰደ እርምጃንና ቀጣይ ውሳኔን ያቀርባል።"],
 en:["Plans are implemented when responsibilities, resources, workflows, and decision rights are clear. Leadership support and staff participation are essential.","Monitoring is the routine collection and review of information to determine whether implementation is on track. Evaluation examines effectiveness, impact, and sustainability more deeply.","Quarterly reviews compare planned and actual performance. When gaps appear, analyze root causes and agree corrective actions with an owner, deadline, and success measure.","A useful report explains activities completed, results achieved, evidence, barriers, corrective actions, and decisions required—not just percentages."],
 om:["Karoora hojii irra oolchuuf itti gaafatamummaan, qabeenyi, adeemsi hojii fi aangoon murtii ifa ta’uu qabu. Deeggarsi hoggansaa fi hirmaannaan hojjettootaa murteessaadha.","Hordoffiin odeeffannoo yeroo yerootti walitti qabuun raawwiin galma wajjin deemaa jiraachuu isaa ilaala. Madaalliin bu’a qabeessummaa, dhiibbaa fi itti fufiinsa gadi fageenyaan qorata.","Madaalliin kurmaanaa waan karoorfame fi waan raawwatame wal bira qaba. Garaagarummaan yoo jiraate sababaa bu’uuraa qorachuun tarkaanfii sirreeffamaa itti gaafatamaa, yeroo fi safartuu qabu murteessi.","Gabaasni gaarii hojii xumurame, bu’aa argame, ragaa, gufuu, tarkaanfii sirreeffamaa fi murtii barbaachisu ibsa; dhibbeentaa qofa miti."]
 },
 activity:{am:"የታቀደው 100 ተግባር ሲሆን 60 ብቻ ከተፈጸመ የክፍተቱን መንስኤና ሦስት የማስተካከያ እርምጃዎች ይግለጹ።",en:"If 60 of 100 planned activities were completed, identify likely root causes and three corrective actions.",om:"Hojii 100 karoorfame keessaa 60 qofa yoo xumurame, sababoota fi tarkaanfii sirreeffamaa sadii ibsi."}
},
{
 id:"m8", title:{am:"አመራር፣ ተጠያቂነትና የእቅድ ባህል",en:"Leadership, Accountability and Planning Culture",om:"Hoggansa, Itti Gaafatamummaa fi Aadaa Karooraa"},
 body:{
 am:["አመራር እቅድን በማጽደቅ ብቻ አይጠናቀቅም። ቅድሚያዎችን ማስታረቅ፣ ሀብት ማቅረብ፣ እንቅፋቶችን ማስወገድ፣ ውሳኔ መስጠትና የአፈጻጸም ባህል መገንባት ይጠይቃል።","ተጠያቂነት ማለት የተመደበ ሥራን ማን እንደሚፈጽም፣ ለማን ሪፖርት እንደሚያቀርብና ውጤቱ እንዴት እንደሚመዘን ግልጽ መሆን ነው። ኃላፊነት ከሥልጣንና ከሀብት ጋር መመጣጠን አለበት።","የክፍሎች ቅንጅት ተደጋጋሚ የእቅድ ስብሰባ፣ የጋራ መለኪያዎች፣ ግልጽ የመረጃ ልውውጥና የችግር መፍቻ ዘዴ ይፈልጋል።","የእቅድ ባህል ለመገንባት ውጤትን በማስረጃ መወያየት፣ ስህተትን እንደ የመማር እድል መጠቀም፣ ተግባርን በጊዜ መከታተልና ለተሳካ ውጤት እውቅና መስጠት ያስፈልጋል።"],
 en:["Leadership does not end with approving a plan. Leaders align priorities, provide resources, remove barriers, make decisions, and build a culture focused on results.","Accountability makes clear who delivers each task, who receives reports, and how performance is assessed. Responsibility must be matched with authority and resources.","Coordination requires regular planning reviews, shared indicators, transparent information exchange, and agreed ways to resolve cross-unit problems.","A planning culture grows when teams discuss evidence, treat mistakes as learning opportunities, follow up commitments, and recognize meaningful results."],
 om:["Hoggansi karoora raggaasisuu qofaan hin xumuramu. Dursa wal-simsiisuu, qabeenya kennuu, gufuu balleessuu, murtii kennuu fi aadaa bu’aa irratti xiyyeeffatu ijaaruu qaba.","Itti gaafatamummaan hojii eenyu akka raawwatu, eenyuuf gabaasu fi raawwiin akkamitti akka madaalamu ifa taasisa. Itti gaafatamummaan aangoo fi qabeenya waliin madaaluu qaba.","Qindoominni gamaaggama karooraa yeroo yerootti, safartuu waliinii, odeeffannoo ifaa wal jijjiiruu fi rakkoo kutaa gidduu furuu barbaada.","Aadaan karooraa ragaa irratti mari’achuu, dogoggora irraa barachuu, waadaa hordofuu fi bu’aa gaarii beekamtii kennuun guddata."]
 },
 activity:{am:"ለተቋምዎ የወርሃዊ የእቅድ ግምገማ ስብሰባ አጀንዳና የውሳኔ መዝገብ ቅርጽ ያዘጋጁ።",en:"Prepare an agenda and decision log template for a monthly organizational plan review.",om:"Gabaasa ajandaa fi galmee murtii walga'ii gamaaggama karoora ji'aa qopheessi."}
}
];

const labels = {
 am:{intro:"ይህ ኮርስ እቅድን ከመሠረቱ ጀምሮ እስከ ስትራቴጂክ እቅድ፣ Cascading፣ የሥራ እቅድና አፈጻጸም ክትትል ያስተምራል።",modules:"የስልጠና ሞጁሎች",activity:"ተግባራዊ ልምምድ",complete:"ሞጁሉን ጨርሻለሁ",done:"ተጠናቋል",progress:"የኮርስ እድገት",exam:"የመጨረሻ ፈተና",submit:"መልሶችን ላክ",pass:"አልፈሃል",fail:"ለማለፍ 70% ያስፈልጋል",loading:"በመጫን ላይ...",saved:"እድገትህ ተቀምጧል።",error:"እድገትን ማስቀመጥ አልተቻለም።",manage:"የፈተና ጥያቄዎችን አስተዳድር",noExam:"የፈተና ጥያቄዎች ገና አልተዘጋጁም።",certificate:"ለዚህ ኮርስ ሰርተፊኬት አሰጣጥ አሁን አልተፈቀደም።",locked:"ሁሉንም 8 ሞጁሎች እስክታጠናቅቅ ድረስ የመጨረሻ ፈተናው አይከፈትም።"},
 en:{intro:"A practical course covering planning fundamentals, strategic planning, cascading, operational work plans, implementation, and performance review.",modules:"Training modules",activity:"Practical exercise",complete:"Mark module complete",done:"Completed",progress:"Course progress",exam:"Final examination",submit:"Submit answers",pass:"Passed",fail:"A score of 70% is required",loading:"Loading...",saved:"Your progress has been saved.",error:"Could not save progress.",manage:"Manage exam questions",noExam:"Exam questions have not been configured yet.",certificate:"Certificate issuance is currently disabled for this course.",locked:"Complete all 8 modules to unlock the final exam."},
 om:{intro:"Koorsiin kun bu’uura karooraa, karoora tarsiimoo, cascading, karoora hojii, raawwii fi gamaaggama barsiisa.",modules:"Moojuloota leenjii",activity:"Shaakala hojii",complete:"Moojula xumurame mallatteessi",done:"Xumurameera",progress:"Adeemsa koorsii",exam:"Qormaata xumuraa",submit:"Deebii ergi",pass:"Darbitteetta",fail:"Darbuuf 70% barbaachisa",loading:"Fe'amaa jira...",saved:"Adeemsi kee olkaa'ameera.",error:"Adeemsa olkaa'uun hin danda'amne.",manage:"Gaaffilee qormaataa bulchi",noExam:"Gaaffileen qormaataa hin qophoofne.",certificate:"Kenniinsi ragaa koorsii kanaaf yeroo ammaa hin dandeessifamne.",locked:"Qormaata xumuraa banuuf moojuloota 8 hunda xumuri."}
};

export default function StrategicPlanning({user,language="am",isAdmin=false,onManageExam}) {
 const lang=labels[language] ? language : "am";
 const t=labels[lang];
 const [completed,setCompleted]=useState([]);
 const [active,setActive]=useState(0);
 const [loading,setLoading]=useState(true);
 const [message,setMessage]=useState("");
 const [examQuestions,setExamQuestions]=useState([]);
 const [answers,setAnswers]=useState({});
 const [examResult,setExamResult]=useState(null);
 const [examError,setExamError]=useState("");
 const [examLoading,setExamLoading]=useState(false);
 useEffect(()=>{let alive=true;(async()=>{try{if(isAdmin){await setDoc(doc(db,"courses",COURSE_ID),{title:"የእቅድ፣ የስትራቴጂክ እቅድና የካስኬዲንግ ሥልጠና",titleEn:"Planning, Strategic Planning and Cascading",titleOm:"Karoora, Karoora Tarsiimoo fi Cascading",description:"የእቅድና የካስኬዲንግ ሙሉ ሥልጠና",descriptionEn:"Comprehensive planning and cascading course",descriptionOm:"Koorsii guutuu karooraa fi cascading",passingScore:70,certificateEnabled:false,isArchived:false,updatedAt:serverTimestamp()},{merge:true});}if(user?.uid){const snap=await getDoc(doc(db,"courseProgress",user.uid+"_"+COURSE_ID));if(alive&&snap.exists()){const ids=snap.data().completedLessonIds;setCompleted(Array.isArray(ids)?ids:[]);}}}catch(e){if(alive)setMessage(t.error);}finally{if(alive)setLoading(false);}})();return()=>{alive=false;};},[user?.uid,isAdmin]);
 async function markComplete(id){if(!user?.uid||completed.includes(id))return;const next=[...new Set([...completed,id])];setCompleted(next);try{await setDoc(doc(db,"courseProgress",user.uid+"_"+COURSE_ID),{userId:user.uid,courseId:COURSE_ID,courseTitle:modules[0].title.am,totalLessons:modules.length,completedLessonIds:next,lastLessonCompletedAt:serverTimestamp(),lastAccessedAt:serverTimestamp(),updatedAt:serverTimestamp()},{merge:true});setMessage(t.saved);}catch(e){setCompleted(completed);setMessage(t.error);}}
 async function loadExam(){if(completedCount!==modules.length){setExamError(t.locked);return;}setExamLoading(true);setExamError("");try{const data=await getExamQuestions(COURSE_ID);setExamQuestions(Array.isArray(data.questions)?data.questions:[]);if(!data.questions?.length)setExamError(t.noExam);}catch(e){setExamError(e.message||t.noExam);}finally{setExamLoading(false);}}
 async function submit(event){event.preventDefault();if(examQuestions.some(q=>!answers[q.id])){setExamError(lang==="am"?"እባክህ ሁሉንም ጥያቄዎች መልስ።":"Please answer every question.");return;}setExamLoading(true);try{const result=await submitExam(COURSE_ID,answers,lang);setExamResult(result);setExamError("");}catch(e){setExamError(e.message||t.error);}finally{setExamLoading(false);}}
 if(loading)return <section><p>{t.loading}</p></section>;
 const completedCount=modules.filter(m=>completed.includes(m.id)).length;const percent=Math.round(completedCount/modules.length*100);
 return <section className="course-detail">
 <h2>{lang==="en"?"Planning, Strategic Planning and Cascading":lang==="om"?"Karoora, Karoora Tarsiimoo fi Cascading":"የእቅድ፣ የስትራቴጂክ እቅድና የካስኬዲንግ ሥልጠና"}</h2>
 <p>{t.intro}</p><p><strong>{t.progress}: {percent}% ({completedCount}/{modules.length})</strong></p>
 <progress value={percent} max="100" style={{width:"100%"}}/>
 {message&&<p role="status">{message}</p>}
 <h3>{t.modules}</h3>
 <div className="module-list">{modules.map((m,i)=><button key={m.id} type="button" onClick={()=>setActive(i)} aria-pressed={active===i} style={{display:"block",width:"100%",textAlign:"left",padding:"12px",margin:"6px 0",borderRadius:"8px",border:active===i?"2px solid #2563eb":"1px solid #cbd5e1",background:active===i?"#eff6ff":"white",color:"#172554"}}>{i+1}. {m.title[lang]} {completed.includes(m.id)?"✓":""}</button>)}</div>
 <article style={{border:"1px solid #dbe2ea",borderRadius:"10px",padding:"16px",marginTop:"16px"}}>
 <h3>{active+1}. {modules[active].title[lang]}</h3>
 {modules[active].body[lang].map((p,i)=><p key={i}>{p}</p>)}
 <h4>{t.activity}</h4><p>{modules[active].activity[lang]}</p>
 <button type="button" onClick={()=>markComplete(modules[active].id)}>{completed.includes(modules[active].id)?t.done:t.complete}</button>
 <div style={{display:"flex",justifyContent:"space-between",gap:"8px",marginTop:"16px"}}><button type="button" disabled={active===0} onClick={()=>setActive(x=>x-1)}>←</button><button type="button" disabled={active===modules.length-1} onClick={()=>setActive(x=>x+1)}>→</button></div>
 </article>
 <section style={{border:"1px solid #dbe2ea",borderRadius:"10px",padding:"16px",marginTop:"20px"}}>
 <h3>{t.exam} · 70%</h3><p>{t.certificate}</p>
 {isAdmin&&<button type="button" onClick={onManageExam}>{t.manage}</button>}
 {!isAdmin&&percent<100&&<p role="status">{t.locked} · {completedCount}/{modules.length}</p>}
 {!isAdmin&&percent===100&&<button type="button" onClick={loadExam} disabled={examLoading}>{examLoading?t.loading:t.exam}</button>}
 {examError&&<p role="alert">{examError}</p>}
 {examQuestions.length>0&&!isAdmin&&percent===100&&<form onSubmit={submit}>{examQuestions.map((q,i)=>{const questionText=lang==="en"?(q.questionEn||q.question):lang==="om"?(q.questionOm||q.question):q.question;const optionSet=lang==="en"?(q.optionsEn||q.options):lang==="om"?(q.optionsOm||q.options):q.options;return <fieldset key={q.id}><legend>{i+1}. {questionText}</legend>{["A","B","C","D"].map(k=><label key={k} style={{display:"block",padding:"5px"}}><input type="radio" name={q.id} value={k} checked={answers[q.id]===k} onChange={e=>setAnswers(v=>({...v,[q.id]:e.target.value}))}/>{k}. {optionSet?.[k]}</label>)}</fieldset>;})}<button type="submit" disabled={examLoading}>{t.submit}</button></form>}
 {examResult&&<p role="status">{t.pass}: {examResult.score}%</p>}
 </section>
 </section>;
}
