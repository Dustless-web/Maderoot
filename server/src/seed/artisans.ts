export interface RawArtisan {
  slug: string;
  displayName: string;
  email: string;
  craftSlug: string;
  location: string;
  yearsExperience: number;
  shortBio: string;
  story: string;
  philosophy: string;
  quote: string;
  portraitPrompt: string;
  workshopUrl?: string;
}

export const artisans: RawArtisan[] = [
  {
    slug: 'ananya-deshpande',
    displayName: 'Ananya Deshpande',
    email: 'artisan@maderoot.test',
    craftSlug: 'terracotta-ceramics',
    location: 'Pune, Maharashtra',
    yearsExperience: 14,
    shortBio: 'A studio potter working with local river clay, wood-ash glazes and a kick wheel she has kept for fourteen years.',
    story:
      'Ananya grew up watching her grandmother season clay handis before every festival. After studying ceramics, she returned to Pune and set up a two-wheel studio behind her home. Her days begin before the city wakes, centring clay until the wheel hums.\n\nShe fires in small batches, sometimes with a wood kiln shared with two other potters outside the city. “I want every piece to feel like it passed through a person, not a machine,” she says. Her tableware is made to be used every day, and to look better for it.',
    philosophy: 'Make less, make it slowly, and make it last through a hundred ordinary meals.',
    quote: 'A pot is never finished on the wheel. It finishes on your table, in your hands.',
    portraitPrompt:
      'Environmental documentary portrait of Ananya Deshpande, a 40-year-old Indian woman studio potter, standing beside her kick wheel in a sunlit Pune pottery studio with clay-dusted apron, shelves of terracotta and ivory glazed pots behind her, relaxed confident expression, natural morning light, earthy terracotta and cream palette, editorial craft magazine photography, vertical 4:5 portrait, no text, no logos, no watermark.',
    workshopUrl: '/images/editorial/workshop-pottery.webp',
  },
  {
    slug: 'kabir-kumbhar',
    displayName: 'Kabir Kumbhar',
    email: 'kabir@maderoot.test',
    craftSlug: 'terracotta-ceramics',
    location: 'Bhuj, Kutch',
    yearsExperience: 22,
    shortBio: 'A third-generation potter from Kutch making unglazed cooking pots and water vessels the way his family always has.',
    story:
      'Kabir’s family workshop sits at the edge of Bhuj, where the earth is red and the air carries salt from the desert. He learnt to centre clay before he learnt to read, and still prefers the rhythm of the traditional kick wheel for large water pots.\n\nHe sources clay from a local pond bed, ages it in pits behind the workshop and burnishes each pot with a smooth river stone. His unglazed pitchers and handis are made for slow cooking and cool water — practical vessels shaped by generations of use.',
    philosophy: 'The oldest tools are often the right ones. Listen to the clay and it tells you where to stop.',
    quote: 'Our pots do not shout. They simply do their work, day after day.',
    portraitPrompt:
      'Environmental documentary portrait of Kabir Kumbhar, a 52-year-old Indian master potter with greying hair and a simple white cotton kurta, standing with arms folded in a rustic Kutch clay workshop, rows of rounded terracotta water pots drying in warm sunlight behind him, terracotta and sand palette, editorial craft magazine photography, vertical 4:5 portrait, no text, no logos, no watermark.',
  },
  {
    slug: 'lakshmi-subramanian',
    displayName: 'Lakshmi Subramanian',
    email: 'lakshmi@maderoot.test',
    craftSlug: 'handloom-weaves',
    location: 'Madurai, Tamil Nadu',
    yearsExperience: 19,
    shortBio: 'A handloom weaver and natural dyer working with a small collective of six women in Madurai.',
    story:
      'Lakshmi’s loom takes up the front room of her home, where the morning light falls across the warp threads. She learnt weaving from her mother and natural dyeing from a cooperative in the next village, and now leads a collective of six women who share yarn, recipes and childcare.\n\nTheir cloth is woven in short lengths, using handspun cotton and dyes simmered from madder, indigo and turmeric. Every sari and throw carries a small woven signature in the corner: a tiny temple motif only their collective uses.',
    philosophy: 'Cloth should carry the pace of the person who made it. You can feel that pace when you wear it.',
    quote: 'A machine can copy a pattern. It cannot copy the afternoon it was woven in.',
    portraitPrompt:
      'Environmental documentary portrait of Lakshmi Subramanian, a 44-year-old Indian woman handloom weaver in a terracotta cotton sari, seated at a traditional wooden pit loom in a sunlit Madurai home workshop, indigo and rust yarn stretched across the loom, calm focused expression, warm natural light, editorial craft magazine photography, vertical 4:5 portrait, no text, no logos, no watermark.',
    workshopUrl: '/images/editorial/workshop-loom.webp',
  },
  {
    slug: 'nabin-das',
    displayName: 'Nabin Das',
    email: 'nabin@maderoot.test',
    craftSlug: 'handloom-weaves',
    location: 'Bargarh, Odisha',
    yearsExperience: 16,
    shortBio: 'An ikat weaver from western Odisha tying and dyeing yarn by hand before it ever reaches the loom.',
    story:
      'In Bargarh, Nabin begins every piece at a small table with cotton yarn, a spool of thread and a pile of old plastic sheets. He measures and ties tiny bundles of yarn by hand to resist the dye — a process known locally as bandha — before the pattern even exists on cloth.\n\nWhen the dyed yarn finally reaches his frame loom, the pattern appears like a photograph developing. Nabin works with his brother and two cousins, weaving yardage, saris and home textiles in earthy rust, ivory and forest green.',
    philosophy: 'The pattern is tied in the yarn long before you can see it. That is the quiet magic of ikat.',
    quote: 'Every knot is a decision. You cannot undo it later, so you learn to be sure.',
    portraitPrompt:
      'Environmental documentary portrait of Nabin Das, a 38-year-old Indian male ikat weaver in a simple cream linen shirt, standing beside bundles of rust and indigo tie-dyed cotton yarn in a bright Odisha weaving workshop, wooden loom and skeins of yarn behind him, natural window light, editorial craft magazine photography, vertical 4:5 portrait, no text, no logos, no watermark.',
  },
  {
    slug: 'mohan-lal-prajapati',
    displayName: 'Mohan Lal Prajapati',
    email: 'mohan@maderoot.test',
    craftSlug: 'woodcraft-carving',
    location: 'Jaipur, Rajasthan',
    yearsExperience: 28,
    shortBio: 'A master wood carver whose Jaipur workshop turns local sheesham and mango wood into quiet household objects.',
    story:
      'Mohan Lal’s hands know the grain of sheesham before his eyes do. He started as an apprentice at twelve in his uncle’s Jaipur workshop, sweeping shavings and sharpening chisels. Forty years on, he still prefers hand tools for every final pass.\n\nHis workshop buys logs whole, lets them season for months and cuts around knots and cracks rather than hiding them. “A piece of wood has already decided some of its shape,” he says. “My job is to notice.” Finished with beeswax and food-safe oils, his bowls and boxes are made to be handled daily.',
    philosophy: 'Work with the grain, not against it. The wood will remember if you fight it.',
    quote: 'A chisel is only as good as the patience behind it.',
    portraitPrompt:
      'Environmental documentary portrait of Mohan Lal Prajapati, a 58-year-old Indian master woodcarver with spectacles and a white beard, wearing a simple beige kurta, holding a chisel in a sunlit Jaipur woodworking workshop with carved sheesham boxes, bowls and wood shavings on the bench, warm earthy tones, editorial craft magazine photography, vertical 4:5 portrait, no text, no logos, no watermark.',
  },
  {
    slug: 'kavita-meena',
    displayName: 'Kavita Meena',
    email: 'kavita@maderoot.test',
    craftSlug: 'handmade-jewellery',
    location: 'Jaipur, Rajasthan',
    yearsExperience: 12,
    shortBio: 'A meenakari artist and jewellery maker training young women in the lanes of old Jaipur.',
    story:
      'Kavita grew up above her father’s enamel workshop in Jaipur’s old city, falling asleep to the tap of hammers. She studied fine art, then came home to the family trade with new ideas about colour and scale.\n\nShe now runs a small all-women studio that makes meenakari, silver and terracotta jewellery. Each enamel piece is ground on stone, washed, filled by hand and fired repeatedly until the colours sing. The women who work with her are trained across every stage, from design to final polish.',
    philosophy: 'Jewellery should feel like it belongs to the person wearing it, not to a display window.',
    quote: 'Enamel teaches you to be patient with colour. It only reveals itself after the fire.',
    portraitPrompt:
      'Environmental documentary portrait of Kavita Meena, a 34-year-old Indian woman jewellery designer wearing a deep forest green cotton kurta and small gold jhumkas, seated at a wooden workbench in a Jaipur meenakari studio, tiny enamel bowls, brushes and brass jewellery pieces spread around her, warm afternoon light, editorial craft magazine photography, vertical 4:5 portrait, no text, no logos, no watermark.',
  },
  {
    slug: 'savitri-mahato',
    displayName: 'Savitri Mahato',
    email: 'savitri@maderoot.test',
    craftSlug: 'baskets-cane',
    location: 'Purulia, West Bengal',
    yearsExperience: 21,
    shortBio: 'A sabai grass weaver leading a 20-woman weaving group in Purulia, West Bengal.',
    story:
      'Savitri learnt to coil sabai grass as a child, sitting beside her mother while the afternoon stretched long and green. Today she leads a weaving group of twenty women who harvest, dry and dye grass together, sharing the income evenly.\n\nA large lidded basket can take three days. Savitri works from the centre outward, judging tension by feel. She began designing lampshades and totes after her daughter showed her photographs of city homes, and now her pieces travel far beyond Purulia while the weaving stays rooted there.',
    philosophy: 'When one woman earns, ten more learn. The workshop is only strong if everyone in it grows.',
    quote: 'The grass grows back every year. That is why we make things that last.',
    portraitPrompt:
      'Environmental documentary portrait of Savitri Mahato, a 46-year-old Indian woman basket weaver in a sand and forest-green cotton sari, sitting on the floor of a bright rural Purulia courtyard weaving a large round cane basket, bundles of sabai grass and finished baskets around her, soft natural daylight, editorial craft magazine photography, vertical 4:5 portrait, no text, no logos, no watermark.',
  },
  {
    slug: 'imran-khatri',
    displayName: 'Imran Khatri',
    email: 'imran@maderoot.test',
    craftSlug: 'block-print-natural-dye',
    location: 'Ajrakhpur, Kutch',
    yearsExperience: 24,
    shortBio: 'A tenth-generation Ajrakh printer working with teak blocks, mud resist and indigo vats.',
    story:
      'In Ajrakhpur, Imran Khatri’s family has been printing cloth for ten generations. The courtyard is lined with dye vats and washing tanks, and the air carries the mineral smell of indigo and iron. Each cloth passes through washing, saaj, resist printing, dyeing and more washing — sixteen stages in all.\n\nImran carves his own teak blocks and mixes dyes from harde, alizarin and indigo. He has taught natural dyeing to visiting designers but insists the real knowledge sits in the hands of the printers who work beside him every day.',
    philosophy: 'Natural dye is alive. You cannot command it; you can only work with the season, the water and the cloth.',
    quote: 'Sixteen washes for one cloth. Speed is not part of the recipe.',
    portraitPrompt:
      'Environmental documentary portrait of Imran Khatri, a 48-year-old Indian Ajrakh block printer with a short beard and white cotton kurta, standing in a sunlit Kutch courtyard workshop holding a carved teak printing block, lengths of indigo and madder printed cloth drying behind him, copper dye vats at the side, warm earthy palette, editorial craft magazine photography, vertical 4:5 portrait, no text, no logos, no watermark.',
    workshopUrl: '/images/editorial/workshop-blockprint.webp',
  },
  {
    slug: 'zubeida-begum',
    displayName: 'Zubeida Begum',
    email: 'zubeida@maderoot.test',
    craftSlug: 'embroidery-threadwork',
    location: 'Lucknow, Uttar Pradesh',
    yearsExperience: 26,
    shortBio: 'A chikankari embroiderer who coordinates a home-based collective of forty women in Lucknow.',
    story:
      'Zubeida Begum started embroidering at nine, learning chikankari stitches from her aunt in the shade of a Lucknow courtyard. Over twenty-six years she has become a master of the craft and a quiet organiser: forty women stitch from their homes, collect work on Mondays and are paid by the piece, on time.\n\nShe sketches motifs on butter paper, picks thread colours and finishes each piece herself. Her workshop also works with phulkari and mirror embroidery, always by hand. “White thread on white cloth is not empty,” she says. “It is full of shadow and light.”',
    philosophy: 'Give women work they can do from home, pay them fairly, and the whole neighbourhood changes.',
    quote: 'Look closely at white embroidery. That is where the light lives.',
    portraitPrompt:
      'Environmental documentary portrait of Zubeida Begum, a 55-year-old Indian woman master embroiderer wearing an ivory cotton saree with a soft sage border, seated beside a window in a Lucknow courtyard home holding an embroidery hoop with white-on-white floral chikankari work, spools of cotton thread in a basket, gentle warm daylight, editorial craft magazine photography, vertical 4:5 portrait, no text, no logos, no watermark.',
  },
  {
    slug: 'devendra-vishwakarma',
    displayName: 'Devendra Vishwakarma',
    email: 'devendra@maderoot.test',
    craftSlug: 'brass-metalwork',
    location: 'Moradabad, Uttar Pradesh',
    yearsExperience: 30,
    shortBio: 'A brass craftsman from Moradabad combining sand casting with hand engraving and a warm antique finish.',
    story:
      'Devendra’s workshop in Moradabad is loud in the morning and quiet by evening. Metal is melted, poured into sand moulds and passed from the lathe to the engraver’s bench. He has worked in brass since he was fifteen and still checks every lamp and bowl by hand before it leaves.\n\nHe is particular about finish: too polished and the metal feels cold, too dark and it loses its warmth. The patina he prefers is one that looks like it has already lived in a home for a few years. “Brass should invite touch,” he says.',
    philosophy: 'A lamp is not only for light. It is a reason to gather around a table.',
    quote: 'Hammer marks are not mistakes. They are where the maker stood.',
    portraitPrompt:
      'Environmental documentary portrait of Devendra Vishwakarma, a 50-year-old Indian metalsmith with salt-and-pepper hair in a dark cotton shirt with sleeves rolled up, standing in a Moradabad brass workshop holding a hand-hammered brass bowl, glowing brass lamps and tools on a wooden workbench in warm light, earthy golden and forest green tones, editorial craft magazine photography, vertical 4:5 portrait, no text, no logos, no watermark.',
  },
  {
    slug: 'nandini-basu',
    displayName: 'Nandini Basu',
    email: 'nandini@maderoot.test',
    craftSlug: 'paper-book-arts',
    location: 'Kolkata, West Bengal',
    yearsExperience: 15,
    shortBio: 'A bookbinder and papermaker pulling cotton rag sheets by hand in a small Kolkata studio.',
    story:
      'Nandini’s studio in south Kolkata smells of wet paper pulp and strong tea. She collects cotton rags from a tailor down the lane, beats them into pulp, and pulls each sheet on a bamboo screen before pressing and hanging it to dry.\n\nEvery journal is bound by hand with waxed linen thread, using a coptic stitch that lets the pages open flat. She also teaches bookbinding to anyone who turns up on Saturday afternoons. “People think paper is ordinary,” she says. “Then they touch a sheet that was made by hand and something changes.”',
    philosophy: 'Something made slowly asks to be used slowly. A notebook is an invitation to pay attention.',
    quote: 'A blank page is not empty. It is waiting for the weight of your hand.',
    portraitPrompt:
      'Environmental documentary portrait of Nandini Basu, a 39-year-old Indian woman bookbinder wearing a relaxed indigo linen shirt and a cream apron, standing at a wooden workbench in a sunlit Kolkata paper studio with hanging sheets of handmade paper, cotton rags, brass clips and hand-bound journals around her, warm gentle light, editorial craft magazine photography, vertical 4:5 portrait, no text, no logos, no watermark.',
  },
  {
    slug: 'aamir-sheikh',
    displayName: 'Aamir Sheikh',
    email: 'aamir@maderoot.test',
    craftSlug: 'leather-craft',
    location: 'Kolkata, West Bengal',
    yearsExperience: 18,
    shortBio: 'A leatherworker making vegetable-tanned bags and journals with two needles and a lot of patience.',
    story:
      'Aamir Sheikh learned saddle stitching from a bookmaker in a narrow Kolkata lane and has worked with leather ever since. His benches sit under a wide window where the light is good enough to see every stitch. He cuts each hide by hand around its natural marks, wasting little and hiding nothing.\n\nHe uses vegetable-tanned leather from a small tannery in Tamil Nadu and finishes edges with beeswax and a canvas cloth rubbed until they shine. Bags and wallets leave the workshop stiff and pale; within months they darken, soften and become unmistakably yours.',
    philosophy: 'Buy fewer things and carry them for years. Leather is patient; it will wait for you to catch up.',
    quote: 'Every stitch is made twice — once with each hand. That is why it holds.',
    portraitPrompt:
      'Environmental documentary portrait of Aamir Sheikh, a 42-year-old Indian leather craftsman with a short beard wearing a charcoal linen shirt and tan leather apron, standing at a wooden workbench in a warm Kolkata leather workshop with saddle-stitched satchels, leather hides, waxed thread and brass tools, afternoon window light, earthy chestnut and ivory tones, editorial craft magazine photography, vertical 4:5 portrait, no text, no logos, no watermark.',
  },
  {
    slug: 'sunita-shyam',
    displayName: 'Sunita Shyam',
    email: 'sunita@maderoot.test',
    craftSlug: 'folk-art-painting',
    location: 'Dindori, Madhya Pradesh',
    yearsExperience: 20,
    shortBio: 'A Gond artist painting forests, animals and ancestral stories in fine dots and dashes.',
    story:
      'Sunita Shyam grew up in Dindori surrounded by the Sal forests of Madhya Pradesh. Her grandmother painted mud walls with rice paste before festivals, and Sunita would watch the animals appear from a field of dots. She began painting on paper at fourteen.\n\nHer work returns often to the forest: deer, hornbills, mahua trees and the hidden creatures of the night. She grinds and mixes her own natural pigments, and uses a fine brush made from twigs and goat hair. Each painting begins with a single dot, then another, until the story finds its edges.',
    philosophy: 'The forest is not a background. It is a relative. My paintings are family portraits.',
    quote: 'First one dot. Then the whole forest arrives.',
    portraitPrompt:
      'Environmental documentary portrait of Sunita Shyam, a 37-year-old Indian Gond artist wearing a forest-green cotton saree with a terracotta border and a beaded necklace, seated on the floor of a sunlit home veranda in Dindori painting on handmade paper with a fine brush, small clay bowls of natural pigments and paintings of deer and trees around her, warm earthy tones, editorial craft magazine photography, vertical 4:5 portrait, no text, no logos, no watermark.',
  },
  {
    slug: 'shalini-jha',
    displayName: 'Shalini Jha',
    email: 'shalini@maderoot.test',
    craftSlug: 'folk-art-painting',
    location: 'Madhubani, Bihar',
    yearsExperience: 17,
    shortBio: 'A Madhubani painter known for densely patterned trees, fish and peacocks in natural pigments.',
    story:
      'Shalini Jha learnt Madhubani painting from her mother and grandmother, as the women in her family have for generations. In Madhubani, the wall was the first canvas; today Shalini paints on handmade paper and cloth while keeping the same bamboo-stick line and natural colours.\n\nShe works in the kachni style, where fine parallel lines fill every leaf and feather. Her two daughters paint beside her after school, and the family’s courtyard is often strung with finished sheets drying in the shade. She loves the tree of life most: “It has room for every creature,” she says.',
    philosophy: 'Fill every corner with care. Empty space is another place to plant a flower.',
    quote: 'A fine line cannot be hurried. If your mind is calm, your hand will be too.',
    portraitPrompt:
      'Environmental documentary portrait of Shalini Jha, a 41-year-old Indian Madhubani painter wearing a sand-colored cotton saree with a red border, seated on a low wooden stool in a bright Madhubani courtyard painting a detailed peacock on handmade paper with a fine bamboo brush, pots of natural pigments and painted sheets nearby, warm morning light, editorial craft magazine photography, vertical 4:5 portrait, no text, no logos, no watermark.',
  },
  {
    slug: 'rameshwar-vadu',
    displayName: 'Rameshwar Vadu',
    email: 'rameshwar@maderoot.test',
    craftSlug: 'folk-art-painting',
    location: 'Palghar, Maharashtra',
    yearsExperience: 25,
    shortBio: 'A Warli artist drawing village life and harvest dances in white rice paste.',
    story:
      'Rameshwar Vadu paints in a small room in Palghar where the walls are covered in white geometric figures. He learnt Warli painting from his father during festival season, when the village walls were freshly coated with cow dung and rice paste was mixed in leaf cups.\n\nHe works with a bamboo stick chewed at the tip to make a fine brush. Circles, triangles and lines become dancers, drums, trees and fish. “Warli looks simple until you try it,” he laughs. “One unsteady circle and the whole dance falls apart.”',
    philosophy: 'Our stories were never written in books. They were painted on walls so the whole village could read them.',
    quote: 'A circle is the first shape. It holds the sun, the drum and the community.',
    portraitPrompt:
      'Environmental documentary portrait of Rameshwar Vadu, a 50-year-old Indian Warli artist wearing a simple white kurta and cotton pyjama, crouching on the floor of a bright Palghar home painting white geometric Warli figures on a sheet of handmade paper with a bamboo stick brush, small bowl of white rice paste beside him, warm natural light, editorial craft magazine photography, vertical 4:5 portrait, no text, no logos, no watermark.',
  },
  {
    slug: 'tara-nambiar',
    displayName: 'Tara Nambiar',
    email: 'tara@maderoot.test',
    craftSlug: 'natural-home-ritual',
    location: 'Wayanad, Kerala',
    yearsExperience: 11,
    shortBio: 'A botanical formulator making small-batch candles, soaps and incense from her Wayanad garden.',
    story:
      'Tara Nambiar started making candles on her veranda in Wayanad with beeswax from a neighbour’s hives. One table grew into a small workshop where four women pour soy and beeswax, blend essential oils and cold-process soap with coconut oil from local groves.\n\nLemongrass, vetiver, rose and sandalwood are grown or gathered nearby, dried on bamboo trays and stored in glass jars. Nothing is made ahead in large batches. “We make what the garden and the season give us,” Tara says. “That is why some blends come and go.”',
    philosophy: 'A slow evening is not a luxury. It is a practice, and small rituals help us keep it.',
    quote: 'Scent is the shortest path back to a memory.',
    portraitPrompt:
      'Environmental documentary portrait of Tara Nambiar, a 36-year-old Indian woman maker with wavy shoulder-length hair, wearing an ivory linen shirt and sage apron, standing at a wooden table in a sunlit Wayanad veranda workshop pouring soy wax candles with dried lemongrass, amber glass jars and soap bars around her, lush green foliage softly blurred in the background, warm earthy palette, editorial craft magazine photography, vertical 4:5 portrait, no text, no logos, no watermark.',
    workshopUrl: '/images/editorial/workshop-botanicals.webp',
  },
  {
    slug: 'ritu-bansal',
    displayName: 'Ritu Bansal',
    email: 'ritu@maderoot.test',
    craftSlug: 'crochet-macrame-soft-crafts',
    location: 'Chandigarh',
    yearsExperience: 9,
    shortBio: 'A fibre artist turning cotton cord and yarn into macramé, crocheted toys and soft home pieces.',
    story:
      'Ritu Bansal learnt crochet from her grandmother and macramé from a library book. What began as gifts for friends became a sunlit studio in Chandigarh filled with hanging cotton cord, baskets of yarn and half-finished amigurumi animals.\n\nShe works with natural fibres — cotton, jute and merino — and natural dyes wherever possible. Each toy is stuffed firmly and stitched with embroidered eyes, never plastic buttons. Her favourite pieces are the ones that get used: bags that stretch at the market, baskets that gather toys, blankets that are dragged everywhere.',
    philosophy: 'Soft things deserve to be used, not kept on a shelf. Make them strong enough for real life.',
    quote: 'Knot by knot, loop by loop — that is how anything worthwhile gets made.',
    portraitPrompt:
      'Environmental documentary portrait of Ritu Bansal, a 32-year-old Indian woman fibre artist wearing a terracotta cotton t-shirt and cream apron, standing in a bright Chandigarh studio with a large macramé wall hanging and shelves of cotton yarn, crocheted baskets and a small amigurumi elephant, warm natural window light, sage and ivory tones, editorial craft magazine photography, vertical 4:5 portrait, no text, no logos, no watermark.',
  },
];

export const workshopImages = [
  '/images/editorial/workshop-pottery.webp',
  '/images/editorial/workshop-loom.webp',
  '/images/editorial/workshop-blockprint.webp',
  '/images/editorial/workshop-botanicals.webp',
];
