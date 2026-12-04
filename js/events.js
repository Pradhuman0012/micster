/* MICSTER — pre-built events and their own scripts.
   Items with an eventId belong to that event and stay out of the general library.
   Event shape: { id, name, type, date, venue, notes, anchors: [], opening: itemId, items: [itemIds] } */

const EVENT_SEED = {
  events: [
    {
      id: 'e-somesh-pooja',
      name: 'Somesh & Pooja Wedding',
      wedding: 'Somesh & Pooja',
      type: 'Sangeet',
      date: '',
      venue: '',
      notes: '',
      anchors: ['Lucky', 'Shruti'],
      opening: 'sp02',
      items: ['sp03', 'sp04', 'sp05']
    }
  ],

  items: [
    {
      id: 'sp01', eventId: 'e-somesh-pooja', type: 'script',
      category: 'Opening & Welcome', event: 'Sangeet', language: 'Hinglish', tone: 'Formal',
      title: 'Ganesh Vandana Opening', performers: 'Vanshika & Gattu', song: 'Ganesh Vandana',
      content: `Lucky:

"Toh dosto, har achhe kaam ki shuruaat Ganpati Bappa ke naam se hoti hai. Aur aaj ki ye shaam toh waise bhi bahut special hai, kyunki hamare ghar mein shaadi ka celebration hai!"

"Toh kyun na is beautiful evening ki shuruaat Bappa ke blessings ke saath ki jaaye?"

"Please put your hands together and welcome our two lovely performers, Vanshika aur Gattu, jo ek beautiful Ganesh Vandana ke saath aaj ki shaam ka aaghaaz karengi!"

Performance ke baad:

"Wow! Kya beautiful performance thi! Vanshika aur Gattu, you both were amazing!"

"Ek baar phir se inke liye ho jaayein zor daar taaliyan. Ganpati Bappa Morya!"`
    },
    {
      id: 'sp02', eventId: 'e-somesh-pooja', type: 'script',
      category: 'Opening & Welcome', event: 'Sangeet', language: 'Hinglish', tone: 'Formal',
      title: 'Ganesh Vandana | Lucky ki Anchoring', performers: 'Vanshika & Gattu', song: 'Ganesh Vandana',
      content: `Lucky:

"Every beautiful beginning deserves a blessing, aur jab baat shaadi ki ho, toh sabse pehle yaad aate hain hamare Ganpati Bappa!"

"Toh aaj ki is beautiful evening ki shuruaat karte hain Bappa ke aashirwad ke saath."

"Get ready everyone! Please put your hands together and welcome our two lovely performers, Vanshika and Gattu, for a beautiful Ganesh Vandana!"

Performance ke baad:

"Wow! What a beautiful start to the evening! Vanshika aur Gattu, you both were amazing!"

"Ek baar phir se inke liye ho jaayein zor daar taaliyan. Ganpati Bappa Morya!"`
    },
    {
      id: 'sp03', eventId: 'e-somesh-pooja', type: 'script',
      category: 'Performance Introduction', event: 'Sangeet', language: 'Hindi', tone: 'Funny',
      title: 'Krish & Laksh', performers: 'Krish & Laksh', song: '',
      content: `LUCKY:
"अब बारी है उन दो भाइयों की, जिनकी जोड़ी बचपन से ही काफी मशहूर रही है। लेकिन दोनों की खूबियाँ एकदम अलग-अलग हैं!"

SHRUTI:
"एक तरफ हैं लक्ष्य, जो आजकल JEE की तैयारी में लगे हुए हैं। बचपन से ही पढ़ाई में काफी अच्छे रहे हैं और हमेशा topper की list में रहे हैं!"

LUCKY:
"और दूसरी तरफ हैं हमारे कृष! जिनका बचपन पढ़ाई से ज़्यादा शरारतों, नए-नए कारनामों और तरह-तरह के experiments करने में निकला है!"

SHRUTI:
"सुना है बचपन में घर में आग लगाने तक का कारनामा कर चुके हैं!"

LUCKY:
"लेकिन अब बड़े हो गए हैं, समझदार भी हो गए हैं। बस आज पुरानी फाइलें मत खोलना, वरना बहुत सारे किस्से बाहर आ जाएंगे!"

SHRUTI:
"तो देखते हैं कि आज इन दोनों का dance कैसा रहता है। पढ़ाई और शरारतों के बाद अब dance floor पर इनका talent देखने का समय है!"

LUCKY:
"Let's hear a huge round of applause for Krish and Laksh! The stage is all yours, boys!"`
    },
    {
      id: 'sp04', eventId: 'e-somesh-pooja', type: 'script',
      category: 'Performance Introduction', event: 'Sangeet', language: 'Hindi', tone: 'Energetic',
      title: 'Alka Mummy & Delhi Papa', performers: 'Alka Mummy & Delhi Papa', song: '',
      content: `LUCKY:
"अब बारी है हमारी family की उस जोड़ी की, जिनका dance आपने कई शादियों में देखा होगा और हर बार इन्होंने अपनी performance से सबका दिल जीता है!"

SHRUTI:
"और जब ये दूसरों की शादियों में इतना शानदार dance करते हैं, तो सोचिए आज तो घर की शादी है!"

LUCKY:
"आज तो इनका जोश और energy देखने लायक होगी। आज तो कोई बहाना भी नहीं चलेगा!"

SHRUTI:
"तो तैयार हो जाइए एक शानदार performance के लिए!"

LUCKY:
"Let's welcome our very own Alka Mummy and Delhi Papa with a huge round of applause!"`
    },
    {
      id: 'sp05', eventId: 'e-somesh-pooja', type: 'script',
      category: 'Performance Introduction', event: 'Sangeet', language: 'Hindi', tone: 'Funny',
      title: 'Dimple Chachi & Pinku Chacha', performers: 'Dimple Chachi & Pinku Chacha', song: '',
      content: `LUCKY:
"अब बारी है एक ऐसी जोड़ी की, जिनका dance किसी पहचान का मोहताज नहीं है!"

SHRUTI:
"Dimple Chachi तो शानदार dance करती ही हैं, लेकिन Pinku Chacha की तो बात ही निराली है!"

LUCKY:
"बिल्कुल! भीड़ में कितने भी लोग dance कर रहे हों, लेकिन Pinku Chacha के moves अलग ही नज़र आते हैं। इनका अपना ही एक style है!"

SHRUTI:
"मतलब गाना कोई भी हो और dance floor पर भीड़ कितनी भी हो, नज़रें आखिरकार Pinku Chacha पर ही टिकती हैं!"

LUCKY:
"तो आज फिर देखते हैं इनका वही signature अंदाज़!"

SHRUTI:
"DJ, the floor is all yours! Dimple Chachi and Pinku Chacha!"`
    }
  ]
};
