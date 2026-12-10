/* 10.6 (Osman: "the top 10 is a bit limited" and "sometimes you have no idea about the category ... 50-year-olds who have zero knowledge of recent
   popular music"): Top Ten Clash gets topics to choose from in setup, a Swap list button, and the extra general lists below.
   Every list has a topic. The old lists get theirs from TC_TOPIC_RULES (first match wins); football lists are all "fb". A new list sets its own (tp).
   New lists are added to TEN.n, so they get the next NM# numbers. Values are as of Dec 2026; "as" says when each was checked. */
const TC_TOPICS = [["geo", "Geography"], ["egy", "Egypt & Arab world"], ["film", "Film & TV"], ["music", "Music"], ["fb", "Football"],
  ["sport", "Other sport"], ["hist", "History & people"], ["sci", "Science & nature"], ["biz", "Business & tech"], ["food", "Food & drink"]];
const TC_TOPIC_RULES = [["fb", /football/i], ["food", /\b(tea|coffee|pizza|McDonald|fast-food|fruits|Michelin)\b/i], ["egy", /Egypt|Arab/], ["film", /film|Oscar|Pixar|Marvel|Disney|Netflix|Friends|actors|Harry Potter|franchise|Best Director/i],
  ["music", /song|album|Spotify|Billboard|music artists|artists/i], ["sport", /NBA|Olympic|Formula One|athletes|sports teams/i],
  ["biz", /compan|brands|economies|apps|websites|YouTube|Instagram|consoles|video games|PS4|\bcar\b|airlines|billionaires|oil|military|book series/i],
  ["sci", /elements|moons|animals|carnivores|birds|life expectancy|temperatures|dog/i], ["hist", /presidents|leaders|empires|Nobel/i]];
const tcTopicOf = (L, ed) => ed === "f" ? "fb" : L.tp || (TC_TOPIC_RULES.find(([, r]) => r.test(L.t)) || ["geo"])[0];
(() => { const A = (t, d, tp, src, a) => ({t, d, tp, src, as:"2026-12", a});
  const L = [
  A("UK prime ministers from 1979", "The ten who took office from 1979 to 2024, in order", "hist", "Wikipedia: List of prime ministers of the United Kingdom", [
    ["Margaret Thatcher", "1979–90", ["thatcher"]], ["John Major", "1990–97", ["major"]], ["Tony Blair", "1997–2007", ["blair"]], ["Gordon Brown", "2007–10", ["brown"]],
    ["David Cameron", "2010–16", ["cameron"]], ["Theresa May", "2016–19", ["may"]], ["Boris Johnson", "2019–22", ["boris", "johnson"]], ["Liz Truss", "2022", ["truss"]],
    ["Rishi Sunak", "2022–24", ["sunak"]], ["Keir Starmer", "2024–", ["starmer"]]]),
  A("The first ten US presidents", "From George Washington on, in order", "hist", "Wikipedia: List of presidents of the United States", [
    ["George Washington", "1789–97", ["washington"]], ["John Adams", "1797–1801", []], ["Thomas Jefferson", "1801–09", ["jefferson"]], ["James Madison", "1809–17", ["madison"]],
    ["James Monroe", "1817–25", ["monroe"]], ["John Quincy Adams", "1825–29", ["quincy adams"]], ["Andrew Jackson", "1829–37", ["jackson"]], ["Martin Van Buren", "1837–41", ["van buren"]],
    ["William Henry Harrison", "1841", ["harrison"]], ["John Tyler", "1841–45", ["tyler"]]]),
  A("The last ten popes", "From 1914 to today, in order", "hist", "Wikipedia: List of popes", [
    ["Benedict XV", "1914–22", ["benedict 15"]], ["Pius XI", "1922–39", ["pius 11"]], ["Pius XII", "1939–58", ["pius 12"]], ["John XXIII", "1958–63", ["john 23"]],
    ["Paul VI", "1963–78", ["paul 6"]], ["John Paul I", "1978", ["john paul 1"]], ["John Paul II", "1978–2005", ["john paul 2"]], ["Benedict XVI", "2005–13", ["benedict 16"]],
    ["Francis", "2013–25", ["pope francis"]], ["Leo XIV", "2025–", ["leo 14", "pope leo"]]]),
  A("The first ten Roman emperors", "From Augustus, in order", "hist", "Wikipedia: List of Roman emperors", [
    ["Augustus", "27 BC–AD 14", ["octavian"]], ["Tiberius", "14–37", []], ["Caligula", "37–41", []], ["Claudius", "41–54", []], ["Nero", "54–68", []],
    ["Galba", "68–69", []], ["Otho", "69", []], ["Vitellius", "69", []], ["Vespasian", "69–79", []], ["Titus", "79–81", []]]),
  A("The ten plagues of Egypt", "In the order they come in the Book of Exodus", "egy", "Exodus 7–12", [
    ["Blood", "The Nile turns to blood", ["water to blood", "river of blood"]], ["Frogs", "", ["frog"]], ["Lice", "Or gnats", ["gnats", "lice or gnats"]], ["Flies", "", ["wild animals", "swarms"]],
    ["Livestock disease", "The cattle die", ["pestilence", "dead livestock", "cattle", "plague on livestock"]], ["Boils", "", ["sores"]], ["Hail", "", ["hailstorm", "thunder and hail"]],
    ["Locusts", "", ["locust", "grasshoppers"]], ["Darkness", "Three days of it", ["dark"]], ["Death of the firstborn", "", ["firstborn", "death of the first born", "killing of the firstborn"]]]),
  A("Arab countries in Africa", "The ten Arab League members in Africa, biggest by area first", "egy", "Wikipedia: Arab League", [
    ["Algeria", "2.38M km²", []], ["Sudan", "1.86M km²", []], ["Libya", "1.76M km²", []], ["Mauritania", "1.03M km²", []], ["Egypt", "1.01M km²", ["misr"]],
    ["Somalia", "638,000 km²", []], ["Morocco", "447,000 km²", []], ["Tunisia", "164,000 km²", []], ["Djibouti", "23,200 km²", []], ["Comoros", "1,860 km²", ["comoro islands"]]]),
  A("Capitals of the biggest Arab countries", "The capitals of the ten most populous Arab League countries, most people first", "egy", "Wikipedia: List of Arab League countries by population", [
    ["Cairo", "Egypt", ["al qahira"]], ["Khartoum", "Sudan", ["port sudan"]], ["Algiers", "Algeria", []], ["Baghdad", "Iraq", []], ["Sanaa", "Yemen", ["sana'a", "sana"]],
    ["Rabat", "Morocco", []], ["Riyadh", "Saudi Arabia", []], ["Damascus", "Syria", []], ["Mogadishu", "Somalia", []], ["Tunis", "Tunisia", []]]),
  A("Smallest countries in the world", "The ten smallest countries by area, smallest first", "geo", "Wikipedia: List of countries and dependencies by area", [
    ["Vatican City", "0.44 km²", ["vatican", "holy see"]], ["Monaco", "2 km²", []], ["Nauru", "21 km²", []], ["Tuvalu", "26 km²", []], ["San Marino", "61 km²", []],
    ["Liechtenstein", "160 km²", []], ["Marshall Islands", "181 km²", []], ["Saint Kitts and Nevis", "261 km²", ["st kitts", "st kitts and nevis", "saint kitts"]],
    ["Maldives", "298 km²", []], ["Malta", "316 km²", []]]),
  A("Most populous countries in South America", "The ten South American countries with the most people", "geo", "Wikipedia: List of South American countries by population", [
    ["Brazil", "213 million", ["brasil"]], ["Colombia", "53 million", []], ["Argentina", "46 million", []], ["Peru", "34 million", []], ["Venezuela", "28 million", []],
    ["Chile", "20 million", []], ["Ecuador", "18 million", []], ["Bolivia", "12 million", []], ["Paraguay", "7 million", []], ["Uruguay", "3.4 million", []]]),
  A("Biggest countries in North America", "The ten largest countries in North and Central America and the Caribbean, by area", "geo", "Wikipedia: List of North American countries by area", [
    ["Canada", "9.98M km²", []], ["United States", "9.83M km²", ["usa", "america", "us"]], ["Mexico", "1.96M km²", []], ["Nicaragua", "130,000 km²", []], ["Honduras", "112,000 km²", []],
    ["Cuba", "110,000 km²", []], ["Guatemala", "109,000 km²", []], ["Panama", "75,000 km²", []], ["Costa Rica", "51,000 km²", []], ["Dominican Republic", "48,700 km²", ["dominican rep"]]]),
  A("Biggest islands in the Mediterranean", "The ten largest Mediterranean islands, by area", "geo", "Wikipedia: List of islands in the Mediterranean", [
    ["Sicily", "25,700 km²", ["sicilia"]], ["Sardinia", "24,100 km²", ["sardegna"]], ["Cyprus", "9,250 km²", []], ["Corsica", "8,680 km²", ["corse"]], ["Crete", "8,340 km²", ["kriti"]],
    ["Euboea", "3,670 km²", ["evia", "evvia"]], ["Mallorca", "3,640 km²", ["majorca"]], ["Lesbos", "1,630 km²", ["lesvos"]], ["Rhodes", "1,400 km²", ["rodos"]], ["Chios", "840 km²", []]]),
  A("Summer Olympics hosts, 1948 to 1984", "The ten host cities in order", "sport", "Wikipedia: Summer Olympic Games", [
    ["London", "1948", []], ["Helsinki", "1952", []], ["Melbourne", "1956", []], ["Rome", "1960", ["roma"]], ["Tokyo", "1964", []],
    ["Mexico City", "1968", ["mexico"]], ["Munich", "1972", ["munchen", "münchen"]], ["Montreal", "1976", ["montréal"]], ["Moscow", "1980", []], ["Los Angeles", "1984", ["la"]]]),
  A("Biggest things in the Solar System", "The Sun, planets and moons, by diameter", "sci", "NASA planetary fact sheets", [
    ["The Sun", "1.39M km", ["sun"]], ["Jupiter", "139,800 km", []], ["Saturn", "116,500 km", []], ["Uranus", "50,700 km", []], ["Neptune", "49,200 km", []],
    ["Earth", "12,742 km", ["the earth"]], ["Venus", "12,104 km", []], ["Mars", "6,779 km", []], ["Ganymede", "5,268 km", []], ["Titan", "5,150 km", []]]),
  A("The Mohs hardness scale", "The ten minerals of the scale, softest first", "sci", "Wikipedia: Mohs scale", [
    ["Talc", "1", []], ["Gypsum", "2", []], ["Calcite", "3", []], ["Fluorite", "4", ["fluorspar"]], ["Apatite", "5", []],
    ["Orthoclase", "6", ["feldspar", "orthoclase feldspar"]], ["Quartz", "7", []], ["Topaz", "8", []], ["Corundum", "9", ["sapphire", "ruby"]], ["Diamond", "10", []]]),
  A("Elements 11 to 20", "The periodic table's next ten, by atomic number", "sci", "Periodic table", [
    ["Sodium", "Na · 11", []], ["Magnesium", "Mg · 12", []], ["Aluminium", "Al · 13", ["aluminum"]], ["Silicon", "Si · 14", []], ["Phosphorus", "P · 15", ["phosphorous"]],
    ["Sulfur", "S · 16", ["sulphur"]], ["Chlorine", "Cl · 17", []], ["Argon", "Ar · 18", []], ["Potassium", "K · 19", []], ["Calcium", "Ca · 20", []]]),
  A("Most common elements in the Earth's crust", "By share of the crust's mass", "sci", "CRC Handbook of Chemistry and Physics", [
    ["Oxygen", "46%", []], ["Silicon", "28%", []], ["Aluminium", "8.2%", ["aluminum"]], ["Iron", "5.6%", []], ["Calcium", "4.2%", []],
    ["Sodium", "2.4%", []], ["Magnesium", "2.3%", []], ["Potassium", "2.1%", []], ["Titanium", "0.57%", []], ["Hydrogen", "0.14%", []]]),
  A("Most common elements in the universe", "By mass, the most common first", "sci", "Wikipedia: Abundance of the chemical elements", [
    ["Hydrogen", "about 74%", []], ["Helium", "about 24%", []], ["Oxygen", "", []], ["Carbon", "", []], ["Neon", "", []],
    ["Iron", "", []], ["Nitrogen", "", []], ["Silicon", "", []], ["Magnesium", "", []], ["Sulfur", "", ["sulphur"]]]),
  A("Best Picture winners: films of the 1970s", "The Oscar for Best Picture, for films from 1970 to 1979 (in order)", "film", "Wikipedia: Academy Award for Best Picture", [
    ["Patton", "1970", []], ["The French Connection", "1971", ["french connection"]], ["The Godfather", "1972", ["godfather"]], ["The Sting", "1973", ["sting"]],
    ["The Godfather Part II", "1974", ["godfather 2", "godfather part 2", "godfather ii"]], ["One Flew Over the Cuckoo's Nest", "1975", ["cuckoos nest", "one flew over the cuckoos nest"]],
    ["Rocky", "1976", []], ["Annie Hall", "1977", []], ["The Deer Hunter", "1978", ["deer hunter"]], ["Kramer vs. Kramer", "1979", ["kramer vs kramer", "kramer versus kramer"]]]),
  A("Best Picture winners: films of the 1980s", "The Oscar for Best Picture, for films from 1980 to 1989 (in order)", "film", "Wikipedia: Academy Award for Best Picture", [
    ["Ordinary People", "1980", []], ["Chariots of Fire", "1981", []], ["Gandhi", "1982", []], ["Terms of Endearment", "1983", []], ["Amadeus", "1984", []],
    ["Out of Africa", "1985", []], ["Platoon", "1986", []], ["The Last Emperor", "1987", ["last emperor"]], ["Rain Man", "1988", []], ["Driving Miss Daisy", "1989", []]]),
  A("Best Picture winners: films of the 1990s", "The Oscar for Best Picture, for films from 1990 to 1999 (in order)", "film", "Wikipedia: Academy Award for Best Picture", [
    ["Dances with Wolves", "1990", []], ["The Silence of the Lambs", "1991", ["silence of the lambs"]], ["Unforgiven", "1992", []], ["Schindler's List", "1993", ["schindlers list"]],
    ["Forrest Gump", "1994", []], ["Braveheart", "1995", []], ["The English Patient", "1996", ["english patient"]], ["Titanic", "1997", []],
    ["Shakespeare in Love", "1998", []], ["American Beauty", "1999", []]]),
  A("Best Picture winners: films of the 2000s", "The Oscar for Best Picture, for films from 2000 to 2009 (in order)", "film", "Wikipedia: Academy Award for Best Picture", [
    ["Gladiator", "2000", []], ["A Beautiful Mind", "2001", ["beautiful mind"]], ["Chicago", "2002", []], ["The Lord of the Rings: The Return of the King", "2003", ["return of the king", "lord of the rings", "lotr"]],
    ["Million Dollar Baby", "2004", []], ["Crash", "2005", []], ["The Departed", "2006", ["departed"]], ["No Country for Old Men", "2007", []],
    ["Slumdog Millionaire", "2008", []], ["The Hurt Locker", "2009", ["hurt locker"]]]),
  A("Highest-grossing films of the 1990s", "Films released from 1990 to 1999, by worldwide box office (re-releases included)", "film", "Wikipedia: List of highest-grossing films", [
    ["Titanic", "1997", []], ["Jurassic Park", "1993", []], ["Star Wars: Episode I – The Phantom Menace", "1999", ["phantom menace", "star wars episode 1", "episode 1"]],
    ["The Lion King", "1994", ["lion king"]], ["Independence Day", "1996", []], ["Forrest Gump", "1994", []], ["The Sixth Sense", "1999", ["sixth sense"]],
    ["The Lost World: Jurassic Park", "1997", ["the lost world", "lost world", "jurassic park 2"]], ["Men in Black", "1997", ["mib"]], ["Armageddon", "1998", []]]),
  A("The first ten James Bond films", "In release order", "film", "Wikipedia: List of James Bond films", [
    ["Dr. No", "1962", ["dr no", "doctor no"]], ["From Russia with Love", "1963", []], ["Goldfinger", "1964", []], ["Thunderball", "1965", []], ["You Only Live Twice", "1967", []],
    ["On Her Majesty's Secret Service", "1969", ["on her majestys secret service", "ohmss"]], ["Diamonds Are Forever", "1971", []], ["Live and Let Die", "1973", []],
    ["The Man with the Golden Gun", "1974", ["man with the golden gun", "golden gun"]], ["The Spy Who Loved Me", "1977", ["spy who loved me"]]]),
  A("The first ten live-action Star Wars films", "In release order", "film", "Wikipedia: List of Star Wars films", [
    ["Star Wars (A New Hope)", "1977", ["a new hope", "new hope", "star wars", "episode 4"]], ["The Empire Strikes Back", "1980", ["empire strikes back", "episode 5"]],
    ["Return of the Jedi", "1983", ["episode 6"]], ["The Phantom Menace", "1999", ["phantom menace", "episode 1"]], ["Attack of the Clones", "2002", ["episode 2"]],
    ["Revenge of the Sith", "2005", ["episode 3"]], ["The Force Awakens", "2015", ["force awakens", "episode 7"]], ["Rogue One", "2016", []],
    ["The Last Jedi", "2017", ["last jedi", "episode 8"]], ["Solo: A Star Wars Story", "2018", ["solo"]]]),
  A("Year's biggest US hits of the 1980s", "Billboard's number-one song of each year, 1980 to 1989", "music", "Billboard Year-End Hot 100", [
    ["Call Me", "Blondie · 1980", []], ["Bette Davis Eyes", "Kim Carnes · 1981", []], ["Physical", "Olivia Newton-John · 1982", ["lets get physical"]],
    ["Every Breath You Take", "The Police · 1983", []], ["When Doves Cry", "Prince · 1984", []], ["Careless Whisper", "Wham! with George Michael · 1985", []],
    ["That's What Friends Are For", "Dionne Warwick and Friends · 1986", ["thats what friends are for"]], ["Walk Like an Egyptian", "The Bangles · 1987", []],
    ["Faith", "George Michael · 1988", []], ["Look Away", "Chicago · 1989", []]]),
  A("Year's biggest US hits of the 1990s", "Billboard's number-one song of each year, 1990 to 1999", "music", "Billboard Year-End Hot 100", [
    ["Hold On", "Wilson Phillips · 1990", []], ["(Everything I Do) I Do It for You", "Bryan Adams · 1991", ["everything i do", "i do it for you", "everything i do i do it for you"]],
    ["End of the Road", "Boyz II Men · 1992", []], ["I Will Always Love You", "Whitney Houston · 1993", []], ["The Sign", "Ace of Base · 1994", []],
    ["Gangsta's Paradise", "Coolio · 1995", ["gangstas paradise"]], ["Macarena", "Los del Río · 1996", []], ["Candle in the Wind 1997", "Elton John · 1997", ["candle in the wind"]],
    ["Too Close", "Next · 1998", []], ["Believe", "Cher · 1999", []]]),
  A("Year's biggest US hits of the 2000s", "Billboard's number-one song of each year, 2000 to 2009", "music", "Billboard Year-End Hot 100", [
    ["Breathe", "Faith Hill · 2000", []], ["Hanging by a Moment", "Lifehouse · 2001", []], ["How You Remind Me", "Nickelback · 2002", []], ["In da Club", "50 Cent · 2003", ["in the club"]],
    ["Yeah!", "Usher · 2004", ["yeah"]], ["We Belong Together", "Mariah Carey · 2005", []], ["Bad Day", "Daniel Powter · 2006", []], ["Irreplaceable", "Beyoncé · 2007", []],
    ["Low", "Flo Rida · 2008", []], ["Boom Boom Pow", "The Black Eyed Peas · 2009", []]]),
  A("Eurovision winners, 2000 to 2009", "The winning countries, in order", "music", "Wikipedia: List of Eurovision Song Contest winners", [
    ["Denmark", "2000", []], ["Estonia", "2001", []], ["Latvia", "2002", []], ["Turkey", "2003", ["turkiye", "türkiye"]], ["Ukraine", "2004", []],
    ["Greece", "2005", []], ["Finland", "2006", []], ["Serbia", "2007", []], ["Russia", "2008", []], ["Norway", "2009", []]]),
  A("Eurovision winners, 2010 to 2019", "The winning countries, in order", "music", "Wikipedia: List of Eurovision Song Contest winners", [
    ["Germany", "2010", []], ["Azerbaijan", "2011", []], ["Sweden", "2012", []], ["Denmark", "2013", []], ["Austria", "2014", []],
    ["Sweden", "2015", []], ["Ukraine", "2016", []], ["Portugal", "2017", []], ["Israel", "2018", []], ["Netherlands", "2019", ["holland"]]])];
  L.forEach(x => TEN.n.push(x)); })();
