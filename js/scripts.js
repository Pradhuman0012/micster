/* MICSTER — built-in script library (seed data) */

const EVENT_TYPES = [
  'Wedding', 'Sangeet', 'Haldi', 'Mehndi',
  'DJ Night', 'Engagement', 'Reception', 'Mahila Sangeet', 'Corporate Events'
];

// What a programme item is, so the run sheet can show what's left: games, entries, dances…
const SEGMENT_KINDS = ['entry', 'dance', 'game', 'question', 'speech', 'ritual', 'other'];

const SCRIPT_CATEGORIES = [
  'Opening & Welcome', 'Couple Introduction', 'Family Introduction',
  'Performance Introduction', 'Performance Transitions', 'Funny Scripts',
  'Emotional Moments', 'Closing Scripts'
];

const LANGUAGES = ['Hinglish', 'Hindi', 'English'];
const TONES = ['Formal', 'Energetic', 'Romantic', 'Funny', 'Emotional'];

const SCRIPT_DATA = [
  {
    id: 's01', type: 'script', category: 'Opening & Welcome', event: 'Wedding',
    language: 'Hinglish', tone: 'Formal',
    title: 'Grand Wedding Welcome',
    content: `Namaskar, good evening, aur aap sabhi ka is khoobsurat shaam mein tahe dil se swagat hai!

Aaj ki ye raat sirf ek shaadi nahi, do dilon, do parivaaron aur do duniyaon ka milan hai.

Jo log door-door se aaye hain, traffic se lade hain, aur phir bhi muskurate hue yahan pahunche hain — aapke pyaar ke bina ye jashn adhoora tha.

Toh chaliye, ek zordaar taali ke saath is shaam ki shuruaat karte hain!`
  },
  {
    id: 's02', type: 'script', category: 'Opening & Welcome', event: 'Sangeet',
    language: 'Hinglish', tone: 'Energetic',
    title: 'Sangeet Night Kick-off',
    content: `Ladies and gentlemen, volume thoda upar kijiye, kyunki aaj raat hum sirf gaane nahi sunenge — aaj raat hum unhe jiyenge!

Ladkiwale ready hain? Ek baar shor!
Ladkewale ready hain? Isse zyada shor chahiye!

Aaj ka rule simple hai — jo naachega wahi asli rishtedaar kehlaayega.
Toh seat belts khol dijiye, kyunki Sangeet Express ab chalne wali hai!`
  },
  {
    id: 's03', type: 'script', category: 'Opening & Welcome', event: 'Haldi',
    language: 'Hindi', tone: 'Energetic',
    title: 'हल्दी की रस्म – स्वागत',
    content: `सुप्रभात दोस्तों! पीले रंग में सजे आप सभी को देखकर लग रहा है जैसे आज सूरज खुद इस आंगन में उतर आया हो।

हल्दी सिर्फ़ एक रस्म नहीं, ये आशीर्वाद है — कि आने वाली ज़िंदगी में भी इतनी ही चमक और इतनी ही मिठास बनी रहे।

तो चलिए, सबसे पहले घर के बड़ों को बुलाते हैं, जो इस रस्म की शुरुआत करेंगे। ज़ोरदार तालियाँ!`
  },
  {
    id: 's04', type: 'script', category: 'Opening & Welcome', event: 'Corporate Events',
    language: 'English', tone: 'Formal',
    title: 'Corporate Gala Welcome',
    content: `Good evening, distinguished guests, partners and team members.

On behalf of the leadership team, a very warm welcome to tonight's Annual Excellence Evening.

Tonight we celebrate the people behind the numbers — the late nights, the bold ideas and the quiet effort that made this year remarkable.

Before we begin, a gentle request to keep your phones on silent. Let's start the evening with a big round of applause for every person in this room.`
  },
  {
    id: 's05', type: 'script', category: 'Couple Introduction', event: 'Wedding',
    language: 'Hinglish', tone: 'Romantic',
    title: 'Couple Entry – Varmala',
    content: `Ab woh pal aa gaya hai jiska intezaar sirf hum nahi, khud waqt bhi kar raha tha.

Ek taraf hai woh ladka jo kehta tha "main shaadi nahi karunga"…
Aur doosri taraf hai woh ladki jisne ek muskaan mein uska poora plan cancel kar diya!

Lights dim kijiye, phones ready rakhiye, aur zordaar taaliyon ke saath swagat kijiye hamare aaj ke hero aur heroine ka —
Somesh aur Pooja!`
  },
  {
    id: 's06', type: 'script', category: 'Couple Introduction', event: 'Engagement',
    language: 'Hinglish', tone: 'Romantic',
    title: 'Ring Ceremony Introduction',
    content: `Kehte hain rishte aasmaan mein bante hain, par unki angoothi zameen par pehnayi jaati hai!

Aaj hum gawah banenge ek aise vaade ke, jo ek chhoti si ring mein bandh kar zindagi bhar ka saath ban jaayega.

Main request karunga dono parivaaron se ki stage ke paas aa jaayein, aur aap sab taaliyon ke saath swagat kijiye hamare pyaare couple ka!`
  },
  {
    id: 's07', type: 'script', category: 'Family Introduction', event: 'Wedding',
    language: 'Hindi', tone: 'Formal',
    title: 'परिवार का परिचय',
    content: `किसी भी शादी की असली नींव होता है परिवार।

आइए, मंच पर आमंत्रित करते हैं दुल्हन के माता-पिता को — जिन्होंने अपनी बेटी को सिर्फ़ पाला नहीं, बल्कि उसे उड़ना सिखाया।

और उनके साथ, दूल्हे के माता-पिता — जो आज एक बेटी को अपने घर का हिस्सा बनाने जा रहे हैं।

दोनों परिवारों का ज़ोरदार तालियों से स्वागत कीजिए!`
  },
  {
    id: 's08', type: 'script', category: 'Family Introduction', event: 'Sangeet',
    language: 'Hinglish', tone: 'Funny',
    title: 'Mama-Mami & Chacha-Chachi Intro',
    content: `Har shaadi mein kuch log hote hain jo bina mic ke bhi announcement kar dete hain — inhe kehte hain Mama ji!

Aur jinke bina koi function time par shuru nahi hota… kyunki woh khud late aate hain — swagat kijiye Chacha-Chachi ka!

Mazaak apni jagah, par sach ye hai ki inhi logon ki wajah se is ghar ki har khushi do-guni ho jaati hai.
Ek zordaar taali hamare pyaare parivaar ke liye!`
  },
  {
    id: 's09', type: 'script', category: 'Performance Introduction', event: 'Sangeet',
    language: 'Hinglish', tone: 'Energetic',
    title: "Bride's Squad Dance Intro",
    content: `Ab stage par aa rahi hain woh ladkiyan jinhone pichhle ek mahine se practice ke naam par sirf group chat chalaaya hai!

Par mazaak chhodiye — aaj ye stage par aag lagaane wali hain.

Dulhan ki sabse pyaari saheliyan, jinke bina uski har kahani adhoori hai —
Please welcome… The Bride Squad!`
  },
  {
    id: 's10', type: 'script', category: 'Performance Introduction', event: 'Sangeet',
    language: 'Hinglish', tone: 'Emotional',
    title: "Parents' Performance Intro",
    content: `Ab jo performance aane wali hai, uske liye koi choreographer nahi tha — sirf dil tha.

Jinhone hamesha apne bachchon ko stage par chamakte dekha, aaj woh khud stage par aa rahe hain.

Ye dance perfect ho ya na ho, par isse zyada khoobsurat aaj kuch nahi hoga.
Khade ho kar swagat kijiye — dulhan ke Mummy-Papa!`
  },
  {
    id: 's11', type: 'script', category: 'Performance Transitions', event: 'Sangeet',
    language: 'Hinglish', tone: 'Energetic',
    title: 'Between Performances Filler',
    content: `Wah! Kya performance thi! Ek baar phir se zordaar taali!

Jab tak agli team stage ke peeche apne dupatte aur nerves dono sambhaal rahi hai, chaliye ek chhota sa sawaal —
Yahan sabse pehle kaun pahuncha tha? Haath upar!

Aur sabse late kaun aaya? Koi haath nahi uthaega, pata hai mujhe!

Chaliye, agli performance ready hai…`
  },
  {
    id: 's12', type: 'script', category: 'Performance Transitions', event: 'DJ Night',
    language: 'Hinglish', tone: 'Energetic',
    title: 'DJ Handover',
    content: `Bahut ho gaya formal function! Ab waqt hai asli party ka!

Saare uncles apni jackets utaar lijiye, aunties apni heels ka faisla kar lijiye — kyunki dance floor ab khul chuka hai!

Decks par aa rahe hain aaj raat ke music ke jaadugar —
DJ, ek dhamakedaar beat ho jaaye!`
  },
  {
    id: 's13', type: 'script', category: 'Funny Scripts', event: 'Sangeet',
    language: 'Hinglish', tone: 'Funny',
    title: 'Jiju vs Saali Banter',
    content: `Shaadi mein sabse badi jung India-Pakistan nahi hoti — Jiju vs Saaliyon ki hoti hai!

Jiju, ek baat yaad rakhiyega — shaadi ke baad aap ghar ke damaad nahi, saaliyon ke ATM ban jaayenge.

Joota chupaai ki rate abhi se fix kar lijiye, kyunki market mein inflation bahut hai!

Chaliye saaliyon, ek baar shor macha ke batao — kitne mein deal hogi?`
  },
  {
    id: 's14', type: 'script', category: 'Funny Scripts', event: 'Mehndi',
    language: 'Hinglish', tone: 'Funny',
    title: 'Mehndi Ka Rang Game',
    content: `Kehte hain mehndi ka rang jitna gehra, pati ka pyaar utna gehra.

Toh dulha ji, abhi se dua karna shuru kar dijiye!

Aur yahan baithi saari ladkiyon se request hai — apni mehndi ki photo mujhe mat dikhaiye, apni mummy ko dikhaiye… rishta wahi pakka karengi!

Chaliye, ek chhota sa game khelte hain — sabse sundar mehndi wali ko milega special gift!`
  },
  {
    id: 's15', type: 'script', category: 'Funny Scripts', event: 'Reception',
    language: 'Hinglish', tone: 'Funny',
    title: 'Audience Ice Breaker',
    content: `Main dekh raha hoon kuch log abhi bhi buffet ki taraf dekh rahe hain — chinta mat kijiye, khaana kahin nahi bhaagega!

Ek kaam kijiye, apne bagal wale ko dekhiye aur boliye — "Aap bahut acche lag rahe ho!"

Dekha? Ek second mein mahaul badal gaya!
Aaj ka bas yahi formula hai — muskurao, taali bajao, aur photo mein achhe dikho!`
  },
  {
    id: 's16', type: 'script', category: 'Emotional Moments', event: 'Wedding',
    language: 'Hindi', tone: 'Emotional',
    title: 'विदाई का पल',
    content: `कुछ पल ऐसे होते हैं जिन्हें शब्दों में बाँधना मुश्किल होता है।

जिस आँगन में वो खेली, जिस घर की हर दीवार ने उसकी हँसी सुनी — आज वो उसी घर को आशीर्वाद देकर एक नए सफ़र पर निकल रही है।

माँ की आँखों में आँसू हैं, पर दिल में दुआएँ हैं। पापा चुप हैं, पर उनकी चुप्पी सब कह रही है।

आइए, हम सब मिलकर इस बेटी को प्यार और आशीर्वाद के साथ विदा करें।`
  },
  {
    id: 's17', type: 'script', category: 'Emotional Moments', event: 'Sangeet',
    language: 'Hinglish', tone: 'Emotional',
    title: 'Tribute to Father of the Bride',
    content: `Har ladki ka pehla hero uske papa hote hain.

Jinhone uski pehli cycle ko peeche se pakad kar rakha, aur aaj — chupke se — uska haath kisi aur ke haath mein de rahe hain.

Papa kabhi kehte nahi, par unka har sacrifice keh deta hai.

Main request karunga, ek pal ke liye sab khade ho kar is pita ke liye taali bajaayein.`
  },
  {
    id: 's18', type: 'script', category: 'Closing Scripts', event: 'Sangeet',
    language: 'Hinglish', tone: 'Energetic',
    title: 'Sangeet Night Closing',
    content: `Aaj ki raat ne saabit kar diya ki is parivaar mein talent ki koi kami nahi — bas sharam thodi zyada thi, jo ab khatam ho chuki hai!

Saare performers, saare parivaar, aur aap sabhi mehmaanon ka dil se shukriya.

Kal milte hain shaadi mein — wahi energy, wahi pyaar, aur please… wahi outfits nahi!

Good night, aur ek aakhri zordaar taali!`
  },
  {
    id: 's19', type: 'script', category: 'Closing Scripts', event: 'Reception',
    language: 'Hinglish', tone: 'Formal',
    title: 'Reception Thank You',
    content: `Aaj ki is shaam ko yaadgaar banane ke liye aap sabhi ka bahut-bahut shukriya.

Dono parivaaron ki taraf se hum aapka aabhaar vyakt karte hain — aapki duaayein hi is naye jode ki sabse badi daulat hain.

Dinner tayyar hai, aur dance floor abhi bhi khula hai.
Is khoobsurat jode ko apna aashirwaad dete rahiye. Dhanyavaad!`
  },
  {
    id: 's20', type: 'script', category: 'Closing Scripts', event: 'Corporate Events',
    language: 'English', tone: 'Formal',
    title: 'Corporate Closing Note',
    content: `As we come to the end of a wonderful evening, a heartfelt thank you to our leadership, our partners and every team member who made this possible.

Congratulations once again to all tonight's award winners.

Dinner is now being served in the main lounge. Please stay, connect and celebrate.

Thank you, and good night.`
  },
  {
    id: 's21', type: 'script', category: 'Couple Introduction', event: 'Mehndi',
    language: 'Hinglish', tone: 'Romantic',
    title: 'Mehndi Bride Entry',
    content: `Hathon mein mehndi, aankhon mein sapne, aur chehre par woh sharmeeli si muskaan…

Ab entry ho rahi hai aaj ki shaam ki sabse khoobsurat mehmaan ki!

Phoolon ki chaadar ke neeche, apni saheliyon ke saath — swagat kijiye hamari pyaari dulhan ka!`
  },

  // ---- Openings for any occasion (shown as options inside every event) ----
  {
    id: 's33', type: 'script', category: 'Opening & Welcome', event: 'All Events',
    language: 'Hinglish', tone: 'Romantic',
    title: 'Shayari Se Shuruaat',
    content: `Shaam bhi khoobsurat hai, mehfil bhi jawaan hai,
Har chehre pe khushi, har dil mein armaan hai.

Namaskar, aur aap sabhi ka dil se swagat hai!

Aaj hum yahan ek aisi kahaani ka jashn manane aaye hain jo do dilon se shuru hui aur aaj do parivaaron tak pahunch gayi.

Toh chaliye, taaliyon ke saath is shaam ki shuruaat karte hain!`
  },
  {
    id: 's34', type: 'script', category: 'Opening & Welcome', event: 'All Events',
    language: 'Hinglish', tone: 'Energetic',
    title: 'Two-Anchor Opening',
    content: `ANCHOR 1:
"Good evening, ladies and gentlemen! Kaise hain aap sab?"

ANCHOR 2:
"Arre, itni dheemi awaaz? Shaadi ka ghar hai, thoda zor se boliye — kaise hain aap sab?!"

ANCHOR 1:
"Ab lagi na baat! Aaj ki shaam hai pyaar, parivaar aur dher saari masti ki."

ANCHOR 2:
"Aur hum dono yahan hain ye pakka karne ke liye ki aaj koi bhi kursi se chipka na rahe!"

ANCHOR 1:
"Toh ek zordaar taali ke saath — shuru karte hain aaj ka jashn!"`
  },
  {
    id: 's35', type: 'script', category: 'Opening & Welcome', event: 'All Events',
    language: 'Hinglish', tone: 'Energetic',
    title: 'High-Energy Opening',
    content: `Lights! Music! Aur aap sab!

Kya aap ready hain ek aisi shaam ke liye jo saalon tak yaad rahegi?

Main sun nahi paaya — kya aap READY hain?!

Toh phones nikaal lijiye, dil khol lijiye, aur taaliyon ki barsaat kar dijiye — kyunki show ab shuru hota hai!`
  },
  {
    id: 's36', type: 'script', category: 'Opening & Welcome', event: 'All Events',
    language: 'Hindi', tone: 'Formal',
    title: 'परिवार के साथ शुरुआत',
    content: `आदरणीय बुज़ुर्गों, प्यारे मेहमानों और मेरे सभी दोस्तों को नमस्कार।

हर शुभ काम की शुरुआत बड़ों के आशीर्वाद से होती है। आइए, सबसे पहले दोनों परिवारों के बुज़ुर्गों का तालियों से अभिनंदन करें।

आज का ये उत्सव सिर्फ़ दो लोगों का नहीं, दो परिवारों के मिलन का है।

तो चलिए, प्यार और आशीर्वाद के साथ इस शाम की शुरुआत करते हैं!`
  },

  // ---- Haldi ----
  {
    id: 's22', type: 'script', category: 'Family Introduction', event: 'Haldi',
    language: 'Hinglish', tone: 'Energetic',
    title: 'Haldi Rasm – Family Call',
    content: `Ab waqt hai haldi ki pehli rasm ka!

Sabse pehle main bulana chahunga ghar ki un mahilaon ko jinke aashirwaad ke bina koi rasm shuru nahi hoti — Dadi ji, Nani ji aur Mummy ji!

Unke baad aayengi Bua, Mausi aur Chachi — aur haan, bhabhiyon se request hai thoda dheere, dulhe ka chehra bhi dikhna chahiye!

Dhol shuru kijiye, aur ek zordaar taali!`
  },
  {
    id: 's23', type: 'script', category: 'Funny Scripts', event: 'Haldi',
    language: 'Hinglish', tone: 'Funny',
    title: 'Haldi Ka Rang – Fun Commentary',
    content: `Dosto, haldi ek aisi rasm hai jahan dulhe ko itni izzat se ubtan lagaya jaata hai!

Shaadi ke baad toh face pack bhi khud hi lagana padega.

Aur jo log abhi tak peele kapdon mein nahi aaye — dhyan rakhiye, haldi ka koi bharosa nahi, kab kis par gir jaaye!

Chaliye, ab doston ki baari — jitni haldi, utni masti!`
  },

  // ---- Mehndi ----
  {
    id: 's24', type: 'script', category: 'Opening & Welcome', event: 'Mehndi',
    language: 'Hinglish', tone: 'Energetic',
    title: 'Mehndi Night Welcome',
    content: `Good evening ladies… aur un gentlemen ka bhi swagat jo yahan sirf khaane ke liye aaye hain!

Aaj ki shaam hai mehndi ki — rang, rasm aur dher saari masti ki.

Dulhan ke haathon par aaj jo design banega, usmein ek naam chhupa hoga… aur dulhe raja ko woh naam dhoondhna padega!

Toh dhol taiyaar, geet taiyaar — shuru karte hain mehndi ki raat!`
  },

  // ---- DJ Night: opening + couple call-outs ----
  {
    id: 's31', type: 'script', category: 'Opening & Welcome', event: 'DJ Night',
    language: 'Hinglish', tone: 'Energetic',
    title: 'DJ Night Opening',
    content: `Lights down, volume up!

Aaj ki raat koi formal speech nahi, koi lambi rasm nahi — aaj sirf aur sirf dance hoga!

Har jodi ko aaj floor par bulaya jaayega, har gaana kisi ke naam hoga, aur jo bachega, use DJ khud dhoondh ke laayega!

DJ, pehla beat chalaiye!`
  },
  {
    id: 's25', type: 'script', category: 'Performance Introduction', event: 'DJ Night',
    language: 'Hinglish', tone: 'Romantic',
    title: 'Mummy & Papa – Couple Dance', performers: 'Mummy & Papa', song: 'Tujhe Dekha To – DDLJ',
    content: `Ab dance floor par aane wali hai woh jodi jo kai saalon se is ghar ki asli "superhit film" hai!

Jhagde bhi inke famous hain, aur pyaar bhi.

Aaj bachchon ki shaadi hai, par aaj ki raat inki apni love story ke naam!

DJ, wahi gaana bajaiye jo inke zamaane mein hit tha —
Zordaar taaliyon ke saath swagat kijiye, Mummy aur Papa!`
  },
  {
    id: 's26', type: 'script', category: 'Performance Introduction', event: 'DJ Night',
    language: 'Hinglish', tone: 'Funny',
    title: 'Chacha & Chachi – Couple Dance', performers: 'Chacha & Chachi', song: 'Saat Samundar Paar',
    content: `Ab baari hai us jodi ki jinke bina is ghar ka koi function, function nahi lagta!

Chacha ji kehte hain "main dance nahi karta"… par gaana bajte hi sabse pehle unka pair hilta hai.

Aur Chachi ji? Unhone toh practice bhi chupke-chupke kar li hai!

DJ, unka favourite gaana bajaiye — swagat kijiye Chacha aur Chachi ka!`
  },
  {
    id: 's27', type: 'script', category: 'Performance Introduction', event: 'DJ Night',
    language: 'Hinglish', tone: 'Energetic',
    title: 'Bhaiya & Bhabhi – Couple Dance', performers: 'Bhaiya & Bhabhi', song: 'London Thumakda',
    content: `Ab dance floor par aa rahi hai ghar ki sabse stylish jodi!

Bhabhi ji ke thumke aur Bhaiya ki energy — dono milkar aaj competition khatam karne aaye hain.

Bhaiya, aaj apne shaadi wale moves yaad kar lijiye, Bhabhi sab dekh rahi hain!

Zordaar taaliyon ke saath — Bhaiya aur Bhabhi!`
  },
  {
    id: 's28', type: 'script', category: 'Performance Introduction', event: 'DJ Night',
    language: 'Hinglish', tone: 'Funny',
    title: 'Didi & Jiju – Couple Dance', performers: 'Didi & Jiju', song: 'Kala Chashma',
    content: `Ab baari hai ghar ke sabse VIP mehmaan ki — Jiju ji!

Saal bhar sasural mein inki khaatirdaari hoti hai, aaj thoda kaam bhi karwa lete hain!

Didi toh ready hain, bas Jiju ji ka chashma aur confidence dono pehnna baaki hai.

DJ, beat drop kijiye — Didi aur Jiju!`
  },
  {
    id: 's29', type: 'script', category: 'Performance Introduction', event: 'DJ Night',
    language: 'Hinglish', tone: 'Emotional',
    title: 'Dadaji & Dadiji – Couple Dance', performers: 'Dadaji & Dadiji', song: 'Aaj Kal Tere Mere Pyar Ke Charche',
    content: `Ab main aapse ek request karna chahta hoon — sab log khade ho jaiye.

Kyunki ab floor par aa rahi hai is parivaar ki sabse purani aur sabse pyaari love story.

Pachaas saal ka saath, anginat yaadein — aur aaj bhi ek-doosre ka haath waise hi pakadte hain.

Taaliyon ke saath swagat kijiye — Dadaji aur Dadiji!`
  },
  {
    id: 's30', type: 'script', category: 'Performance Introduction', event: 'DJ Night',
    language: 'Hinglish', tone: 'Energetic',
    title: 'Bua & Fufaji – Couple Dance', performers: 'Bua & Fufaji', song: 'Gallan Goodiyaan',
    content: `Shaadi ho aur Bua ji ka dance na ho — aisa ho hi nahi sakta!

Fufaji thoda naraaz rehte hain, par aaj humne unhe pehle se mana liya hai!

Toh aaj ki raat koi gussa nahi, sirf gallan goodiyaan!

Swagat kijiye — Bua ji aur Fufaji!`
  },
  {
    id: 's32', type: 'script', category: 'Couple Introduction', event: 'DJ Night',
    language: 'Hinglish', tone: 'Romantic',
    title: 'Dulha & Dulhan – First Dance', performers: 'Dulha & Dulhan', song: 'Tum Se Hi – Jab We Met',
    content: `Ab woh pal jiska intezaar sab kar rahe the.

Saari jodiyon ne aaj dance floor garam kar diya, par ab aayegi woh jodi jiske liye ye poori raat saji hai.

Lights dheemi kijiye, phones ready kijiye —
Pehli baar ek saath, dance floor par — hamare dulha aur dulhan!`
  }
];
