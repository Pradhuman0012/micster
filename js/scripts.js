/* MICSTER — built-in anchoring script library */

const SCRIPT_CATEGORIES = [
  'Opening & Welcome',
  'Couple Introduction',
  'Family Introduction',
  'Performance Introduction',
  'Performance Transitions',
  'Funny Scripts',
  'Emotional Moments',
  'Closing Scripts'
];

const EVENT_TYPES = [
  'Wedding', 'Sangeet', 'Haldi', 'Mehndi', 'DJ Night',
  'Engagement', 'Reception', 'Corporate Events'
];

const LANGUAGES = ['Hinglish', 'Hindi', 'English'];
const TONES = ['Formal', 'Funny', 'Emotional', 'Energetic', 'Romantic', 'Royal', 'Professional', 'Warm'];

const SCRIPT_DATA = [
  {
    id: 's01', category: 'Opening & Welcome', event: 'Sangeet', language: 'Hinglish', tone: 'Energetic',
    title: 'Warm Sangeet Welcome',
    content: `खम्मा घणी सा! राम-राम सा! A very warm welcome to everyone.
Aaj ki shaam sirf music aur dance ki nahi, balki do families ke ek saath aane ki khushi celebrate karne ki shaam hai.
Toh taiyaar ho jaiye, kyunki aaj ki raat yaadein banne wali hain!`
  },
  {
    id: 's02', category: 'Opening & Welcome', event: 'Wedding', language: 'Hinglish', tone: 'Royal',
    title: 'Royal Wedding Welcome',
    content: `Padhariye sa! Aap sabhi ka is shubh avsar par hardik swagat hai.
Aaj ki mehfil mein apno ka pyaar hai, rishton ki mithaas hai aur khushiyon ki bahaar hai.
Chaliye, is khoobsurat celebration ka aagaaz karte hain.`
  },
  {
    id: 's03', category: 'Opening & Welcome', event: 'Haldi', language: 'Hinglish', tone: 'Energetic',
    title: 'Haldi Ceremony Opening',
    content: `Aaj haldi ka rang sirf dulha-dulhan par nahi, poori family par chadhne wala hai!
Toh apni smiles ready rakhiye, cameras ready rakhiye, aur thodi si masti ke liye bhi ready ho jaiye.
Let's make this haldi celebration unforgettable!`
  },
  {
    id: 's04', category: 'Opening & Welcome', event: 'Mehndi', language: 'Hinglish', tone: 'Romantic',
    title: 'Mehndi Night Welcome',
    content: `Haathon mein mehndi, chehron par muskaan, aur dil mein dher saara pyaar.
Aaj ki shaam rangon, gaanon aur apno ke naam.
Welcome everyone to this beautiful mehndi celebration!`
  },
  {
    id: 's05', category: 'Opening & Welcome', event: 'DJ Night', language: 'English', tone: 'Energetic',
    title: 'DJ Night Kick-off',
    content: `Ladies and gentlemen, are you ready?
Tonight, there are no spectators, only performers waiting for their favourite song.
So save your excuses for tomorrow. Tonight, the dance floor is yours!`
  },
  {
    id: 's06', category: 'Couple Introduction', event: 'Sangeet', language: 'Hinglish', tone: 'Romantic',
    title: 'Introducing the Couple',
    content: `Kuch jodiyan sirf banti nahi, khoobsurati se likhi jaati hain.
Aaj hum sab un do logon ki khushi celebrate karne ke liye saath hain, jinki kahaani ab ek naye safar ki taraf badh rahi hai.
Please put your hands together for [Bride Name] and [Groom Name]!`
  },
  {
    id: 's07', category: 'Couple Introduction', event: 'Reception', language: 'English', tone: 'Royal',
    title: 'Elegant Couple Entry',
    content: `Some moments deserve more than applause. They deserve to be remembered.
Tonight, we celebrate a beautiful beginning and a promise of togetherness.
Ladies and gentlemen, welcome our wonderful couple, [Bride Name] and [Groom Name].`
  },
  {
    id: 's08', category: 'Family Introduction', event: 'Sangeet', language: 'Hinglish', tone: 'Warm',
    title: 'Welcoming Both Families',
    content: `Aaj yahan koi ladke wala ya ladki wala nahi hai. Aaj yahan sirf ek bada sa parivaar hai.
Alag-alag shehron se aaye sabhi apno ka dil se swagat hai.
Aap sabki maujoodgi ne is shaam ko aur bhi khaas bana diya hai.`
  },
  {
    id: 's09', category: 'Family Introduction', event: 'Wedding', language: 'Hindi', tone: 'Emotional',
    title: 'Family Blessings',
    content: `Har naye safar ki sabse khoobsurat shuruaat hoti hai apno ke aashirwad se.
Aaj dono parivaar apne pyaar, duaon aur aashirwad ke saath is naye rishte ka swagat kar rahe hain.
Aap sabhi ka bahut-bahut dhanyavaad.`
  },
  {
    id: 's10', category: 'Performance Introduction', event: 'Sangeet', language: 'Hinglish', tone: 'Energetic',
    title: 'Introducing a Dance Performance',
    content: `Ab waqt hai baaton ko thoda break dene ka aur stage ko music ke hawale karne ka!
Agli performance ke liye energy ready rakhiye, kyunki performers ne taiyaari poori ki hai.
Please welcome [Performer Names] with a big round of applause!`
  },
  {
    id: 's11', category: 'Performance Introduction', event: 'Sangeet', language: 'Hinglish', tone: 'Funny',
    title: 'Family Dance Introduction',
    content: `Kuch log dance seekh kar aate hain, aur kuch log confidence lekar. Hamari next performance mein dono ka combination dekhne ko milega!
Toh taaliyan ho jaayein hamare performers ke liye!`
  },
  {
    id: 's12', category: 'Performance Introduction', event: 'Sangeet', language: 'English', tone: 'Energetic',
    title: 'High-energy Group Entry',
    content: `The stage is set, the music is ready, and our performers are waiting for just one thing: your energy!
Let's hear it for the next team. Make some noise!`
  },
  {
    id: 's13', category: 'Performance Transitions', event: 'Sangeet', language: 'Hinglish', tone: 'Funny',
    title: 'After a Performance',
    content: `Kya baat hai! Performance khatam hui hai, lekin energy abhi bhi full power mein hai.
Performers ke liye ek baar phir se zor daar taaliyan ho jaayein!`
  },
  {
    id: 's14', category: 'Performance Transitions', event: 'Sangeet', language: 'Hinglish', tone: 'Warm',
    title: 'Quick Transition',
    content: `Wah! Kya khoobsurat performance thi.
Aur isi energy ko aage badhaate hue, chaliye badhte hain apni agli presentation ki taraf.`
  },
  {
    id: 's15', category: 'Performance Transitions', event: 'DJ Night', language: 'English', tone: 'Energetic',
    title: 'Bring the Crowd Back',
    content: `I can see some serious dance talent in this room!
If you are still seated, this is your official invitation to join the celebration.
Come on, let's fill this dance floor!`
  },
  {
    id: 's16', category: 'Funny Scripts', event: 'Sangeet', language: 'Hinglish', tone: 'Funny',
    title: 'Low Crowd Energy',
    content: `Arre, itni shaanti? Hum sangeet mein hain ya library mein?
Chaliye ek baar phir se try karte hain. Is baar aisi taaliyan honi chahiye ki DJ ko bhi volume check karna pade!`
  },
  {
    id: 's17', category: 'Funny Scripts', event: 'Wedding', language: 'Hinglish', tone: 'Funny',
    title: 'Food Can Wait',
    content: `Jo log buffet ki taraf dekh rahe hain, unse bas itni si request hai: khana kahin bhaag nahi raha.
Pehle performers ka hausla badha dijiye, phir dinner bhi enjoy kariyega!`
  },
  {
    id: 's18', category: 'Funny Scripts', event: 'Sangeet', language: 'Hinglish', tone: 'Funny',
    title: 'The Reluctant Dancers',
    content: `Kuch guests bolte hain, 'Hum dance nahi karte.'
Lekin DJ jaise hi unka favourite song bajata hai, inka hidden talent automatically unlock ho jaata hai!`
  },
  {
    id: 's19', category: 'Emotional Moments', event: 'Wedding', language: 'Hindi', tone: 'Emotional',
    title: 'A Moment for Parents',
    content: `Kisi bhi naye rishte ke peeche kai saalon ka pyaar, parvarish aur duaayein hoti hain.
Aaj ke is khaas din par, un parents ke liye bhi taaliyan ho jaayein jinhone apne bachchon ko yahan tak pahunchaya.`
  },
  {
    id: 's20', category: 'Emotional Moments', event: 'Wedding', language: 'Hinglish', tone: 'Emotional',
    title: 'A New Beginning',
    content: `Aaj ki shaam khushi ki hai, naye sapnon ki hai aur ek naye safar ki shuruaat ki hai.
Dua hai ki aane wala har din in dono ke liye pyaar, respect aur companionship lekar aaye.`
  },
  {
    id: 's21', category: 'Closing Scripts', event: 'Sangeet', language: 'Hinglish', tone: 'Warm',
    title: 'Sangeet Closing',
    content: `Aaj ki shaam ko itna khoobsurat banane ke liye aap sabhi ka dil se shukriya.
Performers, families, friends aur audience — aap sabke bina ye celebration adhoora tha.
Keep smiling, keep celebrating, and have a wonderful evening!`
  },
  {
    id: 's22', category: 'Closing Scripts', event: 'Wedding', language: 'English', tone: 'Professional',
    title: 'Formal Thank You',
    content: `On behalf of both families, thank you for being part of this special celebration.
Your presence, blessings and warm wishes mean a lot.
Have a wonderful evening and a safe journey home.`
  },
  {
    id: 's23', category: 'Opening & Welcome', event: 'Sangeet', language: 'Hinglish', tone: 'Energetic',
    title: 'Mahila Sangeet Opening — Tamboli Family',
    points: `**Tamboli family** welcome
मैं Shruti, स्वागत
**जय श्री कृष्ण!**

मैं Pradhuman
जिस पल का इंतज़ार था
**लड़की वाले, शोर मचाइए!**

**लड़की वालों में जोश कम है!**

अब लड़के वालों का check
**3, 2, 1, make noise!**

Wonderful! एक ही विनती
हल्दी में जो हंगामा किया
**संगीत में सौ गुना ज़्यादा!**

कुर्सी की पेटी बाँध लीजिए
खूबसूरत evening
**Pooja जी, Somesh जी!**

FULL`,
    content: `# Opening
Shruti: Ladies and gentlemen, boys and girls, a very warm welcome on behalf of the Tamboli family!
मैं Shruti, आप सभी का Tamboli family की ओर से तहे दिल से स्वागत करती हूँ, अभिनंदन करती हूँ।
जय श्री कृष्ण everyone!

Pradhuman: और मैं Pradhuman!
जिस पल का हम सभी को इंतज़ार था, वो पल आ चुका है।
एक बार लड़की वाले ज़रा शोर तो मचाइए!

Shruti: लगता है लड़की वालों में जोश कम है!

Pradhuman: चलो, अब एक बार लड़के वालों को check करते हैं।
Three, two, one — लड़के वाले, come on, make some noise!

Shruti: Wonderful!
आप सभी से सिर्फ एक विनती है मेरी —
जो dance, जो हंगामा हमने हल्दी में किया है, उससे सौ गुना ज़्यादा हमें संगीत में करना है!

Pradhuman: So अपनी-अपनी कुर्सियों की पेटी बाँध लीजिए, क्योंकि अगले दो मिनट में हम सभी एक बहुत ही खूबसूरत evening witness करने वाले हैं,
जो Pooja जी और Somesh जी के नाम है!

Both: So we request both the families to please take your seats, so that we can start this beautiful evening!`
  },
  {
    id: 'sp01', category: 'Opening & Welcome', event: 'Sangeet', language: 'Hinglish', tone: 'Formal',
    title: 'Ganesh Vandana Opening (version 2)',
    content: `Pradhuman: "Toh dosto, har achhe kaam ki shuruaat Ganpati Bappa ke naam se hoti hai. Aur aaj ki ye shaam toh waise bhi bahut special hai, kyunki hamare ghar mein shaadi ka celebration hai!"

"Toh kyun na is beautiful evening ki shuruaat Bappa ke blessings ke saath ki jaaye?"

"Please put your hands together and welcome our two lovely performers, Vanshika aur Gattu, jo ek beautiful Ganesh Vandana ke saath aaj ki shaam ka aaghaaz karengi!"

# Performance ke baad
Pradhuman: "Wow! Kya beautiful performance thi! Vanshika aur Gattu, you both were amazing!"

"Ek baar phir se inke liye ho jaayein zor daar taaliyan. Ganpati Bappa Morya!"`
  },
  {
    id: 'sp02', category: 'Opening & Welcome', event: 'Sangeet', language: 'Hinglish', tone: 'Formal',
    title: 'Ganesh Vandana — Vanshika & Gattu',
    points: `Beginning = blessing
बात शादी की
**पहले Ganpati Bappa!**

Evening की शुरुआत
**Bappa का आशीर्वाद**

FULL`,
    content: `Pradhuman: "Every beautiful beginning deserves a blessing, aur jab baat shaadi ki ho, toh sabse pehle yaad aate hain hamare Ganpati Bappa!"

"Toh aaj ki is beautiful evening ki shuruaat karte hain Bappa ke aashirwad ke saath."

"Get ready everyone! Please put your hands together and welcome our two lovely performers, Vanshika and Gattu, for a beautiful Ganesh Vandana!"

# Performance ke baad
Pradhuman: "Wow! What a beautiful start to the evening! Vanshika aur Gattu, you both were amazing!"

"Ek baar phir se inke liye ho jaayein zor daar taaliyan. Ganpati Bappa Morya!"`
  },
  {
    id: 'sp03', category: 'Performance Introduction', event: 'Sangeet', language: 'Hindi', tone: 'Funny',
    title: 'Krish & Laksh',
    points: `दो भाइयों की जोड़ी
बचपन से मशहूर
**खूबियाँ एकदम अलग!**

एक तरफ **लक्ष्य**
JEE की तैयारी
**हमेशा topper**

दूसरी तरफ **कृष**
पढ़ाई से ज़्यादा शरारतें
**नए-नए experiments**

सुना है बचपन में…
**घर में आग लगा चुके हैं!**

अब बड़े और समझदार
**पुरानी फाइलें मत खोलना!**

पढ़ाई और शरारतों के बाद
**अब dance का talent**

FULL`,
    content: `Pradhuman: "अब बारी है उन दो भाइयों की, जिनकी जोड़ी बचपन से ही काफी मशहूर रही है। लेकिन दोनों की खूबियाँ एकदम अलग-अलग हैं!"

Shruti: "एक तरफ हैं लक्ष्य, जो आजकल JEE की तैयारी में लगे हुए हैं। बचपन से ही पढ़ाई में काफी अच्छे रहे हैं और हमेशा topper की list में रहे हैं!"

Pradhuman: "और दूसरी तरफ हैं हमारे कृष! जिनका बचपन पढ़ाई से ज़्यादा शरारतों, नए-नए कारनामों और तरह-तरह के experiments करने में निकला है!"

Shruti: "सुना है बचपन में घर में आग लगाने तक का कारनामा कर चुके हैं!"

Pradhuman: "लेकिन अब बड़े हो गए हैं, समझदार भी हो गए हैं। बस आज पुरानी फाइलें मत खोलना, वरना बहुत सारे किस्से बाहर आ जाएंगे!"

Shruti: "तो देखते हैं कि आज इन दोनों का dance कैसा रहता है। पढ़ाई और शरारतों के बाद अब dance floor पर इनका talent देखने का समय है!"

Pradhuman: "Let's hear a huge round of applause for Krish and Laksh! The stage is all yours, boys!"

# Exit
Pradhuman: "वाह! Krish और Laksh, मान गए! ज़ोरदार तालियाँ इन दोनों के लिए!"

Shruti: "लक्ष्य, सच बताना, JEE ज़्यादा मुश्किल है या ये dance steps?"

(जवाब सुनो)

Pradhuman: "और कृष, practice में सबसे ज़्यादा शरारत किसने की?"

(जवाब सुनो)

Shruti: "पढ़ाई हो या शरारत, आज दोनों भाई full marks लेकर जा रहे हैं!"`
  },
  {
    id: 'sp04', category: 'Performance Introduction', event: 'Sangeet', language: 'Hindi', tone: 'Energetic',
    title: 'Alka Mummy & Delhi Papa',
    // Stage points: one per paragraph of the entry, in order. FULL = say that paragraph word for word
    points: `Family की वो जोड़ी
कई शादियों में dance
**सबका दिल जीता**

दूसरों की शादी में dance
**आज तो घर की शादी!**

जोश + energy
**कोई बहाना नहीं!**

तैयार हो जाइए

FULL`,
    content: `Pradhuman: "अब बारी है हमारी family की उस जोड़ी की, जिनका dance आपने कई शादियों में देखा होगा और हर बार इन्होंने अपनी performance से सबका दिल जीता है!"

Shruti: "और जब ये दूसरों की शादियों में इतना शानदार dance करते हैं, तो सोचिए आज तो घर की शादी है!"

Pradhuman: "आज तो इनका जोश और energy देखने लायक होगी। आज तो कोई बहाना भी नहीं चलेगा!"

Shruti: "तो तैयार हो जाइए एक शानदार performance के लिए!"

Pradhuman: "Let's welcome our very own Alka Mummy and Delhi Papa with a huge round of applause!"

# Exit
Shruti: "क्या बात है! एक बार फिर ज़ोरदार तालियाँ Alka Mummy और Delhi Papa के लिए!"

Pradhuman: "Papa जी, सच बताइए, ये steps किसने सिखाए, आपने या Mummy ने?"

(जवाब सुनो)

Shruti: "इस बात पर एक शायरी तो बनती है!"

Pradhuman: "हमारे पापा जी रोज़ सुबह नाश्ते में खाते बादाम हैं,
और आज भी हमारे पापा जी का दिल जोरू का गुलाम है!"`
  },
  {
    id: 'sp05', category: 'Performance Introduction', event: 'Sangeet', language: 'Hindi', tone: 'Funny',
    title: 'Dimple Chachi & Pinku Chacha',
    points: `एक ऐसी जोड़ी
Dance को पहचान की
**ज़रूरत नहीं!**

**Dimple Chachi** शानदार
**Pinku Chacha** निराले!

कितनी भी भीड़ हो
Pinku Chacha के moves
**अपना ही style!**

गाना कोई भी हो
**नज़रें Pinku Chacha पर!**

**वही signature अंदाज़!**

FULL`,
    content: `Pradhuman: "अब बारी है एक ऐसी जोड़ी की, जिनका dance किसी पहचान का मोहताज नहीं है!"

Shruti: "Dimple Chachi तो शानदार dance करती ही हैं, लेकिन Pinku Chacha की तो बात ही निराली है!"

Pradhuman: "बिल्कुल! भीड़ में कितने भी लोग dance कर रहे हों, लेकिन Pinku Chacha के moves अलग ही नज़र आते हैं। इनका अपना ही एक style है!"

Shruti: "मतलब गाना कोई भी हो और dance floor पर भीड़ कितनी भी हो, नज़रें आखिरकार Pinku Chacha पर ही टिकती हैं!"

Pradhuman: "तो आज फिर देखते हैं इनका वही signature अंदाज़!"

Shruti: "DJ, the floor is all yours! Dimple Chachi and Pinku Chacha!"

# Exit
Pradhuman: "ये थे हमारे Dimple Chachi और Pinku Chacha! Signature अंदाज़ दिखा कि नहीं दिखा?"

Shruti: "Pinku Chacha, वो वाला step एक बार फिर करके दिखाएँगे?"

(step देखो, तालियाँ बजवाओ)

Pradhuman: "Chachi, घर में नचाता कौन है, आप या चाचा?"

(जवाब सुनो)

Shruti: "जैसे चाय में स्वाद बढ़ा देती है इलायची,
वैसे ही संगीत की शान बढ़ा गए हमारे चाचा और चाची!"`
  },
  {
    id: 'sp06', category: 'Couple Introduction', event: 'Sangeet', language: 'Hinglish', tone: 'Energetic',
    title: 'Couple Entry — Pooja & Somesh',
    points: `**Are you all ready?**

Woh ghadi aa gayi
**Besabri se intezaar!**

Seats lijiye
Phones ready
**Nazrein gate par!**

Entry hone wali hai
**Special couple ki!**

Taaliyan loud
**Cheers even louder!**

**Let's count together!**

FULL

FULL

FULL`,
    content: `Ladies and gentlemen, are you all ready?

Woh ghadi aa chuki hai jiska hum sabhi ko besabri se intezaar tha!

So everyone, apni seats le lijiye, apne phones ready kar lijiye aur nazrein entrance gate par rakhiye!

Kyunki ab entry hone wali hai aaj ki shaam ke sabse special couple ki!

Toh taaliyan honi chahiye loud aur cheers hone chahiye even louder!

# Countdown
Come on everyone, let's count together!

5... 4... 3... 2... 1...

DJ, DROP THE BEAT!

# Welcome
Make some noise! Zordaar taaliyon aur dher saare pyaar ke saath welcome kijiye hamari beautiful Bride POOJA aur hamare handsome Groom SOMESH ka!

# Exit
Shruti: "Wow! क्या entry थी! एक बार फिर ज़ोरदार तालियाँ Pooja जी और Somesh जी के लिए!"

Pradhuman: "बस एक सवाल, आज ज़्यादा nervous कौन है, Somesh जी या Pooja जी?"

(जवाब सुनो)

Both: "अब आप दोनों अपनी जगह लीजिए, क्योंकि आज की ये शाम सिर्फ आपके नाम है!"`
  },
  {
    id: 'sp07', category: 'Performance Introduction', event: 'Sangeet', language: 'Hindi', tone: 'Funny',
    title: 'Annu Aunty Ji & Alka Mummy',
    points: `**मस्ती भी, जोश भी!**

एक तरफ **Annu Aunty जी**
दूसरी तरफ **Alka Mummy**

"बेटा, जाओ dance करो!"
**आज हमारी बारी कहने की!**

तालियों से साथ दीजिए
**Energy कम ना हो!**

FULL`,
    content: `Pradhuman: "अब stage पर आ रही है एक ऐसी जोड़ी, जिसमें मस्ती भी है और dance का पूरा जोश भी!"

Shruti: "एक तरफ हैं हमारी प्यारी Annu Aunty जी, और दूसरी तरफ हैं हमारी अपनी Alka Mummy!"

Pradhuman: "हर शादी में मम्मी और aunty हमसे कहती हैं, 'बेटा, जाओ dance करो!' आज हमारी बारी है कहने की — मम्मी, aunty, अब stage आपका है!"

Shruti: "और आप सब तालियों से साथ दीजिए, energy ज़रा भी कम नहीं होनी चाहिए!"

Pradhuman: "Please put your hands together for Annu Aunty जी and Alka Mummy!"

# Exit
Shruti: "वाह! आज पता चला कि असली dancers कौन हैं!"

Pradhuman: "Annu Aunty जी, practice में dance कितना हुआ और बातें कितनी?"

(जवाब सुनो)

Shruti: "और Alka Mummy, सच-सच बताइए, किसके steps ज़्यादा perfect थे?"

(जवाब सुनो)

Pradhuman: "अब कोई ये मत कहना कि dance सिर्फ बच्चों का काम है! एक बार फिर ज़ोरदार तालियाँ!"`
  },
  {
    id: 'sp08', category: 'Performance Introduction', event: 'Sangeet', language: 'Hindi', tone: 'Warm',
    title: 'Gattu — Solo Dance',
    points: `दूल्हे राजा, ध्यान से देखिए
**ये खास आपके लिए!**

FULL

भाई की शादी
**बहन dance ना करे?**

**सबकी नज़रें stage पर!**

FULL`,
    content: `Shruti: "दूल्हे राजा, ये performance ज़रा ध्यान से देखिएगा, क्योंकि ये खास आपके लिए है!"

Pradhuman: "दूल्हे राजा, आपकी ज़िंदगी में है एक बहुत ही कीमती गहना,
वो है आपकी लाडली बहना!"

Shruti: "और भाई की शादी में बहन dance ना करे, ऐसा तो हो ही नहीं सकता!"

Pradhuman: "तो अब सबकी नज़रें stage पर, क्योंकि अगले कुछ मिनट सिर्फ और सिर्फ इनके नाम हैं!"

Shruti: "ज़ोरदार तालियों से स्वागत कीजिए हमारी प्यारी Gattu का!"

# Exit
Pradhuman: "Gattu, दिल जीत लिया! ज़ोरदार तालियाँ!"

Shruti: "Gattu, अब भाई की एक ऐसी बात बताओ जो भाभी को अभी तक नहीं पता!"

(जवाब सुनो)

Pradhuman: "और Somesh जी, इतने प्यारे dance के बदले बहन को gift क्या मिलेगा?"

(जवाब सुनो)

Shruti: "सबने सुन लिया है, अब आप मुकर नहीं सकते!"`
  },
  {
    id: 'sp09', category: 'Performance Introduction', event: 'Sangeet', language: 'Hindi', tone: 'Energetic',
    title: 'Somila Aunty — Solo Dance',
    points: `Stage एक, spotlight एक
**Star भी एक!**

Solo = confidence
**Somila Aunty में भरपूर!**

Camera on कर लीजिए
**Miss मत करना!**

FULL`,
    content: `Pradhuman: "अब बारी है एक solo performance की। Stage एक, spotlight एक, और star भी एक!"

Shruti: "अकेले stage संभालने के लिए चाहिए confidence, और वो हमारी Somila Aunty में भरपूर है!"

Pradhuman: "तो अपने-अपने phone के camera on कर लीजिए, क्योंकि ये performance miss करने वाली नहीं है!"

Shruti: "Roll the track, DJ! Please welcome, Somila Aunty!"

# Exit
Shruti: "Somila Aunty, आपने तो stage पर आग लगा दी!"

Pradhuman: "ये गाना आपने खुद चुना था या किसी ने चुनवाया?"

(जवाब सुनो)

Shruti: "जाने से पहले एक छोटा सा step हम दोनों को भी सिखा दीजिए!"

(साथ में step करो)

Pradhuman: "एक बार फिर ज़ोरदार तालियाँ, Somila Aunty के लिए!"`
  },
  {
    id: 'sp10', category: 'Performance Introduction', event: 'Sangeet', language: 'Hindi', tone: 'Romantic',
    title: 'Pooja & Somesh — Couple Dance',
    points: `**जिसका सबको इंतज़ार है!**

शाम इनके नाम
**अब stage भी इनके नाम!**

कल से ज़िंदगी साथ-साथ
**आज dance साथ-साथ!**

Somesh जी, एक सलाह
Step भूलें? Pooja जी को देखें
**शादी के बाद भी यही!**

FULL`,
    content: `Shruti: "अब वो performance, जिसका इंतज़ार यहाँ बैठे हर एक इंसान को है!"

Pradhuman: "आज की शाम जिनके नाम है, अब ये stage भी उन्हीं के नाम होने वाला है!"

Shruti: "कल से ये दोनों ज़िंदगी के हर कदम पर साथ होंगे, और आज dance के हर कदम पर साथ हैं!"

Pradhuman: "Somesh जी, बस एक सलाह है। Step भूल जाएँ तो Pooja जी को देख लीजिएगा। शादी के बाद भी यही काम आएगा!"

Both: "So everyone, make some noise for our beautiful Bride Pooja and our handsome Groom Somesh!"

# Exit
Pradhuman: "वाह! सच में, नज़रें हटाना मुश्किल था!"

Shruti: "Pooja जी, practice में सबसे ज़्यादा steps कौन भूला?"

(जवाब सुनो)

Pradhuman: "और Somesh जी, Pooja जी के लिए बस एक line, यहीं, सबके सामने!"

(जवाब सुनो, शोर मचवाओ)

Both: "इस जोड़ी को किसी की नज़र ना लगे! एक बार फिर ज़ोरदार तालियाँ Pooja और Somesh के लिए!"`
  },
  {
    id: 'sp11', category: 'Performance Introduction', event: 'Sangeet', language: 'Hindi', tone: 'Funny',
    title: 'Pradhuman & Shruti — Our Dance',
    points: `अब तक सबको बुलाया
**Mic पकड़कर खुद बचे!**

अब बचना मुश्किल
**अगली performance… हमारी!**

**Mic नीचे, dance शुरू!**

अच्छा लगे तो ज़ोर से तालियाँ
**ना लगे तो और ज़ोर से!**

FULL`,
    content: `Shruti: "अब तक हम सबको stage पर बुला रहे थे, और खुद mic पकड़कर आराम से बच रहे थे!"

Pradhuman: "लेकिन अब बचना मुश्किल है, क्योंकि अगली performance है… हमारी!"

Shruti: "मतलब अब mic नीचे और dance शुरू!"

Pradhuman: "बस एक ही request है। Dance अच्छा लगे तो ज़ोर से तालियाँ बजाइए, और अच्छा ना लगे तो और भी ज़ोर से!"

Both: "DJ, अब हम आपके हवाले! Play our track!"

# Exit
Shruti: "एक minute… पहले साँस तो लेने दीजिए!"

Pradhuman: "तो बताइए, pass हुए या fail? जिन्हें अच्छा लगा, ज़रा शोर मचाइए!"

(शोर का इंतज़ार करो)

Shruti: "वैसे बीच में step कौन भूला था, वो भी बता दूँ?"

Pradhuman: "वो भूला नहीं था, वो मेरा नया step था!"

Both: "चलिए, mic वापस हमारे हाथ में, और अब फिर से आपकी बारी!"`
  },
  {
    id: 'sp12', category: 'Performance Introduction', event: 'Sangeet', language: 'Hindi', tone: 'Funny',
    title: 'Cousins — Group Dance',
    points: `शादी में रिश्तेदार बहुत
**असली रौनक cousins!**

Plan बना, बिगड़ा, फिर बना
**Practice भी हुई होगी!**

किसी का step अलग दिखे
**गलती नहीं, उसका solo है!**

सीटियाँ, तालियाँ तैयार
**पूरी gang आ रही है!**

FULL`,
    content: `Pradhuman: "शादी में रिश्तेदार तो बहुत होते हैं, लेकिन असली रौनक लाते हैं cousins!"

Shruti: "Cousins का plan बनता है, बिगड़ता है, फिर बनता है। उम्मीद है आज के लिए practice भी हुई होगी!"

Pradhuman: "और अगर बीच में किसी का step अलग दिखे, तो समझ लीजिए वो गलती नहीं है, वो उसका solo है!"

Shruti: "तो सीटियाँ और तालियाँ तैयार रखिए, क्योंकि अब पूरी की पूरी gang आ रही है!"

Both: "Make some noise for the cousins! The stage is all yours!"

# Exit
Pradhuman: "क्या energy थी! एक बार ज़ोरदार शोर हमारे cousins के लिए!"

Shruti: "अब सच बताओ, practice में सबसे late कौन आता था? तीन गिनते ही सब उँगली उठाओ! One, two, three!"

(जिस पर उँगली उठे, उसे आगे बुलाओ)

Pradhuman: "तो सज़ा ये है कि अब आप एक step अकेले करके दिखाएँगे!"

(step देखो)

Both: "One more time, make some noise for the cousins!"`
  },
  {
    id: 'sg01', category: 'Game', event: 'Sangeet', language: 'Hindi', tone: 'Funny',
    title: 'सवाल का जवाब सवाल',
    points: `**अब एक game!**

4-5 लड़के वाले
4-5 लड़की वाले
**Stage पर बुलाओ**

सिर्फ सवाल पूछना है
**जवाब नहीं देना!**

Demo:
**तुम्हारा नाम क्या है?**

**तुम कहाँ रहते हो?**

**जवाब दिया = बाहर!**

दोनों teams ready?
**Game शुरू!**`,
    content: `Pradhuman: "Dance तो चलता रहेगा, लेकिन अब बारी है एक game की!"

Shruti: "इसके लिए हमें चाहिए 4-5 लड़के वाले और 4-5 लड़की वाले। जल्दी से stage पर आ जाइए!"

Pradhuman: "Rule बहुत simple है। दोनों teams को एक-दूसरे से सिर्फ सवाल पूछना है, जवाब नहीं देना है!"

Shruti: "जैसे मैं पूछूँ, तुम्हारा नाम क्या है?"

Pradhuman: "तो मैं अपना नाम नहीं बताऊँगा, मैं भी सवाल पूछूँगा, तुम कहाँ रहते हो?"

Shruti: "और जिसने जवाब दे दिया, वो game से बाहर!"

Both: "लड़के वाले ready? लड़की वाले ready? तो game शुरू!"`
  },
  {
    id: 'sq01', category: 'Audience Question', event: 'Sangeet', language: 'Hindi', tone: 'Funny',
    title: '20 गंजे आदमी',
    points: `Audience से एक इंसान
**जो खुद को smart समझे!**

Stage पर बुलाओ
**नाम पूछो**

FULL

FULL`,
    content: `Shruti: "अब हमें audience में से चाहिए एक ऐसा इंसान, जो खुद को बहुत smart समझता है!"

Pradhuman: "आइए, stage पर आइए! सबसे पहले अपना नाम बताइए!"

Shruti: "सवाल ध्यान से सुनिए। एक आदमी को गंजा होने में 20 रुपये लगते हैं, तो 20 गंजे आदमियों को गंजा होने में कितने रुपये लगेंगे?"
(जवाब सुनो)

Pradhuman: "ज़ीरो! वो तो पहले से ही गंजे हैं!"`
  },
  {
    id: 'sq02', category: 'Audience Question', event: 'Sangeet', language: 'Hindi', tone: 'Funny',
    title: 'सब कुछ फ्री',
    points: `किसी को stage पर बुलाओ
**नाम पूछो**

FULL

FULL`,
    content: `Pradhuman: "अगला सवाल किससे पूछें? आइए, आप stage पर आइए और अपना नाम बताइए!"

Shruti: "अगर दुनिया में सब कुछ free हो जाए, तो आप क्या खरीदोगे?"
(जवाब सुनो)

Pradhuman: "अरे, जब सब कुछ free है, तो खरीदने की ज़रूरत ही क्या है!"`
  },
  {
    id: 'sq03', category: 'Audience Question', event: 'Sangeet', language: 'Hindi', tone: 'Funny',
    title: 'बीमार ना पड़ने वाली city',
    points: `किसी को stage पर बुलाओ
**नाम पूछो**

FULL

FULL`,
    content: `Shruti: "अब अगला सवाल! आप आइए stage पर, और सबको अपना नाम बताइए!"

Pradhuman: "India की ऐसी कौन सी city है जो कभी बीमार नहीं पड़ती?"
(जवाब सुनो)

Shruti: "नासिक! क्योंकि वो तो है ही… ना-sick!"`
  },
  {
    id: 'sq04', category: 'Audience Question', event: 'Sangeet', language: 'Hindi', tone: 'Funny',
    title: 'रानी और दरवाज़ा',
    points: `किसी को stage पर बुलाओ
**नाम पूछो**

FULL

FULL`,
    content: `Pradhuman: "एक और सवाल! आप stage पर आइए और अपना नाम बताइए!"

Shruti: "अगर रानी नाम की लड़की दरवाज़ा knock करे, तो उसको क्या बोलेंगे?"
(जवाब सुनो)

Pradhuman: "Knock-रानी… नौकरानी!"`
  },
  {
    id: 'sq05', category: 'Audience Question', event: 'Sangeet', language: 'Hindi', tone: 'Funny',
    title: '28 days वाले महीने',
    points: `किसी को stage पर बुलाओ
**नाम पूछो**

FULL

FULL

FULL`,
    content: `Shruti: "अगला सवाल! आप stage पर आइए और अपना नाम बताइए!"

Pradhuman: "कुछ महीनों में 30 days होते हैं और कुछ महीनों में 31 days। तो ऐसे कितने महीने हैं जिनमें 28 days होते हैं?"
(जवाब सुनो)

Shruti: "Are you sure?"
(रुको)

Pradhuman: "12! क्योंकि 28 days तो हर महीने में होते हैं!"`
  },
  {
    id: 'sq06', category: 'Audience Question', event: 'Sangeet', language: 'Hindi', tone: 'Funny',
    title: 'कभी ना थकने वाला मसाला',
    points: `किसी को stage पर बुलाओ
**नाम पूछो**

FULL

गलत जवाब?
**और किसी को पता है?**

FULL`,
    content: `Pradhuman: "अब एक सवाल रसोई से! आप stage पर आइए और अपना नाम बताइए!"

Shruti: "हमारी रसोई में use होने वाला ऐसा कौन सा मसाला है, जो कभी थकता नहीं है?"
(जवाब सुनो, जैसे Kitchen King)

Pradhuman: "Kitchen King? क्यों, ऐसा क्यों? नहीं, wrong answer! और किसी को इसका जवाब पता है?"
(जवाब सुनो)

Shruti: "खड़ा मसाला!"`
  },
  {
    id: 'sq07', category: 'Audience Question', event: 'Sangeet', language: 'Hindi', tone: 'Funny',
    title: 'एक line, चार languages (Gen Z)',
    points: `**ये Gen Z के लिए!**
Stage पर बुलाओ, नाम पूछो

FULL

FULL`,
    content: `Shruti: "अगला सवाल Gen Z के लिए है! कौन आएगा? Stage पर आइए और अपना नाम बताइए!"

Pradhuman: "वो कौन सा गाना है, जिसकी एक ही line में Hindi, English, Punjabi और Urdu, चारों languages के शब्द आते हैं?"
(जवाब सुनो)

Shruti: "इश्क दी गली विच No Entry!"`
  },
  {
    id: 'sq08', category: 'Audience Question', event: 'Sangeet', language: 'Hindi', tone: 'Funny',
    title: 'S से 5 गुण',
    points: `किसी को stage पर बुलाओ
**नाम पूछो**

लड़के के लिए लड़की देखने जाते हैं
गुण देखते हैं
**S से 5 गुण बताओ!**

सुंदर, सुशील
संस्कारी, सहनशील
सुरीली
**सर्वगुण संपन्न!**`,
    content: `Pradhuman: "अगला सवाल! आप stage पर आइए और अपना नाम बताइए!"

Shruti: "जब हम लड़के के लिए लड़की देखने जाते हैं, तो उसमें कई गुण देखते हैं, specially वो गुण जो S से start होते हैं। आपको ऐसे 5 गुणों के नाम बताने हैं!"
(गिनते जाओ)

Pradhuman: "सुंदर, सुशील, संस्कारी, सहनशील, सुरीली और सर्वगुण संपन्न!"`
  },
  // From the family's dance list: who is dancing, no lines written yet
  {
    id: 'sp13', category: 'Performance Introduction', event: 'Sangeet', language: 'Hinglish', tone: 'Energetic',
    title: 'Anu Chachi, Alka Mummy & Dimple Chachi — Group Dance',
    content: 'Group dance: Anu Chachi, Alka Mummy, Dimple Chachi'
  },
  {
    id: 'sp14', category: 'Performance Introduction', event: 'Sangeet', language: 'Hinglish', tone: 'Energetic',
    title: 'Alka Mummy, Badi Mummy, Anu Chachi & Sharda Mummy — Group Dance',
    content: 'Group dance: Alka Mummy, Badi Mummy, Anu Chachi, Sharda Mummy'
  },
  {
    id: 'hd01', category: 'Performance Introduction', event: 'Haldi', language: 'Hinglish', tone: 'Energetic',
    title: 'Anu Chachi & Alka Mummy — Duo Dance',
    content: 'Secret dance: Anu Chachi, Alka Mummy (duo)'
  },
  {
    id: 'hd02', category: 'Performance Introduction', event: 'Haldi', language: 'Hinglish', tone: 'Energetic',
    title: 'Anu Chachi — Solo Dance',
    content: 'Solo dance: Anu Chachi'
  },
  {
    id: 'hd03', category: 'Performance Introduction', event: 'Haldi', language: 'Hinglish', tone: 'Energetic',
    title: 'Alka Mummy — Solo Dance',
    content: 'Solo dance: Alka Mummy'
  },
  {
    id: 'hd04', category: 'Performance Introduction', event: 'Haldi', language: 'Hinglish', tone: 'Energetic',
    title: 'Gattu — Solo Dance (Haldi)',
    content: 'Solo dance: Gattu'
  },
  {
    id: 'hd05', category: 'Performance Introduction', event: 'Haldi', language: 'Hinglish', tone: 'Energetic',
    title: 'Shruti & Alka — Duo Dance',
    content: 'Duo dance: Shruti, Alka'
  }
].map(s => ({ ...s, type: 'script' }));

/* Events that come with the app, so every anchor who opens the site has them */
const EVENT_DATA = [
  {
    id: 'e-somesh-pooja', name: 'Somesh & Pooja — Sangeet', type: 'Sangeet', date: '2027-02-10', start: '19:15', venue: 'भीलवाड़ा', notes: '',
    anchors: 'Pradhuman, Shruti', items: ['s23', 'sp06', 'sp02', 'sp03', 'sp04', 'sp05', 'sp07', 'sp08', 'sp09', 'sp10', 'sp11', 'sp12', 'sg01', 'sp13', 'sp14'],
    assign: { s23: 'Both', sp06: 'Both', sp02: 'Pradhuman', sp03: 'Both', sp04: 'Both', sp05: 'Both', sp07: 'Both', sp08: 'Both', sp09: 'Both', sp10: 'Both', sp11: 'Both', sp12: 'Both', sg01: 'Both', sp13: 'Both', sp14: 'Both' }, done: []
  },
  {
    id: 'e-somesh-pooja-haldi', name: 'Somesh & Pooja — Haldi', type: 'Haldi', date: '2027-02-10', start: '', venue: 'भीलवाड़ा', notes: '',
    anchors: 'Pradhuman, Shruti', items: ['hd01', 'hd02', 'hd03', 'hd04', 'hd05'],
    assign: { hd01: 'Both', hd02: 'Both', hd03: 'Both', hd04: 'Both', hd05: 'Both' }, done: []
  }
];

