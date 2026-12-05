/* MICSTER — built-in shayari library (seed data) */

const SHAYARI_CATEGORIES = [
  'Taali Shayari', 'Funny Shayari', 'Romantic Shayari', 'Wedding Shayari',
  'Couple Shayari', 'Family Shayari', 'Emotional Shayari', 'Audience Engagement'
];

// Two samples per category — add your own from the app
const SHAYARI_DATA = [
  { id: "h01", category: "Taali Shayari", language: "Hinglish", tone: "Energetic", title: "Taaliyon Ka Shor",
    content: `Mehfil saji hai, roshan hai har kona,
Is pal ko yun hi chupchaap mat khona.
Ek baar zor se taali ho jaaye,
Taaki khushiyon ka shor door tak jaaye!` },
  { id: "h02", category: "Taali Shayari", language: "Hinglish", tone: "Energetic", title: "Haathon Ki Awaaz",
    content: `Na dhol chahiye, na koi baaja,
Bas aapke haathon ka chahiye saath zyada.
Taaliyon se gunje ye shaam suhaani,
Shuru karte hain aaj ki kahaani!` },
  { id: "h04", category: "Funny Shayari", language: "Hinglish", tone: "Funny", title: "Dulhe Ki Azaadi",
    content: `Kal tak jo ghoomta tha azaad parinda,
Aaj se uska remote kisi aur ke haath zinda.
Dosto, aakhri baar isse jee bhar ke dekh lo,
Kal se ye "Haan ji" ke alawa kuch nahi bolega!` },
  { id: "h05", category: "Funny Shayari", language: "Hinglish", tone: "Funny", title: "Buffet Wali Shayari",
    content: `Rishtedaar aaye hain door-door se,
Kuch dua dene, kuch khaana khaane zaroor se.
Stage par aaiye, couple ko bhi dekh lijiye,
Paneer kahin nahi jaayega, thoda sabr kijiye!` },
  { id: "h07", category: "Romantic Shayari", language: "Hinglish", tone: "Romantic", title: "Ek Nazar",
    content: `Ek nazar mein jo dil ki baat keh jaaye,
Wahi pyaar zindagi bhar saath reh jaaye.
Aaj do aankhon ne jo khwaab sajaaya hai,
Khuda kare har din usse bhi haseen aaye.` },
  { id: "h08", category: "Romantic Shayari", language: "Hindi", tone: "Romantic", title: "चाँद और चाँदनी",
    content: `चाँद को चाँदनी का साथ मिल गया,
भटकते दिल को एक हाथ मिल गया।
जो दुआ हर रोज़ माँगी थी चुपके से,
आज उसका जवाब सबके सामने मिल गया।` },
  { id: "h09", category: "Wedding Shayari", language: "Hinglish", tone: "Romantic", title: "Saat Phere",
    content: `Saat pheron mein saat vachan hain,
Har vachan mein ek naya chaman hai.
Do parivaar aaj ek ho gaye,
Ye rishta nahi, ek pavitra bandhan hai.` },
  { id: "h10", category: "Wedding Shayari", language: "Hindi", tone: "Formal", title: "शहनाई की गूंज",
    content: `शहनाई की गूंज में खुशियों का शोर है,
हर चेहरे पर आज मुस्कान का दौर है।
दुआ है रब से बस इतनी सी,
इस जोड़ी का प्यार यूँ ही रहे हर ओर है।` },
  { id: "h12", category: "Couple Shayari", language: "Hinglish", tone: "Romantic", title: "Perfect Jodi",
    content: `Ek hai shaant samandar, ek hai lehron ki rawaani,
Dono mil kar likhenge ek nayi kahaani.
Rab ne bhi soch samajh kar milaaya hoga,
Aisi jodi baar-baar nahi banaayi jaati.` },
  { id: "h13", category: "Couple Shayari", language: "Hinglish", tone: "Romantic", title: "Saath Ka Vaada",
    content: `Dhoop mein chhaaon, baarish mein chhatri ban jaana,
Har mushkil mein ek-doosre ka sahaara ban jaana.
Zindagi lambi hai, raaste anjaane hain,
Bas haath pakad ke yun hi muskuraana.` },
  { id: "h14", category: "Family Shayari", language: "Hindi", tone: "Emotional", title: "माँ-बाप की दुआ",
    content: `जिनकी दुआओं से हर रास्ता आसान हुआ,
जिनके साये में हर सपना जवान हुआ।
आज उन्हीं माँ-बाप को सलाम है,
जिनकी वजह से ये दिन मुमकिन हुआ।` },
  { id: "h15", category: "Family Shayari", language: "Hinglish", tone: "Formal", title: "Parivaar Ki Daulat",
    content: `Na sona chahiye, na chaandi ka khazaana,
Bas parivaar ka saath ho, aur hasta hua zamaana.
Jo ghar mein pyaar se bandhe hon sab,
Wahi hai asli khushiyon ka thikaana.` },
  { id: "h16", category: "Emotional Shayari", language: "Hindi", tone: "Emotional", title: "बेटी की विदाई",
    content: `आँगन की तुलसी आज दूसरे घर जा रही है,
पापा की परी आज किसी की रानी बनने जा रही है।
आँसू हैं आँखों में, पर होंठों पे दुआ है,
ये विदाई नहीं, एक नई सुबह आ रही है।` },
  { id: "h17", category: "Emotional Shayari", language: "Hinglish", tone: "Emotional", title: "Papa Ki Khamoshi",
    content: `Papa kuch kehte nahi, bas muskura dete hain,
Apne saare dard chupa kar dua de dete hain.
Aaj jab beti ka haath kisi aur ko diya,
Unki khamoshi ne hi sab keh diya.` },
  { id: "h18", category: "Audience Engagement", language: "Hinglish", tone: "Energetic", title: "Ladkiwale vs Ladkewale",
    content: `Ladkiwale bolein, hum kisi se kam nahi,
Ladkewale bolein, humse badhkar koi dum nahi.
Chalo dekhte hain kiska shor hai bhaari,
Ek-ek karke bajao taali saari!` },
  { id: "h19", category: "Audience Engagement", language: "Hinglish", tone: "Energetic", title: "Haath Upar",
    content: `Jo dil se khush hai woh haath uthaaye,
Jo pehli baar naacha woh seeti bajaaye.
Aur jo abhi bhi kursi se chipka hai,
Use uske bagal wala stage tak le aaye!` }
].map(s => ({ event: 'All Events', ...s, type: 'shayari' }));
