// Prato Roseto - lingue del sito: italiano (base), inglese, francese.
// L'italiano e' scritto direttamente nelle pagine; qui ci sono solo le traduzioni.
// Uso nelle pagine:  data-i18n="chiave"  (testo)   data-i18n-alt / data-i18n-aria / data-i18n-title (attributi)
(function () {
  var LANGS = ['it', 'en', 'fr'];

  var T = {
    en: {
      'meta.title': 'Prato Roseto · Restaurant in Formello near Rome, Roman food and wood-fired pizza',
      'nav.menu': 'See the menu', 'nav.book': 'Book', 'nav.food': 'Our food', 'nav.about': 'About us', 'nav.where': 'Find us',
      'nav.open': 'Open the menu', 'nav.close': 'Close the menu', 'nav.lang': 'Language', 'skip': 'Skip to content',

      'hero.tagline': 'In Formello since 1975, a family tradition',
      'hero.lead': 'The welcome of a real family and the honest flavours of the past: the great classics, meat from the grill and pizza from the wood-fired oven.',
      'hero.menu': 'See the menu', 'hero.book': 'Book a table',
      'hero.f1': 'Open every day', 'hero.f2': 'Pizza and dishes to take away', 'nav.pizza': 'Pizzeria', 'nav.events': 'Events', 
      // pagine Pizzeria ed Eventi
      "pg.kicker": "Formello · since 1975",
      "pg.faq": "Frequently asked questions",
      "pg.call": "Call +39 06 907 5123",
      "pz.h1": "Pizzeria in Formello",
      "ev.h1": "Parties and events in Formello",
      "pz.nav": "Our pizzas",
      "pz.navev": "Parties & events",
      "pz.navcall": "Call to order",
      "pz.lead": "Thin and crispy Roman pizza (“scrocchiarella”, as they say in Rome), baked in a wood-fired oven. Eat in or take away.",
      "pz.see": "See our pizzas",
      "pz.order": "Order: +39 06 907 5123",
      "pz.h2": "The wood-fired oven at Prato Roseto",
      "pz.p": "We have been in Via di Santa Cornelia in Formello since 1975, next to the S.S. Lazio training centre. We make pizza the Roman way: thin and crispy, baked in a wood-fired oven, with simple, wholesome ingredients.",
      "pz.pt1": "Classic and special pizzas, with prices in the",
      "pz.pt1l": "menu",
      "pz.pt2": "Pizza and dishes to take away: call, order and pick up",
      "pz.pt3": "Pair your pizza with our homemade supplì (Roman fried rice balls), classic or with spicy ’nduja",
      "pz.pt4": "Pizza parties for birthdays and groups:",
      "pz.pt4l": "we organise them",
      "pz.pt5": "Beyond pizza: Roman pasta, grilled meat and fresh fish",
      "pz.gal": "Our pizzas",
      "pz.near": "Next to the S.S. Lazio training centre, on the road to the Formello industrial area.",
      "pz.note": "Pizza is served every day at lunch and dinner. On Saturdays and Sundays, evenings only.",
      "pz.orderbook": "Order or book",
      "pz.bookonline": "Book a table online",
      "pz.q1": "Do you do takeaway pizza in Formello?",
      "pz.a1": "Yes. Call us on +39 06 907 5123 or message us on WhatsApp, order and pick up at Via di Santa Cornelia 10. With your pizza you can also take our homemade supplì.",
      "pz.q2": "What kind of pizza do you make?",
      "pz.a2": "Roman pizza: thin and crispy (“scrocchiarella”, as they say in Rome), baked in a wood-fired oven with simple, wholesome ingredients. All our pizzas, with prices, are on our online menu.",
      "pz.q3": "When can I have pizza?",
      "pz.a3": "Every day at lunch and dinner. On Saturdays and Sundays, evenings only.",
      "pz.q4": "Can I book a pizza party?",
      "pz.a4": "Of course! We organise pizza parties for birthdays, 18th birthdays and groups of friends, with our wood-fired Roman pizza and homemade supplì. Message us on WhatsApp or call +39 06 907 5123 to arrange it.",
      "pz.q5": "Are you open on Mondays?",
      "pz.a5": "On Mondays we are open for lunch, from 12:00 to 15:30. From Tuesday to Sunday we are open for lunch (12:00–15:30) and dinner (19:00–23:00).",
      "pz.q6": "Can I book a table for pizza?",
      "pz.a6": "Yes, using the form on our website, by phone or on WhatsApp. For groups of more than 8, it is best to call.",
      "pz.cta": "Fancy a pizza?",
      "pz.ctap": "Call us for takeaway or book a table: the oven is on.",
      "ev.lead": "Weddings, communions, birthdays, 18th birthdays, pizza parties and company dinners: we organise every kind of celebration. We choose the menu together with you.",
      "ev.ask": "Ask us on WhatsApp",
      "ev.h2": "Your party, taken care of",
      "ev.p": "A birthday, a ceremony, a communion, an 18th birthday or a company event: celebrate your day with us. For over 50 years we have taken care of everything, from the menu to the decorations, so all you have to do is enjoy the party.",
      "ev.pt1": "Tailor-made menus: starters, Roman pasta, grilled meat, fish or pizza parties",
      "ev.pt2": "A private room just for your event, with music, a DJ and decorations if you like",
      "ev.pt3": "Weddings, communions, confirmations, christenings, birthdays, 18th birthdays, graduations and anniversaries",
      "ev.pt4": "Company dinners and business lunches, weekdays too",
      "ev.gal": "Our parties",
      "ev.how": "How to organise it",
      "ev.howp": "Message us on WhatsApp or call us with the date, number of guests and type of party: we will suggest a menu and finalise it together.",
      "ev.near": "Next to the S.S. Lazio training centre, easy to reach, right on the main road of the Formello industrial area.",
      "ev.q1": "Do you make custom menus for parties?",
      "ev.a1": "Yes, we choose the menu together with you based on the type of party, the number of guests and your budget: starters, Roman pasta, grilled meat, fish or pizza.",
      "ev.q2": "What kind of parties do you host?",
      "ev.a2": "All kinds: weddings, communions, confirmations, christenings, birthdays, 18th birthdays, graduations, anniversaries, pizza parties and company dinners. For over 50 years.",
      "ev.a3": "Of course! We organise pizza parties for birthdays, 18th birthdays and groups of friends, with our wood-fired Roman pizza and homemade supplì. Pizza is served every day at lunch and dinner; on Saturdays and Sundays, evenings only.",
      "ev.q4": "Do you have a private room for parties?",
      "ev.a4": "Yes, your event can have a room all to itself, with music, a DJ and decorations if you like.",
      "ev.q5": "Can we celebrate outdoors?",
      "ev.a5": "In the warmer months, yes, in our garden. In winter you can choose which room to use, depending on the number of guests.",
      "ev.q6": "Do you host company dinners?",
      "ev.a6": "Yes, company dinners and business lunches, weekdays too. Message us to plan the menu together.",
      "ev.q7": "How do I book a party?",
      "ev.a7": "Message us on WhatsApp or call +39 06 907 5123 with the date, number of guests and type of event. For groups of more than 8, it is always best to talk on the phone.",
      "ev.cta": "Planning a party?",
      "ev.ctap": "Tell us what you have in mind: date, guests and occasion. We will take care of the rest.",
      "pz.doc": "Pizzeria in Formello · Wood-fired pizza, also to take away | Prato Roseto",
      "ev.doc": "Parties and events in Formello · Weddings, communions, 18th birthdays, pizza parties | Prato Roseto",
      'about.events.page': 'Parties and events (Italian page)', 'hero.f3': 'Hot food counter too, Monday to Friday',
      'hero.alt': 'The Prato Roseto sign: a white rose on an ochre background',

      'book.h2': 'Book a table', 'book.lead': 'Pick a day and a time, and we will call you back to confirm. For groups over 8, please phone us.',
      'f.name': 'Name and surname *', 'f.phone': 'Phone *', 'f.date': 'Date *', 'f.time': 'Time *', 'f.people': 'Number of people *',
      'f.notes': 'Notes (allergies, high chair, special occasions)', 'f.submit': 'Send the booking',
      'f.p1': '1 person', 'f.p2': '2 people', 'f.p3': '3 people', 'f.p4': '4 people', 'f.p5': '5 people', 'f.p6': '6 people', 'f.p7': '7 people', 'f.p8': '8 people', 'f.p9': 'More than 8 people',
      'book.talk': 'Rather talk to us?', 'hours.title': 'Opening hours', 'day.mon': 'Monday', 'day.tuesun': 'Tuesday–Sunday',

      'food.h2': 'What we cook', 'food.all': 'The whole menu',
      'pizza.tag': 'Pizzeria', 'pizza.h3': 'Pizza from the wood oven',
      'pizza.p': 'More than twenty pizzas, from a simple margherita to the Tartufona with buffalo mozzarella and sausage. All of them to take away too: call, order and pick it up.',
      'pizza.link': 'Pizzas on the menu', 'pizza.alt': 'A freshly baked pizza with anchovies and red and yellow cherry tomatoes',
      'grill.tag': 'Grill', 'grill.h3': 'Meat on the wood grill', 'grill.p': 'Beef steak, tagliata, veal loin, pork chop and sausages: all cooked over the wood-fired grill.', 'grill.link': 'Mains on the menu', 'grill.video': 'The wood fire burning under the grill',
      'video.pause': 'Pause the video', 'video.play': 'Play the video',
      'lunch.tag': 'Monday–Friday', 'lunch.h3': 'Working lunch',
      'lunch.p': 'Monday to Friday at noon there is a self-service for people working in the industrial area: choose, eat well and get back to work on time.',
      'lunch.link': 'Hours and address', 'lunch.alt': 'Dishes on the table: octopus, grilled fish and potatoes',
      'quote.carbonara': 'Mezze maniche carbonara with crispy guanciale', 'quote.cacio': 'Tonnarelli cacio e pepe in a white bowl',
      'gal.h2': 'From the kitchen and the dining room', 'gal.link': 'More photos on Instagram', 'gal.video': 'Pasta being tossed in the pan before serving',
      'gal.1': 'Lamb chops on the grill', 'gal.2': 'A pizza served in the garden at night, under the lights', 'gal.3': 'A spoon dessert with berries', 'gal.4': 'A plate of cacio e pepe served in the dining room', 'gal.5': 'Pizza with anchovies and cherry tomatoes',
      'gal.6': 'A freshly baked pizza with anchovies and red and yellow cherry tomatoes', 'gal.7': 'Dishes on the table: octopus, grilled fish and potatoes', 'gal.8': 'Mezze maniche carbonara with crispy guanciale', 'gal.9': 'Grilled chicken with salad in front of the fire', 'gal.sala': 'The dining room with the fireplace and the laid tables', 'gal.pause': 'Stop the automatic slideshow', 'gal.play': 'Start the automatic slideshow', 'rev.h2': 'What our guests say', 'rev.link': 'All reviews on Google', 'rev.p': 'Read what our guests say on Google, and if you have eaten with us, leave a review too.', 'rev.btn': 'Read the reviews', 'gal.prev': 'Previous photos', 'gal.next': 'Next photos', 'gal.track': 'Photos of the restaurant',

      'quote': 'Carbonara, amatriciana, gricia and cacio e pepe. The four Roman classics, made the way they are made in Rome.',

      'about.h2': 'One family, since 1975',
      'about.p1': 'We opened in 1975 on Via Santa Cornelia, where we still are today. Our family runs the kitchen and the dining room, now in its third generation.',
      'about.p2': 'Sundays mean long family lunches, Saturday nights big tables of friends, weekdays the people who work nearby. Everyone gets the same cooking.',
      'about.events': 'Parties and events: weddings, communions, birthdays, 18th birthdays, pizza parties and company dinners. We choose the menu together with you.',
      'about.events.link': 'Message us on WhatsApp',
      'about.room.alt': 'A long table laid in the restaurant dining room',
      'about.dish.alt': 'A pizza just served in the dining room',

      'where.h2': 'Find us', 'where.how': 'Getting here',
      'where.how.p': 'Next to the S.S. Lazio sports centre, on the road to the Formello industrial area.',
      'where.hours': 'Opening hours', 'where.contacts': 'Contacts', 'where.map': 'Map: Via Santa Cornelia 10, Formello',

      'foot.tag': 'Roman food and wood-fired pizza in Formello, since 1975.', 'foot.visit': 'Visit', 'foot.pages': 'Pages',
      'foot.menu': 'The menu', 'foot.book': 'Book a table', 'foot.pizza': 'Pizzeria in Formello (IT)', 'foot.events': 'Parties and events (IT)', 'foot.credits': 'Temporary photos:',
      'bar.call': 'Call', 'bar.menu': 'See the menu', 'bar.label': 'Quick actions',

      'js.selectTime': 'Choose a time', 'js.noTime': 'No times available', 'js.mondayLunch': 'On Mondays we are open for lunch only',
      'js.sending': 'Sending…', 'js.badPhone': 'Please enter a valid phone number (9 to 13 digits)', 'js.noDate': 'Please choose a date for the booking', 'js.noTimeSel': 'Please choose a time for the booking',
      'js.success': 'Your booking has been sent. We will call you soon to confirm.',
      'js.error': 'Something went wrong while sending the booking. Please try again later or call us.',

      'menu.title': 'The menu', 'menu.lead': 'Discover the authentic flavours of Italian tradition, made with fresh, quality ingredients.', 'menu.doc': 'Menu · Ristorante Prato Roseto, Formello', 'nav.home': 'Home', 'menuend.h2': 'Hungry yet?', 'menuend.p': 'Book a table, or call us for pizza to take away.', 'menu.qr': 'Scan to open the menu on your phone', 'menu.photo': 'See the photo', 'menu.close': 'Close', 'menu.qr.alt': 'QR code to open this menu on your phone',
      'menu.back': 'Back to the home page', 'menu.cats': 'Menu sections', 'menu.loading': 'Loading the menu…',
      'menu.error': 'We could not load the menu right now. Please try again in a moment or call us.',
      'menu.empty': 'No dishes in this section at the moment.',
      'menu.book': 'Book a table'
    },

    fr: {
      'meta.title': 'Prato Roseto · Restaurant à Formello près de Rome, cuisine romaine et pizza au feu de bois',
      'nav.menu': 'Voir la carte', 'nav.book': 'Réserver', 'nav.food': 'La cuisine', 'nav.about': 'Qui sommes-nous', 'nav.where': 'Nous trouver',
      'nav.open': 'Ouvrir le menu', 'nav.close': 'Fermer le menu', 'nav.lang': 'Langue', 'skip': 'Aller au contenu',

      'hero.tagline': 'À Formello depuis 1975, une tradition familiale',
      'hero.lead': 'L’accueil d’une vraie famille, les saveurs authentiques d’autrefois : les grands classiques, la viande à la braise et la pizza au feu de bois.',
      'hero.menu': 'Voir la carte', 'hero.book': 'Réserver une table',
      'hero.f1': 'Ouvert tous les jours', 'hero.f2': 'Pizzas et plats à emporter', 'nav.pizza': 'Pizzeria', 'nav.events': 'Événements', 
      // pagine Pizzeria ed Eventi
      "pg.kicker": "Formello · depuis 1975",
      "pg.faq": "Questions fréquentes",
      "pg.call": "Appeler le +39 06 907 5123",
      "pz.h1": "Pizzeria à Formello",
      "ev.h1": "Fêtes et événements à Formello",
      "pz.nav": "Nos pizzas",
      "pz.navev": "Fêtes & événements",
      "pz.navcall": "Appeler pour commander",
      "pz.lead": "Pizza romaine fine et croustillante (« scrocchiarella », comme on dit à Rome), cuite au feu de bois. Sur place ou à emporter.",
      "pz.see": "Voir les pizzas",
      "pz.order": "Commander : +39 06 907 5123",
      "pz.h2": "Le four à bois de Prato Roseto",
      "pz.p": "Nous sommes via di Santa Cornelia à Formello depuis 1975, à côté du centre d’entraînement de la Lazio. Nous faisons la pizza à la romaine : fine et croustillante, cuite au feu de bois, avec des ingrédients simples et authentiques.",
      "pz.pt1": "Pizzas classiques et spéciales, avec les prix sur la",
      "pz.pt1l": "carte",
      "pz.pt2": "Pizzas et plats à emporter : appelez, commandez et passez les chercher",
      "pz.pt3": "Accompagnez votre pizza de nos supplì maison (croquettes de riz romaines), classiques ou à la ’nduja piquante",
      "pz.pt4": "Soirées pizza pour anniversaires et groupes :",
      "pz.pt4l": "on s’en occupe",
      "pz.pt5": "Et aussi : pâtes romaines, grillades et poisson frais",
      "pz.gal": "Nos pizzas",
      "pz.near": "À côté du centre d’entraînement de la Lazio, sur la route de la zone industrielle de Formello.",
      "pz.note": "La pizza est servie tous les jours, midi et soir. Le samedi et le dimanche, seulement le soir.",
      "pz.orderbook": "Commander ou réserver",
      "pz.bookonline": "Réserver une table en ligne",
      "pz.q1": "Faites-vous des pizzas à emporter à Formello ?",
      "pz.a1": "Oui. Appelez-nous au +39 06 907 5123 ou écrivez-nous sur WhatsApp, commandez et passez récupérer au 10 via di Santa Cornelia. Avec la pizza, vous pouvez aussi prendre nos supplì maison.",
      "pz.q2": "Quel type de pizza faites-vous ?",
      "pz.a2": "Pizza romaine : fine et croustillante (« scrocchiarella », comme on dit à Rome), cuite au feu de bois avec des ingrédients simples et authentiques. Toutes nos pizzas, avec les prix, sont sur notre carte en ligne.",
      "pz.q3": "Quand peut-on manger une pizza ?",
      "pz.a3": "Tous les jours, midi et soir. Le samedi et le dimanche, seulement le soir.",
      "pz.q4": "Peut-on organiser une soirée pizza ?",
      "pz.a4": "Bien sûr ! Nous organisons des soirées pizza pour anniversaires, 18 ans et groupes d’amis, avec notre pizza romaine au feu de bois et nos supplì maison. Écrivez-nous sur WhatsApp ou appelez le +39 06 907 5123 pour l’organiser.",
      "pz.q5": "Êtes-vous ouverts le lundi ?",
      "pz.a5": "Le lundi, nous sommes ouverts le midi, de 12h00 à 15h30. Du mardi au dimanche, midi (12h00–15h30) et soir (19h00–23h00).",
      "pz.q6": "Peut-on réserver une table pour une pizza ?",
      "pz.a6": "Oui, avec le formulaire du site, par téléphone ou sur WhatsApp. Pour les groupes de plus de 8 personnes, mieux vaut appeler.",
      "pz.cta": "Envie d’une pizza ?",
      "pz.ctap": "Appelez-nous pour emporter ou réservez une table : le four est allumé.",
      "ev.lead": "Mariages, communions, anniversaires, 18 ans, soirées pizza et dîners d’entreprise : nous organisons toutes sortes de fêtes. Nous choisissons le menu avec vous.",
      "ev.ask": "Renseignez-vous sur WhatsApp",
      "ev.h2": "Votre fête, on s’en occupe",
      "ev.p": "Un anniversaire, une cérémonie, une communion, des 18 ans ou un événement d’entreprise : fêtez votre journée avec nous. Depuis plus de 50 ans, nous nous occupons de tout, du menu à la décoration : vous n’avez plus qu’à profiter de la fête.",
      "ev.pt1": "Menus sur mesure : entrées, pâtes romaines, grillades, poisson ou soirées pizza",
      "ev.pt2": "Une salle privée rien que pour votre événement, avec musique, DJ et décoration si vous le souhaitez",
      "ev.pt3": "Mariages, communions, confirmations, baptêmes, anniversaires, 18 ans, remises de diplôme et anniversaires de mariage",
      "ev.pt4": "Dîners d’entreprise et déjeuners d’affaires, en semaine aussi",
      "ev.gal": "Nos fêtes",
      "ev.how": "Comment l’organiser",
      "ev.howp": "Écrivez-nous sur WhatsApp ou appelez-nous avec la date, le nombre de personnes et le type de fête : nous vous proposons un menu et nous le finalisons ensemble.",
      "ev.near": "À côté du centre d’entraînement de la Lazio, facile d’accès, juste sur la route principale de la zone industrielle de Formello.",
      "ev.q1": "Faites-vous des menus personnalisés pour les fêtes ?",
      "ev.a1": "Oui, nous choisissons le menu avec vous selon le type de fête, le nombre de personnes et votre budget : entrées, pâtes romaines, grillades, poisson ou pizza.",
      "ev.q2": "Quelles fêtes organisez-vous ?",
      "ev.a2": "De tout : mariages, communions, confirmations, baptêmes, anniversaires, 18 ans, remises de diplôme, anniversaires de mariage, soirées pizza et dîners d’entreprise. Depuis plus de 50 ans.",
      "ev.a3": "Bien sûr ! Nous organisons des soirées pizza pour anniversaires, 18 ans et groupes d’amis, avec notre pizza romaine au feu de bois et nos supplì maison. La pizza est servie tous les jours midi et soir ; le samedi et le dimanche, seulement le soir.",
      "ev.q4": "Avez-vous une salle privée pour les fêtes ?",
      "ev.a4": "Oui, votre événement peut avoir une salle rien que pour lui, avec musique, DJ et décoration si vous le souhaitez.",
      "ev.q5": "Peut-on faire la fête en plein air ?",
      "ev.a5": "À la belle saison, oui, dans notre jardin. En hiver, vous pouvez choisir la salle selon le nombre de personnes.",
      "ev.q6": "Organisez-vous des dîners d’entreprise ?",
      "ev.a6": "Oui, dîners d’entreprise et déjeuners d’affaires, en semaine aussi. Écrivez-nous pour composer le menu ensemble.",
      "ev.q7": "Comment réserver une fête ?",
      "ev.a7": "Écrivez-nous sur WhatsApp ou appelez le +39 06 907 5123 en indiquant la date, le nombre de personnes et le type d’événement. Pour les groupes de plus de 8 personnes, mieux vaut toujours en parler au téléphone.",
      "ev.cta": "Une fête à organiser ?",
      "ev.ctap": "Dites-nous ce que vous avez en tête : date, invités et occasion. Nous nous occupons du reste.",
      "pz.doc": "Pizzeria à Formello · Pizza au feu de bois, aussi à emporter | Prato Roseto",
      "ev.doc": "Fêtes et événements à Formello · Mariages, communions, 18 ans, soirées pizza | Prato Roseto",
      'about.events.page': 'Fêtes et événements (page en italien)', 'hero.f3': 'Et un comptoir de plats chauds du lundi au vendredi',
      'hero.alt': 'L’enseigne de Prato Roseto : une rose blanche sur fond ocre',

      'book.h2': 'Réserver une table', 'book.lead': 'Choisissez le jour et l’heure : nous vous rappelons pour confirmer. Au-delà de 8 personnes, appelez-nous.',
      'f.name': 'Nom et prénom *', 'f.phone': 'Téléphone *', 'f.date': 'Date *', 'f.time': 'Heure *', 'f.people': 'Nombre de personnes *',
      'f.notes': 'Remarques (allergies, chaise haute, occasion spéciale)', 'f.submit': 'Envoyer la réservation',
      'f.p1': '1 personne', 'f.p2': '2 personnes', 'f.p3': '3 personnes', 'f.p4': '4 personnes', 'f.p5': '5 personnes', 'f.p6': '6 personnes', 'f.p7': '7 personnes', 'f.p8': '8 personnes', 'f.p9': 'Plus de 8 personnes',
      'book.talk': 'Vous préférez nous parler ?', 'hours.title': 'Horaires', 'day.mon': 'Lundi', 'day.tuesun': 'Mardi–dimanche',

      'food.h2': 'Ce que nous cuisinons', 'food.all': 'Toute la carte',
      'pizza.tag': 'Pizzeria', 'pizza.h3': 'La pizza du four à bois',
      'pizza.p': 'Plus de vingt pizzas, de la margherita à la Tartufona avec mozzarella de bufflonne et saucisse. Toutes aussi à emporter : appelez, commandez et passez la prendre.',
      'pizza.link': 'Les pizzas à la carte', 'pizza.alt': 'Une pizza aux anchois et tomates cerises rouges et jaunes, tout juste sortie du four',
      'grill.tag': 'Braise', 'grill.h3': 'La viande à la braise', 'grill.p': 'Steak de bœuf, tagliata, longe de veau, côte de porc et saucisses : tout est cuit sur la braise au feu de bois.', 'grill.link': 'Les plats à la carte', 'grill.video': 'Le feu de bois sous le gril',
      'video.pause': 'Mettre la vidéo en pause', 'video.play': 'Lire la vidéo',
      'lunch.tag': 'Lundi–vendredi', 'lunch.h3': 'Le déjeuner du midi',
      'lunch.p': 'Du lundi au vendredi à midi, un self-service pour ceux qui travaillent dans la zone industrielle : on choisit, on mange bien et on repart au travail à l’heure.',
      'lunch.link': 'Horaires et adresse', 'lunch.alt': 'Des plats sur la table : poulpe, poisson grillé et pommes de terre',
      'quote.carbonara': 'Mezze maniche à la carbonara avec guanciale croustillant', 'quote.cacio': 'Tonnarelli cacio e pepe dans une assiette blanche',
      'gal.h2': 'De la cuisine et de la salle', 'gal.link': 'Plus de photos sur Instagram', 'gal.video': 'Les pâtes mélangées à la poêle avant le service',
      'gal.1': 'Côtelettes d’agneau sur le gril', 'gal.2': 'Une pizza servie au jardin, le soir, sous les lumières', 'gal.3': 'Un dessert à la cuillère aux fruits rouges', 'gal.4': 'Une assiette de cacio e pepe servie en salle', 'gal.5': 'Pizza aux anchois et tomates cerises',
      'gal.6': 'Une pizza aux anchois et tomates cerises rouges et jaunes, tout juste sortie du four', 'gal.7': 'Des plats sur la table : poulpe, poisson grillé et pommes de terre', 'gal.8': 'Mezze maniche à la carbonara avec guanciale croustillant', 'gal.9': 'Poulet à la braise avec salade, devant le feu', 'gal.sala': 'La salle avec la cheminée et les tables dressées', 'gal.pause': 'Arrêter le défilement automatique', 'gal.play': 'Lancer le défilement automatique', 'rev.h2': 'Ce que disent nos clients', 'rev.link': 'Tous les avis sur Google', 'rev.p': 'Lisez les avis de nos clients sur Google et, si vous êtes venus chez nous, laissez-en un vous aussi.', 'rev.btn': 'Lire les avis', 'gal.prev': 'Photos précédentes', 'gal.next': 'Photos suivantes', 'gal.track': 'Photos du restaurant',

      'quote': 'Carbonara, amatriciana, gricia et cacio e pepe. Les quatre classiques romains, faits comme à Rome.',

      'about.h2': 'Une famille, depuis 1975',
      'about.p1': 'Nous avons ouvert en 1975 via Santa Cornelia, où nous sommes toujours. En cuisine et en salle, c’est notre famille, aujourd’hui à la troisième génération.',
      'about.p2': 'Le dimanche, ce sont les longs déjeuners en famille, le samedi soir les grandes tablées entre amis, la semaine ceux qui travaillent à côté. Tout le monde a droit à la même cuisine.',
      'about.events': 'Fêtes et événements : mariages, communions, anniversaires, 18 ans, soirées pizza et dîners d’entreprise. Nous choisissons le menu avec vous.',
      'about.events.link': 'Écrivez-nous sur WhatsApp',
      'about.room.alt': 'Une longue tablée dressée dans la salle du restaurant',
      'about.dish.alt': 'Une pizza tout juste servie en salle',

      'where.h2': 'Nous trouver', 'where.how': 'Comment venir',
      'where.how.p': 'À côté du centre sportif de la S.S. Lazio, sur la route de la zone industrielle de Formello.',
      'where.hours': 'Horaires', 'where.contacts': 'Contacts', 'where.map': 'Plan : Via Santa Cornelia 10, Formello',

      'foot.tag': 'Cuisine romaine et pizza au feu de bois à Formello, depuis 1975.', 'foot.visit': 'Venir', 'foot.pages': 'Pages',
      'foot.menu': 'La carte', 'foot.book': 'Réserver une table', 'foot.pizza': 'Pizzeria à Formello (IT)', 'foot.events': 'Fêtes et événements (IT)', 'foot.credits': 'Photos provisoires :',
      'bar.call': 'Appeler', 'bar.menu': 'Voir la carte', 'bar.label': 'Actions rapides',

      'js.selectTime': 'Choisissez une heure', 'js.noTime': 'Aucun horaire disponible', 'js.mondayLunch': 'Le lundi, nous sommes ouverts seulement le midi',
      'js.sending': 'Envoi en cours…', 'js.badPhone': 'Saisissez un numéro de téléphone valide (9 à 13 chiffres)', 'js.noDate': 'Choisissez une date pour la réservation', 'js.noTimeSel': 'Choisissez une heure pour la réservation',
      'js.success': 'Votre réservation a été envoyée. Nous vous appelons bientôt pour confirmer.',
      'js.error': 'Un problème est survenu pendant l’envoi. Réessayez plus tard ou appelez-nous.',

      'menu.title': 'La carte', 'menu.lead': 'Découvrez les saveurs authentiques de la tradition italienne, préparées avec des ingrédients frais et de qualité.', 'menu.doc': 'La carte · Ristorante Prato Roseto, Formello', 'nav.home': 'Accueil', 'menuend.h2': 'Vous avez faim ?', 'menuend.p': 'Réservez une table, ou appelez-nous pour une pizza à emporter.', 'menu.qr': 'Scannez pour ouvrir la carte sur votre téléphone', 'menu.photo': 'Voir la photo', 'menu.close': 'Fermer', 'menu.qr.alt': 'Code QR pour ouvrir cette carte sur votre téléphone',
      'menu.back': 'Retour à l’accueil', 'menu.cats': 'Sections de la carte', 'menu.loading': 'Chargement de la carte…',
      'menu.error': 'Impossible de charger la carte pour le moment. Réessayez dans un instant ou appelez-nous.',
      'menu.empty': 'Aucun plat dans cette section pour le moment.',
      'menu.book': 'Réserver une table'
    }
  };

  // Testi italiani usati solo dagli script (quelli delle pagine sono gia' nell'HTML)
  var IT_JS = {
    'js.selectTime': 'Seleziona orario', 'js.noTime': 'Nessun orario disponibile', 'js.mondayLunch': 'Il lunedì siamo aperti solo a pranzo',
    'js.sending': 'Invio in corso…',
    'js.success': 'La prenotazione è stata inviata. Ti chiamiamo a breve per confermare.',
    'js.error': 'Qualcosa è andato storto durante l’invio. Riprova più tardi o chiamaci.',
    'nav.open': 'Apri il menu', 'nav.close': 'Chiudi il menu', 'gal.pause': 'Ferma lo scorrimento automatico', 'gal.play': 'Fai scorrere le foto da sole', 'video.pause': 'Metti in pausa il video', 'video.play': 'Fai partire il video',
    'menu.loading': 'Carico il menu…', 'menu.error': 'Non riusciamo a caricare il menu in questo momento. Riprova tra poco o chiamaci.',
    'menu.empty': 'Al momento non ci sono piatti in questa sezione.'
  };

  var original = new WeakMap(); // testo italiano originale di ogni elemento
  var ATTRS = [['data-i18n-alt', 'alt'], ['data-i18n-aria', 'aria-label'], ['data-i18n-title', 'title']];

  function pick() {
    var q = new URLSearchParams(location.search).get('lang');
    if (q && LANGS.indexOf(q) !== -1) return q;
    try { var s = localStorage.getItem('pr-lang'); if (s && LANGS.indexOf(s) !== -1) return s; } catch (e) {}
    return 'it';
  }

  var current = pick();

  function t(key, fallback) {
    if (current !== 'it' && T[current] && T[current][key]) return T[current][key];
    if (IT_JS[key]) return IT_JS[key];
    return fallback !== undefined ? fallback : key;
  }

  function apply(root) {
    root = root || document;
    root.querySelectorAll('[data-i18n]').forEach(function (el) {
      if (!original.has(el)) original.set(el, { text: el.textContent });
      var key = el.getAttribute('data-i18n');
      el.textContent = current === 'it' ? original.get(el).text : (T[current][key] || original.get(el).text);
    });
    ATTRS.forEach(function (pair) {
      root.querySelectorAll('[' + pair[0] + ']').forEach(function (el) {
        var store = original.get(el) || {};
        if (!(pair[1] in store)) { store[pair[1]] = el.getAttribute(pair[1]) || ''; original.set(el, store); }
        var key = el.getAttribute(pair[0]);
        el.setAttribute(pair[1], current === 'it' ? store[pair[1]] : (T[current][key] || store[pair[1]]));
      });
    });
    var title = document.querySelector('title[data-i18n-doc]');
    if (title) {
      if (!original.has(title)) original.set(title, { text: title.textContent });
      document.title = current === 'it' ? original.get(title).text : (T[current][title.getAttribute('data-i18n-doc')] || original.get(title).text);
    }
    document.documentElement.lang = current;
    document.querySelectorAll('.lang-switch button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === current));
    });
  }

  function set(lang) {
    if (LANGS.indexOf(lang) === -1 || lang === current) return;
    current = lang;
    try { localStorage.setItem('pr-lang', lang); } catch (e) {}
    // se l'indirizzo dice gia' la lingua (?lang=en), lo si aggiorna: ricaricando resta quella scelta
    try {
      var u = new URL(location.href);
      if (u.searchParams.has('lang')) {
        if (lang === 'it') u.searchParams.delete('lang'); else u.searchParams.set('lang', lang);
        history.replaceState(history.state, '', u.pathname + u.search + u.hash);
      }
    } catch (e) {}
    apply();
    document.dispatchEvent(new CustomEvent('langchange', { detail: { lang: lang } }));
  }

  window.PR_I18N = { t: t, set: set, apply: apply, get lang() { return current; } };

  document.addEventListener('click', function (e) {
    var b = e.target.closest('.lang-switch button[data-lang]');
    if (b) set(b.getAttribute('data-lang'));
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { apply(); });
  } else {
    apply();
  }
})();
