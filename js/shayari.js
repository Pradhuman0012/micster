/* MICSTER — built-in shayari library (seed data) */

const SHAYARI_CATEGORIES = [
  'Call-up Shayari', 'Taali Shayari', 'Funny Shayari', 'Romantic Shayari', 'Wedding Shayari',
  'Couple Shayari', 'Family Shayari', 'Emotional Shayari', 'Audience Engagement'
];

const SHAYARI_DATA = [
  // Taali
  { id: 'h01', category: 'Taali Shayari', language: 'Hinglish', tone: 'Energetic', title: 'Taaliyon Ka Shor',
    content: `Mehfil saji hai, roshan hai har kona,
Is pal ko yun hi chupchaap mat khona.
Ek baar zor se taali ho jaaye,
Taaki khushiyon ka shor door tak jaaye!` },
  { id: 'h02', category: 'Taali Shayari', language: 'Hinglish', tone: 'Energetic', title: 'Haathon Ki Awaaz',
    content: `Na dhol chahiye, na koi baaja,
Bas aapke haathon ka chahiye saath zyada.
Taaliyon se gunje ye shaam suhaani,
Shuru karte hain aaj ki kahaani!` },
  { id: 'h03', category: 'Taali Shayari', language: 'Hindi', tone: 'Energetic', title: 'तालियों से स्वागत',
    content: `सजी है महफ़िल, सजे हैं सितारे,
मुस्कुरा रहे हैं सब चेहरे प्यारे।
एक बार तालियों से हो जाए स्वागत,
ये शाम बन जाए सबसे ख़ास इबादत!` },

  // Funny
  { id: 'h04', category: 'Funny Shayari', language: 'Hinglish', tone: 'Funny', title: 'Dulhe Ki Azaadi',
    content: `Kal tak jo ghoomta tha azaad parinda,
Aaj se uska remote kisi aur ke haath zinda.
Dosto, aakhri baar isse jee bhar ke dekh lo,
Kal se ye "Haan ji" ke alawa kuch nahi bolega!` },
  { id: 'h05', category: 'Funny Shayari', language: 'Hinglish', tone: 'Funny', title: 'Buffet Wali Shayari',
    content: `Rishtedaar aaye hain door-door se,
Kuch dua dene, kuch khaana khaane zaroor se.
Stage par aaiye, couple ko bhi dekh lijiye,
Paneer kahin nahi jaayega, thoda sabr kijiye!` },
  { id: 'h06', category: 'Funny Shayari', language: 'Hinglish', tone: 'Funny', title: 'Joota Chupaai',
    content: `Saaliyan bolti hain, jiju ho bade sayaane,
Par joote mil jaayenge sirf hamare bahaane.
Note ginte jaao, muskuraate jaao,
Warna nange pair hi sasural jaao!` },

  // Romantic
  { id: 'h07', category: 'Romantic Shayari', language: 'Hinglish', tone: 'Romantic', title: 'Ek Nazar',
    content: `Ek nazar mein jo dil ki baat keh jaaye,
Wahi pyaar zindagi bhar saath reh jaaye.
Aaj do aankhon ne jo khwaab sajaaya hai,
Khuda kare har din usse bhi haseen aaye.` },
  { id: 'h08', category: 'Romantic Shayari', language: 'Hindi', tone: 'Romantic', title: 'चाँद और चाँदनी',
    content: `चाँद को चाँदनी का साथ मिल गया,
भटकते दिल को एक हाथ मिल गया।
जो दुआ हर रोज़ माँगी थी चुपके से,
आज उसका जवाब सबके सामने मिल गया।` },

  // Wedding
  { id: 'h09', category: 'Wedding Shayari', language: 'Hinglish', tone: 'Romantic', title: 'Saat Phere',
    content: `Saat pheron mein saat vachan hain,
Har vachan mein ek naya chaman hai.
Do parivaar aaj ek ho gaye,
Ye rishta nahi, ek pavitra bandhan hai.` },
  { id: 'h10', category: 'Wedding Shayari', language: 'Hindi', tone: 'Formal', title: 'शहनाई की गूंज',
    content: `शहनाई की गूंज में खुशियों का शोर है,
हर चेहरे पर आज मुस्कान का दौर है।
दुआ है रब से बस इतनी सी,
इस जोड़ी का प्यार यूँ ही रहे हर ओर है।` },
  { id: 'h11', category: 'Wedding Shayari', language: 'Hinglish', tone: 'Formal', title: 'Mandap Ki Roshni',
    content: `Mandap saja hai, diye jale hain,
Aaj do raaste ek saath chale hain.
Aashirwaad dijiye dil khol kar,
Ye pal barson ke intezaar ke baad mile hain.` },

  // Couple
  { id: 'h12', category: 'Couple Shayari', language: 'Hinglish', tone: 'Romantic', title: 'Perfect Jodi',
    content: `Ek hai shaant samandar, ek hai lehron ki rawaani,
Dono mil kar likhenge ek nayi kahaani.
Rab ne bhi soch samajh kar milaaya hoga,
Aisi jodi baar-baar nahi banaayi jaati.` },
  { id: 'h13', category: 'Couple Shayari', language: 'Hinglish', tone: 'Romantic', title: 'Saath Ka Vaada',
    content: `Dhoop mein chhaaon, baarish mein chhatri ban jaana,
Har mushkil mein ek-doosre ka sahaara ban jaana.
Zindagi lambi hai, raaste anjaane hain,
Bas haath pakad ke yun hi muskuraana.` },

  // Family
  { id: 'h14', category: 'Family Shayari', language: 'Hindi', tone: 'Emotional', title: 'माँ-बाप की दुआ',
    content: `जिनकी दुआओं से हर रास्ता आसान हुआ,
जिनके साये में हर सपना जवान हुआ।
आज उन्हीं माँ-बाप को सलाम है,
जिनकी वजह से ये दिन मुमकिन हुआ।` },
  { id: 'h15', category: 'Family Shayari', language: 'Hinglish', tone: 'Formal', title: 'Parivaar Ki Daulat',
    content: `Na sona chahiye, na chaandi ka khazaana,
Bas parivaar ka saath ho, aur hasta hua zamaana.
Jo ghar mein pyaar se bandhe hon sab,
Wahi hai asli khushiyon ka thikaana.` },

  // Emotional
  { id: 'h16', category: 'Emotional Shayari', language: 'Hindi', tone: 'Emotional', title: 'बेटी की विदाई',
    content: `आँगन की तुलसी आज दूसरे घर जा रही है,
पापा की परी आज किसी की रानी बनने जा रही है।
आँसू हैं आँखों में, पर होंठों पे दुआ है,
ये विदाई नहीं, एक नई सुबह आ रही है।` },
  { id: 'h17', category: 'Emotional Shayari', language: 'Hinglish', tone: 'Emotional', title: 'Papa Ki Khamoshi',
    content: `Papa kuch kehte nahi, bas muskura dete hain,
Apne saare dard chupa kar dua de dete hain.
Aaj jab beti ka haath kisi aur ko diya,
Unki khamoshi ne hi sab keh diya.` },

  // Audience engagement
  { id: 'h18', category: 'Audience Engagement', language: 'Hinglish', tone: 'Energetic', title: 'Ladkiwale vs Ladkewale',
    content: `Ladkiwale bolein, hum kisi se kam nahi,
Ladkewale bolein, humse badhkar koi dum nahi.
Chalo dekhte hain kiska shor hai bhaari,
Ek-ek karke bajao taali saari!` },
  { id: 'h19', category: 'Audience Engagement', language: 'Hinglish', tone: 'Energetic', title: 'Haath Upar',
    content: `Jo dil se khush hai woh haath uthaaye,
Jo pehli baar naacha woh seeti bajaaye.
Aur jo abhi bhi kursi se chipka hai,
Use uske bagal wala stage tak le aaye!` },
  { id: 'h20', category: 'Audience Engagement', language: 'Hindi', tone: 'Energetic', title: 'एक आवाज़',
    content: `एक आवाज़ में बोलो, कौन है तैयार?
आज की रात है सिर्फ़ प्यार ही प्यार।
जिसकी आवाज़ सबसे ऊँची होगी,
उसी के नाम होगा अगला इनाम यार!` },

  // Haldi
  { id: 'h21', event: 'Haldi', category: 'Wedding Shayari', language: 'Hinglish', tone: 'Romantic', title: 'Haldi Ka Rang',
    content: `Peela rang hai, peeli hai shaam,
Haldi lagi hai, ab shaadi ka hai intezaam.
Jitna gehra ye rang chadhega,
Utna hi pyaar zindagi bhar badhega.` },
  { id: 'h22', event: 'Haldi', category: 'Funny Shayari', language: 'Hinglish', tone: 'Funny', title: 'Haldi Wale Dost',
    content: `Dulhe ko haldi lagi hai thodi si,
Doston ne laga di poori ki poori.
Ab chehra peela, kapde peele,
Bas dil hai jo abhi bhi rangeele!` },

  // Mehndi
  { id: 'h23', event: 'Mehndi', category: 'Romantic Shayari', language: 'Hinglish', tone: 'Romantic', title: 'Mehndi Mein Naam',
    content: `Haathon mein mehndi, mehndi mein naam,
Usi naam se roshan hai aaj ki shaam.
Rang jitna gehra, utna gehra pyaar,
Dulhan ke chehre pe hai sajan ka intezaar.` },
  { id: 'h24', event: 'Mehndi', category: 'Wedding Shayari', language: 'Hindi', tone: 'Emotional', title: 'मेहंदी की रात',
    content: `मेहंदी की ख़ुशबू, ढोलक की थाप,
सखियों के गीत और माँ का आशीर्वाद।
आज हथेली पर जो रंग सजेगा,
वो पिया के घर तक साथ चलेगा।` },

  // DJ Night — for the gaps between couple dances
  { id: 'h25', event: 'DJ Night', category: 'Audience Engagement', language: 'Hinglish', tone: 'Energetic', title: 'Floor Pe Aao',
    content: `Kursi pe baithe-baithe kya milega yaar,
Dance floor bula raha hai baar-baar.
Ek gaana tumhare naam bhi hoga,
Bas ek baar uth ke dikhao zara pyaar!` },
  { id: 'h26', event: 'DJ Night', category: 'Taali Shayari', language: 'Hinglish', tone: 'Energetic', title: 'Agli Jodi',
    content: `Ek jodi ne aag lagaayi, ab doosri ki baari,
Dekhte hain kiski hogi aaj taali sabse bhaari.
Zor se shor karo, DJ ko jagao,
Agli jodi ko floor par bulao!` },
  { id: 'h27', event: 'DJ Night', category: 'Funny Shayari', language: 'Hinglish', tone: 'Funny', title: 'Uncle Ka Dance',
    content: `Uncle ji ne aaj jacket utaari hai,
Matlab dance ki poori taiyaari hai.
Aunty ji bas itna kehna chahti hain,
Ghar jaake kamar ki dawaai bhi zaroori hai!` },
  { id: 'h28', event: 'DJ Night', category: 'Couple Shayari', language: 'Hinglish', tone: 'Romantic', title: 'Jodi No. 1',
    content: `Na koi rehearsal, na koi step yaad,
Phir bhi jodi kare sabko barbaad.
Pyaar ho saath toh beat khud mil jaati hai,
Har jodi aaj superstar ban jaati hai!` },
  // Taali + call-up samples (add your own from the app)
  { id: 'h29', category: 'Taali Shayari', language: 'Hinglish', tone: 'Funny', title: 'Jija Aur Taali',
    content: `Jis tarah jija ko saali ki chhed pasand hai,
Usi tarah har mehfil ko taaliyon ki goonj pasand hai.
Toh der kis baat ki, haath uthao yaar,
Ek zordaar taali — jija ji ke naam is baar!` },
  { id: 'h49', category: 'Call-up Shayari', language: 'Hinglish', tone: 'Romantic', title: 'Dulhan Ko Bulawa',
    content: `Jis pal ka sabko tha intezaar, woh pal aa gaya,
Sitaaron ki mehfil mein aaj chaand aa gaya.
Nazrein jhuka lo, dil thaam lo yaar,
Swagat karo dulhan ka — taaliyon ke saath ek baar!` },
  { id: 'h50', category: 'Call-up Shayari', language: 'Hinglish', tone: 'Energetic', title: 'Dulhe Ko Bulawa',
    content: `Sehra saja hai, dil mein hai toofan,
Aaj ka raja hai, aaj ka sultan.
Dosto, raasta khaali karo, shor machao,
Dulhe raja ko stage par bulao!` },
].map(s => ({ event: 'All Events', ...s, type: 'shayari' }));
