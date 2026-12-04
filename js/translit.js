/* MICSTER — show text in the reader's script.
   Hindi app → Roman Hinglish becomes Devanagari. English app → Devanagari becomes Roman.
   Built-in words come from a dictionary; anything else falls back to phonetic rules. */

const Translit = (() => {
  const DICT = Object.fromEntries(`
a:अ aa:आ aabhaar:आभार aag:आग aaghaaz:आग़ाज़ aaiye:आइए aaj:आज aake:आके aakhri:आख़िरी aane:आने aankhon:आँखों aao:आओ aap:आप aapka:आपका aapke:आपके aapki:आपकी aapko:आपको aapse:आपसे aashirwaad:आशीर्वाद aashirwad:आशीर्वाद aasmaan:आसमान aate:आते aaya:आया aaye:आए aayegi:आएगी aayengi:आएँगी ab:अब abhi:अभी acche:अच्छे achhe:अच्छे adhoora:अधूरा adhoori:अधूरी again:अगेन agli:अगली aisa:ऐसा aise:ऐसे aisi:ऐसी alawa:अलावा alka:अलका all:ऑल amazing:अमेज़िंग anchor:एंकर anchoring:एंकरिंग and:एंड anginat:अनगिनत angoothi:अँगूठी anjaane:अनजाने announcement:अनाउंसमेंट annual:एनुअल apna:अपना apne:अपने apni:अपनी applause:अप्लॉज़ armaan:अरमान arre:अरे as:ऐज़ asli:असली atm:एटीएम audience:ऑडियंस aunties:आंटियाँ aunty:आंटी aur:और awaaz:आवाज़ award:अवॉर्ड azaad:आज़ाद azaadi:आज़ादी
baad:बाद baaja:बाजा baaki:बाक़ी baal:बाल baar:बार baaraat:बारात baari:बारी baarish:बारिश baat:बात baatein:बातें bacchon:बच्चों bachchon:बच्चों bachega:बचेगा badal:बादल bade:बड़े badhega:बढ़ेगा badhkar:बढ़कर badi:बड़ी bagal:बग़ल bahaane:बहाने bahut:बहुत baithe:बैठे baithi:बैठी bajaaye:बजाए bajaayein:बजाएँ bajaiye:बजाइए bajao:बजाओ bajte:बजते ban:बन banaayi:बनाई banane:बनाने banao:बनाओ bandh:बंध bandhan:बंधन bandhe:बंधे bandhne:बंधने banega:बनेगा banenge:बनेंगे bante:बनते banter:बैंटर bappa:बप्पा barbaad:बर्बाद barsaat:बरसात barson:बरसों bas:बस batao:बताओ battery:बैटरी bauchhaar:बौछार beat:बीट beautiful:ब्यूटीफुल before:बिफ़ोर begin:बिगिन beginning:बिगिनिंग behalf:बिहाफ़ behind:बिहाइंड being:बीइंग belts:बेल्ट्स beti:बेटी between:बिटवीन bhaagega:भागेगा bhaari:भारी bhabhi:भाभी bhabhiyon:भाभियों bhai:भाई bhaiya:भैया bhar:भर bharosa:भरोसा bhi:भी big:बिग bina:बिना blessing:ब्लेसिंग blessings:ब्लेसिंग्स bol:बोल bold:बोल्ड bolega:बोलेगा bolein:बोलें boliye:बोलिए bolti:बोलती both:बोथ boys:बॉयज़ breaker:ब्रेकर bride:ब्राइड bride's:ब्राइड्स bua:बुआ buffet:बुफ़े bula:बुला bulana:बुलाना bulao:बुलाओ bulaya:बुलाया
call:कॉल cancel:कैंसल celebrate:सेलिब्रेट celebration:सेलिब्रेशन ceremony:सेरेमनी chaadar:चादर chaand:चाँद chaandi:चाँदी chacha:चाचा chachi:चाची chadhega:चढ़ेगा chahiye:चाहिए chahta:चाहता chahti:चाहती chahunga:चाहूँगा chalaaya:चलाया chalaiye:चलाइए chale:चले chaliye:चलिए chalne:चलने chalo:चलो chamak:चमक chamakte:चमकते chaman:चमन charger:चार्जर chashma:चश्मा chat:चैट chehra:चेहरा chehre:चेहरे chhaaon:छाँव chhaaye:छाए chhatri:छतरी chhed:छेड़ chhod:छोड़ chhodiye:छोड़िए chhota:छोटा chhote:छोटे chhoti:छोटी chhupa:छुपा chhupane:छुपाने chinta:चिंता chipka:चिपका choreographer:कोरियोग्राफ़र chuhe:चूहे chuka:चुका chuki:चुकी chupa:छुपा chupaai:छुपाई chupchaap:चुपचाप chupke:चुपके closing:क्लोज़िंग college:कॉलेज come:कम commentary:कमेंट्री competition:कॉम्पिटिशन confidence:कॉन्फ़िडेंस congratulations:कॉन्ग्रैचुलेशंस connect:कनेक्ट control:कंट्रोल corporate:कॉर्पोरेट couple:कपल cycle:साइकिल
daar:दार dada:दादा dadaji:दादाजी dadi:दादी dadiji:दादीजी damaad:दामाद dance:डांस dard:दर्द daud:दौड़ daulat:दौलत dawaai:दवाई de:दे deal:डील decks:डेक्स dekh:देख dekha:देखा dekhiye:देखिए dekhte:देखते delhi:दिल्ली dene:देने der:देर deserves:डिज़र्व्स design:डिज़ाइन deta:देता dete:देते dhaar:धार dhal:ढल dhamakedaar:धमाकेदार dhanyavaad:धन्यवाद dheemi:धीमी dheere:धीरे dher:ढेर dhol:ढोल dhoondh:ढूँढ dhoondhna:ढूँढना dhoondhte:ढूँढते dhoop:धूप dhyan:ध्यान di:दी didi:दीदी dijiye:दीजिए dikha:दिखा dikhaiye:दिखाइए dikhao:दिखाओ dikhna:दिखना dikho:दिखो dil:दिल dilon:दिलों dim:डिम dimple:डिंपल din:दिन dinner:डिनर distinguished:डिस्टिंग्विश्ड diya:दिया diye:दिए dj:डीजे do:दो dono:दोनों door:दूर doosre:दूसरे doosri:दूसरी dost:दोस्त dosto:दोस्तो doston:दोस्तों down:डाउन drop:ड्रॉप dua:दुआ duaayein:दुआएँ dulha:दूल्हा dulhan:दुल्हन dulhe:दूल्हे dum:दम duniyaon:दुनियाओं dupatte:दुपट्टे
effort:एफ़र्ट ek:एक end:एंड energy:एनर्जी entry:एंट्री evening:ईवनिंग every:एवरी everyone:एवरीवन excellence:एक्सीलेंस experiments:एक्सपेरिमेंट्स express:एक्सप्रेस face:फ़ेस faisla:फ़ैसला family:फ़ैमिली famous:फ़ेमस faraar:फ़रार father:फ़ादर favourite:फ़ेवरेट filler:फ़िलर film:फ़िल्म first:फ़र्स्ट fix:फ़िक्स floor:फ़्लोर for:फ़ॉर formal:फ़ॉर्मल formula:फ़ॉर्मूला fufaji:फूफाजी full:फ़ुल fun:फ़न function:फ़ंक्शन
gaadi:गाड़ी gaana:गाना gaane:गाने gaao:गाओ gala:गला gale:गले gallan:गल्लाँ galti:ग़लती game:गेम ganesh:गणेश gang:गैंग ganpati:गणपति garam:गरम gattu:गट्टू gawah:गवाह gaya:गया gaye:गए gayi:गई geet:गीत gehra:गहरा gentle:जेंटल gentlemen:जेंटलमेन get:गेट ghar:घर ghodi:घोड़ी ghoomta:घूमता ghungroo:घुँघरू gift:गिफ़्ट ginte:गिनते gir:गिर good:गुड goodiyaan:गूड़ियाँ goonj:गूँज goonje:गूँजे grand:ग्रैंड group:ग्रुप guests:गेस्ट्स gulab:गुलाब guni:गुणी gunje:गूँजे gussa:ग़ुस्सा
haan:हाँ haar:हार haath:हाथ haathon:हाथों hai:है hain:हैं haldi:हल्दी hall:हॉल hamare:हमारे hamari:हमारी hamesha:हमेशा handover:हैंडओवर hands:हैंड्स har:हर haseen:हसीन hasi:हँसी hasta:हँसता hathon:हाथों hear:हियर heartfelt:हार्टफ़ेल्ट heels:हील्स hero:हीरो heroine:हीरोइन hi:ही high:हाई hilta:हिलता hit:हिट ho:हो hoga:होगा hogi:होगी hon:हों hone:होने hoon:हूँ hoor:हूर hota:होता hote:होते hoti:होती hua:हुआ hue:हुए huge:ह्यूज hui:हुई hum:हम humare:हमारे humari:हमारी humne:हमने humse:हमसे
ice:आइस ideas:आइडियाज़ in:इन india:इंडिया inflation:इन्फ़्लेशन inhe:इन्हें inhi:इन्हीं inhone:इन्होंने inke:इनके inki:इनकी intezaam:इंतज़ाम intezaar:इंतज़ार intro:इंट्रो introduction:इंट्रोडक्शन is:इस iska:इसका iski:इसकी isko:इसको isse:इससे itna:इतना itni:इतनी izzat:इज़्ज़त
jaadugar:जादूगर jaake:जाके jaan:जान jaana:जाना jaao:जाओ jaata:जाता jaate:जाते jaati:जाती jaaye:जाए jaayega:जाएगा jaayein:जाएँ jaayenge:जाएँगे jaayengi:जाएँगी jab:जब jacket:जैकेट jackets:जैकेट्स jagaane:जगाने jagah:जगह jagao:जगाओ jahan:जहाँ jaise:जैसे jaiye:जाइए jale:जले jamun:जामुन jashn:जश्न jawaan:जवान jee:जी jhagde:झगड़े jhuki:झुकी ji:जी jija:जीजा jiju:जीजू jinhone:जिन्होंने jinke:जिनके jis:जिस jiska:जिसका jiske:जिसके jisne:जिसने jitna:जितना jitni:जितनी jiyenge:जिएँगे jo:जो jode:जोड़े jodi:जोड़ी jodiyon:जोड़ियों joota:जूता joote:जूते jung:जंग jute:जूते
ka:का kaam:काम kab:कब kabhi:कभी kadam:क़दम kahaani:कहानी kahani:कहानी kahin:कहीं kai:कई kaise:कैसे kal:कल kalaakaari:कलाकारी kam:कम kamar:कमर kami:कमी kapde:कपड़े kapdon:कपड़ों kar:कर kare:करे karengi:करेंगी karke:करके karna:करना karne:करने karo:करो karta:करता karte:करते karunga:करूँगा karwa:करवा kaun:कौन ke:के keep:कीप keh:कह kehlaayega:कहलाएगा kehna:कहना kehta:कहता kehte:कहते khaana:खाना khaane:खाने khaas:ख़ास khaatirdaari:ख़ातिरदारी khade:खड़े khamoshi:ख़ामोशी khatam:ख़त्म khazaana:ख़ज़ाना khelte:खेलते kho:खो khol:खोल khona:खोना khoobsurat:ख़ूबसूरत khud:ख़ुद khuda:ख़ुदा khul:खुल khula:खुला khulega:खुलेगा khush:ख़ुश khushi:ख़ुशी khushiyon:ख़ुशियों khwaab:ख़्वाब ki:की kick:किक kijiye:कीजिए kis:किस kisi:किसी kiska:किसका kiski:किसकी kitne:कितने ko:को koi:कोई kona:कोना krish:कृष kuch:कुछ kursi:कुर्सी kya:क्या kyun:क्यों kyunki:क्योंकि
laayega:लाएगा lade:लड़े ladies:लेडीज़ ladka:लड़का ladkewale:लड़केवाले ladki:लड़की ladkiwale:लड़कीवाले ladkiyan:लड़कियाँ ladkiyon:लड़कियों lag:लग laga:लगा lagaane:लगाने lagaao:लगाओ lagaayi:लगाई lagana:लगाना lagaya:लगाया lagi:लगी lagta:लगता laksh:लक्ष lambi:लंबी late:लेट laut:लौट le:ले leadership:लीडरशिप lehron:लहरों let's:लेट्स lete:लेते li:ली lights:लाइट्स lijiye:लीजिए likhenge:लिखेंगे line:लाइन list:लिस्ट liya:लिया liye:लिए lo:लो log:लोग logon:लोगों lounge:लाउंज love:लव lovely:लवली low:लो lucky:लकी
maala:माला macha:मचा machega:मचेगा made:मेड mahaul:माहौल mahilaon:महिलाओं mahine:महीने main:मैं makaan:मकान mama:मामा mami:मामी mana:मना manane:मनाने mandap:मंडप market:मार्केट mash:मश maska:मस्का masti:मस्ती mat:मत matlab:मतलब mausi:मौसी mazaak:मज़ाक़ mehfil:महफ़िल mehmaan:मेहमान mehmaanon:मेहमानों mehnat:मेहनत mehndi:मेहंदी mein:में member:मेंबर members:मेंबर्स mic:माइक mil:मिल milaaya:मिलाया milan:मिलन mile:मिले milega:मिलेगा milkar:मिलकर milte:मिलते mix:मिक्स morya:मोरया moves:मूव्स mujhe:मुझे mummy:मम्मी mushkil:मुश्किल music:म्यूज़िक muskaan:मुस्कान muskura:मुस्कुरा muskuraana:मुस्कुराना muskuraate:मुस्कुराते muskurao:मुस्कुराओ muskurate:मुस्कुराते
na:न naacha:नाचा naachega:नाचेगा naam:नाम nahi:नहीं namaskar:नमस्कार nange:नंगे nani:नानी naraaz:नाराज़ naya:नया naye:नए nayi:नई nazar:नज़र nazrein:नज़रें ne:ने neeche:नीचे neend:नींद neev:नींव nerves:नर्व्स nibhaate:निभाते night:नाइट nights:नाइट्स nikaal:निकाल no:नो noor:नूर note:नोट now:नाउ numbers:नंबर्स nyaari:न्यारी
of:ऑफ़ off:ऑफ़ on:ऑन once:वन्स opening:ओपनिंग our:आवर outfits:आउटफ़िट्स own:ओन
paas:पास paaya:पाया pachaas:पचास pack:पैक pade:पड़े padega:पड़ेगा pahunch:पहुँच pahuncha:पहुँचा pahunche:पहुँचे pair:पेयर pakad:पकड़ pakadte:पकड़ते pakistan:पाकिस्तान pakka:पक्का pal:पल paneer:पनीर papa:पापा par:पर parents':पेरेंट्स parinda:परिंदा parivaar:परिवार parivaaron:परिवारों partner:पार्टनर partners:पार्टनर्स party:पार्टी pasand:पसंद pata:पता pati:पति pavitra:पवित्र pe:पे peeche:पीछे peela:पीला peele:पीले peeli:पीली pehla:पहला pehle:पहले pehli:पहली pehnayi:पहनाई pehnna:पहनना people:पीपल perfect:परफ़ेक्ट performance:परफ़ॉर्मेंस performances:परफ़ॉर्मेंसेस performers:परफ़ॉर्मर्स person:पर्सन pet:पेट petrol:पेट्रोल phere:फेरे pheron:फेरों phika:फीका phir:फिर phone:फ़ोन phones:फ़ोन्स phool:फूल phoolon:फूलों photo:फ़ोटो pichhle:पिछले pinku:पिंकू pita:पिता plan:प्लान please:प्लीज़ pooja:पूजा poora:पूरा poori:पूरी possible:पॉसिबल practice:प्रैक्टिस purani:पुरानी put:पुट pyaar:प्यार pyaare:प्यारे pyaari:प्यारी
quiet:क्वाइट raaste:रास्ते raat:रात raaton:रातों rab:रब raha:रहा rahe:रहे rahegi:रहेगी rahi:रही rahiye:रहिए raja:राजा rakha:रखा rakhiye:रखिए rakhiyega:रखिएगा rang:रंग rangeele:रंगीले rasm:रस्म rate:रेट rawaani:रवानी ready:रेडी reception:रिसेप्शन reh:रह rehearsal:रिहर्सल rehte:रहते remarkable:रिमार्केबल remote:रिमोट request:रिक्वेस्ट ring:रिंग rishta:रिश्ता rishte:रिश्ते rishtedaar:रिश्तेदार room:रूम roshan:रोशन roshni:रोशनी round:राउंड rule:रूल
sa:सा saabit:साबित saal:साल saali:साली saaliyan:सालियाँ saaliyon:सालियों saalon:सालों saare:सारे saari:सारी saat:सात saath:साथ saaz:साज़ sab:सब sabhi:सभी sabko:सबको sabr:सब्र sabse:सबसे sach:सच sacrifice:सैक्रिफ़ाइस safed:सफ़ेद sahaara:सहारा saheliyan:सहेलियाँ saheliyon:सहेलियों saja:सजा sajaake:सजाके sajaaya:सजाया sajaaye:सजाए sajan:साजन saji:सजी sakta:सकता samajh:समझ samandar:समंदर sambhaal:सँभाल sammaan:सम्मान sangeet:संगीत sapne:सपने sapno:सपनों sasural:ससुराल sawaal:सवाल sawaar:सवार sayaane:सयाने school:स्कूल se:से seat:सीट second:सेकंड seeti:सीटी sehra:सेहरा served:सर्व्ड shaadi:शादी shaam:शाम shaan:शान shaant:शांत sharam:शरम sharmaaya:शरमाया sharmeeli:शर्मीली shayari:शायरी shor:शोर show:शो shruti:श्रुति shukriya:शुक्रिया shuru:शुरू shuruaat:शुरुआत si:सी signature:सिग्नेचर silent:साइलेंट simple:सिंपल sirf:सिर्फ़ size:साइज़ so:सो soch:सोच somesh:सोमेश sona:सोना sone:सोने special:स्पेशल speech:स्पीच squad:स्क्वॉड stage:स्टेज standing:स्टैंडिंग start:स्टार्ट stay:स्टे step:स्टेप story:स्टोरी style:स्टाइल stylish:स्टाइलिश subah:सुबह suhaani:सुहानी sun:सुन sundar:सुंदर sunenge:सुनेंगे superhit:सुपरहिट superstar:सुपरस्टार superstars:सुपरस्टार्स sur:सुर swagat:स्वागत
taaki:ताकि taali:ताली taaliyan:तालियाँ taaliyon:तालियों tab:तब tahe:तहे taiyaar:तैयार taiyaari:तैयारी tak:तक talent:टैलेंट taraf:तरफ़ tarah:तरह tayyar:तैयार team:टीम tha:था thank:थैंक that:दैट the:द thi:थी thikaana:ठिकाना this:दिस thoda:थोड़ा thodi:थोड़ी thumke:ठुमके time:टाइम to:टू together:टुगेदर toh:तो toli:टोली tonight:टुनाइट tonight's:टुनाइट्स toofan:तूफ़ान topper:टॉपर traffic:ट्रैफ़िक tribute:ट्रिब्यूट tumhare:तुम्हारे two:टू
ubtan:उबटन un:उन uncle:अंकल uncles:अंकल्स unhe:उन्हें unhone:उन्होंने unka:उनका unke:उनके unki:उनकी unko:उनको up:अप upaay:उपाय upar:ऊपर us:उस use:उसे usi:उसी uska:उसका uske:उसके uski:उसकी usmein:उसमें usse:उससे utaar:उतार utaari:उतारी uth:उठ uthaate:उठाते uthaaye:उठाए uthaega:उठेगा uthao:उठाओ utna:उतना utni:उतनी
vaada:वादा vaade:वादे vachan:वचन vandana:वंदना vanshika:वंशिका varmala:वरमाला very:वेरी vip:वीआईपी volume:वॉल्यूम vs:वर्सेस vyakt:व्यक्त wah:वाह wahi:वही waise:वैसे wajah:वजह wala:वाला wale:वाले wali:वाली wallet:वॉलेट walon:वालों waqt:वक़्त warm:वॉर्म warna:वरना we:वी wedding:वेडिंग welcome:वेलकम were:वर what:व्हाट who:हू winners:विनर्स with:विद wonderful:वंडरफ़ुल wow:वाह ya:या yaad:याद yaadein:यादें yaadgaar:यादगार yaar:यार yahan:यहाँ yahi:यही ye:ये year:ईयर you:यू your:योर yours:योर्स yun:यूँ zamaana:ज़माना zamaane:ज़माने zameen:ज़मीन zara:ज़रा zaroor:ज़रूर zaroori:ज़रूरी zinda:ज़िंदा zindagi:ज़िंदगी zor:ज़ोर zordaar:ज़ोरदार zyada:ज़्यादा
woh:वो parents:पेरेंट्स bulawa:बुलावा sultan:सुल्तान cousins:कज़िन्स ladhe:लड़े aaram:आराम lehenge:लहंगे payal:पायल uthta:उठता badhaane:बढ़ाने pasine:पसीने phulwaari:फुलवारी mithaai:मिठाई chhutti:छुट्टी romantic:रोमांटिक dhadkan:धड़कन jaayegi:जाएगी bhaiyon:भाइयों behno:बहनों imtihaan:इम्तिहान unhi:उन्हीं sabke:सबके laadle:लाडले dekhna:देखना dekhne:देखने bachpan:बचपन aangan:आँगन chhan:छन machao:मचाओ khaali:ख़ाली mann:मन ghazab:ग़ज़ब kaafi:काफ़ी
shoe:शू shoes:शूज़ cake:केक cutting:कटिंग quiz:क्विज़ question:क्वेश्चन questions:क्वेश्चंस groom:ग्रूम games:गेम्स toast:टोस्ट chair:चेयर musical:म्यूज़िकल antakshari:अंताक्षरी tambola:तंबोला housie:हाउज़ी puzzle:पज़ल dumb:डंब charades:शराड्स couples:कपल्स round:राउंड rounds:राउंड्स prize:प्राइज़ winner:विनर break:ब्रेक dance:डांस dances:डांसेस solo:सोलो duet:डुएट kids:किड्स ladies:लेडीज़ gents:जेंट्स
`.trim().split(/\s+/).map(p => p.split(':')));

  // ---- Roman → Devanagari (fallback for words not in DICT) ----
  const CONS = [
    ['chh', 'छ'], ['ksh', 'क्ष'], ['kh', 'ख'], ['gh', 'घ'], ['ch', 'च'], ['jh', 'झ'], ['th', 'थ'], ['dh', 'ध'],
    ['ph', 'फ'], ['bh', 'भ'], ['sh', 'श'], ['k', 'क'], ['g', 'ग'], ['c', 'क'], ['j', 'ज'], ['t', 'त'], ['d', 'द'],
    ['n', 'न'], ['p', 'प'], ['f', 'फ़'], ['b', 'ब'], ['m', 'म'], ['y', 'य'], ['r', 'र'], ['l', 'ल'], ['v', 'व'],
    ['w', 'व'], ['s', 'स'], ['h', 'ह'], ['q', 'क़'], ['z', 'ज़'], ['x', 'क्स']
  ];
  const VOW = [ // [roman, independent, matra]
    ['aa', 'आ', 'ा'], ['ao', 'आओ', 'ाओ'], ['ai', 'ऐ', 'ै'], ['au', 'औ', 'ौ'], ['ee', 'ई', 'ी'], ['ei', 'ए', 'े'], ['oo', 'ऊ', 'ू'],
    ['a', 'अ', ''], ['i', 'इ', 'ि'], ['u', 'उ', 'ु'], ['e', 'ए', 'े'], ['o', 'ओ', 'ो']
  ];
  const take = (list, s, i) => list.find(([r]) => s.startsWith(r, i));

  function wordToDeva(w) {
    const s = w.toLowerCase();
    let out = '', i = 0, afterCons = false, prev = '', seenVowel = false;
    while (i < s.length) {
      // n before a consonant (or at the end after a long vowel) → anusvara: rang, mein, hain
      if (s[i] === 'n' && i > 0 && !afterCons && (i === s.length - 1 ? /[eiou]$/.test(s.slice(0, i)) : !take(VOW, s, i + 1) && s[i + 1] !== 'n')) {
        out += 'ं'; i++; continue;
      }
      const v = take(VOW, s, i);
      if (v) {
        let [r, ind, mat] = v;
        const end = i + r.length === s.length;
        if (afterCons && r === 'a' && end && s.length > 2) mat = 'ा';   // final a reads long: kya, tha
        if (afterCons && r === 'i' && end) mat = 'ी';                    // final i reads long: shaadi
        out += afterCons ? mat : ind;
        afterCons = false; seenVowel = true; i += r.length; continue;
      }
      const c = take(CONS, s, i);
      if (c) {
        // Hindi writes a half letter only in real clusters: pyaar, dost, garmi, chhutti, shukriya.
        // Otherwise the full letter is used and the vowel is silent: dekhna, sabke, bachpan.
        if (afterCons && (!seenVowel || ['s', 'sh', 'r'].includes(prev) || prev === c[0] || ['y', 'r', 'v', 'w'].includes(c[0]))) out += '्';
        out += c[1]; afterCons = true; prev = c[0]; i += c[0].length; continue;
      }
      out += s[i]; afterCons = false; i++;
    }
    return out;
  }

  const toDeva = (text) => String(text).replace(/[A-Za-z]+(?:'[A-Za-z]+)?/g, (w) => {
    const hit = DICT[w.toLowerCase()];
    return hit || wordToDeva(w);
  });

  // ---- Devanagari → Roman (Hinglish spelling, with schwa deletion) ----
  const D_CONS = { 'क':'k','ख':'kh','ग':'g','घ':'gh','ङ':'n','च':'ch','छ':'chh','ज':'j','झ':'jh','ञ':'n','ट':'t','ठ':'th','ड':'d','ढ':'dh','ण':'n','त':'t','थ':'th','द':'d','ध':'dh','न':'n','प':'p','फ':'ph','ब':'b','भ':'bh','म':'m','य':'y','र':'r','ल':'l','व':'v','श':'sh','ष':'sh','स':'s','ह':'h' };
  const NUKTA = { 'क':'q','ख':'kh','ग':'g','ज':'z','ड':'d','ढ':'dh','फ':'f' };
  const D_VOW = { 'अ':'a','आ':'aa','इ':'i','ई':'ee','उ':'u','ऊ':'oo','ऋ':'ri','ए':'e','ऐ':'ai','ओ':'o','औ':'au' };
  const D_MAT = { 'ा':'aa','ि':'i','ी':'ee','ु':'u','ू':'oo','ृ':'ri','े':'e','ै':'ai','ो':'o','ौ':'au' };
  const D_WORDS = { 'में':'mein','मैं':'main','नहीं':'nahi','है':'hai','हैं':'hain','हूँ':'hoon','हूं':'hoon','क्यों':'kyun','वो':'woh','तो':'toh','यह':'yeh','वह':'woh','और':'aur','ये':'ye','यूँ':'yun','कि':'ki','न':'na' };
  const REV = {};
  for (const [r, d] of Object.entries(DICT)) if (!REV[d]) REV[d] = r;

  function wordToRoman(w) {
    if (D_WORDS[w]) return D_WORDS[w];
    if (REV[w]) return REV[w];
    // syllables: {c: consonant roman, v: vowel roman | null (inherent a) | '' (halant)}
    const syl = [];
    for (let i = 0; i < w.length; i++) {
      const ch = w[i];
      if (D_CONS[ch]) {
        let c = D_CONS[ch];
        if (w[i + 1] === '़') { c = NUKTA[ch] || c; i++; }
        const n = w[i + 1];
        if (n === '्') { syl.push({ c, v: '' }); i++; }
        else if (D_MAT[n]) { syl.push({ c, v: D_MAT[n] }); i++; }
        else syl.push({ c, v: null });
      } else if (D_VOW[ch]) syl.push({ c: '', v: D_VOW[ch] });
      else if (ch === 'ं' || ch === 'ँ') syl.push({ nasal: true });
      else if (ch === 'ः') syl.push({ c: 'h', v: '' });
      else syl.push({ raw: ch });
    }
    const hasV = (s) => s && !s.nasal && !s.raw && (s.v || s.v === null);
    // inherent a: dropped at the end, and between a voiced syllable and one that keeps its vowel (mahfil, karna)
    for (let i = syl.length - 1; i >= 0; i--) {
      const s = syl[i];
      if (s.v !== null || !s.c) continue;
      const next = syl.slice(i + 1).find(x => !x.nasal);
      if (!next) { if (i > 0) s.v = ''; continue; }
      if (i > 0 && hasV(syl[i - 1]) && next.c && (next.v || next.v === null && next.keep)) s.v = '';
      else { s.keep = true; }
    }
    let out = '';
    syl.forEach((s, i) => {
      if (s.raw) { out += s.raw; return; }
      if (s.nasal) { const n = syl[i + 1]; out += n && /^[pbm]/.test(n.c || '') ? 'm' : 'n'; return; }
      let v = s.v === null ? 'a' : s.v;
      const last = !syl.slice(i + 1).some(x => !x.nasal && !x.raw);
      if (last && v === 'aa') v = 'a';          // tha, kya
      if (last && v === 'ee') v = 'i';          // shaadi, ki
      out += s.c + v;
    });
    return out;
  }

  const toRoman = (text) => String(text).split('\n').map(line => {
    const r = line.replace(/[ऀ-ॣ॰-ॿ]+/g, wordToRoman).replace(/।/g, '.');
    return /[ऀ-ॿ]/.test(line) ? r.replace(/^(\W*)([a-z])/, (m, a, b) => a + b.toUpperCase()) : r;
  }).join('\n');

  const hasRoman = (s) => /[A-Za-z]{2,}/.test(s);
  const hasDeva = (s) => /[ऀ-ॿ]/.test(s);

  /** Text in the reader's script. English-language items are left alone. */
  function show(text, appLang, itemLang) {
    if (!text || itemLang === 'English') return text || '';
    if (appLang === 'hi') return hasRoman(text) ? toDeva(text) : text;
    return hasDeva(text) ? toRoman(text) : text;
  }

  return { show, toDeva, toRoman };
})();
