export const QUOTES: Record<string, Record<string, string[]>> = {
  motivational: {
    en: [
      "Dream big and dare to fail",
      "Believe you can and you're halfway there", 
      "The only impossible journey is the one you never begin",
      "Success is not final, failure is not fatal",
      "Your limitation—it's only your imagination",
      "Push yourself because no one else is going to do it for you",
      "Great things never come from comfort zones",
      "Dream it. Wish it. Do it.",
      "Success doesn't just find you. You have to go out and get it",
      "The harder you work for something, the greater you'll feel when you achieve it"
    ],
    es: [
      "Sueña en grande y atrévete a fallar",
      "Cree que puedes y ya estás a mitad de camino",
      "El único viaje imposible es el que nunca comienzas",
      "El éxito no es definitivo, el fracaso no es fatal",
      "Tu limitación es solo tu imaginación",
      "Empújate porque nadie más lo hará por ti"
    ],
    fr: [
      "Rêvez grand et osez échouer",
      "Croyez que vous pouvez et vous êtes à mi-chemin",
      "Le seul voyage impossible est celui que vous ne commencez jamais",
      "Le succès n'est pas définitif, l'échec n'est pas fatal"
    ],
    hi: [
      "बड़े सपने देखो और असफल होने का साहस करो",
      "मानो कि तुम कर सकते हो और तुम आधे रास्ते पहुँच गए",
      "एकमात्र असंभव यात्रा वह है जिसे तुम कभी शुरू नहीं करते",
      "सफलता अंतिम नहीं है, असफलता घातक नहीं है"
    ]
  },
  aesthetic: {
    en: [
      "Stay wild, moon child",
      "Good vibes only",
      "She believed she could, so she did",
      "Create your own sunshine",
      "Life is tough, but so are you",
      "Collect moments, not things",
      "Be a voice, not an echo",
      "Embrace the glorious mess that you are",
      "Stars can't shine without darkness",
      "Bloom where you are planted"
    ],
    es: [
      "Mantente salvaje, niña de la luna",
      "Solo buenas vibras",
      "Ella creyó que podía, así que lo hizo",
      "Crea tu propio sol",
      "La vida es dura, pero tú también"
    ],
    fr: [
      "Reste sauvage, enfant de la lune", 
      "Que de bonnes vibrations",
      "Elle croyait qu'elle pouvait, alors elle l'a fait",
      "Créez votre propre soleil"
    ],
    hi: [
      "जंगली बनी रहो, चाँद की बच्ची",
      "केवल अच्छी तरंगें",
      "उसने माना कि वह कर सकती है, इसलिए उसने किया",
      "अपनी खुद की धूप बनाएं"
    ]
  },
  memes: {
    en: [
      "When life gives you Monday, dip it in glitter and sparkle all day",
      "I'm not arguing, I'm just explaining why I'm right",
      "Coffee: because adulting is hard",
      "I'm not lazy, I'm on energy saving mode",
      "My bed is a magical place where I suddenly remember everything I forgot to do",
      "I don't need anger management, I need people to stop pissing me off",
      "I'm not short, I'm concentrated awesome",
      "My wallet is like an onion, opening it makes me cry",
      "I'm not weird, I'm limited edition",
      "Chocolate doesn't ask silly questions, chocolate understands"
    ],
    es: [
      "Cuando la vida te dé lunes, sumérgelo en purpurina y brilla todo el día",
      "No estoy discutiendo, solo explico por qué tengo razón",
      "Café: porque ser adulto es difícil",
      "No soy perezoso, estoy en modo de ahorro de energía"
    ],
    fr: [
      "Quand la vie vous donne lundi, trempez-le dans des paillettes",
      "Je ne me dispute pas, j'explique juste pourquoi j'ai raison",
      "Café: parce qu'être adulte c'est dur"
    ],
    hi: [
      "जब जिंदगी सोमवार दे, उसे चमक में डुबो दो",
      "मैं बहस नहीं कर रहा, बस बता रहा हूँ कि मैं सही क्यों हूँ",
      "कॉफी: क्योंकि बड़ा होना मुश्किल है"
    ]
  },
  business: {
    en: [
      "Innovation distinguishes between a leader and a follower",
      "The way to get started is to quit talking and begin doing",
      "Don't be afraid to give up the good to go for the great",
      "Success is walking from failure to failure with no loss of enthusiasm",
      "Your most unhappy customers are your greatest source of learning",
      "The difference between ordinary and extraordinary is that little extra"
    ],
    es: [
      "La innovación distingue entre un líder y un seguidor",
      "La forma de empezar es dejar de hablar y empezar a hacer",
      "No tengas miedo de renunciar a lo bueno para ir a por lo grandioso"
    ],
    fr: [
      "L'innovation distingue un leader d'un suiveur",
      "La façon de commencer est d'arrêter de parler et de commencer à faire"
    ],
    hi: [
      "नवाचार एक नेता और अनुयायी के बीच अंतर करता है",
      "शुरुआत का तरीका है बात करना बंद कर देना और करना शुरू करना"
    ]
  }
};

export const FONTS: Record<string, any> = {
  default: { 
    family: 'Arial', 
    size: 48, 
    color: '#FFFFFF', 
    lineHeight: 60,
    weight: 'normal',
    shadowColor: 'rgba(0,0,0,0.8)',
    shadowBlur: 4,
    name: 'Clean & Simple'
  },
  aesthetic: { 
    family: 'Poppins', 
    size: 52, 
    color: '#f5a623', 
    lineHeight: 70,
    weight: 'normal',
    shadowColor: 'rgba(0,0,0,0.9)',
    shadowBlur: 6,
    name: 'Aesthetic Gold'
  },
  bold: { 
    family: 'Montserrat', 
    size: 56, 
    color: '#FFFFFF', 
    lineHeight: 75,
    weight: 'bold',
    shadowColor: 'rgba(0,0,0,1)',
    shadowBlur: 8,
    name: 'Bold Impact'
  },
  elegant: {
    family: 'Georgia',
    size: 44,
    color: '#f8f8f2',
    lineHeight: 65,
    weight: 'normal',
    shadowColor: 'rgba(0,0,0,0.7)',
    shadowBlur: 3,
    name: 'Elegant Classic'
  },
  modern: {
    family: 'Inter',
    size: 50,
    color: '#ffffff',
    lineHeight: 68,
    weight: '500',
    shadowColor: 'rgba(0,0,0,0.8)',
    shadowBlur: 5,
    name: 'Modern Clean'
  },
  gradient: {
    family: 'Poppins',
    size: 54,
    color: '#ff6b6b',
    lineHeight: 72,
    weight: '600',
    shadowColor: 'rgba(0,0,0,0.9)',
    shadowBlur: 6,
    name: 'Gradient Pink'
  },
  meme: {
    family: 'Impact',
    size: 60,
    color: '#FFFFFF',
    lineHeight: 72,
    weight: 'bold',
    shadowColor: 'rgba(0,0,0,1)',
    shadowBlur: 10,
    name: 'Meme Impact'
  },
  script: {
    family: 'Dancing Script',
    size: 58,
    color: '#ff69b4',
    lineHeight: 78,
    weight: 'bold',
    shadowColor: 'rgba(0,0,0,0.8)',
    shadowBlur: 5,
    name: 'Script Style'
  }
};

export const CATEGORIES = {
  motivational: { name: 'Motivational', emoji: '💪', color: '#3b82f6' },
  aesthetic: { name: 'Aesthetic', emoji: '✨', color: '#8b5cf6' },
  memes: { name: 'Memes', emoji: '😂', color: '#f59e0b' },
  business: { name: 'Business', emoji: '💼', color: '#10b981' }
};

export const LANGUAGES = {
  en: { name: 'English', flag: '🇺🇸' },
  es: { name: 'Spanish', flag: '🇪🇸' },
  fr: { name: 'French', flag: '🇫🇷' },
  hi: { name: 'Hindi', flag: '🇮🇳' }
};
