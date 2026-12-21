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
  }
].map(s => ({ ...s, type: 'script' }));
