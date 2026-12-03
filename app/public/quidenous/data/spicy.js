/* Qui de nous +18 et Action ou Vérité +18.
   Chargé après questions.js et packs.js. Réservé aux majeurs consentants.
   Tu peux ajouter des lignes : le jeu ne rejoue une question qu’une fois la banque épuisée.
   Formats :
   - prefer : "Option A|Option B" ou "Phrase|Option A|Option B"
   - roast / defoule : "Thème|Phrase avec {nom} si tu vises quelqu’un"
   - punch : phrase avec {nom}
   - dare duo : {duo:true} et {part} = l’autre joueur (il doit accepter) */
const SPICY_VOTE = [
  "Qui est le plus chaud dans cette pièce ?","Qui embrasse le mieux, selon les rumeurs ?","Qui aurait le plus de succès sur une appli de cul ?",
  "Qui finit le plus souvent dans le lit de quelqu’un rencontré le soir même ?","Qui est le plus bruyant au lit ?","Qui est le plus silencieux au lit, et c’est suspect ?",
  "Qui enverrait un nude le plus vite ?","Qui a le plus beau cul ?","Qui a le plus beau décolleté, ou le plus beau torse ?",
  "Qui serait le plus doué avec sa langue ?","Qui tiendrait le moins longtemps ?","Qui tiendrait le plus longtemps, au point d’en devenir un problème ?",
  "Qui a le plus de sex-appeal sans le savoir ?","Qui drague le plus mal ?","Qui drague le mieux en trois messages ?",
  "Qui a déjà couché avec quelqu’un de ce groupe, ou en a eu très envie ?","Qui serait le meilleur plan d’un soir ?","Qui serait le pire plan d’un soir ?",
  "Qui simulerait le mieux ?","Qui jouirait le plus fort ?","Qui a les pensées les plus sales ?",
  "Qui oserait un plan à trois en premier ?","Qui refuserait un plan à trois par timidité, pas par principe ?",
  "Qui a le plus de chances d’avoir un sextoy dans sa table de nuit ?","Qui regarderait du porno avec le son trop fort ?",
  "Qui serait le plus tactile après deux verres ?","Qui rougit dès qu’on parle de sexe ?","Qui en parle le plus librement ?",
  "Qui a le plus mauvais timing pour envoyer un message coquin ?","Qui ghosterait quelqu’un après une nuit ?",
  "Qui recoucherait avec son ex ce soir si il ou elle écrivait ?","Qui est le plus jaloux dès qu’on parle à quelqu’un d’autre ?",
  "Qui serait le plus à l’aise dans un club échangiste ?","Qui aurait la démarche la plus sexuelle en sortant de cette pièce ?",
  "Qui ferait le premier pas là, maintenant, si le jeu l’exigeait ?","Qui a le plus de chances d’avoir menti sur son nombre de partenaires ?"
];
const SPICY_ANEC = [
  "La fois où tu as joui (ou failli) au pire moment","Un nude envoyé à la mauvaise personne","Une marche de la honte dont tu te souviens encore du trajet",
  "Le pire râteau de ta vie, version précise","Une fois où tu as dit le mauvais prénom au lit","Le lieu le plus absurde où tu as baisé ou failli le faire",
  "Un sexto que tu relis encore en grimaçant","Une fois où tu t’es fait surprendre en pleine action","Ton plan drague le plus pathétique qui a quand même marché",
  "Une nuit où l’alcool a décidé à ta place","Un fantasme que tu as osé demander et la réaction en face","La fois où le préservatif, le lit ou le timing a tout gâché",
  "Un crush interdit que tu as nourri trop longtemps","La conversation la plus sexuelle que tu aies eue dans un endroit très sage",
  "Une fois où tu as simulé, et pourquoi","Le message de ton ex que tu n’aurais jamais dû rouvrir","Une douche à deux qui a dérapé, ou pas assez",
  "La fois où tu as été beaucoup trop honnête sur ce que tu aimes au lit","Un jouet, une tenue ou une idée que tu as testés et que tu ne referas plus",
  "Le baiser qui a tout déclenché","Une fois où tu as dragué quelqu’un déjà en couple","Ton réveil le plus gênant à côté de quelqu’un"
];
const SPICY_YESNO = [
  "Tu as déjà envoyé un nude ?","Tu as déjà envoyé un nude à la mauvaise personne ?","Tu as déjà couché le premier soir ?",
  "Tu as déjà simulé ?","Tu as déjà dit le mauvais prénom au lit ?","Tu as déjà fantasmé sur quelqu’un ici ?",
  "Tu as déjà embrassé quelqu’un de ce groupe ?","Tu as déjà eu un crush sur l’ex d’un ami ?","Tu as déjà recouché avec un ex en te jurant que c’était la dernière ?",
  "Tu as déjà fait l’amour dans une voiture ?","Tu as déjà fait l’amour dans un lieu où vous pouviez vous faire choper ?",
  "Tu as déjà eu un plan à trois ?","Tu as déjà été tenté(e) par un plan à trois ?","Tu as déjà utilisé un sextoy ?",
  "Tu as déjà regardé du porno avec quelqu’un ?","Tu as déjà menti sur ton nombre de partenaires ?","Tu as déjà ghosté quelqu’un après une nuit ?",
  "Tu as déjà été ghosté(e) après une nuit ?","Tu as déjà fait un sexto au travail ou en cours ?","Tu as déjà dragué par ennui ?",
  "Tu as déjà embrassé quelqu’un juste pour rendre quelqu’un d’autre jaloux ?","Tu as déjà eu un ami avec avantages ?",
  "Tu as déjà joui en pensant à quelqu’un que tu ne devrais pas ?","Tu as déjà fait semblant d’aimer une pratique au lit ?",
  "Tu as déjà filmé ou été filmé(e) pendant l’acte ?","Tu as déjà demandé plus salement que ce que l’autre attendait ?",
  "Tu as déjà eu un rêve érotique avec quelqu’un de cette pièce ?","Tu as déjà couché avec quelqu’un dont tu ne connaissais pas le prénom ?",
  "Tu as déjà annulé un date parce que la personne était moins belle qu’en photo ?","Tu as déjà continué à parler à un ex en cachette ?",
  "Tu as déjà été bruyant(e) au point que les voisins le sachent ?","Tu as déjà fait l’amour sans capote en te disant « juste cette fois » ?",
  "Tu as déjà eu envie de quelqu’un dans cette pièce ce soir ?","Tu as déjà menti en disant que tu étais « pas du genre plan cul » ?"
];
const SPICY_CONF = [
  "Tu as déjà couché avec quelqu’un que tu ne respectais pas le lendemain ?","Tu as déjà trompé, ou laissé quelqu’un te tromper avec toi ?",
  "Tu as déjà joui en pensant à une autre personne que celle qui était là ?","Tu as déjà supplié au lit, pour de vrai ?",
  "Tu as déjà eu honte de ce qui t’excite ?","Tu as déjà gardé un vêtement ou une odeur de quelqu’un trop longtemps ?",
  "Tu as déjà stalké le sexe d’un ex via les réseaux après la rupture ?","Tu as déjà envoyé un vocal gémissant, même pour rire ?",
  "Tu as déjà couché pour te venger ?","Tu as déjà fait semblant d’avoir déjà fait quelque chose au lit ?",
  "Tu as déjà eu un rapport que tu n’as jamais raconté à personne ici ?","Tu as déjà été attaché(e), ou attaché quelqu’un ?",
  "Tu as déjà eu mal et continué sans le dire ?","Tu as déjà joui trop vite et inventé une excuse ?",
  "Tu as déjà recouché avec quelqu’un juste parce que c’était facile ?","Tu as déjà dit « je t’aime » pour obtenir du sexe, ou l’inverse ?",
  "Tu as déjà été surpris(e) par un membre de ta famille dans un moment intime ?","Tu as déjà payé, ou été payé(e), pour quelque chose de sexuel ?",
  "Tu as déjà eu un fantasme sur un inconnu dans les transports et l’as suivi des yeux trop longtemps ?",
  "Tu as déjà regretté un oui ?","Tu as déjà regretté un non ?","Tu as déjà menti sur ce que tu avais fait au lit pour avoir l’air plus à l’aise ?"
];
const SPICY_FRIEND = [
  "Sa position préférée","Le truc qui le ou la fait craquer à coup sûr","Son plus gros fantasme avouable",
  "L’endroit où il ou elle aimerait être embrassé(e) en premier","Son red flag au lit","Son green flag au lit",
  "Ce qu’il ou elle regarde en premier chez quelqu’un","Nude : lumière allumée ou éteinte ?","Plutôt dominant(e) ou plus suiveur(se) ?",
  "Le prénom qu’il ou elle a déjà crié, ou failli","Son lieu de sexe le plus fou","Le sextoy qu’il ou elle possède ou voudrait",
  "Sa durée idéale, vraiment","Le compliment coquin qui marcherait sur lui ou elle","Son type physique précis, pas le type « sympa »",
  "La pratique qu’il ou elle ne testera jamais","La pratique qu’il ou elle fait semblant de ne pas vouloir tester",
  "Son pire râteau","La chanson qui le ou la mettrait dans l’ambiance","Ce qu’il ou elle fait quand il ou elle est seul(e) et excité(e)",
  "Son application de cul, s’il y en a une","Le message qu’il ou elle enverrait à 2 h à un ex","Sa plus grosse insécurité nue","Le fantasme de vacances"
];
const SPICY_PUNCH = [
  "Au lit, {nom} est du genre à…","Le sexe de {nom}, c’est surtout…","{nom} jouit quand…",
  "Le nude de {nom} est célèbre parce que…","Si {nom} écrivait un sexto, ça commencerait par…","La phrase que {nom} dit juste avant de jouir : …",
  "Le fantasme secret de {nom}, c’est…","{nom} serait insupportable au lit parce que…","La position signature de {nom} s’appelle…",
  "Après l’orgasme, {nom}…","{nom} drague en disant… et ça ne devrait pas marcher.","Le jouet préféré de {nom} est en réalité…",
  "Si {nom} devait tenir un journal de cul, la dernière entrée serait…","{nom} simule dès que…","Le surnom de {nom} au lit, c’est…",
  "La meilleure qualité de {nom} sous la couette : …","Le truc que {nom} demande toujours mais n’assume pas : …",
  "{nom} en plan d’un soir, le lendemain matin : …","La recherche porno de {nom} la plus précise : …","{nom} embrasse comme…",
  "Pour exciter {nom}, il suffit de…","{nom} a un jour essayé… et on en parle encore.","Le préservatif de {nom} est…","{nom} serait du genre à noter ses partenaires sur 10 parce que…"
];
const SPICY_DEFOULE = [
  "🛏️ Au lit|La chose la plus honnête que je puisse dire sur ma vie sexuelle : …",
  "🛏️ Au lit|Je simule quand…","🛏️ Au lit|Mon fantasme le plus gênant à dire à voix haute : …",
  "📱 Preuves|Le dernier message que je ne montrerais jamais ici : …",
  "📱 Preuves|Si on ouvrait ma galerie « récemment supprimées », on verrait…",
  "🍷 Soirée|La pire décision sexuelle que j’aie prise après trois verres : …",
  "🍷 Soirée|La personne à qui je pourrais écrire ce soir, et le message : …",
  "🔥 Roast coquin|Au lit, {nom} est le genre de problème que…",
  "🔥 Roast coquin|Le bruit que fait {nom} quand c’est bon, d’après mon imagination : …",
  "🔥 Roast coquin|{nom} se croit bon(ne) en… alors que…",
  "😈 Inavoué|Je n’ai jamais avoué ici que j’aime…","😈 Inavoué|Si j’étais invisible ce soir, je…",
  "😬 Honte|Ma marche de la honte la plus précise : …","😬 Honte|Le détail qui a tué l’ambiance au lit : …",
  "💦 Trop vrai|Ce que je veux qu’on me fasse là, maintenant, sans oser le demander : …",
  "💦 Trop vrai|La pratique que je juge en public et que j’adore en privé : …",
  "🧨 Groupe|La personne ici avec qui l’alchimie serait un problème : …",
  "🧨 Groupe|Si je devais embrasser quelqu’un ici avant minuit, ce serait… parce que…",
  "🛏️ Au lit|Mon cri d’orgasme ressemble à…","😈 Inavoué|Le truc sale que j’ai déjà googlé : …"
];
const SPICY_ROAST = [
  "🛏️ Performance|{nom} au lit, le vrai bilan…","🛏️ Performance|Pourquoi {nom} tiendrait douze secondes…",
  "🛏️ Performance|Le bruit de {nom} que les voisins connaissent déjà…","💋 Drague|La technique de drague de {nom} qui fait fuir…",
  "💋 Drague|Le sexto de {nom} qu’on peut réciter…","📱 Galerie|Ce que {nom} cache dans le dossier « divers »…",
  "📱 Galerie|Le nude de {nom} est un problème parce que…","💔 Ex|Pourquoi les ex de {nom} ont un groupe de parole…",
  "💔 Ex|Le red flag de {nom} dès le premier verre…","🔥 Ego|Le truc que {nom} croit maîtriser au lit…",
  "🔥 Ego|Pourquoi {nom} simulerait par politesse…","👀 Regard|{nom} mate trop quand…",
  "👀 Regard|La personne ici que {nom} fait semblant de ne pas vouloir…","🍷 Soirée|{nom} après trois verres devient…",
  "😈 Bouche|La spécialité de {nom}, et pourquoi c’est une rumeur…","😈 Bouche|{nom} embrasse comme…",
  "🧨 Vérité|{nom} serait un plan cul inoubliable pour la mauvaise raison…","🧨 Vérité|Ce que {nom} demande puis regrette…"
];
const SPICY_DEFIS = [
  "décris comment cette personne embrasse, sans prénom","décris son sex-appeal en trois détails concrets","décris ce qu’elle ferait au lit d’après son attitude ce soir",
  "décris sa façon de draguer","décris le bruit qu’elle ferait en jouissant, avec des mots","décris son corps comme une carte : où tu poserais la bouche en premier",
  "décris-la comme un cocktail beaucoup trop fort","décris son pire défaut au lit avec tendresse","décris la tenue dans laquelle elle serait indécente",
  "décris son énergie sexuelle en une métaphore","décris ce que tu lui ferais si vous aviez vingt minutes et une porte",
  "décris son regard quand elle a envie","trois mots sales, pas un de plus","décris-la comme le titre d’un film pour adultes",
  "décris sa bouche uniquement","décris comment elle dirait non, et comment elle dirait encore",
  "décris le message qu’elle enverrait à 2 h","décris sa démarche quand elle sait qu’on la regarde"
];
const SPICY_PREFER = [
  "Un baiser dans le cou maintenant|Un sexto très précis cette nuit",
  "Faire l’amour lumière allumée|Faire l’amour dans le noir total",
  "Une nuit avec la personne la plus belle ici|Une nuit avec la personne la plus drôle ici",
  "Recevoir|Donner","Dominer un peu|Se laisser faire","Parler très sale|Ne presque rien dire",
  "Un plan d’un soir inoubliable|Un crush de trois mois sans se toucher",
  "Se faire mordre|Mordre","Embrasser quelqu’un ici|Avouer qui tu embrasserais",
  "Sexe lent pendant une heure|Sexe urgent contre un mur",
  "Montrer un nude au groupe|Lire ton dernier sexto à voix haute",
  "Se faire attacher les poignets|Attacher les poignets de l’autre",
  "Jouir trop vite|Faire durer jusqu’à en trembler",
  "Un inconnu très beau|Un ami dont tu connais déjà l’odeur",
  "Regarder l’autre se toucher|Être regardé(e)","Dans la voiture|Dans la douche",
  "Un seul orgasme énorme|Trois plus petits","Dire exactement ce que tu veux|Deviner ce que l’autre veut",
  "Garder un secret sexuel du groupe|Tout balancer maintenant",
  "Une claque sur les fesses|Une main dans les cheveux","Envoyer un vocal qui gémit|Envoyer une photo",
  "Recoucher avec ton meilleur ex|Ne plus jamais y retoucher, même très ivre",
  "Être bruyant(e)|Devoir rester silencieux(se)","Un plan à trois avec des inconnus|Un plan à trois avec quelqu’un ici",
  "Te faire réveiller avec la bouche|Réveiller l’autre avec la bouche",
  "Une vérité très sale sur toi|Un gage physique tout de suite",
  "Le danger de se faire choper|Le confort d’un lit immense",
  "Chuchoter un fantasme à l’oreille de quelqu’un ici|L’écrire et le faire lire au groupe"
];
const SPICY_NEVER = [
  "couché le premier soir","envoyé un nude","reçu un nude que j’ai gardé",
  "fait l’amour dans un lieu public ou presque","eu un plan à trois","demandé un plan à trois",
  "utilisé un sextoy avec quelqu’un","utilisé un sextoy seul(e) en pensant à quelqu’un que je connais",
  "simulé un orgasme","dit le mauvais prénom","fantasmé sur quelqu’un de cette pièce",
  "embrassé deux personnes dans la même soirée","couché avec un ex en sachant que c’était une erreur avant même de commencer",
  "été attaché(e)","attaché quelqu’un","demandé qu’on me tire les cheveux","demandé une claque",
  "filé un cunnilingus ou une fellation dans une voiture","joui dans la bouche de quelqu’un, ou laissé quelqu’un le faire",
  "regardé du porno avec un partenaire","montré mon historique à quelqu’un",
  "eu un sexfriend pendant plus d’un mois","couché avec quelqu’un de beaucoup plus âgé",
  "couché avec quelqu’un de beaucoup plus jeune, majeur évidemment","dragué quelqu’un en couple",
  "été le secret de quelqu’un","m’être fait prendre en photo nu(e)","avoir filmé un moment intime",
  "avoir supplié","avoir joui en moins d’une minute","avoir fait semblant d’en vouloir encore alors que j’étais déjà ailleurs",
  "avoir eu un orgasme rien qu’avec des mots","avoir écrit un fantasme noir sur blanc"
];
const SPICY_FANTASY = [
  "Le fantasme précis que tu n’as jamais osé demander","Une scène à trois, raconte qui fait quoi, sans te trahir",
  "L’endroit public où tu aimerais qu’on te touche sans que ce soit évident","Ce que tu voudrais qu’on te murmure à l’oreille",
  "Ta version très sale d’un dimanche matin","Le rôle que tu joues dans ta tête quand tu te touches",
  "Un pouvoir : toute personne que tu embrasses a envie de toi pendant une heure. Tu fais quoi ce soir ?",
  "Décris le sexe parfait avec quelqu’un de cette pièce sans dire qui","La tenue, la lumière, la première main",
  "Ce qu’on te fait si tu abandonnes le contrôle pendant dix minutes","Un interdit qui t’excite justement parce que c’est limite",
  "La phrase exacte que tu aimerais entendre juste avant de jouir","Ton fantasme d’hôtel, clé sur la porte",
  "Si tu pouvais revivre une seule nuit, laquelle, et qu’est-ce que tu changes ?","Le truc que tu as vu dans un film ou une vidéo et que tu veux tester",
  "Deux bouches, une sur toi : où ?","Te faire désirer très longtemps, ou être pris(e) tout de suite : raconte la version qui t’excite",
  "Un message vocal de trente secondes que tu enverrais à la personne qui te plaît ici","La chose la plus possessive que tu aimerais entendre",
  "Décris ton corps par les endroits où tu aimes être touché(e), dans l’ordre"
];
const SPICY_HOW = {
  poll:"15 secondes. Tu votes pour quelqu’un de la pièce. Le plus nommé marque autant de points que de votes. On assume.",
  vote:"Écris un prénom et pourquoi, version adulte. Ensuite on lit chaque texte et on devine l’auteur.",
  fantasy:"Tout le monde écrit un fantasme anonyme. On les lit un par un : devine qui a osé ça.",
  anecdote:"Anecdote vraie, assez précise pour qu’on rougisse. On devine l’auteur ensuite.",
  description:"On décrit une personne de la pièce sans la nommer, version corps et désir. Puis on devine qui a écrit.",
  friend:"Une personne est visée. Vous devinez son préféré coquin. C’est elle qui valide.",
  punch:"On complète une phrase très sale sur quelqu’un. Cette personne choisit la meilleure : +2 à l’auteur.",
  defoule:"Phrases anonymes, humour cru entre adultes. On vote la meilleure. +1 par vote, +2 pour la gagnante.",
  roast:"On pique, version cul et ego, jamais le physique cruel, les origines ou la santé. La personne visée note et devine les auteurs.",
  yesno:"Oui ou non, en secret. À la fin, prénoms et réponses s’affichent. Pas de point : juste la vérité.",
  confession:"Si tu réponds oui, tu racontes. Tout sera révélé ensemble.",
  prefer:"Deux options. La minorité, les audacieux, marque +2. Égalité : +1 chacun.",
  never:"Je n’ai jamais… Avouer rapporte +1. Si tu es le ou la seul(e), +3.",
  photo:"Photo validée par la personne : à qui est-elle ? +1 par bonne réponse."
};

const PACKS_18 = {
  desir:{ico:"🔥", name:"Désir", desc:"Fantasmes, tension, premiers gestes",
    vote:["Qui met le plus de tension dans une pièce sans rien faire ?","Qui aurait le fantasme le plus précis ?","Qui craque le plus vite si on lui murmure à l’oreille ?"],
    anec:["Un fantasme que tu as réalisé et qui t’a surpris(e)","Une fois où le désir a été plus fort que le bon sens"],
    yesno:["Tu as déjà eu envie de quelqu’un au point de ne plus suivre la conversation ?","Tu as déjà fantasmé sur quelqu’un pendant un dîner très sage ?"],
    conf:["Tu as déjà joui en pensant à quelqu’un assis dans la même pièce ?"],
    friend:["Ce qui l’excite sans qu’on s’y attende","Son fantasme de vestiaire"],
    punch:["{nom} devient dangereux(se) dès qu’on…","Le fantasme de {nom} commence toujours par…"],
    roast:["🔥 Désir|Le truc qui trahit que {nom} a envie…","🔥 Désir|{nom} te regarde comme si…"],
    prefer:["Se faire désirer une semaine|Être plaqué(e) contre un mur ce soir","Un regard|Une main sous la table"],
    never:["bandé ou mouillé(e) dans un moment vraiment inapproprié","fantasmé sur la voix de quelqu’un"],
    fantasy:["Raconte le trajet d’une main, depuis le genou jusqu’où tu décides d’arrêter","Le fantasme qui commence par un seul mot"]
  },
  lit:{ico:"🛏️", name:"Au lit", desc:"Orgasmes, positions, mauvaises habitudes",
    vote:["Qui est le plus égoïste au lit ?","Qui est le plus attentionné au lit ?","Qui a le plus de chances de s’endormir juste après ?"],
    anec:["Un orgasme mémorable, le contexte tient en quatre lignes","Une position que tu ne retenteras plus, et pourquoi"],
    yesno:["Tu as déjà joui en même temps que l’autre, pour de vrai ?","Tu as déjà fait semblant pour que ça se termine ?"],
    conf:["Tu as déjà été déçu(e) au point de te finir seul(e) après ?"],
    friend:["Sa position qui marche à tous les coups","Le truc qu’il ou elle déteste qu’on lui fasse au lit"],
    punch:["{nom} au lit, mode d’emploi court : …","Après avoir joui, {nom} dit…"],
    roast:["🛏️ Lit|Pourquoi {nom} serait un cinq sur dix très sûr de lui…","🛏️ Lit|{nom} confond endurance et…"],
    prefer:["Orgasme obligatoire|L’ambiance suffit, même sans","Changer de position tout le temps|En trouver une et ne plus bouger"],
    never:["joui plus fort seul(e) qu’accompagné(e)","demandé à l’autre de ne surtout pas s’arrêter"],
    fantasy:["Décris les deux minutes juste avant l’orgasme, au ralenti"]
  },
  corps:{ico:"💋", name:"Corps & bouches", desc:"Baisers, mains, où ça commence",
    vote:["Qui a la bouche la plus dangereuse ?","Qui a les mains les plus prometteuses ?","Qui embrasse probablement le mieux ?"],
    anec:["Le meilleur baiser de ta vie, où et comment","Une fois où une bouche a mieux parlé que les mots"],
    yesno:["Tu as déjà joui grâce à une bouche uniquement ?","Tu as déjà embrassé quelqu’un au point d’en avoir mal aux lèvres ?"],
    conf:["Tu as déjà été complexé(e) par une partie de ton corps au lit au point de te cacher ?"],
    friend:["L’endroit du corps qu’il ou elle oublie qu’on peut embrasser","Baiser préféré : lent, mordu, ou profond"],
    punch:["La bouche de {nom} sert surtout à…","{nom} pose toujours les mains sur…"],
    roast:["💋 Corps|La zone que {nom} pense irrésistible…","💋 Corps|{nom} embrasse comme une réunion qui s’éternise…"],
    prefer:["Cou|Bouche","Intérieur des cuisses|Nuque","Se faire lécher le lobe de l’oreille|Se faire mordre la lèvre"],
    never:["eu des courbatures à cause d’un baiser","été trop sensible pour supporter qu’on insiste sur un endroit"],
    fantasy:["Décris un baiser qui descend, et où tu lui dis d’arrêter ou de continuer"]
  },
  ex:{ico:"💔", name:"Ex & jalousie", desc:"Râteaux, retours, messages de nuit",
    vote:["Qui retournerait le plus vite avec un ex ?","Qui est le plus toxique en mode jalousie ?","Qui écrit le plus mal à 3 h du matin ?"],
    anec:["Le texto d’ex que tu n’aurais jamais dû envoyer","Une jalousie qui t’a fait faire un truc ridicule"],
    yesno:["Tu as déjà stalké le nouveau ou la nouvelle de ton ex ?","Tu as déjà gardé une conversation cochonne pour relire ?"],
    conf:["Tu as déjà recouché avec quelqu’un que tu avais juré de ne plus voir, cette semaine-là dans ta tête ?"],
    friend:["Le prénom d’ex qui traîne encore","Le message type qu’il ou elle envoie trop tard"],
    punch:["L’ex de {nom} dirait de lui ou d’elle : …","{nom} redevient faible dès que…"],
    roast:["💔 Ex|Pourquoi l’ex de {nom} a bloqué, débloqué, rebloqué…","💔 Ex|{nom} appelle ça une discussion, c’était un plan cul…"],
    prefer:["Relire les sextos d’un ex|Les supprimer devant tout le monde","Un retour d’ex d’une nuit|Un inconnu sans historique"],
    never:["répondu à un ex après avoir dit « c’est fini » au groupe","été jaloux(se) d’un like"],
    fantasy:["L’ex débarque ce soir et te propose vingt minutes. Tu racontes ce que tu fais, honnêtement"]
  },
  couple:{ico:"💘", name:"Couple", desc:"Habitudes, secrets, vie à deux",
    vote:["Qui serait le plus coquin en couple long ?","Qui laisserait mourir le désir en premier ?","Qui proposerait un truc nouveau au lit ?"],
    anec:["Une fois où le couple, ou le presque-couple, a failli être grillé","Un rituel coquin qui est devenu gênant"],
    yesno:["Tu as déjà eu moins envie de quelqu’un à force de l’aimer ?","Tu as déjà menti à ton ou ta partenaire sur un fantasme ?"],
    conf:["Tu as déjà pensé à quelqu’un d’autre pendant l’acte avec la personne « officielle » ?"],
    friend:["Son langage d’amour version cul","Ce qu’il ou elle ne dit jamais à son ou sa partenaire"],
    punch:["En couple, {nom} devient…","Le vendredi soir de {nom}, c’est…"],
    roast:["💘 Couple|{nom} confond câlin et…","💘 Couple|Pourquoi le désir meurt dans l’appartement de {nom}…"],
    prefer:["Baiser souvent et moyen|Rarement mais inoubliable","Tout se dire|Garder un jardin secret"],
    never:["refusé du sexe à quelqu’un que j’aime sans expliquer","proposé une pratique et vu le visage se fermer"],
    fantasy:["Le truc que tu aimerais ajouter dans un couple sans savoir comment le poser sur la table"]
  },
  texto:{ico:"📱", name:"Sextos & nudes", desc:"Preuves, vocaux, dossiers cachés",
    vote:["Qui a la galerie la plus dangereuse ?","Qui écrit les meilleurs sextos ?","Qui enverrait un nude flou et trop proche ?"],
    anec:["Le nude dont tu es secrètement fier ou fière","Un vocal que tu as réécouté de honte"],
    yesno:["Tu as déjà croppé un nude plusieurs fois avant de l’envoyer ?","Tu as déjà envoyé une photo puis demandé de la supprimer ?"],
    conf:["Tu as déjà gardé un nude de quelqu’un que tu n’aurais pas dû garder ?"],
    friend:["Son angle de nude préféré","Emoji qui veut dire « je suis excité(e) » chez lui ou elle"],
    punch:["Le nude de {nom} est cadré sur…","Le sexto de {nom} contient toujours le mot…"],
    roast:["📱 Nude|Le dossier caché de {nom} s’appelle…","📱 Nude|{nom} écrit « tu fais quoi » alors qu’il ou elle veut…"],
    prefer:["Une photo|Un vocal de vingt secondes","Tout montrer|Suggérer et couper juste avant"],
    never:["demandé un nude puis regretté","envoyé un nude sans le visage, puis avec"],
    fantasy:["Écris le sexto exact que tu enverrais à quelqu’un ici si le jeu n’existait pas"]
  },
  soiree:{ico:"🍷", name:"Soirée & alcool", desc:"Trois verres, mauvaises idées",
    vote:["Qui devient le plus tactile après deux verres ?","Qui propose le truc le plus fou en fin de soirée ?","Qui finit dans le mauvais lit ?"],
    anec:["Une soirée où l’alcool a signé à ta place","Un jeu d’alcool qui a fini beaucoup trop loin"],
    yesno:["Tu as déjà embrassé quelqu’un uniquement parce que tout le monde criait « allez » ?","Tu as déjà oublié une partie de la nuit et retrouvé des preuves ?"],
    conf:["Tu as déjà utilisé l’alcool comme excuse pour un truc que tu voulais sobre ?"],
    friend:["Son verre qui le ou la rend dangereux(se)","Ce qu’il ou elle fait toujours trop tard dans la nuit"],
    punch:["Après minuit, {nom}…","{nom} ivre embrasse…"],
    roast:["🍷 Soirée|{nom} appelle ça une soirée, c’était une tentative…","🍷 Soirée|Le verres de trop de {nom} produit…"],
    prefer:["Finir la soirée à deux|Que tout le monde reste et que ça dérape un peu","Un shot|Un baiser"],
    never:["profité du fait que l’autre était plus ivre que moi","envoyé un message que seule la gueule de bois a lu"],
    fantasy:["La fin de cette soirée si personne ne se dégonflait. Raconte la scène"]
  },
  kink:{ico:"⛓️", name:"Curiosités", desc:"Kinks doux, pouvoir, jeux consentis",
    vote:["Qui serait le plus curieux de tester un truc nouveau ce soir ?","Qui a le plus de chances d’aimer qu’on lui dise quoi faire ?","Qui aimerait donner les ordres ?"],
    anec:["Une curiosité que tu as testée une fois","Un mot ou un geste de pouvoir qui t’a fait de l’effet"],
    yesno:["Tu as déjà aimé qu’on te dise que tu es à quelqu’un, même pour rire ?","Tu as déjà eu envie d’être attaché(e) ?"],
    conf:["Tu as déjà eu honte d’un kink au point de le cacher à un partenaire ?"],
    friend:["Le kink léger qui lui irait","Le mot qui le ou la ferait rougir"],
    punch:["Au lit, {nom} a besoin qu’on lui dise…","{nom} serait dangereux(se) avec une cravate parce que…"],
    roast:["⛓️ Kink|{nom} parle de vanilla alors que…","⛓️ Kink|Le safeword de {nom} serait…"],
    prefer:["Donner un ordre|Recevoir un ordre","Yeux bandés|Poignets liés","Une claque demandée|Une caresse très lente"],
    never:["eu un safeword","testé quelque chose juste pour faire plaisir, puis vraiment aimé"],
    fantasy:["Un jeu de pouvoir de cinq minutes, consenti, précis. Qui parle, qui obéit, où sont les mains"]
  }
};

/* Action ou Vérité — lv 1 chaud, 2 très chaud, 3 sans limite.
   cat : desir, texto, corps, duo, jeu, honte */
const DARE_TRUTH = [
  {lv:1,cat:"desir",t:"Qui dans cette pièce t’attire le plus là, maintenant ? Dis pourquoi en une phrase concrète, pas « il/elle est sympa »."},
  {lv:1,cat:"desir",t:"Décris le premier geste que tu ferais si vous vous retrouviez seuls avec la personne qui te plaît ici."},
  {lv:1,cat:"desir",t:"Quelle partie du corps tu regardes en premier quand quelqu’un te plaît ? Sois honnête, pas poétique."},
  {lv:1,cat:"honte",t:"Ton pire râteau. Le dialogue, pas le résumé."},
  {lv:1,cat:"honte",t:"Le message le plus gênant que tu aies envoyé à quelqu’un qui te plaisait."},
  {lv:1,cat:"texto",t:"Lis (ou reconstitue) le dernier message un peu chaud que tu as envoyé. S’il n’existe pas, invente celui que tu n’as pas osé envoyer, et dis à qui."},
  {lv:1,cat:"corps",t:"Où aimes-tu être embrassé(e) en premier ? Et où ça devient trop, trop vite ?"},
  {lv:1,cat:"jeu",t:"Note ton propre sex-appeal ce soir sur 10, puis laisse les autres te noter dans leur tête. Explique ta note."},
  {lv:2,cat:"desir",t:"Décris ton dernier orgasme : seul(e) ou pas, ce qui l’a déclenché, et à qui tu pensais si tu y pensais."},
  {lv:2,cat:"desir",t:"Ton fantasme le plus précis en ce moment. Pas « une nuit passionnée ». Les mains, la phrase, le lieu."},
  {lv:2,cat:"desir",t:"Qu’est-ce que tu fais, concrètement, quand tu te touches ? Rythme, fantasme, durée."},
  {lv:2,cat:"texto",t:"Le nude dont tu es le plus fier ou la plus fière : angle, lumière, ce qu’on voyait. Tu ne montres rien sans le vouloir, tu décris."},
  {lv:2,cat:"corps",t:"La pratique avec la bouche que tu préfères recevoir, et celle que tu préfères donner. Si tu n’aimes pas, dis ce qui te bloque."},
  {lv:2,cat:"honte",t:"La fois où tu as simulé. Pourquoi, et est-ce que l’autre l’a cru ?"},
  {lv:2,cat:"honte",t:"Tu as déjà dit le mauvais prénom ou pensé à la mauvaise personne. Raconte, ou avoue que non et donne la pensée la plus proche."},
  {lv:2,cat:"jeu",t:"Si tu devais coucher avec quelqu’un ici avant la fin du mois, qui, et qu’est-ce que tu lui ferais en premier ?"},
  {lv:2,cat:"desir",t:"Qu’est-ce qui te fait jouir le plus vite ? Sois technique."},
  {lv:2,cat:"desir",t:"Ton red flag au lit, et ton green flag. Un exemple vrai pour chacun."},
  {lv:3,cat:"desir",t:"Le truc le plus sale que tu aies déjà demandé. La phrase exacte, et la réponse en face."},
  {lv:3,cat:"desir",t:"Décris une scène à trois qui t’excite vraiment : qui est où, qui regarde, qui décide."},
  {lv:3,cat:"corps",t:"Jusqu’où tu es déjà allé(e) dans un lieu où vous pouviez vous faire surprendre ? Détails."},
  {lv:3,cat:"honte",t:"La chose sexuelle que tu juges chez les autres et que tu veux quand même."},
  {lv:3,cat:"texto",t:"Ouvre ta galerie en privé et décris la photo la plus compromettante sans la montrer, ou avoue que tu as déjà tout supprimé par panique."},
  {lv:3,cat:"jeu",t:"Donne une note sur 10 à la personne ici avec qui le sexe serait le plus dangereux, et justifie sans insultes."},
  {lv:3,cat:"desir",t:"Si on te bandait les yeux cinq minutes avec quelqu’un de confiance ici, qu’est-ce que tu voudrais qu’on te fasse ?"},
  {lv:1,cat:"couple",t:"Tu es plutôt câlin après, ou tu as déjà envie d’espace ? Raconte une fois où ça s’est vu."},
  {lv:2,cat:"couple",t:"Tu as déjà pensé à quelqu’un d’autre pendant l’acte. Oui, non, et si oui : tu t’es arrêté(e) dans ta tête ou pas ?"},
  {lv:2,cat:"honte",t:"La marche de la honte la plus précise : heure, vêtements, ce que tu as dit dans l’escalier."},
  {lv:1,cat:"jeu",t:"Quel est le compliment coquin qui marcherait à coup sûr sur toi ?"},
  {lv:2,cat:"corps",t:"Plutôt recevoir ou donner ? Et sur quelle pratique tu changes d’avis ?"},
  {lv:3,cat:"desir",t:"Le kink que tu n’as pas encore testé et que tu testerais avec la bonne personne. Conditions comprises."},
  {lv:1,cat:"desir",t:"La dernière fois que tu as eu vraiment envie de quelqu’un. C’était qui, dans les grandes lignes, et qu’est-ce que tu as fait de cette envie ?"},
  {lv:2,cat:"texto",t:"Le sexto que tu réécrirais aujourd’hui parce qu’il était nul. Donne la version meilleure, là, maintenant."},
  {lv:3,cat:"jeu",t:"Avoue un truc que quelqu’un ici ne devrait pas savoir sur ta vie sexuelle."},
  {lv:2,cat:"desir",t:"Lumière allumée ou éteinte, et qu’est-ce que tu aimes qu’on voie ?"},
  {lv:1,cat:"honte",t:"Tu as déjà dragué pour un pari ou par ennui. Raconte la scène."},
  {lv:3,cat:"corps",t:"Décris ce que tu aimerais qu’on te fasse avec la bouche, dans l’ordre, sans métaphore."},
  {lv:2,cat:"jeu",t:"Qui ici embrasse probablement le mieux ? Argumente comme si tu défendais une thèse."},
  {lv:1,cat:"corps",t:"Montre (ou mime) ton « regard de chambre ». Puis explique à quel moment tu l’utilises vraiment."},
  {lv:3,cat:"honte",t:"Un oui que tu as regretté, ou un non que tu regrettes. Choisis le plus honnête."}
];
/* couple isn't a dareCat checkbox - map couple truths to desir by keeping cat that exists.
   I used cat couple in two items. I'll set those to desir via a fix at the bottom if needed.
   Better fix now: the two couple cats won't match dareCats and will be excluded unless cat is unknown.
   Filter says: if card.cat && cats[card.cat]===false return false.
   If cat is "couple" and dareCats.couple is undefined, undefined===false is false, so they PASS the filter.
   Good, extra cards always available. OK. */

const DARE_DARE = [
  {lv:1,cat:"corps",t:"Retire un accessoire ou un vêtement pas essentiel (chaussette, veste, bijou, ceinture). Tu le gardes retiré jusqu’à la prochaine manche."},
  {lv:1,cat:"corps",t:"Fais ton regard le plus lent à la personne en face de toi, cinq secondes, sans rire. Si tu ris, tu recommences."},
  {lv:1,cat:"jeu",t:"Murmure un compliment très précis (pas « t’es beau/belle ») à la personne à ta gauche. Elle peut le répéter au groupe si elle veut."},
  {lv:1,cat:"honte",t:"Raconte ta pire technique de drague en l’imitant, debout, dix secondes."},
  {lv:1,cat:"texto",t:"Écris, sans l’envoyer, le message que tu enverrais à ton crush ou ton ex. Montre l’écran au groupe. Tu décides ensuite si tu l’effaces."},
  {lv:1,cat:"duo",duo:true,t:"Assieds-toi à côté de {part}, genou contre genou, jusqu’à la fin de la prochaine vérité. {part} peut s’écarter quand il ou elle veut."},
  {lv:1,cat:"duo",duo:true,t:"{part} te tend la main. Tu embrasses le dos de cette main, lentement, ou le poignet. Rien d’autre."},
  {lv:1,cat:"jeu",t:"Lance un slow imaginaire de quinze secondes. Le groupe choisit qui te regarde. Tu danses comme si la chanson était indécente."},
  {lv:2,cat:"corps",t:"Retire un vrai vêtement (haut, chaussures exclues si c’est le seul truc chaud que tu as : alors un bouton, une bretelle, une couche). Tu restes comme ça jusqu’au prochain tour."},
  {lv:2,cat:"corps",t:"Montre la ligne de ta clavicule, de ta nuque ou de ta hanche, au choix, cinq secondes. Pas plus que ce que tu assumes."},
  {lv:2,cat:"texto",t:"Envoie un emoji 🔥 à quelqu’un dans tes conversations récentes, ou montre que tu l’as écrit puis effacé. Lis au groupe à qui tu l’aurais envoyé."},
  {lv:2,cat:"honte",t:"Imite le bruit que tu fais quand c’est vraiment bon. Trois secondes. Le groupe n’a pas le droit de filmer."},
  {lv:2,cat:"jeu",t:"Laisse le groupe choisir un mot sale. Tu l’incorpores dans une phrase de drague dite droit dans les yeux à une personne volontaire."},
  {lv:2,cat:"duo",duo:true,t:"Murmure à l’oreille de {part} une chose que tu lui ferais. Personne d’autre n’entend. {part} résume en un adjectif, pas plus."},
  {lv:2,cat:"duo",duo:true,t:"{part} pose deux doigts quelque part de décent (bras, épaule, genou). Tu embrasses cet endroit. Cinq secondes maximum."},
  {lv:2,cat:"duo",duo:true,t:"Danse collé(e) à {part} le temps d’un refrain imaginaire. Mains visibles. {part} mène la distance."},
  {lv:2,cat:"corps",t:"Envoie-toi un nude dans tes notes ou ta discussion avec toi-même, montre uniquement le cadrage (pas l’image) et décris-le. Tu peux supprimer juste après."},
  {lv:3,cat:"corps",t:"Retire deux couches, ou une seule si c’est déjà beaucoup. Tu choisis lesquelles. Personne ne commente le corps, seulement le culot."},
  {lv:3,cat:"honte",t:"Lis à voix haute un fantasme de vingt secondes, écrit maintenant sur ton téléphone, puis montre que tu l’as supprimé."},
  {lv:3,cat:"texto",t:"Ouvre le début d’une conversation cochonne (ou avoue qu’il n’y en a pas) et lis trois lignes. Tu masques le prénom si tu veux."},
  {lv:3,cat:"jeu",t:"Laisse quelqu’un du groupe écrire une phrase sale dans tes notes. Tu la lis avec le ton le plus sérieux possible."},
  {lv:3,cat:"duo",duo:true,t:"Embrasse {part} dans le cou, trois secondes. Pas la bouche. {part} peut transformer ça en embrassade sur la joue s’il ou elle préfère, au moment du oui."},
  {lv:3,cat:"duo",duo:true,t:"{part} te dit à l’oreille une action très précise et faisable habillé(e). Tu la fais, ou tu passes et tu prends une vérité. Le groupe ne choisit pas à votre place."},
  {lv:3,cat:"duo",duo:true,t:"Un vrai baiser, court, si et seulement si {part} en a envie au moment où il ou elle accepte. Sinon {part} refuse et le gage devient solo, sans discussion."},
  {lv:1,cat:"jeu",t:"Fais deviner un mot sale uniquement avec des gestes. Le groupe a vingt secondes."},
  {lv:1,cat:"honte",t:"Montre ta tête de juste après l’orgasme. Tiens-la pendant que le groupe compte jusqu’à cinq."},
  {lv:2,cat:"jeu",t:"Échange de place avec quelqu’un et adopte sa façon de s’asseoir « si tu étais en train de draguer ». La personne te note sur 10."},
  {lv:2,cat:"corps",t:"Guide la main de quelqu’un de volontaire jusqu’à un endroit décent (taille, nuque, hanche par-dessus les vêtements) et dis si tu aimerais que ça reste."},
  {lv:3,cat:"jeu",t:"Le groupe vote une personne. Tu lui dis, sans rire, la chose la plus sexuelle que tu pourrais assumer de lui ou d’elle faire. Elle a le droit de ne pas répondre."},
  {lv:1,cat:"duo",duo:true,t:"Regarde {part} dans les yeux dix secondes sans parler. Le premier qui sourit avoue à voix basse si la tension était vraie."},
  {lv:2,cat:"honte",t:"Envoie le mot « on se voit ? » à un contact de ton choix, ou montre le message prêt et dis pourquoi tu ne l’envoies pas."},
  {lv:3,cat:"corps",t:"Décris à voix haute, en te touchant seulement le poignet, comment tu aimerais être touché(e). Le groupe ferme les yeux si tu le demandes."},
  {lv:1,cat:"texto",t:"Change ton statut ou ta bio d’une appli pendant deux minutes pour une phrase un peu chaude. Montre. Tu as le droit de remettre l’ancienne après."},
  {lv:2,cat:"duo",duo:true,t:"{part} choisit une chanson. Tu lui danses dessus, à un mètre, comme une mauvaise idée. Pas de contact si {part} ne le propose pas."},
  {lv:3,cat:"duo",duo:true,t:"Front contre front avec {part}, et tu lui dis tout bas ce que tu ferais si la pièce se vidait. {part} dit seulement « oui », « non » ou « plus tard »."},
  {lv:1,cat:"corps",t:"Attache tes cheveux, relève un col, ou ajuste un vêtement pour être 20 % plus indécent. Garde la pose le temps qu’on te prenne en photo mentale."},
  {lv:2,cat:"jeu",t:"Tire au sort un joueur (le groupe pointe). Fais-lui un compliment sexuelle intelligent. S’il ou elle rougit, tu marques le point moral, les vrais points viennent après."},
  {lv:3,cat:"honte",t:"Avoue le dernier truc que tu as cherché qui te ferait honte sur un écran partagé. Pas obligé de rouvrir l’onglet."},
  {lv:2,cat:"texto",t:"Écris un sexto de deux lignes à la personne à ta droite, montre-le, n’envoie rien."},
  {lv:1,cat:"jeu",t:"Choisis quelqu’un et demande-lui la permission de poser une main sur son épaule jusqu’à la fin du tour. S’il ou elle refuse, tu lèves les deux mains et tu salues, ça compte quand même comme gage fait."}
];

/* cat "couple" volontairement hors cases : ces vérités restent dans le tas. */
