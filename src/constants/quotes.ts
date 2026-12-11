/**
 * Dark anime quotes for the Lab's Notes card. One is picked at random on every page load.
 * Add a line here to add it to the rotation. Wording follows the common English subtitles,
 * which differ a little between releases.
 */
export type AnimeQuote = {
  quote: string;
  character: string;
  anime: string;
};

const quotes: AnimeQuote[] = [
  {
    quote: "This world is rotten, and those who are making it rot deserve to die.",
    character: "Light Yagami",
    anime: "Death Note",
  },
  {
    quote: "The world is cruel, but it's also very beautiful.",
    character: "Mikasa Ackerman",
    anime: "Attack on Titan",
  },
  {
    quote: "If you win, you live. If you lose, you die. If you don't fight, you can't win.",
    character: "Eren Yeager",
    anime: "Attack on Titan",
  },
  {
    quote: "Everyone had to be drunk on something to keep pushing on.",
    character: "Kenny Ackerman",
    anime: "Attack on Titan",
  },
  {
    quote: "People who can't throw something important away can never hope to change anything.",
    character: "Armin Arlert",
    anime: "Attack on Titan",
  },
  {
    quote: "The only thing we're allowed to do is believe that we won't regret the choice we made.",
    character: "Levi Ackerman",
    anime: "Attack on Titan",
  },
  {
    quote: "Those who do not understand true pain can never understand true peace.",
    character: "Pain",
    anime: "Naruto Shippuden",
  },
  {
    quote: "Wake up to reality. Nothing ever goes as planned in this accursed world.",
    character: "Madara Uchiha",
    anime: "Naruto Shippuden",
  },
  {
    quote: "People live their lives bound by what they accept as correct and true.",
    character: "Itachi Uchiha",
    anime: "Naruto Shippuden",
  },
  {
    quote: "The only ones who should kill are those who are prepared to be killed.",
    character: "Lelouch vi Britannia",
    anime: "Code Geass",
  },
  {
    quote: "A lesson without pain is meaningless.",
    character: "Edward Elric",
    anime: "Fullmetal Alchemist: Brotherhood",
  },
  {
    quote: "To obtain, something of equal value must be lost.",
    character: "Alphonse Elric",
    anime: "Fullmetal Alchemist: Brotherhood",
  },
  {
    quote: "I'm not afraid of death. I'm afraid that my anger will fade with time.",
    character: "Kurapika",
    anime: "Hunter x Hunter",
  },
  {
    quote: "You have no enemies. No one has any enemies. There is no one you should hurt.",
    character: "Thors",
    anime: "Vinland Saga",
  },
  {
    quote: "Kira is childish and he hates to lose. I am also childish, and I hate to lose.",
    character: "L",
    anime: "Death Note",
  },
  {
    quote: "Nothing personal. It's just revenge.",
    character: "Afro",
    anime: "Afro Samurai",
  },
  {
    quote: "Whether a fish lives in a clear stream or a water ditch, so long as it continues swimming forward, it will grow up beautifully.",
    character: "Koro-sensei",
    anime: "Assassination Classroom",
  },
  {
    quote: "Driving technique is not something you can obtain in a few days.",
    character: "Bunta Fujiwara",
    anime: "Initial D",
  },
  {
    quote: "Treasure the experience. Dreams fade away after you wake up.",
    character: "Hitoha Miyamizu",
    anime: "Your Name",
  },
  {
    quote: "Blank never loses.",
    character: "Sora",
    anime: "No Game No Life",
  },
  {
    quote: "I'm looking for the samurai who smells of sunflowers.",
    character: "Fuu",
    anime: "Samurai Champloo",
  },
  {
    quote: "Hard work betrays none.",
    character: "Genji Kamogawa",
    anime: "Hajime no Ippo",
  },
  {
    quote: "Let the past be. We can't change the past.",
    character: "Lu Guang",
    anime: "Link Click",
  },
  {
    quote: "Space Dandy is a dandy guy... in space.",
    character: "Narrator",
    anime: "Space Dandy",
  },
  {
    quote: "Even if it's impossible, I want to escape with everyone.",
    character: "Emma",
    anime: "The Promised Neverland",
  },
];

export default quotes;
