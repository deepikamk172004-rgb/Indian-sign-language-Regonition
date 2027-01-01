/**
 * Hermes 3D Sign Studio — Master Web Application Controller
 * Connects PeachWeb UI, Threlte 3D, Theatre.js, Spline, and MediaPipe
 */

import { ThrelteScene } from './threlte_scene.js';
import { TheatreController } from './theatre_controller.js';
import { SplineViewer } from './spline_viewer.js';
import { GestureDetector } from './gesture_detector.js';

// Comprehensive 42 Sign Dictionary across 8 Indian Languages
export const SIGN_DICTIONARY = {
  "HELLO": { en: "Hello! Welcome.", Hindi: "नमस्ते! आपका हार्दिक स्वागत है।", Tamil: "வணக்கம்! உங்களை அன்புடன் வரவேற்கிறேன்.", Telugu: "నమస్కారం! మీకు హృదయపూర్వక స్వాగతం.", Kannada: "ನಮಸ್ಕಾರ! ನಿಮಗೆ ಸುಸ್ವಾಗತ.", Bengali: "নমস্কার! স্বাগতম।", Marathi: "नमस्कार! स्वागत आहे.", Gujarati: "નમસ્તે! સ્વાગત છે.", Malayalam: "നമസ്കാരം! സ്വാഗതം." },
  "PLEASE": { en: "Please.", Hindi: "कृपया।", Tamil: "தயவுசெய்து।", Telugu: "దయచేసి।", Kannada: "ದಯವಿಟ್ಟು।", Bengali: "অনুগ্রহ করে।", Marathi: "कृपया.", Gujarati: "કૃપા કરીને.", Malayalam: "ദയവായി." },
  "YES": { en: "Yes.", Hindi: "हाँ।", Tamil: "ஆம்।", Telugu: "అవును।", Kannada: "ಹೌದು।", Bengali: "হ্যাঁ।", Marathi: "होय।", Gujarati: "હા.", Malayalam: "അതെ." },
  "NO": { en: "No.", Hindi: "नहीं।", Tamil: "இல்லை।", Telugu: "లేదు।", Kannada: "ಇಲ್ಲ।", Bengali: "না।", Marathi: "नाही।", Gujarati: "ના.", Malayalam: "അല്ല." },
  "GOOD": { en: "Good / fine.", Hindi: "अच्छा / ठीक है।", Tamil: "நல்லது / சரி.", Telugu: "చాలా不错 / సరే.", Kannada: "ಒಳ್ಳೆಯದು / ಸರಿ.", Bengali: "ভালো / ঠিক আছে।", Marathi: "चांगले / ठीक आहे.", Gujarati: "સારું / સારું." , Malayalam: "നന്നായി / ശരി." },
  "NAME": { en: "My name is...", Hindi: "मेरा नाम है...", Tamil: "என் பெயர்...", Telugu: "నా పేరు...", Kannada: "ನನ್ನ ಹೆಸರು...", Bengali: "আমার নাম...", Marathi: "माझं नाव...", Gujarati: "મારું નામ...", Malayalam: "എന്റെ പേര്..." },
  "HOW_ARE_YOU": { en: "How are you?", Hindi: "आप कैसे हैं?", Tamil: "நீங்கள் எப்படி இருக்கிறீர்கள்?", Telugu: "మీరు ఎలా ఉన్నారు?", Kannada: "ನೀವು ಹೇಗಿದ್ದೀರಿ?", Bengali: "আপনি কেমন আছেন?", Marathi: "तूम्ही कसे आहात?", Gujarati: "તમે કેવી રીતે છો?", Malayalam: "നിങ്ങൾ എങ്ങനെയున్నారు?" },
  "HOME": { en: "Home / house.", Hindi: "घर।", Tamil: "வீடு.", Telugu: "ఇల్లు.", Kannada: "ಮನೆ.", Bengali: "বাড়ি.", Marathi: "घर.", Gujarati: "ઘર.", Malayalam: "വീട്." },
  "SCHOOL": { en: "School.", Hindi: "स्कूल।", Tamil: "பள்ளி.", Telugu: "పాఠశాల.", Kannada: "ಪಾಠಶಾಲೆ.", Bengali: "বিদ্যালয়.", Marathi: "शाळा.", Gujarati: "વિદ્યાલય.", Malayalam: "പള്ളിയ or സ്കൂൾ." },
  "FAMILY": { en: "Family.", Hindi: "परिवार।", Tamil: "குடும்பம்.", Telugu: "కుటుంబం.", Kannada: "ಕುಟುಂಬ.", Bengali: "পরিবার.", Marathi: "कुटुंब.", Gujarati: "પરિવાર.", Malayalam: "കുടുംബം." },
  "HAPPY": { en: "Happy.", Hindi: "खुश।", Tamil: "மகிழ்ச்சியாக.", Telugu: "సంతోషంగా.", Kannada: "ಸಂತೋಷದಿಂದ.", Bengali: "খুশি.", Marathi: "आनंदी.", Gujarati: "ખુશી.", Malayalam: "സന്തോഷം." },
  "SAD": { en: "Sad / upset.", Hindi: "दुखी / उदास।", Tamil: "சோகமாக / மனவேதனை.", Telugu: "చింతగా / బాధగా.", Kannada: "ದುಃಖಿತ / ವ್ಯಥಿತ.", Bengali: "দু:খী / বিষণ্ণ.", Marathi: "दुःखी / उदास.", Gujarati: "દુ:ખી / ઉદાસ.", Malayalam: "സങ്കടം." },
  "SICK": { en: "I am sick / unwell.", Hindi: "मैं बीमार हूँ।", Tamil: "நான் நோய்வாய்ப்பட்டுள்ளேன்.", Telugu: "నేను అనారోగ్యంగా ఉన్నాను.", Kannada: "ನನಗೆ ಅನಾರೋಗ್ಯವಾಗಿದೆ.", Bengali: "আমি অসুস্থ.", Marathi: "मला आजार आहे.", Gujarati: "હું બીमार છું.", Malayalam: "ഞാന്‍ അസ്വസ്ഥനാണ്." },
  "ANGRY": { en: "Angry.", Hindi: "क्रोधित।", Tamil: "கோபமாக.", Telugu: "కోపంగా.", Kannada: "ಕೃಪೆ ಮಾಡದೆ?", Bengali: "রাগী.", Marathi: "रागावलेले.", Gujarati: "ક્રોધિત.", Malayalam: "ക്രോധം." },
  "FRIEND": { en: "Friend / companion.", Hindi: "दोस्त / साथी।", Tamil: "மित्रன் / தோழன்.", Telugu: "స్నేహితుడు.", Kannada: "ಸ್ನೇಹಿತ.", Bengali: "বন্ধু.", Marathi: "मित्र.", Gujarati: "મિત્ર.", Malayalam: "സുഹൃത്ത്." },
  "REST": { en: "Need rest / sleep.", Hindi: "विश्राम / नींद चाहिए।", Tamil: "ஓய்வு / தூக்கம் தேவை.", Telugu: "విశ్రాంతి / నిద్ర కావాలి.", Kannada: "ಮಲ್ಮಲ / ನಿದ್ರೆ ಬೇಕು.", Bengali: "বিশ্রাম / ঘুম দরকার.", Marathi: "विश्रांती / झोप हवी.", Gujarati: "આરામ / નિંદ્રાની જરૂર.", Malayalam: "അവസാനം / ഉറക്കം വേണം." },
  "TOILET": { en: "Toilet / washroom.", Hindi: "शौचालय / बाथरूम।", Tamil: "கழிவறை.", Telugu: "షవర్/టాయిలెట్.", Kannada: "ಒಳಗೀತೆ / ಟಾಯ್ಲೆಟ್.", Bengali: "টয়লেট / ওয়াসরুম.", Marathi: "शौचालय.", Gujarati: "ટોઇલેટ.", Malayalam: "ടോയ്ലറ്റ് / ശൗചാലയം." },
  "WHERE": { en: "Where is it?", Hindi: "यह कहाँ है?", Tamil: "இது எங்கே?", Telugu: "ఇది ఎక్కడ ఉందు?", Kannada: "ಇದು ಎಲ್ಲಿ?", Bengali: "এটা কোথায়?", Marathi: "हे कुठे आहे?", Gujarati: "આ ક્યાં છે?", Malayalam: "ഇത് എവിടെ?" },
  "WHEN": { en: "When?", Hindi: "कब?", Tamil: "எப்போது?", Telugu: "ఎప్పుడు?", Kannada: "ಯಾವಾಗ?", Bengali: "কখন?", Marathi: "केव्हा?", Gujarati: "ક્યારે?", Malayalam: "എപ്പോഴാണ്?" },
  "WHY": { en: "Why?", Hindi: "क्यों?", Tamil: "ஏன்?", Telugu: "ఎందుకు?", Kannada: "ಏಕೆ?", Bengali: "কেন?", Marathi: "का?", Gujarati: "શા માટે?", Malayalam: "എന്തിനാണ്?" },
  "WHAT": { en: "What?", Hindi: "क्या?", Tamil: "என்ன?", Telugu: "ఏమిటి?", Kannada: "ಏನು?", Bengali: "কি?", Marathi: "काय?", Gujarati: "શું?", Malayalam: "എന്ത്?" },
  "MAYBE": { en: "Maybe / uncertain.", Hindi: "शायद / अनिश्चित।", Tamil: "ஒருவேளை / உறுதியாக தெரியவில்லை.", Telugu: "బహుశా / అనిశ్చితం.", Kannada: "ಬಹುಶಃ / ಅನಿಶ್ಚಿತ.", Bengali: "হয়তো / অনিশ্চিত.", Marathi: "कदाचित / अनिश्चित.", Gujarati: "હોય શકે / અનિશ્ચિત.", Malayalam: "തീർച്ചയായില്ല / പക്ഷെ." },
  "WE": { en: "We / us.", Hindi: "हम / हम लोग।", Tamil: "நாங்கள்.", Telugu: "మేము.", Kannada: "ನಾವು.", Bengali: "আমরা.", Marathi: "आम्ही.", Gujarati: "અમે.", Malayalam: "ഞങ്ങൾ." },
  "THEY": { en: "They / them.", Hindi: "वे / उनको।", Tamil: "அவர்கள்.", Telugu: "వారు.", Kannada: "ಅವರು.", Bengali: "তারা.", Marathi: "ते.", Gujarati: "તેઓ.", Malayalam: "അവർ." },
  "WALK": { en: "Walk / move ahead.", Hindi: "चलना / आगे बढ़ना।", Tamil: "நடக்கவும்.", Telugu: "నడవండి.", Kannada: "ನಡೆಯಿರಿ.", Bengali: "হেঁটে যান.", Marathi: "पुढे चालणे.", Gujarati: "ચાલવું.", Malayalam: "നടക്കൂ." },
  "RUN": { en: "Run / hurry.", Hindi: "दौड़ना / जल्दी करना।", Tamil: "ஓடுங்கள்.", Telugu: "వేగంగా వెళ్లండి.", Kannada: "ಅದ速 ಓಡಿ.", Bengali: "দৌড়ান.", Marathi: "धावणे.", Gujarati: "દોડવું.", Malayalam: "ഓടുക." },
  "READ": { en: "Read / study.", Hindi: "पढ़ना / सीखना।", Tamil: "படிக்கவும்.", Telugu: "చదవండి.", Kannada: "ಓದಿರಿ.", Bengali: "পড়ুন.", Marathi: "वाचणे.", Gujarati: "વાંચવું.", Malayalam: "చదവുക." },
  "WRITE": { en: "Write / note down.", Hindi: "लिखना / लिखें।", Tamil: "எழுதவும்.", Telugu: "రాయండి.", Kannada: "ಬರೆಯಿರಿ.", Bengali: "লিখুন.", Marathi: "लिहणे.", Gujarati: "લખવું.", Malayalam: "എഴുതുക." },
  "WORK": { en: "Work / job.", Hindi: "काम / नौकरी।", Tamil: "வேலை.", Telugu: "పని.", Kannada: "ಕೆಲಸ.", Bengali: "কাজ.", Marathi: "काम.", Gujarati: "કામ.", Malayalam: "പണി." },
  "MONEY": { en: "Money / payment.", Hindi: "पैसा / भुगतान।", Tamil: "பணம்.", Telugu: "పైన.", Kannada: "ಹಣ.", Bengali: "টাকা.", Marathi: "पैसे.", Gujarati: "પૈસા.", Malayalam: "പണം." },
  "DAY": { en: "Daytime.", Hindi: "दिन।", Tamil: "பகல்.", Telugu: "పగలు.", Kannada: "ದಿನ.", Bengali: "দিন.", Marathi: "दिवस.", Gujarati: "દિવસ.", Malayalam: "പകൽ." },
  "NIGHT": { en: "Night / evening.", Hindi: "रात / शाम।", Tamil: "இரவு.", Telugu: "రాత్రి.", Kannada: "ರಾತ್ರಿ.", Bengali: "রাত্রি.", Marathi: "रात्रि.", Gujarati: "રાત્રિ.", Malayalam: "രാത്രി." },
  "NAMASTE_PLEASE": { en: "Namaste, please accept my greetings.", Hindi: "नमस्ते, कृपया मेरा अभिवादन स्वीकार करें।", Tamil: "வணக்கம், தயவுசெய்து வாழ்த்துகளை ஏற்றுக்கொள்ளுங்கள்.", Telugu: "నమస్కారం, దయచేసి నా అభివాదాలు స్వీకరించండి.", Kannada: "ನಮಸ್ಕಾರ, ನನ್ನ ವಂದನೆಗಳನ್ನು ಸ್ವೀಕರಿಸಿ.", Bengali: "নমস্কার, শুভেচ্ছা গ্রহণ করুন।", Marathi: "नमस्कार, नमस्कार स्वीकारावा.", Gujarati: "નમસ્તે, પ્રણામ સ્વીકારો.", Malayalam: "നമസ്കാരം, അഭിവാദനങ്ങൾ സ്വീകരിക്കൂ." },
  "THANK_YOU": { en: "Thank you very much for your kindness.", Hindi: "आपकी इस सहायता के लिए बहुत-बहुत धन्यवाद।", Tamil: "உங்கள் உதவிக்கு மிக்க நன்றி.", Telugu: "మీ సహాయానికి చాలా ధన్యవాదాలు.", Kannada: "ತುಂಬಾ ಧನ್ಯವಾದಗಳು.", Bengali: "অনেক ধন্যবাদ।", Marathi: "मनापासून धन्यवाद.", Gujarati: "ખૂબ ખૂબ આભાર.", Malayalam: "വളരെ നന്ദി." },
  "YES_THUMBS_UP": { en: "Yes, I agree completely.", Hindi: "हाँ, मैं पूरी तरह सहमत हूँ।", Tamil: "ஆம், நான் முற்றிலும் ஒப்புக்கொள்கிறேன்.", Telugu: "అవును, నేను పూర్తిగా అంగీకరిస్తున్నాను.", Kannada: "ಹೌದು, ನಾನು ಒಪ್ಪುತ್ತೇನೆ.", Bengali: "হ্যাঁ, আমি একমত।", Marathi: "होय, मी सहमत आहे.", Gujarati: "હા, હું સંમત છું.", Malayalam: "അതെ, ഞാൻ യോജിക്കുന്നു." },
  "NO_THUMBS_DOWN": { en: "No, I do not agree with this.", Hindi: "नहीं, मैं इससे सहमत नहीं हूँ।", Tamil: "இல்லை, நான் இதில் உடன்படவில்லை.", Telugu: "లేదు, నేను ఏకీభవించడం లేదు.", Kannada: "ಇಲ್ಲ, ನಾನು ಒಪ್ಪುವುದಿಲ್ಲ.", Bengali: "না, আমি সম্মত নই।", Marathi: "नाही, मी सहमत नाही.", Gujarati: "ના, હું સંમત નથી.", Malayalam: "അല്ല, ഞാൻ യോജിക്കുന്നില്ല." },
  "OK_PERFECT": { en: "Okay, that is completely fine and perfect.", Hindi: "ठीक है, यह बिल्कुल उत्तम और सही है।", Tamil: "சரி, இது மிகவும் சரியாகவும் உள்ளது.", Telugu: "సరే, ఇది చాలా బాగుంది.", Kannada: "ಸರಿ, ಇದು ಪರಿಪೂರ್ಣವಾಗಿದೆ.", Bengali: "ঠিক আছে, এটি নিখুঁত।", Marathi: "ठीक आहे, हे अगदी योग्य आहे.", Gujarati: "બરાબર, આ યોગ્ય છે.", Malayalam: "ശരി, ഇത് വളരെ മികച്ചതാണ്." },
  "PEACE_VICTORY": { en: "Peace, harmony, and success to everyone.", Hindi: "सभी के लिए शांति, सद्भाव और विजय।", Tamil: "அனைவருக்கும் அமைதியும் வெற்றியும் உண்டாகட்டும்.", Telugu: "శాంతి మరియు విజయం కలుగుగాక.", Kannada: "ಶಾಂತಿ ಮತ್ತು ಜಯವಾಗಲಿ.", Bengali: "শান্তি ও সাফল্য কামনা করি।", Marathi: "शांतता आणि विजय असो.", Gujarati: "શાંતિ અને વિજય રહે.", Malayalam: "സമാധാനവും വിജയവും ആശംസിക്കുന്നു." },
  "I_LOVE_YOU": { en: "I love you / Sending warm affection and care.", Hindi: "मैं आपसे बहुत स्नेह करता हूँ।", Tamil: "நான் உங்கள் மீது அளவற்ற அன்பு கொண்டுள்ளேன்.", Telugu: "నేను మిమ్మల్ని ఎంతో ప్రేమిస్తున్నాను.", Kannada: "ನಾನು ನಿಮ್ಮನ್ನು ತುಂಬಾ ಪ್ರೀತಿಸುತ್ತೇನೆ.", Bengali: "আমি আপনাকে অনেক ভালোবাসি।", Marathi: "माझे तुमच्यावर खूप प्रेम आहे.", Gujarati: "હું તમને ખૂબ પ્રેમ કરું છું.", Malayalam: "ഞാൻ നിങ്ങളെ സ്നേഹിക്കുന്നു." },
  "CALL_ME": { en: "Please give me a phone call as soon as you can.", Hindi: "कृपया जितनी जल्दी हो सके मुझे फोन करें।", Tamil: "தயவுசெய்து சீக்கிரம் என்னை அழைக்கவும்.", Telugu: "దయచేసి నాకు ఫోన్ చేయండి.", Kannada: "ಸಾಧ್ಯವಾದಷ್ಟು ಬೇಗ ಕರೆ ಮಾಡಿ.", Bengali: "আমাকে দ্রুত ফোন করুন।", Marathi: "लवकरात लवकर फोन करा.", Gujarati: "વહેલી તકે કૉલ કરો.", Malayalam: "എന്നെ ഫോൺ വിളിക്കൂ." },
  "STOP": { en: "Please stop immediately! Do not proceed.", Hindi: "कृपया तुरंत रुकिए! आगे न बढ़ें।", Tamil: "தயவுசெய்து உடனே நில்லுங்கள்!", Telugu: "దయచేసి వెంటనే ఆపండి!", Kannada: "ತಕ್ಷಣ ನಿಲ್ಲಿಸಿ!", Bengali: "অনুগ্রহ করে এখনই থামুন!", Marathi: "कृपया लगेच थांबा!", Gujarati: "કૃપા કરીને તરત થોભો!", Malayalam: "ഉടൻ നിർത്തൂ!" },
  "HELP": { en: "I need assistance, please help me urgently.", Hindi: "मुझे सहायता चाहिए, कृपया तुरंत मेरी मदद करें।", Tamil: "எனக்கு உதவி தேவை, தயவுசெய்து உதவுங்கள்.", Telugu: "నాకు సహాయం కావాలి, వెంటనే సహాయం చేయండి.", Kannada: "ನನಗೆ ಸಹಾಯ ಬೇಕು.", Bengali: "আমার সাহায্য প্রয়োজন।", Marathi: "मला मदतीची गरज आहे.", Gujarati: "મને મદદની જરૂર છે.", Malayalam: "എനിക്ക് സഹായം വേണം." },
  "RECEIVE": { en: "Please receive this.", Hindi: "कृपया इसे स्वीकार करें।", Tamil: "தயவுசெய்து இதைப் பெற்றுக்கொள்ளுங்கள்.", Telugu: "దయచేసి దీన్ని స్వీకరించండి.", Kannada: "ದಯವಿಟ್ಟು ಇದನ್ನು ಸ್ವೀಕರಿಸಿ.", Bengali: "দয়া করে এটি গ্রহণ করুন।", Marathi: "कृपया हे स्वीकारा.", Gujarati: "કૃપા કરીને આ સ્વીકારો.", Malayalam: "ദയവായി ഇത് സ്വീകരിക്കൂ." },
  "WATER": { en: "Please provide me with some drinking water.", Hindi: "कृपया मुझे पीने के लिए थोड़ा पानी दीजिए।", Tamil: "தயவுசெய்து குடிக்க தண்ணீர் கொடுங்கள்.", Telugu: "దయచేసి తాగడానికి మంచి నీరు ఇవ్వండి.", Kannada: "ದಯವಿಟ್ಟು ಕುಡಿಯಲು ನೀರು ಕೊಡಿ.", Bengali: "আমাকে একটু পানীয় জল দিন।", Marathi: "कृपया पिण्यासाठी पाणी द्या.", Gujarati: "મને પીવાનું પાણી આપો.", Malayalam: "കുടിക്കാൻ കുറച്ച് വെള്ളം തരൂ." },
  "FOOD_EAT": { en: "I am feeling hungry, I need something to eat.", Hindi: "मुझे भूख लगी है, मुझे कुछ खाने के लिए चाहिए।", Tamil: "எனக்கு பசிக்கிறது, சாப்பிட உணவு வேண்டும்.", Telugu: "నాకు ఆకలిగా ఉంది, తినడానికి ఏదైనా కావాలి.", Kannada: "ನನಗೆ ಹಸಿವಾಗುತ್ತಿದೆ, ತಿನ್ನಲು ಬೇಕು.", Bengali: "আমার খুব খিদে পেয়েছে।", Marathi: "मला भूक लागली आहे.", Gujarati: "મને ભૂખ લાગી છે.", Malayalam: "എനിക്ക് വിശക്കുന്നു." },
  "EMERGENCY": { en: "CRITICAL EMERGENCY! Immediate assistance required!", Hindi: "अति आपातकालीन स्थिति! तुरंत सहायता चाहिए!", Tamil: "மிகவும் அவசரநிலை! உடனடியாக உதவி தேவை!", Telugu: "తీవ్ర అత్యవసర పరిస్థితి! వెంటనే సహాయం కావాలి!", Kannada: "ಅತ್ಯಂತ ತುರ್ತು ಪರಿಸ್ಥಿತಿ!", Bengali: "জরুরি বিপদজনক অবস্থা!", Marathi: "अत्यंत तातडीची परिस्थिती!", Gujarati: "અત્યંત કટોકટીની સ્થિતિ!", Malayalam: "അടിയന്തിരാവസ്ഥ!" },
  "I_ME": { en: "I / Myself.", Hindi: "मैं / स्वयं।", Tamil: "நான் / என்னை.", Telugu: "నేను.", Kannada: "ನಾನು.", Bengali: "আমি।", Marathi: "मी.", Gujarati: "હું.", Malayalam: "ഞാൻ." },
  "YOU": { en: "You / Respected person.", Hindi: "आप।", Tamil: "நீங்கள்.", Telugu: "మీరు.", Kannada: "ನೀವು.", Bengali: "আপনি।", Marathi: "तुम्ही.", Gujarati: "તમે.", Malayalam: "നിങ്ങൾ." },
  "ONE": { en: "Quantity: One (1).", Hindi: "संख्या: एक (१)।", Tamil: "ஒன்று (1).", Telugu: "ఒకటి (1).", Kannada: "ಒಂದು (1).", Bengali: "এক (১)।", Marathi: "एक (१).", Gujarati: "એક (૧).", Malayalam: "ഒന്ന് (1)." },
  "TWO": { en: "Quantity: Two (2).", Hindi: "संख्या: दो (२)।", Tamil: "இரண்டு (2).", Telugu: "రెండు (2).", Kannada: "ಎರಡು (2).", Bengali: "দুই (২)।", Marathi: "दोन (२).", Gujarati: "બે (૨).", Malayalam: "രണ്ട് (2)." },
  "THREE": { en: "Quantity: Three (3).", Hindi: "संख्या: तीन (३)।", Tamil: "மூன்று (3).", Telugu: "మూడు (3).", Kannada: "ಮೂರು (3).", Bengali: "তিন (৩)।", Marathi: "तीन (३).", Gujarati: "ત્રણ (૩).", Malayalam: "മൂന്ന് (3)." },
  "FOUR": { en: "Quantity: Four (4).", Hindi: "संख्या: चार (४)।", Tamil: "நான்கு (4).", Telugu: "నాలుగు (4).", Kannada: "ನಾಲ್ಕು (4).", Bengali: "চার (৪)।", Marathi: "चार (४).", Gujarati: "ચાર (૪).", Malayalam: "നാല് (4)." },
  "FIVE": { en: "Quantity: Five (5).", Hindi: "संख्या: पाँच (५)।", Tamil: "ஐந்து (5).", Telugu: "ఐదు (5).", Kannada: "ಐದು (5).", Bengali: "পাঁচ (৫)।", Marathi: "पाच (५).", Gujarati: "પાંચ (૫).", Malayalam: "അഞ്ച് (5)." },
  "FIST": { en: "Hold position / Stand firm.", Hindi: "स्थिर रहें / मुट्ठी बांधें।", Tamil: "உறுதியாக இருங்கள்.", Telugu: "దృఢంగా ఉండండి.", Kannada: "ಸ್ಥಿರವಾಗಿರಿ.", Bengali: "দৃঢ় থাকুন।", Marathi: "ठाम राहा.", Gujarati: "મક્કમ રહો.", Malayalam: "ഉറച്ചുനിൽക്കൂ." },
  "ROCK_ON": { en: "Rock on! Stay energetic and celebrate.", Hindi: "रॉक ऑन! ऊर्जावान रहें और उत्सव मनाएं।", Tamil: "ராக் ஆன்! உற்சாகமாக இருங்கள்.", Telugu: "రాక్ ఆన్! ఉత్సాహంగా ఉండండి.", Kannada: "ಉತ್ಸಾಹದಿಂದಿರಿ.", Bengali: "রক অন! উজ্জীবিত থাকুন।", Marathi: "उत्साही राहा.", Gujarati: "રોક ઓન! ઉત્સાહી રહો.", Malayalam: "റോക്ക് ഓൺ!" },
  "CROSSED_FINGERS": { en: "Fingers crossed! Wishing you best of luck.", Hindi: "शुभकामनाएं! भाग्य और सफलता की कामना करते हैं।", Tamil: "வாழ்த்துகள்! நல்வாழ்த்துகள்.", Telugu: "శుభాకాంక్షలు! మంచే జరగాలి.", Kannada: "ಒಳ್ಳೆಯದಾಗಲಿ.", Bengali: "শুভকামনা!", Marathi: "खूप खूप शुभेच्छा!", Gujarati: "શુભકામનાઓ!", Malayalam: "ആശംസകൾ!" },
  "POINT_UP": { en: "Look up / Attention please.", Hindi: "ऊपर देखें / कृपया ध्यान दें।", Tamil: "மேலே பாருங்கள் / கவனிக்கவும்.", Telugu: "పైకి చూడండి.", Kannada: "ಮೇಲೆ ನೋಡಿ.", Bengali: "উপরে তাকান।", Marathi: "वर बघा.", Gujarati: "ઉપર જુઓ.", Malayalam: "മുകളിലേക്ക് നോക്കൂ." },
  "POINT_FORWARD": { en: "Pointing towards that direction / You there.", Hindi: "उस दिशा की ओर इशारा / सामने देखें।", Tamil: "அந்த திசையில் பார்க்கவும்.", Telugu: "ఆ దిశగా చూడండి.", Kannada: "ಆ ದಿಕ್ಕಿನಲ್ಲಿ ನೋಡಿ.", Bengali: "ঐ দিকে তাকান।", Marathi: "त्या दिशेला बघा.", Gujarati: "તે દિશામાં જુઓ.", Malayalam: "ആ ഭാഗത്തേക്ക് നോക്കൂ." },
  "FINGER_GUN": { en: "Ready, aimed, and prepared for action!", Hindi: "तैयार, सजग और कार्य के लिए प्रस्तुत!", Tamil: "தயாராக இருக்கிறேன்!", Telugu: "సిద్ధంగా ఉన్నాను!", Kannada: "ಸಿದ್ಧವಾಗಿರುವೆ!", Bengali: "প্রস্তুত ও সতর্ক!", Marathi: "पूर्णपणे सज्ज!", Gujarati: "તૈયાર અને સજ્જ!", Malayalam: "സജ്ജമാണ്!" },
  "PINCH_SMALL": { en: "Just a little bit / Small quantity.", Hindi: "बस थोड़ा सा / अल्प मात्रा।", Tamil: "சிறிதளவு மட்டுமே.", Telugu: "కొద్దిగా మాత్రమే.", Kannada: "ಸ್ವಲ್ಪ ಮಾತ್ರ.", Bengali: "একটু খানি।", Marathi: "अगदी थोडेसे.", Gujarati: "જરાક જેટલું.", Malayalam: "കുറച്ചു മാത്രം." },
  "OPEN_PALM_UP": { en: "Offering goodwill, open heart, please give or receive.", Hindi: "सद्भावना के साथ, कृपया स्वीकार करें या प्रदान करें।", Tamil: "அன்புடன் வழங்குதல்.", Telugu: "దయతో ఇవ్వండి లేదా స్వీకరించండి.", Kannada: "ದಯವಿಟ್ಟು ಸ್ವೀಕರಿಸಿ.", Bengali: "সদয়ভাবে গ্রহণ করুন।", Marathi: "कृपया स्वीकारा अथवा द्या.", Gujarati: "કૃપા કરીને સ્વીકારો.", Malayalam: "ദയവായി സ്വീകരിക്കൂ." },
  "SALUTE": { en: "Highest respect and formal salute to you!", Hindi: "आपको सादर प्रणाम और सम्मानपूर्वक सेल्यूट!", Tamil: "உங்களுக்கு வீரவணக்கம்!", Telugu: "గౌరవపూర్వక వందనాలు!", Kannada: "ಗೌರವಪೂರ್ವಕ ವಂದನೆಗಳು!", Bengali: "আন্তরিক স্যালুট ও শ্রদ্ধা!", Marathi: "मानाचा मुजरा आणि सॅल्यूट!", Gujarati: "સાદર પ્રણામ અને સલામી!", Malayalam: "ആദരവോടെയുള്ള സല്യൂട്ട്!" },
  "HEART_HANDS": { en: "Sending you heartfelt love, warmth, and genuine care!", Hindi: "दिल से ढेर सारा प्यार और स्नेह!", Tamil: "இதயம் கனிந்த அன்பும் வாழ்த்துகளும்!", Telugu: "హృదయపూర్వక ప్రేమ!", Kannada: "ಹೃತ್ಪೂರ್ವಕ ಪ್ರೀತಿ!", Bengali: "হৃদয়ভরা ভালোবাসা!", Marathi: "मनापासून अथांग प्रेम!", Gujarati: "હૃદયપૂર્વકનો સ્નેહ!", Malayalam: "ഹൃദയം നിറഞ്ഞ സ്നേഹം!" },
  "TIME_WATCH": { en: "What time is it? / Please check schedule.", Hindi: "क्या समय हुआ है? / कृपया समय देखें।", Tamil: "இப்போது மணி என்ன?", Telugu: "సమయం ఎంతయింది?", Kannada: "ಸಮಯ ಎಷ್ಟು?", Bengali: "এখন সময় কত?", Marathi: "किती वाजले आहेत?", Gujarati: "શું સમય થયો છે?", Malayalam: "ഇപ്പോൾ സമയം എത്രയായി?" },
  "PHONE_TALK": { en: "I am on a phone call / Please talk to me.", Hindi: "मैं फोन पर बात कर रहा हूँ / मुझसे बात करें।", Tamil: "தொலைபேசியில் பேசுகிறேன்.", Telugu: "నేను ఫోన్ కాల్‌లో ఉన్నాను.", Kannada: "ಫೋನ್‌ನಲ್ಲಿದ್ದೇನೆ.", Bengali: "ফোনে কথা বলছি।", Marathi: "फोनवर बोलत आहे.", Gujarati: "ફોન પર વાત કરું છું.", Malayalam: "ഫോൺ വിളിക്കുകയാണ്." },
  "SLEEP_TIRED": { en: "I am exhausted and need to sleep and rest.", Hindi: "मैं बहुत थक गया हूँ, मुझे सोने की आवश्यकता है।", Tamil: "நான் மிகவும் சோர்வாக உள்ளேன்.", Telugu: "నిద్ర మరియు విశ్రాంతి కావాలి.", Kannada: "ವಿಶ್ರಾಂತಿ ಮತ್ತು ನಿದ್ರೆ ಬೇಕು.", Bengali: "আমার বিশ্রাম ও ঘুম প্রয়োজন।", Marathi: "मला विश्रांती हवी आहे.", Gujarati: "ઊંઘ અને આરામની જરૂર છે.", Malayalam: "എനിക്ക് ഉറങ്ങണം." },
  "MEDICINE_PILL": { en: "I urgently need my medication / tablets.", Hindi: "मुझे तुरंत मेरी दवाई और गोलियों की आवश्यकता है।", Tamil: "உடனடியாக மருந்து தேவை.", Telugu: "నాకు అత్యవసరంగా మందులు కావాలి.", Kannada: "ಔಷಧಿ ಬೇಕಾಗಿದೆ.", Bengali: "ওষুধ প্রয়োজন।", Marathi: "माझी औषधे हवी आहेत.", Gujarati: "મારી દવાઓની જરૂર છે.", Malayalam: "അടിയന്തിരമായി മരുന്ന് വേണം." },
  "PAIN_HURT": { en: "I am feeling severe pain and hurt here!", Hindi: "मुझे यहाँ बहुत दर्द और पीड़ा हो रही है!", Tamil: "கடுமையான வலி ஏற்படுகிறது!", Telugu: "తీవ్రమైన నొప్పి కలుగుతోంది!", Kannada: "ತೀವ್ರ ನೋವಾಗುತ್ತಿದೆ!", Bengali: "ব্যথা ও যন্ত্রণা হচ্ছে!", Marathi: "वेदना होत आहे!", Gujarati: "ખૂબ દુખાવો થાય છે!", Malayalam: "കഠിനമായ വേദന അനുഭവപ്പെടുന്നു!" },
  "CLAP_APPLAUSE": { en: "Heartiest congratulations and applause!", Hindi: "शानदार उपलब्धि के लिए हार्दिक बधाई और तालियाँ!", Tamil: "மனமார்ந்த பாராட்டுக்கள்!", Telugu: "హృదయపూర్వక అభినందనలు!", Kannada: "ಅಭಿನಂದನೆಗಳು!", Bengali: "আন্তরিক অভিনন্দন!", Marathi: "मनःपूर्वक अभिनंदन!", Gujarati: "ખૂબ ખૂબ અભિનંદન!", Malayalam: "അഭിനന്ദനങ്ങളും കയ്യടികളും!" },
  "PEACE_INVERTED": { en: "Walking forward / Moving ahead on foot.", Hindi: "पैदल आगे बढ़ रहे हैं / चलना शुरू करें।", Tamil: "முன்னேறி நடத்தல்.", Telugu: "ముందుకు నడవడం.", Kannada: "ಮುಂದೆ ನಡೆಯುವುದು.", Bengali: "সামনে হেঁটে যাওয়া।", Marathi: "पुढे चालणे.", Gujarati: "આગળ ચાલવું.", Malayalam: "മുന്നോട്ട് നടക്കുക." },
  "THREE_GERMAN": { en: "Quantity: Three items (Thumb, Index, Middle).", Hindi: "संख्या: तीन (अंगूठा, तर्जनी, मध्यमा)।", Tamil: "எண்ணிக்கை: மூன்று.", Telugu: "సంఖ్య: మూడు.", Kannada: "ಸಂಖ್ಯೆ: ಮೂರು.", Bengali: "সংখ্যা: তিন।", Marathi: "संख्या: तीन.", Gujarati: "સંખ્યા: ત્રણ.", Malayalam: "എണ്ണം: മൂന്ന്." },
  "SIGN_L": { en: "Sign Alphabet 'L' / Look and observe carefully.", Hindi: "संकेत अक्षर 'L' / ध्यान से देखें और समझें।", Tamil: "அடையாள எழுத்து 'L'.", Telugu: "సంకేత అక్షరం 'L'.", Kannada: "ಸಂಕೇತ ಅಕ್ಷರ 'L'.", Bengali: "সংকেত বর্ণ 'L'।", Marathi: "संकेत अक्षर 'L'.", Gujarati: "સાંકેતિક અક્ષર 'L'.", Malayalam: "സൂചനാക്ഷരം 'L'." },
  "SIGN_C": { en: "Sign Alphabet 'C' / Cup of beverage.", Hindi: "संकेत अक्षर 'C' / एक कप पेय या चाय।", Tamil: "அடையாள எழுத்து 'C'.", Telugu: "సంకేత అక్షరం 'C'.", Kannada: "ಸಂಕೇತ ಅಕ್ಷರ 'C'.", Bengali: "সংকেত বর্ণ 'C'।", Marathi: "संकेत अक्षर 'C'.", Gujarati: "સાંકેતિક અક્ષર 'C'.", Malayalam: "സൂചനാക്ഷരം 'C'." },
  "SURRENDER": { en: "Peaceful surrender / Total praise with open hands.", Hindi: "शांतिपूर्ण समर्पण / दोनों हाथ उठाकर सम्मान।", Tamil: "அமைதியான சரணடைவு.", Telugu: "శాంతియుత సమర్పణ.", Kannada: "ಶಾಂತಿಯುತ ಸಮರ್ಪಣೆ.", Bengali: "শান্তিপূর্ণ সমর্পণ।", Marathi: "शांततापूर्ण समर्पण.", Gujarati: "શાંતિપૂર્ણ સમર્પણ.", Malayalam: "സമാധാനപരമായ സമർപ്പണം." }
};

class App {
  constructor() {
    this.learningData = this.loadLearningData();
    this.targetLanguage = this.learningData.settings.language || "Hindi";
    this.currentSign = null;
    this.lastSpokenText = "";
    this.lastRecognizeTime = 0;
    this.signRepeatCooldownMs = 5000;
    this.isCameraRunning = false;
    this.camera = null;
    this.audioPlayer = new Audio();
    this.learningCapturePending = false;
    this.learningCaptureLabel = null;
    this.learningPracticeActive = false;
    this.learningCurrentPracticeSign = null;
    this.webGestureModelAvailable = false;
    this.webGestureFrames = [];
    this.webGesturePredictionPending = false;
    this.webGestureLastPredictionAt = 0;
    this.webGestureCandidate = null;
    this.webGestureCandidateCount = 0;

    // DOM Elements
    this.threlteContainer = document.getElementById('threlte-viewport');
    this.splineContainer = document.getElementById('spline-viewport');
    this.webcamVideo = document.getElementById('webcam-video');
    this.webcamCanvas = document.getElementById('webcam-canvas-overlay');
    this.webcamCtx = this.webcamCanvas.getContext('2d');
    this.hudSignName = document.getElementById('hud-sign-name');
    this.hudIntentChip = document.getElementById('hud-intent-chip');
    this.hudConfVal = document.getElementById('hud-conf-val');
    this.hudConfFill = document.getElementById('hud-conf-fill');
    this.hudEnglishText = document.getElementById('hud-english-text');
    this.hudRegionalLabel = document.getElementById('hud-regional-label');
    this.hudRegionalText = document.getElementById('hud-regional-text');
    this.fpsBadge = document.getElementById('webcam-fps');
    this.audioWavebars = document.getElementById('audio-wavebars');
    this.langSelect = document.getElementById('target-language-select');

    // Subsystems
    this.threlte = new ThrelteScene(this.threlteContainer);
    this.theatre = new TheatreController(this.threlte);
    this.spline = new SplineViewer(this.splineContainer);
    this.gestureDetector = new GestureDetector();

    this.init();
  }

  async init() {
    this.spline.init();
    this.bindUIEvents();
    this.renderQuickSignStrip();
    this.renderDictionaryDrawer();
    this.initLearningWorkspace();
    this.initMediaPipeHands();
    this.checkWebGestureModel();
  }

  bindUIEvents() {
    // 1. Language Change
    this.langSelect.addEventListener('change', (e) => {
      this.targetLanguage = e.target.value;
      this.hudRegionalLabel.textContent = `${this.targetLanguage} Translation`;
      this.learningData.settings.language = this.targetLanguage;
      const learningLanguage = document.getElementById('learning-language-select');
      if (learningLanguage) learningLanguage.value = this.targetLanguage;
      this.saveLearningData();
      this.renderLearningDictionary();
      if (this.currentSign) {
        this.updateHUD(this.currentSign, 0.95);
      }
    });

    // 2. Mode Switches (Threlte 3D Avatar vs Spline 3D Scene)
    const btnThrelte = document.getElementById('btn-mode-threlte');
    const btnSpline = document.getElementById('btn-mode-spline');

    btnThrelte.addEventListener('click', () => {
      btnThrelte.classList.add('active');
      btnSpline.classList.remove('active');
      this.threlteContainer.style.display = 'block';
      this.spline.hide();
    });

    btnSpline.addEventListener('click', () => {
      btnSpline.classList.add('active');
      btnThrelte.classList.remove('active');
      this.threlteContainer.style.display = 'none';
      this.spline.show();
    });

    // 3. Camera Angle Toolbar
    document.querySelectorAll('.btn-cam-view').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.btn-cam-view').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const view = btn.getAttribute('data-view');
        this.threlte.setCameraAngle(view);
      });
    });

    // 4. Drawers (Dictionary & Chat)
    const drawerDict = document.getElementById('drawer-dict');
    const drawerChat = document.getElementById('drawer-chat');

    document.getElementById('btn-open-dict').addEventListener('click', () => drawerDict.classList.add('open'));
    document.getElementById('btn-close-dict').addEventListener('click', () => drawerDict.classList.remove('open'));
    document.getElementById('btn-open-chat').addEventListener('click', () => drawerChat.classList.add('open'));
    document.getElementById('btn-close-chat').addEventListener('click', () => drawerChat.classList.remove('open'));

    // 5. Dictionary Search
    document.getElementById('dict-search-input').addEventListener('input', (e) => {
      const q = e.target.value.toLowerCase();
      document.querySelectorAll('.dict-card').forEach(card => {
        const text = card.getAttribute('data-sign').toLowerCase() + ' ' + card.innerText.toLowerCase();
        card.style.display = text.includes(q) ? 'block' : 'none';
      });
    });

    // 6. Manual Voice Replay
    document.getElementById('btn-manual-speak').addEventListener('click', () => {
      const text = this.hudRegionalText.textContent;
      if (text) this.speakText(text, this.targetLanguage);
    });

    // 7. Emergency SOS Button & Modal
    const sosOverlay = document.getElementById('sos-overlay');
    document.getElementById('btn-sos-trigger').addEventListener('click', () => {
      sosOverlay.classList.add('active');
      this.handleConfirmedSign("EMERGENCY", 0.99);
    });
    document.getElementById('btn-dismiss-sos').addEventListener('click', () => {
      sosOverlay.classList.remove('active');
    });

    // 8. Hermes Chat Interaction
    const chatInput = document.getElementById('chat-user-input');
    const btnSendChat = document.getElementById('btn-send-chat');
    const sendChatMessage = () => {
      const msg = chatInput.value.trim();
      if (!msg) return;
      this.appendChatMessage(msg, 'user');
      chatInput.value = '';

      setTimeout(() => {
        const reply = this.generateHermesReply(msg);
        this.appendChatMessage(reply, 'assistant');
      }, 400);
    };

    btnSendChat.addEventListener('click', sendChatMessage);
    chatInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') sendChatMessage(); });

    // 9. Webcam Toggle in PIP
    document.getElementById('btn-cam-toggle').addEventListener('click', () => {
      if (this.isCameraRunning) {
        this.stopCamera();
        this.learningCameraHint.hidden = false;
        this.learningCameraLabel.textContent = "CAMERA PAUSED";
        document.getElementById('system-status-text').textContent = "Camera Paused";
        this.fpsBadge.textContent = "CAMERA OFF";
      } else {
        this.startLearningCamera();
      }
    });
  }

  loadLearningData() {
    const emptyData = () => ({
      samples: {},
      models: {},
      history: [],
      settings: { language: "Hindi", fontScale: 1, matchThreshold: 0.22 }
    });

    try {
      const stored = localStorage.getItem('hermes.learning-workspace.v1');
      if (!stored) return emptyData();
      const parsed = JSON.parse(stored);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new Error('Saved learning data has an invalid format.');
      }

      const defaults = emptyData();
      const savedSettings = parsed.settings && typeof parsed.settings === 'object' && !Array.isArray(parsed.settings)
        ? parsed.settings
        : {};
      const supportedLanguages = Object.keys(SIGN_DICTIONARY.HELLO).filter((language) => language !== 'en');
      const fontScale = Number(savedSettings.fontScale);
      const matchThreshold = Number(savedSettings.matchThreshold);
      return {
        samples: parsed.samples && typeof parsed.samples === 'object' && !Array.isArray(parsed.samples) ? parsed.samples : {},
        models: parsed.models && typeof parsed.models === 'object' && !Array.isArray(parsed.models) ? parsed.models : {},
        history: Array.isArray(parsed.history) ? parsed.history.slice(0, 100) : [],
        settings: {
          language: supportedLanguages.includes(savedSettings.language) ? savedSettings.language : defaults.settings.language,
          fontScale: Number.isFinite(fontScale) ? Math.min(1.2, Math.max(0.85, fontScale)) : defaults.settings.fontScale,
          matchThreshold: Number.isFinite(matchThreshold) ? Math.min(0.38, Math.max(0.12, matchThreshold)) : defaults.settings.matchThreshold
        }
      };
    } catch (error) {
      this.learningLoadError = `Saved learning data could not be loaded: ${error.message}`;
      return emptyData();
    }
  }

  saveLearningData() {
    try {
      localStorage.setItem('hermes.learning-workspace.v1', JSON.stringify(this.learningData));
      return true;
    } catch (error) {
      const message = `Could not save learning data in this browser: ${error.message}`;
      this.setLearningStatus(message);
      const historyStatus = document.getElementById('learning-history-feedback');
      const settingsStatus = document.getElementById('learning-settings-status');
      if (historyStatus) historyStatus.textContent = message;
      if (settingsStatus) settingsStatus.textContent = message;
      return false;
    }
  }

  initLearningWorkspace() {
    this.learningWorkspace = document.getElementById('learning-workspace');
    this.learningVideo = document.getElementById('learning-camera-video');
    this.learningCanvas = document.getElementById('learning-camera-overlay');
    this.learningCanvasContext = this.learningCanvas.getContext('2d');
    this.learningCameraHint = document.getElementById('learning-camera-hint');
    this.learningCameraLabel = document.getElementById('learning-camera-label');
    this.learningFeedback = document.getElementById('learning-feedback');
    this.learningRecognitionStatus = document.getElementById('learning-recognition-status');
    this.learningTrainingStatus = document.getElementById('learning-training-status');
    this.learningSignSelect = document.getElementById('learning-sign-select');

    this.langSelect.value = this.targetLanguage;
    this.learningSignSelect.innerHTML = '';
    Object.keys(SIGN_DICTIONARY).forEach((sign) => {
      const option = document.createElement('option');
      option.value = sign;
      option.textContent = sign.replace(/_/g, ' ');
      this.learningSignSelect.appendChild(option);
    });

    document.getElementById('btn-open-learning').addEventListener('click', () => this.openLearningWorkspace());
    document.getElementById('btn-close-learning').addEventListener('click', () => this.closeLearningWorkspace());
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && this.learningWorkspace.classList.contains('open')) {
        this.closeLearningWorkspace();
      }
    });

    document.querySelectorAll('.workspace-tab').forEach((tab) => {
      tab.addEventListener('click', () => this.showLearningPanel(tab.dataset.tab));
    });

    this.learningSignSelect.addEventListener('change', () => this.updateLearningSignDetails());
    document.getElementById('learning-capture-button').addEventListener('click', () => this.captureLearningExample());
    document.getElementById('learning-train-button').addEventListener('click', () => this.trainLearningSign());
    document.getElementById('learning-practice-button').addEventListener('click', () => this.startLearningPractice());
    document.getElementById('learning-stop-practice-button').addEventListener('click', () => this.stopLearningPractice());
    document.getElementById('learning-camera-button').addEventListener('click', () => this.startLearningCamera());

    document.getElementById('workspace-dictionary-search').addEventListener('input', (event) => {
      const query = event.target.value.trim().toLowerCase();
      document.querySelectorAll('.workspace-dict-card').forEach((card) => {
        card.hidden = !card.dataset.search.includes(query);
      });
    });

    document.getElementById('learning-export-history').addEventListener('click', () => this.exportLearningHistory());
    document.getElementById('learning-clear-history').addEventListener('click', () => this.clearLearningHistory());

    const languageSelect = document.getElementById('learning-language-select');
    languageSelect.value = this.targetLanguage;
    languageSelect.addEventListener('change', () => {
      this.langSelect.value = languageSelect.value;
      this.langSelect.dispatchEvent(new Event('change'));
    });

    const fontScale = document.getElementById('learning-font-scale');
    const matchThreshold = document.getElementById('learning-match-threshold');
    fontScale.value = this.learningData.settings.fontScale;
    matchThreshold.value = this.learningData.settings.matchThreshold;
    fontScale.addEventListener('input', () => {
      this.learningData.settings.fontScale = Number(fontScale.value);
      document.documentElement.style.setProperty('--user-font-scale', fontScale.value);
      document.getElementById('learning-font-scale-value').textContent = `${Math.round(Number(fontScale.value) * 100)}%`;
      this.saveLearningData();
    });
    matchThreshold.addEventListener('input', () => {
      this.learningData.settings.matchThreshold = Number(matchThreshold.value);
      document.getElementById('learning-match-threshold-value').textContent = Number(matchThreshold.value).toFixed(2);
      this.saveLearningData();
    });

    document.getElementById('learning-reset-models').addEventListener('click', () => {
      if (!window.confirm('Delete all saved examples and trained sign models from this browser?')) return;
      this.learningData.samples = {};
      this.learningData.models = {};
      this.learningPracticeActive = false;
      this.learningCurrentPracticeSign = null;
      const saved = this.saveLearningData();
      this.updateLearningProgress();
      this.learningTrainingStatus.textContent = saved
        ? 'Saved examples and trained models were deleted.'
        : 'Training data was cleared for this session, but the browser could not save the change.';
      if (saved) document.getElementById('learning-settings-status').textContent = 'Personal training data deleted from this browser.';
    });

    document.documentElement.style.setProperty('--user-font-scale', this.learningData.settings.fontScale);
    document.getElementById('learning-font-scale-value').textContent = `${Math.round(this.learningData.settings.fontScale * 100)}%`;
    document.getElementById('learning-match-threshold-value').textContent = Number(this.learningData.settings.matchThreshold).toFixed(2);
    this.updateLearningSignDetails();
    this.renderLearningDictionary();
    this.renderLearningHistory();
    this.updateLearningProgress();
    if (this.learningLoadError) {
      this.learningTrainingStatus.textContent = this.learningLoadError;
    }
    this.syncLearningCameraPreview();
  }

  openLearningWorkspace() {
    this.learningWorkspace.classList.add('open');
    this.learningWorkspace.setAttribute('aria-hidden', 'false');
    document.body.classList.add('supporting-open');
    document.getElementById('btn-close-learning').focus();
    this.syncLearningCameraPreview();
  }

  closeLearningWorkspace() {
    this.learningWorkspace.classList.remove('open');
    this.learningWorkspace.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('supporting-open');
    this.learningPracticeActive = false;
    this.learningCurrentPracticeSign = null;
    this.learningCapturePending = false;
    this.learningCaptureLabel = null;
    document.getElementById('learning-stop-practice-button').hidden = true;
    document.getElementById('btn-open-learning').focus();
  }

  showLearningPanel(name) {
    document.querySelectorAll('.workspace-tab').forEach((tab) => {
      const active = tab.dataset.tab === name;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    document.querySelectorAll('.workspace-panel').forEach((panel) => {
      const active = panel.dataset.panel === name;
      panel.classList.toggle('active', active);
      panel.hidden = !active;
    });
  }

  updateLearningSignDetails() {
    const sign = this.learningSignSelect.value;
    const data = SIGN_DICTIONARY[sign];
    if (!data) return;
    document.getElementById('learning-sign-meaning').textContent = `${data.en} ${data[this.targetLanguage] || data.Hindi}`;
    const examples = this.learningData.samples[sign] || [];
    const model = this.learningData.models[sign];
    this.learningTrainingStatus.textContent = `${examples.length} example${examples.length === 1 ? '' : 's'} saved${model ? ' · Trained' : ''}.`;
  }

  setLearningStatus(message) {
    if (this.learningTrainingStatus) this.learningTrainingStatus.textContent = message;
    if (this.learningRecognitionStatus) this.learningRecognitionStatus.textContent = message;
  }

  syncLearningCameraPreview() {
    if (!this.learningVideo) return;
    const stream = this.webcamVideo.srcObject;
    if (!stream) {
      this.learningCameraHint.hidden = false;
      this.learningCameraLabel.textContent = this.isCameraRunning ? 'CAMERA CONNECTING' : 'CAMERA STANDBY';
      return;
    }
    if (this.learningVideo.srcObject !== stream) this.learningVideo.srcObject = stream;
    this.learningCameraHint.hidden = true;
    this.learningCameraLabel.textContent = 'LIVE CAMERA · ON-DEVICE';
    this.learningVideo.play().catch((error) => {
      this.learningCameraHint.hidden = false;
      this.learningRecognitionStatus.textContent = `Camera preview could not start: ${error.message}`;
    });
  }

  startLearningCamera() {
    if (!window.isSecureContext) {
      const message = 'Camera access requires localhost or HTTPS.';
      this.learningCameraLabel.textContent = 'CAMERA BLOCKED';
      this.learningRecognitionStatus.textContent = message;
      document.getElementById('system-status-text').textContent = message;
      this.fpsBadge.textContent = 'HTTPS REQUIRED';
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      const message = 'This browser does not support camera access.';
      this.learningCameraLabel.textContent = 'CAMERA UNSUPPORTED';
      this.learningRecognitionStatus.textContent = message;
      document.getElementById('system-status-text').textContent = message;
      this.fpsBadge.textContent = 'NO CAMERA API';
      return;
    }
    if (!this.camera) {
      this.setLearningStatus('Camera is not available yet. Wait for the 3D studio to finish loading.');
      return;
    }
    if (this.isCameraRunning && this.webcamVideo.srcObject) {
      this.syncLearningCameraPreview();
      return;
    }
    this.learningCameraLabel.textContent = 'REQUESTING CAMERA';
    this.learningRecognitionStatus.textContent = 'Allow camera access in your browser to use Learning Lab practice.';
    this.camera.start().then(() => {
      this.isCameraRunning = true;
      document.getElementById('system-status-text').textContent = 'Live Stream Active';
      this.syncLearningCameraPreview();
      this.learningRecognitionStatus.textContent = 'Camera is ready. Capture examples or start a practice session.';
    }).catch((error) => {
      this.startDirectCameraFallback(error);
    });
  }

  stopCamera() {
    if (this.directCameraAnimation) {
      cancelAnimationFrame(this.directCameraAnimation);
      this.directCameraAnimation = null;
    }
    if (this.camera) {
      try { this.camera.stop(); } catch (_) {}
    }
    if (this.webcamVideo.srcObject) {
      this.webcamVideo.srcObject.getTracks().forEach((track) => track.stop());
    }
    this.webcamVideo.srcObject = null;
    if (this.learningVideo) this.learningVideo.srcObject = null;
    this.isCameraRunning = false;
  }

  formatCameraError(error) {
    if (error?.name === 'NotAllowedError') return 'Camera permission was denied. Allow camera access in the browser address bar.';
    if (error?.name === 'NotFoundError') return 'No camera was found on this device.';
    if (error?.name === 'NotReadableError') return 'The camera is busy or unavailable in another application.';
    if (error?.name === 'SecurityError') return 'Camera access is blocked by browser security settings.';
    return `Camera access failed: ${error?.message || 'Unknown browser error'}`;
  }

  async startDirectCameraFallback(originalError) {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false
      });
      this.webcamVideo.srcObject = stream;
      await this.webcamVideo.play();
      this.isCameraRunning = true;
      this.learningCameraHint.hidden = true;
      this.learningCameraLabel.textContent = 'LIVE CAMERA · ON-DEVICE';
      this.learningRecognitionStatus.textContent = 'Camera is ready. Capture examples or start a practice session.';
      document.getElementById('system-status-text').textContent = 'Live Stream Active';
      this.syncLearningCameraPreview();

      const processFrame = async () => {
        if (!this.isCameraRunning) return;
        if (this.handsInstance && this.webcamVideo.readyState >= 2) {
          await this.handsInstance.send({ image: this.webcamVideo });
        }
        this.directCameraAnimation = requestAnimationFrame(processFrame);
      };
      this.directCameraAnimation = requestAnimationFrame(processFrame);
    } catch (error) {
      this.isCameraRunning = false;
      this.learningCameraHint.hidden = false;
      this.learningCameraLabel.textContent = 'CAMERA UNAVAILABLE';
      const message = this.formatCameraError(error);
      this.learningRecognitionStatus.textContent = message;
      document.getElementById('system-status-text').textContent = message;
      this.fpsBadge.textContent = 'CAMERA OFF';
    }
  }

  captureLearningExample() {
    if (!this.isCameraRunning || !this.webcamVideo.srcObject) {
      this.learningRecognitionStatus.textContent = 'Enable the camera before capturing an example.';
      this.startLearningCamera();
      return;
    }
    this.learningCaptureLabel = this.learningSignSelect.value;
    this.learningCapturePending = true;
    this.learningTrainingStatus.textContent = `Hold ${this.learningCaptureLabel.replace(/_/g, ' ')} steady; capturing the next detected hand pose...`;
  }

  captureLearningLandmarks(hands) {
    if (!this.learningCapturePending) return;
    if (!hands || !hands.length) {
      this.learningRecognitionStatus.textContent = 'No hand detected yet. Keep your hand inside the camera frame.';
      return;
    }
    const vector = this.normalizeLearningLandmarks(hands[0]);
    if (!vector) {
      this.learningRecognitionStatus.textContent = 'Could not read that pose. Adjust your hand and try again.';
      return;
    }
    const sign = this.learningCaptureLabel;
    if (!this.learningData.samples[sign]) this.learningData.samples[sign] = [];
    this.learningData.samples[sign].push(vector);
    this.learningCapturePending = false;
    this.learningCaptureLabel = null;
    const saved = this.saveLearningData();
    this.updateLearningProgress();
    this.updateLearningSignDetails();
    if (saved) {
      this.learningRecognitionStatus.textContent = `Example saved for ${sign.replace(/_/g, ' ')}. Capture another pose, then train this sign.`;
    }
  }

  normalizeLearningLandmarks(landmarks) {
    if (!landmarks || landmarks.length !== 21) return null;
    const origin = landmarks[0];
    const relative = [];
    let scale = 0;
    for (const point of landmarks) {
      const x = Number(point.x) - Number(origin.x);
      const y = Number(point.y) - Number(origin.y);
      const z = Number(point.z || 0) - Number(origin.z || 0);
      if (![x, y, z].every(Number.isFinite)) return null;
      relative.push([x, y, z]);
      scale = Math.max(scale, Math.hypot(x, y, z));
    }
    if (scale < 0.0001) return null;
    return relative.flatMap(([x, y, z]) => [x / scale, y / scale, z / scale]);
  }

  trainLearningSign() {
    const sign = this.learningSignSelect.value;
    const samples = this.learningData.samples[sign] || [];
    if (samples.length < 2) {
      this.learningTrainingStatus.textContent = 'Capture at least two examples of this sign before training.';
      return;
    }
    const vectorLength = samples[0].length;
    if (!samples.every((sample) => Array.isArray(sample) && sample.length === vectorLength)) {
      this.learningTrainingStatus.textContent = 'Saved examples are inconsistent. Delete this browser’s training data and capture them again.';
      return;
    }
    const centroid = samples[0].map((_, index) => samples.reduce((sum, sample) => sum + sample[index], 0) / samples.length);
    this.learningData.models[sign] = { centroid, exampleCount: samples.length, trainedAt: new Date().toISOString() };
    const saved = this.saveLearningData();
    this.updateLearningProgress();
    this.updateLearningSignDetails();
    this.learningTrainingStatus.textContent = saved
      ? `${sign.replace(/_/g, ' ')} trained with ${samples.length} examples. Select “Practice this sign” to test it.`
      : 'The model was trained for this session, but could not be saved in this browser.';
  }

  startLearningPractice() {
    const sign = this.learningSignSelect.value;
    if (!this.learningData.models[sign]) {
      this.learningFeedback.textContent = 'Capture at least two examples and train this sign before practicing it.';
      this.learningTrainingStatus.textContent = 'This sign has no trained personal model yet.';
      return;
    }
    this.learningPracticeActive = true;
    this.learningCurrentPracticeSign = null;
    document.getElementById('learning-stop-practice-button').hidden = false;
    this.learningFeedback.textContent = `Practice ${sign.replace(/_/g, ' ')}. Hold the sign steady in front of the camera.`;
    this.learningRecognitionStatus.textContent = 'Practice is listening for your trained hand pose.';
    if (!this.isCameraRunning || !this.webcamVideo.srcObject) this.startLearningCamera();
  }

  stopLearningPractice() {
    this.learningPracticeActive = false;
    this.learningCurrentPracticeSign = null;
    document.getElementById('learning-stop-practice-button').hidden = true;
    this.learningFeedback.textContent = 'Practice stopped. Your saved examples and model are unchanged.';
    this.learningRecognitionStatus.textContent = 'Choose a sign to start another practice session.';
  }

  processLearningPractice(hands) {
    if (!this.learningPracticeActive) return;
    if (!hands || !hands.length) {
      this.learningCurrentPracticeSign = null;
      this.learningRecognitionStatus.textContent = 'Show a trained sign to practice.';
      return;
    }
    const vector = this.normalizeLearningLandmarks(hands[0]);
    if (!vector) return;

    let closest = null;
    for (const [sign, model] of Object.entries(this.learningData.models)) {
      if (!model || !Array.isArray(model.centroid) || model.centroid.length !== vector.length) continue;
      const distance = Math.sqrt(model.centroid.reduce((sum, value, index) => sum + (value - vector[index]) ** 2, 0) / vector.length);
      if (!closest || distance < closest.distance) closest = { sign, distance };
    }

    const tolerance = Number(this.learningData.settings.matchThreshold) || 0.22;
    if (!closest || closest.distance > tolerance) {
      this.learningCurrentPracticeSign = null;
      this.learningRecognitionStatus.textContent = 'Pose not matched yet. Adjust your hand or change Practice match tolerance in Settings.';
      return;
    }
    if (this.learningCurrentPracticeSign === closest.sign) return;
    this.learningCurrentPracticeSign = closest.sign;

    const target = this.learningSignSelect.value;
    const success = closest.sign === target;
    const name = closest.sign.replace(/_/g, ' ');
    this.learningFeedback.textContent = success
      ? `Nice work — ${name} matched your trained example.`
      : `Detected ${name}. You are practicing ${target.replace(/_/g, ' ')}.`;
    this.learningRecognitionStatus.textContent = `Personal model match distance: ${closest.distance.toFixed(3)}.`;
    if (success) this.threlte.animateToSign(closest.sign, 650);
    this.addLearningHistory(closest.sign, 'Practice', target, success);
  }

  updateLearningProgress() {
    const selected = this.learningSignSelect ? this.learningSignSelect.value : '';
    const examples = (this.learningData.samples[selected] || []).length;
    document.getElementById('learning-example-count').textContent = String(examples);
    document.getElementById('learning-trained-count').textContent = String(Object.keys(this.learningData.models).length);
    document.getElementById('learning-history-count').textContent = String(this.learningData.history.length);
  }

  renderLearningDictionary() {
    const grid = document.getElementById('workspace-dictionary-grid');
    if (!grid) return;
    grid.innerHTML = '';
    for (const [sign, data] of Object.entries(SIGN_DICTIONARY)) {
      const card = document.createElement('article');
      card.className = 'workspace-dict-card';
      card.dataset.search = `${sign} ${data.en}`.toLowerCase();

      const title = document.createElement('h4');
      title.textContent = sign.replace(/_/g, ' ');
      const meaning = document.createElement('p');
      meaning.textContent = `${data.en} ${data[this.targetLanguage] || data.Hindi}`;
      const actions = document.createElement('div');
      actions.className = 'practice-actions';
      const practiceButton = document.createElement('button');
      practiceButton.className = 'workspace-primary-button';
      practiceButton.type = 'button';
      practiceButton.textContent = 'Practice this sign';
      practiceButton.addEventListener('click', () => {
        this.learningSignSelect.value = sign;
        this.updateLearningSignDetails();
        this.showLearningPanel('practice');
        this.learningFeedback.textContent = `Selected ${sign.replace(/_/g, ' ')}. Capture examples and train it to practice your own pose.`;
      });
      const previewButton = document.createElement('button');
      previewButton.className = 'workspace-secondary-button';
      previewButton.type = 'button';
      previewButton.textContent = 'Preview 3D pose';
      previewButton.addEventListener('click', () => {
        this.handleConfirmedSign(sign, 0.99);
        this.closeLearningWorkspace();
      });
      actions.append(practiceButton, previewButton);
      card.append(title, meaning, actions);
      grid.appendChild(card);
    }
  }

  addLearningHistory(sign, source, expected = '', success = true) {
    const data = SIGN_DICTIONARY[sign] || { en: sign.replace(/_/g, ' '), Hindi: sign };
    this.learningData.history.unshift({
      timestamp: new Date().toISOString(),
      sign,
      source,
      expected,
      success,
      english: data.en,
      language: this.targetLanguage,
      regional: data[this.targetLanguage] || data.Hindi
    });
    this.learningData.history = this.learningData.history.slice(0, 100);
    this.saveLearningData();
    this.renderLearningHistory();
    this.updateLearningProgress();
  }

  renderLearningHistory() {
    const list = document.getElementById('learning-history-list');
    if (!list) return;
    list.innerHTML = '';
    if (!this.learningData.history.length) {
      const empty = document.createElement('p');
      empty.className = 'history-empty';
      empty.textContent = 'No activity yet. Practice a trained sign or use the 3D studio to build your history.';
      list.appendChild(empty);
      return;
    }
    for (const item of this.learningData.history) {
      const entry = document.createElement('article');
      entry.className = 'history-entry';
      const time = document.createElement('time');
      time.dateTime = item.timestamp;
      const parsedTime = new Date(item.timestamp);
      time.textContent = Number.isNaN(parsedTime.getTime()) ? item.timestamp : parsedTime.toLocaleString();
      const title = document.createElement('strong');
      title.textContent = `${item.success ? '✓' : '✕'} ${String(item.sign).replace(/_/g, ' ')}`;
      const detail = document.createElement('p');
      detail.textContent = `${item.source}${item.expected ? ` · target: ${String(item.expected).replace(/_/g, ' ')}` : ''} · ${item.english}`;
      const translation = document.createElement('p');
      translation.textContent = `${item.language}: ${item.regional}`;
      entry.append(time, title, detail, translation);
      list.appendChild(entry);
    }
  }

  exportLearningHistory() {
    const blob = new Blob([JSON.stringify(this.learningData.history, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'hermes-learning-history.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    document.getElementById('learning-history-feedback').textContent = 'History exported as JSON.';
  }

  clearLearningHistory() {
    if (!this.learningData.history.length) {
      document.getElementById('learning-history-feedback').textContent = 'There is no history to clear.';
      return;
    }
    if (!window.confirm('Clear all learning and practice history from this browser?')) return;
    this.learningData.history = [];
    const saved = this.saveLearningData();
    this.renderLearningHistory();
    this.updateLearningProgress();
    document.getElementById('learning-history-feedback').textContent = saved
      ? 'Learning history cleared.'
      : 'History was cleared for this session, but the browser could not save the change.';
  }

  async checkWebGestureModel() {
    try {
      const response = await fetch('/api/v1/gesture/model');
      if (!response.ok) throw new Error(`Model status request failed (${response.status}).`);
      const modelInfo = await response.json();
      this.webGestureModelAvailable = modelInfo.available === true
        && ['HELLO', 'STOP', 'RECEIVE'].every((label) => modelInfo.labels.includes(label));
      if (this.webGestureModelAvailable) {
        const statusText = document.getElementById('system-status-text');
        if (statusText) statusText.textContent = 'Trained HELLO / STOP / RECEIVE model ready';
      } else {
        const statusText = document.getElementById('system-status-text');
        if (statusText) statusText.textContent = 'No trained target-sign model; geometric fallback is active';
      }
    } catch (error) {
      const statusText = document.getElementById('system-status-text');
      if (statusText) statusText.textContent = `Trained sign model unavailable: ${error.message}`;
    }
  }

  createWebGestureFrame(hands) {
    const frame = new Array(126).fill(0);
    const orderedHands = (hands || []).slice(0, 2).sort((a, b) => a[0].x - b[0].x);
    orderedHands.forEach((landmarks, handIndex) => {
      landmarks.forEach((point, pointIndex) => {
        const offset = handIndex * 63 + pointIndex * 3;
        frame[offset] = point.x;
        frame[offset + 1] = point.y;
        frame[offset + 2] = point.z || 0;
      });
    });
    return frame;
  }

  normalizeWebGestureWindow(frames) {
    const firstFrame = frames.find((frame) => frame.some((value) => value !== 0));
    if (!firstFrame) return null;

    const activeHands = [];
    for (let handIndex = 0; handIndex < 2; handIndex++) {
      const start = handIndex * 63;
      const hand = firstFrame.slice(start, start + 63);
      if (hand.some((value) => value !== 0)) activeHands.push(hand);
    }
    if (!activeHands.length) return null;

    const origin = [0, 0, 0];
    const widths = [];
    for (const hand of activeHands) {
      for (let axis = 0; axis < 3; axis++) origin[axis] += hand[axis] / activeHands.length;
      const indexMcp = [hand[15], hand[16], hand[17]];
      const pinkyMcp = [hand[51], hand[52], hand[53]];
      const width = Math.hypot(...indexMcp.map((value, axis) => value - pinkyMcp[axis]));
      if (width > 0.01) widths.push(width);
    }
    const scale = Math.max(widths.length ? widths.reduce((sum, width) => sum + width, 0) / widths.length : 0.1, 0.05);

    return frames.map((frame) => {
      const normalized = frame.slice();
      for (let handIndex = 0; handIndex < 2; handIndex++) {
        const start = handIndex * 63;
        const hand = frame.slice(start, start + 63);
        if (!hand.some((value) => value !== 0)) continue;
        for (let pointIndex = 0; pointIndex < 21; pointIndex++) {
          for (let axis = 0; axis < 3; axis++) {
            const index = start + pointIndex * 3 + axis;
            normalized[index] = (frame[index] - origin[axis]) / scale;
          }
        }
      }
      return normalized;
    });
  }

  async requestWebGesturePrediction() {
    const now = performance.now();
    if (this.webGesturePredictionPending || now - this.webGestureLastPredictionAt < 400 || this.webGestureFrames.length < 30) return;

    const sequence = this.normalizeWebGestureWindow(this.webGestureFrames.slice(-30));
    if (!sequence) return;
    this.webGesturePredictionPending = true;
    this.webGestureLastPredictionAt = now;
    try {
      const response = await fetch('/api/v1/gesture/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sequence })
      });
      if (!response.ok) throw new Error(`Gesture prediction failed (${response.status}).`);
      const result = await response.json();
      if (result.sign === 'OTHER' || result.confidence < 0.80) {
        this.webGestureCandidate = null;
        this.webGestureCandidateCount = 0;
        return;
      }
      if (result.sign === this.webGestureCandidate) {
        this.webGestureCandidateCount++;
      } else {
        this.webGestureCandidate = result.sign;
        this.webGestureCandidateCount = 1;
      }
      if (this.webGestureCandidateCount >= 2 && this.currentSign !== result.sign) {
        this.handleConfirmedSign(result.sign, result.confidence);
      }
    } catch (error) {
      this.webGestureModelAvailable = false;
      const statusText = document.getElementById('system-status-text');
      if (statusText) statusText.textContent = `Trained sign prediction unavailable: ${error.message}`;
    } finally {
      this.webGesturePredictionPending = false;
    }
  }

  initMediaPipeHands() {
    if (typeof Hands === 'undefined' || typeof Camera === 'undefined') {
      const message = 'MediaPipe camera libraries did not load. Check your internet connection and refresh.';
      document.getElementById('system-status-text').textContent = message;
      this.fpsBadge.textContent = 'MEDIAPIPE OFFLINE';
      this.learningCameraLabel.textContent = 'CAMERA UNAVAILABLE';
      this.learningRecognitionStatus.textContent = message;
      return;
    }
    const hands = new Hands({
      locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
    });
    this.handsInstance = hands;

    hands.setOptions({
      maxNumHands: 2,
      modelComplexity: 1,
      minDetectionConfidence: 0.60,
      minTrackingConfidence: 0.55
    });

    let lastFpsTick = performance.now();
    let frameCount = 0;

    hands.onResults((results) => {
      const detectedHands = results.multiHandLandmarks || [];
      this.captureLearningLandmarks(detectedHands);
      this.processLearningPractice(detectedHands);
      this.drawLearningSkeleton(detectedHands);

      // 1. Update FPS
      frameCount++;
      const now = performance.now();
      if (now - lastFpsTick >= 1000) {
        const fps = Math.round((frameCount * 1000) / (now - lastFpsTick));
        this.fpsBadge.textContent = `FPS: ${fps}`;
        frameCount = 0;
        lastFpsTick = now;
      }

      // 2. Draw 2D Skeleton on PIP Canvas
      this.drawPipSkeleton(results);

      // 3. Update 3D Hands in Threlte Scene for both-hand gestures
      if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
        this.threlte.updateFromLandmarks(results.multiHandLandmarks);
      }

      if (!results.multiHandLandmarks || results.multiHandLandmarks.length === 0) {
        this.webGestureFrames = [];
        this.webGestureCandidate = null;
        this.webGestureCandidateCount = 0;
        this.resetRecognitionState();
        return;
      }

      if (this.webGestureModelAvailable) {
        this.webGestureFrames.push(this.createWebGestureFrame(detectedHands));
        this.webGestureFrames = this.webGestureFrames.slice(-30);
        this.updateFingerChips(this.gestureDetector.getFingerStates(detectedHands[0]));
        this.requestWebGesturePrediction();
        return;
      }

      // Use geometric recognition until the local three-sign model is trained.
      const detection = this.gestureDetector.processResults(detectedHands);
      this.updateFingerChips(detection.fingerStates);

      if (!detection.sign || detection.confidence < 0.70) {
        const statusText = document.getElementById('system-status-text');
        if (statusText) statusText.textContent = 'AI verifying hand shape and finger alignment';
        return;
      }

      if (this.currentSign === detection.sign) {
        const statusText = document.getElementById('system-status-text');
        if (statusText) statusText.textContent = 'Gesture confirmed and stabilized';
        return;
      }

      const statusText = document.getElementById('system-status-text');
      if (statusText) statusText.textContent = 'AI confirmed gesture: ' + detection.sign.replace(/_/g, ' ');
      this.handleConfirmedSign(detection.sign, detection.confidence);
    });

    // Start Camera Stream
    this.camera = new Camera(this.webcamVideo, {
      onFrame: async () => {
        await hands.send({ image: this.webcamVideo });
      },
      width: 640,
      height: 480
    });

    this.camera.start().then(() => {
      this.isCameraRunning = true;
      document.getElementById('system-status-text').textContent = "Live Stream Active";
      this.syncLearningCameraPreview();
    }).catch(err => {
      this.startDirectCameraFallback(err);
    });
  }

  drawPipSkeleton(results) {
    const w = this.webcamCanvas.width = this.webcamVideo.videoWidth || 320;
    const h = this.webcamCanvas.height = this.webcamVideo.videoHeight || 240;
    this.webcamCtx.clearRect(0, 0, w, h);

    if (!results.multiHandLandmarks) return;

    for (const landmarks of results.multiHandLandmarks) {
      // Draw Connections
      this.webcamCtx.strokeStyle = "#06b6d4";
      this.webcamCtx.lineWidth = 2.5;

      const connections = [
        [0,1],[1,2],[2,3],[3,4],
        [0,5],[5,6],[6,7],[7,8],
        [0,9],[9,10],[10,11],[11,12],
        [0,13],[13,14],[14,15],[15,16],
        [0,17],[17,18],[18,19],[19,20]
      ];

      for (const [a, b] of connections) {
        this.webcamCtx.beginPath();
        this.webcamCtx.moveTo(landmarks[a].x * w, landmarks[a].y * h);
        this.webcamCtx.lineTo(landmarks[b].x * w, landmarks[b].y * h);
        this.webcamCtx.stroke();
      }

      // Draw Keypoint Nodes
      for (let i = 0; i < landmarks.length; i++) {
        const pt = landmarks[i];
        this.webcamCtx.beginPath();
        this.webcamCtx.arc(pt.x * w, pt.y * h, 3.5, 0, 2 * Math.PI);
        this.webcamCtx.fillStyle = (i === 4 || i === 8 || i === 12 || i === 16 || i === 20) ? "#a855f7" : "#38bdf8";
        this.webcamCtx.fill();
      }
    }
  }

  drawLearningSkeleton(hands) {
    const canvas = this.learningCanvas;
    const context = this.learningCanvasContext;
    const width = canvas.width = this.learningVideo.videoWidth || 640;
    const height = canvas.height = this.learningVideo.videoHeight || 480;
    context.clearRect(0, 0, width, height);
    if (!hands.length) return;

    const connections = [
      [0,1],[1,2],[2,3],[3,4],
      [0,5],[5,6],[6,7],[7,8],
      [0,9],[9,10],[10,11],[11,12],
      [0,13],[13,14],[14,15],[15,16],
      [0,17],[17,18],[18,19],[19,20]
    ];

    for (const landmarks of hands) {
      context.strokeStyle = '#86d3b1';
      context.lineWidth = 2.5;
      for (const [start, end] of connections) {
        context.beginPath();
        context.moveTo(landmarks[start].x * width, landmarks[start].y * height);
        context.lineTo(landmarks[end].x * width, landmarks[end].y * height);
        context.stroke();
      }
      for (const point of landmarks) {
        context.beginPath();
        context.arc(point.x * width, point.y * height, 3, 0, 2 * Math.PI);
        context.fillStyle = '#d5a160';
        context.fill();
      }
    }
  }

  updateFingerChips(states) {
    if (!states) return;
    const chips = {
      thumb: document.getElementById('chip-thumb'),
      index: document.getElementById('chip-index'),
      middle: document.getElementById('chip-middle'),
      ring: document.getElementById('chip-ring'),
      pinky: document.getElementById('chip-pinky')
    };

    for (const [finger, chip] of Object.entries(chips)) {
      if (states[finger]) {
        chip.classList.add('extended');
      } else {
        chip.classList.remove('extended');
      }
    }
  }

  resetRecognitionState() {
    this.currentSign = null;
    this.lastRecognizeTime = 0;
    this.hudSignName.textContent = 'No sign';
    this.hudIntentChip.textContent = 'READY';
    this.hudConfVal.textContent = '0%';
    this.hudConfFill.style.width = '0%';
    this.hudEnglishText.textContent = 'Waiting for sign input...';
    this.hudRegionalText.textContent = 'प्रतीक्षा कर रहे हैं...';
    const statusText = document.getElementById('system-status-text');
    if (statusText) statusText.textContent = 'AI is waiting for a clear hand pose';
  }

  handleConfirmedSign(signName, confidence) {
    const now = performance.now();

    if (this.currentSign === signName) {
      return; // Strictly suppress repeated identical signs while the same pose is active.
    }

    if (signName !== 'HELLO' && this.currentSign && this.currentSign !== signName && (now - this.lastRecognizeTime < 1200)) {
      return; // Prevent rapid sign interruption while a sign is still fresh.
    }

    this.currentSign = signName;
    this.lastRecognizeTime = now;

    // 1. Update UI HUD
    this.updateHUD(signName, confidence);
    this.addLearningHistory(signName, '3D Studio');

    // 2. Animate 3D Hand Avatar into the sign pose
    this.threlte.animateToSign(signName, 650);

    // 3. Trigger Theatre.js pulse
    this.theatre.triggerRecognitionPulse();

    // 4. Request Translation & Speech from FastAPI backend (with offline fallback)
    this.requestBackendTranslation(signName);
  }

  updateHUD(signName, confidence) {
    const data = SIGN_DICTIONARY[signName] || { en: signName, Hindi: signName };
    
    this.hudSignName.textContent = signName.replace(/_/g, ' ');
    this.hudConfVal.textContent = `${Math.round(confidence * 100)}%`;
    this.hudConfFill.style.width = `${Math.round(confidence * 100)}%`;

    // Intent detection
    let intent = "COMMUNICATION";
    if (["EMERGENCY", "HELP", "STOP", "PAIN_HURT", "MEDICINE_PILL"].includes(signName)) intent = "EMERGENCY_SOS";
    else if (["WATER", "FOOD_EAT", "CALL_ME", "SLEEP_TIRED"].includes(signName)) intent = "PHYSICAL_NEED";
    else if (["HELLO", "NAMASTE_PLEASE", "THANK_YOU", "SALUTE"].includes(signName)) intent = "GREETING";
    else if (["I_LOVE_YOU", "PEACE_VICTORY", "HEART_HANDS"].includes(signName)) intent = "AFFECTION";

    this.hudIntentChip.textContent = intent;
    this.hudEnglishText.textContent = data.en;

    const regional = data[this.targetLanguage] || data["Hindi"];
    this.hudRegionalText.textContent = regional;
  }

  async requestBackendTranslation(signName) {
    const data = SIGN_DICTIONARY[signName];
    const englishText = data ? data.en : signName.replace(/_/g, ' ');
    const regionalText = data ? (data[this.targetLanguage] || data["Hindi"]) : signName;

    try {
      // Send translation request to local FastAPI backend
      const res = await fetch('http://localhost:8000/api/v1/agent/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tokens: [signName],
          target_language: this.targetLanguage,
          synthesize_audio: true
        })
      });

      if (res.ok) {
        const json = await res.json();
        if (json.english_sentence) {
          this.hudEnglishText.textContent = json.english_sentence;
        }
        if (json.regional_text) {
          this.hudRegionalText.textContent = json.regional_text;
        }
        if (json.audio_url) {
          // Play Edge-TTS neural speech audio from backend
          this.playAudioUrl(`http://localhost:8000${json.audio_url}`);
          return;
        }
      }
    } catch (e) {
      // Backend is offline, fall back directly to browser Web Speech API
    }

    this.hudEnglishText.textContent = englishText;
    this.hudRegionalText.textContent = regionalText;

    // Client-side speech synthesis fallback
    this.speakText(regionalText, this.targetLanguage);
  }

  playAudioUrl(url) {
    this.audioWavebars.classList.add('playing');
    this.audioPlayer.src = url;
    this.audioPlayer.play().catch(() => {});
    this.audioPlayer.onended = () => {
      this.audioWavebars.classList.remove('playing');
    };
  }

  speakText(text, language) {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    this.audioWavebars.classList.add('playing');
    const utterance = new SpeechSynthesisUtterance(text);

    const langCodes = {
      "Hindi": "hi-IN", "Tamil": "ta-IN", "Telugu": "te-IN", "Kannada": "kn-IN",
      "Bengali": "bn-IN", "Marathi": "mr-IN", "Gujarati": "gu-IN", "Malayalam": "ml-IN"
    };
    utterance.lang = langCodes[language] || "hi-IN";
    utterance.rate = 0.95;

    utterance.onend = () => {
      this.audioWavebars.classList.remove('playing');
    };
    utterance.onerror = () => {
      this.audioWavebars.classList.remove('playing');
    };

    window.speechSynthesis.speak(utterance);
  }

  renderQuickSignStrip() {
    const strip = document.getElementById('quick-sign-strip');
    strip.innerHTML = '';

    const popularSigns = Object.keys(SIGN_DICTIONARY);
    popularSigns.forEach(sign => {
      const btn = document.createElement('button');
      btn.className = 'sign-chip-btn';
      btn.textContent = sign.replace(/_/g, ' ');
      btn.addEventListener('click', () => {
        this.handleConfirmedSign(sign, 0.98);
      });
      strip.appendChild(btn);
    });
  }

  renderDictionaryDrawer() {
    const container = document.getElementById('dict-items-container');
    container.innerHTML = '';

    for (const [sign, data] of Object.entries(SIGN_DICTIONARY)) {
      const card = document.createElement('div');
      card.className = 'dict-card';
      card.setAttribute('data-sign', sign);

      card.innerHTML = `
        <div class="dict-card-header">
          <span class="dict-card-name">${sign.replace(/_/g, ' ')}</span>
          <span style="font-size:0.7rem; color:#a855f7; font-weight:700;">3D PREVIEW ➔</span>
        </div>
        <p class="dict-card-desc">${data.en}</p>
        <div class="dict-card-languages">
          <span>🇮🇳 <b>Hi:</b> ${data.Hindi}</span>
        </div>
      `;

      card.addEventListener('click', () => {
        this.handleConfirmedSign(sign, 0.99);
        document.getElementById('drawer-dict').classList.remove('open');
      });

      container.appendChild(card);
    }
  }

  appendChatMessage(text, role) {
    const stream = document.getElementById('chat-stream');
    const bubble = document.createElement('div');
    bubble.className = `chat-bubble ${role}`;
    bubble.textContent = text;
    stream.appendChild(bubble);
    stream.scrollTop = stream.scrollHeight;
  }

  generateHermesReply(input) {
    const q = input.toLowerCase();
    if (q.includes('sos') || q.includes('emergency')) {
      return "🚨 If you or someone is in danger, press the red SOS Emergency button in the header or perform the EMERGENCY gesture in the camera feed.";
    }
    if (q.includes('sign') || q.includes('gesture') || q.includes('how to')) {
      return "🤟 The 3D Studio supports 60+ gestures! Click on any sign in the bottom strip or open the 📖 Sign Dictionary to preview its 3D hand pose and translations in 8 Indian languages.";
    }
    if (q.includes('language') || q.includes('hindi') || q.includes('tamil')) {
      return "🌐 You can change the target voice and regional language anytime using the language selector dropdown in the top bar.";
    }
    return `🤖 Hermes Agent here! I am monitoring your signs in real time and translating them with high-fidelity 3D hand poses and expressive speech.`;
  }
}

// Instantiate on DOM load
window.addEventListener('DOMContentLoaded', () => {
  window.hermesApp = new App();
});
