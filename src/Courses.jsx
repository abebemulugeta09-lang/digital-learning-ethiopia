

import { useEffect, useState } from "react";

import {
collection,
addDoc,
getDocs,
getDoc,
setDoc,
deleteDoc,
updateDoc,
doc,
serverTimestamp,
query,
where,
writeBatch
} from "firebase/firestore";

import { db } from "./firebase";
import EGovernance from "./EGovernance";
import StrategicPlanning from "./StrategicPlanning";
import HumanResourceDevelopment from "./HumanResourceDevelopment";
import { getExamQuestions, submitExam, getLockedCourseIds } from "./examApi";

const words = {
am: {
courses: "ትምህርቶች", addCourse: "አዲስ ትምህርት ጨምር",
title: "የአማርኛ ትምህርት ርዕስ", description: "የአማርኛ ትምህርት መግለጫ",
titleEn: "የእንግሊዝኛ ርዕስ", descriptionEn: "የእንግሊዝኛ መግለጫ",
titleOm: "የአፋን ኦሮሞ ርዕስ", descriptionOm: "የአፋን ኦሮሞ መግለጫ",
save: "አስቀምጥ", update: "አስተካክል", edit: "አርም", delete: "አስወግድ",
archive: "ወደ ማህደር አስገባ", cancel: "ተወው", open: "ክፈት", back: "ተመለስ",
loading: "በመጫን ላይ...", empty: "ምንም ትምህርት አልተገኘም።",
lessons: "የትምህርት ክፍሎች", lessonTitle: "የአማርኛ ክፍል ርዕስ",
lessonTitleEn: "የእንግሊዝኛ ክፍል ርዕስ", lessonTitleOm: "የአፋን ኦሮሞ ክፍል ርዕስ",
content: "የአማርኛ የትምህርት ይዘት",
contentEn: "የእንግሊዝኛ የትምህርት ይዘት",
contentOm: "የአፋን ኦሮሞ የትምህርት ይዘት",
addLesson: "ክፍል ጨምር",
noLessons: "ምንም የትምህርት ክፍል የለም።",
questions: "የፈተና ጥያቄዎች", addQuestion: "ጥያቄ ጨምር",
question: "የፈተና ጥያቄ", questionEn: "የእንግሊዝኛ ጥያቄ",
questionOm: "የአፋን ኦሮሞ ጥያቄ",
optionA: "ምርጫ A", optionB: "ምርጫ B", optionC: "ምርጫ C", optionD: "ምርጫ D",
optionsEn: "የእንግሊዝኛ ምርጫዎች", optionsOm: "የአፋን ኦሮሞ ምርጫዎች",
correct: "ትክክለኛ መልስ", passing: "የማለፊያ ነጥብ (%)", certificateEnabled: "ማለፍ ሲቻል ሰርተፊኬት ይስጥ",
myResults: "የእኔ ውጤቶች", noResults: "የፈተና ውጤት አልተገኘም።",
result: "የፈተና ውጤት", score: "ያገኘኸው ነጥብ",
passed: "አልፈሃል", failed: "አላለፍክም", certificate: "ሰርተፊኬት",
student: "ተማሪ", date: "ቀን", correctCount: "ትክክለኛ መልሶች",
totalQuestions: "ጠቅላላ ጥያቄዎች",
confirmDelete: "ይህን ነገር ማስወገድ ትፈልጋለህ?",
confirmArchive: "ይህን ትምህርት ከንቁ ዝርዝር ማስወገድ ትፈልጋለህ? በማህደር ውስጥ ይቀመጣል።",
added: "ተጨምሯል።", updated: "ተስተካክሏል።",
deleted: "ተወግዷል።", archived: "ወደ ማህደር ገብቷል።",
error: "ስህተት ተፈጥሯል።", required: "እባክህ አስፈላጊውን መረጃ ሙላ።",
adminOnly: "የአስተዳዳሪ ፈቃድ ያስፈልጋል።", noName: "ተማሪ",
retry: "እንደገና ሞክር",
locked: "ይህን ኮርስ አልፈሃል፤ ተቆልፏል",
secureExam: "ፈተናው በደህንነት ምክንያት ለጊዜው ተዘግቷል።",
adminQuestions: "የአስተዳዳሪ የጥያቄ አስተዳደር",
noQuestions: "ጥያቄዎች አልተጨመሩም።", archivedList: "የተመዘገቡ ኮርሶች"
},
en: {
courses: "Courses", addCourse: "Add New Course",
title: "Amharic Course Title", description: "Amharic Course Description",
titleEn: "English Course Title", descriptionEn: "English Course Description",
titleOm: "Afaan Oromo Course Title", descriptionOm: "Afaan Oromo Course Description",
save: "Save", update: "Update", edit: "Edit", delete: "Remove",
archive: "Archive Course", cancel: "Cancel", open: "Open", back: "Back",
loading: "Loading...", empty: "No courses found.", lessons: "Lessons",
lessonTitle: "Amharic Lesson Title", lessonTitleEn: "English Lesson Title",
lessonTitleOm: "Afaan Oromo Lesson Title",
content: "Amharic Lesson Content", contentEn: "English Lesson Content",
contentOm: "Afaan Oromo Lesson Content", addLesson: "Add Lesson",
noLessons: "No lessons available.", questions: "Exam Questions",
addQuestion: "Add Question", question: "Amharic Question",
questionEn: "English Question", questionOm: "Afaan Oromo Question",
optionA: "Option A (Amharic)", optionB: "Option B (Amharic)",
optionC: "Option C (Amharic)", optionD: "Option D (Amharic)",
optionsEn: "English Options", optionsOm: "Afaan Oromo Options",
correct: "Correct Answer", passing: "Passing Score (%)", certificateEnabled: "Issue a certificate when passed",
myResults: "My Results", noResults: "No exam results found.",
result: "Exam Result", score: "Your Score", passed: "Passed",
failed: "Failed", certificate: "Certificate", student: "Student",
date: "Date", correctCount: "Correct Answers", totalQuestions: "Total Questions",
confirmDelete: "Are you sure you want to remove this item?",
confirmArchive: "Remove this course from the active list? It will be kept in the archive.",
added: "Added successfully.", updated: "Updated successfully.",
deleted: "Removed successfully.", archived: "Course archived successfully.",
error: "An error occurred.", required: "Please complete all required fields.",
adminOnly: "Administrator permission is required.", noName: "Student",
retry: "Retry",
locked: "Completed and locked",
secureExam: "Exams are temporarily unavailable while secure exam services are being configured.",
adminQuestions: "Administrator Question Management",
noQuestions: "No questions have been added.", archivedList: "Archived courses"
},
om: {
courses: "Barnoota", addCourse: "Barnoota haaraa dabali",
title: "Mata duree barnootaa Afaan Amaaraa", description: "Ibsa barnootaa Afaan Amaaraa",
titleEn: "Mata duree Afaan Ingilizii", descriptionEn: "Ibsa Afaan Ingilizii",
titleOm: "Mata duree Afaan Oromoo", descriptionOm: "Ibsa Afaan Oromoo",
save: "Olkaa'i", update: "Fooyyessi", edit: "Fooyyessi", delete: "Haqi",
archive: "Kuusaa keessa kaa'i", cancel: "Dhiisi", open: "Bani", back: "Deebi'i",
loading: "Fe'amaa jira...", empty: "Barnoonni hin argamne.",
lessons: "Kutaalee barnootaa", lessonTitle: "Mata duree kutaa Afaan Amaaraa",
lessonTitleEn: "Mata duree kutaa Afaan Ingilizii",
lessonTitleOm: "Mata duree kutaa Afaan Oromoo",
content: "Qabiyyee barnootaa Afaan Amaaraa",
contentEn: "Qabiyyee barnootaa Afaan Ingilizii",
contentOm: "Qabiyyee barnootaa Afaan Oromoo", addLesson: "Kutaa dabali",
noLessons: "Kutaan barnootaa hin jiru.", questions: "Gaaffilee qormaataa",
addQuestion: "Gaaffii dabali", question: "Gaaffii Afaan Amaaraa",
questionEn: "Gaaffii Afaan Ingilizii", questionOm: "Gaaffii Afaan Oromoo",
optionA: "Filannoo A (Amaaraa)", optionB: "Filannoo B (Amaaraa)",
optionC: "Filannoo C (Amaaraa)", optionD: "Filannoo D (Amaaraa)",
optionsEn: "Filannoowwan Afaan Ingilizii", optionsOm: "Filannoowwan Afaan Oromoo",
correct: "Deebii sirrii", passing: "Qabxii darbuuf (%)", certificateEnabled: "Yeroo darbu ragaa kenni",
myResults: "Bu'aawwan koo", noResults: "Bu'aan qormaataa hin argamne.",
result: "Bu'aa qormaataa", score: "Qabxii kee", passed: "Darbiteetta",
failed: "Hin darbine", certificate: "Ragaa", student: "Barataa",
date: "Guyyaa", correctCount: "Deebii sirrii", totalQuestions: "Gaaffilee waliigalaa",
confirmDelete: "Wanta kana haquu barbaaddaa?",
confirmArchive: "Barnoota kana kuusaa keessa kaa'uu barbaaddaa?",
added: "Milkaa'inaan dabalameera.", updated: "Milkaa'inaan fooyya'eera.",
deleted: "Milkaa'inaan haqameera.", archived: "Kuusaa keessa galfameera.",
error: "Dogoggorri uumameera.", required: "Maaloo odeeffannoo barbaachisaa guuti.",
adminOnly: "Eeyyamni bulchiinsaa barbaachisa.", noName: "Barataa",
retry: "Irra deebi'i", locked: "Barnoota kana darbiteetta; cufameera", secureExam: "Qormaanni yeroo ammaa nageenyaaf cufameera.",
adminQuestions: "Bulchiinsa gaaffilee", noQuestions: "Gaaffileen hin dabalamin.",
archivedList: "Barnoota kuusaa keessa jiru"
}
};

function getCourseTitle(course, language) {
if (!course) return "";
if (language === "en") return course.titleEn || course.title || "";
if (language === "om") return course.titleOm || course.title || "";
return course.title || "";
}

function getCourseDescription(course, language) {
if (!course) return "";
if (language === "en") return course.descriptionEn || course.description || "";
if (language === "om") return course.descriptionOm || course.description || "";
return course.description || "";
}

function getLessonTitle(lesson, language) {
if (language === "en") return lesson.titleEn || lesson.title || "";
if (language === "om") return lesson.titleOm || lesson.title || "";
return lesson.title || "";
}

function getLessonContent(lesson, language) {
if (language === "en") return lesson.contentEn || lesson.content || "";
if (language === "om") return lesson.contentOm || lesson.content || "";
return lesson.content || "";
}

function getQuestionText(item, language) {
if (language === "en") return item.questionEn || item.question || "";
if (language === "om") return item.questionOm || item.question || "";
return item.question || "";
}

function getQuestionOptions(item, language) {
const source = language === "en"
? (item.optionsEn || item.options || {})
: language === "om"
? (item.optionsOm || item.options || {})
: (item.options || {});
// Firestore map iteration order is not guaranteed; always show A, B, C, D.
return { A: source.A || "", B: source.B || "", C: source.C || "", D: source.D || "" };
}

function getResultTime(value) {
if (!value) return 0;
if (typeof value === "string") {
const parsed = Date.parse(value);
return Number.isFinite(parsed) ? parsed : 0;
}
if (typeof value.toMillis === "function") return value.toMillis();
if (typeof value.seconds === "number") return value.seconds * 1000;
return 0;
}

// Each question block is separated by one blank line.
// All three languages are required for newly imported questions.
function parseBulkQuestions(text) {
const blocks = text.trim().split(/\r?\n\s*\r?\n/).filter(Boolean);
if (!blocks.length) throw new Error("ምንም ጥያቄ አልተገኘም።");

return blocks.map((block, index) => {
const lines = block.split(/\r?\n/).map(line => line.trim()).filter(Boolean);

function getValue(label) {
const escaped = label.replace(/[.+?^{}()|[\]\\]/g, "\\&");
const line = lines.find(item =>
new RegExp("^" + escaped + "\\s*:", "i").test(item)
);
return line ? line.replace(/^[^:]+:/, "").trim() : "";
}

const question = getValue("Question");
const questionEn = getValue("QuestionEn");
const questionOm = getValue("QuestionOm");
const options = { A: getValue("A"), B: getValue("B"), C: getValue("C"), D: getValue("D") };
const optionsEn = { A: getValue("AEn"), B: getValue("BEn"), C: getValue("CEn"), D: getValue("DEn") };
const optionsOm = { A: getValue("AOm"), B: getValue("BOm"), C: getValue("COm"), D: getValue("DOm") };
const correctAnswer = getValue("Correct").toUpperCase();

const allOptions = [
...Object.values(options),
...Object.values(optionsEn),
...Object.values(optionsOm)
 ];

if (!question || !questionEn || !questionOm ||
allOptions.some(value => !value) ||
!["A", "B", "C", "D"].includes(correctAnswer)) {
throw new Error(
  `ጥያቄ ${index + 1}: በሶስቱም ቋንቋዎች ጥያቄዎችንና ምርጫዎችን ሙላ።`
);
}

return { question, questionEn, questionOm, options, optionsEn, optionsOm, correctAnswer };
});
}

export default function Courses({ user, profile, language = "am" }) {
const t = words[language] || words.am;
const admin = profile?.role === "admin";

const [courses, setCourses] = useState([]);
const [selected, setSelected] = useState(null);
const [lessons, setLessons] = useState([]);
const [completedLessonIds, setCompletedLessonIds] = useState([]);
const [questions, setQuestions] = useState([]);
const [results, setResults] = useState([]);
const [view, setView] = useState("courses");
const [loading, setLoading] = useState(true);
const [saving, setSaving] = useState(false);
const [message, setMessage] = useState("");
const [showArchived, setShowArchived] = useState(false);
const [lockedCourseIds, setLockedCourseIds] = useState([]);

const [courseTitle, setCourseTitle] = useState("");
const [courseDescription, setCourseDescription] = useState("");
const [courseTitleEn, setCourseTitleEn] = useState("");
const [courseDescriptionEn, setCourseDescriptionEn] = useState("");
const [courseTitleOm, setCourseTitleOm] = useState("");
const [courseDescriptionOm, setCourseDescriptionOm] = useState("");
const [passingScore, setPassingScore] = useState("70");
const [certificateEnabled, setCertificateEnabled] = useState(false);
const [editingCourse, setEditingCourse] = useState(null);
const [courseLanguageTab, setCourseLanguageTab] = useState("am");

const [lessonTitle, setLessonTitle] = useState("");
const [lessonTitleEn, setLessonTitleEn] = useState("");
const [lessonTitleOm, setLessonTitleOm] = useState("");
const [lessonContent, setLessonContent] = useState("");
const [lessonContentEn, setLessonContentEn] = useState("");
const [lessonContentOm, setLessonContentOm] = useState("");

const [questionText, setQuestionText] = useState("");
const [questionTextEn, setQuestionTextEn] = useState("");
const [questionTextOm, setQuestionTextOm] = useState("");
const [optionA, setOptionA] = useState("");
const [optionB, setOptionB] = useState("");
const [optionC, setOptionC] = useState("");
const [optionD, setOptionD] = useState("");
const [optionAEn, setOptionAEn] = useState("");
const [optionBEn, setOptionBEn] = useState("");
const [optionCEn, setOptionCEn] = useState("");
const [optionDEn, setOptionDEn] = useState("");
const [optionAOm, setOptionAOm] = useState("");
const [optionBOm, setOptionBOm] = useState("");
const [optionCOm, setOptionCOm] = useState("");
const [optionDOm, setOptionDOm] = useState("");
const [correctAnswer, setCorrectAnswer] = useState("A");

const [bulkText, setBulkText] = useState("");
const [bulkQuestions, setBulkQuestions] = useState([]);
const [bulkError, setBulkError] = useState("");
const [examQuestions, setExamQuestions] = useState([]);
const [examAnswers, setExamAnswers] = useState({});
const [examResult, setExamResult] = useState(null);
const [examError, setExamError] = useState("");
const [examSaving, setExamSaving] = useState(false);

function clearCourseForm() {
setCourseTitle(""); setCourseDescription("");
setCourseTitleEn(""); setCourseDescriptionEn("");
setCourseTitleOm(""); setCourseDescriptionOm("");
setCourseLanguageTab("am");
setPassingScore("70"); setCertificateEnabled(false); setEditingCourse(null);
}

function clearQuestionForm() {
setQuestionText(""); setQuestionTextEn(""); setQuestionTextOm("");
setOptionA(""); setOptionB(""); setOptionC(""); setOptionD("");
setOptionAEn(""); setOptionBEn(""); setOptionCEn(""); setOptionDEn("");
setOptionAOm(""); setOptionBOm(""); setOptionCOm(""); setOptionDOm("");
setCorrectAnswer("A");
}

async function loadCourses() {
setLoading(true); setMessage("");
try {
const snapshot = await getDocs(collection(db, "courses"));
setCourses(snapshot.docs.map(item => ({ id: item.id, ...item.data() })));
if (!admin && user?.uid) {
  try {
    const lockedIds = await getLockedCourseIds();
    setLockedCourseIds(lockedIds);
  } catch (lockError) {
    console.warn("Course lock status could not be loaded:", lockError);
  }
}
} catch (error) {
setMessage(error.message || t.error);
} finally {
setLoading(false);
}
}

useEffect(() => { loadCourses(); }, []);

async function saveCourse(event) {
event.preventDefault();
if (!admin || !user) { setMessage(t.adminOnly); return; }
if (!courseTitle.trim() || !courseTitleEn.trim() || !courseTitleOm.trim()) {
setMessage(t.required); return;
}
const score = Number(passingScore);
if (!Number.isFinite(score) || score < 1 || score > 100) {
setMessage(t.required); return;
}

setSaving(true); setMessage("");
const data = {
title: courseTitle.trim(), description: courseDescription.trim(),
titleEn: courseTitleEn.trim(), descriptionEn: courseDescriptionEn.trim(),
titleOm: courseTitleOm.trim(), descriptionOm: courseDescriptionOm.trim(),
passingScore: score, certificateEnabled, isArchived: false, updatedAt: serverTimestamp()
};

try {
if (editingCourse) {
await setDoc(doc(db, "courses", editingCourse.id), data, { merge: true });
setCourses(previous => previous.some(course => course.id === editingCourse.id)
? previous.map(course => course.id === editingCourse.id ? { ...course, ...data } : course)
: [...previous, { ...editingCourse, ...data }]);
setMessage(t.updated);
} else {
const newData = { ...data, createdBy: user.uid, createdAt: serverTimestamp() };
const result = await addDoc(collection(db, "courses"), newData);
setCourses(previous => [...previous, { id: result.id, ...newData }]);
setMessage(t.added);
}
clearCourseForm();
} catch (error) {
setMessage(error.message || t.error);
} finally {
setSaving(false);
}
}

function startEditCourse(course) {
setEditingCourse(course);
setCourseLanguageTab("am");
setCourseTitle(course.title || ""); setCourseDescription(course.description || "");
setCourseTitleEn(course.titleEn || ""); setCourseDescriptionEn(course.descriptionEn || "");
setCourseTitleOm(course.titleOm || ""); setCourseDescriptionOm(course.descriptionOm || "");
setPassingScore(String(course.passingScore ?? 70));
setCertificateEnabled(course.certificateEnabled !== false);
setMessage(""); setView("courses");
}

async function openCourse(course) {
if (!admin && lockedCourseIds.includes(course.id)) {
  setMessage(t.locked);
  return;
}
setLoading(true); setMessage("");
try {
const lessonSnapshot = await getDocs(collection(db, "courses", course.id, "lessons"));
const loadedLessons = lessonSnapshot.docs.map(item => ({ id: item.id, ...item.data() }));
setLessons(loadedLessons);

if (!admin && user?.uid) {
const progressId = user.uid + "_" + course.id;
const progressSnapshot = await getDoc(doc(db, "courseProgress", progressId));
const savedProgress = progressSnapshot.exists() ? progressSnapshot.data() : {};
const savedCompleted = Array.isArray(savedProgress.completedLessonIds) ? savedProgress.completedLessonIds : [];
setCompletedLessonIds(savedCompleted);
// Do not create an empty progress document on course open.
 // The first progress document is created only when the student completes a lesson.
 // This keeps the Firestore completion rules consistent with actual lesson actions.
} else {
setCompletedLessonIds([]);
}

// Admins manage questions directly. Students receive sanitized questions from the secure API.
setExamQuestions([]); setExamAnswers({}); setExamResult(null); setExamError("");
if (admin) {
const questionSnapshot = await getDocs(collection(db, "courses", course.id, "questions"));
setQuestions(questionSnapshot.docs.map(item => ({ id: item.id, ...item.data() })));
} else {
setQuestions([]);
try {
const examData = await getExamQuestions(course.id);
setExamQuestions(Array.isArray(examData.questions) ? examData.questions : []);
} catch (examError) {
setExamError(examError.message || t.secureExam);
}
}
setSelected(course); setView("course");
} catch (error) {
setMessage(error.message || t.error);
} finally {
setLoading(false);
}
}

async function handleExamSubmit(event) {
event.preventDefault();
if (!selected || admin || examSaving) return;
if (examQuestions.some(question => !examAnswers[question.id])) {
setExamError(language === "en" ? "Please answer every question." : language === "om" ? "Maaloo gaaffii hunda deebisi." : "እባክህ ሁሉንም ጥያቄዎች መልስ።");
return;
}
setExamSaving(true); setExamError("");
try {
const result = await submitExam(selected.id, examAnswers, language);
setExamResult(result);
if (result.passed && result.certificateIssued) {
  setLockedCourseIds(previous => [...new Set([...previous, selected.id])]);
}
setMessage("");
} catch (error) {
setExamError(error.message || t.error);
} finally {
setExamSaving(false);
}
}
async function addLesson(event) {
event.preventDefault();
if (!admin || !user || !selected) { setMessage(t.adminOnly); return; }
if (
!lessonTitle.trim() || !lessonTitleEn.trim() || !lessonTitleOm.trim() ||
!lessonContent.trim() || !lessonContentEn.trim() || !lessonContentOm.trim()
) { setMessage(t.required); return; }
setSaving(true); setMessage("");
try {
const data = {
title: lessonTitle.trim(),
titleEn: lessonTitleEn.trim(),
titleOm: lessonTitleOm.trim(),
content: lessonContent.trim(),
contentEn: lessonContentEn.trim(),
contentOm: lessonContentOm.trim(),
createdBy: user.uid, createdAt: serverTimestamp()
};
const result = await addDoc(collection(db, "courses", selected.id, "lessons"), data);
setLessons(previous => [...previous, { id: result.id, ...data }]);
setLessonTitle(""); setLessonTitleEn(""); setLessonTitleOm("");
setLessonContent(""); setLessonContentEn(""); setLessonContentOm("");
setMessage(t.added);
} catch (error) {
setMessage(error.message || t.error);
} finally {
setSaving(false);
}
}

async function removeLesson(lessonId) {
if (!admin || !selected || !window.confirm(t.confirmDelete)) return;
setSaving(true);
try {
await deleteDoc(doc(db, "courses", selected.id, "lessons", lessonId));
setLessons(previous => previous.filter(item => item.id !== lessonId));
setMessage(t.deleted);
} catch (error) {
setMessage(error.message || t.error);
} finally {
setSaving(false);
}
}

async function addQuestion(event) {
event.preventDefault();
if (!admin || !user || !selected) { setMessage(t.adminOnly); return; }

const options = { A: optionA.trim(), B: optionB.trim(), C: optionC.trim(), D: optionD.trim() };
const optionsEn = { A: optionAEn.trim(), B: optionBEn.trim(), C: optionCEn.trim(), D: optionDEn.trim() };
const optionsOm = { A: optionAOm.trim(), B: optionBOm.trim(), C: optionCOm.trim(), D: optionDOm.trim() };

if (!questionText.trim() || !questionTextEn.trim() || !questionTextOm.trim() ||
[...Object.values(options), ...Object.values(optionsEn), ...Object.values(optionsOm)].some(v => !v)) {
setMessage(t.required); return;
}

setSaving(true); setMessage("");
try {
const data = {
question: questionText.trim(), questionEn: questionTextEn.trim(), questionOm: questionTextOm.trim(),
options, optionsEn, optionsOm, correctAnswer,
createdBy: user.uid, createdAt: serverTimestamp()
};
const result = await addDoc(collection(db, "courses", selected.id, "questions"), data);
setQuestions(previous => [...previous, { id: result.id, ...data }]);
clearQuestionForm(); setMessage(t.added);
} catch (error) {
setMessage(error.message || t.error);
} finally {
setSaving(false);
}
}

function previewBulkQuestions() {
setBulkError(""); setBulkQuestions([]);
try {
setBulkQuestions(parseBulkQuestions(bulkText));
} catch (error) {
setBulkError(error.message || t.error);
}
}

async function importBulkQuestions() {
if (!admin || !user || !selected) { setBulkError(t.adminOnly); return; }
if (!bulkQuestions.length) { setBulkError("ከመጀመሪያ Preview አድርግ።"); return; }
if (bulkQuestions.length > 450) {
setBulkError("በአንድ ጊዜ ከ450 በላይ ጥያቄዎችን ማስገባት አይቻልም。"); return;
}
if (!window.confirm(`${bulkQuestions.length} ጥያቄዎችን ወደዚህ ኮርስ ማስገባት ትፈልጋለህ?`)) return;

setSaving(true); setBulkError(""); setMessage("");
try {
const batch = writeBatch(db);
bulkQuestions.forEach(item => {
const questionRef = doc(collection(db, "courses", selected.id, "questions"));
batch.set(questionRef, {
question: item.question, questionEn: item.questionEn, questionOm: item.questionOm,
options: item.options, optionsEn: item.optionsEn, optionsOm: item.optionsOm,
correctAnswer: item.correctAnswer, createdBy: user.uid, createdAt: serverTimestamp()
});
});
await batch.commit();

const snapshot = await getDocs(collection(db, "courses", selected.id, "questions"));
setQuestions(snapshot.docs.map(item => ({ id: item.id, ...item.data() })));
const count = bulkQuestions.length;
setBulkText(""); setBulkQuestions([]);
setMessage(`${count} ጥያቄዎች በተሳካ ሁኔታ ተጨምረዋል።`);
} catch (error) {
setBulkError(error.message || t.error);
} finally {
setSaving(false);
}
}

async function removeQuestion(questionId) {
if (!admin || !selected || !window.confirm(t.confirmDelete)) return;
setSaving(true);
try {
await deleteDoc(doc(db, "courses", selected.id, "questions", questionId));
setQuestions(previous => previous.filter(item => item.id !== questionId));
setMessage(t.deleted);
} catch (error) {
setMessage(error.message || t.error);
} finally {
setSaving(false);
}
}

async function archiveCourse(courseId) {
if (!admin || !window.confirm(t.confirmArchive)) return;
setSaving(true); setMessage("");
try {
await setDoc(doc(db, "courses", courseId), { isArchived: true, updatedAt: serverTimestamp() }, { merge: true });
setCourses(previous => previous.some(course => course.id === courseId)
? previous.map(course => course.id === courseId ? { ...course, isArchived: true } : course)
: [...previous, { id: courseId, isArchived: true }]);
if (selected?.id === courseId) { setSelected(null); setView("courses"); }
setMessage(t.archived);
} catch (error) {
setMessage(error.message || t.error);
} finally {
setSaving(false);
}
}

async function restoreCourse(courseId) {
if (!admin) return;
setSaving(true); setMessage("");
try {
await setDoc(doc(db, "courses", courseId), { isArchived: false, updatedAt: serverTimestamp() }, { merge: true });
setCourses(previous => previous.some(course => course.id === courseId)
? previous.map(course => course.id === courseId ? { ...course, isArchived: false } : course)
: [...previous, { id: courseId, isArchived: false }]);
setMessage(t.updated);
} catch (error) {
setMessage(error.message || t.error);
} finally {
setSaving(false);
}
}

async function loadMyResults() {
if (!user) return;
setLoading(true); setMessage("");
try {
const resultQuery = query(collection(db, "results"), where("userId", "==", user.uid));
const snapshot = await getDocs(resultQuery);
const list = snapshot.docs.map(item => ({ id: item.id, ...item.data() }));
// Supports both Firestore Timestamp values and ISO timestamps from older API versions.
list.sort((a, b) => getResultTime(b.createdAt) - getResultTime(a.createdAt));
setResults(list); setView("results");
} catch (error) {
setMessage(error.message || t.error);
} finally {
setLoading(false);
}
}

function goBack() {
setMessage(""); setView("courses"); setSelected(null);
setBulkText(""); setBulkQuestions([]); setBulkError("");
setExamQuestions([]); setExamAnswers({}); setExamResult(null); setExamError("");
clearCourseForm(); clearQuestionForm();
}

const visibleCourses = courses.filter(course =>
course.id !== "e-governance-foundations-v1" && course.id !== "strategic-planning-cascading-v1" && course.id !== "human-resource-competency-institutional-development-v1" &&
(showArchived ? course.isArchived === true : course.isArchived !== true)
);
const planningCourse = {
id: "strategic-planning-cascading-v1",
title: "የእቅድ፣ የስትራቴጂክ እቅድና የካስኬዲንግ ሥልጠና",
titleEn: "Planning, Strategic Planning and Cascading",
titleOm: "Karoora, Karoora Tarsiimoo fi Cascading",
description: "የእቅድና የካስኬዲንግ ሙሉ ሥልጠና",
descriptionEn: "Comprehensive planning and cascading course",
descriptionOm: "Koorsii guutuu karooraa fi cascading",
passingScore: 70, certificateEnabled: false,
...(courses.find(course => course.id === "strategic-planning-cascading-v1") || {})
};
const showPlanningCourse = showArchived
? planningCourse.isArchived === true
: planningCourse.isArchived !== true;
const hrCourse = {
id: "human-resource-competency-institutional-development-v1",
title: "የሰው ሀብት ብቃትና ተቋማዊ እድገት",
titleEn: "Human Resource Competency and Institutional Development",
titleOm: "Dandeettii Qabeenya Namaa fi Guddina Dhaabbataa",
description: "የሰው ሀብት፣ የሰራተኛ ብቃት፣ አመራርና ተቋማዊ ለውጥ የሚያስተምር 8 ሞጁል ያለው ኮርስ።",
descriptionEn: "An eight-module course on human resources, employee competencies, leadership, and organizational change.",
descriptionOm: "Koorsii moojuloota saddeet qabu waa'ee qabeenya namaa, dandeettii hojjettootaa, hoggansa fi jijjiirama dhaabbataa.",
passingScore: 70, certificateEnabled: true,
...(courses.find(course => course.id === "human-resource-competency-institutional-development-v1") || {})
};
const showHRCourse = showArchived ? hrCourse.isArchived === true : hrCourse.isArchived !== true;

const fieldStyle = {
width: "100%", boxSizing: "border-box", padding: "11px",
margin: "5px 0 12px", border: "1px solid #cbd5e1",
borderRadius: "7px", fontSize: "15px"
};
const sectionStyle = {
border: "1px solid #dbe2ea", padding: "15px",
margin: "18px 0", borderRadius: "10px"
};

if (loading) {
return <section className="courses-section"><p>{t.loading}</p></section>;
}

return (
<section className="courses-section">
<div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginBottom: "20px" }}>
<button onClick={goBack}>{t.courses}</button>
<button onClick={loadMyResults}>{t.myResults}</button>
<button onClick={loadCourses}>{t.retry}</button>
</div>

{message && (
<p role="alert" style={{
padding: "10px", background: "#fff0d9", color: "#713d00",
borderRadius: "6px", overflowWrap: "anywhere"
}}>{message}</p>
)}

{view === "courses" && (
<>
<h2>{t.courses}</h2>
{admin && (
<form onSubmit={saveCourse} style={{ ...sectionStyle, marginBottom: "25px" }}>
<h3>{editingCourse ? t.edit : t.addCourse}</h3>
<div style={{ margin: "12px 0 16px" }}>
<p style={{ margin: "0 0 10px", color: "#475569" }}>
{language === "en" ? "Enter the title and description in each language. Your entries stay saved while you switch tabs." : language === "om" ? "Mata duree fi ibsa afaan hunda keessatti galchi. Yeroo caancala jijjiirtu odeeffannoon kee ni tura." : "በእያንዳንዱ ቋንቋ ርዕስና መግለጫ ያስገቡ። ቋንቋ ሲቀይሩ ያስገቡት መረጃ አይጠፋም።"}
</p>
<div role="tablist" aria-label="Course language" style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "14px" }}>
<button type="button" role="tab" aria-selected={courseLanguageTab === "am"} onClick={() => setCourseLanguageTab("am")} style={{ background: courseLanguageTab === "am" ? "#0f766e" : "#e2e8f0", color: courseLanguageTab === "am" ? "#fff" : "#0f172a" }}>
አማርኛ {courseTitle.trim() ? "✓" : "•"}
</button>
<button type="button" role="tab" aria-selected={courseLanguageTab === "en"} onClick={() => setCourseLanguageTab("en")} style={{ background: courseLanguageTab === "en" ? "#0f766e" : "#e2e8f0", color: courseLanguageTab === "en" ? "#fff" : "#0f172a" }}>
English {courseTitleEn.trim() ? "✓" : "•"}
</button>
<button type="button" role="tab" aria-selected={courseLanguageTab === "om"} onClick={() => setCourseLanguageTab("om")} style={{ background: courseLanguageTab === "om" ? "#0f766e" : "#e2e8f0", color: courseLanguageTab === "om" ? "#fff" : "#0f172a" }}>
Afaan Oromoo {courseTitleOm.trim() ? "✓" : "•"}
</button>
</div>
<div role="tabpanel" style={{ padding: "12px", border: "1px solid #cbd5e1", borderRadius: "9px", background: "#f8fafc" }}>
{courseLanguageTab === "am" && <>
<label htmlFor="course-title-am">{t.title}</label>
<input id="course-title-am" style={fieldStyle} value={courseTitle} onChange={e => setCourseTitle(e.target.value)} placeholder={t.title} required />
<label htmlFor="course-description-am">{t.description}</label>
<textarea id="course-description-am" style={fieldStyle} value={courseDescription} onChange={e => setCourseDescription(e.target.value)} placeholder={t.description} rows={3} />
</>}
{courseLanguageTab === "en" && <>
<label htmlFor="course-title-en">{t.titleEn}</label>
<input id="course-title-en" style={fieldStyle} value={courseTitleEn} onChange={e => setCourseTitleEn(e.target.value)} placeholder={t.titleEn} required />
<label htmlFor="course-description-en">{t.descriptionEn}</label>
<textarea id="course-description-en" style={fieldStyle} value={courseDescriptionEn} onChange={e => setCourseDescriptionEn(e.target.value)} placeholder={t.descriptionEn} rows={3} />
</>}
{courseLanguageTab === "om" && <>
<label htmlFor="course-title-om">{t.titleOm}</label>
<input id="course-title-om" style={fieldStyle} value={courseTitleOm} onChange={e => setCourseTitleOm(e.target.value)} placeholder={t.titleOm} required />
<label htmlFor="course-description-om">{t.descriptionOm}</label>
<textarea id="course-description-om" style={fieldStyle} value={courseDescriptionOm} onChange={e => setCourseDescriptionOm(e.target.value)} placeholder={t.descriptionOm} rows={3} />
</>}
</div>
<p style={{ fontSize: "13px", color: "#64748b", marginTop: "8px" }}>
{language === "en" ? "✓ means the title is filled in. All three titles are required; descriptions are optional." : language === "om" ? "✓ jechuun mata dureen guutameera. Mata dureewwan sadan dirqama; ibsi dirqama miti." : "✓ ማለት ርዕሱ ተሞልቷል ማለት ነው። ሦስቱም ርዕሶች ግዴታ ናቸው፤ መግለጫዎች ግን አማራጭ ናቸው።"}
</p>
</div>
<label>{t.passing}</label>
<input style={fieldStyle} type="number" min="1" max="100" value={passingScore} onChange={e => setPassingScore(e.target.value)} required />
<label style={{ display: "flex", alignItems: "center", gap: "8px", margin: "10px 0" }}>
<input type="checkbox" checked={certificateEnabled} onChange={e => setCertificateEnabled(e.target.checked)} />
{t.certificateEnabled}
</label>
<button type="submit" disabled={saving}>{saving ? t.loading : editingCourse ? t.update : t.save}</button>
{editingCourse && <button type="button" onClick={clearCourseForm}>{t.cancel}</button>}
</form>
)}

{admin && (
<div style={{ marginBottom: "15px" }}>
<button type="button" onClick={() => setShowArchived(value => !value)}>
{showArchived ? t.courses : t.archivedList}
</button>
</div>
)}

{showPlanningCourse && <article style={{ ...sectionStyle, border: "2px solid #0f766e" }}>
<h3>{getCourseTitle(planningCourse, language)}</h3>
<p>{getCourseDescription(planningCourse, language)}</p>
<p>{t.passing}: {planningCourse.passingScore ?? 70}%</p>
<button type="button" onClick={() => { setMessage(""); setView("planning-course"); }}>{t.open}</button>
{admin && !showArchived && <>
<button type="button" onClick={() => startEditCourse(planningCourse)}>{t.edit}</button>
<button type="button" onClick={() => archiveCourse(planningCourse.id)} disabled={saving}>{t.delete}</button>
</>}
{admin && showArchived && <button type="button" onClick={() => restoreCourse(planningCourse.id)} disabled={saving}>{t.update}</button>}
</article>}

<article style={{ ...sectionStyle, border: "2px solid #2563eb" }}>
<h3>{language === "en" ? "E-Governance Foundations" : language === "om" ? "Bu’uura E-Governance" : "የኢ-ገቨርናንስ መሠረታዊ ሥልጠና"}</h3>
<p>{language === "en" ? "A complete 10-module course on digital public services, data governance, cybersecurity, transparency, and implementation in Ethiopia." : language === "om" ? "Koorsii moojuloota 10 qabu waa’ee tajaajila mootummaa dijitaalaa, bulchiinsa odeeffannoo, nageenya saayibarii, iftoomina fi hojiirra oolmaa Itoophiyaa." : "በዲጂታል የመንግሥት አገልግሎት፣ በመረጃ አስተዳደር፣ በሳይበር ደህንነት፣ በግልጽነትና በኢትዮጵያ አተገባበር ላይ የተዘጋጀ 10 ሞጁል ያለው ሙሉ ኮርስ።"}</p>
<p>{language === "en" ? "10 lessons · 3 languages · Final knowledge check · 70% pass mark" : language === "om" ? "Moojuloota 10 · Afaanota 3 · Qormaata xumuraa · Qabxii darbuuf 70%" : "10 የትምህርት ክፍሎች · 3 ቋንቋዎች · የመጨረሻ ራስ-ምዘና · የማለፊያ ነጥብ 70%"}</p>
<button type="button" onClick={() => { setMessage(""); setView("egov-course"); }}>{t.open}</button>
</article>
{showHRCourse && <article style={{ ...sectionStyle, border: "2px solid #0f766e" }}>
<h3>{getCourseTitle(hrCourse, language)}</h3>
<p>{getCourseDescription(hrCourse, language)}</p>
<p>{language === "en" ? "8 modules · 3 languages · Secure final exam · 70% pass mark · Completion certificate" : language === "om" ? "Moojuloota 8 · Afaanota 3 · Qormaata nageenya qabu · 70% · Ragaa xumuraa" : "8 የትምህርት ሞጁሎች · 3 ቋንቋዎች · ደህንነቱ የተጠበቀ ፈተና · 70% ማለፊያ · ሰርተፍኬት"}</p>
<button type="button" onClick={() => { setMessage(""); setView("hr-course"); }}>{t.open}</button>
{admin && !showArchived && <>
<button type="button" onClick={() => startEditCourse(hrCourse)}>{t.edit}</button>
<button type="button" onClick={() => archiveCourse(hrCourse.id)} disabled={saving}>{t.archive}</button>
</>}
{admin && showArchived && <button type="button" onClick={() => restoreCourse(hrCourse.id)} disabled={saving}>{t.update}</button>}
</article>}
{visibleCourses.length === 0 && !showPlanningCourse && !showHRCourse && <p>{t.empty}</p>}
{visibleCourses.map(course => (
<article key={course.id} style={sectionStyle}>
<h3>{getCourseTitle(course, language)}</h3>
<p>{getCourseDescription(course, language)}</p>
<p>{t.passing}: {course.passingScore ?? 70}%</p>
{!admin && lockedCourseIds.includes(course.id) ? (
  <p role="status" style={{ color: "#166534", fontWeight: "bold" }}>{t.locked}</p>
) : (
  <button onClick={() => openCourse(course)}>{t.open}</button>
)}
{admin && !showArchived && <>
<button onClick={() => startEditCourse(course)}>{t.edit}</button>
<button onClick={() => archiveCourse(course.id)} disabled={saving}>{t.archive}</button>
</>}
{admin && showArchived && (
<button onClick={() => restoreCourse(course.id)} disabled={saving}>{t.update}</button>
)}
</article>
))}
</>
)}

{view === "planning-course" && (
<>
<button type="button" onClick={goBack}>{t.back}</button>
<StrategicPlanning user={user} language={language} isAdmin={admin}
onManageExam={() => openCourse(planningCourse)}
/>
</>
)}

{view === "hr-course" && (
<>
<button type="button" onClick={goBack}>{t.back}</button>
<HumanResourceDevelopment
  user={user}
  language={language}
  isAdmin={admin}
  onManageExam={() => openCourse(hrCourse)}
/>
</>
)}

{view === "egov-course" && (
<>
<button type="button" onClick={goBack}>{t.back}</button>
<EGovernance
  user={user}
  language={language}
  isAdmin={admin}
  onManageExam={() => openCourse({
    id: "e-governance-foundations-v1",
    title: "የኢ-ገቨርናንስ መሠረታዊ ሥልጠና",
    titleEn: "E-Governance Foundations",
    titleOm: "Bu’uura E-Governance",
    description: "የኢ-ገቨርናንስ መሠረታዊ ሥልጠና",
    descriptionEn: "E-Governance Foundations",
    descriptionOm: "Bu’uura E-Governance",
    passingScore: 70,
    certificateEnabled: false
  })}
/>
</>
)}

{view === "course" && selected && (
<>
<button onClick={goBack}>{t.back}</button>
<h2>{getCourseTitle(selected, language)}</h2>
<p>{getCourseDescription(selected, language)}</p>

<h3>{t.lessons}</h3>
{lessons.length === 0 && <p>{t.noLessons}</p>}
{lessons.map(lesson => (
<article key={lesson.id} style={sectionStyle}>
<h4>{getLessonTitle(lesson, language)}</h4>
<p style={{ whiteSpace: "pre-wrap" }}>{getLessonContent(lesson, language)}</p>
{!admin && (
<label style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "12px" }}>
<input type="checkbox" checked={completedLessonIds.includes(lesson.id)}
disabled={completedLessonIds.includes(lesson.id)}
onChange={async event => {
const checked = event.target.checked;
// Completed lessons are immutable for students; do not allow progress rollback.
if (!checked || completedLessonIds.includes(lesson.id)) return;
const nextIds = [...completedLessonIds, lesson.id];
setCompletedLessonIds(nextIds);
try {
await setDoc(doc(db, "courseProgress", user.uid + "_" + selected.id), {
userId: user.uid, courseId: selected.id, courseTitle: getCourseTitle(selected, "am"),
totalLessons: lessons.length, completedLessonIds: nextIds,
lastLessonCompletedAt: serverTimestamp(),
lastAccessedAt: serverTimestamp(), updatedAt: serverTimestamp()
}, { merge: true });
} catch (progressError) {
setCompletedLessonIds(completedLessonIds);
setMessage(progressError.message || t.error);
}
}} />
{language === "en" ? "Mark lesson as completed" : language === "om" ? "Kutaa xumurame mallatteessi" : "ይህን የትምህርት ክፍል ጨርሻለሁ"}
</label>
)}
{admin && <button onClick={() => removeLesson(lesson.id)} disabled={saving}>{t.delete}</button>}
</article>
))}

{admin && (
<form onSubmit={addLesson} style={sectionStyle}>
<h3>{t.addLesson}</h3>
<h4>{t.lessonTitle}</h4>
<input style={fieldStyle} value={lessonTitle} onChange={e => setLessonTitle(e.target.value)} placeholder={t.lessonTitle} required />
<input style={fieldStyle} value={lessonTitleEn} onChange={e => setLessonTitleEn(e.target.value)} placeholder={t.lessonTitleEn} required />
<input style={fieldStyle} value={lessonTitleOm} onChange={e => setLessonTitleOm(e.target.value)} placeholder={t.lessonTitleOm} required />
<h4>{t.content}</h4>
<textarea style={fieldStyle} value={lessonContent} onChange={e => setLessonContent(e.target.value)} placeholder={t.content} rows={6} required />
<textarea style={fieldStyle} value={lessonContentEn} onChange={e => setLessonContentEn(e.target.value)} placeholder={t.contentEn} rows={6} required />
<textarea style={fieldStyle} value={lessonContentOm} onChange={e => setLessonContentOm(e.target.value)} placeholder={t.contentOm} rows={6} required />
<button type="submit" disabled={saving}>{saving ? t.loading : t.save}</button>
</form>
)}

{admin && (
<>
<hr />
<h3>{t.adminQuestions}</h3>
{questions.length === 0 && <p>{t.noQuestions}</p>}
{questions.map((item, index) => (
<article key={item.id} style={sectionStyle}>
<strong>{index + 1}. {item.question}</strong>
<p><b>English:</b> {item.questionEn || "(not translated)"}</p>
<p><b>Afaan Oromo:</b> {item.questionOm || "(not translated)"}</p>
<h4>Amharic options</h4>
{Object.entries(getQuestionOptions(item, "am")).map(([key, value]) => <p key={key}>{key}. {value}</p>)}
<h4>English options</h4>
{Object.entries(getQuestionOptions(item, "en")).map(([key, value]) => <p key={key}>{key}. {value}</p>)}
<h4>Afaan Oromo options</h4>
{Object.entries(getQuestionOptions(item, "om")).map(([key, value]) => <p key={key}>{key}. {value}</p>)}
<p>{t.correct}: {item.correctAnswer}</p>
<button onClick={() => removeQuestion(item.id)} disabled={saving}>{t.delete}</button>
</article>
))}

<div style={{
border: "2px solid #2563eb", background: "#f5f8ff", color: "#172554",
padding: "18px", margin: "25px 0", borderRadius: "12px"
}}>
<h3>📥 Bulk Import Questions – 3 Languages</h3>
<p>እያንዳንዱ ጥያቄ በሶስቱም ቋንቋዎች መሞላት አለበት። ጥያቄዎቹን ከታች ባለው ቅርጸት አስገባ፣ Preview አድርግ፣ ከመረመርክ በኋላ Import All ተጫን።</p>
<textarea
value={bulkText}
onChange={e => { setBulkText(e.target.value); setBulkQuestions([]); setBulkError(""); }}
placeholder={`Question: አመራር ምን ማለት ነው?\nQuestionEn: What is leadership?\nQuestionOm: Hoggansi jechuun maali?\nA: ሌሎችን በግድ ማዘዝ\nB: ሰዎችን ወደ ጋራ ግብ መምራት\nC: የግል ጥቅምን ማስቀደም\nD: ውሳኔን ብቻውን መወሰን\nAEn: Forcing others to obey\nBEn: Guiding people toward a shared goal\nCEn: Putting personal interest first\nDEn: Making decisions alone\nAOm: Namoota dirqisiisuu\nBOm: Namoota gara galma waliinii qajeelchuu\nCOm: Faayidaa dhuunfaa dursuu\nDOm: Murtii kophaa kennuu\nCorrect: B`}
rows={20}
style={{ ...fieldStyle, background: "#fff", color: "#111827" }}
/>
<div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
<button type="button" onClick={previewBulkQuestions} disabled={saving || !bulkText.trim()}>👁 Preview Questions</button>
<button type="button" onClick={() => { setBulkText(""); setBulkQuestions([]); setBulkError(""); }} disabled={saving}>Clear</button>
</div>
{bulkError && <p role="alert" style={{ color: "#b91c1c", background: "#fee2e2", padding: "10px", borderRadius: "6px", overflowWrap: "anywhere" }}>{bulkError}</p>}

{bulkQuestions.length > 0 && (
<div style={{ marginTop: "20px" }}>
<h4 style={{ color: "#15803d" }}>✓ Preview ready – {bulkQuestions.length}</h4>
{bulkQuestions.map((item, index) => (
<article key={index} style={{ background: "#fff", color: "#111827", border: "1px solid #cbd5e1", padding: "12px", marginBottom: "10px", borderRadius: "8px" }}>
<b>{index + 1}. {item.question}</b>
<p><b>English:</b> {item.questionEn}</p>
<p><b>Afaan Oromo:</b> {item.questionOm}</p>
<p><b>Amharic options</b></p>
{Object.entries(item.options).map(([key, value]) => <p key={key}>{key}. {value}</p>)}
<p><b>English options</b></p>
{Object.entries(item.optionsEn).map(([key, value]) => <p key={key}>{key}. {value}</p>)}
<p><b>Afaan Oromo options</b></p>
{Object.entries(item.optionsOm).map(([key, value]) => <p key={key}>{key}. {value}</p>)}
<b>Correct Answer: {item.correctAnswer}</b>
</article>
))}
<button type="button" onClick={importBulkQuestions} disabled={saving} style={{ background: "#15803d", color: "#fff", padding: "12px 20px", border: "none", borderRadius: "8px", fontWeight: "bold" }}>
{saving ? "በመመዝገብ ላይ..." : `✓ Import All ${bulkQuestions.length} Questions`}
</button>
</div>
)}
</div>

<form onSubmit={addQuestion} style={sectionStyle}>
<h3>{t.addQuestion} – 3 Languages</h3>
<h4>{t.question}</h4>
<textarea style={fieldStyle} value={questionText} onChange={e => setQuestionText(e.target.value)} placeholder={t.question} rows={3} required />
<h4>{t.questionEn}</h4>
<textarea style={fieldStyle} value={questionTextEn} onChange={e => setQuestionTextEn(e.target.value)} placeholder={t.questionEn} rows={3} required />
<h4>{t.questionOm}</h4>
<textarea style={fieldStyle} value={questionTextOm} onChange={e => setQuestionTextOm(e.target.value)} placeholder={t.questionOm} rows={3} required />

<h4>Amharic options</h4>
<input style={fieldStyle} value={optionA} onChange={e => setOptionA(e.target.value)} placeholder="A – አማርኛ" required />
<input style={fieldStyle} value={optionB} onChange={e => setOptionB(e.target.value)} placeholder="B – አማርኛ" required />
<input style={fieldStyle} value={optionC} onChange={e => setOptionC(e.target.value)} placeholder="C – አማርኛ" required />
<input style={fieldStyle} value={optionD} onChange={e => setOptionD(e.target.value)} placeholder="D – አማርኛ" required />

<h4>{t.optionsEn}</h4>
<input style={fieldStyle} value={optionAEn} onChange={e => setOptionAEn(e.target.value)} placeholder="A – English" required />
<input style={fieldStyle} value={optionBEn} onChange={e => setOptionBEn(e.target.value)} placeholder="B – English" required />
<input style={fieldStyle} value={optionCEn} onChange={e => setOptionCEn(e.target.value)} placeholder="C – English" required />
<input style={fieldStyle} value={optionDEn} onChange={e => setOptionDEn(e.target.value)} placeholder="D – English" required />

<h4>{t.optionsOm}</h4>
<input style={fieldStyle} value={optionAOm} onChange={e => setOptionAOm(e.target.value)} placeholder="A – Afaan Oromo" required />
<input style={fieldStyle} value={optionBOm} onChange={e => setOptionBOm(e.target.value)} placeholder="B – Afaan Oromo" required />
<input style={fieldStyle} value={optionCOm} onChange={e => setOptionCOm(e.target.value)} placeholder="C – Afaan Oromo" required />
<input style={fieldStyle} value={optionDOm} onChange={e => setOptionDOm(e.target.value)} placeholder="D – Afaan Oromo" required />

<label>{t.correct}</label>
<select style={fieldStyle} value={correctAnswer} onChange={e => setCorrectAnswer(e.target.value)}>
<option value="A">A</option><option value="B">B</option>
<option value="C">C</option><option value="D">D</option>
</select>
<button type="submit" disabled={saving}>{saving ? t.loading : t.addQuestion}</button>
</form>
</>
)}

{!admin && (
<section style={sectionStyle}>
<h3>{language === "en" ? "Secure Exam" : language === "om" ? "Qormaata nageenya qabu" : "ደህንነቱ የተጠበቀ ፈተና"}</h3>
{examError && (
<div role="alert" style={{ color: "#b91c1c", background: "#fee2e2", padding: "10px", borderRadius: "6px", overflowWrap: "anywhere" }}>
<p>{examError}</p>
<button type="button" onClick={async () => {
setExamError(""); setExamQuestions([]); setExamAnswers({}); setExamResult(null);
try {
const examData = await getExamQuestions(selected.id);
setExamQuestions(Array.isArray(examData.questions) ? examData.questions : []);
if (!Array.isArray(examData.questions) || examData.questions.length === 0) {
setExamError(t.noQuestions);
}
} catch (error) {
setExamError(error.message || t.secureExam);
}
}}>{t.retry}</button>
</div>
)}
{examQuestions.length === 0 && !examError && <p>{t.loading}</p>}
{examResult ? (
<div>
<h4>{language === "en" ? "Exam result" : language === "om" ? "Bu'aa qormaataa" : "የፈተና ውጤት"}</h4>
<p>{t.score}: <strong>{examResult.score}%</strong></p>
<p>{t.correctCount}: {examResult.correctAnswers}/{examResult.totalQuestions}</p>
<strong style={{ color: examResult.passed ? "green" : "red" }}>{examResult.passed ? t.passed : t.failed}</strong>
</div>
) : examQuestions.length > 0 ? (
<form onSubmit={handleExamSubmit}>
<p>{language === "en" ? "Answer all questions, then submit once." : language === "om" ? "Gaaffii hunda deebisi, achiis yeroo tokko ergi." : "ሁሉንም ጥያቄዎች መልሰህ አንድ ጊዜ አስገባ።"}</p>
{examQuestions.map((item, index) => (
<article key={item.id} style={{ ...sectionStyle, margin: "12px 0" }}>
<h4>{index + 1}. {getQuestionText(item, language)}</h4>
{Object.entries(getQuestionOptions(item, language)).map(([key, value]) => (
<label key={key} style={{ display: "block", padding: "8px 4px" }}>
<input type="radio" name={`exam-${item.id}`} value={key} checked={examAnswers[item.id] === key} onChange={() => setExamAnswers(previous => ({ ...previous, [item.id]: key }))} /> {key}. {value}
</label>
))}
</article>
))}
<button type="submit" disabled={examSaving}>{examSaving ? t.loading : language === "en" ? "Submit Exam" : language === "om" ? "Qormaata ergi" : "ፈተናውን አስገባ"}</button>
</form>
) : null}
</section>
)}
</>
)}

{view === "results" && (
<>
<h2>{t.myResults}</h2>
<button onClick={goBack}>{t.back}</button>
{results.length === 0 && <p>{t.noResults}</p>}
{results.map(result => (
<article key={result.id} style={sectionStyle}>
<h3>{result.courseTitle}</h3>
<p>{t.score}: {result.score}%</p>
<p>{t.correctCount}: {result.correctAnswers}/{result.totalQuestions}</p>
<strong style={{ color: result.passed ? "green" : "red" }}>{result.passed ? t.passed : t.failed}</strong>
</article>
))}
</>
)}
</section>
);
}


