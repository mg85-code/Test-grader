/* Test Grader - single file app logic.
   Local first (localStorage). Cloud sync to Firestore when signed in.
   Grading uses the teacher's own Claude or OpenAI key, stored only on the device.
   Demo mode grades preloaded demo submissions without any key. */
(function(){
"use strict";

/* ---------------- utilities ---------------- */
var $ = function(s){ return document.querySelector(s); };
var $$ = function(s){ return Array.prototype.slice.call(document.querySelectorAll(s)); };
function uid(){ return "id" + Date.now().toString(36) + Math.random().toString(36).slice(2,8); }
function esc(s){ return String(s==null?"":s).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
function clamp(n,a,b){ return Math.max(a,Math.min(b,n)); }
function round1(n){ return Math.round(n*10)/10; }
function toast(msg){ var t=$("#toast"); t.textContent=msg; t.classList.remove("hidden"); clearTimeout(t._h); t._h=setTimeout(function(){ t.classList.add("hidden"); },2600); }
function todayISO(){ return new Date().toISOString().slice(0,10); }
function dataURLSizeKB(d){ return Math.round((d.length*3/4)/1024); }

/* ---------------- i18n ---------------- */
var STR = {
en:{
  tagline:"Grade handwritten tests with AI",
  gradeTest:"Grade a test", myTests:"My tests", myClasses:"Classes", settings:"Settings", account:"Account",
  homeIntro:"Photograph a student's test, and Test Grader reads the handwriting and marks it against your answer key.",
  howTitle:"How it works",
  how1:"1. Make a test and its answer key.",
  how2:"2. Photograph each student's pages.",
  how3:"3. Review the flagged answers, then share the results.",
  newTest:"New test", newClass:"New class",
  testsEmpty:"No tests yet. Make your first test to get started.",
  classesEmpty:"No classes yet. Add a class and its students.",
  students:"Students", questions:"Questions", points:"points", pts:"pts",
  language:"Language", hebrew:"Hebrew", english:"English", yiddish:"Yiddish",
  title:"Title", subject:"Subject", instructions:"Instructions for students",
  qType:"Question type", mc:"Multiple choice", fill:"Short answer", long:"Written answer",
  qText:"Question", correctOpt:"Correct option", expected:"Expected answer", alternates:"Accepted alternates, one per line",
  rubric:"Rubric, how points are given", sampleAns:"A good sample answer",
  addQ:"Add question", saveTest:"Save test", save:"Save", cancel:"Cancel", back:"Back",
  deleteQ:"Remove", addStudent:"Add student", studentName:"Student name",
  capture:"Photograph pages", chooseTest:"Choose a test", chooseStudent:"Choose a student",
  addPhotos:"Add photos", takePhoto:"Take a photo", uploadPhotos:"Upload photos",
  pages:"pages", gradeNow:"Grade this test", grading:"Grading", pleaseWait:"Reading the handwriting. This can take a minute.",
  review:"Review", results:"Results", classAvg:"Class average", mostMissed:"Most missed questions",
  total:"Total", awarded:"Awarded", confidence:"Confidence", high:"High", med:"Medium", low:"Low",
  flagged:"Needs a look", whatRead:"What was read", yourKey:"Answer key",
  confirm:"Confirm", correctPts:"Correct the points",
  exportCsv:"Download results", printReport:"Print student report",
  scale:"Grading scale", scalePoints:"Points", scalePercent:"Percent", scaleLetter:"Letter grades",
  partial:"Allow partial credit", passMark:"Pass mark, percent", letterCut:"Letter grade cutoffs",
  apiKey:"AI key", apiNote:"Grading needs your own AI key. It stays only on this device.",
  provider:"Provider", noKey:"No AI key set. You can still try the full flow with the demo test.",
  demo:"Demo", demoTest:"Demo test", demoNote:"Demo data. It grades without an AI key.",
  signIn:"Sign in", signUp:"Create an account", signOut:"Sign out", email:"Email", password:"Password",
  signedOut:"You are signed out. Your work is saved on this device.",
  signedInAs:"Signed in as", name:"Your name", school:"School, optional",
  deleteData:"Delete all my data", confirmDelete:"This deletes everything in this app on this device. Are you sure?",
  reviewFirst:"Review the flagged answers first", allDone:"All reviewed. Results are ready.",
  studentReport:"Student report", date:"Date", score:"Score", grade:"Grade", pass:"Pass", fail:"Fail",
  noSubs:"No submissions yet for this test.",
  avg:"Average", answered:"answered", correct:"correct",
  needKey:"Add your AI key in Settings to grade real tests, or run the demo test to see the flow.",
  keySaved:"Key saved on this device only.",
  demoModeTitle:"Demo mode", demoModeLine:"Try everything, no account and no AI key", demoModeSub:"Make a test, photograph, grade, review, print. Sample data only, kept apart from your real work.",
  demoOpen:"Open demo mode", demoG1:"Photograph a student's test, or pick a sample sheet", demoG2:"Tap Check test", demoG3:"Look over the result and fix any points", demoG4:"Open the student report and print it", demoGTitle:"Try the whole flow in four steps", demoStart:"Start: pick a sample sheet", demoSeeDone:"See a finished result first", demoNote2:"Sample data only",
  hintTests:"These are your tests. Open the sample test to begin.", hintTest:"From here you add student papers. Tap Capture pages.", hintCap0:"Pick a sample sheet below, as if you had just photographed it.", hintCap1:"Sheet added. Now tap Check test.", hintReview:"This is the result. Flagged answers need your eye. You can fix any score, then open the student report.", hintReport:"This is the report for one student. Print it, or go back for the next one.", privNote:"Page photos go to your chosen AI provider (Claude or OpenAI) with your own key. Prefer a school-approved account, and keep student names and IDs off the page.", sampleSheets:"Sample answer sheets", sampleHint:"Tap a sheet to add it, like a photo you took.", sampleSheet:"sample sheet", demoModeOn:"Demo mode", demoModeNote:"Sample data. Nothing here touches your real work.", demoReset:"Start over", demoExit:"Exit demo", demoResetAsk:"Clear everything you tried in demo mode and start with fresh sample data?",
  syncMerged:"Signed in. Your work on this device is saved to your account.",
  showPw:"Show password", hidePw:"Hide password", ok:"OK", delWord:"Delete",
  confirmDelTest:"Delete this test and all its graded papers? This cannot be undone.", confirmDelClass:"Delete this class? Tests stay, but the class list is removed.", resultWord:"Result",
  photoStoreFail:"Could not save the photos on this device. Grade now and print or download the results before closing.",
  storageFull:"This device is out of space. Free some space, then try again.",
  needKeyHint:"To grade a real test, add your AI key in Settings first.", goSettings:"Open Settings",
  keyHelp:"Claude keys come from console.anthropic.com, OpenAI keys from platform.openai.com. Each test costs a few cents.",
  testKey:"Check that the key works", keyTesting:"Checking...", keyOk:"The key works.", keyEmpty:"Paste a key first.",
  madeWith:"Your data stays in your account.",
  menu:"Menu", close:"Close",
  q:"Question", of:"of", and:"and",
  demoClass:"Demo class", demoStudents:["Moishy K.","Shmuel L.","Yanky R."],
  sampleTestTitle:"Chumash quiz, Parshas Bereishis",
  perStudent:"Per student", perQuestion:"Per question",
  retry:"Try again", gradedOn:"Graded on",
  clearAll:"Clear demo data", restoreDemo:"Restore demo data",
  tapToReview:"Tap a flagged answer to fix it.",
  photoNote:"Straight on, in good light.",
  noPhotos:"Add at least one photo page first.",
  pickClass:"Class", pickTest:"Test",
  gradeAll:"Grade all ungraded", ungraded:"Not graded yet",
  testWord:"test", testWordPlural:"tests", classWord:"class", classWordPlural:"classes",
  totalPts:"Total points", outOf:"out of",
  viewResults:"View results", startGrading:"Start grading",
  editTest:"Edit test", deleteTest:"Delete test",
  editClass:"Edit class", deleteClass:"Delete class",
  removeStudent:"Remove", addOpt:"Add option",
  mcNeeds:"Add at least two options and mark one correct.",
  fillNeeds:"Fill in the expected answer.",
  longNeeds:"Write a short rubric so the AI knows how to give points.",
  needTitle:"Give the test a title first.",
  needClass:"Pick a class first.",
  demoRun:"Run demo grading",
  demoRunNote:"Demo grading uses the sample answers already stored. No AI key needed.",
  step1:"Make the test", step2:"Photograph it", step3:"See the grades",
  tryDemo:"Try the demo test",
  wizStep:"Step", wizNext:"Next", wizBack:"Back", wizAddQ:"Add question", wizFromBank:"From question bank",
  wizSaveBank:"Save to bank", wizQuick:"Fill in everything on one page", wizFull:"One page form",
  wizDone:"Save test", wizNeedQ:"Add at least one question.", wizQAdded:"Question added.",
  wizBankPick:"Pick a question to add", wizNoBank:"The bank is empty.",
  dupTest:"Use again for another class", dupPick:"Pick the class", dupCopy:"Copy test", dupDone:"Test copied.",
  bankTitle:"Question bank", bankEmpty:"No saved questions yet. Save one while making a test.",
  bankUse:"Use", bankRemove:"Remove", bankSaved:"Saved to the question bank.",
  progressTitle:"Progress", progressEmpty:"No graded tests yet.", progressAvg:"Average",
  batchTitle:"Photograph a pile", batchNext:"Next student", batchSkip:"Skip", batchFinish:"Finish",
  batchGradeAll:"Grade all now", batchLater:"Later", batchSummary:"photographed", batchNoPhotos2:"No photos for this student yet.",
  printBlank:"Print blank test", nameLine:"Name", dateLine:"Date",
  acceptSpelling:"Accept this spelling", spellingAccepted:"Spelling accepted. Points fixed.",
  flagWhyLow:"The writing was hard to read.",
  settingsSaved:"Settings saved.",
  testSaved:"Test saved.", classSaved:"Class saved.",
  gradedCount:"graded", flaggedCount:"flagged for review",
  flagOne:"One answer flagged for review.", flagMany:"answers flagged for review.",
  langUI:"App language",
  feedback:"Feedback", send:"Send", feedbackPh:"Write your feedback here",
  feedbackSent:"Thank you. Your feedback was sent.", feedbackFail:"Could not send. Please try again."
},
he:{
  tagline:"בודק מבחנים בכתב יד עם בינה מלאכותית",
  gradeTest:"לבדוק מבחן", myTests:"המבחנים שלי", myClasses:"כיתות", settings:"הגדרות", account:"חשבון",
  homeIntro:"צלמו את המבחן של התלמיד, ובודק מבחנים קורא את כתב היד ומציין לפי מפתח התשובות.",
  howTitle:"איך זה עובד",
  how1:"1. יוצרים מבחן עם מפתח תשובות.",
  how2:"2. מצלמים את הדפים של כל תלמיד.",
  how3:"3. בודקים את התשובות המסומנות, ומשתפים את התוצאות.",
  newTest:"מבחן חדש", newClass:"כיתה חדשה",
  testsEmpty:"אין עדיין מבחנים. צרו את המבחן הראשון.",
  classesEmpty:"אין עדיין כיתות. הוסיפו כיתה ותלמידים.",
  students:"תלמידים", questions:"שאלות", points:"נקודות", pts:"נק׳",
  language:"שפה", hebrew:"עברית", english:"אנגלית", yiddish:"אידיש",
  title:"כותרת", subject:"נושא", instructions:"הוראות לתלמידים",
  qType:"סוג שאלה", mc:"רב ברירה", fill:"תשובה קצרה", long:"תשובה כתובה",
  qText:"שאלה", correctOpt:"האפשרות הנכונה", expected:"התשובה הצפויה", alternates:"תשובות נוספות שמתקבלות, אחת בכל שורה",
  rubric:"מחוון, איך נותנים נקודות", sampleAns:"תשובה טובה לדוגמה",
  addQ:"הוספת שאלה", saveTest:"שמירת המבחן", save:"שמירה", cancel:"ביטול", back:"חזרה",
  deleteQ:"הסרה", addStudent:"הוספת תלמיד", studentName:"שם התלמיד",
  capture:"צילום דפים", chooseTest:"בחירת מבחן", chooseStudent:"בחירת תלמיד",
  addPhotos:"הוספת תמונות", takePhoto:"צילום", uploadPhotos:"העלאת תמונות",
  pages:"דפים", gradeNow:"בדיקת המבחן", grading:"בודק", pleaseWait:"קורא את כתב היד. זה יכול לקחת דקה.",
  review:"בדיקה", results:"תוצאות", classAvg:"ממוצע הכיתה", mostMissed:"השאלות שהכי פספסו",
  total:"סך הכל", awarded:"ניתן", confidence:"ביטחון", high:"גבוה", med:"בינוני", low:"נמוך",
  flagged:"צריך לבדוק", whatRead:"מה נקרא", yourKey:"מפתח התשובות",
  confirm:"אישור", correctPts:"תיקון הנקודות",
  exportCsv:"הורדת התוצאות", printReport:"הדפסת דוח לתלמיד",
  scale:"סולם ציונים", scalePoints:"נקודות", scalePercent:"אחוזים", scaleLetter:"ציוני אותיות",
  partial:"אפשר ניקוד חלקי", passMark:"ציון עובר, באחוזים", letterCut:"גבולות ציוני אותיות",
  apiKey:"מפתח AI", apiNote:"הבדיקה צריכה מפתח AI משלכם. הוא נשמר רק במכשיר הזה.",
  provider:"ספק", noKey:"לא הוגדר מפתח AI. אפשר עדיין לנסות את כל הזרימה עם מבחן ההדגמה.",
  demo:"הדגמה", demoTest:"מבחן הדגמה", demoNote:"נתוני הדגמה. הבדיקה עובדת בלי מפתח AI.",
  signIn:"כניסה", signUp:"יצירת חשבון", signOut:"יציאה", email:"דוא״ל", password:"סיסמה",
  signedOut:"אינכם מחוברים. העבודה נשמרת במכשיר הזה.",
  signedInAs:"מחוברים בתור", name:"השם שלכם", school:"בית ספר, לא חובה",
  deleteData:"מחיקת כל הנתונים", confirmDelete:"פעולה זו מוחקת הכל באפליקציה זו במכשיר הזה. בטוחים?",
  reviewFirst:"בדקו קודם את התשובות המסומנות", allDone:"הכל נבדק. התוצאות מוכנות.",
  studentReport:"דוח תלמיד", date:"תאריך", score:"ציון", grade:"ציון", pass:"עובר", fail:"נכשל",
  noSubs:"אין עדיין הגשות למבחן זה.",
  avg:"ממוצע", answered:"ענו", correct:"נכון",
  needKey:"הוסיפו מפתח AI בהגדרות כדי לבדוק מבחנים אמיתיים, או הריצו את מבחן ההדגמה.",
  keySaved:"המפתח נשמר רק במכשיר הזה.",
  demoModeTitle:"מצב הדגמה", demoModeLine:"לנסות הכל, בלי חשבון ובלי מפתח AI", demoModeSub:"ליצור מבחן, לצלם, לבדוק, לעבור על התוצאות ולהדפיס. נתוני דוגמה בלבד, בנפרד מהעבודה האמיתית שלכם.",
  demoOpen:"פתיחת מצב הדגמה", demoG1:"צלמו מבחן של תלמיד, או בחרו דף לדוגמה", demoG2:"לחצו על בדיקת המבחן", demoG3:"עברו על התוצאה ותקנו ניקוד אם צריך", demoG4:"פתחו דוח לתלמיד והדפיסו אותו", demoGTitle:"נסו את כל התהליך בארבעה צעדים", demoStart:"להתחיל: בחירת דף לדוגמה", demoSeeDone:"לראות קודם תוצאה מוכנה", demoNote2:"נתוני דוגמה בלבד",
  hintTests:"אלה המבחנים שלכם. פתחו את מבחן הדוגמה כדי להתחיל.", hintTest:"מכאן מוסיפים דפים של תלמידים. לחצו על צילום דפים.", hintCap0:"בחרו דף לדוגמה למטה, כאילו בדיוק צילמתם אותו.", hintCap1:"הדף נוסף. עכשיו לחצו על בדיקת המבחן.", hintReview:"זו התוצאה. תשובות מסומנות צריכות את העין שלכם. אפשר לתקן כל ניקוד, ואחר כך לפתוח דוח לתלמיד.", hintReport:"זה הדוח של תלמיד אחד. אפשר להדפיס אותו, או לחזור לתלמיד הבא.", privNote:"תמונות הדפים נשלחות לספק ה-AI שבחרתם (Claude או OpenAI) עם המפתח שלכם. עדיף חשבון שאושר בבית הספר, וללא שמות או ת״ז של תלמידים בדף.", sampleSheets:"דפי תשובות לדוגמה", sampleHint:"לחצו על דף כדי להוסיף אותו, כמו תמונה שצילמתם.", sampleSheet:"דף לדוגמה", demoModeOn:"מצב הדגמה", demoModeNote:"נתוני דוגמה. שום דבר כאן לא נוגע בעבודה האמיתית שלכם.", demoReset:"להתחיל מחדש", demoExit:"יציאה מהדגמה", demoResetAsk:"למחוק את כל מה שניסיתם במצב הדגמה ולהתחיל מנתוני דוגמה חדשים?",
  syncMerged:"התחברתם. העבודה שעשיתם במכשיר הזה נשמרה בחשבון.",
  showPw:"הצגת הסיסמה", hidePw:"הסתרת הסיסמה", ok:"אישור", delWord:"מחיקה",
  confirmDelTest:"למחוק את המבחן ואת כל הדפים שנבדקו? אי אפשר לבטל.", confirmDelClass:"למחוק את הכיתה? המבחנים יישארו, אבל רשימת הכיתה תימחק.", resultWord:"תוצאה",
  photoStoreFail:"לא הצלחנו לשמור את התמונות במכשיר. בדקו עכשיו, והדפיסו או הורידו את התוצאות לפני הסגירה.",
  storageFull:"אין מקום פנוי במכשיר. פנו מקום ונסו שוב.",
  needKeyHint:"כדי לבדוק מבחן אמיתי, הוסיפו קודם מפתח AI בהגדרות.", goSettings:"פתיחת ההגדרות",
  keyHelp:"מפתח Claude מקבלים ב-console.anthropic.com, ומפתח OpenAI ב-platform.openai.com. כל בדיקת מבחן עולה כמה סנטים.",
  testKey:"בדיקה שהמפתח עובד", keyTesting:"בודק...", keyOk:"המפתח עובד.", keyEmpty:"הדביקו קודם מפתח.",
  madeWith:"הנתונים נשארים בחשבון שלכם.",
  menu:"תפריט", close:"סגירה",
  q:"שאלה", of:"מתוך", and:"ו",
  demoClass:"כיתת הדגמה", demoStudents:["מוישי ק.","שמואל ל.","יענקי ר."],
  sampleTestTitle:"בוחן בחומש, פרשת בראשית",
  perStudent:"לפי תלמיד", perQuestion:"לפי שאלה",
  retry:"ניסיון נוסף", gradedOn:"נבדק בתאריך",
  clearAll:"ניקוי נתוני הדגמה", restoreDemo:"שחזור נתוני הדגמה",
  tapToReview:"לחצו על תשובה מסומנת כדי לתקן.",
  photoNote:"ישר, באור טוב.",
  noPhotos:"הוסיפו קודם לפחות דף אחד מצולם.",
  pickClass:"כיתה", pickTest:"מבחן",
  gradeAll:"בדיקת כל מי שעוד לא נבדק", ungraded:"עוד לא נבדק",
  testWord:"מבחן", testWordPlural:"מבחנים", classWord:"כיתה", classWordPlural:"כיתות",
  totalPts:"סך הנקודות", outOf:"מתוך",
  viewResults:"צפייה בתוצאות", startGrading:"התחלת הבדיקה",
  editTest:"עריכת המבחן", deleteTest:"מחיקת המבחן",
  editClass:"עריכת הכיתה", deleteClass:"מחיקת הכיתה",
  removeStudent:"הסרה", addOpt:"הוספת אפשרות",
  mcNeeds:"הוסיפו לפחות שתי אפשרויות וסמנו אחת נכונה.",
  fillNeeds:"מלאו את התשובה הצפויה.",
  longNeeds:"כתבו מחוון קצר כדי שה־AI ידע איך לתת נקודות.",
  needTitle:"תנו קודם כותרת למבחן.",
  needClass:"בחרו קודם כיתה.",
  demoRun:"הרצת בדיקת הדגמה",
  demoRunNote:"בדיקת ההדגמה משתמשת בתשובות הדוגמה השמורות. אין צורך במפתח AI.",
  step1:"יוצרים מבחן", step2:"מצלמים", step3:"רואים ציונים",
  tryDemo:"לנסות את מבחן ההדגמה",
  wizStep:"שלב", wizNext:"הבא", wizBack:"חזרה", wizAddQ:"הוספת שאלה", wizFromBank:"ממאגר השאלות",
  wizSaveBank:"שמירה במאגר", wizQuick:"מילוי הכל בדף אחד", wizFull:"טופס בדף אחד",
  wizDone:"שמירת המבחן", wizNeedQ:"הוסיפו לפחות שאלה אחת.", wizQAdded:"השאלה נוספה.",
  wizBankPick:"בחירת שאלה להוספה", wizNoBank:"המאגר ריק.",
  dupTest:"שימוש חוזר בכיתה אחרת", dupPick:"בחירת כיתה", dupCopy:"העתקת המבחן", dupDone:"המבחן הועתק.",
  bankTitle:"מאגר שאלות", bankEmpty:"אין עדיין שאלות שמורות. שמרו שאלה בזמן יצירת מבחן.",
  bankUse:"שימוש", bankRemove:"הסרה", bankSaved:"נשמר במאגר השאלות.",
  progressTitle:"התקדמות", progressEmpty:"אין עדיין מבחנים שנבדקו.", progressAvg:"ממוצע",
  batchTitle:"צילום ערימה", batchNext:"התלמיד הבא", batchSkip:"דילוג", batchFinish:"סיום",
  batchGradeAll:"בדיקת הכל עכשיו", batchLater:"אחר כך", batchSummary:"צולמו", batchNoPhotos2:"אין עדיין תמונות לתלמיד זה.",
  printBlank:"הדפסת מבחן ריק", nameLine:"שם", dateLine:"תאריך",
  acceptSpelling:"קבלת האיות הזה", spellingAccepted:"האיות התקבל. הנקודות תוקנו.",
  flagWhyLow:"כתב היד היה קשה לקריאה.",
  settingsSaved:"ההגדרות נשמרו.",
  testSaved:"המבחן נשמר.", classSaved:"הכיתה נשמרה.",
  gradedCount:"נבדקו", flaggedCount:"מסומנים לבדיקה",
  flagOne:"תשובה אחת מסומנת לבדיקה.", flagMany:"תשובות מסומנות לבדיקה.",
  langUI:"שפת האפליקציה",
  feedback:"משוב", send:"שליחה", feedbackPh:"כתבו כאן את המשוב שלכם",
  feedbackSent:"תודה. המשוב נשלח.", feedbackFail:"לא ניתן לשלוח. נסו שוב."
}};
function t(k){ var lang = state.settings.uiLang || "he"; var d = STR[lang] || STR.en; return d[k] !== undefined ? d[k] : (STR.en[k] !== undefined ? STR.en[k] : k); }
function isRTL(){ return (state.settings.uiLang || "he") === "he"; }

/* ---------------- state ---------------- */
var LS_KEY = "tg3", LS_DEMO = "tg3demo", DEMO = false, REAL = null;
var state = null;
function blankState(){
  return {
    v:3, updated: Date.now(),
    teacher:{ name:"", school:"" },
    settings:{
      uiLang:"he", scale:"points", partialCredit:true, rounding:"whole",
      passMark:60, letterA:90, letterB:80, letterC:70, letterD:60,
      apiProvider:"claude", apiKey:""
    },
    classes:[], tests:[], submissions:[], bank:[]
  };
}
/* ---------------- photo store (IndexedDB) ----------------
   Photos live in IndexedDB, not localStorage (which holds about 5 MB). localStorage keeps only the
   page ids. A page's picture stays inside localStorage until its IndexedDB write has finished,
   so a failed write never loses a photo. */
var PHOTO_DB = null;
function photoDB(){
  if(PHOTO_DB) return PHOTO_DB;
  PHOTO_DB = new Promise(function(resolve, reject){
    try{
      var rq = indexedDB.open("tg-photos", 1);
      rq.onupgradeneeded = function(){ rq.result.createObjectStore("p"); };
      rq.onsuccess = function(){ resolve(rq.result); };
      rq.onerror = function(){ reject(rq.error); };
    }catch(e){ reject(e); }
  });
  return PHOTO_DB;
}
function photoPut(id, dataUrl){
  return photoDB().then(function(db){ return new Promise(function(res, rej){
    var tx = db.transaction("p", "readwrite"); tx.objectStore("p").put(dataUrl, id);
    tx.oncomplete = function(){ res(); }; tx.onerror = function(){ rej(tx.error); }; tx.onabort = function(){ rej(tx.error); };
  }); });
}
function photoGet(id){
  return photoDB().then(function(db){ return new Promise(function(res, rej){
    var rq = db.transaction("p").objectStore("p").get(id);
    rq.onsuccess = function(){ res(rq.result); }; rq.onerror = function(){ rej(rq.error); };
  }); });
}
function photoKeys(){
  return photoDB().then(function(db){ return new Promise(function(res, rej){
    var rq = db.transaction("p").objectStore("p").getAllKeys();
    rq.onsuccess = function(){ res(rq.result); }; rq.onerror = function(){ rej(rq.error); };
  }); });
}
function photoDel(id){
  return photoDB().then(function(db){ return new Promise(function(res){
    var tx = db.transaction("p", "readwrite"); tx.objectStore("p").delete(id); tx.oncomplete = function(){ res(); }; tx.onerror = function(){ res(); };
  }); });
}
function photoClear(){
  return photoDB().then(function(db){ return new Promise(function(res){
    var tx = db.transaction("p", "readwrite"); tx.objectStore("p").clear(); tx.oncomplete = function(){ res(); }; tx.onerror = function(){ res(); };
  }); }).catch(function(){});
}
var photoWarned = false;
function persistPhotos(){
  state.submissions.forEach(function(sb){
    if(sb.demo || !sb.pages) return;
    sb.pages.forEach(function(p){
      if(!p.dataUrl || p.saved || p._saving) return;
      if(!p.pid) p.pid = uid();
      p._saving = true;
      photoPut(p.pid, p.dataUrl).then(function(){ p.saved = true; p._saving = false; saveLocal(); })
        .catch(function(){ p._saving = false; if(!photoWarned){ photoWarned = true; toast(t("photoStoreFail")); } });
    });
  });
}
function hydratePhotos(){
  var jobs = [];
  state.submissions.forEach(function(sb){
    if(sb.demo || !sb.pages) return;
    sb.pages.forEach(function(p){
      if(p.dataUrl || !p.pid) return;
      jobs.push(photoGet(p.pid).then(function(d){ if(d) p.dataUrl = d; }).catch(function(){}));
    });
  });
  return Promise.all(jobs);
}
function gcPhotos(){
  var used = {};
  state.submissions.forEach(function(sb){ (sb.pages||[]).forEach(function(p){ if(p.pid) used[p.pid] = 1; }); });
  photoKeys().then(function(keys){ keys.forEach(function(k){ if(!used[k]) photoDel(k); }); }).catch(function(){});
}
function loadLocal(){
  try{ var raw = localStorage.getItem(LS_KEY); if(raw){ state = JSON.parse(raw);
    if(!Array.isArray(state.bank)) state.bank = [];
    if(!Array.isArray(state.classes)) state.classes = [];
    if(!Array.isArray(state.tests)) state.tests = [];
    if(!Array.isArray(state.submissions)) state.submissions = [];
    return; } }catch(e){}
  state = blankState(); seedDemo(); saveLocal();
}
function saveLocal(){
  state.updated = Date.now();
  var snap = JSON.stringify(state, function(k, v){
    if(DEMO && k === "dataUrl") return undefined;                     /* demo keeps no pictures on the device */
    if(k === "dataUrl" && this && this.saved) return undefined;       /* picture is safe in IndexedDB */
    if(k === "pages" && this && this.demo) return [];                   /* demo pictures are redrawn on load */
    if(k === "_saving") return undefined;
    return v;
  });
  try{ localStorage.setItem(DEMO ? LS_DEMO : LS_KEY, snap); }catch(e){
    toast(t("storageFull"));
  }
  if(DEMO) return;
  persistPhotos();
  scheduleSync();
}

/* ---------------- demo mode: a separate sample world, never mixed with real data ---------------- */
function freshDemoState(){
  var d = blankState(); d.settings.uiLang = state.settings.uiLang || "he";
  var prev = state; state = d; seedDemo(); d = state; state = prev;
  return d;
}
function pregradeDemo(){
  var sb = state.submissions.filter(function(x){ return x.id==="demo-sub-demo-s1" && x.status==="pending"; })[0];
  if(!sb) return;
  gradeSubmission(testById("demo-test"), sb).then(function(){ if(DEMO){ saveLocal(); render(); } });
}
function enterDemo(persist){
  if(DEMO) return;
  REAL = state; DEMO = true;
  var raw = null; try{ raw = localStorage.getItem(LS_DEMO); }catch(e){}
  var d = null; try{ d = raw ? JSON.parse(raw) : null; }catch(e){}
  var fresh = !(d && d.classes);
  state = fresh ? freshDemoState() : d;
  state.settings.uiLang = REAL.settings.uiLang; state.settings.apiKey = "";
  ensureDemoImages();
  if(fresh) pregradeDemo();
  if(persist !== false){ try{ localStorage.setItem("tgDemoOn", "1"); }catch(e){} saveLocal(); }
}
function exitDemo(){
  if(!DEMO) return;
  DEMO = false; state = REAL; REAL = null;
  try{ localStorage.removeItem("tgDemoOn"); }catch(e){}
  pullCloud();
}
function resetDemo(){
  state = freshDemoState(); state.settings.uiLang = REAL.settings.uiLang; ensureDemoImages(); saveLocal(); pregradeDemo();
}
/* Sample grading for any test inside demo mode: no AI, clearly labelled. */
function simAnswers(test){
  var he = (state.settings.uiLang||"he")==="he";
  return test.questions.map(function(q, i){
    var pts = +q.points||0, read = "", awarded = pts, conf = "high", note = he ? "בדיקת הדגמה." : "Demo grading.";
    if(q.type==="mc"){ var ci = q.correct||0, ok = (i % 3) !== 1; var idx = ok ? ci : (ci+1) % Math.max(2,(q.options||[]).length); read = (q.options||[])[idx] || ""; awarded = ok ? pts : 0; }
    else if(q.type==="fill"){ var ok2 = (i % 3) !== 2; read = ok2 ? q.expected : (he ? "לא ברור" : "unclear"); awarded = ok2 ? pts : 0; if(!ok2){ conf = "low"; } }
    else { read = he ? "תשובה קצרה לדוגמה שנכתבה בכתב יד." : "A short sample answer written by hand."; awarded = Math.round(pts/2); conf = "medium"; }
    return { q:i+1, read:read, awarded:awarded, confidence:conf, note: conf==="low" ? (he ? "כתב היד לא ברור." : "The writing was hard to read.") : note };
  });
}
function simGrade(test){
  return new Promise(function(resolve){ setTimeout(function(){ resolve(simAnswers(test)); }, 700); });
}
/* ---- sample answer sheets: handwriting-style page images for demo mode ---- */
var HAND_FONT = "'Playpen Sans Hebrew'";
function loadHandFont(){
  return new Promise(function(res){
    try{
      if(!document.getElementById("handFontLink")){
        var l = document.createElement("link"); l.id = "handFontLink"; l.rel = "stylesheet";
        l.href = "https://fonts.googleapis.com/css2?family=Playpen+Sans+Hebrew:wght@400;500&display=swap";
        document.head.appendChild(l);
      }
      var done = false; function fin(){ if(!done){ done = true; res(); } }
      setTimeout(fin, 3000);
      if(document.fonts && document.fonts.load){ Promise.all([document.fonts.load("500 30px " + HAND_FONT, "אבג"), document.fonts.load("500 30px " + HAND_FONT, "abc")]).then(fin, fin); } else fin();
    }catch(e){ res(); }
  });
}
function sampleReads(test, sub){
  if(sub && sub.demoAnswers) return sub.demoAnswers.map(function(a){ return a.read; });
  return simAnswers(test).map(function(a){ return a.read; });
}
function handSheet(titleText, nameText, reads){
  var W = 760, H = 1040, rnd = (function(seed){ return function(){ seed = (seed*16807) % 2147483647; return (seed-1)/2147483646; }; })(7 + (nameText||"").length*31 + reads.length);
  var c = document.createElement("canvas"); c.width = W; c.height = H;
  var g = c.getContext("2d");
  g.fillStyle = "#cdbfa5"; g.fillRect(0,0,W,H);
  g.save(); g.translate(W/2, H/2); g.rotate((rnd()-0.5)*0.035); g.translate(-W/2, -H/2);
  g.shadowColor = "rgba(0,0,0,.28)"; g.shadowBlur = 22; g.shadowOffsetY = 6;
  g.fillStyle = "#fbf8ee"; g.fillRect(34,28,W-68,H-56); g.shadowColor = "transparent";
  g.strokeStyle = "#b9c9dc"; g.lineWidth = 1.2;
  var LH = 54, top = 150;
  for(var y=top; y<H-60; y+=LH){ g.beginPath(); g.moveTo(34,y); g.lineTo(W-34,y); g.stroke(); }
  g.strokeStyle = "#e3a7a0"; g.lineWidth = 1.6; g.beginPath(); g.moveTo(W-96,28); g.lineTo(W-96,H-28); g.stroke();
  function isHe(t){ return /[\u0590-\u05FF]/.test(t); }
  function words(text, x0, y, maxW, rtl, size){
    g.font = "500 " + size + "px " + HAND_FONT + ",Heebo,Arial,sans-serif";
    g.textBaseline = "alphabetic"; g.direction = rtl ? "rtl" : "ltr";
    var ws = String(text).split(/\s+/), lines = [[]], cur = 0, sp = g.measureText(" ").width + 4;
    ws.forEach(function(w){ var m = g.measureText(w).width; if(cur + m > maxW && lines[lines.length-1].length){ lines.push([]); cur = 0; } lines[lines.length-1].push({w:w,m:m}); cur += m + sp; });
    lines.forEach(function(ln, li){
      var x = rtl ? x0 : x0;
      ln.forEach(function(o){
        g.save(); var yy = y + li*LH + (rnd()-0.5)*3;
        var xx = rtl ? x - 0 : x; g.translate(xx, yy); g.rotate((rnd()-0.5)*0.05);
        g.fillStyle = rnd()>0.5 ? "#1b2a5e" : "#223267"; g.textAlign = rtl ? "right" : "left"; g.fillText(o.w, 0, 0); g.restore();
        x += rtl ? -(o.m + sp) : (o.m + sp);
      });
    });
    return lines.length;
  }
  var rtl = isHe(titleText + reads.join(" "));
  var right = W-112, left = 62, width = right-left;
  var startX = rtl ? right : left;
  words((rtl ? "שם: " : "Name: ") + nameText, startX, 92, width, rtl, 34);
  words(titleText, startX, 132, width, rtl, 24);
  var y = top + LH - 8;
  reads.forEach(function(r, i){
    var n = words((i+1) + ". " + r, startX, y, width, rtl, 30);
    y += (n+1)*LH - 0;
  });
  g.restore();
  return c.toDataURL("image/jpeg", 0.88);
}
function sampleSheetFor(test, student){
  var sub = state.submissions.find(function(x){ return x.testId===test.id && x.studentId===student.id; });
  return loadHandFont().then(function(){ return handSheet(test.title, student.name, sampleReads(test, sub)); });
}
function demoHintHTML(){
  var k = { tests:"hintTests", test:"hintTest", capture:"hintCap0", review:"hintReview", report:"hintReport" }[route.name];
  if(!k) return "";
  return "<div class='demohint' id='demoHint'>" + esc(t(k)) + "</div>";
}
function demoBannerHTML(){
  return "<div class='demobar'><b>" + esc(t("demoModeOn")) + "</b>" +
    "<span class='demobar-b'><button type='button' class='demolink' id='demoReset'>" + esc(t("demoReset")) + "</button>" +
    "<button type='button' class='demolink demolink-x' id='demoExit'>" + esc(t("demoExit")) + "</button></span></div>";
}
function bindDemoBar(){
  var ex = $("#demoExit"); if(ex) ex.addEventListener("click", function(){ exitDemo(); go("home"); });
  var rs = $("#demoReset"); if(rs) rs.addEventListener("click", function(){
    askConfirm(t("demoResetAsk"), t("demoReset"), false).then(function(ok){ if(ok){ resetDemo(); go("home"); } });
  });
}

/* ---------------- demo data ---------------- */
function seedDemo(){
  var cls = { id:"demo-class", name:"כיתה ה׳", demo:true, students:[
    { id:"demo-s1", name:"מוישי ק." },
    { id:"demo-s2", name:"שמואל ל." },
    { id:"demo-s3", name:"יענקי ר." }
  ]};
  state.classes.push(cls);
  var test = {
    id:"demo-test", classId:"demo-class", demo:true,
    title:"בוחן בחומש, פרשת בראשית",
    subject:"חומש", language:"he",
    instructions:"ענו על כל השאלות. כתבו בכתב ברור.",
    questions:[
      { id:"dq1", type:"mc", text:"מה ברא הקב״ה ביום הראשון?", points:10,
        options:["אור","שמים","ארץ","מאורות"], correct:0 },
      { id:"dq2", type:"mc", text:"מי היה האדם הראשון?", points:10,
        options:["נח","אדם הראשון","אברהם","משה"], correct:1 },
      { id:"dq3", type:"fill", text:"השלימו: ויאמר אלקים יהי ___ ויהי ___", points:10,
        expected:"אור", alternates:["אור"] },
      { id:"dq4", type:"fill", text:"באיזה יום נבראו המאורות?", points:10,
        expected:"ביום הרביעי", alternates:["יום רביעי","היום הרביעי","רביעי"] },
      { id:"dq5", type:"long", text:"ספרו בקצרה מה קרה בגן עדן עם הנחש, ומה היה העונש.", points:20,
        rubric:"10 נקודות על הנחש שפיתה את חוה לאכול מהעץ. 5 נקודות על אדם וחוה שאכלו. 5 נקודות על העונש: גירוש מגן עדן.",
        sampleAnswer:"הנחש פיתה את חוה לאכול מעץ הדעת. חוה אכלה ונתנה גם לאדם. הקב״ה גירש אותם מגן עדן." }
    ]
  };
  state.tests.push(test);
  /* Demo submissions: page images are drawn on canvas at first render,
     transcriptions are stored so demo grading works without a key. */
  var demoAnswers = {
    "demo-s1":[
      { q:"dq1", read:"אור", conf:"high" },
      { q:"dq2", read:"אדם הראשון", conf:"high" },
      { q:"dq3", read:"אור", conf:"high" },
      { q:"dq4", read:"ביום הרביעי", conf:"high" },
      { q:"dq5", read:"הנחש אמר לחוה לאכול מהעץ, והיא אכלה ונתנה לאדם. הקב״ה גירש אותם מגן עדן.", conf:"high" }
    ],
    "demo-s2":[
      { q:"dq1", read:"אור", conf:"high" },
      { q:"dq2", read:"נח", conf:"high" },
      { q:"dq3", read:"אור", conf:"medium" },
      { q:"dq4", read:"ביום השלישי", conf:"high" },
      { q:"dq5", read:"הנחש דיבר עם חוה ואמר לה לאכול מהעץ.", conf:"low" }
    ],
    "demo-s3":[
      { q:"dq1", read:"שמים", conf:"medium" },
      { q:"dq2", read:"אדם הראשון", conf:"high" },
      { q:"dq3", read:"אור", conf:"high" },
      { q:"dq4", read:"ביום הרביעי", conf:"high" },
      { q:"dq5", read:"הנחש פיתה את חוה, הם אכלו מהעץ, וגורשו מגן עדן.", conf:"high" }
    ]
  };
  Object.keys(demoAnswers).forEach(function(sid){
    state.submissions.push({
      id:"demo-sub-"+sid, testId:"demo-test", studentId:sid, demo:true,
      pages:[], demoAnswers:demoAnswers[sid], status:"pending", results:null, total:null, created:todayISO()
    });
  });
}
function clearDemo(){
  state.classes = state.classes.filter(function(c){ return !c.demo; });
  state.tests = state.tests.filter(function(x){ return !x.demo; });
  state.submissions = state.submissions.filter(function(s){ return !s.demo; });
  saveLocal();
}
function restoreDemo(){
  clearDemo();
  var keep = { classes:state.classes, tests:state.tests, submissions:state.submissions };
  var fresh = blankState();
  fresh.classes = keep.classes; fresh.tests = keep.tests; fresh.submissions = keep.submissions;
  state = fresh; seedDemo(); saveLocal();
}

/* ---------------- demo page image (canvas) ---------------- */
function demoPageImage(sub){
  /* Renders a lined "photographed" answer page for a demo submission. */
  var c = document.createElement("canvas"); c.width = 620; c.height = 760;
  var g = c.getContext("2d");
  g.fillStyle = "#fdfcf8"; g.fillRect(0,0,620,760);
  g.strokeStyle = "#ddd8cc"; g.lineWidth = 1;
  for(var y=96; y<760; y+=44){ g.beginPath(); g.moveTo(48,y); g.lineTo(572,y); g.stroke(); }
  g.fillStyle = "#26221e"; g.font = "700 26px Heebo,Arial,sans-serif";
  g.textAlign = "right"; g.direction = "rtl";
  var st = studentById(sub.studentId);
  g.fillText(st ? st.name : "", 572, 52);
  g.font = "20px Heebo,Arial,sans-serif";
  g.fillStyle = "#6b6459";
  g.fillText("בוחן בחומש, פרשת בראשית", 572, 84);
  g.fillStyle = "#26221e"; g.font = "24px Heebo,Arial,sans-serif";
  var yy = 132;
  sub.demoAnswers.forEach(function(a, i){
    g.fillText((i+1) + ". " + a.read, 572, yy);
    yy += 88;
    if(yy > 720) return;
  });
  return c.toDataURL("image/jpeg", 0.82);
}

/* ---------------- lookups ---------------- */
function classById(id){ return state.classes.find(function(c){ return c.id===id; }); }
function testById(id){ return state.tests.find(function(x){ return x.id===id; }); }
function studentById(id){
  for(var i=0;i<state.classes.length;i++){ var s = state.classes[i].students.find(function(x){ return x.id===id; }); if(s) return s; }
  return null;
}
function classOfStudent(id){
  for(var i=0;i<state.classes.length;i++){ if(state.classes[i].students.some(function(x){ return x.id===id; })) return state.classes[i]; }
  return null;
}
function subsForTest(testId){ return state.submissions.filter(function(s){ return s.testId===testId; }); }
function testTotalPoints(test){ return test.questions.reduce(function(a,q){ return a + (+q.points||0); }, 0); }

/* ---------------- Hebrew spelling tolerance ----------------
   Same answer, different spelling: ksiv malei / ksiv chaser (extra or
   missing yud / vav), alef / ayin swapped, final-letter forms, niqqud.
   Used for short answers so a good answer is not marked wrong for spelling. */
function hasHebrew(s){ return /[\u0590-\u05FF]/.test(String(s||"")); }
function normHebrew(s){
  var x = String(s||"").replace(/[\u0591-\u05C7]/g, "");
  x = x.replace(/[ך]/g,"כ").replace(/[ם]/g,"מ").replace(/[ן]/g,"נ").replace(/[ף]/g,"פ").replace(/[ץ]/g,"צ");
  x = x.replace(/[^\u0590-\u05FFa-zA-Z0-9]/g, "");
  return x.toLowerCase();
}
function stripVowelLetters(s){ return String(s||"").replace(/[יו]/g, ""); }
function matchFill(read, q){
  var cands = [q.expected].concat(q.alternates||[]).filter(function(x){ return String(x||"").trim(); });
  var rn = normHebrew(read);
  for(var i=0;i<cands.length;i++){
    var cn = normHebrew(cands[i]);
    if(!rn || !cn) continue;
    if(rn === cn) return true;
    if(hasHebrew(read) || hasHebrew(cands[i])){
      if(stripVowelLetters(rn) === stripVowelLetters(cn)) return true;
      if(rn.replace(/[א]/g,"ע") === cn.replace(/[א]/g,"ע")) return true;
    }
  }
  return false;
}

/* ---------------- question bank ---------------- */
function bankCopy(q){
  var c = { id:uid(), type:q.type, text:q.text||"", points:+q.points||10,
    subject:"", language:q.language||"" };
  if(q.type==="mc"){ c.options = (q.options||[]).slice(); c.correct = q.correct||0; }
  if(q.type==="fill"){ c.expected = q.expected||""; c.alternates = (q.alternates||[]).slice(); }
  if(q.type==="long"){ c.rubric = q.rubric||""; c.sampleAnswer = q.sampleAnswer||""; }
  return c;
}
function addToBank(q){
  var c = bankCopy(q);
  state.bank.push(c); saveLocal(); toast(t("bankSaved"));
  return c;
}
function bankToQuestion(b){
  var q = { id:uid(), type:b.type, text:b.text||"", points:+b.points||10 };
  if(b.type==="mc"){ q.options = (b.options||[]).slice(); q.correct = b.correct||0; }
  if(b.type==="fill"){ q.expected = b.expected||""; q.alternates = (b.alternates||[]).slice(); }
  if(b.type==="long"){ q.rubric = b.rubric||""; q.sampleAnswer = b.sampleAnswer||""; }
  return q;
}

/* ---------------- duplicate test ---------------- */
function duplicateTest(x, classId){
  var c = JSON.parse(JSON.stringify(x));
  c.id = uid(); c.classId = classId; c.demo = false;
  c.questions.forEach(function(q){ q.id = uid(); });
  return c;
}

/* ---------------- student progress over time ---------------- */
function studentProgress(studentId){
  var rows = [];
  state.submissions.forEach(function(s){
    if(s.studentId !== studentId) return;
    if(s.status !== "graded" && s.status !== "reviewed") return;
    var x = testById(s.testId); if(!x) return;
    var total = testTotalPoints(x);
    var tot = subTotal(s); if(tot === null) return;
    rows.push({ test:x, sub:s, total:tot, max:total, pct: total>0 ? (tot/total)*100 : 0 });
  });
  rows.sort(function(a,b){ return (a.sub.gradedAt||a.sub.created||"") < (b.sub.gradedAt||b.sub.created||"") ? -1 : 1; });
  var avg = rows.length ? rows.reduce(function(a,r){ return a + r.pct; }, 0) / rows.length : null;
  return { rows:rows, avg:avg };
}

/* ---------------- grading math (pure) ---------------- */
function gradeValue(result, total){
  var pct = total>0 ? (result/total)*100 : 0;
  var scale = state.settings.scale;
  if(scale==="percent") return Math.round(pct) + "%";
  if(scale==="letter") return letterFor(pct);
  if(state.settings.rounding==="whole") return Math.round(result) + " / " + total;
  return round1(result) + " / " + total;
}
function letterFor(pct){
  var s = state.settings;
  if(pct >= (+s.letterA||90)) return "A";
  if(pct >= (+s.letterB||80)) return "B";
  if(pct >= (+s.letterC||70)) return "C";
  if(pct >= (+s.letterD||60)) return "D";
  return "F";
}
function gradeHTML(result, total){
  return "<span dir=\"ltr\">" + gradeValue(result, total) + "</span>";
}
function nQ(n){ var he = (state.settings.uiLang||"he")==="he"; return n===1 ? (he ? "שאלה אחת" : "1 question") : n + " " + (he ? "שאלות" : "questions"); }
function countWord(n, one, many){
  return n + " " + (n===1 ? one : many);
}
function passed(result, total){
  var pct = total>0 ? (result/total)*100 : 0;
  return pct >= (+state.settings.passMark||60);
}
function subTotal(sub){
  if(!sub.results) return null;
  return sub.results.reduce(function(a,r){ return a + (+r.awarded||0); }, 0);
}
function classStats(test){
  var subs = subsForTest(test.id).filter(function(s){ return s.status==="graded" || s.status==="reviewed"; });
  var total = testTotalPoints(test);
  var avg = null;
  if(subs.length){
    var sum = subs.reduce(function(a,s){ return a + (subTotal(s)||0); }, 0);
    avg = sum / subs.length;
  }
  var missed = test.questions.map(function(q){
    var n=0, wrong=0;
    subs.forEach(function(s){
      var r = s.results && s.results.find(function(x){ return x.qId===q.id; });
      if(r){ n++; if((+r.awarded||0) < (+q.points||0)) wrong++; }
    });
    return { q:q, n:n, wrong:wrong, rate: n? wrong/n : 0 };
  }).sort(function(a,b){ return b.rate - a.rate; });
  return { count:subs.length, avg:avg, total:total, missed:missed };
}

/* ---------------- Firebase (lazy, guarded) ---------------- */
var FB = { app:null, auth:null, db:null, user:null, ready:false, syncTimer:null };
function fbInit(){
  if(FB.ready || FB._trying) return;
  FB._trying = true;
  if(!window.FB_CONFIG || !window.FB_CONFIG.apiKey){ return; }
  var B = "https://www.gstatic.com/firebasejs/10.12.2/";
  Promise.all([ import(B+"firebase-app.js"), import(B+"firebase-auth.js"), import(B+"firebase-firestore.js") ])
  .then(function(m){
    var appM = m[0], authM = m[1], fsM = m[2];
    FB.app = appM.initializeApp(window.FB_CONFIG);
    FB.auth = authM.getAuth(FB.app);
    FB.db = fsM.getFirestore(FB.app);
    FB._m = { authM:authM, fsM:fsM };
    FB.ready = true;
    countVisit();
    authM.onAuthStateChanged(FB.auth, function(u){
      FB.user = u || null;
      if(u){ pullCloud(); } else { render(); }
    });
    render();
  }).catch(function(){ FB._trying = false; /* offline: local mode still works */ });
}

/* ---------------- usage stats (graderStats/counts, same pattern as Kosher Audio) ----------------
   Public counters only, no personal data. Visits +1 once per session, accounts +1 on
   first sign-up. The doc is seeded by the service account; the rules (rules-addition.txt)
   allow public read and +1-only updates. All writes are best-effort and silent. */
function bumpStats(field){
  if(!FB.ready) return;
  try{
    var fsM = FB._m.fsM;
    var upd = { updated: fsM.serverTimestamp() };
    upd[field] = fsM.increment(1);
    fsM.setDoc(fsM.doc(FB.db, "graderStats", "counts"), upd, { merge:true }).catch(function(){});
  }catch(e){}
}
function countVisit(){
  try{
    if(sessionStorage.getItem("tgStatsVisit")) return;
    sessionStorage.setItem("tgStatsVisit", "1");
  }catch(e){ return; }
  bumpStats("visits");
}
function scheduleSync(){
  if(DEMO || !FB.ready || !FB.user) return;
  clearTimeout(FB.syncTimer);
  FB.syncTimer = setTimeout(pushCloud, 1200);
}
function pushCloud(){
  if(DEMO || !FB.ready || !FB.user) return;
  var fsM = FB._m.fsM;
  var ref = fsM.doc(FB.db, "graderUsers", FB.user.uid);
  var data = JSON.parse(JSON.stringify(state));
  delete data.settings.apiKey; /* the AI key never leaves the device */
  /* Photos stay on the device: a Firestore doc is capped at 1 MB, and photos would make every sync fail silently. */
  (data.submissions||[]).forEach(function(sb){ if(sb.pages){ sb.pageCount = sb.pages.length; sb.pages = []; } });
  fsM.setDoc(ref, { data:data, updated:Date.now() }, { merge:true }).catch(function(){});
}
function mergeById(a, b, preferB){
  var out = [], seen = {};
  (preferB ? b : a).forEach(function(x){ out.push(x); seen[x.id] = 1; });
  (preferB ? a : b).forEach(function(x){ if(!seen[x.id]){ out.push(x); seen[x.id] = 1; } });
  return out;
}
/* Merge this device's data with the account's cloud data. Nothing is dropped: everything that exists on either side is kept.
   Same id on both sides: the side with the newer "updated" wins. Photos always come from this device. */
function mergeStates(local, cloud){
  var cloudNewer = (cloud.updated||0) > (local.updated||0);
  var m = blankState();
  m.settings = Object.assign({}, m.settings, cloudNewer ? cloud.settings : local.settings);
  m.settings.apiKey = local.settings.apiKey;
  m.teacher = ((cloudNewer ? cloud.teacher : local.teacher) && (cloudNewer ? cloud.teacher : local.teacher).name) ? (cloudNewer ? cloud.teacher : local.teacher) : (local.teacher && local.teacher.name ? local.teacher : (cloud.teacher || m.teacher));
  m.classes = mergeById(local.classes||[], cloud.classes||[], cloudNewer);
  m.tests = mergeById(local.tests||[], cloud.tests||[], cloudNewer);
  m.bank = mergeById(local.bank||[], cloud.bank||[], cloudNewer);
  var lp = {}; (local.submissions||[]).forEach(function(sb){ lp[sb.id] = sb.pages; });
  m.submissions = mergeById(local.submissions||[], cloud.submissions||[], cloudNewer);
  m.submissions.forEach(function(sb){ if(lp[sb.id] && lp[sb.id].length) sb.pages = lp[sb.id]; });
  m.updated = Math.max(local.updated||0, cloud.updated||0, Date.now());
  m.ownerUid = local.ownerUid || cloud.ownerUid;
  return m;
}
function pullCloud(){
  if(DEMO || !FB.ready || !FB.user) return;
  var fsM = FB._m.fsM, uid0 = FB.user.uid;
  var ref = fsM.doc(FB.db, "graderUsers", uid0);
  fsM.getDoc(ref).then(function(snap){
    if(FB.user && FB.user.uid !== uid0) return;
    var cloud = snap.exists() ? (snap.data() || {}).data : null;
    if(state.ownerUid && state.ownerUid !== uid0){
      /* This device holds another account's data. Never mix it into this account. */
      var keepKey = state.settings.apiKey;
      state = cloud || blankState(); if(!cloud) seedDemo();
      state.settings = Object.assign({}, blankState().settings, state.settings, { apiKey: keepKey });
      photoClear();
      state.ownerUid = uid0; saveLocal(); render(); return;
    }
    state.ownerUid = uid0;
    if(!cloud){ saveLocal(); pushCloud(); render(); return; }
    state = mergeStates(state, cloud);
    state.ownerUid = uid0;
    saveLocal(); pushCloud(); render();
    if(!FB._migrated){ FB._migrated = true; toast(t("syncMerged")); }
  }).catch(function(){ render(); });
}
function signOut(){
  if(!FB.ready) return;
  FB._m.authM.signOut(FB.auth).then(function(){ FB.user = null; render(); });
}
function friendlyAuthError(e){
  var he = (state.settings.uiLang||"he")==="he";
  var c = String((e && (e.code || e.message)) || "");
  var map = {
    "invalid-credential":["האימייל או הסיסמה לא נכונים.","Wrong email or password."],
    "wrong-password":["האימייל או הסיסמה לא נכונים.","Wrong email or password."],
    "user-not-found":["האימייל או הסיסמה לא נכונים.","Wrong email or password."],
    "invalid-email":["כתובת האימייל לא תקינה.","That email address is not valid."],
    "email-already-in-use":["כבר יש חשבון עם האימייל הזה. נסו להיכנס.","There is already an account with this email. Try signing in."],
    "weak-password":["הסיסמה קצרה מדי. לפחות 6 תווים.","The password is too short. Use at least 6 characters."],
    "too-many-requests":["יותר מדי ניסיונות. נסו שוב בעוד כמה דקות.","Too many tries. Wait a few minutes and try again."],
    "network-request-failed":["אין חיבור לאינטרנט.","No internet connection."],
    "popup-closed-by-user":["החלון נסגר לפני שההתחברות הסתיימה.","The window was closed before sign-in finished."],
    "popup-blocked":["הדפדפן חסם את החלון. אפשרו חלונות קופצים ונסו שוב.","The browser blocked the window. Allow pop-ups and try again."]
  };
  for(var k in map){ if(c.indexOf(k)!==-1) return map[k][he?0:1]; }
  return he ? "ההתחברות נכשלה. נסו שוב." : "Sign-in failed. Try again.";
}
function signInEmail(email, pw, create){
  if(!FB.ready){ toast(t("noKey")); return Promise.reject(new Error("firebase not ready")); }
  var m = FB._m.authM;
  var p = create ? m.createUserWithEmailAndPassword(FB.auth, email, pw)
                 : m.signInWithEmailAndPassword(FB.auth, email, pw);
  return p.then(function(){ if(create) bumpStats("accounts"); pushCloud(); });
}
function signInGoogle(){
  if(!FB.ready) return Promise.reject(new Error("firebase not ready"));
  var m = FB._m.authM;
  var provider = new m.GoogleAuthProvider();
  return m.signInWithPopup(FB.auth, provider).then(function(cred){
    try{ if(m.getAdditionalUserInfo && m.getAdditionalUserInfo(cred).isNewUser) bumpStats("accounts"); }catch(e){}
    pushCloud();
  });
}


/* ---------------- feedback (My Apps inbox, same pattern as the timer) ---------------- */
var FB2 = { p:null };
var FB2_CFG = {"projectId":"my-apps-33331","appId":"1:894812263925:web:2eadad69b340f4141efcbc","apiKey":"AIzaSyBOGMesB7arLJa3SxAsqnMeVs1LjyZmBsI","authDomain":"ai-finds.web.app"};
var FB_FLAG_RE = /\b(fuck(?:ing|ed)?|shit(?:ty)?|bitch|asshole|bastard|dick|cunt|whore|slut|nazi|kike|retard(?:ed)?|scam|fraud|sucks|garbage|hate (?:this|it)|piece of junk)\b|\u05d6\u05d5\u05e0\u05d4|\u05e9\u05e8\u05de\u05d5\u05d8\u05d4|\u05d7\u05d0\u05e8\u05d4|\u05e9\u05de\u05d5\u05e7|\u05e7\u05d0\u05e7\u05e2/i;
function fb2Init(){
  if(FB2.p) return FB2.p;
  var B = "https://www.gstatic.com/firebasejs/10.12.0/";
  FB2.p = Promise.all([import(B+"firebase-app.js"), import(B+"firebase-auth.js"), import(B+"firebase-firestore.js")]).then(function(m){
    var app = m[0].initializeApp(FB2_CFG, "tgfb");
    return { U:m[1], F:m[2], auth:m[1].getAuth(app), db:m[2].getFirestore(app) };
  });
  FB2.p.catch(function(){ FB2.p = null; });
  return FB2.p;
}
function feedbackWho(){
  if(!FB.user) return {};
  return { uid:FB.user.uid, email:FB.user.email||"", name:(state.teacher.name||"") || FB.user.email || "" };
}
function buildFeedbackDoc(F, text){
  var dc = { text:("[Test Grader] " + text).slice(0, 1000), name:"", createdAt:F.serverTimestamp() };
  var who = feedbackWho();
  if(who.name) dc.name = who.name;
  if(who.uid) dc.uid = who.uid;
  if(who.email) dc.email = who.email;
  if(FB_FLAG_RE.test(text)) dc.flagged = true;
  return dc;
}
var fbSending = false;
function openFeedback(){
  var p = $("#menuPanel"); if(p) p.remove();
  $("#fbTitle").textContent = t("feedback");
  $("#fbText").placeholder = t("feedbackPh");
  $("#fbSend").textContent = t("send");
  $("#fbStatus").textContent = "";
  $("#fbSheet").classList.remove("hidden");
  setTimeout(function(){ $("#fbText").focus(); }, 50);
}
function closeFeedback(){
  $("#fbSheet").classList.add("hidden");
}
function sendFeedback(){
  if(fbSending) return;
  var text = $("#fbText").value.trim().slice(0, 900);
  if(!text){ $("#fbStatus").textContent = t("feedbackPh"); return; }
  fbSending = true;
  $("#fbSend").disabled = true;
  fb2Init().then(function(x){
    return (x.auth.currentUser ? Promise.resolve() : x.U.signInAnonymously(x.auth)).then(function(){
      return x.F.addDoc(x.F.collection(x.db, "feedback"), buildFeedbackDoc(x.F, text));
    }).then(function(){
      try{ x.F.setDoc(x.F.doc(x.db, "stats", "site"), { feedback:x.F.increment(1) }, { merge:true }).catch(function(){}); }catch(e){}
    });
  }).then(function(){
    $("#fbText").value = "";
    $("#fbStatus").textContent = t("feedbackSent");
    setTimeout(closeFeedback, 1200);
  }, function(){
    $("#fbStatus").textContent = t("feedbackFail");
  }).then(function(){ fbSending = false; $("#fbSend").disabled = false; });
}
window.__tgfbTest = { buildDoc:buildFeedbackDoc, open:openFeedback, close:closeFeedback };

/* ---------------- grading ---------------- */
function gradePrompt(test){
  var lines = [];
  lines.push("You are grading a handwritten student test. The test language is " + test.language + ".");
  lines.push("Students write in Hebrew print, Hebrew cursive (ksav yad), English, or Yiddish. Hebrew cursive letters can be hard to read. Transcribe exactly what you see. If a word is unclear, say so and mark confidence low. Never guess a correct answer when the handwriting is unclear.");
  lines.push("Write each short note in " + ((state.settings.uiLang||"he")==="he" ? "Hebrew" : "English") + ". Keep the \"read\" field exactly in the language written on the page.");
  lines.push("Test: " + test.title);
  if(test.instructions) lines.push("Instructions: " + test.instructions);
  lines.push("Answer key:");
  test.questions.forEach(function(q, i){
    var s = "Q" + (i+1) + " (" + q.points + " points) [" + q.type + "]: " + q.text;
    if(q.type==="mc") s += " Options: " + q.options.map(function(o,j){ return (j===q.correct?"*":"") + o; }).join(" | ") + " (the * option is correct)";
    if(q.type==="fill") s += " Expected: " + q.expected + (q.alternates && q.alternates.length ? " Also accept: " + q.alternates.join(", ") : "");
    if(q.type==="long") s += " Rubric: " + q.rubric + " Sample good answer: " + (q.sampleAnswer||"");
    lines.push(s);
  });
  lines.push("Partial credit is " + (state.settings.partialCredit ? "allowed" : "not allowed") + ". Give whole or half points only.");
  lines.push("For short answers, accept common Hebrew and Yiddish spelling variants as the same answer: ksiv malei and ksiv chaser (extra or missing yud or vav), alef and ayin swapped, and final-letter forms. Do not mark a right answer wrong for spelling.");
  lines.push("Reply with strict JSON only, no other text: {\"answers\":[{\"q\":1,\"read\":\"what you read on the page\",\"awarded\":5,\"confidence\":\"high\",\"note\":\"short reason\"}]}. One entry per question, in order. Confidence is high, medium, or low. If a question is blank or unreadable, awarded is 0, read is \"\", confidence is low, and note explains.");
  return lines.join("\n");
}
function imagesForGrading(sub){
  var imgs = [];
  (sub.pages||[]).forEach(function(p){ if(p.dataUrl) imgs.push(p.dataUrl); });
  return imgs;
}
function callClaude(images, prompt){
  var key = state.settings.apiKey;
  var model = "claude-sonnet-4-5";
  var content = [{ type:"text", text:prompt }];
  images.forEach(function(d){
    var m = d.match(/^data:(image\/[a-z]+);base64,(.*)$/);
    if(m) content.push({ type:"image", source:{ type:"base64", media_type:m[1], data:m[2] } });
  });
  return fetch("https://api.anthropic.com/v1/messages", {
    method:"POST",
    headers:{ "content-type":"application/json", "x-api-key":key, "anthropic-version":"2023-06-01", "anthropic-dangerous-direct-browser-access":"true" },
    body: JSON.stringify({ model:model, max_tokens:3000, messages:[{ role:"user", content:content }] })
  }).then(function(r){
    if(!r.ok) return r.text().then(function(tx){ throw new Error(friendlyAIError(r.status,"claude")); });
    return r.json();
  }).then(function(j){
    var txt = ""; (j.content||[]).forEach(function(b){ if(b.type==="text") txt += b.text; });
    return parseGradeJSON(txt);
  });
}
function callOpenAI(images, prompt){
  var key = state.settings.apiKey;
  var content = [{ type:"text", text:prompt }];
  images.forEach(function(d){ content.push({ type:"image_url", image_url:{ url:d } }); });
  return fetch("https://api.openai.com/v1/chat/completions", {
    method:"POST",
    headers:{ "content-type":"application/json", "authorization":"Bearer " + key },
    body: JSON.stringify({ model:"gpt-4o", max_tokens:3000, messages:[{ role:"user", content:content }], response_format:{ type:"json_object" } })
  }).then(function(r){
    if(!r.ok) return r.text().then(function(tx){ throw new Error(friendlyAIError(r.status,"openai")); });
    return r.json();
  }).then(function(j){
    var txt = (j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content) || "";
    return parseGradeJSON(txt);
  });
}
function friendlyAIError(status, provider){
  var he = (state.settings.uiLang||"he")==="he";
  if(status===401 || status===403) return he ? "המפתח לא התקבל. בדקו שהעתקתם אותו נכון, ושהספק שנבחר בהגדרות הוא הספק של המפתח." : "The key was not accepted. Check that you copied it correctly and that the provider in Settings matches the key.";
  if(status===429) return he ? "הספק מגביל כרגע את הבקשות או שנגמר היתרה בחשבון. נסו שוב בעוד רגע, ובדקו את היתרה." : "The provider is limiting requests, or the account balance is empty. Try again in a moment and check the balance.";
  if(status===413) return he ? "התמונות גדולות מדי. נסו פחות דפים לתלמיד." : "The photos are too large. Try fewer pages per student.";
  if(status>=500) return he ? "הספק לא זמין כרגע. נסו שוב בעוד כמה דקות." : "The provider is down right now. Try again in a few minutes.";
  return he ? "הבדיקה נכשלה. נסו שוב." : "Grading failed. Try again.";
}
function parseGradeJSON(txt){
  var m = txt.match(/\{[\s\S]*\}/);
  if(!m) throw new Error("The AI did not return gradable JSON.");
  var j = JSON.parse(m[0]);
  if(!j.answers || !j.answers.length) throw new Error("The AI returned no answers.");
  return j.answers;
}
function demoGrade(test, sub){
  /* Deterministic demo grading from the stored sample transcriptions. */
  return new Promise(function(resolve){
    setTimeout(function(){
      var HE = (test.language === "he" || test.language === "yi");
      var answers = test.questions.map(function(q, i){
        var a = (sub.demoAnswers||[]).find(function(x){ return x.q===q.id; }) || { read:"", conf:"low" };
        var awarded = 0, note = "";
        var nothing = HE ? "לא נקרא דבר" : "nothing readable";
        if(q.type==="mc"){
          var idx = q.options.indexOf(a.read);
          if(idx === q.correct){ awarded = q.points; note = HE ? "תואם לאפשרות הנכונה." : "Matches the correct option."; }
          else { awarded = 0; note = HE ? ("נבחר: " + (a.read||nothing) + ". הנכון: " + q.options[q.correct] + ".") : ("Chose: " + (a.read||nothing) + ". Correct: " + q.options[q.correct] + "."); }
        } else if(q.type==="fill"){
          var ok = matchFill(a.read, q);
          if(ok){ awarded = q.points; note = HE ? "תואם לתשובה הצפויה." : "Matches the expected answer."; }
          else { awarded = 0; note = HE ? ("נקרא: " + (a.read||nothing) + ". צפוי: " + q.expected + ".") : ("Read: " + (a.read||nothing) + ". Expected: " + q.expected + "."); }
        } else {
          var len = (a.read||"").length;
          if(len > 40){ awarded = q.points; note = HE ? "תשובה מלאה, מכסה את הסיפור ואת העונש." : "Full answer, covers the story and the punishment."; }
          else if(len > 20){ awarded = Math.round(q.points/2); note = HE ? "חלקי. חסר העונש." : "Partly there. Missing the punishment."; }
          else { awarded = 0; note = HE ? "קצר מדי מכדי להראות את התשובה." : "Too short to show the answer."; }
        }
        if(!state.settings.partialCredit && awarded>0 && awarded<q.points) awarded = 0;
        return { q:i+1, read:a.read||"", awarded:awarded, confidence:a.conf||"low", note:note };
      });
      resolve(answers);
    }, 600);
  });
}
function applyGradeAnswers(test, sub, answers){
  sub.results = test.questions.map(function(q, i){
    var a = answers.find(function(x){ return x && +x.q === i+1; }) || answers[i] || { read:"", awarded:0, confidence:"low", note:"" };
    var awarded = clamp(+a.awarded||0, 0, +q.points||0);
    /* The spelling rule is deterministic: if the read answer matches the key (or an accepted alternate), give full points. */
    if(q.type==="fill" && a.read && awarded < (+q.points||0) && matchFill(a.read, q)){
      awarded = +q.points||0;
      a = { read:a.read, confidence:a.confidence, note:(state.settings.uiLang==="en" ? "Matches the expected answer." : "תואם לתשובה הצפויה.") };
    }
    if(state.settings.rounding==="whole") awarded = Math.round(awarded);
    return { qId:q.id, read:a.read||"", awarded:awarded, confidence:(a.confidence||"low"), note:a.note||"", flagged:(a.confidence==="low") };
  });
  sub.total = subTotal(sub);
  sub.status = sub.results.some(function(r){ return r.flagged; }) ? "graded" : "graded";
  sub.gradedAt = todayISO();
}
function gradeSubmission(test, sub){
  if(DEMO && !sub.demo) return simGrade(test).then(function(a){ applyGradeAnswers(test, sub, a); saveLocal(); return sub; });
  if(sub.demo) return demoGrade(test, sub).then(function(a){ applyGradeAnswers(test, sub, a); saveLocal(); return sub; });
  if(!state.settings.apiKey) return Promise.reject(new Error(t("needKey")));
  var imgs = imagesForGrading(sub);
  if(!imgs.length) return Promise.reject(new Error(t("noPhotos")));
  var fn = state.settings.apiProvider === "openai" ? callOpenAI : callClaude;
  return fn(imgs, gradePrompt(test)).then(function(a){ applyGradeAnswers(test, sub, a); saveLocal(); return sub; }).catch(function(e){
    var he = (state.settings.uiLang||"he")==="he";
    var m = String(e && e.message || "");
    if(e instanceof TypeError || /failed to fetch|networkerror|load failed/i.test(m)) throw new Error(he ? "אין חיבור לספק ה-AI. בדקו את האינטרנט ונסו שוב." : "Could not reach the AI provider. Check the internet and try again.");
    if(/gradable JSON|no answers|JSON/i.test(m)) throw new Error(he ? "ה-AI לא החזיר תשובה שאפשר לקרוא. נסו שוב, או צלמו מחדש בצורה ישרה ובאור טוב." : "The AI did not return a readable answer. Try again, or retake the photo straight on in good light.");
    throw e;
  });
}


/* ---------------- designed dialog (replaces the browser confirm box) ---------------- */
function askConfirm(msg, okLabel, danger){
  return new Promise(function(resolve){
    var old = document.getElementById("dlg"); if(old) old.remove();
    var w = document.createElement("div"); w.id = "dlg"; w.className = "dlgwrap"; w.setAttribute("role","dialog"); w.setAttribute("aria-modal","true");
    w.innerHTML = "<div class='dlgcard'><div class='dlgmsg'>" + esc(msg) + "</div><div class='dlgbtns'>" +
      "<button type='button' class='btn btn-ghost' id='dlgNo'>" + esc(t("cancel")) + "</button>" +
      "<button type='button' class='btn " + (danger ? "btn-dangerfill" : "btn-primary") + "' id='dlgYes'>" + esc(okLabel || t("ok")) + "</button></div></div>";
    document.body.appendChild(w);
    function done(v){ document.removeEventListener("keydown", key); w.remove(); resolve(v); }
    function key(ev){ if(ev.key==="Escape") done(false); }
    document.addEventListener("keydown", key);
    w.addEventListener("click", function(ev){ if(ev.target===w) done(false); });
    $("#dlgNo").addEventListener("click", function(){ done(false); });
    $("#dlgYes").addEventListener("click", function(){ done(true); });
    $("#dlgNo").focus();
  });
}
/* eye toggle on every password field */
function addEyes(){
  $$("#view input[type=password]").forEach(function(inp){
    if(inp.parentNode.classList.contains("pwwrap")) return;
    var w = document.createElement("div"); w.className = "pwwrap";
    inp.parentNode.insertBefore(w, inp); w.appendChild(inp);
    var b = document.createElement("button"); b.type = "button"; b.className = "eye"; b.setAttribute("aria-label", t("showPw"));
    b.innerHTML = "<svg viewBox='0 0 24 24' width='22' height='22' fill='none' stroke='currentColor' stroke-width='1.8'><path d='M1.5 12S5.5 5 12 5s10.5 7 10.5 7-4 7-10.5 7S1.5 12 1.5 12z'/><circle cx='12' cy='12' r='3'/><path class='slash' d='M3 3l18 18' style='display:none'/></svg>";
    b.addEventListener("click", function(){
      var show = inp.type === "password"; inp.type = show ? "text" : "password";
      b.setAttribute("aria-label", show ? t("hidePw") : t("showPw"));
      b.querySelector(".slash").style.display = show ? "" : "none";
    });
    w.appendChild(b);
  });
}

/* ---------------- router ---------------- */
var route = { name:"home", id:null };
function go(name, id){
  route = { name:name, id:id||null };
  location.hash = "#/" + name + (id ? "/" + encodeURIComponent(id) : "");
  render();
  window.scrollTo(0,0);
}
function parseHash(){
  var h = (location.hash||"").replace(/^#\//,"");
  var parts = h.split("/");
  route = { name:parts[0]||"home", id:parts[1]?decodeURIComponent(parts[1]):null };
}
window.addEventListener("hashchange", function(){ parseHash(); render(); });

/* ---------------- render shell ---------------- */
function render(){
  applyLang();
  document.body.classList.toggle("account-cobalt", route.name === "account" && !DEMO && !FB.user);
  var v = $("#view");
  var db = $("#demoBarHost"); if(db) db.remove();
  if(DEMO){ var hd = document.createElement("div"); hd.id = "demoBarHost"; hd.innerHTML = demoBannerHTML() + demoHintHTML(); v.parentNode.insertBefore(hd, v); bindDemoBar(); }
  var fn = VIEWS[route.name] || VIEWS.home;
  try{ v.innerHTML = fn(route.id); }catch(e){ v.innerHTML = "<div class='notice warn'>Something went wrong on this page. " + esc(e.message) + "</div>"; }
  bindCommon(); addEyes();
  var after = AFTER[route.name];
  if(after){ try{ after(route.id); }catch(e){} }
}
function applyLang(){
  var rtl = isRTL();
  document.documentElement.lang = state.settings.uiLang || "he";
  document.documentElement.dir = rtl ? "rtl" : "ltr";
  var btn = $("#langBtn");
  btn.textContent = rtl ? "English" : "עברית";
  var bn = document.querySelector(".brand .name");
  if(bn) bn.textContent = rtl ? "בודק מבחנים" : "Test Grader";
  var bs = $("#brandSub"); if(bs) bs.textContent = rtl ? "בודק מבחנים" : "Test Grader";
  $("#footNote").textContent = t("madeWith");
}
function bindCommon(){
  var dop = $("#demoOpen"); if(dop) dop.addEventListener("click", function(){ enterDemo(); go("home"); });
  $$("[data-go]").forEach(function(el){
    el.addEventListener("click", function(){ go(el.getAttribute("data-go"), el.getAttribute("data-id")||null); });
  });
}
function headerHTML(title, lede){
  return "<h1>" + esc(title) + "</h1>" + (lede ? "<p class='lede'>" + esc(lede) + "</p>" : "");
}
function backBtn(name, id){
  return "<button class='linklike' data-go='" + name + "'" + (id ? " data-id='" + esc(id) + "'" : "") + ">&larr; " + esc(t("back")) + "</button>";
}
function menuRow(goName, id, title, desc){
  return "<button class='menurow' data-go='" + goName + "'" + (id ? " data-id='" + esc(id) + "'" : "") + ">" +
    "<span><span class='t'>" + esc(title) + "</span>" + (desc ? "<br><span class='d'>" + esc(desc) + "</span>" : "") + "</span>" +
    "<span class='chev'>&rsaquo;</span></button>";
}

/* ---------------- views ---------------- */
var VIEWS = {};
VIEWS.home = function(){
  var demo = testById("demo-test");
  if(DEMO){
    var gs = state.submissions.filter(function(x){ return x.demo && x.results; })[0];
    return "<div class='home-hero'>" + headerHTML(t("gradeTest"), t("tagline")) + "</div>" +
      "<div class='demoguide'><div class='eyebrow'>" + esc(t("demoNote2")) + "</div><h2>" + esc(t("demoGTitle")) + "</h2><ol>" +
      ["demoG1","demoG2","demoG3","demoG4"].map(function(k){ return "<li>" + esc(t(k)) + "</li>"; }).join("") + "</ol></div>" +
      "<button class='btn btn-primary btn-big' data-go='capture' data-id='demo-test'>" + esc(t("demoStart")) + "</button>" +
      (gs ? "<div style='height:10px'></div><button class='btn btn-ghost' data-go='review' data-id='" + esc(gs.id) + "'>" + esc(t("demoSeeDone")) + "</button>" : "");
  }
  var h = "<div class='home-hero'>" + headerHTML(t("gradeTest"), t("tagline")) + "</div>";
  h += "<button class='btn btn-primary btn-big' data-go='capture'>" + esc(t("gradeTest")) + "</button>";
  h += "<div class='steps'>" +
    "<div class='step'><div class='stepnum'>01</div><div>" + esc(t("step1")) + "</div></div>" +
    "<div class='step'><div class='stepnum'>02</div><div>" + esc(t("step2")) + "</div></div>" +
    "<div class='step'><div class='stepnum'>03</div><div>" + esc(t("step3")) + "</div></div></div>";
  if(!DEMO){
    h += "<div class='democard'><div class='eyebrow'>" + esc(t("demoModeTitle")) + "</div>" +
      "<h2>" + esc(t("demoModeLine")) + "</h2>" +
      "<div class='meta'>" + esc(t("demoModeSub")) + "</div>" +
      "<button class='btn btn-ghost demoopen' type='button' id='demoOpen'>" + esc(t("demoOpen")) + "<span class='arr' aria-hidden='true'>" + (isRTL() ? "&larr;" : "&rarr;") + "</span></button></div>";
  }
  if(!state.settings.apiKey && !DEMO){
    h += "<div class='keynote'>" + esc(t("noKey")) + "</div>";
  }
  return h;
};

VIEWS.tests = function(){
  var h = backBtn("home") + headerHTML(t("myTests"), "");
  h += "<button class='btn btn-primary' data-go='testEdit' data-id='new'>" + esc(t("newTest")) + "</button><div style='height:14px'></div>";
  if(!state.tests.length) h += "<div class='quiet'>" + esc(t("testsEmpty")) + "</div>";
  state.tests.forEach(function(x){
    var cls = classById(x.classId);
    var subs = subsForTest(x.id);
    var graded = subs.filter(function(s){ return s.status==="graded" || s.status==="reviewed"; }).length;
    h += "<div class='card'><h3 style='margin-bottom:2px'>" + esc(x.title) + (x.demo ? " <span class='pill gold'>" + esc(t("demo")) + "</span>" : "") + "</h3>" +
      "<div class='small'>" + esc([x.subject||"", cls ? cls.name : "", nQ(x.questions.length), testTotalPoints(x) + " " + t("points")].filter(Boolean).join(" · ")) + "</div>" +
      "<div class='small' style='margin-top:4px'>" + graded + " / " + Math.max(cls ? cls.students.length : 0, subs.length) + " " + esc(t("gradedCount")) + "</div>" +
      "<div class='row' style='margin-top:12px'>" +
        "<button class='btn btn-ghost btn-small' data-go='test' data-id='" + esc(x.id) + "'>" + esc(t("viewResults")) + "</button>" +
        "<button class='btn btn-ghost btn-small' data-go='testEdit' data-id='" + esc(x.id) + "'>" + esc(t("editTest")) + "</button>" +
      "</div></div>";
  });
  return h;
};

VIEWS.test = function(id){
  var x = testById(id); if(!x) return backBtn("tests") + "<div class='quiet'>" + esc(t("testsEmpty")) + "</div>";
  var st = classStats(x);
  var h = backBtn("tests") + headerHTML(x.title, [x.subject||"", nQ(x.questions.length), testTotalPoints(x) + " " + t("points")].filter(Boolean).join(" · "));
  if(x.demo) h += "<div class='quiet'>" + esc(t("demoNote")) + "</div>";
  h += "<div class='row'><button class='btn btn-primary' data-go='capture' data-id='" + esc(x.id) + "'>" + esc(t("capture")) + "</button>" +
       "<button class='btn btn-ghost' data-go='testEdit' data-id='" + esc(x.id) + "'>" + esc(t("editTest")) + "</button></div><div style='height:14px'></div>";
  h += "<div class='row'><button class='btn btn-ghost' data-go='testDup' data-id='" + esc(x.id) + "'>" + esc(t("dupTest")) + "</button>" +
       "<button class='btn btn-ghost' data-go='printTest' data-id='" + esc(x.id) + "'>" + esc(t("printBlank")) + "</button></div><div style='height:14px'></div>";
  h += "<button class='btn btn-ghost' data-go='batch' data-id='" + esc(x.id) + "'>" + esc(t("batchTitle")) + "</button><div style='height:14px'></div>";
  h += "<div class='card'><div class='kv'><span class='k'>" + esc(t("classAvg")) + "</span><span class='v'>" +
       (st.avg===null ? "-" : gradeHTML(Math.round(st.avg*10)/10, st.total)) + "</span></div>" +
       "<div class='kv'><span class='k'>" + esc(t("gradedCount")) + "</span><span class='v'>" + st.count + "</span></div></div>";
  var missedList = st.missed.filter(function(m){ return m.wrong>0; });
  if(missedList.length && st.count){
    h += "<h3>" + esc(t("mostMissed")) + "</h3><div class='card'>";
    missedList.slice(0,3).forEach(function(m){
      h += "<div class='kv'><span class='k'>" + esc(m.q.text) + "</span><span class='v'>" + Math.round(m.rate*100) + "%</span></div>";
    });
    h += "</div>";
  }
  h += "<h3>" + esc(t("perStudent")) + "</h3>";
  var subs = subsForTest(x.id);
  if(!subs.length) h += "<div class='quiet'>" + esc(t("noSubs")) + "</div>";
  subs.forEach(function(s){
    var stu = studentById(s.studentId);
    var tot = subTotal(s);
    var flagged = s.results ? s.results.filter(function(r){ return r.flagged; }).length : 0;
    h += "<div class='card'><div style='display:flex;justify-content:space-between;gap:10px;align-items:baseline'>" +
      (stu ? "<button class='linklike' style='font-weight:700;font-size:17px' data-go='student' data-id='" + esc(stu.id) + "'>" + esc(stu.name) + "</button>" : "<b>?</b>") +
      "<span>" + (tot===null ? "<span class='pill'>" + esc(t("ungraded")) + "</span>" : "<b>" + gradeHTML(tot, st.total) + "</b>") + "</span></div>" +
      (flagged ? "<div class='small' style='color:var(--warn)'>" + flagged + " " + esc(t("flaggedCount")) + "</div>" : "") +
      "<div class='row' style='margin-top:10px'>";
    if(tot===null){
      h += "<button class='btn btn-ghost btn-small' data-go='capture' data-id='" + esc(x.id) + "'>" + esc(t("capture")) + "</button>";
    } else {
      h += "<button class='btn btn-ghost btn-small' data-go='review' data-id='" + esc(s.id) + "'>" + esc(t("review")) + "</button>" +
           "<button class='btn btn-ghost btn-small' data-go='report' data-id='" + esc(s.id) + "'>" + esc(t("studentReport")) + "</button>";
    }
    h += "</div></div>";
  });
  h += "<div class='row'><button class='btn btn-ghost' id='csvBtn'>" + esc(t("exportCsv")) + "</button></div>";
  h += "<div style='height:10px'></div><button class='btn btn-danger' id='delTestBtn'>" + esc(t("deleteTest")) + "</button>";
  return h;
};

VIEWS.classes = function(){
  var h = backBtn("home") + headerHTML(t("myClasses"), "");
  h += "<button class='btn btn-primary' data-go='classEdit' data-id='new'>" + esc(t("newClass")) + "</button><div style='height:14px'></div>";
  if(!state.classes.length) h += "<div class='quiet'>" + esc(t("classesEmpty")) + "</div>";
  state.classes.forEach(function(c){
    h += "<div class='card'><h3 style='margin-bottom:2px'>" + esc(c.name) + (c.demo ? " <span class='pill gold'>" + esc(t("demo")) + "</span>" : "") + "</h3>" +
      "<div class='small'>" + c.students.length + " " + esc(t("students")) + "</div>" +
      "<div class='small' style='margin-top:4px'>" + c.students.map(function(s){ return "<button class='linklike' data-go='student' data-id='" + esc(s.id) + "'>" + esc(s.name) + "</button>"; }).join(" · ") + "</div>" +
      "<div class='row' style='margin-top:12px'><button class='btn btn-ghost btn-small' data-go='classEdit' data-id='" + esc(c.id) + "'>" + esc(t("editClass")) + "</button></div></div>";
  });
  return h;
};

VIEWS.classEdit = function(id){
  var c = id && id!=="new" ? classById(id) : null;
  var isNew = !c;
  if(isNew) c = { id:uid(), name:"", students:[] };
  var h = backBtn("classes") + headerHTML(isNew ? t("newClass") : t("editClass"), "");
  h += "<label>" + esc(t("pickClass")) + "</label><input type='text' id='clsName' value='" + esc(c.name) + "'>";
  h += "<h3>" + esc(t("students")) + "</h3><div id='stuList'>";
  c.students.forEach(function(s, i){
    h += "<div class='optline'><input type='text' data-stu='" + i + "' value='" + esc(s.name) + "'><button class='mark' data-delstu='" + i + "' type='button'>&times;</button></div>";
  });
  h += "</div><button class='btn btn-ghost btn-small' id='addStuBtn' type='button'>" + esc(t("addStudent")) + "</button>";
  h += "<div style='height:18px'></div><div class='row'>" +
    "<button class='btn btn-primary' id='saveClsBtn'>" + esc(t("save")) + "</button>" +
    (isNew ? "" : "<button class='btn btn-danger' id='delClsBtn'>" + esc(t("deleteClass")) + "</button>") +
    "</div>";
  h += "<div id='clsData' data-id='" + esc(c.id) + "' data-isnew='" + (isNew?1:0) + "' class='hidden'>" + esc(JSON.stringify(c.students)) + "</div>";
  return h;
};

VIEWS.testEditFull = function(id){
  var x = id && id!=="new" ? testById(id) : null;
  var isNew = !x;
  if(isNew) x = { id:uid(), classId:state.classes[0]?state.classes[0].id:"", title:"", subject:"", language:"he", instructions:"", questions:[{ id:uid(), type:"mc", text:"", points:10, options:["",""], correct:0 }] };
  var h = backBtn("tests") + headerHTML(isNew ? t("newTest") : t("editTest"), "");
  h += "<label>" + esc(t("title")) + "</label><input type='text' id='txTitle' value='" + esc(x.title) + "'>";
  h += "<label>" + esc(t("subject")) + "</label><input type='text' id='txSubject' value='" + esc(x.subject||"") + "'>";
  h += "<label>" + esc(t("pickClass")) + "</label><select id='txClass'>" +
    state.classes.map(function(c){ return "<option value='" + esc(c.id) + "'" + (c.id===x.classId?" selected":"") + ">" + esc(c.name) + "</option>"; }).join("") + "</select>";
  h += "<label>" + esc(t("language")) + "</label><div class='seg' id='txLang'>" +
    ["he","en","yi"].map(function(l){ return "<button type='button' data-v='" + l + "' class='" + (x.language===l?"on":"") + "'>" + esc(t(l==="he"?"hebrew":l==="en"?"english":"yiddish")) + "</button>"; }).join("") + "</div>";
  h += "<label>" + esc(t("instructions")) + "</label><textarea id='txInstr'>" + esc(x.instructions||"") + "</textarea>";
  h += "<h3>" + esc(t("questions")) + "</h3><div id='qList'></div>";
  h += "<button class='btn btn-ghost' id='addQBtn' type='button'>" + esc(t("addQ")) + "</button>";
  h += "<div style='height:18px'></div><button class='btn btn-primary' id='saveTestBtn'>" + esc(t("saveTest")) + "</button>";
  h += "<div id='txData' class='hidden'>" + esc(JSON.stringify(x)) + "</div>";
  return h;
};

VIEWS.capture = function(testId){
  var x = testId ? testById(testId) : state.tests[0];
  var h = backBtn(x ? "test" : "tests", x ? x.id : null) + headerHTML(t("capture"), t("photoNote"));
  if(!state.tests.length) return h + "<div class='quiet'>" + esc(t("testsEmpty")) + "</div>";
  h += "<label>" + esc(t("chooseTest")) + "</label><select id='capTest'>" +
    state.tests.map(function(y){ return "<option value='" + esc(y.id) + "'" + (x && y.id===x.id?" selected":"") + ">" + esc(y.title) + "</option>"; }).join("") + "</select>";
  var cls = x ? classById(x.classId) : null;
  h += "<label>" + esc(t("chooseStudent")) + "</label><select id='capStudent'>" +
    (cls ? cls.students.map(function(s){ return "<option value='" + esc(s.id) + "'>" + esc(s.name) + "</option>"; }).join("") : "") + "</select>";
  h += "<div style='height:14px'></div>";
  if(DEMO && cls && x){
    h += "<div class='samples'><div class='samples-t'>" + esc(t("sampleSheets")) + "</div><div class='samples-n'>" + esc(t("sampleHint")) + "</div><div class='samples-g'>" +
      cls.students.slice(0,3).map(function(st){ return "<button type='button' class='sample' data-sample='" + esc(st.id) + "'><span class='sheet'><i></i><i></i><i></i><i></i></span><span class='sn'>" + esc(st.name) + "</span></button>"; }).join("") + "</div></div>";
  }
  h += "<div class='dropzone' id='dropZone'><b>" + esc(t("addPhotos")) + "</b><br><span class='small'>" + esc(t("takePhoto")) + " · " + esc(t("uploadPhotos")) + "</span></div>";
  h += "<div class='photogrid' id='capPhotos'></div>";
  if(x && !x.demo && !DEMO && !state.settings.apiKey) h += "<div class='quiet'>" + esc(t("needKeyHint")) + " <a href='#/settings' style='font-weight:700'>" + esc(t("goSettings")) + "</a></div>";
  if(!DEMO) h += "<div class='privnote'>" + esc(t("privNote")) + "</div>";
  h += "<div class='row'><button class='btn btn-primary' id='gradeBtn'>" + esc(t("gradeNow")) + "</button></div>";
  h += "<div style='height:10px'></div><button class='btn btn-ghost' id='capBatchBtn'>" + esc(t("batchTitle")) + "</button>";
  h += "<div class='small' style='margin-top:10px' id='capStatus'></div>";
  h += "<div id='capData' class='hidden'>" + esc(JSON.stringify({ testId:x?x.id:"", photos:[] })) + "</div>";
  return h;
};

VIEWS.review = function(subId){
  var sub = state.submissions.find(function(s){ return s.id===subId; });
  if(!sub) return backBtn("tests") + "<div class='notice'>-</div>";
  var x = testById(sub.testId);
  var stu = studentById(sub.studentId);
  var h = backBtn("test", x.id) + headerHTML(t("review") + " · " + (stu?stu.name:""), x.title);
  if(!sub.results) return h + "<div class='quiet'>" + esc(t("ungraded")) + "</div>";
  var flagged = sub.results.filter(function(r){ return r.flagged; }).length;
  h += flagged ? "<div class='status'><b>" + (flagged===1 ? esc(t("flagOne")) : flagged + " " + esc(t("flagMany"))) + "</b></div>"
               : "<div class='status'>" + esc(t("allDone")) + "</div>";
  var total = testTotalPoints(x);
  h += "<div class='score'><span class='lbl'>" + esc(t("total")) + "</span><span class='num' dir=\"ltr\">" + subTotal(sub) + " / " + total + "</span></div><div class='scorebar'></div>";
  var order = sub.results.map(function(r, i){ return i; }).sort(function(a, b){
    return (sub.results[b].flagged?1:0) - (sub.results[a].flagged?1:0) || a - b;
  });
  order.forEach(function(i){
    var r = sub.results[i];
    var q = x.questions.find(function(y){ return y.id===r.qId; }); if(!q) return;
    h += "<div class='q' data-review='" + i + "'>" +
      "<div class='qhead'><span class='qnum'>" + esc(t("q")) + " " + (i+1) + "</span><span class='pts'><span dir=\"ltr\">" + r.awarded + " / " + q.points + "</span> " + esc(t("pts")) + "</span></div>" +
      "<div class='qtext'>" + esc(q.text) + "</div>" +
      "<div class='qmeta'>" + esc(t("whatRead")) + ": <b>" + esc(r.read||"-") + "</b> · " + esc(t("yourKey")) + ": <b>" + esc(keyText(q)) + "</b></div>" +
      "<div class='qmeta'>" + esc(t("confidence")) + ": <b class='" + (r.confidence==="low"?"low":r.confidence==="high"?"high":"") + "'>" + esc(t(r.confidence==="high"?"high":r.confidence==="medium"?"med":"low")) + "</b>" +
      (r.flagged && r.note ? " · " + esc(r.note) : "") + "</div>" +
      (r.flagged ? "<div class='editrow'><input type='number' min='0' max='" + q.points + "' step='0.5' value='" + r.awarded + "' data-pts='" + i + "' aria-label='" + esc(t("correctPts")) + "'>" +
      (q.type==="fill" && r.awarded < q.points && r.read ? "<button class='btn btn-ghost' data-accept='" + i + "'>" + esc(t("acceptSpelling")) + "</button>" : "") +
      "<button class='btn btn-ghost' data-unflag='" + i + "'>" + esc(t("confirm")) + "</button></div>" : "") +
      "</div>";
  });
  if(sub.pages && sub.pages.length){
    h += "<div class='photos'><h3>" + esc(t("pages")) + "</h3><div class='photoframe'><div class='photogrid'>";
    sub.pages.forEach(function(p){ h += "<div class='photo'><img src='" + p.dataUrl + "' alt=''></div>"; });
    h += "</div></div></div>";
  }
  h += "<button class='btn btn-primary' style='margin-top:24px' data-go='report' data-id='" + esc(sub.id) + "'>" + esc(t("studentReport")) + "</button>" +
       "<div style='height:10px'></div><button class='btn btn-ghost' data-go='test' data-id='" + esc(x.id) + "'>" + esc(t("results")) + "</button>";
  return h;
};

VIEWS.report = function(subId){
  var sub = state.submissions.find(function(s){ return s.id===subId; });
  if(!sub) return backBtn("tests") + "<div class='notice'>-</div>";
  var x = testById(sub.testId);
  var stu = studentById(sub.studentId);
  var total = testTotalPoints(x);
  var tot = subTotal(sub)||0;
  var h = backBtn("review", sub.id) + headerHTML(t("studentReport"), "");
  if(!sub.results) return h + "<div class='quiet'>" + esc(t("ungraded")) + "</div>";
  h += "<div class='card'><div class='kv'><span class='k'>" + esc(t("studentName")) + "</span><span class='v'>" + esc(stu?stu.name:"") + "</span></div>" +
    "<div class='kv'><span class='k'>" + esc(t("title")) + "</span><span class='v'>" + esc(x.title) + "</span></div>" +
    "<div class='kv'><span class='k'>" + esc(t("date")) + "</span><span class='v'>" + esc(sub.gradedAt||sub.created||"") + "</span></div>" +
    "<div class='kv'><span class='k'>" + esc(t("score")) + "</span><span class='v'>" + gradeHTML(tot, total) + "</span></div>" +
    "<div class='kv'><span class='k'>" + esc(t("resultWord")) + "</span><span class='v'>" + esc(passed(tot,total)?t("pass"):t("fail")) + "</span></div></div>";
  h += "<table class='tbl'><tr><th>" + esc(t("q")) + "</th><th>" + esc(t("whatRead")) + "</th><th>" + esc(t("awarded")) + "</th></tr>";
  (sub.results||[]).forEach(function(r, i){
    var q = x.questions.find(function(y){ return y.id===r.qId; }); if(!q) return;
    h += "<tr><td>" + (i+1) + ". " + esc(q.text) + "</td><td>" + esc(r.read||"-") + "</td><td class='pts' dir='ltr'>" + r.awarded + " / " + q.points + "</td></tr>";
  });
  h += "</table>";
  h += "<div style='height:16px'></div><button class='btn btn-primary' onclick='window.print()'>" + esc(t("printReport")) + "</button>";
  return h;
};

/* ---------------- wizard + new views ---------------- */
var wiz = null;   /* working wizard state while making/editing a test */
VIEWS.testEdit = function(id){
  var x = id && id!=="new" ? testById(id) : null;
  if(!wiz || wiz.id !== (x ? x.id : "new")){
    var base = x ? JSON.parse(JSON.stringify(x)) : { id:uid(), classId:state.classes[0]?state.classes[0].id:"", title:"", subject:"", language:"he", instructions:"", questions:[] };
    wiz = { id: x ? x.id : "new", isNew: !x, test: base, step: 1,
      qDraft: { id:uid(), type:"mc", text:"", points:10, options:["",""], correct:0 }, bankOpen:false };
  }
  var w = wiz.test;
  var h = backBtn("tests") + headerHTML(wiz.isNew ? t("newTest") : t("editTest"), "");
  h += "<div class='stepbar'>" + [1,2,3,4].map(function(n){ return "<i class='" + (n===wiz.step?"done":"") + "'></i>"; }).join("") + "</div>";
  h += "<div class='stepcount'>" + esc(t("wizStep")) + " " + wiz.step + " " + esc(t("of")) + " 4</div>";
  if(wiz.step===1){
    h += "<div class='field'><label>" + esc(t("title")) + "</label><input type='text' id='wzTitle' value='" + esc(w.title) + "'></div>";
    h += "<div class='field'><label>" + esc(t("subject")) + "</label><input type='text' id='wzSubject' value='" + esc(w.subject||"") + "'></div>";
    h += "<button class='btn btn-primary' style='margin-top:24px' data-wiznav='2'>" + esc(t("wizNext")) + "</button>";
    h += "<button class='linklike quietlink' data-go='testEditFull' data-id='" + esc(wiz.isNew ? "new" : w.id) + "'>" + esc(t("wizQuick")) + "</button>";
  } else if(wiz.step===2){
    h += "<div class='field'><label>" + esc(t("pickClass")) + "</label><select id='wzClass'>" +
      state.classes.map(function(c){ return "<option value='" + esc(c.id) + "'" + (c.id===w.classId?" selected":"") + ">" + esc(c.name) + "</option>"; }).join("") + "</select></div>";
    h += "<div class='field'><label>" + esc(t("language")) + "</label><div class='seg' id='wzLang'>" +
      ["he","en","yi"].map(function(l){ return "<button type='button' data-v='" + l + "' class='" + (w.language===l?"on":"") + "'>" + esc(t(l==="he"?"hebrew":l==="en"?"english":"yiddish")) + "</button>"; }).join("") + "</div></div>";
    h += "<div style='height:16px'></div><div class='row'><button class='btn btn-ghost' data-wiznav='1'>" + esc(t("wizBack")) + "</button><button class='btn btn-primary' data-wiznav='3'>" + esc(t("wizNext")) + "</button></div>";
  } else if(wiz.step===3){
    h += "<h3>" + esc(t("questions")) + "</h3>";
    if(!w.questions.length) h += "<div class='quiet'>" + esc(t("wizNeedQ")) + "</div>";
    w.questions.forEach(function(q, i){
      h += "<div class='qblock'><div class='qhead'><span class='qnum'>" + esc(t("q")) + " " + (i+1) + " · <span dir=\"ltr\">" + q.points + "</span> " + esc(t("pts")) + "</span>" +
        "<span><button class='linklike' data-wizbank='" + i + "'>" + esc(t("wizSaveBank")) + "</button> · <button class='linklike' data-wizdel='" + i + "'>" + esc(t("deleteQ")) + "</button></span></div>" +
        "<div class='qtext'>" + esc(q.text) + "</div></div>";
    });
    h += "<h3>" + esc(t("wizAddQ")) + "</h3><div id='wqForm'>" + qBlockHTML(wiz.qDraft, 0) + "</div>";
    h += "<div class='row'><button class='btn btn-ghost' id='wqAddBtn' type='button'>" + esc(t("wizAddQ")) + "</button>" +
         "<button class='btn btn-ghost' id='wqBankBtn' type='button'>" + esc(t("wizFromBank")) + "</button></div>";
    if(wiz.bankOpen){
      h += "<div id='wqBank' style='margin-top:12px'>";
      if(!state.bank.length) h += "<div class='quiet'>" + esc(t("wizNoBank")) + "</div>";
      state.bank.forEach(function(b, i){
        h += "<div class='qblock'><div class='qtext'>" + esc(b.text) + "</div>" +
          "<div class='qmeta'>" + esc(t(b.type==="mc"?"mc":b.type==="fill"?"fill":"long")) + " · <span dir=\"ltr\">" + b.points + "</span> " + esc(t("pts")) + "</div>" +
          "<button class='btn btn-ghost btn-small' data-bankuse='" + i + "' type='button'>" + esc(t("bankUse")) + "</button></div>";
      });
      h += "</div>";
    }
    h += "<div style='height:16px'></div><div class='row'><button class='btn btn-ghost' data-wiznav='2'>" + esc(t("wizBack")) + "</button><button class='btn btn-primary' data-wiznav='4'>" + esc(t("wizNext")) + "</button></div>";
  } else {
    h += "<div class='card'><div class='kv'><span class='k'>" + esc(t("title")) + "</span><span class='v'>" + esc(w.title) + "</span></div>" +
      "<div class='kv'><span class='k'>" + esc(t("pickClass")) + "</span><span class='v'>" + esc((classById(w.classId)||{}).name||"") + "</span></div>" +
      "<div class='kv'><span class='k'>" + esc(t("language")) + "</span><span class='v'>" + esc(t(w.language==="he"?"hebrew":w.language==="en"?"english":"yiddish")) + "</span></div>" +
      "<div class='kv'><span class='k'>" + esc(t("questions")) + "</span><span class='v'>" + w.questions.length + "</span></div>" +
      "<div class='kv'><span class='k'>" + esc(t("totalPts")) + "</span><span class='v'>" + testTotalPoints(w) + "</span></div></div>";
    w.questions.forEach(function(q, i){
      h += "<div class='qblock'><div class='qhead'><span class='qnum'>" + esc(t("q")) + " " + (i+1) + "</span><span class='pts'><span dir=\"ltr\">" + q.points + "</span> " + esc(t("pts")) + "</span></div>" +
        "<div class='qtext'>" + esc(q.text) + "</div></div>";
    });
    h += "<div class='row'><button class='btn btn-ghost' data-wiznav='3'>" + esc(t("wizBack")) + "</button><button class='btn btn-primary' id='wzSaveBtn'>" + esc(t("wizDone")) + "</button></div>";
  }
  return h;
};

VIEWS.bank = function(){
  var h = backBtn("home") + headerHTML(t("bankTitle"), "");
  if(!state.bank.length) h += "<div class='quiet'>" + esc(t("bankEmpty")) + "</div>";
  state.bank.forEach(function(b, i){
    h += "<div class='qblock'><div class='qhead'><span class='qnum'>" + esc(t(b.type==="mc"?"mc":b.type==="fill"?"fill":"long")) + " · <span dir=\"ltr\">" + b.points + "</span> " + esc(t("pts")) + "</span>" +
      "<button class='linklike' data-bankdel='" + i + "'>" + esc(t("bankRemove")) + "</button></div>" +
      "<div class='qtext'>" + esc(b.text) + "</div>" +
      (b.type==="fill" ? "<div class='qmeta'>" + esc(t("expected")) + ": <b>" + esc(b.expected||"") + "</b></div>" : "") +
      (b.type==="mc" ? "<div class='qmeta'>" + esc((b.options||[]).join(" · ")) + "</div>" : "") +
      "</div>";
  });
  return h;
};

VIEWS.student = function(id){
  var stu = studentById(id); if(!stu) return backBtn("home") + "<div class='notice'>-</div>";
  var cls = classOfStudent(id);
  var p = studentProgress(id);
  var h = backBtn("classes") + headerHTML(stu.name, cls ? cls.name : "");
  h += "<div class='card'><div class='kv'><span class='k'>" + esc(t("progressAvg")) + "</span><span class='v'>" + (p.avg===null ? "-" : Math.round(p.avg) + "%") + "</span></div>" +
    "<div class='kv'><span class='k'>" + esc(t("progressTitle")) + "</span><span class='v'>" + p.rows.length + "</span></div></div>";
  if(!p.rows.length) h += "<div class='quiet'>" + esc(t("progressEmpty")) + "</div>";
  p.rows.forEach(function(r){
    h += "<div class='card'><div style='display:flex;justify-content:space-between;gap:10px'><b style='color:var(--ink)'>" + esc(r.test.title) + "</b><span>" + gradeHTML(r.total, r.max) + "</span></div>" +
      "<div class='small'>" + esc(r.sub.gradedAt||r.sub.created||"") + "</div>" +
      "<div class='row' style='margin-top:10px'><button class='btn btn-ghost btn-small' data-go='review' data-id='" + esc(r.sub.id) + "'>" + esc(t("review")) + "</button></div></div>";
  });
  return h;
};

VIEWS.testDup = function(id){
  var x = testById(id); if(!x) return backBtn("tests") + "<div class='quiet'>" + esc(t("testsEmpty")) + "</div>";
  var h = backBtn("test", x.id) + headerHTML(t("dupTest"), x.title);
  h += "<label>" + esc(t("dupPick")) + "</label><select id='dupClass'>" +
    state.classes.map(function(c){ return "<option value='" + esc(c.id) + "'" + (c.id===x.classId?" selected":"") + ">" + esc(c.name) + "</option>"; }).join("") + "</select>";
  h += "<div style='height:16px'></div><button class='btn btn-primary' id='dupBtn'>" + esc(t("dupCopy")) + "</button>";
  return h;
};

VIEWS.printTest = function(id){
  var x = testById(id); if(!x) return backBtn("tests") + "<div class='quiet'>" + esc(t("testsEmpty")) + "</div>";
  var h = "<div class='noprint'>" + backBtn("test", x.id) + "</div>";
  h += "<div class='printsheet'><h1>" + esc(x.title) + "</h1>" +
    "<div class='printmeta'><span>" + esc(t("nameLine")) + ": ______________________</span><span>" + esc(t("dateLine")) + ": ______________</span></div>";
  if(x.instructions) h += "<p>" + esc(x.instructions) + "</p>";
  x.questions.forEach(function(q, i){
    h += "<div class='printq'><div class='printqtext'>" + (i+1) + ". " + esc(q.text) + " <span class='printpts'>(" + q.points + " " + esc(t("pts")) + ")</span></div>";
    if(q.type==="mc"){
      (q.options||[]).forEach(function(o){ h += "<div class='printopt'>&#9744; " + esc(o) + "</div>"; });
    } else if(q.type==="fill"){
      h += "<div class='printline'></div>";
    } else {
      h += "<div class='printline'></div><div class='printline'></div><div class='printline'></div>";
    }
    h += "</div>";
  });
  h += "</div><div class='noprint' style='height:16px'></div><button class='btn btn-primary noprint' onclick='window.print()'>" + esc(t("printBlank")) + "</button>";
  return h;
};

var batchState = null;
function saveBatchSubmission(test, studentId, photos){
  var sub = state.submissions.find(function(s){ return s.testId===test.id && s.studentId===studentId && s.status==="pending"; });
  if(!sub){
    sub = { id:uid(), testId:test.id, studentId:studentId, demo:false, pages:[], status:"pending", results:null, total:null, created:todayISO() };
    state.submissions.push(sub);
  }
  sub.pages = photos.slice();
  saveLocal();
  return sub;
}
VIEWS.batch = function(testId){
  var x = testId ? testById(testId) : state.tests[0];
  if(!x) return backBtn("tests") + "<div class='quiet'>" + esc(t("testsEmpty")) + "</div>";
  var cls = classById(x.classId);
  var students = cls ? cls.students : [];
  if(!batchState || batchState.testId !== x.id) batchState = { testId:x.id, idx:0, photos:[], done:[] };
  var h = backBtn("test", x.id) + headerHTML(t("batchTitle"), x.title);
  if(batchState.idx >= students.length){
    h += "<div class='card'><div class='kv'><span class='k'>" + esc(t("batchSummary")) + "</span><span class='v'>" + batchState.done.length + " / " + students.length + "</span></div></div>";
    h += "<div class='row'><button class='btn btn-primary' id='batchGradeAll'>" + esc(t("batchGradeAll")) + "</button>" +
         "<button class='btn btn-ghost' data-go='test' data-id='" + esc(x.id) + "'>" + esc(t("batchLater")) + "</button></div>";
    h += "<div class='small' style='margin-top:10px' id='batchStatus'></div>";
    return h;
  }
  var stu = students[batchState.idx];
  h += "<div class='card'><div style='font-size:19px;font-weight:700;color:var(--ink)'>" + esc(stu.name) + "</div>" +
    "<div class='small'>" + (batchState.idx+1) + " " + esc(t("of")) + " " + students.length + "</div></div>";
  h += "<div class='dropzone' id='batchDrop'><b>" + esc(t("addPhotos")) + "</b><br><span class='small'>" + esc(t("photoNote")) + "</span></div>";
  h += "<div class='photogrid' id='batchPhotos'></div>";
  h += "<div class='row'><button class='btn btn-primary' id='batchNext'>" + esc(t("batchNext")) + "</button>" +
       "<button class='btn btn-ghost' id='batchSkip'>" + esc(t("batchSkip")) + "</button></div>";
  h += "<div style='height:10px'></div><button class='btn btn-ghost' id='batchFinish'>" + esc(t("batchFinish")) + "</button>";
  return h;
};

VIEWS.settings = function(){
  var s = state.settings;
  var h = backBtn("home") + headerHTML(t("settings"), "");
  h += "<label>" + esc(t("langUI")) + "</label><div class='seg' id='uiLangSeg'>" +
    "<button type='button' data-v='he' class='" + (s.uiLang==="he"?"on":"") + "'>עברית</button>" +
    "<button type='button' data-v='en' class='" + (s.uiLang==="en"?"on":"") + "'>English</button></div>";
  h += "<label>" + esc(t("scale")) + "</label><div class='seg' id='scaleSeg'>" +
    ["points","percent","letter"].map(function(v){ return "<button type='button' data-v='" + v + "' class='" + (s.scale===v?"on":"") + "'>" + esc(t(v==="points"?"scalePoints":v==="percent"?"scalePercent":"scaleLetter")) + "</button>"; }).join("") + "</div>";
  h += "<div id='letterBox' class='" + (s.scale==="letter"?"":"hidden") + "'>" +
    "<label>" + esc(t("letterCut")) + " (A / B / C / D)</label><div class='row'>" +
    ["letterA","letterB","letterC","letterD"].map(function(k){ return "<input type='number' min='0' max='100' value='" + s[k] + "' data-letter='" + k + "'>"; }).join("") + "</div></div>";
  h += "<label class='checkline'><input type='checkbox' id='partialChk' " + (s.partialCredit?"checked":"") + "> " + esc(t("partial")) + "</label>";
  h += "<label>" + esc(t("passMark")) + "</label><input type='number' id='passIn' min='0' max='100' value='" + s.passMark + "'>";
  h += "<hr class='rule'><h3>" + esc(t("apiKey")) + "</h3>";
  h += "<p class='small'>" + esc(t("apiNote")) + "</p>";
  h += "<label>" + esc(t("provider")) + "</label><div class='seg' id='provSeg'>" +
    "<button type='button' data-v='claude' class='" + (s.apiProvider==="claude"?"on":"") + "'>Claude</button>" +
    "<button type='button' data-v='openai' class='" + (s.apiProvider==="openai"?"on":"") + "'>OpenAI</button></div>";
  h += "<label>" + esc(t("apiKey")) + "</label><input type='password' id='apiKeyIn' value='" + esc(s.apiKey||"") + "' placeholder='sk-...'>";
  if(!s.apiKey) h += "<div class='quiet'>" + esc(t("noKey")) + "</div>";
  h += "<p class='small'>" + esc(t("keyHelp")) + "</p>";
  h += "<button class='btn btn-ghost' id='testKeyBtn' type='button'>" + esc(t("testKey")) + "</button><div class='small' id='keyTestMsg' style='margin-top:8px'></div>";
  h += "<div style='height:16px'></div><button class='btn btn-primary' id='saveSetBtn'>" + esc(t("save")) + "</button>";
  h += "<hr class='rule'><h3>" + esc(t("demo")) + "</h3>" +
    "<div class='row'><button class='btn btn-ghost' id='restoreDemoBtn'>" + esc(t("restoreDemo")) + "</button>" +
    "<button class='btn btn-danger' id='clearDemoBtn'>" + esc(t("clearAll")) + "</button></div>";
  return h;
};

VIEWS.account = function(){
  var h = backBtn("home") + headerHTML(t("account"), "");
  if(DEMO){ return h + "<div class='quiet'>" + esc(t("demoModeNote")) + "</div>"; }
  if(FB.user){
    h += "<div class='card'><div class='kv'><span class='k'>" + esc(t("signedInAs")) + "</span><span class='v'>" + esc(FB.user.email) + "</span></div></div>";
    h += "<label>" + esc(t("name")) + "</label><input type='text' id='profName' value='" + esc(state.teacher.name||"") + "'>";
    h += "<label>" + esc(t("school")) + "</label><input type='text' id='profSchool' value='" + esc(state.teacher.school||"") + "'>";
    h += "<div style='height:14px'></div><button class='btn btn-primary' id='saveProfBtn'>" + esc(t("save")) + "</button>";
    h += "<div style='height:14px'></div><button class='btn btn-ghost' id='signOutBtn'>" + esc(t("signOut")) + "</button>";
  } else {
    h += "<div class='quiet'>" + esc(t("signedOut")) + "</div>";
    h += "<label>" + esc(t("email")) + "</label><input type='email' id='authEmail'>";
    h += "<label>" + esc(t("password")) + "</label><input type='password' id='authPw'>";
    h += "<div style='height:14px'></div><button class='btn btn-primary' id='signInBtn'>" + esc(t("signIn")) + "</button>";
    h += "<div style='height:10px'></div><button class='btn btn-ghost' id='signUpBtn'>" + esc(t("signUp")) + "</button>";
    h += "<div style='height:10px'></div><button class='btn btn-ghost' id='googleBtn'>Google</button>";
    h += "<div class='small' id='authErr' style='margin-top:10px'></div>";
  }
  h += "<hr class='rule'><button class='btn btn-danger' id='wipeBtn'>" + esc(t("deleteData")) + "</button>";
  return h;
};

function keyText(q){
  if(q.type==="mc") return q.options[q.correct]||"";
  if(q.type==="fill") return q.expected||"";
  return q.rubric||"";
}

/* ---------------- view bindings ---------------- */
var AFTER = {};
var editTest = null;   /* working copy while editing a test */
var editClass = null;  /* working copy while editing a class */
var capState = null;   /* working capture state */

function segBind(id, fn){
  var el = document.getElementById(id); if(!el) return;
  el.addEventListener("click", function(ev){
    var b = ev.target.closest("button[data-v]"); if(!b) return;
    $$("#"+id+" button").forEach(function(x){ x.classList.remove("on"); });
    b.classList.add("on"); fn(b.getAttribute("data-v"));
  });
}

AFTER.test = function(id){
  var csv = $("#csvBtn"); if(csv) csv.addEventListener("click", function(){ exportCSV(id); });
  var del = $("#delTestBtn"); if(del) del.addEventListener("click", function(){
    askConfirm(t("confirmDelTest"), t("delWord"), true).then(function(ok){ if(!ok) return;
    state.tests = state.tests.filter(function(x){ return x.id!==id; });
    state.submissions = state.submissions.filter(function(s){ return s.testId!==id; });
    saveLocal(); go("tests"); });
  });
};

AFTER.classEdit = function(id){
  var data = JSON.parse($("#clsData").textContent);
  editClass = { id:data.id||$("#clsData").getAttribute("data-id"), students:JSON.parse($("#clsData").textContent), isNew:$("#clsData").getAttribute("data-isnew")==="1" };
  $("#addStuBtn").addEventListener("click", function(){
    editClass.students.push({ id:uid(), name:"" });
    render();
  });
  $$("#stuList [data-delstu]").forEach(function(b){
    b.addEventListener("click", function(){
      editClass.students.splice(+b.getAttribute("data-delstu"), 1); render();
    });
  });
  $$("#stuList [data-stu]").forEach(function(inp){
    inp.addEventListener("input", function(){ editClass.students[+inp.getAttribute("data-stu")].name = inp.value; });
  });
  $("#saveClsBtn").addEventListener("click", function(){
    var name = $("#clsName").value.trim();
    if(!name){ toast(t("needClass")); return; }
    editClass.students = editClass.students.filter(function(s){ return s.name.trim(); });
    var ex = classById(editClass.id);
    if(ex){ ex.name = name; ex.students = editClass.students; }
    else state.classes.push({ id:editClass.id, name:name, students:editClass.students });
    saveLocal(); toast(t("classSaved")); go("classes");
  });
  var del = $("#delClsBtn");
  if(del) del.addEventListener("click", function(){
    askConfirm(t("confirmDelClass"), t("delWord"), true).then(function(ok){ if(!ok) return;
    state.classes = state.classes.filter(function(c){ return c.id!==editClass.id; });
    saveLocal(); go("classes"); });
  });
};

function qBlockHTML(q, i){
  var h = "<div class='qblock' data-qi='" + i + "'>";
  h += "<div class='qhead'><span class='qnum'>" + esc(t("q")) + " " + (i+1) + "</span>" +
    "<button class='linklike' data-delq='" + i + "'>" + esc(t("deleteQ")) + "</button></div>";
  h += "<label>" + esc(t("qType")) + "</label><div class='seg' data-qtype='" + i + "'>" +
    ["mc","fill","long"].map(function(v){ return "<button type='button' data-v='" + v + "' class='" + (q.type===v?"on":"") + "'>" + esc(t(v==="mc"?"mc":v==="fill"?"fill":"long")) + "</button>"; }).join("") + "</div>";
  h += "<label>" + esc(t("qText")) + "</label><textarea data-qtext='" + i + "'>" + esc(q.text||"") + "</textarea>";
  h += "<label>" + esc(t("points")) + "</label><input type='number' min='1' max='100' value='" + (q.points||10) + "' data-qpts='" + i + "'>";
  if(q.type==="mc"){
    (q.options||[]).forEach(function(o, j){
      h += "<div class='optline'><button class='mark " + (q.correct===j?"on":"") + "' data-mark='" + i + ":" + j + "' type='button'>" + (q.correct===j?"✓":"") + "</button>" +
        "<input type='text' data-opt='" + i + ":" + j + "' value='" + esc(o) + "' placeholder='Option " + (j+1) + "'></div>";
    });
    h += "<button class='btn btn-ghost btn-small' data-addopt='" + i + "' type='button'>" + esc(t("addOpt")) + "</button>";
  } else if(q.type==="fill"){
    h += "<label>" + esc(t("expected")) + "</label><input type='text' data-qexp='" + i + "' value='" + esc(q.expected||"") + "'>";
    h += "<label>" + esc(t("alternates")) + "</label><textarea data-qalt='" + i + "'>" + esc((q.alternates||[]).join("\n")) + "</textarea>";
  } else {
    h += "<label>" + esc(t("rubric")) + "</label><textarea data-qrub='" + i + "'>" + esc(q.rubric||"") + "</textarea>";
    h += "<label>" + esc(t("sampleAns")) + "</label><textarea data-qsamp='" + i + "'>" + esc(q.sampleAnswer||"") + "</textarea>";
  }
  h += "</div>";
  return h;
}
function renderQList(){
  var el = $("#qList"); if(!el) return;
  el.innerHTML = editTest.questions.map(function(q,i){ return qBlockHTML(q,i); }).join("");
}
AFTER.testEditFull = function(id){
  editTest = JSON.parse($("#txData").textContent);
  renderQList();
  segBind("txLang", function(v){ editTest.language = v; });
  $("#addQBtn").addEventListener("click", function(){
    editTest.questions.push({ id:uid(), type:"mc", text:"", points:10, options:["",""], correct:0 });
    renderQList();
  });
  $("#qList").addEventListener("click", function(ev){
    var del = ev.target.closest("[data-delq]");
    if(del){ editTest.questions.splice(+del.getAttribute("data-delq"), 1); renderQList(); return; }
    var mark = ev.target.closest("[data-mark]");
    if(mark){ var p = mark.getAttribute("data-mark").split(":"); editTest.questions[+p[0]].correct = +p[1]; renderQList(); return; }
    var add = ev.target.closest("[data-addopt]");
    if(add){ editTest.questions[+add.getAttribute("data-addopt")].options.push(""); renderQList(); return; }
    var ty = ev.target.closest("[data-qtype] button[data-v]");
    if(ty){
      var qi = +ty.closest("[data-qtype]").getAttribute("data-qtype");
      var q = editTest.questions[qi]; q.type = ty.getAttribute("data-v");
      if(q.type==="mc" && !q.options) q.options = ["",""];
      renderQList();
    }
  });
  $("#qList").addEventListener("input", function(ev){
    var el = ev.target;
    var get = function(attr){ var v = el.getAttribute(attr); return v===null?null:v; };
    var qi;
    if((qi=get("data-qtext"))!==null) editTest.questions[+qi].text = el.value;
    else if((qi=get("data-qpts"))!==null) editTest.questions[+qi].points = +el.value||0;
    else if((qi=get("data-qexp"))!==null) editTest.questions[+qi].expected = el.value;
    else if((qi=get("data-qalt"))!==null) editTest.questions[+qi].alternates = el.value.split("\n").map(function(s){ return s.trim(); }).filter(Boolean);
    else if((qi=get("data-qrub"))!==null) editTest.questions[+qi].rubric = el.value;
    else if((qi=get("data-qsamp"))!==null) editTest.questions[+qi].sampleAnswer = el.value;
    else {
      var o = get("data-opt");
      if(o!==null){ var p = o.split(":"); editTest.questions[+p[0]].options[+p[1]] = el.value; }
    }
  });
  $("#saveTestBtn").addEventListener("click", function(){
    editTest.title = $("#txTitle").value.trim();
    editTest.subject = $("#txSubject").value.trim();
    editTest.classId = $("#txClass").value;
    editTest.instructions = $("#txInstr").value.trim();
    if(!editTest.title){ toast(t("needTitle")); return; }
    if(!editTest.classId){ toast(t("needClass")); return; }
    for(var i=0;i<editTest.questions.length;i++){
      var q = editTest.questions[i];
      if(q.type==="mc"){
        q.options = (q.options||[]).map(function(o){ return String(o).trim(); });
        if(q.options.filter(Boolean).length < 2){ toast(t("mcNeeds")); return; }
        if(q.correct===null || q.correct===undefined) q.correct = 0;
      }
      if(q.type==="fill" && !String(q.expected||"").trim()){ toast(t("fillNeeds")); return; }
      if(q.type==="long" && !String(q.rubric||"").trim()){ toast(t("longNeeds")); return; }
      q.points = +q.points||10;
    }
    if(!editTest.questions.length){ toast(t("questions")); return; }
    var ex = testById(editTest.id);
    if(ex){ Object.assign(ex, editTest); } else state.tests.push(editTest);
    saveLocal(); toast(t("testSaved")); go("test", editTest.id);
  });
};

AFTER.testEdit = function(id){
  var t1 = $("#wzTitle"); if(t1) t1.addEventListener("input", function(){ wiz.test.title = t1.value; });
  var ts = $("#wzSubject"); if(ts) ts.addEventListener("input", function(){ wiz.test.subject = ts.value; });
  var wc = $("#wzClass"); if(wc) wc.addEventListener("change", function(){ wiz.test.classId = wc.value; });
  segBind("wzLang", function(v){ wiz.test.language = v; });
  $$("#view [data-wiznav]").forEach(function(b){
    b.addEventListener("click", function(){
      var to = +b.getAttribute("data-wiznav");
      if(to===2 && !String(wiz.test.title||"").trim()){ toast(t("needTitle")); return; }
      if(to===4 && wiz.qDraft && String(wiz.qDraft.text||"").trim()){ if(!addDraft(true)) return; } /* a typed but not yet added question is added, not lost */
      if(to===4 && !wiz.test.questions.length){ toast(t("wizNeedQ")); return; }
      wiz.step = to; render();
    });
  });
  var qf = $("#wqForm");
  if(qf){
    qf.addEventListener("click", function(ev){
      var mark = ev.target.closest("[data-mark]");
      if(mark){ var p = mark.getAttribute("data-mark").split(":"); wiz.qDraft.correct = +p[1]; render(); return; }
      var add = ev.target.closest("[data-addopt]");
      if(add){ wiz.qDraft.options.push(""); render(); return; }
      var ty = ev.target.closest("[data-qtype] button[data-v]");
      if(ty){
        wiz.qDraft.type = ty.getAttribute("data-v");
        if(wiz.qDraft.type==="mc" && !wiz.qDraft.options) wiz.qDraft.options = ["",""];
        render();
      }
    });
    qf.addEventListener("input", function(ev){
      var el = ev.target; var v;
      if((v=el.getAttribute("data-qtext"))!==null) wiz.qDraft.text = el.value;
      else if((v=el.getAttribute("data-qpts"))!==null) wiz.qDraft.points = +el.value||0;
      else if((v=el.getAttribute("data-qexp"))!==null) wiz.qDraft.expected = el.value;
      else if((v=el.getAttribute("data-qalt"))!==null) wiz.qDraft.alternates = el.value.split("\n").map(function(x){ return x.trim(); }).filter(Boolean);
      else if((v=el.getAttribute("data-qrub"))!==null) wiz.qDraft.rubric = el.value;
      else if((v=el.getAttribute("data-qsamp"))!==null) wiz.qDraft.sampleAnswer = el.value;
      else { var o = el.getAttribute("data-opt"); if(o!==null){ var p2 = o.split(":"); wiz.qDraft.options[+p2[1]] = el.value; } }
    });
  }
  function addDraft(thenNext){
    var q = wiz.qDraft;
    if(!String(q.text||"").trim()){ toast(t("qText")); return false; }
    if(q.type==="mc"){ q.options = (q.options||[]).map(function(o){ return String(o).trim(); }); if(q.options.filter(Boolean).length < 2){ toast(t("mcNeeds")); return false; } }
    if(q.type==="fill" && !String(q.expected||"").trim()){ toast(t("fillNeeds")); return false; }
    if(q.type==="long" && !String(q.rubric||"").trim()){ toast(t("longNeeds")); return false; }
    q.points = +q.points||10;
    wiz.test.questions.push(JSON.parse(JSON.stringify(q)));
    wiz.qDraft = { id:uid(), type:"mc", text:"", points:10, options:["",""], correct:0 };
    if(!thenNext){ toast(t("wizQAdded")); render(); }
    return true;
  }
  var addBtn = $("#wqAddBtn");
  if(addBtn) addBtn.addEventListener("click", function(){ addDraft(false); });
  var bankBtn = $("#wqBankBtn");
  if(bankBtn) bankBtn.addEventListener("click", function(){ wiz.bankOpen = !wiz.bankOpen; render(); });
  $$("#view [data-wizdel]").forEach(function(b){ b.addEventListener("click", function(){ wiz.test.questions.splice(+b.getAttribute("data-wizdel"),1); render(); }); });
  $$("#view [data-wizbank]").forEach(function(b){ b.addEventListener("click", function(){ addToBank(wiz.test.questions[+b.getAttribute("data-wizbank")]); }); });
  $$("#view [data-bankuse]").forEach(function(b){ b.addEventListener("click", function(){ wiz.test.questions.push(bankToQuestion(state.bank[+b.getAttribute("data-bankuse")])); wiz.bankOpen = false; toast(t("wizQAdded")); render(); }); });
  var sv = $("#wzSaveBtn");
  if(sv) sv.addEventListener("click", function(){
    for(var i=0;i<wiz.test.questions.length;i++){
      var q = wiz.test.questions[i];
      if(q.type==="mc"){ q.options = (q.options||[]).map(function(o){ return String(o).trim(); }); if(q.options.filter(Boolean).length < 2){ toast(t("mcNeeds")); return; } if(q.correct===null||q.correct===undefined) q.correct = 0; }
      if(q.type==="fill" && !String(q.expected||"").trim()){ toast(t("fillNeeds")); return; }
      if(q.type==="long" && !String(q.rubric||"").trim()){ toast(t("longNeeds")); return; }
      q.points = +q.points||10;
    }
    if(!wiz.test.questions.length){ toast(t("wizNeedQ")); return; }
    var ex = testById(wiz.test.id);
    if(ex){ Object.assign(ex, wiz.test); } else state.tests.push(wiz.test);
    var savedId = wiz.test.id;
    wiz = null;
    saveLocal(); toast(t("testSaved")); go("test", savedId);
  });
};

AFTER.testDup = function(id){
  var db = $("#dupBtn");
  if(db) db.addEventListener("click", function(){
    var x = testById(id); if(!x) return;
    var c = duplicateTest(x, $("#dupClass").value);
    state.tests.push(c);
    saveLocal(); toast(t("dupDone")); go("test", c.id);
  });
};

AFTER.bank = function(){
  $$("#view [data-bankdel]").forEach(function(b){
    b.addEventListener("click", function(){
      state.bank.splice(+b.getAttribute("data-bankdel"), 1);
      saveLocal(); render();
    });
  });
};

function renderBatchPhotos(){
  var el = $("#batchPhotos"); if(!el) return;
  el.innerHTML = (batchState.photos||[]).map(function(p, i){
    return "<div class='photo'><img src='" + p.dataUrl + "' alt=''><button class='x' data-delbphoto='" + i + "' type='button'>&times;</button><div class='cap'>" + esc(t("pages")) + " " + (i+1) + " · " + dataURLSizeKB(p.dataUrl) + " KB</div></div>";
  }).join("");
  $$("#batchPhotos [data-delbphoto]").forEach(function(b){
    b.addEventListener("click", function(){ batchState.photos.splice(+b.getAttribute("data-delbphoto"),1); renderBatchPhotos(); });
  });
}
function handleBatchFiles(files){
  if(!files || !files.length) return;
  var jobs = Array.prototype.slice.call(files).map(function(f){
    return new Promise(function(res){
      var img = new Image();
      var url = URL.createObjectURL(f);
      img.onload = function(){
        URL.revokeObjectURL(url);
        var max = 1400;
        var w = img.width, h = img.height;
        if(Math.max(w,h) > max){ var sc = max/Math.max(w,h); w = Math.round(w*sc); h = Math.round(h*sc); }
        var c = document.createElement("canvas"); c.width = w; c.height = h;
        var g = c.getContext("2d");
        g.filter = "brightness(1.06) contrast(1.08)";
        g.drawImage(img, 0, 0, w, h);
        res({ dataUrl:c.toDataURL("image/jpeg", 0.85) });
      };
      img.onerror = function(){ URL.revokeObjectURL(url); res(null); };
      img.src = url;
    });
  });
  Promise.all(jobs).then(function(out){
    out.forEach(function(p){ if(p) batchState.photos.push(p); });
    renderBatchPhotos();
  });
}
AFTER.batch = function(testId){
  var x = testById(batchState ? batchState.testId : testId); if(!x) return;
  var cls = classById(x.classId);
  var students = cls ? cls.students : [];
  var drop = $("#batchDrop");
  if(drop) drop.addEventListener("click", function(){ var fp = $("#filePick"); fp.value = ""; fp.click(); });
  $("#filePick").addEventListener("change", function(ev){ handleBatchFiles(ev.target.files); });
  renderBatchPhotos();
  var next = $("#batchNext");
  if(next) next.addEventListener("click", function(){
    var stu = students[batchState.idx];
    if(stu && batchState.photos.length){ saveBatchSubmission(x, stu.id, batchState.photos); batchState.done.push(stu.id); }
    batchState.photos = []; batchState.idx++; render();
  });
  var skip = $("#batchSkip");
  if(skip) skip.addEventListener("click", function(){ batchState.photos = []; batchState.idx++; render(); });
  var fin = $("#batchFinish");
  if(fin) fin.addEventListener("click", function(){
    var stu = students[batchState.idx];
    if(stu && batchState.photos.length){ saveBatchSubmission(x, stu.id, batchState.photos); batchState.done.push(stu.id); }
    batchState.photos = []; batchState.idx = students.length; render();
  });
  var ga = $("#batchGradeAll");
  if(ga) ga.addEventListener("click", function(){
    ga.disabled = true; ga.textContent = t("grading") + "...";
    var pending = subsForTest(x.id).filter(function(s){ return s.status==="pending"; });
    var i = 0;
    function nextOne(){
      if(i >= pending.length){ go("test", x.id); return; }
      gradeSubmission(x, pending[i]).then(function(){ i++; nextOne(); }).catch(function(e){
        var st = $("#batchStatus"); if(st) st.textContent = e.message;
        ga.disabled = false; ga.textContent = t("batchGradeAll");
        if(i > 0) saveLocal();
      });
    }
    nextOne();
  });
};

AFTER.capture = function(testId){
  capState = JSON.parse($("#capData").textContent);
  var testSel = $("#capTest"), stuSel = $("#capStudent");
  testSel.addEventListener("change", function(){ go("capture", testSel.value); });
  $("#dropZone").addEventListener("click", function(){
    var fp = $("#filePick"); fp.value = ""; fp.click();
  });
  $("#filePick").addEventListener("change", function(ev){
    handleFiles(ev.target.files);
  });
  $("#gradeBtn").addEventListener("click", function(){
    runCaptureGrading();
  });
  var bb = $("#capBatchBtn");
  if(bb) bb.addEventListener("click", function(){ go("batch", $("#capTest").value); });
  $$("#view [data-sample]").forEach(function(b){
    b.addEventListener("click", function(){
      var test = testById($("#capTest").value), stu = studentById(b.getAttribute("data-sample"));
      if(!test || !stu) return;
      b.disabled = true;
      sampleSheetFor(test, stu).then(function(u){
        capState.photos.push({ dataUrl:u, sample:true }); stuSel.value = stu.id; b.disabled = false; renderCapPhotos();
      });
    });
  });
  renderCapPhotos();
};
function renderCapPhotos(){
  var el = $("#capPhotos"); if(!el) return;
  el.innerHTML = (capState.photos||[]).map(function(p, i){
    return "<div class='photo'><img src='" + p.dataUrl + "' alt=''><button class='x' data-delphoto='" + i + "' type='button'>&times;</button><div class='cap'>" + esc(t("pages")) + " " + (i+1) + " · " + dataURLSizeKB(p.dataUrl) + " KB</div></div>";
  }).join("");
  $$("#capPhotos [data-delphoto]").forEach(function(b){
    b.addEventListener("click", function(){ capState.photos.splice(+b.getAttribute("data-delphoto"),1); renderCapPhotos(); });
  });
  var st = $("#capStatus");
  if(st) st.textContent = (capState.photos||[]).length ? (capState.photos.length + " " + t("pages")) : "";
  var dh = $("#demoHint"); if(dh && route.name==="capture") dh.textContent = t((capState.photos||[]).length ? "hintCap1" : "hintCap0");
}
function handleFiles(files){
  if(!files || !files.length) return;
  var jobs = Array.prototype.slice.call(files).map(function(f){
    return new Promise(function(res){
      var img = new Image();
      var url = URL.createObjectURL(f);
      img.onload = function(){
        URL.revokeObjectURL(url);
        var max = 1400;
        var w = img.width, h = img.height;
        if(Math.max(w,h) > max){ var s = max/Math.max(w,h); w = Math.round(w*s); h = Math.round(h*s); }
        var c = document.createElement("canvas"); c.width = w; c.height = h;
        var g = c.getContext("2d");
        g.filter = "brightness(1.06) contrast(1.08)";
        g.drawImage(img, 0, 0, w, h);
        res({ dataUrl:c.toDataURL("image/jpeg", 0.85) });
      };
      img.onerror = function(){ URL.revokeObjectURL(url); res(null); };
      img.src = url;
    });
  });
  Promise.all(jobs).then(function(out){
    out.forEach(function(p){ if(p) capState.photos.push(p); });
    renderCapPhotos();
  });
}
function runCaptureGrading(){
  var test = testById($("#capTest").value);
  var stuId = $("#capStudent").value;
  if(!test || !stuId){ toast(t("needClass")); return; }
  if(!capState.photos.length){ toast(t("noPhotos")); return; }
  var btn = $("#gradeBtn"); btn.disabled = true; btn.textContent = t("grading") + "...";
  var sub = state.submissions.find(function(s){ return s.testId===test.id && s.studentId===stuId; });
  if(!sub){
    sub = { id:uid(), testId:test.id, studentId:stuId, demo:false, pages:[], status:"pending", results:null, total:null, created:todayISO() };
    state.submissions.push(sub);
  }
  sub.pages = capState.photos.slice();
  sub.status = "pending";
  saveLocal();
  gradeSubmission(test, sub).then(function(){
    saveLocal();
    go("review", sub.id);
  }).catch(function(e){
    btn.disabled = false; btn.textContent = t("gradeNow");
    var st = $("#capStatus"); if(st) st.textContent = e.message;
    toast(e.message);
  });
}

AFTER.review = function(subId){
  $$("#view [data-pts]").forEach(function(inp){
    inp.addEventListener("change", function(){
      var sub = state.submissions.find(function(s){ return s.id===subId; });
      var r = sub.results[+inp.getAttribute("data-pts")];
      var q = testById(sub.testId).questions.find(function(y){ return y.id===r.qId; });
      r.awarded = clamp(+inp.value||0, 0, +q.points||0);
      sub.total = subTotal(sub);
      saveLocal(); render();
    });
  });
  $$("#view [data-unflag]").forEach(function(b){
    b.addEventListener("click", function(){
      var sub = state.submissions.find(function(s){ return s.id===subId; });
      sub.results[+b.getAttribute("data-unflag")].flagged = false;
      if(!sub.results.some(function(r){ return r.flagged; })) sub.status = "reviewed";
      saveLocal(); render();
    });
  });
  $$("#view [data-accept]").forEach(function(b){
    b.addEventListener("click", function(){
      var sub = state.submissions.find(function(s){ return s.id===subId; });
      var x = testById(sub.testId);
      var r = sub.results[+b.getAttribute("data-accept")];
      var q = x.questions.find(function(y){ return y.id===r.qId; });
      if(!q) return;
      q.alternates = q.alternates||[];
      if(r.read && q.alternates.indexOf(r.read)===-1) q.alternates.push(r.read);
      r.awarded = +q.points||0; r.flagged = false;
      if(!sub.results.some(function(z){ return z.flagged; })) sub.status = "reviewed";
      sub.total = subTotal(sub);
      saveLocal(); toast(t("spellingAccepted")); render();
    });
  });
};

AFTER.settings = function(){
  segBind("uiLangSeg", function(v){ state.settings.uiLang = v; saveLocal(); render(); });
  segBind("scaleSeg", function(v){
    state.settings.scale = v; saveLocal();
    var lb = $("#letterBox"); if(lb) lb.classList.toggle("hidden", v!=="letter");
  });
  segBind("provSeg", function(v){ state.settings.apiProvider = v; saveLocal(); });
  $$("#view [data-letter]").forEach(function(inp){
    inp.addEventListener("change", function(){ state.settings[inp.getAttribute("data-letter")] = +inp.value||0; saveLocal(); });
  });
  $("#partialChk").addEventListener("change", function(ev){ state.settings.partialCredit = ev.target.checked; saveLocal(); });
  $("#passIn").addEventListener("change", function(ev){ state.settings.passMark = +ev.target.value||60; saveLocal(); });
  $("#saveSetBtn").addEventListener("click", function(){
    state.settings.apiKey = $("#apiKeyIn").value.trim();
    saveLocal(); toast(state.settings.apiKey ? t("keySaved") : t("settingsSaved"));
  });
  $("#testKeyBtn").addEventListener("click", function(){
    var key = $("#apiKeyIn").value.trim(), msg = $("#keyTestMsg");
    if(!key){ msg.textContent = t("keyEmpty"); return; }
    msg.textContent = t("keyTesting");
    var openai = state.settings.apiProvider === "openai";
    var req = openai
      ? fetch("https://api.openai.com/v1/models", { headers:{ "authorization":"Bearer " + key } })
      : fetch("https://api.anthropic.com/v1/models", { headers:{ "x-api-key":key, "anthropic-version":"2023-06-01", "anthropic-dangerous-direct-browser-access":"true" } });
    req.then(function(r){ msg.textContent = r.ok ? t("keyOk") : friendlyAIError(r.status); })
       .catch(function(){ msg.textContent = (state.settings.uiLang==="en") ? "Could not reach the provider. Check the internet." : "אין חיבור לספק. בדקו את האינטרנט."; });
  });
  $("#restoreDemoBtn").addEventListener("click", function(){ restoreDemo(); toast(t("demoTest")); go("home"); });
  $("#clearDemoBtn").addEventListener("click", function(){ clearDemo(); toast(t("demoTest")); go("home"); });
};

AFTER.account = function(){
  var si = $("#signInBtn"), su = $("#signUpBtn"), gg = $("#googleBtn");
  function authErr(m){ var e = $("#authErr"); if(e) e.textContent = m; }
  function creds(){ return { email:$("#authEmail").value.trim(), pw:$("#authPw").value }; }
  if(si) si.addEventListener("click", function(){
    var c = creds();
    signInEmail(c.email, c.pw, false).then(function(){ render(); }).catch(function(e){ authErr(friendlyAuthError(e)); });
  });
  if(su) su.addEventListener("click", function(){
    var c = creds();
    signInEmail(c.email, c.pw, true).then(function(){ render(); }).catch(function(e){ authErr(friendlyAuthError(e)); });
  });
  if(gg) gg.addEventListener("click", function(){
    signInGoogle().then(function(){ render(); }).catch(function(e){ authErr(friendlyAuthError(e)); });
  });
  var sp = $("#saveProfBtn");
  if(sp) sp.addEventListener("click", function(){
    state.teacher.name = $("#profName").value.trim();
    state.teacher.school = $("#profSchool").value.trim();
    saveLocal(); toast(t("settingsSaved"));
  });
  var so = $("#signOutBtn");
  if(so) so.addEventListener("click", function(){ signOut(); });
  var wb = $("#wipeBtn");
  if(wb) wb.addEventListener("click", function(){
    askConfirm(t("confirmDelete"), t("delWord"), true).then(function(ok){ if(!ok) return;
    var uk = state.settings.apiKey; localStorage.removeItem(LS_KEY); photoClear();
    state = blankState(); state.settings.apiKey = uk; seedDemo(); saveLocal(); go("home"); });
  });
};

/* ---------------- CSV export ---------------- */
function exportCSV(testId){
  var x = testById(testId); if(!x) return;
  var total = testTotalPoints(x);
  var he = (state.settings.uiLang||"he")==="he";
  var rows = [he ? ["תלמיד","סך הכל","מתוך","ציון","סטטוס"] : ["Student","Total","Out of","Grade","Status"]];
  var stName = { pending:(he?"עוד לא נבדק":"Not graded"), graded:(he?"נבדק":"Graded"), reviewed:(he?"נבדק וסוקר":"Reviewed") };
  subsForTest(testId).forEach(function(s){
    var stu = studentById(s.studentId);
    var tot = subTotal(s);
    rows.push([ stu?stu.name:"", tot===null?"":tot, total, tot===null?"":gradeValue(tot,total), stName[s.status]||s.status ]);
  });
  var csv = rows.map(function(r){ return r.map(function(c){ var v = String(c); if(/^[=+\-@]/.test(v) && isNaN(+v)) v = "'" + v; return '"' + v.replace(/"/g,'""') + '"'; }).join(","); }).join("\n");
  var blob = new Blob(["\ufeff" + csv], { type:"text/csv;charset=utf-8" });
  var a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = (x.title||"test").replace(/[^\w\-\u0590-\u05FF]+/g,"_") + "-results.csv";
  document.body.appendChild(a); a.click(); a.remove();
}

/* ---------------- demo page images on demand ---------------- */
function ensureDemoImages(){
  state.submissions.forEach(function(s){
    if(s.demo && (!s.pages || !s.pages.length)){
      try{ s.pages = [{ dataUrl: demoPageImage(s) }]; }catch(e){}
      var test = testById(s.testId), stu = studentById(s.studentId);
      if(test && stu && s.demoAnswers) sampleSheetFor(test, stu).then(function(u){
        if(DEMO && s.pages && s.pages[0]){ s.pages[0].dataUrl = u; if(route && (route.name==="review"||route.name==="test")) render(); }
      }).catch(function(){});
    }
  });
}

/* ---------------- self test ---------------- */
function runSelfTest(){
  var out = [];
  function check(name, ok, info){ out.push((ok?"PASS":"FAIL") + "  " + name + (info!==undefined ? "  (" + info + ")" : "")); }
  try{
    var save = JSON.parse(JSON.stringify(state));
    /* math */
    state.settings.scale = "points"; state.settings.rounding = "whole";
    check("total points", testTotalPoints(testById("demo-test"))===60, "got " + testTotalPoints(testById("demo-test")));
    state.settings.scale = "percent";
    check("percent grade", gradeValue(45,60)==="75%", gradeValue(45,60));
    state.settings.scale = "letter";
    check("letter A", letterFor(95)==="A");
    check("letter F", letterFor(40)==="F");
    state.settings.scale = "points";
    check("pass mark", passed(45,60)===true && passed(30,60)===false);
    check("parseGradeJSON", (function(){ var a = parseGradeJSON('note {"answers":[{"q":1,"read":"אור","awarded":10,"confidence":"high","note":"ok"}]} tail'); return a[0].awarded===10; })());
    /* spelling tolerance */
    check("matchFill exact", matchFill("אור", {expected:"אור", alternates:[]})===true);
    check("matchFill malei/chaser", matchFill("קידוש", {expected:"קדוש", alternates:[]})===true);
    check("matchFill alef/ayin", matchFill("עיר", {expected:"איר", alternates:[]})===true);
    check("matchFill final letter", matchFill("מלכ", {expected:"מלך", alternates:[]})===true);
    check("matchFill niqqud", matchFill("אֹור", {expected:"אור", alternates:[]})===true);
    check("matchFill wrong", matchFill("חושך", {expected:"אור", alternates:[]})===false);
    check("matchFill english", matchFill("Light", {expected:"light", alternates:[]})===true);
    /* duplicate + bank (pure) */
    check("duplicateTest", (function(){ var c = duplicateTest(testById("demo-test"), "demo-class"); return c.id!=="demo-test" && c.questions.length===5 && c.questions[0].id!=="dq1" && c.title===testById("demo-test").title && c.demo===false; })());
    check("bank add/remove", (function(){
      var n = state.bank.length;
      addToBank({type:"fill", text:"q?", points:5, expected:"אור", alternates:[]});
      var ok = state.bank.length===n+1 && bankToQuestion(state.bank[state.bank.length-1]).expected==="אור";
      state.bank.pop(); saveLocal();
      return ok && state.bank.length===n;
    })());
    check("home has steps", VIEWS.home().indexOf("steps")!==-1 && VIEWS.home().indexOf("btn-big")!==-1);
    check("home v2 layout", VIEWS.home().indexOf("democard")!==-1 && VIEWS.home().indexOf("menurow")===-1 && VIEWS.home().indexOf("keynote")!==-1);
    check("wizard renders", VIEWS.testEdit("new").indexOf("wzTitle")!==-1);
    check("wizard stepbar", VIEWS.testEdit("new").indexOf("stepbar")!==-1);
    check("batch renders", VIEWS.batch("demo-test").indexOf("batchDrop")!==-1);
    check("print test renders", VIEWS.printTest("demo-test").indexOf("printsheet")!==-1);
    check("student page renders", VIEWS.student("demo-s1").indexOf("מוישי")!==-1);
    /* demo grading flow on a clone */
    var test = testById("demo-test");
    var sub = JSON.parse(JSON.stringify(state.submissions.find(function(s){ return s.id==="demo-sub-demo-s1"; })));
    demoGrade(test, sub).then(function(a){
      applyGradeAnswers(test, sub, a);
      check("demo s1 total", subTotal(sub)===60, "got " + subTotal(sub));
      var sub2 = JSON.parse(JSON.stringify(state.submissions.find(function(s){ return s.id==="demo-sub-demo-s2"; })));
      return demoGrade(test, sub2).then(function(a2){
        applyGradeAnswers(test, sub2, a2);
        check("demo s2 total", subTotal(sub2)===30, "got " + subTotal(sub2));
        check("demo s2 flagged", sub2.results.filter(function(r){ return r.flagged; }).length===1, "flagged " + sub2.results.filter(function(r){ return r.flagged; }).length);
        check("review edit row only flagged", (function(){
          var idx = state.submissions.findIndex(function(s){ return s.id===sub2.id; });
          var orig = state.submissions[idx];
          state.submissions[idx] = sub2;
          var html = VIEWS.review(sub2.id);
          state.submissions[idx] = orig;
          var rows = (html.match(/editrow/g)||[]).length;
          return rows===1 && html.indexOf("status")!==-1 && html.indexOf("scorebar")!==-1;
        })());
        var sub3 = JSON.parse(JSON.stringify(state.submissions.find(function(s){ return s.id==="demo-sub-demo-s3"; })));
        return demoGrade(test, sub3).then(function(a3){
          applyGradeAnswers(test, sub3, a3);
          check("demo s3 total", subTotal(sub3)===50, "got " + subTotal(sub3));
          var subA = JSON.parse(JSON.stringify(state.submissions.find(function(s){ return s.id==="demo-sub-demo-s1"; })));
          var subB = JSON.parse(JSON.stringify(state.submissions.find(function(s){ return s.id==="demo-sub-demo-s2"; })));
          return demoGrade(test, subA).then(function(aA){
            applyGradeAnswers(test, subA, aA);
            return demoGrade(test, subB).then(function(aB){
              applyGradeAnswers(test, subB, aB);
              var keepSubs = state.submissions;
              state.submissions = [subA, subB];
              var p1 = studentProgress("demo-s1");
              check("progress s1", p1.rows.length===1 && Math.round(p1.avg)===100, "avg " + p1.avg);
              var p2 = studentProgress("demo-s2");
              check("progress s2", p2.rows.length===1 && Math.round(p2.avg)===50, "avg " + p2.avg);
              state.submissions = keepSubs;
              var st = classStats(test);
              check("classStats count before save", st.count===0, "graded subs in live state: " + st.count);
              finish();
            });
          });
        });
      });
    }).catch(function(e){ check("demo grading", false, e.message); finish(); });
    state = save;
    function finish(){
      var rtl = document.documentElement.dir === "rtl";
      check("RTL applied", rtl, "dir=" + document.documentElement.dir);
      check("feedback doc", (function(){
        var F = { serverTimestamp:function(){ return "TS"; } };
        var d = window.__tgfbTest.buildDoc(F, "hello");
        return d.text === "[Test Grader] hello" && d.createdAt === "TS" && d.name === "";
      })());
      check("feedback sheet opens", (function(){
        window.__tgfbTest.open();
        var open = !document.getElementById("fbSheet").classList.contains("hidden");
        window.__tgfbTest.close();
        return open && document.getElementById("fbSheet").classList.contains("hidden");
      })());
      check("demo images render", (function(){ try{ var d = demoPageImage(state.submissions[0]); return d.indexOf("data:image/jpeg")===0; }catch(e){ return false; } })());
      check("stats visit once", (function(){
        try{ sessionStorage.removeItem("tgStatsVisit"); }catch(e){}
        countVisit();
        var flagged = false;
        try{ flagged = sessionStorage.getItem("tgStatsVisit") === "1"; }catch(e){}
        countVisit();
        return flagged;
      })());
      check("AI fill re-check gives full points on spelling match", (function(){
        var tq = { id:"tq", type:"fill", points:10, expected:"ביום הרביעי", alternates:[] };
        var tt = { id:"tt", questions:[tq] }, sb = {};
        applyGradeAnswers(tt, sb, [{ q:1, read:"ביום הרבעי", awarded:0, confidence:"high", note:"x" }]);
        return sb.results[0].awarded === 10;
      })());
      check("AI answers matched by question number", (function(){
        var tt = { id:"tt", questions:[{ id:"a", type:"mc", points:5, options:["x","y"], correct:0 },{ id:"b", type:"mc", points:5, options:["x","y"], correct:0 }] }, sb = {};
        applyGradeAnswers(tt, sb, [{ q:2, read:"x", awarded:5, confidence:"high" },{ q:1, read:"y", awarded:0, confidence:"high" }]);
        return sb.results[0].awarded === 0 && sb.results[1].awarded === 5;
      })());
      check("merge keeps local and cloud work", (function(){
        var L = blankState(); L.updated = 2000; L.tests=[{id:"t1",title:"mine"}]; L.classes=[{id:"c1",students:[]}]; L.submissions=[{id:"s1",pages:[{dataUrl:"x"}]}]; L.settings.apiKey="K";
        var C = blankState(); C.updated = 1000; C.tests=[{id:"t2",title:"cloud"},{id:"t1",title:"old"}]; C.submissions=[{id:"s1",pages:[]}];
        var M = mergeStates(L, C);
        return M.tests.length===2 && M.tests.find(function(x){return x.id==="t1";}).title==="mine" && M.classes.length===1 && M.submissions[0].pages.length===1 && M.settings.apiKey==="K";
      })());
      check("merge: newer cloud wins same id, nothing dropped", (function(){
        var L = blankState(); L.updated = 1000; L.tests=[{id:"t1",title:"old"}];
        var C = blankState(); C.updated = 2000; C.tests=[{id:"t1",title:"new"}];
        var M = mergeStates(L, C); return M.tests.length===1 && M.tests[0].title==="new";
      })());
      check("demo mode is isolated from real data", (function(){
        var realTests = state.tests.length, realKey = JSON.stringify(state.tests);
        enterDemo(false);
        state.tests.push({id:"dx", title:"demo only", classId:"demo-class", questions:[]});
        var inDemo = state.tests.length;
        var wasDemo = DEMO;
        DEMO = false; state = REAL; REAL = null;   /* leave demo without cloud/localStorage side effects */
        return wasDemo && inDemo === realTests + 1 && state.tests.length === realTests && JSON.stringify(state.tests) === realKey;
      })());
      check("stats bump safe offline", (function(){ try{ bumpStats("visits"); bumpStats("accounts"); return true; }catch(e){ return false; } })());
      var pre = document.createElement("pre");
      pre.className = "selftest";
      pre.textContent = "SELF TEST\n" + out.join("\n") + "\n" + (out.some(function(l){ return l.indexOf("FAIL")===0; }) ? "RESULT: FAIL" : "RESULT: ALL PASS");
      var v = $("#view");
      v.innerHTML = "<h1>Self test</h1>";
      v.appendChild(pre);
    }
  }catch(e){
    out.push("FAIL  harness: " + e.message);
    var pre = document.createElement("pre"); pre.className = "selftest";
    pre.textContent = "SELF TEST\n" + out.join("\n") + "\nRESULT: FAIL";
    $("#view").innerHTML = "<h1>Self test</h1>"; $("#view").appendChild(pre);
  }
}

/* ---------------- boot ---------------- */
function boot(){
  loadLocal();
  var lm = location.search.match(/[?&]lang=(en|he)/);
  if(lm) state.settings.uiLang = lm[1];
  ensureDemoImages();
  saveLocal();
  try{ if(localStorage.getItem("tgDemoOn")==="1" && location.search.indexOf("selftest=1")===-1) enterDemo(false); }catch(e){}
  parseHash();
  $("#langBtn").addEventListener("click", function(){
    state.settings.uiLang = isRTL() ? "en" : "he";
    saveLocal(); render();
  });
  $("#fbClose").addEventListener("click", closeFeedback);
  $("#fbSend").addEventListener("click", sendFeedback);
  $("#fbSheet").addEventListener("click", function(ev){ if(ev.target.id==="fbSheet") closeFeedback(); });
  document.addEventListener("keydown", function(ev){ if(ev.key==="Escape" && !$("#fbSheet").classList.contains("hidden")) closeFeedback(); });
  $("#menuBtn").addEventListener("click", function(){
    var p = $("#menuPanel");
    if(p){ p.remove(); return; }
    p = document.createElement("div");
    p.id = "menuPanel";
    p.style.cssText = "position:fixed;top:64px;inset-inline-end:16px;z-index:60;background:#fdfcf8;border:1px solid #c9c2b2;border-radius:0;padding:6px;min-width:200px";
    [["tests",t("myTests")],["classes",t("myClasses")],["bank",t("bankTitle")],["settings",t("settings")],["account",t("account")],["feedback",t("feedback")]].forEach(function(it){
      var b = document.createElement("button");
      b.textContent = it[1];
      b.style.cssText = "display:block;width:100%;text-align:start;background:none;border:none;padding:11px 12px;font:inherit;font-size:16px;color:#26221e;cursor:pointer";
      b.addEventListener("click", function(){ p.remove(); if(it[0]==="feedback"){ openFeedback(); } else { go(it[0]); } });
      p.appendChild(b);
    });
    document.body.appendChild(p);
    setTimeout(function(){ document.addEventListener("click", function h(ev){ if(p && !p.contains(ev.target) && ev.target.id!=="menuBtn"){ p.remove(); document.removeEventListener("click", h); } }); }, 0);
  });
  document.addEventListener("click", function(ev){
    var b = ev.target.closest("[data-go]");
    if(b && b.tagName !== "BUTTON"){ /* menu rows are buttons already bound */ }
  });
  if(location.search.indexOf("selftest=1") !== -1){ render(); runSelfTest(); return; }
  if(location.search.indexOf("demograde=1") !== -1){
    var t0 = testById("demo-test");
    var jobs = state.submissions.filter(function(s){ return s.demo && s.status==="pending"; }).map(function(s){ return gradeSubmission(t0, s); });
    Promise.all(jobs).then(function(){ saveLocal(); fbInit(); render(); });
    render();
    return;
  }
  if(location.search.indexOf("tgtest=1") !== -1){ window.__tg = { FB:FB, getState:function(){ return state; }, setState:function(x){ state = x; }, pullCloud:pullCloud, enterDemo:enterDemo, exitDemo:exitDemo, isDemo:function(){ return DEMO; }, getReal:function(){ return REAL; }, render:render, askConfirm:askConfirm, signOutLocal:function(){ FB.user = null; } }; }
  fbInit();
  render();
  hydratePhotos().then(function(){ if(route.name==="review"||route.name==="report") render(); gcPhotos(); });
}
document.addEventListener("DOMContentLoaded", boot);
})();
