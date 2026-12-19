import type { StoryBlock } from '../../../shared/types';

export interface RawStory {
  slug: string;
  title: string;
  excerpt: string;
  coverPrompt: string;
  coverImage: string;
  categorySlug: string | null;
  makerSlug: string | null;
  readTime: number;
  featured: boolean;
  body: StoryBlock[];
}

const img = (url: string, caption: string): StoryBlock => ({ type: 'image', url, caption });
const h = (text: string): StoryBlock => ({ type: 'heading', text });
const p = (text: string): StoryBlock => ({ type: 'paragraph', text });
const q = (text: string): StoryBlock => ({ type: 'quote', text });

export const stories: RawStory[] = [
  {
    slug: 'sixteen-washes-of-ajrakh',
    title: 'The Sixteen Washes of Ajrakh',
    excerpt: 'In Ajrakhpur, a length of cloth is washed, printed, dyed and washed again — sixteen times over — before it is allowed to become Ajrakh.',
    coverImage: '/images/stories/sixteen-washes-of-ajrakh.webp',
    coverPrompt:
      'Atmospheric editorial photograph of freshly printed Ajrakh cotton cloth in indigo and madder red hanging to dry in a Kutch courtyard, carved wooden printing blocks and copper dye vats in the foreground, warm morning sunlight, earthy terracotta and deep indigo palette, documentary craft magazine photography, 3:2 horizontal, no people, no text, no logos, no watermark.',
    categorySlug: 'block-print-natural-dye',
    makerSlug: 'imran-khatri',
    readTime: 6,
    featured: true,
    body: [
      p('The first thing you notice in Ajrakhpur is the smell. Not a perfume, exactly — more like wet earth, iron and something faintly sweet. It comes from the dye vats that line the courtyards of this village in Kutch, where cloth has been printed and dyed for generations.'),
      p('At Imran Khatri’s workshop, a single length of cotton begins its journey long before a block touches it. It is soaked, treated with harde and myrobalan, washed, and laid out to dry. Only then does the printing begin: the resist paste of lime and gum arabic, the carved teak blocks, the alizarin red, the indigo vats. Between each step there is another washing. Sixteen in all.'),
      h('Why sixteen?'),
      p('Because natural dyes do not behave like synthetic ones. They need time to bite into the fibre, to fix, to deepen. Each wash removes what is loose and leaves behind what belongs. Hurry the process and the colour stays on the surface — beautiful for a season, gone the next. Do it properly and the cloth will still hold its pattern in twenty years.'),
      q('Sixteen washes for one cloth. Speed is not part of the recipe.'),
      img('/images/editorial/workshop-blockprint.webp', 'Inside a natural dye block-printing workshop in Kutch.'),
      h('Pattern as a shared language'),
      p('The Ajrakh pattern is not one design but a whole vocabulary: stars, flowers, lattices, interlocking circles. Each printer composes from the same set of blocks, some inherited, some newly carved. The cloth is traditionally worn as a lungi or shoulder cloth, but today it travels as bedcovers, table linen and yardage for young designers.'),
      p('What stays constant is the method. “Machines can print faster,” Imran says, pressing a block into the cloth with the flat of his palm. “But they cannot wait. And Ajrakh is mostly waiting.”'),
      p('When you buy a block-printed piece from MadeRoot, you are buying all sixteen washes: the water, the sun, the patient hands and the long afternoons in between.'),
    ],
  },
  {
    slug: 'why-a-moon-jar-is-never-quite-round',
    title: 'Why a Moon Jar Is Never Quite Round',
    excerpt: 'A potter’s meditation on asymmetry, wood ash and the beauty of a vessel that refuses to be perfect.',
    coverImage: '/images/stories/moon-jar-story.webp',
    coverPrompt:
      'Editorial still life photograph of a large handmade ceramic moon jar with warm ivory and pale wood-ash glaze, slightly asymmetric, sitting on a rough travertine plinth against a warm ivory plaster wall, dramatic soft morning light casting a long gentle shadow, a scattering of wood ash and a dried branch, earthy neutral palette, craft magazine photography, 3:2 horizontal, no people, no text, no logos, no watermark.',
    categorySlug: 'terracotta-ceramics',
    makerSlug: 'ananya-deshpande',
    readTime: 5,
    featured: true,
    body: [
      p('In Korean ceramics, the dal hangari — moon jar — is traditionally made by joining two thrown bowls at the rim. The seam is left visible. The result is rarely symmetrical, and that is entirely the point.'),
      p('Ananya Deshpande began making her own version after seeing one in a museum in Delhi. “I loved that it looked like it had been made by a person having a slightly different morning on each side,” she laughs. Her moon jars are thrown in two halves, joined with slip, trimmed by hand and fired slowly in a shared wood kiln outside Pune.'),
      h('The kiln has the last word'),
      p('Wood ash settles unpredictably on the shoulders of each jar, melting into a glaze that can be honey-gold on one side and pale green on the other. Ananya can guide the fire, but she cannot direct it. “The first time I opened the kiln I was disappointed,” she admits. “Now I look for the side the fire gave me.”'),
      q('A pot is never finished on the wheel. It finishes on your table, in your hands.'),
      img('/images/editorial/workshop-pottery.webp', 'Shelves of freshly thrown and drying pots in the Pune studio.'),
      h('Living with a moon jar'),
      p('A moon jar is not a vase that demands flowers. Empty, it catches the light and holds the room together. Filled with a single branch, it becomes a small event. Ananya likes them best on a dining table or a low shelf where the light changes across the day.'),
      p('There is a practical lesson hidden in the form, too. Once you have lived with something slightly irregular, you begin to notice the borrowed perfection of factory-made objects. The small wobble becomes a signature. The seam becomes a reminder that two becomes one, slowly, by hand.'),
    ],
  },
  {
    slug: 'a-loom-a-courtyard-a-collective',
    title: 'A Loom, a Courtyard, a Collective',
    excerpt: 'Six women in Madurai are weaving a different kind of business — one measured in shared childcare, natural dye and cloth that carries its maker’s pace.',
    coverImage: '/images/stories/loom-courtyard-collective.webp',
    coverPrompt:
      'Editorial documentary photograph of a traditional wooden handloom in a bright South Indian home courtyard with terracotta floor tiles, indigo and terracotta cotton yarn stretched across the loom, baskets of natural dyed yarn beside it, sunlight filtering through a coconut thatch roof, warm earthy palette, craft magazine photography, 3:2 horizontal, no people, no text, no logos, no watermark.',
    categorySlug: 'handloom-weaves',
    makerSlug: 'lakshmi-subramanian',
    readTime: 6,
    featured: false,
    body: [
      p('The loom in Lakshmi Subramanian’s front room is older than she is. It was her mother’s, and before that it belonged to a weaver two streets away. Every Monday morning, six women gather in the courtyard beside it to sort yarn, compare dye notes and collect work for the week.'),
      p('The collective started informally nine years ago. Lakshmi had more orders than she could weave alone; her neighbours had looms and time but no way to reach buyers. They agreed on one rule: every piece is paid for when it is collected, not when it is sold.'),
      h('Slower cloth, steadier work'),
      p('The group dyes in small batches with madder, indigo and turmeric. They keep a shared notebook of recipes — how many minutes for this shade, how many rinses for that one. Because the yarn is hand-dyed, no two dye lots match exactly. They decided early on not to apologise for that.'),
      q('A machine can copy a pattern. It cannot copy the afternoon it was woven in.'),
      img('/images/editorial/workshop-loom.webp', 'A traditional handloom dressed with hand-dyed cotton yarn.'),
      h('What fair work looks like'),
      p('Fair work, for this collective, is practical. It means work that fits around school pickups and elderly parents. It means a share of the deposit when an order is placed, so no one is buying yarn out of household money. And it means the youngest member, twenty-four-year-old Meena, is learning every stage from dyeing to design so that the knowledge is not held by only a few.'),
      p('Their saris, throws and table linen reach customers across India through MadeRoot. Each piece carries a small woven temple motif in the corner — the collective’s quiet mark. “When someone buys from us, they are buying a few afternoons from this courtyard,” Lakshmi says. “We want those afternoons to be good ones.”'),
    ],
  },
  {
    slug: 'white-thread-hidden-light',
    title: 'White Thread, Hidden Light: Inside Chikankari',
    excerpt: 'At first glance it looks like plain cotton. Then the light shifts, and a whole garden appears. A visit to a Lucknow embroidery collective.',
    coverImage: '/images/stories/chikankari-white-light.webp',
    coverPrompt:
      'Macro editorial photograph of intricate white-on-white chikankari hand embroidery on ivory cotton fabric, delicate floral vines and shadow-work stitches visible in soft raking window light, loose cotton thread spools and an embroidery needle on a pale wooden surface, warm ivory and cream palette, craft magazine photography, 3:2 horizontal, no people, no text, no logos, no watermark.',
    categorySlug: 'embroidery-threadwork',
    makerSlug: 'zubeida-begum',
    readTime: 5,
    featured: true,
    body: [
      p('Chikankari is a trick of the light. Hold an ivory cushion flat under a tube light and you might see plain fabric. Lift it toward a window and a garden arrives: vines, ferns, stars and tiny flowers stitched in white thread on white cotton.'),
      p('The craft is centred in Lucknow, where it has been practised for centuries and is traditionally done by women at home. Zubeida Begum’s collective works with forty embroiderers across the old city. They stitch in the gaps of the day — after lunch, between chores, while children nap — and bring finished pieces on Mondays.'),
      h('Six stitches, one thread'),
      p('A single cushion cover might combine six or seven stitches: murri, phanda, bakhiya, jaali, tepchi and more. The names describe the path of the needle more than the motif. Bakhiya is worked from the reverse, so the outline rises softly on the front; jaali is pulled so tightly that the cloth opens into tiny lattice windows.'),
      q('Look closely at white embroidery. That is where the light lives.'),
      img('/images/products/embroidery-threadwork/chikankari-ivory-cushion-cover.webp', 'Chikankari shadow-work on an ivory cotton cushion cover.'),
      h('Keeping it honest'),
      p('Zubeida sketches each design herself on butter paper, pounces the outline with chalk, and assigns motifs according to each woman’s strength. Beginners start with borders; masters handle the shadow work. Every finished piece is checked in daylight and paid for by the stitch count, on the day it is returned.'),
      p('Machine imitations are common and much cheaper. Zubeida is not worried. “Look at a machine stitch and then look at a hand stitch,” she says, running a thumb over a row of tiny knots. “The machine makes the same shadow every time. The hand makes a different one. That is how you know someone was here.”'),
    ],
  },
  {
    slug: 'first-one-dot-gond-painting',
    title: 'First One Dot: The Living Forests of Gond Painting',
    excerpt: 'Sunita Shyam paints the Sal forests of Dindori one dot at a time, keeping alive a visual language older than paper.',
    coverImage: '/images/stories/gond-forest-story.webp',
    coverPrompt:
      'Editorial photograph of an original Gond tribal painting on handmade paper depicting a forest of mahua trees, spotted deer, birds and leaves formed from fine dots and dashes in warm terracotta, ivory, forest green and black natural pigments, displayed on a sunlit ivory plaster wall with a simple wooden ledge and small clay bowls of pigment, craft magazine photography, 3:2 horizontal, no people, no text, no logos, no watermark.',
    categorySlug: 'folk-art-painting',
    makerSlug: 'sunita-shyam',
    readTime: 5,
    featured: false,
    body: [
      p('Before Sunita Shyam could hold a brush, she watched her grandmother paint the mud walls of their home in Dindori with rice paste. The images were not planned on paper. They arrived directly on the wall: animals, trees, birds, the sun and moon, all built from dots and dashes in a single unbroken rhythm.'),
      p('Gond painting, as it is known today on paper and canvas, grew from those wall traditions. In the 1980s, artists in Madhya Pradesh began transferring the motifs onto paper. Sunita learnt from her grandmother first, then from a local arts teacher who gave her a set of brushes and a bundle of handmade paper.'),
      h('A forest made of marks'),
      p('Her paintings begin with the central figure — a deer, a tree, a hornbill — outlined in a single flowing line. Then come the dots. It is the dots that give Gond work its texture: rows of them inside an animal’s body, patterns of dashes for leaves, tiny seed-like strokes for fur. The background is never empty; it hums with small marks.'),
      q('First one dot. Then the whole forest arrives.'),
      img('/images/makers/sunita-shyam.webp', 'Sunita Shyam in her veranda studio in Dindori.'),
      h('Colour from the earth'),
      p('Sunita mixes many of her pigments herself: black from soot, brown from dried earth, yellow from turmeric or stone, green from leaves. The palette is deliberately close to the forest, so a painting can sit quietly on a wall without shouting.'),
      p('She now paints alongside her daughters and teaches schoolchildren on Saturdays. “People sometimes call this tribal art as if it is a small thing,” she says. “It is not small. It is a whole way of seeing: every animal has a pattern, every tree has a family, every dot belongs.”'),
    ],
  },
  {
    slug: 'garden-to-glow-slow-rituals',
    title: 'From Garden to Glow: The Quiet Chemistry of Slow Rituals',
    excerpt: 'Lemongrass, beeswax, coconut oil and a veranda in Wayanad. How small-batch home rituals are made with the seasons.',
    coverImage: '/images/stories/garden-to-glow.webp',
    coverPrompt:
      'Editorial still life photograph on a warm ivory plaster ledge of small-batch botanical home goods: an amber glass soy candle, a handmade soap bar with dried rose petals, a terracotta oil burner and a bowl of dried lemongrass and lavender, bunches of herbs and green leaves softly out of focus behind, golden morning window light, earthy sage and cream palette, craft magazine photography, 3:2 horizontal, no people, no text, no logos, no watermark.',
    categorySlug: 'natural-home-ritual',
    makerSlug: 'tara-nambiar',
    readTime: 4,
    featured: false,
    body: [
      p('The workshop behind Tara Nambiar’s home in Wayanad has one rule pinned above the door: never make more than you can pour with attention. In practice that means batches of forty candles, twenty soap loaves, fifty boxes of incense — small enough that every step is done by hand.'),
      p('Tara began with beeswax from a neighbour’s hives and a few jam jars. She now works with three women from the village, sourcing coconut oil from nearby groves and growing lemongrass, vetiver and tulsi along the boundary of her garden.'),
      h('What “natural” means here'),
      p('Their soy candles are scented with essential oils rather than fragrance oils, which means the scent is softer and changes slightly from harvest to harvest. Soaps are cold-processed and cured for six weeks on bamboo racks. Incense is rolled by hand from a charcoal-free herbal base and dried in the shade so it burns cleanly.'),
      q('Scent is the shortest path back to a memory.'),
      img('/images/editorial/workshop-botanicals.webp', 'Botanicals drying and small-batch products on the Wayanad veranda.'),
      h('A small ritual for the end of the day'),
      p('Tara recommends a simple practice for anyone who wants to slow down: light a candle, put the phone in another room, and sit for ten minutes with a cup of something warm. “The candle is not magic,” she says. “It is just a small signal to yourself that the day is closing.”'),
      p('Because the ingredients follow the garden, some blends are seasonal. When the lemongrass is exhausted, the shop waits for the next cutting. For Tara, that is not a limitation but the whole point: “You cannot hurry a plant, and you cannot hurry a person either.”'),
    ],
  },
  {
    slug: 'carry-fewer-better-things',
    title: 'The Case for Carrying Fewer, Better Things',
    excerpt: 'A Kolkata leather workshop, two needles and a philosophy of repair. Why the best bag is one you still carry in ten years.',
    coverImage: '/images/stories/leather-craft-story.webp',
    coverPrompt:
      'Editorial still life photograph of a hand-stitched chestnut tan leather satchel with brass buckles resting on a pale oak workbench, waxed thread, two needles, a wooden stitching pony and a leather awl nearby, warm afternoon light from a window casting soft shadows, forest green cloth runner, craft magazine photography, 3:2 horizontal, no people, no text, no logos, no watermark.',
    categorySlug: 'leather-craft',
    makerSlug: 'aamir-sheikh',
    readTime: 5,
    featured: false,
    body: [
      p('Aamir Sheikh does not own a sewing machine. He has never wanted one. Each seam in his satchels and wallets is saddle-stitched: two needles, one waxed thread, passing through the same hole from opposite sides. Pull it tight and the stitch locks. Cut one thread and the other still holds.'),
      p('His workshop in Kolkata is two benches and a window. A radio plays cricket commentary in the afternoon. Hides arrive from a small vegetable tannery in Tamil Nadu, are cut around natural marks, and are burnished at the edges with beeswax and canvas until they gleam.'),
      h('Leather that remembers'),
      p('Vegetable-tanned leather starts stiff and pale and changes with use. Sun darkens it, hands polish it, rain leaves faint marks. Aamir considers this a feature. “A synthetic bag looks the same after five years,” he says. “A leather bag looks like your five years.”'),
      q('Every stitch is made twice — once with each hand. That is why it holds.'),
      img('/images/makers/aamir-sheikh.webp', 'Aamir Sheikh at his bench in Kolkata.'),
      h('Made to be mended'),
      p('Every bag he makes can be repaired. If a strap wears out, he replaces it. If stitching loosens, he re-stitches the section. Customers send bags back from other cities, and he keeps a small ledger with each one’s history: who made it, when, and what was mended.'),
      p('It is a slower way to run a business, and a quieter one. But it produces something increasingly rare: an object you can imagine owning for a decade. “Buy one good bag,” Aamir says, “and then forget about bags. There are better things to think about.”'),
    ],
  },
  {
    slug: 'what-a-blank-page-knows',
    title: 'What a Blank Page Knows',
    excerpt: 'Inside a Kolkata studio where cotton rags become paper and every journal is bound to open flat for a lifetime of lists, sketches and letters.',
    coverImage: '/images/stories/blank-page-story.webp',
    coverPrompt:
      'Editorial still life photograph of handmade cotton rag paper sheets hanging to dry on a clothesline and a stack of hand-bound journals with deckle edges and block-printed covers on a wooden table in a sunlit Kolkata studio, spools of waxed linen thread, scissors and a bone folder nearby, warm ivory and sand palette, craft magazine photography, 3:2 horizontal, no people, no text, no logos, no watermark.',
    categorySlug: 'paper-book-arts',
    makerSlug: 'nandini-basu',
    readTime: 4,
    featured: false,
    body: [
      p('The tailor two doors down from Nandini Basu’s Kolkata studio keeps her supplied with offcuts. Cotton rags, mostly white or pale blue, are sorted, cut small, soaked overnight and beaten into a soft pulp. By afternoon they have become sheets: each one pulled on a bamboo screen, pressed, and hung to dry in the courtyard.'),
      p('Handmade paper behaves differently from mill paper. It is thicker, softer at the edges, slightly irregular, and thirsty for ink. “People write differently on it,” Nandini says. “They slow down. They cross things out less.”'),
      h('The stitch that lets a book breathe'),
      p('Most of her journals use a coptic binding: a chain of stitches sewn through the spines of folded signatures, attaching them to the covers without glue along the spine. The result opens completely flat, from the first page to the last. It is more labour-intensive than a simple case binding, but it is the reason her journals lie open on a desk while you sketch with one hand and hold chai with the other.'),
      q('A blank page is not empty. It is waiting for the weight of your hand.'),
      img('/images/editorial/workshop-paper.webp', 'Hand-pulled sheets of cotton paper drying in the studio courtyard.'),
      h('A quiet resistance'),
      p('Nandini also teaches weekend bookbinding workshops, where accountants, nurses and schoolchildren fold paper, wax thread and make their first wonky notebook. She believes the act of making one small useful thing changes how people see everything else in their homes.'),
      p('“We throw away so much without noticing,” she says, trimming the deckle edge of a fresh sheet. “Paper teaches you that even scraps can come back as something worth keeping.”'),
    ],
  },
];
