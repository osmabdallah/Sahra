/* 10.13 (Osman: "doesn't need to be top 10, can also be name 10 people who have a Hollywood star ... name 10 characters that were on this show ...
   make it things people would actually know"): "Name ten" lists for Top Ten Clash. Each holds a bank of right answers, best known first; the first
   ten found fill the board, and Show the rest fills empty slots from the top of the bank. An answer is "Name|other name|other name". No bank holds
   every right answer, so the host taps an empty slot to count one that's missing (see tcCountTyped in clash.js). Lists are only used by Top Ten Clash.
   Facts are as of Dec 2026 ("as"). To add a list: N(title, line under it, topic key from TC_TOPICS, source, [answers]). */
const TC_ANY = [];
(() => { const N = (t, d, tp, src, a) => TC_ANY.push({t, d, tp, src, as:"2026-12", any:10, a});
  /* ---------- Film & TV ---------- */
  N("Name ten Friends characters", "Anyone with a name who was on the show", "film", "Friends (NBC, 1994–2004)", [
    "Rachel Green|rachel", "Ross Geller|ross", "Monica Geller|monica", "Chandler Bing|chandler", "Joey Tribbiani|joey", "Phoebe Buffay|phoebe", "Gunther", "Janice|janice litman|janice hosenstein",
    "Mike Hannigan|mike", "Richard Burke|richard", "Carol Willick|carol", "Susan Bunch|susan", "Ben Geller|ben", "Emma Geller-Green|emma", "Jack Geller|jack", "Judy Geller|judy",
    "Ursula Buffay|ursula", "Frank Buffay Jr.|frank", "Estelle Leonard|estelle", "Tag Jones|tag", "Paolo", "Emily Waltham|emily", "Julie", "Charlie Wheeler|charlie", "Mr. Heckles|heckles",
    "Ugly Naked Guy", "Marcel|marcel the monkey", "Pete Becker|pete", "David|david the scientist", "Barry Farber|barry", "Mona", "Kathy", "Janine Lecroix|janine", "Eddie Menuek|eddie",
    "Paul Stevens|paul", "Elizabeth Stevens|elizabeth", "Amy Green|amy", "Jill Green|jill", "Leonard Green|leonard", "Sandra Green|sandra", "Nora Bing|nora", "Charles Bing|helena handbasket",
    "Erica", "Frank Jr. Jr.", "Leslie", "Gavin Mitchell|gavin", "Joshua Burgin|joshua", "Kate Miller|kate", "Bonnie", "Gary", "Mr. Treeger|treeger", "Dr. Drake Ramoray|drake ramoray"]);
  N("Name ten Simpsons characters", "Anyone from Springfield", "film", "The Simpsons (Fox, 1989–)", [
    "Homer Simpson|homer", "Marge Simpson|marge", "Bart Simpson|bart", "Lisa Simpson|lisa", "Maggie Simpson|maggie", "Mr. Burns|burns|montgomery burns", "Ned Flanders|flanders|ned",
    "Moe Szyslak|moe", "Apu Nahasapeemapetilon|apu", "Krusty the Clown|krusty", "Milhouse Van Houten|milhouse", "Smithers|waylon smithers", "Principal Skinner|skinner|seymour skinner",
    "Barney Gumble|barney", "Chief Wiggum|wiggum|clancy wiggum", "Ralph Wiggum|ralph", "Grampa Simpson|grampa|abe simpson|abraham simpson", "Patty Bouvier|patty", "Selma Bouvier|selma",
    "Sideshow Bob|bob", "Nelson Muntz|nelson", "Mrs. Krabappel|edna krabappel|krabappel", "Groundskeeper Willie|willie", "Comic Book Guy", "Otto Mann|otto", "Lenny Leonard|lenny", "Carl Carlson|carl",
    "Dr. Hibbert|hibbert", "Dr. Nick|nick riviera", "Santa's Little Helper", "Snowball", "Mayor Quimby|quimby", "Troy McClure|mcclure", "Lionel Hutz|hutz", "Kent Brockman|brockman",
    "Martin Prince|martin", "Itchy", "Scratchy", "Fat Tony", "Hans Moleman|moleman", "Cletus", "Disco Stu", "Professor Frink|frink", "Rod Flanders|rod", "Todd Flanders|todd",
    "Maude Flanders|maude", "Reverend Lovejoy|lovejoy", "Helen Lovejoy", "Jimbo Jones|jimbo", "Kearney", "Dolph", "Superintendent Chalmers|chalmers", "Mrs. Hoover|hoover", "Kang", "Kodos",
    "Sideshow Mel|mel", "Lunchlady Doris", "Gil", "Duffman", "Squeaky Voiced Teen", "Agnes Skinner|agnes", "Jasper", "Bleeding Gums Murphy", "Rainier Wolfcastle|wolfcastle"]);
  N("Name ten Harry Potter characters", "From the books or the films", "film", "Harry Potter books and films", [
    "Harry Potter|harry", "Hermione Granger|hermione", "Ron Weasley|ron", "Albus Dumbledore|dumbledore", "Lord Voldemort|voldemort|tom riddle|you know who|he who must not be named", "Severus Snape|snape",
    "Rubeus Hagrid|hagrid", "Draco Malfoy|draco|malfoy", "Sirius Black|sirius", "Minerva McGonagall|mcgonagall", "Neville Longbottom|neville", "Luna Lovegood|luna", "Ginny Weasley|ginny",
    "Fred Weasley|fred", "George Weasley|george", "Dobby", "Remus Lupin|lupin", "Bellatrix Lestrange|bellatrix", "Lucius Malfoy|lucius", "Cedric Diggory|cedric", "Cho Chang|cho",
    "Dolores Umbridge|umbridge", "Mad-Eye Moody|moody|alastor moody", "Peter Pettigrew|pettigrew|wormtail", "Molly Weasley|molly|mrs weasley", "Arthur Weasley|arthur|mr weasley",
    "Percy Weasley|percy", "Bill Weasley|bill", "Charlie Weasley|charlie", "Dudley Dursley|dudley", "Vernon Dursley|vernon", "Petunia Dursley|petunia", "Hedwig", "Nymphadora Tonks|tonks",
    "Gilderoy Lockhart|lockhart", "Professor Quirrell|quirrell", "Argus Filch|filch", "Moaning Myrtle|myrtle", "Peeves", "Horace Slughorn|slughorn", "Sybill Trelawney|trelawney", "Pomona Sprout|sprout",
    "Filius Flitwick|flitwick", "Cornelius Fudge|fudge", "Viktor Krum|krum", "Fleur Delacour|fleur", "Gellert Grindelwald|grindelwald", "Kreacher", "Vincent Crabbe|crabbe", "Gregory Goyle|goyle",
    "Lily Potter|lily", "James Potter|james", "Kingsley Shacklebolt|kingsley", "Nagini", "Buckbeak", "Fawkes", "Crookshanks", "Scabbers", "Nearly Headless Nick", "Madam Pomfrey|pomfrey",
    "Madam Hooch|hooch", "Ollivander", "Griphook", "Seamus Finnigan|seamus", "Dean Thomas|dean", "Lavender Brown|lavender", "Oliver Wood|wood", "Aragog", "Norbert", "Fang", "Aberforth Dumbledore|aberforth",
    "Regulus Black|regulus", "Narcissa Malfoy|narcissa", "Fenrir Greyback|greyback", "Rita Skeeter|skeeter", "Barty Crouch|crouch", "Winky", "Dementors", "Hannah Abbott", "Colin Creevey|colin"]);
  N("Name ten Game of Thrones characters", "From the TV series", "film", "Game of Thrones (HBO, 2011–19)", [
    "Jon Snow|jon", "Daenerys Targaryen|daenerys|dany|khaleesi|mother of dragons", "Tyrion Lannister|tyrion", "Cersei Lannister|cersei", "Jaime Lannister|jaime", "Arya Stark|arya", "Sansa Stark|sansa",
    "Ned Stark|ned|eddard stark", "Robb Stark|robb", "Bran Stark|bran", "Catelyn Stark|catelyn", "Rickon Stark|rickon", "Joffrey Baratheon|joffrey", "Tywin Lannister|tywin", "Robert Baratheon|robert",
    "Stannis Baratheon|stannis", "Renly Baratheon|renly", "Tommen Baratheon|tommen", "Myrcella Baratheon|myrcella", "The Hound|sandor clegane|hound", "The Mountain|gregor clegane|mountain", "Petyr Baelish|littlefinger|baelish",
    "Varys", "Brienne of Tarth|brienne", "Theon Greyjoy|theon|reek", "Yara Greyjoy|yara|asha", "Euron Greyjoy|euron", "Samwell Tarly|sam|samwell", "Gilly", "Jorah Mormont|jorah", "Missandei",
    "Grey Worm", "Khal Drogo|drogo", "Margaery Tyrell|margaery", "Olenna Tyrell|olenna", "Ramsay Bolton|ramsay", "Roose Bolton|roose", "Davos Seaworth|davos", "Melisandre|red woman",
    "Bronn", "Podrick Payne|podrick|pod", "Gendry", "Hodor", "Tormund Giantsbane|tormund", "Ygritte", "The Night King|night king", "Oberyn Martell|oberyn|red viper", "Ellaria Sand|ellaria",
    "Walder Frey|walder", "High Sparrow", "Shae", "Daario Naharis|daario", "Jojen Reed|jojen", "Meera Reed|meera", "Lyanna Mormont|lyanna", "Benjen Stark|benjen", "Jaqen H'ghar|jaqen",
    "Viserys Targaryen|viserys", "Qyburn", "Ghost", "Drogon", "Rhaegal", "Viserion", "Talisa", "Shireen", "Selyse", "Maester Aemon|aemon", "Hot Pie", "Thoros of Myr|thoros", "Beric Dondarrion|beric"]);
  N("Name ten Money Heist characters", "La Casa de Papel: the gang and the people chasing them", "film", "Money Heist (Netflix, 2017–21)", [
    "The Professor|professor|sergio marquina", "Tokyo", "Berlin", "Nairobi", "Rio", "Denver", "Moscow", "Helsinki", "Oslo", "Lisbon|raquel murillo|raquel", "Stockholm|monica gaztambide|monica",
    "Palermo", "Bogotá", "Marseille", "Manila", "Arturo Román|arturo", "Alicia Sierra|alicia", "Colonel Tamayo|tamayo", "Gandía|gandia", "Ángel Rubio|angel", "Alison Parker|alison",
    "Rafael|rafael fonollosa", "Tatiana", "Cincinnati", "Paula", "Mariví|marivi", "Suárez|suarez", "Benjamín|benjamin", "Prieto", "Sagasta", "Logroño|logrono", "Amanda"]);
  N("Name ten Breaking Bad characters", "From the TV series", "film", "Breaking Bad (AMC, 2008–13)", [
    "Walter White|walt|heisenberg", "Jesse Pinkman|jesse", "Skyler White|skyler", "Hank Schrader|hank", "Marie Schrader|marie", "Walter White Jr.|flynn|walt jr", "Saul Goodman|saul|jimmy mcgill",
    "Gus Fring|gus|gustavo fring", "Mike Ehrmantraut|mike", "Tuco Salamanca|tuco", "Hector Salamanca|hector|tio", "The Cousins|leonel|marco", "Todd Alquist|todd", "Lydia Rodarte-Quayle|lydia",
    "Jane Margolis|jane", "Gale Boetticher|gale", "Badger", "Skinny Pete", "Combo", "Krazy-8|krazy 8|domingo", "Steven Gomez|gomie|gomez", "Huell Babineaux|huell", "Andrea Cantillo|andrea",
    "Brock", "Uncle Jack|jack", "Ted Beneke|ted", "Emilio Koyama|emilio", "Gretchen Schwartz|gretchen", "Elliott Schwartz|elliott", "Kuby", "Francesca", "Holly White|holly", "Don Eladio|eladio", "Gonzo"]);
  N("Name ten SpongeBob SquarePants characters", "Anyone from Bikini Bottom", "film", "SpongeBob SquarePants (Nickelodeon, 1999–)", [
    "SpongeBob SquarePants|spongebob", "Patrick Star|patrick", "Squidward Tentacles|squidward", "Mr. Krabs|krabs|eugene krabs", "Plankton|sheldon plankton", "Sandy Cheeks|sandy", "Gary|gary the snail",
    "Karen", "Mrs. Puff|puff", "Pearl Krabs|pearl", "Larry the Lobster|larry", "Mermaid Man", "Barnacle Boy", "The Flying Dutchman|flying dutchman", "Squilliam Fancyson|squilliam", "Bubble Bass",
    "King Neptune|neptune", "Patchy the Pirate|patchy", "Potty|potty the parrot", "Man Ray", "Dirty Bubble", "Fred|my leg", "DoodleBob", "Old Man Jenkins", "Mama Krabs", "Grandma SquarePants",
    "Harold SquarePants|harold", "Margaret SquarePants|margaret", "Kevin C. Cucumber|kevin", "Perch Perkins|perch", "Mystery|mystery the seahorse", "The Hash-Slinging Slasher"]);
  N("Name ten Star Wars characters", "From any of the films or series", "film", "Star Wars films and series", [
    "Luke Skywalker|luke", "Darth Vader|vader|anakin skywalker|anakin", "Princess Leia|leia|leia organa", "Han Solo|han", "Chewbacca|chewie", "Yoda", "Obi-Wan Kenobi|obi wan|kenobi|ben kenobi",
    "R2-D2|r2d2|r2", "C-3PO|c3po|threepio", "Emperor Palpatine|palpatine|darth sidious|the emperor", "Boba Fett|boba", "Jabba the Hutt|jabba", "Lando Calrissian|lando", "Padmé Amidala|padme|amidala",
    "Qui-Gon Jinn|qui gon", "Darth Maul|maul", "Jar Jar Binks|jar jar", "Mace Windu|windu", "Count Dooku|dooku", "General Grievous|grievous", "Rey", "Finn", "Poe Dameron|poe", "Kylo Ren|kylo|ben solo",
    "Snoke", "BB-8|bb8", "Grogu|baby yoda", "The Mandalorian|mando|din djarin", "Ahsoka Tano|ahsoka", "Jango Fett|jango", "Wedge Antilles|wedge", "Admiral Ackbar|ackbar", "Greedo",
    "Grand Moff Tarkin|tarkin", "Wicket|ewoks", "Rose Tico|rose", "Maz Kanata|maz", "Jyn Erso|jyn", "Cassian Andor|cassian|andor", "K-2SO|k2so", "Captain Phasma|phasma", "General Hux|hux",
    "Shmi Skywalker|shmi", "Watto", "Owen Lars|uncle owen", "Beru", "Bossk", "IG-11", "Cad Bane", "Moff Gideon", "Saw Gerrera", "Chirrut Îmwe|chirrut"]);
  N("Name ten Lord of the Rings characters", "From The Lord of the Rings or The Hobbit", "film", "J. R. R. Tolkien; Peter Jackson's films", [
    "Frodo Baggins|frodo", "Samwise Gamgee|sam|samwise", "Gandalf", "Aragorn|strider", "Legolas", "Gimli", "Boromir", "Merry|meriadoc brandybuck", "Pippin|peregrin took", "Gollum|smeagol",
    "Sauron", "Saruman", "Bilbo Baggins|bilbo", "Elrond", "Galadriel", "Arwen", "Éowyn|eowyn", "Théoden|theoden", "Faramir", "Denethor", "Éomer|eomer", "Treebeard", "Gríma Wormtongue|wormtongue|grima",
    "The Witch-king|witch king", "Tom Bombadil|bombadil", "Shelob", "Radagast", "Celeborn", "Haldir", "Rosie Cotton|rosie", "Lurtz", "Gothmog", "Thorin Oakenshield|thorin", "Smaug", "Kíli|kili",
    "Fíli|fili", "Balin", "Dwalin", "Bombur", "Thranduil", "Tauriel", "Bard", "Beorn", "Azog", "Bolg", "Thráin|thrain", "Glóin|gloin", "Elendil", "Isildur", "Gil-galad", "Shadowfax"]);
  N("Name ten Toy Story characters", "From any of the Toy Story films", "film", "Pixar's Toy Story films", [
    "Woody|sheriff woody", "Buzz Lightyear|buzz", "Jessie", "Rex", "Hamm", "Slinky Dog|slinky", "Mr. Potato Head|potato head", "Mrs. Potato Head", "Bo Peep|bo", "Andy", "Sid", "Bullseye",
    "Stinky Pete|the prospector|prospector", "Lotso|lotso hugging bear", "Ken", "Barbie", "The Aliens|aliens|little green men", "Zurg|emperor zurg", "Forky", "Duke Caboom|duke", "Gabby Gabby|gabby",
    "Bonnie", "Al McWhiggin|al mcwhiggin|als toy barn", "Wheezy", "Big Baby", "Chuckles", "Trixie", "Buttercup", "Mr. Pricklepants|pricklepants", "Dolly", "Ducky", "Bunny", "Molly", "Scud", "Sarge", "Benson",
    "Lenny", "RC", "Babyface", "Hannah", "Combat Carl", "Stretch", "Twitch", "Chunk", "Sparks", "Bookworm", "Mrs. Davis|andys mom", "Giggle McDimples"]);
  N("Name ten Disney princesses", "The official line-up has thirteen", "film", "Disney Princess line-up", [
    "Snow White", "Cinderella", "Aurora|sleeping beauty", "Ariel|little mermaid", "Belle", "Jasmine", "Pocahontas", "Mulan", "Tiana", "Rapunzel", "Merida", "Moana", "Raya"]);
  N("Name ten Disney villains", "From Disney or Pixar animated films", "film", "Disney and Pixar animated films", [
    "Scar", "Jafar", "Ursula", "Maleficent", "Cruella de Vil|cruella", "Captain Hook|hook", "Gaston", "Hades", "The Evil Queen|evil queen|queen grimhilde|wicked queen", "Lady Tremaine|wicked stepmother|stepmother",
    "Shere Khan", "Frollo|claude frollo", "Mother Gothel|gothel", "Hans|prince hans", "Dr. Facilier|facilier|shadow man", "Ratigan", "Shan Yu", "Clayton", "Governor Ratcliffe|ratcliffe",
    "The Queen of Hearts|queen of hearts", "Prince John", "Madame Medusa|medusa", "Yzma", "Chernabog", "Stromboli", "Kaa", "Sid Phillips|sid", "Syndrome", "Randall", "Lotso", "King Candy|turbo",
    "Te Kā|te ka", "Tamatoa", "Magnifico|king magnifico", "Madam Mim|mim", "Horned King", "Edgar", "Percival McLeach|mcleach", "Hopper", "Zurg", "Charles Muntz|muntz"]);
  N("Name ten Disney animated films", "Disney's own animated films, not Pixar", "film", "Walt Disney Animation Studios", [
    "The Lion King|lion king", "Snow White and the Seven Dwarfs|snow white", "Cinderella", "Sleeping Beauty", "The Little Mermaid|little mermaid", "Beauty and the Beast", "Aladdin", "Pocahontas", "Mulan",
    "Frozen", "Frozen II|frozen 2", "Tangled", "Moana", "Moana 2", "Zootopia|zootropolis", "Zootopia 2|zootropolis 2", "Encanto", "Bambi", "Dumbo", "Pinocchio", "Fantasia", "Peter Pan", "Lady and the Tramp",
    "101 Dalmatians|one hundred and one dalmatians", "The Jungle Book|jungle book", "Alice in Wonderland", "Robin Hood", "The Aristocats|aristocats", "The Rescuers", "The Fox and the Hound", "Hercules",
    "Tarzan", "The Hunchback of Notre Dame|hunchback", "Lilo & Stitch|lilo and stitch", "The Emperor's New Groove|emperors new groove", "Big Hero 6", "Wreck-It Ralph|wreck it ralph", "Ralph Breaks the Internet",
    "The Princess and the Frog|princess and the frog", "Bolt", "Brother Bear", "Atlantis: The Lost Empire|atlantis", "Treasure Planet", "Raya and the Last Dragon|raya", "Wish", "Chicken Little", "Meet the Robinsons",
    "Oliver & Company|oliver and company", "The Great Mouse Detective", "The Sword in the Stone", "Winnie the Pooh", "The Black Cauldron", "Dinosaur", "Home on the Range", "Strange World"]);
  N("Name ten Marvel superheroes", "Heroes from Marvel comics, films or series", "film", "Marvel Comics and the Marvel films", [
    "Iron Man|tony stark", "Captain America|steve rogers", "Thor", "Hulk|bruce banner", "Black Widow|natasha romanoff", "Hawkeye|clint barton", "Spider-Man|spiderman|peter parker", "Black Panther|tchalla",
    "Doctor Strange|dr strange", "Captain Marvel|carol danvers", "Ant-Man|ant man|scott lang", "Wasp", "Scarlet Witch|wanda", "Vision", "Falcon|sam wilson", "Winter Soldier|bucky", "War Machine",
    "Star-Lord|star lord|peter quill", "Gamora", "Groot", "Rocket|rocket raccoon", "Drax", "Mantis", "Nebula", "Shang-Chi|shang chi", "Wolverine|logan", "Deadpool", "Storm", "Cyclops", "Jean Grey",
    "Professor X|charles xavier", "Beast", "Rogue", "Gambit", "Nightcrawler", "Iceman", "Colossus", "Mr. Fantastic|mister fantastic", "Invisible Woman", "Human Torch", "The Thing|thing", "Silver Surfer",
    "Daredevil", "Ghost Rider", "Moon Knight", "Ms. Marvel|kamala khan", "She-Hulk|she hulk", "Blade", "Punisher", "Luke Cage", "Jessica Jones", "Iron Fist", "Nova", "Adam Warlock", "Kate Bishop",
    "Yelena Belova|yelena", "White Wolf", "Shuri", "Okoye", "Valkyrie", "Quicksilver", "Spider-Woman", "Miles Morales", "Squirrel Girl", "Sentry"]);
  N("Name ten Batman villains", "From the comics, films or cartoons", "film", "DC Comics", [
    "The Joker|joker", "The Penguin|penguin", "The Riddler|riddler", "Catwoman", "Two-Face|two face|harvey dent", "Bane", "Poison Ivy", "Scarecrow", "Mr. Freeze|mister freeze", "Harley Quinn",
    "Ra's al Ghul|ras al ghul", "Killer Croc", "Hush", "Mad Hatter", "Clayface", "Deathstroke", "Talia al Ghul|talia", "Hugo Strange", "Black Mask", "Firefly", "Man-Bat|man bat", "Victor Zsasz|zsasz",
    "The Ventriloquist|ventriloquist|scarface", "Court of Owls", "Calendar Man", "Killer Moth", "KGBeast", "Red Hood"]);
  N("Name ten Looney Tunes characters", "Bugs Bunny and friends", "film", "Warner Bros. Looney Tunes", [
    "Bugs Bunny|bugs", "Daffy Duck|daffy", "Porky Pig|porky", "Tweety|tweety bird|tweety pie", "Sylvester", "Road Runner|roadrunner", "Wile E. Coyote|wile e coyote|coyote", "Elmer Fudd|elmer",
    "Yosemite Sam", "Tasmanian Devil|taz", "Speedy Gonzales|speedy", "Pepé Le Pew|pepe le pew", "Foghorn Leghorn|foghorn", "Marvin the Martian|marvin", "Granny", "Lola Bunny|lola",
    "Gossamer", "Michigan J. Frog|michigan j frog", "Sylvester Jr.|sylvester junior", "Hector the Bulldog|hector", "Henery Hawk", "Petunia Pig|petunia", "Witch Hazel", "Penelope Pussycat|penelope",
    "Barnyard Dawg", "Gremlin", "Hubie and Bertie", "Claude Cat", "Marc Antony", "Pussyfoot", "Babs Bunny", "Buster Bunny", "Plucky Duck"]);
  N("Name ten horror film villains", "The monsters and killers of horror films", "film", "Horror films", [
    "Freddy Krueger|freddy", "Jason Voorhees|jason", "Michael Myers", "Chucky", "Pennywise|it", "Leatherface", "Hannibal Lecter|hannibal", "Ghostface|scream", "Jigsaw|saw", "Norman Bates|psycho",
    "Pinhead", "Annabelle", "Samara|sadako|the ring", "Candyman", "Damien|the omen", "Regan|the exorcist|pazuzu", "Jack Torrance|the shining", "Valak|the nun", "M3GAN|megan", "Art the Clown",
    "Carrie|carrie white", "The Babadook|babadook", "The Alien|alien|xenomorph", "The Predator|predator", "Jaws|the shark", "Dracula", "Frankenstein's monster|frankenstein", "The Mummy|mummy",
    "Count Orlok|nosferatu", "Esther|orphan", "Pearl", "The Thing", "The Grudge|kayako", "Jeepers Creepers|the creeper", "Bughuul", "The Tall Man", "Victor Crowley",
    "The Invisible Man|invisible man", "King Kong", "Godzilla", "The Wolf Man|wolfman|werewolf", "The Blob", "Leprechaun", "Slender Man|slenderman"]);
  N("Name ten Tom Hanks films", "Any film he starred in", "film", "Tom Hanks filmography", [
    "Forrest Gump", "Cast Away", "Saving Private Ryan", "Toy Story", "The Green Mile|green mile", "Big", "Philadelphia", "Apollo 13", "Catch Me If You Can", "The Da Vinci Code|da vinci code",
    "Sleepless in Seattle", "You've Got Mail|youve got mail", "Captain Phillips", "The Terminal|terminal", "Splash", "Sully", "Angels & Demons|angels and demons", "Inferno", "The Polar Express|polar express",
    "Road to Perdition", "A League of Their Own|league of their own", "Bridge of Spies", "The Post", "Elvis", "A Man Called Otto|man called otto", "Greyhound", "News of the World", "Finch",
    "Pinocchio", "Toy Story 2", "Toy Story 3", "Toy Story 4", "Charlie Wilson's War|charlie wilsons war", "Cloud Atlas", "Saving Mr. Banks|saving mr banks", "Turner & Hooch|turner and hooch",
    "The Money Pit|money pit", "Bachelor Party", "The 'Burbs|burbs", "Joe Versus the Volcano", "The Bonfire of the Vanities", "That Thing You Do!|that thing you do", "The Ladykillers|ladykillers",
    "Larry Crowne", "Extremely Loud & Incredibly Close|extremely loud and incredibly close", "A Hologram for the King", "The Circle", "Asteroid City", "Here", "A Beautiful Day in the Neighborhood",
    "Dragnet", "Punchline", "Nothing in Common", "The Man with One Red Shoe", "Volunteers"]);
  N("Name ten Tom Cruise films", "Any film he starred in", "film", "Tom Cruise filmography", [
    "Top Gun", "Top Gun: Maverick|top gun maverick|maverick", "Mission: Impossible|mission impossible", "Jerry Maguire", "Rain Man", "A Few Good Men|few good men", "Risky Business", "Cocktail",
    "Days of Thunder", "Far and Away", "The Firm|firm", "Interview with the Vampire", "Eyes Wide Shut", "Magnolia", "Vanilla Sky", "Minority Report", "The Last Samurai|last samurai", "Collateral",
    "War of the Worlds", "Mission: Impossible 2|mission impossible 2", "Mission: Impossible III|mission impossible 3", "Ghost Protocol|mission impossible ghost protocol", "Rogue Nation|mission impossible rogue nation",
    "Fallout|mission impossible fallout", "Dead Reckoning|mission impossible dead reckoning", "The Final Reckoning|mission impossible the final reckoning|final reckoning",
    "Tropic Thunder", "Valkyrie", "Knight and Day", "Jack Reacher", "Jack Reacher: Never Go Back|never go back", "Oblivion", "Edge of Tomorrow", "The Mummy|mummy", "American Made",
    "Born on the Fourth of July", "The Color of Money|color of money", "Legend", "The Outsiders|outsiders", "Lions for Lambs", "Rock of Ages", "Taps", "All the Right Moves", "Endless Love"]);
  N("Name ten Leonardo DiCaprio films", "Any film he starred in", "film", "Leonardo DiCaprio filmography", [
    "Titanic", "Inception", "The Wolf of Wall Street|wolf of wall street", "The Revenant|revenant", "Catch Me If You Can", "The Departed|departed", "Shutter Island", "The Great Gatsby|great gatsby",
    "Django Unchained|django", "Once Upon a Time in Hollywood", "Romeo + Juliet|romeo and juliet|romeo juliet", "Blood Diamond", "The Aviator|aviator", "Gangs of New York", "The Beach|beach",
    "Don't Look Up|dont look up", "Killers of the Flower Moon", "One Battle After Another", "What's Eating Gilbert Grape|whats eating gilbert grape|gilbert grape", "Revolutionary Road",
    "Body of Lies", "J. Edgar|j edgar", "The Man in the Iron Mask|man in the iron mask", "The Basketball Diaries|basketball diaries", "Marvin's Room|marvins room", "Total Eclipse",
    "This Boy's Life|this boys life", "Celebrity", "The Quick and the Dead", "Critters 3"]);
  N("Name ten Will Smith films", "Any film he starred in", "film", "Will Smith filmography", [
    "Men in Black", "Men in Black II|men in black 2", "Men in Black 3", "Independence Day", "Bad Boys", "Bad Boys II|bad boys 2", "Bad Boys for Life", "Bad Boys: Ride or Die|ride or die", "I Am Legend",
    "Hancock", "Ali", "The Pursuit of Happyness|pursuit of happyness|pursuit of happiness", "Hitch", "I, Robot|i robot", "Aladdin", "Suicide Squad", "King Richard", "Wild Wild West", "Enemy of the State",
    "Seven Pounds", "Shark Tale", "Focus", "Concussion", "After Earth", "Gemini Man", "Bright", "Collateral Beauty", "Spies in Disguise", "Emancipation", "Six Degrees of Separation",
    "Where the Day Takes You", "Made in America", "The Legend of Bagger Vance|legend of bagger vance", "Winter's Tale"]);
  N("Name ten Arnold Schwarzenegger films", "Any film he starred in", "film", "Arnold Schwarzenegger filmography", [
    "The Terminator|terminator", "Terminator 2: Judgment Day|terminator 2|judgment day", "Terminator 3: Rise of the Machines|terminator 3", "Terminator Genisys", "Terminator: Dark Fate|dark fate",
    "Predator", "Commando", "Total Recall", "True Lies", "Kindergarten Cop", "Twins", "Junior", "Conan the Barbarian|conan", "Conan the Destroyer", "The Running Man|running man", "Red Heat", "Raw Deal",
    "Last Action Hero", "Eraser", "Jingle All the Way", "Batman & Robin|batman and robin", "End of Days", "The 6th Day|6th day", "Collateral Damage", "The Expendables|expendables", "The Expendables 2",
    "The Expendables 3", "The Last Stand|last stand", "Escape Plan", "Sabotage", "Maggie", "Red Sonja", "Hercules in New York", "Pumping Iron", "Around the World in 80 Days"]);
  N("Name ten Best Actor Oscar winners", "Any man who has won Best Actor, 1929 to 2026", "film", "Academy Awards: Best Actor", [
    "Tom Hanks", "Leonardo DiCaprio", "Denzel Washington", "Anthony Hopkins", "Al Pacino", "Robert De Niro", "Marlon Brando", "Jack Nicholson", "Daniel Day-Lewis|daniel day lewis", "Russell Crowe",
    "Dustin Hoffman", "Joaquin Phoenix", "Will Smith", "Matthew McConaughey", "Sean Penn", "Jamie Foxx", "Rami Malek", "Gary Oldman", "Eddie Redmayne", "Colin Firth", "Cillian Murphy", "Brendan Fraser",
    "Michael B. Jordan|michael b jordan", "Adrien Brody", "Nicolas Cage", "Kevin Spacey", "Roberto Benigni", "Geoffrey Rush", "Jeremy Irons", "Michael Douglas", "Paul Newman", "William Hurt",
    "F. Murray Abraham|f murray abraham", "Robert Duvall", "Ben Kingsley", "Henry Fonda", "Jon Voight", "Richard Dreyfuss", "Peter Finch", "Art Carney", "Jack Lemmon", "Gene Hackman", "George C. Scott|george c scott",
    "John Wayne", "Cliff Robertson", "Rod Steiger", "Paul Scofield", "Lee Marvin", "Rex Harrison", "Sidney Poitier", "Gregory Peck", "Maximilian Schell", "Burt Lancaster", "Charlton Heston", "David Niven",
    "Alec Guinness", "Yul Brynner", "Ernest Borgnine", "William Holden", "Humphrey Bogart", "José Ferrer|jose ferrer", "Broderick Crawford", "Laurence Olivier", "Fredric March", "Ray Milland",
    "Bing Crosby", "Paul Lukas", "James Cagney", "Gary Cooper", "James Stewart|jimmy stewart", "Robert Donat", "Spencer Tracy", "Paul Muni", "Victor McLaglen", "Clark Gable", "Charles Laughton",
    "Wallace Beery", "Lionel Barrymore", "George Arliss", "Warner Baxter", "Emil Jannings", "Philip Seymour Hoffman", "Forest Whitaker", "Jean Dujardin", "Casey Affleck"]);
  N("Name ten who have a star on the Hollywood Walk of Fame", "People, groups and characters. Tap an empty slot for one we missed", "film", "Hollywood Walk of Fame", [
    "Marilyn Monroe", "Elvis Presley", "Michael Jackson", "Mickey Mouse", "Tom Hanks", "Tom Cruise", "Harrison Ford", "Arnold Schwarzenegger", "Sylvester Stallone", "Jackie Chan", "Morgan Freeman",
    "Jennifer Aniston", "Robert Downey Jr.|robert downey|rdj", "Dwayne Johnson|the rock", "Vin Diesel", "Hugh Jackman", "Keanu Reeves", "Samuel L. Jackson|samuel l jackson|samuel jackson", "Meryl Streep",
    "Nicole Kidman", "Sandra Bullock", "Steven Spielberg", "Walt Disney", "Charlie Chaplin", "John Wayne", "Frank Sinatra", "Alfred Hitchcock", "Audrey Hepburn", "Elizabeth Taylor", "James Dean",
    "Eddie Murphy", "Matthew McConaughey", "Ryan Reynolds", "Chris Pratt", "Scarlett Johansson", "Halle Berry", "Bruce Willis", "Mark Hamill", "Jennifer Lopez|j lo", "Britney Spears", "Christina Aguilera",
    "Mariah Carey", "Celine Dion", "Shakira", "Elton John", "Dolly Parton", "Ozzy Osbourne", "Snoop Dogg", "Pharrell Williams|pharrell", "Gwen Stefani", "Muhammad Ali", "Donald Trump",
    "Simon Cowell", "Jimmy Kimmel", "Sophia Loren", "Bob Hope", "Lucille Ball", "Judy Garland", "Clark Gable", "Bing Crosby", "The Beatles|beatles", "Queen", "Destiny's Child|destinys child",
    "Backstreet Boys", "Bugs Bunny", "Donald Duck", "Snoopy", "Shrek", "Kermit the Frog|kermit", "The Simpsons|simpsons", "Winnie the Pooh", "Big Bird", "Godzilla", "Tinker Bell", "Woody Woodpecker",
    "Lassie", "Rin Tin Tin", "Minnie Mouse", "Disneyland"]);
  N("Name ten sitcoms", "TV comedies from any decade", "film", "TV sitcoms", [
    "Friends", "Seinfeld", "The Office|office", "The Big Bang Theory|big bang theory", "How I Met Your Mother", "Modern Family", "Two and a Half Men", "Frasier", "Cheers", "Everybody Loves Raymond",
    "The Fresh Prince of Bel-Air|fresh prince|fresh prince of bel air", "Mr. Bean|mr bean", "Fawlty Towers", "Only Fools and Horses", "I Love Lucy", "M*A*S*H|mash", "The Golden Girls|golden girls",
    "Brooklyn Nine-Nine|brooklyn 99|brooklyn nine nine", "Parks and Recreation|parks and rec", "Arrested Development", "Scrubs", "That '70s Show|that 70s show", "Malcolm in the Middle", "Full House",
    "The Cosby Show|cosby show", "Family Matters", "Married... with Children|married with children", "Home Improvement", "Will & Grace|will and grace", "Schitt's Creek|schitts creek", "Ted Lasso",
    "Community", "New Girl", "30 Rock", "The Simpsons|simpsons", "Family Guy", "South Park", "It's Always Sunny in Philadelphia|its always sunny", "Curb Your Enthusiasm", "Blackadder", "The IT Crowd|it crowd",
    "Mind Your Language", "'Allo 'Allo!|allo allo", "Keeping Up Appearances", "Abbott Elementary", "Young Sheldon", "2 Broke Girls|two broke girls", "The Nanny|nanny", "Saved by the Bell",
    "Boy Meets World", "Happy Days", "Mork & Mindy|mork and mindy", "Taxi", "The Jeffersons|jeffersons", "Bewitched", "I Dream of Jeannie", "The Addams Family|addams family", "The Munsters|munsters",
    "Gilligan's Island|gilligans island", "The Brady Bunch|brady bunch", "Hannah Montana", "The Good Place|good place", "Superstore", "Veep", "Silicon Valley", "Mom", "Black-ish|blackish",
    "Everybody Hates Chris", "My Wife and Kids", "The King of Queens|king of queens", "8 Simple Rules", "Still Game", "Derry Girls", "The Inbetweeners|inbetweeners", "Peep Show", "Ghosts", "Miranda"]);
  N("Name ten Netflix original series", "Shows Netflix made", "film", "Netflix", [
    "Stranger Things", "Squid Game", "Wednesday", "The Crown|crown", "Bridgerton", "Narcos", "Ozark", "House of Cards", "Orange Is the New Black", "The Witcher|witcher", "Dark", "Emily in Paris",
    "Lupin", "Elite", "Sex Education", "13 Reasons Why|thirteen reasons why", "The Queen's Gambit|queens gambit", "Mindhunter", "BoJack Horseman|bojack", "The Umbrella Academy|umbrella academy",
    "Outer Banks", "Ginny & Georgia|ginny and georgia", "Never Have I Ever", "The Haunting of Hill House|haunting of hill house", "Russian Doll", "Baby Reindeer", "Adolescence", "3 Body Problem|three body problem",
    "One Piece", "Daredevil", "Jessica Jones", "Sense8", "Love, Death & Robots|love death and robots", "Arcane", "Dahmer|monster", "The Sandman|sandman", "Tiger King", "Making a Murderer",
    "The Night Agent|night agent", "Virgin River", "The Gentlemen|gentlemen", "Beef", "Selling Sunset", "Love Is Blind", "Too Hot to Handle", "Drive to Survive|formula 1 drive to survive",
    "Paranormal|ma waraa al tabiaa", "AlRawabi School for Girls|al rawabi", "Jinn", "Kingdom", "All of Us Are Dead", "Alice in Borderland", "Hellbound", "The Diplomat|diplomat", "Nobody Wants This",
    "Maid", "GLOW", "Atypical", "Grace and Frankie", "Lost in Space", "Unorthodox", "Chef's Table|chefs table", "Cobra Kai", "Money Heist|la casa de papel", "You", "Black Mirror",
    "Castlevania", "The Witcher: Blood Origin", "Marco Polo", "The Kominsky Method", "Big Mouth", "Bird Box"]);
  /* ---------- Music ---------- */
  N("Name ten Beatles songs", "Any song The Beatles released", "music", "The Beatles discography", [
    "Hey Jude", "Let It Be", "Yesterday", "Here Comes the Sun", "Come Together", "Help!|help", "Yellow Submarine", "All You Need Is Love", "Twist and Shout", "I Want to Hold Your Hand",
    "She Loves You", "A Hard Day's Night|hard days night", "Can't Buy Me Love|cant buy me love", "Love Me Do", "Eleanor Rigby", "Penny Lane", "Strawberry Fields Forever", "Something",
    "Lucy in the Sky with Diamonds", "Blackbird", "In My Life", "Ticket to Ride", "Get Back", "Day Tripper", "Michelle", "Norwegian Wood", "While My Guitar Gently Weeps", "Ob-La-Di, Ob-La-Da|obladi oblada|ob la di ob la da",
    "The Long and Winding Road|long and winding road", "Revolution", "Back in the U.S.S.R.|back in the ussr", "Hello, Goodbye|hello goodbye", "Paperback Writer", "Please Please Me", "From Me to You",
    "I Saw Her Standing There", "Eight Days a Week", "And I Love Her", "Drive My Car", "We Can Work It Out", "Nowhere Man", "Got to Get You into My Life", "Sgt. Pepper's Lonely Hearts Club Band|sgt pepper",
    "With a Little Help from My Friends", "A Day in the Life|day in the life", "Magical Mystery Tour", "I Am the Walrus", "Helter Skelter", "Across the Universe", "Golden Slumbers", "Octopus's Garden|octopuss garden",
    "Taxman", "All My Loving", "Now and Then", "Good Day Sunshine", "Dear Prudence", "Don't Let Me Down|dont let me down", "The Ballad of John and Yoko", "I Feel Fine", "Rain", "Girl"]);
  N("Name ten Michael Jackson songs", "Solo songs, not the Jackson 5", "music", "Michael Jackson discography", [
    "Billie Jean", "Thriller", "Beat It", "Smooth Criminal", "Bad", "Black or White", "Man in the Mirror", "Heal the World", "Don't Stop 'Til You Get Enough|dont stop til you get enough",
    "Rock with You", "The Way You Make Me Feel|way you make me feel", "Remember the Time", "They Don't Care About Us|they dont care about us", "Earth Song", "You Rock My World", "Dirty Diana",
    "Wanna Be Startin' Somethin'|wanna be startin somethin", "Human Nature", "P.Y.T. (Pretty Young Thing)|pyt|pretty young thing", "Off the Wall", "Liberian Girl", "Leave Me Alone", "Jam", "In the Closet",
    "Will You Be There", "Scream", "You Are Not Alone", "Stranger in Moscow", "Blood on the Dance Floor", "Ghosts", "Dangerous", "Speed Demon", "I Just Can't Stop Loving You|i just cant stop loving you",
    "Another Part of Me", "Ben", "Rockin' Robin|rockin robin", "Got to Be There", "She's Out of My Life|shes out of my life", "Butterflies", "Cry", "Love Never Felt So Good", "Hold My Hand",
    "We Are the World", "Say Say Say", "The Girl Is Mine|girl is mine", "Childhood", "Who Is It", "Give In to Me", "Gone Too Soon", "This Is It"]);
  N("Name ten Queen songs", "Any song by the band Queen", "music", "Queen discography", [
    "Bohemian Rhapsody", "We Will Rock You", "We Are the Champions", "Don't Stop Me Now|dont stop me now", "Another One Bites the Dust", "Under Pressure", "Radio Ga Ga|radio gaga",
    "I Want to Break Free", "Somebody to Love", "Killer Queen", "Crazy Little Thing Called Love", "The Show Must Go On|show must go on", "Who Wants to Live Forever", "A Kind of Magic|kind of magic",
    "Bicycle Race", "Fat Bottomed Girls", "I Want It All", "Innuendo", "These Are the Days of Our Lives", "Love of My Life", "You're My Best Friend|youre my best friend", "Flash", "Seven Seas of Rhye",
    "Hammer to Fall", "One Vision", "Friends Will Be Friends", "Princes of the Universe", "Too Much Love Will Kill You", "Spread Your Wings", "Tie Your Mother Down", "Headlong", "Breakthru",
    "The Miracle|miracle", "Heaven for Everyone", "Now I'm Here|now im here", "It's a Hard Life|its a hard life", "Save Me", "Play the Game", "Good Old-Fashioned Lover Boy", "Keep Yourself Alive"]);
  N("Name ten ABBA songs", "Any song by ABBA", "music", "ABBA discography", [
    "Dancing Queen", "Mamma Mia", "Waterloo", "Gimme! Gimme! Gimme! (A Man After Midnight)|gimme gimme gimme", "The Winner Takes It All|winner takes it all", "Take a Chance on Me", "Super Trouper",
    "Fernando", "Money, Money, Money|money money money", "Knowing Me, Knowing You|knowing me knowing you", "SOS", "Chiquitita", "Voulez-Vous|voulez vous", "Does Your Mother Know", "Lay All Your Love on Me",
    "I Have a Dream", "Thank You for the Music", "The Name of the Game|name of the game", "Honey, Honey|honey honey", "Ring Ring", "Summer Night City", "One of Us", "Head over Heels",
    "Angeleyes", "I Do, I Do, I Do, I Do, I Do|i do i do", "Hasta Mañana|hasta manana", "When All Is Said and Done", "Slipping Through My Fingers", "Our Last Summer", "The Day Before You Came",
    "Eagle", "Hole in Your Soul", "I Still Have Faith in You", "Don't Shut Me Down|dont shut me down", "Under Attack", "Happy New Year", "Andante, Andante|andante andante"]);
  N("Name ten Elvis Presley songs", "Any song Elvis recorded", "music", "Elvis Presley discography", [
    "Jailhouse Rock", "Hound Dog", "Can't Help Falling in Love|cant help falling in love", "Suspicious Minds", "Love Me Tender", "Heartbreak Hotel", "Blue Suede Shoes", "All Shook Up",
    "Don't Be Cruel|dont be cruel", "It's Now or Never|its now or never", "Return to Sender", "A Little Less Conversation|little less conversation", "In the Ghetto", "Always on My Mind", "Burning Love",
    "Are You Lonesome Tonight?|are you lonesome tonight", "Viva Las Vegas", "Blue Hawaii", "Teddy Bear|let me be your teddy bear", "Hard Headed Woman", "Good Luck Charm", "Way Down",
    "Devil in Disguise|youre the devil in disguise", "Wooden Heart", "Blue Christmas", "That's All Right|thats all right", "Love Me", "Surrender", "Crying in the Chapel", "Kentucky Rain",
    "The Wonder of You|wonder of you", "An American Trilogy|american trilogy", "If I Can Dream", "Moody Blue", "One Night", "Stuck on You", "Rock-A-Hula Baby", "Trouble", "King Creole"]);
  N("Name ten Taylor Swift songs", "Any song Taylor Swift released", "music", "Taylor Swift discography", [
    "Shake It Off", "Love Story", "Blank Space", "Anti-Hero|anti hero", "Cruel Summer", "You Belong with Me", "We Are Never Ever Getting Back Together", "Bad Blood", "Style", "Look What You Made Me Do",
    "Delicate", "Me!|me", "Lover", "Cardigan", "Willow", "All Too Well", "Karma", "Lavender Haze", "Fortnight", "The Fate of Ophelia|fate of ophelia", "I Knew You Were Trouble", "22", "Red",
    "Mine", "Fifteen", "Teardrops on My Guitar", "Our Song", "Tim McGraw", "Mean", "Back to December", "Enchanted", "Sparks Fly", "Wildest Dreams", "Out of the Woods", "New Romantics",
    "Welcome to New York", "Ready for It?|ready for it", "Gorgeous", "End Game", "Don't Blame Me|dont blame me", "Getaway Car", "You Need to Calm Down", "The Man|man", "Paper Rings", "Exile",
    "August", "Betty", "The 1|the one", "Champagne Problems", "Gold Rush", "Bejeweled", "Midnight Rain", "Snow on the Beach", "Is It Over Now?|is it over now", "Florida!!!|florida",
    "Down Bad", "So Long, London|so long london", "Father Figure", "Opalite", "Elizabeth Taylor", "Wood", "Wi$h Li$t|wish list", "Ruin the Friendship", "Safe & Sound|safe and sound",
    "Today Was a Fairytale", "White Horse", "Should've Said No|shouldve said no", "Fearless", "Begin Again", "Long Live", "Dear John", "Speak Now", "Haunted", "The Story of Us|story of us"]);
  N("Name ten musical instruments", "Anything you can play", "music", "Musical instruments", [
    "Piano", "Guitar", "Violin", "Drums", "Flute", "Trumpet", "Saxophone|sax", "Cello", "Clarinet", "Harp", "Trombone", "Bass guitar|bass", "Double bass", "Viola", "Oboe", "Bassoon", "Tuba",
    "French horn|horn", "Harmonica", "Accordion", "Ukulele", "Banjo", "Mandolin", "Xylophone", "Triangle", "Tambourine", "Keyboard|synthesizer", "Organ", "Recorder", "Bagpipes", "Oud", "Qanun|kanun",
    "Darbuka|tabla|doumbek", "Ney", "Sitar", "Harpsichord", "Glockenspiel", "Timpani", "Cymbals", "Bongos", "Congas", "Marimba", "Piccolo", "Cornet", "Lute", "Lyre", "Kazoo", "Didgeridoo",
    "Castanets", "Maracas", "Steel drum|steel pan", "Balalaika", "Bugle", "Euphonium", "Sousaphone", "Bodhrán|bodhran", "Riq", "Rebab", "Koto", "Shamisen", "Zither", "Cajón|cajon", "Vibraphone"]);
  N("Name ten boy bands and girl groups", "Pop groups, any decade", "music", "Pop music", [
    "Backstreet Boys", "One Direction", "NSYNC|n sync", "Spice Girls", "Take That", "Westlife", "Boyzone", "New Kids on the Block", "BTS", "Jonas Brothers", "Destiny's Child|destinys child",
    "Little Mix", "Girls Aloud", "The Pussycat Dolls|pussycat dolls", "TLC", "All Saints", "Sugababes", "The Supremes|supremes", "Blackpink", "Bananarama", "Boyz II Men|boys 2 men", "98 Degrees",
    "Blue", "Five|5ive", "S Club 7|s club", "The Wanted|wanted", "JLS", "Fifth Harmony", "Atomic Kitten", "En Vogue", "Salt-N-Pepa|salt n pepa", "The Jackson 5|jackson 5|jackson five", "New Edition",
    "Menudo", "Busted", "McFly", "Hanson", "East 17", "Steps", "Twice", "EXO", "Big Bang", "Stray Kids", "Seventeen", "The Osmonds|osmonds", "Bay City Rollers", "The Monkees|monkees",
    "B*Witched|bwitched", "Eternal", "The Saturdays|saturdays", "NewJeans|new jeans", "Aespa", "Wham!|wham", "The Ronettes|ronettes", "The Shirelles", "Mis-Teeq|misteeq", "Hear'Say|hearsay", "Liberty X"]);
  /* ---------- Egypt & Arab world ---------- */
  N("Name ten Arab singers", "Any era, any Arab country", "egy", "Arab music", [
    "Amr Diab", "Umm Kulthum|om kalthoum|oum kalthoum|umm kalthum|om kolthoum", "Fairuz|fairouz|fayrouz", "Abdel Halim Hafez|abdel halim|abdelhalim hafez|abdel halim hafiz", "Mohamed Mounir|mohamed mounir|mounir",
    "Nancy Ajram", "Haifa Wehbe|haifa wehbi|haifa", "Elissa|elissa khoury", "Kadim Al Sahir|kazem el saher|kadim al saher|kazem al saher", "Tamer Hosny", "Mohammed Abdu|mohamed abdo|mohammed abdo",
    "Ragheb Alama", "Wael Kfoury", "Assala|assala nasri", "Sherine|sherine abdel wahab", "Angham", "Mohamed Hamaki|hamaki", "Mohamed Fouad", "Hakim", "Ahmed Adaweya|adaweya|adawiya",
    "Warda|warda al jazairia", "Farid al-Atrash|farid el atrache|farid al atrash", "Asmahan", "Sabah", "Najwa Karam", "Nawal Al Zoghbi|nawal el zoghbi", "Wael Jassar", "Saber Rebai|saber al robaie",
    "Latifa", "Cheb Khaled|khaled", "Cheb Mami", "Majida El Roumi|majida al roumi", "Myriam Fares", "Ruby", "Hussain Al Jassmi|hussain al jasmi|hussein el gesmy", "Balqees", "Ahlam",
    "Abdul Majeed Abdullah|abdel majeed abdallah", "Mohamed Ramadan", "Wegz", "Marwan Pablo", "Mohamed Mohie|mohamed mohie", "Ehab Tawfik", "Hany Shaker", "Mohamed Abdel Wahab|abdel wahab",
    "Sayed Darwish", "Shadia", "Laila Mourad|leila mourad", "Melhem Barakat", "Wadih El Safi|wadih al safi", "Marcel Khalife", "Ziad Rahbani", "Carole Samaha", "Yara", "Diana Haddad",
    "Nawal El Kuwaitia|nawal al kuwaitia", "Mostafa Kamel", "Ahmed Saad", "Hassan Shakosh", "Hamza Namira", "Medhat Saleh", "Ali El Haggar|ali al haggar", "Rashed Al Majed|rashed al majid",
    "Saad Lamjarred|saad lamjarad", "Douzi", "Fadl Shaker", "Rami Ayach", "Ramy Sabry", "Mahmoud El Esseily|el esseily", "Bahaa Sultan", "Mohamed El Helw", "Cairokee",
    "Massar Egbari"]);
  N("Name ten Egyptian actors and actresses", "Film or TV stars from Egypt, any era", "egy", "Egyptian cinema and TV", [
    "Adel Imam|adel emam|adel imam", "Omar Sharif|omar el sherif", "Ahmed Zaki", "Ahmed Helmy|ahmed helmi", "Mohamed Henedy|henedy|hendy", "Mohamed Ramadan", "Ahmed El Sakka|ahmed el saka|el sakka",
    "Karim Abdel Aziz", "Mona Zaki", "Yousra|yosra", "Faten Hamama", "Soad Hosny|souad hosni|soad hosni", "Nour El-Sherif|nour el sherif|nour al sherif", "Mahmoud Abdel Aziz", "Ahmed Ezz",
    "Amir Karara", "Yasmine Abdel Aziz|yasmin abdelaziz", "Menna Shalaby|menna shalabi", "Ghada Abdel Razek", "Laila Elwi|leila elwi|laila eloui", "Nelly Karim", "Rushdy Abaza|roshdy abaza",
    "Farid Shawqi|farid shawky", "Ismail Yassin|ismail yasin", "Hussein Fahmy", "Mahmoud Yassin", "Yehia El Fakharany|yahya el fakharany", "Salah Zulfikar|salah zulficar", "Fouad El-Mohandes|fouad el mohandes",
    "Samir Ghanem", "George Sidhom", "Mohamed Saad", "Ahmed Mekky|ahmed mekki", "Hany Ramzy|hani ramzi", "Ahmed Fahmy", "Hesham Maged", "Shikoo", "Asser Yassin", "Amr Waked", "Khaled El Nabawy|khaled nabawy",
    "Sherihan", "Nadia El Gendy|nadia al gendi", "Nabila Ebeid|nabila obeid", "Ilham Shahin|elham shahin", "Hind Rostom|hend rostom", "Magda", "Abdel Moneim Madbouly|madbouly", "Mahmoud El Meligy|el meligy",
    "Tawfik El Deken|tawfik el deqen", "Zaki Rostom", "Ahmed Mazhar", "Hassan Hosny", "Said Saleh|saeed saleh", "Mohamed Sobhi|mohamed sobhy", "Dalia El Behery|dalia el beheiry", "Donia Samir Ghanem|donia samir ghanem",
    "Ahmed Rizk", "Bayoumi Fouad", "Maged El Kedwany", "Sabry Fawaz", "Ahmed Amin", "Ahmed Malek", "Hend Sabry|hind sabri", "Mohamed Mamdouh", "Taha Dessouky|taha desouky", "Hamdy El Wazir",
    "Hassan Al Raddad|hassan el raddad", "Mustafa Shaaban|moustafa shaaban", "Amina Khalil", "Ruby", "Yousra El Lozy", "Mohamed Mounir", "Ahmed El Fishawy|ahmed fishawy", "Farouk El Fishawy"]);
  N("Name ten Arab League countries", "There are 22 members", "egy", "Arab League", [
    "Egypt", "Saudi Arabia", "United Arab Emirates|uae|emirates", "Qatar", "Kuwait", "Bahrain", "Oman", "Yemen", "Iraq", "Syria", "Lebanon", "Jordan", "Palestine", "Libya", "Tunisia", "Algeria",
    "Morocco", "Mauritania", "Sudan", "Somalia", "Djibouti", "Comoros"]);
  N("Name ten Egyptian governorates", "There are 27", "egy", "Governorates of Egypt", [
    "Cairo", "Giza", "Alexandria", "Luxor", "Aswan", "Red Sea", "South Sinai", "North Sinai", "Port Said", "Suez", "Ismailia", "Damietta", "Dakahlia", "Sharqia|sharkia|sharkeya", "Qalyubia|qalyubiyya|kalyoubia",
    "Gharbia|gharbiya", "Monufia|menoufia|menofia", "Beheira|behera", "Kafr El Sheikh|kafr el sheikh", "Matrouh|marsa matrouh", "New Valley|wadi el gedid", "Faiyum|fayoum|fayyum", "Beni Suef|bani suef",
    "Minya|minia", "Asyut|assiut", "Sohag", "Qena|qina"]);
  N("Name ten pharaohs", "Kings and queens who ruled ancient Egypt", "egy", "Ancient Egyptian history", [
    "Tutankhamun|tutankhamen|king tut", "Ramesses II|ramses|ramses ii|ramses the great", "Khufu|cheops", "Khafre|chephren", "Menkaure|mykerinos", "Cleopatra|cleopatra vii", "Hatshepsut", "Akhenaten|akhenaton|amenhotep iv",
    "Thutmose III|thutmose|tuthmosis", "Seti I|seti", "Narmer|menes", "Djoser|zoser", "Amenhotep III|amenhotep", "Sneferu|snefru", "Ptolemy|ptolemy i", "Ahmose|ahmose i", "Ramesses III|ramses iii",
    "Nefertiti", "Merneptah", "Mentuhotep II|mentuhotep", "Senusret III|senusret", "Amenemhat", "Psamtik|psammetichus", "Taharqa", "Thutmose I", "Pepi II|pepi", "Unas", "Teti", "Horemheb", "Ay",
    "Smenkhkare", "Sobekneferu", "Nectanebo"]);
  N("Name ten ancient Egyptian gods", "Gods and goddesses of ancient Egypt", "egy", "Ancient Egyptian religion", [
    "Ra|re|amun ra|amon ra", "Osiris", "Isis", "Horus", "Anubis", "Set|seth", "Thoth", "Bastet|bast", "Hathor", "Ptah", "Amun|amon", "Sekhmet", "Sobek", "Nut", "Geb", "Shu", "Tefnut", "Nephthys",
    "Maat", "Khnum", "Aten|aton", "Bes", "Hapi", "Khonsu", "Mut", "Taweret", "Apophis|apep", "Atum", "Khepri", "Neith", "Serqet|selket", "Wadjet", "Nekhbet", "Min", "Montu", "Hu", "Heka", "Ammit"]);
  /* ---------- Football ---------- */
  N("Name ten teams at the 2026 World Cup", "All 48 who played in the USA, Canada and Mexico", "fb", "FIFA World Cup 2026", [
    "Argentina", "Brazil", "France", "England", "Spain", "Germany", "Portugal", "Netherlands|holland", "Belgium", "Croatia", "Egypt", "Morocco", "Saudi Arabia", "Qatar", "Jordan", "Iraq", "Tunisia", "Algeria",
    "United States|usa|america", "Mexico", "Canada", "Uruguay", "Colombia", "Ecuador", "Paraguay", "Japan", "South Korea|korea", "Iran", "Australia", "Uzbekistan", "New Zealand", "Senegal",
    "Ivory Coast|cote divoire", "Ghana", "South Africa", "Cape Verde|cabo verde", "DR Congo|congo", "Switzerland", "Austria", "Norway", "Scotland", "Sweden", "Turkey|turkiye", "Czechia|czech republic",
    "Bosnia and Herzegovina|bosnia", "Panama", "Haiti", "Curaçao|curacao"]);
  N("Name ten Brazilian footballers", "Anyone who has played for Brazil", "fb", "Brazil national team", [
    "Pelé|pele", "Ronaldo|ronaldo nazario", "Ronaldinho", "Kaká|kaka", "Neymar", "Romário|romario", "Rivaldo", "Roberto Carlos", "Cafu", "Zico", "Sócrates|socrates", "Garrincha", "Rivellino|rivelino",
    "Jairzinho", "Bebeto", "Dani Alves|daniel alves", "Marcelo", "Thiago Silva", "Casemiro", "Vinícius Júnior|vinicius|vinicius jr|vini jr", "Rodrygo", "Raphinha", "Alisson", "Ederson", "Fernandinho",
    "Fred", "Adriano", "Robinho", "Hulk", "Oscar", "Willian", "Philippe Coutinho|coutinho", "Roberto Firmino|firmino", "Gabriel Jesus", "Richarlison", "Taffarel", "Dunga", "Careca", "Juninho",
    "Denílson|denilson", "Gilberto Silva", "Lúcio|lucio", "Maicon", "David Luiz", "Marquinhos", "Éder Militão|militao", "Bruno Guimarães|bruno guimaraes", "Lucas Paquetá|paqueta", "Endrick",
    "Antony", "Gabriel Martinelli|martinelli", "Gabriel Magalhães", "Estêvão|estevao", "Didi", "Vavá|vava", "Tostão|tostao", "Carlos Alberto", "Falcão|falcao", "Leonardo", "Edmílson|edmilson",
    "Júlio César|julio cesar", "Dida", "Elano", "Alex Sandro", "Danilo", "Fabinho", "Douglas Costa", "Pato|alexandre pato", "Luís Fabiano|luis fabiano"]);
  N("Name ten Egypt national team players", "Anyone who has played for Egypt", "fb", "Egypt national team", [
    "Mohamed Salah|salah|mo salah", "Mohamed Aboutrika|aboutrika|abou treika|abo treka", "Hossam Hassan", "Ahmed Hassan", "Essam El Hadary|el hadary|hadary", "Wael Gomaa|wael gomaa", "Mahmoud El Khatib|el khatib|bibo",
    "Hany Ramzy|hani ramzi", "Mido|ahmed hossam", "Amr Zaki", "Mohamed Zidan", "Emad Moteab|emad meteb", "Mohamed Elneny|elneny|el nenny", "Trezeguet|mahmoud trezeguet|mahmoud hassan",
    "Omar Marmoush|marmoush", "Mostafa Mohamed", "Mohamed Abou Gabal|gabaski", "Ahmed Fathy", "Hossam Ghaly", "Mohamed Barakat", "Shikabala", "Ahmed Hegazi|hegazy", "Mohamed El Shenawy|el shenawy",
    "Ramadan Sobhi|ramadan sobhy", "Amr Warda", "Tarek Hamed", "Ahmed Elmohamady|elmohamady|el mohamady", "Hazem Emam", "Ibrahim Hassan", "Ahmed Shobair", "Magdi Abdelghani|magdy abdelghany",
    "Abdel Zaher El Sakka|el sakka", "Mohamed Shawky", "Sayed Moawad", "Mahmoud Fathallah", "Emam Ashour", "Zizo|ahmed sayed zizo", "Mohamed Hany", "Hamdi Fathi", "Ahmed Fatouh",
    "Mohamed Abdelmonem", "Mahmoud Kahraba|kahraba", "Ahmed Abdel Kader", "Taher Abouzeid|taher abou zeid", "Gamal Abdelhamid", "Ayman Mansour", "Ahmed El Kass",
    "Hassan Shehata", "Saleh Selim|saleh selim", "Mokhtar El Tetsh|el tetsh", "Ahmed Ali", "Mohamed Magdy|afsha", "Omar Gaber"]);
  /* ---------- Other sport ---------- */
  N("Name ten Formula One world champions", "Every drivers' champion, 1950 to 2026", "sport", "Formula One World Championship", [
    "Lewis Hamilton", "Michael Schumacher", "Ayrton Senna", "Max Verstappen", "Alain Prost", "Niki Lauda", "Sebastian Vettel", "Fernando Alonso", "Kimi Räikkönen|kimi raikkonen", "Jenson Button",
    "Nigel Mansell", "Mika Häkkinen|mika hakkinen", "James Hunt", "Damon Hill", "Nico Rosberg", "Lando Norris", "Kimi Antonelli|andrea kimi antonelli", "Juan Manuel Fangio", "Jackie Stewart", "Jim Clark",
    "Nelson Piquet", "Jacques Villeneuve", "Emerson Fittipaldi", "Mario Andretti", "Graham Hill", "Jack Brabham", "Keke Rosberg", "Alan Jones", "Jody Scheckter", "Jochen Rindt", "Denny Hulme",
    "John Surtees", "Phil Hill", "Mike Hawthorn", "Alberto Ascari", "Nino Farina|giuseppe farina"]);
  N("Name ten Olympic sports", "Sports at the Summer or Winter Games, past or planned", "sport", "Olympic Games", [
    "Athletics|track and field|running", "Swimming", "Football|soccer", "Basketball", "Tennis", "Gymnastics", "Boxing", "Cycling", "Rowing", "Judo", "Wrestling", "Weightlifting", "Fencing", "Archery",
    "Volleyball", "Beach volleyball", "Handball", "Hockey|field hockey", "Diving", "Water polo", "Sailing", "Shooting", "Equestrian|horse riding|show jumping", "Table tennis|ping pong", "Badminton",
    "Taekwondo", "Triathlon", "Golf", "Rugby|rugby sevens", "Canoeing|kayaking|canoe", "Modern pentathlon|pentathlon", "Skateboarding", "Surfing", "Sport climbing|climbing", "Breaking|breakdancing",
    "Marathon", "Artistic swimming|synchronised swimming", "Trampoline", "Karate", "Baseball", "Softball", "Skiing|alpine skiing", "Ice hockey", "Figure skating", "Speed skating", "Snowboarding",
    "Bobsleigh|bobsled", "Curling", "Luge", "Skeleton", "Biathlon", "Ski jumping", "Cross-country skiing", "Lacrosse", "Cricket", "Squash", "Flag football"]);
  N("Name ten tennis Grand Slam singles champions", "Men or women who won a major singles title", "sport", "Grand Slam tennis", [
    "Roger Federer", "Rafael Nadal", "Novak Djokovic", "Serena Williams", "Venus Williams", "Andy Murray", "Pete Sampras", "Andre Agassi", "Steffi Graf", "Martina Navratilova", "Chris Evert", "Björn Borg|bjorn borg",
    "John McEnroe", "Jimmy Connors", "Boris Becker", "Stefan Edberg", "Carlos Alcaraz", "Jannik Sinner", "Maria Sharapova", "Monica Seles", "Martina Hingis", "Justine Henin", "Kim Clijsters", "Iga Świątek|iga swiatek",
    "Naomi Osaka", "Ashleigh Barty|ash barty", "Aryna Sabalenka", "Coco Gauff", "Simona Halep", "Petra Kvitová|petra kvitova", "Caroline Wozniacki", "Angelique Kerber", "Li Na", "Lindsay Davenport",
    "Amélie Mauresmo|amelie mauresmo", "Jennifer Capriati", "Arantxa Sánchez Vicario|arantxa sanchez vicario", "Billie Jean King", "Margaret Court", "Evonne Goolagong", "Virginia Wade", "Rod Laver",
    "Ivan Lendl", "Mats Wilander", "Goran Ivanišević|goran ivanisevic", "Lleyton Hewitt", "Marat Safin", "Andy Roddick", "Juan Martín del Potro|del potro", "Stan Wawrinka", "Marin Čilić|marin cilic",
    "Dominic Thiem", "Daniil Medvedev", "Gustavo Kuerten", "Yevgeny Kafelnikov", "Carlos Moyá|carlos moya", "Patrick Rafter", "Michael Chang", "Jim Courier", "Arthur Ashe", "Elena Rybakina",
    "Markéta Vondroušová|marketa vondrousova", "Barbora Krejčíková|barbora krejcikova", "Emma Raducanu", "Bianca Andreescu", "Sloane Stephens", "Jeļena Ostapenko|jelena ostapenko", "Garbiñe Muguruza|garbine muguruza",
    "Marion Bartoli", "Francesca Schiavone", "Svetlana Kuznetsova", "Anastasia Myskina", "Ana Ivanovic", "Victoria Azarenka", "Samantha Stosur", "Madison Keys", "Sofia Kenin"]);
  /* ---------- History & people ---------- */
  N("Name ten Greek gods", "Gods, goddesses and Titans of Greek myth", "hist", "Greek mythology", [
    "Zeus", "Hera", "Poseidon", "Hades", "Athena", "Apollo", "Artemis", "Ares", "Aphrodite", "Hermes", "Hephaestus", "Demeter", "Dionysus", "Hestia", "Persephone", "Eros", "Nike", "Gaia", "Cronus|kronos",
    "Uranus|ouranos", "Pan", "Helios", "Selene", "Eos", "Hecate", "Nemesis", "Hypnos", "Thanatos", "Rhea", "Atlas", "Prometheus", "Iris", "Hebe", "Asclepius", "Tyche", "Morpheus", "Nyx", "Chaos",
    "Oceanus", "Themis", "Mnemosyne", "Hyperion", "Leto", "Triton", "Aeolus", "Heracles|hercules"]);
  N("Name ten US presidents", "Anyone who has been President of the United States", "hist", "List of presidents of the United States", [
    "George Washington", "Abraham Lincoln", "Barack Obama", "Donald Trump", "Joe Biden", "John F. Kennedy|jfk|john kennedy", "Bill Clinton", "George W. Bush|george bush|bush", "Ronald Reagan", "Richard Nixon",
    "Jimmy Carter", "Franklin D. Roosevelt|fdr|franklin roosevelt", "Theodore Roosevelt|teddy roosevelt", "Thomas Jefferson", "George H. W. Bush|bush senior", "Gerald Ford", "Lyndon B. Johnson|lbj|lyndon johnson",
    "Dwight D. Eisenhower|eisenhower|ike", "Harry S. Truman|truman", "John Adams", "James Madison", "James Monroe", "John Quincy Adams", "Andrew Jackson", "Martin Van Buren", "William Henry Harrison",
    "John Tyler", "James K. Polk|polk", "Zachary Taylor", "Millard Fillmore", "Franklin Pierce", "James Buchanan", "Andrew Johnson", "Ulysses S. Grant|ulysses grant", "Rutherford B. Hayes|hayes",
    "James A. Garfield|garfield", "Chester A. Arthur|chester arthur", "Grover Cleveland", "Benjamin Harrison", "William McKinley", "William Howard Taft|taft", "Woodrow Wilson", "Warren G. Harding|harding",
    "Calvin Coolidge", "Herbert Hoover"]);
  N("Name ten famous painters", "Artists known for their paintings", "hist", "Art history", [
    "Leonardo da Vinci|da vinci|leonardo", "Pablo Picasso|picasso", "Vincent van Gogh|van gogh", "Michelangelo", "Rembrandt", "Claude Monet|monet", "Salvador Dalí|dali", "Raphael", "Frida Kahlo",
    "Andy Warhol", "Pierre-Auguste Renoir|renoir", "Paul Cézanne|cezanne", "Henri Matisse|matisse", "Gustav Klimt|klimt", "Edvard Munch|munch", "Johannes Vermeer|vermeer", "Sandro Botticelli|botticelli",
    "Caravaggio", "Francisco Goya|goya", "Diego Velázquez|velazquez", "J. M. W. Turner|turner", "John Constable|constable", "Edgar Degas|degas", "Édouard Manet|manet", "Paul Gauguin|gauguin",
    "Jackson Pollock|pollock", "René Magritte|magritte", "Wassily Kandinsky|kandinsky", "David Hockney|hockney", "Banksy", "Jean-Michel Basquiat|basquiat", "Titian", "El Greco", "Peter Paul Rubens|rubens",
    "Edward Hopper|hopper", "Georgia O'Keeffe|okeeffe", "Piet Mondrian|mondrian", "Hieronymus Bosch|bosch", "Pieter Bruegel|bruegel|brueghel", "Georges Seurat|seurat", "Henri de Toulouse-Lautrec|toulouse lautrec",
    "Katsushika Hokusai|hokusai", "Roy Lichtenstein|lichtenstein", "Francis Bacon", "Mark Rothko|rothko", "Joan Miró|miro", "Marc Chagall|chagall", "Paul Klee|klee", "Camille Pissarro|pissarro",
    "Jan van Eyck|van eyck", "Albrecht Dürer|durer", "Bob Ross", "Mahmoud Said", "Norman Rockwell"]);
  N("Name ten Shakespeare plays", "Any play by William Shakespeare", "hist", "Shakespeare's plays", [
    "Romeo and Juliet", "Hamlet", "Macbeth", "Othello", "King Lear", "A Midsummer Night's Dream|midsummer nights dream", "Julius Caesar", "The Merchant of Venice|merchant of venice", "Twelfth Night",
    "The Tempest|tempest", "Much Ado About Nothing", "The Taming of the Shrew|taming of the shrew", "Antony and Cleopatra", "As You Like It", "Richard III|richard the third", "Henry V|henry the fifth",
    "The Comedy of Errors|comedy of errors", "Coriolanus", "Titus Andronicus", "The Winter's Tale|winters tale", "Measure for Measure", "All's Well That Ends Well|alls well that ends well",
    "The Merry Wives of Windsor|merry wives of windsor", "Love's Labour's Lost|loves labours lost", "The Two Gentlemen of Verona|two gentlemen of verona", "Richard II", "Henry IV|henry the fourth",
    "Henry VI", "Henry VIII", "King John", "Timon of Athens", "Troilus and Cressida", "Cymbeline", "Pericles", "The Two Noble Kinsmen"]);
  /* ---------- Science & nature ---------- */
  N("Name ten bones in the human body", "Proper names or everyday ones", "sci", "Human skeleton", [
    "Skull|cranium", "Femur|thigh bone", "Tibia|shin bone", "Fibula", "Patella|kneecap", "Humerus", "Radius", "Ulna", "Clavicle|collarbone", "Scapula|shoulder blade", "Sternum|breastbone", "Ribs|rib",
    "Vertebrae|spine|backbone|vertebra", "Pelvis|hip bone", "Sacrum", "Coccyx|tailbone", "Mandible|jaw|jawbone", "Maxilla", "Carpals|wrist bones", "Metacarpals", "Phalanges|finger bones|toe bones",
    "Tarsals", "Metatarsals", "Calcaneus|heel bone", "Talus|ankle bone", "Hyoid", "Stapes|stirrup", "Incus|anvil", "Malleus|hammer", "Ilium", "Ischium", "Pubis", "Frontal bone", "Parietal bone",
    "Temporal bone", "Occipital bone", "Sphenoid", "Ethmoid", "Zygomatic|cheekbone", "Nasal bone", "Lacrimal", "Vomer", "Palatine", "Atlas", "Axis", "Scaphoid", "Lunate", "Hamate", "Pisiform", "Trapezium",
    "Cuboid", "Navicular"]);
  N("Name ten organs of the human body", "Any organ", "sci", "Human anatomy", [
    "Heart", "Lungs|lung", "Liver", "Kidneys|kidney", "Brain", "Stomach", "Skin", "Small intestine|intestines|bowel", "Large intestine|colon", "Pancreas", "Spleen", "Gallbladder", "Bladder", "Appendix",
    "Thyroid", "Oesophagus|esophagus", "Uterus|womb", "Ovaries", "Prostate", "Testicles|testes", "Eyes|eye", "Tongue", "Adrenal glands", "Thymus", "Larynx|voice box", "Trachea|windpipe", "Pituitary gland|pituitary",
    "Spinal cord", "Diaphragm", "Ears|ear", "Nose", "Tonsils", "Rectum", "Pharynx", "Duodenum", "Placenta", "Pineal gland", "Lymph nodes", "Bone marrow", "Muscles", "Salivary glands", "Hypothalamus"]);
  N("Name ten animals of the Chinese zodiac", "There are twelve", "sci", "Chinese zodiac", [
    "Rat", "Ox|cow|bull", "Tiger", "Rabbit|hare", "Dragon", "Snake", "Horse", "Goat|sheep|ram", "Monkey", "Rooster|chicken|cockerel", "Dog", "Pig|boar"]);
  N("Name ten star signs", "There are twelve", "sci", "Western zodiac", [
    "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"]);
  N("Name ten dinosaurs", "Real ones, by their proper names", "sci", "Dinosaurs", [
    "Tyrannosaurus rex|t rex|tyrannosaurus", "Velociraptor|raptor", "Triceratops", "Stegosaurus", "Brachiosaurus", "Diplodocus", "Spinosaurus", "Ankylosaurus", "Iguanodon", "Allosaurus", "Parasaurolophus",
    "Pachycephalosaurus", "Apatosaurus", "Brontosaurus", "Gallimimus", "Dilophosaurus", "Carnotaurus", "Giganotosaurus", "Archaeopteryx", "Compsognathus", "Oviraptor", "Deinonychus", "Argentinosaurus",
    "Megalosaurus", "Protoceratops", "Therizinosaurus", "Utahraptor", "Baryonyx", "Edmontosaurus", "Maiasaura", "Styracosaurus", "Microraptor", "Indominus rex", "Mamenchisaurus", "Coelophysis",
    "Herrerasaurus", "Plateosaurus", "Troodon", "Corythosaurus", "Kentrosaurus", "Pachyrhinosaurus", "Sauropelta", "Albertosaurus", "Ceratosaurus", "Dreadnoughtus", "Patagotitan", "Titanosaurus"]);
  /* ---------- Food & drink ---------- */
  N("Name ten kinds of pasta", "Shapes or dishes, by name", "food", "Italian pasta", [
    "Spaghetti", "Penne", "Fusilli", "Farfalle|bow tie", "Macaroni", "Lasagne|lasagna", "Ravioli", "Tagliatelle", "Linguine", "Fettuccine", "Rigatoni", "Tortellini", "Orzo|lisan asfour", "Cannelloni",
    "Conchiglie|shells", "Pappardelle", "Vermicelli|shareya", "Gnocchi", "Orecchiette", "Ziti", "Bucatini", "Capellini|angel hair", "Cavatappi", "Ditalini", "Gemelli", "Radiatori", "Rotini", "Stelline",
    "Manicotti", "Campanelle", "Paccheri", "Trofie", "Tortelloni", "Agnolotti", "Cappelletti", "Rotelle|wheels", "Fregola", "Lumache", "Pici", "Strozzapreti", "Mafaldine", "Casarecce"]);
  N("Name ten cheeses", "Any kind of cheese", "food", "Cheese", [
    "Cheddar", "Mozzarella", "Parmesan|parmigiano reggiano", "Brie", "Camembert", "Feta", "Gouda", "Edam", "Halloumi", "Ricotta", "Mascarpone", "Gorgonzola", "Stilton", "Roquefort", "Emmental|swiss cheese",
    "Gruyère|gruyere", "Manchego", "Provolone", "Pecorino", "Burrata", "Cottage cheese", "Cream cheese", "Paneer", "Double Gloucester", "Wensleydale", "Jarlsberg", "Havarti", "Monterey Jack", "Colby",
    "Red Leicester", "Raclette", "Comté|comte", "Taleggio", "Labneh|labna", "Akkawi", "Rumi|roumy|romy", "Domiati|gebna beyda|white cheese", "Kashkaval", "Mish", "Blue cheese", "Fontina", "Asiago",
    "Grana Padano", "Boursin", "Port Salut", "Reblochon", "Queso fresco", "Chèvre|goat cheese|chevre", "American cheese", "Processed cheese|kiri|la vache qui rit|laughing cow"]);
  N("Name ten spices", "Ground or whole", "food", "Spices", [
    "Cumin", "Coriander", "Turmeric", "Cinnamon", "Cardamom", "Paprika", "Ginger", "Nutmeg", "Cloves|clove", "Black pepper|pepper", "Saffron", "Chili|chilli|chili powder", "Cayenne|cayenne pepper",
    "Star anise", "Fennel|fennel seeds", "Mustard seeds|mustard", "Fenugreek", "Sumac", "Allspice", "Mace", "Caraway", "Sesame|sesame seeds", "Nigella|black seed|habbet el baraka", "Vanilla", "Anise|aniseed",
    "Bay leaf|bay leaves", "Garlic powder", "Onion powder", "Curry powder|curry", "Garam masala", "Za'atar|zaatar", "Baharat|seven spices", "Ras el hanout", "Five spice|chinese five spice", "Juniper",
    "White pepper", "Pink peppercorns", "Celery seed", "Dill seed", "Tamarind", "Asafoetida", "Mahlab"]);
  N("Name ten Egyptian and Arab dishes", "Food from Egypt and the Arab world", "food", "Arab cuisine", [
    "Koshari|koshary|kushari", "Ful medames|ful|foul|foul medames", "Falafel|taameya|ta'meya|tamiya", "Molokhia|mulukhiyah|molokheya", "Mahshi|mahshy|stuffed vegetables|dolma|warak enab|vine leaves",
    "Fattah|fatta", "Hawawshi|hawawshy", "Feteer|feteer meshaltet", "Om Ali|umm ali", "Basbousa", "Kunafa|konafa|kanafeh", "Shawarma", "Kofta|kofte", "Kebab|kabab", "Hummus", "Baba ghanoush|baba ganoush",
    "Tabbouleh|tabouli", "Fattoush", "Mansaf", "Kabsa", "Maqluba|maqloba|makloubeh", "Shakshuka", "Mandi", "Musakhan", "Kibbeh|kobeba", "Sambousek|sambusa", "Baklava", "Qatayef|atayef", "Roz bel laban|rice pudding",
    "Couscous", "Tagine|tajine", "Harira", "Bamia|okra stew", "Torly|turli", "Macarona bechamel|macaroni bechamel", "Moussaka|mesaqa'a", "Feseekh|fesikh", "Rokak", "Goulash|goulash egyptian",
    "Kahk", "Ghorayeba|ghraybeh", "Zalabya|luqaimat|lokma", "Mehalabeya|muhallebi", "Aish baladi|baladi bread", "Labneh", "Manakish|manaeesh", "Shish tawook|shish taouk", "Mujaddara|megadarra",
    "Freekeh|freek", "Sayadeya|sayadieh", "Bessara|bissara", "Shorbet ads|lentil soup|adas", "Liver alexandrian|kebda eskandarani|kebda", "Mombar", "Kaware'|kawarea", "Halawa|halva"]);
  /* ---------- Business & tech ---------- */
  N("Name ten car brands", "Makes of car, from anywhere in the world", "biz", "Car makers", [
    "Toyota", "Mercedes-Benz|mercedes|benz", "BMW", "Ford", "Volkswagen|vw", "Honda", "Hyundai", "Kia", "Nissan", "Chevrolet|chevy", "Audi", "Ferrari", "Lamborghini", "Porsche", "Tesla", "Peugeot",
    "Renault", "Fiat", "Jeep", "Land Rover|range rover", "Jaguar", "Volvo", "Mazda", "Subaru", "Mitsubishi", "Suzuki", "Lexus", "Bentley", "Rolls-Royce|rolls royce", "Aston Martin", "Maserati",
    "Bugatti", "McLaren", "Mini", "Skoda", "Seat", "Citroën|citroen", "Opel", "Vauxhall", "Alfa Romeo", "Dodge", "Chrysler", "Cadillac", "Lincoln", "GMC", "Buick", "Infiniti", "Acura", "Genesis",
    "BYD", "Chery", "Geely", "MG", "Haval", "Lada", "Dacia", "Proton", "Tata", "Mahindra", "Daewoo", "Saab", "Lotus", "Smart", "Rivian", "Lucid", "Polestar", "Cupra", "Ram", "Hummer", "Pontiac",
    "Plymouth", "Isuzu", "Daihatsu", "Lancia", "Rover", "Pagani", "Koenigsegg", "Jetour", "Nio", "Xpeng", "Changan"]);
  N("Name ten luxury fashion brands", "Designer labels", "biz", "Fashion houses", [
    "Gucci", "Prada", "Louis Vuitton|lv", "Chanel", "Dior|christian dior", "Versace", "Hermès|hermes", "Armani|giorgio armani", "Dolce & Gabbana|dolce and gabbana|d and g", "Burberry", "Balenciaga", "Fendi",
    "Givenchy", "Yves Saint Laurent|saint laurent|ysl", "Valentino", "Ralph Lauren|polo ralph lauren", "Calvin Klein", "Tommy Hilfiger", "Hugo Boss|boss", "Lacoste", "Michael Kors", "Tom Ford", "Cartier",
    "Rolex", "Tiffany & Co.|tiffany", "Bulgari|bvlgari", "Moschino", "Celine", "Loewe", "Bottega Veneta", "Alexander McQueen|mcqueen", "Stella McCartney", "Marc Jacobs", "Kenzo", "Lanvin", "Balmain",
    "Off-White|off white", "Moncler", "Miu Miu", "Coach", "Kate Spade", "Jimmy Choo", "Christian Louboutin|louboutin", "Salvatore Ferragamo|ferragamo", "Max Mara", "Diesel", "Elie Saab", "Zuhair Murad",
    "Chloé|chloe", "Jacquemus", "Vivienne Westwood", "Paul Smith", "Patek Philippe", "Omega", "Van Cleef & Arpels"]);
  N("Name ten sportswear brands", "Brands that make sports kit and trainers", "biz", "Sportswear", [
    "Nike", "Adidas", "Puma", "Reebok", "Under Armour", "New Balance", "Asics", "Fila", "Umbro", "Kappa", "Lotto", "Le Coq Sportif", "Mizuno", "Diadora", "Converse", "Vans", "Skechers", "Lululemon",
    "The North Face|north face", "Columbia", "Champion", "Ellesse", "Hummel", "Joma", "Errea", "Macron", "Kelme", "Saucony", "Brooks", "Hoka", "On|on running", "Anta", "Li-Ning|li ning", "Jordan|air jordan",
    "Sergio Tacchini", "Russell Athletic", "Gymshark", "Starter", "Castore", "Salomon", "Speedo", "Arena", "Wilson", "Head", "Babolat", "Yonex", "Oakley", "Decathlon|kipsta", "Patagonia", "Arc'teryx|arcteryx"]);
  N("Name ten Apple products", "Anything Apple has sold", "biz", "Apple Inc.", [
    "iPhone", "iPad", "MacBook", "iMac", "Apple Watch", "AirPods", "iPod", "Apple TV", "HomePod", "Vision Pro|apple vision pro", "Mac mini", "Mac Pro", "MacBook Air", "MacBook Pro", "iPad Pro", "iPad Air",
    "iPad mini", "iPod touch", "iPod nano", "iPod shuffle", "iPod classic", "AirPods Pro", "AirPods Max", "AirTag", "Apple Pencil", "Magic Mouse", "Magic Keyboard", "Studio Display", "Mac Studio",
    "iBook", "PowerBook", "Newton", "Apple II", "Lisa", "Macintosh|mac", "eMac", "Pro Display XDR", "Power Mac", "Xserve", "AirPort", "Time Capsule", "Apple Music", "iTunes", "iCloud", "Apple Pay",
    "Siri", "FaceTime", "Safari", "Final Cut Pro", "GarageBand", "Apple Card", "Beats"]);
  N("Name ten Google products", "Apps, services and gadgets", "biz", "Google", [
    "Google Search|search", "Gmail", "Google Maps|maps", "YouTube", "Chrome", "Android", "Google Drive|drive", "Google Docs|docs", "Google Sheets|sheets", "Google Photos|photos", "Google Translate|translate",
    "Google Earth|earth", "Pixel", "Google Meet|meet", "Google Calendar|calendar", "Google Play|play store", "Gemini", "Bard", "Google Assistant|assistant", "Nest", "Chromecast", "Street View",
    "Google+|google plus", "Hangouts", "Duo", "Google Classroom|classroom", "Google Keep|keep", "Google Lens|lens", "Google Pay|google wallet|wallet", "Google News", "Google Scholar", "Google Books",
    "Fitbit", "Waze", "Blogger", "Google Analytics|analytics", "AdSense", "Google Ads|adwords", "Google Slides|slides", "Google Forms|forms", "Google Sites", "Stadia", "Google Glass|glass", "Picasa",
    "Google Reader", "Chromebook", "Google Flights", "Google Home", "Google Fi", "Google Trends", "Google Voice", "Google Cloud", "Orkut", "Allo", "NotebookLM", "Google TV", "Google Finance"]);
  N("Name ten social media and messaging apps", "Any app for posting or chatting, old or new", "biz", "Social media", [
    "Facebook", "Instagram", "WhatsApp", "TikTok", "Snapchat", "X|twitter", "YouTube", "LinkedIn", "Pinterest", "Reddit", "Telegram", "Threads", "Tumblr", "Discord", "Twitch", "WeChat", "Messenger|facebook messenger",
    "Signal", "Viber", "BeReal", "Clubhouse", "MySpace", "Vine", "Bebo", "Google+|google plus", "Orkut", "Friendster", "Quora", "Weibo", "Line", "Kik", "Skype", "Bluesky", "Mastodon", "Truth Social",
    "Flickr", "Vimeo", "Periscope", "Hi5", "MSN Messenger|msn|windows live messenger", "Yahoo Messenger", "ICQ", "Musical.ly|musically", "Imo", "Botim", "Tinder", "Bumble", "Hinge", "Strava", "Nextdoor",
    "Lemon8", "Kick", "Ask.fm|askfm", "Sarahah", "Tango", "Yik Yak", "Dubsmash", "Path", "Google Chat"]);
  N("Name ten video game characters", "Heroes, villains and sidekicks from games", "biz", "Video games", [
    "Mario|super mario", "Luigi", "Sonic|sonic the hedgehog", "Pikachu", "Link", "Princess Zelda|zelda", "Pac-Man|pacman", "Lara Croft", "Master Chief", "Kratos", "Donkey Kong", "Kirby", "Samus Aran|samus",
    "Solid Snake|snake", "Crash Bandicoot|crash", "Spyro", "Steve", "Creeper", "Cloud Strife|cloud", "Sub-Zero|sub zero", "Scorpion", "Ryu", "Chun-Li|chun li", "Ken", "Mega Man|megaman", "Bowser",
    "Yoshi", "Princess Peach|peach", "Toad", "Wario", "Waluigi", "Tails", "Knuckles", "Dr. Eggman|eggman|robotnik", "Ezio Auditore|ezio", "Altaïr|altair", "Nathan Drake|drake", "Ellie", "Joel",
    "Geralt of Rivia|geralt", "Arthur Morgan", "John Marston", "CJ|carl johnson", "Niko Bellic|niko", "Tommy Vercetti", "Trevor Philips|trevor", "Franklin Clinton|franklin", "Michael De Santa",
    "Agent 47", "Sackboy", "Rayman", "Banjo", "Jak", "Ratchet", "Clank", "Doomguy|doom guy|doom slayer", "Gordon Freeman", "Marcus Fenix", "Aloy", "Sam Fisher", "Leon Kennedy|leon", "Jill Valentine",
    "Ganondorf|ganon", "Sephiroth", "Bomberman", "Frogger", "Q*bert|qbert", "Jigglypuff", "Charizard", "Mewtwo", "Dante", "Cortana", "GLaDOS|glados", "Isaac Clarke", "Alucard", "Simon Belmont",
    "Shadow the Hedgehog|shadow", "Amy Rose", "Diddy Kong", "Fox McCloud", "Captain Falcon", "Ness", "Inkling", "Isabelle", "Tom Nook", "Pyramid Head", "Nemesis", "2B", "Mr. Game & Watch"]);
})();
